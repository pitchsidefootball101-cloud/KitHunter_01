import { pgTable, text, integer, real, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const spinOutcomeEnum = pgEnum("spin_outcome", ["CLAIMED", "RESPUN", "PENDING"]);

export const spinEventsTable = pgTable("spin_events", {
  id: text("id").primaryKey(),
  session_id: text("session_id").notNull(),
  user_id: text("user_id"),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
  participant_id: text("participant_id").notNull(),
  price: integer("price").notNull(),
  price_band: text("price_band").notNull(),
  phase: text("phase").notNull(),
  multiplier_applied: real("multiplier_applied").notNull().default(1.0),
  outcome: spinOutcomeEnum("outcome").notNull().default("PENDING"),
});

export const insertSpinEventSchema = createInsertSchema(spinEventsTable);
export type InsertSpinEvent = z.infer<typeof insertSpinEventSchema>;
export type SpinEvent = typeof spinEventsTable.$inferSelect;
