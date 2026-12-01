import { describe, expect, test } from "vitest";
import { sanitizeName } from "@/games/imposter/engine";
import { autoName, fillNames } from "@/lib/names";

describe("autoName", () => {
  test("kleinste freie Nummer, Gross-/Kleinschreibung egal", () => {
    expect(autoName([])).toBe("Spieler 1");
    expect(autoName(["Spieler 1", "spieler 2"])).toBe("Spieler 3");
    expect(autoName(["Spieler 2"])).toBe("Spieler 1");
  });
});

describe("fillNames (Ein-Handy-Setup)", () => {
  test("leere Felder werden Spieler N, eingetippte bleiben", () => {
    expect(fillNames(["", "Anna", "  "], sanitizeName)).toEqual(["Spieler 1", "Anna", "Spieler 2"]);
  });

  test("von Hand getipptes 'Spieler 2' kollidiert nicht mit automatischen Namen", () => {
    expect(fillNames(["", "Spieler 1", ""], sanitizeName)).toEqual(["Spieler 2", "Spieler 1", "Spieler 3"]);
  });
});
