"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { CategoriesPicker } from "@/components/CategoriesPicker";
import { CountdownNumber, TimeLeft, useNow } from "@/components/stirnraten/Countdown";
import { SecondsChoice } from "@/components/stirnraten/Options";
import { Button, Card, Page } from "@/components/ui";
import { DEFAULT_CATEGORY_IDS, randomCategoryIds, wordsOf, type Difficulty } from "@/content/categories";
import {
  createSolo,
  soloCorrectCount,
  soloDeadline,
  soloReduce,
  soloWord,
  type SoloAction,
  type SoloState,
} from "@/games/stirnraten/solo";
import type { TiltEvent } from "@/lib/tilt";
import { useTilt } from "@/lib/useTilt";

type Settings = { categoryIds: string[]; seconds: number; difficulty: Difficulty };

/**
 * Stirnraten auf einem Handy: keine Namen, keine Punkte. Zeit und Kategorien wählen, Handy an die
 * Stirn, die anderen erklären. Danach Ergebnisliste und „Nochmal“ für den Nächsten.
 */
export default function LocalStirnratenPage() {
  const [settings, setSettings] = useState<Settings>({ categoryIds: DEFAULT_CATEGORY_IDS, seconds: 60, difficulty: "normal" });
  const [game, setGame] = useState<SoloState | null>(null);
  const [flash, setFlash] = useState<TiltEvent | null>(null);

  // Zufällige Vorauswahl erst im Browser (Math.random im Render würde die Hydration stören).
  useEffect(() => {
    const id = setTimeout(() => setSettings((s) => ({ ...s, categoryIds: randomCategoryIds(Math.random) })), 0);
    return () => clearTimeout(id);
  }, []);

  const timed = game?.phase === "countdown" || game?.phase === "playing";
  const now = useNow(0, timed);

  const dispatch = useCallback((action: SoloAction) => {
    setGame((g) => (g ? soloReduce(g, action, Date.now()) : g));
  }, []);

  // Zeitablauf: der Browser ist hier die Uhr. Kleiner Puffer, weil Timer minimal zu früh feuern können
  // und `timeUp` vor der Frist ignoriert wird.
  const due = game ? soloDeadline(game) : null;
  useEffect(() => {
    if (due === null) return;
    const id = setTimeout(() => dispatch({ type: "timeUp" }), Math.max(0, due - Date.now()) + 20);
    return () => clearTimeout(id);
  }, [due, dispatch]);

  const score = useCallback((kind: TiltEvent) => {
    setGame((g) => (g && g.phase === "playing" ? soloReduce(g, { type: kind, wordIndex: g.wordIndex }, Date.now()) : g));
    setFlash(kind);
    navigator.vibrate?.(kind === "correct" ? 60 : 25);
  }, []);

  useEffect(() => {
    if (!flash) return;
    const id = setTimeout(() => setFlash(null), 600);
    return () => clearTimeout(id);
  }, [flash]);

  const tilt = useTilt(score, timed);

  async function start() {
    // iOS fragt beim ersten Mal nach den Bewegungssensoren; das muss aus dem Tipp heraus passieren.
    if (tilt.support === "needsPermission") await tilt.request();
    const g = game ?? createSolo(settings.seconds, wordsOf(settings.categoryIds, settings.difficulty), Math.random);
    setGame(soloReduce(g, { type: "start" }, Date.now()));
  }

  if (!game || game.phase === "ready") {
    const again = game !== null;
    return (
      <Page>
        <Link href="/" className="text-sm text-neutral-500">
          ← Zurück
        </Link>
        <h1 className="text-2xl font-bold">Stirnraten – ein Handy</h1>
        {again ? (
          <Card className="flex flex-col gap-4 text-center">
            <p className="text-xl font-semibold">Nächste Runde</p>
            <p className="text-neutral-500">
              Gib das Handy weiter. Wer dran ist, hält es mit dem Bildschirm nach außen an die Stirn.
            </p>
            <Button variant="secondary" onClick={() => setGame(null)}>
              Einstellungen ändern
            </Button>
          </Card>
        ) : (
          <>
            <Card className="flex flex-col gap-4">
              <SecondsChoice
                label="Zeit pro Runde"
                value={settings.seconds}
                onChange={(seconds) => setSettings({ ...settings, seconds })}
              />
              <CategoriesPicker
                selected={settings.categoryIds}
                onChange={(categoryIds) => setSettings({ ...settings, categoryIds })}
                difficulty={settings.difficulty}
                onDifficultyChange={(difficulty) => setSettings({ ...settings, difficulty })}
              />
            </Card>
            <p className="text-center text-sm text-neutral-500">
              Handy an die Stirn, Bildschirm nach außen: Die anderen erklären das Wort. Nach unten kippen = richtig,
              nach oben = weiter (oder die Tasten).
            </p>
          </>
        )}
        {tilt.support === "needsPermission" && (
          <p className="text-center text-sm text-neutral-500">
            Beim ersten Start fragt dein Handy nach Zugriff auf die Bewegungssensoren.
          </p>
        )}
        {tilt.support === "denied" && (
          <p className="text-center text-sm text-amber-600">
            Kein Sensorzugriff – nutzt die Tasten „Richtig“ und „Weiter“.
          </p>
        )}
        <Button onClick={start}>{again ? "Los!" : "Start"}</Button>
      </Page>
    );
  }

  if (game.phase === "countdown" && game.startsAt !== null) {
    return (
      <Page>
        <Card className="flex flex-1 flex-col items-center justify-center gap-4">
          <p className="text-xl font-semibold">Handy an die Stirn!</p>
          <CountdownNumber startsAt={game.startsAt} now={now} />
        </Card>
      </Page>
    );
  }

  if (game.phase === "playing" && game.endsAt !== null) {
    return (
      <Page>
        <TimeLeft endsAt={game.endsAt} now={now} />
        <Card
          className={`flex flex-1 items-center justify-center text-center transition-colors ${
            flash === "correct" ? "!bg-green-600 text-white" : flash === "pass" ? "!bg-neutral-500 text-white" : ""
          }`}
        >
          <p className="text-5xl font-extrabold break-words">{soloWord(game)}</p>
        </Card>
        <div className="grid grid-cols-2 gap-3">
          <Button className="min-h-20 text-xl !bg-green-600 hover:!bg-green-500" onClick={() => score("correct")}>
            Richtig
          </Button>
          <Button variant="secondary" className="min-h-20 text-xl" onClick={() => score("pass")}>
            Weiter
          </Button>
        </div>
      </Page>
    );
  }

  // result
  const correct = soloCorrectCount(game);
  return (
    <Page>
      <Card>
        <p className="mb-2 text-xl font-bold">
          {correct} {correct === 1 ? "Wort" : "Wörter"} richtig
        </p>
        {game.log.length === 0 ? (
          <p className="text-neutral-500">Kein Wort gespielt.</p>
        ) : (
          <ul className="flex flex-col gap-1">
            {game.log.map((l, i) => (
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
      <Button onClick={() => dispatch({ type: "again" })}>Nochmal</Button>
      <Link href="/" className="text-center text-sm text-neutral-500">
        Zur Startseite
      </Link>
    </Page>
  );
}
