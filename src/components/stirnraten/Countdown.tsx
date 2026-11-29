"use client";

import { useEffect, useState } from "react";

/**
 * Serverzeit (ms), die sich selbst alle 200 ms aktualisiert, solange `active` gilt.
 * `clockOffset` = Serveruhr minus lokale Uhr; im Ein-Handy-Modus 0.
 */
export function useNow(clockOffset: number, active: boolean): number {
  const [local, setLocal] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return;
    const tick = () => setLocal(Date.now());
    tick();
    const id = setInterval(tick, 200);
    return () => clearInterval(id);
  }, [active]);
  return local + clockOffset;
}

/** Große Zahl für den Countdown 3-2-1 bis `startsAt`. */
export function CountdownNumber({ startsAt, now }: { startsAt: number; now: number }) {
  const left = Math.max(1, Math.ceil((startsAt - now) / 1000));
  return (
    <p className="text-center text-9xl font-extrabold tabular-nums" aria-live="assertive">
      {left}
    </p>
  );
}

/** Restzeit der Runde in ganzen Sekunden (nie unter 0). */
export function TimeLeft({ endsAt, now }: { endsAt: number; now: number }) {
  const left = Math.max(0, Math.ceil((endsAt - now) / 1000));
  return (
    <p
      className={`text-center text-6xl font-extrabold tabular-nums ${left <= 10 ? "text-red-600" : ""}`}
      aria-label={`Noch ${left} Sekunden`}
    >
      {left}
    </p>
  );
}
