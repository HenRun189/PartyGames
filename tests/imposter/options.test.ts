import { describe, expect, test } from "vitest";
import { GameRoom } from "../../server/room";
import { createGame, reduce } from "@/games/imposter/engine";
import { nextTurn } from "@/games/imposter/local";
import { parseClientMessage, type ClientMessage, type ServerMessage } from "@/lib/protocol";
import type { GameState, Player } from "@/games/imposter/types";
import { viewFor, type PlayerView } from "@/games/imposter/view";

const pair = { main: "Stuhl", imposter: "" };
const players: Player[] = [
  { id: "p0", name: "Anna" },
  { id: "p1", name: "Ben" },
  { id: "p2", name: "Cem" },
  { id: "p3", name: "Dora" },
];

function toVoting(s: GameState): GameState {
  for (const p of s.players) s = reduce(s, { type: "answer", playerId: p.id, text: "x" });
  return reduce(s, { type: "startVoting" });
}

describe("Optionen im Engine-State", () => {
  test("ohne Optionen: Abstimmung per App, kein Tipp", () => {
    const s = createGame(players, pair, () => 0);
    expect(s.votingMode).toBe("app");
    expect(s.hint).toBe("");
  });

  test("Optionen werden uebernommen", () => {
    const s = createGame(players, pair, () => 0, { votingMode: "real", hint: "Schule" });
    expect(s.votingMode).toBe("real");
    expect(s.hint).toBe("Schule");
  });
});

describe("Abstimmung in echt (accuse)", () => {
  const real = () => toVoting(createGame(players, pair, () => 0, { votingMode: "real" }));

  test("Imposter angetippt -> Gruppe gewinnt, Ergebnis sofort", () => {
    const s = reduce(real(), { type: "accuse", targetId: "p0" });
    expect(s.phase).toBe("result");
    expect(s.winner).toBe("group");
    expect(s.accusedId).toBe("p0");
  });

  test("Unschuldiger angetippt -> Imposter gewinnt", () => {
    const s = reduce(real(), { type: "accuse", targetId: "p2" });
    expect(s.winner).toBe("imposter");
    expect(s.accusedId).toBe("p2");
  });

  test("einzelne Stimmen per App zaehlen in diesem Modus nicht", () => {
    const s = real();
    expect(reduce(s, { type: "vote", playerId: "p1", targetId: "p0" })).toEqual(s);
  });

  test("accuse im App-Modus wird ignoriert", () => {
    const s = toVoting(createGame(players, pair, () => 0));
    expect(reduce(s, { type: "accuse", targetId: "p0" })).toEqual(s);
  });

  test("accuse ausserhalb von voting, bei unbekanntem Ziel und nach dem Ergebnis wird ignoriert", () => {
    const early = createGame(players, pair, () => 0, { votingMode: "real" });
    expect(reduce(early, { type: "accuse", targetId: "p0" })).toEqual(early);
    expect(reduce(real(), { type: "accuse", targetId: "nix" })).toEqual(real());
    const done = reduce(real(), { type: "accuse", targetId: "p0" });
    expect(reduce(done, { type: "accuse", targetId: "p1" })).toEqual(done);
  });

  test("Pass-and-Play: in echt ist niemand einzeln dran (nextTurn null)", () => {
    expect(nextTurn(real(), -1)).toBeNull();
  });
});

describe("Sicht: Tipp und Abstimm-Modus", () => {
  const s = createGame(players, pair, () => 0, { votingMode: "real", hint: "Schule" });

  test("nur der Imposter bekommt den Tipp", () => {
    expect(viewFor(s, "p0").myHint).toBe("Schule");
    for (const id of ["p1", "p2", "p3"]) {
      expect(viewFor(s, id).myHint).toBe("");
      expect(JSON.stringify(viewFor(s, id))).not.toContain("Schule");
    }
  });

  test("votingMode ist fuer alle sichtbar", () => {
    expect(viewFor(s, "p1").votingMode).toBe("real");
    expect(viewFor(createGame(players, pair, () => 0), "p1").votingMode).toBe("app");
  });

  test("Ergebnis enthaelt accusedId in echt, sonst null", () => {
    const done = reduce(toVoting(s), { type: "accuse", targetId: "p2" });
    expect(viewFor(done, "p1").result?.accusedId).toBe("p2");
  });
});

