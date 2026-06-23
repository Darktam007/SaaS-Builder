import { Router, type IRouter } from "express";
import healthRouter from "./health";
import onboardingRouter from "./onboarding";
import dashboardRouter from "./dashboard";
import leaksRouter from "./leaks";
import diagnosesRouter from "./diagnoses";
import actionsRouter from "./actions";
import impactRouter from "./impact";
import adsRouter from "./ads";
import collectionsRouter from "./collections";
import integrationsRouter from "./integrations";

const router: IRouter = Router();

router.use(healthRouter);
router.use(onboardingRouter);
router.use(dashboardRouter);
router.use(leaksRouter);
router.use(diagnosesRouter);
router.use(actionsRouter);
router.use(impactRouter);
router.use(adsRouter);
router.use(collectionsRouter);
router.use(integrationsRouter);

export default router;
