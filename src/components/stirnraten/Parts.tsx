import { Card } from "@/components/ui";
import type { View } from "@/games/stirnraten/types";

/** Punktestand aller Spieler; der Ratende ist hervorgehoben. */
export function Scoreboard({ view }: { view: View }) {
  return (
    <Card>
      <ul className="flex flex-col gap-1">
        {view.players.map((p) => (
          <li key={p.id} className="flex justify-between gap-2">
            <span className={`break-all ${p.id === view.guesserId ? "font-bold" : ""}`}>
              {p.name}
              {p.id === view.guesserId && <span className="text-neutral-500"> · rät</span>}
            </span>
            <span className="tabular-nums">{view.scores[p.id]}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

/** Liste der Wörter des Zuges mit „richtig“ / „weiter“. */
export function TurnLog({ view }: { view: View }) {
  const correct = view.log.filter((l) => l.result === "correct").length;
  return (
    <Card>
      <p className="mb-2 font-semibold">
        {view.guesserName}: {correct} {correct === 1 ? "Wort" : "Wörter"} richtig
      </p>
      {view.log.length === 0 ? (
        <p className="text-neutral-500">Kein Wort gespielt.</p>
      ) : (
        <ul className="flex flex-col gap-1">
          {view.log.map((l, i) => (
            <li key={i} className="flex justify-between gap-2">
              <span className="break-all">{l.word}</span>
              <span className={l.result === "correct" ? "text-green-600" : "text-neutral-500"}>
                {l.result === "correct" ? "richtig ✓" : "weiter"}
              </span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

/** Rangliste am Spielende; Gleichstand teilt den Platz. */
export function Ranking({ view }: { view: View }) {
  return (
    <Card>
      <p className="mb-2 text-xl font-bold">Rangliste</p>
      <ol className="flex flex-col gap-1">
        {(view.ranking ?? []).map((r) => (
          <li key={r.id} className="flex justify-between gap-2">
            <span className="break-all">
              {r.place}. {r.name}
            </span>
            <span className="tabular-nums">{r.score}</span>
          </li>
        ))}
      </ol>
    </Card>
  );
}

/** „Zug 2 von 6 · Durchgang 1/2“ */
export function TurnInfo({ view }: { view: View }) {
  return (
    <p className="text-center text-sm text-neutral-500">
      Zug {view.turn + 1} von {view.totalTurns}
      {view.rounds > 1 && ` · Durchgang ${view.round}/${view.rounds}`}
    </p>
  );
}
