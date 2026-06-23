import { pgTable, serial, text, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const diagnosesTable = pgTable("diagnoses", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  leakId: integer("leak_id"),
  whatIsHappening: text("what_is_happening").notNull().default(""),
  whyItIsHappening: text("why_it_is_happening").notNull().default(""),
  financialImpact: text("financial_impact").notNull().default(""),
  supportingEvidence: text("supporting_evidence").notNull().default(""),
  recommendedFix: text("recommended_fix").notNull().default(""),
  bestNextAction: text("best_next_action").notNull().default(""),
  supportingActions: text("supporting_actions").notNull().default("[]"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertDiagnosisSchema = createInsertSchema(diagnosesTable).omit({ id: true, createdAt: true });
export type InsertDiagnosis = z.infer<typeof insertDiagnosisSchema>;
export type Diagnosis = typeof diagnosesTable.$inferSelect;
