import { Fragment, useEffect, useState } from "react";
import {
  Bold,
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  Code2,
  FileText,
  Heading1,
  Heading2,
  Heading3,
  Italic,
  Link2,
  List,
  ListOrdered,
  ListTree,
  Minus,
  PanelLeft,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Quote,
  Redo2,
  Search,
  Strikethrough,
  Trash2,
  Type,
  Undo2,
  X,
  type LucideIcon,
} from "lucide-react";
import type { Editor as TiptapEditor } from "@tiptap/core";
import { Fragment as ProseMirrorFragment, Slice } from "@tiptap/pm/model";
import { Collaboration } from "@tiptap/extension-collaboration";
import { CollaborationCaret } from "@tiptap/extension-collaboration-caret";
import Link from "@tiptap/extension-link";
import { EditorContent, useEditor } from "@tiptap/react";
import { StarterKit } from "@tiptap/starter-kit";
import type {
  CollaborationSnapshot,
  NotesPage,
  SharedWorkspaceSession,
} from "@/lib/collaboration/SharedWorkspaceSession";
import {
  markdownDocumentTitle,
  markdownToTiptapContent,
  type MarkdownNode,
} from "./markdown";
import { seedNotionNotes } from "./notionSeed";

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

interface FlatPage {
  page: NotesPage;
  depth: number;
  hasChildren: boolean;
}

interface SlashCommand {
  from: number;
  to: number;
  query: string;
}

