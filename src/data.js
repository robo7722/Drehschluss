// Drehschluss – Spieldaten fuer Stufe 1 „Imagefilm“
var DS = window.DS || (window.DS = {});

DS.VERSION = '0.16.11';

DS.ROLLEN = [
  { id: 'regie', name: 'Regie' },
  { id: 'kamera', name: 'Kamera' },
  { id: 'ton', name: 'Ton' },
  { id: 'licht', name: 'Licht' },
  { id: 'runner', name: 'Set-Runner' }
];

// Was jede Rolle bewirkt (Anzeige im Crew-Reiter)
DS.ROLLEN_WIRKUNG = {
  regie: 'Regie: jede Szene. Mehr ★ = schneller und besser.',
  kamera: 'Kamera: jede Szene. Mehr ★ = schneller, schönere Bilder.',
  ton: 'Ton: schneller bei Ton-Szenen (Interview, Statement).',
  licht: 'Licht: schnellerer Auf- und Umbau, Licht-Szenen.',
  runner: 'Runner: löst Probleme schneller (Wege, Besorgungen).'
};

// staerke 1-5, gage in Euro, tempo = Faktor aufs Drehtempo (nur Regie), laune = Startstimmung
DS.CREW = {
  regie: [
    { id: 'fred', name: 'Fred Kowalczyk', beruf: 'Regisseur', staerke: 2, gage: 450, tempo: 0.9, qual: 1, eigen: 'Dreht jeden Take „noch einmal für die Sicherheit“. Langsam, aber gründlich.' },
    { id: 'svenja', name: 'Svenja Lindqvist', beruf: 'Regisseurin', staerke: 4, gage: 1000, tempo: 1.1, eigen: 'Spricht nur in Filmzitaten. Meistens falsch zitiert.' },
    { id: 'konstantin', name: 'Konstantin v. Hagen', beruf: 'Regisseur', staerke: 5, gage: 1500, tempo: 1.15, laune: -6, ruf: 25, eigen: 'War mal in Cannes. Als Zuschauer. Erzählt es jedem. Stimmung -6.' }
  ],
  kamera: [
    { id: 'olaf', name: 'Olaf Pietsch', beruf: 'Kameramann', staerke: 2, gage: 380, eigen: 'Bringt seine eigene Kamera mit. Baujahr 2009. Er nennt sie „die Gute“.' },
    { id: 'jacky', name: 'Jacky Brandt', beruf: 'Kamerafrau', staerke: 3, gage: 600, eigen: 'Filmt auch Interviews in Zeitlupe. „Wirkt hochwertiger.“' },
    { id: 'mehmet', name: 'Mehmet Aydin', beruf: 'Kameramann', staerke: 5, gage: 1250, ruf: 15, eigen: 'Hat ein Gimbal, das er Günther nennt. Günther hat schlechte Tage.' }
  ],
  ton: [
    { id: 'kai', name: 'Kai „Kabel“ Schulz', beruf: 'Tonmann', staerke: 1, gage: 200, eigen: 'Verwechselt gelegentlich Mikro und Taschenlampe.' },
    { id: 'lisa', name: 'Lisa Fröhlich', beruf: 'Tonfrau', staerke: 3, gage: 450, laune: 6, eigen: 'Hat immer Gummibärchen dabei. Stimmung +6.' },
    { id: 'bernd', name: 'Bernd Huber', beruf: 'Tonmann', staerke: 4, gage: 650, eigen: 'Hört Geräusche, die sonst keiner hört. Auch welche, die es nicht gibt.' }
  ],
  licht: [
    { id: 'tobi', name: 'Tobi Licht', beruf: 'Praktikant', staerke: 1, gage: 150, eigen: 'Heißt wirklich so. Kann sonst wenig. Strahlt trotzdem.' },
    { id: 'dragana', name: 'Dragana Petrovic', beruf: 'Beleuchterin', staerke: 3, gage: 500, eigen: 'Trägt 40 kg Stative allein. Lehnt jede Hilfe ab.' },
    { id: 'uwe', name: 'Uwe Strahl', beruf: 'Oberbeleuchter', staerke: 4, gage: 750, eso: true, eigen: 'Glaubt an Flüche. Und an 5600 Kelvin.' }
  ],
  runner: [
    { id: 'heinz', name: 'Onkel Heinz', beruf: 'Rentner-Runner', staerke: 2, gage: 100, laune: -3, eigen: 'Hilft gern. Erzählt dabei vom Krieg. Also vom Kalten. Stimmung -3.' },
    { id: 'paul', name: 'Paul Eilig', beruf: 'Set-Runner', staerke: 3, gage: 250, eigen: 'Fährt jede Strecke in 8 Minuten. Egal wohin.' },
    { id: 'mia', name: 'Mia Kunze', beruf: 'Set-Runnerin', staerke: 4, gage: 380, eigen: 'Hat für jedes Problem eine Telefonnummer. Für manche zwei.' }
  ]
};

