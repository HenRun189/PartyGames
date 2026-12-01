import type { QuestionPair } from "../../content/categories";
import type { Action, Choice, Flow, GameState, Player } from "./types";

export type GameOptions = {
  flow?: Flow;
  hint?: string;
  /** Diskussionszeit in Sekunden, `null`/fehlend = aus. */
  roundTimer?: number | null;
};

export const MIN_PLAYERS = 3;
export const MAX_PLAYERS = 10;
export const MAX_NAME_LENGTH = 20;
export const MAX_ANSWER_LENGTH = 200;
export const MAX_CLUE_LENGTH = 40;
/** Wie viele Hinweisrunden höchstens; danach folgt automatisch die Abstimmung. */
export const MAX_ROUNDS = 5;
/** Zeit pro Hinweiswort (ms); danach wird der Zug übersprungen, damit niemand die Runde aufhält. */
export const TURN_MS = 45_000;
/** Zeit für „Noch eine Runde / Jetzt abstimmen“ (ms); wer nicht wählt, enthält sich. */
export const DECIDE_MS = 30_000;
export const MIN_TIMER_SECONDS = 10;
export const MAX_TIMER_SECONDS = 600;

/** Trimmt, entfernt Zeilenumbrüche und kürzt auf 20 Zeichen (ohne Emojis zu zerreißen). */
export function sanitizeName(raw: string): string {
  const flat = raw.replace(/\s+/g, " ").trim();
  return Array.from(flat).slice(0, MAX_NAME_LENGTH).join("").trim();
}

export function isWordMode(state: Pick<GameState, "pair">): boolean {
  return state.pair.imposter === "";
}

export function createGame(
  players: Player[],
  pair: QuestionPair,
  rng: () => number,
  options: GameOptions = {},
  now = 0,
): GameState {
  if (players.length < MIN_PLAYERS || players.length > MAX_PLAYERS) {
    throw new Error(`Imposter braucht ${MIN_PLAYERS}–${MAX_PLAYERS} Spieler.`);
  }
  const cleaned = players.map((p) => ({ id: p.id, name: sanitizeName(p.name) }));
  if (cleaned.some((p) => p.name === "")) throw new Error("Namen dürfen nicht leer sein.");
  const names = new Set(cleaned.map((p) => p.name.toLowerCase()));
  if (names.size !== cleaned.length) throw new Error("Namen müssen verschieden sein.");
  if (new Set(cleaned.map((p) => p.id)).size !== cleaned.length) {
    throw new Error("Spieler-IDs müssen eindeutig sein.");
  }
  const pick = (n: number) => Math.min(n - 1, Math.floor(rng() * n));
  const imposterIndex = pick(cleaned.length);
  const flow = options.flow ?? "online";
  const word = pair.imposter === "";

  // Wort-Modus: zufälliger Startspieler, dann reihum (online der Hinweis-Reihenfolge, auf einem Handy „wer fängt an“).
  const start = word ? pick(cleaned.length) : 0;
  const order = [...cleaned.slice(start), ...cleaned.slice(0, start)].map((p) => p.id);

  const phase = flow === "local" ? "dealing" : word ? "clues" : "answering";
  return {
    phase,
    flow,
    players: cleaned,
    imposterId: cleaned[imposterIndex].id,
    pair,
    hint: options.hint ?? "",
    order,
    round: 1,
    turn: 0,
    clues: [],
    answers: {},
    decisions: {},
    votes: {},
    winner: null,
    accusedId: null,
    roundTimer: options.roundTimer ?? null,
    deadline: phase === "clues" ? now + TURN_MS : null,
  };
}

function isPlayer(state: GameState, id: string): boolean {
  return state.players.some((p) => p.id === id);
}

/** Wer hat die meisten Stimmen? Bei Gleichstand an der Spitze gewinnt der Imposter. */
function decideWinner(state: GameState, votes: Record<string, string>): "group" | "imposter" {
  // Map statt Objekt: Spieler-IDs wie "constructor" oder "__proto__" dürfen nichts verfälschen.
  const counts = new Map<string, number>();
  for (const target of Object.values(votes)) counts.set(target, (counts.get(target) ?? 0) + 1);
  const max = Math.max(...counts.values());
  const top = [...counts].filter(([, n]) => n === max).map(([id]) => id);
  return top.length === 1 && top[0] === state.imposterId ? "group" : "imposter";
}

const due = (state: GameState, now: number) => state.deadline !== null && now >= state.deadline;
const timerDeadline = (state: GameState, now: number) =>
  state.roundTimer === null ? null : now + state.roundTimer * 1000;

/** Nach dem letzten Hinweis einer Runde: Diskussion (mit Timer), Entscheidung oder bei Runde 5 die Abstimmung. */
function afterRound(state: GameState, now: number): GameState {
  if (state.roundTimer !== null) {
    return { ...state, phase: "talk", deadline: timerDeadline(state, now), decisions: {} };
  }
  return afterTalk(state, now);
}

function afterTalk(state: GameState, now: number): GameState {
  if (state.round >= MAX_ROUNDS) return { ...state, phase: "voting", deadline: null };
  return { ...state, phase: "decide", deadline: now + DECIDE_MS, decisions: {} };
}