interface NoteSection {
  id: string;
  title: string;
  level: number;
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

function flattenPages(
  pages: NotesPage[],
  collapsedIds: ReadonlySet<string> = new Set(),
): FlatPage[] {
  const knownIds = new Set(pages.map((page) => page.id));
  const children = new Map<string | null, NotesPage[]>();
  for (const page of pages) {
    const parentId =
      page.parentId && knownIds.has(page.parentId) ? page.parentId : null;
    const group = children.get(parentId) ?? [];
    group.push(page);
    children.set(parentId, group);
  }
  children.forEach((group) =>
    group.sort((a, b) => a.createdAt - b.createdAt || a.id.localeCompare(b.id)),
  );

  const result: FlatPage[] = [];
  const appendChildren = (
    parentId: string | null,
    depth: number,
    seen: Set<string>,
  ) => {
    for (const page of children.get(parentId) ?? []) {
      if (seen.has(page.id)) continue;
      const pageChildren = children.get(page.id) ?? [];
      result.push({ page, depth, hasChildren: pageChildren.length > 0 });
      if (collapsedIds.has(page.id)) continue;
      const childSeen = new Set(seen);
      childSeen.add(page.id);
      appendChildren(page.id, depth + 1, childSeen);
    }
  };
  appendChildren(null, 0, new Set());
  return result;
}

function findSlashCommand(editor: TiptapEditor): SlashCommand | null {
  const { $from, empty } = editor.state.selection;
  if (!empty || !$from.parent.isTextblock) return null;
  const beforeCursor = $from.parent.textContent.slice(0, $from.parentOffset);
  const match = beforeCursor.match(/(?:^|\s)\/([a-z]*)$/i);
  if (!match) return null;
  const query = match[1].toLowerCase();
  return { from: $from.pos - query.length - 1, to: $from.pos, query };
}

function firstHeadingIndex(content: MarkdownNode[]) {
  return content.findIndex((node) => node.type === "heading");
}

function withoutFirstHeading(content: MarkdownNode[]) {
  const headingIndex = firstHeadingIndex(content);
  return headingIndex < 0
    ? content
    : content.filter((_, index) => index !== headingIndex);
}

function insertMarkdownNodes(
  editor: TiptapEditor,
  content: MarkdownNode[],
  replaceExisting: boolean,
) {
  if (!content.length) return;
  const nodes = content.map((node) => editor.schema.nodeFromJSON(node));
  const fragment = ProseMirrorFragment.fromArray(nodes);
  const transaction = replaceExisting
    ? editor.state.tr.replaceWith(0, editor.state.doc.content.size, fragment)
    : editor.state.tr.insert(editor.state.doc.content.size, fragment);
  editor.view.dispatch(transaction.scrollIntoView());
}

function getPlainMarkdownFromEditor(editor: TiptapEditor) {
  const { doc } = editor.state;
  for (let index = 0; index < doc.childCount; index += 1) {
    if (doc.child(index).type.name !== "paragraph") return null;
  }
  return doc.textBetween(0, doc.content.size, "\n", "\n");
}

function PageTree({
  pages,
  activePageId,
  onSelect,
  onCreate,
  onDelete,
}: {
  pages: NotesPage[];
  activePageId: string;
  onSelect: (id: string) => void;
  onCreate: (parentId: string | null) => void;
  onDelete: (page: NotesPage) => void;
}) {
  const [query, setQuery] = useState("");
  const [collapsedIds, setCollapsedIds] = useState<Set<string>>(
    () => new Set(),
  );
  const treePages = flattenPages(
    pages,
    query.trim() ? new Set() : collapsedIds,
  );
  const filteredPages = query.trim()
    ? treePages.filter(({ page }) =>
        (page.title || "Untitled")
          .toLowerCase()
          .includes(query.trim().toLowerCase()),
      )
    : treePages;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center justify-between px-4 pb-3 pt-5">
        <span className="text-[11px] font-semibold uppercase tracking-[0.15em] text-slate-500">
          Pages
        </span>
        <button
          type="button"
          onClick={() => onCreate(null)}
          aria-label="Create page"
          title="Create page"
          className="grid size-7 place-items-center rounded-md text-slate-400 transition hover:bg-white/[0.08] hover:text-white focus-visible:outline-2 focus-visible:outline-violet-200"
        >
          <Plus size={16} />
        </button>
      </div>

      <label className="mx-3 mb-3 flex h-9 items-center gap-2 rounded-lg border border-white/[0.07] bg-black/10 px-2.5 text-slate-500 focus-within:border-violet-300/30">
        <Search size={14} />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Find a page"
          aria-label="Find a page"
          className="min-w-0 flex-1 bg-transparent text-xs text-slate-200 outline-none placeholder:text-slate-600"
        />
      </label>

      <button
        type="button"
        onClick={() => onCreate(null)}
        className="mx-3 mb-3 flex h-9 items-center gap-2 rounded-lg bg-violet-300/10 px-3 text-xs font-medium text-violet-100 transition hover:bg-violet-300/[0.16] focus-visible:outline-2 focus-visible:outline-violet-200"
      >
        <Plus size={14} /> New page
      </button>

      <nav
        className="min-h-0 flex-1 overflow-y-auto px-2 pb-5"
        aria-label="Pages"
      >
        {filteredPages.map(({ page, depth, hasChildren }) => (
          <div
            key={page.id}
            className="group flex items-center gap-0.5 rounded-lg pr-0.5"
            style={{ paddingLeft: `${Math.min(depth, 5) * 13}px` }}
          >
            {hasChildren ? (
              <button
                type="button"
                onClick={() =>
                  setCollapsedIds((current) => {
                    const next = new Set(current);
                    if (next.has(page.id)) next.delete(page.id);
                    else next.add(page.id);
                    return next;
                  })
                }
                aria-label={`${!query.trim() && collapsedIds.has(page.id) ? "Expand" : "Collapse"} subpages under ${page.title || "Untitled"}`}
                aria-expanded={
                  Boolean(query.trim()) || !collapsedIds.has(page.id)
                }
                title={
                  !query.trim() && collapsedIds.has(page.id)
                    ? "Expand subpages"
                    : "Collapse subpages"
                }
                className="grid size-6 shrink-0 place-items-center rounded-md text-slate-500 transition hover:bg-white/[0.08] hover:text-slate-200 focus-visible:outline-2 focus-visible:outline-violet-200"
              >
                {!query.trim() && collapsedIds.has(page.id) ? (
                  <ChevronRight size={14} />
                ) : (
                  <ChevronDown size={14} />
                )}
              </button>
            ) : (
              <span className="w-6 shrink-0" aria-hidden="true" />
            )}
            <button
              type="button"
              onClick={() => onSelect(page.id)}
              title={page.title || "Untitled"}
              aria-current={activePageId === page.id ? "page" : undefined}
              className={`flex h-9 min-w-0 flex-1 items-center gap-2 rounded-lg px-1.5 pr-2 text-left text-xs transition focus-visible:outline-2 focus-visible:outline-violet-200 ${activePageId === page.id ? "bg-white/[0.09] font-medium text-white" : "text-slate-400 hover:bg-white/[0.05] hover:text-slate-200"}`}
            >
              <FileText className="shrink-0 opacity-70" size={14} />
              <span className="truncate">{page.title || "Untitled"}</span>
            </button>
            <button
              type="button"
              onClick={() => onCreate(page.id)}
              aria-label={`Create subpage under ${page.title || "Untitled"}`}
              title="Add subpage"
              className="grid size-6 shrink-0 place-items-center rounded-md text-slate-500 opacity-100 transition hover:bg-white/[0.08] hover:text-slate-200 focus-visible:outline-2 focus-visible:outline-violet-200 md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100"
            >
              <Plus size={13} />
            </button>
            <button
              type="button"
              onClick={() => onDelete(page)}
              aria-label={`Delete ${page.title || "Untitled"}`}
              title="Delete page and subpages"
              className="grid size-6 shrink-0 place-items-center rounded-md text-slate-500 opacity-100 transition hover:bg-rose-400/10 hover:text-rose-300 focus-visible:outline-2 focus-visible:outline-rose-300 md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100"
            >
              <Trash2 size={13} />
            </button>
          </div>
        ))}
        {filteredPages.length === 0 && (
          <p className="px-3 py-4 text-xs leading-5 text-slate-500">
            No pages match “{query}”.
          </p>
        )}
      </nav>
    </div>
  );
}

