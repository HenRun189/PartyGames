import { describe, expect, test } from "vitest";
import { GameRoom } from "../../server/room";
import { DECIDE_MS, TURN_MS } from "@/games/imposter/engine";
import type { PlayerView } from "@/games/imposter/view";
import type { ClientMessage, ServerMessage } from "@/lib/protocol";

type Out = Array<{ to: string; msg: ServerMessage }>;

/** `rig(...)` legt die nächsten rng-Werte fest (Wort, Imposter, Startspieler); danach immer 0. */
function setup(opts: Record<string, unknown> = {}) {
  let t = 1_000_000;
  const queue: number[] = [];
  const room = new GameRoom(() => queue.shift() ?? 0, () => t);
  const send = (c: string, m: ClientMessage): Out => room.handle(c, m);
  const join = (c: string, id: string, name: string, conn = c): Out =>
    send(conn, { type: "join", playerId: id, secret: `secret-of-${id}-0123456789`, name });
  join("c1", "id-anna", "Anna");
  join("c2", "id-ben", "Ben");
  join("c3", "id-cem", "Cem");
  send("c1", { type: "selectGame", gameId: "imposter", options: { categoryIds: ["tiere"], mode: "word", ...opts } });
  const act = (c: string, action: unknown) => send(c, { type: "action", action });
  return { room, send, join, act, rig: (...v: number[]) => queue.push(...v), advance: (ms: number) => (t += ms), now: () => t };
}
const view = (out: Out, to: string) => {
  const m = out.find((o) => o.to === to && o.msg.type === "view")?.msg;
  return m && m.type === "view" ? (m.view as PlayerView) : undefined;
};
const errors = (out: Out) => out.filter((o) => o.msg.type === "error");

