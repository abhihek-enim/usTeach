import assert from "node:assert/strict";
import { setImmediate as flushImmediate } from "node:timers/promises";
import test from "node:test";
import type { Socket } from "socket.io-client";
import * as Y from "yjs";
import {
  SharedWorkspaceSession,
  type CollaborationSnapshot,
  type PeerConnectionSource,
} from "./SharedWorkspaceSession.ts";

type Handler = (message: never) => void;

class PeerSource implements PeerConnectionSource {
  private peerId: string | null = null;
  private readonly listeners = new Set<(peerId: string | null) => void>();

  onPeerChange(listener: (peerId: string | null) => void) {
    this.listeners.add(listener);
    listener(this.peerId);
    return () => this.listeners.delete(listener);
  }

  setPeer(peerId: string | null) {
    this.peerId = peerId;
    this.listeners.forEach((listener) => listener(peerId));
  }
}

class RelaySocket {
  connected = true;
  peer: RelaySocket | null = null;
  private readonly listeners = new Map<string, Set<Handler>>();

  constructor(private readonly id: string) {}

  on(eventName: string, handler: Handler) {
    const listeners = this.listeners.get(eventName) ?? new Set<Handler>();
    listeners.add(handler);
    this.listeners.set(eventName, listeners);
    return this;
  }

  off(eventName: string, handler: Handler) {
    this.listeners.get(eventName)?.delete(handler);
    return this;
  }

  emit(eventName: string, message: { payload: Uint8Array }) {
    if (!eventName.startsWith("collaboration:") || !this.peer?.connected)
      return;
    const target = this.peer;
    queueMicrotask(() =>
      target.dispatch(eventName, { ...message, from: this.id }),
    );
    return this;
  }

  dispatch(eventName: string, message: unknown) {
    this.listeners.get(eventName)?.forEach((handler) => {
      handler(message as never);
    });
  }
}

function appendNote(session: SharedWorkspaceSession, content: string) {
  const paragraph = new Y.XmlElement("paragraph");
  const text = new Y.XmlText();
  text.insert(0, content);
  paragraph.insert(0, [text]);
  session.notes.insert(session.notes.length, [paragraph]);
}

async function flushMessages() {
  await flushImmediate();
  await flushImmediate();
}

test("late joins, simultaneous notes/code edits, language changes, and reconnects sync", async (t) => {
  const socketA = new RelaySocket("participant-a");
  const sourceA = new PeerSource();
  const snapshotsA: CollaborationSnapshot[] = [];
  const sessionA = new SharedWorkspaceSession(
    socketA as unknown as Socket,
    sourceA,
    (snapshot) => snapshotsA.push(snapshot),
  );
  appendNote(sessionA, "Text written before the other participant joined.");
  sessionA.code.insert(0, "const answer = 42;\n");
  sessionA.codeSettings.set("language", "typescript");

  const socketB = new RelaySocket("participant-b");
  socketA.peer = socketB;
  socketB.peer = socketA;
  const sourceB = new PeerSource();
  const snapshotsB: CollaborationSnapshot[] = [];
  const sessionB = new SharedWorkspaceSession(
    socketB as unknown as Socket,
    sourceB,
    (snapshot) => snapshotsB.push(snapshot),
  );

  t.after(() => {
    sessionA.destroy();
    sessionB.destroy();
  });

  sourceA.setPeer("participant-b");
  sourceB.setPeer("participant-a");
  await flushMessages();

  assert.equal(sessionB.notes.toString(), sessionA.notes.toString());
  assert.equal(
    sessionB.notes.toString(),
    "<paragraph>Text written before the other participant joined.</paragraph>",
  );
  assert.ok(sessionA.awareness.getStates().has(sessionB.doc.clientID));
  assert.ok(sessionB.awareness.getStates().has(sessionA.doc.clientID));
  assert.equal(sessionB.code.toString(), "const answer = 42;\n");
  assert.equal(sessionB.codeSettings.get("language"), "typescript");
  assert.equal(snapshotsA.at(-1)?.status, "synced");
  assert.equal(snapshotsB.at(-1)?.status, "synced");

  const paragraphA = sessionA.notes.get(0) as Y.XmlElement;
  const paragraphB = sessionB.notes.get(0) as Y.XmlElement;
  const textA = paragraphA.get(0) as Y.XmlText;
  const textB = paragraphB.get(0) as Y.XmlText;
  textA.insert(textA.length, " A");
  textB.insert(textB.length, " B");
  await flushMessages();

  assert.equal(sessionA.notes.toString(), sessionB.notes.toString());
  assert.match(sessionA.notes.toString(), /A/);
  assert.match(sessionA.notes.toString(), /B/);

  sessionB.code.insert(sessionB.code.length, "console.log(answer);\n");
  sessionA.code.insert(0, "// Shared code\n");
  sessionB.codeSettings.set("language", "javascript");
  await flushMessages();

  assert.equal(sessionA.code.toString(), sessionB.code.toString());
  assert.equal(sessionA.codeSettings.get("language"), "javascript");

  sourceA.setPeer(null);
  sourceB.setPeer(null);
  textA.insert(textA.length, " Recovered after reconnect.");
  await flushMessages();
  sourceA.setPeer("participant-b");
  sourceB.setPeer("participant-a");
  await flushMessages();

  assert.equal(sessionA.notes.toString(), sessionB.notes.toString());
  assert.equal(sessionA.code.toString(), sessionB.code.toString());
  assert.match(sessionB.notes.toString(), /Recovered after reconnect/);
  assert.match(sessionB.code.toString(), /console\.log\(answer\)/);
});
