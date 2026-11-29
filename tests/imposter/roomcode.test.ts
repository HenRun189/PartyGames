import { describe, expect, test } from "vitest";
import { generateRoomCode, normalizeRoomCode, ROOM_CODE_ALPHABET } from "@/lib/roomCode";

describe("roomCode", () => {
  test("Alphabet enthaelt weder O, I, 0 noch 1", () => {
    for (const ch of "OI01") expect(ROOM_CODE_ALPHABET).not.toContain(ch);
  });

  test("generateRoomCode liefert 4 Zeichen aus dem Alphabet", () => {
    for (const r of [0, 0.5, 0.999999]) {
      const code = generateRoomCode(() => r);
      expect(code).toHaveLength(4);
      for (const ch of code) expect(ROOM_CODE_ALPHABET).toContain(ch);
    }
  });

  test("normalizeRoomCode macht Grossbuchstaben und trimmt", () => {
    expect(normalizeRoomCode(" ab2c ")).toBe("AB2C");
  });

  test("normalizeRoomCode lehnt falsche Laenge und verbotene Zeichen ab", () => {
    expect(normalizeRoomCode("ABC")).toBeNull();
    expect(normalizeRoomCode("ABCDE")).toBeNull();
    expect(normalizeRoomCode("AB0C")).toBeNull();
    expect(normalizeRoomCode("ABIC")).toBeNull();
    expect(normalizeRoomCode("AB C")).toBeNull();
  });
});