// Auftraege der Stufe 1 (gleiches Firmengebaeude, wechselnde Kunden)
// zone: buero, foyer, kantine, meeting, aussen
DS.KUNDEN = [
  {
    id: 'kowalski', firma: 'Schrauben Kowalski GmbH', logo: 'KOWALSKI', farbe: 'b',
    titel: '„Wir schrauben Zukunft“', honorar: 4800,
    chef: 'Herr Kowalski', marketing: 'Frau Brettschneider',
    brief: 'Imagefilm für die Website. Der Chef will „modern, aber seriös“. Das Marketing will „jung, aber mit Tradition“. Viel Glück.',
    szenen: [
      { id: 's1', titel: 'Chef-Statement am Firmenlogo', zone: 'foyer', dauer: 70, skill: 'ton', chef: true },
      { id: 's2', titel: 'Team bei der „kreativen Arbeit“', zone: 'buero', dauer: 85, skill: 'licht' },
      { id: 's3', titel: 'Interview Personalchefin', zone: 'meeting', dauer: 60, skill: 'ton' },
      { id: 's4', titel: 'Lockere Mittagspause (gestellt)', zone: 'kantine', dauer: 55, skill: 'licht', kantine: true },
      { id: 's5', titel: 'Totale vom Firmenschild', zone: 'aussen', dauer: 45, skill: 'kamera', aussen: true }
    ]
  },
  {
    id: 'kruemel', firma: 'Bäckerei Krümel & Söhne', logo: 'KRÜMEL', farbe: 'o',
    titel: '„Backen mit Herz (und Hefe)“', honorar: 5000,
    chef: 'Bäckermeister Krümel', marketing: 'Frau Krümel junior',
    brief: 'Die Verwaltungszentrale der Bäckereikette soll „nach frischen Brötchen aussehen“. Es ist ein Bürogebäude.',
    szenen: [
      { id: 's1', titel: 'Meister Krümel begrüßt die Welt', zone: 'foyer', dauer: 65, skill: 'ton', chef: true },
      { id: 's2', titel: 'Brötchen-Logistik am Bildschirm', zone: 'buero', dauer: 80, skill: 'kamera' },
      { id: 's3', titel: 'Azubi-Interview: „Warum Mehl?“', zone: 'meeting', dauer: 60, skill: 'ton' },
      { id: 's4', titel: 'Gemeinsames Frühstück (um 12 Uhr)', zone: 'kantine', dauer: 60, skill: 'licht', kantine: true },
      { id: 's5', titel: 'Lieferwagen fährt ins Morgenrot', zone: 'aussen', dauer: 50, skill: 'kamera', aussen: true }
    ]
  },
  {
    id: 'pfennig', firma: 'Steuerkanzlei Dr. Pfennig', logo: 'PFENNIG', farbe: 'g',
    titel: '„Steuern, aber mit Gefühl“', honorar: 5200,
    chef: 'Dr. Pfennig', marketing: 'Herr Groschen',
    brief: 'Eine Steuerkanzlei will „emotional“ wirken. Der Chef hat dafür extra eine bunte Krawatte gekauft.',
    szenen: [
      { id: 's1', titel: 'Dr. Pfennig erklärt Gefühle', zone: 'foyer', dauer: 75, skill: 'ton', chef: true },
      { id: 's2', titel: 'Akten, dramatisch beleuchtet', zone: 'buero', dauer: 85, skill: 'licht' },
      { id: 's3', titel: 'Mandanten-Interview (gecastet)', zone: 'meeting', dauer: 65, skill: 'ton' },
      { id: 's4', titel: 'Team-Lunch mit echtem Lachen', zone: 'kantine', dauer: 55, skill: 'licht', kantine: true },
      { id: 's5', titel: 'Kanzlei-Schild im Gegenlicht', zone: 'aussen', dauer: 40, skill: 'kamera', aussen: true }
    ]
  }
];

DS.CHEF_BIS = 13 * 60;          // Chef ist nur bis 13 Uhr da
DS.KANTINE_VON = 12 * 60;       // Kantine voll 12:00 bis 13:30
DS.KANTINE_BIS = 13 * 60 + 30;
DS.PAUSE_NACH = 6 * 60;         // Pause spaetestens nach 6 Stunden
DS.ARBEITSZEIT = 10 * 60;      // danach Ueberstunden (Pausen zaehlen nicht)
DS.ABBRUCH = 21 * 60;           // spaetestens dann ist Schluss
DS.STARTZEITEN = [7 * 60, 7 * 60 + 30, 8 * 60, 8 * 60 + 30, 9 * 60, 9 * 60 + 30, 10 * 60]; // 10:00 noch mit Luft bis zum Abbruch um 21 Uhr
DS.AUFBAU = 30;
DS.PAUSE_DAUER = 30;

