"use client";

import { useState } from "react";
import { Button, Card } from "@/components/ui";
import type { View } from "@/games/betbuddy/types";
import { MAX_BID } from "@/games/betbuddy/engine";

type Props = {
  view: View;
  /** Ein Handy: `local` – jeder darf alles, die Tasten gehören immer dem Team, das dran ist. */
  local?: boolean;
  /** Online: die eigene Spieler-ID (wer zählen darf). */
  meId?: string;
  send(action: unknown): void;
  onRestart(): void;
};

const teamName = (v: View, id: string | null) => v.teams.find((t) => t.id === id)?.name ?? "?";
const members = (v: View, id: string | null) =>
  v.teams.find((t) => t.id === id)?.members.map((m) => m.name).join(" & ") ?? "";

function Scores({ view }: { view: View }) {
  return (
    <div className="flex flex-wrap gap-2">
      {view.teams.map((t) => (
        <div
          key={t.id}
          className={`flex-1 rounded-2xl border-2 px-3 py-2 text-center ${
            t.id === view.myTeamId ? "border-violet-500" : "border-neutral-700"
          } bg-neutral-900`}
        >
          <p className="text-sm text-neutral-300">{t.name}</p>
          <p className="text-2xl font-extrabold">{t.score}</p>
          <p className="break-words text-xs text-neutral-500">{t.members.map((m) => m.name).join(" & ")}</p>
        </div>
      ))}
    </div>
  );
}

/** +/- Zähler für das Gebot. */
function Counter({ value, min, onChange }: { value: number; min: number; onChange(v: number): void }) {
  return (
    <div className="flex items-center justify-center gap-4">
      <Button variant="secondary" className="!w-16" aria-label="Weniger" onClick={() => onChange(Math.max(min, value - 1))}>
        −
      </Button>
      <span className="min-w-20 text-center text-6xl font-extrabold tabular-nums">{value}</span>
      <Button variant="secondary" className="!w-16" aria-label="Mehr" onClick={() => onChange(Math.min(MAX_BID, value + 1))}>
        +
      </Button>
    </div>
  );
}

function BidControl({ view, send }: { view: View; send(a: unknown): void }) {
  const [amount, setAmount] = useState(view.bid + 1);
  const opening = view.bidderTeamId === null;
  return (
    <div className="flex flex-col gap-3">
      <Counter value={amount} min={view.bid + 1} onChange={setAmount} />
      <Button onClick={() => send({ type: "bid", amount })}>{opening ? `Ich biete ${amount}` : `Überbieten auf ${amount}`}</Button>
      {!opening && (
        <Button variant="secondary" onClick={() => send({ type: "pass" })}>
          Passen
        </Button>
      )}
    </div>
  );
}

