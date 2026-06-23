import { Router } from "express";
import { db, businessProfilesTable, revenueLeaksTable, actionsTable, impactRecordsTable } from "@workspace/db";
import { eq, and, desc, sql } from "drizzle-orm";
import { requireAuth } from "./auth";

const router = Router();

router.get("/dashboard/summary", requireAuth, async (req: any, res) => {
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

  // Revenue health score: 100 - (loss / max(loss,1) * 40) - (criticalLeaks.length * 5)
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

router.get("/dashboard/ai-executive-summary", requireAuth, async (req: any, res) => {
  const userId = req.userId as string;
  const leaks = await db.select().from(revenueLeaksTable).where(eq(revenueLeaksTable.userId, userId));
  const totalLoss = leaks.reduce((sum, l) => sum + (l.revenueLossEstimate || 0), 0);
  const criticalCount = leaks.filter(l => l.severity === "critical").length;
  const urgencyLevel = criticalCount >= 3 ? "critical" : criticalCount >= 1 ? "high" : leaks.length > 0 ? "medium" : "low";

  res.json({
    summary: leaks.length === 0
      ? "Your revenue health looks clean. No leaks detected yet. Connect your platforms or enter manual data to start getting AI-powered insights."
      : `Your business has ${leaks.length} active revenue leak${leaks.length > 1 ? "s" : ""} costing an estimated $${totalLoss.toLocaleString()} in lost revenue. ${criticalCount > 0 ? `${criticalCount} critical issue${criticalCount > 1 ? "s" : ""} require immediate attention.` : "Focus on the high-priority recommendations below to recover revenue quickly."}`,
    keyInsights: [
      leaks.length > 0 ? `Top leak type: ${leaks[0]?.leakType?.replace(/_/g, " ")} — $${leaks[0]?.revenueLossEstimate?.toLocaleString()} at risk` : "No active leaks — connect platforms to start monitoring",
      `Revenue health score indicates ${urgencyLevel === "critical" ? "critical issues" : urgencyLevel === "high" ? "significant areas for improvement" : "moderate performance"}`,
      `Focus on conversion optimization to recover the most revenue in the shortest timeframe`,
    ],
    topRecommendation: leaks.length > 0 ? `Address your ${leaks[0]?.leakType?.replace(/_/g, " ")} immediately — estimated $${leaks[0]?.revenueLossEstimate?.toLocaleString()} recovery opportunity` : "Connect your ad platforms and analytics to enable AI leak detection",
    urgencyLevel,
    generatedAt: new Date().toISOString(),
  });
});

export default router;