// ---------- Ereignisse ----------
// Effekte: geld (Euro, negativ = Kosten), zeit (Minuten Stillstand), stimm, kunde, qual
// skill: Rolle, deren Stärke die Zeit verkürzt. risiko: {p, gut, schlecht}
// an: wer die Sprechblase bekommt. zone: nur wenn aktuelle Szene dort. typ: real/skurril
DS.EVENTS = [
  // ---- realistisch ----
  { id: 'stau', typ: 'real', an: 'runner', titel: 'Personalchefin im Stau',
    text: 'Die Personalchefin steckt im Stau. Geschätzte Ankunft laut Navi: „gleich“. Laut Erfahrung: nie.',
    opt: [
      { t: 'Szenen umstellen und warten', zeit: 10, skill: 'regie', info: 'Clever umgebaut. Kaum Zeit verloren.' },
      { t: 'Runner holt sie mit dem E-Roller', geld: -30, zeit: 20, skill: 'runner', stimm: 2, info: 'Sie ist da. Ihre Frisur ist es nicht.' },
      { t: 'Ihre Kollegin spielt sie einfach', kunde: -10, info: 'Fällt niemandem auf. Außer der Personalchefin. Beim Sommerfest.' }
    ],
    ignor: { zeit: 45, stimm: -5, info: 'Ihr habt einfach gewartet. Sehr lange.' } },
  { id: 'akku', typ: 'real', an: 'kamera', titel: 'Akku leer',
    text: 'Die Kamera piept. Letzter Akku: 3 %. Die Ladestation liegt im Van. Der Van steht draußen. Draußen ist weit.',
    opt: [
      { t: 'Runner sprintet zum Van', zeit: 12, skill: 'runner', info: 'Frische Akkus. Der Runner braucht jetzt selbst einen.' },
      { t: 'Am Firmen-Laptop laden', zeit: 35, info: 'Lädt. Langsam. Sehr langsam.' },
      { t: 'Mit dem Handy weiterdrehen. Hochkant.', kunde: -12, stimm: 6, info: 'Der Kunde ist „irritiert“. Die Crew lacht seit zehn Minuten.' }
    ],
    ignor: { zeit: 40, info: 'Die Kamera ist aus. Alle starren sie an. Sie bleibt aus.' } },
  { id: 'aenderung', typ: 'real', an: 'kunde', titel: 'Der Kunde hat eine Idee',
    text: '„Können wir das Logo noch größer machen? Also im Bild. Das echte Logo. Und vielleicht alles nochmal mit mehr Lächeln?“',
    opt: [
      { t: 'Logo-Aufsteller ins Bild tragen', zeit: 15, kunde: 8, info: 'Das Logo ist jetzt riesig. Der Kunde strahlt.' },
      { t: '„Machen wir in der Post.“', kunde: -4, stimm: 3, info: 'Der älteste Trick der Branche. Wirkt immer. Fast.' },
      { t: 'Alles neu leuchten, Logo im Gegenlicht', zeit: 40, kunde: 15, skill: 'licht', info: 'Episch. Das Logo leuchtet wie eine Kathedrale.' }
    ],
    ignor: { kunde: -12, info: 'Der Kunde fühlt sich ignoriert. Weil er ignoriert wurde.' } },
  { id: 'karte', typ: 'real', an: 'kamera', titel: 'Speicherkarte voll',
    text: 'Speicherkarte voll. Die Ersatzkarten liegen im Büro der Produktionsfirma. 40 Kilometer entfernt.',
    opt: [
      { t: 'Sofort auf den Laptop sichern', zeit: 20, skill: 'kamera', info: 'Gesichert, doppelt geprüft, alles da.' },
      { t: 'Alte Takes löschen. Welche schon?', risiko: { p: 0.6, gut: { zeit: 3, info: 'Glück gehabt. Es waren nur Proben.' }, schlecht: { kunde: -12, qual: -1, info: 'Es war das beste Take des Tages. Ups.' } } },
      { t: 'Runner kauft neue Karten', geld: -90, zeit: 25, skill: 'runner', info: 'Neue Karten. Teuer, aber da.' }
    ],
    ignor: { zeit: 30, info: 'Ohne Karte kein Bild. Am Ende sichert ihr doch.' } },
  { id: 'brummen', typ: 'real', an: 'ton', titel: 'Brummen im Ton',
    text: 'Der Ton hört ein Brummen. Es ist der Getränkekühlschrank. Oder die Lüftung. Oder der Ton selbst.',
    opt: [
      { t: 'Kühlschrank ausstecken (Zettel dran!)', zeit: 6, skill: 'ton', info: 'Ruhe. Der Zettel wird später vergessen. Die Kantine wird es merken.' },
      { t: 'Hausmeister sucht die Lüftung', zeit: 30, info: 'Er findet sie. Nach einer Führung durch den ganzen Keller.' },
      { t: 'Brummen ist jetzt Sounddesign', kunde: -8, stimm: 2, info: 'Es klingt ein bisschen wie ein Thriller.' }
    ],
    ignor: { qual: -1, kunde: -5, info: 'Das Brummen ist jetzt auf jedem Take.' } },
  { id: 'flackern', typ: 'real', an: 'licht', titel: 'Licht flackert',
    text: 'Die Leuchtstoffröhren flackern im Kamerabild. 50 Hertz, Baby.',
    opt: [
      { t: 'Shutter an der Kamera anpassen', zeit: 5, skill: 'kamera', info: 'Kamera und Röhre vertragen sich wieder.' },
      { t: 'Röhren aus, alles mit LED leuchten', zeit: 25, skill: 'licht', qual: 1, info: 'Sieht jetzt richtig nach Film aus.' },
      { t: 'Als „Stilmittel“ verkaufen', kunde: -6, info: '„Das ist so ein Retro-Ding.“ Der Kunde nickt unsicher.' }
    ],
    ignor: { qual: -1, info: 'Es flackert. Für immer. Auf YouTube.' } },
  { id: 'dsgvo', typ: 'real', an: 'runner', titel: 'Kein Einverständnis',
    text: 'Ein Mitarbeiter im Hintergrund will nicht ins Bild. Keine Einverständniserklärung unterschrieben. Und keine Lust.',
    opt: [
      { t: 'Ihn an einen anderen Platz setzen', zeit: 10, stimm: -2, info: 'Er sitzt jetzt im Flur. Er ist zufrieden.' },
      { t: 'Mit Schokolade überzeugen', geld: -15, risiko: { p: 0.7, gut: { kunde: 3, info: 'Er unterschreibt. Und lächelt sogar in die Kamera.' }, schlecht: { zeit: 15, info: 'Er nimmt die Schokolade. Und geht.' } } },
      { t: 'Hinter einer Zimmerpflanze verstecken', kunde: -3, stimm: 4, info: 'Er ist jetzt die Zimmerpflanze. Sehr überzeugend.' }
    ],
    ignor: { kunde: -8, info: 'Er ist drauf. Die Rechtsabteilung meldet sich nächste Woche.' } },
  { id: 'abschlepp', typ: 'real', an: 'runner', titel: 'Abschleppwagen!',
    text: 'Der Kamera-Van steht im Halteverbot. Der Abschleppwagen ist schon da und macht Fotos.',
    opt: [
      { t: 'Sofort umparken', zeit: 15, skill: 'runner', info: 'Gerade noch geschafft. Der Fahrer winkt enttäuscht.' },
      { t: 'Verhandeln (mit Kaffee und Kuchen)', geld: -20, risiko: { p: 0.5, gut: { stimm: 3, info: 'Er bleibt auf einen Kaffee. Und fährt wieder.' }, schlecht: { geld: -280, zeit: 20, info: 'Er nimmt den Kuchen. Und den Van.' } } },
      { t: '„Wir drehen gerade!“', geld: -280, info: 'Van abgeschleppt. Die Akkus sind jetzt am Stadtrand.' }
    ],
    ignor: { geld: -280, info: 'Van abgeschleppt. 280 Euro und ein Taxi später...' } },
  { id: 'spiegel', typ: 'real', an: 'kamera', titel: 'Spiegelung',
    text: 'In der Glastür spiegelt sich die komplette Crew. Inklusive Runner, der gerade in der Nase bohrt.',
    opt: [
      { t: 'Anders kadrieren', zeit: 10, skill: 'kamera', info: 'Neuer Winkel, keine Crew, keine Nase.' },
      { t: 'Polfilter suchen', zeit: 20, info: 'Gefunden. Im Handschuhfach. Unter dem Mettbrötchen.' },
      { t: 'Drinlassen. Wirkt authentisch.', kunde: -8, stimm: 4, info: 'Das Making-of ist jetzt eingebaut.' }
    ],
    ignor: { kunde: -6, info: 'Der Runner ist jetzt Teil des Imagefilms.' } },
  { id: 'hausmeister', typ: 'real', an: 'licht', titel: 'Der Hausmeister',
    text: 'Der Hausmeister will genau jetzt die Deckenlampen tauschen. „Steht seit drei Wochen im Plan.“',
    opt: [
      { t: 'Ihn auf einen Kaffee einladen', geld: -5, zeit: 10, stimm: 2, info: 'Er erzählt vom Gebäude. 1974 gebaut. Er war dabei.' },
      { t: 'Er darf mitspielen (im Hintergrund)', kunde: 4, zeit: 15, info: 'Er spielt einen Hausmeister. Naturtalent.' },
      { t: 'Chef anrufen lassen', kunde: -5, zeit: 5, info: 'Der Chef ist genervt. Der Hausmeister auch.' }
    ],
    ignor: { zeit: 30, info: 'Er tauscht die Lampen. Alle. Ihr wartet.' } },

  // ---- skurril ----
  { id: 'gans', typ: 'skurril', an: 'gans', spawn: 'gans', titel: 'Eine Gans!',
    text: 'Eine Gans hat sich ins Set verliebt. Sie folgt der Protagonistin auf Schritt und Tritt und faucht die Kamera an.',
    opt: [
      { t: 'Gans freundlich hinausbegleiten', zeit: 15, risiko: { p: 0.5, gut: { info: 'Die Gans geht. Mit Würde.' }, schlecht: { zeit: 25, stimm: -5, info: 'Die Gans begleitet DICH hinaus. Zweimal.' } } },
      { t: 'Gans als Statistin besetzen', risiko: { p: 0.5, gut: { kunde: 12, qual: 1, info: 'Ein Naturtalent! Der Kunde will sie im nächsten Film wieder.' }, schlecht: { zeit: 30, info: 'Sie hat das Mikro angeknabbert.' } } },
      { t: 'Mit Brötchen ablenken (Catering opfern)', zeit: 5, stimm: -6, info: 'Die Gans ist satt. Die Crew nicht.' }
    ],
    ignor: { zeit: 25, qual: -1, info: 'Die Gans ist in jedem Take. Sie hat jetzt einen Fanclub.' } },
  { id: 'neffe', typ: 'skurril', an: 'kunde', spawn: 'neffe', titel: 'Der Neffe',
    text: 'Der Kunde hat seinen Neffen Jonas (15) mitgebracht. Jonas will „auch mal Regie führen“.',
    opt: [
      { t: 'Eigener Regiestuhl (ohne Funktion)', zeit: 5, kunde: 8, info: 'Er ruft „Action!“ in ein ausgeschaltetes Walkie. Alle glücklich.' },
      { t: 'Jonas inszeniert eine Einstellung', zeit: 25, kunde: 15, qual: -1, info: 'Es ist ein Drohnenflug. Ohne Drohne. Der Kunde liebt es.' },
      { t: 'Freundlich, aber bestimmt ablehnen', kunde: -10, stimm: 4, info: 'Jonas schmollt. Die Crew applaudiert heimlich.' }
    ],
    ignor: { zeit: 20, info: 'Jonas hat die Klappe versteckt. Ihr sucht.' } },
  { id: 'mettigel', typ: 'skurril', an: 'runner', titel: 'Der Mettigel',
    text: 'Das Catering hat versehentlich nur Mettigel geliefert. Für 40 Leute. Die Protagonistin ist Veganerin.',
    opt: [
      { t: 'Runner holt Falafel', geld: -60, zeit: 20, skill: 'runner', stimm: 4, info: 'Falafel für alle. Der Mettigel steht einsam da.' },
      { t: 'Mettigel zum Requisit erklären', kunde: 4, stimm: -6, info: 'Er ist jetzt inoffizielles Firmenmaskottchen.' },
      { t: 'Gurkenigel schnitzen', zeit: 25, stimm: 10, info: 'Die Crew schnitzt. Es wird ein Kunstwerk.' }
    ],
    ignor: { stimm: -12, info: 'Hunger. Laune im Keller. Der Mettigel grinst.' } },
  { id: 'rasen', typ: 'skurril', an: 'ton', titel: 'Der Rasenmäher',
    text: 'Ein Anwohner mäht genau während der Tonaufnahme Rasen. Seit drei Stunden. Denselben Fleck.',
    opt: [
      { t: '50 € fürs Pausieren anbieten', geld: -50, risiko: { p: 0.7, gut: { info: 'Er macht Pause. Er hat sie sich verdient.' }, schlecht: { zeit: 15, info: 'Er nimmt das Geld und mäht weiter. Jetzt mit Freude.' } } },
      { t: 'Runner mäht den Rest für ihn', zeit: 25, skill: 'runner', stimm: -2, info: 'Der Rasen war nie schöner.' },
      { t: 'Ohne Ton drehen, später nachvertonen', kunde: -6, qual: -1, info: '„Das machen wir in der Post.“ Schon wieder.' }
    ],
    ignor: { qual: -1, zeit: 15, info: 'Brummmmmmm. Auf jedem Take.' } },
  { id: 'nebel', typ: 'skurril', an: 'licht', spawn: 'feuer', titel: 'Feueralarm',
    text: 'Die Nebelmaschine (für den „Kino-Look“) hat den Feueralarm ausgelöst. Die Feuerwehr ist da und will ins Bild.',
    opt: [
      { t: 'Feuerwehr ins Bild nehmen', zeit: 10, risiko: { p: 0.6, gut: { kunde: 10, info: '„Sicherheit wird bei uns großgeschrieben!“ Der Chef ist begeistert.' }, schlecht: { geld: -300, zeit: 15, info: 'Die Feuerwehr spielt mit. Die Rechnung für den Einsatz auch.' } } },
      { t: 'Entschuldigen, Kuchen anbieten', geld: -25, zeit: 30, info: 'Kuchen weg, Feuerwehr weg. Nebel auch.' },
      { t: 'So tun, als wäre nichts gewesen', geld: -400, info: 'Fehlalarm-Gebühr: 400 Euro. Die Nebelmaschine schweigt.' }
    ],
    ignor: { geld: -400, zeit: 30, info: 'Gebäude geräumt. Alle stehen auf dem Parkplatz. 400 Euro.' } },
  { id: 'fluch', typ: 'skurril', an: 'licht', eso: true, titel: 'Das Motiv ist verflucht',
    text: 'Der Oberbeleuchter schwört, das Motiv ist verflucht. Ohne Räucherstäbchen rührt er keine Lampe an.',
    opt: [
      { t: 'Räucherstäbchen besorgen', geld: -12, zeit: 15, skill: 'runner', qual: 1, info: 'Es riecht wie im Esoterikladen. Das Licht ist großartig.' },
      { t: 'Selbst leuchten', zeit: 30, qual: -1, stimm: -4, info: 'Du leuchtest. Man sieht es.' },
      { t: 'Fluch feierlich mit der Klappe aufheben', stimm: 10, risiko: { p: 0.5, gut: { info: 'Klack! Der Fluch ist gebrochen. Er glaubt dir.' }, schlecht: { zeit: 20, info: 'Er glaubt dir nicht. Du dir auch nicht.' } } }
    ],
    ignor: { zeit: 35, stimm: -5, info: 'Er sitzt im Van und meditiert.' } },
  { id: 'rolex', typ: 'skurril', an: 'runner', titel: 'Rolle Ex',
    text: 'Die Requisite sollte eine Luxusuhr fürs Chef-Statement besorgen. Bestellt: „Rolex“. Geliefert: „Rolle Ex“. 200 Rollen Tesafilm.',
    opt: [
      { t: 'Chef trägt seine eigene Uhr', kunde: -3, info: 'Sie ist aus dem Kaugummiautomaten. Aber sie tickt.' },
      { t: 'Runner organisiert eine Leihuhr', geld: -120, zeit: 25, skill: 'runner', kunde: 4, info: 'Sie glänzt. Der Chef auch.' },
      { t: 'Tesafilm einbauen: „Wir halten zusammen!“', kunde: 6, stimm: 6, info: 'Der Marketing-Slogan des Jahres ist geboren.' }
    ],
    ignor: { kunde: -4, info: 'Der Chef trägt keine Uhr. Er schaut trotzdem dauernd drauf.' } },
  { id: 'drohne', typ: 'skurril', an: 'kamera', titel: 'Feindliche Drohne',
    text: 'Eine Drohne der Konkurrenzfirma kreist über dem Set. Die filmen mit!',
    opt: [
      { t: 'Winken und ignorieren', kunde: -4, stimm: 3, info: 'Ihr winkt. Die Drohne winkt zurück. Irgendwie.' },
      { t: 'Eigene Drohne hoch – Duell!', geld: -80, risiko: { p: 0.5, gut: { kunde: 12, info: 'Unsere Drohne gewinnt. Die Luftbilder sind fantastisch.' }, schlecht: { geld: -250, info: 'Unsere Drohne verliert. Sie hängt im Baum.' } } },
      { t: 'Kunde ruft den Sicherheitsdienst', zeit: 15, kunde: 3, info: 'Der Sicherheitsdienst ist ein Mann mit Fernglas. Er schaut sehr streng.' }
    ],
    ignor: { kunde: -6, info: 'Die Konkurrenz hat jetzt eure Szenen. Und lacht.' } },
  { id: 'kegel', typ: 'skurril', an: 'runner', zone: 'kantine', titel: 'Der Kegelclub',
    text: 'Statt der Statisten für die Kantine kommt ein kompletter Kegelclub auf Betriebsausflug. In Vereinstrikots.',
    opt: [
      { t: 'Kegelclub einfach mitspielen lassen', kunde: -5, stimm: 10, info: '„Alle Neune!“ Die Kantine hat noch nie so gelebt.' },
      { t: 'Trikots auf links drehen lassen', zeit: 15, info: 'Sieht jetzt aus wie ein normales Team. Mit Nähten.' },
      { t: 'Echte Kollegen aus der Buchhaltung holen', zeit: 25, kunde: 5, stimm: -3, info: 'Sie lächeln wie bei der Steuerprüfung.' }
    ],
    ignor: { kunde: -8, info: 'Der Kegelclub trinkt Sekt. Im Imagefilm.' } },
  { id: 'hase', typ: 'skurril', an: 'darst', spawn: 'hase', titel: 'Selfies mit dem Hasen',
    text: 'Ein Reisebus hält. 30 Touristen machen Selfies mit dem Firmenmaskottchen im Hasenkostüm. Der Hase genießt es sichtlich.',
    opt: [
      { t: 'Touristen als Statisten nutzen', zeit: 15, kunde: 6, info: 'Volles Bild, gute Laune, 30 neue Fans.' },
      { t: 'Hasen hinter den Van schicken', zeit: 10, stimm: -2, info: 'Der Hase ist beleidigt. Hasen können das.' },
      { t: 'Selfie-Gebühr kassieren (2 € pro Foto)', geld: 60, kunde: -6, info: 'Kunst muss sich lohnen.' }
    ],
    ignor: { zeit: 25, info: 'Der Bus fährt erst nach dem Gruppenfoto.' } },
  { id: 'konfetti', typ: 'skurril', an: 'runner', titel: 'Dispo geschreddert',
    text: 'Ein Praktikant hat die Dispo (dein Meisterwerk!) als Altpapier geschreddert. Alle schauen dich an.',
    opt: [
      { t: 'Aus dem Kopf weitermachen', zeit: 5, stimm: 4, info: 'Du kennst sie auswendig. Natürlich.' },
      { t: 'Im Copyshop neu drucken', geld: -15, zeit: 20, info: 'Neu gedruckt. Diesmal laminiert.' },
      { t: 'Konfetti für die Schlussszene aufheben', stimm: 8, kunde: 2, info: 'Nachhaltigkeit! Steht so auch im Imagefilm.' }
    ],
    ignor: { zeit: 20, stimm: -4, info: 'Chaos. Alle fragen alle. Niemand weiß was.' } },
  { id: 'kaffee', typ: 'skurril', an: 'ton', titel: 'Die Jet-Kaffeemaschine',
    text: 'Die Kaffeemaschine klingt beim Mahlen wie ein startender Jet. Sie mahlt alle vier Minuten. Automatisch.',
    opt: [
      { t: 'Stecker ziehen', stimm: -8, info: 'Stille. Die Crew trauert.' },
      { t: 'Zwischen den Mahlgängen drehen', zeit: 25, skill: 'ton', info: 'Takes zu je 3 Minuten 50. Geht.' },
      { t: 'Kaffee für alle, solange sie mahlt', geld: -20, stimm: 10, zeit: 10, info: 'Koffein-Hoch. Alles läuft doppelt so schnell. Gefühlt.' }
    ],
    ignor: { qual: -1, info: 'Im Interview hört man einen Jet starten. Zweimal.' } },
  { id: 'hund', typ: 'skurril', an: 'regie', titel: 'Firmenhund Bello',
    text: 'Der Firmenhund Bello hat die Klappe gefressen. Teilweise. Die Hälfte mit „Szene“ fehlt.',
    opt: [
      { t: 'Klappe aus Pappe basteln', zeit: 10, stimm: 3, info: 'Sieht aus wie im Kindergarten. Klappt aber.' },
      { t: 'Ab jetzt in die Hände klatschen', qual: -1, stimm: 5, info: 'Klatsch! Der Schnitt wird lustig.' },
      { t: 'Bello wird Klappen-Hund', risiko: { p: 0.4, gut: { kunde: 10, stimm: 8, info: 'Bello bellt bei jedem Take. Das Internet wird es lieben.' }, schlecht: { zeit: 25, info: 'Bello frisst auch die Pappklappe.' } } }
    ],
    ignor: { zeit: 15, info: 'Ohne Klappe kein Take. Ihr sucht eine.' } }
];

