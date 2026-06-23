import { Router } from "express";
import { db, adEntriesTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireAuth } from "./auth";

const router = Router();

router.get("/ads", requireAuth, async (req: any, res): Promise<void> => {
  const { platform, industry, objective, format, keyword } = req.query as Record<string, string | undefined>;
  let rows = await db.select().from(adEntriesTable).orderBy(desc(adEntriesTable.trendScore));
  if (platform) rows = rows.filter(r => r.platform === platform);
  if (industry) rows = rows.filter(r => r.industry?.toLowerCase().includes(industry.toLowerCase()));
  if (objective) rows = rows.filter(r => r.objective?.toLowerCase().includes(objective.toLowerCase()));
  if (format) rows = rows.filter(r => r.format === format);
  if (keyword) rows = rows.filter(r => r.headline?.toLowerCase().includes(keyword.toLowerCase()) || r.adCopy?.toLowerCase().includes(keyword.toLowerCase()));
  res.json(rows.map(r => ({ ...r, emotionalTriggers: JSON.parse(r.emotionalTriggers || "[]") })));
});

router.post("/ads", requireAuth, async (req: any, res): Promise<void> => {
  const { emotionalTriggers, ...rest } = req.body;
  const [created] = await db.insert(adEntriesTable).values({
    ...rest,
    emotionalTriggers: JSON.stringify(emotionalTriggers || []),
  }).returning();
  res.status(201).json({ ...created, emotionalTriggers: JSON.parse(created.emotionalTriggers || "[]") });
});

router.get("/ads/trending", requireAuth, async (req: any, res): Promise<void> => {
  const { platform } = req.query as { platform?: string };
  let rows = await db.select().from(adEntriesTable).where(eq(adEntriesTable.isTrending, true)).orderBy(desc(adEntriesTable.trendScore));
  if (platform) rows = rows.filter(r => r.platform === platform);
  res.json(rows.map(r => ({ ...r, emotionalTriggers: JSON.parse(r.emotionalTriggers || "[]") })));
});

router.get("/ads/:id", requireAuth, async (req: any, res): Promise<void> => {
  const id = parseInt(req.params.id);
  const [row] = await db.select().from(adEntriesTable).where(eq(adEntriesTable.id, id)).limit(1);
  if (!row) { res.status(404).json({ error: "Not found" }); return; }
  res.json({ ...row, emotionalTriggers: JSON.parse(row.emotionalTriggers || "[]") });
});

router.post("/ads/:id/analyze", requireAuth, async (req: any, res): Promise<void> => {
  const id = parseInt(req.params.id);
  const [row] = await db.select().from(adEntriesTable).where(eq(adEntriesTable.id, id)).limit(1);
  if (!row) { res.status(404).json({ error: "Not found" }); return; }
  res.json({
    hookAnalysis: row.hookAnalysis || "This ad opens with a direct problem statement that immediately resonates with the target audience's pain point, creating instant emotional engagement.",
    ctaAnalysis: row.ctaAnalysis || "The CTA creates urgency through time-limited framing and action-oriented language that reduces friction to conversion.",
    emotionalTriggers: JSON.parse(row.emotionalTriggers || "[]").length > 0 ? JSON.parse(row.emotionalTriggers) : ["fear of missing out", "social proof", "urgency", "authority"],
    offerAnalysis: row.offerAnalysis || "The offer is positioned as high-value with low risk, reducing the psychological barrier to purchase.",
    creativeStructure: "Hook → Problem Agitation → Solution Reveal → Social Proof → CTA — a proven conversion-optimized structure.",
    whyItWorks: row.whyItWorks || "This ad works because it speaks directly to a specific pain point, provides immediate credibility, and removes risk from the decision.",
    problemSolved: "Reduces purchase hesitation and increases conversion rate for cold traffic audiences.",
    leakAddressed: row.whichLeakItAddresses || "Conversion leak — addresses the gap between ad click and purchase completion.",
  });
});

router.post("/ads/:id/apply-strategy", requireAuth, async (req: any, res): Promise<void> => {
  const id = parseInt(req.params.id);
  const [row] = await db.select().from(adEntriesTable).where(eq(adEntriesTable.id, id)).limit(1);
  if (!row) { res.status(404).json({ error: "Not found" }); return; }
  const headline = row.headline || "Transform your results";
  res.json({
    adCopyVariations: [
      `${headline} — but without the guesswork. Here's exactly how.`,
      `Most businesses struggle with this. You don't have to.`,
      `The hidden reason your ${row.objective || "campaigns"} aren't converting (and the fix).`,
    ],
    hookVariations: [
      "Stop wasting ad budget on guesswork.",
      `If you're in ${row.industry || "business"}, you need to see this.`,
      "This changed everything for businesses like yours.",
    ],
    ctaSuggestions: [
      "Start Free Analysis →",
      "Get Your Fix Now",
      "See My Results",
      "Claim Free Audit",
    ],
    funnelSuggestions: [
      "Lead with a free audit offer to reduce friction on cold audiences",
      "Use retargeting with case study content for warm audiences",
      "Add a video testimonial mid-funnel for social proof reinforcement",
    ],
    landingPageSuggestions: [
      "Open with the specific problem this ad promises to solve",
      "Include 3 bullet points of credibility above the fold",
      "Add a countdown timer or limited-seat CTA for urgency",
    ],
    offerSuggestions: [
      "Free 15-minute revenue audit call",
      "Free first month / no credit card required",
      "Results guarantee — or your money back",
    ],
  });
});

export default router;
