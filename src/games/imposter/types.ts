import type { QuestionPair } from "../../content/categories";
import type { Player } from "../types";

export type { Player } from "../types";

/** "local": ein Handy (Rollen reihum, Abstimmung „in echt“). "online": jeder am eigenen Handy. */
export type Flow = "local" | "online";

export type Phase =
  /** Nur ein Handy: Rollen werden reihum angesehen (bei Fragen gleich mit Antwort-Eingabe). */
  | "dealing"
  /** Nur ein Handy, Wörter: die Runde läuft (alles wird laut besprochen), optional mit Zeitlimit. */
  | "round"
  /** Online, Fragen: alle antworten gleichzeitig. */
  | "answering"
  /** Online, Fragen: alle Antworten samt echter Frage, Diskussion (optional mit Zeitlimit). */
  | "reveal"
  /** Online, Wörter: reihum Hinweiswörter. */
  | "clues"
  /** Online, Wörter: Diskussion nach einer Runde (nur mit Rundentimer). */
  | "talk"
  /** Online, Wörter: „Noch eine Runde“ oder „Jetzt abstimmen“. */
  | "decide"
  | "voting"
  | "result";

export type Choice = "more" | "vote";

/** Ein Hinweiswort; `text === ""` heißt: Zug übersprungen (Zeit um oder vom Host übersprungen). */
export type Clue = { playerId: string; round: number; text: string };

export type GameState = {
  phase: Phase;
  flow: Flow;
  players: Player[];
  imposterId: string;
  pair: QuestionPair;
  /** Tipp nur für den Imposter (Wort-Modus), sonst leer. */
  hint: string;
  /** Reihenfolge der Hinweiswörter (Wort-Modus online): zufälliger Startspieler, dann reihum. */
  order: string[];
  /** Aktuelle Hinweisrunde (ab 1). */
  round: number;
  /** Index in `order`, wer gerade dran ist. */
  turn: number;
  clues: Clue[];
  answers: Record<string, string>;
  decisions: Record<string, Choice>;
  votes: Record<string, string>;
  winner: "group" | "imposter" | null;
  /** Nur ein Handy: der angetippte Verdächtige. */
  accusedId: string | null;
  /** Zeitlimit für die Diskussion in Sekunden, `null` = aus. */
  roundTimer: number | null;
  /** Serverfrist (ms) für die laufende Phase, `null` = keine. */
  deadline: number | null;
};

export type Action =
  | { type: "answer"; playerId: string; text: string }
  | { type: "clue"; playerId: string; text: string }
  | { type: "skipTurn" }
  | { type: "startRound" }
  | { type: "startVoting" }
  | { type: "endTalk" }
  | { type: "decide"; playerId: string; choice: Choice }
  | { type: "vote"; playerId: string; targetId: string }
  | { type: "accuse"; targetId: string }
  /** Nur vom Raum bzw. Timer. */
  | { type: "timeUp" };
