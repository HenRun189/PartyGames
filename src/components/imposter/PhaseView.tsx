"use client";

import { useState } from "react";
import { Remaining, ClueList, ResultView, RoleCard, nameOf } from "@/components/imposter/Views";
import { useNow } from "@/components/stirnraten/Countdown";
import { Button, Card, inputClass } from "@/components/ui";
import type { Player } from "@/games/imposter/types";
import type { PlayerView } from "@/games/imposter/view";

type Props = {
  view: PlayerView;
  me: Player;
  isHost: boolean;
  /** Serveruhr minus lokale Uhr (ms), für die Countdowns. */
  clockOffset: number;
  send(action: unknown): void;
  onRestart(): void;
};

/** Imposter online: jeder am eigenen Handy, Abstimmung immer geheim in der App. */
export function PhaseView({ view, me, isHost, clockOffset, send, onRestart }: Props) {
  const [text, setText] = useState("");
  const timed = view.deadline !== null && view.phase !== "voting" && view.phase !== "result";
  const now = useNow(clockOffset, timed);
  const clock = timed && view.deadline !== null ? <Remaining deadline={view.deadline} now={now} /> : null;

  if (view.phase === "answering") {
    if (view.answeredIds.includes(me.id)) {
      return (
        <Card className="text-center">
          <p className="text-lg font-semibold">Antwort gesendet ✓</p>
          <p className="mt-2 text-neutral-500">
            {view.answeredIds.length} von {view.players.length} haben geantwortet.
          </p>
        </Card>
      );
    }
    return (
      <div className="flex flex-col gap-4">
        <RoleCard view={view} />
        <form
          className="flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (text.trim() === "") return;
            send({ type: "answer", text });
            setText("");
          }}
        >
          <input
            className={inputClass}
            value={text}
            maxLength={200}
            onChange={(e) => setText(e.target.value)}
            placeholder="Deine Antwort"
            autoFocus
          />
          <Button type="submit" disabled={text.trim() === ""}>
            Antwort abschicken
          </Button>
        </form>
      </div>
    );
  }

  if (view.phase === "reveal") {
    return (
      <div className="flex flex-col gap-4">
        {clock}
        <Card>
          <p className="text-sm text-neutral-500">Die Frage war:</p>
          <p className="mt-1 break-words text-xl font-bold">{view.groupQuestion}</p>
        </Card>
        <h2 className="text-xl font-bold">Alle Antworten</h2>
        <Card className="flex flex-col divide-y divide-neutral-200 dark:divide-neutral-800">
          {view.players.map((p) => (
            <div key={p.id} className="flex justify-between gap-4 py-2">
              <span className="break-all font-semibold">{p.name}</span>
              <span className="break-words text-right">
                {view.answers && Object.hasOwn(view.answers, p.id) ? view.answers[p.id] : ""}
              </span>
            </div>
          ))}
        </Card>
        <p className="text-center text-neutral-500">Diskutiert: Wer hat eine andere Frage bekommen?</p>
        <Button onClick={() => send({ type: "startVoting" })}>Abstimmen</Button>
      </div>
    );
  }

  if (view.phase === "clues") {
    const mine = view.currentId === me.id;
    const taken = view.clues.some((c) => c.text !== "" && c.text.toLowerCase() === text.trim().toLowerCase());
    return (
      <div className="flex flex-col gap-4">
        {clock}
        <RoleCard view={view} />
        <Card className="text-center">
          <p className="text-sm text-neutral-500">
            Runde {view.round}
            {view.round >= view.maxRounds ? " (letzte Runde)" : ""}
          </p>
          <p className="mt-1 text-xl font-bold break-words">
            {mine ? "Du bist dran!" : `${view.currentId ? nameOf(view, view.currentId) : "?"} ist dran`}
          </p>
        </Card>
        {mine && (
          <form
            className="flex flex-col gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              if (text.trim() === "" || taken) return;
              send({ type: "clue", text });
              setText("");
            }}
          >
            <input
              className={inputClass}
              value={text}
              maxLength={40}
              onChange={(e) => setText(e.target.value)}
              placeholder="Dein Hinweiswort"
              autoFocus
            />
            {taken && <p className="text-sm text-amber-600">Dieses Wort wurde schon genannt.</p>}
            <Button type="submit" disabled={text.trim() === "" || taken}>
              Hinweis abschicken
            </Button>
            <p className="text-center text-sm text-neutral-500">
              Ein Wort, das zum Wort passt
              {view.myQuestion === "" ? " – rate, worum es geht, ohne aufzufallen" : ""}.
            </p>
          </form>
        )}
        <ClueList view={view} />
        {isHost && view.currentId && (
          <Button variant="secondary" onClick={() => send({ type: "skipTurn" })}>
            {view.currentId === me.id ? "Meinen Zug überspringen" : `${nameOf(view, view.currentId)} überspringen`} (Host)
          </Button>
        )}
      </div>
    );
  }

  if (view.phase === "talk") {
    return (
      <div className="flex flex-col gap-4">
        {clock}
        <h2 className="text-xl font-bold">Runde {view.round}: Diskutiert!</h2>
        <ClueList view={view} />
        <Button variant="secondary" onClick={() => send({ type: "endTalk" })}>
          Weiter zur Entscheidung
        </Button>
      </div>
    );
  }

  if (view.phase === "decide") {
    const done = view.decidedIds.includes(me.id);
    return (
      <div className="flex flex-col gap-4">
        {clock}
        <ClueList view={view} />
        <Card className="text-center">
          <p className="text-xl font-bold">
            Noch eine Runde?
          </p>
          <p className="mt-1 text-sm text-neutral-500">
            Die Mehrheit entscheidet; bei Gleichstand wird abgestimmt.
          </p>
        </Card>
        {done ? (
          <Card className="text-center">
            <p className="text-lg font-semibold">Entscheidung abgegeben ✓</p>
            <p className="mt-2 text-neutral-500">
              {view.decidedIds.length} von {view.players.length} haben gewählt.
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            <Button className="min-h-16" onClick={() => send({ type: "decide", choice: "more" })}>
              Noch eine Runde
            </Button>
            <Button variant="secondary" className="min-h-16" onClick={() => send({ type: "decide", choice: "vote" })}>
              Jetzt abstimmen
            </Button>
          </div>
        )}
      </div>
    );
  }

  if (view.phase === "voting") {
    if (view.votedIds.includes(me.id)) {
      return (
        <Card className="text-center">
          <p className="text-lg font-semibold">Stimme abgegeben ✓</p>
          <p className="mt-2 text-neutral-500">
            {view.votedIds.length} von {view.players.length} haben abgestimmt.
          </p>
        </Card>
      );
    }
    return (
      <div className="flex flex-col gap-3">
        <h2 className="text-xl font-bold">Wer ist der Imposter?</h2>
        {view.mode === "word" && <ClueList view={view} />}
        {view.players
          .filter((p) => p.id !== me.id)
          .map((p) => (
            <Button key={p.id} variant="secondary" onClick={() => send({ type: "vote", targetId: p.id })}>
              <span className="break-all">{p.name}</span>
            </Button>
          ))}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <ResultView view={view} />
      <Button onClick={onRestart}>Nochmal spielen</Button>
    </div>
  );
}
