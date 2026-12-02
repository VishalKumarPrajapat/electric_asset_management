
import { Router } from "express";
 

import { authenticate } from "../middilewares/auth.middleware";

 


import express from 'express';
import { AuthController } from "../controllers/AuthController";

const router = express.Router();
const authController = new AuthController();

router.post('/login', authController.Login);
router.get('/me', authenticate, authController.GetMe);
router.post('/logout', authenticate, authController.Logout);

export default router; 
