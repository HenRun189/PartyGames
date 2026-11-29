import { wordToPair, type Category, type QuestionPair } from "../../content/categories";

export type Mode = "question" | "word";

/** Wirft Fragenpaare bzw. Wörter aller gewählten Kategorien in einen Topf und zieht zufällig eins. */
export function pickFromCategories(
  cats: Category[],
  mode: Mode,
  rng: () => number,
): { pair: QuestionPair; categoryName: string } {
  const pool = cats.flatMap((c) =>
    mode === "word"
      ? c.words.map((w) => ({ pair: wordToPair(w), categoryName: c.name }))
      : c.pairs.map((pair) => ({ pair, categoryName: c.name })),
  );
  return pool[Math.min(pool.length - 1, Math.floor(rng() * pool.length))];
}
