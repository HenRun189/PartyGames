"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { CountdownNumber, TimeLeft, useNow } from "@/components/stirnraten/Countdown";
import { StirnratenOptions } from "@/components/stirnraten/Options";
import { Ranking, Scoreboard, TurnInfo, TurnLog } from "@/components/stirnraten/Parts";
import { Button, Card, Page, inputClass } from "@/components/ui";
import { getCategory } from "@/content/categories";
import { MAX_PLAYERS, MIN_PLAYERS, createGame, deadline, reduce, viewForLocal } from "@/games/stirnraten/engine";
import { DEFAULT_STIRNRATEN_OPTIONS } from "@/games/stirnraten/module";
import type { Action, Options, State } from "@/games/stirnraten/types";
import type { TiltEvent } from "@/lib/tilt";
import { useTilt } from "@/lib/useTilt";

/** Auf einem Handy wertet immer „jemand am Handy“; er ist nie der Ratende. */
const LOCAL_JUDGE = "local";

type Setup = { names: string[]; options: Options };

export default function LocalStirnratenPage() {
  const [setup, setSetup] = useState<Setup>({ names: ["", ""], options: DEFAULT_STIRNRATEN_OPTIONS });
  const [game, setGame] = useState<State | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [flash, setFlash] = useState<TiltEvent | null>(null);

  const playing = game?.phase === "playing";
  const timed = game?.phase === "countdown" || playing;
  const now = useNow(0, timed);

  const dispatch = useCallback((action: Action, actor: string | null) => {
    setGame((g) => (g ? reduce(g, action, actor, Date.now()) : g));
  }, []);

  // Zeitablauf (Countdown -> Spiel -> Zugende): der Browser ist hier die Uhr. Kleiner Puffer, weil
  // Timer minimal zu früh feuern können und `timeUp` vor der Frist ignoriert wird.
  const due = game ? deadline(game) : null;
  useEffect(() => {
    if (due === null) return;
    const id = setTimeout(() => dispatch({ type: "timeUp" }, null), Math.max(0, due - Date.now()) + 20);
    return () => clearTimeout(id);
  }, [due, dispatch]);

  const score = useCallback(
    (kind: TiltEvent) => {
      setGame((g) => {
        if (!g || g.phase !== "playing") return g;
        return reduce(g, { type: kind, wordIndex: g.wordIndex }, LOCAL_JUDGE, Date.now());
      });
      setFlash(kind);
      navigator.vibrate?.(kind === "correct" ? 60 : 25);
    },
    [],
  );

  useEffect(() => {
    if (!flash) return;
    const id = setTimeout(() => setFlash(null), 600);
    return () => clearTimeout(id);
  }, [flash]);

  const tilt = useTilt(score, timed);

  function start() {
    const category = getCategory(setup.options.categoryId);
    if (!category) return;
    try {
      const players = setup.names.map((name, i) => ({ id: `p${i}`, name: name.trim() }));
      setGame(createGame(players, setup.options, category.words, Math.random, Date.now()));
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unbekannter Fehler");
    }
  }

  if (!game) {
    const setName = (i: number, v: string) =>
      setSetup({ ...setup, names: setup.names.map((n, j) => (j === i ? v : n)) });
    return (
      <Page>
        <Link href="/" className="text-sm text-neutral-500">
          ← Zurück
        </Link>
        <h1 className="text-2xl font-bold">Stirnraten – ein Handy</h1>
        <Card className="flex flex-col gap-2">
          <p className="font-semibold">
            Spieler ({MIN_PLAYERS}–{MAX_PLAYERS})
          </p>
          {setup.names.map((n, i) => (
            <div key={i} className="flex gap-2">
              <input
                className={inputClass}
                value={n}
                maxLength={20}
                placeholder={`Spieler ${i + 1}`}
                onChange={(e) => setName(i, e.target.value)}
              />
              {setup.names.length > MIN_PLAYERS && (
                <button
                  type="button"
                  aria-label={`Spieler ${i + 1} entfernen`}
                  className="min-h-12 px-3 text-neutral-500"
                  onClick={() => setSetup({ ...setup, names: setup.names.filter((_, j) => j !== i) })}
                >
                  ✕
                </button>
              )}
            </div>
          ))}
          {setup.names.length < MAX_PLAYERS && (
            <Button variant="secondary" onClick={() => setSetup({ ...setup, names: [...setup.names, ""] })}>
              + Spieler hinzufügen
            </Button>
          )}
        </Card>
        <Card>
          <StirnratenOptions options={setup.options} onChange={(options) => setSetup({ ...setup, options })} />
        </Card>
        {error && <p className="text-red-600">{error}</p>}
        <Button onClick={start}>Spiel starten</Button>
      </Page>
    );
  }

  const view = viewForLocal(game);

  if (view.phase === "final") {
    return (
      <Page>
        <Ranking view={view} />
        <Button onClick={() => setGame(null)}>Neues Spiel</Button>
        <Link href="/" className="text-center text-sm text-neutral-500">
          Zur Startseite
        </Link>
      </Page>
    );
  }

  if (view.phase === "ready") {
    return (
      <Page>
        <TurnInfo view={view} />
        <Card className="flex flex-1 flex-col items-center justify-center gap-6 text-center">
          <p className="text-neutral-500">Gib das Handy an</p>
          <p className="break-all text-3xl font-bold">{view.guesserName}</p>
          <p className="text-neutral-500">
            Halte es mit dem Bildschirm nach außen an die Stirn. Nach unten kippen = richtig, nach oben = weiter.
          </p>
          {tilt.support === "needsPermission" && (
            <p className="text-sm text-neutral-500">Beim ersten Mal fragt dein Handy nach Zugriff auf die Bewegungssensoren.</p>
          )}
          {tilt.support === "denied" && (
            <p className="text-sm text-amber-600">Kein Sensorzugriff – nutzt die Tasten „Richtig“ und „Weiter“.</p>
          )}
          <Button
            onClick={async () => {
              if (tilt.support === "needsPermission") await tilt.request(); // muss aus dem Tipp heraus passieren
              dispatch({ type: "ready" }, view.guesserId);
            }}
          >
            Bereit – los!
          </Button>
        </Card>
        <Scoreboard view={view} />
      </Page>
    );
  }

  if (view.phase === "countdown" && view.startsAt !== null) {
    return (
      <Page>
        <Card className="flex flex-1 flex-col items-center justify-center gap-4">
          <p className="text-xl font-semibold">Handy an die Stirn!</p>
          <CountdownNumber startsAt={view.startsAt} now={now} />
        </Card>
      </Page>
    );
  }

  if (view.phase === "playing" && view.endsAt !== null) {
    return (
      <Page>
        <TimeLeft endsAt={view.endsAt} now={now} />
        <Card
          className={`flex flex-1 items-center justify-center text-center transition-colors ${
            flash === "correct" ? "!bg-green-600 text-white" : flash === "pass" ? "!bg-neutral-500 text-white" : ""
          }`}
        >
          <p className="text-5xl font-extrabold break-words">{view.word}</p>
        </Card>
        <div className="grid grid-cols-2 gap-3">
          <Button className="min-h-20 text-xl !bg-green-600 hover:!bg-green-500" onClick={() => score("correct")}>
            Richtig
          </Button>
          <Button variant="secondary" className="min-h-20 text-xl" onClick={() => score("pass")}>
            Weiter
          </Button>
        </div>
        <p className="text-center text-sm text-neutral-500">
          {view.guesserName}: <b className="tabular-nums">{view.scores[view.guesserId]}</b> Punkte
        </p>
      </Page>
    );
  }

  // turnEnd
  const last = view.turn + 1 >= view.totalTurns;
  const nextName = game.players.find((p) => p.id === game.order[game.turn + 1])?.name;
  return (
    <Page>
      <TurnInfo view={view} />
      <TurnLog view={view} />
      <Scoreboard view={view} />
      <Button onClick={() => dispatch({ type: "next" }, LOCAL_JUDGE)}>
        {last ? "Zur Rangliste" : `Weiter – ${nextName} ist dran`}
      </Button>
    </Page>
  );
}
