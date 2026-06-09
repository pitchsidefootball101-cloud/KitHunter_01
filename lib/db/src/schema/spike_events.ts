import { pgTable, text, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const spikeStatusEnum = pgEnum("spike_status", ["UPCOMING", "LIVE", "CONCLUDED"]);

export const spikeEventsTable = pgTable("spike_events", {
  id: text("id").primaryKey(),
  match_id: text("match_id").notNull(),
  team_a: text("team_a").notNull(),
  team_b: text("team_b").notNull(),
  kickoff: timestamp("kickoff").notNull(),
  status: spikeStatusEnum("status").notNull().default("UPCOMING"),
  narrative: text("narrative").notNull().default(""),
  display_from: timestamp("display_from").notNull(),
  display_until: timestamp("display_until").notNull(),
});

export const insertSpikeEventSchema = createInsertSchema(spikeEventsTable);
export type InsertSpikeEvent = z.infer<typeof insertSpikeEventSchema>;
export type SpikeEvent = typeof spikeEventsTable.$inferSelect;
