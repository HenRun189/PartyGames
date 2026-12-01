"use client";

import { Segmented } from "@/components/ui";
import { MINDMATCH_ROUNDS } from "@/games/mindmatch/module";
import type { Options } from "@/games/mindmatch/types";

export function MindMatchOptions({ options, onChange }: { options: Options; onChange(o: Options): void }) {
  return (
    <Segmented
      label="Runden pro Spiel"
      value={options.rounds}
      options={MINDMATCH_ROUNDS.map((r) => ({ value: r, label: String(r) }))}
      onChange={(rounds) => onChange({ ...options, rounds })}
    />
  );
}
