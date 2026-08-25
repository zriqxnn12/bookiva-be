import prisma from "../config/prisma.js";
import { successResponse } from "../helper/response.js";
import { makePayment } from "../services/payment.service.js";

export const createPayment = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const result = await makePayment(bookingId, req.user.id);

    return successResponse(res, 200, "Success", result);
  } catch (error) {
    throw error;
  }
};

export const handleWebHook = async (req, res) => {
  try {
    const webHookToken = req.headers["x-callback-token"];
    if (webHookToken !== process.env.XENDIT_WEBHOOK_TOKEN) {
      return res.status(401).json({
        success: false,
        message: "Invalid webhook token",
      });
    }

    const event = req.body;

    if (event.status === "PAID") {
      const payment = await prisma.payment.findFirst({
        where: { xendit_invoice_id: event.id },
      });

      if (payment) {
        await prisma.payment.update({
          where: { id: payment.id },
          data: {
            status: "PAID",
            payment_method: event.payment_method,
            paid_at: new Date(event.paid_at || Date.now()),
          },
        });

        await prisma.booking.update({
          where: { id: payment.booking_id },
          data: {
            booking_status: "CONFIRMED",
          },
        });
      }
    } else if (event.status === "EXPIRED") {
      const payment = await prisma.payment.findFirst({
        where: { xendit_invoice_id: event.id },
      });

      if (payment) {
        await prisma.payment.update({
          where: { id: payment.id },
          data: {
            status: "EXPIRED",
          },
        });

        await prisma.booking.update({
          where: { id: payment.booking_id },
          data: {
            booking_status: "CANCELLED",
          },
        });
      }
    }

    res.json({ success: true });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Webhook processing error",
    });
  }
};
