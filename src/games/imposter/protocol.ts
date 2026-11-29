import type { Mode } from "./setup";
import type { Player, VotingMode } from "./types";
import type { PlayerView } from "./view";

export type ClientMessage =
  | { type: "join"; playerId: string; secret: string; name: string }
  | { type: "start"; categoryId: string; mode?: Mode; votingMode?: VotingMode; hint?: boolean }
  | { type: "answer"; text: string }
  | { type: "startVoting" }
  | { type: "vote"; targetId: string }
  | { type: "accuse"; targetId: string }
  | { type: "restart" };

export type ServerMessage =
  | { type: "lobby"; players: Player[]; hostId: string }
  | { type: "view"; view: PlayerView }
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
  if (typeof data !== "object" || data === null) return null;
  const m = data as Record<string, unknown>;
  const str = (v: unknown): v is string => typeof v === "string";
  switch (m.type) {
    case "join":
      return str(m.playerId) && str(m.secret) && str(m.name)
        ? { type: "join", playerId: m.playerId, secret: m.secret, name: m.name }
        : null;
    case "start":
      if (!str(m.categoryId)) return null;
      if (m.mode !== undefined && m.mode !== "question" && m.mode !== "word") return null;
      if (m.votingMode !== undefined && m.votingMode !== "app" && m.votingMode !== "real") return null;
      if (m.hint !== undefined && typeof m.hint !== "boolean") return null;
      return { type: "start", categoryId: m.categoryId, mode: m.mode, votingMode: m.votingMode, hint: m.hint };
    case "answer":
      return str(m.text) ? { type: "answer", text: m.text } : null;
    case "startVoting":
      return { type: "startVoting" };
    case "vote":
      return str(m.targetId) ? { type: "vote", targetId: m.targetId } : null;
    case "accuse":
      return str(m.targetId) ? { type: "accuse", targetId: m.targetId } : null;
    case "restart":
      return { type: "restart" };
    default:
      return null;
  }
}
