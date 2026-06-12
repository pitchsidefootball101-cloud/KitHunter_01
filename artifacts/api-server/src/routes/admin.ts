import { Router } from "express";
import { randomUUID } from "crypto";
import {
  db,
  participantsTable,
  spinEventsTable,
  claimsTable,
  sessionsTable,
  logEntriesTable,
  tournamentStateTable,
  spikeEventsTable,
  inventoryItemsTable,
  usersTable,
  xpTransactionsTable,
  systemConfigTable,
} from "@workspace/db";
import { eq, desc, and, gte, lte, sql } from "drizzle-orm";
import {
  UpdateWeightBody,
  UpdateWeightParams,
  TransitionPhaseBody,
  CreateSpikeEventBody,
  UpdateSpikeEventParams,
  UpdateSpikeEventBody,
  DeleteSpikeEventParams,
  UpdateXpConfigBody,
  IssueXpCorrectionBody,
  UpdateInventoryItemParams,
  UpdateInventoryItemBody,
  GetUserClaimsParams,
  GetUserXpParams,
  LookupUserQueryParams,
  RefundClaimParams,
} from "@workspace/api-zod";
import { logEntry } from "../lib/log.js";

const router = Router();

// GET /admin/status
router.get("/status", async (_req, res) => {
  try {
    const [tournamentState] = await db.select().from(tournamentStateTable).where(eq(tournamentStateTable.id, 1));
    const [lastLog] = await db.select().from(logEntriesTable).orderBy(desc(logEntriesTable.timestamp)).limit(1);

    const [spinCount] = await db.select({ count: sql<number>`count(*)` }).from(spinEventsTable);
    const [claimCount] = await db.select({ count: sql<number>`count(*)` }).from(claimsTable);
    const [pendingCount] = await db.select({ count: sql<number>`count(*)` }).from(claimsTable).where(eq(claimsTable.payment_status, "PENDING"));
    const [paidCount] = await db.select({ count: sql<number>`count(*)` }).from(claimsTable).where(eq(claimsTable.payment_status, "PAID"));
    const [fulfilledCount] = await db.select({ count: sql<number>`count(*)` }).from(claimsTable).where(eq(claimsTable.fulfilled, true));

    res.json({
      live_session_count: 0,
      total_spins: Number(spinCount?.count ?? 0),
      total_claims: Number(claimCount?.count ?? 0),
      pending_claims: Number(pendingCount?.count ?? 0),
      paid_claims: Number(paidCount?.count ?? 0),
      fulfilled_claims: Number(fulfilledCount?.count ?? 0),
      tournament_state: tournamentState ?? { current_phase: "PRE_TOURNAMENT", active_bands: 4, participants_remaining: 48, last_updated: new Date(), data_source: "FIFA_OFFICIAL", phase_locked: false },
      last_log_entry: lastLog ?? null,
      payment_portal_status: "PENDING_INTEGRATION",
    });
  } catch {
    res.status(500).json({ error: "Failed to get admin status" });
  }
});

// GET /admin/weights
router.get("/weights", async (_req, res) => {
  try {
    const rows = await db.select().from(participantsTable);
    res.json(rows.map((p) => ({
      participant_id: p.id,
      name: p.name,
      baseline_weight: p.baseline_weight,
      current_multiplier: p.current_multiplier,
      band: p.band,
      status: p.status,
    })));
  } catch {
    res.status(500).json({ error: "Failed to get weights" });
  }
});

// PATCH /admin/weights/:participantId
router.patch("/weights/:participantId", async (req, res) => {
  try {
    const params = UpdateWeightParams.safeParse(req.params);
    const body = UpdateWeightBody.safeParse(req.body);
    if (!params.success || !body.success) return res.status(400).json({ error: "Invalid request" });

    const { participantId } = params.data;
    const updates: Record<string, any> = {};
    if (body.data.baseline_weight != null) updates.baseline_weight = body.data.baseline_weight;
    if (body.data.current_multiplier != null) updates.current_multiplier = body.data.current_multiplier;

    await db.update(participantsTable).set(updates).where(eq(participantsTable.id, participantId));
    await logEntry("INFO", "PHASE", `Weight updated for ${participantId}`);

    const [updated] = await db.select().from(participantsTable).where(eq(participantsTable.id, participantId));
    res.json({
      participant_id: updated.id,
      name: updated.name,
      baseline_weight: updated.baseline_weight,
      current_multiplier: updated.current_multiplier,
      band: updated.band,
      status: updated.status,
    });
  } catch {
    res.status(500).json({ error: "Update failed" });
  }
});

