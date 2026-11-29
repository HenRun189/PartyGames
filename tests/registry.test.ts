import { describe, expect, test } from "vitest";
import { games } from "@/games/registry";

describe("Spiele-Register", () => {
  test("Schlüssel entspricht der Modul-ID, IDs sind eindeutig", () => {
    const ids = Object.values(games).map((g) => g.id);
    expect(ids).toEqual(Object.keys(games));
    expect(new Set(ids).size).toBe(ids.length);
  });

  test("minPlayers <= maxPlayers und Namen vorhanden", () => {
    for (const g of Object.values(games)) {
      expect(g.minPlayers, g.id).toBeLessThanOrEqual(g.maxPlayers);
      expect(g.name, g.id).not.toBe("");
    }
  });

  test("parseOptions(undefined) liefert die Standardoptionen", () => {
    for (const g of Object.values(games)) expect(g.parseOptions(undefined), g.id).toEqual(g.defaultOptions);
  });

  test("parseAction lehnt Müll ab", () => {
    for (const g of Object.values(games)) {
      for (const bad of [null, undefined, 5, "x", [], {}, { type: "hack" }]) {
        expect(g.parseAction(bad), g.id).toBeNull();
      }
    }
  });
});
