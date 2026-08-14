const errorHandler = (err, req, res, next) => {
  // return response.errorResponse(
  //   res,
  //   err.message || "Internal Server Error",
  //   err.status || 500,
  // );
  res.status(err.status || 500).json({
    message: err.message || "Internal Server Error",
  });
};

export default errorHandler;
