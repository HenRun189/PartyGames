import { DEFAULT_CATEGORY_IDS, getCategory, parseCategoryIds, randomCategoryIds } from "../../content/categories";
import type { GameModule } from "../types";
import { createGame, reduce as engineReduce } from "./engine";
import { pickFromCategories, type Mode } from "./setup";
import type { Action as EngineAction, GameState, VotingMode } from "./types";
import { viewFor, type PlayerView } from "./view";

export type ImposterOptions = {
  /** Fragen bzw. Wörter aller gewählten Kategorien werden gemischt (mindestens eine). */
  categoryIds: string[];
  mode: Mode;
  votingMode: VotingMode;
  /** Tipp für den Imposter; wirkt nur im Wort-Modus. */
  hint: boolean;
};

/** Was ein Client schickt; die Spieler-ID setzt der Raum (`actor`). */
export type ImposterAction =
  | { type: "answer"; text: string }
  | { type: "startVoting" }
  | { type: "vote"; targetId: string }
  | { type: "accuse"; targetId: string };

export const DEFAULT_IMPOSTER_OPTIONS: ImposterOptions = {
  categoryIds: DEFAULT_CATEGORY_IDS,
  mode: "question",
  votingMode: "app",
  hint: false,
};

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
    const votingMode = m.votingMode ?? d.votingMode;
    const hint = m.hint ?? d.hint;
    if (categoryIds === null) return null;
    if (mode !== "question" && mode !== "word") return null;
    if (votingMode !== "app" && votingMode !== "real") return null;
    if (typeof hint !== "boolean") return null;
    return { categoryIds, mode, votingMode, hint };
  },

  randomOptions: (rng) => ({ ...DEFAULT_IMPOSTER_OPTIONS, categoryIds: randomCategoryIds(rng) }),

  parseAction(raw) {
    const m = asRecord(raw);
    if (!m) return null;
    switch (m.type) {
      case "answer":
        return typeof m.text === "string" ? { type: "answer", text: m.text } : null;
      case "startVoting":
        return { type: "startVoting" };
      case "vote":
        return typeof m.targetId === "string" ? { type: "vote", targetId: m.targetId } : null;
      case "accuse":
        return typeof m.targetId === "string" ? { type: "accuse", targetId: m.targetId } : null;
      default:
        return null;
    }
  },

  create(players, options, rng) {
    const cats = options.categoryIds.flatMap((id) => getCategory(id) ?? []);
    if (cats.length === 0) throw new Error("Keine Kategorie gewählt.");
    const { pair, categoryName } = pickFromCategories(cats, options.mode, rng);
    return createGame(players, pair, rng, {
      votingMode: options.votingMode,
      // Tipp nur im Wort-Modus; bei Fragen wüsste sonst jeder, wer anders gefragt wurde.
      hint: options.mode === "word" && options.hint ? categoryName : "",
    });
  },

  reduce(state, action, actor) {
    if (actor === null) return state;
    let engineAction: EngineAction;
    switch (action.type) {
      case "answer":
        engineAction = { type: "answer", playerId: actor, text: action.text };
        break;
      case "vote":
        engineAction = { type: "vote", playerId: actor, targetId: action.targetId };
        break;
      default:
        engineAction = action;
    }
    return engineReduce(state, engineAction);
  },

  viewFor: (state, playerId) => viewFor(state, playerId),
  isFinished: (state) => state.phase === "result",
  hostActions: ["accuse"],
};
