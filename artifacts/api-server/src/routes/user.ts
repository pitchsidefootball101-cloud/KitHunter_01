import { Router } from "express";
import { randomUUID } from "crypto";
import { db, usersTable, claimsTable, sessionsTable, spikeEventsTable, tournamentStateTable, xpTransactionsTable } from "@workspace/db";
import { eq, and, lte, gte } from "drizzle-orm";
import { RegisterUserBody } from "@workspace/api-zod";

const router = Router();

router.get("/state", async (req, res) => {
  try {
    const sessionId = req.headers["x-session-id"] as string | undefined;

    let xpBalance = 0;
    let claimedItems: any[] = [];
    let prediction: string | null = null;

    if (sessionId) {
      const [session] = await db.select().from(sessionsTable).where(eq(sessionsTable.id, sessionId));
      if (session) {
        xpBalance = session.xp_balance;
        if (session.user_id) {
          const [user] = await db.select().from(usersTable).where(eq(usersTable.id, session.user_id));
          if (user) {
            xpBalance = user.xp_balance;
            prediction = user.prediction ?? null;
            claimedItems = await db.select().from(claimsTable).where(eq(claimsTable.user_id, user.id));
          }
        }
      }
    }

    const [tournamentState] = await db.select().from(tournamentStateTable).where(eq(tournamentStateTable.id, 1));
    const now = new Date();
    const spikeEvents = await db
      .select()
      .from(spikeEventsTable)
      .where(and(lte(spikeEventsTable.display_from, now), gte(spikeEventsTable.display_until, now)));

    res.json({
      xp_balance: xpBalance,
      claimed_items: claimedItems,
      prediction,
      spike_events: spikeEvents,
      tournament_state: tournamentState ?? {
        current_phase: "PRE_TOURNAMENT",
        active_bands: 4,
        participants_remaining: 48,
        last_updated: new Date().toISOString(),
        data_source: "FIFA_OFFICIAL",
        phase_locked: false,
      },
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to get user state" });
  }
});

router.post("/register", async (req, res) => {
  try {
    const parse = RegisterUserBody.safeParse(req.body);
    if (!parse.success) return res.status(400).json({ error: "Invalid body" });

    const { email } = parse.data;
    const sessionId = req.headers["x-session-id"] as string | undefined;

    let sessionXp = 0;
    if (sessionId) {
      const [session] = await db.select().from(sessionsTable).where(eq(sessionsTable.id, sessionId));
      if (session) sessionXp = session.xp_balance;
    }

    const existing = await db.select().from(usersTable).where(eq(usersTable.email, email));
    if (existing.length > 0) {
      const user = existing[0];
      if (sessionXp > 0 && sessionId) {
        await db.update(usersTable)
          .set({ xp_balance: user.xp_balance + sessionXp, xp_total_earned: user.xp_total_earned + sessionXp })
          .where(eq(usersTable.id, user.id));
        await db.update(sessionsTable).set({ user_id: user.id, xp_balance: 0 }).where(eq(sessionsTable.id, sessionId));
      }
      const [updated] = await db.select().from(usersTable).where(eq(usersTable.id, user.id));
      return res.json({ user_id: updated.id, xp_balance: updated.xp_balance });
    }

    const userId = randomUUID();
    await db.insert(usersTable).values({
      id: userId,
      email,
      xp_balance: sessionXp,
      xp_total_earned: sessionXp,
    });

    if (sessionId) {
      await db.update(sessionsTable).set({ user_id: userId, xp_balance: 0 }).where(eq(sessionsTable.id, sessionId));
    }

    if (sessionXp > 0) {
      await db.insert(xpTransactionsTable).values({
        id: randomUUID(),
        user_id: userId,
        type: "EARN",
        amount: sessionXp,
        source: "CLAIM",
        reference_id: sessionId ?? null,
        note: "Session XP transferred on registration",
      });
    }

    res.json({ user_id: userId, xp_balance: sessionXp });
  } catch (err) {
    res.status(500).json({ error: "Registration failed" });
  }
});

export default router;