export function NotesEditor({
  session,
  collaboration,
}: {
  session: SharedWorkspaceSession;
  collaboration: CollaborationSnapshot;
}) {
  const [pageId, setPageId] = useState("default");
  const [, setPageRevision] = useState(0);
  const [mobilePagesOpen, setMobilePagesOpen] = useState(false);
  const [isSidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [localSaveStatus, setLocalSaveStatus] = useState(
    session.getLocalSaveStatus(),
  );

  useEffect(() => {
    const updatePages = () => setPageRevision((revision) => revision + 1);
    session.notesPages.observe(updatePages);
    return () => session.notesPages.unobserve(updatePages);
  }, [session]);

  useEffect(() => session.onLocalSaveStatus(setLocalSaveStatus), [session]);
  useEffect(() => seedNotionNotes(session), [session]);

  const pages = flattenPages(Array.from(session.notesPages.values()));
  const pageRecords = Array.from(session.notesPages.values());
  const activePage =
    pages.find(({ page }) => page.id === pageId)?.page ?? pages[0]?.page;

  const createPage = (parentId: string | null) => {
    const page = session.createNotesPage(parentId);
    setPageId(page.id);
    setMobilePagesOpen(false);
  };

  const deletePage = (page: NotesPage) => {
    const title = page.title || "Untitled";
    if (
      !window.confirm(
        `Delete “${title}” and all of its subpages? This cannot be undone.`,
      )
    ) {
      return;
    }

    const deletedIds = session.deleteNotesPage(page.id);
    if (deletedIds.includes(pageId)) {
      const nextPageId =
        page.parentId && session.notesPages.has(page.parentId)
          ? page.parentId
          : (Array.from(session.notesPages.keys())[0] ?? "");
      setPageId(nextPageId);
    }
    setMobilePagesOpen(false);
  };

  return (
    <div className="relative flex min-h-0 flex-1 overflow-hidden bg-[#17171b]">
      <aside
        className={`hidden min-h-0 shrink-0 flex-col overflow-hidden border-r border-white/[0.07] bg-[#151519] transition-[width] duration-200 md:flex ${isSidebarCollapsed ? "w-12" : "w-[238px]"}`}
      >
        <div
          className={`flex min-h-[65px] items-center gap-2.5 border-b border-white/[0.06] py-4 ${isSidebarCollapsed ? "justify-center px-1" : "justify-between px-4"}`}
        >
          {!isSidebarCollapsed && (
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-violet-300/10 text-violet-200">
                <BookOpen size={16} />
              </span>
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-slate-100">
                  Teaching Room
                </p>
                <p className="truncate text-[10px] text-slate-500">
                  Shared workspace
                </p>
              </div>
            </div>
          )}
          <button
            type="button"
            onClick={() => setSidebarCollapsed((collapsed) => !collapsed)}
            aria-label={`${isSidebarCollapsed ? "Expand" : "Collapse"} pages sidebar`}
            aria-expanded={!isSidebarCollapsed}
            title={`${isSidebarCollapsed ? "Expand" : "Collapse"} pages sidebar`}
            className="grid size-8 shrink-0 place-items-center rounded-lg text-slate-400 transition hover:bg-white/[0.07] hover:text-white focus-visible:outline-2 focus-visible:outline-violet-200"
          >
            {isSidebarCollapsed ? (
              <PanelLeftOpen size={16} />
            ) : (
              <PanelLeftClose size={16} />
            )}
          </button>
        </div>
        {!isSidebarCollapsed && (
          <>
            <PageTree
              pages={pageRecords}
              activePageId={activePage?.id ?? ""}
              onSelect={setPageId}
              onCreate={createPage}
              onDelete={deletePage}
            />
            <div className="border-t border-white/[0.06] px-4 py-3 text-[10px] leading-4 text-slate-600">
              Pages sync with your participant and save in this browser.
            </div>
          </>
        )}
      </aside>

      {mobilePagesOpen && (
        <div className="absolute inset-0 z-40 bg-black/55 backdrop-blur-sm md:hidden">
          <button
            type="button"
            onClick={() => setMobilePagesOpen(false)}
            aria-label="Close page list"
            className="absolute inset-0 h-full w-full cursor-default"
          />
          <aside className="relative flex h-full w-[min(18rem,86vw)] flex-col border-r border-white/10 bg-[#151519] shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/[0.06] px-4 py-3">
              <span className="text-xs font-semibold text-slate-200">
                Pages
              </span>
              <button
                type="button"
                onClick={() => setMobilePagesOpen(false)}
                aria-label="Close page list"
                className="grid size-8 place-items-center rounded-lg text-slate-400 hover:bg-white/[0.07] hover:text-white"
              >
                <X size={16} />
              </button>
            </div>
            <PageTree
              pages={pageRecords}
              activePageId={activePage?.id ?? ""}
              onSelect={(id) => {
                setPageId(id);
                setMobilePagesOpen(false);
              }}
              onCreate={createPage}
              onDelete={deletePage}
            />
          </aside>
        </div>
      )}

      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <header className="flex min-h-12 items-center justify-between gap-3 border-b border-white/[0.07] px-3 sm:px-5">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setMobilePagesOpen(true)}
              aria-label="Open pages"
              className="grid size-8 shrink-0 place-items-center rounded-lg text-slate-400 transition hover:bg-white/[0.07] hover:text-white focus-visible:outline-2 focus-visible:outline-violet-200 md:hidden"
            >
              <PanelLeft size={16} />
            </button>
            <span className="truncate text-xs text-slate-500">
              {activePage?.parentId ? "Subpage" : "Page"}
            </span>
            <span className="text-slate-700">/</span>
            <span className="truncate text-xs font-medium text-slate-200">
              {activePage?.title || "Untitled"}
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-3 text-[11px]">
            <span
              className="inline-flex items-center gap-1.5 text-slate-400"
              role="status"
              aria-live="polite"
            >
              <span
                className={`size-1.5 rounded-full ${collaboration.status === "synced" ? "bg-emerald-400" : collaboration.status === "error" ? "bg-rose-400" : "bg-amber-300"}`}
              />
              <span className="hidden sm:inline">
                {
                  {
                    offline: "Waiting for connection",
                    waiting: "Waiting for participant",
                    syncing: "Syncing",
                    synced: "Live",
                    error: "Sync issue",
                  }[collaboration.status]
                }
              </span>
            </span>
            <span
              className={`hidden items-center gap-1.5 sm:inline-flex ${localSaveStatus === "saved" ? "text-slate-500" : "text-rose-300"}`}
              title={
                localSaveStatus === "saved"
                  ? "Automatically saved in this browser"
                  : "Browser storage could not save this workspace"
              }
            >
              {localSaveStatus === "saved" ? (
                <Check size={13} />
              ) : (
                <X size={13} />
              )}
              {localSaveStatus === "saved" ? "Saved here" : "Save issue"}
            </span>
          </div>
        </header>

        {activePage ? (
          <PageEditor
            key={activePage.id}
            page={activePage}
            session={session}
            collaboration={collaboration}
            onTitleChange={(title) =>
              session.updateNotesPage(activePage.id, { title })
            }
          />
        ) : (
          <div className="grid min-h-0 flex-1 place-items-center text-sm text-slate-400">
            Create a page to start writing.
          </div>
        )}
      </div>
    </div>
  );
}

