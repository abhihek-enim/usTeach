import * as decoding from "lib0/decoding";
import * as encoding from "lib0/encoding";
import * as awarenessProtocol from "y-protocols/awareness";
import * as syncProtocol from "y-protocols/sync";
import * as Y from "yjs";
import type { Socket } from "socket.io-client";

export type CollaborationStatus =
  "offline" | "waiting" | "syncing" | "synced" | "error";

export interface CollaborationSnapshot {
  status: CollaborationStatus;
  error: string | null;
}

export interface PeerConnectionSource {
  onPeerChange(listener: (peerId: string | null) => void): () => void;
}

interface RelayMessage {
  from: string;
  payload: unknown;
}

export interface NotesPage {
  id: string;
  title: string;
  parentId: string | null;
  fragmentName: string;
  createdAt: number;
}

export interface SharedCodeRunRequest {
  id: string;
  source: string;
  language: "javascript";
  requester: number;
  startedAt: number;
}

export interface SharedCodeRunResult {
  id: string;
  participantId: number;
  lines: string[];
  status: "running" | "complete" | "timeout" | "error";
  completedAt: number | null;
}

export type LocalSaveStatus = "saved" | "error";

const LOCAL_WORKSPACE_KEY = "usteach:shared-workspace:v1";

function bytesToBase64(bytes: Uint8Array) {
  let binary = "";
  for (let offset = 0; offset < bytes.length; offset += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + 0x8000));
  }
  return btoa(binary);
}

function base64ToBytes(value: string) {
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return bytes;
}

function makeId() {
  return (
    globalThis.crypto?.randomUUID?.() ??
    `page-${Date.now()}-${Math.random().toString(36).slice(2)}`
  );
}

function toUint8Array(value: unknown): Uint8Array | null {
  if (value instanceof ArrayBuffer) return new Uint8Array(value);
  if (ArrayBuffer.isView(value)) {
    return new Uint8Array(value.buffer, value.byteOffset, value.byteLength);
  }
  return null;
}

export class SharedWorkspaceSession {
  readonly doc = new Y.Doc();
  readonly notes = this.doc.getXmlFragment("notes");
  readonly notesSettings = this.doc.getMap<string>("notes-settings");
  readonly notesPages = this.doc.getMap<NotesPage>("notes-pages");
  readonly code = this.doc.getText("code");
  readonly codeSettings = this.doc.getMap<string>("code-settings");
  readonly codeRunResults =
    this.doc.getMap<SharedCodeRunResult>("code-run-results");
  readonly awareness = new awarenessProtocol.Awareness(this.doc);

  private readonly provider: SocketYjsProvider;
  private readonly localSaveListeners = new Set<
    (status: LocalSaveStatus) => void
  >();
  private localSaveStatus: LocalSaveStatus = "saved";
  private localSaveTimer: number | null = null;

  constructor(
    socket: Socket,
    callSession: PeerConnectionSource,
    onSnapshot: (snapshot: CollaborationSnapshot) => void,
  ) {
    this.restoreLocalWorkspace();
    this.ensureDefaultNotesPage();
    this.doc.on("update", this.handleLocalUpdate);
    if (typeof window !== "undefined") {
      window.addEventListener("pagehide", this.flushLocalWorkspace);
      window.addEventListener("storage", this.handleStorageUpdate);
    }
    this.provider = new SocketYjsProvider(
      socket,
      callSession,
      this.doc,
      this.awareness,
      onSnapshot,
    );
  }

  createNotesPage(parentId: string | null = null) {
    const id = makeId();
    const page: NotesPage = {
      id,
      title: "Untitled",
      parentId,
      fragmentName: `notes-page:${id}`,
      createdAt: Date.now(),
    };
    this.notesPages.set(id, page);
    this.doc.getXmlFragment(page.fragmentName);
    return page;
  }

  updateNotesPage(id: string, patch: Partial<Pick<NotesPage, "title">>) {
    const page = this.notesPages.get(id);
    if (!page) return;
    this.notesPages.set(id, { ...page, ...patch });
  }

  deleteNotesPage(id: string) {
    if (!this.notesPages.has(id)) return [];

    const childrenByParent = new Map<string, string[]>();
    this.notesPages.forEach((page) => {
      if (!page.parentId) return;
      const children = childrenByParent.get(page.parentId) ?? [];
      children.push(page.id);
      childrenByParent.set(page.parentId, children);
    });

    const deletedIds: string[] = [];
    const visit = (pageId: string) => {
      if (deletedIds.includes(pageId)) return;
      deletedIds.push(pageId);
      (childrenByParent.get(pageId) ?? []).forEach(visit);
    };
    visit(id);

    this.doc.transact(() => {
      deletedIds.forEach((pageId) => {
        const page = this.notesPages.get(pageId);
        if (!page) return;
        const fragment = this.doc.getXmlFragment(page.fragmentName);
        if (fragment.length > 0) fragment.delete(0, fragment.length);
        this.notesPages.delete(pageId);
      });
      if (deletedIds.includes("default")) {
        this.notesSettings.set("default-page-deleted", "true");
      }
    });

    return deletedIds;
  }

