import { Router } from "express";
import { db, actionsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireAuth } from "./auth";

const router = Router();

router.get("/actions", requireAuth, async (req: any, res): Promise<void> => {
  const userId = req.userId as string;
  const { status, priority } = req.query as Record<string, string | undefined>;
  let rows = await db.select().from(actionsTable).where(eq(actionsTable.userId, userId));
  if (status) rows = rows.filter(r => r.status === status);
  if (priority) rows = rows.filter(r => r.priority === priority);
  res.json(rows);
});

router.post("/actions", requireAuth, async (req: any, res): Promise<void> => {
  const userId = req.userId as string;
  const [created] = await db.insert(actionsTable).values({ userId, ...req.body }).returning();
  res.status(201).json(created);
});

router.get("/actions/stats", requireAuth, async (req: any, res): Promise<void> => {
  const userId = req.userId as string;
  const rows = await db.select().from(actionsTable).where(eq(actionsTable.userId, userId));
  res.json({
    total: rows.length,
    notStarted: rows.filter(r => r.status === "not_started").length,
    inProgress: rows.filter(r => r.status === "in_progress").length,
    completed: rows.filter(r => r.status === "completed").length,
    totalExpectedRecovery: rows.reduce((s, r) => s + (r.expectedRevenueRecovery || 0), 0),
    totalActualRecovery: rows.filter(r => r.status === "completed").reduce((s, r) => s + (r.expectedRevenueRecovery || 0), 0),
  });
});

router.get("/actions/:id", requireAuth, async (req: any, res): Promise<void> => {
  const userId = req.userId as string;
  const id = parseInt(req.params.id);
  const [row] = await db.select().from(actionsTable).where(and(eq(actionsTable.id, id), eq(actionsTable.userId, userId))).limit(1);
  if (!row) { res.status(404).json({ error: "Not found" }); return; }
  res.json(row);
});

router.patch("/actions/:id", requireAuth, async (req: any, res): Promise<void> => {
  const userId = req.userId as string;
  const id = parseInt(req.params.id);
  const [updated] = await db.update(actionsTable).set({ ...req.body, updatedAt: new Date() }).where(and(eq(actionsTable.id, id), eq(actionsTable.userId, userId))).returning();
  if (!updated) { res.status(404).json({ error: "Not found" }); return; }
  res.json(updated);
});

router.delete("/actions/:id", requireAuth, async (req: any, res): Promise<void> => {
  const userId = req.userId as string;
  const id = parseInt(req.params.id);
  await db.delete(actionsTable).where(and(eq(actionsTable.id, id), eq(actionsTable.userId, userId)));
  res.status(204).end();
});

export default router;
