import { Router } from "express";
import { randomUUID } from "crypto";
import { db, claimsTable, spinEventsTable, inventoryItemsTable, sessionsTable, usersTable, participantsTable } from "@workspace/db";
import { eq, and, gt } from "drizzle-orm";
import { InitiateClaimBody, GetClaimParams, PaymentWebhookBody } from "@workspace/api-zod";
import { logEntry } from "../lib/log.js";

const router = Router();

router.post("/initiate", async (req, res) => {
  const sessionId = req.headers["x-session-id"] as string | undefined;

  try {
    const parse = InitiateClaimBody.safeParse(req.body);
    if (!parse.success) return res.status(400).json({ error: "Invalid body" });

    const { spin_id, participant_id, price, set_as_prediction } = parse.data;

    // Check inventory availability (any size with available > 0)
    const inventory = await db
      .select()
      .from(inventoryItemsTable)
      .where(
        and(
          eq(inventoryItemsTable.participant_id, participant_id),
          gt(inventoryItemsTable.available, 0)
        )
      );

    if (!inventory.length) {
      return res.json({ claim_id: null, inventory_available: false, payment_details: null });
    }

    // Get or create user
    let userId: string | null = null;
    if (sessionId) {
      const [session] = await db.select().from(sessionsTable).where(eq(sessionsTable.id, sessionId));
      if (session?.user_id) {
        userId = session.user_id;
      }
    }

    if (!userId) {
      userId = `temp_${randomUUID()}`;
    }

    const claimId = randomUUID();
    await db.insert(claimsTable).values({
      id: claimId,
      user_id: userId,
      spin_event_id: spin_id,
      participant_id,
      price,
      payment_status: "PENDING",
      prediction_active: set_as_prediction,
      refund_eligible: true,
      refund_issued: false,
      fulfilled: false,
    });

    // Mark spin as CLAIMED
    await db.update(spinEventsTable).set({ outcome: "CLAIMED" }).where(eq(spinEventsTable.id, spin_id));

    // Reserve inventory (first available item of any size)
    const item = inventory[0];
    await db
      .update(inventoryItemsTable)
      .set({ reserved: item.reserved + 1, available: item.available - 1 })
      .where(eq(inventoryItemsTable.id, item.id));

    await logEntry("INFO", "CLAIM", `Claim ${claimId} initiated for ${participant_id} @ R${price}`);

    res.json({
      claim_id: claimId,
      inventory_available: true,
      payment_details: {
        amount: price,
        currency: "ZAR",
        reference: claimId,
      },
    });
  } catch (err) {
    await logEntry("ERROR", "CLAIM", String(err));
    res.status(500).json({ error: "Claim initiation failed" });
  }
});

router.get("/:claimId", async (req, res) => {
  try {
    const params = GetClaimParams.safeParse(req.params);
    if (!params.success) return res.status(400).json({ error: "Invalid params" });

    const { claimId } = params.data;
    const [claim] = await db.select().from(claimsTable).where(eq(claimsTable.id, claimId));
    if (!claim) return res.status(404).json({ error: "Claim not found" });

    const [participant] = await db.select().from(participantsTable).where(eq(participantsTable.id, claim.participant_id));

    res.json({
      claim,
      participant,
      payment_status: claim.payment_status,
      prediction_active: claim.prediction_active,
      refund_eligible: claim.refund_eligible,
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to get claim" });
  }
});

router.post("/webhook", async (req, res) => {
  try {
    const parse = PaymentWebhookBody.safeParse(req.body);
    if (!parse.success) return res.status(400).json({ error: "Invalid body" });

    const { payment_ref, claim_id, status } = parse.data;
    const [claim] = await db.select().from(claimsTable).where(eq(claimsTable.id, claim_id));
    if (!claim) return res.status(404).json({ error: "Claim not found" });

    if (status === "PAID") {
      await db.update(claimsTable).set({ payment_status: "PAID", payment_ref }).where(eq(claimsTable.id, claim_id));

      // Move inventory from reserved to fulfilled
      const inventoryItems = await db
        .select()
        .from(inventoryItemsTable)
        .where(eq(inventoryItemsTable.participant_id, claim.participant_id));

      const reserved = inventoryItems.find((i) => i.reserved > 0);
      if (reserved) {
        await db
          .update(inventoryItemsTable)
          .set({ reserved: reserved.reserved - 1, fulfilled: reserved.fulfilled + 1 })
          .where(eq(inventoryItemsTable.id, reserved.id));
      }

      await logEntry("INFO", "PAYMENT", `Claim ${claim_id} PAID via ref ${payment_ref}`);
    } else {
      await db.update(claimsTable).set({ payment_status: "FAILED" }).where(eq(claimsTable.id, claim_id));

      // Release inventory reservation
      const inventoryItems = await db
        .select()
        .from(inventoryItemsTable)
        .where(eq(inventoryItemsTable.participant_id, claim.participant_id));
      const reserved = inventoryItems.find((i) => i.reserved > 0);
      if (reserved) {
        await db
          .update(inventoryItemsTable)
          .set({ reserved: reserved.reserved - 1, available: reserved.available + 1 })
          .where(eq(inventoryItemsTable.id, reserved.id));
      }

      await logEntry("WARN", "PAYMENT", `Claim ${claim_id} FAILED via ref ${payment_ref}`);
    }

    res.json({ received: true });
  } catch (err) {
    await logEntry("ERROR", "PAYMENT", String(err));
    res.status(500).json({ error: "Webhook processing failed" });
  }
});

export default router;
