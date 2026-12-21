"use client";

import { CategoriesPicker } from "@/components/CategoriesPicker";
import { TimeChoice } from "@/components/TimeChoice";
import { Segmented } from "@/components/ui";
import { DEFAULT_CATEGORY_IDS, type Difficulty } from "@/content/categories";
import { MAX_TIMER_SECONDS, MIN_TIMER_SECONDS } from "@/games/imposter/engine";
import type { Mode } from "@/games/imposter/setup";

export type Settings = {
  categoryIds: string[];
  mode: Mode;
  /** Tipp für den Imposter; wirkt nur im Wort-Modus. */
  hint: boolean;
  /** Schwierigkeit der Wörter (nur Wort-Modus). */
  difficulty: Difficulty;
  /** Diskussionszeit in Sekunden (10–600), `null` = aus. */
  roundTimer: number | null;
};

export const DEFAULT_SETTINGS: Settings = {
  categoryIds: DEFAULT_CATEGORY_IDS,
  mode: "question",
  hint: true,
  difficulty: "normal",
  roundTimer: null,
};

/** Einstellungen für eine Runde Imposter: Inhalt, Kategorien, Tipp, Rundentimer. */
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
      <CategoriesPicker
        selected={settings.categoryIds}
        onChange={(categoryIds) => set({ categoryIds })}
        difficulty={word ? settings.difficulty : undefined}
        onDifficultyChange={word ? (difficulty) => set({ difficulty }) : undefined}
      />
      <TimeChoice
        label="Rundentimer (Zeit zum Diskutieren)"
        value={settings.roundTimer}
        presets={[
          { label: "Aus", value: null },
          { label: "1 Min", value: 60 },
          { label: "2 Min", value: 120 },
          { label: "3 Min", value: 180 },
        ]}
        min={MIN_TIMER_SECONDS}
        max={MAX_TIMER_SECONDS}
        customDefault={90}
        onChange={(roundTimer) => set({ roundTimer })}
      />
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
