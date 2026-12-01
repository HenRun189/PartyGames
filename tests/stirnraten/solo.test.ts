import { describe, expect, test } from "vitest";
import { COUNTDOWN_MS } from "@/games/stirnraten/engine";
import { createSolo, soloCorrectCount, soloDeadline, soloReduce, soloWord } from "@/games/stirnraten/solo";

const words = ["Schaf", "Kuh", "Hund", "Katze", "Pferd"];
const T0 = 1_000_000;
const START = T0 + COUNTDOWN_MS;
const fresh = (seconds: 30 | 60 | 90 = 30) => createSolo(seconds, words, () => 0);
function playing() {
  let s = soloReduce(fresh(), { type: "start" }, T0);
  s = soloReduce(s, { type: "timeUp" }, START);
  return s;
}

describe("Stirnraten solo (ein Handy, ohne Spieler)", () => {
  test("start: Countdown 3 s, danach laeuft die Rundenzeit", () => {
    let s = soloReduce(fresh(), { type: "start" }, T0);
    expect(s.phase).toBe("countdown");
    expect(soloDeadline(s)).toBe(START);
    expect(soloReduce(s, { type: "timeUp" }, START - 1)).toBe(s);
    s = soloReduce(s, { type: "timeUp" }, START);
    expect(s.phase).toBe("playing");
    expect(s.endsAt).toBe(START + 30_000);
    expect(soloWord(s)).toBe("Schaf");
  });

  test("richtig und weiter schalten das Wort weiter, nur einmal pro Wort", () => {
    let s = playing();
    s = soloReduce(s, { type: "correct", wordIndex: 0 }, START + 1);
    expect(soloWord(s)).toBe("Kuh");
    expect(soloReduce(s, { type: "correct", wordIndex: 0 }, START + 2)).toBe(s); // doppelt
    s = soloReduce(s, { type: "pass", wordIndex: 1 }, START + 3);
    expect(s.log).toEqual([
      { word: "Schaf", result: "correct" },
      { word: "Kuh", result: "pass" },
    ]);
    expect(soloCorrectCount(s)).toBe(1);
  });

  test("Zeitende beendet die Runde, danach wird nicht mehr gewertet", () => {
    let s = playing();
    expect(soloReduce(s, { type: "correct", wordIndex: 0 }, START + 30_000)).toBe(s);
    s = soloReduce(s, { type: "timeUp" }, START + 30_000);
    expect(s.phase).toBe("result");
    expect(soloWord(s)).toBeNull();
    expect(soloDeadline(s)).toBeNull();
  });

  test("Aktionen in der falschen Phase werden ignoriert", () => {
    const r = fresh();
    expect(soloReduce(r, { type: "correct", wordIndex: 0 }, T0)).toBe(r);
    expect(soloReduce(r, { type: "again" }, T0)).toBe(r);
    expect(soloReduce(r, { type: "timeUp" }, T0 + 9e6)).toBe(r);
    const p = playing();
    expect(soloReduce(p, { type: "start" }, START)).toBe(p);
  });

  test("alle Woerter aufgebraucht beendet die Runde frueher", () => {
    let s = { ...playing(), words: ["Schaf", "Kuh"] };
    s = soloReduce(s, { type: "pass", wordIndex: 0 }, START + 1);
    s = soloReduce(s, { type: "pass", wordIndex: 1 }, START + 2);
    expect(s.phase).toBe("result");
  });

  test("again: neue Runde mit neuen Woertern, Stapel wird bei Bedarf aufgefuellt", () => {
    let s = playing();
    const first = soloWord(s);
    s = soloReduce(s, { type: "correct", wordIndex: 0 }, START + 1);
    s = soloReduce(s, { type: "timeUp" }, START + 30_000);
    s = soloReduce(s, { type: "again" }, START + 31_000);
    expect(s.phase).toBe("ready");
    expect(s.log).toEqual([]);
    s = soloReduce(s, { type: "start" }, START + 32_000);
    s = soloReduce(s, { type: "timeUp" }, START + 35_000);
    expect(soloWord(s)).not.toBe(first);
    // leergespielt -> naechste Runde hat trotzdem Woerter
    let e = playing();
    for (let i = 0; e.phase === "playing"; i++) e = soloReduce(e, { type: "pass", wordIndex: e.wordIndex }, START + 1 + i);
    e = soloReduce(e, { type: "again" }, START + 9000);
    e = soloReduce(e, { type: "start" }, START + 9001);
    e = soloReduce(e, { type: "timeUp" }, START + 12_001);
    expect(soloWord(e)).toEqual(expect.any(String));
  });

  test("eigene Rundenzeit gilt fuer Countdown-Ende und Zeitablauf", () => {
    let s = soloReduce(createSolo(45, words, () => 0), { type: "start" }, T0);
    s = soloReduce(s, { type: "timeUp" }, START);
    expect(s.endsAt).toBe(START + 45_000);
  });

  test("create lehnt eine leere Wortliste ab", () => {
    expect(() => createSolo(30, [], () => 0)).toThrow();
  });
});
