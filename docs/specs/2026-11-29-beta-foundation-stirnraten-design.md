# Beta Teil 1: Spielgrundlage + Stirnraten – Design (Entwurf zur Freigabe)

Stand: 2026-11-29 · Status: **wartet auf Freigabe von Henri** · baut auf `2026-11-29-partygames-design.md` auf

## Warum
Raumserver, Nachrichten und Oberfläche sind aktuell nur für Imposter gebaut (`party/imposter.ts`, `protocol.ts`, `useRoom.ts`). Alle Beta-Spiele (Stirnraten, Tabu, 4 gewinnt, Activity, Mind Match) brauchen dasselbe: Raumcode, Lobby, Host, Wiedereinstieg. Das wird einmal gebaut. Stirnraten ist das erste Spiel darauf und prüft, ob die Grundlage taugt.

## Ziele
- Ein PartyKit-Server für alle Spiele; Host wählt in der Lobby das Spiel.
- Jedes Spiel ist ein Modul (Engine + Sicht pro Spieler + Einstellungen), im Ein-Handy- und im Online-Modus nutzbar.
- Imposter läuft unverändert weiter (alle 105 Tests bleiben grün) und zieht auf die Grundlage um.
- Stirnraten komplett spielbar, auf einem Handy und online.

## Nicht-Ziele
- Teams, Video/Voice, Konten. Weitere Beta-Spiele (eigene Pläne danach).
- Kein Neuschreiben der Imposter-Regeln.

## Grundlage (meine Entscheidungen)
- **Ansatz:** ein generischer Raum (`GameRoom`) ersetzt `ImposterRoom`. Er verwaltet Mitglieder, Host, Wiedereinstieg (Spieler-ID + Geheimnis, wie bisher) und reicht Spielaktionen an das gewählte Spiel-Modul weiter. Verworfen: ein Server pro Spiel (Raum/Lobby/Reconnect würden mehrfach gebaut).
- **Spiel-Modul** (`GameModule`): `id`, `name`, Spielerzahl min/max, `createGame(players, settings, rng, now)`, `reduce(state, action, now)`, `viewFor(state, playerId)`, optional `deadline(state)` (Zeitpunkt, an dem der Raum eine `timeUp`-Aktion auslöst).
- **Zeit:** Der Server hält die Uhr (Zeitstempel im Spielzustand, `now` wird übergeben und ist im Test ersetzbar). Clients zeigen nur einen Countdown an; das Ende löst der Server per PartyKit-Alarm aus.
- **Nachrichten:** `join`, `selectGame`, `start`, `action` (spielspezifisch, vom Modul geprüft), `restart`; Server sendet `lobby`, `view`, `error`. Alle ungültigen Aktionen werden still ignoriert.
- **Register:** `src/games/registry.ts`; die Startseite listet Spiele daraus.
- **Inhalte:** Kategorien liegen künftig in `src/content/categories.ts` (Wörter gemeinsam für Imposter und Stirnraten, Fragenpaare bleiben Imposter-spezifisch).

## Stirnraten – Regeln
- 2–10 Spieler. Jeder ist pro Durchgang einmal Ratender, reihum. Einstellungen: Kategorie, Rundenzeit (30/60/90 s, Standard 60), Durchgänge (1–3).
- **Ablauf eines Zuges:** Ratender ist bereit → Countdown 3-2-1 → Zeit läuft → Wörter nacheinander (kein Wort doppelt im Spiel) → Zug-Ende mit Liste „richtig / weiter" → nächster Ratender. Nach dem letzten Zug: Rangliste.
- **Wertung (meine Entscheidung):** Der Ratende bekommt 1 Punkt pro richtigem Wort. Wer am Ende die meisten hat, gewinnt; Gleichstand = geteilter Platz.
- **Ein Handy:** Der Ratende hält das Handy an die Stirn. Kippen nach unten = richtig, nach oben = weiter (Gerätesensor; auf iPhone fragt der Browser vorher um Erlaubnis). Immer auch zwei große Tasten als Ersatz, falls der Sensor nicht geht. Zwischen den Zügen Sichtschutz „Gib das Handy an …".
- **Online:** Der Ratende sieht nur Zeit, Punkte und „Du rätst". Alle anderen sehen „**Anna rät: Schaf**" und die Tasten „Richtig" / „Weiter". Wer zuerst tippt, zählt; dasselbe Wort kann nicht doppelt gewertet werden. Der Ratende selbst kann nichts werten.
- Reconnect mitten im Zug stellt die Sicht samt laufender Zeit wieder her.

## Randfälle, die getestet werden
Ratender trennt sich mitten im Zug (Zug läuft weiter bis Zeitende, Wertung bleibt); alle Wörter der Kategorie aufgebraucht (Zug endet früher); doppeltes Tippen auf dasselbe Wort; Aktion außerhalb des Zuges; Gleichstand in der Rangliste; Host verlässt den Raum.

## Offen für die Umsetzung
Look der Zugansicht, Töne/Vibration beim Werten, genaue Kipp-Schwellen.
