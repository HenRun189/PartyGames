# PartyGames – Design (Entwurf zur Freigabe)

Stand: 2026-11-29 · Status: **wartet auf Freigabe von Henri**

## Idee und Warum
Eine kostenlose Party-Games-Webapp im Stil der Splash-App: viele Mini-Spiele für 2–6+ Leute, schnell gestartet, Kategorien/Themenpakete – aber **alles gratis, keine Paywall**. Läuft im Browser (Handy zuerst), ohne App-Store.

## Ziele
- Spiele sofort startbar, ohne Account.
- Alle Kategorien/Modi frei verfügbar.
- Wächst in Phasen (Alpha → Beta → Final), Repo von Anfang an auf GitHub.

## Nicht-Ziele
- Keine Accounts/Bezahlung/Werbung in der Alpha.
- Kein natives App-Store-Release (höchstens später als installierbare PWA).

## Anti-Ziele (wäre ein Fehlschlag)
- Spiele, die man erst nach langem Setup spielen kann.
- Inhalte hinter Paywall oder Registrierung.

## Spielmodi (Mix, von Henri gewählt)
- **Ein Gerät (Pass-and-Play / Gerät in der Hand):** Party-Spiele ohne geheime Infos pro Person.
- **Online per Raumcode (jeder eigenes Handy):** Spiele mit geheimen Infos oder 2-Spieler-Klassiker.

## Spielkatalog und Phasen

### Alpha – Grundgerüst + einfache Spiele
| Spiel | Modus | Spieler | Regeln |
|---|---|---|---|
| **Imposter** | Online (Raumcode) | 3–10 | Alle bekommen dieselbe Frage (z. B. „Wie oft duschst du pro Woche?"), der Imposter eine ähnliche („Wie oft kochst du pro Woche?"). Alle antworten, Antworten werden gezeigt, Diskussion, dann Abstimmung. Imposter erwischt = Gruppe gewinnt. Variante: Wort-Imposter (alle haben ein Wort, Imposter keins). |
| **Stirnraten** | Ein Gerät | 2+ | Handy an die Stirn, Wort der Kategorie erscheint, Mitspieler erklären. Kippen nach unten = richtig, nach oben = Pass. 60 s pro Runde, Punkte pro Wort. |
| **Tabu** | Ein Gerät | 4+ (2 Teams) | Begriff erklären ohne die 5 verbotenen Wörter. Team wechselt per Timer, Gerät zeigt Karte; Gegner kontrolliert. |
| **4 gewinnt** | Online | 2 | Klassisch 7×6. Reconnect, Revanche. |

### Beta
| Spiel | Modus | Spieler | Regeln |
|---|---|---|---|
| **Activity** | Ein Gerät | 4+ (Teams) | Begriff zeichnen / pantomimisch / erklären, Aufgabentyp zufällig; Team raten lassen, Timer. |
| **Mind Match** (Team-Spiel) | Online | 2–6 (Teams/Paare) | Alle bekommen dasselbe Stichwort, schreiben je ein Wort; gleiche Wörter im Team = Punkt, sonst nächste Runde mit Annäherung. |
| **Ultimate Tic-Tac-Toe** („3 gewinnt in groß", 9 Felder) | Online | 2 | 9 kleine Bretter in einem großen. Wohin man zieht, bestimmt das Brett des Gegners. 3 kleine Bretter in einer Reihe gewinnen. |
| **Schiffe versenken** | Online | 2 | Geheime Flotte auf 10×10, abwechselnd schießen. Server prüft Treffer (keine Cheats). |

### Final
| Spiel | Modus | Spieler | Regeln |
|---|---|---|---|
| **Kniffel** | Online / Ein Gerät | 2–6 | 5 Würfel, 3 Würfe, 13 Kategorien, Bonus ab 63. |
| **Schach** | Online | 2 | Volle Regeln inkl. Rochade/en passant/Umwandlung, Timer optional (Bibliothek `chess.js`). |
| **Weitere 3–6-Spieler-Spiele** | gemischt | 3–6 | Kandidaten: Wahrheit oder Pflicht, Wer bin ich?, Wer-hat-die-Bombe (Kategorien unter Zeitdruck), Fake-or-Fakt, Wavelength-artiges Schätzspiel. Auswahl nach Beta-Feedback. |

## Kategorien und Modi (inspiriert von Splash)
Recherche: Die Splash-Store-Seiten zeigen Spiele wie Imposter, „Wer hat die Bombe", Wahrheit oder Pflicht, 10/10, Bet Buddy, Fake or Fakt – aber **keine** konkrete Kategorienliste. Das sind also **meine Vorschläge**, nicht Splash-Kopien:
Familie · Freunde · Party · Pärchen · 18+ (separat, bewusst aktivieren) · Essen & Trinken · Filme & Serien · Tiere · Sport · Musik · Reisen · Alltag.
Inhalte als JSON-Dateien im Repo, leicht erweiterbar.

## Technik (meine Entscheidungen, korrigierbar)
- **Next.js (App Router) + TypeScript + Tailwind**, mobile-first, später PWA.
- **Online-Spiele:** Server-autoritativer Raum pro Code (Imposter-Geheimnisse und Schiffe müssen serverseitig bleiben). Vorschlag: **PartyKit** (kostenlos nutzbar, WebSockets). Alternative: Supabase Realtime.
- **Hosting:** Vercel für das Frontend.
- **Spiellogik** als reine TypeScript-Module (Engine getrennt von UI) → testbar, wiederverwendbar für Ein-Gerät und Online.
- Sprache zunächst Deutsch.

## Ansätze, die ich verworfen habe
- *Alles nur online:* zwingt Party-Spiele wie Stirnraten in Räume, unnötig aufwendig.
- *Alles nur ein Gerät:* Imposter und Schiffe versenken gehen nicht ohne geheime Infos pro Person.
- *Ohne Server, Peer-to-Peer:* Cheating möglich, Verbindungen auf Mobilnetzen unzuverlässig.

## Offen für die Umsetzung
Design/Look, Name der App, Sound/Haptik, Moderation von 18+-Inhalten, Hosting-Kosten bei vielen Räumen.
