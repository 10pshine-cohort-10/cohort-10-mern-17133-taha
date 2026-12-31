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
