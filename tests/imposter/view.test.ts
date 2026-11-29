import { describe, expect, test } from "vitest";
import { createGame, reduce } from "@/games/imposter/engine";
import { viewFor } from "@/games/imposter/view";
import type { GameState, Player } from "@/games/imposter/types";

const pair = { main: "HAUPTFRAGE?", imposter: "IMPOSTERFRAGE?" };
const players: Player[] = [
  { id: "p0", name: "Anna" },
  { id: "p1", name: "Ben" },
  { id: "p2", name: "Cem" },
  { id: "p3", name: "Dora" },
];
const start = () => createGame(players, pair, () => 0); // p0 = Imposter

const answerAll = (s: GameState) =>
  s.players.reduce((st, p) => reduce(st, { type: "answer", playerId: p.id, text: `A-${p.name}` }), s);

describe("viewFor", () => {
  test("Imposter bekommt die Imposter-Frage, alle anderen die Hauptfrage", () => {
    const s = start();
    expect(viewFor(s, "p0").myQuestion).toBe("IMPOSTERFRAGE?");
    expect(viewFor(s, "p1").myQuestion).toBe("HAUPTFRAGE?");
  });

  test("in answering verraet die Sicht weder den Imposter noch die andere Frage", () => {
    const s = start();
    const normal = JSON.stringify(viewFor(s, "p1"));
    expect(normal).not.toContain("IMPOSTERFRAGE");
    expect(normal).not.toContain("imposterId");
    const imp = JSON.stringify(viewFor(s, "p0"));
    expect(imp).not.toContain("HAUPTFRAGE");
    expect(imp).not.toContain("imposterId");
  });

  test("answeredIds zeigt nur wer geantwortet hat, nicht was", () => {
    const s = reduce(start(), { type: "answer", playerId: "p1", text: "GEHEIM-ANTWORT" });
    const v = viewFor(s, "p2");
    expect(v.answeredIds).toEqual(["p1"]);
    expect(JSON.stringify(v)).not.toContain("GEHEIM-ANTWORT");
  });

  test("answers ist vor reveal null, ab reveal sichtbar", () => {
    expect(viewFor(start(), "p1").answers).toBeNull();
    const s = answerAll(start());
    expect(viewFor(s, "p1").answers).toEqual({
      p0: "A-Anna", p1: "A-Ben", p2: "A-Cem", p3: "A-Dora",
    });
  });

  test("result ist nur in der Phase result gesetzt und enthaelt dann alles", () => {
    let s = reduce(answerAll(start()), { type: "startVoting" });
    expect(viewFor(s, "p1").result).toBeNull();
    for (const p of s.players)
      s = reduce(s, { type: "vote", playerId: p.id, targetId: p.id === "p0" ? "p1" : "p0" });
    const v = viewFor(s, "p1");
    expect(v.phase).toBe("result");
    expect(v.result).toEqual({
      winner: "group",
      imposterId: "p0",
      votes: s.votes,
      accusedId: null,
      pair,
    });
  });

  test("vor result sieht man nur votedIds, nicht die Ziele", () => {
    let s = reduce(answerAll(start()), { type: "startVoting" });
    s = reduce(s, { type: "vote", playerId: "p1", targetId: "p2" });
    const v = viewFor(s, "p3");
    expect(v.votedIds).toEqual(["p1"]);
    expect(JSON.stringify(v)).not.toContain('"p2"}');
    expect(v.result).toBeNull();
  });

  test("Wort-Modus: Imposter bekommt leeren Text, andere das Wort", () => {
    const s = createGame(players, { main: "Katze", imposter: "" }, () => 0);
    expect(viewFor(s, "p0").myQuestion).toBe("");
    expect(viewFor(s, "p1").myQuestion).toBe("Katze");
  });

  test("unbekannte Spieler-ID bekommt die Hauptfrage, nie die Imposter-Frage", () => {
    expect(viewFor(start(), "fremd").myQuestion).toBe("HAUPTFRAGE?");
  });
});

describe("viewFor mode", () => {
  test("mode ist 'question' bei Fragenpaaren und 'word' im Wort-Modus", () => {
    expect(viewFor(start(), "p1").mode).toBe("question");
    const w = createGame(players, { main: "Katze", imposter: "" }, () => 0);
    expect(viewFor(w, "p1").mode).toBe("word");
    expect(viewFor(w, "p0").mode).toBe("word");
  });
});
