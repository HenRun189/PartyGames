"use client";

import { useState } from "react";
import { Button, Card } from "@/components/ui";
import { ZONES } from "@/games/mindmatch/engine";
import type { View } from "@/games/mindmatch/types";

type Props = {
  view: View;
  /** Ein Handy: die Gruppe rät gemeinsam, der Geber sieht das Ziel nur kurz nach dem Weitergeben. */
  local?: boolean;
  /** Online: die eigene Spieler-ID. */
  meId?: string;
  send(action: unknown): void;
  onRestart(): void;
};

const ZONE_FILL = ["rgb(255 210 63 / 0.25)", "rgb(255 210 63 / 0.5)", "rgb(255 210 63 / 0.9)"];

/** Skala mit Polen; mit Ziel zeigt sie die Punktezonen (außen 2, daneben 3, Mitte 4). */
function Scale({
  view,
  target,
  markers = [],
  value,
  onChange,
}: {
  view: View;
  target?: number | null;
  markers?: Array<{ value: number; label: string }>;
  value?: number;
  onChange?(v: number): void;
}) {
  const zones = [...ZONES].reverse(); // außen zuerst, damit die Mitte oben liegt
  return (
    <div className="flex flex-col gap-3">
      <div className="flex justify-between gap-3 text-base font-extrabold">
        <span className="break-words">{view.left}</span>
        <span className="break-words text-right">{view.right}</span>
      </div>
      <div className="relative h-16 overflow-hidden rounded-2xl border-2 border-neutral-700 bg-neutral-800">
        {target != null &&
          zones.map((z, i) => (
            <div
              key={z.max}
              className="absolute inset-y-0 flex items-end justify-center pb-0.5 text-[11px] font-bold text-neutral-900"
              style={{
                left: `${Math.max(0, target - z.max)}%`,
                width: `${Math.min(100, target + z.max) - Math.max(0, target - z.max)}%`,
                background: ZONE_FILL[i],
              }}
            >
              {z.max === 4 ? z.points : ""}
            </div>
          ))}
        {target != null && (
          <div className="absolute inset-y-0 w-0.5 bg-white" style={{ left: `${target}%` }} aria-label="Ziel" />
        )}
        {markers.map((m, i) => (
          <div
            key={i}
            className="absolute top-1 -translate-x-1/2 rounded-full bg-violet-600 px-2 text-xs font-extrabold text-white"
            style={{ left: `${m.value}%` }}
            title={m.label}
          >
            {m.label.slice(0, 3)}
          </div>
        ))}
        {value !== undefined && (
          <div
            className="absolute inset-y-0 w-1.5 -translate-x-1/2 rounded-full bg-violet-600"
            style={{ left: `${value}%` }}
            aria-hidden
          />
        )}
      </div>
      {onChange && value !== undefined && (
        <input
          type="range"
          min={0}
          max={100}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="h-10 w-full accent-violet-600"
          aria-label="Position auf der Skala"
        />
      )}
    </div>
  );
}

function LocalClue({ view, send }: { view: View; send(a: unknown): void }) {
  const [shown, setShown] = useState(false);
  if (!shown) {
    return (
      <Card className="flex flex-col gap-3 text-center">
        <p className="text-lg font-bold">Gib das Handy an die Person, die den Hinweis gibt.</p>
        <p className="text-neutral-300">Die anderen schauen weg!</p>
        <Button onClick={() => setShown(true)}>Ich bin&apos;s – Ziel zeigen</Button>
      </Card>
    );
  }
  return (
    <div className="flex flex-col gap-4">
      <Scale view={view} target={view.target} />
      <p className="text-center text-neutral-300">
        Nenne etwas (z. B. ein Hobby), das für dich genau an der weißen Linie liegt – ohne Zahlen und ohne die Pole zu benutzen.
      </p>
      <Button onClick={() => send({ type: "ready" })}>Hinweis gegeben – Handy zurück an die Gruppe</Button>
    </div>
  );
}

function Guess({ view, send }: { view: View; send(a: unknown): void }) {
  const [value, setValue] = useState(50);
  return (
    <div className="flex flex-col gap-4">
      <Scale view={view} value={value} onChange={setValue} />
      <Button onClick={() => send({ type: "guess", value })}>Hier einrasten</Button>
    </div>
  );
}

