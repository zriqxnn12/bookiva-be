import prisma from "../config/prisma.js";

const XENDIT_SECRET_KEY = process.env.XENDIT_SECRET_KEY;
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";

const xenditRequest = async (endPoint, method, body) => {
  const credentials = Buffer.from(XENDIT_SECRET_KEY + ":").toString("base64");
  const response = await fetch(`https://api.xendit.co${endPoint}`, {
    method,
    headers: {
      Authorization: `basic ${credentials}`,
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  return response.json();
};

export const makePayment = async (bookingId, userId) => {
  try {
    const booking = await prisma.booking.findFirst({
      where: { id: bookingId, user_id: userId },
      include: {
        service: true,
        user: true,
      },
    });

    if (booking.booking_status !== "WAITING_PAYMENT") {
      throw {
        status: 500,
        message: "Payment already processed!",
      };
    }

    const existingPayment = await prisma.payment.findUnique({
      where: { booking_id: booking.id },
    });

    if (
      existingPayment &&
      existingPayment.status === "UNPAID" &&
      existingPayment.xendit_payment_url
    ) {
      return existingPayment;
    }

    // set expires in 24 hours
    const expires_at = new Date(Date.now() + 24 * 60 * 60 * 1000);

    const invoiceData = await xenditRequest("/v2/invoices", "POST", {
      external_id: `booking_${booking.id}_${Date.now()}`,
      amount: Number(booking.total_amount),
      description: `Booking for ${booking.service.name}`,
      invoice_duration: 86400,
      customer: {
        given_names: booking.user.name,
        email: booking.user.email,
      },
      customer_notification_preference: {
        invoice_created: ["email"],
        invoice_reminder: ["email"],
        invoice_paid: ["email"],
      },
      success_redirect_url: `${CLIENT_URL}/bookings/${booking.id}?payment=success`,
      failure_redirect_url: `${CLIENT_URL}/bookings/${booking.id}?payment=failed`,
      currency: "IDR",
      item: [
        {
          name: booking.service.name,
          quantity: 1,
          price: Number(booking.total_amount),
          category: "Service",
        },
      ],
    });

    // if xendit error
    if (invoiceData.error_code) {
      console.log("Xendit error : ", invoiceData);
      throw {
        status: 500,
        message: "Payment Gateway Error " + invoiceData.message,
      };
    }

    const payment = await prisma.payment.upsert({
      where: { booking_id: booking.id },
      update: {
        xendit_invoice_id: invoiceData.id,
        xendit_payment_url: invoiceData.invoice_url,
        amount: booking.total_amount,
        status: "UNPAID",
        expires_at,
      },
      create: {
        booking_id: booking.id,
        xendit_invoice_id: invoiceData.id,
        xendit_payment_url: invoiceData.invoice_url,
        amount: booking.total_amount,
        status: "UNPAID",
        expires_at,
      },
    });

    await prisma.booking.update({
      where: { id: booking.id },
      data: {
        booking_status: "PENDING",
      },
    });

    return payment;
  } catch (error) {
    throw {
      status: 500,
      message: error,
    };
  }
};
