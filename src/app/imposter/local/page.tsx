"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CategoryPicker, DEFAULT_SETTINGS, type Settings } from "@/components/imposter/CategoryPicker";
import { PassScreen } from "@/components/imposter/PassScreen";
import { PhaseView } from "@/components/imposter/PhaseView";
import { Button, Card, Page, inputClass } from "@/components/ui";
import { getCategory, randomCategoryIds } from "@/content/categories";
import { createGame, reduce, MAX_PLAYERS, MIN_PLAYERS } from "@/games/imposter/engine";
import { nextTurn } from "@/games/imposter/local";
import { pickFromCategories } from "@/games/imposter/setup";
import type { Action, GameState } from "@/games/imposter/types";
import { viewFor } from "@/games/imposter/view";

type Setup = { names: string[] } & Settings;

export default function LocalImposterPage() {
  const [setup, setSetup] = useState<Setup>({
    names: ["", "", ""],
    ...DEFAULT_SETTINGS,
  });
  // Zufällige Vorauswahl erst im Browser (Math.random im Render würde die Hydration stören).
  useEffect(() => {
    const id = setTimeout(() => setSetup((s) => ({ ...s, categoryIds: randomCategoryIds(Math.random) })), 0);
    return () => clearTimeout(id);
  }, []);
  const [game, setGame] = useState<GameState | null>(null);
  const [turn, setTurn] = useState<number | null>(null); // Index des Spielers, der gerade dran ist
  const [ready, setReady] = useState(false); // Sichtschutz weggetippt?
  const [error, setError] = useState<string | null>(null);

  function start() {
    const cats = setup.categoryIds.flatMap((id) => getCategory(id) ?? []);
    if (cats.length === 0) return;
    try {
      const players = setup.names.map((name, i) => ({ id: `p${i}`, name }));
      const { pair, categoryName } = pickFromCategories(cats, setup.mode, Math.random);
      const g = createGame(players, pair, Math.random, {
        votingMode: setup.votingMode,
        hint: setup.mode === "word" && setup.hint ? categoryName : "",
      });
      setGame(g);
      setTurn(nextTurn(g, -1));
      setReady(false);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unbekannter Fehler");
    }
  }

  function dispatch(action: Action) {
    if (!game || turn === null) return;
    const next = reduce(game, action);
    setGame(next);
    setTurn(nextTurn(next, turn));
    setReady(false);
  }

  if (!game) {
    const setName = (i: number, v: string) =>
      setSetup({ ...setup, names: setup.names.map((n, j) => (j === i ? v : n)) });
    return (
      <Page>
        <Link href="/" className="text-sm text-neutral-500">
          ← Zurück
        </Link>
        <h1 className="text-2xl font-bold">Imposter – ein Handy</h1>
        <Card className="flex flex-col gap-2">
          <p className="font-semibold">Spieler ({MIN_PLAYERS}–{MAX_PLAYERS})</p>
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
          <CategoryPicker settings={setup} onChange={(s) => setSetup({ ...setup, ...s })} />
        </Card>
        {error && <p className="text-red-600">{error}</p>}
        <Button onClick={start}>Spiel starten</Button>
      </Page>
    );
  }

  const restart = () => {
    setGame(null);
    setTurn(null);
    setReady(false);
  };

  // Gemeinsame Phasen (alle schauen aufs selbe Handy): Antworten ansehen, Ergebnis.
  if (turn === null) {
    const view = viewFor(game, game.players[0].id);
    return (
      <Page>
        <PhaseView
          view={view}
          me={game.players[0]}
          onAnswer={() => {}}
          onVote={() => {}}
          onAccuse={(targetId) => {
            const next = reduce(game, { type: "accuse", targetId });
            setGame(next);
            setTurn(nextTurn(next, -1));
          }}
          onStartVoting={() => {
            const next = reduce(game, { type: "startVoting" });
            setGame(next);
            setTurn(nextTurn(next, -1));
            setReady(false);
          }}
          onRestart={restart}
        />
      </Page>
    );
  }

  const me = game.players[turn];
  if (!ready) {
    return (
      <Page>
        <PassScreen nextName={me.name} onReady={() => setReady(true)} />
      </Page>
    );
  }
  return (
    <Page>
      <PhaseView
        view={viewFor(game, me.id)}
        me={me}
        onAnswer={(text) => dispatch({ type: "answer", playerId: me.id, text })}
        onVote={(targetId) => dispatch({ type: "vote", playerId: me.id, targetId })}
        onStartVoting={() => {}}
      />
    </Page>
  );
}
