import { describe, expect, test } from "vitest";
import { COUNTDOWN_MS, createGame, deadline, reduce, viewFor, viewForLocal } from "@/games/stirnraten/engine";
import type { Options, State } from "@/games/stirnraten/types";

const players = [
  { id: "p0", name: "Anna" },
  { id: "p1", name: "Ben" },
  { id: "p2", name: "Cem" },
];
const words = ["Schaf", "Kuh", "Hund", "Katze", "Pferd", "Hase", "Fuchs", "Wolf", "Bär", "Eule"];
const opts: Options = { categoryIds: ["tiere"], seconds: 60, rounds: 1, difficulty: "normal" };
const rng0 = () => 0; // Reihenfolge = Eingabereihenfolge

const T0 = 1_000_000;
const START = T0 + COUNTDOWN_MS;
const fresh = (o: Partial<Options> = {}) => createGame(players, { ...opts, ...o }, words, rng0, T0);
/** Ratender p0 ist bereit, Countdown vorbei, Zeit läuft ab START. */
function playing(o: Partial<Options> = {}): State {
  let s = fresh(o);
  s = reduce(s, { type: "ready" }, "p0", T0);
  return reduce(s, { type: "timeUp" }, null, START);
}

describe("Start", () => {
  test("erster Zug wartet auf den Ratenden, Punkte stehen bei 0", () => {
    const s = fresh();
    expect(s.phase).toBe("ready");
    expect(s.order).toEqual(["p0", "p1", "p2"]);
    expect(s.scores).toEqual({ p0: 0, p1: 0, p2: 0 });
    expect(deadline(s)).toBeNull();
  });

  test("Durchgaenge wiederholen die Reihenfolge", () => {
    expect(fresh({ rounds: 2 }).order).toEqual(["p0", "p1", "p2", "p0", "p1", "p2"]);
  });

  test("ready startet den 3-Sekunden-Countdown, danach laeuft die Rundenzeit", () => {
    let s = reduce(fresh(), { type: "ready" }, "p0", T0);
    expect(s.phase).toBe("countdown");
    expect(s.startsAt).toBe(T0 + 3000);
    expect(deadline(s)).toBe(T0 + 3000);
    expect(reduce(s, { type: "timeUp" }, null, T0 + 2999)).toBe(s); // zu frueh
    s = reduce(s, { type: "timeUp" }, null, T0 + 3000);
    expect(s.phase).toBe("playing");
    expect(s.endsAt).toBe(T0 + 3000 + 60_000);
    expect(deadline(s)).toBe(s.endsAt);
  });

  test("Rundenzeit richtet sich nach den Optionen", () => {
    expect(playing({ seconds: 30 }).endsAt).toBe(START + 30_000);
  });

  test("eigene Rundenzeit (z. B. 45 s) wird verwendet", () => {
    expect(playing({ seconds: 45 }).endsAt).toBe(START + 45_000);
  });

  test("ready nur vom Ratenden", () => {
    const s = fresh();
    expect(reduce(s, { type: "ready" }, "p1", T0)).toBe(s);
    expect(reduce(s, { type: "ready" }, null, T0)).toBe(s);
  });
});

