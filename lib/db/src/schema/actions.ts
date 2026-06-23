import { pgTable, serial, text, integer, real, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const actionsTable = pgTable("actions", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  leakId: integer("leak_id"),
  diagnosisId: integer("diagnosis_id"),
  title: text("title").notNull(),
  description: text("description").notNull().default(""),
  effortLevel: text("effort_level").notNull().default("medium"),
  priority: text("priority").notNull().default("medium"),
  estimatedImpact: text("estimated_impact").notNull().default(""),
  expectedRevenueRecovery: real("expected_revenue_recovery").notNull().default(0),
  status: text("status").notNull().default("not_started"),
  isBestNextAction: boolean("is_best_next_action").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertActionSchema = createInsertSchema(actionsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertAction = z.infer<typeof insertActionSchema>;
export type Action = typeof actionsTable.$inferSelect;