describe("Wort-Modus online im Raum", () => {
  test("Start: Hinweise reihum ab zufaelligem Startspieler, Frist laeuft", () => {
    const { send, room, rig } = setup();
    rig(0, 0, 0.5); // 1. Wort aus dem Topf, 2. Imposter, 3. Startspieler floor(0.5*3)=1 -> Ben
    const out = send("c1", { type: "start" });
    expect(view(out, "c1")!.currentId).toBe("id-ben");
    expect(view(out, "c1")!.order).toEqual(["id-ben", "id-cem", "id-anna"]);
    expect(room.nextDeadline()).toBe(1_000_000 + TURN_MS);
  });

  test("alle sehen die Hinweisliste live; spaetere Spieler sehen die frueheren Woerter", () => {
    const { send, act } = setup();
    send("c1", { type: "start" });
    expect(act("c2", { type: "clue", text: "zu frueh" })).toEqual([]); // Ben ist nicht dran
    const o1 = act("c1", { type: "clue", text: "Bein" });
    for (const c of ["c1", "c2", "c3"]) expect(view(o1, c)!.clues).toEqual([{ playerId: "id-anna", round: 1, text: "Bein" }]);
    const o2 = act("c2", { type: "clue", text: "Holz" });
    expect(view(o2, "c3")!.clues.map((c) => c.text)).toEqual(["Bein", "Holz"]);
    expect(view(o2, "c3")!.currentId).toBe("id-cem");
  });

  test("doppeltes und leeres Hinweiswort wird still ignoriert", () => {
    const { send, act } = setup();
    send("c1", { type: "start" });
    act("c1", { type: "clue", text: "Bein" });
    expect(act("c2", { type: "clue", text: " bein " })).toEqual([]);
    expect(act("c2", { type: "clue", text: "  " })).toEqual([]);
    expect(act("c2", { type: "clue" })).toEqual([]);
  });

  test("Host kann einen haengenden Spieler ueberspringen, andere nicht", () => {
    const { send, act } = setup();
    send("c1", { type: "start" });
    expect(errors(act("c2", { type: "skipTurn" }))).toHaveLength(1);
    const out = act("c1", { type: "skipTurn" });
    expect(view(out, "c2")!.clues).toEqual([{ playerId: "id-anna", round: 1, text: "" }]);
    expect(view(out, "c2")!.currentId).toBe("id-ben");
  });

  test("Spieler trennt sich mitten in der Reihenfolge: nach der Zugzeit geht es automatisch weiter", () => {
    const { send, act, room, advance } = setup();
    send("c1", { type: "start" });
    act("c1", { type: "clue", text: "Bein" });
    room.disconnect("c2"); // Ben ist dran und weg
    advance(TURN_MS);
    const out = room.timeUp();
    expect(view(out, "c3")!.currentId).toBe("id-cem");
    expect(view(out, "c3")!.clues.at(-1)).toEqual({ playerId: "id-ben", round: 1, text: "" });
    expect(out.map((o) => o.to).sort()).toEqual(["c1", "c3"]); // Ben ist offline
    expect(room.nextDeadline()).toBe(1_000_000 + 2 * TURN_MS);
  });

  test("Reconnect mitten in der Reihenfolge stellt die Liste und die Frist wieder her", () => {
    const { send, act, room, join, advance } = setup();
    send("c1", { type: "start" });
    act("c1", { type: "clue", text: "Bein" });
    act("c2", { type: "clue", text: "Holz" });
    room.disconnect("c3");
    advance(5000);
    const out = join("c3", "id-cem", "Cem", "c3-neu");
    const m = out[0].msg;
    expect(m.type === "view" && m.deadline).toBe(1_000_000 + TURN_MS);
    expect(m.type === "view" && m.now).toBe(1_005_000);
    expect(view(out, "c3-neu")!.clues.map((c) => c.text)).toEqual(["Bein", "Holz"]);
    expect(view(out, "c3-neu")!.currentId).toBe("id-cem");
  });

  test("volle Runde -> Entscheidung; alle 'Jetzt abstimmen' -> geheime Abstimmung", () => {
    const { send, act } = setup();
    send("c1", { type: "start" });
    act("c1", { type: "clue", text: "a" });
    act("c2", { type: "clue", text: "b" });
    const dec = act("c3", { type: "clue", text: "c" });
    expect(view(dec, "c1")!.phase).toBe("decide");
    act("c1", { type: "decide", choice: "vote" });
    act("c2", { type: "decide", choice: "more" });
    const out = act("c3", { type: "decide", choice: "vote" });
    expect(view(out, "c1")!.phase).toBe("voting");
    expect(JSON.stringify(view(out, "c1"))).not.toContain('"more"');
  });

  test("Entscheidung laeuft aus: leere Auswahl -> Abstimmung", () => {
    const { send, act, room, advance } = setup();
    send("c1", { type: "start" });
    for (const [c, w] of [["c1", "a"], ["c2", "b"], ["c3", "c"]]) act(c, { type: "clue", text: w });
    expect(room.nextDeadline()).toBe(1_000_000 + DECIDE_MS);
    advance(DECIDE_MS);
    const out = room.timeUp();
    expect(view(out, "c1")!.phase).toBe("voting");
  });

  test("Rundentimer online: Diskussion mit Frist, Server schaltet automatisch zur Entscheidung", () => {
    const { send, act, room, advance } = setup({ roundTimer: 60 });
    send("c1", { type: "start" });
    for (const [c, w] of [["c1", "a"], ["c2", "b"], ["c3", "c"]]) act(c, { type: "clue", text: w });
    expect(room.nextDeadline()).toBe(1_000_000 + 60_000);
    advance(60_000);
    expect(view(room.timeUp(), "c2")!.phase).toBe("decide");
  });

  test("Aktion nach abgelaufener Frist: zuerst wird die Zeit abgehandelt, kein doppeltes Ueberspringen", () => {
    const { send, act, room, advance } = setup();
    send("c1", { type: "start" });
    advance(TURN_MS + 1); // Anna hat zu lange gebraucht, der Alarm ist noch nicht durch
    const out = act("c1", { type: "clue", text: "zu spaet" }); // Anna ist inzwischen uebersprungen
    const v = view(out, "c2")!;
    expect(v.clues).toEqual([{ playerId: "id-anna", round: 1, text: "" }]);
    expect(v.currentId).toBe("id-ben");
    expect(room.timeUp()).toEqual([]); // die neue Frist ist noch nicht erreicht
  });

  test("Fragen-Modus mit Rundentimer: Server startet nach Ablauf die Abstimmung", () => {
    const { send, act, room, advance } = setup({ mode: "question", roundTimer: 30 });
    send("c1", { type: "start" });
    for (const c of ["c1", "c2", "c3"]) act(c, { type: "answer", text: "x" });
    expect(room.nextDeadline()).toBe(1_000_000 + 30_000);
    const reveal = act("c1", { type: "startVoting" });
    expect(view(reveal, "c1")!.phase).toBe("voting");
    expect(room.nextDeadline()).toBeNull();
    advance(60_000);
    expect(room.timeUp()).toEqual([]);
  });

  test("ungueltige Optionen: Timer zu klein/gross werden abgelehnt", () => {
    const { send } = setup();
    expect(errors(send("c1", { type: "selectGame", gameId: "imposter", options: { roundTimer: 5 } }))).toHaveLength(1);
    expect(errors(send("c1", { type: "selectGame", gameId: "imposter", options: { roundTimer: 601 } }))).toHaveLength(1);
    expect(errors(send("c1", { type: "selectGame", gameId: "imposter", options: { roundTimer: 90 } }))).toHaveLength(0);
  });
});

