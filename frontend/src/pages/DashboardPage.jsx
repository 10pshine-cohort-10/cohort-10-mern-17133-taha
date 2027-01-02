import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus } from "lucide-react";
import { toast } from "react-hot-toast";
import Navbar from "../components/Navbar";
import NoteCard from "../components/NoteCard";
import NoteModal from "../components/NoteModal";
import { getNotes, createNote, deleteNote } from "../services/noteService.js";

const getPlainText = (content = "") => {
  return content.replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ");
};

const DashboardPage = () => {
  const navigate = useNavigate();
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const fetchNotes = useCallback(async () => {
    setLoading(true);
    setLoadError("");

    try {
      const data = await getNotes();
      setNotes(data);
    } catch (error) {
      setLoadError(error.message || "Unable to load notes.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotes();
  }, [fetchNotes]);

  const filteredNotes = useMemo(() => {
    const search = searchTerm.toLowerCase().trim();
    return notes.filter(
      (note) =>
        note.title.toLowerCase().includes(search) ||
        getPlainText(note.content).toLowerCase().includes(search),
    );
  }, [notes, searchTerm]);

  const handleSave = async (noteData) => {
    setSaving(true);
    try {
      const data = await createNote(noteData);
      setNotes((currentNotes) => [data.note, ...currentNotes]);
      toast.success("Note created successfully.");
      setModalOpen(false);
    } catch (error) {
      toast.error(error.message || "Unable to create note.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this note?",
    );
    if (!confirmed) return;
    try {
      await deleteNote(id);
      setNotes((currentNotes) =>
        currentNotes.filter((note) => note._id !== id),
      );
      toast.success("Note deleted successfully.");
    } catch (error) {
      toast.error(error.message || "Unable to delete note.");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar searchTerm={searchTerm} setSearchTerm={setSearchTerm}/>
      <main className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
        <div className="mb-7">
          <h1 className="text-2xl font-bold text-black">My Notes</h1>
          <p className="mt-1 text-sm text-gray-500">
            Keep your thoughts organized.
          </p>
        </div>
        {loading ? (
          <p className="py-12 text-center text-sm text-gray-500">
            Loading notes...
          </p>
        ) : loadError ? (
          <div className="py-12 text-center">
            <p className="mb-4 text-sm text-red-600">{loadError}</p>
            <button
              type="button" onClick={fetchNotes}
              className="rounded-md bg-black px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-gray-800"
            >
              Try Again
            </button>
          </div>
        ) : filteredNotes.length === 0 ? (
          <div className="rounded-lg border border-dashed border-gray-300 bg-white px-5 py-16 text-center">
            <h2 className="text-lg font-semibold text-gray-800">
              {searchTerm ? "No matching notes" : "No notes yet"}
            </h2>
            <p className="mt-2 text-sm text-gray-500">
              {searchTerm
                ? "Try searching with a different keyword."
                : "Create your first note to get started."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredNotes.map((note) => (
              <NoteCard key={note._id} note={note} onEdit={() => navigate(`/notes/${note._id}`)} onDelete={handleDelete} />
            ))}
          </div>
        )}
      </main>
      <button
        type="button" onClick={() => setModalOpen(true)}
        className="fixed bottom-7 right-7 flex h-14 w-14 items-center justify-center rounded-full bg-black text-white shadow-lg hover:bg-gray-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2"
        aria-label="Create note" title="Create note"
      >
        <Plus size={27} />
      </button>
      {modalOpen && (
        <NoteModal
          key="new-note"
          onClose={() => {
            if (!saving) setModalOpen(false);
          }}
          onSave={handleSave} loading={saving}
        />
      )}
    </div>
  );
};

export default DashboardPage;