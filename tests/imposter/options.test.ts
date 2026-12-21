import { describe, expect, test } from "vitest";
import { DEFAULT_IMPOSTER_OPTIONS, imposterModule } from "@/games/imposter/module";
import { DECIDE_MS, MAX_ROUNDS, TURN_MS, createGame, reduce } from "@/games/imposter/engine";
import type { Action, GameState, Player } from "@/games/imposter/types";
import { viewFor } from "@/games/imposter/view";

const qPair = { main: "HAUPTFRAGE?", imposter: "IMPOSTERFRAGE?" };
const wPair = { main: "Stuhl", imposter: "" };
const players: Player[] = [
  { id: "p0", name: "Anna" },
  { id: "p1", name: "Ben" },
  { id: "p2", name: "Cem" },
  { id: "p3", name: "Dora" },
];
const T = 1_000_000;

/** rng 0 => p0 ist Imposter und (Wort online) Startspieler. */
const local = (pair = wPair, roundTimer: number | null = null) =>
  createGame(players, pair, () => 0, { flow: "local", roundTimer }, T);
const online = (pair = qPair, roundTimer: number | null = null, rng: () => number = () => 0) =>
  createGame(players, pair, rng, { flow: "online", roundTimer }, T);

describe("Ein Handy: Rollen reihum, dann Abstimmung in echt", () => {
  test("Start mit Rollenverteilung, danach laeuft die Runde (ohne Timer ohne Frist)", () => {
    let s = local();
    expect(s.phase).toBe("dealing");
    expect(s.deadline).toBeNull();
    s = reduce(s, { type: "startRound" }, T);
    expect(s.phase).toBe("round");
    expect(s.deadline).toBeNull();
  });

  test("mit Rundentimer startet die Frist erst nach der Rollenverteilung", () => {
    let s = local(wPair, 90);
    expect(s.deadline).toBeNull();
    s = reduce(s, { type: "startRound" }, T + 5000);
    expect(s.deadline).toBe(T + 5000 + 90_000);
  });

  test("Zeit um aendert auf einem Handy nichts: nur die Oberflaeche zeigt es an", () => {
    const s = reduce(local(wPair, 30), { type: "startRound" }, T);
    expect(reduce(s, { type: "timeUp" }, T + 30_000)).toBe(s);
  });

  test("Fragen: alle tippen ihre Antwort in der Rollenverteilung, danach liegen alle offen (reveal)", () => {
    let s = local(qPair);
    expect(reduce(s, { type: "startRound" }, T)).toBe(s); // bei Fragen gibt es keine stille Runde
    for (const p of players) s = reduce(s, { type: "answer", playerId: p.id, text: `A-${p.id}` }, T);
    expect(s.phase).toBe("reveal");
    expect(viewFor(s, "p0").groupQuestion).toBe("HAUPTFRAGE?");
    expect(viewFor(s, "p0").answers).toEqual({ p0: "A-p0", p1: "A-p1", p2: "A-p2", p3: "A-p3" });
    expect(reduce(s, { type: "startVoting" }, T).phase).toBe("voting");
  });

  test("Fragen ein Handy mit Rundentimer: Frist beginnt, wenn alle geantwortet haben", () => {
    let s = local(qPair, 60);
    for (const p of players) s = reduce(s, { type: "answer", playerId: p.id, text: "x" }, T + 7000);
    expect(s.deadline).toBe(T + 7000 + 60_000);
  });

  test("Wörter ein Handy: Antworten werden nicht angenommen, ein Startspieler steht fest", () => {
    const s = local(wPair);
    expect(reduce(s, { type: "answer", playerId: "p1", text: "x" }, T)).toBe(s);
    expect(s.order[0]).toBe("p0"); // rng 0
    const other = createGame(players, wPair, () => 0.99, { flow: "local" }, T);
    expect(other.order[0]).toBe("p3");
  });

  test("Abstimmen ist erst in der Runde moeglich und fuehrt zur Abstimmung in echt", () => {
    const s = local();
    expect(reduce(s, { type: "startVoting" }, T)).toBe(s); // noch in der Rollenverteilung
    let r = reduce(s, { type: "startRound" }, T);
    r = reduce(r, { type: "startVoting" }, T);
    expect(r.phase).toBe("voting");
  });

  test("accuse: Imposter getroffen -> Gruppe gewinnt, sonst Imposter", () => {
    const voting = reduce(reduce(local(), { type: "startRound" }, T), { type: "startVoting" }, T);
    const hit = reduce(voting, { type: "accuse", targetId: "p0" }, T);
    expect(hit.phase).toBe("result");
    expect(hit.winner).toBe("group");
    expect(hit.accusedId).toBe("p0");
    expect(reduce(voting, { type: "accuse", targetId: "p2" }, T).winner).toBe("imposter");
    expect(reduce(voting, { type: "accuse", targetId: "nix" }, T)).toBe(voting);
  });

  test("einzelne Stimmen per App zaehlen lokal nicht", () => {
    const voting = reduce(reduce(local(), { type: "startRound" }, T), { type: "startVoting" }, T);
    expect(reduce(voting, { type: "vote", playerId: "p1", targetId: "p0" }, T)).toBe(voting);
  });

  test("accuse ausserhalb der Abstimmung und nach dem Ergebnis wird ignoriert", () => {
    const s = local();
    expect(reduce(s, { type: "accuse", targetId: "p0" }, T)).toBe(s);
    const voting = reduce(reduce(s, { type: "startRound" }, T), { type: "startVoting" }, T);
    const done = reduce(voting, { type: "accuse", targetId: "p0" }, T);
    expect(reduce(done, { type: "accuse", targetId: "p1" }, T)).toBe(done);
  });

  test("Sichten: jeder sieht nur seine Rolle, das Ergebnis zeigt beide Fragen", () => {
    const s = local(qPair);
    expect(viewFor(s, "p0").myQuestion).toBe("IMPOSTERFRAGE?");
    expect(viewFor(s, "p1").myQuestion).toBe("HAUPTFRAGE?");
    expect(JSON.stringify(viewFor(s, "p1"))).not.toContain("IMPOSTERFRAGE");
    const answered = players.reduce((st, p) => reduce(st, { type: "answer", playerId: p.id, text: "x" }, T), s);
    const done = reduce(reduce(answered, { type: "startVoting" }, T), { type: "accuse", targetId: "p1" }, T);
    const v = viewFor(done, "p2");
    expect(v.flow).toBe("local");
    expect(v.result).toMatchObject({ pair: qPair, accusedId: "p1", winner: "imposter" });
  });

  test("Wort-Modus lokal: gleiche Phasen, Imposter bekommt leeren Text und Tipp", () => {
    const s = createGame(players, wPair, () => 0, { flow: "local", hint: "Moebel" }, T);
    expect(s.phase).toBe("dealing");
    expect(viewFor(s, "p0")).toMatchObject({ mode: "word", myQuestion: "", myHint: "Moebel" });
    expect(viewFor(s, "p1")).toMatchObject({ myQuestion: "Stuhl", myHint: "" });
  });
});

