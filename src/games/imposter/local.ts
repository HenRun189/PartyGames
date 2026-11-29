import type { GameState } from "./types";

/**
 * Pass-and-Play: Index des nächsten Spielers nach `currentIndex` (−1 = Phasenbeginn),
 * der in der aktuellen Phase noch handeln muss. `null`, wenn niemand mehr dran ist.
 */
export function nextTurn(state: GameState, currentIndex: number): number | null {
  const done =
    state.phase === "answering"
      ? state.answers
      : state.phase === "voting" && state.votingMode === "app"
        ? state.votes
        : null;
  if (!done) return null;
  const n = state.players.length;
  for (let step = 1; step <= n; step++) {
    const i = (((currentIndex + step) % n) + n) % n;
    if (!Object.hasOwn(done, state.players[i].id)) return i;
  }
  return null;
}
