"use client";

import { categories } from "@/content/imposter/categories";
import type { Mode } from "@/games/imposter/setup";
import type { VotingMode } from "@/games/imposter/types";
import { inputClass } from "@/components/ui";

export const DEFAULT_CATEGORY = "alltag";

export type Settings = {
  categoryId: string;
  mode: Mode;
  votingMode: VotingMode;
  /** Tipp für den Imposter; wirkt nur im Wort-Modus. */
  hint: boolean;
};

export const DEFAULT_SETTINGS: Settings = {
  categoryId: DEFAULT_CATEGORY,
  mode: "question",
  votingMode: "app",
  hint: false,
};

function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange(v: T): void;
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-col gap-1">
      <p className="text-sm text-neutral-500">{label}</p>
      <div className="grid grid-cols-2 gap-2">
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            aria-pressed={value === o.value}
            onClick={() => onChange(o.value)}
            className={`min-h-12 rounded-xl px-3 py-2 font-semibold ${
              value === o.value
                ? "bg-violet-600 text-white"
                : "bg-neutral-200 text-neutral-900 dark:bg-neutral-800 dark:text-neutral-100"
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Einstellungen für eine Runde Imposter: Inhalt, Abstimmung, Tipp. */
export function CategoryPicker({ settings, onChange }: { settings: Settings; onChange(s: Settings): void }) {
  const set = (patch: Partial<Settings>) => onChange({ ...settings, ...patch });
  const word = settings.mode === "word";
  return (
    <div className="flex flex-col gap-4">
      <Segmented
        label="Inhalt"
        value={settings.mode}
        options={[
          { value: "question", label: "Fragen" },
          { value: "word", label: "Wörter" },
        ]}
        onChange={(mode) => set({ mode })}
      />
      <div className="flex flex-col gap-1">
        <label htmlFor="category" className="text-sm text-neutral-500">
          Kategorie
        </label>
        <select
          id="category"
          className={inputClass}
          value={settings.categoryId}
          onChange={(e) => set({ categoryId: e.target.value })}
        >
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>
      <Segmented
        label="Abstimmung"
        value={settings.votingMode}
        options={[
          { value: "app", label: "In der App" },
          { value: "real", label: "In echt" },
        ]}
        onChange={(votingMode) => set({ votingMode })}
      />
      <p className="-mt-2 text-sm text-neutral-500">
        {settings.votingMode === "app"
          ? "Jeder wählt heimlich seinen Verdächtigen."
          : "Ihr zeigt gleichzeitig auf jemanden, dann tippt einer den Namen an."}
      </p>
      <label className={`flex items-start gap-2 ${word ? "" : "opacity-50"}`}>
        <input
          type="checkbox"
          className="mt-1"
          checked={word && settings.hint}
          disabled={!word}
          onChange={(e) => set({ hint: e.target.checked })}
        />
        <span>
          Tipp für den Imposter
          <span className="block text-sm text-neutral-500">
            {word
              ? "Er sieht die Kategorie als Hinweis (z. B. „Schule“ bei „Stuhl“)."
              : "Nur im Wort-Modus – bei Fragen soll niemand wissen, wer der Imposter ist."}
          </span>
        </span>
      </label>
    </div>
  );
}
