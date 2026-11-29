import type { QuestionPair } from "../../content/imposter/categories";

export type Phase = "answering" | "reveal" | "voting" | "result";

export type Player = { id: string; name: string };

export type GameState = {
  phase: Phase;
  players: Player[];
  imposterId: string;
  pair: QuestionPair;
  answers: Record<string, string>;
  votes: Record<string, string>;
  winner: "group" | "imposter" | null;
};

export type Action =
  | { type: "answer"; playerId: string; text: string }
  | { type: "startVoting" }
  | { type: "vote"; playerId: string; targetId: string };
