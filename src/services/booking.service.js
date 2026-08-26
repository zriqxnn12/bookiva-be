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

export const getBookings = async (userId, paginationObject) => {
  try {
    const where = {
      user_id: userId,
    };

    if (paginationObject.booking_status) {
      where.booking_status = paginationObject.booking_status;
    }

    const bookings = await prisma.booking.findMany({
      where: where,
      include: {
        service: {
          include: {
            category: true,
          },
        },
        time_slot: true,
        payment: true,
      },
      skip: paginationObject.skip,
      take: parseInt(paginationObject.limit),
      orderBy: {
        created_at: "desc",
      },
    });

    const count = await prisma.booking.count({
      where: where,
    });

    const pagination = {
      ...paginationObject,
      total: count,
      totalPage: Math.ceil(count / parseInt(paginationObject.limit)),
    };

    return {
      bookings,
      pagination,
    };
  } catch (error) {
    throw {
      status: 500,
      message: error,
    };
  }
};

export const getBookingCountStats = async (userId) => {
  try {
    const confirmed = await prisma.booking.count({
      where: {
        user_id: userId,
        booking_status: "CONFIRMED",
      },
    });

    const upcoming = await prisma.booking.count({
      where: {
        user_id: userId,
        OR: [
          { booking_status: "WAITING_PAYMENT" },
          { booking_status: "PENDING" },
        ],
      },
    });

    const completed = await prisma.booking.count({
      where: {
        user_id: userId,
        booking_status: "COMPLETED",
      },
    });

    return {
      confirmed,
      upcoming,
      completed,
    };
  } catch (error) {
    throw {
      status: 500,
      message: error,
    };
  }
};

export const getBooking = async (id, userId) => {
  try {
    const booking = await prisma.booking.findFirst({
      where: { id: id, user_id: userId },
      include: {
        service: {
          include: {
            category: true,
          },
        },
        time_slot: true,
        payment: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
      },
    });

    return booking;
  } catch (error) {
    throw {
      status: 500,
      message: error,
    };
  }
};

export const cancelBooking = async (id, userId) => {
  try {
    const booking = await prisma.booking.findFirst({
      where: { id: id, user_id: userId },
    });

    if (["COMPLETED", "CANCELLED"].includes(booking.booking_status)) {
      throw {
        status: 400,
        message: "Cannot cancel this booking",
      };
    }

    const updated = await prisma.booking.update({
      where: { id: id },
      data: {
        booking_status: "CANCELLED",
      },
    });

    return updated;
  } catch (error) {
    throw {
      status: 500,
      message: error,
    };
  }
};

export const addBooking = async (booking, userId) => {
  try {
    const service = await prisma.service.findUnique({
      where: { id: booking?.service_id },
    });

    const newBooking = await prisma.booking.create({
      data: {
        user_id: userId,
        service_id: booking?.service_id,
        slot_id: booking?.slot_id,
        booking_date: new Date(booking?.booking_date),
        note: booking?.note,
        total_amount: service?.price,
        booking_status: "WAITING_PAYMENT",
      },
      include: {
        service: {
          include: {
            category: true,
          },
        },
        time_slot: true,
      },
    });

    return newBooking;
  } catch (error) {
    throw {
      status: 500,
      message: error,
    };
  }
};
