import type { Socket } from "socket.io";
import { sessionMembers } from "./session.js";

interface DescriptionSignal {
  type: "description";
  description: { type: "offer" | "answer"; sdp: string };
}

interface CandidateSignal {
  type: "candidate";
  candidate: {
    candidate: string;
    sdpMid?: string | null;
    sdpMLineIndex?: number | null;
    usernameFragment?: string | null;
  } | null;
}

type WebRtcSignal = DescriptionSignal | CandidateSignal;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isSignal(value: unknown): value is WebRtcSignal {
  if (!isRecord(value)) return false;

  if (value.type === "description" && isRecord(value.description)) {
    return (
      (value.description.type === "offer" ||
        value.description.type === "answer") &&
      typeof value.description.sdp === "string" &&
      value.description.sdp.length <= 250_000
    );
  }

  if (value.type === "candidate") {
    return (
      value.candidate === null ||
      (isRecord(value.candidate) &&
        typeof value.candidate.candidate === "string" &&
        value.candidate.candidate.length <= 4_000)
    );
  }

  return false;
}

export function registerSignalingHandlers(socket: Socket) {
  socket.on("webrtc:signal", (message: unknown) => {
    if (!sessionMembers.has(socket.id) || !isSignal(message)) return;

    const peer = [...sessionMembers.values()].find(
      (member) => member.id !== socket.id,
    );
    peer?.emit("webrtc:signal", { from: socket.id, message });
  });
}
