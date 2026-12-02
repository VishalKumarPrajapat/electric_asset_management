import express from 'express';
import { AreasController } from '../controllers/AreasController';

const router = express.Router();
const areasController = new AreasController();
 
router.post("/", areasController.Create); 
router.get("/list/:head_office_id", areasController.List); 
router.get("/:id", areasController.Details); 
router.put("/:id", areasController.Update); 
router.delete("/:id", areasController.Delete);
export default router; 
