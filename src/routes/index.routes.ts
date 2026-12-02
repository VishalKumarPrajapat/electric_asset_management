import express from "express";
import areasRoutes from "./areas.routes";
import authRoutes from "./auth.routes";
import userAreaRoutes from "./user_area.routes";
import assetRoutes from "./assets.routes";
import assetHistoriesRoutes from "./asset_histories.routes";
import assetCategories from "./asset_category.routes";
import dashboard from "./dashboard.routes";


import usersRoutes from "./users.routes";
const router = express.Router();

/** Global Routes */
router.use("/areas", areasRoutes);
router.use("/auth", authRoutes);
router.use("/users", usersRoutes);
router.use("/user-areas", userAreaRoutes);
router.use("/asset-categories", assetCategories);
router.use("/assets", assetRoutes);
router.use("/asset-histories", assetHistoriesRoutes);
router.use("/dashboard", dashboard);
export default router;
