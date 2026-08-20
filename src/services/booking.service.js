import prisma from "../config/prisma.js";

export const getExistingBookings = async (serviceId, startDate, endDate) => {
  try {
    const booking = await prisma.booking.groupBy({
      by: ["slot_id"],
      where: {
        service_id: serviceId,
        booking_date: { gte: startDate, lte: endDate },
        booking_status: { notIn: ["CANCELLED"] },
      },
      _count: { slot_id: true },
    });

    return booking;
  } catch (error) {
    throw {
      status: 500,
      message: error,
    };
  }
};
