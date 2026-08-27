import express from "express";
import {
  getAdminBookings,
  getDashboardStats,
} from "../controllers/admin.controller.js";
import { authenticate, authorize } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.use(authenticate, authorize("ADMIN"));
router.get("/dashboard", getDashboardStats);
router.get("/bookings", getAdminBookings);

export default router;
