import { pgTable, text, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const logSeverityEnum = pgEnum("log_severity", ["INFO", "WARN", "ERROR", "CRITICAL"]);

export const logEntriesTable = pgTable("log_entries", {
  id: text("id").primaryKey(),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
  severity: logSeverityEnum("severity").notNull().default("INFO"),
  module: text("module").notNull(),
  message: text("message").notNull(),
  stack: text("stack"),
  user_id: text("user_id"),
  request_id: text("request_id"),
});

export const insertLogEntrySchema = createInsertSchema(logEntriesTable);
export type InsertLogEntry = z.infer<typeof insertLogEntrySchema>;
export type LogEntry = typeof logEntriesTable.$inferSelect;