  getNotesFragment(id: string) {
    const page = this.notesPages.get(id);
    return this.doc.getXmlFragment(
      page?.fragmentName ?? (id === "default" ? "notes" : `notes-page:${id}`),
    );
  }

  getLocalSaveStatus() {
    return this.localSaveStatus;
  }

  onLocalSaveStatus(listener: (status: LocalSaveStatus) => void) {
    this.localSaveListeners.add(listener);
    listener(this.localSaveStatus);
    return () => {
      this.localSaveListeners.delete(listener);
    };
  }

  destroy() {
    this.flushLocalWorkspace();
    if (typeof window !== "undefined") {
      window.removeEventListener("pagehide", this.flushLocalWorkspace);
      window.removeEventListener("storage", this.handleStorageUpdate);
    }
    this.doc.off("update", this.handleLocalUpdate);
    this.provider.destroy();
    this.awareness.destroy();
    this.doc.destroy();
  }

  private ensureDefaultNotesPage() {
    if (
      this.notesPages.has("default") ||
      this.notesSettings.get("default-page-deleted") === "true"
    ) {
      return;
    }
    this.notesPages.set("default", {
      id: "default",
      title: this.notesSettings.get("title") ?? "",
      parentId: null,
      fragmentName: "notes",
      createdAt: 0,
    });
  }

  private restoreLocalWorkspace() {
    if (typeof window === "undefined") return;
    try {
      const saved = window.localStorage.getItem(LOCAL_WORKSPACE_KEY);
      if (saved) {
        Y.applyUpdate(this.doc, base64ToBytes(saved), "local-storage");
      }
    } catch {
      this.setLocalSaveStatus("error");
    }
  }

  private readonly handleLocalUpdate = () => {
    if (typeof window === "undefined") return;
    if (this.localSaveTimer !== null) {
      window.clearTimeout(this.localSaveTimer);
    }
    this.localSaveTimer = window.setTimeout(this.flushLocalWorkspace, 250);
  };

  private readonly handleStorageUpdate = (event: StorageEvent) => {
    if (event.key !== LOCAL_WORKSPACE_KEY || !event.newValue) return;
    try {
      Y.applyUpdate(
        this.doc,
        base64ToBytes(event.newValue),
        "local-storage-event",
      );
    } catch {
      this.setLocalSaveStatus("error");
    }
  };

  private readonly flushLocalWorkspace = () => {
    if (typeof window === "undefined") return;
    if (this.localSaveTimer !== null) {
      window.clearTimeout(this.localSaveTimer);
      this.localSaveTimer = null;
    }
    try {
      const update = Y.encodeStateAsUpdate(this.doc);
      window.localStorage.setItem(LOCAL_WORKSPACE_KEY, bytesToBase64(update));
      this.setLocalSaveStatus("saved");
    } catch {
      this.setLocalSaveStatus("error");
    }
  };

  private setLocalSaveStatus(status: LocalSaveStatus) {
    if (this.localSaveStatus === status) return;
    this.localSaveStatus = status;
    this.localSaveListeners.forEach((listener) => listener(status));
  }
}

class SocketYjsProvider {
  private peerId: string | null = null;
  private readonly remoteAwarenessClientIds = new Set<number>();
  private destroyed = false;
  private readonly unsubscribePeer: () => void;

