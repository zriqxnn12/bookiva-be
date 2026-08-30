import prisma from "../config/prisma.js";
import { getExistingBookings } from "./booking.service.js";

export const getServices = async (where, paginationObject) => {
  try {
    const services = await prisma.service.findMany({
      where: where,
      include: { category: true, time_slots: true },
      skip: parseInt(paginationObject.skip),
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
        count: count,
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

export const getService = async (id) => {
  try {
    const service = await prisma.service.findUnique({
      where: { id: id },
      include: { category: true },
    });

    return service;
  } catch (error) {
    throw {
      status: 500,
      message: error,
    };
  }
};

// get available slots for a service on a specific date
export const getSlots = async (id, date, dayOfWeek) => {
  try {
    const slots = await prisma.timeSlot.findMany({
      where: { service_id: id, day_of_week: dayOfWeek },
      orderBy: { start_time: "asc" },
    });

    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const bookings = await getExistingBookings(id, startOfDay, endOfDay);

    const bookingMap = {};
    bookings.forEach((book) => {
      bookingMap[book.slot_id] = book._count.slot_id;
    });

    const slotsWithAvailability = slots.map((slot) => ({
      ...slot,
      bookedCount: bookingMap[slot.id] || 0,
      available: (bookingMap[slot.id] || 0) < slot.max_booking,
    }));

    return slotsWithAvailability;
  } catch (error) {
    throw {
      status: 500,
      message: error,
    };
  }
};