describe("Werten", () => {
  test("richtig zaehlt fuer den Ratenden und zeigt das naechste Wort", () => {
    let s = playing();
    expect(viewFor(s, "p1").word).toBe("Schaf");
    s = reduce(s, { type: "correct", wordIndex: 0 }, "p1", START + 1000);
    expect(s.scores.p0).toBe(1);
    expect(viewFor(s, "p1").word).toBe("Kuh");
    expect(s.log).toEqual([{ word: "Schaf", result: "correct" }]);
  });

  test("weiter gibt keinen Punkt", () => {
    const s = reduce(playing(), { type: "pass", wordIndex: 0 }, "p2", START + 1000);
    expect(s.scores.p0).toBe(0);
    expect(s.wordIndex).toBe(1);
    expect(s.log).toEqual([{ word: "Schaf", result: "pass" }]);
  });

  test("der Ratende kann nicht selbst werten", () => {
    const s = playing();
    expect(reduce(s, { type: "correct", wordIndex: 0 }, "p0", START + 1)).toBe(s);
    expect(reduce(s, { type: "pass", wordIndex: 0 }, "p0", START + 1)).toBe(s);
    expect(reduce(s, { type: "correct", wordIndex: 0 }, null, START + 1)).toBe(s);
  });

  test("doppeltes Tippen und zwei Wertende gleichzeitig zaehlen nur einmal", () => {
    let s = playing();
    s = reduce(s, { type: "correct", wordIndex: 0 }, "p1", START + 1);
    expect(reduce(s, { type: "correct", wordIndex: 0 }, "p1", START + 2)).toBe(s);
    expect(reduce(s, { type: "pass", wordIndex: 0 }, "p2", START + 2)).toBe(s);
    expect(s.scores.p0).toBe(1);
    expect(s.wordIndex).toBe(1);
  });

  test("falscher oder ungueltiger wordIndex wird ignoriert", () => {
    const s = playing();
    for (const wordIndex of [1, -1, 99, 0.5, NaN]) {
      expect(reduce(s, { type: "correct", wordIndex }, "p1", START + 1)).toBe(s);
    }
  });

  test("nach Ablauf der Zeit wird nichts mehr gewertet, auch vor dem timeUp", () => {
    const s = playing();
    expect(reduce(s, { type: "correct", wordIndex: 0 }, "p1", START + 60_000)).toBe(s);
  });

  test("Aktionen in der falschen Phase werden ignoriert", () => {
    const r = fresh();
    expect(reduce(r, { type: "correct", wordIndex: 0 }, "p1", T0)).toBe(r);
    expect(reduce(r, { type: "next" }, "p1", T0)).toBe(r);
    expect(reduce(r, { type: "timeUp" }, null, T0 + 999_999)).toBe(r);
    const p = playing();
    expect(reduce(p, { type: "ready" }, "p0", START)).toBe(p);
    expect(reduce(p, { type: "next" }, "p1", START)).toBe(p);
  });

  test("timeUp von einem Spieler wird ignoriert", () => {
    const s = playing();
    expect(reduce(s, { type: "timeUp" }, "p1", START + 999_999)).toBe(s);
  });

  test("kein Wort wiederholt sich, bevor alle Woerter einmal dran waren", () => {
    let s = playing();
    const seen: string[] = [];
    for (let i = 0; i < words.length; i++) {
      seen.push(viewFor(s, "p1").word!);
      s = reduce(s, { type: "pass", wordIndex: s.wordIndex }, "p1", START + 1 + i);
    }
    expect(new Set(seen).size).toBe(words.length);
  });

  test("der Stapel laeuft ueber das Zugende hinweg weiter", () => {
    let s = playing();
    s = reduce(s, { type: "correct", wordIndex: 0 }, "p1", START + 1);
    s = reduce(s, { type: "timeUp" }, null, START + 60_000);
    s = reduce(s, { type: "next" }, "p2", START + 61_000);
    s = reduce(s, { type: "ready" }, "p1", START + 62_000);
    s = reduce(s, { type: "timeUp" }, null, START + 65_000);
    expect(viewFor(s, "p0").word).toBe("Kuh");
  });
});

describe("Zugende", () => {
  test("timeUp beendet den Zug mit Liste", () => {
    let s = playing();
    s = reduce(s, { type: "correct", wordIndex: 0 }, "p1", START + 1);
    s = reduce(s, { type: "pass", wordIndex: 1 }, "p1", START + 2);
    s = reduce(s, { type: "timeUp" }, null, START + 60_000);
    expect(s.phase).toBe("turnEnd");
    expect(deadline(s)).toBeNull();
    expect(viewFor(s, "p0").log).toEqual([
      { word: "Schaf", result: "correct" },
      { word: "Kuh", result: "pass" },
    ]);
  });

  test("alle Woerter aufgebraucht beendet den Zug frueher", () => {
    let s: State = { ...playing(), words: ["Schaf", "Kuh"] };
    s = reduce(s, { type: "correct", wordIndex: 0 }, "p1", START + 1);
    expect(s.phase).toBe("playing");
    s = reduce(s, { type: "correct", wordIndex: 1 }, "p1", START + 2);
    expect(s.phase).toBe("turnEnd");
    expect(s.scores.p0).toBe(2);
  });

  test("ein leergespielter Stapel wird vor dem naechsten Zug aufgefuellt (kein Zug ohne Wort)", () => {
    let s = playing({ seconds: 90 });
    const total = s.words.length;
    for (let i = 0; i < total; i++) s = reduce(s, { type: "pass", wordIndex: s.wordIndex }, "p1", START + 1 + i);
    expect(s.phase).toBe("turnEnd"); // Stapel leer: Zug endet frueher
    s = reduce(s, { type: "next" }, "p1", START + 1000);
    s = reduce(s, { type: "ready" }, "p1", START + 2000);
    s = reduce(s, { type: "timeUp" }, null, START + 5000);
    expect(s.phase).toBe("playing");
    expect(viewFor(s, "p0").word).toEqual(expect.any(String));
    const w = viewFor(s, "p0").word;
    s = reduce(s, { type: "correct", wordIndex: s.wordIndex }, "p0", START + 5001);
    expect(s.scores.p1).toBe(1);
    expect(viewFor(s, "p0").word).not.toBe(w);
  });

  test("next geht zum naechsten Ratenden, Log ist leer", () => {
    let s = reduce(playing(), { type: "timeUp" }, null, START + 60_000);
    s = reduce(s, { type: "next" }, "p2", START + 61_000);
    expect(s.phase).toBe("ready");
    expect(viewFor(s, "p1").guesserId).toBe("p1");
    expect(s.log).toEqual([]);
    expect(s.startsAt).toBeNull();
    expect(s.endsAt).toBeNull();
  });

  test("nach dem letzten Zug folgt die Rangliste", () => {
    let s = fresh();
    for (let i = 0; i < 3; i++) {
      const base = T0 + i * 100_000;
      s = reduce(s, { type: "ready" }, `p${i}`, base);
      s = reduce(s, { type: "timeUp" }, null, base + 3000);
      if (i === 0) s = reduce(s, { type: "correct", wordIndex: s.wordIndex }, "p1", base + 4000);
      s = reduce(s, { type: "timeUp" }, null, base + 63_000);
      s = reduce(s, { type: "next" }, "p1", base + 64_000);
    }
    expect(s.phase).toBe("final");
    expect(viewFor(s, "p2").ranking).toEqual([
      { id: "p0", name: "Anna", score: 1, place: 1 },
      { id: "p1", name: "Ben", score: 0, place: 2 },
      { id: "p2", name: "Cem", score: 0, place: 2 },
    ]);
  });

  test("Gleichstand: geteilter Platz, der naechste Platz wird uebersprungen", () => {
    const s: State = { ...fresh(), phase: "final", scores: { p0: 3, p1: 3, p2: 1 } };
    expect(viewFor(s, "p0").ranking!.map((r) => r.place)).toEqual([1, 1, 3]);
  });

  test("im Finale wird nichts mehr akzeptiert", () => {
    const s: State = { ...fresh(), phase: "final" };
    expect(reduce(s, { type: "next" }, "p1", T0)).toBe(s);
    expect(reduce(s, { type: "ready" }, "p0", T0)).toBe(s);
  });
});

