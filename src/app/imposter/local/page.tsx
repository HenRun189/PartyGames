"use client";

import Link from "next/link";
import { useState } from "react";
import { CategoryPicker, DEFAULT_CATEGORY } from "@/components/imposter/CategoryPicker";
import { PassScreen } from "@/components/imposter/PassScreen";
import { PhaseView } from "@/components/imposter/PhaseView";
import { Button, Card, Page, inputClass } from "@/components/ui";
import { getCategory } from "@/content/imposter/categories";
import { createGame, reduce, MAX_PLAYERS, MIN_PLAYERS } from "@/games/imposter/engine";
import { nextTurn } from "@/games/imposter/local";
import { pickPair, type Mode } from "@/games/imposter/setup";
import type { Action, GameState } from "@/games/imposter/types";
import { viewFor } from "@/games/imposter/view";

type Setup = { names: string[]; categoryId: string; mode: Mode };

export default function LocalImposterPage() {
  const [setup, setSetup] = useState<Setup>({
    names: ["", "", ""],
    categoryId: DEFAULT_CATEGORY,
    mode: "question",
  });
  const [game, setGame] = useState<GameState | null>(null);
  const [turn, setTurn] = useState<number | null>(null); // Index des Spielers, der gerade dran ist
  const [ready, setReady] = useState(false); // Sichtschutz weggetippt?
  const [error, setError] = useState<string | null>(null);

  function start() {
    const category = getCategory(setup.categoryId);
    if (!category) return;
    try {
      const players = setup.names.map((name, i) => ({ id: `p${i}`, name }));
      const g = createGame(players, pickPair(category, setup.mode, Math.random), Math.random);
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
          <CategoryPicker
            categoryId={setup.categoryId}
            mode={setup.mode}
            onChange={(c) => setSetup({ ...setup, ...c })}
          />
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
