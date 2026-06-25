import { Router } from "express";
import { db, businessProfilesTable, revenueLeaksTable, actionsTable, impactRecordsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireAuth } from "./auth";
import OpenAI from "openai";

const router = Router();

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

router.get("/dashboard/summary", requireAuth, async (req: any, res): Promise<void> => {
  const userId = req.userId as string;
  const leaks = await db.select().from(revenueLeaksTable).where(eq(revenueLeaksTable.userId, userId)).orderBy(desc(revenueLeaksTable.revenueLossEstimate));
  const actions = await db.select().from(actionsTable).where(eq(actionsTable.userId, userId));
  const impacts = await db.select().from(impactRecordsTable).where(eq(impactRecordsTable.userId, userId));

  const openLeaks = leaks.filter(l => l.status === "open" || l.status === "in_progress");
  const criticalLeaks = leaks.filter(l => l.severity === "critical");
  const totalRevenueLoss = leaks.reduce((sum, l) => sum + (l.revenueLossEstimate || 0), 0);
  const openActions = actions.filter(a => a.status !== "completed");
  const completedActions = actions.filter(a => a.status === "completed");
  const revenueRecovered = impacts.reduce((sum, i) => sum + (i.revenueRecovered || 0), 0);

  const maxLoss = 100000;
  const healthScore = Math.max(10, Math.min(100, Math.round(100 - (totalRevenueLoss / maxLoss) * 40 - criticalLeaks.length * 5)));

  const bestNextAction = actions.find(a => a.isBestNextAction && a.status !== "completed") || null;
  const topLeaks = openLeaks.slice(0, 4);

  const recentActivity = [
    ...leaks.slice(0, 3).map(l => ({ id: l.id, type: "leak", title: `Leak Detected: ${l.title}`, description: l.description, timestamp: l.createdAt.toISOString(), severity: l.severity })),
    ...actions.slice(0, 2).map(a => ({ id: a.id, type: "action", title: `Action: ${a.title}`, description: a.description, timestamp: a.createdAt.toISOString(), severity: a.priority })),
  ].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()).slice(0, 5);

  res.json({
    revenueHealthScore: healthScore,
    revenueAtRisk: totalRevenueLoss,
    totalLeaks: leaks.length,
    criticalLeaks: criticalLeaks.length,
    openActions: openActions.length,
    completedActions: completedActions.length,
    revenueRecovered,
    topLeaks,
    bestNextAction,
    recentActivity,
  });
});

router.get("/dashboard/ai-executive-summary", requireAuth, async (req: any, res): Promise<void> => {
  const userId = req.userId as string;

  const [leaks, actions, impacts, profiles] = await Promise.all([
    db.select().from(revenueLeaksTable).where(eq(revenueLeaksTable.userId, userId)).orderBy(desc(revenueLeaksTable.revenueLossEstimate)),
    db.select().from(actionsTable).where(eq(actionsTable.userId, userId)),
    db.select().from(impactRecordsTable).where(eq(impactRecordsTable.userId, userId)),
    db.select().from(businessProfilesTable).where(eq(businessProfilesTable.userId, userId)).limit(1),
  ]);

  const profile = profiles[0];
  const totalLoss = leaks.reduce((sum, l) => sum + (l.revenueLossEstimate || 0), 0);
  const criticalCount = leaks.filter(l => l.severity === "critical").length;
  const highCount = leaks.filter(l => l.severity === "high").length;
  const totalRecovered = impacts.reduce((sum, i) => sum + (i.revenueRecovered || 0), 0);
  const completedActions = actions.filter(a => a.status === "completed").length;

  if (!process.env.OPENAI_API_KEY) {
    // Fallback if no key
    const urgencyLevel = criticalCount >= 3 ? "critical" : criticalCount >= 1 ? "high" : leaks.length > 0 ? "medium" : "low";
    res.json({
      summary: leaks.length === 0
        ? "Your revenue health looks clean. No leaks detected yet. Connect your platforms or enter data to start getting AI insights."
        : `Your business has ${leaks.length} active revenue leak${leaks.length > 1 ? "s" : ""} costing an estimated $${totalLoss.toLocaleString()} in lost revenue.`,
      keyInsights: [
        leaks.length > 0 ? `Top leak: ${leaks[0]?.leakType?.replace(/_/g, " ")} — $${leaks[0]?.revenueLossEstimate?.toLocaleString()} at risk` : "No active leaks detected",
        `${criticalCount} critical, ${highCount} high-priority issues require attention`,
        totalRecovered > 0 ? `$${totalRecovered.toLocaleString()} already recovered — keep going` : "Start fixing leaks to track recovery",
      ],
      topRecommendation: leaks.length > 0 ? `Address ${leaks[0]?.leakType?.replace(/_/g, " ")} first — $${leaks[0]?.revenueLossEstimate?.toLocaleString()} recovery opportunity` : "Connect your ad platforms to enable AI leak detection",
      urgencyLevel,
      generatedAt: new Date().toISOString(),
    });
    return;
  }

  const context = `
Business: ${profile?.businessName || "Unknown"} (${profile?.industry || "Unknown industry"})
Revenue Goal: $${profile?.revenueGoal?.toLocaleString() || "Not set"}/mo

Revenue Leaks (${leaks.length} total):
${leaks.slice(0, 6).map(l => `- [${l.severity.toUpperCase()}] ${l.title}: $${l.revenueLossEstimate?.toLocaleString()} loss, ${l.confidenceScore}% confidence, status: ${l.status}`).join("\n")}

Actions: ${actions.length} total, ${completedActions} completed
Impact: $${totalRecovered.toLocaleString()} recovered so far
  `.trim();

  const completion = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    max_tokens: 600,
    messages: [
      {
        role: "system",
        content: "You are a revenue intelligence analyst. Analyze business data and return ONLY valid JSON with keys: summary (2-3 sentence paragraph), keyInsights (array of exactly 3 concise strings), topRecommendation (1 sentence action). Be specific with numbers. No markdown.",
      },
      { role: "user", content: `Analyze this business revenue data and provide an executive summary:\n\n${context}` },
    ],
  });

  let parsed: any;
  try {
    const raw = completion.choices[0]?.message?.content || "{}";
    parsed = JSON.parse(raw.replace(/```json|```/g, "").trim());
  } catch {
    parsed = {
      summary: completion.choices[0]?.message?.content || "Unable to generate summary.",
      keyInsights: ["Review critical leaks immediately", "Focus on highest-ROI actions", "Track recovery metrics weekly"],
      topRecommendation: leaks.length > 0 ? `Address ${leaks[0]?.title} first` : "Connect data sources",
    };
  }

  const urgencyLevel = criticalCount >= 3 ? "critical" : criticalCount >= 1 ? "high" : leaks.length > 0 ? "medium" : "low";

  res.json({
    summary: parsed.summary || "",
    keyInsights: Array.isArray(parsed.keyInsights) ? parsed.keyInsights.slice(0, 3) : [],
    topRecommendation: parsed.topRecommendation || "",
    urgencyLevel,
    generatedAt: new Date().toISOString(),
  });
});

export default router;
