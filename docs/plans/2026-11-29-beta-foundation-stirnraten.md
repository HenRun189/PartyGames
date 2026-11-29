# Beta Teil 1: Spielgrundlage + Stirnraten – Umsetzungsplan

**Goal:** Gemeinsame Spielgrundlage (ein Raumserver für alle Spiele) und Stirnraten komplett spielbar, auf einem Handy und online. Imposter läuft unverändert darauf weiter.

**Architecture:** Generischer `GameRoom` (Mitglieder, Host, Wiedereinstieg, Zeit/Alarm) ruft ein `GameModule` des gewählten Spiels auf. Engines sind reine Funktionen; Zeit kommt als `now` hinein. Ein-Handy-Modus nutzt dieselbe Engine im Browser.

**Tech Stack:** Next.js + TypeScript, Vitest, PartyKit (wie bisher).

**Spec:** `docs/specs/2026-11-29-beta-foundation-stirnraten-design.md`

## Global Constraints

- Imposter-Verhalten darf sich nicht ändern; alle bestehenden Tests (105) bleiben grün (Importpfade dürfen angepasst werden).
- Server-autoritative Uhr; Clients zeigen nur Countdown. Engines ohne Seiteneffekte, Zufall und Zeit nur als Parameter (`rng`, `now`).
- Ungültige Aktionen werden still ignoriert (State unverändert).
- Oberfläche Deutsch, mobile-first.
- Stirnraten: 2–10 Spieler, Rundenzeit 30/60/90 s (Standard 60), 1–3 Durchgänge, 1 Punkt pro richtigem Wort für den Ratenden.
- Vor dem Schreiben von Next.js-Code die passenden Seiten in `node_modules/next/dist/docs/` lesen (diese Version weicht von älterem Wissen ab).

## Review Focus

- Ratender trennt mitten im Zug → Zug läuft bis Zeitende weiter (Task 4).
- Alle Wörter der Kategorie aufgebraucht → Zug endet früher (Task 4).
- Doppeltes Tippen auf dasselbe Wort / zwei Wertende gleichzeitig → nur einmal gewertet (Task 4).
- Ratender versucht selbst zu werten → ignoriert (Task 4).
- Reconnect mitten im Zug → Sicht mit laufender Restzeit (Task 2).
- Gleichstand in der Rangliste → geteilter Platz (Task 4).

---

### Task 1: Modul-Schnittstelle, Register, Inhalte verschieben

**Files:** Create `src/games/types.ts`, `src/games/registry.ts`; Move `src/content/imposter/categories.ts` → `src/content/categories.ts` (Imports anpassen); Test: `tests/registry.test.ts`

**Interfaces – Produces:**
- `type GameModule<S, A, V, O> = { id: string; name: string; minPlayers: number; maxPlayers: number; defaultOptions: O; parseOptions(raw: unknown): O | null; parseAction(raw: unknown): A | null; create(players: Player[], options: O, rng: () => number, now: number): S; reduce(state: S, action: A, actor: string | null, now: number): S; viewFor(state: S, playerId: string, now: number): V; deadline?(state: S): number | null }`
- `export const games: Record<string, GameModule<any, any, any, any>>` in `registry.ts` (zunächst nur `imposter`, `stirnraten`).

- [ ] Test: jedes Modul im Register hat eindeutige `id`, `minPlayers <= maxPlayers`, `parseOptions(undefined)` liefert Standardoptionen.
- [ ] Kategorien-Datei verschieben (`git mv`), Imports und Tests anpassen, `npm test` grün.
- [ ] Commit `refactor: game module interface and shared categories`.

### Task 2: Generischer Raum `GameRoom`, Imposter als Modul

**Files:** Create `src/games/imposter/module.ts` (Imposter-Modul über bestehende Engine/View), `party/room.ts` (`GameRoom` + PartyKit-Server); Modify `src/games/imposter/protocol.ts` → neues `src/lib/protocol.ts`; `partykit.json` (`main: party/room.ts`); Delete `party/imposter.ts` nach Umzug; Test: `tests/room.test.ts` (aus `tests/imposter/room.test.ts` übernommen und erweitert)

**Interfaces – Consumes:** `GameModule`, `games`. **Produces:**
- `type ClientMessage = { type: "join"; playerId; secret; name } | { type: "selectGame"; gameId: string; options?: unknown } | { type: "start" } | { type: "action"; action: unknown } | { type: "restart" }`
- `type ServerMessage = { type: "lobby"; players; hostId; gameId: string; options: unknown } | { type: "view"; gameId: string; view: unknown; deadline: number | null; now: number } | { type: "error"; message: string }`
- `class GameRoom { constructor(rng?, clock?: () => number); handle(conn, msg): Outgoing; disconnect(conn): Outgoing; timeUp(): Outgoing; nextDeadline(): number | null }`; der PartyKit-Server setzt `party.storage.setAlarm(nextDeadline())` nach jeder Aktion und ruft in `onAlarm` `timeUp()`.

- [ ] Bestehende Raum-Tests auf `GameRoom` + Imposter-Modul umstellen (gleiche Erwartungen), plus Tests: nur Host darf `selectGame`/`start`; unbekannte `gameId` → `error`; Reconnect liefert `view` mit `now` und `deadline`.
- [ ] Implementieren, Imposter-Online-UI auf neue Nachrichten umstellen (`useRoom` generisch, Hook `useRoom(code, name)` liefert `lobby`, `view`, `send`).
- [ ] `npm test` und `npm run build` grün; Imposter online manuell durchspielen (3 Tabs, verschiedene Origins wegen localStorage).
- [ ] Commit `refactor: generic game room, imposter as module`.

### Task 3: Lobby mit Spielauswahl und Startseite aus Register

