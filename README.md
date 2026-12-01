# PartyGames

Kostenlose Party-Games-Webapp im Stil von Splash: Imposter, Stirnraten, Tabu, 4 gewinnt, Ultimate Tic-Tac-Toe, Schiffe versenken, Kniffel, Schach und mehr. Jedes Spiel läuft auf einem Handy (Pass-and-Play) und online per Raumcode.

Plan: [docs/specs/2026-11-29-partygames-design.md](docs/specs/2026-11-29-partygames-design.md)

**Stand Beta Teil 1:** Gemeinsame Spielgrundlage (ein Raumserver für alle Spiele, jedes Spiel ein Modul) und als zweites Spiel **Stirnraten** (2–10 Spieler, 30/60/90 s pro Zug, 1–3 Durchgänge, Punkte für den Ratenden). Auf einem Handy mit Kippsteuerung (nach unten = richtig, nach oben = weiter; auf dem iPhone fragt der Browser vorher nach den Bewegungssensoren) und immer auch mit Tasten. Online sieht der Ratende nur Zeit und Punkte, alle anderen „Anna rät: Schaf“ mit „Richtig“ / „Weiter“. Der Host wählt das Spiel in der Lobby. In Imposter und Stirnraten sind standardmäßig 5 zufällige Kategorien vorgewählt, die gemischt werden (beliebig an-/abwählbar, mindestens 1, „Neu mischen“, „Alle“). Stirnraten auf einem Handy kommt ohne Spieler und Punkte aus: Zeit und Kategorien wählen, Start, am Rundenende Ergebnisliste und „Nochmal“.

**Imposter (Stand 01.12.2026):** Spieler brauchen keinen Namen (leer = „Spieler 1“, „Spieler 2“ …). Optionen: Fragen oder Wörter, Kategorien, Tipp für den Imposter (Wort-Modus, standardmäßig an) und ein Rundentimer (aus, 1/2/3 Min oder eigene 10–600 s). Die Abstimmungsart ist fest: auf einem Handy „in echt“, online geheim in der App.
- **Ein Handy:** Rollen reihum per Weitergeben, danach läuft die Runde ohne App (optional mit Countdown, bei 0 „Zeit um – jetzt abstimmen“), dann alle zeigen gleichzeitig, einer tippt den Namen an, Ergebnis mit beiden Fragen bzw. dem Wort.
- **Online, Fragen:** alle antworten gleichzeitig, alle Antworten erscheinen zusammen mit der echten Frage, Diskussion (mit Timer startet der Server danach die Abstimmung).
- **Online, Wörter:** zufälliger Startspieler, reihum ein Hinweiswort (alle sehen die Liste live, 45 s pro Zug, danach wird der Zug übersprungen; der Host kann auch von Hand überspringen). Nach jeder Runde (mit Timer erst Diskussion) stimmen alle über „Noch eine Runde“ oder „Jetzt abstimmen“ ab (Mehrheit, Gleichstand = abstimmen, 30 s, höchstens 5 Runden), danach geheime Abstimmung.

Stirnraten: Rundenzeit 30/60/90 s oder eigene Zeit (10–300 s), auf einem Handy und online.

**Stand Alpha:** Imposter (Fragen- und Wort-Modus, 21 Kategorien plus „18+“) – Ein-Handy-Modus und Online. Einstellbar: Abstimmung „In der App“ (jeder heimlich am eigenen Handy) oder „In echt“ (gemeinsam zeigen, einer tippt den Namen; online der Host) sowie ein Tipp für den Imposter im Wort-Modus (Kategorie als Hinweis).

## Lokale Entwicklung

Voraussetzung: Node.js 22+.

```
npm install
cp .env.example .env.local   # zeigt auf den lokalen Raumserver (127.0.0.1:3101)
npm run dev:all              # beides auf einmal: Web-App (http://localhost:3000) und Raumserver (Port 3101)
npm run dev                  # nur die Web-App auf http://localhost:3000
npm run dev:ws               # Online-Raumserver auf 127.0.0.1:3101 (zweites Terminal)
npm test                     # Vitest
npm run build                # normaler Produktions-Build
```