// Sonderereignisse (werden vom Spiel ausgelöst, nicht zufällig)
DS.SPECIAL = {
  regen: { id: 'regen', typ: 'real', an: 'regie', titel: 'Regen!',
    text: 'Es regnet. Natürlich genau jetzt, genau bei der Außenszene. Der Wetterbericht hatte es angekündigt. Du auch.',
    opt: [
      { t: 'Warten, bis es aufhört', zeit: 45, stimm: -3, info: 'Es hört auf. Irgendwann.' },
      { t: 'Schirm-Tunnel bauen', geld: -60, zeit: 20, skill: 'licht', info: 'Ein Tunnel aus Schirmen. Sieht aus wie Kunst.' },
      { t: 'Regen als „emotionale Ebene“ verkaufen', kunde: -6, stimm: -4, risiko: { p: 0.4, gut: { kunde: 14, info: 'Melancholisch! Der Kunde bekommt Gänsehaut.' }, schlecht: { qual: -1, info: 'Es sieht einfach nass aus.' } } }
    ],
    ignor: { zeit: 45, qual: -1, info: 'Ihr dreht im Regen. Die Kamera hat jetzt Schluckauf.' } },
  chefweg: { id: 'chefweg', typ: 'real', an: 'chef', titel: 'Der Chef muss weg',
    text: 'Es ist 13 Uhr. Der Chef muss zum Golf. Sein Statement ist noch nicht im Kasten.',
    opt: [
      { t: 'Um fünf Minuten betteln', risiko: { p: 0.6, gut: { kunde: -3, info: 'Er bleibt. Weil es um ihn geht.' }, schlecht: { kunde: -15, qual: -1, info: 'Er ist weg. Golf geht vor.' } } },
      { t: 'Statement per Videocall aus dem Golfwagen', kunde: -10, qual: -1, info: 'Man hört Vögel. Und ein „Fore!“.' },
      { t: 'Hausmeister im Chef-Sakko filmen. Von hinten.', kunde: -18, stimm: 10, info: 'Von hinten sieht er fast gleich aus. Fast.' }
    ],
    ignor: { kunde: -20, qual: -1, info: 'Der Chef ist weg. Ohne Statement. Er ist nicht amüsiert.' } },
  pause: { id: 'pause', typ: 'real', an: 'ton', titel: 'Sechs Stunden ohne Pause!',
    text: '„Sechs Stunden ohne Pause!“ Der Ton hält demonstrativ die Uhr ins Bild. Die Crew nickt geschlossen. Das ist sogar Gesetz.',
    opt: [
      { t: 'Sofort 30 Minuten Pause', zeit: 30, stimm: 12, pause: true, info: 'Kaffee, Brötchen, Frieden.' },
      { t: 'Pizza ans Set bestellen', geld: -140, zeit: 15, stimm: 8, pause: true, info: 'Pizza macht alles besser. Fast alles.' },
      { t: '„Nur noch eine Szene!“', stimm: -20, info: 'Diesen Satz wird dir niemand verzeihen.' }
    ],
    ignor: { stimm: -22, info: 'Die Crew macht eigenmächtig Pause. Ohne dich.' } }
};

