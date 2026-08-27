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

export const getAllAdminBookings = async () => {
  try {
    const bookings = await prisma.booking.findMany({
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
      orderBy: {
        created_at: "desc",
      },
    });

    return bookings;
  } catch (error) {
    throw {
      status: 500,
      message: error,
    };
  }
};
