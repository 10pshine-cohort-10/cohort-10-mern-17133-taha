import logger from "../config/logger.js";

export default function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  logger.error(
    {
      err: error,
      method: req.method,
      url: req.originalUrl,
    },
    "Request error",
  );

  if (error.type === "entity.parse.failed") {
    return res.status(400).json({
      success: false,
      message: "Invalid JSON payload",
    });
  }

  return res.status(500).json({
    success: false,
    message: "Internal Server Error",
  });
}
