import { pgTable, text, integer, boolean, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const claimPaymentStatusEnum = pgEnum("claim_payment_status", ["PENDING", "PAID", "FAILED", "REFUNDED"]);

export const claimsTable = pgTable("claims", {
  id: text("id").primaryKey(),
  user_id: text("user_id").notNull(),
  spin_event_id: text("spin_event_id").notNull(),
  participant_id: text("participant_id").notNull(),
  price: integer("price").notNull(),
  payment_status: claimPaymentStatusEnum("payment_status").notNull().default("PENDING"),
  payment_ref: text("payment_ref"),
  prediction_active: boolean("prediction_active").notNull().default(false),
  refund_eligible: boolean("refund_eligible").notNull().default(true),
  refund_issued: boolean("refund_issued").notNull().default(false),
  created_at: timestamp("created_at").notNull().defaultNow(),
  fulfilled: boolean("fulfilled").notNull().default(false),
  fulfilled_at: timestamp("fulfilled_at"),
});

export const insertClaimSchema = createInsertSchema(claimsTable);
export type InsertClaim = z.infer<typeof insertClaimSchema>;
export type Claim = typeof claimsTable.$inferSelect;
