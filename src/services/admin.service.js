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
    if (paginationObject.bookingStatus) {
      where.booking_status = paginationObject.bookingStatus;
    }
    if (paginationObject.search) {
      where.OR = [
        { user: { name: { contains: paginationObject.search } } },
        { user: { email: { contains: paginationObject.search } } },
        { service: { name: { contains: paginationObject.search } } },
      ];
    }

    const bookings = await prisma.booking.findMany({
      where: where,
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
        time_slot: true,
        payment: true,
      },
      skip: paginationObject.skip,
      take: parseInt(paginationObject.limit),
      orderBy: {
        created_at: "desc",
      },
    });

    const count = await prisma.booking.count({ where: where });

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

export const getAllAdminServices = async (paginationObject) => {
  try {
    const where = {};
    if (paginationObject.categoryId) {
      where.category_id = paginationObject.categoryId;
    }
    if (paginationObject.search) {
      where.OR = [
        { name: { contains: paginationObject.search } },
        { category: { name: { contains: paginationObject.search } } },
      ];
    }
    const services = await prisma.service.findMany({
      where: where,
      include: {
        category: true,
      },
      skip: paginationObject.skip,
      take: parseInt(paginationObject.limit),
      orderBy: {
        created_at: "desc",
      },
    });

    const count = await prisma.service.count({ where: where });

    return {
      services,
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

export const getUsers = async () => {
  try {
    const users = await prisma.user.findFirst();

    return users;
  } catch (error) {
    throw {
      status: 500,
      message: error,
    };
  }
};
