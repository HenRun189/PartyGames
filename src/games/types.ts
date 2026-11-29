export type Player = { id: string; name: string };

/**
 * Ein Spiel als Modul: reine Funktionen ohne Seiteneffekte. Zufall (`rng`) und Zeit (`now`,
 * Millisekunden) kommen immer als Parameter hinein, damit Tests sie festlegen können.
 * S = Spielzustand, A = Aktion, V = Sicht eines Spielers, O = Einstellungen.
 */
export type GameModule<S, A, V, O> = {
  id: string;
  name: string;
  /** Ein Satz für die Startseite. */
  description: string;
  minPlayers: number;
  maxPlayers: number;
  defaultOptions: O;
  /** Frische Einstellungen mit Zufallsanteil (z. B. 5 zufällige Kategorien); Standard: `defaultOptions`. */
  randomOptions?(rng: () => number): O;
  /** `undefined` liefert die Standardoptionen; ungültige Eingaben ergeben `null`. */
  parseOptions(raw: unknown): O | null;
  /** Strikte Prüfung einer Client-Aktion; ungültig ergibt `null`. */
  parseAction(raw: unknown): A | null;
  create(players: Player[], options: O, rng: () => number, now: number): S;
  /** `actor` ist die Spieler-ID, oder `null` für Server-Aktionen (z. B. Zeitablauf). */
  reduce(state: S, action: A, actor: string | null, now: number): S;
  viewFor(state: S, playerId: string, now: number): V;
  /** Zeitpunkt (ms), an dem der Raum den Zustand per `{ type: "timeUp" }` (actor `null`) weiterschaltet. */
  deadline?(state: S): number | null;
  /** Ist das Spiel vorbei? Dann darf jeder zurück zur Lobby, sonst nur der Host (Abbruch). */
  isFinished(state: S): boolean;
  /** Aktionstypen, die nur der Host senden darf. */
  hostActions?: readonly string[];
};
