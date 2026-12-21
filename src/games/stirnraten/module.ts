import { DEFAULT_CATEGORY_IDS, parseCategoryIds, parseDifficulty, randomCategoryIds, wordsOf } from "../../content/categories";
import type { GameModule } from "../types";
import { MAX_PLAYERS, MIN_PLAYERS, createGame, deadline, reduce, viewFor } from "./engine";
import type { Action, Options, State, View } from "./types";

export const DEFAULT_STIRNRATEN_OPTIONS: Options = { categoryIds: DEFAULT_CATEGORY_IDS, seconds: 60, rounds: 1, difficulty: "normal" };

export const SECONDS_CHOICES = [30, 60, 90] as const;
export const MIN_SECONDS = 10;
export const MAX_SECONDS = 300;

/** Eigene Rundenzeit: ganze Sekunden von 10 bis 300. */
export function isValidSeconds(v: unknown): v is number {
  return typeof v === "number" && Number.isInteger(v) && v >= MIN_SECONDS && v <= MAX_SECONDS;
}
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
    const categoryIds = parseCategoryIds(m.categoryIds ?? d.categoryIds);
    const seconds = m.seconds === undefined ? d.seconds : m.seconds;
    const rounds = m.rounds ?? d.rounds;
    const difficulty = parseDifficulty(m.difficulty, m.hard, d.difficulty);
    if (categoryIds === null) return null;
    if (!isValidSeconds(seconds)) return null;
    if (rounds !== 1 && rounds !== 2 && rounds !== 3) return null;
    if (difficulty === null) return null;
    return { categoryIds, seconds, rounds, difficulty };
  },

  randomOptions: (rng) => ({ ...DEFAULT_STIRNRATEN_OPTIONS, categoryIds: randomCategoryIds(rng) }),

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
    const words = wordsOf(options.categoryIds, options.difficulty);
    if (words.length === 0) throw new Error("Keine Kategorie gewählt.");
    return createGame(players, options, words, rng, now);
  },

  reduce,
  viewFor: (state, playerId) => viewFor(state, playerId),
  deadline,
  isFinished: (state) => state.phase === "final",
};
