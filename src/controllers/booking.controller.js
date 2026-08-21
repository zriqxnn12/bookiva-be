import { successResponse } from "../helper/response.js";
import { addBooking } from "../services/booking.service.js";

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
