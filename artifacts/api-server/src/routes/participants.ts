import { Router } from "express";
import { db, participantsTable, tournamentStateTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

router.get("/", async (_req, res) => {
  try {
    const participants = await db.select().from(participantsTable).where(eq(participantsTable.status, "ACTIVE"));
    res.json(participants);
  } catch {
    res.status(500).json({ error: "Failed to get participants" });
  }
});

export default router;
