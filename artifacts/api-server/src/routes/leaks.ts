import { Router } from "express";
import { db, revenueLeaksTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireAuth } from "./auth";

const router = Router();

router.get("/leaks", requireAuth, async (req: any, res) => {
  const userId = req.userId as string;
  const { severity, leakType, status } = req.query as Record<string, string | undefined>;
  let rows = await db.select().from(revenueLeaksTable).where(eq(revenueLeaksTable.userId, userId));
  if (severity) rows = rows.filter(r => r.severity === severity);
  if (leakType) rows = rows.filter(r => r.leakType === leakType);
  if (status) rows = rows.filter(r => r.status === status);
  res.json(rows);
});

router.post("/leaks", requireAuth, async (req: any, res) => {
  const userId = req.userId as string;
  const [created] = await db.insert(revenueLeaksTable).values({ userId, ...req.body }).returning();
  res.status(201).json(created);
});

router.get("/leaks/stats", requireAuth, async (req: any, res) => {
  const userId = req.userId as string;
  const rows = await db.select().from(revenueLeaksTable).where(eq(revenueLeaksTable.userId, userId));
  const byType: Record<string, number> = {};
  const bySeverity: Record<string, number> = {};
  let totalRevenueLoss = 0;
  let resolvedCount = 0;
  for (const r of rows) {
    byType[r.leakType] = (byType[r.leakType] || 0) + 1;
    bySeverity[r.severity] = (bySeverity[r.severity] || 0) + 1;
    totalRevenueLoss += r.revenueLossEstimate || 0;
    if (r.status === "resolved") resolvedCount++;
  }
  res.json({ total: rows.length, byType, bySeverity, totalRevenueLoss, resolvedCount });
});

router.get("/leaks/:id", requireAuth, async (req: any, res): Promise<void> => {
  const userId = req.userId as string;
  const id = parseInt(req.params.id);
  const [row] = await db.select().from(revenueLeaksTable).where(and(eq(revenueLeaksTable.id, id), eq(revenueLeaksTable.userId, userId))).limit(1);
  if (!row) { res.status(404).json({ error: "Not found" }); return; }
  res.json(row);
});

router.patch("/leaks/:id", requireAuth, async (req: any, res): Promise<void> => {
  const userId = req.userId as string;
  const id = parseInt(req.params.id);
  const [updated] = await db.update(revenueLeaksTable).set({ ...req.body, updatedAt: new Date() }).where(and(eq(revenueLeaksTable.id, id), eq(revenueLeaksTable.userId, userId))).returning();
  if (!updated) { res.status(404).json({ error: "Not found" }); return; }
  res.json(updated);
});

router.delete("/leaks/:id", requireAuth, async (req: any, res) => {
  const userId = req.userId as string;
  const id = parseInt(req.params.id);
  await db.delete(revenueLeaksTable).where(and(eq(revenueLeaksTable.id, id), eq(revenueLeaksTable.userId, userId)));
  res.status(204).end();
});

export default router;
