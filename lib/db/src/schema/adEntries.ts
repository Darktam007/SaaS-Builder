import { pgTable, serial, text, real, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const adEntriesTable = pgTable("ad_entries", {
  id: serial("id").primaryKey(),
  platform: text("platform").notNull().default("facebook"),
  industry: text("industry").notNull().default(""),
  objective: text("objective").notNull().default(""),
  format: text("format").notNull().default(""),
  region: text("region"),
  thumbnailUrl: text("thumbnail_url"),
  previewUrl: text("preview_url"),
  headline: text("headline"),
  adCopy: text("ad_copy"),
  engagementScore: real("engagement_score").notNull().default(0),
  creativeQualityScore: real("creative_quality_score").notNull().default(0),
  trendScore: real("trend_score").notNull().default(0),
  isTrending: boolean("is_trending").notNull().default(false),
  trendingPattern: text("trending_pattern"),
  hookAnalysis: text("hook_analysis"),
  ctaAnalysis: text("cta_analysis"),
  emotionalTriggers: text("emotional_triggers").notNull().default("[]"),
  offerAnalysis: text("offer_analysis"),
  creativeStrategyAnalysis: text("creative_strategy_analysis"),
  whyItWorks: text("why_it_works"),
  whichLeakItAddresses: text("which_leak_it_addresses"),
  aiInsight: text("ai_insight"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertAdEntrySchema = createInsertSchema(adEntriesTable).omit({ id: true, createdAt: true });
export type InsertAdEntry = z.infer<typeof insertAdEntrySchema>;
export type AdEntry = typeof adEntriesTable.$inferSelect;
