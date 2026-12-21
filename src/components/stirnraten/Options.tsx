"use client";

import { CategoriesPicker } from "@/components/CategoriesPicker";
import { TimeChoice } from "@/components/TimeChoice";
import { Segmented } from "@/components/ui";
import { MAX_SECONDS, MIN_SECONDS, ROUNDS_CHOICES, SECONDS_CHOICES } from "@/games/stirnraten/module";
import type { Options } from "@/games/stirnraten/types";

/** Zeit pro Zug: Vorschläge 30/60/90 s oder eigene Sekunden (10–300). */
export function SecondsChoice({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange(seconds: number): void;
}) {
  return (
    <TimeChoice
      label={label}
      value={value}
      presets={SECONDS_CHOICES.map((s) => ({ label: `${s} s`, value: s }))}
      min={MIN_SECONDS}
      max={MAX_SECONDS}
      customDefault={45}
      onChange={(v) => v !== null && onChange(v)}
    />
  );
}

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
      <CategoriesPicker
        selected={options.categoryIds}
        onChange={(categoryIds) => onChange({ ...options, categoryIds })}
        difficulty={options.difficulty}
        onDifficultyChange={(difficulty) => onChange({ ...options, difficulty })}
      />
      <SecondsChoice
        label="Zeit pro Zug"
        value={options.seconds}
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
