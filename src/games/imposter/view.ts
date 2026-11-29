import type { QuestionPair } from "../../content/imposter/categories";
import type { GameState, Phase, Player, VotingMode } from "./types";

export type PlayerView = {
  phase: Phase;
  mode: "question" | "word";
  votingMode: VotingMode;
  /** Tipp nur für den Imposter (Wort-Modus), sonst leer. */
  myHint: string;
  players: Player[];
  myQuestion: string;
  answeredIds: string[];
  answers: Record<string, string> | null;
  votedIds: string[];
  result: {
    winner: "group" | "imposter";
    imposterId: string;
    votes: Record<string, string>;
    accusedId: string | null;
    pair: QuestionPair;
  } | null;
};

/**
 * Was ein einzelner Spieler vom Spiel sehen darf. Geheimnisse (Imposter, andere Frage,
 * Stimmen-Ziele) tauchen erst im Ergebnis auf.
 */
export function viewFor(state: GameState, playerId: string): PlayerView {
  const isImposter = playerId === state.imposterId;
  const revealed = state.phase === "reveal" || state.phase === "voting" || state.phase === "result";
  return {
    phase: state.phase,
    mode: state.pair.imposter === "" ? "word" : "question",
    players: state.players,
    votingMode: state.votingMode,
    myHint: isImposter ? state.hint : "",
    myQuestion: isImposter ? state.pair.imposter : state.pair.main,
    answeredIds: state.players.filter((p) => Object.hasOwn(state.answers, p.id)).map((p) => p.id),
    answers: revealed ? { ...state.answers } : null,
    votedIds: state.players.filter((p) => Object.hasOwn(state.votes, p.id)).map((p) => p.id),
    result:
      state.phase === "result" && state.winner
        ? {
            winner: state.winner,
            imposterId: state.imposterId,
            votes: { ...state.votes },
            accusedId: state.accusedId,
            pair: state.pair,
          }
        : null,
  };
}
