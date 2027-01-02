import express from "express";
import { getAllNotes, getNoteById, createNote, updateNote, deleteNote } from "../controllers/notesController.js";
import middleware from "../Middleware/UserMiddleware.js";
import { noteWriteLimiter } from "../Middleware/rateLimiter.js";

const router = express.Router();

router.get("/", middleware, getAllNotes);

router.get("/:id", middleware, getNoteById);

router.post("/", middleware, noteWriteLimiter, createNote);

router.put("/:id", middleware, noteWriteLimiter, updateNote);

router.delete("/:id", middleware, noteWriteLimiter, deleteNote);

export default router;