describe("Automatische Namen", () => {
  const joinAs = (room: GameRoom, c: string, id: string, name: string): Out =>
    room.handle(c, { type: "join", playerId: id, secret: `secret-of-${id}-0123456789`, name });
  const names = (out: Out) => {
    const m = out.find((o) => o.msg.type === "lobby")?.msg;
    return m && m.type === "lobby" ? m.players.map((p) => p.name) : [];
  };

  test("leerer Name wird 'Spieler N' mit der kleinsten freien Nummer", () => {
    const room = new GameRoom();
    joinAs(room, "c1", "a", "");
    joinAs(room, "c2", "b", "   ");
    expect(names(joinAs(room, "c3", "c", ""))).toEqual(["Spieler 1", "Spieler 2", "Spieler 3"]);
  });

  test("Luecken werden gefuellt, wenn jemand geht", () => {
    const room = new GameRoom();
    joinAs(room, "c1", "a", "");
    joinAs(room, "c2", "b", "");
    joinAs(room, "c3", "c", "");
    room.disconnect("c2");
    expect(names(joinAs(room, "c4", "d", "")).sort()).toEqual(["Spieler 1", "Spieler 2", "Spieler 3"]);
  });

  test("eingetippte Namen bleiben und blockieren die Nummer: auch 'Spieler 2' von Hand bleibt eindeutig", () => {
    const room = new GameRoom();
    joinAs(room, "c1", "a", "spieler 1");
    joinAs(room, "c2", "b", "Spieler 2");
    const out = joinAs(room, "c3", "c", "");
    expect(names(out)).toEqual(["spieler 1", "Spieler 2", "Spieler 3"]);
    // ein weiterer von Hand getippter Name, der schon automatisch vergeben ist, wird abgelehnt
    const dup = joinAs(room, "c4", "d", "Spieler 3");
    expect(dup.every((o) => o.msg.type === "error")).toBe(true);
  });

  test("Reconnect behaelt den automatischen Namen", () => {
    const room = new GameRoom();
    joinAs(room, "c1", "a", "");
    joinAs(room, "c2", "b", "");
    room.disconnect("c2");
    // ohne laufendes Spiel verschwindet der Platz; mit Wiedereinstieg bekommt man einen neuen Namen
    expect(names(joinAs(room, "c2n", "b", ""))).toContain("Spieler 2");
  });
});