  constructor(
    private readonly socket: Socket,
    callSession: PeerConnectionSource,
    private readonly doc: Y.Doc,
    readonly awareness: awarenessProtocol.Awareness,
    private readonly onSnapshot: (snapshot: CollaborationSnapshot) => void,
  ) {
    this.socket.on("collaboration:sync", this.handleSync);
    this.socket.on("collaboration:awareness", this.handleAwareness);
    this.socket.on("collaboration:error", this.handleError);
    this.socket.on("connect", this.handleConnect);
    this.socket.on("disconnect", this.handleDisconnect);
    this.doc.on("update", this.handleDocumentUpdate);
    this.awareness.on("update", this.handleAwarenessUpdate);
    this.unsubscribePeer = callSession.onPeerChange(this.handlePeerChange);

    const color = ["#c4b5fd", "#67e8f9"][this.doc.clientID % 2];
    this.awareness.setLocalStateField("user", {
      name: "Participant",
      color,
    });
  }

  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    this.unsubscribePeer();
    this.socket.off("collaboration:sync", this.handleSync);
    this.socket.off("collaboration:awareness", this.handleAwareness);
    this.socket.off("collaboration:error", this.handleError);
    this.socket.off("connect", this.handleConnect);
    this.socket.off("disconnect", this.handleDisconnect);
    this.doc.off("update", this.handleDocumentUpdate);
    this.awareness.off("update", this.handleAwarenessUpdate);
    this.peerId = null;
  }

  private readonly handlePeerChange = (peerId: string | null) => {
    if (this.peerId && this.peerId !== peerId) {
      awarenessProtocol.removeAwarenessStates(
        this.awareness,
        [...this.remoteAwarenessClientIds],
        this,
      );
      this.remoteAwarenessClientIds.clear();
    }
    this.peerId = peerId;
    if (!peerId) {
      this.setSnapshot({
        status: this.socket.connected ? "waiting" : "offline",
        error: null,
      });
      return;
    }

    this.setSnapshot({ status: "syncing", error: null });
    this.sendSyncStep1();
    this.sendLocalAwareness();
  };

  private readonly handleConnect = () => {
    if (!this.peerId) this.setSnapshot({ status: "waiting", error: null });
  };

  private readonly handleDisconnect = () => {
    this.peerId = null;
    this.setSnapshot({ status: "offline", error: null });
  };

  private readonly handleDocumentUpdate = (
    update: Uint8Array,
    origin: unknown,
  ) => {
    if (origin === this || !this.peerId || !this.socket.connected) return;

    const encoder = encoding.createEncoder();
    syncProtocol.writeUpdate(encoder, update);
    this.socket.emit("collaboration:sync", {
      payload: encoding.toUint8Array(encoder),
    });
  };

  private readonly handleAwarenessUpdate = (
    changes: { added: number[]; updated: number[]; removed: number[] },
    origin: unknown,
  ) => {
    if (
      origin === this ||
      !this.peerId ||
      !this.socket.connected ||
      ![...changes.added, ...changes.updated, ...changes.removed].includes(
        this.awareness.clientID,
      )
    ) {
      return;
    }
    this.sendLocalAwareness();
  };

  private readonly handleSync = (message: RelayMessage) => {
    if (!this.isFromCurrentPeer(message)) return;
    const payload = toUint8Array(message.payload);
    if (!payload) return;

    try {
      const decoder = decoding.createDecoder(payload);
      const replyEncoder = encoding.createEncoder();
      const messageType = syncProtocol.readSyncMessage(
        decoder,
        replyEncoder,
        this.doc,
        this,
      );
      if (encoding.length(replyEncoder) > 0) {
        this.send("collaboration:sync", encoding.toUint8Array(replyEncoder));
      }
      if (messageType === syncProtocol.messageYjsSyncStep2) {
        this.setSnapshot({ status: "synced", error: null });
      }
    } catch {
      this.setSnapshot({
        status: "error",
        error: "A shared notes update could not be read. Reconnect to resync.",
      });
    }
  };

  private readonly handleAwareness = (message: RelayMessage) => {
    if (!this.isFromCurrentPeer(message)) return;
    const payload = toUint8Array(message.payload);
    if (!payload) return;
    try {
      awarenessProtocol.applyAwarenessUpdate(this.awareness, payload, this);
      this.remoteAwarenessClientIds.clear();
      this.awareness.getStates().forEach((_state, clientId) => {
        if (clientId !== this.awareness.clientID) {
          this.remoteAwarenessClientIds.add(clientId);
        }
      });
    } catch {
      this.setSnapshot({
        status: "error",
        error: "The collaboration presence update could not be read.",
      });
    }
  };

  private readonly handleError = (event: { message?: string }) => {
    this.setSnapshot({
      status: "error",
      error: event.message ?? "Shared notes could not be synchronized.",
    });
  };

  private sendSyncStep1() {
    const encoder = encoding.createEncoder();
    syncProtocol.writeSyncStep1(encoder, this.doc);
    this.send("collaboration:sync", encoding.toUint8Array(encoder));
  }

  private sendLocalAwareness() {
    if (!this.awareness.getLocalState()) return;
    const update = awarenessProtocol.encodeAwarenessUpdate(this.awareness, [
      this.awareness.clientID,
    ]);
    this.send("collaboration:awareness", update);
  }

  private send(
    event: "collaboration:sync" | "collaboration:awareness",
    payload: Uint8Array,
  ) {
    if (this.destroyed || !this.peerId || !this.socket.connected) return;
    this.socket.emit(event, { payload });
  }

  private isFromCurrentPeer(message: RelayMessage) {
    return (
      !this.destroyed &&
      Boolean(this.peerId) &&
      typeof message?.from === "string" &&
      message.from === this.peerId
    );
  }

  private setSnapshot(snapshot: CollaborationSnapshot) {
    if (!this.destroyed) this.onSnapshot(snapshot);
  }
}
