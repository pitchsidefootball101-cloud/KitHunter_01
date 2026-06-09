import { pgTable, text, integer, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const sizeEnum = pgEnum("jersey_size", ["S", "M", "L", "XL", "XXL"]);

export const inventoryItemsTable = pgTable("inventory_items", {
  id: text("id").primaryKey(),
  participant_id: text("participant_id").notNull(),
  size: sizeEnum("size").notNull(),
  quantity: integer("quantity").notNull().default(0),
  reserved: integer("reserved").notNull().default(0),
  fulfilled: integer("fulfilled").notNull().default(0),
  available: integer("available").notNull().default(0),
  last_updated: timestamp("last_updated").notNull().defaultNow(),
  updated_by: text("updated_by"),
  flag_out_of_stock: integer("flag_out_of_stock").notNull().default(0),
});

export const insertInventoryItemSchema = createInsertSchema(inventoryItemsTable);
export type InsertInventoryItem = z.infer<typeof insertInventoryItemSchema>;
export type InventoryItem = typeof inventoryItemsTable.$inferSelect;
