import { successResponse } from "../helper/response.js";
import {
  adminDashboard,
  getAllAdminBookings,
  getAllAdminServices,
  getUsers,
  patchBookingStatus,
} from "../services/admin.service.js";

export const getDashboardStats = async (req, res) => {
  try {
    const adminDashboardstats = await adminDashboard();

    const result = {
      stats: {
        totalBookings: adminDashboardstats.totalBookings,
        totalRevenue: adminDashboardstats.totalRevenue,
        totalPending: adminDashboardstats.totalPending,
        totalUsers: adminDashboardstats.totalUsers,
      },
      recentBookings: adminDashboardstats.recentBooking,
    };

    return successResponse(res, 200, "Success", result);
  } catch (error) {
    console.log(error);
    throw error;
  }
};

export const getAdminBookings = async (req, res) => {
  try {
    const { bookingStatus, search, page = 1, limit = 10 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const paginationObject = {
      bookingStatus: bookingStatus,
      search: search,
      page: page,
      limit: limit,
      skip: skip,
    };

    const result = await getAllAdminBookings(paginationObject);

    return successResponse(res, 200, "Success", result);
  } catch (error) {
    console.log(error);
    throw error;
  }
};

export const updateBookingStatus = async (req, res) => {
  try {
    const { booking_status } = req.body;
    const { id } = req.params;

    const validStatuses = ["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"];
    if (!validStatuses.includes(booking_status)) {
      throw {
        status: 400,
        message: "Invalid status!",
      };
    }

    const result = await patchBookingStatus(id, booking_status);

    return successResponse(res, 200, "Success", result);
  } catch (error) {
    console.log(error);
    throw error;
  }
};

export const getAdminServices = async (req, res) => {
  try {
    const { categoryId, search, page = 1, limit = 10 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const paginationObject = {
      categoryId: categoryId,
      search: search,
      page: page,
      limit: limit,
      skip: skip,
    };

    const result = await getAllAdminServices(paginationObject);

    return successResponse(res, 200, "Success", result);
  } catch (error) {
    console.log(error);
    throw error;
  }
};

export const getAdminUsers = async (req, res) => {
  try {
    const result = await getUsers();

    return successResponse(res, 200, "Success", result);
  } catch (error) {
    console.log(error);
    throw error;
  }
};
