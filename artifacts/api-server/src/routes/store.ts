import { Router } from "express";
import { randomUUID } from "crypto";
import { db, sessionsTable, usersTable, inventoryItemsTable, xpTransactionsTable, systemConfigTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { AcquireStoreItemBody, PurchaseUpgradeBody } from "@workspace/api-zod";

const router = Router();

router.get("/status", async (req, res) => {
  try {
    const sessionId = req.headers["x-session-id"] as string | undefined;
    let xpBalance = 0;

    if (sessionId) {
      const [session] = await db.select().from(sessionsTable).where(eq(sessionsTable.id, sessionId));
      if (session?.user_id) {
        const [user] = await db.select().from(usersTable).where(eq(usersTable.id, session.user_id));
        if (user) xpBalance = user.xp_balance;
      } else if (session) {
        xpBalance = session.xp_balance;
      }
    }

    const [config] = await db.select().from(systemConfigTable).where(eq(systemConfigTable.key, "loop2_unlocked"));
    const unlocked = config?.bool_value ?? false;

    res.json({ unlocked, xp_balance: xpBalance });
  } catch {
    res.status(500).json({ error: "Failed to get store status" });
  }
});

router.get("/inventory", async (req, res) => {
  try {
    const sessionId = req.headers["x-session-id"] as string | undefined;
    let userXp = 0;

    if (sessionId) {
      const [session] = await db.select().from(sessionsTable).where(eq(sessionsTable.id, sessionId));
      if (session?.user_id) {
        const [user] = await db.select().from(usersTable).where(eq(usersTable.id, session.user_id));
        if (user) userXp = user.xp_balance;
      }
    }

    const vintageItems = await db.select().from(inventoryItemsTable);

    res.json({
      vintage_items: vintageItems,
      upgrade_traits: [],
      user_xp: userXp,
    });
  } catch {
    res.status(500).json({ error: "Failed to get inventory" });
  }
});

router.post("/acquire", async (req, res) => {
  try {
    const parse = AcquireStoreItemBody.safeParse(req.body);
    if (!parse.success) return res.status(400).json({ error: "Invalid body" });

    const { item_id, user_id } = parse.data;
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, user_id));
    if (!user) return res.status(404).json({ error: "User not found" });

    const txId = randomUUID();
    const newBalance = user.xp_balance;

    await db.insert(xpTransactionsTable).values({
      id: txId,
      user_id,
      type: "SPEND",
      amount: 0,
      source: "CLAIM",
      reference_id: item_id,
    });

    res.json({ success: true, new_xp_balance: newBalance, xp_transaction_id: txId });
  } catch {
    res.status(500).json({ error: "Acquire failed" });
  }
});

router.post("/upgrade", async (req, res) => {
  try {
    const parse = PurchaseUpgradeBody.safeParse(req.body);
    if (!parse.success) return res.status(400).json({ error: "Invalid body" });

    const { user_id } = parse.data;
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, user_id));
    if (!user) return res.status(404).json({ error: "User not found" });

    res.json({ success: true, new_xp_balance: user.xp_balance, weight_adjustments: {} });
  } catch {
    res.status(500).json({ error: "Upgrade failed" });
  }
});

export default router;
