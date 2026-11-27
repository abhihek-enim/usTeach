import type { Server, Socket } from "socket.io";
import type { IceServerConfig } from "./ice-servers.js";

export const FIXED_SESSION_NAME = "teaching-room";

export interface JoinSessionResult {
  status: "waiting" | "connected" | "full";
  participantCount: number;
  peerId?: string;
  shouldOffer: boolean;
  iceServers?: IceServerConfig[];
}

export const sessionMembers = new Map<string, Socket>();

export function registerSessionHandlers(
  io: Server,
  socket: Socket,
  iceServers: IceServerConfig[],
) {
  let isMember = false;

  function leaveSession() {
    if (!isMember) return;
    isMember = false;

    const peer = [...sessionMembers.values()].find(
      (member) => member.id !== socket.id,
    );
    sessionMembers.delete(socket.id);
    void socket.leave(FIXED_SESSION_NAME);
    peer?.emit("session:peer-left", {
      peerId: socket.id,
      participantCount: sessionMembers.size,
    });
  }

  socket.on(
    "session:join",
    (acknowledge?: (result: JoinSessionResult) => void) => {
      const ack = typeof acknowledge === "function" ? acknowledge : () => {};

      if (isMember) {
        const peerId = [...sessionMembers.keys()].find(
          (id) => id !== socket.id,
        );
        ack({
          status: peerId ? "connected" : "waiting",
          participantCount: sessionMembers.size,
          ...(peerId ? { peerId } : {}),
          shouldOffer: !peerId,
          iceServers,
        });
        return;
      }

      if (sessionMembers.size >= 2) {
        ack({ status: "full", participantCount: 2, shouldOffer: false });
        return;
      }

      const existingPeer = sessionMembers.values().next().value as
        Socket | undefined;
      sessionMembers.set(socket.id, socket);
      isMember = true;
      void socket.join(FIXED_SESSION_NAME);

      if (!existingPeer) {
        ack({
          status: "waiting",
          participantCount: 1,
          shouldOffer: true,
          iceServers,
        });
        return;
      }

      ack({
        status: "connected",
        participantCount: 2,
        peerId: existingPeer.id,
        shouldOffer: false,
        iceServers,
      });
      io.to(existingPeer.id).emit("session:peer-joined", {
        peerId: socket.id,
        participantCount: 2,
        shouldOffer: true,
      });
    },
  );

  socket.on("session:leave", leaveSession);
  socket.on("disconnect", leaveSession);
}
