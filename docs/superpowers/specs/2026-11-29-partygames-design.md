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

## Spielmodi (von Henri festgelegt)
**Jedes Spiel muss in beiden Modi spielbar sein** (Spiel-Engine ist modus-unabhängig):
- **Ein Handy (Pass-and-Play):** Das Gerät wird herumgereicht. Geheime Infos werden pro Person kurz angezeigt („Gerät an Anna geben → Anna tippt → verbergen → weiter"). 2-Spieler-Spiele laufen als Hot-Seat mit Sichtschutz-Bildschirm.
- **Online per Raumcode:** Jeder auf dem eigenen Handy, Server hält die Geheimnisse.

## Spielkatalog und Phasen

### Alpha – nur Imposter (Grundgerüst + ein Spiel komplett)
| Spiel | Modus | Spieler | Regeln |
|---|---|---|---|
| **Imposter** | Ein Handy **und** Online | 3–10 | Alle bekommen dieselbe Frage (z. B. „Wie oft duschst du pro Woche?"), der Imposter eine ähnliche („Wie oft kochst du pro Woche?"). Alle antworten, Antworten werden gezeigt, Diskussion, dann Abstimmung. Imposter erwischt = Gruppe gewinnt. Variante: Wort-Imposter (alle haben ein Wort, Imposter keins). |

Ziel der Alpha: Imposter in beiden Modi komplett spielbar, mit Kategorien, als Fundament für alle weiteren Spiele.

### Beta (jeweils Ein Handy und Online)
| Spiel | Spieler | Regeln |
|---|---|---|
| **Stirnraten** | 2+ | Handy an die Stirn, Wort der Kategorie erscheint, Mitspieler erklären. Kippen nach unten = richtig, nach oben = Pass. 60 s pro Runde, Punkte pro Wort. Online: Ratender sieht nichts, andere sehen das Wort. |
| **Tabu** | 4+ (2 Teams) | Begriff erklären ohne die 5 verbotenen Wörter. Team wechselt per Timer; Gegner kontrolliert. |
| **4 gewinnt** | 2 | Klassisch 7×6. Reconnect, Revanche. |
| **Activity** | 4+ (Teams) | Begriff zeichnen / pantomimisch / erklären, Aufgabentyp zufällig; Team raten lassen, Timer. |
| **Mind Match** (Team-Spiel) | 2–6 (Teams/Paare) | Alle bekommen dasselbe Stichwort, schreiben je ein Wort; gleiche Wörter im Team = Punkt, sonst nächste Runde mit Annäherung. |

### Final (jeweils Ein Handy und Online)
| Spiel | Spieler | Regeln |
|---|---|---|
| **Ultimate Tic-Tac-Toe** („3 gewinnt in groß", 9 Felder) | 2 | 9 kleine Bretter in einem großen. Wohin man zieht, bestimmt das Brett des Gegners. 3 kleine Bretter in einer Reihe gewinnen. |
| **Schiffe versenken** | 2 | Geheime Flotte auf 10×10, abwechselnd schießen. Online prüft der Server Treffer; Ein Handy mit Sichtschutz-Bildschirm. |
| **Kniffel** | 2–6 | 5 Würfel, 3 Würfe, 13 Kategorien, Bonus ab 63. |
| **Schach** | 2 | Volle Regeln inkl. Rochade/en passant/Umwandlung, Timer optional (Bibliothek `chess.js`). |
| **Weitere 3–6-Spieler-Spiele** | 3–6 | Kandidaten: Wahrheit oder Pflicht, Wer bin ich?, Wer-hat-die-Bombe, Fake-or-Fakt, Wavelength-artiges Schätzspiel. Auswahl nach Beta-Feedback. |

## Kategorien und Modi (inspiriert von Splash)
Recherche: Die Splash-Store-Seite nennt keine Kategorienliste (nur „über 60 Kategorien" im Bomben-Spiel, die meisten kostenpflichtig). Die Liste unten ist deshalb **meine eigene breite Auswahl** (Henris Beispiele: Tiere, Spiele, Gen Z, Physik), alle gratis:
Tiere · Essen & Trinken · Spiele (Video-/Brettspiele) · Gen Z (Slang, Trends) · Physik & Wissenschaft · Filme & Serien · Musik · Sport · Länder & Orte · Berufe · Promis & Influencer · Marken · Alltagsgegenstände · Schule & Uni · Natur · Geschichte · Mythologie · Familie · Freunde · Party · Pärchen · 18+ (separat, bewusst aktivieren).
**Imposter hat zwei Inhaltsarten pro Kategorie:** *Fragen* (Fragenpaare) und *Wörter* (ein Wort, der Imposter kennt es nicht und gibt trotzdem ein Hinweiswort ab). Der Spielablauf ist derselbe.
Inhalte als Dateien im Repo, leicht erweiterbar.

## Technik (meine Entscheidungen, korrigierbar)
- **Next.js (App Router) + TypeScript + Tailwind**, mobile-first, später PWA.
- **Online-Spiele:** Server-autoritativer Raum pro Code (Imposter-Geheimnisse und Schiffe müssen serverseitig bleiben). Vorschlag: **PartyKit** (kostenlos nutzbar, WebSockets). Alternative: Supabase Realtime.
- **Hosting:** Vercel für das Frontend.
- **Spiellogik** als reine TypeScript-Module (Engine getrennt von UI) → testbar, wiederverwendbar für Ein-Gerät und Online.
- Sprache zunächst Deutsch.

## Ansätze, die ich verworfen habe
- *Pro Spiel nur ein Modus:* von Henri verworfen, jedes Spiel soll auf einem Handy und online gehen.
- *Ohne Server, Peer-to-Peer:* Cheating möglich, Verbindungen auf Mobilnetzen unzuverlässig.

## Offen für die Umsetzung
Design/Look, Name der App, Sound/Haptik, Moderation von 18+-Inhalten, Hosting-Kosten bei vielen Räumen.