// Kommentare zur Wertung (nach Klappen 1-5)
DS.KOMMENTARE = {
  5: ['Der Kunde weint vor Glück. Oder wegen der Zwiebeln vom Catering. Egal: Meisterwerk!',
      'Pünktlicher Drehschluss, glückliche Crew, begeisterter Kunde. Bist du ein Einhorn?',
      'Die Crew will nur noch mit dir drehen. Die Gans auch.'],
  4: ['Solide! Der Kunde will nur noch „kleine Änderungen“. Also alles.',
      'Fast perfekt. Der Kunde zeigt den Film sogar seiner Mutter.',
      'Gute Arbeit. Ein Mettigel weniger und es wäre ein Meisterwerk gewesen.'],
  3: ['Kann man so senden. Muss man aber nicht.',
      'Durchschnitt. Wie Filterkaffee, nur in Bewegtbild.',
      'Der Kunde sagt „passt schon“. Das ist Bayerisch für „okay“.'],
  2: ['Der Kunde nennt es „interessant“. Das ist nie gut.',
      'Die Crew hat schon eine WhatsApp-Gruppe ohne dich.',
      'Der Film läuft jetzt in der Firma. Im Keller. Auf Mute.'],
  1: ['Das Material eignet sich hervorragend als Abschreckung an der Filmhochschule.',
      'Der Kunde dreht den nächsten Film lieber selbst. Mit dem Neffen.',
      'Drehschluss? Eher Schlussstrich.']
};

DS.STUFEN = [
  { name: 'Imagefilm', ruf: 0, offen: true },
  { name: 'Werbespot', ruf: 40, offen: false },
  { name: 'Musikvideo', ruf: 90, offen: false },
  { name: 'Dokumentation', ruf: 150, offen: false },
  { name: 'Serie/Tatort', ruf: 230, offen: false },
  { name: 'Kinofilm', ruf: 330, offen: false }
];
