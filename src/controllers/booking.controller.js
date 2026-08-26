import { successResponse } from "../helper/response.js";
import {
  addBooking,
  cancelBooking,
  getBooking,
  getBookingCountStats,
  getBookings,
} from "../services/booking.service.js";

export const getBookingById = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await getBooking(id, req.user.id);

    return successResponse(res, 200, "Success", result);
  } catch (error) {
    console.log(error);
    throw error;
  }
};

export const getAllBookings = async (req, res) => {
  try {
    const userId = req.user.id;

    const { booking_status, page = 1, limit = 10 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const paginationObject = {
      booking_status: booking_status,
      page: page,
      limit: limit,
      skip: skip,
    };

    const result = await getBookings(userId, paginationObject);

    return successResponse(res, 200, "Success", result);
  } catch (error) {
    console.log(error);
    throw error;
  }
};

export const getBookingStats = async (req, res) => {
  try {
    const userId = req.user.id;

    const result = await getBookingCountStats(userId);

    return successResponse(res, 200, "Success", result);
  } catch (error) {
    console.log(error);
    throw error;
  }
};

export const createBooking = async (req, res) => {
  try {
    const { service_id, slot_id, booking_date, note } = req.body;

    const result = await addBooking(
      {
        service_id,
        slot_id,
        booking_date,
        note,
      },
      req.user.id,
    );

    return successResponse(res, 200, "Success", result);
  } catch (error) {
    console.log(error);
    throw error;
  }
};

export const cancelBookingById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await cancelBooking(id, req.user.id);

    return successResponse(res, 200, "Success", result);
  } catch (error) {
    console.log(error);
    throw error;
  }
};
