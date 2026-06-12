import { pgTable, text, integer, real, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const userChannelEnum = pgEnum("user_channel", ["GENERAL", "ADMIN"]);

export const usersTable = pgTable("users", {
  id: text("id").primaryKey(),
  email: text("email").notNull().unique(),
  password_hash: text("password_hash"),
  channel: userChannelEnum("channel").notNull().default("GENERAL"),
  created_at: timestamp("created_at").notNull().defaultNow(),
  xp_balance: integer("xp_balance").notNull().default(0),
  xp_total_earned: integer("xp_total_earned").notNull().default(0),
  xp_multiplier: real("xp_multiplier").notNull().default(1.0),
  prediction: text("prediction"),
});

export const insertUserSchema = createInsertSchema(usersTable);
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof usersTable.$inferSelect;