function PageEditor({
  page,
  session,
  collaboration,
  onTitleChange,
}: {
  page: NotesPage;
  session: SharedWorkspaceSession;
  collaboration: CollaborationSnapshot;
  onTitleChange: (title: string) => void;
}) {
  const [editorRevision, setEditorRevision] = useState(0);
  const [slashCommand, setSlashCommand] = useState<SlashCommand | null>(null);
  const [blockMenuOpen, setBlockMenuOpen] = useState(false);
  const [sectionNavigationOpen, setSectionNavigationOpen] = useState(false);
  const [sections, setSections] = useState<NoteSection[]>([]);
  const [activeSectionId, setActiveSectionId] = useState("");
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({ undoRedo: false, link: false }),
      Link.configure({ openOnClick: false }),
      Collaboration.configure({ fragment: session.getNotesFragment(page.id) }),
      CollaborationCaret.configure({
        provider: session,
        user: session.awareness.getLocalState()?.user,
      }),
    ],
    editorProps: {
      attributes: {
        class: "notes-prosemirror",
        "data-notes-editor": "true",
        "aria-label": `Shared notes page ${page.title || "Untitled"}`,
      },
      handleDOMEvents: {
        paste: (view, event) => {
          const pastedText = event.clipboardData?.getData("text/plain") ?? "";
          const content = markdownToTiptapContent(pastedText);
          if (!content) return false;

          const nodes = content.map((node) =>
            view.state.schema.nodeFromJSON(node),
          );
          const slice = new Slice(ProseMirrorFragment.fromArray(nodes), 0, 0);
          view.dispatch(view.state.tr.replaceSelection(slice).scrollIntoView());
          event.preventDefault();
          return true;
        },
      },
    },
    onTransaction: ({ editor: activeEditor, transaction }) => {
      setSlashCommand(findSlashCommand(activeEditor));
      if (transaction.docChanged) {
        setEditorRevision((revision) => revision + 1);
      }
    },
    onSelectionUpdate: ({ editor: activeEditor }) => {
      setSlashCommand(findSlashCommand(activeEditor));
    },
  });

  useEffect(() => {
    if (!editor) return;
    const headingElements = Array.from(
      editor.view.dom.querySelectorAll<HTMLElement>("h1, h2, h3"),
    );
    const nextSections = headingElements.map((element, index) => {
      const id = `notes-section-${index}`;
      element.id = id;
      return {
        id,
        title: element.textContent?.trim() || `Section ${index + 1}`,
        level: Number(element.tagName.slice(1)),
      };
    });
    setSections(nextSections);
    setActiveSectionId((current) =>
      nextSections.some((section) => section.id === current)
        ? current
        : (nextSections[0]?.id ?? ""),
    );

    const scrollRoot = editor.view.dom.closest(".notes-editor");
    if (!scrollRoot || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const firstVisible = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (left, right) =>
              left.boundingClientRect.top - right.boundingClientRect.top,
          )[0];
        const id = (firstVisible?.target as HTMLElement | undefined)?.id;
        if (id) setActiveSectionId(id);
      },
      {
        root: scrollRoot,
        rootMargin: "-4rem 0px -70% 0px",
        threshold: 0,
      },
    );
    headingElements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [editor, editorRevision, page.id]);

  const rawBodyMarkdown = editor ? getPlainMarkdownFromEditor(editor) : null;
  const parsedBodyMarkdown = rawBodyMarkdown
    ? markdownToTiptapContent(rawBodyMarkdown)
    : null;
  const pastedTitle = markdownDocumentTitle(page.title);
  const pastedTitleContent = pastedTitle
    ? markdownToTiptapContent(page.title)
    : null;
  const canFormatPastedMarkdown =
    Boolean(parsedBodyMarkdown) || Boolean(pastedTitleContent);

  const formatPastedMarkdown = () => {
    if (!editor) return;
    if (pastedTitle && pastedTitleContent) {
      onTitleChange(pastedTitle);
      const bodyContent = withoutFirstHeading(pastedTitleContent);
      insertMarkdownNodes(
        editor,
        bodyContent,
        Boolean(parsedBodyMarkdown) || editor.isEmpty,
      );
      return;
    }
    if (parsedBodyMarkdown) {
      insertMarkdownNodes(editor, parsedBodyMarkdown, true);
    }
  };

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

  return (
    <div className="notes-editor min-h-0 flex-1 overscroll-contain overflow-y-auto px-4 sm:px-7">
      <div
        className="relative mx-auto w-full max-w-[760px] pb-32 pt-8 sm:pt-12"
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            setSlashCommand(null);
            setBlockMenuOpen(false);
            setSectionNavigationOpen(false);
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
        <div className="mb-6 flex items-center gap-2 text-xs text-slate-500">
          <BookOpen size={13} />
          <span>Teaching Room</span>
          <span className="text-slate-700">/</span>
          <span className="text-slate-300">{page.title || "Untitled"}</span>
        </div>

        <div className="mb-4 grid size-12 place-items-center rounded-xl border border-white/[0.07] bg-white/[0.035] text-2xl shadow-sm">
          <span aria-hidden="true">📝</span>
        </div>
        <input
          value={page.title}
          onChange={(event) => onTitleChange(event.target.value)}
          onPaste={(event) => {
            const source = event.clipboardData.getData("text/plain");
            const title = markdownDocumentTitle(source);
            const content = title ? markdownToTiptapContent(source) : null;
            if (!title || !content || !editor) return;
            event.preventDefault();
            onTitleChange(title);
            insertMarkdownNodes(
              editor,
              withoutFirstHeading(content),
              editor.isEmpty,
            );
          }}
          placeholder="Untitled"
          aria-label="Shared notes page title"
          className="w-full bg-transparent text-[clamp(2.15rem,5vw,3.1rem)] font-bold leading-[1.1] tracking-[-0.045em] text-white outline-none placeholder:text-slate-600"
        />
        <p className="mt-3 text-sm text-slate-500">
          Write together. Paste Markdown to format it automatically.
        </p>

        {canFormatPastedMarkdown && (
          <button
            type="button"
            onClick={formatPastedMarkdown}
            className="mt-4 inline-flex min-h-9 items-center gap-2 rounded-lg border border-violet-300/20 bg-violet-300/[0.08] px-3 text-xs font-medium text-violet-100 transition hover:border-violet-300/35 hover:bg-violet-300/[0.13] focus-visible:outline-2 focus-visible:outline-violet-200"
          >
            <FileText size={14} /> Format pasted Markdown
          </button>
        )}

        <div className="sticky top-0 z-20 -mx-4 mb-5 mt-7 flex min-w-0 items-center gap-2 border-y border-white/[0.07] bg-[#17171b]/95 px-3 py-2 backdrop-blur-xl sm:-mx-7 sm:px-6">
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

          <span className="h-5 w-px shrink-0 bg-white/10" aria-hidden="true" />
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
          <div className="relative ml-auto shrink-0">
            <button
              type="button"
              onClick={() => setSectionNavigationOpen((open) => !open)}
              aria-expanded={sectionNavigationOpen}
              aria-controls="notes-section-navigation"
              aria-label="Navigate note sections"
              title="On this page"
              disabled={sections.length === 0}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 text-xs font-medium text-slate-200 transition hover:bg-white/[0.09] focus-visible:outline-2 focus-visible:outline-violet-200 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ListTree size={15} />
              <span className="hidden sm:inline">Sections</span>
            </button>
            {sectionNavigationOpen && (
              <nav
                id="notes-section-navigation"
                className="absolute right-0 top-11 z-40 max-h-[min(65svh,32rem)] w-[min(22rem,calc(100vw-5rem))] overflow-y-auto overscroll-contain rounded-xl border border-white/10 bg-[#202026] p-2 shadow-2xl shadow-black/45"
                aria-label="Sections in this note"
              >
                <p className="px-2 pb-2 pt-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                  On this page
                </p>
                {sections.map((section) => (
                  <button
                    key={section.id}
                    type="button"
                    aria-current={
                      activeSectionId === section.id ? "location" : undefined
                    }
                    onClick={() => {
                      document.getElementById(section.id)?.scrollIntoView({
                        behavior: "smooth",
                        block: "start",
                      });
                      setActiveSectionId(section.id);
                      setSectionNavigationOpen(false);
                    }}
                    className={`block w-full truncate rounded-lg py-2 pr-2 text-left text-xs transition focus-visible:outline-2 focus-visible:outline-violet-200 ${activeSectionId === section.id ? "bg-white/[0.09] font-medium text-white" : "text-slate-400 hover:bg-white/[0.06] hover:text-slate-100"}`}
                    style={{ paddingLeft: `${8 + (section.level - 1) * 14}px` }}
                  >
                    {section.title}
                  </button>
                ))}
              </nav>
            )}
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
  );
}
