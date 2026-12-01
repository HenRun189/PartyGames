import { describe, expect, test } from "vitest";
import { GameRoom } from "../server/room";
import { DEFAULT_IMPOSTER_OPTIONS } from "@/games/imposter/module";
import type { PlayerView } from "@/games/imposter/view";
import {
  parseClientMessage,
  type ClientMessage,
  type ServerMessage,
} from "@/lib/protocol";

type Out = Array<{ to: string; msg: ServerMessage }>;

function startGame(
  send: (conn: string, msg: ClientMessage) => Out,
  conn: string,
  opts: Record<string, unknown> = {},
): Out {
  const sel = send(conn, { type: "selectGame", gameId: "imposter", options: opts });
  if (sel.some((o) => o.msg.type === "error")) return sel;
  return send(conn, { type: "start" });
}

function setup() {
  const room = new GameRoom(() => 0); // rng 0 => erster Spieler = Imposter
  const send = (conn: string, msg: ClientMessage): Out => room.handle(conn, msg);
  const join = (conn: string, id: string, name: string, secret = `secret-of-${id}-0123456789`) =>
    send(conn, { type: "join", playerId: id, secret, name });
  return { room, send, join };
}
const errors = (out: Out) => out.filter((o) => o.msg.type === "error");
const viewOf = (out: Out, to: string) => {
  const m = out.find((o) => o.to === to && o.msg.type === "view")?.msg;
  return m && m.type === "view" ? (m.view as PlayerView) : undefined;
};

function lobbyOfThree() {
  const t = setup();
  t.join("c1", "id-anna", "Anna");
  t.join("c2", "id-ben", "Ben");
  t.join("c3", "id-cem", "Cem");
  return t;
}

describe("Lobby", () => {
  test("erster Beitretender ist Host, Lobby geht an alle", () => {
    const { join } = setup();
    const o1 = join("c1", "id-anna", "Anna");
    expect(o1).toEqual([
      {
        to: "c1",
        msg: {
          type: "lobby",
          players: [{ id: "id-anna", name: "Anna" }],
          hostId: "id-anna",
          gameId: "imposter",
          options: DEFAULT_IMPOSTER_OPTIONS,
        },
      },
    ]);
    const o2 = join("c2", "id-ben", "Ben");
    expect(o2.map((o) => o.to).sort()).toEqual(["c1", "c2"]);
    expect(o2.every((o) => o.msg.type === "lobby" && o.msg.hostId === "id-anna")).toBe(true);
  });

  test("start durch Nicht-Host gibt error", () => {
    const { send } = lobbyOfThree();
    const out = startGame(send, "c2", { categoryIds: ["tiere"] });
    expect(errors(out)).toHaveLength(1);
    expect(out[0].to).toBe("c2");
  });

  test("start mit 2 Spielern gibt error", () => {
    const { send, join } = setup();
    join("c1", "id-anna", "Anna");
    join("c2", "id-ben", "Ben");
    expect(errors(startGame(send, "c1", { categoryIds: ["tiere"] }))).toHaveLength(1);
  });

  test("start mit unbekannter Kategorie gibt error", () => {
    const { send } = lobbyOfThree();
    expect(errors(startGame(send, "c1", { categoryIds: ["gibtsnicht"] }))).toHaveLength(1);
  });

  test("Namensduplikat beim Beitritt gibt error", () => {
    const { join } = setup();
    join("c1", "id-anna", "Anna");
    const out = join("c2", "id-x", "  anna ");
    expect(errors(out)).toHaveLength(1);
    expect(out[0].to).toBe("c2");
  });

  test("ungueltige Spieler-ID gibt error, leerer Name wird automatisch 'Spieler 1'", () => {
    const { join } = setup();
    const auto = join("c1", "id-a", "   ")[0].msg;
    expect(auto.type === "lobby" && auto.players[0].name).toBe("Spieler 1");
    expect(errors(join("c1", "id a!", "Anna"))).toHaveLength(1);
  });

  test("Namen werden gekuerzt und HTML bleibt Text", () => {
    const { join } = setup();
    const out = join("c1", "id-a", "<b>" + "x".repeat(50));
    const lobby = out[0].msg;
    expect(lobby.type === "lobby" && lobby.players[0].name.length <= 20).toBe(true);
  });

  test("mehr als 10 Spieler werden abgelehnt", () => {
    const { join } = setup();
    for (let i = 0; i < 10; i++) join(`c${i}`, `id-${i}`, `S${i}`);
    expect(errors(join("c10", "id-10", "Zuviel"))).toHaveLength(1);
  });

  test("Host trennt in der Lobby -> naechster Spieler ist Host", () => {
    const { room } = lobbyOfThree();
    const out = room.disconnect("c1");
    const lobby = out.find((o) => o.to === "c2")?.msg;
    expect(lobby).toEqual({
      type: "lobby",
      players: [
        { id: "id-ben", name: "Ben" },
        { id: "id-cem", name: "Cem" },
      ],
      hostId: "id-ben",
      gameId: "imposter",
      options: DEFAULT_IMPOSTER_OPTIONS,
    });
    expect(out.some((o) => o.to === "c1")).toBe(false);
  });

  test("Nachrichten vor dem Beitritt geben error", () => {
    const { send } = setup();
    expect(errors(send("cX", { type: "action", action: { type: "answer", text: "a" } }))).toHaveLength(1);
  });
});