/** Auswertung der Entscheidung: nur eine klare Mehrheit für „Noch eine Runde“ verlängert; sonst Abstimmung. */
function resolveDecision(state: GameState, now: number): GameState {
  let more = 0;
  let vote = 0;
  for (const c of Object.values(state.decisions)) {
    if (c === "more") more++;
    else vote++;
  }
  if (more > vote) {
    return {
      ...state,
      phase: "clues",
      round: state.round + 1,
      turn: 0,
      decisions: {},
      deadline: now + TURN_MS,
    };
  }
  return { ...state, phase: "voting", decisions: {}, deadline: null };
}

/** Ein Hinweis (oder Überspringen) ist durch: nächster Spieler oder Rundenende. */
function pushClue(state: GameState, text: string, now: number): GameState {
  const clues = [...state.clues, { playerId: state.order[state.turn], round: state.round, text }];
  if (state.turn + 1 < state.order.length) {
    return { ...state, clues, turn: state.turn + 1, deadline: now + TURN_MS };
  }
  return afterRound({ ...state, clues, turn: state.order.length - 1 }, now);
}

/**
 * Reine, unveränderliche Zustandsänderung. Ungültige Aktionen geben den State unverändert zurück.
 * `now` (ms) setzt Fristen; Zeitabläufe kommen als `timeUp` (nur Raum/Timer).
 */
export function reduce(state: GameState, action: Action, now = 0): GameState {
  switch (action.type) {
    case "answer": {
      // Ein Handy, Fragen: jeder tippt seine Antwort gleich nach dem Ansehen der Frage.
      const localDealing = state.phase === "dealing" && state.flow === "local" && !isWordMode(state);
      if (state.phase !== "answering" && !localDealing) return state;
      if (!isPlayer(state, action.playerId)) return state;
      if (Object.hasOwn(state.answers, action.playerId)) return state;
      const text = action.text.trim().slice(0, MAX_ANSWER_LENGTH);
      if (text === "") return state;
      const answers = { ...state.answers, [action.playerId]: text };
      const done = state.players.every((p) => Object.hasOwn(answers, p.id));
      if (!done) return { ...state, answers };
      return { ...state, answers, phase: "reveal", deadline: timerDeadline(state, now) };
    }
    case "clue": {
      if (state.phase !== "clues" || action.playerId !== state.order[state.turn]) return state;
      const text = Array.from(action.text.replace(/\s+/g, " ").trim()).slice(0, MAX_CLUE_LENGTH).join("");
      if (text === "") return state;
      // Dasselbe Wort zweimal wäre kein Hinweis; die Oberfläche sagt dem Spieler, warum nichts passiert.
      if (state.clues.some((c) => c.text.toLowerCase() === text.toLowerCase())) return state;
      return pushClue(state, text, now);
    }
    case "skipTurn":
      return state.phase === "clues" ? pushClue(state, "", now) : state;
    case "startRound":
      // Nur Wörter: dort wird alles laut gesagt. Bei Fragen führen die Antworten ins „reveal“.
      if (state.phase !== "dealing" || !isWordMode(state)) return state;
      return { ...state, phase: "round", deadline: timerDeadline(state, now) };
    case "startVoting":
      if (state.phase === "reveal" || state.phase === "round") return { ...state, phase: "voting", deadline: null };
      return state;
    case "endTalk":
      return state.phase === "talk" ? afterTalk(state, now) : state;
    case "decide": {
      if (state.phase !== "decide" || !isPlayer(state, action.playerId)) return state;
      if (Object.hasOwn(state.decisions, action.playerId)) return state;
      const choice: Choice = action.choice;
      if (choice !== "more" && choice !== "vote") return state;
      const decisions = { ...state.decisions, [action.playerId]: choice };
      const next = { ...state, decisions };
      return state.players.every((p) => Object.hasOwn(decisions, p.id)) ? resolveDecision(next, now) : next;
    }
    case "vote": {
      if (state.phase !== "voting" || state.flow !== "online") return state;
      if (!isPlayer(state, action.playerId) || !isPlayer(state, action.targetId)) return state;
      if (action.playerId === action.targetId) return state;
      if (Object.hasOwn(state.votes, action.playerId)) return state;
      const votes = { ...state.votes, [action.playerId]: action.targetId };
      if (!state.players.every((p) => Object.hasOwn(votes, p.id))) return { ...state, votes };
      return { ...state, votes, phase: "result", winner: decideWinner(state, votes) };
    }
    case "accuse": {
      if (state.phase !== "voting" || state.flow !== "local") return state;
      if (!isPlayer(state, action.targetId)) return state;
      return {
        ...state,
        phase: "result",
        accusedId: action.targetId,
        winner: action.targetId === state.imposterId ? "group" : "imposter",
      };
    }
    case "timeUp": {
      if (!due(state, now)) return state;
      switch (state.phase) {
        case "reveal":
          return { ...state, phase: "voting", deadline: null };
        case "clues":
          return pushClue(state, "", now);
        case "talk":
          return afterTalk(state, now);
        case "decide":
          return resolveDecision(state, now);
        default:
          return state; // "round" (ein Handy): die Oberfläche zeigt nur „Zeit um“
      }
    }
  }
}
