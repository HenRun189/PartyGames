# PartyGames

Kostenlose Party-Games-Webapp im Stil von Splash: Imposter, Stirnraten, Tabu, 4 gewinnt, Ultimate Tic-Tac-Toe, Schiffe versenken, Kniffel, Schach und mehr. Jedes Spiel läuft auf einem Handy (Pass-and-Play) und online per Raumcode.

Plan: [docs/specs/2026-11-29-partygames-design.md](docs/specs/2026-11-29-partygames-design.md)

**Stand Beta Teil 1:** Gemeinsame Spielgrundlage (ein Raumserver für alle Spiele, jedes Spiel ein Modul) und als zweites Spiel **Stirnraten** (2–10 Spieler, 30/60/90 s pro Zug, 1–3 Durchgänge, Punkte für den Ratenden). Auf einem Handy mit Kippsteuerung (nach unten = richtig, nach oben = weiter; auf dem iPhone fragt der Browser vorher nach den Bewegungssensoren) und immer auch mit Tasten. Online sieht der Ratende nur Zeit und Punkte, alle anderen „Anna rät: Schaf“ mit „Richtig“ / „Weiter“. Der Host wählt das Spiel in der Lobby. In Imposter und Stirnraten sind standardmäßig 5 zufällige Kategorien vorgewählt, die gemischt werden (beliebig an-/abwählbar, mindestens 1, „Neu mischen“, „Alle“). Stirnraten auf einem Handy kommt ohne Spieler und Punkte aus: Zeit und Kategorien wählen, Start, am Rundenende Ergebnisliste und „Nochmal“.

**Stand Alpha:** Imposter (Fragen- und Wort-Modus, 21 Kategorien plus „18+“) – Ein-Handy-Modus und Online. Einstellbar: Abstimmung „In der App“ (jeder heimlich am eigenen Handy) oder „In echt“ (gemeinsam zeigen, einer tippt den Namen; online der Host) sowie ein Tipp für den Imposter im Wort-Modus (Kategorie als Hinweis).

## Lokale Entwicklung

Voraussetzung: Node.js 20+.

```
npm install
cp .env.example .env.local   # optional, Standard ist der lokale PartyKit-Server
npm run dev                  # Web-App auf http://localhost:3000
npx partykit dev             # Online-Raumserver auf 127.0.0.1:1999 (zweites Terminal)
npm test                     # Vitest
npm run build                # Produktions-Build
```

Den Ein-Handy-Modus brauchst du nur `npm run dev`. Für den Online-Modus muss zusätzlich `npx partykit dev` laufen.

### Online-Modus testen

- **Zweiter Spieler im selben Browser:** Spieler-ID und Name liegen im `localStorage`, ein zweites Tab im selben Browser wäre also dieselbe Person. Nimm ein Inkognito-Fenster, einen anderen Browser oder ein anderes Gerät.
- **Handy im WLAN:** `NEXT_PUBLIC_PARTYKIT_HOST` auf `<IP-deines-Rechners>:1999` setzen, die Seite über `http://<IP>:3000` öffnen. Der Dev-Server erlaubt private Netzbereiche (siehe `allowedDevOrigins` in `next.config.ts`).

### Umgebungsvariable

| Variable | Bedeutung | Standard |
| --- | --- | --- |
| `NEXT_PUBLIC_PARTYKIT_HOST` | Host des PartyKit-Servers (ohne `https://`) | `127.0.0.1:1999` |

## Aufbau

```
src/games/types.ts      Schnittstelle GameModule (Engine + Sicht pro Spieler + Optionen)
src/games/registry.ts   alle Spiele; Startseite und Raumserver lesen nur dieses Register
src/games/<spiel>/      reine Spiel-Engine (State, reduce, viewFor) + module.ts – ohne UI und Netzwerk
src/content/            Kategorien, Fragenpaare, Wörter (gemeinsam für Imposter und Stirnraten)
src/components/         UI (games.tsx ordnet jedem Spiel Optionen und Online-Ansicht zu)
src/lib/                Protokoll, useRoom, Kippsteuerung (tilt.ts, useTilt.ts)
src/app/                Seiten (Startseite, /<spiel>/local, /online, /online/<code>)
party/room.ts           PartyKit-Raumserver (GameRoom); Geheimnisse bleiben dort, jeder bekommt nur seine Sicht
tests/                  Vitest
```

Neues Spiel: Modul unter `src/games/<spiel>/` anlegen, im Register eintragen, in `src/components/games.tsx` Optionen und Online-Ansicht ergänzen und eine Seite `/<spiel>/local` bauen. Zeit läuft immer auf dem Server (Frist im Zustand, PartyKit-Alarm löst `timeUp` aus); Clients zeigen nur den Countdown.

## Veröffentlichung

Noch nicht veröffentlicht. Es braucht zwei Konten (beide kostenlos nutzbar) und zwei Schritte, in dieser Reihenfolge:

1. **Raumserver (PartyKit):**
   ```
   npx partykit login
   npx partykit deploy
   ```
   Die Ausgabe nennt die Adresse, z. B. `partygames.<dein-name>.partykit.dev`. Das ist der Wert für `NEXT_PUBLIC_PARTYKIT_HOST` (ohne `https://`).
2. **Web-App (Vercel):**
   ```
   npx vercel login
   npx vercel link
   npx vercel env add NEXT_PUBLIC_PARTYKIT_HOST production   # Adresse aus Schritt 1 eintragen
   npx vercel deploy --prod
   ```
   Alternativ das GitHub-Repo `HenRun189/PartyGames` im Vercel-Dashboard importieren und dort die Variable setzen. `NEXT_PUBLIC_*` wird beim Build eingebettet, nach dem Ändern also neu deployen.

Danach auf zwei Geräten einen Raum erstellen und beitreten, um den Online-Modus zu prüfen.
