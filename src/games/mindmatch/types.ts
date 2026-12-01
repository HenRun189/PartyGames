import type { Spectrum } from "../../content/mindmatch";
import type { Player } from "../types";

export type Options = { rounds: 5 | 8 | 10 };

/** Hinweis geben (nur der Geber kennt das Ziel) → raten → auflösen → nächste Runde; am Ende die Rangliste. */
export type Phase = "clue" | "guess" | "reveal" | "final";

export type RoundResult = {
  target: number;
  guesses: Record<string, number>;
  points: Record<string, number>;
  giverPoints: number;
};

export type State = {
  phase: Phase;
  players: Player[];
  spectrums: Spectrum[];
  targets: number[];
  round: number;
  giverId: string;
  guesses: Record<string, number>;
  scores: Record<string, number>;
  /** Summe der Durchschnittspunkte der Raterunden (die „Gruppen-Punkte“). */
  teamScore: number;
  last: RoundResult | null;
};

export type Action = { type: "ready" } | { type: "guess"; value: number } | { type: "next" };

export type View = {
  phase: Phase;
  left: string;
  right: string;
  round: number;
  total: number;
  giverId: string;
  giverName: string;
  /** Das geheime Ziel (0–100): nur der Geber sieht es vor dem Auflösen; `playerId === null` (ein Handy) immer. */
  target: number | null;
  guessedIds: string[];
  scores: Array<{ id: string; name: string; score: number }>;
  teamScore: number;
  maxTeamScore: number;
  last: RoundResult | null;
};