function Scores({ view }: { view: View }) {
  return (
    <div className="flex flex-wrap gap-2">
      {view.scores.map((p) => (
        <div key={p.id} className="flex-1 rounded-2xl border-2 border-neutral-700 bg-neutral-900 px-3 py-2 text-center">
          <p className="break-all text-sm text-neutral-300">{p.name}</p>
          <p className="text-xl font-extrabold">{p.score}</p>
        </div>
      ))}
    </div>
  );
}

export function MindMatchBoard({ view, local = false, meId, send, onRestart }: Props) {
  const isGiver = !local && meId === view.giverId;
  const head = (
    <p className="text-center text-sm text-neutral-300">
      Runde {view.round} von {view.total}
      {!local && ` · ${view.giverName} gibt den Hinweis`}
    </p>
  );

  if (view.phase === "final") {
    const ranking = [...view.scores].sort((a, b) => b.score - a.score);
    return (
      <div className="flex flex-col gap-4">
        <Card className="text-center">
          <p className="text-sm text-neutral-300">Gruppen-Punkte</p>
          <p className="text-4xl font-extrabold">
            {view.teamScore} <span className="text-lg text-neutral-300">von {view.maxTeamScore}</span>
          </p>
        </Card>
        {!local && (
          <Card className="flex flex-col gap-2">
            {ranking.map((p) => (
              <div key={p.id} className="flex justify-between gap-3">
                <span className="break-all font-semibold">{p.name}</span>
                <span className="font-extrabold">{p.score}</span>
              </div>
            ))}
          </Card>
        )}
        <Button onClick={onRestart}>{local ? "Nochmal spielen" : "Zurück zur Lobby"}</Button>
      </div>
    );
  }

  if (view.phase === "clue") {
    return (
      <div className="flex flex-col gap-4">
        {head}
        {local ? (
          <LocalClue key={view.round} view={view} send={send} />
        ) : isGiver ? (
          <>
            <Scale view={view} target={view.target} />
            <p className="text-center text-neutral-300">
              Nenne etwas, das für dich genau an der weißen Linie liegt – ohne Zahlen und ohne die Pole zu benutzen. Sag es
              laut.
            </p>
            <Button onClick={() => send({ type: "ready" })}>Hinweis gegeben</Button>
          </>
        ) : (
          <Card className="text-center">
            <p className="text-lg font-bold">{view.giverName} überlegt sich einen Hinweis …</p>
            <p className="mt-2 text-neutral-300">
              Skala: {view.left} ↔ {view.right}
            </p>
          </Card>
        )}
      </div>
    );
  }

  if (view.phase === "guess") {
    const rated = meId !== undefined && view.guessedIds.includes(meId);
    return (
      <div className="flex flex-col gap-4">
        {head}
        {local ? (
          <Guess view={view} send={send} />
        ) : isGiver ? (
          <>
            <Scale view={view} target={view.target} />
            <p className="text-center text-neutral-300">Die anderen raten gerade ({view.guessedIds.length} fertig).</p>
          </>
        ) : rated ? (
          <Card className="text-center">
            <p className="text-lg font-bold">Eingerastet ✓</p>
            <p className="mt-2 text-neutral-300">Warte auf die anderen …</p>
          </Card>
        ) : (
          <Guess view={view} send={send} />
        )}
      </div>
    );
  }

  // reveal
  const r = view.last!;
  const names = new Map(view.scores.map((p) => [p.id, p.name]));
  const markers = Object.entries(r.guesses).map(([id, v]) => ({ value: v, label: local ? "Wir" : (names.get(id) ?? "?") }));
  return (
    <div className="flex flex-col gap-4">
      {head}
      <Scale view={view} target={r.target} markers={markers} />
      <Card className="flex flex-col gap-1">
        {Object.entries(r.points).map(([id, pts]) => (
          <div key={id} className="flex justify-between gap-3">
            <span className="break-all font-semibold">{local ? "Eure Punkte" : (names.get(id) ?? "?")}</span>
            <span className="font-extrabold">+{pts}</span>
          </div>
        ))}
        {!local && (
          <div className="flex justify-between gap-3 text-neutral-300">
            <span className="break-all">{view.giverName} (Geber, Durchschnitt)</span>
            <span className="font-extrabold">+{r.giverPoints}</span>
          </div>
        )}
      </Card>
      {!local && <Scores view={view} />}
      <Button onClick={() => send({ type: "next" })}>{view.round >= view.total ? "Ergebnis" : "Nächste Runde"}</Button>
    </div>
  );
}