describe("Sicht", () => {
  test("der Ratende sieht das Wort nie, alle anderen schon", () => {
    const s = playing();
    const g = viewFor(s, "p0");
    expect(g.amGuesser).toBe(true);
    expect(g.word).toBeNull();
    expect(JSON.stringify(g)).not.toContain("Schaf");
    expect(JSON.stringify(g)).not.toContain("Kuh");
    expect(viewFor(s, "p1").word).toBe("Schaf");
    expect(viewFor(s, "p1").amGuesser).toBe(false);
    expect(viewFor(s, "p1").guesserName).toBe("Anna");
  });

  test("der Ratende sieht waehrend des Zuges kein Protokoll bisheriger Woerter", () => {
    const s = reduce(playing(), { type: "pass", wordIndex: 0 }, "p1", START + 1);
    expect(JSON.stringify(viewFor(s, "p0"))).not.toContain("Schaf");
    expect(viewFor(s, "p1").log).toEqual([]);
  });

  test("Wort erst waehrend der Spielzeit sichtbar", () => {
    expect(viewFor(fresh(), "p1").word).toBeNull();
    const c = reduce(fresh(), { type: "ready" }, "p0", T0);
    expect(viewFor(c, "p1").word).toBeNull();
    expect(viewFor(c, "p1").startsAt).toBe(T0 + 3000);
  });

  test("Ein-Handy-Sicht zeigt das Wort auch dem Ratenden", () => {
    expect(viewForLocal(playing()).word).toBe("Schaf");
  });

  test("Zugzaehler und Durchgang", () => {
    const s = { ...fresh({ rounds: 2 }), turn: 4 };
    const v = viewFor(s, "p0");
    expect(v.totalTurns).toBe(6);
    expect(v.round).toBe(2);
    expect(v.guesserId).toBe("p1");
  });
});

describe("Robustheit", () => {
  test("Spieler-ID wie __proto__ bricht Punkte und Sicht nicht", () => {
    const ps = [
      { id: "__proto__", name: "Anna" },
      { id: "constructor", name: "Ben" },
    ];
    let s = createGame(ps, opts, words, rng0, T0);
    s = reduce(s, { type: "ready" }, "__proto__", T0);
    s = reduce(s, { type: "timeUp" }, null, START);
    s = reduce(s, { type: "correct", wordIndex: 0 }, "constructor", START + 1);
    expect(Object.hasOwn(s.scores, "__proto__")).toBe(true);
    expect(s.scores["__proto__"]).toBe(1);
    expect(Object.hasOwn(viewFor(s, "constructor").scores, "__proto__")).toBe(true);
  });

  test("create lehnt zu wenige Spieler, doppelte IDs und leere Wortlisten ab", () => {
    expect(() => createGame([players[0]], opts, words, rng0, T0)).toThrow();
    expect(() => createGame([players[0], { ...players[1], id: "p0" }], opts, words, rng0, T0)).toThrow();
    expect(() => createGame(players, opts, [], rng0, T0)).toThrow();
  });

  test("Zufall mischt die Reihenfolge, ohne Spieler zu verlieren", () => {
    let i = 0;
    const rng = () => [0.9, 0.1, 0.5, 0.3, 0.7][i++ % 5];
    const s = createGame(players, opts, words, rng, T0);
    expect([...s.order].sort()).toEqual(["p0", "p1", "p2"]);
    expect(new Set(s.words.slice(0, words.length))).toEqual(new Set(words));
  });
});