describe("Online, Fragen: Antworten, dann Frage der Gruppe sichtbar", () => {
  const answerAll = (s: GameState, now = T) =>
    s.players.reduce((st, p) => reduce(st, { type: "answer", playerId: p.id, text: `A-${p.name}` }, now), s);

  test("die echte Frage ist erst ab dem Aufdecken in der Sicht, auch beim Imposter", () => {
    const s = online();
    expect(viewFor(s, "p1").groupQuestion).toBeNull();
    expect(JSON.stringify(viewFor(s, "p0"))).not.toContain("HAUPTFRAGE");
    const r = answerAll(s);
    expect(r.phase).toBe("reveal");
    for (const id of ["p0", "p1", "p3"]) expect(viewFor(r, id).groupQuestion).toBe("HAUPTFRAGE?");
  });

  test("ohne Timer gibt es keine Frist, mit Timer startet sie beim Aufdecken", () => {
    expect(answerAll(online()).deadline).toBeNull();
    const r = answerAll(online(qPair, 120), T + 7000);
    expect(r.deadline).toBe(T + 7000 + 120_000);
    expect(viewFor(r, "p1").deadline).toBe(T + 7000 + 120_000);
  });

  test("Timer ab: zu fruehes timeUp ignoriert, danach beginnt die Abstimmung (in der App)", () => {
    const r = answerAll(online(qPair, 60), T);
    expect(reduce(r, { type: "timeUp" }, T + 59_999)).toBe(r);
    const v = reduce(r, { type: "timeUp" }, T + 60_000);
    expect(v.phase).toBe("voting");
    expect(v.deadline).toBeNull();
    expect(reduce(v, { type: "vote", playerId: "p1", targetId: "p0" }, T + 61_000).votes).toEqual({ p1: "p0" });
  });

  test("accuse gibt es online nicht", () => {
    const v = reduce(answerAll(online()), { type: "startVoting" }, T);
    expect(reduce(v, { type: "accuse", targetId: "p0" }, T)).toBe(v);
  });

  test("timeUp ausserhalb einer Frist aendert nichts (answering ohne Frist)", () => {
    const s = online();
    expect(reduce(s, { type: "timeUp" }, T + 9e9)).toBe(s);
  });
});

