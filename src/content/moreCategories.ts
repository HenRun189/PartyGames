import type { Def } from "./categories";

/** Weitere Kategorien; `adult: true` sind die 18+-Modi (nie vorgewählt, nie in „Alle“). */
export const MORE_DEFS: Def[] = [
  {
    id: "internet",
    name: "Internet & Memes",
    pairs: [
      ["Wie viele Stunden bist du am Tag online?", "Wie viele Stunden schläfst du am Tag?"],
      ["Wie viele Follower hast du?", "Wie viele Freunde hast du im echten Leben?"],
      ["Welches Meme hast du zuletzt geteilt?", "Welchen Witz hast du zuletzt erzählt?"],
      ["Wie viele Apps hast du auf dem Handy?", "Wie viele Paar Schuhe hast du im Schrank?"],
      ["Wie oft schaust du am Tag aufs Handy?", "Wie oft gehst du am Tag aufs Klo?"],
      ["Wie viele Passwörter kannst du dir merken?", "Wie viele Telefonnummern kannst du dir merken?"],
      ["Wie viele ungelesene Nachrichten hast du gerade?", "Wie viele ungelesene Bücher hast du?"],
      ["Welchen YouTube-Kanal schaust du am meisten?", "Welche Zeitschrift liest du am meisten?"],
      ["Wie viele Selfies machst du pro Woche?", "Wie viele Spaziergänge machst du pro Woche?"],
      ["Wie lange hältst du ohne Handy durch (Stunden)?", "Wie lange hältst du ohne Essen durch (Stunden)?"],
    ],
    words:
      "Meme,Gif,Emoji,Hashtag,Follower,Like,Abo,Livestream,Podcast,Blog,Vlog,Tutorial,Challenge,Viral,Trend,Algorithmus,Shitstorm,Troll,Bot,Captcha,Passwort,WLAN,Hotspot,Cloud,Download,Upload,Stream,Pop-up,Cookie,Browser,Suchmaschine,Wikipedia,Online-Shop,Newsletter,Spam,Phishing,Datenschutz,Profilbild,Story,Reel,Direktnachricht,Gruppenchat,Sprachnachricht,Screenshot,Selfie,Filter,Thumbnail,Clickbait,Influencer",
    hard:
      "Deepfake,Blockchain,Kryptowährung,NFT,Metaversum,Darknet,VPN,Firewall,Ransomware,Echokammer,Fake News,Doxing,Cybermobbing,Streamingdienst,Paywall,Adblocker,Open Source,Quellcode,Bug,Patch,Firmware,Server,Domain,Bandbreite,Latenz,Ping,Router,Chatbot,Prompt,Shadowban",
  },
  {
    id: "feste",
    name: "Weihnachten & Feste",
    pairs: [
      ["Wie viele Geschenke bekommst du zu Weihnachten?", "Wie viele Geschenke bekommst du zum Geburtstag?"],
      ["Wie viele Plätzchen isst du an einem Abend?", "Wie viele Pommes isst du an einem Abend?"],
      ["Was wünschst du dir dieses Jahr?", "Was wünschst du dir für deinen nächsten Urlaub?"],
      ["Wie viele Silvester hast du schon verschlafen?", "Wie viele Geburtstage hast du schon verschlafen?"],
      ["Was gibt es bei euch an Heiligabend zu essen?", "Was gibt es bei euch sonntags zu essen?"],
      ["Wie viele Weihnachtslieder kannst du auswendig?", "Wie viele Gedichte kannst du auswendig?"],
      ["Wie lange bleibt euer Baum stehen (Wochen)?", "Wie lange bleiben eure Blumen frisch (Tage)?"],
      ["Welchen Feiertag magst du am liebsten?", "Welche Jahreszeit magst du am liebsten?"],
      ["Wie viele Karten schreibst du pro Jahr?", "Wie viele Briefe schreibst du pro Jahr?"],
      ["Was war dein bestes Geschenk je?", "Was war dein bester Urlaub je?"],
    ],
    words:
      "Weihnachten,Nikolaus,Adventskalender,Adventskranz,Christbaum,Lichterkette,Plätzchen,Lebkuchen,Glühwein,Stollen,Weihnachtsmarkt,Geschenkpapier,Wichteln,Schlitten,Schneemann,Rentier,Weihnachtsmann,Krippe,Heiligabend,Silvester,Feuerwerk,Bleigießen,Neujahr,Ostern,Osterhase,Ostereier,Ostereiersuche,Fasching,Karneval,Halloween,Kürbis,Laterne,Martinsumzug,Erntedank,Muttertag,Vatertag,Valentinstag,Pfingsten,Schützenfest,Oktoberfest",
    hard:
      "Epiphanias,Dreikönigstag,Aschermittwoch,Fastenzeit,Karfreitag,Fronleichnam,Allerheiligen,Reformationstag,Buß- und Bettag,Totensonntag,Walpurgisnacht,Sonnenwende,Mittsommer,Lichtmess,Ramadan,Diwali,Hanukkah,Chinesisches Neujahr,Holi,Thanksgiving,Mardi Gras,Día de Muertos,Rosenmontag,Weiberfastnacht,Maibaum,Erntekrone,Sankt Martin,Barbarazweig,Rauhnächte,Epiphanie",
  },
  {
    id: "fail",
    name: "Peinlich & Fail",
    pairs: [
      ["Wie oft bist du letztes Jahr hingefallen?", "Wie oft warst du letztes Jahr beim Arzt?"],
      ["Wie oft hast du schon verschlafen?", "Wie oft hast du schon Geburtstag gefeiert?"],
      ["Wie viele Handys hast du schon kaputt gemacht?", "Wie viele Handys hattest du schon?"],
      ["Was war dein peinlichster Moment?", "Was war dein schönster Moment?"],
      ["Wie oft hast du schon die falsche Person angeschrieben?", "Wie oft hast du schon die falsche Bahn genommen?"],
      ["Wie viele Schlüssel hast du schon verloren?", "Wie viele Regenschirme hast du schon verloren?"],
      ["Wie viele Tage dauert es, bis dir etwas Peinliches nicht mehr peinlich ist?", "Wie viele Tage dauert es, bis du dich an eine neue Schule gewöhnst?"],
      ["Wie oft wirst du pro Woche rot?", "Wie oft gehst du pro Woche einkaufen?"],
      ["Wie viele Dinge hast du heute schon fallen lassen?", "Wie viele Tassen hast du heute schon getrunken?"],
      ["Welche Ausrede benutzt du am häufigsten?", "Welche Entschuldigung benutzt du am häufigsten?"],
    ],
    words:
      "Stolpern,Hinfallen,Peinlich,Versprecher,Ausrutscher,Fettnäpfchen,Hose aufgerissen,Zahnpasta im Gesicht,Falsche Nachricht,Falscher Chat,Autokorrektur,Mikrofon an,Kamera an,Stummschalten,Verschlafen,Zu spät,Vergessen,Verlaufen,Schlüssel vergessen,Handy verloren,Display kaputt,Wasser verschüttet,Kaffeefleck,Rotwerden,Lachanfall,Schluckauf,Niesen,Gähnen,Schnarchen,Sabbern,Zahnlücke,Spinat zwischen den Zähnen,Reißverschluss offen,Etikett am Pullover,Falsche Tür,Namen vergessen,Bahn verpasst,Kuchen verbrannt",
    hard:
      "Fremdschämen,Cringe-Moment,Eigentor,Blamage,Bruchlandung,Fauxpas,Lapsus,Missgeschick,Pleiten Pech und Pannen,Murphys Gesetz,Totalschaden,Kontrollverlust,Peinlichkeit,Stilbruch,Reply-All,Kalenderchaos,Doppelbuchung,Wasserschaden,Sicherung raus,Schlüsseldienst,Abschleppdienst,Mahnung,Notaufnahme,Gipsarm,Sonnenbrand,Wespenstich,Muskelkater,Hexenschuss,Peinlichkeitsfaktor,Fettnapf",
  },
  {
    id: "18flirt",
    name: "18+ Flirt & Dating",
    adult: true,
    pairs: [
      ["Wie viele Dates hattest du dieses Jahr?", "Wie viele Konzerte hast du dieses Jahr besucht?"],
      ["Wie viele Dating-Apps hast du schon benutzt?", "Wie viele Streamingdienste hast du schon benutzt?"],
      ["Was ist dein bester Anmachspruch?", "Was ist dein bester Witz?"],
      ["Wie viele Personen hast du schon geküsst?", "Wie viele Länder hast du schon bereist?"],
      ["Wie oft wurdest du schon geghostet?", "Wie oft wurdest du schon versetzt?"],
      ["Was ist für dich ein absolutes Red Flag beim Date?", "Was ist für dich ein absolutes No-Go beim Essen?"],
      ["Wo gehst du am liebsten zum ersten Date hin?", "Wo gehst du am liebsten in den Urlaub?"],
      ["Wie viele Nachrichten schreibst du, bevor du dich triffst?", "Wie viele Nachrichten schreibst du am Tag in WhatsApp?"],
      ["Wie schnell antwortest du auf eine Nachricht von deinem Schwarm (Minuten)?", "Wie schnell antwortest du auf eine E-Mail (Minuten)?"],
      ["Wie viele Leute hast du schon heimlich auf Social Media gestalkt?", "Wie vielen Accounts folgst du auf Social Media?"],
    ],
    words:
      "Flirten,Augenzwinkern,Kompliment,Anmachspruch,Blind Date,Tinder,Bumble,Match,Superlike,Dating-App,Ghosting,Breadcrumbing,Situationship,Friends with Benefits,Kuss,Zungenkuss,Knutschen,Verführung,Anziehung,Chemie,Schmetterlinge,Herzklopfen,Nummer austauschen,Zweites Date,Dinner,Cocktailbar,Strandspaziergang,Gute-Nacht-Kuss,Frühstück danach,Zahnbürste dalassen,Ex,Rebound,Wingman,Korb,Abfuhr,Red Flag,Dirty Talk,Sexting,Beziehungsstatus,Date-Outfit",
    hard:
      "Schäferstündchen,Techtelmechtel,Liebesnest,Seitensprung,Affäre,Fremdgehen,Vorspiel,Liebesspiel,Kamasutra,Aphrodisiakum,Austern,Samt und Seide,Dessous,Strapse,Spitzenwäsche,Satinlaken,Massageöl,Kerzenschein,Whirlpool,Hotelzimmer,Honeymoon-Suite,Rotwein im Bett,Liebeserklärung,Nachtschwärmer,Herzensbrecher",
  },
  {
    id: "18freaky",
    name: "18+ Freaky",
    adult: true,
    pairs: [
      ["Wie viele Dinge in deinem Schlafzimmer würdest du niemandem zeigen?", "Wie viele Dinge in deinem Keller würdest du niemandem zeigen?"],
      ["Was wäre dein Safeword?", "Was wäre dein WLAN-Passwort?"],
      ["Wo war der verrückteste Ort, an dem du jemanden geküsst hast?", "Wo war der verrückteste Ort, an dem du geschlafen hast?"],
      ["Wie lange hat dein längster Kuss gedauert (Minuten)?", "Wie lange hat dein längster Anruf gedauert (Minuten)?"],
      ["Wie viele Outfits hast du, in denen du dich richtig sexy fühlst?", "Wie viele Outfits hast du für Sport?"],
      ["Welche Rolle würdest du bei einem Rollenspiel wählen?", "Welche Rolle würdest du in einem Theaterstück wählen?"],
      ["Wie oft warst du schon nackt baden?", "Wie oft warst du schon im Freibad?"],
      ["Wie viele Flirts hattest du schon mit jemandem, der vergeben war?", "Wie viele Wetten hast du schon verloren?"],
      ["Was ist das Mutigste, was du für ein Date getan hast?", "Was ist das Mutigste, was du für eine Wette getan hast?"],
      ["Wie viele Nachrichten hast du schon mitten in der Nacht an eine Affäre geschrieben?", "Wie viele Nachrichten hast du schon mitten in der Nacht an Freunde geschrieben?"],
    ],
    words:
      "Handschellen,Augenbinde,Rollenspiel,Dessous,Strapse,Massageöl,Kondom,Erotikfilm,Sexshop,Pole Dance,Striptease,Lapdance,Nacktbaden,FKK,Mile-High-Club,Fantasie,Dirty Talk,Schlafzimmerblick,Knutschfleck,Kuschelparty,Flüstern,Hotelzimmer,Duschen zu zweit,Badewanne,Kerzenschein,Whirlpool,Liebesroman,Erotikroman,Fifty Shades,Safeword,Seidentuch,Feder,Rotlicht,Nachtclub,Massage,Bettwäsche,Spiegel an der Decke,Schmuseecke,Strip-Poker,Flaschendrehen",
    hard:
      "Fetisch,Voyeur,Exhibitionist,Dominanz,Unterwerfung,Rollenwechsel,Tantra,Kamasutra,Aphrodisiakum,Lustschrei,Verführungskünstler,Schlafzimmerblick,Zärtlichkeit,Leidenschaft,Begierde,Lust,Sinnlichkeit,Erotik,Prickeln,Hingabe,Verlangen,Tabu,Grenzüberschreitung,Geheimnis,Schäferstündchen,Eskapade,Eskorte,Lasterhöhle,Kuppler,Liebesgöttin",
  },
];
