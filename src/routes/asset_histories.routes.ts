import { Router } from "express";

import { AssetHistoriesController } from "../controllers/AssetHistoriesController";
import { authenticate } from "../middilewares/auth.middleware";

const router = Router();
const assetHistoriesController = new AssetHistoriesController();

router.get("/", authenticate, assetHistoriesController.List);
router.get("/asset/:asset_id", authenticate, assetHistoriesController.AssetHistory);
router.get("/:id", authenticate, assetHistoriesController.Details);

export default router;