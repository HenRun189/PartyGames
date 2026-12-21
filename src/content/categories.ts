export type QuestionPair = { main: string; imposter: string };

import { EXTRA_WORDS, HARD_WORDS } from "./wordbank";
import { MORE_DEFS } from "./moreCategories";

export type Category = {
  id: string;
  name: string;
  adult: boolean;
  pairs: QuestionPair[];
  words: string[];
  /** Nur mit „Schwere Begriffe“ im Spiel. */
  hardWords: string[];
};

export type Def = {
  id: string;
  name: string;
  adult?: boolean;
  /** [Hauptfrage, ähnliche Frage mit derselben Antwortform] */
  pairs: [string, string][];
  /** Kommagetrennte Wortliste */
  words: string;
  /** Kommagetrennte schwere Begriffe (nur Kategorien aus `moreCategories`; sonst siehe `wordbank`) */
  hard?: string;
};

const defs: Def[] = [
  {
    id: "tiere",
    name: "Tiere",
    pairs: [
      ["Wie viele Haustiere hattest du schon?", "Wie viele Zimmer hast du zu Hause?"],
      ["Wie schnell kann ein Gepard rennen (km/h)?", "Wie schnell darf man in der Stadt fahren (km/h)?"],
      ["Wie viele Beine hat eine Spinne?", "Wie viele Zähne hat ein Mensch?"],
      ["Wie alt wird ein Hund im Schnitt?", "Wie alt wird ein Baum im Schnitt?"],
      ["Wie oft warst du schon im Zoo?", "Wie oft warst du schon im Kino?"],
      ["Welches Tier wäre dein Haustier?", "Welches Tier wäre dein Maskottchen?"],
      ["Wie viele Stunden schläft eine Katze am Tag?", "Wie viele Stunden schläft ein Baby am Tag?"],
      ["Welches Tier ist am gefährlichsten?", "Welches Tier ist am schnellsten?"],
      ["Hast du Angst vor Spinnen?", "Hast du Angst vor Höhe?"],
      ["Wie viele Tierarten kannst du in 10 Sekunden nennen?", "Wie viele Städte kannst du in 10 Sekunden nennen?"],
      ["Welches Tier möchtest du streicheln?", "Welches Tier möchtest du fotografieren?"],
      ["Wie viel Futter frisst ein Elefant am Tag (kg)?", "Wie viel Wasser trinkt ein Mensch am Tag (Liter)?"],
    ],
    words:
      "Katze,Hund,Elefant,Giraffe,Pinguin,Delfin,Hai,Adler,Schlange,Frosch,Pferd,Kuh,Schwein,Hase,Fuchs,Wolf,Bär,Eule,Krokodil,Känguru,Zebra,Nashorn,Papagei,Schildkröte,Qualle",
  },
  {
    id: "essen",
    name: "Essen & Trinken",
    pairs: [
      ["Wie oft isst du Pizza im Monat?", "Wie oft gehst du im Monat ins Kino?"],
      ["Wie viele Tassen Kaffee trinkst du am Tag?", "Wie viele Gläser Wasser trinkst du am Tag?"],
      ["Was ist dein Lieblingsessen?", "Was ist dein Lieblingsgetränk?"],
      ["Wie scharf isst du auf einer Skala von 1 bis 10?", "Wie süß magst du es auf einer Skala von 1 bis 10?"],
      ["Wie oft kochst du pro Woche?", "Wie oft duschst du pro Woche?"],
      ["Wie viele Burger schaffst du auf einmal?", "Wie viele Kugeln Eis schaffst du auf einmal?"],
      ["Was isst du zum Frühstück?", "Was isst du als Snack zwischendurch?"],
      ["Wie viel Geld gibst du pro Woche für Essen aus?", "Wie viel Geld gibst du pro Woche für Kleidung aus?"],
      ["Welche Pizza-Sorte bestellst du meistens?", "Welche Eissorte bestellst du meistens?"],
      ["Wie viele Länder-Küchen hast du schon probiert?", "Wie viele Länder hast du schon besucht?"],
      ["Magst du Ananas auf Pizza?", "Magst du Gurke im Burger?"],
      ["Wie lange brauchst du zum Frühstücken (Minuten)?", "Wie lange brauchst du zum Duschen (Minuten)?"],
    ],
    words:
      "Pizza,Burger,Pommes,Döner,Sushi,Spaghetti,Currywurst,Schnitzel,Eis,Schokolade,Brezel,Käse,Apfel,Banane,Erdbeere,Kaffee,Cola,Pfannkuchen,Lasagne,Popcorn,Gummibärchen,Nudelsalat,Brot,Tacos,Müsli",
  },
  {
    id: "spiele",
    name: "Spiele",
    pairs: [
      ["Wie viele Stunden zockst du pro Woche?", "Wie viele Stunden schaust du pro Woche Serien?"],
      ["Welches Spiel hast du am längsten gespielt?", "Welche Serie hast du am längsten geschaut?"],
      ["Was ist dein liebstes Brettspiel?", "Was ist dein liebstes Kartenspiel?"],
      ["Wie viele Spiele besitzt du ungefähr?", "Wie viele Bücher besitzt du ungefähr?"],
      ["Wie oft verlierst du bei Mario Kart?", "Wie oft verlierst du bei Mensch ärgere dich nicht?"],
      ["Welches Spiel würdest du auf eine einsame Insel mitnehmen?", "Welches Buch würdest du auf eine einsame Insel mitnehmen?"],
      ["Wie alt warst du bei deiner ersten Konsole?", "Wie alt warst du bei deinem ersten Handy?"],
      ["Wie gut bist du in Schach von 1 bis 10?", "Wie gut bist du in Mathe von 1 bis 10?"],
      ["Spielst du lieber allein oder mit anderen?", "Isst du lieber allein oder mit anderen?"],
      ["Welches Videospiel-Maskottchen magst du am liebsten?", "Welche Zeichentrickfigur magst du am liebsten?"],
      ["Wie viele Stunden hast du schon Minecraft gespielt?", "Wie viele Stunden hast du schon YouTube geschaut?"],
    ],
    words:
      "Minecraft,Fortnite,Mario,Zelda,Tetris,Pac-Man,Schach,Monopoly,Uno,Mensch ärgere dich nicht,Siedler von Catan,Skat,Poker,Pokémon,FIFA,Among Us,Mario Kart,Sims,Roblox,Super Smash Bros,Rocket League,Candy Crush,Domino,Jenga,Twister",
  },
  {
    id: "genz",
    name: "Gen Z",
    pairs: [
      ["Wie viele Stunden bist du täglich am Handy?", "Wie viele Stunden schläfst du täglich?"],
      ["Wie viele Follower hast du ungefähr?", "Wie viele Kontakte hast du ungefähr?"],
      ["Welche App nutzt du am meisten?", "Welche App würdest du zuletzt löschen?"],
      ["Wie oft postest du pro Woche?", "Wie oft schreibst du pro Woche jemandem einen E-Mail?"],
      ["Welchen Slang-Begriff benutzt du am häufigsten?", "Welches Emoji benutzt du am häufigsten?"],
      ["Wie viele ungelesene Nachrichten hast du gerade?", "Wie viele offene Browser-Tabs hast du gerade?"],
      ["Wie lange scrollst du am Stück durch TikTok (Minuten)?", "Wie lange dauert dein längster Anruf am Stück (Minuten)?"],
      ["Was war der letzte Trend, bei dem du mitgemacht hast?", "Was war das letzte Meme, das du geteilt hast?"],
      ["Wie viele Selfies machst du pro Woche?", "Wie viele Fotos machst du pro Woche?"],
      ["Wie schnell antwortest du auf Nachrichten (Minuten)?", "Wie schnell stehst du nach dem Wecker auf (Minuten)?"],
      ["Hast du schon mal wegen eines Trends etwas gekauft?", "Hast du schon mal wegen einer Empfehlung etwas gekauft?"],
    ],
    words:
      "Rizz,Skibidi,Cringe,Sus,Bro,Slay,Vibe,Ghosting,Doomscrolling,Influencer,Meme,Story,Reel,Filter,Hashtag,Storytime,Cap,Lowkey,Aura,Delulu,NPC,Main Character,Flex,Hater,Stan",
  },
  {
    id: "physik",
    name: "Physik & Wissenschaft",
    pairs: [
      ["Wie viele Planeten hat unser Sonnensystem?", "Wie viele Kontinente gibt es?"],
      ["Wie viel Grad Celsius kocht Wasser?", "Wie viel Grad Celsius gefriert Wasser?"],
      ["Wie schnell ist das Licht ungefähr (in Mio. km/s gerundet)?", "Wie schnell ist ein Flugzeug ungefähr (in km/h gerundet)?"],
      ["Wie viele Elemente hat das Periodensystem?", "Wie viele Buchstaben hat das Alphabet?"],
      ["Wie alt ist das Universum (in Milliarden Jahren)?", "Wie alt ist die Erde (in Milliarden Jahren)?"],
      ["Wer hat die Relativitätstheorie entwickelt?", "Wer hat die Glühbirne verbessert?"],
      ["Wie viele Knochen hat ein Erwachsener?", "Wie viele Muskeln hat ein Erwachsener?"],
      ["Wie lange braucht Licht von der Sonne zur Erde (Minuten)?", "Wie lange braucht ein Flugzeug von Berlin nach München (Minuten)?"],
      ["Findest du Physik spannend?", "Findest du Chemie spannend?"],
      ["Welcher Planet ist dein liebster?", "Welcher Mond ist dein liebster?"],
      ["Wie viele Sterne siehst du nachts mit bloßem Auge?", "Wie viele Wolken siehst du tagsüber am Himmel?"],
    ],
    words:
      "Schwerkraft,Atom,Molekül,Energie,Magnet,Strom,Licht,Schall,Planet,Galaxie,Schwarzes Loch,Urknall,Rakete,Mikroskop,Teleskop,Vakuum,Plasma,Elektron,Proton,Neutron,Newton,Einstein,Laser,Prisma,Reibung",
  },
  {
    id: "filme",
    name: "Filme & Serien",
    pairs: [
      ["Wie viele Filme schaust du pro Monat?", "Wie viele Bücher liest du pro Monat?"],
      ["Welcher Film hat dich zum Weinen gebracht?", "Welcher Film hat dich zum Lachen gebracht?"],
      ["Wie oft warst du dieses Jahr im Kino?", "Wie oft warst du dieses Jahr im Urlaub?"],
      ["Welche Serie hast du am schnellsten durchgeschaut?", "Welche Serie hast du am langsamsten geschaut?"],
      ["Welcher Schauspieler ist dein liebster?", "Welcher Regisseur ist dein liebster?"],
      ["Wie viele Staffeln schaffst du an einem Wochenende?", "Wie viele Bücher schaffst du an einem Wochenende?"],
      ["Welchen Film hast du schon mehr als fünfmal gesehen?", "Welches Lied hast du schon mehr als hundertmal gehört?"],
      ["Welche Filmfigur wärst du gern?", "Welche Märchenfigur wärst du gern?"],
      ["Wie viel Popcorn isst du im Kino (Tüten)?", "Wie viel trinkst du im Kino (Becher)?"],
      ["Magst du Horrorfilme?", "Magst du Achterbahnen?"],
      ["Wie lang darf ein Film höchstens sein (Minuten)?", "Wie lang darf eine Autofahrt höchstens sein (Minuten)?"],
    ],
    words:
      "Titanic,Avatar,Shrek,Harry Potter,Der Herr der Ringe,Star Wars,Frozen,Findet Nemo,Jurassic Park,Matrix,Batman,Spider-Man,Toy Story,Das Dschungelbuch,Stranger Things,Squid Game,Breaking Bad,Friends,The Office,Game of Thrones,Barbie,Inception,Der König der Löwen,Ghostbusters,Fluch der Karibik",
  },
  {
    id: "musik",
    name: "Musik",
    pairs: [
      ["Wie viele Stunden Musik hörst du pro Tag?", "Wie viele Stunden Podcasts hörst du pro Tag?"],
      ["Welches Lied hörst du gerade am häufigsten?", "Welches Lied hast du zuletzt gesungen?"],
      ["Spielst du ein Instrument?", "Kannst du eine Fremdsprache?"],
      ["Wie viele Konzerte hast du schon besucht?", "Wie viele Festivals hast du schon besucht?"],
      ["Welche Band würdest du gern live sehen?", "Welchen Film würdest du gern im Kino sehen?"],
      ["Wie gut singst du von 1 bis 10?", "Wie gut tanzt du von 1 bis 10?"],
      ["Welches Genre hörst du am liebsten?", "Welches Filmgenre schaust du am liebsten?"],
      ["Wie viele Songs hast du in deiner Lieblings-Playlist?", "Wie viele Apps hast du auf dem Startbildschirm?"],
      ["Welches Lied war dein erstes Lieblingslied?", "Welcher Film war dein erster Lieblingsfilm?"],
      ["Singst du unter der Dusche?", "Pfeifst du beim Gehen?"],
      ["Welchen Sänger kannst du am besten nachmachen?", "Welchen Schauspieler kannst du am besten nachmachen?"],
    ],
    words:
      "Gitarre,Klavier,Schlagzeug,Geige,Trompete,Flöte,Mikrofon,Konzert,Festival,Rap,Rock,Pop,Techno,Jazz,Oper,Chor,Playlist,Kopfhörer,Vinyl,Refrain,Taylor Swift,Beatles,Queen,Helene Fischer,Eminem",
  },
  {
    id: "sport",
    name: "Sport",
    pairs: [
      ["Wie oft machst du pro Woche Sport?", "Wie oft gehst du pro Woche einkaufen?"],
      ["Wie viele Kilometer kannst du am Stück joggen?", "Wie viele Kilometer kannst du am Stück Rad fahren?"],
      ["Welche Sportart schaust du am liebsten?", "Welche Sportart spielst du am liebsten?"],
      ["Wie viele Liegestütze schaffst du?", "Wie viele Kniebeugen schaffst du?"],
      ["Für welchen Verein bist du?", "Für welches Land bist du bei der WM?"],
      ["Wie viele Tore hast du schon geschossen?", "Wie viele Medaillen hast du schon gewonnen?"],
      ["Wie schnell bist du über 100 Meter (Sekunden)?", "Wie lange hältst du die Luft an (Sekunden)?"],
      ["Wie viele Spieler hat ein Fußballteam auf dem Feld?", "Wie viele Spieler hat ein Basketballteam auf dem Feld?"],
      ["Welchen Sportler bewunderst du?", "Welchen Trainer bewunderst du?"],
      ["Wie oft hast du dir beim Sport wehgetan?", "Wie oft hast du dir den Kopf gestoßen?"],
      ["Wie alt warst du, als du Rad fahren gelernt hast?", "Wie alt warst du, als du schwimmen gelernt hast?"],
    ],
    words:
      "Fußball,Basketball,Tennis,Schwimmen,Handball,Volleyball,Eishockey,Boxen,Judo,Skifahren,Surfen,Klettern,Turnen,Reiten,Golf,Rugby,Tischtennis,Badminton,Marathon,Radfahren,Rudern,Bogenschießen,Skateboard,Yoga,Fechten",
  },
  {
    id: "orte",
    name: "Länder & Orte",
    pairs: [
      ["Wie viele Länder hast du schon besucht?", "Wie viele Städte hast du schon besucht?"],
      ["Wohin würdest du als Nächstes reisen?", "Wohin würdest du auswandern?"],
      ["Wie lange war dein längster Urlaub (Tage)?", "Wie lange war dein längster Flug (Stunden)?"],
      ["Welches Land hat das beste Essen?", "Welches Land hat die schönsten Strände?"],
      ["Wie viele Sprachen sprichst du?", "Wie viele Länder kannst du auf der Karte zeigen?"],
      ["Was ist deine Lieblingsstadt?", "Was ist dein Lieblingsdorf?"],
      ["Wie weit ist dein Arbeits- oder Schulweg (Kilometer)?", "Wie weit ist dein nächster Supermarkt (Kilometer)?"],
      ["Bist du lieber am Meer oder in den Bergen?", "Bist du lieber im Winter oder im Sommer unterwegs?"],
      ["Welcher Ort ist dein Lieblingsort in deiner Stadt?", "Welcher Ort ist dein Lieblingsort in der Natur?"],
      ["Wie viele Stunden dauert dein weitester Roadtrip?", "Wie viele Stunden dauert dein weiteste Zugfahrt?"],
      ["Welche Hauptstadt möchtest du sehen?", "Welchen Berg möchtest du besteigen?"],
    ],
    words:
      "Paris,London,Rom,Berlin,Tokio,New York,Venedig,Barcelona,Amsterdam,Wien,Alpen,Sahara,Amazonas,Nordsee,Mallorca,Eiffelturm,Kolosseum,Pyramiden,Freiheitsstatue,Chinesische Mauer,Island,Australien,Kanada,Brasilien,Ägypten",
  },
  {
    id: "berufe",
    name: "Berufe",
    pairs: [
      ["Welchen Beruf wolltest du als Kind werden?", "Welches Hobby hattest du als Kind?"],
      ["Wie viele Stunden arbeitest du pro Woche?", "Wie viele Stunden schläfst du pro Woche?"],
      ["Welcher Beruf ist der härteste?", "Welcher Beruf ist der wichtigste?"],
      ["Wie viel sollte eine Pflegekraft im Monat verdienen (Euro)?", "Wie viel kostet eine gute Wohnung im Monat (Euro)?"],
      ["Welchen Beruf könntest du nie machen?", "Welchen Beruf würdest du gern mal ausprobieren?"],
      ["Wie früh stehst du morgens auf (Uhrzeit)?", "Wie spät gehst du abends ins Bett (Uhrzeit)?"],
      ["Wie viele Jobs hattest du schon?", "Wie viele Umzüge hattest du schon?"],
      ["Welcher Beruf hat die beste Uniform?", "Welcher Beruf hat das beste Werkzeug?"],
      ["Wärst du lieber Chef oder Angestellter?", "Wärst du lieber Lehrer oder Schüler?"],
      ["Welchen Beruf haben deine Eltern?", "Welchen Beruf haben deine Großeltern?"],
      ["Wie lange ist dein Arbeitsweg (Minuten)?", "Wie lange ist dein Weg zum Sport (Minuten)?"],
    ],
    words:
      "Arzt,Lehrer,Polizist,Feuerwehrmann,Pilot,Koch,Bäcker,Friseur,Pfleger,Mechaniker,Elektriker,Anwalt,Architekt,Journalist,Schauspieler,Astronaut,Landwirt,Programmierer,Gärtner,Busfahrer,Kellner,Tierarzt,Zahnarzt,Maler,Fotograf",
  },
  {
    id: "promis",
    name: "Promis & Influencer",
    pairs: [
      ["Welchen Promi würdest du gern treffen?", "Welchen Politiker würdest du gern treffen?"],
      ["Wie vielen Influencern folgst du?", "Wie vielen Freunden folgst du?"],
      ["Wer ist dein Lieblings-YouTuber?", "Wer ist dein Lieblings-Streamer?"],
      ["Welcher Promi nervt dich am meisten?", "Welche Werbung nervt dich am meisten?"],
      ["Wie viele Promis erkennst du auf der Straße?", "Wie viele Nachbarn kennst du beim Namen?"],
      ["Würdest du gern berühmt sein?", "Würdest du gern reich sein?"],
      ["Welcher Promi hat den besten Stil?", "Welcher Promi hat die beste Stimme?"],
      ["Mit welchem Promi würdest du tauschen?", "Mit welchem Promi würdest du essen gehen?"],
      ["Wie viele Autogramme hast du?", "Wie viele Poster hattest du früher?"],
      ["Welche Sendung mit Promis schaust du?", "Welche Sendung mit Kandidaten schaust du?"],
      ["Wie viele Follower sollte man für berühmt haben?", "Wie viele Zuschauer sollte ein Stream mindestens haben?"],
    ],
    words:
      "Taylor Swift,Elon Musk,Cristiano Ronaldo,Lionel Messi,Beyoncé,Rihanna,Barack Obama,Angela Merkel,Mr Beast,Kim Kardashian,Dwayne Johnson,Tom Cruise,Billie Eilish,Justin Bieber,Shakira,Bill Gates,Greta Thunberg,Til Schweiger,Heidi Klum,Cro,Mark Forster,Lena Meyer-Landrut,Oliver Pocher,Gronkh,Rezo",
  },
  {
    id: "marken",
    name: "Marken",
    pairs: [
      ["Welche Marke trägst du am häufigsten?", "Welche Farbe trägst du am häufigsten?"],
      ["Wie viele Paar Sneaker besitzt du?", "Wie viele Jacken besitzt du?"],
      ["Welches Handy-Modell nutzt du?", "Welchen Laptop nutzt du?"],
      ["Welche Marke findest du überteuert?", "Welche Marke findest du unterschätzt?"],
      ["Welches Logo erkennst du sofort?", "Welchen Slogan erkennst du sofort?"],
      ["Coca-Cola oder Pepsi?", "Nike oder Adidas?"],
      ["Wie viel gibst du für Schuhe aus (Euro)?", "Wie viel gibst du für ein Handy aus (Euro)?"],
      ["Welche Fast-Food-Kette magst du am liebsten?", "Welchen Supermarkt magst du am liebsten?"],
      ["Welches Auto wäre dein Traumauto?", "Welches Motorrad wäre dein Traummotorrad?"],
      ["Welche Marke hat die beste Werbung?", "Welche Marke hat das beste Produkt?"],
      ["Wie oft kaufst du online ein im Monat?", "Wie oft gehst du im Monat in einen Laden?"],
    ],
    words:
      "Nike,Adidas,Apple,Samsung,Coca-Cola,Pepsi,McDonald's,Burger King,IKEA,Lego,Netflix,Amazon,Google,Spotify,Ferrari,BMW,Mercedes,Volkswagen,Red Bull,Haribo,Nutella,Milka,Zara,H&M,Playstation",
  },
  {
    id: "alltag",
    name: "Alltagsgegenstände",
    pairs: [
      ["Wie viele Schlüssel hast du am Bund?", "Wie viele Karten hast du im Portemonnaie?"],
      ["Wie viele Tassen besitzt du?", "Wie viele Teller besitzt du?"],
      ["Was ist in deiner Tasche immer dabei?", "Was ist in deinem Schrank am ältesten?"],
      ["Wie viele Kissen hast du auf deinem Bett?", "Wie viele Decken hast du auf deinem Bett?"],
      ["Wie alt ist dein ältestes Kleidungsstück (Jahre)?", "Wie alt ist dein ältestes Möbelstück (Jahre)?"],
      ["Wie oft wechselst du deine Zahnbürste im Jahr?", "Wie oft wechselst du deine Bettwäsche im Jahr?"],
      ["Welcher Gegenstand fehlt dir am meisten, wenn er weg ist?", "Welcher Gegenstand verliert sich bei dir am häufigsten?"],
      ["Wie viele Stifte liegen bei dir herum?", "Wie viele Ladekabel liegen bei dir herum?"],
      ["Wie viele Schuhe stehen im Flur?", "Wie viele Jacken hängen an der Garderobe?"],
      ["Welchen Gegenstand benutzt du jeden Tag?", "Welchen Gegenstand hast du noch nie benutzt?"],
      ["Wie viele Uhren besitzt du?", "Wie viele Brillen besitzt du?"],
    ],
    words:
      "Regenschirm,Schlüssel,Zahnbürste,Löffel,Kerze,Schere,Wecker,Kissen,Spiegel,Fernbedienung,Taschenlampe,Rucksack,Kamm,Stift,Besen,Staubsauger,Wasserkocher,Toaster,Lampe,Steckdose,Teppich,Bügeleisen,Brieftasche,Sonnenbrille,Ladekabel",
  },
  {
    id: "schule",
    name: "Schule & Uni",
    pairs: [
      ["Was war dein Lieblingsfach?", "Was war dein Lieblingslehrer?"],
      ["Wie viele Stunden lernst du pro Woche?", "Wie viele Stunden schaust du pro Woche Fernsehen?"],
      ["Wie viele Tage hast du schon geschwänzt?", "Wie viele Tage warst du schon krank?"],
      ["Wie war dein bestes Zeugnis (Durchschnittsnote)?", "Wie war dein schlechtestes Zeugnis (Durchschnittsnote)?"],
      ["Wie viele Stunden Schlaf brauchst du vor einer Prüfung?", "Wie viele Tassen Kaffee brauchst du vor einer Prüfung?"],
      ["Welches Fach hast du gehasst?", "Welches Fach hast du nie verstanden?"],
      ["Wie weit war dein Schulweg (Minuten)?", "Wie lang war deine Mittagspause (Minuten)?"],
      ["Hast du schon mal abgeschrieben?", "Hast du schon mal etwas vergessen mitzubringen?"],
      ["Wie viele Freunde hattest du in der Klasse?", "Wie viele Lehrer hattest du in einem Jahr?"],
      ["Was würdest du in der Schule abschaffen?", "Was würdest du in der Schule einführen?"],
      ["Wie viele Hausaufgaben schaffst du an einem Tag?", "Wie viele Seiten liest du an einem Tag?"],
    ],
    words:
      "Mathe,Deutsch,Englisch,Physik,Chemie,Biologie,Sport,Kunst,Musik,Geschichte,Pause,Klassenarbeit,Zeugnis,Tafel,Schulranzen,Hausaufgabe,Abitur,Vorlesung,Mensa,Referat,Stundenplan,Klassenfahrt,Taschenrechner,Lineal,Schulhof",
  },
  {
    id: "natur",
    name: "Natur",
    pairs: [
      ["Wie oft gehst du pro Monat in die Natur?", "Wie oft gehst du pro Monat ins Restaurant?"],
      ["Welche Jahreszeit magst du am liebsten?", "Welches Wetter magst du am liebsten?"],
      ["Wie viele Bäume kannst du beim Namen nennen?", "Wie viele Blumen kannst du beim Namen nennen?"],
      ["Wie hoch war der höchste Berg, den du bestiegen hast (Meter)?", "Wie tief war das tiefste Wasser, in dem du geschwommen bist (Meter)?"],
      ["Wie viele Tage hast du schon gezeltet?", "Wie viele Nächte hast du schon im Hotel verbracht?"],
      ["Magst du Regen?", "Magst du Gewitter?"],
      ["Welches Naturphänomen findest du am beeindruckendsten?", "Welches Tier findest du am beeindruckendsten?"],
      ["Wie viele Pflanzen hast du zu Hause?", "Wie viele Haustiere hast du zu Hause?"],
      ["Wie warm muss es sein, damit du ins Wasser gehst (Grad)?", "Wie kalt muss es sein, damit du eine Mütze trägst (Grad)?"],
      ["Welchen Wald oder Park besuchst du am liebsten?", "Welchen See oder Strand besuchst du am liebsten?"],
      ["Wie viel Müll sammelst du beim Spazieren (Tüten)?", "Wie viele Fotos machst du beim Spazieren?"],
    ],
    words:
      "Wald,Berg,Fluss,See,Meer,Wiese,Wüste,Vulkan,Gewitter,Regenbogen,Schnee,Nebel,Sonnenaufgang,Wasserfall,Höhle,Insel,Gletscher,Dschungel,Strand,Blume,Pilz,Eiche,Moos,Lagerfeuer,Sternenhimmel",
  },
  {
    id: "geschichte",
    name: "Geschichte",
    pairs: [
      ["In welchem Jahr fiel die Berliner Mauer?", "In welchem Jahr wurde Deutschland wiedervereinigt?"],
      ["Wie viele Jahre dauerte der Zweite Weltkrieg?", "Wie viele Jahre dauerte der Dreißigjährige Krieg?"],
      ["In welcher Epoche würdest du gern leben?", "In welcher Epoche wärst du gern Herrscher?"],
      ["Wie alt waren die Pyramiden bei Cäsars Geburt (Jahrhunderte, geschätzt)?", "Wie alt ist das Kolosseum heute (Jahrhunderte, geschätzt)?"],
      ["Welche historische Person bewunderst du?", "Welche historische Person findest du unheimlich?"],
      ["Welche Erfindung war die wichtigste?", "Welche Entdeckung war die wichtigste?"],
      ["Wie viele Könige oder Kaiser kannst du nennen?", "Wie viele Bundeskanzler kannst du nennen?"],
      ["Wann hat Kolumbus Amerika erreicht (Jahr, geschätzt)?", "Wann wurde der Buchdruck erfunden (Jahr, geschätzt)?"],
      ["Welches Museum hast du zuletzt besucht?", "Welches Schloss hast du zuletzt besucht?"],
      ["Welcher Geschichtsunterricht war am langweiligsten?", "Welcher Geschichtsunterricht war am spannendsten?"],
      ["Wärst du lieber Ritter oder Pirat gewesen?", "Wärst du lieber Wikinger oder Römer gewesen?"],
    ],
    words:
      "Pyramide,Ritter,Burg,Kaiser,Römer,Wikinger,Pirat,Steinzeit,Mittelalter,Revolution,Napoleon,Cäsar,Kleopatra,Kolumbus,Gutenberg,Dampfmaschine,Berliner Mauer,Kreuzzug,Pharao,Mammut,Guillotine,Dampflok,Schwert,Krone,Pest",
  },
  {
    id: "mythologie",
    name: "Mythologie",
    pairs: [
      ["Welcher Gott wärst du gern?", "Welche Göttin wärst du gern?"],
      ["Wie viele Köpfe hat die Hydra?", "Wie viele Köpfe hat Cerberus?"],
      ["Welches Fabelwesen würdest du gern treffen?", "Welches Fabelwesen würdest du gern zähmen?"],
      ["Welche Superkraft hätte ein Gott für dich?", "Welche Superkraft hätte ein Held für dich?"],
      ["Wie viele griechische Götter kennst du?", "Wie viele nordische Götter kennst du?"],
      ["Welcher Held aus Sagen ist der stärkste?", "Welcher Held aus Sagen ist der klügste?"],
      ["Wie viele Aufgaben hatte Herkules?", "Wie viele Weltwunder kennst du?"],
      ["Welchen Mythos magst du am liebsten?", "Welches Märchen magst du am liebsten?"],
      ["Würdest du lieber fliegen oder unsichtbar sein können?", "Würdest du lieber Gedanken lesen oder die Zeit anhalten können?"],
      ["Welches Monster hat dir als Kind Angst gemacht?", "Welches Märchenwesen hat dir als Kind Angst gemacht?"],
      ["Welches Ding aus einer Sage hättest du gern?", "Welche Waffe aus einer Sage hättest du gern?"],
    ],
    words:
      "Zeus,Poseidon,Hades,Athene,Apollo,Odin,Thor,Loki,Drache,Einhorn,Phönix,Zentaur,Medusa,Minotaurus,Sirene,Herkules,Odysseus,Trojanisches Pferd,Pegasus,Hydra,Kraken,Walhalla,Olymp,Ragnarök,Elfe",
  },
  {
    id: "familie",
    name: "Familie",
    pairs: [
      ["Wie viele Geschwister hast du?", "Wie viele Cousins und Cousinen hast du?"],
      ["Wie oft rufst du deine Eltern an pro Woche?", "Wie oft besuchst du deine Großeltern im Jahr?"],
      ["Wie viele Personen leben in deinem Haushalt?", "Wie viele Personen sind in deiner Familie bei Feiern?"],
      ["Wer in deiner Familie kocht am besten?", "Wer in deiner Familie ist am lustigsten?"],
      ["Wie alt ist dein ältestes Familienmitglied?", "Wie alt ist dein jüngstes Familienmitglied?"],
      ["Was war euer Lieblings-Familienurlaub?", "Was war euer Lieblings-Familienessen?"],
      ["Wie viele Weihnachtsgeschenke bekommst du?", "Wie viele Geburtstagsgäste lädst du ein?"],
      ["Wem siehst du am ähnlichsten?", "Wem bist du charakterlich am ähnlichsten?"],
      ["Wie oft streitet ihr im Monat?", "Wie oft esst ihr zusammen im Monat?"],
      ["Welche Familientradition magst du am liebsten?", "Welchen Feiertag magst du am liebsten?"],
      ["Wie viele Jahre wohnst du schon in deinem Zuhause?", "Wie viele Jahre kennst du deine beste Freundschaft?"],
    ],
    words:
      "Mama,Papa,Oma,Opa,Bruder,Schwester,Onkel,Tante,Cousin,Nichte,Neffe,Baby,Zwillinge,Schwiegermutter,Stiefvater,Enkel,Familienfoto,Sonntagsessen,Familienfeier,Weihnachten,Geburtstag,Hochzeit,Haustier,Stammbaum,Erbe",
  },
  {
    id: "freunde",
    name: "Freunde",
    pairs: [
      ["Wie viele enge Freunde hast du?", "Wie viele Kontakte hast du im Handy?"],
      ["Wie lange kennst du deinen besten Freund (Jahre)?", "Wie lange kennst du deinen Nachbarn (Jahre)?"],
      ["Wie oft triffst du dich pro Woche mit Freunden?", "Wie oft gehst du pro Woche aus dem Haus?"],
      ["Wer in der Runde kommt immer zu spät?", "Wer in der Runde plant immer alles?"],
      ["Was war euer verrücktester Abend?", "Was war euer lustigster Urlaub?"],
      ["Wem würdest du ein Geheimnis erzählen?", "Wem würdest du Geld leihen?"],
      ["Wie viele Geburtstage feierst du pro Jahr mit?", "Wie viele Hochzeiten besuchst du pro Jahr?"],
      ["Wer in der Runde ist der Chaot?", "Wer in der Runde ist der Ruhigste?"],
      ["Wie viele Nachrichten schreibst du Freunden am Tag?", "Wie viele Sprachnachrichten schickst du am Tag?"],
      ["Wann hast du zuletzt mit Freunden gelacht (Tage her)?", "Wann hast du zuletzt mit Freunden gekocht (Tage her)?"],
      ["Welches Spiel spielt ihr am liebsten zusammen?", "Welche Serie schaut ihr am liebsten zusammen?"],
    ],
    words:
      "Bester Freund,Clique,Spieleabend,Grillabend,Roadtrip,WG,Gruppenchat,Überraschungsparty,Geheimnis,Streit,Versöhnung,Mitbewohner,Kumpel,Wandern,Zelten,Kino,Karaoke,Sprachnachricht,Fotoautomat,Männerabend,Mädelsabend,Ausflug,Geburtstagsständchen,Vertrauen,Freundschaftsarmband",
  },
  {
    id: "party",
    name: "Party",
    pairs: [
      ["Wie oft gehst du im Monat feiern?", "Wie oft gehst du im Monat ins Fitnessstudio?"],
      ["Bis wie viel Uhr bleibst du auf einer Party?", "Um wie viel Uhr gehst du normalerweise schlafen?"],
      ["Welches Lied darf auf keiner Party fehlen?", "Welches Lied läuft bei dir im Auto?"],
      ["Wie viele Leute passen auf eine gute Party?", "Wie viele Leute passen in dein Wohnzimmer?"],
      ["Was bringst du mit zu einer Party?", "Was bringst du mit zu einem Picknick?"],
      ["Tanzt du auf Partys?", "Singst du auf Partys?"],
      ["Wie viele Stunden brauchst du, um dich zu erholen?", "Wie viele Stunden brauchst du, um dich fertig zu machen?"],
      ["Was ist dein Partyspiel Nummer eins?", "Was ist dein Brettspiel Nummer eins?"],
      ["Wie viele Partys hast du selbst schon geschmissen?", "Wie viele Partys hast du schon vorzeitig verlassen?"],
      ["Wie viele Fotos machst du auf einer Party?", "Wie viele Leute lernst du auf einer Party kennen?"],
      ["Welches Motto hatte deine beste Party?", "Welches Essen gab es auf deiner besten Party?"],
    ],
    words:
      "Konfetti,Luftballon,Playlist,Disco,Tanzfläche,Karaoke,Bierpong,Flaschendrehen,Verkleidung,Mottoparty,Geburtstagstorte,Wunderkerze,Gästeliste,DJ,Silvester,Hauspartys,Lichterkette,Fotobox,Kater,Polonaise,Limbo,Kostüm,Einladung,Mitternachtssnack,Afterparty",
  },
  {
    id: "paerchen",
    name: "Pärchen",
    pairs: [
      ["Wie oft sagt ihr euch am Tag „Ich liebe dich“?", "Wie oft schreibt ihr euch am Tag?"],
      ["Wie lange war deine längste Beziehung (Jahre)?", "Wie lange war dein längster Urlaub zu zweit (Tage)?"],
      ["Wo wart ihr beim ersten Date?", "Wo wart ihr im ersten Urlaub?"],
      ["Wie viel Geld gibst du für ein Geschenk zum Jahrestag aus (Euro)?", "Wie viel Geld gibst du für ein Date-Dinner aus (Euro)?"],
      ["Wer kocht bei euch öfter?", "Wer räumt bei euch öfter auf?"],
      ["Was ist das beste Date, das du je hattest?", "Was ist das schönste Geschenk, das du je bekommen hast?"],
      ["Wie viele Kinder wünschst du dir?", "Wie viele Haustiere wünschst du dir?"],
      ["Wie viele Stunden pro Woche verbringt ihr zusammen?", "Wie viele Stunden pro Woche habt ihr Zeit für Hobbys?"],
      ["Wer entschuldigt sich zuerst nach einem Streit?", "Wer meldet sich zuerst nach einem Streit?"],
      ["Welchen Film schaut ihr gern zu zweit?", "Welche Serie schaut ihr gern zu zweit?"],
      ["Wie lange habt ihr bis zum ersten Kuss gebraucht (Tage)?", "Wie lange habt ihr bis zum Zusammenziehen gebraucht (Monate)?"],
    ],
    words:
      "Date,Kuss,Händchenhalten,Jahrestag,Hochzeit,Heiratsantrag,Flitterwochen,Rosenstrauß,Candle-Light-Dinner,Liebesbrief,Valentinstag,Kuscheln,Sonnenuntergang,Pärchenfoto,Liebesschloss,Verlobungsring,Schmetterlinge,Eifersucht,Versöhnung,Picknick,Liebeslied,Herz,Zusammenziehen,Überraschung,Wochenendtrip",
  },
  {
    id: "18plus",
    name: "18+",
    adult: true,
    pairs: [
      ["Wie viele Drinks verträgst du an einem Abend?", "Wie viele Pizzastücke schaffst du an einem Abend?"],
      ["Wie oft hattest du schon einen Kater?", "Wie oft hattest du schon eine Erkältung?"],
      ["Wie alt warst du bei deinem ersten Kuss?", "Wie alt warst du bei deiner ersten Reise ohne Eltern?"],
      ["Wie viele Exfreunde oder Exfreundinnen hast du?", "Wie viele Wohnungen hattest du schon?"],
      ["Was war dein peinlichster Moment nach ein paar Drinks?", "Was war dein peinlichster Moment in der Schule?"],
      ["Was ist dein Lieblingsgetränk an der Bar?", "Was ist dein Lieblingsgetränk zu Hause?"],
      ["Wie viele Nächte hast du schon durchgemacht?", "Wie viele Filme hast du schon am Stück geschaut?"],
      ["Was war dein schlimmster Flirt-Versuch?", "Was war dein schlimmster Anruf bei einem Amt?"],
      ["Wie viele Tattoos oder Piercings hast du?", "Wie viele Narben hast du?"],
      ["Welche Lüge hast du schon mal einem Date erzählt?", "Welche Lüge hast du schon mal deinem Chef erzählt?"],
      ["Wie viel Geld hast du schon mal an einem Abend ausgegeben (Euro)?", "Wie viel Geld hast du schon mal für einen Urlaub ausgegeben (Euro)?"],
    ],
    words:
      "Kater,Flirt,Bar,Cocktail,Tequila,Shots,Tinder,Date,Nachtclub,Zigarette,Schnaps,Wein,Bier,Prosecco,Whiskey,Gin Tonic,Barkeeper,Türsteher,Mutprobe,Wahrheit oder Pflicht,Flaschendrehen,One-Night-Stand,Spirituosen,Trinkspiel,Heimweg",
  },
];

