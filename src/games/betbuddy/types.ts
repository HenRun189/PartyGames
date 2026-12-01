import type { Player } from "../types";

export type Options = { rounds: 5 | 8 | 10 };

export type Team = { id: string; name: string; members: [string, string] };

/** Bieten → (Gegner prüfen) → Beweisen → Ergebnis; am Ende die Rangliste. */
export type Phase = "bidding" | "challenge" | "perform" | "result" | "final";

export type Outcome = { winnerTeamId: string; reason: "accepted" | "done" | "gaveUp" };

export type State = {
  phase: Phase;
  players: Player[];
  teams: Team[];
  questions: string[];
  round: number;
  scores: Record<string, number>;
  /** Index des Teams, das gerade bieten darf. */
  turn: number;
  passedIds: string[];
  bid: number;
  bidderTeamId: string | null;
  /** Wer das letzte Gebot gesetzt hat (online); der Partner muss es beweisen. */
  bidderId: string | null;
  challengerTeamId: string | null;
  performerId: string | null;
  remaining: number;
  outcome: Outcome | null;
};

export type Action =
  | { type: "bid"; amount: number }
  | { type: "pass" }
  | { type: "accept" }
  | { type: "prove" }
  | { type: "count" }
  | { type: "giveUp" }
  | { type: "next" };

export type View = {
  phase: Phase;
  teams: Array<{ id: string; name: string; members: Player[]; score: number }>;
  question: string;
  round: number;
  total: number;
  bid: number;
  bidderTeamId: string | null;
  turnTeamId: string;
  passedIds: string[];
  remaining: number;
  performerId: string | null;
  challengerTeamId: string | null;
  outcome: Outcome | null;
  winners: string[] | null;
  /** Online: das Team des Spielers; `null` in der Ein-Handy-Sicht (dort darf jeder alles). */
  myTeamId: string | null;
};
