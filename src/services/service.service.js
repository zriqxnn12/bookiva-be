import prisma from "../config/prisma.js";

export const getServices = async () => {
  try {
    const services = await prisma.service.findMany({
      include: { category: true },
    });

    return services;
  } catch (error) {
    throw {
      status: 500,
      message: error,
    };
  }
};
