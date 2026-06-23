import { pgTable, serial, text, real, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const revenueLeaksTable = pgTable("revenue_leaks", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  leakType: text("leak_type").notNull(),
  severity: text("severity").notNull().default("medium"),
  status: text("status").notNull().default("open"),
  revenueLossEstimate: real("revenue_loss_estimate").notNull().default(0),
  confidenceScore: real("confidence_score").notNull().default(0),
  rootCause: text("root_cause").notNull().default(""),
  evidence: text("evidence").notNull().default(""),
  title: text("title").notNull(),
  description: text("description").notNull().default(""),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertRevenueLeakSchema = createInsertSchema(revenueLeaksTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertRevenueLeak = z.infer<typeof insertRevenueLeakSchema>;
export type RevenueLeak = typeof revenueLeaksTable.$inferSelect;
