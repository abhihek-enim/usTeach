import { getSchema } from "@tiptap/core";
import Link from "@tiptap/extension-link";
import { StarterKit } from "@tiptap/starter-kit";
import { prosemirrorJSONToYXmlFragment } from "@tiptap/y-tiptap";
import type { SharedWorkspaceSession } from "@/lib/collaboration/SharedWorkspaceSession";
import { markdownToTiptapContent } from "./markdown";

interface NotionPageSource {
  path: string;
  parentPath: string | null;
  title: string;
  markdownFile: string;
}

interface NotionManifest {
  version: number;
  pages: NotionPageSource[];
}

const IMPORT_MARKER = "notion-export-import-v1";
const IMPORT_READY_FIELD = "notionNotesImportReady";
const RETRY_DELAY_MS = 4_000;
const STALE_LOCK_MS = 60_000;

const notesSchema = getSchema([
  StarterKit.configure({ undoRedo: false, link: false }),
  Link.configure({ openOnClick: false }),
]);

function encodePath(path: string) {
  return path.split("/").map(encodeURIComponent).join("/");
}

function setReadyState(session: SharedWorkspaceSession, value: boolean) {
  if (session.awareness.getLocalState()) {
    session.awareness.setLocalStateField(
      IMPORT_READY_FIELD,
      value ? true : null,
    );
  } else if (value) {
    session.awareness.setLocalState({ [IMPORT_READY_FIELD]: true });
  }
}

function isSelectedImporter(session: SharedWorkspaceSession) {
  const readyParticipants = Array.from(session.awareness.getStates().entries())
    .filter(
      ([clientId, state]) =>
        clientId === session.awareness.clientID ||
        state[IMPORT_READY_FIELD] === true,
    )
    .map(([clientId]) => clientId);
  const importerId = Math.min(session.awareness.clientID, ...readyParticipants);
  return importerId === session.awareness.clientID;
}

function parseLockTimestamp(value: string | undefined) {
  if (!value?.startsWith("running:")) return null;
  const timestamp = Number(value.split(":")[2]);
  return Number.isFinite(timestamp) ? timestamp : null;
}

function importedPageId(path: string) {
  return `notion-export-v1:${path}`;
}

export function seedNotionNotes(session: SharedWorkspaceSession) {
  let disposed = false;
  let timer: number | null = null;
  let ownLock: string | null = null;

  setReadyState(session, true);

  const schedule = (delay = RETRY_DELAY_MS) => {
    if (disposed || timer !== null) return;
    timer = window.setTimeout(() => {
      timer = null;
      void attemptImport();
    }, delay);
  };

  const attemptImport = async () => {
    if (disposed) return;
    const currentMarker = session.notesSettings.get(IMPORT_MARKER);
    if (currentMarker === "complete") return;

    const lockTimestamp = parseLockTimestamp(currentMarker);
    if (lockTimestamp !== null && Date.now() - lockTimestamp < STALE_LOCK_MS) {
      schedule();
      return;
    }

    if (!isSelectedImporter(session)) {
      schedule();
      return;
    }

    ownLock = `running:${session.awareness.clientID}:${Date.now()}`;
    session.notesSettings.set(IMPORT_MARKER, ownLock);

    try {
      const baseUrl = new URL(import.meta.env.BASE_URL, window.location.href);
      const manifestUrl = new URL("notion-notes/manifest.json", baseUrl);
      const response = await fetch(manifestUrl);
      if (!response.ok) {
        throw new Error(`Could not load notes manifest (${response.status}).`);
      }
      const manifest = (await response.json()) as NotionManifest;
      if (manifest.version !== 1 || !Array.isArray(manifest.pages)) {
        throw new Error("The bundled Notion notes manifest is invalid.");
      }

      const pagesWithMarkdown = await Promise.all(
        manifest.pages.map(async (page) => {
          const markdownUrl = new URL(
            `notion-notes/${encodePath(page.markdownFile)}`,
            baseUrl,
          );
          const markdownResponse = await fetch(markdownUrl);
          if (!markdownResponse.ok) {
            throw new Error(`Could not load ${page.markdownFile}.`);
          }
          return { page, markdown: await markdownResponse.text() };
        }),
      );
      if (disposed) return;

      const idsByPath = new Map(
        manifest.pages.map((page) => [page.path, importedPageId(page.path)]),
      );
      const createdAt = Date.now();

      session.doc.transact(() => {
        pagesWithMarkdown.forEach(({ page, markdown }, index) => {
          const id = idsByPath.get(page.path);
          if (!id) return;
          const fragmentName = `notion-export-v1:${page.path}`;

          if (!session.notesPages.has(id)) {
            session.notesPages.set(id, {
              id,
              title: page.title,
              parentId: page.parentPath
                ? (idsByPath.get(page.parentPath) ?? null)
                : null,
              fragmentName,
              createdAt: createdAt + index,
            });
          }

          const fragment = session.doc.getXmlFragment(fragmentName);
          if (fragment.length > 0) return;

          const content = markdownToTiptapContent(markdown) ?? [
            {
              type: "paragraph",
              content: [{ type: "text", text: markdown.trim() }],
            },
          ];
          prosemirrorJSONToYXmlFragment(
            notesSchema,
            { type: "doc", content },
            fragment,
          );
        });
        session.notesSettings.set(IMPORT_MARKER, "complete");
      });
      ownLock = null;
    } catch (error) {
      if (ownLock && session.notesSettings.get(IMPORT_MARKER) === ownLock) {
        session.notesSettings.delete(IMPORT_MARKER);
      }
      ownLock = null;
      if (!disposed) {
        console.error("Could not import the bundled Notion notes:", error);
        schedule(10_000);
      }
    }
  };

  schedule(1_200);

  return () => {
    disposed = true;
    if (timer !== null) window.clearTimeout(timer);
    if (ownLock && session.notesSettings.get(IMPORT_MARKER) === ownLock) {
      session.notesSettings.delete(IMPORT_MARKER);
    }
    setReadyState(session, false);
  };
}
