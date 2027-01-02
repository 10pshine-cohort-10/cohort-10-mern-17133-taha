import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Save } from "lucide-react";
import { toast } from "react-hot-toast";
import RichTextEditor from "../components/RichTextEditor.jsx";
import { getNoteById, updateNote } from "../services/noteService.js";

const NoteDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchNote = async () => {
      try {
        const note = await getNoteById(id);
        setTitle(note.title || "");
        setContent(note.content || "");
      } catch (error) {
        toast.error(error.message || "Unable to load note.");
        navigate("/home", { replace: true });
      } finally {
        setLoading(false);
      }
    };
    fetchNote();
  }, [id, navigate]);

  const handleSave = async () => {
    if (!title.trim() || !content.replace(/<[^>]*>/g, "").trim()) {
      toast.error("Please enter a title and note content.");
      return;
    }
    setSaving(true);
    try {
      await updateNote(id, {
        title: title.trim(), content,
      });
      toast.success("Note updated successfully.");
      navigate("/home");
    } catch (error) {
      toast.error(error.message || "Unable to update note.");
    } finally {
      setSaving(false);
    }
  };
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-sm text-gray-500">Loading note...</p>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-4xl px-5 py-8 sm:px-8">
        <button
          type="button" onClick={() => navigate("/home")}
          className="mb-6 flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-black"
        >
          <ArrowLeft size={18} />
          Back to notes
        </button>
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-black">Edit Note</h1>
          <p className="mt-1 text-sm text-gray-500">
            Update your note and save your changes.
          </p>
        </div>
        <div className="space-y-5 rounded-lg border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
          <div>
            <label
              htmlFor="note-title"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Title
            </label>
            <input id="note-title" type="text" value={title} 
              onChange={(e) => setTitle(e.target.value)}
              maxLength={150} disabled={saving}
              className="w-full rounded-md border border-gray-300 px-3 py-3 text-lg font-semibold text-black outline-none focus:border-black"
            />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Content
            </label>
            <RichTextEditor content={content} onChange={setContent} editable={!saving}/>
          </div>
          <div className="flex justify-end gap-3 border-t border-gray-100 pt-5">
            <button
              type="button" onClick={() => navigate("/home")} disabled={saving}
              className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button" onClick={handleSave} disabled={saving}
              className="flex items-center gap-2 rounded-md bg-black px-5 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Save size={17} />
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </div>
      </div>
    </main>
  );
};

export default NoteDetailPage;