import { Router } from "express";

import { DashboardController } from "../controllers/DashboardController";
import { authenticate } from "../middilewares/auth.middleware";

const router = Router();
const dashboardController = new DashboardController();

router.get("/", authenticate, dashboardController.GetDashboard);

export default router;