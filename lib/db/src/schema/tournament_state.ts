import { pgTable, text, integer, boolean, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const tournamentPhaseEnum = pgEnum("tournament_phase", [
  "PRE_TOURNAMENT",
  "GROUP_STAGE",
  "ROUND_OF_32",
  "ROUND_OF_16",
  "QUARTER_FINALS",
  "SEMI_FINALS",
  "THIRD_PLACE",
  "FINAL",
  "CONCLUDED",
]);

export const tournamentStateTable = pgTable("tournament_state", {
  id: integer("id").primaryKey().default(1),
  current_phase: tournamentPhaseEnum("current_phase").notNull().default("PRE_TOURNAMENT"),
  active_bands: integer("active_bands").notNull().default(4),
  participants_remaining: integer("participants_remaining").notNull().default(48),
  last_updated: timestamp("last_updated").notNull().defaultNow(),
  data_source: text("data_source").notNull().default("FIFA_OFFICIAL"),
  phase_locked: boolean("phase_locked").notNull().default(false),
});

export const insertTournamentStateSchema = createInsertSchema(tournamentStateTable);
export type InsertTournamentState = z.infer<typeof insertTournamentStateSchema>;
export type TournamentState = typeof tournamentStateTable.$inferSelect;
