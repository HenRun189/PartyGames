import { describe, expect, test } from "vitest";
import { ZONES, createGame, pointsFor, reduce, viewFor } from "@/games/mindmatch/engine";
import { mindmatchModule } from "@/games/mindmatch/module";
import type { State } from "@/games/mindmatch/types";

const mk = (n: number) => Array.from({ length: n }, (_, i) => ({ id: `p${i}`, name: `S${i}` }));
const start = (n = 3): State => createGame(mk(n), { rounds: 5 }, () => 0.5);

describe("MindMatch: Punkte", () => {
  test("Mitte 4, daneben 3, außen 2, sonst 0 – nach beiden Seiten gleich", () => {
    expect(pointsFor(50, 50)).toBe(4);
    expect(pointsFor(50, 54)).toBe(4);
    expect(pointsFor(50, 46)).toBe(4);
    expect(pointsFor(50, 55)).toBe(3);
    expect(pointsFor(50, 40)).toBe(3);
    expect(pointsFor(50, 62)).toBe(2);
    expect(pointsFor(50, 34)).toBe(2);
    expect(pointsFor(50, 67)).toBe(0);
    expect(ZONES.map((z) => z.points)).toEqual([4, 3, 2]);
  });
});

describe("MindMatch: Ablauf", () => {
  test("Ziel liegt immer innerhalb 6–94, so dass alle Zonen auf die Skala passen", () => {
    for (const r of [0, 0.999, 0.5]) {
      const s = createGame(mk(3), { rounds: 10 }, () => r);
      expect(Math.min(...s.targets)).toBeGreaterThanOrEqual(6);
      expect(Math.max(...s.targets)).toBeLessThanOrEqual(94);
    }
  });

  test("nur der Geber sieht das Ziel vor dem Auflösen; ein Handy (null) sieht es immer", () => {
    const s = start();
    expect(viewFor(s, "p0").target).toBe(s.targets[0]);
    expect(viewFor(s, "p1").target).toBeNull();
    expect(JSON.stringify(viewFor(s, "p1"))).not.toContain(`"target":${s.targets[0]}`);
    expect(viewFor(s, null).target).toBe(s.targets[0]);
  });

  test("Hinweis gegeben (nur Geber), dann raten alle anderen genau einmal; danach liegt alles offen", () => {
    let s = start();
    expect(reduce(s, { type: "ready" }, "p1")).toBe(s);
    s = reduce(s, { type: "ready" }, "p0");
    expect(s.phase).toBe("guess");
    expect(reduce(s, { type: "guess", value: 50 }, "p0")).toBe(s); // Geber rät nicht
    expect(reduce(s, { type: "guess", value: 101 }, "p1")).toBe(s);
    const t = s.targets[0];
    s = reduce(s, { type: "guess", value: t }, "p1");
    expect(s.phase).toBe("guess");
    expect(reduce(s, { type: "guess", value: 0 }, "p1")).toBe(s); // nur einmal
    s = reduce(s, { type: "guess", value: Math.min(100, t + 40) }, "p2");
    expect(s.phase).toBe("reveal");
    expect(s.last).toMatchObject({ target: t, points: { p1: 4, p2: 0 }, giverPoints: 2 });
    expect(s.scores).toEqual({ p0: 2, p1: 4, p2: 0 });
    expect(s.teamScore).toBe(2);
    expect(viewFor(s, "p2").target).toBe(t);
  });

  test("nächste Runde: Geber wechselt reihum, am Ende kommt die Rangliste", () => {
    let s = start(2);
    for (let r = 0; r < 5; r++) {
      expect(s.giverId).toBe(`p${r % 2}`);
      s = reduce(s, { type: "ready" }, s.giverId);
      s = reduce(s, { type: "guess", value: 50 }, null); // ein Handy: Gruppe rät für alle
      expect(s.phase).toBe("reveal");
      s = reduce(s, { type: "next" }, null);
    }
    expect(s.phase).toBe("final");
  });

  test("Fremde, falsche Phase und parseAction", () => {
    const s = start();
    expect(reduce(s, { type: "ready" }, "fremd")).toBe(s);
    expect(reduce(s, { type: "next" }, "p0")).toBe(s);
    expect(mindmatchModule.parseAction({ type: "guess", value: 30 })).toEqual({ type: "guess", value: 30 });
    expect(mindmatchModule.parseAction({ type: "guess", value: 30.5 })).toBeNull();
    expect(mindmatchModule.parseAction({ type: "guess", value: -1 })).toBeNull();
    expect(mindmatchModule.parseAction({ type: "timeUp" })).toBeNull();
    expect(mindmatchModule.parseOptions({ rounds: 8 })).toEqual({ rounds: 8 });
    expect(mindmatchModule.parseOptions({ rounds: 7 })).toBeNull();
  });
});
