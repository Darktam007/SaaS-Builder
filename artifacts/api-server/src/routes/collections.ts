import { Router } from "express";
import { db, collectionsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireAuth } from "./auth";

const router = Router();

const parse = (c: any) => ({ ...c, adIds: JSON.parse(c.adIds || "[]"), adCount: JSON.parse(c.adIds || "[]").length });

router.get("/collections", requireAuth, async (req: any, res): Promise<void> => {
  const userId = req.userId as string;
  const rows = await db.select().from(collectionsTable).where(eq(collectionsTable.userId, userId));
  res.json(rows.map(parse));
});

router.post("/collections", requireAuth, async (req: any, res): Promise<void> => {
  const userId = req.userId as string;
  const [created] = await db.insert(collectionsTable).values({ userId, ...req.body }).returning();
  res.status(201).json(parse(created));
});

router.get("/collections/:id", requireAuth, async (req: any, res): Promise<void> => {
  const userId = req.userId as string;
  const id = parseInt(req.params.id);
  const [row] = await db.select().from(collectionsTable).where(and(eq(collectionsTable.id, id), eq(collectionsTable.userId, userId))).limit(1);
  if (!row) { res.status(404).json({ error: "Not found" }); return; }
  res.json(parse(row));
});

router.patch("/collections/:id", requireAuth, async (req: any, res): Promise<void> => {
  const userId = req.userId as string;
  const id = parseInt(req.params.id);
  const [updated] = await db.update(collectionsTable).set({ ...req.body, updatedAt: new Date() }).where(and(eq(collectionsTable.id, id), eq(collectionsTable.userId, userId))).returning();
  if (!updated) { res.status(404).json({ error: "Not found" }); return; }
  res.json(parse(updated));
});

router.delete("/collections/:id", requireAuth, async (req: any, res): Promise<void> => {
  const userId = req.userId as string;
  const id = parseInt(req.params.id);
  await db.delete(collectionsTable).where(and(eq(collectionsTable.id, id), eq(collectionsTable.userId, userId)));
  res.status(204).end();
});

router.post("/collections/:id/ads", requireAuth, async (req: any, res): Promise<void> => {
  const userId = req.userId as string;
  const id = parseInt(req.params.id);
  const { adId } = req.body;
  const [row] = await db.select().from(collectionsTable).where(and(eq(collectionsTable.id, id), eq(collectionsTable.userId, userId))).limit(1);
  if (!row) { res.status(404).json({ error: "Not found" }); return; }
  const existing = JSON.parse(row.adIds || "[]") as number[];
  if (!existing.includes(adId)) existing.push(adId);
  const [updated] = await db.update(collectionsTable).set({ adIds: JSON.stringify(existing), updatedAt: new Date() }).where(eq(collectionsTable.id, id)).returning();
  res.json(parse(updated));
});

router.delete("/collections/:id/ads/:adId", requireAuth, async (req: any, res): Promise<void> => {
  const userId = req.userId as string;
  const id = parseInt(req.params.id);
  const adId = parseInt(req.params.adId);
  const [row] = await db.select().from(collectionsTable).where(and(eq(collectionsTable.id, id), eq(collectionsTable.userId, userId))).limit(1);
  if (!row) { res.status(404).json({ error: "Not found" }); return; }
  const existing = (JSON.parse(row.adIds || "[]") as number[]).filter(x => x !== adId);
  await db.update(collectionsTable).set({ adIds: JSON.stringify(existing), updatedAt: new Date() }).where(eq(collectionsTable.id, id));
  res.status(204).end();
});

export default router;
