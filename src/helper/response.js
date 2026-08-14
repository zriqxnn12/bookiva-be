export const successResponse = (res, status, message, data) => {
  res.status(status || 200).json({
    message,
    data,
  });
};
