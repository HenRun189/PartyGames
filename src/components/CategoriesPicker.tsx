"use client";

import { DIFFICULTIES, DIFFICULTY_LABELS, categories, randomCategoryIds, type Difficulty } from "@/content/categories";
import { Button, Segmented } from "@/components/ui";

/**
 * Mehrfachauswahl der Kategorien (mindestens eine); alle gewählten werden im Spiel gemischt.
 * „Neu mischen“ wählt 5 neue zufällige, „Alle“ alle außer 18+, „Nur 18+“ nur die Erwachsenen-Modi.
 * Mit `difficulty`/`onDifficultyChange` gibt es die Auswahl der Wort-Schwierigkeit.
 */
export function CategoriesPicker({
  selected,
  onChange,
  difficulty,
  onDifficultyChange,
}: {
  selected: string[];
  onChange(ids: string[]): void;
  difficulty?: Difficulty;
  onDifficultyChange?(difficulty: Difficulty): void;
}) {
  const adultIds = categories.filter((c) => c.adult).map((c) => c.id);
  const adultOn = selected.some((id) => adultIds.includes(id));

  function toggle(id: string) {
    if (selected.includes(id)) {
      if (selected.length > 1) onChange(selected.filter((s) => s !== id)); // mindestens eine bleibt
    } else {
      onChange([...selected, id]);
    }
  }

  const chip = (c: (typeof categories)[number]) => {
    const on = selected.includes(c.id);
    return (
      <button
        key={c.id}
        type="button"
        aria-pressed={on}
        onClick={() => toggle(c.id)}
        className={`min-h-10 rounded-full px-3 py-1 text-sm font-semibold ${
          on
            ? "bg-violet-600 text-white"
            : "bg-neutral-200 text-neutral-900 dark:bg-neutral-800 dark:text-neutral-100"
        } ${c.adult ? "ring-2 ring-red-500/60" : ""}`}
      >
        {c.adult ? "🔞 " : ""}
        {c.name}
      </button>
    );
  };

  return (
    <div role="group" aria-label="Kategorien" className="flex flex-col gap-3">
      <p className="text-sm text-neutral-500">
        Kategorien ({selected.length} gewählt) – alle gewählten werden gemischt
      </p>
      <div className="flex flex-wrap gap-2">{categories.filter((c) => !c.adult).map(chip)}</div>
      <div className="flex flex-col gap-2">
        <p className="text-sm text-neutral-500">Nur für Erwachsene (ab 18)</p>
        <div className="flex flex-wrap gap-2">{categories.filter((c) => c.adult).map(chip)}</div>
        {adultOn && (
          <p className="text-sm text-red-400">
            🔞 18+ ist gewählt: Die Begriffe und Fragen sind frech bis freaky. Nur spielen, wenn alle erwachsen sind und
            mitmachen wollen.
          </p>
        )}
      </div>
      {onDifficultyChange && difficulty && (
        <div className="flex flex-col gap-1">
          <Segmented
            label="Schwierigkeit"
            value={difficulty}
            options={DIFFICULTIES.map((d) => ({ value: d, label: DIFFICULTY_LABELS[d] }))}
            onChange={(d) => onDifficultyChange(d)}
          />
          <p className="text-sm text-neutral-500">
            {difficulty === "normal"
              ? "Bekannte, einfache Wörter."
              : difficulty === "mixed"
                ? "Einfache und ausgefallene, schwere Wörter gemischt."
                : "Nur ausgefallene, schwere Wörter – für Profis."}
          </p>
        </div>
      )}
      <div className="grid grid-cols-3 gap-2">
        <Button variant="secondary" onClick={() => onChange(randomCategoryIds(Math.random))}>
          Neu mischen
        </Button>
        <Button variant="secondary" onClick={() => onChange(categories.filter((c) => !c.adult).map((c) => c.id))}>
          Alle
        </Button>
        <Button variant="secondary" onClick={() => onChange(adultIds)}>
          🔞 Nur 18+
        </Button>
      </div>
    </div>
  );
}
