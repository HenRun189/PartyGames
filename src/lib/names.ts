/** Standardname „Spieler N“ mit der kleinsten Nummer, die noch niemand trägt (ohne Beachtung der Schreibweise). */
export function autoName(taken: string[]): string {
  const used = new Set(taken.map((n) => n.toLowerCase()));
  for (let n = 1; ; n++) {
    const candidate = `Spieler ${n}`;
    if (!used.has(candidate.toLowerCase())) return candidate;
  }
}

/**
 * Ein-Handy-Setup: leere Felder werden zu „Spieler N“. Eingetippte Namen bleiben, wie sie sind,
 * und blockieren ihre Nummer, damit automatische Namen eindeutig bleiben.
 */
export function fillNames(raw: string[], clean: (name: string) => string): string[] {
  const typed = raw.map(clean);
  const taken = typed.filter((n) => n !== "");
  return typed.map((n) => {
    if (n !== "") return n;
    const auto = autoName(taken);
    taken.push(auto);
    return auto;
  });
}
