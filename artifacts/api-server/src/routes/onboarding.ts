import { Router } from "express";
import { db, businessProfilesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth } from "./auth";

const router = Router();

router.get("/onboarding/profile", requireAuth, async (req: any, res): Promise<void> => {
  const userId = req.userId as string;
  const [profile] = await db.select().from(businessProfilesTable).where(eq(businessProfilesTable.userId, userId)).limit(1);
  if (!profile) { res.status(404).json({ error: "Not found" }); return; }
  res.json(profile);
});

router.post("/onboarding/profile", requireAuth, async (req: any, res): Promise<void> => {
  const userId = req.userId as string;
  const existing = await db.select().from(businessProfilesTable).where(eq(businessProfilesTable.userId, userId)).limit(1);
  if (existing.length > 0) {
    const [updated] = await db
      .update(businessProfilesTable)
      .set({ ...req.body, updatedAt: new Date() })
      .where(eq(businessProfilesTable.userId, userId))
      .returning();
    res.status(201).json(updated); return;
  }
  const [created] = await db
    .insert(businessProfilesTable)
    .values({ userId, ...req.body })
    .returning();
  res.status(201).json(created);
});

router.patch("/onboarding/profile", requireAuth, async (req: any, res): Promise<void> => {
  const userId = req.userId as string;
  const [updated] = await db
    .update(businessProfilesTable)
    .set({ ...req.body, updatedAt: new Date() })
    .where(eq(businessProfilesTable.userId, userId))
    .returning();
  if (!updated) { res.status(404).json({ error: "Not found" }); return; }
  res.json(updated);
});

router.get("/onboarding/status", requireAuth, async (req: any, res): Promise<void> => {
  const userId = req.userId as string;
  const [profile] = await db.select().from(businessProfilesTable).where(eq(businessProfilesTable.userId, userId)).limit(1);
  if (!profile) { res.json({ step: 1, complete: false, role: null }); return; }
  res.json({ step: profile.onboardingStep, complete: profile.onboardingComplete, role: profile.role });
});

export default router;
