import { Router } from "express";
import { db, tournamentStateTable, participantsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

router.get("/state", async (_req, res) => {
  try {
    const [state] = await db.select().from(tournamentStateTable).where(eq(tournamentStateTable.id, 1));
    if (!state) {
      const count = await db.select().from(participantsTable).where(eq(participantsTable.status, "ACTIVE"));
      return res.json({
        current_phase: "PRE_TOURNAMENT",
        active_bands: 4,
        participants_remaining: count.length,
        last_updated: new Date().toISOString(),
        data_source: "FIFA_OFFICIAL",
        phase_locked: false,
      });
    }
    res.json(state);
  } catch {
    res.status(500).json({ error: "Failed to get tournament state" });
  }
});

export default router;
