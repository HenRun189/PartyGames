import type { GameModule } from "../types";
import { MAX_PLAYERS, MIN_PLAYERS, createGame, reduce, viewFor } from "./engine";
import type { Action, Options, State, View } from "./types";

export const DEFAULT_MINDMATCH_OPTIONS: Options = { rounds: 8 };
export const MINDMATCH_ROUNDS = [5, 8, 10] as const;

export const mindmatchModule: GameModule<State, Action, View, Options> = {
  id: "mindmatch",
  name: "MindMatch",
  description: "Einer kennt das geheime Ziel auf der Skala und gibt einen Hinweis – die anderen raten, wo es liegt.",
  minPlayers: MIN_PLAYERS,
  maxPlayers: MAX_PLAYERS,
  defaultOptions: DEFAULT_MINDMATCH_OPTIONS,
  parseOptions(raw) {
    if (raw === undefined) return DEFAULT_MINDMATCH_OPTIONS;
    if (typeof raw !== "object" || raw === null) return null;
    const rounds = (raw as { rounds?: unknown }).rounds ?? DEFAULT_MINDMATCH_OPTIONS.rounds;
    return rounds === 5 || rounds === 8 || rounds === 10 ? { rounds } : null;
  },
  parseAction(raw) {
    if (typeof raw !== "object" || raw === null) return null;
    const m = raw as Record<string, unknown>;
    if (m.type === "ready" || m.type === "next") return { type: m.type };
    if (m.type === "guess" && typeof m.value === "number" && Number.isInteger(m.value) && m.value >= 0 && m.value <= 100) {
      return { type: "guess", value: m.value };
    }
    return null;
  },
  create: (players, options, rng) => createGame(players, options, rng),
  reduce: (state, action, actor) => reduce(state, action, actor),
  viewFor: (state, playerId) => viewFor(state, playerId),
  isFinished: (state) => state.phase === "final",
};
