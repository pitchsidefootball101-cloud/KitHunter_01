import { pgTable, text, integer, real, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const systemConfigTable = pgTable("system_config", {
  key: text("key").primaryKey(),
  int_value: integer("int_value"),
  float_value: real("float_value"),
  bool_value: boolean("bool_value"),
  text_value: text("text_value"),
});

export const insertSystemConfigSchema = createInsertSchema(systemConfigTable);
export type InsertSystemConfig = z.infer<typeof insertSystemConfigSchema>;
export type SystemConfig = typeof systemConfigTable.$inferSelect;
