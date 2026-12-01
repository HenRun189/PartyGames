"use client";

import Link from "next/link";
import { useState } from "react";
import { BetBuddyBoard } from "@/components/betbuddy/Board";
import { BetBuddyOptions } from "@/components/betbuddy/Options";
import { Button, Card, Page, Segmented } from "@/components/ui";
import { createGame, reduce, viewFor } from "@/games/betbuddy/engine";
import { DEFAULT_BETBUDDY_OPTIONS } from "@/games/betbuddy/module";
import type { Action, Options, State } from "@/games/betbuddy/types";

/** BetBuddy auf einem Handy: Teams aus je 2 Personen, das Handy geht zwischen den Teams hin und her. */
export default function LocalBetBuddyPage() {
  const [teams, setTeams] = useState(2);
  const [options, setOptions] = useState<Options>(DEFAULT_BETBUDDY_OPTIONS);
  const [game, setGame] = useState<State | null>(null);

  if (!game) {
    return (
      <Page>
        <Link href="/" className="text-sm text-neutral-500">
          ← Zurück
        </Link>
        <h1 className="text-2xl font-bold">BetBuddy – ein Handy</h1>
        <Card className="flex flex-col gap-4">
          <Segmented
            label="Teams (je 2 Personen)"
            value={teams}
            options={[2, 3, 4, 5].map((n) => ({ value: n, label: String(n) }))}
            onChange={(n) => setTeams(Number(n))}
          />
          <BetBuddyOptions options={options} onChange={setOptions} />
        </Card>
        <Button
          onClick={() => {
            const players = Array.from({ length: teams * 2 }, (_, i) => ({
              id: `p${i}`,
              name: `Team ${Math.floor(i / 2) + 1} ${i % 2 === 0 ? "A" : "B"}`,
            }));
            setGame(createGame(players, options, Math.random));
          }}
        >
          Spiel starten
        </Button>
      </Page>
    );
  }

  return (
    <Page>
      <BetBuddyBoard
        local
        view={viewFor(game, null)}
        send={(a) => setGame((g) => (g ? reduce(g, a as Action, null) : g))}
        onRestart={() => setGame(null)}
      />
    </Page>
  );
}
