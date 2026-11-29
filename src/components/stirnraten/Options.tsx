"use client";

import { CategoriesPicker } from "@/components/CategoriesPicker";
import { Segmented } from "@/components/ui";
import { ROUNDS_CHOICES, SECONDS_CHOICES } from "@/games/stirnraten/module";
import type { Options } from "@/games/stirnraten/types";

/** Einstellungen für Stirnraten: Kategorien, Rundenzeit, Durchgänge. */
export function StirnratenOptions({
  options,
  onChange,
  showRounds = true,
}: {
  options: Options;
  onChange(o: Options): void;
  /** Im Ein-Handy-Modus gibt es keine Durchgänge. */
  showRounds?: boolean;
}) {
  return (
    <div className="flex flex-col gap-4">
      <CategoriesPicker selected={options.categoryIds} onChange={(categoryIds) => onChange({ ...options, categoryIds })} />
      <Segmented
        label="Zeit pro Zug"
        value={options.seconds}
        options={SECONDS_CHOICES.map((s) => ({ value: s, label: `${s} s` }))}
        onChange={(seconds) => onChange({ ...options, seconds })}
      />
      {showRounds && (
      <Segmented
        label="Durchgänge (jeder ist pro Durchgang einmal dran)"
        value={options.rounds}
        options={ROUNDS_CHOICES.map((r) => ({ value: r, label: String(r) }))}
        onChange={(rounds) => onChange({ ...options, rounds })}
      />
      )}
    </div>
  );
}
