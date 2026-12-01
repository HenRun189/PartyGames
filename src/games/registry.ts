import { betbuddyModule } from "./betbuddy/module";
import { imposterModule } from "./imposter/module";
import { mindmatchModule } from "./mindmatch/module";
import { stirnratenModule } from "./stirnraten/module";
import type { GameModule } from "./types";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AnyGameModule = GameModule<any, any, any, any>;

/** Alle Spiele. Neue Spiele werden hier eingetragen; Startseite und Raum lesen nur dieses Register. */
export const games: Record<string, AnyGameModule> = {
  [imposterModule.id]: imposterModule,
  [stirnratenModule.id]: stirnratenModule,
  [betbuddyModule.id]: betbuddyModule,
  [mindmatchModule.id]: mindmatchModule,
};