// POST /admin/phase/transition
router.post("/phase/transition", async (req, res) => {
  try {
    const parse = TransitionPhaseBody.safeParse(req.body);
    if (!parse.success) return res.status(400).json({ error: "Invalid body" });

    const { new_phase, eliminated_participant_ids, confirmed } = parse.data;
    if (!confirmed) return res.status(400).json({ error: "Transition not confirmed" });

    // Mark eliminated participants
    for (const pid of eliminated_participant_ids) {
      await db.update(participantsTable).set({ status: "ELIMINATED", eliminated_at: new_phase, baseline_weight: 0 }).where(eq(participantsTable.id, pid));
    }

    const bandMap: Record<string, number> = {
      PRE_TOURNAMENT: 4, GROUP_STAGE: 4, ROUND_OF_32: 3, ROUND_OF_16: 3,
      QUARTER_FINALS: 3, SEMI_FINALS: 2, THIRD_PLACE: 2, FINAL: 1, CONCLUDED: 1,
    };
    const activeBands = bandMap[new_phase] ?? 4;
    const remaining = await db.select().from(participantsTable).where(eq(participantsTable.status, "ACTIVE"));

    await db.update(tournamentStateTable)
      .set({ current_phase: new_phase as any, active_bands: activeBands, participants_remaining: remaining.length, last_updated: new Date() })
      .where(eq(tournamentStateTable.id, 1));

    await logEntry("INFO", "PHASE", `Phase transition to ${new_phase}, ${eliminated_participant_ids.length} teams eliminated`);

    const [state] = await db.select().from(tournamentStateTable).where(eq(tournamentStateTable.id, 1));
    res.json(state);
  } catch {
    res.status(500).json({ error: "Phase transition failed" });
  }
});

// GET /admin/spike-events
router.get("/spike-events", async (_req, res) => {
  try {
    const events = await db.select().from(spikeEventsTable).orderBy(desc(spikeEventsTable.kickoff));
    res.json(events);
  } catch {
    res.status(500).json({ error: "Failed to get spike events" });
  }
});

// POST /admin/spike-events
router.post("/spike-events", async (req, res) => {
  try {
    const parse = CreateSpikeEventBody.safeParse(req.body);
    if (!parse.success) return res.status(400).json({ error: "Invalid body" });

    const id = randomUUID();
    await db.insert(spikeEventsTable).values({ id, ...parse.data as any, status: "UPCOMING" });
    const [event] = await db.select().from(spikeEventsTable).where(eq(spikeEventsTable.id, id));
    res.status(201).json(event);
  } catch {
    res.status(500).json({ error: "Failed to create spike event" });
  }
});

// PATCH /admin/spike-events/:eventId
router.patch("/spike-events/:eventId", async (req, res) => {
  try {
    const params = UpdateSpikeEventParams.safeParse(req.params);
    const body = UpdateSpikeEventBody.safeParse(req.body);
    if (!params.success || !body.success) return res.status(400).json({ error: "Invalid request" });

    const updates: Record<string, any> = {};
    if (body.data.narrative != null) updates.narrative = body.data.narrative;
    if (body.data.status != null) updates.status = body.data.status;
    if (body.data.display_from != null) updates.display_from = new Date(body.data.display_from);
    if (body.data.display_until != null) updates.display_until = new Date(body.data.display_until);

    await db.update(spikeEventsTable).set(updates).where(eq(spikeEventsTable.id, params.data.eventId));
    const [event] = await db.select().from(spikeEventsTable).where(eq(spikeEventsTable.id, params.data.eventId));
    res.json(event);
  } catch {
    res.status(500).json({ error: "Update failed" });
  }
});

