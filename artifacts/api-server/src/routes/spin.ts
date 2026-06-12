import { Router } from "express";
import { randomUUID } from "crypto";
import { db, spinEventsTable, sessionsTable, tournamentStateTable, participantsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { CreateSpinBody, UpdateSpinBody, UpdateSpinParams } from "@workspace/api-zod";
import { getActiveParticipants, weightedRandom, calculatePrice } from "../lib/spin-engine.js";
import { logEntry } from "../lib/log.js";

const router = Router();

const XP_PER_SPIN = 100;

router.post("/", async (req, res) => {
  const sessionId = req.headers["x-session-id"] as string | undefined;

  try {
    const parse = CreateSpinBody.safeParse(req.body);
    if (!parse.success) return res.status(400).json({ error: "Invalid body" });

    const participants = await getActiveParticipants();
    if (!participants.length) return res.status(503).json({ error: "No active participants" });

    const selected = weightedRandom(participants);
    if (!selected) return res.status(503).json({ error: "Spin engine error" });

    const [tournamentState] = await db.select().from(tournamentStateTable).where(eq(tournamentStateTable.id, 1));
    const phase = tournamentState?.current_phase ?? "PRE_TOURNAMENT";

    // Phase multiplier — increases as tournament progresses
    const phaseMultipliers: Record<string, number> = {
      PRE_TOURNAMENT: 1.0,
      GROUP_STAGE: 1.05,
      ROUND_OF_32: 1.1,
      ROUND_OF_16: 1.2,
      QUARTER_FINALS: 1.35,
      SEMI_FINALS: 1.5,
      FINAL: 2.0,
      CONCLUDED: 1.0,
    };
    const phaseMultiplier = phaseMultipliers[phase] ?? 1.0;
    const price = calculatePrice(selected.band, phaseMultiplier);

    const spinId = randomUUID();
    await db.insert(spinEventsTable).values({
      id: spinId,
      session_id: sessionId ?? "anonymous",
      participant_id: selected.id,
      price,
      price_band: band.id,
      phase,
      multiplier_applied: selected.current_multiplier,
      outcome: "PENDING",
    });

    let newXp = XP_PER_SPIN;
    if (sessionId) {
      const [session] = await db.select().from(sessionsTable).where(eq(sessionsTable.id, sessionId));
      if (session) {
        newXp = session.xp_balance + XP_PER_SPIN;
        await db.update(sessionsTable).set({ xp_balance: newXp, last_active: new Date() }).where(eq(sessionsTable.id, sessionId));
      }
    }

    await logEntry("INFO", "SPIN_ENGINE", `Spin ${spinId}: ${selected.name} @ R${price}`, { request_id: spinId });

    res.json({
      spin_id: spinId,
      participant: selected,
      price,
      price_band: band.id,
      multiplier_applied: selected.current_multiplier,
      xp_earned: XP_PER_SPIN,
      session_xp_balance: newXp,
    });
  } catch (err) {
    await logEntry("ERROR", "SPIN_ENGINE", String(err));
    res.status(500).json({ error: "Spin failed" });
  }
});

router.patch("/:spinId", async (req, res) => {
  try {
    const params = UpdateSpinParams.safeParse(req.params);
    const body = UpdateSpinBody.safeParse(req.body);
    if (!params.success || !body.success) return res.status(400).json({ error: "Invalid request" });

    const { spinId } = params.data;
    const { outcome } = body.data;

    await db.update(spinEventsTable).set({ outcome }).where(eq(spinEventsTable.id, spinId));

    const [spin] = await db.select().from(spinEventsTable).where(eq(spinEventsTable.id, spinId));
    if (!spin) return res.status(404).json({ error: "Spin not found" });

    res.json(spin);
  } catch (err) {
    res.status(500).json({ error: "Update failed" });
  }
});

export default router;
