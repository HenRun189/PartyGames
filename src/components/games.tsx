"use client";

import type { ComponentType } from "react";
import { MindMatchOnlineView } from "@/components/mindmatch/OnlineView";
import { MindMatchOptions } from "@/components/mindmatch/Options";
import { BetBuddyOptions } from "@/components/betbuddy/Options";
import { BetBuddyOnlineView } from "@/components/betbuddy/OnlineView";
import { CategoryPicker, type Settings } from "@/components/imposter/CategoryPicker";
import { ImposterOnlineView } from "@/components/imposter/OnlineView";
import { StirnratenOnlineView } from "@/components/stirnraten/OnlineView";
import { StirnratenOptions } from "@/components/stirnraten/Options";
import { getCategory } from "@/content/categories";
import type { Options as MindMatchOpts } from "@/games/mindmatch/types";
import type { Options as BetBuddyOpts } from "@/games/betbuddy/types";
import type { Options as StirnratenOpts } from "@/games/stirnraten/types";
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

function catNames(ids: string[]): string {
  return ids.map((id) => getCategory(id)?.name ?? id).join(", ");
}

function ImposterOptions({ options, onChange }: OptionsProps) {
  return <CategoryPicker settings={options as Settings} onChange={onChange} />;
}

function StirnratenOptionsAdapter({ options, onChange }: OptionsProps) {
  return <StirnratenOptions options={options as StirnratenOpts} onChange={onChange} />;
}

function BetBuddyOptionsAdapter({ options, onChange }: OptionsProps) {
  return <BetBuddyOptions options={options as BetBuddyOpts} onChange={onChange} />;
}

function MindMatchOptionsAdapter({ options, onChange }: OptionsProps) {
  return <MindMatchOptions options={options as MindMatchOpts} onChange={onChange} />;
}

export const gameUi: Record<string, GameUi> = {
  mindmatch: {
    Options: MindMatchOptionsAdapter,
    summary(options) {
      return `${(options as MindMatchOpts).rounds} Runden · reihum gibt jemand den Hinweis, die anderen raten`;
    },
    OnlineView: MindMatchOnlineView,
  },
  betbuddy: {
    Options: BetBuddyOptionsAdapter,
    summary(options) {
      return `${(options as BetBuddyOpts).rounds} Fragen · Teams aus je 2 Personen (in Beitrittsreihenfolge)`;
    },
    OnlineView: BetBuddyOnlineView,
  },
  imposter: {
    Options: ImposterOptions,
    summary(options) {
      const o = options as Settings;
      const cat = catNames(o.categoryIds);
      const timer = o.roundTimer === null ? "kein Timer" : `Timer ${o.roundTimer} s`;
      return `${o.mode === "word" ? "Wörter" : "Fragen"} · ${cat} · ${timer}`;
    },
    OnlineView: ImposterOnlineView,
  },
  stirnraten: {
    Options: StirnratenOptionsAdapter,
    summary(options) {
      const o = options as StirnratenOpts;
      const cat = catNames(o.categoryIds);
      return `${cat} · ${o.seconds} s pro Zug · ${o.rounds} ${o.rounds === 1 ? "Durchgang" : "Durchgänge"}`;
    },
    OnlineView: StirnratenOnlineView,
  },
};
