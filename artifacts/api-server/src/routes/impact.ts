import { Router } from "express";
import { db, impactRecordsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth } from "./auth";

const router = Router();

router.get("/impact", requireAuth, async (req: any, res) => {
  const userId = req.userId as string;
  const rows = await db.select().from(impactRecordsTable).where(eq(impactRecordsTable.userId, userId));
  res.json(rows);
});

router.post("/impact", requireAuth, async (req: any, res) => {
  const userId = req.userId as string;
  const [created] = await db.insert(impactRecordsTable).values({ userId, ...req.body }).returning();
  res.status(201).json(created);
});

router.get("/impact/summary", requireAuth, async (req: any, res) => {
  const userId = req.userId as string;
  const rows = await db.select().from(impactRecordsTable).where(eq(impactRecordsTable.userId, userId));
  const totalRevenueRecovered = rows.reduce((s, r) => s + (r.revenueRecovered || 0), 0);
  const conversionRows = rows.filter(r => r.metricName.toLowerCase().includes("conversion"));
  const campaignRows = rows.filter(r => r.metricName.toLowerCase().includes("campaign") || r.metricName.toLowerCase().includes("ctr"));
  const roiRows = rows.filter(r => r.metricName.toLowerCase().includes("roi") || r.metricName.toLowerCase().includes("roas"));
  const avg = (arr: typeof rows) => arr.length ? arr.reduce((s, r) => s + ((r.afterValue - r.beforeValue) / Math.max(r.beforeValue, 1)) * 100, 0) / arr.length : 0;
  res.json({
    totalRevenueRecovered,
    conversionImprovement: Math.round(avg(conversionRows) * 10) / 10,
    campaignImprovement: Math.round(avg(campaignRows) * 10) / 10,
    roiImprovement: Math.round(avg(roiRows) * 10) / 10,
    recordCount: rows.length,
    recentRecords: rows.slice(-5).reverse(),
  });
});

export default router;
