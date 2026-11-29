import type { QuestionPair } from "../../content/imposter/categories";
import type { Action, GameState, Player, VotingMode } from "./types";

export type GameOptions = { votingMode?: VotingMode; hint?: string };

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
  options: GameOptions = {},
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
    votingMode: options.votingMode ?? "app",
    hint: options.hint ?? "",
    accusedId: null,
  };
}

export const MAX_ANSWER_LENGTH = 200;

function isPlayer(state: GameState, id: string): boolean {
  return state.players.some((p) => p.id === id);
}

/** Wer hat die meisten Stimmen? Bei Gleichstand an der Spitze gewinnt der Imposter. */
function decideWinner(state: GameState, votes: Record<string, string>): "group" | "imposter" {
  // Map statt Objekt: Spieler-IDs wie "constructor" oder "__proto__" dürfen nichts verfälschen.
  const counts = new Map<string, number>();
  for (const target of Object.values(votes)) counts.set(target, (counts.get(target) ?? 0) + 1);
  const max = Math.max(...counts.values());
  const top = [...counts].filter(([, n]) => n === max).map(([id]) => id);
  return top.length === 1 && top[0] === state.imposterId ? "group" : "imposter";
}

/** Reine, unveränderliche Zustandsänderung. Ungültige Aktionen geben den State unverändert zurück. */
export function reduce(state: GameState, action: Action): GameState {
  switch (action.type) {
    case "answer": {
      if (state.phase !== "answering") return state;
      if (!isPlayer(state, action.playerId)) return state;
      if (Object.hasOwn(state.answers, action.playerId)) return state;
      const text = action.text.trim().slice(0, MAX_ANSWER_LENGTH);
      if (text === "") return state;
      const answers = { ...state.answers, [action.playerId]: text };
      const done = state.players.every((p) => Object.hasOwn(answers, p.id));
      return { ...state, answers, phase: done ? "reveal" : "answering" };
    }
    case "startVoting":
      return state.phase === "reveal" ? { ...state, phase: "voting" } : state;
    case "vote": {
      if (state.phase !== "voting" || state.votingMode !== "app") return state;
      if (!isPlayer(state, action.playerId) || !isPlayer(state, action.targetId)) return state;
      if (action.playerId === action.targetId) return state;
      if (Object.hasOwn(state.votes, action.playerId)) return state;
      const votes = { ...state.votes, [action.playerId]: action.targetId };
      if (!state.players.every((p) => Object.hasOwn(votes, p.id))) return { ...state, votes };
      return { ...state, votes, phase: "result", winner: decideWinner(state, votes) };
    }
    case "accuse": {
      if (state.phase !== "voting" || state.votingMode !== "real") return state;
      if (!isPlayer(state, action.targetId)) return state;
      return {
        ...state,
        phase: "result",
        accusedId: action.targetId,
        winner: action.targetId === state.imposterId ? "group" : "imposter",
      };
    }
  }
}
