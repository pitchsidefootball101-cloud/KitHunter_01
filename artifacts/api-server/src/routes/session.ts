import { Router } from "express";
import { randomUUID } from "crypto";
import { db, sessionsTable, participantsTable, priceBandsTable, spikeEventsTable, tournamentStateTable } from "@workspace/db";
import { eq, and, lte, gte } from "drizzle-orm";
import { InitSessionBody } from "@workspace/api-zod";

const router = Router();

router.post("/init", async (req, res) => {
  try {
    const body = InitSessionBody.safeParse(req.body);
    const referralSource = body.success ? body.data.referral_source ?? null : null;

    const sessionId = randomUUID();

    await db.insert(sessionsTable).values({
      id: sessionId,
      xp_balance: 0,
      referral_source: referralSource,
    });

    const [tournamentState] = await db.select().from(tournamentStateTable).where(eq(tournamentStateTable.id, 1));
    const activeParticipants = await db.select().from(participantsTable).where(eq(participantsTable.status, "ACTIVE"));
    const priceBands = await db.select().from(priceBandsTable).where(eq(priceBandsTable.active, true));

    const now = new Date();
    const spikeEvents = await db
      .select()
      .from(spikeEventsTable)
      .where(and(lte(spikeEventsTable.display_from, now), gte(spikeEventsTable.display_until, now)));

    res.json({
      session_id: sessionId,
      xp_balance: 0,
      tournament_state: tournamentState ?? {
        current_phase: "PRE_TOURNAMENT",
        active_bands: 4,
        participants_remaining: activeParticipants.length,
        last_updated: new Date().toISOString(),
        data_source: "FIFA_OFFICIAL",
        phase_locked: false,
      },
      active_participants: activeParticipants,
      price_bands: priceBands,
      spike_events: spikeEvents,
    });
  } catch (err) {
    res.status(500).json({ error: "Session init failed" });
  }
});

export default router;
