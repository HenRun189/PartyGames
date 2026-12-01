"use client";

import Link from "next/link";
import { useState } from "react";
import { MindMatchBoard } from "@/components/mindmatch/Board";
import { MindMatchOptions } from "@/components/mindmatch/Options";
import { Button, Card, Page } from "@/components/ui";
import { createGame, reduce, viewFor } from "@/games/mindmatch/engine";
import { DEFAULT_MINDMATCH_OPTIONS } from "@/games/mindmatch/module";
import type { Action, Options, State } from "@/games/mindmatch/types";

/** MindMatch auf einem Handy: Geber schaut kurz auf das Ziel, die Gruppe rät gemeinsam – ohne Namen und Teams. */
export default function LocalMindMatchPage() {
  const [options, setOptions] = useState<Options>(DEFAULT_MINDMATCH_OPTIONS);
  const [game, setGame] = useState<State | null>(null);

  if (!game) {
    return (
      <Page>
        <Link href="/" className="text-sm text-neutral-500">
          ← Zurück
        </Link>
        <h1 className="text-2xl font-bold">MindMatch – ein Handy</h1>
        <Card className="flex flex-col gap-4">
          <p className="text-neutral-300">
            Eine Person bekommt ein geheimes Ziel auf einer Skala (z. B. „Cooles Hobby ↔ Komisches Hobby“) und nennt etwas,
            das dort liegt. Die Gruppe rät gemeinsam, wo das Ziel ist. Je näher, desto mehr Punkte (bis 4).
          </p>
          <MindMatchOptions options={options} onChange={setOptions} />
        </Card>
        <Button
          onClick={() =>
            setGame(
              createGame(
                [
                  { id: "p0", name: "Spieler 1" },
                  { id: "p1", name: "Spieler 2" },
                ],
                options,
                Math.random,
              ),
            )
          }
        >
          Spiel starten
        </Button>
      </Page>
    );
  }

  return (
    <Page>
      <MindMatchBoard
        local
        view={viewFor(game, null)}
        send={(a) => setGame((g) => (g ? reduce(g, a as Action, null) : g))}
        onRestart={() => setGame(null)}
      />
    </Page>
  );
}
