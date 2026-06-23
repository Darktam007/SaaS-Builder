import { pgTable, serial, text, integer, real, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const impactRecordsTable = pgTable("impact_records", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  actionId: integer("action_id"),
  leakId: integer("leak_id"),
  metricName: text("metric_name").notNull(),
  beforeValue: real("before_value").notNull().default(0),
  afterValue: real("after_value").notNull().default(0),
  unit: text("unit").notNull().default(""),
  revenueRecovered: real("revenue_recovered").notNull().default(0),
  notes: text("notes"),
  recordedAt: timestamp("recorded_at").notNull().defaultNow(),
});

export const insertImpactRecordSchema = createInsertSchema(impactRecordsTable).omit({ id: true, recordedAt: true });
export type InsertImpactRecord = z.infer<typeof insertImpactRecordSchema>;
export type ImpactRecord = typeof impactRecordsTable.$inferSelect;
