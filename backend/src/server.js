import express from "express";
import { connectDB } from "./config/db.js";
import dotenv from "dotenv";
import authRoutes from "./routes/authRoutes.js";
import notesRoutes from "./routes/notesRoutes.js";
import User from "./models/User.js";
import cookieParser from "cookie-parser";

dotenv.config();

if (!process.env.KEY) {
  console.error("JWT secret (KEY) is missing");
  process.exit(1);
}

const app = express();
const PORT = process.env.PORT || 5001;

//cors (in future)
app.use(express.json());
//rate limit (in future)
app.use(cookieParser());

app.use("/api/auth", authRoutes);
app.use("/api/notes", notesRoutes);

connectDB()
  .then(() => User.init())
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server started on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("Server startup failed:", error);
    process.exit(1);
  });
