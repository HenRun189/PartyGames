export type TiltState = "neutral" | "down" | "up";
export type TiltEvent = "correct" | "pass";

/** Ab diesem Kippwinkel (Grad) zählt eine Bewegung. */
export const TILT_THRESHOLD = 45;
/** Unter diesem Winkel gilt das Handy wieder als „in der Mitte“ (Hysterese gegen Zittern). */
export const NEUTRAL_BELOW = 30;

/**
 * Kippwinkel des Bildschirms gegenüber der Senkrechten (Handy an der Stirn = 0°), in Grad:
 * positiv = Bildschirm schaut zum Boden (nach unten gekippt), negativ = zur Decke.
 * Unabhängig davon, ob das Handy hoch oder quer gehalten wird. `null`, wenn der Sensor nichts liefert.
 */
export function tiltFromOrientation(beta: number | null, gamma: number | null): number | null {
  if (beta === null || gamma === null || !Number.isFinite(beta) || !Number.isFinite(gamma)) return null;
  const rad = Math.PI / 180;
  // Senkrechte Komponente der Bildschirm-Normalen: cos(beta) * cos(gamma) (+1 = Bildschirm nach oben)
  const up = Math.max(-1, Math.min(1, Math.cos(beta * rad) * Math.cos(gamma * rad)));
  const tilt = -Math.asin(up) / rad;
  return tilt === 0 ? 0 : tilt; // kein -0
}

/**
 * Reine Zustandsmaschine für die Kippsteuerung. `beta` ist der Kippwinkel aus `tiltFromOrientation`
 * (positiv = nach unten). Ein Ereignis gibt es nur beim Übergang aus „neutral“; vor der nächsten
 * Bewegung muss das Handy wieder in die Mitte (< 30°).
 */
export function classifyTilt(
  beta: number,
  previous: TiltState,
): { state: TiltState; event: TiltEvent | null } {
  if (!Number.isFinite(beta)) return { state: previous, event: null };
  if (previous === "neutral") {
    if (beta > TILT_THRESHOLD) return { state: "down", event: "correct" };
    if (beta < -TILT_THRESHOLD) return { state: "up", event: "pass" };
    return { state: "neutral", event: null };
  }
  if (Math.abs(beta) < NEUTRAL_BELOW) return { state: "neutral", event: null };
  // Ohne Rückkehr zur Mitte kein neues Ereignis; direkter Wechsel auf die andere Seite wird nur gemerkt.
  if (beta > TILT_THRESHOLD) return { state: "down", event: null };
  if (beta < -TILT_THRESHOLD) return { state: "up", event: null };
  return { state: previous, event: null };
}

/** Anfangszustand aus der ersten Messung: kein Ereignis, aber ein schon gekipptes Handy muss erst zur Mitte. */
export function initialTiltState(beta: number): TiltState {
  if (beta > TILT_THRESHOLD) return "down";
  if (beta < -TILT_THRESHOLD) return "up";
  return "neutral";
}
