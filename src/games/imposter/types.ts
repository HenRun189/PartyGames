import type { QuestionPair } from "../../content/imposter/categories";

export type VotingMode = "app" | "real";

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
  /** "app": jeder stimmt am eigenen Handy ab; "real": gemeinsam zeigen, einer tippt den Namen. */
  votingMode: VotingMode;
  /** Tipp nur für den Imposter (Wort-Modus), sonst leer. */
  hint: string;
  /** Nur im Modus "real": der angetippte Verdächtige. */
  accusedId: string | null;
};

export type Action =
  | { type: "answer"; playerId: string; text: string }
  | { type: "startVoting" }
  | { type: "vote"; playerId: string; targetId: string }
  | { type: "accuse"; targetId: string };