describe("Online, Woerter: reihum Hinweise", () => {
  const clue = (s: GameState, id: string, text: string, now = T) => reduce(s, { type: "clue", playerId: id, text }, now);
  /** Alle vier geben der Reihe nach ein Wort (w0..w3 mit Praefix) – Reihenfolge laut `order`. */
  const playRound = (s: GameState, prefix: string, now = T) =>
    s.order.reduce((st, id, i) => clue(st, id, `${prefix}${i}`, now), s);

  test("zufaelliger Startspieler, dann reihum; Imposter bleibt unabhaengig davon", () => {
    // 1. rng-Aufruf waehlt den Imposter (p0), der 2. den Startspieler: floor(0.6*4)=2 => p2
    const seq = [0, 0.6];
    let i = 0;
    const s = online(wPair, null, () => seq[i++ % 2]);
    expect(s.imposterId).toBe("p0");
    expect(s.order).toEqual(["p2", "p3", "p0", "p1"]);
    expect(s.phase).toBe("clues");
    expect(viewFor(s, "p1").currentId).toBe("p2");
    expect(s.deadline).toBe(T + TURN_MS);
  });

  test("nur wer dran ist darf ein Hinweiswort geben, alle sehen die Liste live", () => {
    let s = online(wPair);
    expect(clue(s, "p1", "Bein")).toBe(s); // nicht dran
    s = clue(s, "p0", "Bein");
    expect(viewFor(s, "p3").clues).toEqual([{ playerId: "p0", round: 1, text: "Bein" }]);
    expect(viewFor(s, "p3").currentId).toBe("p1");
    expect(s.deadline).toBe(T + TURN_MS);
  });

  test("leere, doppelte (ohne Gross-/Kleinschreibung) und ueberlange Woerter", () => {
    let s = online(wPair);
    expect(clue(s, "p0", "   ")).toBe(s);
    s = clue(s, "p0", "  Bein  ");
    expect(clue(s, "p1", "bein")).toBe(s); // doppelt: niemand rueckt vor
    expect(s.turn).toBe(1);
    s = clue(s, "p1", "x".repeat(200));
    expect(s.clues[1].text).toHaveLength(40);
  });

  test("uebersprungene Zuege blockieren kein Wort", () => {
    let s = reduce(online(wPair), { type: "skipTurn" }, T);
    expect(s.clues).toEqual([{ playerId: "p0", round: 1, text: "" }]);
    s = clue(s, "p1", "");
    expect(s.turn).toBe(1); // leer ist ungueltig
    s = clue(s, "p1", "Bein");
    expect(s.turn).toBe(2);
  });

  test("Zug-Zeit abgelaufen: Spieler wird uebersprungen, naechste Frist laeuft, nie ewig haengen", () => {
    let s = online(wPair);
    expect(reduce(s, { type: "timeUp" }, T + TURN_MS - 1)).toBe(s);
    s = reduce(s, { type: "timeUp" }, T + TURN_MS);
    expect(s.clues).toEqual([{ playerId: "p0", round: 1, text: "" }]);
    expect(s.turn).toBe(1);
    expect(s.deadline).toBe(T + 2 * TURN_MS);
    // ein zweites, verspaetetes timeUp mit gleicher Zeit ueberspringt nicht gleich noch jemanden
    expect(reduce(s, { type: "timeUp" }, T + TURN_MS)).toBe(s);
  });

  test("eine ganze Runde ohne Timer fuehrt zur Entscheidung mit Frist", () => {
    const s = playRound(online(wPair), "w", T);
    expect(s.phase).toBe("decide");
    expect(s.deadline).toBe(T + DECIDE_MS);
    expect(viewFor(s, "p1").clues).toHaveLength(4);
  });

  test("mit Rundentimer: erst Diskussion mit Frist, nach Ablauf (oder endTalk) die Entscheidung", () => {
    const s = playRound(online(wPair, 90), "w", T);
    expect(s.phase).toBe("talk");
    expect(s.deadline).toBe(T + 90_000);
    expect(reduce(s, { type: "timeUp" }, T + 89_999)).toBe(s);
    const d = reduce(s, { type: "timeUp" }, T + 90_000);
    expect(d.phase).toBe("decide");
    expect(d.deadline).toBe(T + 90_000 + DECIDE_MS);
    expect(reduce(s, { type: "endTalk" }, T + 1000).phase).toBe("decide");
    expect(reduce(d, { type: "endTalk" }, T)).toBe(d);
  });

  const decideAll = (s: GameState, choices: Array<"more" | "vote">, now = T) =>
    s.players.reduce((st, p, i) => reduce(st, { type: "decide", playerId: p.id, choice: choices[i] }, now), s);

  test("einfache Mehrheit fuer 'Noch eine Runde': gleiche Reihenfolge, Woerter bleiben stehen", () => {
    const s = playRound(online(wPair), "a", T);
    const next = decideAll(s, ["more", "more", "more", "vote"], T + 5000);
    expect(next.phase).toBe("clues");
    expect(next.round).toBe(2);
    expect(next.order).toEqual(s.order);
    expect(next.turn).toBe(0);
    expect(next.deadline).toBe(T + 5000 + TURN_MS);
    const done = playRound(next, "b", T + 6000);
    expect(viewFor(done, "p1").clues.map((c) => c.round)).toEqual([1, 1, 1, 1, 2, 2, 2, 2]);
  });

  test("Gleichstand und Mehrheit fuer 'Jetzt abstimmen' fuehren zur Abstimmung", () => {
    const s = playRound(online(wPair), "a", T);
    expect(decideAll(s, ["more", "more", "vote", "vote"]).phase).toBe("voting");
    expect(decideAll(s, ["vote", "vote", "vote", "more"]).phase).toBe("voting");
  });

  test("Entscheidung: nur einmal pro Spieler, nur gueltige, Wahl bleibt geheim", () => {
    let s = playRound(online(wPair), "a", T);
    s = reduce(s, { type: "decide", playerId: "p1", choice: "more" }, T);
    expect(reduce(s, { type: "decide", playerId: "p1", choice: "vote" }, T)).toBe(s);
    expect(reduce(s, { type: "decide", playerId: "fremd", choice: "vote" }, T)).toBe(s);
    expect(reduce(s, { type: "decide", playerId: "p2", choice: "egal" as never }, T)).toBe(s);
    const v = viewFor(s, "p3");
    expect(v.decidedIds).toEqual(["p1"]);
    expect(JSON.stringify(v)).not.toContain('"more"');
  });

  test("Entscheidung: Zeit um mit leerer Auswahl -> Abstimmung; mit Teil-Stimmen zaehlen nur die abgegebenen", () => {
    const s = playRound(online(wPair), "a", T);
    expect(reduce(s, { type: "timeUp" }, T + DECIDE_MS).phase).toBe("voting"); // niemand hat gewaehlt
    let m = reduce(s, { type: "decide", playerId: "p1", choice: "more" }, T);
    m = reduce(m, { type: "timeUp" }, T + DECIDE_MS);
    expect(m.phase).toBe("clues"); // 1 : 0 fuer 'Noch eine Runde'
    expect(m.round).toBe(2);
  });

  test(`nach ${MAX_ROUNDS} Runden folgt automatisch die Abstimmung (mit Timer nach der Diskussion)`, () => {
    let s = online(wPair);
    for (let r = 1; r < MAX_ROUNDS; r++) {
      s = playRound(s, `r${r}-`, T);
      expect(s.phase).toBe("decide");
      s = decideAll(s, ["more", "more", "more", "more"], T);
      expect(s.round).toBe(r + 1);
    }
    s = playRound(s, "last-", T);
    expect(s.phase).toBe("voting");

    let t = online(wPair, 30);
    for (let r = 1; r < MAX_ROUNDS; r++) {
      t = playRound(t, `r${r}-`, T);
      t = reduce(t, { type: "endTalk" }, T);
      t = decideAll(t, ["more", "more", "more", "more"], T);
    }
    t = playRound(t, "last-", T);
    expect(t.phase).toBe("talk");
    expect(reduce(t, { type: "timeUp" }, T + 30_000).phase).toBe("voting");
  });

  test("danach geheime Abstimmung in der App bis zum Ergebnis", () => {
    let s = playRound(online(wPair), "a", T);
    s = decideAll(s, ["vote", "vote", "vote", "vote"]);
    expect(s.phase).toBe("voting");
    for (const p of s.players) {
      s = reduce(s, { type: "vote", playerId: p.id, targetId: p.id === "p0" ? "p1" : "p0" }, T);
    }
    expect(s.phase).toBe("result");
    expect(s.winner).toBe("group");
    expect(viewFor(s, "p1").result?.pair).toEqual(wPair);
  });

  test("Spieler-IDs wie __proto__ oder constructor stoeren Hinweise, Entscheidung und Abstimmung nicht", () => {
    const ps: Player[] = [
      { id: "__proto__", name: "A" },
      { id: "constructor", name: "B" },
      { id: "toString", name: "C" },
    ];
    let s = createGame(ps, wPair, () => 0, { flow: "online" }, T);
    for (const p of s.order) s = reduce(s, { type: "clue", playerId: p, text: `w-${p}` }, T);
    for (const p of ps) s = reduce(s, { type: "decide", playerId: p.id, choice: "vote" }, T);
    expect(s.phase).toBe("voting");
    for (const p of ps) s = reduce(s, { type: "vote", playerId: p.id, targetId: p.id === "__proto__" ? "constructor" : "__proto__" }, T);
    expect(s.winner).toBe("group");
  });

  test("Aktionen der falschen Phase werden ignoriert", () => {
    const s = online(wPair);
    const actions: Action[] = [
      { type: "answer", playerId: "p0", text: "x" },
      { type: "startRound" },
      { type: "startVoting" },
      { type: "endTalk" },
      { type: "decide", playerId: "p0", choice: "more" },
      { type: "vote", playerId: "p1", targetId: "p0" },
    ];
    for (const a of actions) expect(reduce(s, a, T), a.type).toBe(s);
  });
});

