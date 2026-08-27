import express from "express";
import { getDashboardStats } from "../controllers/admin.controller.js";
import { authenticate, authorize } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.use(authenticate, authorize("ADMIN"));
router.get("/dashboard", getDashboardStats);

export default router;
