import { successResponse } from "../helper/response.js";
import { getService, getServices } from "../services/service.service.js";

export const getAllServices = async (req, res) => {
  try {
    const { search, page = 1, limit = 8, categoryId } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const where = {};
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { description: { contains: search } },
        { location: { contains: search } },
      ];
    }
    if (categoryId) {
      where.category_id = categoryId;
    }

    const paginationObject = {
      page: page,
      limit: limit,
      skip: skip,
    };

    const result = await getServices(where, paginationObject);

    return successResponse(res, 200, "Success", result);
  } catch (error) {
    throw error;
  }
};

export const getServiceById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await getService(id);

    return successResponse(res, 200, "Success", result);
  } catch (error) {
    throw error;
  }
};
