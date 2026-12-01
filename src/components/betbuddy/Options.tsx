"use client";

import { Segmented } from "@/components/ui";
import { BETBUDDY_ROUNDS } from "@/games/betbuddy/module";
import type { Options } from "@/games/betbuddy/types";

export function BetBuddyOptions({ options, onChange }: { options: Options; onChange(o: Options): void }) {
  return (
    <Segmented
      label="Fragen pro Spiel"
      value={options.rounds}
      options={BETBUDDY_ROUNDS.map((r) => ({ value: r, label: String(r) }))}
      onChange={(rounds) => onChange({ ...options, rounds })}
    />
  );
}
