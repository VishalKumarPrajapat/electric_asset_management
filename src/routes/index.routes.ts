import express from "express";
import areasRoutes from "./areas.routes";

import authRoutes from "./auth.routes";

import usersRoutes from "./users.routes";
const router = express.Router();

/** Global Routes */
router.use("/areas", areasRoutes);
router.use("/auth", authRoutes);
router.use("/users", usersRoutes);
export default router;
