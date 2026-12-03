import { randomUUID } from "node:crypto";
import type { Server, Socket } from "socket.io";
import type { IceServerConfig } from "./ice-servers.js";

export const FIXED_SESSION_NAME = "teaching-room";
export const RECONNECT_GRACE_MS = 45_000;

export interface JoinSessionResult {
  status: "waiting" | "connected" | "full";
  participantCount: number;
  peerId?: string;
  peerParticipantId?: string;
  polite?: boolean;
  shouldOffer: boolean;
  iceServers?: IceServerConfig[];
}

interface SessionParticipant {
  token: string;
  participantId: string;
  socket: Socket | null;
  lastSocketId: string | null;
  reservationTimer: NodeJS.Timeout | null;
}

// Only connected sockets can send signaling or collaboration traffic.
export const sessionMembers = new Map<string, Socket>();
const sessionParticipants = new Map<string, SessionParticipant>();

function activeParticipants() {
  return [...sessionParticipants.values()].filter(
    (participant) => participant.socket !== null,
  );
}

function findOtherParticipant(token: string) {
  return [...sessionParticipants.values()].find(
    (participant) => participant.token !== token,
  );
}

function stableRoles(token: string, otherToken: string) {
  return {
    polite: token.localeCompare(otherToken) > 0,
    shouldOffer: token.localeCompare(otherToken) < 0,
  };
}

function emitToPeer(
  token: string,
  event: string,
  payload: Record<string, unknown>,
) {
  const peer = findOtherParticipant(token);
  peer?.socket?.emit(event, payload);
}

export function registerSessionHandlers(
  io: Server,
  socket: Socket,
  iceServers: IceServerConfig[],
) {
  let memberToken: string | null = null;

  function removeParticipant(token: string, expectedSocket?: Socket) {
    const participant = sessionParticipants.get(token);
    if (
      !participant ||
      (expectedSocket && participant.socket !== expectedSocket)
    )
      return;

    const previousSocketId = participant.socket?.id ?? participant.lastSocketId;
    if (participant.reservationTimer)
      clearTimeout(participant.reservationTimer);
    if (participant.socket) {
      sessionMembers.delete(participant.socket.id);
      void participant.socket.leave(FIXED_SESSION_NAME);
    }
    sessionParticipants.delete(token);
    memberToken = memberToken === token ? null : memberToken;

    emitToPeer(token, "session:peer-left", {
      peerId: previousSocketId,
      participantCount: activeParticipants().length,
    });
  }

  socket.on(
    "session:join",
    (acknowledge?: (result: JoinSessionResult) => void) => {
      const authToken = socket.handshake.auth?.participantToken;
      const token =
        typeof authToken === "string" && /^[\w-]{16,128}$/.test(authToken)
          ? authToken
          : `legacy-${socket.id}`;
      const ack = typeof acknowledge === "function" ? acknowledge : () => {};

      let participant = sessionParticipants.get(token);
      if (!participant) {
        if (sessionParticipants.size >= 2) {
          ack({ status: "full", participantCount: 2, shouldOffer: false });
          return;
        }
        participant = {
          token,
          participantId: randomUUID(),
          socket: null,
          lastSocketId: null,
          reservationTimer: null,
        };
        sessionParticipants.set(token, participant);
      }

      const wasReserved =
        participant.socket === null && participant.lastSocketId !== null;
      if (participant.reservationTimer) {
        clearTimeout(participant.reservationTimer);
        participant.reservationTimer = null;
      }
      if (participant.socket && participant.socket !== socket) {
        sessionMembers.delete(participant.socket.id);
        void participant.socket.leave(FIXED_SESSION_NAME);
      }

      participant.socket = socket;
      participant.lastSocketId = socket.id;
      memberToken = token;
      sessionMembers.set(socket.id, socket);
      void socket.join(FIXED_SESSION_NAME);

      const peer = findOtherParticipant(token);
      const activeCount = activeParticipants().length;
      const roles = peer ? stableRoles(token, peer.token) : undefined;
      const result: JoinSessionResult = {
        status: peer?.socket ? "connected" : "waiting",
        participantCount: activeCount,
        ...(peer?.socket ? { peerId: peer.socket.id } : {}),
        ...(peer?.socket ? { peerParticipantId: peer.participantId } : {}),
        ...(roles ?? { polite: false, shouldOffer: true }),
        iceServers,
      };
      ack(result);

      if (peer?.socket) {
        io.to(peer.socket.id).emit(
          wasReserved ? "session:peer-resumed" : "session:peer-joined",
          {
            peerId: socket.id,
            peerParticipantId: participant.participantId,
            participantCount: activeCount,
            ...roles,
          },
        );
      }
    },
  );

  socket.on("session:leave", () => {
    if (memberToken) removeParticipant(memberToken, socket);
  });

  socket.on("disconnect", () => {
    if (!memberToken) return;
    const token = memberToken;
    const participant = sessionParticipants.get(token);
    if (!participant || participant.socket !== socket) return;

    sessionMembers.delete(socket.id);
    participant.socket = null;
    participant.lastSocketId = socket.id;
    void socket.leave(FIXED_SESSION_NAME);
    emitToPeer(token, "session:peer-temporarily-disconnected", {
      peerId: socket.id,
      peerParticipantId: participant.participantId,
      participantCount: activeParticipants().length,
      graceMs: RECONNECT_GRACE_MS,
    });

    participant.reservationTimer = setTimeout(() => {
      removeParticipant(token);
    }, RECONNECT_GRACE_MS);
    participant.reservationTimer.unref?.();
  });
}
