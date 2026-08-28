import prisma from "../config/prisma.js";

export const adminDashboard = async () => {
  try {
    const totalBookings = await prisma.booking.count();
    const totalRevenue = await prisma.payment.aggregate({
      where: { status: "PAID" },
      _sum: { amount: true },
    });
    const totalPending = await prisma.booking.count({
      where: { booking_status: { in: ["PENDING", "WAITING_PAYMENT"] } },
    });
    const totalUsers = await prisma.user.count({
      where: { role: "USER" },
    });
    const recentBooking = await prisma.booking.findMany({
      take: 5,
      orderBy: {
        created_at: "desc",
      },
      include: {
        user: { select: { name: true, email: true } },
        service: true,
      },
    });

    return {
      totalBookings,
      totalRevenue,
      totalPending,
      totalUsers,
      recentBooking,
    };
  } catch (error) {
    throw {
      status: 500,
      message: error,
    };
  }
};

export const getAllAdminBookings = async (paginationObject) => {
  try {
    // for pagination required
    const where = {};
    if (paginationObject.booking_status) {
      where.booking_status = paginationObject.booking_status;
    }
    if (paginationObject.search) {
      where.OR = [
        { user: { name: { contains: paginationObject.search } } },
        { user: { email: { contains: paginationObject.search } } },
        { service: { name: { contains: paginationObject.search } } },
      ];
    }

    const bookings = await prisma.booking.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        service: {
          include: {
            category: true,
          },
        },
        payment: true,
      },
      skip: paginationObject.skip,
      take: parseInt(paginationObject.limit),
      orderBy: {
        created_at: "desc",
      },
    });

    const count = await prisma.booking.count({ where });

    return {
      bookings,
      pagination: {
        ...paginationObject,
        total: count,
        totalPage: Math.ceil(count / parseInt(paginationObject.limit)),
      },
    };
  } catch (error) {
    throw {
      status: 500,
      message: error,
    };
  }
};

export const patchBookingStatus = async (id, status) => {
  try {
    const booking = await prisma.booking.update({
      where: { id: id },
      data: { booking_status: status },
    });

    return booking;
  } catch (error) {
    throw {
      status: 500,
      message: error,
    };
  }
};
