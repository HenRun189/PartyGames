import { SPECTRUMS } from "../../content/mindmatch";
import type { Player } from "../types";
import type { Action, Options, State, View } from "./types";

export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 10;
export const MAX_POINTS = 4;
/** Abstand zum Ziel (in Skalenpunkten 0–100) bis zu dem es Punkte gibt: Mitte 4, daneben 3, außen 2. */
export const ZONES = [
  { max: 4, points: 4 },
  { max: 10, points: 3 },
  { max: 16, points: 2 },
] as const;

export function pointsFor(target: number, guess: number): number {
  const d = Math.abs(target - guess);
  return ZONES.find((z) => d <= z.max)?.points ?? 0;
}

export function createGame(players: Player[], options: Options, rng: () => number): State {
  if (players.length < MIN_PLAYERS || players.length > MAX_PLAYERS) {
    throw new Error(`MindMatch braucht ${MIN_PLAYERS}–${MAX_PLAYERS} Spieler.`);
  }
  const pool = [...SPECTRUMS];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.min(i, Math.floor(rng() * (i + 1)));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const spectrums = pool.slice(0, Math.min(options.rounds, pool.length));
  // Ziel immer so, dass alle Punktezonen noch auf die Skala passen (6–94).
  const targets = spectrums.map(() => 6 + Math.min(88, Math.floor(rng() * 89)));
  return {
    phase: "clue",
    players,
    spectrums,
    targets,
    round: 0,
    giverId: players[0].id,
    guesses: {},
    scores: Object.fromEntries(players.map((p) => [p.id, 0])),
    teamScore: 0,
    last: null,
  };
}

const guessers = (s: State) => s.players.filter((p) => p.id !== s.giverId);

/**
 * `actor` ist die Spieler-ID (online) oder `null` (ein Handy: die Gruppe rät gemeinsam, der Spieler
 * „neben“ dem Geber steht stellvertretend für alle).
 */
export function reduce(s: State, a: Action, actor: string | null): State {
  if (actor !== null && !s.players.some((p) => p.id === actor)) return s;
  switch (a.type) {
    case "ready":
      if (s.phase !== "clue") return s;
      if (actor !== null && actor !== s.giverId) return s;
      return { ...s, phase: "guess" };
    case "guess": {
      if (s.phase !== "guess") return s;
      if (!Number.isInteger(a.value) || a.value < 0 || a.value > 100) return s;
      const id = actor ?? guessers(s)[0].id;
      if (id === s.giverId || Object.hasOwn(s.guesses, id)) return s;
      const guesses = { ...s.guesses, [id]: a.value };
      if (!guessers(s).every((p) => Object.hasOwn(guesses, p.id))) return { ...s, guesses };
      const target = s.targets[s.round];
      const points = Object.fromEntries(Object.entries(guesses).map(([pid, g]) => [pid, pointsFor(target, g)]));
      const values = Object.values(points);
      const average = values.reduce((x, y) => x + y, 0) / values.length;
      const giverPoints = Math.round(average);
      const scores = { ...s.scores, [s.giverId]: s.scores[s.giverId] + giverPoints };
      for (const [pid, pts] of Object.entries(points)) scores[pid] += pts;
      return {
        ...s,
        phase: "reveal",
        guesses,
        scores,
        teamScore: s.teamScore + average,
        last: { target, guesses, points, giverPoints },
      };
    }
    case "next": {
      if (s.phase !== "reveal") return s;
      if (s.round + 1 >= s.spectrums.length) return { ...s, phase: "final" };
      const round = s.round + 1;
      return { ...s, phase: "clue", round, giverId: s.players[round % s.players.length].id, guesses: {}, last: null };
    }
  }
}

export function viewFor(s: State, playerId: string | null): View {
  const spec = s.spectrums[Math.min(s.round, s.spectrums.length - 1)];
  const secretOk = playerId === null || playerId === s.giverId || s.phase === "reveal" || s.phase === "final";
  return {
    phase: s.phase,
    left: spec.left,
    right: spec.right,
    round: s.round + 1,
    total: s.spectrums.length,
    giverId: s.giverId,
    giverName: s.players.find((p) => p.id === s.giverId)?.name ?? "?",
    target: secretOk ? s.targets[Math.min(s.round, s.targets.length - 1)] : null,
    guessedIds: Object.keys(s.guesses),
    scores: s.players.map((p) => ({ id: p.id, name: p.name, score: s.scores[p.id] })),
    teamScore: Math.round(s.teamScore * 10) / 10,
    maxTeamScore: s.spectrums.length * MAX_POINTS,
    last: s.phase === "reveal" || s.phase === "final" ? s.last : null,
  };
}
