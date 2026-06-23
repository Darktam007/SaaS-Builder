import { Router } from "express";
import { db, diagnosesTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireAuth } from "./auth";

const router = Router();

router.get("/diagnoses", requireAuth, async (req: any, res) => {
  const userId = req.userId as string;
  const rows = await db.select().from(diagnosesTable).where(eq(diagnosesTable.userId, userId));
  res.json(rows.map(r => ({ ...r, supportingActions: JSON.parse(r.supportingActions || "[]") })));
});

router.post("/diagnoses", requireAuth, async (req: any, res) => {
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
