"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { classifyTilt, initialTiltState, tiltFromOrientation, type TiltEvent, type TiltState } from "./tilt";

/**
 * - `unknown`: noch nicht geprüft (Server-Render)
 * - `unsupported`: kein Gerätesensor (Desktop) – nur Tasten
 * - `needsPermission`: iPhone/iPad, der Browser fragt erst nach einem Tipp
 * - `ready`: Sensor aktiv
 * - `denied`: Erlaubnis abgelehnt – nur Tasten
 */
export type TiltSupport = "unknown" | "unsupported" | "needsPermission" | "ready" | "denied";

type PermissionApi = { requestPermission?: () => Promise<"granted" | "denied"> };

/**
 * Gerätesensor für Stirnraten: ruft `onTilt` beim Kippen nach unten („correct“) bzw. oben („pass“).
 * Läuft nur, solange `active` gilt. `request()` muss aus einem Tipp heraus aufgerufen werden (iOS).
 */
export function useTilt(onTilt: (event: TiltEvent) => void, active: boolean) {
  const [support, setSupport] = useState<TiltSupport>("unknown");
  const callback = useRef(onTilt);
  useEffect(() => {
    callback.current = onTilt;
  });

  useEffect(() => {
    // Erst im Browser bekannt (Hydration-sicher), daher im Effekt statt im Render.
    /* eslint-disable react-hooks/set-state-in-effect */
    if (typeof window === "undefined" || !("DeviceOrientationEvent" in window)) {
      setSupport("unsupported");
    } else if (typeof (DeviceOrientationEvent as unknown as PermissionApi).requestPermission === "function") {
      setSupport("needsPermission");
    } else {
      setSupport("ready");
    }
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  const request = useCallback(async () => {
    const api = (typeof DeviceOrientationEvent !== "undefined"
      ? DeviceOrientationEvent
      : undefined) as unknown as PermissionApi | undefined;
    if (!api?.requestPermission) return;
    try {
      setSupport((await api.requestPermission()) === "granted" ? "ready" : "denied");
    } catch {
      setSupport("denied");
    }
  }, []);

  useEffect(() => {
    if (!active || support !== "ready") return;
    let state: TiltState | null = null; // erste Messung legt nur den Ausgangszustand fest
    let sawData = false;
    const handler = (e: DeviceOrientationEvent) => {
      const tilt = tiltFromOrientation(e.beta, e.gamma);
      if (tilt === null) return;
      if (!sawData) {
        sawData = true;
        state = initialTiltState(tilt);
        return;
      }
      const r = classifyTilt(tilt, state ?? "neutral");
      state = r.state;
      if (r.event) callback.current(r.event);
    };
    window.addEventListener("deviceorientation", handler);
    return () => window.removeEventListener("deviceorientation", handler);
  }, [active, support]);

  // Auf Desktop-Browsern feuert kein Ereignis, obwohl die API existiert: das merkt die Seite nicht,
  // die Tasten sind ohnehin immer da.
  return { support, request };
}
