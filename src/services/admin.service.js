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

export const addCategory = async (newData) => {
  try {
    const category = await prisma.category.create({
      data: {
        name: newData.name,
        icon: newData.icon,
      },
    });

    return category;
  } catch (error) {
    throw {
      status: 500,
      message: error,
    };
  }
};

export const editCategory = async (id, newData) => {
  try {
    const category = await prisma.category.update({
      where: { id: id },
      data: newData,
    });
    return category;
  } catch (error) {
    throw {
      status: 500,
      message: error,
    };
  }
};

export const removeCategory = async (id) => {
  try {
    const category = await prisma.category.delete({
      where: { id: id },
    });

    return category;
  } catch (error) {
    throw {
      status: 500,
      message: error,
    };
  }
};

export const addService = async (newData) => {
  try {
    const service = await prisma.service.create({
      data: {
        name: newData.name,
        description: newData.description,
        price: parseFloat(newData.price),
        duration: parseInt(newData.duration),
        location: newData.location,
        category_id: newData.category_id,
      },
      include: { category: true },
    });

    if (newData.time_slots && newData.time_slots.length > 0) {
      await prisma.timeSlot.createMany({
        data: newData.time_slots.map((s) => ({ ...s, service_id: service.id })),
      });
    }

    const serviceWithSlots = await prisma.service.findUnique({
      where: { id: service.id },
      include: {
        category: true,
        time_slots: true,
      },
    });

    return serviceWithSlots;
  } catch (error) {
    throw {
      status: 500,
      message: error,
    };
  }
};

export const editService = async (serviceId, newData, slots) => {
  try {
    const service = await prisma.service.update({
      where: { id: serviceId },
      data: newData,
      include: { category: true },
    });

    if (slots !== undefined) {
      await prisma.timeSlot.deleteMany({
        where: { service_id: service.id },
      });

      if (slots.length > 0) {
        await prisma.timeSlot.createMany({
          data: slots.map((s) => ({
            service_id: service.id,
            day_of_week: s.day_of_week,
            start_time: s.start_time,
            end_time: s.end_time,
            max_booking: 10,
          })),
        });
      }
    }

    const serviceWithSlots = await prisma.service.findUnique({
      where: { id: service.id },
      include: {
        category: true,
        time_slots: true,
      },
    });

    return serviceWithSlots;
  } catch (error) {
    throw {
      status: 500,
      message: error,
    };
  }
};

export const removeService = async (id) => {
  try {
    const service = await prisma.service.update({
      where: { id: id },
      data: {
        isActive: false,
      },
    });

    return service;
  } catch (error) {
    throw {
      status: 500,
      message: error,
    };
  }
};

export const getUsers = async (paginationObject) => {
  try {
    const users = await prisma.user.findMany({
      where: { role: "USER" },
      select: {
        name: true,
        email: true,
        googleId: true,
        phone: true,
        avatar: true,
        created_at: true,
        _count: {
          select: { bookings: true },
        },
      },
      skip: paginationObject.skip,
      take: parseInt(paginationObject.limit),
      orderBy: {
        created_at: "desc",
      },
    });

    const total = await prisma.user.count({
      where: { role: "USER" },
    });

    return {
      users,
      pagination: {
        ...paginationObject,
        total,
        totalPage: Math.ceil(total / parseInt(paginationObject.limit)),
      },
    };
  } catch (error) {
    throw {
      status: 500,
      message: error,
    };
  }
};
