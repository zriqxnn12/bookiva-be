import express from "express";
import {
  cancelBookingById,
  createBooking,
  getBookingById,
} from "../controllers/booking.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.use(authenticate);
router.post("/", createBooking);
router.get("/:id", getBookingById);
router.patch("/:id/cancel", cancelBookingById);

export default router;
