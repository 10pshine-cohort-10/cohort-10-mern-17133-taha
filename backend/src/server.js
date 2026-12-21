import express from "express";
import { connectDB } from "./config/db.js";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5001;

connectDB();

app.get("/api/auth", (req, res) => {
  res.status(200).send("Hello, Auth!");
});

app.get("/api/notes", (req, res) => {
  res.status(200).send("Hello, Notes!");
});

app.post("/api/notes", (req, res) => {
  res.status(201).json({ message: "Note created successfully!" });
});

app.put("/api/notes/:id", (req, res) => {
  const noteId = req.params.id;
  res.status(200).json({ message: `Note updated successfully!` });
});

app.delete("/api/notes/:id", (req, res) => {
  const noteId = req.params.id;
  res.status(200).json({ message: `Note deleted successfully!` });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});