// DELETE /admin/spike-events/:eventId
router.delete("/spike-events/:eventId", async (req, res) => {
  try {
    const params = DeleteSpikeEventParams.safeParse(req.params);
    if (!params.success) return res.status(400).json({ error: "Invalid params" });
    await db.delete(spikeEventsTable).where(eq(spikeEventsTable.id, params.data.eventId));
    res.json({ deleted: true });
  } catch {
    res.status(500).json({ error: "Delete failed" });
  }
});

// GET /admin/xp/config
router.get("/xp/config", async (_req, res) => {
  try {
    const [xpRate] = await db.select().from(systemConfigTable).where(eq(systemConfigTable.key, "xp_per_spin"));
    const [convRate] = await db.select().from(systemConfigTable).where(eq(systemConfigTable.key, "xp_conversion_rate"));
    res.json({
      xp_per_spin: xpRate?.int_value ?? 100,
      conversion_rate: convRate?.float_value ?? null,
    });
  } catch {
    res.status(500).json({ error: "Failed to get XP config" });
  }
});

// PATCH /admin/xp/config
router.patch("/xp/config", async (req, res) => {
  try {
    const parse = UpdateXpConfigBody.safeParse(req.body);
    if (!parse.success) return res.status(400).json({ error: "Invalid body" });

    if (parse.data.xp_per_spin != null) {
      await db.delete(systemConfigTable).where(eq(systemConfigTable.key, "xp_per_spin"));
      await db.insert(systemConfigTable).values({ key: "xp_per_spin", int_value: parse.data.xp_per_spin });
    }
    if (parse.data.conversion_rate != null) {
      await db.delete(systemConfigTable).where(eq(systemConfigTable.key, "xp_conversion_rate"));
      await db.insert(systemConfigTable).values({ key: "xp_conversion_rate", float_value: parse.data.conversion_rate });
    }

    const [xpRate] = await db.select().from(systemConfigTable).where(eq(systemConfigTable.key, "xp_per_spin"));
    const [convRate] = await db.select().from(systemConfigTable).where(eq(systemConfigTable.key, "xp_conversion_rate"));
    res.json({ xp_per_spin: xpRate?.int_value ?? 100, conversion_rate: convRate?.float_value ?? null });
  } catch {
    res.status(500).json({ error: "Failed to update XP config" });
  }
});

// POST /admin/xp/correction
router.post("/xp/correction", async (req, res) => {
  try {
    const parse = IssueXpCorrectionBody.safeParse(req.body);
    if (!parse.success) return res.status(400).json({ error: "Invalid body" });

    const { scope, user_id, multiplier, note } = parse.data;
    let affectedUsers = 0;

    if (scope === "USER" && user_id) {
      const [user] = await db.select().from(usersTable).where(eq(usersTable.id, user_id));
      if (user) {
        const newBalance = Math.floor(user.xp_balance * multiplier);
        await db.update(usersTable).set({ xp_balance: newBalance, xp_multiplier: multiplier }).where(eq(usersTable.id, user_id));
        await db.insert(xpTransactionsTable).values({
          id: randomUUID(), user_id, type: "CORRECTION", amount: newBalance - user.xp_balance,
          source: "ADMIN_CORRECTION", note,
        });
        affectedUsers = 1;
      }
    } else if (scope === "ALL") {
      const allUsers = await db.select().from(usersTable);
      for (const user of allUsers) {
        const newBalance = Math.floor(user.xp_balance * multiplier);
        await db.update(usersTable).set({ xp_balance: newBalance, xp_multiplier: multiplier }).where(eq(usersTable.id, user.id));
        await db.insert(xpTransactionsTable).values({
          id: randomUUID(), user_id: user.id, type: "CORRECTION", amount: newBalance - user.xp_balance,
          source: "ADMIN_CORRECTION", note,
        });
      }
      affectedUsers = allUsers.length;
    }

    await logEntry("INFO", "XP", `XP correction applied: ${scope}, multiplier ${multiplier}, ${affectedUsers} users`);
    res.json({ affected_users: affectedUsers, note });
  } catch {
    res.status(500).json({ error: "Correction failed" });
  }
});

