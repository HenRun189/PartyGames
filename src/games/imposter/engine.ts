import type { QuestionPair } from "@/content/imposter/categories";
import type { GameState, Player } from "./types";

export const MIN_PLAYERS = 3;
export const MAX_PLAYERS = 10;
export const MAX_NAME_LENGTH = 20;

/** Trimmt, entfernt Zeilenumbrüche und kürzt auf 20 Zeichen (ohne Emojis zu zerreißen). */
export function sanitizeName(raw: string): string {
  const flat = raw.replace(/\s+/g, " ").trim();
  return Array.from(flat).slice(0, MAX_NAME_LENGTH).join("").trim();
}

export function createGame(
  players: Player[],
  pair: QuestionPair,
  rng: () => number,
): GameState {
  if (players.length < MIN_PLAYERS || players.length > MAX_PLAYERS) {
    throw new Error(`Imposter braucht ${MIN_PLAYERS}–${MAX_PLAYERS} Spieler.`);
  }
  const cleaned = players.map((p) => ({ id: p.id, name: sanitizeName(p.name) }));
  if (cleaned.some((p) => p.name === "")) throw new Error("Namen dürfen nicht leer sein.");
  const names = new Set(cleaned.map((p) => p.name.toLowerCase()));
  if (names.size !== cleaned.length) throw new Error("Namen müssen verschieden sein.");
  if (new Set(cleaned.map((p) => p.id)).size !== cleaned.length) {
    throw new Error("Spieler-IDs müssen eindeutig sein.");
  }
  const index = Math.min(cleaned.length - 1, Math.floor(rng() * cleaned.length));
  return {
    phase: "answering",
    players: cleaned,
    imposterId: cleaned[index].id,
    pair,
    answers: {},
    votes: {},
    winner: null,
  };
}
