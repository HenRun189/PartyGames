"use client";

import type { ComponentType } from "react";
import { CategoryPicker, type Settings } from "@/components/imposter/CategoryPicker";
import { ImposterOnlineView } from "@/components/imposter/OnlineView";
import { getCategory } from "@/content/categories";
import type { Player } from "@/games/types";
import type { RoomView } from "@/lib/useRoom";

/** Alles, was die Online-Spielansicht eines Spiels braucht. */
export type RoomGameProps = {
  room: RoomView;
  me: Player;
  players: Player[];
  isHost: boolean;
  /** Schickt eine spielspezifische Aktion an den Raum. */
  send(action: unknown): void;
  /** Zurück zur Lobby (nach dem Spielende für alle, mittendrin nur Host). */
  onRestart(): void;
  /** Host bricht das laufende Spiel nach Rückfrage ab. */
  onAbort(): void;
};

export type OptionsProps = { options: unknown; onChange(options: unknown): void };

/** Oberfläche pro Spiel. Bewusst getrennt vom Register, damit der Raumserver kein React lädt. */
export type GameUi = {
  Options: ComponentType<OptionsProps>;
  /** Kurzer Text für alle, die nicht Host sind. */
  summary(options: unknown): string;
  OnlineView: ComponentType<RoomGameProps>;
};

function ImposterOptions({ options, onChange }: OptionsProps) {
  return <CategoryPicker settings={options as Settings} onChange={onChange} />;
}

export const gameUi: Record<string, GameUi> = {
  imposter: {
    Options: ImposterOptions,
    summary(options) {
      const o = options as Settings;
      const cat = getCategory(o.categoryId)?.name ?? o.categoryId;
      return `${o.mode === "word" ? "Wörter" : "Fragen"} · ${cat} · Abstimmung ${
        o.votingMode === "app" ? "in der App" : "in echt"
      }`;
    },
    OnlineView: ImposterOnlineView,
  },
};