describe("Raum: Optionen online", () => {
  type Out = Array<{ to: string; msg: ServerMessage }>;
  function startGame(send: (c: string, m: ClientMessage) => Out, conn: string, opts: Record<string, unknown> = {}): Out {
    const sel = send(conn, { type: "selectGame", gameId: "imposter", options: opts });
    if (sel.some((o) => o.msg.type === "error")) return sel;
    return send(conn, { type: "start" });
  }
  function lobby() {
    const room = new GameRoom(() => 0);
    const send = (c: string, m: ClientMessage): Out => room.handle(c, m);
    ["Anna", "Ben", "Cem"].forEach((n, i) =>
      send(`c${i + 1}`, { type: "join", playerId: `id-${n}`, secret: `secret-${n}-0123456789`, name: n }),
    );
    return { send };
  }
  const view = (out: Out, to: string) => {
    const m = out.find((o) => o.to === to)?.msg;
    return m && m.type === "view" ? (m.view as PlayerView) : undefined;
  };
  const errs = (out: Out) => out.filter((o) => o.msg.type === "error");

  test("Wort-Modus + Tipp: nur der Imposter bekommt den Kategorienamen als Tipp", () => {
    const { send } = lobby();
    const out = startGame(send, "c1", { categoryIds: ["tiere"], mode: "word", hint: true });
    expect(view(out, "c1")!.myHint).toBe("Tiere");
    expect(view(out, "c2")!.myHint).toBe("");
    expect(JSON.stringify(view(out, "c2"))).not.toContain("Tiere");
  });

  test("Fragen-Modus: Tipp wird ignoriert (niemand soll sich verraten)", () => {
    const { send } = lobby();
    const out = startGame(send, "c1", { categoryIds: ["tiere"], mode: "question", hint: true });
    for (const c of ["c1", "c2", "c3"]) expect(view(out, c)!.myHint).toBe("");
  });

  test("in echt: nur der Host darf den Verdaechtigen antippen", () => {
    const { send } = lobby();
    startGame(send, "c1", { categoryIds: ["tiere"], votingMode: "real" });
    for (const c of ["c1", "c2", "c3"]) send(c, { type: "action", action: { type: "answer", text: "x" } });
    send("c2", { type: "action", action: { type: "startVoting" } });
    expect(errs(send("c2", { type: "action", action: { type: "accuse", targetId: "id-Anna" } }))).toHaveLength(1);
    const out = send("c1", { type: "action", action: { type: "accuse", targetId: "id-Anna" } }); // Anna = Imposter
    expect(view(out, "c3")!.phase).toBe("result");
    expect(view(out, "c3")!.result?.winner).toBe("group");
  });

  test("mehrere Kategorien: Optionen werden geprueft, Tipp nennt die Kategorie des gezogenen Worts", () => {
    const { send } = lobby();
    expect(errs(send("c1", { type: "selectGame", gameId: "imposter", options: { categoryIds: [] } }))).toHaveLength(1);
    expect(errs(send("c1", { type: "selectGame", gameId: "imposter", options: { categoryIds: ["tiere", "nix"] } }))).toHaveLength(1);
    // rng 0: erstes Wort der ersten Kategorie ("tiere"), auch wenn "essen" mit im Topf liegt
    const out = startGame(send, "c1", { categoryIds: ["tiere", "essen"], mode: "word", hint: true });
    expect(view(out, "c1")!.myHint).toBe("Tiere");
    expect(view(out, "c2")!.myQuestion).toBe("Katze");
  });

  test("selectGame ohne Optionen gibt frische (zufaellige) Kategorien", () => {
    const { send } = lobby();
    const out = send("c1", { type: "selectGame", gameId: "imposter" });
    const m = out[0].msg;
    expect(m.type === "lobby" && (m.options as { categoryIds: string[] }).categoryIds).toHaveLength(5);
  });

  test("selectGame-Nachricht wird geparst, Optionen prueft das Modul", () => {
    expect(
      parseClientMessage('{"type":"selectGame","gameId":"imposter","options":{"votingMode":"real"}}'),
    ).toEqual({ type: "selectGame", gameId: "imposter", options: { votingMode: "real" } });
    expect(parseClientMessage('{"type":"selectGame"}')).toBeNull();
    expect(parseClientMessage('{"type":"action","action":{"type":"accuse","targetId":"x"}}')).toEqual({
      type: "action",
      action: { type: "accuse", targetId: "x" },
    });
    expect(parseClientMessage('{"type":"action","action":"x"}')).toBeNull();
    const { send } = lobby();
    expect(errs(send("c1", { type: "selectGame", gameId: "imposter", options: { votingMode: "x" } }))).toHaveLength(1);
    expect(errs(send("c1", { type: "selectGame", gameId: "imposter", options: { hint: "ja" } }))).toHaveLength(1);
  });
});
