import { BETBUDDY_QUESTIONS } from "../../content/betbuddy";
import type { Player } from "../types";
import type { Action, Options, State, Team, View } from "./types";

export const MIN_PLAYERS = 4;
export const MAX_PLAYERS = 10;
export const MAX_BID = 99;

/** Teams sind Paare in Spielerreihenfolge. `rng` mischt die Fragen. */
export function createGame(players: Player[], options: Options, rng: () => number): State {
  if (players.length < MIN_PLAYERS || players.length > MAX_PLAYERS) {
    throw new Error(`BetBuddy braucht ${MIN_PLAYERS}–${MAX_PLAYERS} Spieler.`);
  }
  if (players.length % 2 !== 0) throw new Error("BetBuddy braucht eine gerade Anzahl Spieler (Teams aus 2 Personen).");
  const teams: Team[] = [];
  for (let i = 0; i < players.length; i += 2) {
    teams.push({ id: `t${i / 2}`, name: `Team ${i / 2 + 1}`, members: [players[i].id, players[i + 1].id] });
  }
  const pool = [...BETBUDDY_QUESTIONS];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.min(i, Math.floor(rng() * (i + 1)));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return startRound(
    {
      phase: "bidding",
      players,
      teams,
      questions: pool.slice(0, Math.min(options.rounds, pool.length)),
      round: 0,
      scores: Object.fromEntries(teams.map((t) => [t.id, 0])),
      turn: 0,
      passedIds: [],
      bid: 0,
      bidderTeamId: null,
      bidderId: null,
      challengerTeamId: null,
      performerId: null,
      remaining: 0,
      outcome: null,
    },
    0,
  );
}

function startRound(s: State, round: number): State {
  return {
    ...s,
    phase: "bidding",
    round,
    turn: round % s.teams.length,
    passedIds: [],
    bid: 0,
    bidderTeamId: null,
    bidderId: null,
    challengerTeamId: null,
    performerId: null,
    remaining: 0,
    outcome: null,
  };
}

const teamIndexOf = (s: State, playerId: string) => s.teams.findIndex((t) => t.members.includes(playerId));

/** Nächstes Team nach `from`, das noch bieten darf (nicht gepasst, nicht der aktuelle Höchstbietende). */
function nextBidder(s: State, from: number, bidderTeamId: string | null, passed: string[]): number | null {
  for (let step = 1; step <= s.teams.length; step++) {
    const i = (from + step) % s.teams.length;
    const t = s.teams[i];
    if (!passed.includes(t.id) && t.id !== bidderTeamId) return i;
  }
  return null;
}

const win = (s: State, teamId: string, reason: "accepted" | "done" | "gaveUp"): State => ({
  ...s,
  phase: "result",
  scores: { ...s.scores, [teamId]: s.scores[teamId] + 1 },
  outcome: { winnerTeamId: teamId, reason },
});

/**
 * Reine Zustandsänderung. `actor` ist die Spieler-ID (online) oder `null` (ein Handy: jeder darf alles,
 * die Oberfläche zeigt nur die passenden Tasten). Ungültige Aktionen geben den State unverändert zurück.
 */
export function reduce(s: State, a: Action, actor: string | null): State {
  const actorTeam = actor === null ? -1 : teamIndexOf(s, actor);
  if (actor !== null && actorTeam < 0) return s;

  switch (a.type) {
    case "bid": {
      if (s.phase !== "bidding") return s;
      if (actor !== null && actorTeam !== s.turn) return s;
      if (!Number.isInteger(a.amount) || a.amount <= s.bid || a.amount > MAX_BID) return s;
      const team = s.teams[s.turn];
      const next = nextBidder(s, s.turn, team.id, s.passedIds);
      const base = { ...s, bid: a.amount, bidderTeamId: team.id, bidderId: actor };
      return next === null ? { ...base, phase: "challenge" } : { ...base, turn: next };
    }
    case "pass": {
      if (s.phase !== "bidding" || s.bidderTeamId === null) return s; // die erste Runde braucht ein Gebot
      if (actor !== null && actorTeam !== s.turn) return s;
      const passedIds = [...s.passedIds, s.teams[s.turn].id];
      const next = nextBidder(s, s.turn, s.bidderTeamId, passedIds);
      return next === null ? { ...s, passedIds, phase: "challenge" } : { ...s, passedIds, turn: next };
    }
    case "accept": {
      if (s.phase !== "challenge" || s.bidderTeamId === null) return s;
      if (actor !== null && s.teams[actorTeam].id === s.bidderTeamId) return s;
      return win(s, s.bidderTeamId, "accepted");
    }
    case "prove": {
      if (s.phase !== "challenge" || s.bidderTeamId === null) return s;
      if (actor !== null && s.teams[actorTeam].id === s.bidderTeamId) return s;
      const bidder = s.teams.find((t) => t.id === s.bidderTeamId)!;
      const performerId = s.bidderId === null ? null : (bidder.members.find((m) => m !== s.bidderId) ?? null);
      const challengerTeamId =
        actor !== null ? s.teams[actorTeam].id : (s.teams.find((t) => t.id !== s.bidderTeamId)?.id ?? null);
      return { ...s, phase: "perform", performerId, challengerTeamId, remaining: s.bid };
    }
    case "count": {
      if (s.phase !== "perform" || s.bidderTeamId === null) return s;
      if (actor !== null && s.performerId !== null && actor !== s.performerId) return s;
      const remaining = s.remaining - 1;
      if (remaining > 0) return { ...s, remaining };
      return win({ ...s, remaining: 0 }, s.bidderTeamId, "done");
    }
    case "giveUp": {
      if (s.phase !== "perform" || s.challengerTeamId === null) return s;
      if (actor !== null && s.teams[actorTeam].id !== s.bidderTeamId) return s;
      return win(s, s.challengerTeamId, "gaveUp");
    }
    case "next": {
      if (s.phase !== "result") return s;
      return s.round + 1 < s.questions.length ? startRound(s, s.round + 1) : { ...s, phase: "final" };
    }
  }
}

export function viewFor(s: State, playerId: string | null): View {
  const names = new Map(s.players.map((p) => [p.id, p]));
  const myTeam = playerId === null ? -1 : teamIndexOf(s, playerId);
  const max = Math.max(...Object.values(s.scores));
  return {
    phase: s.phase,
    teams: s.teams.map((t) => ({
      id: t.id,
      name: t.name,
      members: t.members.map((m) => names.get(m)!),
      score: s.scores[t.id],
    })),
    question: s.questions[Math.min(s.round, s.questions.length - 1)],
    round: s.round + 1,
    total: s.questions.length,
    bid: s.bid,
    bidderTeamId: s.bidderTeamId,
    turnTeamId: s.teams[s.turn].id,
    passedIds: s.passedIds,
    remaining: s.remaining,
    performerId: s.performerId,
    challengerTeamId: s.challengerTeamId,
    outcome: s.outcome,
    winners: s.phase === "final" ? s.teams.filter((t) => s.scores[t.id] === max).map((t) => t.id) : null,
    myTeamId: myTeam < 0 ? null : s.teams[myTeam].id,
  };
}
