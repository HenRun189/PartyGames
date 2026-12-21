import { describe, expect, test } from "vitest";
import { GameRoom } from "../../server/room";
import { DEFAULT_CATEGORY_IDS, wordsOf } from "@/content/categories";
import { stirnratenModule } from "@/games/stirnraten/module";
import type { View } from "@/games/stirnraten/types";
import type { ClientMessage, ServerMessage } from "@/lib/protocol";

type Out = Array<{ to: string; msg: ServerMessage }>;

const ids = { c1: "id-anna", c2: "id-ben", c3: "id-cem" } as const;
const names = { c1: "Anna", c2: "Ben", c3: "Cem" } as const;

function setup() {
  let t = 1_000_000;
  const room = new GameRoom(() => 0, () => t); // rng 0 => Reihenfolge Anna, Ben, Cem
  const send = (c: string, m: ClientMessage): Out => room.handle(c, m);
  const join = (c: "c1" | "c2" | "c3", conn: string = c): Out =>
    send(conn, { type: "join", playerId: ids[c], secret: `secret-of-${ids[c]}-0123456789`, name: names[c] });
  (["c1", "c2", "c3"] as const).forEach((c) => join(c));
  send("c1", { type: "selectGame", gameId: "stirnraten", options: { categoryIds: ["tiere"], seconds: 30 } });
  const act = (c: string, action: unknown) => send(c, { type: "action", action });
  return { room, send, join, act, advance: (ms: number) => (t += ms), now: () => t };
}
const view = (out: Out, to: string): View | undefined => {
  const m = out.find((o) => o.to === to && o.msg.type === "view")?.msg;
  return m && m.type === "view" ? (m.view as View) : undefined;
};

describe("Stirnraten im Raum", () => {
  test("Spiel startet mit 2 Spielern, Ratender ohne Wort, andere sehen es nach dem Countdown", () => {
    const { room, send, act, advance } = setup();
    const start = send("c1", { type: "start" });
    expect(view(start, "c1")!.phase).toBe("ready");
    act("c1", { type: "ready" });
    expect(room.nextDeadline()).toBe(1_003_000);
    advance(3000);
    const out = room.timeUp();
    expect(out).toHaveLength(3);
    expect(view(out, "c1")!.word).toBeNull();
    expect(view(out, "c2")!.word).toEqual(expect.any(String));
    expect(room.nextDeadline()).toBe(1_033_000);
  });

  test("zu wenige Spieler fuer Stirnraten: 1 Spieler gibt error", () => {
    const room = new GameRoom();
    room.handle("c1", { type: "join", playerId: "id-a", secret: "secret-of-id-a-0123456789", name: "A" });
    room.handle("c1", { type: "selectGame", gameId: "stirnraten" });
    const out = room.handle("c1", { type: "start" });
    expect(out[0].msg.type).toBe("error");
  });

  test("Wertung online: nur Nicht-Ratende, nur einmal pro Wort", () => {
    const { send, act, advance, room } = setup();
    send("c1", { type: "start" });
    act("c1", { type: "ready" });
    advance(3000);
    const playing = room.timeUp();
    const w0 = view(playing, "c2")!;
    expect(act("c1", { type: "correct", wordIndex: w0.wordIndex })).toEqual([]); // Ratender
    const ok = act("c2", { type: "correct", wordIndex: w0.wordIndex });
    expect(view(ok, "c3")!.scores["id-anna"]).toBe(1);
    expect(act("c3", { type: "correct", wordIndex: w0.wordIndex })).toEqual([]); // zu spaet
    expect(act("c2", { type: "timeUp" })).toEqual([]); // Clients koennen die Zeit nicht beenden
  });

  test("Ratender trennt mitten im Zug: Zug laeuft weiter bis Zeitende, Wertung bleibt", () => {
    const { send, act, advance, room, join } = setup();
    send("c1", { type: "start" });
    act("c1", { type: "ready" });
    advance(3000);
    const playing = room.timeUp();
    // c1 ist Host: der Host-Wechsel geht als Sicht an die Verbundenen
    expect(room.disconnect("c1").map((o) => o.to).sort()).toEqual(["c2", "c3"]);
    const idx = view(playing, "c2")!.wordIndex;
    const out = act("c2", { type: "correct", wordIndex: idx });
    expect(out.map((o) => o.to).sort()).toEqual(["c2", "c3"]); // nur noch Verbundene
    expect(room.nextDeadline()).toBe(1_033_000);
    advance(30_000);
    const end = room.timeUp();
    expect(view(end, "c2")!.phase).toBe("turnEnd");
    expect(view(end, "c2")!.scores["id-anna"]).toBe(1);
    // Wiedereinstieg zeigt Zugende samt Stand
    const back = join("c1", "c1-neu");
    expect(view(back, "c1-neu")!.phase).toBe("turnEnd");
  });

  test("Reconnect mitten im Zug liefert die Sicht mit Frist und Serverzeit", () => {
    const { send, act, advance, room, join } = setup();
    send("c1", { type: "start" });
    act("c1", { type: "ready" });
    advance(3000);
    room.timeUp();
    advance(10_000);
    room.disconnect("c2");
    const out = join("c2", "c2-neu");
    const m = out[0].msg;
    expect(m.type === "view" && m.deadline).toBe(1_033_000);
    expect(m.type === "view" && m.now).toBe(1_013_000);
    expect(view(out, "c2-neu")!.word).toEqual(expect.any(String));
    expect(view(out, "c2-neu")!.endsAt).toBe(1_033_000);
  });

  test("timeUp vor der Frist aendert nichts (zu fruehe Alarme)", () => {
    const { send, act, advance, room } = setup();
    send("c1", { type: "start" });
    act("c1", { type: "ready" });
    advance(2999);
    expect(room.timeUp()).toEqual([]);
    expect(room.nextDeadline()).toBe(1_003_000);
  });

  test("ein verspaeteter Alarm schaltet Countdown und Zugende nacheinander durch", () => {
    const { send, act, advance, room } = setup();
    send("c1", { type: "start" });
    act("c1", { type: "ready" });
    advance(100_000); // Server war weg / Alarm sehr spaet
    const out = room.timeUp();
    expect(view(out, "c2")!.phase).toBe("turnEnd");
    expect(room.nextDeadline()).toBeNull();
  });

  test("ganzes Spiel bis zur Rangliste, danach darf jeder zurueck in die Lobby", () => {
    const { send, act, advance, room } = setup();
    send("c1", { type: "start" });
    let last: Out = [];
    for (const [i, c] of (["c1", "c2", "c3"] as const).entries()) {
      act(c, { type: "ready" });
      advance(3000);
      const p = room.timeUp();
      if (i === 1) {
        last = act("c1", { type: "correct", wordIndex: view(p, "c1")!.wordIndex }); // Anna wertet Bens Wort
        expect(view(last, "c2")!.scores["id-ben"]).toBe(1);
      }
      advance(30_000);
      room.timeUp();
      last = act("c3", { type: "next" });
    }
    const fin = view(last, "c2")!;
    expect(fin.phase).toBe("final");
    expect(fin.ranking![0]).toMatchObject({ id: "id-ben", score: 1, place: 1 });
    const back = send("c3", { type: "restart" });
    expect(back.every((o) => o.msg.type === "lobby")).toBe(true);
  });
});

