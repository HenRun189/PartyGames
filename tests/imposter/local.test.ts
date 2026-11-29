import { describe, expect, test } from "vitest";
import { createGame, reduce } from "@/games/imposter/engine";
import { nextTurn } from "@/games/imposter/local";
import { pickFromCategories } from "@/games/imposter/setup";
import { getCategory } from "@/content/categories";
import type { Player } from "@/games/imposter/types";

const pair = { main: "F?", imposter: "G?" };
const players: Player[] = [
  { id: "p0", name: "Anna" },
  { id: "p1", name: "Ben" },
  { id: "p2", name: "Cem" },
];
const start = () => createGame(players, pair, () => 0);

describe("nextTurn", () => {
  test("Spieler 0 hat geantwortet -> naechster ist 1", () => {
    const s = reduce(start(), { type: "answer", playerId: "p0", text: "a" });
    expect(nextTurn(s, 0)).toBe(1);
  });

  test("Beginn einer Phase: -1 liefert den ersten Spieler", () => {
    expect(nextTurn(start(), -1)).toBe(0);
  });

  test("alle haben geantwortet -> null", () => {
    let s = start();
    for (const p of players) s = reduce(s, { type: "answer", playerId: p.id, text: "a" });
    expect(s.phase).toBe("reveal");
    expect(nextTurn(s, 2)).toBeNull();
  });

  test("in voting werden Spieler uebersprungen, die schon gestimmt haben", () => {
    let s = start();
    for (const p of players) s = reduce(s, { type: "answer", playerId: p.id, text: "a" });
    s = reduce(s, { type: "startVoting" });
    s = reduce(s, { type: "vote", playerId: "p1", targetId: "p0" });
    expect(nextTurn(s, 0)).toBe(2);
    expect(nextTurn(s, -1)).toBe(0);
  });

  test("in result und reveal ist niemand mehr dran", () => {
    expect(nextTurn({ ...start(), phase: "result" }, -1)).toBeNull();
    expect(nextTurn({ ...start(), phase: "reveal" }, -1)).toBeNull();
  });
});

describe("pickFromCategories (eine Kategorie)", () => {
  const cat = getCategory("tiere")!;
  test("Fragen-Modus liefert ein Paar der Kategorie", () => {
    const p = pickFromCategories([cat], "question", () => 0).pair;
    expect(p).toEqual(cat.pairs[0]);
    expect(pickFromCategories([cat], "question", () => 0.999).pair).toEqual(cat.pairs[cat.pairs.length - 1]);
  });
  test("Wort-Modus liefert ein Wort mit leerer Imposter-Frage", () => {
    expect(pickFromCategories([cat], "word", () => 0).pair).toEqual({ main: cat.words[0], imposter: "" });
  });
});
