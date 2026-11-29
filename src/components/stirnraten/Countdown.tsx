"use client";

import { useEffect, useState } from "react";

/**
 * Serverzeit (ms), die sich selbst alle 200 ms aktualisiert, solange `active` gilt.
 * `clockOffset` = Serveruhr minus lokale Uhr; im Ein-Handy-Modus 0.
 * Vor der ersten Messung `null` (Date.now() darf nicht im Render stehen: Prerender/Hydration).
 */
export function useNow(clockOffset: number, active: boolean): number | null {
  const [local, setLocal] = useState<number | null>(null);
  useEffect(() => {
    if (!active) return;
    const tick = () => setLocal(Date.now());
    tick();
    const id = setInterval(tick, 200);
    return () => {
      clearInterval(id);
      setLocal(null); // beim nächsten Zug nicht mit der alten Zeit starten
    };
  }, [active]);
  return local === null ? null : local + clockOffset;
}

/** Große Zahl für den Countdown 3-2-1 bis `startsAt`. */
export function CountdownNumber({ startsAt, now }: { startsAt: number; now: number | null }) {
  const left = now === null ? 3 : Math.max(1, Math.ceil((startsAt - now) / 1000));
  return (
    <p className="text-center text-9xl font-extrabold tabular-nums" aria-live="assertive">
      {left}
    </p>
  );
}

/** Restzeit der Runde in ganzen Sekunden (nie unter 0). */
export function TimeLeft({ endsAt, now }: { endsAt: number; now: number | null }) {
  const left = now === null ? null : Math.max(0, Math.ceil((endsAt - now) / 1000));
  return (
    <p
      className={`text-center text-6xl font-extrabold tabular-nums ${left !== null && left <= 10 ? "text-red-600" : ""}`}
      aria-label={left === null ? undefined : `Noch ${left} Sekunden`}
    >
      {left ?? "…"}
    </p>
  );
}