export function BetBuddyBoard({ view, local = false, meId, send, onRestart }: Props) {
  const mine = (teamId: string | null) => local || (teamId !== null && teamId === view.myTeamId);
  const bidder = view.bidderTeamId;
  const header = (
    <>
      <p className="text-center text-sm text-neutral-300">
        Frage {view.round} von {view.total}
      </p>
      <Card>
        <p className="break-words text-xl font-bold">{view.question}</p>
      </Card>
    </>
  );

  if (view.phase === "final") {
    const ranking = [...view.teams].sort((a, b) => b.score - a.score);
    return (
      <div className="flex flex-col gap-4">
        <Card className="text-center">
          <p className="text-2xl font-extrabold">
            {view.winners && view.winners.length > 1
              ? `Gleichstand: ${view.winners.map((id) => teamName(view, id)).join(" & ")}`
              : `${teamName(view, view.winners?.[0] ?? null)} gewinnt! 🎉`}
          </p>
        </Card>
        <Card className="flex flex-col gap-2">
          {ranking.map((t) => (
            <div key={t.id} className="flex justify-between gap-3">
              <span className="font-semibold">
                {t.name} <span className="text-sm text-neutral-500">{t.members.map((m) => m.name).join(" & ")}</span>
              </span>
              <span className="font-extrabold">{t.score}</span>
            </div>
          ))}
        </Card>
        <Button onClick={onRestart}>{local ? "Nochmal spielen" : "Zurück zur Lobby"}</Button>
      </div>
    );
  }

  if (view.phase === "bidding") {
    const turn = view.turnTeamId;
    return (
      <div className="flex flex-col gap-4">
        <Scores view={view} />
        {header}
        <Card className="text-center">
          <p className="text-sm text-neutral-300">Höchstes Gebot</p>
          <p className="text-4xl font-extrabold">{view.bid === 0 ? "–" : view.bid}</p>
          {bidder && <p className="text-neutral-300">von {teamName(view, bidder)}</p>}
        </Card>
        <p className="text-center text-lg font-bold">
          {teamName(view, turn)} ist dran{local ? ` (${members(view, turn)})` : mine(turn) ? " – ihr!" : ""}
        </p>
        {mine(turn) ? (
          <BidControl key={`${view.bid}-${turn}`} view={view} send={send} />
        ) : (
          <p className="text-center text-neutral-300">Warte auf das Gebot von {teamName(view, turn)} …</p>
        )}
      </div>
    );
  }

  if (view.phase === "challenge") {
    const canChallenge = local || (view.myTeamId !== null && view.myTeamId !== bidder);
    return (
      <div className="flex flex-col gap-4">
        <Scores view={view} />
        {header}
        <Card className="text-center">
          <p className="text-lg">
            <b>{teamName(view, bidder)}</b> muss <b className="text-3xl">{view.bid}</b> schaffen.
          </p>
        </Card>
        {canChallenge ? (
          <>
            <p className="text-center text-neutral-300">Glaubt ihr das – oder soll es bewiesen werden?</p>
            <Button onClick={() => send({ type: "prove" })}>Beweisen!</Button>
            <Button variant="secondary" onClick={() => send({ type: "accept" })}>
              Stimmt, glauben wir
            </Button>
          </>
        ) : (
          <p className="text-center text-neutral-300">Die anderen entscheiden, ob ihr es beweisen müsst …</p>
        )}
      </div>
    );
  }

  if (view.phase === "perform") {
    const performer = view.teams.flatMap((t) => t.members).find((m) => m.id === view.performerId);
    // Der Partner des Bieters zählt; ohne bekannten Partner (nur ein Handy) darf jeder aus dem Bieter-Team.
    const canCount = local || (view.performerId !== null ? view.performerId === meId : view.myTeamId === bidder);
    return (
      <div className="flex flex-col gap-4">
        <Scores view={view} />
        {header}
        <Card className="text-center">
          <p className="text-sm text-neutral-300">{performer ? `${performer.name} zählt herunter` : "Noch zu schaffen"}</p>
          <p className="text-7xl font-extrabold tabular-nums">{view.remaining}</p>
        </Card>
        {canCount ? (
          <Button onClick={() => send({ type: "count" })}>− 1 (eine Antwort geschafft)</Button>
        ) : (
          <p className="text-center text-neutral-300">{performer?.name ?? "Der Partner"} nennt die Antworten laut …</p>
        )}
        {(local || view.myTeamId === bidder) && (
          <Button variant="secondary" onClick={() => send({ type: "giveUp" })}>
            Aufgeben
          </Button>
        )}
      </div>
    );
  }

  // result
  const o = view.outcome!;
  const text =
    o.reason === "accepted"
      ? `${teamName(view, o.winnerTeamId)} bekommt den Punkt – das Gebot wurde geglaubt.`
      : o.reason === "done"
        ? `Geschafft! ${teamName(view, o.winnerTeamId)} bekommt den Punkt.`
        : `Nicht geschafft: ${teamName(view, o.winnerTeamId)} bekommt den Punkt.`;
  return (
    <div className="flex flex-col gap-4">
      <Scores view={view} />
      {header}
      <Card className="text-center">
        <p className="text-lg font-bold">{text}</p>
      </Card>
      <Button onClick={() => send({ type: "next" })}>{view.round >= view.total ? "Ergebnis" : "Nächste Frage"}</Button>
    </div>
  );
}
