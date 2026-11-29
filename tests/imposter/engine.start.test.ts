import { describe, expect, test } from "vitest";
import { createGame, sanitizeName } from "@/games/imposter/engine";
import type { Player } from "@/games/imposter/types";

const pair = { main: "Frage?", imposter: "Andere Frage?" };
const mk = (...names: string[]): Player[] => names.map((name, i) => ({ id: `p${i}`, name }));

describe("createGame", () => {
  test("rng 0 waehlt den ersten Spieler als Imposter, Phase answering", () => {
    const g = createGame(mk("Anna", "Ben", "Cem"), pair, () => 0);
    expect(g.imposterId).toBe("p0");
    expect(g.phase).toBe("answering");
    expect(g.winner).toBeNull();
    expect(g.answers).toEqual({});
    expect(g.votes).toEqual({});
  });

  test("rng nahe 1 waehlt den letzten Spieler", () => {
    expect(createGame(mk("A", "B", "C"), pair, () => 0.999).imposterId).toBe("p2");
  });

  test("weniger als 3 oder mehr als 10 Spieler werfen", () => {
    expect(() => createGame(mk("A", "B"), pair, () => 0)).toThrow();
    const eleven = Array.from({ length: 11 }, (_, i) => `N${i}`);
    expect(() => createGame(mk(...eleven), pair, () => 0)).toThrow();
  });

  test("10 Spieler sind erlaubt", () => {
    const ten = Array.from({ length: 10 }, (_, i) => `N${i}`);
    expect(createGame(mk(...ten), pair, () => 0).players).toHaveLength(10);
  });

  test("doppelte Namen (ohne Beachtung der Gross-/Kleinschreibung) werfen", () => {
    expect(() => createGame(mk("Anna", "anna", "Cem"), pair, () => 0)).toThrow();
  });

  test("Namen, die erst nach dem Bereinigen gleich sind, werfen", () => {
    expect(() => createGame(mk("Anna", " Anna ", "Cem"), pair, () => 0)).toThrow();
  });

  test("leerer oder nur aus Leerzeichen bestehender Name wirft", () => {
    expect(() => createGame(mk("Anna", "", "Cem"), pair, () => 0)).toThrow();
    expect(() => createGame(mk("Anna", "   ", "Cem"), pair, () => 0)).toThrow();
  });

  test("doppelte Spieler-IDs werfen", () => {
    const ps: Player[] = [{ id: "x", name: "A" }, { id: "x", name: "B" }, { id: "y", name: "C" }];
    expect(() => createGame(ps, pair, () => 0)).toThrow();
  });

  test("Namen werden im State bereinigt gespeichert", () => {
    const g = createGame(mk("  Anna  ", "Ben", "Cem"), pair, () => 0);
    expect(g.players[0].name).toBe("Anna");
  });
});

describe("sanitizeName", () => {
  test("kuerzt auf 20 Zeichen und entfernt Zeilenumbrueche", () => {
    const out = sanitizeName("  <b>Anna</b>\nX".repeat(5));
    expect(out.length).toBeLessThanOrEqual(20);
    expect(out).not.toContain("\n");
  });

  test("behaelt Emojis heil (keine halben Zeichen am Ende)", () => {
    const out = sanitizeName("😀".repeat(30));
    expect(Array.from(out).length).toBeLessThanOrEqual(20);
    expect(out).toBe(Array.from(out).join(""));
    expect(out).not.toMatch(/[\uD800-\uDBFF]$/);
  });

  test("trimmt Leerraum", () => {
    expect(sanitizeName("  Anna ")).toBe("Anna");
  });
});
