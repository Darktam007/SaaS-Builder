import { Router } from "express";
import { db, diagnosesTable, revenueLeaksTable, businessProfilesTable } from "@workspace/db";
import { eq, and, desc } from "drizzle-orm";
import { requireAuth } from "./auth";
import OpenAI from "openai";

const router = Router();

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

router.get("/diagnoses", requireAuth, async (req: any, res): Promise<void> => {
  const userId = req.userId as string;
  const rows = await db.select().from(diagnosesTable).where(eq(diagnosesTable.userId, userId));
  res.json(rows.map(r => ({ ...r, supportingActions: JSON.parse(r.supportingActions || "[]") })));
});

// Generate AI diagnosis for a leak
router.post("/diagnoses/generate", requireAuth, async (req: any, res): Promise<void> => {
  const userId = req.userId as string;
  const { leakId } = req.body;

  if (!leakId) { res.status(400).json({ error: "leakId required" }); return; }

  const [leaks, profiles] = await Promise.all([
    db.select().from(revenueLeaksTable).where(eq(revenueLeaksTable.userId, userId)).orderBy(desc(revenueLeaksTable.revenueLossEstimate)),
    db.select().from(businessProfilesTable).where(eq(businessProfilesTable.userId, userId)).limit(1),
  ]);

  const leak = leaks.find(l => l.id === leakId) || leaks[0];
  if (!leak) { res.status(404).json({ error: "Leak not found" }); return; }

  const profile = profiles[0];

  if (!process.env.OPENAI_API_KEY) {
    res.status(503).json({ error: "OpenAI API key not configured" });
    return;
  }

  const context = `
Business: ${profile?.businessName || "SaaS/E-commerce"} (${profile?.industry || "Digital"})
Revenue Goal: $${profile?.revenueGoal?.toLocaleString() || "Unknown"}/mo

Revenue Leak to Diagnose:
- Title: ${leak.title}
- Type: ${leak.leakType?.replace(/_/g, " ")}
- Severity: ${leak.severity}
- Estimated Loss: $${leak.revenueLossEstimate?.toLocaleString()}
- Description: ${leak.description}
- AI Confidence: ${leak.confidenceScore}%
- Current Status: ${leak.status}

Other active leaks (context): ${leaks.filter(l => l.id !== leak.id).slice(0, 3).map(l => `${l.title} ($${l.revenueLossEstimate?.toLocaleString()})`).join(", ")}
  `.trim();

  const completion = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    max_tokens: 800,
    messages: [
      {
        role: "system",
        content: `You are a revenue intelligence expert. Diagnose revenue leaks with deep, specific analysis.
Return ONLY valid JSON with these exact keys:
- whatIsHappening: string (1-2 sentences, specific and data-driven)
- whyItIsHappening: string (2-3 sentences, root cause analysis)  
- financialImpact: string (1-2 sentences, quantify the impact and compounding effects)
- supportingEvidence: string (1-2 sentences, what data patterns indicate this)
- bestNextAction: string (1 clear, actionable sentence)
- supportingActions: array of 3 specific action strings
No markdown, no code blocks, just JSON.`,
      },
      { role: "user", content: `Diagnose this revenue leak:\n\n${context}` },
    ],
  });

  let parsed: any;
  try {
    const raw = completion.choices[0]?.message?.content || "{}";
    parsed = JSON.parse(raw.replace(/```json|```/g, "").trim());
  } catch {
    res.status(500).json({ error: "Failed to parse AI response" });
    return;
  }

  // Save to DB
  const [created] = await db.insert(diagnosesTable).values({
    userId,
    leakId: leak.id,
    whatIsHappening: parsed.whatIsHappening || leak.title,
    whyItIsHappening: parsed.whyItIsHappening || leak.description,
    financialImpact: parsed.financialImpact || `Estimated $${leak.revenueLossEstimate?.toLocaleString()} loss`,
    supportingEvidence: parsed.supportingEvidence || "Based on current metrics",
    bestNextAction: parsed.bestNextAction || "Review and address immediately",
    supportingActions: JSON.stringify(Array.isArray(parsed.supportingActions) ? parsed.supportingActions : []),
  }).returning();

  res.status(201).json({ ...created, supportingActions: JSON.parse(created.supportingActions || "[]") });
});

router.post("/diagnoses", requireAuth, async (req: any, res): Promise<void> => {
  const userId = req.userId as string;
  const { supportingActions, ...rest } = req.body;
  const [created] = await db.insert(diagnosesTable).values({
    userId,
    ...rest,
    supportingActions: JSON.stringify(supportingActions || []),
  }).returning();
  res.status(201).json({ ...created, supportingActions: JSON.parse(created.supportingActions || "[]") });
});

router.get("/diagnoses/:id", requireAuth, async (req: any, res): Promise<void> => {
  const userId = req.userId as string;
  const id = parseInt(req.params.id);
  const [row] = await db.select().from(diagnosesTable).where(and(eq(diagnosesTable.id, id), eq(diagnosesTable.userId, userId))).limit(1);
  if (!row) { res.status(404).json({ error: "Not found" }); return; }
  res.json({ ...row, supportingActions: JSON.parse(row.supportingActions || "[]") });
});

export default router;
