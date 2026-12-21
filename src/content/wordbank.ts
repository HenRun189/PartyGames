/**
 * Zusätzliche Wörter pro Kategorie (kommagetrennt). `EXTRA_WORDS` erweitert die normale Liste,
 * `HARD_WORDS` kommen nur dazu, wenn „Schwere Begriffe“ aktiviert ist.
 */
export const EXTRA_WORDS: Record<string, string> = {
  tiere:
    "Löwe,Tiger,Affe,Gorilla,Eichhörnchen,Igel,Maus,Ratte,Hamster,Meerschweinchen,Kaninchen,Ente,Gans,Huhn,Hahn,Taube,Rabe,Specht,Storch,Flamingo,Pfau,Strauß,Kamel,Lama,Esel,Ziege,Schaf,Hirsch,Reh,Wildschwein,Biber,Otter,Seehund,Wal,Orca,Tintenfisch,Krabbe,Hummer,Seestern,Biene,Wespe,Ameise,Marienkäfer,Schmetterling,Libelle,Fledermaus,Maulwurf,Dachs,Panda,Koala",
  essen:
    "Nudeln,Reis,Kartoffel,Pilze,Gurke,Tomate,Paprika,Zwiebel,Knoblauch,Karotte,Brokkoli,Salat,Suppe,Eintopf,Bratwurst,Frikadelle,Leberkäse,Sauerkraut,Knödel,Spätzle,Maultaschen,Flammkuchen,Croissant,Brötchen,Marmelade,Honig,Nutella,Joghurt,Quark,Pudding,Kuchen,Waffel,Donut,Muffin,Keks,Lakritz,Tee,Limonade,Smoothie,Orangensaft",
  spiele:
    "Minecraft,Fortnite,Mario,Zelda,Tetris,Schach,Monopoly,Uno,Mensch ärgere dich nicht,Kniffel,Pokémon,FIFA,GTA,Among Us,Roblox,Pac-Man,Sonic,Counter-Strike,League of Legends,Candy Crush,Fangen,Verstecken,Twister,Jenga,Domino,Poker,Memory,Puzzle,Würfel,Dart,Billard,Kicker,Flipper,Gameboy,Playstation,Nintendo Switch,Controller,Level,Highscore,Bossgegner",
  genz:
    "Cringe,Lit,Slay,Vibe,Sus,Rizz,NPC,Ghosting,Flex,Bro,Digga,Sheesh,Bruh,Ick,Delulu,Goat,Yeet,Simp,Lowkey,Highkey,Mid,Based,Cap,Fit,Drip,Hater,Stan,Influencer,Reels,Story,Trend,Challenge,Filter,Selfie,Hashtag,Emoji,Meme,Reaction,Duett,Livestream",
  physik:
    "Atom,Molekül,Gravitation,Schwerkraft,Magnet,Strom,Spannung,Licht,Schall,Wärme,Energie,Masse,Kraft,Geschwindigkeit,Beschleunigung,Druck,Dichte,Reibung,Schwingung,Welle,Frequenz,Planet,Sonne,Mond,Stern,Galaxie,Schwarzes Loch,Urknall,Teleskop,Mikroskop,Blitz,Donner,Regenbogen,Schatten,Spiegel,Linse,Laser,Batterie,Kompass,Pendel,Vakuum,Plasma,Chemie,DNA,Zelle,Virus,Bakterie",
  filme:
    "Titanic,Avatar,Frozen,Shrek,Harry Potter,Herr der Ringe,Star Wars,Batman,Spider-Man,Avengers,Matrix,Jurassic Park,Findet Nemo,Toy Story,König der Löwen,Aladdin,Stranger Things,Game of Thrones,Breaking Bad,Friends,The Office,Squid Game,Wednesday,Barbie,Oppenheimer,Inception,Joker,Gladiator,Forrest Gump,Pulp Fiction,Der Pate,Terminator,Rocky,James Bond,Ghostbusters,Zurück in die Zukunft,E.T.,Mad Max,Fast and Furious,Minions",
  musik:
    "Gitarre,Klavier,Schlagzeug,Geige,Flöte,Trompete,Saxophon,Bass,Mikrofon,Konzert,Festival,Band,Sänger,DJ,Beat,Refrain,Strophe,Melodie,Rhythmus,Akkord,Noten,Chor,Orchester,Oper,Rap,Pop,Rock,Jazz,Techno,Metal,Schlager,Klassik,Reggae,Punk,Playlist,Kopfhörer,Vinyl,Spotify,Karaoke,Zugabe",
  sport:
    "Fußball,Basketball,Tennis,Schwimmen,Laufen,Radfahren,Boxen,Judo,Karate,Skifahren,Snowboard,Eishockey,Handball,Volleyball,Golf,Reiten,Turnen,Klettern,Surfen,Segeln,Rudern,Tischtennis,Badminton,Hockey,Rugby,Baseball,Leichtathletik,Marathon,Triathlon,Fechten,Bogenschießen,Skateboard,Yoga,Crossfit,Tor,Elfmeter,Schiedsrichter,Medaille,Pokal,Trainer",
  orte:
    "Berlin,Hamburg,München,Köln,Paris,London,Rom,Madrid,Wien,Zürich,Amsterdam,Prag,Athen,New York,Tokio,Sydney,Dubai,Kairo,Rio,Mexiko,Kanada,Italien,Spanien,Frankreich,Japan,China,Indien,Brasilien,Australien,Ägypten,Türkei,Griechenland,Island,Norwegen,Schweden,Polen,Mallorca,Alpen,Nordsee,Ostsee,Sahara,Amazonas,Strand,Insel,Wüste,Dschungel,Vulkan",
  berufe:
    "Arzt,Lehrer,Polizist,Feuerwehrmann,Koch,Bäcker,Metzger,Friseur,Mechaniker,Elektriker,Maler,Gärtner,Pilot,Busfahrer,Taxifahrer,Verkäufer,Kellner,Pfleger,Anwalt,Richter,Pfarrer,Bauer,Fischer,Schreiner,Maurer,Dachdecker,Programmierer,Journalist,Fotograf,Schauspieler,Sänger,Tierarzt,Zahnarzt,Apotheker,Architekt,Ingenieur,Astronaut,Detektiv,Zirkusartist,Briefträger",
  promis:
    "Taylor Swift,Beyoncé,Drake,Eminem,Rihanna,Ed Sheeran,Billie Eilish,Justin Bieber,Elon Musk,Mark Zuckerberg,Bill Gates,Cristiano Ronaldo,Messi,Neymar,Manuel Neuer,Heidi Klum,Til Schweiger,Helene Fischer,Dieter Bohlen,Barack Obama,Angela Merkel,Greta Thunberg,MrBeast,PewDiePie,Dagi Bee,Bibi,Simon Desue,Gronkh,Rezo,Capital Bra,Kollegah,Apache 207,Shirin David,Lena Meyer-Landrut,Kim Kardashian,Kylie Jenner,Dwayne Johnson,Tom Cruise,Leonardo DiCaprio",
  marken:
    "Nike,Adidas,Puma,Apple,Samsung,Google,Amazon,Netflix,Spotify,Coca-Cola,Pepsi,McDonald's,Burger King,Starbucks,IKEA,Lego,Haribo,Milka,Nutella,Red Bull,Ritter Sport,Rewe,Aldi,Lidl,Edeka,Zara,H&M,Gucci,Louis Vuitton,Rolex,BMW,Mercedes,Audi,Volkswagen,Tesla,Ferrari,Porsche,Sony,Nintendo,Xbox,Instagram,TikTok,Snapchat,WhatsApp,YouTube,Twitch,Discord",
  alltag:
    "Schlüssel,Handy,Tasche,Rucksack,Geldbeutel,Brille,Uhr,Regenschirm,Zahnbürste,Seife,Handtuch,Kissen,Decke,Matratze,Stuhl,Tisch,Lampe,Kerze,Spiegel,Kamm,Föhn,Wecker,Fernbedienung,Toaster,Wasserkocher,Mikrowelle,Kühlschrank,Staubsauger,Besen,Eimer,Schere,Klebeband,Stift,Radiergummi,Lineal,Taschenrechner,Ladekabel,Kopfhörer,Schlüsselbund,Feuerzeug",
  schule:
    "Lehrer,Schüler,Klasse,Pause,Hausaufgaben,Tafel,Kreide,Heft,Schulbuch,Federmäppchen,Zeugnis,Note,Klassenarbeit,Referat,Stundenplan,Mathe,Deutsch,Englisch,Biologie,Chemie,Kunst,Erdkunde,Mensa,Hörsaal,Vorlesung,Seminar,Bibliothek,Prüfung,Abitur,Studium,Bachelor,Master,Praktikum,Stipendium,Schultasche,Klassenfahrt,Abiball",
  natur:
    "Baum,Blume,Gras,Wald,Wiese,Berg,Tal,Fluss,See,Meer,Bach,Wasserfall,Regen,Schnee,Wind,Sturm,Gewitter,Nebel,Wolke,Eiche,Tanne,Birke,Rose,Tulpe,Sonnenblume,Pilz,Moos,Farn,Höhle,Gletscher,Düne,Küste,Klippe,Sumpf,Moor,Lagune,Quelle,Teich",
  geschichte:
    "Pharao,Pyramide,Ritter,Burg,Kaiser,König,Mittelalter,Steinzeit,Römer,Gladiator,Wikinger,Pest,Kreuzzug,Kolumbus,Napoleon,Reformation,Luther,Gutenberg,Buchdruck,Französische Revolution,Industrialisierung,Dampfmaschine,Weltkrieg,Berliner Mauer,Wiedervereinigung,Mondlandung,Kalter Krieg,Zeppelin,Dinosaurier,Höhlenmalerei,Zunft,Pergament,Schwert,Rüstung,Wappen,Karl der Große,Cleopatra,Julius Cäsar,Alexander der Große,Dschingis Khan,Marie Antoinette,Queen Victoria",
  mythologie:
    "Zeus,Hera,Poseidon,Hades,Athene,Apollon,Artemis,Ares,Aphrodite,Hermes,Dionysos,Herkules,Odysseus,Achilles,Medusa,Minotaurus,Zentaur,Pegasus,Phönix,Drache,Einhorn,Vampir,Werwolf,Zombie,Geist,Hexe,Zauberer,Fee,Elfe,Zwerg,Troll,Riese,Odin,Thor,Loki,Walhalla,Sphinx,Atlantis,Titan,Kobold",
  familie:
    "Mama,Papa,Oma,Opa,Bruder,Schwester,Onkel,Tante,Cousin,Cousine,Neffe,Nichte,Baby,Kind,Eltern,Geschwister,Enkel,Schwiegermutter,Schwager,Stiefvater,Patenonkel,Familienfoto,Stammbaum,Sonntagsessen,Familienurlaub,Taufe,Geburtstag,Familienfeier,Weihnachten,Ostern,Streit,Erbe,Kinderzimmer,Schlafanzug,Gutenachtgeschichte,Taschengeld,Hausregeln,Haustier,Familienauto,Gartenparty",
  freunde:
    "Freundschaft,Bester Freund,Clique,Gruppenchat,Videocall,Spieleabend,Grillen,Lagerfeuer,Zelten,Roadtrip,Kinoabend,Pizzaabend,Geheimnis,Insider,Vertrauen,Ehrlichkeit,Streit,Versöhnung,Überraschung,Fotoalbum,Umarmung,High Five,Abhängen,Chillen,Festival,Mitbewohner,Nachbar,Kumpel,Wingman,Schulfreund,Brieffreund,Freundschaftsarmband,Gruppenfoto,Ausflug,Badesee,Freibad,Eisdiele,Skatepark",
  party:
    "Konfetti,Luftballon,Girlande,Torte,Kerzen,Geschenk,Einladung,Gästeliste,DJ,Tanzfläche,Discokugel,Playlist,Karaoke,Fotobox,Hüpfburg,Piñata,Feuerwerk,Silvester,Karneval,Kostüm,Maske,Cocktail,Bowle,Chips,Dips,Partyspiel,Limbo,Polonaise,Stimmung,Mitternacht,Zugabe,Mottoparty,Pyjamaparty,Gartenparty,Poolparty,Hausparty,Abschlussfeier,Junggesellenabschied,Überraschungsparty",
  paerchen:
    "Liebe,Verliebt,Beziehung,Partner,Freund,Freundin,Ehemann,Ehefrau,Verlobung,Umarmung,Kino,Spaziergang,Blumen,Schmuck,Ring,Pärchenurlaub,Netflix and Chill,Geschenk,Frühstück im Bett,Liebesnachricht,Streit,Vertrauen,Zukunft,Kinderwunsch,Hochzeitstag,Hochzeitsreise,Tanzen,Candlelight,Romantik",
  "18plus":
    "Absturz,Filmriss,Rausch,Hangover,Nachtleben,Kneipentour,Barhopping,Absinth,Wodka,Rum,Likör,Aperol,Mojito,Caipirinha,Longdrink,Flirten,Anmache,Abschleppen,Zungenkuss,Knutschen,Knutschfleck,Blind Date,Speed-Dating,Beziehungsstatus,Fremdgehen,Affäre,Seitensprung,Katerfrühstück,Strip-Poker,Schnapsidee,Reue,Hausparty",
};

