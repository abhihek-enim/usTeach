import { Fragment, useEffect, useState } from "react";
import {
  Bold,
  Check,
  ChevronDown,
  Code2,
  FileText,
  Heading1,
  Heading2,
  Heading3,
  Italic,
  Link2,
  List,
  ListOrdered,
  Minus,
  Plus,
  Quote,
  Redo2,
  Strikethrough,
  Type,
  Undo2,
  type LucideIcon,
} from "lucide-react";
import type { Editor as TiptapEditor } from "@tiptap/core";
import { Collaboration } from "@tiptap/extension-collaboration";
import { CollaborationCaret } from "@tiptap/extension-collaboration-caret";
import Link from "@tiptap/extension-link";
import { EditorContent, useEditor } from "@tiptap/react";
import { StarterKit } from "@tiptap/starter-kit";
import type {
  CollaborationSnapshot,
  SharedWorkspaceSession,
} from "@/lib/collaboration/SharedWorkspaceSession";

type ToolbarLabel =
  | "Bold"
  | "Italic"
  | "Strikethrough"
  | "Inline code"
  | "Heading 1"
  | "Heading 2"
  | "Bulleted list"
  | "Numbered list"
  | "Quote"
  | "Code block"
  | "Link"
  | "Undo"
  | "Redo";

type BlockKind =
  | "paragraph"
  | "heading1"
  | "heading2"
  | "heading3"
  | "bulletList"
  | "orderedList"
  | "blockquote"
  | "codeBlock"
  | "divider";

interface SlashCommand {
  from: number;
  to: number;
  query: string;
}

const toolbarItems: {
  label: ToolbarLabel;
  icon: LucideIcon;
  group: "inline" | "blocks" | "history";
}[] = [
  { label: "Bold", icon: Bold, group: "inline" },
  { label: "Italic", icon: Italic, group: "inline" },
  { label: "Strikethrough", icon: Strikethrough, group: "inline" },
  { label: "Inline code", icon: Code2, group: "inline" },
  { label: "Heading 1", icon: Heading1, group: "blocks" },
  { label: "Heading 2", icon: Heading2, group: "blocks" },
  { label: "Bulleted list", icon: List, group: "blocks" },
  { label: "Numbered list", icon: ListOrdered, group: "blocks" },
  { label: "Quote", icon: Quote, group: "blocks" },
  { label: "Code block", icon: Code2, group: "blocks" },
  { label: "Link", icon: Link2, group: "blocks" },
  { label: "Undo", icon: Undo2, group: "history" },
  { label: "Redo", icon: Redo2, group: "history" },
];

const blockItems: {
  label: string;
  description: string;
  icon: LucideIcon;
  kind: BlockKind;
  keywords: string;
}[] = [
  {
    label: "Text",
    description: "Plain paragraph",
    icon: Type,
    kind: "paragraph",
    keywords: "text paragraph plain",
  },
  {
    label: "Heading 1",
    description: "Large section heading",
    icon: Heading1,
    kind: "heading1",
    keywords: "heading title h1",
  },
  {
    label: "Heading 2",
    description: "Medium section heading",
    icon: Heading2,
    kind: "heading2",
    keywords: "heading subtitle h2",
  },
  {
    label: "Heading 3",
    description: "Small section heading",
    icon: Heading3,
    kind: "heading3",
    keywords: "heading h3",
  },
  {
    label: "Bulleted list",
    description: "A list without numbering",
    icon: List,
    kind: "bulletList",
    keywords: "bullet list unordered",
  },
  {
    label: "Numbered list",
    description: "A list with numbered steps",
    icon: ListOrdered,
    kind: "orderedList",
    keywords: "numbered ordered list",
  },
  {
    label: "Quote",
    description: "A highlighted quotation",
    icon: Quote,
    kind: "blockquote",
    keywords: "quote blockquote",
  },
  {
    label: "Code block",
    description: "Monospaced code snippet",
    icon: Code2,
    kind: "codeBlock",
    keywords: "code block snippet",
  },
  {
    label: "Divider",
    description: "A horizontal separator",
    icon: Minus,
    kind: "divider",
    keywords: "divider separator line",
  },
];