describe("Spielstart und Sichten", () => {
  test("jede Verbindung bekommt nur ihre eigene Sicht; Imposter-Frage nur beim Imposter", () => {
    const { send } = lobbyOfThree();
    const out = startGame(send, "c1", { categoryIds: ["tiere"] });
    expect(out).toHaveLength(3);
    const a = viewOf(out, "c1")!;
    const b = viewOf(out, "c2")!;
    expect(a.phase).toBe("answering");
    expect(a.myQuestion).not.toBe(b.myQuestion); // c1 = Imposter (rng 0)
    expect(JSON.stringify(b)).not.toContain(a.myQuestion);
    expect(JSON.stringify(a)).not.toContain(b.myQuestion);
    expect(JSON.stringify(b)).not.toContain("imposterId");
  });

  test("Wort-Modus: Imposter bekommt leeren Text", () => {
    const { send } = lobbyOfThree();
    const out = startGame(send, "c1", { categoryIds: ["tiere"], mode: "word" });
    expect(viewOf(out, "c1")!.myQuestion).toBe("");
    expect(viewOf(out, "c2")!.mode).toBe("word");
  });

  test("zweiter start waehrend des Spiels wird abgelehnt", () => {
    const { send } = lobbyOfThree();
    startGame(send, "c1", { categoryIds: ["tiere"] });
    expect(errors(startGame(send, "c1", { categoryIds: ["tiere"] }))).toHaveLength(1);
  });

  test("unbekannte neue ID nach Spielstart gibt error", () => {
    const { send, join } = lobbyOfThree();
    startGame(send, "c1", { categoryIds: ["tiere"] });
    const out = join("c9", "id-neu", "Neu");
    expect(errors(out)).toHaveLength(1);
    expect(out[0].to).toBe("c9");
  });
});

