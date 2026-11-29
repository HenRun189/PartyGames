import type { Player } from "../types";
import type { Action, Options, State, View } from "./types";

export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 10;
/** Countdown 3-2-1 vor dem Start der Rundenzeit. */
export const COUNTDOWN_MS = 3000;
/** Mit so vielen unverbrauchten Wörtern startet jeder Zug (ein Zug mit mehr ist unrealistisch). */
const WORDS_PER_TURN_BUDGET = 25;

/** Mischt, ohne das Original zu ändern. Mit `rng() === 0` bleibt die Reihenfolge erhalten. */
function shuffle<T>(items: readonly T[], rng: () => number): T[] {
  const rest = [...items];
  const out: T[] = [];
  while (rest.length > 0) {
    const i = Math.min(rest.length - 1, Math.floor(rng() * rest.length));
    out.push(rest.splice(i, 1)[0]);
  }
  return out;
}

/**
 * Wortstapel für das ganze Spiel: gemischte Durchläufe der Wortliste hintereinander. Kein Wort kommt
 * doppelt vor, bevor alle einmal dran waren; ein Wort steht auch nie direkt hinter sich selbst.
 */
function extendDeck(deck: string[], pool: string[], length: number, rng: () => number): string[] {
  const out = [...deck];
  while (out.length < length) {
    const cycle = shuffle(pool, rng);
    if (pool.length > 1 && out.at(-1) === cycle[0]) [cycle[0], cycle[1]] = [cycle[1], cycle[0]];
    out.push(...cycle);
  }
  return out;
}

/** Kleiner deterministischer Zufall (mulberry32), damit `reduce` rein bleibt. */
function seeded(seed: number): { rng: () => number; next: number } {
  let a = seed >>> 0;
  const rng = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    rng,
    get next() {
      return a;
    },
  };
}

export function createGame(
  players: Player[],
  options: Options,
  words: string[],
  rng: () => number,
  now: number,
): State {
  void now; // Stirnraten startet erst mit `ready`; `now` bleibt für die einheitliche Modul-Schnittstelle.
  if (players.length < MIN_PLAYERS || players.length > MAX_PLAYERS) {
    throw new Error(`Stirnraten braucht ${MIN_PLAYERS}–${MAX_PLAYERS} Spieler.`);
  }
  if (players.some((p) => p.name.trim() === "")) throw new Error("Namen dürfen nicht leer sein.");
  if (new Set(players.map((p) => p.id)).size !== players.length) {
    throw new Error("Spieler-IDs müssen eindeutig sein.");
  }
  const unique = [...new Set(words)];
  if (unique.length === 0) throw new Error("Die Kategorie hat keine Wörter.");

  const roundOrder = shuffle(
    players.map((p) => p.id),
    rng,
  );
  const order = Array.from({ length: options.rounds }, () => roundOrder).flat();
  return {
    phase: "ready",
    players: players.map((p) => ({ id: p.id, name: p.name })),
    options,
    order,
    turn: 0,
    pool: unique,
    seed: Math.floor(rng() * 4294967296) >>> 0,
    words: extendDeck([], unique, Math.max(unique.length, WORDS_PER_TURN_BUDGET), rng),
    wordIndex: 0,
    scores: Object.fromEntries(players.map((p) => [p.id, 0])),
    log: [],
    startsAt: null,
    endsAt: null,
  };
}

function guesserOf(state: State): string {
  return state.order[state.turn];
}

/**
 * Reine, unveränderliche Zustandsänderung. Ungültige Aktionen geben denselben State zurück.
 * `actor` ist die Spieler-ID, `null` nur für den Server (Zeitablauf).
 */