const split = (list: string | undefined) =>
  (list ?? "")
    .split(",")
    .map((w) => w.trim())
    .filter((w) => w !== "");
const unique = (list: string[]) => [...new Set(list)];

export const categories: Category[] = [...defs, ...MORE_DEFS].map((d) => {
  const words = unique([...split(d.words), ...split(EXTRA_WORDS[d.id])]);
  const own = new Set(words.map((w) => w.toLowerCase()));
  return {
    id: d.id,
    name: d.name,
    adult: d.adult ?? false,
    pairs: d.pairs.map(([main, imposter]) => ({ main, imposter })),
    words,
    hardWords: unique([...split(d.hard), ...split(HARD_WORDS[d.id])]).filter((w) => !own.has(w.toLowerCase())),
  };
});

export function getCategory(id: string): Category | undefined {
  return categories.find((c) => c.id === id);
}

/** Wort-Modus: Imposter sieht statt eines Wortes "Du bist der Imposter!" (leerer Text). */
export function wordToPair(word: string): QuestionPair {
  return { main: word, imposter: "" };
}

/** Standard-Vorauswahl: die ersten 5 Kategorien (ohne 18+). Zufällig wird sie über `randomCategoryIds`. */
export const DEFAULT_CATEGORY_IDS: string[] = categories.filter((c) => !c.adult).slice(0, 5).map((c) => c.id);

