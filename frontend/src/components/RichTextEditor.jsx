import { useEffect } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Bold, Italic, Heading2, List, ListOrdered, Undo2, Redo2 } from "lucide-react";

const RichTextEditor = ({ content, onChange, editable = true }) => {
  const editor = useEditor({
    extensions: [StarterKit],
    content: content || "",
    editable,
    onUpdate: ({ editor }) => {
      onChange?.(editor.getHTML());
    },
    editorProps: {
      attributes: {
        class:
          "tiptap min-h-64 px-4 py-3 text-sm leading-7 text-gray-800 outline-none",
      },
    },
  });

  useEffect(() => {
    if (!editor) return;
    if (editor.getHTML() !== (content || "")) {
      editor.commands.setContent(content || "", {
        emitUpdate: false,
      });
    }
  }, [editor, content]);

  useEffect(() => {
    editor?.setEditable(editable);
  }, [editor, editable]);
  if (!editor) return null;
  const toolbarButtons = [
    {
      label: "Bold", icon: Bold,
      action: () => editor.chain().focus().toggleBold().run(),
      active: editor.isActive("bold"),
    },
    {
      label: "Italic", icon: Italic,
      action: () => editor.chain().focus().toggleItalic().run(),
      active: editor.isActive("italic"),
    },
    {
      label: "Heading 2", icon: Heading2,
      action: () =>
        editor.chain().focus().toggleHeading({ level: 2 }).run(),
      active: editor.isActive("heading", { level: 2 }),
    },
    {
      label: "Bullet list", icon: List,
      action: () => editor.chain().focus().toggleBulletList().run(),
      active: editor.isActive("bulletList"),
    },
    {
      label: "Numbered list", icon: ListOrdered,
      action: () => editor.chain().focus().toggleOrderedList().run(),
      active: editor.isActive("orderedList"),
    },
    {
      label: "Undo", icon: Undo2,
      action: () => editor.chain().focus().undo().run(),
      disabled: !editor.can().undo(),
    },
    {
      label: "Redo", icon: Redo2,
      action: () => editor.chain().focus().redo().run(),
      disabled: !editor.can().redo(),
    },
  ];

  return (
    <div className="overflow-hidden rounded-md border border-gray-300 bg-white focus-within:border-black">
      {editable && (
        <div className="flex flex-wrap items-center gap-1 border-b border-gray-200 bg-gray-50 p-2">
          {toolbarButtons.map(
            ({ label, icon: Icon, action, active, disabled }) => (
              <button
                key={label} type="button" onClick={action} disabled={disabled}
                title={label} aria-label={label}
                className={`rounded p-2 transition-colors hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-40 ${
                  active ? "bg-gray-200 text-black" : "text-gray-600"
                }`}
              >
                <Icon size={17} />
              </button>
            ),
          )}
        </div>
      )}
      <EditorContent editor={editor} />
    </div>
  );
};

export default RichTextEditor;