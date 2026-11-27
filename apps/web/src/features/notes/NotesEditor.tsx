import { useState } from "react";
import {
  Bold,
  Heading1,
  Heading2,
  Italic,
  Link2,
  List,
  ListOrdered,
  Redo2,
  Undo2,
  Code2,
} from "lucide-react";
import { Collaboration } from "@tiptap/extension-collaboration";
import { CollaborationCaret } from "@tiptap/extension-collaboration-caret";
import Link from "@tiptap/extension-link";
import { EditorContent, useEditor } from "@tiptap/react";
import { StarterKit } from "@tiptap/starter-kit";
import type {
  CollaborationSnapshot,
  SharedWorkspaceSession,
} from "@/lib/collaboration/SharedWorkspaceSession";

const toolbarItems = [
  { label: "Bold", icon: Bold },
  { label: "Italic", icon: Italic },
  { label: "Heading 1", icon: Heading1 },
  { label: "Heading 2", icon: Heading2 },
  { label: "Bulleted list", icon: List },
  { label: "Numbered list", icon: ListOrdered },
  { label: "Code block", icon: Code2 },
  { label: "Link", icon: Link2 },
  { label: "Undo", icon: Undo2 },
  { label: "Redo", icon: Redo2 },
] as const;

export function NotesEditor({
  session,
  collaboration,
}: {
  session: SharedWorkspaceSession;
  collaboration: CollaborationSnapshot;
}) {
  const [, setEditorRevision] = useState(0);
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        undoRedo: false,
        link: false,
      }),
      Link.configure({ openOnClick: false }),
      Collaboration.configure({ fragment: session.notes }),
      CollaborationCaret.configure({
        provider: session,
        user: session.awareness.getLocalState()?.user,
      }),
    ],
    editorProps: {
      attributes: {
        class: "notes-prosemirror",
        "aria-label": "Shared notes editor",
      },
    },
    onTransaction: () => setEditorRevision((revision) => revision + 1),
  });

  const handleToolbarAction = (
    label: (typeof toolbarItems)[number]["label"],
  ) => {
    if (!editor) return;
    const chain = editor.chain().focus();

    switch (label) {
      case "Bold":
        chain.toggleBold().run();
        break;
      case "Italic":
        chain.toggleItalic().run();
        break;
      case "Heading 1":
        chain.toggleHeading({ level: 1 }).run();
        break;
      case "Heading 2":
        chain.toggleHeading({ level: 2 }).run();
        break;
      case "Bulleted list":
        chain.toggleBulletList().run();
        break;
      case "Numbered list":
        chain.toggleOrderedList().run();
        break;
      case "Code block":
        chain.toggleCodeBlock().run();
        break;
      case "Link": {
        if (editor.isActive("link")) {
          chain.unsetLink().run();
          break;
        }
        const href = window.prompt("Enter a link URL", "https://");
        if (href) chain.setLink({ href }).run();
        break;
      }
      case "Undo":
        editor.commands.undo();
        break;
      case "Redo":
        editor.commands.redo();
        break;
    }
  };

  const isActive = (label: (typeof toolbarItems)[number]["label"]) => {
    if (!editor) return false;
    switch (label) {
      case "Bold":
        return editor.isActive("bold");
      case "Italic":
        return editor.isActive("italic");
      case "Heading 1":
        return editor.isActive("heading", { level: 1 });
      case "Heading 2":
        return editor.isActive("heading", { level: 2 });
      case "Bulleted list":
        return editor.isActive("bulletList");
      case "Numbered list":
        return editor.isActive("orderedList");
      case "Code block":
        return editor.isActive("codeBlock");
      case "Link":
        return editor.isActive("link");
      default:
        return false;
    }
  };

  const statusText = {
    offline: "Waiting for connection",
    waiting: "Waiting for the other participant",
    syncing: "Syncing shared notes",
    synced: "Shared notes live",
    error: "Notes sync needs attention",
  }[collaboration.status];

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center justify-between gap-3 border-b border-white/[0.07] px-4 py-3 sm:px-6">
        <div className="flex items-center gap-2 text-sm font-medium text-slate-200">
          <span
            className={`size-2 rounded-full ${collaboration.status === "synced" ? "bg-emerald-400" : collaboration.status === "error" ? "bg-rose-400" : "bg-amber-300"}`}
          />
          {statusText}
        </div>
        <span className="text-xs text-slate-500">Session-only</span>
      </div>

      <div
        className="flex min-h-11 items-center gap-1 overflow-x-auto border-b border-white/[0.07] px-3 py-1.5"
        role="toolbar"
        aria-label="Notes formatting"
      >
        {toolbarItems.map(({ label, icon: Icon }) => {
          const active = isActive(label);
          const disabled =
            !editor ||
            (label === "Undo" && !editor.can().undo()) ||
            (label === "Redo" && !editor.can().redo());
          return (
            <button
              key={label}
              type="button"
              title={label}
              aria-label={label}
              aria-pressed={active}
              disabled={disabled}
              onClick={() => handleToolbarAction(label)}
              className={`grid size-9 shrink-0 place-items-center rounded-lg border border-transparent text-slate-300 transition hover:bg-white/[0.08] hover:text-white focus-visible:outline-2 focus-visible:outline-violet-200 disabled:cursor-not-allowed disabled:opacity-35 ${active ? "border-violet-300/20 bg-violet-300/10 text-violet-100" : ""}`}
            >
              <Icon size={17} />
            </button>
          );
        })}
      </div>

      <div className="notes-editor relative min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-6 sm:py-6">
        {editor?.isEmpty && (
          <p className="pointer-events-none absolute left-4 top-4 text-sm text-slate-500 sm:left-6 sm:top-6">
            Start writing shared notes…
          </p>
        )}
        <EditorContent editor={editor} />
        {collaboration.error && (
          <p className="mt-3 text-xs text-rose-300" role="status">
            {collaboration.error}
          </p>
        )}
      </div>
    </div>
  );
}