describe("Stirnraten-Modul: Eingaben", () => {
  const m = stirnratenModule;

  test("Optionen: Standard, Teilangaben und ungueltige Werte", () => {
    expect(m.parseOptions(undefined)).toEqual({ categoryIds: DEFAULT_CATEGORY_IDS, seconds: 60, rounds: 1, difficulty: "normal" });
    expect(m.parseOptions({ seconds: 90 })).toEqual({ categoryIds: DEFAULT_CATEGORY_IDS, seconds: 90, rounds: 1, difficulty: "normal" });
    for (const bad of [null, 5, "x", [], { rounds: 4 }, { categoryIds: ["nix"] }, { seconds: "60" }]) {
      expect(m.parseOptions(bad), JSON.stringify(bad)).toBeNull();
    }
  });

  test("Eigene Rundenzeit: ganze Sekunden von 10 bis 300", () => {
    for (const ok of [10, 45, 77, 300]) expect(m.parseOptions({ seconds: ok })?.seconds, String(ok)).toBe(ok);
    for (const bad of [9, 301, 0, -1, 12.5, "60", NaN, Infinity, null]) {
      expect(m.parseOptions({ seconds: bad }), String(bad)).toBeNull();
    }
  });

  test("Kategorien: leere Auswahl und unbekannte IDs werden abgelehnt, Mischung nutzt alle gewaehlten", () => {
    expect(m.parseOptions({ categoryIds: [] })).toBeNull();
    expect(m.parseOptions({ categoryIds: ["tiere", "nix"] })).toBeNull();
    expect(m.parseOptions({ categoryIds: "tiere" })).toBeNull();
    expect(m.parseOptions({ categoryIds: ["tiere", "essen"] })?.categoryIds).toEqual(["tiere", "essen"]);
    const s = m.create(
      [{ id: "a", name: "A" }, { id: "b", name: "B" }],
      { categoryIds: ["tiere", "essen"], seconds: 30, rounds: 1, difficulty: "normal" },
      () => 0,
      0,
    );
    expect(new Set(s.words)).toEqual(new Set(wordsOf(["tiere", "essen"])));
  });

  test("randomOptions: 5 zufaellige Kategorien, Rest bleibt Standard", () => {
    const o = m.randomOptions!(() => 0.5);
    expect(o.categoryIds).toHaveLength(5);
    expect(o.seconds).toBe(60);
    expect(DEFAULT_CATEGORY_IDS).toHaveLength(5);
  });

  test("Aktionen: gueltige werden erkannt, timeUp und Muell nicht", () => {
    expect(m.parseAction({ type: "ready" })).toEqual({ type: "ready" });
    expect(m.parseAction({ type: "correct", wordIndex: 3 })).toEqual({ type: "correct", wordIndex: 3 });
    for (const bad of [{ type: "timeUp" }, { type: "correct" }, { type: "pass", wordIndex: -1 }, { type: "pass", wordIndex: 1.5 }, { type: "pass", wordIndex: "1" }]) {
      expect(m.parseAction(bad), JSON.stringify(bad)).toBeNull();
    }
  });
});