describe("Module: Optionen und Aktionen", () => {
  const m = imposterModule;

  test("Standard: tipp an, Timer aus", () => {
    expect(DEFAULT_IMPOSTER_OPTIONS.hint).toBe(true);
    expect(DEFAULT_IMPOSTER_OPTIONS.roundTimer).toBeNull();
    expect(m.parseOptions(undefined)).toEqual(DEFAULT_IMPOSTER_OPTIONS);
    expect(m.parseOptions({})).toEqual(DEFAULT_IMPOSTER_OPTIONS);
    expect(Object.keys(DEFAULT_IMPOSTER_OPTIONS)).not.toContain("votingMode");
  });

  test("Rundentimer: aus, 10 bis 600 ganze Sekunden", () => {
    expect(m.parseOptions({ roundTimer: null })?.roundTimer).toBeNull();
    expect(m.parseOptions({ roundTimer: 10 })?.roundTimer).toBe(10);
    expect(m.parseOptions({ roundTimer: 600 })?.roundTimer).toBe(600);
    for (const bad of [9, 601, 0, -5, 12.5, "60", NaN, Infinity, true]) {
      expect(m.parseOptions({ roundTimer: bad }), String(bad)).toBeNull();
    }
  });

  test("alte votingMode-Angaben werden einfach ignoriert", () => {
    expect(m.parseOptions({ votingMode: "real" })).toEqual(DEFAULT_IMPOSTER_OPTIONS);
  });

  test("Aktionen: neue gueltig, timeUp/accuse/Muell nicht", () => {
    expect(m.parseAction({ type: "clue", text: "Bein" })).toEqual({ type: "clue", text: "Bein" });
    expect(m.parseAction({ type: "decide", choice: "more" })).toEqual({ type: "decide", choice: "more" });
    expect(m.parseAction({ type: "skipTurn" })).toEqual({ type: "skipTurn" });
    expect(m.parseAction({ type: "endTalk" })).toEqual({ type: "endTalk" });
    for (const bad of [{ type: "timeUp" }, { type: "accuse", targetId: "p0" }, { type: "clue" }, { type: "decide", choice: "x" }, { type: "decide" }]) {
      expect(m.parseAction(bad), JSON.stringify(bad)).toBeNull();
    }
  });

  test("Wort-Modus + Tipp: nur der Imposter bekommt den Kategorienamen; Fragen-Modus ohne Tipp", () => {
    const word = m.create(players, { categoryIds: ["tiere", "essen"], mode: "word", hint: true, difficulty: "normal", roundTimer: null }, () => 0, T);
    expect(viewFor(word, "p0").myHint).toBe("Tiere");
    expect(JSON.stringify(viewFor(word, "p1"))).not.toContain("Tiere");
    const q = m.create(players, { categoryIds: ["tiere"], mode: "question", hint: true, difficulty: "normal", roundTimer: null }, () => 0, T);
    for (const p of players) expect(viewFor(q, p.id).myHint).toBe("");
  });

  test("timeUp wirkt nur vom Server (actor null)", () => {
    const s = online(wPair);
    expect(m.reduce(s, { type: "timeUp" }, "p1", T + TURN_MS)).toBe(s);
    expect(m.reduce(s, { type: "timeUp" }, null, T + TURN_MS).turn).toBe(1);
  });
});
