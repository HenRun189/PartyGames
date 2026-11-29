"use client";

import { games } from "@/games/registry";

/** Spielauswahl in der Lobby: der Host tippt, alle anderen sehen die Auswahl live. */
export function GamePicker({
  gameId,
  canChoose,
  onSelect,
}: {
  gameId: string;
  canChoose: boolean;
  onSelect(gameId: string): void;
}) {
  return (
    <div role="group" aria-label="Spiel" className="flex flex-col gap-2">
      {Object.values(games).map((g) => {
        const active = g.id === gameId;
        return (
          <button
            key={g.id}
            type="button"
            aria-pressed={active}
            disabled={!canChoose}
            onClick={() => onSelect(g.id)}
            className={`flex min-h-12 flex-col rounded-xl px-4 py-3 text-left transition ${
              active
                ? "bg-violet-600 text-white"
                : "bg-neutral-200 text-neutral-900 dark:bg-neutral-800 dark:text-neutral-100"
            } ${canChoose || active ? "" : "opacity-60"}`}
          >
            <span className="font-semibold">{g.name}</span>
            <span className={`text-sm ${active ? "text-violet-100" : "text-neutral-500"}`}>
              {g.minPlayers}–{g.maxPlayers} Spieler
            </span>
          </button>
        );
      })}
    </div>
  );
}
