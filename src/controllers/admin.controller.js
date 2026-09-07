import { successResponse } from "../helper/response.js";
import {
  addCategory,
  addService,
  adminDashboard,
  editCategory,
  editService,
  getAllAdminBookings,
  getUsers,
  patchBookingStatus,
  removeCategory,
  removeService,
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

export const createCategory = async (req, res) => {
  try {
    const { name, icon } = req.body;

    const category = {
      name,
      icon,
    };

    const result = await addCategory(category);

    return successResponse(res, 200, "Success", result);
  } catch (error) {
    console.log(error);
    throw error;
  }
};

export const updateCategory = async (req, res) => {
  try {
    const { name, icon } = req.body;
    const { id } = req.params;

    const category = {
      ...(name && { name }),
      ...(icon && { icon }),
    };

    const result = await editCategory(id, category);

    return successResponse(res, 200, "Success", result);
  } catch (error) {
    console.log(error);
    throw error;
  }
};

export const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await removeCategory(id);

    return successResponse(res, 200, "Success", result);
  } catch (error) {
    console.log(error);
    throw error;
  }
};

export const createService = async (req, res) => {
  try {
    const { name, description, price, duration, location, category_id, slots } =
      req.body;

    const service = {
      name,
      description,
      price,
      duration,
      location,
      category_id,
      time_slots: slots,
    };

    const result = await addService(service);

    return successResponse(res, 200, "Success", result);
  } catch (error) {
    console.log(error);
    throw error;
  }
};

export const updateService = async (req, res) => {
  try {
    const {
      name,
      description,
      price,
      duration,
      location,
      category_id,
      isActive,
      slots,
    } = req.body;

    const { id } = req.params;

    const service = {
      ...(name && { name }),
      ...(description && { description }),
      ...(price && { price: parseFloat(price) }),
      ...(duration && { duration: parseInt(duration) }),
      ...(location !== undefined && { location }),
      ...(category_id && { category_id }),
      ...(isActive !== undefined && { isActive }),
    };

    const result = await editService(id, service, slots);

    return successResponse(res, 200, "Success", result);
  } catch (error) {
    console.log(error);
    throw error;
  }
};

export const deleteService = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await removeService(id);
    return successResponse(res, 200, "Success", result);
  } catch (error) {
    console.log(error);
    throw error;
  }
};

export const getAdminUsers = async (req, res) => {
  try {
    const { search, page = 1, limit = 10 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const paginationObject = {
      search: search,
      page: page,
      limit: limit,
      skip: skip,
    };

    const result = await getUsers(paginationObject);

    return successResponse(res, 200, "Success", result);
  } catch (error) {
    console.log(error);
    throw error;
  }
};
