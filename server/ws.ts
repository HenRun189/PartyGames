import { randomUUID } from "node:crypto";
import { createServer, type IncomingMessage } from "node:http";
import { WebSocketServer, type WebSocket } from "ws";
import { normalizeRoomCode } from "../src/lib/roomCode";
import { parseClientMessage, type ServerMessage } from "../src/lib/protocol";
import { GameRoom, type Outgoing } from "./room";

/**
 * Schlanker Raumserver ohne PartyKit: ein Node-Prozess, ein `GameRoom` pro Raumcode.
 * URL: ws://<host>/<irgendein/prefix>/<Raumcode> – nur das letzte Pfadstück zählt.
 * Die Zeit läuft hier: nach jeder Nachricht wird ein Timer auf die nächste Frist gesetzt.
 */

const PORT = Number(process.env.WS_PORT ?? 3101);
const HOST = process.env.WS_HOST ?? "127.0.0.1";
/** Erlaubte Herkunft (Origin) der Browser; leer = alle (nur lokal sinnvoll). Kommagetrennt. */
const ALLOWED_ORIGINS = (process.env.WS_ALLOWED_ORIGINS ?? "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);
const MAX_ROOMS = Number(process.env.WS_MAX_ROOMS ?? 200);
const MAX_PAYLOAD = 4 * 1024;
const IDLE_ROOM_MS = 30 * 60 * 1000;

type Room = {
  game: GameRoom;
  sockets: Map<string, WebSocket>;
  timer: NodeJS.Timeout | null;
  idleSince: number | null;
};

const rooms = new Map<string, Room>();

function roomCodeFromUrl(req: IncomingMessage): string | null {
  const path = (req.url ?? "").split("?")[0];
  const last = path.split("/").filter(Boolean).pop() ?? "";
  return normalizeRoomCode(last) || null;
}

function deliver(room: Room, out: Outgoing) {
  for (const { to, msg } of out) {
    const socket = room.sockets.get(to);
    if (socket && socket.readyState === socket.OPEN) socket.send(JSON.stringify(msg));
  }
}

function schedule(room: Room) {
  if (room.timer) clearTimeout(room.timer);
  room.timer = null;
  const next = room.game.nextDeadline();
  if (next === null) return;
  room.timer = setTimeout(() => {
    room.timer = null;
    deliver(room, room.game.timeUp());
    schedule(room);
  }, Math.max(0, next - Date.now()));
}

function send(socket: WebSocket, msg: ServerMessage) {
  if (socket.readyState === socket.OPEN) socket.send(JSON.stringify(msg));
}

const server = createServer((_req, res) => {
  res.writeHead(404).end();
});

const wss = new WebSocketServer({ server, maxPayload: MAX_PAYLOAD });

wss.on("connection", (socket, req) => {
  const origin = req.headers.origin;
  if (ALLOWED_ORIGINS.length > 0 && (!origin || !ALLOWED_ORIGINS.includes(origin))) {
    socket.close(1008, "Origin nicht erlaubt");
    return;
  }
  const code = roomCodeFromUrl(req);
  if (!code) {
    socket.close(1008, "Ungültiger Raumcode");
    return;
  }
  let room = rooms.get(code);
  if (!room) {
    if (rooms.size >= MAX_ROOMS) {
      send(socket, { type: "error", message: "Gerade sind alle Räume belegt. Bitte später erneut versuchen." });
      socket.close(1013, "Zu viele Räume");
      return;
    }
    room = { game: new GameRoom(), sockets: new Map(), timer: null, idleSince: null };
    rooms.set(code, room);
  }
  room.idleSince = null;
  const current = room;
  const connId = randomUUID();
  current.sockets.set(connId, socket);

  socket.on("message", (data, isBinary) => {
    const msg = isBinary ? null : parseClientMessage(data.toString());
    if (!msg) {
      send(socket, { type: "error", message: "Ungültige Nachricht." });
      return;
    }
    deliver(current, current.game.handle(connId, msg));
    schedule(current);
  });

  socket.on("close", () => {
    current.sockets.delete(connId);
    deliver(current, current.game.disconnect(connId));
    schedule(current);
    if (current.sockets.size === 0) current.idleSince = Date.now();
  });

  socket.on("error", () => socket.terminate());
});

// Leere Räume nach einer Weile verwerfen, damit der Speicher klein bleibt.
setInterval(() => {
  const now = Date.now();
  for (const [code, room] of rooms) {
    if (room.idleSince !== null && now - room.idleSince > IDLE_ROOM_MS) {
      if (room.timer) clearTimeout(room.timer);
      rooms.delete(code);
    }
  }
}, 60_000).unref();

server.listen(PORT, HOST, () => {
  console.log(`PartyGames-Raumserver auf ${HOST}:${PORT}`);
});

function shutdown() {
  wss.close();
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 2000).unref();
}
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
