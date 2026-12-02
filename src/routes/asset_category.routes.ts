
import { Router } from "express";
import { AssetCategoryController } from "../controllers/assetCategoryController";
import { authenticate, isAdmin } from "../middilewares/auth.middleware";

const router = Router();
const assetCategoryController = new AssetCategoryController();

router.post("/", authenticate, isAdmin, assetCategoryController.Create);
router.get("/", authenticate, assetCategoryController.List);
router.get("/:id", authenticate, assetCategoryController.Details);
router.put("/:id", authenticate, isAdmin, assetCategoryController.Update);
router.delete("/:id", authenticate, isAdmin, assetCategoryController.Delete);

export default router;
