import { Pencil, Trash2 } from "lucide-react";

const NoteCard = ({ note, onEdit, onDelete }) => {
  const formattedDate = new Date(note.createdAt).toLocaleDateString(
    "en-US",
    {
      day: "numeric",
      month: "short",
      year: "numeric",
    },
  );
  const previewContent = note.content
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .trim();

  return (
    <article className="flex min-h-52 min-w-0 flex-col overflow-hidden rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
      <p className="mb-3 text-xs font-medium uppercase tracking-wide text-gray-500">
        {formattedDate}
      </p>
      <h2 className="mb-2 line-clamp-1 break-words text-lg font-semibold text-black">
        {note.title}
      </h2>
      <p className="flex-1 overflow-hidden whitespace-pre-wrap break-words text-sm leading-6 text-gray-600 line-clamp-1">
        {previewContent}
      </p>
      <div className="mt-5 flex justify-end gap-3 border-t border-gray-100 pt-3">
        <button
          type="button" onClick={() => onEdit(note)}
          className="text-gray-500 hover:text-black"
          aria-label="Edit note" title="Edit"
        >
          <Pencil size={17} />
        </button>
        <button
          type="button" onClick={() => onDelete(note._id)}
          className="text-gray-500 hover:text-red-600"
          aria-label="Delete note" title="Delete"
        >
          <Trash2 size={17} />
        </button>
      </div>
    </article>
  );
};

export default NoteCard;