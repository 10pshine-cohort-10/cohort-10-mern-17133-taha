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

  if (error.type === "entity.too.large") {
    return res.status(413).json({
      success: false,
      message: "Request body too large",
    });
  }

  if (
    error.type === "charset.unsupported" ||
    error.type === "encoding.unsupported"
  ) {
    return res.status(415).json({
      success: false,
      message: "Unsupported request encoding or charset",
    });
  }

  return res.status(500).json({
    success: false,
    message: "Internal Server Error",
  });
}