describe("Reconnect", () => {
  test("gleiche playerId mit neuer connectionId bekommt die aktuelle Sicht", () => {
    const { send, join, room } = lobbyOfThree();
    const start = startGame(send, "c1", { categoryIds: ["tiere"] });
    const before = viewOf(start, "c2")!;
    room.disconnect("c2");
    const out = join("c2-neu", "id-ben", "Ben");
    expect(out).toHaveLength(1);
    expect(out[0].to).toBe("c2-neu");
    expect(viewOf(out, "c2-neu")).toEqual(before);
  });

  test("Reconnect behaelt den Fortschritt (Antwort bleibt gezaehlt)", () => {
    const { send, join, room } = lobbyOfThree();
    startGame(send, "c1", { categoryIds: ["tiere"] });
    send("c2", { type: "action", action: { type: "answer", text: "Zwei" } });
    room.disconnect("c2");
    const out = join("c2-neu", "id-ben", "Ben");
    expect(viewOf(out, "c2-neu")!.answeredIds).toEqual(["id-ben"]);
  });

  test("Trennen der alten Verbindung nach Reconnect wirft den Spieler nicht raus", () => {
    const { send, join, room } = lobbyOfThree();
    startGame(send, "c1", { categoryIds: ["tiere"] });
    join("c2-neu", "id-ben", "Ben"); // neue Verbindung, alte c2 noch offen
    room.disconnect("c2"); // alte schliesst spaeter
    const out = send("c2-neu", { type: "action", action: { type: "answer", text: "Ich bin noch da" } });
    expect(errors(out)).toHaveLength(0);
    expect(viewOf(out, "c1")!.answeredIds).toEqual(["id-ben"]);
  });

  test("Reconnect in der Lobby nach Trennen: neuer Platz, Host bleibt wer er war", () => {
    const { join, room } = lobbyOfThree();
    room.disconnect("c3");
    const out = join("c3-neu", "id-cem", "Cem");
    const lobby = out.find((o) => o.to === "c3-neu")!.msg;
    expect(lobby.type === "lobby" && lobby.hostId).toBe("id-anna");
  });
});

describe("Schutz vor Identitaetsklau", () => {
  test("Wiedereinstieg mit falschem Secret wird abgelehnt und verraet nichts", () => {
    const { send, join } = lobbyOfThree();
    startGame(send, "c1", { categoryIds: ["tiere"] });
    const out = join("angreifer", "id-ben", "Ben", "falsches-secret-0123456789");
    expect(out).toHaveLength(1);
    expect(out[0].to).toBe("angreifer");
    expect(out[0].msg.type).toBe("error");
  });

  test("die echte Verbindung bleibt nach einem Klau-Versuch aktiv", () => {
    const { send, join } = lobbyOfThree();
    startGame(send, "c1", { categoryIds: ["tiere"] });
    join("angreifer", "id-ben", "Ben", "falsches-secret-0123456789");
    const out = send("c2", { type: "action", action: { type: "answer", text: "ich bin noch ich" } });
    expect(errors(out)).toHaveLength(0);
    expect(viewOf(out, "c2")!.answeredIds).toEqual(["id-ben"]);
    expect(out.some((o) => o.to === "angreifer")).toBe(false);
  });

  test("der Angreifer kann danach nicht als Ben handeln", () => {
    const { send, join } = lobbyOfThree();
    startGame(send, "c1", { categoryIds: ["tiere"] });
    join("angreifer", "id-ben", "Ben", "falsches-secret-0123456789");
    expect(errors(send("angreifer", { type: "action", action: { type: "answer", text: "x" } }))).toHaveLength(1);
  });

  test("zu kurzes oder ungueltiges Secret wird beim Beitritt abgelehnt", () => {
    const { join } = setup();
    expect(errors(join("c1", "id-a", "Anna", "kurz"))).toHaveLength(1);
    expect(errors(join("c1", "id-a", "Anna", "mit leerzeichen und so 1234567"))).toHaveLength(1);
  });
});

