"use client";

import type { RoomGameProps } from "@/components/games";
import { CountdownNumber, TimeLeft, useNow } from "@/components/stirnraten/Countdown";
import { Ranking, Scoreboard, TurnInfo, TurnLog } from "@/components/stirnraten/Parts";
import { Button, Card } from "@/components/ui";
import type { View } from "@/games/stirnraten/types";

/** Stirnraten online: der Ratende sieht nur Zeit und Punkte, alle anderen das Wort mit Wertungstasten. */
export function StirnratenOnlineView({ room, isHost, send, onRestart, onAbort }: RoomGameProps) {
  const view = room.view as View;
  const timed = view.phase === "countdown" || view.phase === "playing";
  const now = useNow(room.clockOffset, timed);

  if (view.phase === "final") {
    return (
      <>
        <Ranking view={view} />
        <Button onClick={onRestart}>Zurück zur Lobby</Button>
      </>
    );
  }

  let body;
  if (view.phase === "ready") {
    body = view.amGuesser ? (
      <Card className="flex flex-col gap-4 text-center">
        <p className="text-2xl font-bold">Du bist dran!</p>
        <p className="text-neutral-500">Die anderen sehen dein Wort und erklären es dir.</p>
        <Button onClick={() => send({ type: "ready" })}>Bereit</Button>
      </Card>
    ) : (
      <Card className="text-center">
        <p className="text-2xl font-bold break-words">{view.guesserName} ist dran</p>
        <p className="mt-2 text-neutral-500">Warte, bis {view.guesserName} bereit ist …</p>
      </Card>
    );
  } else if (view.phase === "countdown" && view.startsAt !== null) {
    body = (
      <Card className="flex flex-col gap-2">
        <p className="text-center text-xl font-semibold break-words">
          {view.amGuesser ? "Gleich geht’s los!" : `${view.guesserName} rät gleich`}
        </p>
        <CountdownNumber startsAt={view.startsAt} now={now} />
      </Card>
    );
  } else if (view.phase === "playing" && view.endsAt !== null) {
    body = view.amGuesser ? (
      <Card className="flex flex-col gap-3">
        <p className="text-center text-3xl font-bold">Du rätst!</p>
        <TimeLeft endsAt={view.endsAt} now={now} />
        <p className="text-center text-xl">
          Punkte: <b className="tabular-nums">{view.scores[view.guesserId]}</b>
        </p>
      </Card>
    ) : (
      <div className="flex flex-col gap-4">
        <TimeLeft endsAt={view.endsAt} now={now} />
        <Card className="text-center">
          <p className="text-neutral-500">{view.guesserName} rät:</p>
          <p className="mt-1 text-4xl font-extrabold break-words">{view.word}</p>
        </Card>
        <div className="grid grid-cols-2 gap-3">
          <Button
            className="min-h-20 text-xl !bg-green-600 hover:!bg-green-500"
            onClick={() => send({ type: "correct", wordIndex: view.wordIndex })}
          >
            Richtig
          </Button>
          <Button
            variant="secondary"
            className="min-h-20 text-xl"
            onClick={() => send({ type: "pass", wordIndex: view.wordIndex })}
          >
            Weiter
          </Button>
        </div>
      </div>
    );
  } else {
    // turnEnd
    body = (
      <>
        <TurnLog view={view} />
        <Button onClick={() => send({ type: "next" })}>
          {view.turn + 1 >= view.totalTurns ? "Zur Rangliste" : "Nächster Zug"}
        </Button>
      </>
    );
  }

  return (
    <>
      <TurnInfo view={view} />
      {body}
      <Scoreboard view={view} />
      {isHost && (
        <Button variant="secondary" onClick={onAbort}>
          Spiel abbrechen (Host)
        </Button>
      )}
    </>
  );
}
