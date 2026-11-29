import { describe, expect, test } from "vitest";
import { classifyTilt, tiltFromOrientation, type TiltState } from "@/lib/tilt";

/** Spielt Winkel nacheinander durch und sammelt die Ereignisse. */
function run(angles: number[], start: TiltState = "neutral") {
  let state = start;
  const events: string[] = [];
  for (const a of angles) {
    const r = classifyTilt(a, state);
    state = r.state;
    if (r.event) events.push(r.event);
  }
  return { state, events };
}

describe("classifyTilt", () => {
  test("Kippen nach unten (>45°) ist richtig", () => {
    expect(classifyTilt(60, "neutral")).toEqual({ state: "down", event: "correct" });
  });

  test("Kippen nach oben (<-45°) ist weiter", () => {
    expect(classifyTilt(-60, "neutral")).toEqual({ state: "up", event: "pass" });
  });

  test("kleine Winkel loesen nichts aus, Schwelle genau 45° noch nicht", () => {
    expect(classifyTilt(0, "neutral")).toEqual({ state: "neutral", event: null });
    expect(classifyTilt(30, "neutral")).toEqual({ state: "neutral", event: null });
    expect(classifyTilt(45, "neutral")).toEqual({ state: "neutral", event: null });
    expect(classifyTilt(-45, "neutral")).toEqual({ state: "neutral", event: null });
  });

  test("kein zweites Ereignis, solange das Handy unten bleibt", () => {
    expect(run([50, 60, 80, 70]).events).toEqual(["correct"]);
  });

  test("erst nach Rueckkehr zur Mitte (<30°) zaehlt die naechste Bewegung", () => {
    expect(run([60, 40, 60]).events).toEqual(["correct"]); // 40° ist noch nicht zurueck
    expect(run([60, 10, 60]).events).toEqual(["correct", "correct"]);
    expect(run([60, 0, -60]).events).toEqual(["correct", "pass"]);
  });

  test("direkter Wechsel von unten nach oben ohne Mitte gibt kein Ereignis", () => {
    const r = run([60, -60]);
    expect(r.events).toEqual(["correct"]);
    expect(r.state).toBe("up");
  });

  test("Ausgang unten/oben (z. B. Handy lag flach) loest nichts aus, bis es neutral war", () => {
    expect(run([-80, -85], "up").events).toEqual([]);
    expect(run([-80, 0, -80], "up").events).toEqual(["pass"]);
  });

  test("Nicht-Zahlen bleiben im Zustand", () => {
    expect(classifyTilt(NaN, "down")).toEqual({ state: "down", event: null });
  });
});

describe("tiltFromOrientation", () => {
  test("Handy hochkant (Stirn): ca. 0°", () => {
    expect(tiltFromOrientation(90, 0)).toBeCloseTo(0, 5);
  });

  test("Handy quer an der Stirn: ca. 0°", () => {
    expect(tiltFromOrientation(0, 90)).toBeCloseTo(0, 5);
    expect(tiltFromOrientation(0, -90)).toBeCloseTo(0, 5);
  });

  test("Bildschirm zeigt zum Boden: positiv, zur Decke: negativ", () => {
    expect(tiltFromOrientation(135, 0)).toBeCloseTo(45, 5); // Oberkante nach vorn, Schirm schaut nach unten
    expect(tiltFromOrientation(45, 0)).toBeCloseTo(-45, 5);
    expect(tiltFromOrientation(0, 0)).toBeCloseTo(-90, 5); // flach, Schirm nach oben
  });

  test("fehlende Sensorwerte ergeben null", () => {
    expect(tiltFromOrientation(null, 0)).toBeNull();
    expect(tiltFromOrientation(0, null)).toBeNull();
  });
});