Den Ein-Handy-Modus brauchst du nur `npm run dev`. Für den Online-Modus muss zusätzlich `npm run dev:ws` laufen (bei Änderungen am Server neu starten).

### Online-Modus testen

- **Zweiter Spieler im selben Browser:** Spieler-ID und Name liegen im `localStorage`, ein zweites Tab im selben Browser wäre also dieselbe Person. Nimm ein Inkognito-Fenster, einen anderen Browser oder ein anderes Gerät (oder eine andere Adresse: `127.0.0.1` statt `localhost`).
- **Handy im WLAN:** In `.env.local` `NEXT_PUBLIC_WS_HOST=<IP-deines-Rechners>:3101` setzen, die Seite über `http://<IP>:3000` öffnen. Der Dev-Server erlaubt private Netzbereiche (siehe `allowedDevOrigins` in `next.config.ts`).

### Umgebungsvariablen

| Variable | Bedeutung | Standard |
| --- | --- | --- |
| `NEXT_PUBLIC_WS_HOST` | Host des Raumservers (nur lokal); leer = gleiche Adresse wie die Seite | leer |
| `NEXT_PUBLIC_WS_PREFIX` | Pfadanfang des Raumservers hinter nginx | `ws` |
| `NEXT_PUBLIC_BASE_PATH` | Unterpfad der Seite (live `/partygame`) | leer |
| `STATIC_EXPORT` | `1` = statischer Export (`npm run build:static`) | – |

## Aufbau

```
src/games/types.ts      Schnittstelle GameModule (Engine + Sicht pro Spieler + Optionen)
src/games/registry.ts   alle Spiele; Startseite und Raumserver lesen nur dieses Register
src/games/<spiel>/      reine Spiel-Engine (State, reduce, viewFor) + module.ts – ohne UI und Netzwerk
src/content/            Kategorien, Fragenpaare, Wörter (gemeinsam für Imposter und Stirnraten)
src/components/         UI (games.tsx ordnet jedem Spiel Optionen und Online-Ansicht zu)
src/lib/                Protokoll, useRoom, Kippsteuerung (tilt.ts, useTilt.ts)
src/app/                Seiten (Startseite, /<spiel>/local, /online, /online/<code>)
server/room.ts          GameRoom: Raumlogik ohne Netzwerk; Geheimnisse bleiben dort, jeder bekommt nur seine Sicht
server/ws.ts            kleiner Node-WebSocket-Server (ein GameRoom pro Raumcode, Timer für die Zeit)
deploy/                 Dateien für den Server (nginx, systemd, Setup- und Deploy-Skripte)
tests/                  Vitest
```

Neues Spiel: Modul unter `src/games/<spiel>/` anlegen, im Register eintragen, in `src/components/games.tsx` Optionen und Online-Ansicht ergänzen und eine Seite `/<spiel>/local` bauen. Zeit läuft immer auf dem Server (Frist im Zustand, Server-Timer löst `timeUp` aus); Clients zeigen nur den Countdown.

## Veröffentlichung (henrun.de/partygame)

Live läuft die Seite als **statischer Export** (nginx liefert die Dateien aus) plus ein kleiner **Node-Raumserver** für den Online-Modus (systemd-Dienst, Port 3101, nginx leitet `/partygame/ws/` per WebSocket dorthin). Der Server ist klein, deshalb wird lokal gebaut und nur das Ergebnis hochgeladen.

Einmalig auf dem Server (als root): `deploy/server-setup.sh` (Benutzer, Schlüssel, sudo-Regeln), dann `deploy/` nach `/opt/partygames/deploy/` kopieren und `deploy/server-install.sh` ausführen (Dienst, root-eigene nginx-Kopie, nginx-Einbindung). Änderungen an `nginx-partygame.conf` wirken erst nach erneutem `server-install.sh` als root. Danach jedes Update mit:

```
.\deploy\deploy.ps1
```

Das baut (`npm run build:static`, `npm run build:ws`), lädt hoch, schaltet um und startet den Raumserver neu. Passwörter oder Schlüssel gehören nie ins Repo.
