import Note from "../models/Note.js";
import logger from "../config/logger.js";

export async function getAllNotes(req, res) {
  try {
    const notes = await Note.find({ userId: req.user.id }).sort({
      createdAt: -1,
    }); //newest first, -1 sorts in desc order
    res.status(200).json(notes);
  } catch (error) {
    logger.error(
      { err: error, userId: req.user.id },
      "Error in getAllNotes controller",
    );
    res.status(500).json({ message: "Internal Server Error" });
  }
}

export async function getNoteById(req, res) {
  try {
    const note = await Note.findOne({
      _id: req.params.id,
      userId: req.user.id,
    });
    if (!note) return res.status(404).json({ message: "Note Not Found" });
    res.json(note);
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid note ID",
      });
    }
    logger.error(
      { err: error, userId: req.user.id },
      "Error in getNoteById controller",
    );
    res.status(500).json({ message: "Internal Server Error" });
  }
}

export async function createNote(req, res) {
  try {
    const { title, content } = req.body ?? {};

    if (
      typeof title !== "string" ||
      typeof content !== "string" ||
      !title.trim() ||
      !content.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Title and content are required",
      });
    }
    const newNote = new Note({
      title: title.trim(),
      content: content.trim(),
      userId: req.user.id,
    });
    await newNote.save();
    logger.info(
      { userId: req.user.id, noteId: newNote._id },
      "Note created successfully",
    );
    return res.status(201).json({
      success: true,
      message: "Note created successfully",
      note: newNote,
    });
  } catch (error) {
    logger.error(
      { err: error, userId: req.user.id },
      "Error in createNote controller",
    );
    res.status(500).json({ message: "Error in creating note" });
  }
}

export async function updateNote(req, res) {
  try {
    const { title, content } = req.body ?? {};

    if (
      typeof title !== "string" ||
      typeof content !== "string" ||
      !title.trim() ||
      !content.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Title and content are required",
      });
    }
    const updatedNote = await Note.findOneAndUpdate(
      {
        _id: req.params.id,
        userId: req.user.id,
      },
      {
        title: title.trim(),
        content: content.trim(),
      },
      {
        returnDocument: "after",
        runValidators: true,
      },
    );

    if (!updatedNote)
      return res.status(404).json({ message: "Note Not Found" });

    logger.info(
      { userId: req.user.id, noteId: updatedNote._id },
      "Note updated successfully",
    );

    return res.status(200).json(updatedNote);
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid note ID",
      });
    }
    logger.error(
      { err: error, userId: req.user.id },
      "Error in updateNote controller",
    );
    res.status(500).json({ message: "Internal Server Error" });
  }
}

export async function deleteNote(req, res) {
  try {
    const deletedNote = await Note.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id,
    });
    if (!deletedNote)
      return res.status(404).json({ message: "Note Not Found" });

    logger.info(
      { userId: req.user.id, noteId: deletedNote._id },
      "Note deleted successfully",
    );

    return res.status(200).json({ message: "Note Deleted Succesfully!" });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid note ID",
      });
    }
    logger.error(
      { err: error, userId: req.user.id },
      "Error in deleteNote controller",
    );
    res.status(500).json({ message: "Internal Server Error" });
  }
}
