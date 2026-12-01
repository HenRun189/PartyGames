import type { QuestionPair } from "../../content/categories";
import { MAX_ROUNDS } from "./engine";
import type { Clue, Flow, GameState, Phase, Player } from "./types";

export type PlayerView = {
  phase: Phase;
  flow: Flow;
  mode: "question" | "word";
  /** Tipp nur für den Imposter (Wort-Modus), sonst leer. */
  myHint: string;
  players: Player[];
  myQuestion: string;
  answeredIds: string[];
  answers: Record<string, string> | null;
  /** Online, Fragen: die echte Frage der Gruppe, sobald alle Antworten offen liegen. */
  groupQuestion: string | null;
  /** Online, Wörter: alle bisherigen Hinweiswörter (öffentlich), in Reihenfolge. */
  clues: Clue[];
  /** Reihenfolge der Hinweise; wer dran ist, steht in `currentId`. */
  order: string[];
  currentId: string | null;
  round: number;
  maxRounds: number;
  /** Wer sich bei „Noch eine Runde / Jetzt abstimmen“ schon entschieden hat (nicht wie). */
  decidedIds: string[];
  votedIds: string[];
  roundTimer: number | null;
  deadline: number | null;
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
 * Stimmen-Ziele, Entscheidungen) tauchen erst im Ergebnis bzw. gar nicht auf.
 */
export function viewFor(state: GameState, playerId: string): PlayerView {
  const isImposter = playerId === state.imposterId;
  const word = state.pair.imposter === "";
  const answersOpen = state.phase === "reveal" || state.phase === "voting" || state.phase === "result";
  const onlineQuestion = !word; // Fragen: online und auf einem Handy liegen die Antworten nach dem Aufdecken offen
  return {
    phase: state.phase,
    flow: state.flow,
    mode: word ? "word" : "question",
    players: state.players,
    myHint: isImposter ? state.hint : "",
    myQuestion: isImposter ? state.pair.imposter : state.pair.main,
    answeredIds: state.players.filter((p) => Object.hasOwn(state.answers, p.id)).map((p) => p.id),
    answers: answersOpen && onlineQuestion ? { ...state.answers } : null,
    groupQuestion: answersOpen && onlineQuestion ? state.pair.main : null,
    clues: state.clues.map((c) => ({ ...c })),
    order: state.flow === "online" && word ? [...state.order] : [],
    currentId: state.phase === "clues" ? (state.order[state.turn] ?? null) : null,
    round: state.round,
    maxRounds: MAX_ROUNDS,
    decidedIds: state.players.filter((p) => Object.hasOwn(state.decisions, p.id)).map((p) => p.id),
    votedIds: state.players.filter((p) => Object.hasOwn(state.votes, p.id)).map((p) => p.id),
    roundTimer: state.roundTimer,
    deadline: state.deadline,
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