export const HARD_WORDS: Record<string, string> = {
  tiere:
    "Axolotl,Quokka,Okapi,Schnabeltier,Erdmännchen,Faultier,Gürteltier,Ameisenbär,Seekuh,Narwal,Tasmanischer Teufel,Komodowaran,Chamäleon,Salamander,Glühwürmchen,Skorpion,Gottesanbeterin,Nashornkäfer,Seepferdchen,Mondfisch,Kolibri,Albatros,Kiwi,Dodo,Wombat,Capybara,Pangolin,Tapir,Lemur,Stinktier",
  essen:
    "Ratatouille,Gnocchi,Falafel,Hummus,Paella,Ceviche,Dim Sum,Kimchi,Ramen,Tiramisu,Bruschetta,Carpaccio,Couscous,Moussaka,Baklava,Guacamole,Pesto,Risotto,Quiche,Fondue,Raclette,Wasabi,Tofu,Artischocke,Aubergine,Mangold,Kohlrabi,Rhabarber,Maracuja,Sauerbraten",
  spiele:
    "Katan,Carcassonne,Dixit,Codenames,Scrabble,Risiko,Cluedo,Mikado,Go,Backgammon,Mühle,Halma,Skat,Doppelkopf,Rommé,Mau-Mau,Tarot,Stardew Valley,Elden Ring,Portal,Skyrim,Dark Souls,Hades,Celeste,Overwatch,Valorant,Dota,Terraria,Animal Crossing,Bejeweled",
  genz:
    "Gatekeeping,Girlboss,Main Character,Touch Grass,Aura,Brainrot,Skibidi,Sigma,Gyatt,Fanum Tax,Opps,Cheugy,Bussin,Salty,Shook,Snatched,Tea,Receipts,Doomscrolling,Parasozial,Glow-up,Situationship,Beige Flag,Red Flag,Love Bombing,Pick-me,Soft Launch,Unalive,Ratio,Algorithmus",
  physik:
    "Quantenmechanik,Relativitätstheorie,Entropie,Photon,Neutrino,Higgs-Boson,Dunkle Materie,Supraleiter,Isotop,Halbwertszeit,Kernspaltung,Kernfusion,Doppler-Effekt,Interferenz,Resonanz,Induktion,Viskosität,Kapillarkraft,Zentrifugalkraft,Drehmoment,Lichtjahr,Ereignishorizont,Rotverschiebung,Schrödingers Katze,Heisenberg,Newton,Einstein,Periodensystem,Katalysator,Osmose",
  filme:
    "Citizen Kane,Metropolis,Casablanca,Vertigo,Psycho,Das Boot,Lola rennt,Good Bye Lenin,Der Untergang,Parasite,Amélie,Oldboy,Memento,Fight Club,Blade Runner,Clockwork Orange,Taxi Driver,Apocalypse Now,Shining,Der Exorzist,Alien,Moonlight,Birdman,Whiplash,La La Land,Black Mirror,Twin Peaks,The Wire,Sopranos,Mad Men",
  musik:
    "Synthesizer,Oboe,Fagott,Posaune,Harfe,Xylophon,Akkordeon,Dudelsack,Sitar,Ukulele,Cembalo,Kontrabass,Triangel,Tamburin,Crescendo,Staccato,Falsett,Vibrato,Arpeggio,Synkope,Kadenz,Sinfonie,Fuge,Sonate,Oktave,Dissonanz,Tonleiter,Dirigent,Beethoven,Mozart",
  sport:
    "Curling,Biathlon,Kajak,Bobfahren,Skeleton,Rodeln,Hammerwurf,Stabhochsprung,Dreisprung,Zehnkampf,Wasserball,Synchronschwimmen,Parkour,Bouldern,Polo,Cricket,Lacrosse,Squash,Kitesurfen,Speerwurf,Abseits,Hattrick,Slalom,Eiskunstlauf,Gewichtheben,Ringen,Sumo,Capoeira,Paragliding,Wildwasser",
  orte:
    "Ulaanbaatar,Reykjavik,Kathmandu,Timbuktu,Machu Picchu,Petra,Angkor Wat,Kapstadt,Nairobi,Lima,Santiago,Bogotá,Havanna,Jakarta,Manila,Hanoi,Tallinn,Riga,Vilnius,Bratislava,Ljubljana,Sarajevo,Tiflis,Baku,Usbekistan,Kasachstan,Madagaskar,Neuseeland,Patagonien,Sibirien,Atacama",
  berufe:
    "Notar,Steuerberater,Statiker,Archäologe,Meteorologe,Dolmetscher,Sommelier,Konditor,Goldschmied,Uhrmacher,Hebamme,Physiotherapeut,Logopäde,Restaurator,Kartograf,Lektor,Schornsteinfeger,Imker,Falkner,Seelsorger,Gerichtsvollzieher,Tontechniker,Bühnenbildner,Lokführer,Lotse,Tätowierer,Barista,Cutter,Synchronsprecher,Kurator",
  promis:
    "Albert Einstein,Marie Curie,Leonardo da Vinci,Frida Kahlo,Nelson Mandela,Mahatma Gandhi,Coco Chanel,Steve Jobs,Walt Disney,Charlie Chaplin,Audrey Hepburn,Marilyn Monroe,Bob Marley,David Bowie,Freddie Mercury,Michael Jackson,Prince,Nikola Tesla,Stephen Hawking,Jeff Bezos,Oprah Winfrey,Usain Bolt,Muhammad Ali,Michael Jordan,Serena Williams,Boris Becker,Steffi Graf,Sebastian Vettel,Franz Beckenbauer,Mozart",
  marken:
    "Patagonia,Arc'teryx,Moleskine,Leica,Bang & Olufsen,Miele,Bosch,Dyson,Vorwerk,Rimowa,Montblanc,Hermès,Prada,Balenciaga,Supreme,Levi's,Dr. Martens,Birkenstock,Fjällräven,Tupperware,Nespresso,Lindt,Ferrero,Müller,dm,Rossmann,Lufthansa,Ryanair,Airbnb,Uber",
  alltag:
    "Korkenzieher,Nussknacker,Schneebesen,Sieb,Reibe,Küchenwaage,Bügeleisen,Nähmaschine,Fadenspule,Zollstock,Wasserwaage,Schraubenzieher,Zange,Dübel,Verlängerungskabel,Steckdosenleiste,Taschenlampe,Thermoskanne,Gießkanne,Wäscheklammer,Fußmatte,Duschvorhang,Klobürste,Kleiderbügel,Haarspange,Pinzette,Nagelknipser,Büroklammer,Tacker,Locher",
  schule:
    "Hypotenuse,Integral,Photosynthese,Konjunktiv,Syntax,Mitose,Stöchiometrie,Logarithmus,Parabel,Dativ,Metapher,Ironie,Dissertation,Habilitation,Exmatrikulation,Immatrikulation,Kolloquium,Plagiat,Fußnote,Thesis,Latinum,Nachsitzen,Klausur,Semesterferien,Hausarbeit,Studienkredit,Nachteilsausgleich,Sitzenbleiben,Tutor,Referendariat",
  natur:
    "Mangrove,Savanne,Tundra,Taiga,Steppe,Fjord,Geysir,Delta,Atoll,Canyon,Plateau,Gezeiten,Erosion,Sediment,Stalaktit,Stalagmit,Mammutbaum,Orchidee,Flechte,Algenblüte,Permafrost,Monsun,Passatwind,Tornado,Polarlicht,Magma,Basalt,Granit,Kalkstein,Korallenriff",
  geschichte:
    "Westfälischer Friede,Wiener Kongress,Magna Carta,Hanse,Investiturstreit,Völkerwanderung,Byzanz,Osmanisches Reich,Habsburger,Hohenzollern,Weimarer Republik,Versailler Vertrag,Perestroika,Glasnost,Marshallplan,Kubakrise,Suezkrise,Opiumkrieg,Boxeraufstand,Meiji-Restauration,Mauerfall,Nürnberger Prozesse,Aufklärung,Absolutismus,Säkularisation,Bauernkrieg,Dreißigjähriger Krieg,Rosenkriege,Hundertjähriger Krieg,Lehnswesen",
  mythologie:
    "Prometheus,Persephone,Charon,Kerberos,Hydra,Chimäre,Kraken,Basilisk,Greif,Golem,Banshee,Yggdrasil,Ragnarök,Fenrir,Freya,Walküren,Anubis,Osiris,Isis,Ra,Horus,Kitsune,Oni,Garuda,Ganesha,Quetzalcoatl,Baba Jaga,Rusalka,Lindwurm,Nornen",
  familie:
    "Urgroßmutter,Halbschwester,Stieftochter,Schwiegersohn,Patenkind,Adoption,Vormund,Erbschaft,Testament,Verwandtschaft,Sippe,Ahnenforschung,Mehrgenerationenhaus,Kindeswohl,Sorgerecht,Unterhalt,Pflegeeltern,Zwillinge,Drillinge,Nesthäkchen,Familienoberhaupt,Schwarzes Schaf,Erstgeborener,Muttersöhnchen,Rabenmutter,Helikoptereltern,Windelwechsel,Wickeltisch,Stillen,Elternzeit",
  freunde:
    "Zweckfreundschaft,Frenemy,Seelenverwandte,Blutsbrüder,Fernfreundschaft,Freundschaftsdienst,Vertrauensbruch,Loyalität,Solidarität,Wahlfamilie,Seelenfreund,Gefährte,Weggefährte,Kamerad,Verbündeter,Komplize,Kommilitone,Vertrauter,Spezi,Busenfreund,Kindheitsfreund,Stammtisch,Freundeskreis,Rückhalt,Beistand,Zusammenhalt,Treue,Verschwiegenheit,Schicksalsgefährte,Zechkumpan",
  party:
    "Absacker,Vorglühen,Rave,Silent Disco,Bierpong,Flunkyball,Kings Cup,Stehparty,Sektempfang,Toast,Tischkarte,Sitzordnung,Gastgeschenk,Büfett,Catering,Barkeeper,Cocktailshaker,Eiswürfel,Shotglas,Mixer,Dresscode,Gästebuch,Polterabend,Hochzeitstanz,Aftershowparty,Nachspielzeit,Stimmungskanone,Partylöwe,Gastgeber,Dauergast",
  paerchen:
    "Fernbeziehung,Offene Beziehung,Beziehungspause,Seelenverwandter,Love Language,Bindungsangst,Gefühlschaos,Liebeskummer,Trennung,Exfreund,On-off,Standesamt,Trauzeuge,Brautstrauß,Eheversprechen,Ehevertrag,Silberhochzeit,Goldene Hochzeit,Diamantene Hochzeit,Paartherapie,Verlobungsparty,Hochzeitsplaner,Ringtausch,Schleier,Brautjungfer,Heiratsantrag auf Knien,Flitterwochen-Suite,Ehekrach,Eheberatung,Seitenwechsel",
  "18plus":
    "Delirium,Sambuca,Jägermeister,Kurzer,Fassbier,Saufgelage,Komasaufen,Peinlichkeit,Morgenreue,Gedächtnislücke,Hemmungslos,Zügellos,Ausschweifung,Bacchanal,Dekadenz,Laster,Verführung,Versuchung,Rendezvous,Stelldichein,Amouren,Liebelei,Techtelmechtel,Schäferstündchen,Nachtschwärmer,Lebemann,Draufgänger,Herzensbrecher,Casanova,Femme fatale",
};
