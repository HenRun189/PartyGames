import { describe, expect, test } from "vitest";
import { categories, DEFAULT_CATEGORY_IDS, parseCategoryIds, parseDifficulty, randomCategoryIds, wordsOf } from "@/content/categories";
import { pickFromCategories } from "@/games/imposter/setup";

describe("Kategorien-Auswahl", () => {
  test("Standard sind 5 bekannte, nicht-erwachsene Kategorien", () => {
    expect(DEFAULT_CATEGORY_IDS).toHaveLength(5);
    for (const id of DEFAULT_CATEGORY_IDS) expect(categories.find((c) => c.id === id)?.adult).toBe(false);
  });

  test("randomCategoryIds: 5 verschiedene, ohne 18+, abhaengig vom Zufall", () => {
    const a = randomCategoryIds(() => 0);
    const b = randomCategoryIds(() => 0.999);
    expect(a).toHaveLength(5);
    expect(new Set(a).size).toBe(5);
    expect(a).not.toEqual(b);
    for (let i = 0; i < 50; i++) expect(randomCategoryIds(Math.random)).not.toContain("18plus");
  });

  test("parseCategoryIds: gueltig, Dubletten entfernt, leer/unbekannt/Muell abgelehnt", () => {
    expect(parseCategoryIds(["tiere", "essen", "tiere"])).toEqual(["tiere", "essen"]);
    expect(parseCategoryIds(["18plus"])).toEqual(["18plus"]); // bleibt waehlbar
    for (const bad of [[], ["nix"], ["tiere", "nix"], "tiere", null, [1], [["tiere"]], ["constructor"]]) {
      expect(parseCategoryIds(bad), JSON.stringify(bad)).toBeNull();
    }
  });

  test("wordsOf wirft die Woerter aller gewaehlten Kategorien in einen Topf", () => {
    const w = wordsOf(["tiere", "essen"]);
    expect(w).toContain("Katze");
    expect(w).toContain("Pizza");
    expect(new Set(w).size).toBe(w.length);
  });
});

describe("pickFromCategories", () => {
  const cats = ["tiere", "essen"].map((id) => categories.find((c) => c.id === id)!);

  test("zieht aus allen gewaehlten Kategorien, Hinweis ist die Kategorie des Treffers", () => {
    const first = pickFromCategories(cats, "word", () => 0);
    const last = pickFromCategories(cats, "word", () => 0.9999);
    expect(first.pair).toEqual({ main: cats[0].words[0], imposter: "" });
    expect(first.categoryName).toBe("Tiere");
    expect(last.pair.main).toBe(cats[1].words.at(-1));
    expect(last.categoryName).toBe("Essen & Trinken");
  });

  test("Fragen-Modus nimmt Paare aus allen Kategorien", () => {
    expect(pickFromCategories(cats, "question", () => 0.9999).pair).toEqual(cats[1].pairs.at(-1));
  });
});

describe("Schwere Begriffe", () => {
  test("wordsOf: normal nur normale Woerter, gemischt kommen die schweren dazu", () => {
    const normal = wordsOf(["tiere"]);
    const withHard = wordsOf(["tiere"], "mixed");
    expect(normal).toContain("Katze");
    expect(normal).not.toContain("Axolotl");
    expect(withHard).toContain("Katze");
    expect(withHard).toContain("Axolotl");
    expect(withHard.length).toBeGreaterThan(normal.length);
    expect(new Set(withHard).size).toBe(withHard.length);
  });

  test("pickFromCategories im Wort-Modus zieht mit Schalter auch schwere Begriffe", () => {
    const cats = [categories.find((c) => c.id === "tiere")!];
    const total = cats[0].words.length + cats[0].hardWords.length;
    const last = pickFromCategories(cats, "word", () => 0.9999, "mixed");
    expect(cats[0].hardWords).toContain(last.pair.main);
    expect(total).toBeGreaterThan(cats[0].words.length);
    const noHard = pickFromCategories(cats, "word", () => 0.9999, "normal");
    expect(cats[0].words).toContain(noHard.pair.main);
  });

  test("18+-Kategorien werden weder zufaellig vorgewaehlt noch von 'Alle' erfasst", () => {
    for (let i = 0; i < 100; i++) {
      for (const id of randomCategoryIds(Math.random)) expect(categories.find((c) => c.id === id)?.adult).toBe(false);
    }
  });
});

describe("Schwierigkeit", () => {
  test("wordsOf: Normal nur normale, Gemischt beides, Schwer nur schwere Begriffe", () => {
    const n = wordsOf(["tiere"], "normal");
    const m = wordsOf(["tiere"], "mixed");
    const h = wordsOf(["tiere"], "hard");
    expect(n).toContain("Katze");
    expect(n).not.toContain("Axolotl");
    expect(m).toContain("Katze");
    expect(m).toContain("Axolotl");
    expect(h).toContain("Axolotl");
    expect(h).not.toContain("Katze");
    expect(m.length).toBe(n.length + h.length);
  });

  test("jede Kategorie liefert in jeder Stufe genug Woerter fuer ein Spiel", () => {
    for (const c of categories) for (const d of ["normal", "mixed", "hard"] as const) {
      expect(wordsOf([c.id], d).length, `${c.id} ${d}`).toBeGreaterThanOrEqual(20);
    }
  });

  test("parseDifficulty: gueltig, Standard, altes hard-Feld und Muell", () => {
    expect(parseDifficulty(undefined, undefined)).toBe("normal");
    expect(parseDifficulty("hard", undefined)).toBe("hard");
    expect(parseDifficulty(undefined, true)).toBe("mixed");
    expect(parseDifficulty(undefined, false)).toBe("normal");
    for (const bad of ["sehr schwer", 3, null, {}]) expect(parseDifficulty(bad, undefined)).toBeNull();
    expect(parseDifficulty(undefined, "ja")).toBeNull();
  });
});
