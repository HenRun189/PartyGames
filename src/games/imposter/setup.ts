import { wordToPair, type Category, type QuestionPair } from "../../content/imposter/categories";

export type Mode = "question" | "word";

/** Wählt zufällig ein Fragenpaar oder ein Wort aus der Kategorie. */
export function pickPair(category: Category, mode: Mode, rng: () => number): QuestionPair {
  const pick = <T,>(items: T[]): T =>
    items[Math.min(items.length - 1, Math.floor(rng() * items.length))];
  return mode === "word" ? wordToPair(pick(category.words)) : pick(category.pairs);
}