// GET /admin/inventory
router.get("/inventory", async (_req, res) => {
  try {
    const items = await db.select().from(inventoryItemsTable);
    res.json(items);
  } catch {
    res.status(500).json({ error: "Failed to get inventory" });
  }
});

// PATCH /admin/inventory/:itemId
router.patch("/inventory/:itemId", async (req, res) => {
  try {
    const params = UpdateInventoryItemParams.safeParse(req.params);
    const body = UpdateInventoryItemBody.safeParse(req.body);
    if (!params.success || !body.success) return res.status(400).json({ error: "Invalid request" });

    const { itemId } = params.data;
    const updates: Record<string, any> = { last_updated: new Date() };
    if (body.data.quantity != null) {
      updates.quantity = body.data.quantity;
      const [item] = await db.select().from(inventoryItemsTable).where(eq(inventoryItemsTable.id, itemId));
      if (item) updates.available = body.data.quantity - item.reserved - item.fulfilled;
    }
    if (body.data.flag_out_of_stock != null) updates.flag_out_of_stock = body.data.flag_out_of_stock ? 1 : 0;

    await db.update(inventoryItemsTable).set(updates).where(eq(inventoryItemsTable.id, itemId));
    const [updated] = await db.select().from(inventoryItemsTable).where(eq(inventoryItemsTable.id, itemId));
    res.json(updated);
  } catch {
    res.status(500).json({ error: "Update failed" });
  }
});

// GET /admin/refunds
router.get("/refunds", async (_req, res) => {
  try {
    const refunds = await db.select().from(claimsTable).where(eq(claimsTable.refund_eligible, true));
    res.json(refunds);
  } catch {
    res.status(500).json({ error: "Failed to get refunds" });
  }
});

// POST /admin/refunds (bulk)
router.post("/refunds", async (_req, res) => {
  try {
    const eligible = await db.select().from(claimsTable).where(and(eq(claimsTable.refund_eligible, true), eq(claimsTable.refund_issued, false), eq(claimsTable.payment_status, "PAID")));
    for (const claim of eligible) {
      await db.update(claimsTable).set({ refund_issued: true, payment_status: "REFUNDED" }).where(eq(claimsTable.id, claim.id));
    }
    await logEntry("INFO", "PAYMENT", `Bulk refund triggered for ${eligible.length} claims`);
    res.json({ triggered_count: eligible.length });
  } catch {
    res.status(500).json({ error: "Bulk refund failed" });
  }
});

// POST /admin/refunds/:claimId
router.post("/refunds/:claimId", async (req, res) => {
  try {
    const params = RefundClaimParams.safeParse(req.params);
    if (!params.success) return res.status(400).json({ error: "Invalid params" });
    await db.update(claimsTable).set({ refund_issued: true, payment_status: "REFUNDED" }).where(eq(claimsTable.id, params.data.claimId));
    const [claim] = await db.select().from(claimsTable).where(eq(claimsTable.id, params.data.claimId));
    res.json(claim);
  } catch {
    res.status(500).json({ error: "Refund failed" });
  }
});

// GET /admin/users?email=
router.get("/users", async (req, res) => {
  try {
    const parse = LookupUserQueryParams.safeParse(req.query);
    if (!parse.success) return res.status(400).json({ error: "Email required" });
    const [user] = await db.select().from(usersTable).where(eq(usersTable.email, parse.data.email));
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json(user);
  } catch {
    res.status(500).json({ error: "Lookup failed" });
  }
});

// GET /admin/users/:userId/claims
router.get("/users/:userId/claims", async (req, res) => {
  try {
    const params = GetUserClaimsParams.safeParse(req.params);
    if (!params.success) return res.status(400).json({ error: "Invalid params" });
    const claims = await db.select().from(claimsTable).where(eq(claimsTable.user_id, params.data.userId));
    res.json(claims);
  } catch {
    res.status(500).json({ error: "Failed to get claims" });
  }
});

