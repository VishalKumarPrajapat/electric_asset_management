import { Router } from "express";

import { AssetsController } from "../controllers/AssetsController";
import { authenticate } from "../middilewares/auth.middleware";

const router = Router();
const assetsController = new AssetsController();

router.post("/", authenticate, assetsController.Create);
router.get("/", authenticate, assetsController.List);
router.get("/:id", authenticate, assetsController.Details);
router.put("/:id", authenticate, assetsController.Update);
router.delete("/:id", authenticate, assetsController.Delete);

export default router;