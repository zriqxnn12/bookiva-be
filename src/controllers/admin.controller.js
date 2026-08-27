import { successResponse } from "../helper/response.js";
import {
  adminDashboard,
  getAllAdminBookings,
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
    const result = await getAllAdminBookings();

    return successResponse(res, 200, "Success", result);
  } catch (error) {
    console.log(error);
    throw error;
  }
};