// GET /admin/users/:userId/xp
router.get("/users/:userId/xp", async (req, res) => {
  try {
    const params = GetUserXpParams.safeParse(req.params);
    if (!params.success) return res.status(400).json({ error: "Invalid params" });
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, params.data.userId));
    if (!user) return res.status(404).json({ error: "User not found" });
    const transactions = await db.select().from(xpTransactionsTable).where(eq(xpTransactionsTable.user_id, params.data.userId)).orderBy(desc(xpTransactionsTable.timestamp));
    res.json({ user_id: user.id, xp_balance: user.xp_balance, xp_total_earned: user.xp_total_earned, transactions });
  } catch {
    res.status(500).json({ error: "Failed to get XP data" });
  }
});

// ─── API Connections status ────────────────────────────────────────────────────
// GET /admin/api-connections
router.get("/api-connections", async (_req, res) => {
  const check = (keys: string[]) => {
    const missing = keys.filter((k) => !process.env[k]);
    return {
      status: missing.length === 0 ? "CONNECTED" : "MISSING_KEY",
      missing: missing.length > 0 ? missing : undefined,
    };
  };

  res.json({
    database: { status: "CONNECTED", type: "PostgreSQL (Replit)" },
    api_football: check(["API_FOOTBALL_KEY"]),
    google_sheets: check(["GOOGLE_SHEETS_ID", "GOOGLE_SERVICE_ACCOUNT_EMAIL", "GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY"]),
    peach_payments: check(["PEACH_PAYMENTS_KEY"]),
    yoco: check(["YOCO_SECRET_KEY"]),
    stripe: check(["STRIPE_SECRET_KEY", "STRIPE_PUBLIC_KEY"]),
    payfast: check(["PAYFAST_MERCHANT_ID", "PAYFAST_MERCHANT_KEY"]),
  });
});

// ─── API-Football participant sync ────────────────────────────────────────────
// POST /admin/sync/api-football
router.post("/sync/api-football", async (_req, res) => {
  const apiKey = process.env.API_FOOTBALL_KEY;

  if (!apiKey) {
    return res.status(200).json({
      status: "MISSING_KEY",
      message: "Set API_FOOTBALL_KEY in environment to enable live team sync",
    });
  }

  try {
    // Fetch FIFA World Cup 2026 teams (league ID 1 = World Cup)
    const response = await fetch(
      "https://v3.football.api-sports.io/teams?league=1&season=2026",
      {
        headers: {
          "x-rapidapi-key": apiKey,
          "x-rapidapi-host": "v3.football.api-sports.io",
        },
      }
    );

    if (!response.ok) {
      throw new Error(`API-Football responded ${response.status}`);
    }

    const data = (await response.json()) as {
      response: Array<{
        team: { id: number; name: string; code: string; country: string; logo: string };
      }>;
    };

    const teams = data.response ?? [];
    let upserted = 0;

    for (const item of teams) {
      const { team } = item;
      const existingRows = await db
        .select({ id: participantsTable.id })
        .from(participantsTable)
        .where(eq(participantsTable.name, team.name));

      if (existingRows.length > 0) {
        await db
          .update(participantsTable)
          .set({ flag_asset: team.logo })
          .where(eq(participantsTable.name, team.name));
      } else {
        await db.insert(participantsTable).values({
          id: `apf_${team.id}`,
          name: team.name,
          flag_asset: team.logo,
          kit_image: "",
          confederation: team.country,
          world_cups_won: 0,
          tournament_appearances: 0,
          band: 4,
          baseline_weight: 1.0,
          current_multiplier: 1.0,
          status: "ACTIVE",
          group: "",
        });
      }
      upserted++;
    }

    await logEntry("INFO", "SYNC", `API-Football sync: ${upserted} teams upserted`);
    res.json({ status: "OK", upserted, total: teams.length });
  } catch (err) {
    await logEntry("ERROR", "SYNC", `API-Football sync failed: ${String(err)}`);
    res.status(500).json({ status: "ERROR", message: String(err) });
  }
});

export default router;