describe("Spielverlauf online", () => {
  function playToReveal() {
    const t = lobbyOfThree();
    startGame(t.send, "c1", { categoryIds: ["tiere"] });
    t.send("c1", { type: "action", action: { type: "answer", text: "a" } });
    t.send("c2", { type: "action", action: { type: "answer", text: "b" } });
    const out = t.send("c3", { type: "action", action: { type: "answer", text: "c" } });
    return { ...t, revealOut: out };
  }

  test("nach der letzten Antwort sehen alle die Antworten (reveal)", () => {
    const { revealOut } = playToReveal();
    for (const c of ["c1", "c2", "c3"]) {
      const v = viewOf(revealOut, c)!;
      expect(v.phase).toBe("reveal");
      expect(v.answers).toEqual({ "id-anna": "a", "id-ben": "b", "id-cem": "c" });
    }
  });

  test("doppelte Antwort erzeugt keine Ausgabe", () => {
    const t = lobbyOfThree();
    startGame(t.send, "c1", { categoryIds: ["tiere"] });
    t.send("c2", { type: "action", action: { type: "answer", text: "b" } });
    expect(t.send("c2", { type: "action", action: { type: "answer", text: "andere" } })).toEqual([]);
  });

  test("Abstimmung bis Ergebnis, danach bringt restart alle zurueck in die Lobby", () => {
    const { send } = playToReveal();
    send("c2", { type: "action", action: { type: "startVoting" } });
    send("c1", { type: "action", action: { type: "vote", targetId: "id-ben" } });
    send("c2", { type: "action", action: { type: "vote", targetId: "id-anna" } });
    const out = send("c3", { type: "action", action: { type: "vote", targetId: "id-anna" } });
    const v = viewOf(out, "c3")!;
    expect(v.phase).toBe("result");
    expect(v.result?.winner).toBe("group");
    expect(v.result?.imposterId).toBe("id-anna");

    const back = send("c2", { type: "restart" }); // jeder darf nach dem Ergebnis neu starten
    expect(back.every((o) => o.msg.type === "lobby")).toBe(true);
    expect(back).toHaveLength(3);
  });

  test("restart mitten im Spiel durch Nicht-Host wird abgelehnt", () => {
    const { send } = playToReveal();
    expect(errors(send("c2", { type: "restart" }))).toHaveLength(1);
  });

  test("Host kann ein haengendes Spiel abbrechen; Getrennte werden entfernt", () => {
    const t = lobbyOfThree();
    startGame(t.send, "c1", { categoryIds: ["tiere"] });
    t.send("c1", { type: "action", action: { type: "answer", text: "a" } });
    t.room.disconnect("c3"); // Cem geht fuer immer, Spiel wartet auf seine Antwort
    const out = t.send("c1", { type: "restart" });
    expect(out.map((o) => o.to).sort()).toEqual(["c1", "c2"]);
    const lobby = out[0].msg;
    expect(lobby.type === "lobby" && lobby.players.map((p) => p.name)).toEqual(["Anna", "Ben"]);
    expect(errors(t.join("c4", "id-neu", "Dora"))).toHaveLength(0); // neue Runde moeglich
  });

  test("Host trennt mitten im Spiel -> verbundener Spieler wird Host und kann neu starten", () => {
    const { room, send, join } = playToReveal();
    room.disconnect("c1");
    send("c2", { type: "action", action: { type: "startVoting" } });
    send("c2", { type: "action", action: { type: "vote", targetId: "id-anna" } });
    send("c3", { type: "action", action: { type: "vote", targetId: "id-anna" } });
    const rejoin = join("c1b", "id-anna", "Anna");
    expect(viewOf(rejoin, "c1b")!.phase).toBe("voting");
    const fin = send("c1b", { type: "action", action: { type: "vote", targetId: "id-ben" } });
    expect(viewOf(fin, "c2")!.phase).toBe("result");
    const back = send("c2", { type: "restart" });
    const lobby = back.find((o) => o.to === "c2")!.msg;
    expect(lobby.type === "lobby" && lobby.hostId).toBe("id-ben"); // Anna war Host, Ben uebernahm
    expect(errors(startGame(send, "c1b", { categoryIds: ["tiere"] }))).toHaveLength(1);
  });
});

describe("parseClientMessage", () => {
  test("gueltige Nachrichten werden erkannt", () => {
    expect(parseClientMessage('{"type":"join","playerId":"a","secret":"s","name":"A"}')).toEqual({
      type: "join",
      playerId: "a",
      secret: "s",
      name: "A",
    });
    expect(parseClientMessage('{"type":"join","playerId":"a","name":"A"}')).toBeNull();
    expect(parseClientMessage('{"type":"action","action":{"type":"vote","targetId":"x"}}')).toEqual({
      type: "action",
      action: { type: "vote", targetId: "x" },
    });
    expect(parseClientMessage('{"type":"start"}')).toEqual({ type: "start" });
    expect(parseClientMessage('{"type":"restart"}')).toEqual({ type: "restart" });
    expect(parseClientMessage('{"type":"vote","targetId":"x"}')).toBeNull(); // alte Form: jetzt über "action"
  });

  test("Muell wird abgelehnt", () => {
    const bad = [
      "",
      "nope",
      "[]",
      "null",
      '{"type":"hack"}',
      '{"type":"join"}',
      '{"type":"selectGame"}',
      '{"type":"action"}',
      '{"type":"action","action":[1]}',
      5,
      undefined,
    ];
    for (const b of bad) expect(parseClientMessage(b)).toBeNull();
    expect(parseClientMessage('{"type":"answer","text":"' + "x".repeat(3000) + '"}')).toBeNull();
  });
});

