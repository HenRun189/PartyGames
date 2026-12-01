"use client";

import { useState } from "react";
import { inputClass } from "@/components/ui";

export type TimePreset = { label: string; value: number | null };

/**
 * Zeitauswahl mit Vorschlägen und „Eigene“ (Zahleneingabe in Sekunden). `null` als Wert steht für „Aus“.
 * Ungültige Eingaben (außerhalb von min–max, keine ganze Zahl) werden nie nach oben gemeldet.
 */
export function TimeChoice({
  label,
  value,
  presets,
  min,
  max,
  customDefault,
  onChange,
}: {
  label: string;
  value: number | null;
  presets: TimePreset[];
  min: number;
  max: number;
  /** Wert, der beim Antippen von „Eigene“ gesetzt wird. */
  customDefault: number;
  onChange(v: number | null): void;
}) {
  const isPreset = presets.some((p) => p.value === value);
  // „Eigene“ bleibt aktiv, solange man darin tippt, auch wenn der Wert zufällig einem Vorschlag gleicht.
  const [customOpen, setCustomOpen] = useState(!isPreset);
  const custom = customOpen || !isPreset;
  const [draft, setDraft] = useState<string>(isPreset || value === null ? String(customDefault) : String(value));

  const parsed = draft.trim() === "" ? NaN : Number(draft);
  const valid = Number.isInteger(parsed) && parsed >= min && parsed <= max;

  const chip = (active: boolean) =>
    `min-h-12 rounded-xl px-3 py-2 font-semibold ${
      active
        ? "bg-violet-600 text-white"
        : "bg-neutral-200 text-neutral-900 dark:bg-neutral-800 dark:text-neutral-100"
    }`;

  return (
    <div role="group" aria-label={label} className="flex flex-col gap-2">
      <p className="text-sm text-neutral-500">{label}</p>
      <div className="flex flex-wrap gap-2">
        {presets.map((p) => (
          <button
            key={p.label}
            type="button"
            aria-pressed={!custom && p.value === value}
            className={chip(!custom && p.value === value)}
            onClick={() => {
              setCustomOpen(false);
              onChange(p.value);
            }}
          >
            {p.label}
          </button>
        ))}
        <button
          type="button"
          aria-pressed={custom}
          className={chip(custom)}
          onClick={() => {
            setCustomOpen(true);
            const n = valid ? parsed : customDefault;
            setDraft(String(n));
            onChange(n);
          }}
        >
          Eigene
        </button>
      </div>
      {custom && (
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <input
              type="number"
              inputMode="numeric"
              min={min}
              max={max}
              step={1}
              aria-label={`${label} in Sekunden`}
              className={inputClass}
              value={draft}
              onChange={(e) => {
                setDraft(e.target.value);
                const n = e.target.value.trim() === "" ? NaN : Number(e.target.value);
                if (Number.isInteger(n) && n >= min && n <= max) onChange(n);
              }}
            />
            <span className="text-neutral-500">Sekunden</span>
          </div>
          {!valid && (
            <p className="text-sm text-amber-600">
              Bitte eine ganze Zahl von {min} bis {max} eingeben.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
