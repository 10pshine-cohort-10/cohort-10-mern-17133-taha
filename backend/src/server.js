import express from "express";
import { connectDB } from "./config/db.js";
import dotenv from "dotenv";
import authRoutes from "./routes/authRoutes.js";
import notesRoutes from "./routes/notesRoutes.js";
import User from "./models/User.js";
import { startServer } from "./config/startServer.js";
import cookieParser from "cookie-parser";
import requestLogger from "./Middleware/requestLogger.js";
import logger from "./config/logger.js";
import errorHandler from "./Middleware/errorHandler.js";
import cors from "cors";

dotenv.config();

if (!process.env.KEY) {
  logger.fatal("JWT secret (KEY) is missing");
  process.exit(1);
}

const app = express();
const PORT = process.env.PORT || 5001;

const trustedOrigins = process.env.TRUSTED_ORIGINS
  ?.split(",")
  .map((origin) => origin.trim());

app.use(
  cors({
    origin: trustedOrigins,
    credentials: true,
  }),
);

app.use(requestLogger);
app.use(express.json());
app.use(cookieParser());

app.use("/api/auth", authRoutes);
app.use("/api/notes", notesRoutes);

app.use(errorHandler);

connectDB()
  .then(() => User.init())
  .then(() => {
    startServer(app, PORT, logger);
  })
  .catch((error) => {
    logger.fatal({ err: error }, "Server startup failed");
    process.exit(1);
  });
