import type { Difficulty } from "../../content/categories";
import type { Player } from "../types";

export type Options = { /** Wörter aller gewählten Kategorien werden gemischt (mindestens eine). */
  categoryIds: string[]; seconds: number; rounds: 1 | 2 | 3;
  /** Schwierigkeit der Wörter. */
  difficulty: Difficulty };

export type Phase = "ready" | "countdown" | "playing" | "turnEnd" | "final";

export type Action =
  | { type: "ready" }
  | { type: "correct"; wordIndex: number }
  | { type: "pass"; wordIndex: number }
  | { type: "next" }
  /** Nur vom Raum bzw. Timer (actor `null`), nie von Spielern. */
  | { type: "timeUp" };

export type LogEntry = { word: string; result: "correct" | "pass" };

export type State = {
  phase: Phase;
  players: Player[];
  options: Options;
  /** Ratender pro Zug (Spieler-IDs): alle Spieler einmal pro Durchgang, in gemischter Reihenfolge. */
  order: string[];
  /** Index in `order`. */
  turn: number;
  /** Alle Wörter der Kategorie (ohne Dubletten), Grundlage für das Auffüllen. */
  pool: string[];
  /** Wortstapel für das ganze Spiel (mehrere gemischte Durchläufe der Kategorie hintereinander). */
  words: string[];
  /** Zustand des deterministischen Zufalls, mit dem der Stapel später aufgefüllt wird. */
  seed: number;
  /** Index des aktuellen Worts im Stapel; läuft über alle Züge weiter. */
  wordIndex: number;
  scores: Record<string, number>;
  /** Wörter des laufenden bzw. gerade beendeten Zuges. */
  log: LogEntry[];
  /** Ende des Countdowns (ms) bzw. `null`. */
  startsAt: number | null;
  /** Ende der Rundenzeit (ms) bzw. `null`. */
  endsAt: number | null;
};

export type View = {
  phase: Phase;
  guesserId: string;
  guesserName: string;
  amGuesser: boolean;
  /** Aktuelles Wort; `null` für den Ratenden (außer im Ein-Handy-Modus) und außerhalb der Spielzeit. */
  word: string | null;
  wordIndex: number;
  scores: Record<string, number>;
  startsAt: number | null;
  endsAt: number | null;
  /** Nur am Zug-Ende gefüllt. */
  log: LogEntry[];
  turn: number;
  totalTurns: number;
  round: number;
  rounds: number;
  players: Player[];
  ranking: Array<{ id: string; name: string; score: number; place: number }> | null;
};
