"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CategoryPicker, DEFAULT_SETTINGS, type Settings } from "@/components/imposter/CategoryPicker";
import { PassScreen } from "@/components/imposter/PassScreen";
import { Remaining, ResultView, RoleCard } from "@/components/imposter/Views";
import { useNow } from "@/components/stirnraten/Countdown";
import { Button, Card, Page, inputClass } from "@/components/ui";
import { getCategory, randomCategoryIds } from "@/content/categories";
import { createGame, reduce, sanitizeName, MAX_PLAYERS, MIN_PLAYERS } from "@/games/imposter/engine";
import { pickFromCategories } from "@/games/imposter/setup";
import type { Action, GameState } from "@/games/imposter/types";
import { viewFor } from "@/games/imposter/view";
import { fillNames } from "@/lib/names";

type Setup = { names: string[] } & Settings;

/**
 * Imposter auf einem Handy: Rollen reihum per Weitergeben, danach läuft die Runde ohne App
 * (alles wird laut besprochen), dann Abstimmung „in echt“ und Ergebnis.
 */
export default function LocalImposterPage() {
  // Leere Namensfelder bleiben erlaubt: sie werden beim Start zu „Spieler N“.
  const [setup, setSetup] = useState<Setup>({ names: ["", "", ""], ...DEFAULT_SETTINGS });
  // Zufällige Vorauswahl erst im Browser (Math.random im Render würde die Hydration stören).
  useEffect(() => {
    const id = setTimeout(() => setSetup((s) => ({ ...s, categoryIds: randomCategoryIds(Math.random) })), 0);
    return () => clearTimeout(id);
  }, []);
  const [game, setGame] = useState<GameState | null>(null);
  const [dealIndex, setDealIndex] = useState(0); // wer sieht gerade seine Rolle
  const [seen, setSeen] = useState(false); // Sichtschutz weggetippt?
  const [error, setError] = useState<string | null>(null);

  const timed = game?.phase === "round" && game.deadline !== null;
  const now = useNow(0, timed);

  function start() {
    const cats = setup.categoryIds.flatMap((id) => getCategory(id) ?? []);
    if (cats.length === 0) return;
    try {
      const names = fillNames(setup.names, sanitizeName);
      const players = names.map((name, i) => ({ id: `p${i}`, name }));
      const { pair, categoryName } = pickFromCategories(cats, setup.mode, Math.random);
      setGame(
        createGame(players, pair, Math.random, {
          flow: "local",
          roundTimer: setup.roundTimer,
          hint: setup.mode === "word" && setup.hint ? categoryName : "",
        }),
      );
      setDealIndex(0);
      setSeen(false);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unbekannter Fehler");
    }
  }

  const dispatch = (action: Action) => setGame((g) => (g ? reduce(g, action, Date.now()) : g));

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
          <p className="font-semibold">
            Spieler ({MIN_PLAYERS}–{MAX_PLAYERS})
          </p>
          <p className="text-sm text-neutral-500">Namen sind freiwillig – leere Felder heißen „Spieler 1“, „Spieler 2“ …</p>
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

  const restart = () => setGame(null);

  if (game.phase === "dealing") {
    const me = game.players[dealIndex];
    if (!seen) {
      return (
        <Page>
          <PassScreen nextName={me.name} onReady={() => setSeen(true)} />
        </Page>
      );
    }
    const last = dealIndex + 1 >= game.players.length;
    return (
      <Page>
        <p className="text-center text-neutral-500">
          {me.name}, das siehst nur du ({dealIndex + 1} von {game.players.length})
        </p>
        <RoleCard view={viewFor(game, me.id)} />
        <Button
          onClick={() => {
            if (last) dispatch({ type: "startRound" });
            else {
              setDealIndex(dealIndex + 1);
              setSeen(false);
            }
          }}
        >
          {last ? "Verstanden – Runde starten" : "Verstanden – weitergeben"}
        </Button>
      </Page>
    );
  }

  if (game.phase === "round") {
    const over = game.deadline !== null && now !== null && now >= game.deadline;
    return (
      <Page>
        <Card className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
          <h1 className="text-2xl font-bold">Die Runde läuft</h1>
          <p className="text-neutral-500">
            Besprecht alles laut: {game.pair.imposter === "" ? "Gebt euch Hinweise" : "Vergleicht eure Antworten"} und
            findet den Imposter. In der App wird nichts mehr eingetippt.
          </p>
          {game.deadline !== null &&
            (over ? (
              <p className="text-3xl font-extrabold text-red-600">Zeit um – jetzt abstimmen!</p>
            ) : (
              <Remaining deadline={game.deadline} now={now} />
            ))}
        </Card>
        <Button
          className={over ? "!bg-red-600 animate-pulse hover:!bg-red-500" : ""}
          onClick={() => dispatch({ type: "startVoting" })}
        >
          Abstimmen
        </Button>
      </Page>
    );
  }

  if (game.phase === "voting") {
    return (
      <Page>
        <h2 className="text-xl font-bold">Zeigt gleichzeitig auf den Verdächtigen!</h2>
        <p className="text-neutral-500">Tippt dann den Namen an, auf den die Mehrheit zeigt.</p>
        {game.players.map((p) => (
          <Button key={p.id} variant="secondary" onClick={() => dispatch({ type: "accuse", targetId: p.id })}>
            <span className="break-all">{p.name}</span>
          </Button>
        ))}
      </Page>
    );
  }

  return (
    <Page>
      <ResultView view={viewFor(game, game.players[0].id)} />
      <Button onClick={restart}>Nochmal spielen</Button>
    </Page>
  );
}
