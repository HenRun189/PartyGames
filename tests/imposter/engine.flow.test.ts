import { describe, expect, test } from "vitest";
import { createGame, reduce } from "@/games/imposter/engine";
import type { GameState, Player } from "@/games/imposter/types";

const pair = { main: "Frage?", imposter: "Andere Frage?" };
const mk = (n: number): Player[] =>
  Array.from({ length: n }, (_, i) => ({ id: `p${i}`, name: `Spieler${i}` }));
// rng 0 => p0 ist der Imposter
const start = (n: number) => createGame(mk(n), pair, () => 0);

function answerAll(s: GameState): GameState {
  return s.players.reduce(
    (st, p) => reduce(st, { type: "answer", playerId: p.id, text: `A${p.id}` }),
    s,
  );
}
const toVoting = (n: number) => reduce(answerAll(start(n)), { type: "startVoting" });

describe("Antworten", () => {
  test("die letzte Antwort schaltet auf reveal", () => {
    let s = start(3);
    s = reduce(s, { type: "answer", playerId: "p0", text: "a" });
    s = reduce(s, { type: "answer", playerId: "p1", text: "b" });
    expect(s.phase).toBe("answering");
    s = reduce(s, { type: "answer", playerId: "p2", text: "c" });
    expect(s.phase).toBe("reveal");
    expect(s.answers).toEqual({ p0: "a", p1: "b", p2: "c" });
  });

  test("zweite Antwort desselben Spielers wird ignoriert", () => {
    const s = reduce(start(3), { type: "answer", playerId: "p0", text: "a" });
    const again = reduce(s, { type: "answer", playerId: "p0", text: "geaendert" });
    expect(again).toEqual(s);
    expect(again.answers.p0).toBe("a");
  });

  test("Antwort eines Nicht-Spielers wird ignoriert", () => {
    const s = start(3);
    expect(reduce(s, { type: "answer", playerId: "fremd", text: "x" })).toEqual(s);
  });

  test("leere Antwort (nur Leerzeichen) wird ignoriert", () => {
    const s = start(3);
    expect(reduce(s, { type: "answer", playerId: "p0", text: "   " })).toEqual(s);
  });

  test("Antworten werden getrimmt und auf 200 Zeichen begrenzt", () => {
    const s = reduce(start(3), { type: "answer", playerId: "p0", text: ` ${"x".repeat(500)} ` });
    expect(s.answers.p0).toBe("x".repeat(200));
  });

  test("Antworten ausserhalb von answering werden ignoriert", () => {
    const s = answerAll(start(3)); // reveal
    expect(reduce(s, { type: "answer", playerId: "p0", text: "neu" })).toEqual(s);
  });

  test("reduce veraendert den uebergebenen State nicht", () => {
    const s = start(3);
    const snapshot = JSON.parse(JSON.stringify(s));
    reduce(s, { type: "answer", playerId: "p0", text: "a" });
    expect(s).toEqual(snapshot);
  });
});

describe("Spieler-IDs, die wie eingebaute Objekt-Namen heissen", () => {
  for (const evil of ["constructor", "__proto__", "toString", "hasOwnProperty"]) {
    test(`Gruppe gewinnt, wenn alle den Imposter "${evil}" waehlen`, () => {
      const players: Player[] = [
        { id: evil, name: "Imp" },
        { id: "a", name: "A" },
        { id: "b", name: "B" },
        { id: "c", name: "C" },
      ];
      let s = createGame(players, pair, () => 0); // players[0] ist Imposter
      for (const p of players) s = reduce(s, { type: "answer", playerId: p.id, text: "x" });
      s = reduce(s, { type: "startVoting" });
      for (const p of players)
        s = reduce(s, { type: "vote", playerId: p.id, targetId: p.id === evil ? "a" : evil });
      expect(s.phase).toBe("result");
      expect(s.winner).toBe("group");
    });
  }
});

describe("startVoting", () => {
  test("wechselt nur aus reveal in voting", () => {
    const s = start(3);
    expect(reduce(s, { type: "startVoting" })).toEqual(s);
    expect(toVoting(3).phase).toBe("voting");
  });
});

describe("Abstimmung", () => {
  test("Gruppe gewinnt, wenn die meisten den Imposter waehlen", () => {
    let s = toVoting(4);
    s = reduce(s, { type: "vote", playerId: "p1", targetId: "p0" });
    s = reduce(s, { type: "vote", playerId: "p2", targetId: "p0" });
    s = reduce(s, { type: "vote", playerId: "p3", targetId: "p0" });
    expect(s.phase).toBe("voting");
    s = reduce(s, { type: "vote", playerId: "p0", targetId: "p1" });
    expect(s.phase).toBe("result");
    expect(s.winner).toBe("group");
  });

  test("Gleichstand an der Spitze 2:2 -> Imposter gewinnt", () => {
    let s = toVoting(4);
    s = reduce(s, { type: "vote", playerId: "p0", targetId: "p1" });
    s = reduce(s, { type: "vote", playerId: "p1", targetId: "p0" });
    s = reduce(s, { type: "vote", playerId: "p2", targetId: "p1" });
    s = reduce(s, { type: "vote", playerId: "p3", targetId: "p0" });
    expect(s.phase).toBe("result");
    expect(s.winner).toBe("imposter");
  });

  test("Imposter gewinnt, wenn ein Unschuldiger die meisten Stimmen hat", () => {
    let s = toVoting(4);
    s = reduce(s, { type: "vote", playerId: "p0", targetId: "p1" });
    s = reduce(s, { type: "vote", playerId: "p2", targetId: "p1" });
    s = reduce(s, { type: "vote", playerId: "p3", targetId: "p1" });
    s = reduce(s, { type: "vote", playerId: "p1", targetId: "p2" });
    expect(s.winner).toBe("imposter");
  });

  test("Selbstwahl wird ignoriert", () => {
    const s = toVoting(3);
    expect(reduce(s, { type: "vote", playerId: "p1", targetId: "p1" })).toEqual(s);
  });

  test("Stimme fuer unbekanntes Ziel oder von Nicht-Spieler wird ignoriert", () => {
    const s = toVoting(3);
    expect(reduce(s, { type: "vote", playerId: "p1", targetId: "nix" })).toEqual(s);
    expect(reduce(s, { type: "vote", playerId: "nix", targetId: "p1" })).toEqual(s);
  });

  test("zweite Stimme desselben Spielers wird ignoriert", () => {
    let s = toVoting(3);
    s = reduce(s, { type: "vote", playerId: "p1", targetId: "p0" });
    expect(reduce(s, { type: "vote", playerId: "p1", targetId: "p2" })).toEqual(s);
  });

  test("Stimmen ausserhalb von voting werden ignoriert", () => {
    const s = answerAll(start(3)); // reveal
    expect(reduce(s, { type: "vote", playerId: "p1", targetId: "p0" })).toEqual(s);
  });

  test("nach dem Ergebnis aendert sich nichts mehr", () => {
    let s = toVoting(3);
    s = reduce(s, { type: "vote", playerId: "p0", targetId: "p1" });
    s = reduce(s, { type: "vote", playerId: "p1", targetId: "p0" });
    s = reduce(s, { type: "vote", playerId: "p2", targetId: "p0" });
    expect(s.phase).toBe("result");
    expect(reduce(s, { type: "vote", playerId: "p2", targetId: "p1" })).toEqual(s);
    expect(reduce(s, { type: "startVoting" })).toEqual(s);
  });
});
