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
  readonly code = this.doc.getText("code");
  readonly codeSettings = this.doc.getMap<string>("code-settings");
  readonly board = this.doc.getMap<unknown>("board");
  readonly awareness = new awarenessProtocol.Awareness(this.doc);

  private readonly provider: SocketYjsProvider;

  constructor(
    socket: Socket,
    callSession: PeerConnectionSource,
    onSnapshot: (snapshot: CollaborationSnapshot) => void,
  ) {
    this.provider = new SocketYjsProvider(
      socket,
      callSession,
      this.doc,
      this.awareness,
      onSnapshot,
    );
  }

  destroy() {
    this.provider.destroy();
    this.awareness.destroy();
    this.doc.destroy();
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
