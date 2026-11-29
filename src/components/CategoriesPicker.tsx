"use client";

import { categories, randomCategoryIds } from "@/content/categories";
import { Button } from "@/components/ui";

/**
 * Mehrfachauswahl der Kategorien (mindestens eine); alle gewählten werden im Spiel gemischt.
 * „Neu mischen“ wählt 5 neue zufällige, „Alle“ wählt alle außer 18+.
 */
export function CategoriesPicker({ selected, onChange }: { selected: string[]; onChange(ids: string[]): void }) {
  function toggle(id: string) {
    if (selected.includes(id)) {
      if (selected.length > 1) onChange(selected.filter((s) => s !== id)); // mindestens eine bleibt
    } else {
      onChange([...selected, id]);
    }
  }
  return (
    <div role="group" aria-label="Kategorien" className="flex flex-col gap-2">
      <p className="text-sm text-neutral-500">
        Kategorien ({selected.length} gewählt) – alle gewählten werden gemischt
      </p>
      <div className="flex flex-wrap gap-2">
        {categories.map((c) => {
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
              }`}
            >
              {c.name}
            </button>
          );
        })}
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Button variant="secondary" onClick={() => onChange(randomCategoryIds(Math.random))}>
          Neu mischen
        </Button>
        <Button
          variant="secondary"
          onClick={() =>
            onChange(categories.filter((c) => !c.adult).map((c) => c.id))
          }
        >
          Alle
        </Button>
      </div>
    </div>
  );
}