export function reduce(state: State, action: Action, actor: string | null, now: number): State {
  switch (action.type) {
    case "ready": {
      if (state.phase !== "ready" || actor === null || actor !== guesserOf(state)) return state;
      return { ...state, phase: "countdown", startsAt: now + COUNTDOWN_MS };
    }
    case "timeUp": {
      if (actor !== null) return state;
      if (state.phase === "countdown" && state.startsAt !== null && now >= state.startsAt) {
        return { ...state, phase: "playing", endsAt: state.startsAt + state.options.seconds * 1000 };
      }
      if (state.phase === "playing" && state.endsAt !== null && now >= state.endsAt) {
        return { ...state, phase: "turnEnd" };
      }
      return state;
    }
    case "correct":
    case "pass": {
      if (state.phase !== "playing" || state.endsAt === null || now >= state.endsAt) return state;
      if (actor === null || actor === guesserOf(state)) return state;
      if (action.wordIndex !== state.wordIndex) return state; // doppelt getippt oder veraltet
      const word = state.words[state.wordIndex];
      if (word === undefined) return state;
      const guesser = guesserOf(state);
      const correct = action.type === "correct";
      const wordIndex = state.wordIndex + 1;
      return {
        ...state,
        wordIndex,
        scores: correct ? { ...state.scores, [guesser]: state.scores[guesser] + 1 } : state.scores,
        log: [...state.log, { word, result: action.type }],
        phase: wordIndex >= state.words.length ? "turnEnd" : "playing",
      };
    }
    case "next": {
      if (state.phase !== "turnEnd" || actor === null) return state;
      if (state.turn + 1 >= state.order.length) return { ...state, phase: "final", startsAt: null, endsAt: null };
      // Jeder Zug startet mit genug Wörtern: leergespielte Stapel werden mit einem neuen Durchlauf aufgefüllt.
      let { words, seed } = state;
      const left = words.length - state.wordIndex;
      if (left < WORDS_PER_TURN_BUDGET) {
        const r = seeded(state.seed);
        words = extendDeck(words, state.pool, state.wordIndex + WORDS_PER_TURN_BUDGET, r.rng);
        seed = r.next;
      }
      return { ...state, words, seed, phase: "ready", turn: state.turn + 1, log: [], startsAt: null, endsAt: null };
    }
  }
}

/** Zeitpunkt, an dem der Raum `timeUp` auslösen muss. */
export function deadline(state: State): number | null {
  if (state.phase === "countdown") return state.startsAt;
  if (state.phase === "playing") return state.endsAt;
  return null;
}

function ranking(state: State): NonNullable<View["ranking"]> {
  const rows = state.players.map((p) => ({ id: p.id, name: p.name, score: state.scores[p.id] }));
  rows.sort((a, b) => b.score - a.score); // stabil: Gleichstand behält die Spielerreihenfolge
  // Wettkampf-Platzierung: Gleichstand teilt den Platz, danach wird übersprungen (1, 1, 3).
  return rows.map((r) => ({ ...r, place: 1 + rows.filter((o) => o.score > r.score).length }));
}

function buildView(state: State, playerId: string, showWordToGuesser: boolean): View {
  const guesserId = guesserOf(state);
  const amGuesser = playerId === guesserId;
  const guesser = state.players.find((p) => p.id === guesserId);
  const showWord = state.phase === "playing" && (!amGuesser || showWordToGuesser);
  return {
    phase: state.phase,
    guesserId,
    guesserName: guesser?.name ?? "?",
    amGuesser,
    word: showWord ? (state.words[state.wordIndex] ?? null) : null,
    wordIndex: state.wordIndex,
    scores: { ...state.scores },
    startsAt: state.startsAt,
    endsAt: state.endsAt,
    // Das Protokoll verrät dem Ratenden bereits gespielte Wörter, daher nur am Zugende.
    log: state.phase === "turnEnd" ? state.log.map((l) => ({ ...l })) : [],
    turn: state.turn,
    totalTurns: state.order.length,
    round: Math.floor(state.turn / state.players.length) + 1,
    rounds: state.options.rounds,
    players: state.players,
    ranking: state.phase === "final" ? ranking(state) : null,
  };
}

/** Was ein einzelner Spieler online sieht: der Ratende nie das Wort. */
export function viewFor(state: State, playerId: string): View {
  return buildView(state, playerId, false);
}

/** Ein-Handy-Modus: das Handy zeigt dem Ratenden das Wort. */
export function viewForLocal(state: State): View {
  return buildView(state, guesserOf(state), true);
}
