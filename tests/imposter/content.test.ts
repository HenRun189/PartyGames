import { describe, expect, test } from "vitest";
import { categories, getCategory, wordToPair } from "@/content/categories";

const normalIds = [
  "tiere", "essen", "spiele", "genz", "physik", "filme", "musik", "sport",
  "orte", "berufe", "promis", "marken", "alltag", "schule", "natur",
  "geschichte", "mythologie", "familie", "freunde", "party", "paerchen",
];

describe("imposter content", () => {
  test("jede Kategorie hat mindestens 10 Paare und 20 Woerter", () => {
    for (const c of categories) {
      expect(c.pairs.length, `${c.id} Paare`).toBeGreaterThanOrEqual(10);
      expect(c.words.length, `${c.id} Woerter`).toBeGreaterThanOrEqual(20);
    }
  });

  test("kein Paar hat identische Fragen", () => {
    for (const c of categories)
      for (const p of c.pairs) expect(p.main, c.id).not.toBe(p.imposter);
  });

  test("Kategorie-IDs sind eindeutig", () => {
    const ids = categories.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  test("alle erwarteten Kategorien existieren, nur die drei 18+-Modi sind adult", () => {
    for (const id of normalIds) expect(getCategory(id)?.adult, id).toBe(false);
    expect(categories.filter((c) => c.adult).map((c) => c.id).sort()).toEqual(["18flirt", "18freaky", "18plus"]);
  });

  test("grosse Bibliothek: jede Kategorie hat viele Woerter und eigene schwere Begriffe", () => {
    for (const c of categories) {
      expect(c.words.length, `${c.id} words`).toBeGreaterThanOrEqual(35);
      expect(c.hardWords.length, `${c.id} hardWords`).toBeGreaterThanOrEqual(20);
      expect(new Set(c.hardWords).size, `${c.id} hard unique`).toBe(c.hardWords.length);
      const normal = new Set(c.words.map((w) => w.toLowerCase()));
      for (const w of c.hardWords) expect(normal.has(w.toLowerCase()), `${c.id}: ${w} doppelt`).toBe(false);
    }
  });

  test("neue Party-Kategorien sind da", () => {
    for (const id of ["internet", "feste", "fail", "18flirt", "18freaky"]) expect(getCategory(id), id).toBeDefined();
  });

  test("keine doppelten Woerter oder Hauptfragen pro Kategorie", () => {
    for (const c of categories) {
      expect(new Set(c.words).size, `${c.id} words`).toBe(c.words.length);
      expect(new Set(c.pairs.map((p) => p.main)).size, `${c.id} pairs`).toBe(c.pairs.length);
    }
  });

  test("wordToPair macht aus einem Wort ein Paar ohne Imposter-Text", () => {
    expect(wordToPair("Katze")).toEqual({ main: "Katze", imposter: "" });
  });

  test("getCategory liefert undefined bei unbekannter ID", () => {
    expect(getCategory("gibtsnicht")).toBeUndefined();
  });
});
