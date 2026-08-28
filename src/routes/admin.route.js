import express from "express";
import {
  getAdminBookings,
  getAdminServices,
  getAdminUsers,
  getDashboardStats,
  updateBookingStatus,
} from "../controllers/admin.controller.js";
import { authenticate, authorize } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.use(authenticate, authorize("ADMIN"));
router.get("/dashboard", getDashboardStats);
router.get("/bookings", getAdminBookings);
router.patch("/bookings/:id/status", updateBookingStatus);
router.get("/services", getAdminServices);
router.get("/users", getAdminUsers);

export default router;
