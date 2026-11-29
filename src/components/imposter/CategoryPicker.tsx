"use client";

import { useState } from "react";
import { categories } from "@/content/imposter/categories";
import type { Mode } from "@/games/imposter/setup";
import { inputClass } from "@/components/ui";

export const DEFAULT_CATEGORY = "alltag";

type Props = {
  categoryId: string;
  mode: Mode;
  onChange(next: { categoryId: string; mode: Mode }): void;
};

/** Kategorie- und Modus-Auswahl; 18+ erscheint erst nach bewusstem Aktivieren. */
export function CategoryPicker({ categoryId, mode, onChange }: Props) {
  const [adultOk, setAdultOk] = useState(false);
  const visible = categories.filter((c) => !c.adult || adultOk);
  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-2">
        {(["question", "word"] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => onChange({ categoryId, mode: m })}
            className={`min-h-12 rounded-xl px-3 py-2 font-semibold ${
              mode === m
                ? "bg-violet-600 text-white"
                : "bg-neutral-200 text-neutral-900 dark:bg-neutral-800 dark:text-neutral-100"
            }`}
          >
            {m === "question" ? "Fragen" : "Wörter"}
          </button>
        ))}
      </div>
      <select
        className={inputClass}
        value={categoryId}
        onChange={(e) => onChange({ categoryId: e.target.value, mode })}
        aria-label="Kategorie"
      >
        {visible.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </select>
      <label className="flex items-center gap-2 text-sm text-neutral-500">
        <input
          type="checkbox"
          checked={adultOk}
          onChange={(e) => {
            setAdultOk(e.target.checked);
            if (!e.target.checked && categories.find((c) => c.id === categoryId)?.adult) {
              onChange({ categoryId: DEFAULT_CATEGORY, mode });
            }
          }}
        />
        Ich bin 18 und möchte die Kategorie „18+“ freischalten
      </label>
    </div>
  );
}
