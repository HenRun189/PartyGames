"use client";

import { Card } from "@/components/ui";
import type { Clue } from "@/games/imposter/types";
import type { PlayerView } from "@/games/imposter/view";

/** „1:30“ aus Millisekunden (nie negativ). */
export function formatRemaining(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}

/** Restzeit als große Uhr; `now` ist die (Server-)Zeit in ms oder `null` vor der ersten Messung. */
export function Remaining({
  deadline,
  now,
  label = "Noch",
}: {
  deadline: number;
  now: number | null;
  label?: string;
}) {
  const left = now === null ? null : deadline - now;
  return (
    <p
      className={`text-center text-4xl font-extrabold tabular-nums ${
        left !== null && left <= 10_000 ? "text-red-600" : ""
      }`}
      aria-label={left === null ? undefined : `${label} ${formatRemaining(left)}`}
    >
      {left === null ? "…" : formatRemaining(left)}
    </p>
  );
}

export const nameOf = (view: PlayerView, id: string) => view.players.find((p) => p.id === id)?.name ?? "?";

/** Rolle / Frage / Wort des Spielers (nur der Spieler selbst darf das sehen). */
export function RoleCard({ view }: { view: PlayerView }) {
  const word = view.mode === "word";
  const imposterInWordMode = word && view.myQuestion === "";
  return (
    <Card>
      <p className="text-sm text-neutral-500">{word ? "Dein Wort" : "Deine Frage"}</p>
      {imposterInWordMode ? (
        <p className="mt-1 text-2xl font-bold text-red-600">Du bist der Imposter!</p>
      ) : (
        <p className="mt-1 break-words text-2xl font-bold">{view.myQuestion}</p>
      )}
      {imposterInWordMode && view.myHint && (
        <p className="mt-2">
          Tipp: Das Wort gehört zur Kategorie <b className="break-words">{view.myHint}</b>.
        </p>
      )}
    </Card>
  );
}

/** Die Hinweiswörter nach Runden gruppiert; leere Einträge sind übersprungene Züge. */
export function ClueList({ view }: { view: PlayerView }) {
  if (view.clues.length === 0) return null;
  const rounds = [...new Set(view.clues.map((c) => c.round))];
  return (
    <div className="flex flex-col gap-3">
      {rounds.map((r) => (
        <Card key={r} className="flex flex-col divide-y divide-neutral-200 dark:divide-neutral-800">
          {rounds.length > 1 && <p className="pb-2 text-sm text-neutral-500">Runde {r}</p>}
          {view.clues
            .filter((c: Clue) => c.round === r)
            .map((c, i) => (
              <div key={i} className="flex justify-between gap-4 py-2">
                <span className="break-all font-semibold">{nameOf(view, c.playerId)}</span>
                <span className={`break-words text-right ${c.text === "" ? "text-neutral-400" : ""}`}>
                  {c.text === "" ? "übersprungen" : c.text}
                </span>
              </div>
            ))}
        </Card>
      ))}
    </div>
  );
}

/** Ergebnis: Sieger, Imposter, Frage(n) bzw. Wort, Verdacht oder Stimmen; bei Wörtern die Hinweisliste. */
export function ResultView({ view }: { view: PlayerView }) {
  const r = view.result;
  if (!r) return null;
  const counts = new Map<string, number>();
  for (const t of Object.values(r.votes)) counts.set(t, (counts.get(t) ?? 0) + 1);
  return (
    <div className="flex flex-col gap-4">
      <Card className="text-center">
        <p className="text-2xl font-bold">
          {r.winner === "group" ? "Die Gruppe gewinnt! 🎉" : "Der Imposter gewinnt! 😈"}
        </p>
        <p className="mt-2">
          Der Imposter war <span className="break-all font-bold">{nameOf(view, r.imposterId)}</span>.
        </p>
      </Card>
      <Card>
        {r.pair.imposter === "" ? (
          <p>
            Das Wort war: <b className="break-words">{r.pair.main}</b>
          </p>
        ) : (
          <>
            <p className="text-sm text-neutral-500">Frage der Gruppe</p>
            <p className="break-words font-semibold">{r.pair.main}</p>
            <p className="mt-3 text-sm text-neutral-500">Frage des Imposters</p>
            <p className="break-words font-semibold">{r.pair.imposter}</p>
          </>
        )}
      </Card>
      {view.flow === "local" ? (
        <Card>
          <p>
            Ihr habt <b className="break-all">{r.accusedId ? nameOf(view, r.accusedId) : "?"}</b> verdächtigt.
          </p>
        </Card>
      ) : (
        <Card>
          <p className="mb-2 text-sm text-neutral-500">Stimmen</p>
          {view.players.map((p) => (
            <div key={p.id} className="flex justify-between gap-4 py-1">
              <span className="break-all">{p.name}</span>
              <span>
                {counts.get(p.id) ?? 0} · wählte {Object.hasOwn(r.votes, p.id) ? nameOf(view, r.votes[p.id]) : "–"}
              </span>
            </div>
          ))}
        </Card>
      )}
      {view.mode === "word" && view.clues.length > 0 && (
        <div className="flex flex-col gap-2">
          <p className="text-sm text-neutral-500">Eure Hinweise</p>
          <ClueList view={view} />
        </div>
      )}
    </div>
  );
}
