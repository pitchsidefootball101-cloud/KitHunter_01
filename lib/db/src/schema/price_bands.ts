import { pgTable, text, integer, boolean, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const priceBandsTable = pgTable("price_bands", {
  id: text("id").primaryKey(),
  label: text("label").notNull(),
  min: integer("min").notNull(),
  max: integer("max").notNull(),
  rounding: integer("rounding").notNull(),
  active: boolean("active").notNull().default(true),
  weight: real("weight").notNull().default(1.0),
});

export const insertPriceBandSchema = createInsertSchema(priceBandsTable);
export type InsertPriceBand = z.infer<typeof insertPriceBandSchema>;
export type PriceBand = typeof priceBandsTable.$inferSelect;
