import { pgTable, text, integer, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const xpTypeEnum = pgEnum("xp_type", ["EARN", "SPEND", "CORRECTION"]);
export const xpSourceEnum = pgEnum("xp_source", ["SPIN", "CLAIM", "ADMIN_CORRECTION"]);

export const xpTransactionsTable = pgTable("xp_transactions", {
  id: text("id").primaryKey(),
  user_id: text("user_id").notNull(),
  type: xpTypeEnum("type").notNull(),
  amount: integer("amount").notNull(),
  source: xpSourceEnum("source").notNull(),
  reference_id: text("reference_id"),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
  note: text("note"),
});

export const insertXpTransactionSchema = createInsertSchema(xpTransactionsTable);
export type InsertXpTransaction = z.infer<typeof insertXpTransactionSchema>;
export type XpTransaction = typeof xpTransactionsTable.$inferSelect;
