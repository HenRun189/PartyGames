import { WORDS_PER_TURN_BUDGET, extendDeck, seeded } from "./deck";
import { COUNTDOWN_MS } from "./engine";
import type { LogEntry } from "./types";

/**
 * Stirnraten auf einem Handy ohne Spieler, Namen und Punkte: Handy an die Stirn, die anderen erklären,
 * am Rundenende eine Liste „richtig / weiter“, dann nimmt der Nächste das Handy („again“).
 */
export type SoloState = {
  phase: "ready" | "countdown" | "playing" | "result";
  seconds: 30 | 60 | 90;
  /** Alle Wörter (ohne Dubletten) und der laufende Stapel; der Stapel läuft über Runden weiter. */
  pool: string[];
  words: string[];
  seed: number;
  wordIndex: number;
  log: LogEntry[];
  startsAt: number | null;
  endsAt: number | null;
};

export type SoloAction =
  | { type: "start" }
  | { type: "correct"; wordIndex: number }
  | { type: "pass"; wordIndex: number }
  | { type: "again" }
  /** Nur vom Browser-Timer. */
  | { type: "timeUp" };

export function createSolo(seconds: 30 | 60 | 90, words: string[], rng: () => number): SoloState {
  const pool = [...new Set(words)];
  if (pool.length === 0) throw new Error("Die Kategorien haben keine Wörter.");
  return {
    phase: "ready",
    seconds,
    pool,
    words: extendDeck([], pool, Math.max(pool.length, WORDS_PER_TURN_BUDGET), rng),
    seed: Math.floor(rng() * 4294967296) >>> 0,
    wordIndex: 0,
    log: [],
    startsAt: null,
    endsAt: null,
  };
}

/** Unveränderlich; ungültige Aktionen geben denselben State zurück. */
export function soloReduce(state: SoloState, action: SoloAction, now: number): SoloState {
  switch (action.type) {
    case "start":
      if (state.phase !== "ready") return state;
      return { ...state, phase: "countdown", startsAt: now + COUNTDOWN_MS };
    case "timeUp":
      if (state.phase === "countdown" && state.startsAt !== null && now >= state.startsAt) {
        return { ...state, phase: "playing", endsAt: state.startsAt + state.seconds * 1000 };
      }
      if (state.phase === "playing" && state.endsAt !== null && now >= state.endsAt) {
        return { ...state, phase: "result" };
      }
      return state;
    case "correct":
    case "pass": {
      if (state.phase !== "playing" || state.endsAt === null || now >= state.endsAt) return state;
      if (action.wordIndex !== state.wordIndex) return state; // doppelt getippt oder veraltet
      const word = state.words[state.wordIndex];
      if (word === undefined) return state;
      const wordIndex = state.wordIndex + 1;
      return {
        ...state,
        wordIndex,
        log: [...state.log, { word, result: action.type }],
        phase: wordIndex >= state.words.length ? "result" : "playing",
      };
    }
    case "again": {
      if (state.phase !== "result") return state;
      let { words, seed } = state;
      if (words.length - state.wordIndex < WORDS_PER_TURN_BUDGET) {
        const r = seeded(state.seed);
        words = extendDeck(words, state.pool, state.wordIndex + WORDS_PER_TURN_BUDGET, r.rng);
        seed = r.next;
      }
      return { ...state, words, seed, phase: "ready", log: [], startsAt: null, endsAt: null };
    }
  }
}

export function soloDeadline(state: SoloState): number | null {
  if (state.phase === "countdown") return state.startsAt;
  if (state.phase === "playing") return state.endsAt;
  return null;
}

/** Das aktuelle Wort, nur während der Spielzeit. */
export function soloWord(state: SoloState): string | null {
  return state.phase === "playing" ? (state.words[state.wordIndex] ?? null) : null;
}

export function soloCorrectCount(state: SoloState): number {
  return state.log.filter((l) => l.result === "correct").length;
}
