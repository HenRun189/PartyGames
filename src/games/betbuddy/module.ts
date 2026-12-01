import type { GameModule } from "../types";
import { MAX_BID, MAX_PLAYERS, MIN_PLAYERS, createGame, reduce, viewFor } from "./engine";
import type { Action, Options, State, View } from "./types";

export const DEFAULT_BETBUDDY_OPTIONS: Options = { rounds: 8 };
export const BETBUDDY_ROUNDS = [5, 8, 10] as const;

export function parseBetbuddyAction(raw: unknown): Action | null {
  if (typeof raw !== "object" || raw === null) return null;
  const m = raw as Record<string, unknown>;
  switch (m.type) {
    case "bid":
      return typeof m.amount === "number" && Number.isInteger(m.amount) && m.amount >= 1 && m.amount <= MAX_BID
        ? { type: "bid", amount: m.amount }
        : null;
    case "pass":
    case "accept":
    case "prove":
    case "count":
    case "giveUp":
    case "next":
      return { type: m.type };
    default:
      return null;
  }
}

export const betbuddyModule: GameModule<State, Action, View, Options> = {
  id: "betbuddy",
  name: "BetBuddy",
  description: "Teams zu zweit bieten, wie viele Antworten der Partner schafft – wer am höchsten bietet, muss liefern.",
  minPlayers: MIN_PLAYERS,
  maxPlayers: MAX_PLAYERS,
  defaultOptions: DEFAULT_BETBUDDY_OPTIONS,
  parseOptions(raw) {
    if (raw === undefined) return DEFAULT_BETBUDDY_OPTIONS;
    if (typeof raw !== "object" || raw === null) return null;
    const rounds = (raw as { rounds?: unknown }).rounds ?? DEFAULT_BETBUDDY_OPTIONS.rounds;
    return rounds === 5 || rounds === 8 || rounds === 10 ? { rounds } : null;
  },
  parseAction: parseBetbuddyAction,
  create: (players, options, rng) => createGame(players, options, rng),
  reduce: (state, action, actor) => reduce(state, action, actor),
  viewFor: (state, playerId) => viewFor(state, playerId),
  isFinished: (state) => state.phase === "final",
};
