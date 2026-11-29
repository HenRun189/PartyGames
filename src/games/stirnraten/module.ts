import { getCategory } from "../../content/categories";
import type { GameModule } from "../types";
import { MAX_PLAYERS, MIN_PLAYERS, createGame, deadline, reduce, viewFor } from "./engine";
import type { Action, Options, State, View } from "./types";

export const DEFAULT_STIRNRATEN_OPTIONS: Options = { categoryId: "tiere", seconds: 60, rounds: 1 };

export const SECONDS_CHOICES = [30, 60, 90] as const;
export const ROUNDS_CHOICES = [1, 2, 3] as const;

function asRecord(raw: unknown): Record<string, unknown> | null {
  return typeof raw === "object" && raw !== null && !Array.isArray(raw) ? (raw as Record<string, unknown>) : null;
}

export const stirnratenModule: GameModule<State, Action, View, Options> = {
  id: "stirnraten",
  name: "Stirnraten",
  description: "Handy an die Stirn, die anderen erklären das Wort – wie viele errätst du in der Zeit?",
  minPlayers: MIN_PLAYERS,
  maxPlayers: MAX_PLAYERS,
  defaultOptions: DEFAULT_STIRNRATEN_OPTIONS,

  parseOptions(raw) {
    if (raw === undefined) return DEFAULT_STIRNRATEN_OPTIONS;
    const m = asRecord(raw);
    if (!m) return null;
    const d = DEFAULT_STIRNRATEN_OPTIONS;
    const categoryId = m.categoryId ?? d.categoryId;
    const seconds = m.seconds ?? d.seconds;
    const rounds = m.rounds ?? d.rounds;
    if (typeof categoryId !== "string" || !getCategory(categoryId)) return null;
    if (seconds !== 30 && seconds !== 60 && seconds !== 90) return null;
    if (rounds !== 1 && rounds !== 2 && rounds !== 3) return null;
    return { categoryId, seconds, rounds };
  },

  parseAction(raw) {
    const m = asRecord(raw);
    if (!m) return null;
    switch (m.type) {
      case "ready":
        return { type: "ready" };
      case "next":
        return { type: "next" };
      case "correct":
      case "pass":
        return typeof m.wordIndex === "number" && Number.isInteger(m.wordIndex) && m.wordIndex >= 0
          ? { type: m.type, wordIndex: m.wordIndex }
          : null;
      default:
        // "timeUp" gehört dem Server: von Clients nie annehmen.
        return null;
    }
  },

  create(players, options, rng, now) {
    const category = getCategory(options.categoryId);
    if (!category) throw new Error("Unbekannte Kategorie.");
    return createGame(players, options, category.words, rng, now);
  },

  reduce,
  viewFor: (state, playerId) => viewFor(state, playerId),
  deadline,
  isFinished: (state) => state.phase === "final",
};
