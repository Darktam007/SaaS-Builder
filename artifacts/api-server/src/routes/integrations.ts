import { Router } from "express";
import { db, integrationsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireAuth } from "./auth";

const router = Router();

router.get("/integrations", requireAuth, async (req: any, res) => {
  const userId = req.userId as string;
  const rows = await db.select().from(integrationsTable).where(eq(integrationsTable.userId, userId));
  res.json(rows);
});

router.post("/integrations", requireAuth, async (req: any, res) => {
  const userId = req.userId as string;
  const [created] = await db.insert(integrationsTable).values({
    userId,
    ...req.body,
    status: "connected",
    dataHealth: "good",
    lastSync: new Date(),
  }).returning();
  res.status(201).json(created);
});

router.get("/integrations/:id", requireAuth, async (req: any, res): Promise<void> => {
  const userId = req.userId as string;
  const id = parseInt(req.params.id);
  const [row] = await db.select().from(integrationsTable).where(and(eq(integrationsTable.id, id), eq(integrationsTable.userId, userId))).limit(1);
  if (!row) { res.status(404).json({ error: "Not found" }); return; }
  res.json(row);
});

router.patch("/integrations/:id", requireAuth, async (req: any, res): Promise<void> => {
  const userId = req.userId as string;
  const id = parseInt(req.params.id);
  const [updated] = await db.update(integrationsTable).set({ ...req.body, updatedAt: new Date() }).where(and(eq(integrationsTable.id, id), eq(integrationsTable.userId, userId))).returning();
  if (!updated) { res.status(404).json({ error: "Not found" }); return; }
  res.json(updated);
});

router.delete("/integrations/:id", requireAuth, async (req: any, res) => {
  const userId = req.userId as string;
  const id = parseInt(req.params.id);
  await db.delete(integrationsTable).where(and(eq(integrationsTable.id, id), eq(integrationsTable.userId, userId)));
  res.status(204).end();
});

export default router;
