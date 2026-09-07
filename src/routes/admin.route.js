import express from "express";
import {
  createCategory,
  createService,
  deleteCategory,
  deleteService,
  getAdminBookings,
  getAdminUsers,
  getDashboardStats,
  updateBookingStatus,
  updateCategory,
  updateService,
} from "../controllers/admin.controller.js";
import { authenticate, authorize } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.use(authenticate, authorize("ADMIN"));
router.get("/dashboard", getDashboardStats);
router.get("/bookings", getAdminBookings);
router.patch("/bookings/:id/status", updateBookingStatus);
router.post("/categories", createCategory);
router.put("/categories/:id", updateCategory);
router.delete("/categories/:id", deleteCategory);
router.post("/services", createService);
router.put("/services/:id", updateService);
router.delete("/services/:id", deleteService);
router.get("/users", getAdminUsers);

export default router;
