# Imposter (Alpha) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Imposter komplett spielbar, auf einem Handy (Pass-and-Play) und online per Raumcode, mit Kategorien.

**Architecture:** Die Spiellogik ist eine reine TypeScript-Engine (`src/games/imposter/`), die weder UI noch Netzwerk kennt. Der Ein-Handy-Modus hält den Engine-State im Browser. Der Online-Modus lässt dieselbe Engine auf einem PartyKit-Raumserver laufen, der jedem Spieler nur seine eigene Sicht (`viewFor`) schickt, damit Geheimnisse nie auf fremde Handys gelangen.

**Tech Stack:** Next.js (App Router) + TypeScript + Tailwind, Vitest, PartyKit (`partykit`, `partysocket`), Deployment Vercel + PartyKit.

**Spec:** `docs/superpowers/specs/2026-11-29-partygames-design.md`

## Global Constraints

- Sprache der Oberfläche und Inhalte: Deutsch.
- Mobile-first; kein Account, keine Anmeldung.
- Imposter: 3–10 Spieler, genau 1 Imposter in der Alpha.
- Jedes Spiel ist in beiden Modi spielbar (Ein Handy und Online) über dieselbe Engine.
- Alle Kategorien frei; Kategorie „18+" nur nach bewusstem Aktivieren.
- Engine ohne Seiteneffekte; Zufall nur über einen übergebenen `rng: () => number`.

## Review Focus

- Doppelte oder leere Spielernamen → Engine/Lobby lehnt ab (Test Task 3).
- Gleichstand bei der Abstimmung → Imposter gewinnt (Test Task 4).
- Spieler gibt zweimal Antwort/Stimme ab → zweites Mal wird ignoriert (Test Task 4).
- Online: Spieler verliert Verbindung und kommt mit derselben Spieler-ID zurück → bekommt seine Sicht wieder (Test Task 7).
- Online: Host verlässt den Raum → nächster Spieler wird Host (Test Task 7).
- Sehr lange Namen / Emojis / HTML in Namen → werden gekürzt und als Text angezeigt (Test Task 3).

---

## Dateistruktur

```
src/games/imposter/types.ts      – Typen (State, Phase, Player, Action, View)
src/games/imposter/engine.ts     – createGame, reduce (reine Funktionen)
src/games/imposter/view.ts       – viewFor(state, playerId)
src/content/imposter/categories.ts – Kategorien + Fragenpaare
src/app/page.tsx                 – Startseite
src/app/imposter/local/page.tsx  – Ein-Handy-UI
src/app/imposter/online/page.tsx – Raum erstellen/beitreten
src/app/imposter/online/[code]/page.tsx – Online-Spiel-UI
src/components/imposter/*        – gemeinsame Phasen-Komponenten
party/imposter.ts                – PartyKit-Server (Raum, Engine, Views)
partykit.json                    – PartyKit-Konfiguration
tests/imposter/*.test.ts         – Engine-, View-, Content- und Server-Tests
```

### Task 1: Projekt-Gerüst

**Files:**
- Create: Next.js-App im Repo-Root (`package.json`, `tsconfig.json`, `src/app/layout.tsx`, `src/app/page.tsx`, Tailwind-Konfiguration), `vitest.config.ts`
- Modify: `.gitignore` (bleibt wie ist), `README.md` (Start-Anleitung)

**Interfaces:**
- Produces: `npm test` (Vitest, Pfad-Alias `@/` → `src/`), `npm run dev`, `npm run build`.

- [ ] **Step 1:** Mit `npx create-next-app@latest . --ts --tailwind --app --src-dir --eslint --use-npm --yes` im bestehenden Repo scaffolden (vorhandene `docs/` und `README.md` nicht überschreiben).
- [ ] **Step 2:** `npm i -D vitest` und `vitest.config.ts` mit Alias `@` → `src` anlegen; Script `"test": "vitest run"` in `package.json`.
- [ ] **Step 3:** Rauchtest `tests/smoke.test.ts` mit `expect(1 + 1).toBe(2)` schreiben; `npm test` muss PASS zeigen.
- [ ] **Step 4:** `npm run build` muss ohne Fehler durchlaufen.
- [ ] **Step 5:** Commit `chore: scaffold Next.js app with Vitest`.