/** Wie viele Kategorien standardmäßig vorgewählt sind. */
export const DEFAULT_CATEGORY_COUNT = 5;

/** `n` zufällige, verschiedene Kategorien ohne 18+ (die bleibt Handarbeit). Mit `rng() === 0` die ersten n. */
export function randomCategoryIds(rng: () => number, n = DEFAULT_CATEGORY_COUNT): string[] {
  const rest = categories.filter((c) => !c.adult).map((c) => c.id);
  const out: string[] = [];
  while (out.length < n && rest.length > 0) {
    out.push(rest.splice(Math.min(rest.length - 1, Math.floor(rng() * rest.length)), 1)[0]);
  }
  return out;
}

/** Prüft eine Auswahl: nicht leer, nur bekannte IDs (sonst `null`), Dubletten entfernt. */
export function parseCategoryIds(raw: unknown): string[] | null {
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > categories.length * 2) return null;
  const out: string[] = [];
  for (const id of raw) {
    if (typeof id !== "string" || !categories.some((c) => c.id === id)) return null;
    if (!out.includes(id)) out.push(id);
  }
  return out;
}

/** Schwierigkeit der Wörter: nur normale, normale plus schwere, oder nur schwere Begriffe. */
export type Difficulty = "normal" | "mixed" | "hard";
export const DIFFICULTIES: readonly Difficulty[] = ["normal", "mixed", "hard"];
export const DIFFICULTY_LABELS: Record<Difficulty, string> = { normal: "Normal", mixed: "Gemischt", hard: "Schwer" };

/** Wörter einer Kategorie in der gewählten Schwierigkeit. */
export function categoryWords(c: Category, difficulty: Difficulty): string[] {
  return difficulty === "normal" ? c.words : difficulty === "hard" ? c.hardWords : [...c.words, ...c.hardWords];
}

/** Prüft eine Schwierigkeit aus Einstellungen; das alte Feld `hard: true` zählt als „Gemischt“. */
export function parseDifficulty(difficulty: unknown, legacyHard: unknown, fallback: Difficulty = "normal"): Difficulty | null {
  if (difficulty === undefined) return legacyHard === true ? "mixed" : legacyHard === undefined || legacyHard === false ? fallback : null;
  return DIFFICULTIES.includes(difficulty as Difficulty) ? (difficulty as Difficulty) : null;
}

/** Alle Wörter der gewählten Kategorien in einem Topf (ohne Dubletten) in der gewählten Schwierigkeit. */
export function wordsOf(ids: string[], difficulty: Difficulty = "normal"): string[] {
  return [...new Set(ids.flatMap((id) => {
    const c = getCategory(id);
    return c ? categoryWords(c, difficulty) : [];
  }))];
}
