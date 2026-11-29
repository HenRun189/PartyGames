import type { Player } from "@/games/types";

export type ClientMessage =
  | { type: "join"; playerId: string; secret: string; name: string }
  | { type: "selectGame"; gameId: string; options?: unknown }
  | { type: "start" }
  | { type: "action"; action: unknown }
  | { type: "restart" };

export type ServerMessage =
  | { type: "lobby"; players: Player[]; hostId: string; gameId: string; options: unknown }
  | {
      type: "view";
      gameId: string;
      view: unknown;
      /** Zeitpunkt (ms, Serveruhr), an dem der Server den Zustand weiterschaltet, oder `null`. */
      deadline: number | null;
      /** Serveruhr beim Senden (ms); Clients berechnen daraus ihren Zeitversatz. */
      now: number;
      players: Player[];
      hostId: string;
    }
  | { type: "error"; message: string };

export const PLAYER_ID_PATTERN = /^[A-Za-z0-9_-]{1,64}$/;
/** Geheimnis pro Spieler: wird nie an andere gesendet und beweist beim Wiedereinstieg die Identität. */
export const SECRET_PATTERN = /^[A-Za-z0-9_-]{16,128}$/;

/** Prüft rohe WebSocket-Daten; liefert `null` bei allem, was keine gültige Nachricht ist. */
export function parseClientMessage(raw: unknown): ClientMessage | null {
  if (typeof raw !== "string" || raw.length > 2000) return null;
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return null;
  }
  if (typeof data !== "object" || data === null || Array.isArray(data)) return null;
  const m = data as Record<string, unknown>;
  const str = (v: unknown): v is string => typeof v === "string";
  switch (m.type) {
    case "join":
      return str(m.playerId) && str(m.secret) && str(m.name)
        ? { type: "join", playerId: m.playerId, secret: m.secret, name: m.name }
        : null;
    case "selectGame":
      return str(m.gameId) ? { type: "selectGame", gameId: m.gameId, options: m.options } : null;
    case "start":
      return { type: "start" };
    case "action":
      return typeof m.action === "object" && m.action !== null && !Array.isArray(m.action)
        ? { type: "action", action: m.action }
        : null;
    case "restart":
      return { type: "restart" };
    default:
      return null;
  }
}
