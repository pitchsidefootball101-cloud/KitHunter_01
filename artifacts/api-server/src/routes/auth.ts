import { Router } from "express";
import { randomUUID } from "crypto";
import bcrypt from "bcryptjs";
import { db, usersTable, sessionsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { logEntry } from "../lib/log.js";

const router = Router();

// POST /auth/register
router.post("/register", async (req, res) => {
  const { email, password, session_id } = req.body;

  if (!email || typeof email !== "string" || !password || typeof password !== "string") {
    return res.status(400).json({ error: "Email and password required" });
  }

  if (password.length < 8) {
    return res.status(400).json({ error: "Password must be at least 8 characters" });
  }

  try {
    const [existing] = await db.select({ id: usersTable.id }).from(usersTable).where(eq(usersTable.email, email.toLowerCase().trim()));
    if (existing) return res.status(409).json({ error: "Email already registered" });

    const password_hash = await bcrypt.hash(password, 10);
    const userId = randomUUID();

    // Migrate session XP if session_id provided
    let initialXp = 0;
    if (session_id) {
      const [session] = await db.select().from(sessionsTable).where(eq(sessionsTable.id, session_id));
      if (session) {
        initialXp = session.xp_balance;
        await db.update(sessionsTable).set({ user_id: userId }).where(eq(sessionsTable.id, session_id));
      }
    }

    await db.insert(usersTable).values({
      id: userId,
      email: email.toLowerCase().trim(),
      password_hash,
      xp_balance: initialXp,
      xp_total_earned: initialXp,
    });

    await logEntry("INFO", "AUTH", `User registered: ${email} (XP migrated from session: ${initialXp})`);

    res.json({ user_id: userId, email: email.toLowerCase().trim(), xp_balance: initialXp, token: userId });
  } catch (err) {
    await logEntry("ERROR", "AUTH", `Register failed: ${String(err)}`);
    res.status(500).json({ error: "Registration failed" });
  }
});

// POST /auth/login
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email || typeof email !== "string" || !password || typeof password !== "string") {
    return res.status(400).json({ error: "Email and password required" });
  }

  try {
    const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email.toLowerCase().trim()));

    if (!user || !user.password_hash) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) {
      await logEntry("WARN", "AUTH", `Failed login attempt: ${email}`);
      return res.status(401).json({ error: "Invalid credentials" });
    }

    await logEntry("INFO", "AUTH", `User login: ${email}`);

    res.json({ user_id: user.id, email: user.email, xp_balance: user.xp_balance, token: user.id });
  } catch (err) {
    await logEntry("ERROR", "AUTH", `Login failed: ${String(err)}`);
    res.status(500).json({ error: "Login failed" });
  }
});

export default router;
