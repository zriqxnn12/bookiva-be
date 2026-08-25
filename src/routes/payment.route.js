import express from "express";
import {
  createPayment,
  handleWebHook,
} from "../controllers/payment.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.post("/webhook", handleWebHook);
router.use(authenticate);
router.post("/:bookingId/create", createPayment);

export default router;
