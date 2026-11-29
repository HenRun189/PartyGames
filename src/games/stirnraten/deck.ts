/** Mit so vielen unverbrauchten Wörtern startet jeder Zug (ein Zug mit mehr ist unrealistisch). */
export const WORDS_PER_TURN_BUDGET = 25;

/** Mischt, ohne das Original zu ändern. Mit `rng() === 0` bleibt die Reihenfolge erhalten. */
export function shuffle<T>(items: readonly T[], rng: () => number): T[] {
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
export function extendDeck(deck: string[], pool: string[], length: number, rng: () => number): string[] {
  const out = [...deck];
  while (out.length < length) {
    const cycle = shuffle(pool, rng);
    if (pool.length > 1 && out.at(-1) === cycle[0]) [cycle[0], cycle[1]] = [cycle[1], cycle[0]];
    out.push(...cycle);
  }
  return out;
}

/** Kleiner deterministischer Zufall (mulberry32), damit `reduce` rein bleibt. */
export function seeded(seed: number): { rng: () => number; next: number } {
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