function findSlashCommand(editor: TiptapEditor): SlashCommand | null {
  const { $from, empty } = editor.state.selection;
  if (!empty || !$from.parent.isTextblock) return null;

  const beforeCursor = $from.parent.textContent.slice(0, $from.parentOffset);
  const match = beforeCursor.match(/(?:^|\s)\/([a-z]*)$/i);
  if (!match) return null;

  const query = match[1].toLowerCase();
  return {
    from: $from.pos - query.length - 1,
    to: $from.pos,
    query,
  };
}

export function NotesEditor({
  session,
  collaboration,
}: {
  session: SharedWorkspaceSession;
  collaboration: CollaborationSnapshot;
}) {
  const [, setEditorRevision] = useState(0);
  const [title, setTitle] = useState(
    () => session.notesSettings.get("title") ?? "",
  );
  const [slashCommand, setSlashCommand] = useState<SlashCommand | null>(null);
  const [blockMenuOpen, setBlockMenuOpen] = useState(false);

  useEffect(() => {
    const updateTitle = () =>
      setTitle(session.notesSettings.get("title") ?? "");
    session.notesSettings.observe(updateTitle);
    updateTitle();
    return () => session.notesSettings.unobserve(updateTitle);
  }, [session]);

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
        "data-notes-editor": "true",
        "aria-label": "Shared notes editor",
      },
    },
    onTransaction: ({ editor: activeEditor }) => {
      setEditorRevision((revision) => revision + 1);
      setSlashCommand(findSlashCommand(activeEditor));
    },
    onSelectionUpdate: ({ editor: activeEditor }) => {
      setSlashCommand(findSlashCommand(activeEditor));
    },
  });

  const handleToolbarAction = (label: ToolbarLabel) => {
    if (!editor) return;
    const chain = editor.chain().focus();

    switch (label) {
      case "Bold":
        chain.toggleBold().run();
        break;
      case "Italic":
        chain.toggleItalic().run();
        break;
      case "Strikethrough":
        chain.toggleStrike().run();
        break;
      case "Inline code":
        chain.toggleCode().run();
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
      case "Quote":
        chain.toggleBlockquote().run();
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

  const isActive = (label: ToolbarLabel) => {
    if (!editor) return false;
    switch (label) {
      case "Bold":
        return editor.isActive("bold");
      case "Italic":
        return editor.isActive("italic");
      case "Strikethrough":
        return editor.isActive("strike");
      case "Inline code":
        return editor.isActive("code");
      case "Heading 1":
        return editor.isActive("heading", { level: 1 });
      case "Heading 2":
        return editor.isActive("heading", { level: 2 });
      case "Bulleted list":
        return editor.isActive("bulletList");
      case "Numbered list":
        return editor.isActive("orderedList");
      case "Quote":
        return editor.isActive("blockquote");
      case "Code block":
        return editor.isActive("codeBlock");
      case "Link":
        return editor.isActive("link");
      default:
        return false;
    }
  };

  const insertBlock = (kind: BlockKind) => {
    if (!editor) return;
    const chain = editor.chain().focus();
    if (slashCommand) {
      chain.deleteRange({ from: slashCommand.from, to: slashCommand.to });
    }

    switch (kind) {
      case "paragraph":
        chain.setParagraph();
        break;
      case "heading1":
        chain.setHeading({ level: 1 });
        break;
      case "heading2":
        chain.setHeading({ level: 2 });
        break;
      case "heading3":
        chain.setHeading({ level: 3 });
        break;
      case "bulletList":
        chain.toggleBulletList();
        break;
      case "orderedList":
        chain.toggleOrderedList();
        break;
      case "blockquote":
        chain.toggleBlockquote();
        break;
      case "codeBlock":
        chain.toggleCodeBlock();
        break;
      case "divider":
        chain.setHorizontalRule();
        break;
    }

    chain.run();
    setSlashCommand(null);
    setBlockMenuOpen(false);
  };

  const filteredBlocks = slashCommand?.query
    ? blockItems.filter(
        (item) =>
          item.label.toLowerCase().includes(slashCommand.query) ||
          item.keywords.includes(slashCommand.query),
      )
    : blockItems;
  const showBlockMenu = blockMenuOpen || Boolean(slashCommand);

  const statusText = {
    offline: "Waiting for connection",
    waiting: "Waiting for the other participant",
    syncing: "Syncing changes",
    synced: "All changes synced",
    error: "Sync needs attention",
  }[collaboration.status];

  return (
    <div className="flex min-h-0 flex-1 flex-col bg-[#17171b]">
      <div className="flex items-center justify-between gap-3 border-b border-white/[0.07] px-4 py-2.5 sm:px-6">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-violet-300/10 text-violet-200">
            <FileText size={16} />
          </span>
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-slate-200">
              Shared notes
            </p>
            <p className="truncate text-[11px] text-slate-500">
              Collaborative page
            </p>
          </div>
        </div>
        <div
          className="flex shrink-0 items-center gap-2 text-xs text-slate-400"
          role="status"
          aria-live="polite"
        >
          <span
            className={`size-1.5 rounded-full ${collaboration.status === "synced" ? "bg-emerald-400" : collaboration.status === "error" ? "bg-rose-400" : "bg-amber-300"}`}
          />
          <span className="hidden sm:inline">{statusText}</span>
          {collaboration.status === "synced" && (
            <Check className="text-emerald-400" size={14} />
          )}
        </div>
      </div>

      <div
        className="notes-editor min-h-0 flex-1 overflow-y-auto px-4 sm:px-6"
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            setSlashCommand(null);
            setBlockMenuOpen(false);
          }
          if (
            event.key === "Enter" &&
            slashCommand &&
            event.target instanceof HTMLElement &&
            event.target.closest('[data-notes-editor="true"]') &&
            filteredBlocks[0]
          ) {
            event.preventDefault();
            insertBlock(filteredBlocks[0].kind);
          }
        }}
      >
        <div className="relative mx-auto w-full max-w-[760px] pb-28 pt-8 sm:pt-12">
          <div className="mb-6 flex items-center gap-2 text-xs text-slate-500">
            <span>Teaching Room</span>
            <span className="text-slate-700">/</span>
            <span className="text-slate-300">Notes</span>
          </div>

          <div className="mb-4 grid size-12 place-items-center rounded-xl border border-white/[0.07] bg-white/[0.035] text-2xl shadow-sm">
            <span aria-hidden="true">📝</span>
          </div>
          <input
            value={title}
            onChange={(event) => {
              const nextTitle = event.target.value;
              setTitle(nextTitle);
              session.notesSettings.set("title", nextTitle);
            }}
            placeholder="Untitled"
            aria-label="Shared notes page title"
            className="w-full bg-transparent text-[clamp(2.15rem,5vw,3.1rem)] font-bold leading-[1.1] tracking-[-0.045em] text-white outline-none placeholder:text-slate-600"
          />
          <p className="mt-3 text-sm text-slate-500">
            A page to think, plan, and work together.
          </p>

          <div className="sticky top-0 z-20 -mx-4 mb-5 mt-7 flex min-w-0 items-center gap-2 border-y border-white/[0.07] bg-[#17171b]/95 px-3 py-2 backdrop-blur-xl sm:-mx-6 sm:px-6">
            <div className="relative shrink-0">
              <button
                type="button"
                onClick={() => {
                  setSlashCommand(null);
                  setBlockMenuOpen((open) => !open);
                }}
                aria-expanded={showBlockMenu}
                aria-haspopup="menu"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 text-xs font-medium text-slate-200 transition hover:bg-white/[0.09] focus-visible:outline-2 focus-visible:outline-violet-200"
              >
                <Plus size={15} /> Add block <ChevronDown size={13} />
              </button>
              {showBlockMenu && (
                <div
                  className="absolute left-0 top-11 z-30 max-h-[min(24rem,60svh)] w-[min(19rem,calc(100vw-3rem))] overflow-y-auto rounded-xl border border-white/10 bg-[#202026] p-1.5 shadow-2xl shadow-black/40"
                  role="menu"
                  aria-label="Add a content block"
                >
                  <p className="px-2.5 pb-1.5 pt-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                    {slashCommand ? "Insert a block" : "Basic blocks"}
                  </p>
                  {filteredBlocks.length > 0 ? (
                    filteredBlocks.map(
                      ({ label, description, icon: Icon, kind }) => (
                        <button
                          key={kind}
                          type="button"
                          role="menuitem"
                          onMouseDown={(event) => event.preventDefault()}
                          onClick={() => insertBlock(kind)}
                          className="flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left transition hover:bg-white/[0.07] focus-visible:bg-white/[0.07] focus-visible:outline-none"
                        >
                          <span className="grid size-8 shrink-0 place-items-center rounded-md border border-white/[0.07] bg-white/[0.025] text-slate-300">
                            <Icon size={16} />
                          </span>
                          <span className="min-w-0">
                            <span className="block text-xs font-medium text-slate-100">
                              {label}
                            </span>
                            <span className="mt-0.5 block truncate text-[11px] text-slate-500">
                              {description}
                            </span>
                          </span>
                        </button>
                      ),
                    )
                  ) : (
                    <p className="px-2.5 py-3 text-xs text-slate-400">
                      No blocks match “{slashCommand?.query}”.
                    </p>
                  )}
                </div>
              )}
            </div>

            <span
              className="h-5 w-px shrink-0 bg-white/10"
              aria-hidden="true"
            />
            <div
              className="flex min-w-0 items-center gap-0.5 overflow-x-auto"
              role="toolbar"
              aria-label="Notes formatting"
            >
              {toolbarItems.map(({ label, icon: Icon, group }, index) => {
                const active = isActive(label);
                const disabled =
                  !editor ||
                  (label === "Undo" && !editor.can().undo()) ||
                  (label === "Redo" && !editor.can().redo());
                const previousGroup = toolbarItems[index - 1]?.group;
                return (
                  <Fragment key={label}>
                    {index > 0 && previousGroup !== group && (
                      <span
                        className="mx-1 h-5 w-px shrink-0 bg-white/10"
                        aria-hidden="true"
                      />
                    )}
                    <button
                      type="button"
                      title={label}
                      aria-label={label}
                      aria-pressed={active}
                      disabled={disabled}
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => handleToolbarAction(label)}
                      className={`grid size-8 shrink-0 place-items-center rounded-md border border-transparent text-slate-400 transition hover:bg-white/[0.08] hover:text-white focus-visible:outline-2 focus-visible:outline-violet-200 disabled:cursor-not-allowed disabled:opacity-35 ${active ? "border-violet-300/20 bg-violet-300/10 text-violet-100" : ""}`}
                    >
                      <Icon size={15} />
                    </button>
                  </Fragment>
                );
              })}
            </div>
          </div>

          <div className="relative">
            {editor?.isEmpty && (
              <p className="pointer-events-none absolute left-0 top-0 text-[15px] leading-7 text-slate-600">
                Start writing, or type “/” to add a block…
              </p>
            )}
            <EditorContent editor={editor} />
          </div>
          {collaboration.error && (
            <p
              className="mt-5 rounded-lg border border-rose-300/15 bg-rose-300/[0.05] px-3 py-2 text-xs text-rose-200"
              role="status"
            >
              {collaboration.error}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
