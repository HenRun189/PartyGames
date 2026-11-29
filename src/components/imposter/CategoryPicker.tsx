"use client";

import { CategoriesPicker } from "@/components/CategoriesPicker";
import { DEFAULT_CATEGORY_IDS } from "@/content/categories";
import type { Mode } from "@/games/imposter/setup";
import type { VotingMode } from "@/games/imposter/types";
import { Segmented } from "@/components/ui";

export type Settings = {
  categoryIds: string[];
  mode: Mode;
  votingMode: VotingMode;
  /** Tipp für den Imposter; wirkt nur im Wort-Modus. */
  hint: boolean;
};

export const DEFAULT_SETTINGS: Settings = {
  categoryIds: DEFAULT_CATEGORY_IDS,
  mode: "question",
  votingMode: "app",
  hint: false,
};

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
      <CategoriesPicker selected={settings.categoryIds} onChange={(categoryIds) => set({ categoryIds })} />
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