**Files:** Modify `src/app/page.tsx`, `src/app/imposter/online/*` → `src/app/online/page.tsx`, `src/app/online/[code]/page.tsx` (Spielauswahl im Raum durch Host); Create `src/components/GamePicker.tsx`

- [ ] Startseite listet Spiele aus `games`; Karte „Online" führt zu `/online` (Raum erstellen/beitreten), „Auf einem Handy" zu `/<gameId>/local`.
- [ ] Lobby: Host wählt Spiel und Einstellungen (Optionen-Komponente je Spiel), andere sehen die Auswahl live.
- [ ] Alte Imposter-Routen leiten auf die neuen um. `npm run build` grün, manuell prüfen.
- [ ] Commit `feat: game picker in lobby, home from registry`.

### Task 4: Stirnraten-Engine

**Files:** Create `src/games/stirnraten/types.ts`, `engine.ts`, `module.ts`; Test: `tests/stirnraten/engine.test.ts`

**Interfaces – Produces:**
- `type Options = { categoryId: string; seconds: 30 | 60 | 90; rounds: 1 | 2 | 3 }`
- `type Phase = "ready" | "countdown" | "playing" | "turnEnd" | "final"`
- `type Action = { type: "ready" } | { type: "correct"; wordIndex: number } | { type: "pass"; wordIndex: number } | { type: "next" } | { type: "timeUp" }`
- `type State = { phase; players: Player[]; options; order: string[]; turn: number; words: string[]; wordIndex: number; scores: Record<string, number>; log: Array<{ word: string; result: "correct" | "pass" }>; startsAt: number | null; endsAt: number | null }`
- `type View = { phase; guesserId: string; guesserName: string; amGuesser: boolean; word: string | null; wordIndex: number; scores: Record<string, number>; endsAt: number | null; startsAt: number | null; log; ranking: Array<{ id; name; score; place: number }> | null }` – `word` ist `null` für den Ratenden, außer im Ein-Handy-Modus über `viewForLocal`.
- `deadline(state)`: `startsAt` im Countdown (→ `playing`), `endsAt` im Spiel (→ `timeUp`).

- [ ] Tests (Namen = Verhalten): `ready` startet Countdown 3 s, danach `playing` mit `endsAt = start + seconds`; `correct` zählt nur vom Nicht-Ratenden (`actor !== guesser`) und nur für den aktuellen `wordIndex`; doppeltes `correct`/`pass` auf dasselbe Wort wird ignoriert; kein Wort wiederholt sich im Spiel; Wörter aufgebraucht → `turnEnd`; `timeUp` → `turnEnd`; Ratender in `viewFor` ohne `word`; `next` im letzten Zug → `final` mit Rangliste, Gleichstand = gleicher `place`; Aktionen in falscher Phase ignoriert; Ratender-Trennung ändert den Zug nicht.
- [ ] Engine implementieren (`reduce(state, action, actor, now)`), Modul mit `parseOptions`/`parseAction` (strikte Prüfung, ungültig → `null`).
- [ ] Im Register eintragen. `npm test` grün. Commit `feat(stirnraten): engine and module`.

### Task 5: Stirnraten online (Oberfläche)

**Files:** Create `src/components/stirnraten/OnlineView.tsx`, `Countdown.tsx`, `Options.tsx`; Modify `src/app/online/[code]/page.tsx` (Spiel-Ansicht je `gameId`)

- [ ] Ratender: nur „Du rätst", Restzeit (aus `endsAt` und Server-`now`-Abstand), Punkte. Andere: „**{guesserName} rät: {word}**", Tasten „Richtig" / „Weiter" (senden `wordIndex`). Zug-Ende: Liste richtig/weiter, Host/jeder „Weiter". Final: Rangliste.
- [ ] Optionen-Komponente (Kategorie, Zeit, Durchgänge) für die Lobby.
- [ ] Manuell mit 3 Tabs durchspielen; Reconnect (Neuladen) mitten im Zug prüfen. `npm test`, `npm run build` grün.
- [ ] Commit `feat(stirnraten): online view`.

### Task 6: Stirnraten auf einem Handy

**Files:** Create `src/app/stirnraten/local/page.tsx`, `src/lib/useTilt.ts`; Test: `tests/stirnraten/tilt.test.ts`

**Interfaces – Produces:** `classifyTilt(beta: number, previous: "neutral" | "down" | "up"): { state: "neutral" | "down" | "up"; event: "correct" | "pass" | null }` (reine Funktion: Kippen > 45° nach unten = `correct`, > 45° nach oben = `pass`, Ereignis nur beim Übergang aus `neutral`, Rückkehr nötig vor dem nächsten).

- [ ] Test für `classifyTilt`: Übergänge, kein Doppelereignis ohne Rückkehr zu `neutral`.
- [ ] `useTilt`: nutzt `DeviceOrientationEvent`; auf iOS erst `requestPermission()` per Tipp; ohne Sensor/Erlaubnis nur Tasten.
- [ ] Seite: Namen und Optionen, Sichtschutz „Gib das Handy an …", „Bereit" → Countdown → Wort groß, Tasten „Richtig"/„Weiter" immer sichtbar, Zug-Ende, Rangliste. Spieler-Tippen zählt als Wertung (kein Ratender-Check lokal nötig).
- [ ] Manuell im Browser durchspielen, `npm test`, `npm run build` grün. Commit `feat(stirnraten): single-device mode`.

### Task 7: Abschluss

- [ ] README um Stirnraten ergänzen, Startseite „Bald" ohne Stirnraten. Alle Tests und Build grün, gesamter Stand gepusht. Deployment weiterhin nur nach Freigabe von Henri.
