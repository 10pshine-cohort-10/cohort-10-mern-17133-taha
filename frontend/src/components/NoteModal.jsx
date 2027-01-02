import { useState } from "react";
import { X } from "lucide-react";
import RichTextEditor from "./RichTextEditor";

const NoteModal = ({ note, onClose, onSave, loading }) => {
  const [title, setTitle] = useState(note?.title || "");
  const [content, setContent] = useState(note?.content || "");
  const plainContent = content
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .trim();
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !plainContent) return;
    onSave({
      title: title.trim(),
      content,
    });
  };

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/50 p-4">
      <section className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl bg-white shadow-xl">
        <div className="flex shrink-0 items-center justify-between border-b border-gray-100 px-6 py-4 sm:px-8">
          <div>
            <h2 className="text-xl font-semibold text-black">
              {note ? "Edit Note" : "Create Note"}
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Capture your thoughts and ideas.
            </p>
          </div>
          <button
            type="button" onClick={onClose} disabled={loading}
            className="rounded-md p-2 text-gray-500 transition-colors hover:bg-gray-100 hover:text-black disabled:opacity-50"
            aria-label="Close modal"
          >
            <X size={21} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="flex min-h-0 flex-col">
          <div className="space-y-5 overflow-y-auto px-6 py-5 sm:px-8">
            <div>
              <label
                htmlFor="note-title"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Title
              </label>
              <input
                id="note-title" type="text" value={title} onChange={(e) => setTitle(e.target.value)}
                placeholder="Give your note a title..." maxLength={150} required disabled={loading}
                className="w-full rounded-md border border-gray-300 px-3 py-3 text-base font-medium text-black outline-none transition-colors placeholder:font-normal focus:border-black"
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Content
              </label>
              <RichTextEditor content={content} onChange={setContent} editable={!loading}/>
            </div>
          </div>
          <div className="flex shrink-0 justify-end gap-3 border-t border-gray-100 bg-gray-50 px-6 py-4 sm:px-8">
            <button
              type="button" onClick={onClose} disabled={loading}
              className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !title.trim() || !plainContent}
              className="rounded-md bg-black px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Saving..." : note ? "Update Note" : "Create Note"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
};

export default NoteModal;