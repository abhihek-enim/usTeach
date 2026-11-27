import type { Socket } from "socket.io";
import { sessionMembers } from "./session.js";

const MAX_SYNC_BYTES = 900_000;
const MAX_AWARENESS_BYTES = 64_000;

function getByteLength(value: unknown): number | null {
  if (Buffer.isBuffer(value)) return value.byteLength;
  if (value instanceof ArrayBuffer) return value.byteLength;
  if (ArrayBuffer.isView(value)) return value.byteLength;
  return null;
}

function relayToPeer(
  socket: Socket,
  eventName: "collaboration:sync" | "collaboration:awareness",
  message: unknown,
  maxBytes: number,
) {
  if (!sessionMembers.has(socket.id)) return;
  if (
    typeof message !== "object" ||
    message === null ||
    !("payload" in message)
  )
    return;

  const payload = (message as { payload: unknown }).payload;
  const byteLength = getByteLength(payload);
  if (byteLength === null) return;
  if (byteLength > maxBytes) {
    socket.emit("collaboration:error", {
      message: "A collaboration update exceeded the allowed size.",
    });
    return;
  }

  const peer = [...sessionMembers.values()].find(
    (member) => member.id !== socket.id,
  );
  peer?.emit(eventName, { from: socket.id, payload });
}

export function registerCollaborationRelay(socket: Socket) {
  socket.on("collaboration:sync", (message: unknown) => {
    relayToPeer(socket, "collaboration:sync", message, MAX_SYNC_BYTES);
  });

  socket.on("collaboration:awareness", (message: unknown) => {
    relayToPeer(
      socket,
      "collaboration:awareness",
      message,
      MAX_AWARENESS_BYTES,
    );
  });
}
