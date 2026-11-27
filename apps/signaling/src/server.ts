import path from "node:path";
import { createServer } from "node:http";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import { Server } from "socket.io";
import { registerCollaborationRelay } from "./collaboration-relay.js";
import { loadIceServers } from "./ice-servers.js";
import { registerSessionHandlers } from "./session.js";
import { registerSignalingHandlers } from "./signaling.js";

const appRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../..",
);
dotenv.config({ path: path.join(appRoot, ".env") });

const port = Number(process.env.PORT || 3002);
const clientOrigin = process.env.CLIENT_ORIGIN;
const iceServers = loadIceServers();
const httpServer = createServer();
const io = new Server(httpServer, {
  cors: clientOrigin ? { origin: clientOrigin } : undefined,
});

io.on("connection", (socket) => {
  registerSessionHandlers(io, socket, iceServers);
  registerSignalingHandlers(socket);
  registerCollaborationRelay(socket);
});

httpServer.once("listening", () => {
  console.log(`Teaching Room signaling service listening on 0.0.0.0:${port}`);
});
httpServer.once("error", (error: NodeJS.ErrnoException) => {
  console.error(
    `Teaching Room signaling service could not bind port ${port}: ${error.message}`,
  );
  process.exit(1);
});
httpServer.listen(port, "0.0.0.0");
