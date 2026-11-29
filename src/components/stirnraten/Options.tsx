"use client";

import { Segmented, inputClass } from "@/components/ui";
import { categories } from "@/content/categories";
import { ROUNDS_CHOICES, SECONDS_CHOICES } from "@/games/stirnraten/module";
import type { Options } from "@/games/stirnraten/types";

/** Einstellungen für Stirnraten: Kategorie, Rundenzeit, Durchgänge. */
export function StirnratenOptions({ options, onChange }: { options: Options; onChange(o: Options): void }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <label htmlFor="sr-category" className="text-sm text-neutral-500">
          Kategorie
        </label>
        <select
          id="sr-category"
          className={inputClass}
          value={options.categoryId}
          onChange={(e) => onChange({ ...options, categoryId: e.target.value })}
        >
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>
      <Segmented
        label="Zeit pro Zug"
        value={options.seconds}
        options={SECONDS_CHOICES.map((s) => ({ value: s, label: `${s} s` }))}
        onChange={(seconds) => onChange({ ...options, seconds })}
      />
      <Segmented
        label="Durchgänge (jeder ist pro Durchgang einmal dran)"
        value={options.rounds}
        options={ROUNDS_CHOICES.map((r) => ({ value: r, label: String(r) }))}
        onChange={(rounds) => onChange({ ...options, rounds })}
      />
    </div>
  );
}
