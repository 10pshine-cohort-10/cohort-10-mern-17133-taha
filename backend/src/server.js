import express from "express";
import { connectDB } from "./config/db.js";
import dotenv from "dotenv";
import authRoutes from "./routes/authRoutes.js";
import notesRoutes from "./routes/notesRoutes.js";
import User from "./models/User.js";
import cookieParser from "cookie-parser";
import requestLogger from "./Middleware/requestLogger.js";
import logger from "./config/logger.js";

dotenv.config();

if (!process.env.KEY) {
  logger.fatal("JWT secret (KEY) is missing");
  process.exit(1);
}

const app = express();
app.use(requestLogger);
const PORT = process.env.PORT || 5001;

//cors (in future)
app.use(express.json());
//rate limit (in future)
app.use(cookieParser());

app.use("/api/auth", authRoutes);
app.use("/api/notes", notesRoutes);

// Global error handling middleware
app.use((error, req, res, next) => {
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
});

connectDB()
  .then(() => User.init())
  .then(() => {
    app.listen(PORT, () => {
      logger.info(`Server started on port ${PORT}`);
    });
  })
  .catch((error) => {
    logger.fatal({ err: error }, "Server startup failed");
    process.exit(1);
  });
