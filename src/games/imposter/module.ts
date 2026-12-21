import { DEFAULT_CATEGORY_IDS, getCategory, parseCategoryIds, parseDifficulty, randomCategoryIds, type Difficulty } from "../../content/categories";
import type { GameModule } from "../types";
import { MAX_TIMER_SECONDS, MIN_TIMER_SECONDS, createGame, reduce as engineReduce } from "./engine";
import { pickFromCategories, type Mode } from "./setup";
import type { Action as EngineAction, Choice, GameState } from "./types";
import { viewFor, type PlayerView } from "./view";

export type ImposterOptions = {
  /** Fragen bzw. Wörter aller gewählten Kategorien werden gemischt (mindestens eine). */
  categoryIds: string[];
  mode: Mode;
  /** Tipp für den Imposter; wirkt nur im Wort-Modus. */
  hint: boolean;
  /** Schwierigkeit der Wörter (nur Wort-Modus). */
  difficulty: Difficulty;
  /** Diskussionszeit in Sekunden (10–600), `null` = aus. */
  roundTimer: number | null;
};

/** Was ein Client schickt; die Spieler-ID setzt der Raum (`actor`). Online wird immer in der App abgestimmt. */
export type ImposterAction =
  | { type: "answer"; text: string }
  | { type: "clue"; text: string }
  | { type: "skipTurn" }
  | { type: "startVoting" }
  | { type: "endTalk" }
  | { type: "decide"; choice: Choice }
  | { type: "vote"; targetId: string }
  /** Nur vom Raum (Zeitablauf), nie von Spielern. */
  | { type: "timeUp" };

export const DEFAULT_IMPOSTER_OPTIONS: ImposterOptions = {
  categoryIds: DEFAULT_CATEGORY_IDS,
  mode: "question",
  hint: true,
  difficulty: "normal",
  roundTimer: null,
};

/** Gültiger Rundentimer: `null` (aus) oder ganze Sekunden von 10 bis 600. */
export function isValidRoundTimer(v: unknown): v is number | null {
  return v === null || (typeof v === "number" && Number.isInteger(v) && v >= MIN_TIMER_SECONDS && v <= MAX_TIMER_SECONDS);
}

function asRecord(raw: unknown): Record<string, unknown> | null {
  return typeof raw === "object" && raw !== null && !Array.isArray(raw) ? (raw as Record<string, unknown>) : null;
}

export const imposterModule: GameModule<GameState, ImposterAction, PlayerView, ImposterOptions> = {
  id: "imposter",
  name: "Imposter",
  description: "Alle bekommen dieselbe Frage – bis auf einen. Wer fliegt auf?",
  minPlayers: 3,
  maxPlayers: 10,
  defaultOptions: DEFAULT_IMPOSTER_OPTIONS,

  parseOptions(raw) {
    if (raw === undefined) return DEFAULT_IMPOSTER_OPTIONS;
    const m = asRecord(raw);
    if (!m) return null;
    const d = DEFAULT_IMPOSTER_OPTIONS;
    const categoryIds = parseCategoryIds(m.categoryIds ?? d.categoryIds);
    const mode = m.mode ?? d.mode;
    const hint = m.hint ?? d.hint;
    const difficulty = parseDifficulty(m.difficulty, m.hard, d.difficulty);
    const roundTimer = m.roundTimer === undefined ? d.roundTimer : m.roundTimer;
    if (categoryIds === null) return null;
    if (mode !== "question" && mode !== "word") return null;
    if (typeof hint !== "boolean") return null;
    if (difficulty === null) return null;
    if (!isValidRoundTimer(roundTimer)) return null;
    return { categoryIds, mode, hint, difficulty, roundTimer };
  },

  randomOptions: (rng) => ({ ...DEFAULT_IMPOSTER_OPTIONS, categoryIds: randomCategoryIds(rng) }),

  parseAction(raw) {
    const m = asRecord(raw);
    if (!m) return null;
    switch (m.type) {
      case "answer":
        return typeof m.text === "string" ? { type: "answer", text: m.text } : null;
      case "clue":
        return typeof m.text === "string" ? { type: "clue", text: m.text } : null;
      case "skipTurn":
        return { type: "skipTurn" };
      case "startVoting":
        return { type: "startVoting" };
      case "endTalk":
        return { type: "endTalk" };
      case "decide":
        return m.choice === "more" || m.choice === "vote" ? { type: "decide", choice: m.choice } : null;
      case "vote":
        return typeof m.targetId === "string" ? { type: "vote", targetId: m.targetId } : null;
      default:
        // "timeUp" gehört dem Server; "accuse" gibt es online nicht (dort immer geheime Abstimmung).
        return null;
    }
  },

  create(players, options, rng, now) {
    const cats = options.categoryIds.flatMap((id) => getCategory(id) ?? []);
    if (cats.length === 0) throw new Error("Keine Kategorie gewählt.");
    const { pair, categoryName } = pickFromCategories(cats, options.mode, rng, options.difficulty);
    return createGame(
      players,
      pair,
      rng,
      {
        flow: "online",
        roundTimer: options.roundTimer,
        // Tipp nur im Wort-Modus; bei Fragen wüsste sonst jeder, wer anders gefragt wurde.
        hint: options.mode === "word" && options.hint ? categoryName : "",
      },
      now,
    );
  },

  reduce(state, action, actor, now) {
    if (action.type === "timeUp") return actor === null ? engineReduce(state, action, now) : state;
    if (actor === null) return state;
    let engineAction: EngineAction;
    switch (action.type) {
      case "answer":
      case "clue":
        engineAction = { type: action.type, playerId: actor, text: action.text };
        break;
      case "decide":
        engineAction = { type: "decide", playerId: actor, choice: action.choice };
        break;
      case "vote":
        engineAction = { type: "vote", playerId: actor, targetId: action.targetId };
        break;
      default:
        engineAction = action;
    }
    return engineReduce(state, engineAction, now);
  },

  viewFor: (state, playerId) => viewFor(state, playerId),
  deadline: (state) => state.deadline,
  isFinished: (state) => state.phase === "result",
  hostActions: ["skipTurn"],
};
