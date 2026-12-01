import { describe, expect, test } from "vitest";
import { createGame, reduce, viewFor } from "@/games/betbuddy/engine";
import { betbuddyModule, parseBetbuddyAction } from "@/games/betbuddy/module";
import type { State } from "@/games/betbuddy/types";

const mk = (n: number) => Array.from({ length: n }, (_, i) => ({ id: `p${i}`, name: `S${i}` }));
const start = (n = 4, rounds: 5 | 8 | 10 = 5): State => createGame(mk(n), { rounds }, () => 0);
// Team 1 = p0,p1; Team 2 = p2,p3; Team 3 = p4,p5

describe("BetBuddy: Start", () => {
  test("Teams sind Paare in Beitrittsreihenfolge, ungerade oder zu wenige Spieler werden abgelehnt", () => {
    const s = start(6);
    expect(s.teams.map((t) => t.members)).toEqual([["p0", "p1"], ["p2", "p3"], ["p4", "p5"]]);
    expect(() => createGame(mk(5), { rounds: 5 }, () => 0)).toThrow();
    expect(() => createGame(mk(2), { rounds: 5 }, () => 0)).toThrow();
    expect(s.questions).toHaveLength(5);
  });
});

describe("BetBuddy: Bieten", () => {
  test("nur das Team am Zug darf bieten, die erste Runde verlangt ein Gebot (kein Passen)", () => {
    const s = start();
    expect(reduce(s, { type: "bid", amount: 3 }, "p2")).toBe(s); // falsches Team
    expect(reduce(s, { type: "pass" }, "p0")).toBe(s); // Eröffnung muss bieten
    const b = reduce(s, { type: "bid", amount: 3 }, "p0");
    expect(b).toMatchObject({ bid: 3, bidderTeamId: "t0", bidderId: "p0", turn: 1, phase: "bidding" });
  });

  test("Überbieten nur mit höherer Zahl (1–99), Passen beendet das Bieten", () => {
    let s = reduce(start(), { type: "bid", amount: 5 }, "p0");
    expect(reduce(s, { type: "bid", amount: 5 }, "p2")).toBe(s);
    expect(reduce(s, { type: "bid", amount: 100 }, "p2")).toBe(s);
    s = reduce(s, { type: "bid", amount: 6 }, "p2");
    expect(s.bidderTeamId).toBe("t1");
    s = reduce(s, { type: "pass" }, "p0");
    expect(s.phase).toBe("challenge");
    expect(s.bid).toBe(6);
  });

  test("drei Teams: wer passt, ist raus; Bieten endet, wenn nur der Höchstbietende übrig ist", () => {
    let s = start(6);
    s = reduce(s, { type: "bid", amount: 2 }, "p0");
    s = reduce(s, { type: "pass" }, "p2"); // Team 2 raus
    expect(s.phase).toBe("bidding");
    expect(s.turn).toBe(2);
    s = reduce(s, { type: "bid", amount: 4 }, "p4");
    expect(s.turn).toBe(0); // Team 2 ist raus, Team 1 darf wieder
    s = reduce(s, { type: "pass" }, "p1");
    expect(s.phase).toBe("challenge");
    expect(s.bidderTeamId).toBe("t2");
  });
});

describe("BetBuddy: Beweisen", () => {
  const challenged = () => {
    let s = reduce(start(), { type: "bid", amount: 2 }, "p0");
    s = reduce(s, { type: "pass" }, "p2");
    return s;
  };

  test("Glauben: Bieter-Team bekommt den Punkt; das Bieter-Team darf nicht selbst entscheiden", () => {
    const s = challenged();
    expect(reduce(s, { type: "accept" }, "p0")).toBe(s);
    const r = reduce(s, { type: "accept" }, "p3");
    expect(r.phase).toBe("result");
    expect(r.scores).toEqual({ t0: 1, t1: 0 });
  });

  test("Beweisen: der Partner des Bieters zählt herunter, bei 0 gewinnt das Bieter-Team", () => {
    let s = reduce(challenged(), { type: "prove" }, "p2");
    expect(s).toMatchObject({ phase: "perform", performerId: "p1", remaining: 2, challengerTeamId: "t1" });
    expect(reduce(s, { type: "count" }, "p0")).toBe(s); // nur der Partner
    s = reduce(s, { type: "count" }, "p1");
    expect(s.remaining).toBe(1);
    s = reduce(s, { type: "count" }, "p1");
    expect(s).toMatchObject({ phase: "result", remaining: 0, outcome: { winnerTeamId: "t0", reason: "done" } });
    expect(s.scores.t0).toBe(1);
  });

  test("Aufgeben: das herausfordernde Team bekommt den Punkt", () => {
    let s = reduce(challenged(), { type: "prove" }, "p3");
    expect(reduce(s, { type: "giveUp" }, "p2")).toBe(s); // nur das Bieter-Team gibt auf
    s = reduce(s, { type: "giveUp" }, "p1");
    expect(s.outcome).toEqual({ winnerTeamId: "t1", reason: "gaveUp" });
    expect(s.scores).toEqual({ t0: 0, t1: 1 });
  });
});

describe("BetBuddy: Ablauf und Ein-Handy", () => {
  test("nächste Frage wechselt das Eröffnungsteam, nach der letzten kommt die Rangliste", () => {
    let s = start(4, 5);
    for (let i = 0; i < 5; i++) {
      s = reduce(s, { type: "bid", amount: 1 }, s.teams[s.turn].members[0]);
      s = reduce(s, { type: "pass" }, s.teams[s.turn].members[0]);
      s = reduce(s, { type: "accept" }, null);
      expect(s.phase).toBe("result");
      s = reduce(s, { type: "next" }, null);
      if (i < 4) expect(s.turn).toBe((i + 1) % 2);
    }
    expect(s.phase).toBe("final");
    expect(viewFor(s, null).winners).toHaveLength(1);
  });

  test("ohne Spieler-ID (ein Handy) darf jeder alles; Fremde online werden ignoriert", () => {
    let s = start();
    expect(reduce(s, { type: "bid", amount: 2 }, "fremd")).toBe(s);
    s = reduce(s, { type: "bid", amount: 2 }, null);
    expect(s.bid).toBe(2);
    expect(viewFor(s, null).myTeamId).toBeNull();
    expect(viewFor(s, "p3").myTeamId).toBe("t1");
  });

  test("parseAction akzeptiert nur bekannte Aktionen und ganze Gebote 1–99", () => {
    expect(parseBetbuddyAction({ type: "bid", amount: 7 })).toEqual({ type: "bid", amount: 7 });
    expect(parseBetbuddyAction({ type: "bid", amount: 0 })).toBeNull();
    expect(parseBetbuddyAction({ type: "bid", amount: 1.5 })).toBeNull();
    expect(parseBetbuddyAction({ type: "bid", amount: "7" })).toBeNull();
    expect(parseBetbuddyAction({ type: "timeUp" })).toBeNull();
    expect(betbuddyModule.parseOptions({ rounds: 8 })).toEqual({ rounds: 8 });
    expect(betbuddyModule.parseOptions({ rounds: 7 })).toBeNull();
  });
});
