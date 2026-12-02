
import { Router } from "express";

import { UserAreasController } from "../controllers/UserAreasController";
import { authenticate, isAdmin } from "../middilewares/auth.middleware";

const router = Router();

const userAreasController = new UserAreasController();
 
router.post("/", authenticate, isAdmin, userAreasController.Create); 
router.get("/:user_id", authenticate, isAdmin, userAreasController.List); 
router.put("/:id", authenticate, isAdmin, userAreasController.Update); 
router.delete("/:id", authenticate, isAdmin, userAreasController.Delete);

export default router;
