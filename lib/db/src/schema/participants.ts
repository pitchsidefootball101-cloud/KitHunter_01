import { pgTable, text, integer, real, pgEnum, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const participantStatusEnum = pgEnum("participant_status", ["ACTIVE", "ELIMINATED"]);

export const participantsTable = pgTable("participants", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  flag_asset: text("flag_asset").notNull().default(""),
  kit_image: text("kit_image").notNull().default(""),
  confederation: text("confederation").notNull(),
  world_cups_won: integer("world_cups_won").notNull().default(0),
  tournament_appearances: integer("tournament_appearances").notNull().default(0),
  band: integer("band").notNull().default(4),
  baseline_weight: real("baseline_weight").notNull().default(1.0),
  current_multiplier: real("current_multiplier").notNull().default(1.0),
  status: participantStatusEnum("status").notNull().default("ACTIVE"),
  eliminated_at: text("eliminated_at"),
  group: text("group").notNull().default(""),
});

export const insertParticipantSchema = createInsertSchema(participantsTable);
export type InsertParticipant = z.infer<typeof insertParticipantSchema>;
export type Participant = typeof participantsTable.$inferSelect;
