import { successResponse } from "../helper/response.js";
import { getServices } from "../services/service.service.js";

export const getAllServices = async (req, res) => {
  try {
    const result = await getServices();

    return successResponse(res, 200, "Success", result);
  } catch (error) {
    throw error;
  }
};