describe("Spielauswahl", () => {
  test("Lobby enthaelt Spiel und Optionen, Host aendert sie live fuer alle", () => {
    const { send } = lobbyOfThree();
    const out = send("c1", { type: "selectGame", gameId: "imposter", options: { roundTimer: 120 } });
    expect(out.map((o) => o.to).sort()).toEqual(["c1", "c2", "c3"]);
    const m = out[0].msg;
    expect(m.type === "lobby" && m.gameId).toBe("imposter");
    expect(m.type === "lobby" && (m.options as { roundTimer: number }).roundTimer).toBe(120);
  });

  test("nur der Host darf selectGame und start", () => {
    const { send } = lobbyOfThree();
    expect(errors(send("c2", { type: "selectGame", gameId: "imposter" }))).toHaveLength(1);
    expect(errors(send("c2", { type: "start" }))).toHaveLength(1);
  });

  test("unbekannte gameId (auch geerbte Objekt-Schluessel) gibt error", () => {
    const { send } = lobbyOfThree();
    expect(errors(send("c1", { type: "selectGame", gameId: "gibtsnicht" }))).toHaveLength(1);
    expect(errors(send("c1", { type: "selectGame", gameId: "constructor" }))).toHaveLength(1);
  });

  test("selectGame waehrend des Spiels wird abgelehnt", () => {
    const { send } = lobbyOfThree();
    startGame(send, "c1");
    expect(errors(send("c1", { type: "selectGame", gameId: "imposter" }))).toHaveLength(1);
  });

  test("ungueltige Aktion wird still ignoriert, action vor Spielstart gibt error", () => {
    const { send } = lobbyOfThree();
    expect(errors(send("c1", { type: "action", action: { type: "answer", text: "x" } }))).toHaveLength(1);
    startGame(send, "c1");
    expect(send("c1", { type: "action", action: { type: "hack" } })).toEqual([]);
  });
});

describe("Zeit", () => {
  test("Sicht enthaelt Serverzeit und deadline (null bei Spielen ohne Frist)", () => {
    let t = 1000;
    const room = new GameRoom(() => 0, () => t);
    for (const [c, id, n] of [["c1", "id-anna", "Anna"], ["c2", "id-ben", "Ben"], ["c3", "id-cem", "Cem"]]) {
      room.handle(c, { type: "join", playerId: id, secret: `secret-of-${id}-0123456789`, name: n });
    }
    room.handle("c1", { type: "start" });
    t = 5000;
    room.disconnect("c2");
    const out = room.handle("c2-neu", { type: "join", playerId: "id-ben", secret: "secret-of-id-ben-0123456789", name: "Ben" });
    const m = out[0].msg;
    expect(m.type === "view" && m.now).toBe(5000);
    expect(m.type === "view" && m.deadline).toBeNull();
    expect(room.nextDeadline()).toBeNull();
    expect(room.timeUp()).toEqual([]);
  });
});

describe("Host-Wechsel im Spiel", () => {
  test("Host trennt mitten im Spiel: verbundene Spieler bekommen sofort die Sicht mit neuem hostId", () => {
    const t = lobbyOfThree();
    startGame(t.send, "c1");
    const out = t.room.disconnect("c1");
    expect(out.map((o) => o.to).sort()).toEqual(["c2", "c3"]);
    expect(out.every((o) => o.msg.type === "view" && o.msg.hostId === "id-ben")).toBe(true);
  });

  test("Trennen eines Nicht-Hosts im Spiel sendet nichts", () => {
    const t = lobbyOfThree();
    startGame(t.send, "c1");
    expect(t.room.disconnect("c2")).toEqual([]);
  });
});
