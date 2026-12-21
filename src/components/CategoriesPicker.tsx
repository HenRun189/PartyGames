"use client";

import { categories, randomCategoryIds } from "@/content/categories";
import { Button } from "@/components/ui";

/**
 * Mehrfachauswahl der Kategorien (mindestens eine); alle gewählten werden im Spiel gemischt.
 * „Neu mischen“ wählt 5 neue zufällige, „Alle“ alle außer 18+, „Nur 18+“ nur die Erwachsenen-Modi.
 * Mit `hard`/`onHardChange` gibt es den Schalter für schwere Begriffe.
 */
export function CategoriesPicker({
  selected,
  onChange,
  hard,
  onHardChange,
}: {
  selected: string[];
  onChange(ids: string[]): void;
  hard?: boolean;
  onHardChange?(hard: boolean): void;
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
      {onHardChange && (
        <label className="flex items-start gap-2">
          <input
            type="checkbox"
            className="mt-1"
            checked={hard === true}
            onChange={(e) => onHardChange(e.target.checked)}
          />
          <span>
            Schwere Begriffe dazu
            <span className="block text-sm text-neutral-500">
              Zusätzlich ausgefallene, schwerere Wörter aus den gewählten Kategorien.
            </span>
          </span>
        </label>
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
