
import { Router } from "express";

import express from 'express';
import { USersController } from "../controllers/UsersController";
import { authenticate } from "../middilewares/auth.middleware";

const router = express.Router();
const usersController = new USersController();

router.post("/", usersController.Create);
router.put("/:id", usersController.Update);
router.delete("/:id", usersController.Delete);
export default router; 
