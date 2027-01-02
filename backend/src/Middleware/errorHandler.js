
import logger from "../config/logger.js";

export default function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  if (
    error.type === "entity.parse.failed" ||
    error.type === "entity.too.large" ||
    error.type === "charset.unsupported" ||
    error.type === "encoding.unsupported"
  ) {
    const parserErrors = {
      "entity.parse.failed": {
        status: 400,
        message: "Invalid JSON payload",
      },
      "entity.too.large": {
        status: 413,
        message: "Request body too large",
      },
      "charset.unsupported": {
        status: 415,
        message: "Unsupported request encoding or charset",
      },
      "encoding.unsupported": {
        status: 415,
        message: "Unsupported request encoding or charset",
      },
    };

    const parserError = parserErrors[error.type];

    logger.error(
      {
        type: error.type,
        statusCode: parserError.status,
        method: req.method,
        url: req.originalUrl,
      },
      "Request parsing error",
    );

    return res.status(parserError.status).json({
      success: false,
      message: parserError.message,
    });
  }

  logger.error(
    {
      err: error,
      method: req.method,
      url: req.originalUrl,
    },
    "Request error",
  );

  return res.status(500).json({
    success: false,
    message: "Internal Server Error",
  });
}
