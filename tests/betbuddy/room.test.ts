import { describe, expect, test } from "vitest";
import { GameRoom } from "../../server/room";

function room(n: number) {
  const r = new GameRoom(() => 0, () => 1_000_000);
  for (let i = 0; i < n; i++) {
    r.handle(`c${i}`, { type: "join", playerId: `id${i}`, secret: `secret-${i}-0123456789abcdef`, name: "" });
  }
  r.handle("c0", { type: "selectGame", gameId: "betbuddy" });
  return r;
}

describe("BetBuddy im Raum", () => {
  test("ungerade Spielerzahl: Start wird mit Fehlermeldung abgelehnt", () => {
    const out = room(5).handle("c0", { type: "start" });
    expect(out).toHaveLength(1);
    expect(out[0].msg).toMatchObject({ type: "error" });
  });

  test("4 Spieler: Start schickt jedem die Sicht, Bieten läuft über Aktionen", () => {
    const r = room(4);
    const started = r.handle("c0", { type: "start" });
    expect(started.filter((o) => o.msg.type === "view")).toHaveLength(4);
    const out = r.handle("c0", { type: "action", action: { type: "bid", amount: 3 } });
    const view = out.find((o) => o.to === "c2")!.msg as { type: "view"; view: { bid: number; myTeamId: string } };
    expect(view.view).toMatchObject({ bid: 3, myTeamId: "t1" });
    // falsches Team ignoriert
    expect(r.handle("c0", { type: "action", action: { type: "bid", amount: 9 } })).toEqual([]);
  });
});