### Task 2: Inhalte (Kategorien und Fragenpaare)

**Files:**
- Create: `src/content/imposter/categories.ts`
- Test: `tests/imposter/content.test.ts`

**Interfaces:**
- Produces:
  - `type QuestionPair = { main: string; imposter: string }`
  - `type Category = { id: string; name: string; adult: boolean; pairs: QuestionPair[]; words: string[] }`
  - `export const categories: Category[]`
  - `export function getCategory(id: string): Category | undefined`
  - `export function wordToPair(word: string): QuestionPair` → `{ main: word, imposter: "" }` (Wort-Modus: Imposter sieht „Du bist der Imposter!" statt eines Wortes; alle geben ein Hinweiswort ab, Ablauf wie bei Fragen)

- [ ] **Step 1: Test schreiben** in `content.test.ts`: (a) jede Kategorie hat ≥ 10 Paare und ≥ 20 Wörter, (b) kein Paar hat `main === imposter`, (c) alle `id`s eindeutig, (d) die Kategorien `tiere`, `essen`, `spiele`, `genz`, `physik`, `filme`, `musik`, `sport`, `orte`, `berufe`, `promis`, `marken`, `alltag`, `schule`, `natur`, `geschichte`, `mythologie`, `familie`, `freunde`, `party`, `paerchen` mit `adult: false` existieren, `18plus` mit `adult: true`, (e) `wordToPair("Katze")` liefert `{ main: "Katze", imposter: "" }`.
- [ ] **Step 2:** Test ausführen, erwartet FAIL (Modul fehlt).
- [ ] **Step 3:** `categories.ts` mit Inhalten füllen. Ein Paar ist eine Frage plus ähnliche Frage, z. B. `{ main: "Wie oft duschst du pro Woche?", imposter: "Wie oft kochst du pro Woche?" }`. Die ähnliche Frage muss dieselbe Antwortform haben (Zahl/Ja-Nein/Wort), damit der Imposter nicht sofort auffällt. 10+ Paare je Kategorie auf Deutsch.
- [ ] **Step 4:** Test ausführen, erwartet PASS.
- [ ] **Step 5:** Commit `feat: add imposter categories and question pairs`.

### Task 3: Engine – Typen und Spielstart

**Files:**
- Create: `src/games/imposter/types.ts`, `src/games/imposter/engine.ts`
- Test: `tests/imposter/engine.start.test.ts`

**Interfaces:**
- Produces (`types.ts`):
  - `type Phase = "answering" | "reveal" | "voting" | "result"`
  - `type Player = { id: string; name: string }`
  - `type GameState = { phase: Phase; players: Player[]; imposterId: string; pair: QuestionPair; answers: Record<string, string>; votes: Record<string, string>; winner: "group" | "imposter" | null }`
- Produces (`engine.ts`):
  - `sanitizeName(raw: string): string` – trimmt, kürzt auf 20 Zeichen, entfernt Zeilenumbrüche
  - `createGame(players: Player[], pair: QuestionPair, rng: () => number): GameState` – wirft `Error` bei < 3 oder > 10 Spielern, leeren oder doppelten (case-insensitiven) Namen; wählt Imposter per `rng`; Phase startet als `"answering"`.

- [ ] **Step 1: Tests schreiben:** (a) 3 Spieler, `rng = () => 0` → `imposterId` ist der erste Spieler, Phase `"answering"`; (b) 2 Spieler und 11 Spieler werfen Fehler; (c) doppelte Namen `"Anna"`/`"anna"` werfen Fehler; (d) `sanitizeName("  <b>Anna</b>\nX".repeat(5))` ist ≤ 20 Zeichen ohne `\n`; (e) leerer Name wirft Fehler.
- [ ] **Step 2:** Tests ausführen, erwartet FAIL.
- [ ] **Step 3:** `types.ts` und `createGame`/`sanitizeName` implementieren.
- [ ] **Step 4:** Tests ausführen, erwartet PASS.
- [ ] **Step 5:** Commit `feat(imposter): engine types and game start`.

### Task 4: Engine – Antworten, Abstimmung, Ergebnis

**Files:**
- Modify: `src/games/imposter/engine.ts`
- Test: `tests/imposter/engine.flow.test.ts`

**Interfaces:**
- Consumes: `GameState`, `Player`, `Phase` aus Task 3.
- Produces:
  - `type Action = { type: "answer"; playerId: string; text: string } | { type: "vote"; playerId: string; targetId: string }`
  - `reduce(state: GameState, action: Action): GameState` (immutable). Wenn alle Spieler geantwortet haben, Phase → `"reveal"`. Phase `"reveal"` → `"voting"` über `{ type: "startVoting" }` (Action-Typ dazu ergänzen). Wenn alle abgestimmt haben, Phase → `"result"` und `winner` gesetzt.
  - Wertung: Meiste Stimmen = der Verdächtigte. Ist das der Imposter und es gibt keinen Gleichstand an der Spitze → `"group"`, sonst `"imposter"`.

- [ ] **Step 1: Tests schreiben:** (a) letzte Antwort schaltet auf `"reveal"`; (b) zweite Antwort desselben Spielers wird ignoriert (State unverändert); (c) Antwort eines Nicht-Spielers wird ignoriert; (d) Selbstwahl bei `vote` wird ignoriert; (e) 4 Spieler, 3 stimmen auf den Imposter → `winner === "group"`; (f) Gleichstand 2:2 → `winner === "imposter"`; (g) Antworten außerhalb von `"answering"` und Stimmen außerhalb von `"voting"` werden ignoriert; (h) leere Antwort (nur Leerzeichen) wird ignoriert.
- [ ] **Step 2:** Tests ausführen, erwartet FAIL.
- [ ] **Step 3:** `reduce` implementieren; ungültige Aktionen geben den unveränderten State zurück.
- [ ] **Step 4:** Tests ausführen, erwartet PASS.
- [ ] **Step 5:** Commit `feat(imposter): answer, vote and result logic`.

### Task 5: Sichtbarkeit pro Spieler (`viewFor`)

**Files:**
- Create: `src/games/imposter/view.ts`
- Test: `tests/imposter/view.test.ts`

**Interfaces:**
- Consumes: `GameState` aus Task 3.
- Produces:
  - `type PlayerView = { phase: Phase; players: Player[]; myQuestion: string; answeredIds: string[]; answers: Record<string, string> | null; votedIds: string[]; result: { winner: "group" | "imposter"; imposterId: string; votes: Record<string, string> } | null }`
  - `viewFor(state: GameState, playerId: string): PlayerView` – `myQuestion` ist `pair.imposter` für den Imposter, sonst `pair.main`. `answers` nur ab Phase `"reveal"`, `result` nur in `"result"`. `imposterId` und die jeweils andere Frage tauchen vorher nirgends im Objekt auf.

- [ ] **Step 1: Tests schreiben:** (a) Imposter bekommt `pair.imposter`, andere `pair.main`; (b) in Phase `"answering"`: `JSON.stringify(view)` enthält weder `imposterId` noch die jeweils andere Frage; (c) `answers === null` vor `"reveal"`; (d) `result` nur in `"result"`; (e) Stimmen anderer Spieler sind vor `"result"` nur als `votedIds` sichtbar, nicht ihr Ziel.
- [ ] **Step 2:** Tests ausführen, erwartet FAIL.
- [ ] **Step 3:** `viewFor` implementieren.
- [ ] **Step 4:** Tests ausführen, erwartet PASS.
- [ ] **Step 5:** Commit `feat(imposter): per-player views hide secrets`.

### Task 6: Ein-Handy-Modus (UI)

**Files:**
- Create: `src/app/imposter/local/page.tsx`, `src/components/imposter/PassScreen.tsx`, `src/components/imposter/PhaseView.tsx`
- Test: `tests/imposter/local.test.ts` (Ablauf-Hilfsfunktion)

**Interfaces:**
- Consumes: `createGame`, `reduce`, `viewFor`, `categories`, `getCategory`.
- Produces:
  - `PhaseView` Props: `{ view: PlayerView; me: Player; onAnswer(text: string): void; onVote(targetId: string): void; onStartVoting(): void }` – wird in Task 8 wiederverwendet.
  - `PassScreen` Props: `{ nextName: string; onReady(): void }` – Sichtschutz „Gib das Handy an {nextName}", Anzeige erst nach Tipp.
  - `nextTurn(state: GameState, currentIndex: number): number | null` in `src/games/imposter/local.ts` – nächster Spieler, der in der aktuellen Phase noch handeln muss, sonst `null`.

- [ ] **Step 1: Test schreiben** für `nextTurn`: 3 Spieler, Spieler 0 hat geantwortet → `1`; alle geantwortet in `"answering"` → `null`; in `"voting"` Spieler, die schon gestimmt haben, werden übersprungen.
- [ ] **Step 2:** Test ausführen, erwartet FAIL; `nextTurn` implementieren; PASS.
- [ ] **Step 3:** Setup-Seite: Namen eingeben (3–10), Kategorie wählen (18+ nur nach Bestätigung), Start. Fragenpaar zufällig mit `Math.random`.
- [ ] **Step 4:** Spielablauf-Seite: pro Spieler `PassScreen` → `PhaseView` (eigene Frage sehen, Antwort tippen, weiterreichen), dann gemeinsam Antworten anzeigen (Phase `"reveal"`, Diskussion, Button „Abstimmen"), dann pro Spieler abstimmen (PassScreen), dann Ergebnis mit Imposter und beiden Fragen sowie „Nochmal spielen".
- [ ] **Step 5:** Manuell im Browser mit 3 Spielern durchspielen (`npm run dev`), `npm test` und `npm run build` grün.
- [ ] **Step 6:** Commit `feat(imposter): pass-and-play mode`.

### Task 7: Online-Raumserver (PartyKit)

**Files:**
- Create: `party/imposter.ts`, `partykit.json`, `src/games/imposter/protocol.ts`
- Test: `tests/imposter/room.test.ts`

**Interfaces:**
- Consumes: `createGame`, `reduce`, `viewFor`, `sanitizeName`, `getCategory`.
- Produces (`protocol.ts`):
  - `type ClientMessage = { type: "join"; playerId: string; name: string } | { type: "start"; categoryId: string } | { type: "answer"; text: string } | { type: "startVoting" } | { type: "vote"; targetId: string } | { type: "restart" }`
  - `type ServerMessage = { type: "lobby"; players: Player[]; hostId: string } | { type: "view"; view: PlayerView } | { type: "error"; message: string }`
- Produces (`party/imposter.ts`): Raumlogik als reine Klasse `ImposterRoom` mit `handle(connectionId: string, msg: ClientMessage): Array<{ to: string; msg: ServerMessage }>` und `disconnect(connectionId: string)`, die im PartyKit-`Server` nur an WebSockets angebunden wird (so testbar ohne Netzwerk).
- Regeln: Erster Beitretender ist Host; nur Host darf `start` (≥ 3 Spieler). Spieler-ID (vom Client in `localStorage` gehalten) ordnet Verbindungen zu: erneutes `join` mit bekannter ID ersetzt die Verbindung und sendet sofort die aktuelle `view`. Verlässt der Host die Lobby, wird der nächste Spieler Host. Beitritt nach Spielstart nur für bekannte IDs.

- [ ] **Step 1: Tests schreiben:** (a) Host-Zuweisung und `start` durch Nicht-Host → `error`; (b) `start` mit 2 Spielern → `error`; (c) nach Start bekommt jede Verbindung nur ihre eigene `view` (Imposter-Frage nur beim Imposter); (d) Reconnect: gleiche `playerId` mit neuer `connectionId` → bekommt aktuelle `view`; (e) Host trennt in der Lobby → nächster Spieler ist `hostId`; (f) Namensduplikat im Beitritt → `error`; (g) unbekannte neue ID nach Spielstart → `error`.
- [ ] **Step 2:** Tests ausführen, erwartet FAIL.
- [ ] **Step 3:** `ImposterRoom` implementieren, dann PartyKit-`Server` (`onMessage`, `onClose`) darum legen; `partykit.json` mit Name `partygames` und `main: "party/imposter.ts"`.
- [ ] **Step 4:** Tests ausführen, erwartet PASS; `npx partykit dev` startet ohne Fehler.
- [ ] **Step 5:** Commit `feat(imposter): online room server`.

### Task 8: Online-Client (UI)

**Files:**
- Create: `src/app/imposter/online/page.tsx`, `src/app/imposter/online/[code]/page.tsx`, `src/lib/useRoom.ts`
- Modify: `src/components/imposter/PhaseView.tsx` (nur falls nötig)

**Interfaces:**
- Consumes: `ClientMessage`, `ServerMessage`, `PhaseView`, `partysocket`.
- Produces: `useRoom(code: string, name: string): { lobby: {players: Player[]; hostId: string} | null; view: PlayerView | null; me: Player | null; send(msg: ClientMessage): void; error: string | null }` (Spieler-ID in `localStorage`, Reconnect automatisch über `partysocket`).

- [ ] **Step 1:** Seite „Raum erstellen / beitreten": Namen eingeben, 4-stelligen Code erzeugen (Großbuchstaben ohne `O`, `I`, `0`, `1`) oder Code eingeben.
- [ ] **Step 2:** Lobby: Spielerliste, Host wählt Kategorie und startet; Code groß anzeigen zum Weitersagen.
- [ ] **Step 3:** Spielansicht: dieselben `PhaseView`-Komponenten wie im Ein-Handy-Modus, gespeist aus `view`; Wartehinweise („3 von 5 haben geantwortet").
- [ ] **Step 4:** Manuell mit zwei Browser-Fenstern und `npx partykit dev` + `npm run dev` ein komplettes Spiel (3 Spieler, ein Tab inkognito) durchspielen, einmal Seite neu laden mitten im Spiel: Ansicht kommt zurück.
- [ ] **Step 5:** `npm test` und `npm run build` grün; Commit `feat(imposter): online play`.

### Task 9: Startseite und Veröffentlichung

**Files:**
- Modify: `src/app/page.tsx`, `README.md`
- Create: `.env.example` (`NEXT_PUBLIC_PARTYKIT_HOST`)

- [ ] **Step 1:** Startseite: Titel, Karte „Imposter" mit zwei Buttons „Auf einem Handy" und „Online", Platzhalter-Karten „Bald: Stirnraten, Tabu, 4 gewinnt …".
- [ ] **Step 2:** README: lokale Entwicklung (`npm run dev`, `npx partykit dev`), Umgebungsvariable.
- [ ] **Step 3:** `npm test`, `npm run build` grün; Commit `feat: landing page and docs`.
- [ ] **Step 4 (nur nach Freigabe von Henri):** Deployment: `npx partykit deploy` und Vercel-Deployment mit `NEXT_PUBLIC_PARTYKIT_HOST`. Erfordert Henris Konten, wird nicht ohne Rückfrage ausgeführt.
