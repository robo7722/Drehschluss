// Drehschluss – Karriere-Stufen: Motive (Drehorte), Kunden, Crew je Stufe und passende Ereignisse
var DS = window.DS || (window.DS = {});

// Ruf-Schwellen wachsen langsam an (30, 35, 40, 45, 50 Punkte Abstand)
DS.STUFEN = [
  { id: 'imagefilm', name: 'Imagefilm', ruf: 0, motiv: 'firma' },
  { id: 'werbespot', name: 'Werbespot', ruf: 30, motiv: 'markt' },
  { id: 'musikvideo', name: 'Musikvideo', ruf: 65, motiv: 'halle' },
  { id: 'doku', name: 'TV-Sendung', ruf: 105, motiv: 'hof' },
  { id: 'serie', name: 'Serie/Tatort', ruf: 150, motiv: 'studio' },
  { id: 'kino', name: 'Kinofilm', ruf: 200, motiv: 'backlot' }
];
DS.evSuche = function (id) { for (var i = 0; i < DS.EVENTS.length; i++) if (DS.EVENTS[i].id === id) return DS.EVENTS[i]; return null; };
DS.MIN_KLAPPEN = 3; // so viele Klappen braucht ein Auftrag, damit er als geschafft zaehlt
DS.ZIEL_RUF = 260; // Goldene Klappe: Ende der Karriere (danach freies Spiel)
DS.stufeIndex = function (id) { for (var i = 0; i < DS.STUFEN.length; i++) if (DS.STUFEN[i].id === id) return i; return 0; };
DS.stufeFuerRuf = function (ruf) { var s = 0; for (var i = 0; i < DS.STUFEN.length; i++) if (ruf >= DS.STUFEN[i].ruf) s = i; return s; };
DS.kundeStufe = function (k) { return DS.stufeIndex(k.stufe || 'imagefilm'); };
DS.motivVon = function (k) { return DS.MOTIVE[DS.STUFEN[DS.kundeStufe(k)].motiv]; };
DS.zonenName = function (k, z) { var st = DS.SETS && DS.SETS[k.id]; if (st && st.zonen && st.zonen[z]) return st.zonen[z]; var m = DS.motivVon(k); return (m.zonen && m.zonen[z]) || DS.ZONES[z].name; };

// ---------- Motive: gleiche Grundflaeche, andere Raeume, Moebel, Umgebung ----------
// Raster: buero x0-3/y0-4, foyer x4-7/y0-4, kantine x0-3/y6-10, meeting x4-7/y6-10, aussen x8-11
DS.MOTIVE = {
  firma: {
    chefKurz: 'Chef', ort: 'Firmenzentrale', zonen: null, voll: 'Kantine', vollGut: 'Kantine voll! Echte Stimmung.', vollSchlecht: 'Kantine leer. Statisten aus der Buchhaltung.',
    darst: 'Protagonistin', looks: {},
    moebel: [
      ['tisch', 0, 0], ['stuhl', 0, 1], ['tisch', 2, 0], ['stuhl', 2, 1], ['tisch', 0, 3], ['drucker', 3, 0], ['pflanze', 3, 4], ['stuhl', 1, 3],
      ['pflanze', 4, 0], ['tresen', 6, 1], ['sofa', 6, 3], ['wasser', 4, 4], ['pflanze', 7, 0],
      ['theke', 0, 6], ['automat', 3, 6], ['ktisch', 0, 8], ['ktisch', 2, 8], ['ktisch', 0, 10],
      ['ctisch', 5, 7], ['stuhl', 5, 6], ['stuhl', 6, 6], ['flip', 7, 6], ['tv', 4, 8], ['pflanze', 7, 10],
      ['schild', 9, 1], ['van', 10, 6], ['baum', 11, 0], ['hecke', 9, 0], ['hecke', 10, 0], ['baum', 8, 9], ['bank', 11, 3], ['hecke', 11, 10]
    ]
  },
  markt: {
    chefKurz: 'Boss', ort: 'Supermarkt', zonen: { buero: 'Regalgang', foyer: 'Eingang', kantine: 'Kassen', meeting: 'Lager', aussen: 'Parkplatz' },
    voll: 'Kassen', vollGut: 'Mittagsandrang an der Kasse! Echte Kunden im Bild.', vollSchlecht: 'Leere Kassen. Die Azubis spielen Kundschaft.',
    darst: 'Werbe-Model', looks: { chef: 'filiale', kunde: 'agentur', darst: 'darst' },
    moebel: [
      ['regal', 0, 0], ['regal', 1, 0], ['regal', 2, 0], ['kuehl', 3, 0], ['regal', 0, 3], ['wagen', 3, 3],
      ['obst', 4, 0], ['obststand', 6, 1], ['wagen', 6, 3], ['wagen', 7, 3], ['aufsteller', 4, 4], ['pflanze', 7, 0],
      ['kasse', 0, 6], ['regal', 3, 6], ['kasse', 0, 8], ['kasse', 0, 10], ['wagen', 3, 9],
      ['palette', 5, 6], ['palette', 6, 6], ['kiste', 7, 6], ['palette', 4, 8], ['kuehl', 7, 10],
      ['schild', 9, 1], ['van', 10, 6], ['baum', 11, 0], ['wagen', 9, 3], ['wagen', 10, 3], ['baum', 8, 9], ['hecke', 11, 10]
    ]
  },
  halle: {
    chefKurz: 'Star', ort: 'Club „Lagerhalle 7“', zonen: { buero: 'Bühne', foyer: 'Bar', kantine: 'Tanzflur', meeting: 'Backstage', aussen: 'Hinterhof' },
    voll: 'Tanzflur', vollGut: 'Die Fans sind da! Die Tanzfläche kocht.', vollSchlecht: 'Leere Tanzfläche. Die Crew tanzt. Schlecht.',
    darst: 'Tänzerin', looks: { chef: 'rocker', kunde: 'agentur', darst: 'popstar' },
    moebel: [
      ['buehne', 0, 0], ['box', 2, 0], ['box', 3, 0], ['mikro', 2, 2], ['box', 3, 3], ['lichtturm', 0, 3],
      ['bar', 6, 1], ['stuhl', 6, 3], ['stuhl', 7, 3], ['neon', 4, 0], ['pflanze', 4, 4], ['kiste', 7, 0],
      ['box', 0, 6], ['discokugel', 1, 8], ['box', 3, 6], ['lichtturm', 0, 10], ['lichtturm', 3, 10],
      ['spiegel', 5, 6], ['spiegel', 6, 6], ['kiste', 7, 6], ['sofa', 4, 8], ['kiste', 7, 10],
      ['schild', 9, 1], ['van', 10, 6], ['tonne', 9, 0], ['tonne', 10, 0], ['tonne', 11, 3], ['baum', 8, 9], ['kiste', 11, 10]
    ]
  },
  hof: {
    chefKurz: 'Bauer', ort: 'Sonnenhof (Bauernhof)', zonen: { buero: 'Stall', foyer: 'Hofladen', kantine: 'Küche', meeting: 'Werkstatt', aussen: 'Weide' },
    voll: 'Küche', vollGut: 'Mittagessen mit der ganzen Familie! Echt und laut.', vollSchlecht: 'Leere Küche. Der Knecht isst allein. Traurig.',
    darst: 'Jungbäuerin', looks: { chef: 'baeuerin', kunde: 'agentur', darst: 'ma2' },
    moebel: [
      ['kuh', 0, 0], ['kuh', 2, 0], ['heu', 3, 3], ['trog', 0, 3], ['heu', 3, 2],
      ['obst', 4, 0], ['stand', 6, 1], ['kanne', 6, 3], ['kanne', 7, 3], ['obst', 7, 0], ['pflanze', 4, 4],
      ['herd', 0, 6], ['regal', 3, 6], ['ktisch', 0, 8], ['ktisch', 2, 8], ['heu', 3, 10],
      ['traktor', 6, 6], ['werkbank', 4, 8], ['kiste', 7, 10], ['kanne', 4, 10],
      ['schild', 9, 1], ['van', 10, 6], ['baum', 11, 0], ['zaun', 9, 0], ['zaun', 10, 0], ['baum', 8, 9], ['heu', 11, 3], ['zaun', 11, 10]
    ]
  },
  studio: {
    chefKurz: 'Star', ort: 'Studio Babelsdorf, Halle 4', zonen: { buero: 'Revier', foyer: 'Verhör', kantine: 'Kantine', meeting: 'Maske', aussen: 'Straße' },
    voll: 'Kantine', vollGut: 'Die Komparsen sind beim Essen. Volles Bild!', vollSchlecht: 'Kantine leer. Der Caterer spielt alle Gäste.',
    darst: 'Kommissarin', looks: { chef: 'kommissar', kunde: 'agentur', darst: 'darst' },
    moebel: [
      ['tisch', 0, 0], ['stuhl', 0, 1], ['tisch', 2, 0], ['stuhl', 2, 1], ['pinnwand', 0, 3], ['regal', 3, 0], ['wasser', 3, 4],
      ['verhoer', 6, 1], ['stuhl', 6, 3], ['kulisse', 4, 0], ['kulisse', 7, 0], ['lampe', 4, 4],
      ['theke', 0, 6], ['automat', 3, 6], ['ktisch', 0, 8], ['ktisch', 2, 8], ['ktisch', 0, 10],
      ['spiegel', 5, 6], ['spiegel', 6, 6], ['kleider', 7, 6], ['sofa', 4, 8], ['kleider', 7, 10],
      ['absperr', 9, 1], ['van', 10, 6], ['baum', 11, 0], ['polizei', 9, 3], ['baum', 8, 9], ['absperr', 11, 10]
    ]
  },
  backlot: {
    chefKurz: 'Star', ort: 'Filmstudio-Gelände', zonen: { buero: 'Cockpit', foyer: 'Saloon', kantine: 'Zelt', meeting: 'Greenbox', aussen: 'Backlot' },
    voll: 'Zelt', vollGut: '200 Komparsen beim Essen. Episch!', vollSchlecht: 'Leeres Zelt. Die Pappfiguren müssen ran.',
    darst: 'Stuntdouble', looks: { chef: 'star', kunde: 'agentur', darst: 'darst' },
    moebel: [
      ['konsole', 0, 0], ['konsole', 2, 0], ['stuhl', 0, 1], ['stuhl', 2, 1], ['kapsel', 0, 3], ['kapsel', 3, 3],
      ['bar', 6, 1], ['fass', 4, 0], ['fass', 7, 0], ['fass', 6, 3], ['kaktus', 4, 4],
      ['theke', 0, 6], ['ktisch', 0, 8], ['ktisch', 2, 8], ['ktisch', 0, 10], ['automat', 3, 6],
      ['greenscreen', 5, 6], ['kran', 7, 7], ['lampe', 4, 8], ['lampe', 7, 10],
      ['wohnwagen', 9, 2], ['van', 10, 6], ['palme', 11, 0], ['palme', 8, 9], ['kaktus', 11, 10], ['fass', 9, 0]
    ]
  }
};

// ---------- Kunden der Stufen 2-6 ----------
// chefGeht: warum die wichtigste Person um 13 Uhr wegmuss
DS.KUNDEN = DS.KUNDEN.concat([
  // --- Stufe 2: Werbespot im Supermarkt ---
  { id: 'frischfix', stufe: 'werbespot', firma: 'FrischFix Supermärkte', logo: 'FRISCHFIX', farbe: 'g', titel: '„Frisch wie nie“', honorar: 7600,
    chef: 'Filialleiterin Kirr', chefGeht: 'muss zur Inventur', marketing: 'Agentur-Creative Leon',
    brief: 'TV-Spot, 30 Sekunden. Die Agentur will „Emotion“. Die Filialleiterin will „mehr Bananen“. Beides gleichzeitig.',
    szenen: [
      { id: 's1', titel: 'Frau Kirr präsentiert die Bananen', zone: 'foyer', dauer: 65, skill: 'ton', chef: true },
      { id: 's2', titel: 'Der perfekte Griff ins Regal', zone: 'buero', dauer: 80, skill: 'kamera' },
      { id: 's3', titel: 'Packshot: die Gurke im Licht', zone: 'meeting', dauer: 70, skill: 'licht' },
      { id: 's4', titel: 'Glückliche Kassenschlange', zone: 'kantine', dauer: 55, skill: 'licht', kantine: true },
      { id: 's5', titel: 'Einkaufswagen im Sonnenuntergang', zone: 'aussen', dauer: 45, skill: 'kamera', aussen: true }
    ] },
  { id: 'knusper', stufe: 'werbespot', firma: 'Knusper-Kalle Cornflakes', logo: 'KNUSPER', farbe: 'y', titel: '„Der Crunch des Jahrhunderts“', honorar: 8000,
    chef: 'Gründer Kalle Knusper', chefGeht: 'muss zum Zahnarzt (Crunch-Schaden)', marketing: 'Agentur-Chefin Mona',
    brief: 'Werbespot fürs Vorabendprogramm. Das Flake muss in Zeitlupe fallen. Und dabei „lächeln“, sagt die Agentur.',
    szenen: [
      { id: 's1', titel: 'Kalle beißt ins Flake', zone: 'foyer', dauer: 60, skill: 'ton', chef: true },
      { id: 's2', titel: 'Familie greift begeistert zu', zone: 'buero', dauer: 80, skill: 'licht' },
      { id: 's3', titel: 'Flakes fallen in Zeitlupe', zone: 'meeting', dauer: 75, skill: 'kamera' },
      { id: 's4', titel: 'Kinder jubeln an der Kasse', zone: 'kantine', dauer: 55, skill: 'ton', kantine: true },
      { id: 's5', titel: 'Lieferwagen voller Crunch', zone: 'aussen', dauer: 45, skill: 'kamera', aussen: true }
    ] },
  { id: 'blubb', stufe: 'werbespot', firma: 'Blubb Limonade', logo: 'BLUBB', farbe: 'lb', titel: '„Prickelt bis in die Zehen“', honorar: 8400,
    chef: 'Marketingvorstand Sprudel', chefGeht: 'fliegt zur Limo-Messe', marketing: 'Influencerin Jessy',
    brief: 'Spot für Social Media und Kino. Die Limo muss perlen, die Kundschaft muss strahlen, und Jessy muss dreimal ins Bild.',
    szenen: [
      { id: 's1', titel: 'Herr Sprudel öffnet die Flasche', zone: 'foyer', dauer: 60, skill: 'ton', chef: true },
      { id: 's2', titel: 'Kühlregal voller Glück', zone: 'buero', dauer: 75, skill: 'licht' },
      { id: 's3', titel: 'Perlen in Makro', zone: 'meeting', dauer: 80, skill: 'kamera' },
      { id: 's4', titel: 'Anstoßen an der Kasse', zone: 'kantine', dauer: 55, skill: 'licht', kantine: true },
      { id: 's5', titel: 'Limo-Dusche auf dem Parkplatz', zone: 'aussen', dauer: 50, skill: 'kamera', aussen: true }
    ] },
  // --- Stufe 3: Musikvideo im Club ---
  { id: 'blechwolf', stufe: 'musikvideo', firma: 'Band „Blechwolf“', logo: 'BLECHWOLF', farbe: 'r', titel: '„Metall im Herz“', honorar: 10800,
    chef: 'Sänger Wolle', chefGeht: 'muss zum Radio-Interview', marketing: 'Bandmanager Ricky',
    brief: 'Rock-Video. Viel Nebel, viel Haar, viel Lautstärke. Wolle will „wie 1987, aber in 4K“.',
    szenen: [
      { id: 's1', titel: 'Wolle singt den Refrain', zone: 'buero', dauer: 70, skill: 'ton', chef: true },
      { id: 's2', titel: 'Gitarrensolo an der Bar', zone: 'foyer', dauer: 65, skill: 'licht' },
      { id: 's3', titel: 'Backstage: Band beim Haarspray', zone: 'meeting', dauer: 60, skill: 'kamera' },
      { id: 's4', titel: 'Fans im Moshpit', zone: 'kantine', dauer: 60, skill: 'kamera', kantine: true },
      { id: 's5', titel: 'Wolf heult im Hinterhof', zone: 'aussen', dauer: 50, skill: 'licht', aussen: true }
    ] },
  { id: 'luna', stufe: 'musikvideo', firma: 'Luna Glitzer', logo: 'LUNA', farbe: 'pu', titel: '„Herzklopfen 3000“', honorar: 11400,
    chef: 'Popstar Luna', chefGeht: 'muss zur Autogrammstunde', marketing: 'Plattenfirma-Frau Dörte',
    brief: 'Pop-Video mit Choreografie. Luna will Glitzer. Die Plattenfirma will Glitzer, aber billiger.',
    szenen: [
      { id: 's1', titel: 'Luna auf der Bühne im Glitzerregen', zone: 'buero', dauer: 70, skill: 'licht', chef: true },
      { id: 's2', titel: 'Flirt an der Bar', zone: 'foyer', dauer: 60, skill: 'kamera' },
      { id: 's3', titel: 'Umziehen in 30 Sekunden', zone: 'meeting', dauer: 60, skill: 'ton' },
      { id: 's4', titel: 'Tanz-Choreo mit allen', zone: 'kantine', dauer: 70, skill: 'kamera', kantine: true },
      { id: 's5', titel: 'Luna im Regen (bestellt)', zone: 'aussen', dauer: 45, skill: 'licht', aussen: true }
    ] },
  { id: 'kartoffel', stufe: 'musikvideo', firma: 'MC Kartoffel', logo: 'KARTOFFEL', farbe: 'o', titel: '„Bratkartoffel-Flow“', honorar: 11000,
    chef: 'MC Kartoffel', chefGeht: 'muss zur Kochshow', marketing: 'Label-Boss Big Knolle',
    brief: 'Rap-Video. Goldketten aus Pommes, ein tiefergelegter Traktor und sehr viel Ketchup. Bitte nichts davon essen.',
    szenen: [
      { id: 's1', titel: 'MC Kartoffel rappt auf der Bühne', zone: 'buero', dauer: 65, skill: 'ton', chef: true },
      { id: 's2', titel: 'Champagner (Apfelschorle) an der Bar', zone: 'foyer', dauer: 60, skill: 'licht' },
      { id: 's3', titel: 'Studio-Session im Backstage', zone: 'meeting', dauer: 65, skill: 'ton' },
      { id: 's4', titel: 'Crowd geht ab', zone: 'kantine', dauer: 60, skill: 'kamera', kantine: true },
      { id: 's5', titel: 'Tiefergelegter Traktor im Hof', zone: 'aussen', dauer: 55, skill: 'kamera', aussen: true }
    ] },
  // --- Stufe 4: TV-Sendung (intern 'doku') ---
  { id: 'sonnenhof', stufe: 'doku', firma: 'TV-Sendung „Ein Jahr unter Kühen“', logo: 'SONNENHOF', farbe: 'g', titel: '„Ein Jahr unter Kühen“', honorar: 13800,
    chef: 'Bäuerin Hilde', chefGeht: 'muss melken', marketing: 'Redakteurin Frau Dr. Fernseh',
    brief: 'TV-Sendung fürs Abendprogramm. Alles muss echt sein. Die Redaktion will trotzdem, dass die Kuh „mehr Emotion“ zeigt.',
    szenen: [
      { id: 's1', titel: 'Hilde erklärt ihr Leben', zone: 'foyer', dauer: 70, skill: 'ton', chef: true },
      { id: 's2', titel: 'Morgens im Stall', zone: 'buero', dauer: 75, skill: 'licht' },
      { id: 's3', titel: 'Der Traktor will nicht', zone: 'meeting', dauer: 65, skill: 'ton' },
      { id: 's4', titel: 'Mittagessen mit der Familie', zone: 'kantine', dauer: 60, skill: 'kamera', kantine: true },
      { id: 's5', titel: 'Kühe auf der Weide', zone: 'aussen', dauer: 60, skill: 'kamera', aussen: true }
    ] },
  { id: 'bienen', stufe: 'doku', firma: 'Die Sendung mit der Kuh', logo: 'KUH', farbe: 'y', titel: '„Streifen in der Zahnpasta“', honorar: 14200,
    chef: 'Erzähler Armin Melkwald', chefGeht: 'muss ins Tonstudio zum Einsprechen', marketing: 'Redakteurin vom Kinderkanal',
    brief: 'Sachgeschichte: Wie kommen die Streifen in die Zahnpasta? Armin erklärt es so, dass es jedes Kind versteht. Die Kuh winkt. Klingt komisch, ist aber so.',
    szenen: [
      { id: 's1', titel: '„Das war Englisch!“', zone: 'foyer', dauer: 65, skill: 'ton', chef: true },
      { id: 's2', titel: 'Rein in den Mischkessel', zone: 'buero', dauer: 70, skill: 'kamera' },
      { id: 's3', titel: 'Die Streifen-Maschine', zone: 'meeting', dauer: 65, skill: 'licht' },
      { id: 's4', titel: 'Mittag in der Werkskantine', zone: 'kantine', dauer: 55, skill: 'ton', kantine: true },
      { id: 's5', titel: 'Der Laster an der Rampe', zone: 'aussen', dauer: 65, skill: 'kamera', aussen: true }
    ] },
  { id: 'kaese', stufe: 'doku', firma: 'TV-Sendung „Käse, Kühe, Kapitalismus“', logo: 'KÄSEREI', farbe: 'o', titel: '„Käse, Kühe, Kapitalismus“', honorar: 14600,
    chef: 'Käsermeister Gottfried', chefGeht: 'muss den Käse wenden', marketing: 'Regisseurin der Redaktion',
    brief: 'Kritische TV-Sendung über Hofkäse. Gottfried ist sehr kritisch. Gegenüber allen. Vor allem der Kamera.',
    szenen: [
      { id: 's1', titel: 'Gottfried redet Klartext', zone: 'foyer', dauer: 70, skill: 'ton', chef: true },
      { id: 's2', titel: 'Gottfried melkt von Hand', zone: 'buero', dauer: 70, skill: 'licht' },
      { id: 's3', titel: 'Käserei in der Werkstatt', zone: 'meeting', dauer: 70, skill: 'kamera' },
      { id: 's4', titel: 'Käseplatte für die Familie', zone: 'kantine', dauer: 55, skill: 'licht', kantine: true },
      { id: 's5', titel: 'Kühe gegen den Horizont', zone: 'aussen', dauer: 55, skill: 'kamera', aussen: true }
    ] },
  // --- Stufe 5: Serie im Studio ---
  { id: 'tatort', stufe: 'serie', firma: 'Krimi „Tod im Mehrzweckraum“', logo: 'KRIMI', farbe: 'r', titel: '„Tod im Mehrzweckraum“', honorar: 17800,
    chef: 'Star-Kommissar Bruno Kalk', chefGeht: 'muss in eine Talkshow', marketing: 'Senderchefin Frau Primetime',
    brief: 'Sonntagskrimi, Folge 1.034. Der Täter war der Hausmeister. Das darf aber erst in Szene 5 klar werden.',
    szenen: [
      { id: 's1', titel: 'Verhör: „Wo waren Sie um 20 Uhr?“', zone: 'foyer', dauer: 70, skill: 'ton', chef: true },
      { id: 's2', titel: 'Fallbesprechung im Revier', zone: 'buero', dauer: 75, skill: 'licht' },
      { id: 's3', titel: 'Maske: Leiche schminken', zone: 'meeting', dauer: 60, skill: 'licht' },
      { id: 's4', titel: 'Zeugen in der Kantine', zone: 'kantine', dauer: 60, skill: 'ton', kantine: true },
      { id: 's5', titel: 'Tatort mit Blaulicht', zone: 'aussen', dauer: 55, skill: 'kamera', aussen: true }
    ] },
  { id: 'klinik', stufe: 'serie', firma: 'Serie „Die Klinik am Deich“', logo: 'KLINIK', farbe: 'lb', titel: '„Die Klinik am Deich“', honorar: 18300,
    chef: 'Serienstar Dr. Schmalz', chefGeht: 'muss zum Fotoshooting', marketing: 'Produzentin Frau Quote',
    brief: 'Arztserie, Staffel 14. Jeder liebt jeden, und alle sind auf einmal Zwillinge. Bitte nicht nachfragen.',
    szenen: [
      { id: 's1', titel: 'Dr. Schmalz gesteht seine Liebe', zone: 'foyer', dauer: 70, skill: 'ton', chef: true },
      { id: 's2', titel: 'Visite im Revier-Set (umgebaut)', zone: 'buero', dauer: 70, skill: 'licht' },
      { id: 's3', titel: 'Schwester weint in der Maske', zone: 'meeting', dauer: 60, skill: 'kamera' },
      { id: 's4', titel: 'Klatsch in der Klinik-Kantine', zone: 'kantine', dauer: 60, skill: 'ton', kantine: true },
      { id: 's5', titel: 'Rettungswagen kommt an', zone: 'aussen', dauer: 55, skill: 'kamera', aussen: true }
    ] },
  { id: 'wg', stufe: 'serie', firma: 'Sitcom „WG Wahnsinn“', logo: 'WG', farbe: 'pu', titel: '„WG Wahnsinn“', honorar: 18800,
    chef: 'Comedian Tobi Tusch', chefGeht: 'muss zur Livesendung', marketing: 'Showrunnerin Kiki',
    brief: 'Sitcom vor Publikum. Jede Pointe braucht Lacher. Die Lacher kommen vom Band. Das Band ist kaputt.',
    szenen: [
      { id: 's1', titel: 'Tobis großer Monolog', zone: 'foyer', dauer: 65, skill: 'ton', chef: true },
      { id: 's2', titel: 'Streit um den Kühlschrank', zone: 'buero', dauer: 70, skill: 'kamera' },
      { id: 's3', titel: 'Verwechslung in der Maske', zone: 'meeting', dauer: 65, skill: 'licht' },
      { id: 's4', titel: 'WG-Party mit Publikum', zone: 'kantine', dauer: 65, skill: 'ton', kantine: true },
      { id: 's5', titel: 'Auszug auf der Straße', zone: 'aussen', dauer: 50, skill: 'kamera', aussen: true }
    ] },
  // --- Stufe 6: Kinofilm auf dem Studiogelaende ---
  { id: 'sternen', stufe: 'kino', firma: 'Kino „Krieg der Sternchen“', logo: 'STERNCHEN', farbe: 'b', titel: '„Krieg der Sternchen – Episode 47“', honorar: 23500,
    chef: 'Star Chad Brock', chefGeht: 'fliegt zurück nach L.A.', marketing: 'Produzent Mr. Money',
    brief: 'Weltraum-Saga, Teil 47. Chad spielt einen Jedi-Rentner mit Leuchtschwert aus dem Baumarkt. Die Fans zählen jede Schraube nach.',
    szenen: [
      { id: 's1', titel: 'Leuchtschwert-Duell im Cockpit', zone: 'buero', dauer: 75, skill: 'licht', chef: true },
      { id: 's2', titel: 'Die Weltraum-Kneipe voller Aliens', zone: 'foyer', dauer: 70, skill: 'kamera' },
      { id: 's3', titel: 'Raumschlacht vor Green Screen', zone: 'meeting', dauer: 80, skill: 'licht' },
      { id: 's4', titel: 'Rebellen-Versammlung im Zelt', zone: 'kantine', dauer: 65, skill: 'ton', kantine: true },
      { id: 's5', titel: 'Zwei Sonnen über dem Wüstenplaneten', zone: 'aussen', dauer: 60, skill: 'kamera', aussen: true }
    ] },
  { id: 'western', stufe: 'kino', firma: 'Kino „Der Herr der Ringelsocken“', logo: 'RINGEL', farbe: 'g', titel: '„Der Herr der Ringelsocken“', honorar: 24500,
    chef: 'Zauberer-Star Gandulf', chefGeht: 'muss zur Bart-Pflege', marketing: 'Produzentin Frau Saga',
    brief: 'Fantasy-Epos in drei Teilen, gedreht an drei Tagen. Eine kleine Socke muss in einen Vulkan. Fragt nicht, warum.',
    szenen: [
      { id: 's1', titel: 'Gandulf: „Du kommst hier nicht vorbei!“', zone: 'foyer', dauer: 70, skill: 'ton', chef: true },
      { id: 's2', titel: 'Die Gefährten im Cockpit (Zeitreise)', zone: 'buero', dauer: 65, skill: 'licht' },
      { id: 's3', titel: 'Adlerflug vor Green Screen', zone: 'meeting', dauer: 75, skill: 'kamera' },
      { id: 's4', titel: 'Festessen im Auenland-Zelt', zone: 'kantine', dauer: 65, skill: 'ton', kantine: true },
      { id: 's5', titel: 'Wanderung durchs Hügelland', zone: 'aussen', dauer: 60, skill: 'kamera', aussen: true }
    ] },
  { id: 'amour', stufe: 'kino', firma: 'Kino „James Blond“', logo: 'BLOND', farbe: 'r', titel: '„James Blond – Lizenz zum Grillen“', honorar: 25500,
    chef: 'Agenten-Star Roger Moos', chefGeht: 'muss zum Smoking-Fitting', marketing: 'Produzentin Frau Golden',
    brief: 'Agentenfilm Nr. 28. Blond rettet die Welt vor einem Bösewicht mit Grillzange. Geschüttelt, nicht gerührt. Die Bratwurst.',
    szenen: [
      { id: 's1', titel: '„Blond. James Blond.“', zone: 'foyer', dauer: 70, skill: 'ton', chef: true },
      { id: 's2', titel: 'Geheimes Labor im Cockpit', zone: 'buero', dauer: 65, skill: 'licht' },
      { id: 's3', titel: 'Ski-Verfolgung vor Green Screen', zone: 'meeting', dauer: 75, skill: 'kamera' },
      { id: 's4', titel: 'Casino-Gala im Zelt', zone: 'kantine', dauer: 65, skill: 'licht', kantine: true },
      { id: 's5', titel: 'Sprung vom Wasserturm', zone: 'aussen', dauer: 60, skill: 'kamera', aussen: true }
    ] }
]);

// ---------- Crew: jede Stufe hat eigene Leute, dazu ein paar Veteranen ----------
(function () {
  var neu = {
    regie: [
      { id: 'greta', stufe: 0, name: 'Greta Blum', beruf: 'Regisseurin', staerke: 3, gage: 650, tempo: 1.0, eigen: 'Malt jede Einstellung vorher mit Buntstiften. Sehr schön. Sehr langsam.' },
      { id: 'jonas', stufe: 1, name: 'Jonas Werbe', beruf: 'Werbe-Regisseur', staerke: 3, gage: 950, tempo: 1.05, eigen: 'Hat 400 Spots gedreht. Alle mit Joghurt.' },
      { id: 'carla', stufe: 1, name: 'Carla Pixel', beruf: 'Regisseurin', staerke: 5, gage: 1700, tempo: 1.15, ruf: 45, eigen: 'Gewann einen Preis für einen Spot über Zahnseide. Erwähnt es oft.' },
      { id: 'dj', stufe: 2, name: 'DJ Schnitt', beruf: 'Video-Regisseur', staerke: 3, gage: 1200, tempo: 1.1, laune: 4, eigen: 'Schneidet schon beim Drehen im Kopf. Im Takt. Stimmung +4.' },
      { id: 'vera', stufe: 2, name: 'Vera Neon', beruf: 'Regisseurin', staerke: 5, gage: 2100, tempo: 1.15, ruf: 85, eigen: 'Will alles in Pink. Auch den Ton.' },
      { id: 'hans', stufe: 3, name: 'Hans Wahrheit', beruf: 'TV-Reporter', staerke: 4, gage: 1500, tempo: 0.95, qual: 1, eigen: 'Wartet stundenlang auf den echten Moment. Er kommt immer. Irgendwann.' },
      { id: 'ines', stufe: 3, name: 'Ines Leise', beruf: 'Regisseurin', staerke: 3, gage: 1100, tempo: 1.05, eigen: 'Flüstert alle Anweisungen. Die Kühe hören besser zu als die Crew.' },
      { id: 'rolf', stufe: 4, name: 'Rolf Routine', beruf: 'Serien-Regie', staerke: 4, gage: 2000, tempo: 1.2, eigen: 'Hat 900 Folgen gedreht. Kennt jeden Fehler. Auch deine.' },
      { id: 'nina', stufe: 4, name: 'Nina Spannung', beruf: 'Krimi-Regie', staerke: 5, gage: 2800, tempo: 1.15, ruf: 165, eigen: 'Lässt jede Szene im Dunkeln enden. Auch die Mittagspause.' },
      { id: 'otto', stufe: 5, name: 'Otto Epos', beruf: 'Kino-Regisseur', staerke: 5, gage: 3800, tempo: 1.15, qual: 1, laune: -5, ruf: 215, eigen: 'Will 47 Takes. Pro Blick. Stimmung -5.' },
      { id: 'sun', stufe: 5, name: 'Sun-Mi Park', beruf: 'Regisseurin', staerke: 4, gage: 2900, tempo: 1.2, eigen: 'Plant den Drehtag auf die Minute. Die Minute hält sich nicht daran.' }
    ],
    kamera: [
      { id: 'ben', stufe: 0, name: 'Ben Blende', beruf: 'Kameramann', staerke: 3, gage: 520, eigen: 'Misst das Licht mit der App. Und mit dem Daumen.' },
      { id: 'leni', stufe: 1, name: 'Leni Makro', beruf: 'Packshot-Kamera', staerke: 4, gage: 1100, eigen: 'Kann einen Krümel aussehen lassen wie einen Berg.' },
      { id: 'ferdi', stufe: 1, name: 'Ferdi Fokus', beruf: 'Kameramann', staerke: 2, gage: 600, eigen: 'Der Fokus sitzt. Meistens woanders.' },
      { id: 'zoe', stufe: 2, name: 'Zoe Zoom', beruf: 'Steadicam-Frau', staerke: 5, gage: 1700, ruf: 80, eigen: 'Läuft rückwärts Treppen hoch. Mit Kamera. Ohne hinzusehen.' },
      { id: 'kalle', stufe: 2, name: 'Kalle Wackel', beruf: 'Kameramann', staerke: 3, gage: 900, eigen: 'Nennt sein Gewackel „Handschrift“.' },
      { id: 'anke', stufe: 3, name: 'Anke Ausdauer', beruf: 'TV-Kamerafrau', staerke: 4, gage: 1300, eigen: 'Kann zwölf Stunden reglos im Gebüsch liegen. Hat sie schon.' },
      { id: 'pit', stufe: 3, name: 'Pit Natur', beruf: 'Tierfilmer', staerke: 3, gage: 1000, eigen: 'Spricht mit Kühen. Die Kühe schauen dann in die Kamera.' },
      { id: 'erik', stufe: 4, name: 'Erik Schatten', beruf: 'Kameramann', staerke: 4, gage: 1800, eigen: 'Leuchtet alles wie einen Krimi. Auch Kochszenen.' },
      { id: 'mira', stufe: 4, name: 'Mira Blitz', beruf: 'Kamerafrau', staerke: 3, gage: 1300, eigen: 'Ist schnell. Sehr schnell. Manchmal vor der Klappe fertig.' },
      { id: 'lars', stufe: 5, name: 'Lars Leinwand', beruf: 'Kino-Kameramann', staerke: 5, gage: 3200, ruf: 215, eigen: 'Dreht nur auf echtem Film. Die Rollen trägt er selbst.' },
      { id: 'yara', stufe: 5, name: 'Yara Kran', beruf: 'Kranfahrerin', staerke: 4, gage: 2400, eigen: 'Fliegt mit dem Kamerakran wie andere mit dem Fahrrad.' }
    ],
    ton: [
      { id: 'olli', stufe: 0, name: 'Olli Ohr', beruf: 'Tonmann', staerke: 2, gage: 300, eigen: 'Trägt die Kopfhörer auch in der Pause. Hört angeblich Wale.' },
      { id: 'susi', stufe: 1, name: 'Susi Stille', beruf: 'Tonfrau', staerke: 4, gage: 800, eigen: 'Bringt einen ganzen Supermarkt mit einem Blick zum Schweigen.' },
      { id: 'det', stufe: 1, name: 'Detlef Dezibel', beruf: 'Tonmann', staerke: 2, gage: 450, eigen: 'Findet alles „zu leise“. Auch Explosionen.' },
      { id: 'basti', stufe: 2, name: 'Basti Bass', beruf: 'Tonmeister', staerke: 4, gage: 1100, laune: 4, eigen: 'Kennt jede Band persönlich. Sagt er. Stimmung +4.' },
      { id: 'rike', stufe: 2, name: 'Rike Rausch', beruf: 'Tonfrau', staerke: 3, gage: 800, eigen: 'Rauschen ist für sie Musik. Leider wirklich.' },
      { id: 'gustav', stufe: 3, name: 'Gustav Grille', beruf: 'Naturton-Profi', staerke: 5, gage: 1500, ruf: 120, eigen: 'Hört eine Grille in drei Kilometern. Und hasst sie.' },
      { id: 'tanja', stufe: 3, name: 'Tanja Angel', beruf: 'Tonfrau', staerke: 3, gage: 900, eigen: 'Hält die Tonangel stundenlang. Trainiert dafür mit Spaghetti.' },
      { id: 'mo', stufe: 4, name: 'Mo Mischpult', beruf: 'Tonmeister', staerke: 4, gage: 1500, eigen: 'Hat 64 Regler. Benutzt zwei. Die richtigen.' },
      { id: 'ella', stufe: 4, name: 'Ella Echo', beruf: 'Tonfrau', staerke: 3, gage: 1100, eigen: 'Wiederholt jede Anweisung. Wiederholt jede Anweisung.' },
      { id: 'sir', stufe: 5, name: 'Sir Sound', beruf: 'Ton-Legende', staerke: 5, gage: 2600, ruf: 215, eigen: 'Hat den Donner in drei Oscar-Filmen gemacht. Mit einem Backblech.' },
      { id: 'kim', stufe: 5, name: 'Kim Kabel', beruf: 'Tonfrau', staerke: 4, gage: 1900, eigen: 'Verlegt 2 km Kabel ohne Knoten. Ein Wunder.' }
    ],
    licht: [
      { id: 'lux', stufe: 0, name: 'Lux Lampe', beruf: 'Beleuchter', staerke: 2, gage: 330, eigen: 'Hat für jede Lampe einen Kosenamen. Die Lampen mögen ihn.' },
      { id: 'helle', stufe: 1, name: 'Helle Sonnig', beruf: 'Lichtchefin', staerke: 4, gage: 900, eigen: 'Macht aus jeder Gurke einen Filmstar. Mit Gegenlicht.' },
      { id: 'jens', stufe: 1, name: 'Jens Kabelsalat', beruf: 'Beleuchter', staerke: 2, gage: 500, eigen: 'Jedes Kabel ein Abenteuer.' },
      { id: 'laser', stufe: 2, name: 'Laser-Lothar', beruf: 'Lichtdesigner', staerke: 5, gage: 1800, ruf: 85, eso: true, eigen: 'Macht Laser, Nebel, Stroboskop. Glaubt an Geister im Mischpult.' },
      { id: 'rosa', stufe: 2, name: 'Rosa Rampe', beruf: 'Beleuchterin', staerke: 3, gage: 900, eigen: 'Baut eine Lichtshow aus drei Taschenlampen.' },
      { id: 'sonja', stufe: 3, name: 'Sonja Sonne', beruf: 'Beleuchterin', staerke: 3, gage: 950, eigen: 'Arbeitet am liebsten mit echter Sonne. Die Sonne nicht mit ihr.' },
      { id: 'kurt', stufe: 3, name: 'Kurt Aggregat', beruf: 'Oberbeleuchter', staerke: 4, gage: 1300, eigen: 'Bringt seinen eigenen Generator. Er heißt Brummi.' },
      { id: 'noir', stufe: 4, name: 'Noir-Norbert', beruf: 'Oberbeleuchter', staerke: 5, gage: 2300, ruf: 165, eigen: 'Kann ein Gesicht in genau einem Lichtstreifen zeigen. Nur einen.' },
      { id: 'pia', stufe: 4, name: 'Pia Polfilter', beruf: 'Beleuchterin', staerke: 3, gage: 1300, eigen: 'Hat 80 Folien in 80 Farben. Benutzt Orange.' },
      { id: 'gaffer', stufe: 5, name: 'Big Gaffer Joe', beruf: 'Chef-Beleuchter', staerke: 5, gage: 3000, ruf: 215, eigen: 'Leuchtet ein Fußballstadion aus. Dreht trotzdem Teelichter.' },
      { id: 'ronja', stufe: 5, name: 'Ronja Reflektor', beruf: 'Beleuchterin', staerke: 4, gage: 2200, eigen: 'Fängt Sonnenlicht mit Styropor. Und lässt es nie wieder los.' }
    ],
    runner: [
      { id: 'flitz', stufe: 0, name: 'Flitz Fritz', beruf: 'Set-Runner', staerke: 3, gage: 230, eigen: 'Hat Rollschuhe an. Immer. Auch auf der Treppe.' },
      { id: 'ayse', stufe: 1, name: 'Ayse Alles', beruf: 'Set-Runnerin', staerke: 4, gage: 450, eigen: 'Besorgt alles. Auch Dinge, die es nicht gibt.' },
      { id: 'karl', stufe: 1, name: 'Karl Kofferraum', beruf: 'Fahrer', staerke: 2, gage: 280, eigen: 'Sein Kombi fasst ein ganzes Set. Und einen Hund.' },
      { id: 'roadie', stufe: 2, name: 'Roadie Ralf', beruf: 'Roadie', staerke: 4, gage: 650, laune: 3, eigen: 'Trägt Verstärker wie Brötchentüten. Stimmung +3.' },
      { id: 'lea', stufe: 2, name: 'Lea Lauf', beruf: 'Set-Runnerin', staerke: 3, gage: 500, eigen: 'Joggt zum Bäcker. Und zurück. Vor dem Frühstück.' },
      { id: 'bauer', stufe: 3, name: 'Bauer Jupp', beruf: 'Ortskundiger', staerke: 4, gage: 680, eigen: 'Kennt jeden Feldweg. Jeder Feldweg kennt ihn.' },
      { id: 'tim', stufe: 3, name: 'Tim Traktor', beruf: 'Set-Runner', staerke: 2, gage: 400, eigen: 'Fährt nur Traktor. Auch zum Supermarkt.' },
      { id: 'agnes', stufe: 4, name: 'Agnes Aufnahme', beruf: '2. Aufnahmeleit.', staerke: 5, gage: 1100, ruf: 165, eigen: 'Hat drei Funkgeräte. An jedem Ohr eins.' },
      { id: 'marco', stufe: 4, name: 'Marco Mappe', beruf: 'Set-Runner', staerke: 3, gage: 700, eigen: 'Hat für jeden Drehtag eine Mappe. Die Mappe hat eine Mappe.' },
      { id: 'pb', stufe: 5, name: 'P.A. Bianca', beruf: 'Assistentin', staerke: 5, gage: 1500, ruf: 215, eigen: 'Hat schon für Stars Kaffee geholt, deren Namen geheim sind.' },
      { id: 'dennis', stufe: 5, name: 'Dennis Durchgang', beruf: 'Set-Runner', staerke: 4, gage: 1000, eigen: 'Sperrt ganze Straßen mit einem Lächeln ab.' }
    ]
  };
  for (var r in neu) DS.CREW[r] = DS.CREW[r].concat(neu[r]);
  // 0.11.4: eine weitere Person je Stufe und Rolle, fuer mehr Abwechslung im Angebot
  var mehr = {
    regie: [
      { id: 'paula', stufe: 0, name: 'Paula Probe', beruf: 'Regisseurin', staerke: 2, gage: 400, tempo: 1.0, eigen: 'Probt jede Szene zwölfmal. Dreht sie dann einmal.' },
      { id: 'tarik', stufe: 1, name: 'Tarik Take', beruf: 'Regisseur', staerke: 3, gage: 1000, tempo: 1.1, eigen: 'Ruft „Action!“ so laut, dass die Nachbarn mitspielen.' },
      { id: 'lola', stufe: 2, name: 'Lola Loop', beruf: 'Video-Regie', staerke: 4, gage: 1400, tempo: 1.1, eigen: 'Dreht alles rückwärts. Sieht vorwärts trotzdem gut aus.' },
      { id: 'erwin', stufe: 3, name: 'Erwin Ernst', beruf: 'TV-Regisseur', staerke: 3, gage: 1200, tempo: 0.95, qual: 1, eigen: 'Lacht nie. Hat einmal gelächelt. Das war 1998.' },
      { id: 'bea', stufe: 4, name: 'Bea Blockbuster', beruf: 'Regisseurin', staerke: 4, gage: 2200, tempo: 1.2, laune: 3, eigen: 'Will überall eine Explosion. Kompromiss: Konfetti. Stimmung +3.' },
      { id: 'franz', stufe: 5, name: 'Franz Fellner', beruf: 'Kino-Regisseur', staerke: 4, gage: 3000, tempo: 1.1, qual: 1, eigen: 'Nennt jeden Kaffee „eine Hommage“.' }
    ],
    kamera: [
      { id: 'gabi', stufe: 0, name: 'Gabi Gegenlicht', beruf: 'Kamerafrau', staerke: 2, gage: 420, laune: 3, eigen: 'Filmt am liebsten direkt in die Sonne. Strahlt mit. Stimmung +3.' },
      { id: 'jan', stufe: 1, name: 'Jan Schwenk', beruf: 'Kameramann', staerke: 3, gage: 850, eigen: 'Schwenkt so elegant, dass die Möbel ihm nachschauen.' },
      { id: 'nele', stufe: 2, name: 'Nele Neon', beruf: 'Kamerafrau', staerke: 4, gage: 1300, eigen: 'Hat Leuchtstreifen an der Kamera. Und an den Schuhen.' },
      { id: 'hubert', stufe: 3, name: 'Hubert Hochsitz', beruf: 'Tierfilmer', staerke: 4, gage: 1200, laune: -3, eigen: 'Baut sich überall einen Hochsitz. Auch im Büro. Stimmung -3.' },
      { id: 'svea', stufe: 4, name: 'Svea Slowmo', beruf: 'Kamerafrau', staerke: 4, gage: 1650, laune: -3, eigen: 'Filmt so langsam, dass ein Niesen zehn Minuten dauert. Stimmung -3.' },
      { id: 'kofi', stufe: 5, name: 'Kofi Kinoformat', beruf: 'Kino-Kameramann', staerke: 4, gage: 2550, laune: 3, eigen: 'Rahmt alles mit den Fingern ein. Auch das Essen. Stimmung +3.' }
    ],
    ton: [
      { id: 'hanne', stufe: 0, name: 'Hanne Hall', beruf: 'Tonfrau', staerke: 2, gage: 260, laune: -2, eigen: 'Klatscht in jedem Raum einmal. Zum Messen, sagt sie. Stimmung -2.' },
      { id: 'ali', stufe: 1, name: 'Ali Atmo', beruf: 'Tonmann', staerke: 3, gage: 650, eigen: 'Hat 300 Stunden Kühlschrankbrummen. Alle verschieden.' },
      { id: 'jojo', stufe: 2, name: 'Jojo Jingle', beruf: 'Tonfrau', staerke: 3, gage: 880, laune: 3, eigen: 'Summt beim Angeln Werbemelodien. Leise. Meistens. Stimmung +3.' },
      { id: 'wolf', stufe: 3, name: 'Wolf Windschutz', beruf: 'Tonmeister', staerke: 4, gage: 1300, eigen: 'Hat für jedes Mikro ein Fell. Die Fellchen haben Namen.' },
      { id: 'ruth', stufe: 4, name: 'Ruth Rauschfrei', beruf: 'Tonmeisterin', staerke: 4, gage: 1400, laune: -3, eigen: 'Hört ein Handy auf lautlos. Durch zwei Wände. Stimmung -3.' },
      { id: 'leon', stufe: 5, name: 'Leon Lautlos', beruf: 'Tonmann', staerke: 3, gage: 1500, eigen: 'Bewegt sich so leise, dass man ihn vergisst. Fast.' }
    ],
    licht: [
      { id: 'mona', stufe: 0, name: 'Mona Mondschein', beruf: 'Beleuchterin', staerke: 2, gage: 380, laune: 2, eigen: 'Macht aus jeder Lampe einen Mond. Auch tagsüber. Stimmung +2.' },
      { id: 'ole', stufe: 1, name: 'Ole Ohm', beruf: 'Beleuchter', staerke: 3, gage: 650, eigen: 'Rechnet Strom im Kopf aus. Die Sicherung rechnet anders.' },
      { id: 'disco', stufe: 2, name: 'Disco-Dörte', beruf: 'Lichtdesignerin', staerke: 4, gage: 1200, eigen: 'Hat eine Spiegelkugel im Kofferraum. Für Notfälle.' },
      { id: 'gerd', stufe: 3, name: 'Gerd Glühbirne', beruf: 'Oberbeleuchter', staerke: 3, gage: 950, eigen: 'Sammelt alte Glühbirnen. Wechselt sie nie aus.' },
      { id: 'jule', stufe: 4, name: 'Jule Schatten', beruf: 'Beleuchterin', staerke: 4, gage: 1600, eigen: 'Baut Schatten wie andere Sandburgen.' },
      { id: 'amadou', stufe: 5, name: 'Amadou Ampere', beruf: 'Chef-Beleuchter', staerke: 4, gage: 2400, laune: 3, eigen: 'Trägt sein Lichtmessgerät wie eine Medaille. Stimmung +3.' }
    ],
    runner: [
      { id: 'nils', stufe: 0, name: 'Nils Nebenbei', beruf: 'Praktikant', staerke: 2, gage: 200, eigen: 'Macht alles nebenbei. Auch das, was er gerade macht.' },
      { id: 'frieda', stufe: 1, name: 'Frieda Fix', beruf: 'Set-Runnerin', staerke: 3, gage: 380, eigen: 'Repariert alles mit Gaffa. Auch schlechte Laune.' },
      { id: 'bruno', stufe: 2, name: 'Bruno Bulli', beruf: 'Fahrer', staerke: 3, gage: 600, laune: 3, eigen: 'Fährt einen Bulli mit Blumen drauf. Immer pünktlich. Stimmung +3.' },
      { id: 'hilde', stufe: 3, name: 'Hilde Hofladen', beruf: 'Set-Runnerin', staerke: 3, gage: 520, eigen: 'Bringt jeden Morgen frische Eier mit. Woher, sagt sie nicht.' },
      { id: 'raffi', stufe: 4, name: 'Raffi Rapid', beruf: 'Set-Runner', staerke: 4, gage: 900, eigen: 'Kennt jede Abkürzung. Auch durch Gebäude.' },
      { id: 'cleo', stufe: 5, name: 'Cleo Concierge', beruf: 'Assistentin', staerke: 4, gage: 1200, laune: 3, eigen: 'Bucht Hotel, Heli und Hundesitter. Gleichzeitig. Stimmung +3.' }
    ]
  };
  for (var r2 in mehr) DS.CREW[r2] = DS.CREW[r2].concat(mehr[r2]);
})();

// Angebot je Auftrag: 3 Leute pro Rolle. Eigene Stufe zuerst, ein Veteran aus frueheren Stufen,
// wer beim letzten Auftrag dabei war, ist oft schon woanders gebucht (Rotation).
DS.crewAngebot = function (kunde, letzte) {
  var st = DS.kundeStufe(kunde), ang = {};
  letzte = letzte || {};
  DS.ROLLEN.forEach(function (r) {
    var alle = DS.CREW[r.id];
    var eigen = alle.filter(function (c) { return (c.stufe || 0) === st; });
    var alt = alle.filter(function (c) { return (c.stufe || 0) < st; });
    function belegt(c) { return letzte[r.id] === c.id && Math.random() < 0.65; }
    var wahl = DS.shuffle(eigen.filter(function (c) { return !belegt(c); }));
    if (st === 0) wahl = DS.shuffle(alle.filter(function (c) { return !c.stufe && !belegt(c); }));
    // Balance: die/der Staerkste der Stufe ist immer im Angebot, der Rest wechselt
    var top = wahl.reduce(function (m, c) { return !m || c.staerke > m.staerke ? c : m; }, null);
    if (top && (st > 0 || Math.random() < 0.5)) wahl = [top].concat(wahl.filter(function (c) { return c !== top; }));
    var veteran = DS.shuffle(alt.filter(function (c) { return !belegt(c) && c.staerke >= 3; }))[0];
    var liste = wahl.slice(0, st === 0 ? 3 : 2);
    if (veteran && liste.length < 3) liste.push(veteran);
    // auffuellen, falls zu wenige frei sind
    DS.shuffle(alle.slice()).forEach(function (c) { if (liste.length < 3 && liste.indexOf(c) < 0 && (c.stufe || 0) <= st) liste.push(c); });
    // mindestens eine bezahlbare Person (ohne Ruf-Sperre)
    if (!liste.some(function (c) { return !c.ruf; })) {
      var frei = alle.filter(function (c) { return !c.ruf && (c.stufe || 0) <= st && liste.indexOf(c) < 0; })[0];
      if (frei) liste[liste.length - 1] = frei;
    }
    // Abwechslung: nie drei mit gleichen Sternen, sonst gibt es nichts abzuwaegen
    if (liste.length === 3 && liste.every(function (c) { return c.staerke === liste[0].staerke; })) {
      var anders = DS.shuffle(alle.filter(function (c) { return (c.stufe || 0) <= st && liste.indexOf(c) < 0 && c.staerke !== liste[0].staerke && !c.ruf; }))
        .sort(function (a, b) { return ((b.stufe || 0) === st) - ((a.stufe || 0) === st); })[0]; // eigene Stufe bevorzugt
      if (anders) liste[2] = anders;
    }
    liste.sort(function (a, b) { return a.gage - b.gage; });
    ang[r.id] = liste.map(function (c) { return c.id; });
  });
  return ang;
};

// Naechster Auftrag: Kunden der hoechsten erreichten Stufe im Wechsel
DS.naechsterKunde = function (s) {
  var st = s.stufe || 0, liste = [];
  DS.KUNDEN.forEach(function (k, i) { if (DS.kundeStufe(k) === st) liste.push(i); });
  s.zaehler = s.zaehler || {};
  var n = s.zaehler[st] || 0;
  return liste[n % liste.length];
};

// ---------- Ereignisse: nur zum Imagefilm im Buero passend ----------
(function () {
  var nurFirma = ['stau', 'dsgvo', 'rolex', 'kegel', 'hase', 'hund', 'parkplatz', 'text', 'putzen', 'vertraulich', 'influencer', 'katze', 'yoga',
    'geburtstag', 'zauber', 'saugroboter', 'ballons', 'winker', 'obst', 'koch_dj', 'zwerge', 'betriebsrat', 'feueruebung', 'pappaufsteller', 'helium',
    'einmal_take', 'statist_profi', 'catering_mitarbeiter', 'chef_express', 'kapelle', 'hausmeister', 'aufzug', 'gute_seite'];
  DS.EVENTS.forEach(function (e) { if (nurFirma.indexOf(e.id) >= 0 && !e.art) e.art = ['imagefilm']; });
  var auchWerbung = ['aenderung', 'tauben', 'hase', 'parkplatz', 'zwerge'];
  DS.EVENTS.forEach(function (e) { if (auchWerbung.indexOf(e.id) >= 0) e.art = ['imagefilm', 'werbespot']; });
})();

// ---------- Ereignisse je Drehart ----------
DS.EVENTS = DS.EVENTS.concat([
  // --- Werbespot ---
  { id: 'ws_eis', art: ['werbespot'], typ: 'real', an: 'licht', titel: 'Das Eis schmilzt',
    text: 'Das Produkt-Eis schmilzt unter den Lampen schneller, als die Agentur „Moment noch“ sagen kann.',
    opt: [
      { t: 'Kartoffelpüree als Eis', spar: 10, kunde: -2, info: 'Sieht aus wie Eis. Schmeckt nach Abendessen. Klassischer Werbetrick.' },
      { t: 'Neues Eis, Lampen aus', zeit: 15, geld: -40, skill: 'licht', info: 'Kaltes Licht, kaltes Eis. Perfekt.' },
      { t: 'Schmelzen als „Sommergefühl“ verkaufen', risiko: { p: 0.5, gut: { kunde: 6, info: 'Die Agentur liebt es. „Authentisch!“' }, schlecht: { kunde: -8, info: 'Es sieht aus wie Suppe.' } } }
    ], ignor: { zeit: 15, qual: -1, info: 'Das Eis ist jetzt ein See.' } },
  { id: 'ws_etikett', art: ['werbespot'], typ: 'real', an: 'kamera', titel: 'Etikett schief',
    text: 'Im Packshot ist das Etikett zwei Millimeter schief. Die Agentur sieht es sofort. Der Rest der Welt nie.',
    opt: [
      { t: 'Neue Packung, neues Licht', zeit: 15, skill: 'kamera', info: 'Gerade wie ein Lineal.' },
      { t: 'Kamera leicht kippen', spar: 5, qual: -1, info: 'Jetzt ist die Welt schief. Das Etikett gerade.' },
      { t: '„Das retuschieren wir“', geld: -150, info: 'Die Postproduktion schickt eine Rechnung und einen Seufzer.' }
    ], ignor: { kunde: -6, info: 'Die Agentur zeigt es jedem. Mit Lineal.' } },
  { id: 'ws_kind', art: ['werbespot'], typ: 'skurril', an: 'darst', titel: 'Das Werbekind',
    text: 'Das Werbekind soll „Mmmh, lecker!“ sagen. Es sagt „Bäh“. Dann „Nein“. Dann „Ich will nach Hause“.',
    opt: [
      { t: 'Gummibärchen-Bestechung', geld: -15, zeit: 5, info: '„Mmmh, lecker!“ Gemeint sind die Gummibärchen. Egal.' },
      { t: 'Ton nimmt nur das „Mmmh“', zeit: 8, skill: 'ton', info: 'Aus „Mmmh, ich will nach Hause“ wird „Mmmh“.' },
      { t: 'Kind darf mal Regie führen', spar: 0, stimm: 8, zeit: 15, info: 'Es ruft „Action!“ wie ein Profi. Dann klappt alles.' }
    ], ignor: { zeit: 15, info: 'Das Kind weint. Die Mutter auch.' } },
  { id: 'ws_agentur', art: ['werbespot'], typ: 'real', an: 'kunde', titel: 'Agentur-Meeting',
    text: 'Die Agentur möchte „kurz“ den ganzen Spot nochmal neu denken. Es kommen fünf Leute in Sneakers.',
    opt: [
      { t: 'Meeting auf 10 Minuten deckeln', zeit: 10, skill: 'regie', info: 'Nach 10 Minuten: Alles bleibt, nur „frischer“.' },
      { t: 'Die beste Idee sofort drehen', spar: 10, kunde: 6, qual: -1, info: 'Ein Take, alle glücklich. Fast.' },
      { t: 'Kaffee hinstellen und weiterdrehen', geld: -30, stimm: 2, info: 'Sie diskutieren. Ihr dreht. Win-win.' }
    ], ignor: { zeit: 25, info: 'Das Meeting dauert. Und dauert.' } },
  { id: 'ws_kunde_probe', art: ['werbespot'], typ: 'skurril', an: 'runner', titel: 'Kunden im Bild',
    text: 'Echte Supermarktkunden laufen durchs Bild und kaufen ausgerechnet die Konkurrenzmarke. Groß. Gut sichtbar.',
    opt: [
      { t: 'Gratis-Produkt anbieten', geld: -50, spar: 5, info: 'Sie tauschen. Und lächeln in die Kamera.' },
      { t: 'Gang sperren', zeit: 10, skill: 'runner', info: 'Der Gang ist zu. Die Kunden beschweren sich bei der Filiale.' },
      { t: 'Als „echte Werbung“ lassen', kunde: -10, stimm: 4, info: 'Sehr echt. Sehr ungünstig.' }
    ], ignor: { kunde: -8, info: 'Die Konkurrenzmarke ist jetzt im Spot.' } },
  { id: 'ws_food', art: ['werbespot'], typ: 'skurril', an: 'licht', titel: 'Food-Stylistin',
    text: 'Die Food-Stylistin klebt jede Cornflake einzeln mit Pinzette. Sie ist bei Flake 47 von 300.',
    opt: [
      { t: 'Ganze Schüssel mit Kleber', spar: 15, qual: -1, info: 'Ein Block aus Flakes. Von vorne okay.' },
      { t: 'Crew hilft mit Pinzetten', zeit: 10, stimm: -3, info: 'Zehn Leute, zehn Pinzetten, viel Schweigen.' },
      { t: 'Nur die vordere Reihe', zeit: 5, skill: 'kamera', info: 'Hinten unscharf, vorne perfekt. Kameratrick.' }
    ], ignor: { zeit: 25, info: 'Flake 300 klebt um 16 Uhr.' } },
  { id: 'ws_jingle', art: ['werbespot'], typ: 'skurril', an: 'ton', titel: 'Der Jingle',
    text: 'Der Kunde summt den neuen Jingle vor. Er summt ihn seit einer Stunde. Alle summen jetzt mit. Auch beim Take.',
    opt: [
      { t: 'Summ-Verbot am Set', stimm: -4, info: 'Stille. Innerlich summen alle weiter.' },
      { t: 'Crew summt im Spot mit', spar: 10, kunde: 6, info: 'Spart den Chor! Der Kunde weint vor Glück.' },
      { t: 'Ohrstöpsel verteilen', geld: -20, zeit: 3, info: 'Endlich Ruhe. Bis zur Pause.' }
    ], ignor: { qual: -1, info: 'Im Ton summt es leise. Überall.' } },
  { id: 'ws_regal', art: ['werbespot'], typ: 'real', an: 'runner', titel: 'Regal leer',
    text: 'Das Produktregal ist leer gekauft. Ausgerechnet heute ist Aktionstag.',
    opt: [
      { t: 'Runner fährt zur nächsten Filiale', zeit: 20, skill: 'runner', info: 'Er kommt mit vier Kartons und einem Strafzettel.' },
      { t: 'Nur die vordere Reihe füllen', spar: 5, info: 'Von vorne voll, von hinten Hoffnung.' },
      { t: 'Leeres Regal: „So beliebt!“', risiko: { p: 0.5, gut: { kunde: 10, info: 'Genialer Werbeslogan geboren.' }, schlecht: { kunde: -8, info: 'Der Kunde findet das nicht witzig.' } } }
    ], ignor: { qual: -1, info: 'Das Regal bleibt halb leer.' } },
  // --- Musikvideo ---
  { id: 'mv_playback', art: ['musikvideo'], typ: 'real', an: 'ton', titel: 'Playback hängt',
    text: 'Die Playback-Box spielt den Song in doppelter Geschwindigkeit. Die Band versucht mitzuhalten.',
    opt: [
      { t: 'Ton tauscht das Kabel', zeit: 8, skill: 'ton', info: 'Normales Tempo. Die Band ist erschöpft.' },
      { t: 'Schnelle Version drehen, später verlangsamen', spar: 10, qual: 1, info: 'Zeitlupen-Look gratis. Sehr Musikvideo.' },
      { t: 'Live singen lassen', risiko: { p: 0.4, gut: { kunde: 10, info: 'Gänsehaut! Der Sänger kann ja singen!' }, schlecht: { kunde: -8, info: 'Er kann nicht singen.' } } }
    ], ignor: { zeit: 15, info: 'Alle tanzen in Chipmunk-Tempo.' } },
  { id: 'mv_nebel', art: ['musikvideo'], typ: 'skurril', an: 'licht', titel: 'Zu viel Nebel',
    text: 'Die Nebelmaschine hat sich verselbstständigt. Man sieht die Band nicht mehr. Man hört sie nur husten.',
    opt: [
      { t: 'Türen auf, Durchzug', zeit: 10, info: 'Der Nebel zieht in den Hinterhof. Die Nachbarn rufen die Feuerwehr.' },
      { t: 'Silhouetten-Look draus machen', spar: 10, qual: 1, skill: 'licht', info: 'Gegenlicht! Mystische Schatten! Kunst!' },
      { t: 'Weiterdrehen im Blindflug', qual: -2, stimm: 3, info: 'Man sieht nichts. Aber es fühlt sich gut an.' }
    ], ignor: { zeit: 15, qual: -1, info: 'Nebel bis zum Abend.' } },
  { id: 'mv_haare', art: ['musikvideo'], typ: 'skurril', an: 'chef', titel: 'Haarspray-Notstand',
    text: 'Das Haarspray ist alle. Die Frisur des Sängers fällt in sich zusammen wie ein Pudding.',
    opt: [
      { t: 'Runner holt Spray', zeit: 12, skill: 'runner', info: 'Drei Dosen. Die Frisur steht. Für immer.' },
      { t: 'Mit Zuckerwasser stylen', spar: 5, stimm: -2, info: 'Hält bombig. Wespen lieben es.' },
      { t: 'Mütze auf', kunde: -6, info: 'Der Sänger sieht aus wie ein Gartenzwerg. Er weiß es.' }
    ], ignor: { kunde: -6, info: 'Platte Frisur im ganzen Video.' } },
  { id: 'mv_fans', art: ['musikvideo'], typ: 'skurril', an: 'runner', titel: 'Fans am Zaun',
    text: '200 Fans haben vom Dreh erfahren und stehen vor der Halle. Sie wollen rein. Sehr laut.',
    opt: [
      { t: 'Als Statisten reinlassen', spar: 15, stimm: -3, risiko: { p: 0.6, gut: { kunde: 10, info: 'Echte Fans! Echte Ekstase!' }, schlecht: { zeit: 20, info: 'Ein Fan klaut das Mikro.' } } },
      { t: 'Autogrammstunde in der Pause versprechen', zeit: 5, kunde: 4, info: 'Sie warten. Brav. Mit Plakaten.' },
      { t: 'Hintertür abschließen', stimm: -2, info: 'Draußen wird weiter gesungen. Falsch.' }
    ], ignor: { qual: -1, info: 'Fans singen in jeden Take.' } },
  { id: 'mv_strobo', art: ['musikvideo'], typ: 'real', an: 'licht', titel: 'Stroboskop',
    text: 'Das Stroboskop flackert so schnell, dass die Kamera nur noch jedes dritte Bild sieht. Der Bassist wird seekrank.',
    opt: [
      { t: 'Frequenz anpassen', zeit: 10, skill: 'licht', info: 'Synchron. Der Bassist auch.' },
      { t: 'Strobo aus, Discokugel an', spar: 5, info: 'Retro-Glitzer. Alle sind sofort in 1979.' },
      { t: 'Flackern als Effekt behalten', qual: -1, kunde: 3, info: '„Experimentell“, sagt der Manager.' }
    ], ignor: { qual: -1, info: 'Ein flimmerndes Video. Warnhinweis nötig.' } },
  { id: 'mv_choreo', art: ['musikvideo'], typ: 'skurril', an: 'darst', titel: 'Choreo vergessen',
    text: 'Die Tänzer haben die Choreo vergessen. Alle. Gleichzeitig. Sie improvisieren den Ententanz.',
    opt: [
      { t: 'Ententanz drehen', spar: 10, kunde: -4, stimm: 8, info: 'Wird viral. Leider wegen der Ente.' },
      { t: '15 Minuten proben', zeit: 15, skill: 'regie', info: 'Sitzt. Fast.' },
      { t: 'Nur Nahaufnahmen von Füßen', zeit: 5, skill: 'kamera', info: 'Füße sind künstlerisch. Und können nichts falsch machen.' }
    ], ignor: { qual: -1, info: 'Jeder tanzt etwas anderes.' } },
  { id: 'mv_gage', art: ['musikvideo'], typ: 'skurril', an: 'kunde', titel: 'Die Goldkette',
    text: 'Die geliehene Goldkette muss um 15 Uhr zurück zum Juwelier. Sie ist bereits leicht verbogen.',
    opt: [
      { t: 'Alle Szenen mit Kette vorziehen', zeit: 10, skill: 'regie', info: 'Die Kette glänzt in jeder Szene. Danach geht sie heim.' },
      { t: 'Kette aus Alufolie basteln', spar: 5, geld: 80, qual: -1, info: 'Spart die Leihgebühr. Glänzt fast echt.' },
      { t: 'Länger leihen', geld: -300, info: 'Der Juwelier lächelt sehr breit.' }
    ], ignor: { kunde: -6, info: 'Die Kette ist weg. Mitten im Refrain.' } },
  { id: 'mv_nachbar', art: ['musikvideo'], typ: 'real', an: 'runner', titel: 'Nachbar beschwert sich',
    text: 'Ein Nachbar steht im Bademantel in der Tür. Es ist zu laut. Es ist ein Musikvideo. Er versteht es nicht.',
    opt: [
      { t: 'Er bekommt einen Cameo-Auftritt', zeit: 5, kunde: 4, info: 'Er tanzt im Bademantel. Kult.' },
      { t: 'Leiser drehen, Ton später', spar: 5, qual: -1, info: 'Alle tanzen zu Kopfhörermusik. Wirkt komisch.' },
      { t: 'Konzertkarten schenken', geld: -60, info: 'Er geht. Er kommt zum Konzert. Mit Bademantel.' }
    ], ignor: { zeit: 15, info: 'Er ruft die Polizei. Die Polizei findet das Video gut.' } },
  // --- TV-Sendung ---
  { id: 'dk_kuh', art: ['doku'], typ: 'skurril', an: 'kamera', titel: 'Die Kuh will nicht',
    text: 'Die Hauptkuh Berta dreht der Kamera konsequent den Hintern zu. Seit einer Stunde.',
    opt: [
      { t: 'Kamera einfach umstellen', zeit: 10, skill: 'kamera', info: 'Berta dreht sich mit. Sie hat ein Gespür.' },
      { t: 'Mit Äpfeln locken', geld: -5, spar: 0, zeit: 5, info: 'Berta liebt Äpfel. Berta liebt jetzt dich.' },
      { t: 'Die andere Kuh nehmen', spar: 10, kunde: -4, info: 'Die Redaktion merkt es nicht. Berta schon.' }
    ], ignor: { qual: -1, info: 'Die ganze Szene: ein Kuhhintern.' } },
  { id: 'dk_echt', art: ['doku'], typ: 'real', an: 'kunde', titel: '„Bitte nochmal echt“',
    text: 'Die Redakteurin möchte, dass die Bäuerin den echten, spontanen Moment „nochmal genauso“ spielt.',
    opt: [
      { t: 'Nachstellen', zeit: 10, qual: -1, kunde: 4, info: 'Echt nachgespielt. Fernsehen eben.' },
      { t: 'Auf den nächsten echten Moment warten', zeit: 20, qual: 1, info: 'Er kommt. Mit Kuh. Besser als vorher.' },
      { t: 'Den ersten Take nehmen, er war gut', spar: 10, info: 'War er. Mut wird belohnt.' }
    ], ignor: { zeit: 10, info: 'Die Bäuerin spielt sich selbst. Schlecht.' } },
  { id: 'dk_matsch', art: ['doku'], typ: 'real', an: 'runner', titel: 'Matsch',
    text: 'Der Van ist im Matsch eingesunken. Bis zur Achse. Der Traktor ist auch im Matsch. Bis zum Dach.',
    opt: [
      { t: 'Bauer zieht mit dem anderen Traktor', zeit: 15, info: 'Drei Traktoren später: frei.' },
      { t: 'Alles zu Fuß tragen', zeit: 10, stimm: -5, info: 'Die Crew ist jetzt sehr erdverbunden.' },
      { t: 'Einsinken filmen: „Landleben!“', spar: 5, kunde: 6, info: 'Beste Szene der Sendung. Wirklich.' }
    ], ignor: { zeit: 20, info: 'Der Van steckt bis 17 Uhr.' } },
  { id: 'dk_hahn', art: ['doku'], typ: 'skurril', an: 'ton', titel: 'Der Hahn',
    text: 'Der Hahn kräht. Nicht morgens. Immer. Genau dann, wenn jemand spricht.',
    opt: [
      { t: 'Hahn in den Stall sperren', zeit: 8, skill: 'runner', info: 'Er kräht jetzt gedämpft. Beleidigt.' },
      { t: 'Hahn als Running Gag', spar: 5, kunde: 6, info: 'Die Redaktion liebt den Hahn. Er bekommt eine eigene Folge.' },
      { t: 'Ton filtert', zeit: 10, skill: 'ton', info: 'Kein Hahn. Nur noch ein leises „Kikeri“.' }
    ], ignor: { qual: -1, info: 'Jeder Satz endet mit „Kikeriki“.' } },
  { id: 'dk_gummi', art: ['doku'], typ: 'skurril', an: 'chef', titel: 'Gummistiefel',
    text: 'Die Redaktion hat der Crew Designer-Gummistiefel geschickt. Weiß. Für einen Bauernhof.',
    opt: [
      { t: 'Trotzdem anziehen', stimm: -4, kunde: 3, info: 'Sie sind nach drei Minuten nicht mehr weiß.' },
      { t: 'Beim Bauern ausleihen', geld: -20, stimm: 3, info: 'Echte Stiefel, echte Löcher, echte Wärme.' },
      { t: 'Stiefel verkaufen', geld: 150, kunde: -5, info: 'Ein Landwirt aus dem Nachbardorf zahlt bar. Für die Frau.' }
    ], ignor: { stimm: -3, info: 'Nasse Socken. Überall.' } },
  { id: 'dk_wetter', art: ['doku'], typ: 'real', an: 'licht', titel: 'Wolkenlücke',
    text: 'Eine einzige Wolkenlücke. Perfektes Abendlicht über der Weide. Für ungefähr 12 Minuten.',
    opt: [
      { t: 'Alles stehen lassen, sofort raus', spar: 15, qual: 1, stimm: -2, info: 'Magisches Licht. Die beste Einstellung des Tages.' },
      { t: 'Mit Lampen nachbauen', zeit: 10, skill: 'licht', info: 'Fast so schön. Fast.' },
      { t: 'Weiter wie geplant', info: 'Die Wolke schließt sich. Ohne Groll.' }
    ], ignor: { info: 'Die Lücke ist weg.' } },
  { id: 'dk_ferkel', art: ['doku'], typ: 'skurril', an: 'runner', titel: 'Ferkel-Ausbruch',
    text: 'Zwölf Ferkel sind ausgebrochen und rennen durchs Set. Eins trägt das Kamerakabel.',
    opt: [
      { t: 'Alle zusammen einfangen', zeit: 15, stimm: 6, info: 'Die lustigste Viertelstunde des Jahres.' },
      { t: 'Ferkeljagd mitfilmen', spar: 5, kunde: 8, info: 'Die Redaktion macht daraus den Trailer.' },
      { t: 'Bauer pfeift einmal', zeit: 3, info: 'Alle Ferkel kommen sofort zurück. Die Crew ist beeindruckt.' }
    ], ignor: { zeit: 15, info: 'Ferkel im Bild. In jeder Szene.' } },
  { id: 'dk_trecker', art: ['doku'], typ: 'real', an: 'ton', titel: 'Erntezeit',
    text: 'Der Nachbar erntet. Mit drei Mähdreschern. Direkt neben dem Interview.',
    opt: [
      { t: 'Interview in den Stall verlegen', zeit: 10, skill: 'regie', info: 'Ruhig. Bis auf die Kühe.' },
      { t: 'Mähdrescher als Hintergrund', spar: 5, qual: -1, kunde: 4, info: 'Sehr echt. Sehr laut.' },
      { t: 'Nachbarn bitten', zeit: 5, geld: -40, skill: 'runner', info: 'Er macht Pause. Für eine Kiste Bier.' }
    ], ignor: { qual: -1, info: 'Man versteht nur Mähdrescher.' } },
  // --- Serie ---
  { id: 'se_text', art: ['serie'], typ: 'real', an: 'chef', titel: 'Neue Drehbuchseiten',
    text: 'Die Autoren schicken neue Seiten. Für die Szene, die ihr gerade dreht. Der Mörder ist jetzt jemand anderes.',
    opt: [
      { t: 'Kurz neu proben', zeit: 15, skill: 'regie', info: 'Neuer Mörder, alte Kulisse. Passt.' },
      { t: 'Alte Version drehen, neue später', spar: 5, kunde: -6, info: 'Jetzt gibt es zwei Mörder. Staffel 2!' },
      { t: 'Text vom Teleprompter', zeit: 5, qual: -1, info: 'Alle lesen ab. Man sieht es an den Augen.' }
    ], ignor: { zeit: 20, info: 'Chaos im Revier. Niemand weiß, wer es war.' } },
  { id: 'se_continuity', art: ['serie'], typ: 'real', an: 'darst', titel: 'Anschlussfehler',
    text: 'Im letzten Take hatte die Kommissarin den Kaffee in der linken Hand. Jetzt in der rechten. Das Skript-Girl schreit.',
    opt: [
      { t: 'Nochmal mit links', zeit: 8, skill: 'regie', info: 'Links. Alles gut. Das Skript-Girl atmet.' },
      { t: '„Merkt keiner“', spar: 5, risiko: { p: 0.5, gut: { info: 'Merkt wirklich keiner.' }, schlecht: { kunde: -8, info: 'Ein Fanforum merkt es sofort.' } } },
      { t: 'Kaffee ganz weglassen', zeit: 3, qual: -1, info: 'Die Kommissarin ohne Kaffee wirkt unglaubwürdig.' }
    ], ignor: { kunde: -5, info: 'Ein Fehler für die Pannenshow.' } },
  { id: 'se_star', art: ['serie'], typ: 'skurril', an: 'chef', titel: 'Star-Allüren',
    text: 'Der Star will einen größeren Wohnwagen. Und Mineralwasser aus den Alpen. Und dass alle ihn „Maestro“ nennen.',
    opt: [
      { t: 'Alle sagen „Maestro“', stimm: -6, spar: 5, info: 'Er spielt jetzt brillant. Und schnell.' },
      { t: 'Alpenwasser besorgen', geld: -120, zeit: 10, skill: 'runner', info: 'Leitungswasser mit Alpen-Etikett. Er schmeckt den Unterschied nicht.' },
      { t: 'Klare Ansage', risiko: { p: 0.5, gut: { stimm: 6, info: 'Er lacht. Er war nur müde.' }, schlecht: { kunde: -10, zeit: 15, info: 'Er schließt sich im Wohnwagen ein.' } } }
    ], ignor: { zeit: 20, info: 'Der Maestro streikt.' } },
  { id: 'se_komparse', art: ['serie'], typ: 'skurril', an: 'kunde', titel: 'Komparse glotzt in Kamera',
    text: 'Ein Komparse schaut in jedem Take direkt in die Kamera. Und winkt. Er heißt Klaus und will entdeckt werden.',
    opt: [
      { t: 'Klaus bekommt einen Satz', zeit: 5, kunde: 3, info: '„Guten Tag.“ Klaus weint vor Glück.' },
      { t: 'Klaus in den Hintergrund setzen', spar: 3, zeit: 3, info: 'Hinter eine Pflanze. Er winkt durch die Blätter.' },
      { t: 'Klaus nach Hause schicken', stimm: -3, info: 'Klaus geht. Klaus kommt wieder. Als Klaus 2.' }
    ], ignor: { qual: -1, info: 'Klaus ist der Star jeder Szene.' } },
  { id: 'se_blut', art: ['serie'], typ: 'skurril', an: 'licht', titel: 'Kunstblut',
    text: 'Das Kunstblut ist aus. Die Requisite bietet Ketchup, Rote-Bete-Saft und „etwas Selbstgemachtes“ an.',
    opt: [
      { t: 'Ketchup', spar: 5, qual: -1, stimm: 3, info: 'Sieht okay aus. Riecht nach Pommes.' },
      { t: 'Kunstblut liefern lassen', geld: -90, zeit: 15, skill: 'runner', info: 'Echtes Fake-Blut. Professionell.' },
      { t: 'Die Leiche liegt auf dem Bauch', zeit: 5, skill: 'regie', info: 'Kein Blut nötig. Sehr subtil.' }
    ], ignor: { qual: -1, info: 'Das Selbstgemachte ist blau.' } },
  { id: 'se_publikum', art: ['serie'], typ: 'skurril', an: 'ton', titel: 'Lacher vom Band',
    text: 'Die Lach-Maschine ist kaputt. Sie lacht nur noch hysterisch. Auch bei der traurigen Szene.',
    opt: [
      { t: 'Crew lacht live', spar: 5, stimm: 6, info: 'Ehrliche Lacher. Manche zu ehrlich.' },
      { t: 'Ton repariert', zeit: 10, skill: 'ton', info: 'Sie lacht wieder normal. Etwas zu laut.' },
      { t: 'Hysterisch lassen', kunde: -5, info: 'Die traurige Szene ist jetzt eine Komödie.' }
    ], ignor: { kunde: -5, info: 'Lachen bei der Beerdigung.' } },
  { id: 'se_doppel', art: ['serie'], typ: 'real', an: 'darst', titel: 'Das Double',
    text: 'Das Double ist da. Es sieht dem Star null ähnlich. Es ist einen Kopf größer und hat einen Schnurrbart.',
    opt: [
      { t: 'Nur von hinten filmen', zeit: 5, skill: 'kamera', info: 'Von hinten passt es. Fast.' },
      { t: 'Star macht es selbst', spar: 10, stimm: -3, info: 'Der Star ist begeistert. Der Agent nicht.' },
      { t: 'Bart abrasieren', zeit: 10, info: 'Er weint. Sieht aber besser aus.' }
    ], ignor: { qual: -1, info: 'Im Film schrumpft der Star.' } },
  { id: 'se_sender', art: ['serie'], typ: 'real', an: 'kunde', titel: 'Der Sender ruft an',
    text: 'Der Sender will die Folge kürzer. 4 Minuten. Ab sofort. Welche Szene fliegt raus?',
    opt: [
      { t: 'Eine Szene straffen', spar: 15, qual: -1, info: 'Schneller, kürzer, zack. Sendefertig.' },
      { t: 'Verhandeln', zeit: 10, skill: 'regie', risiko: { p: 0.5, gut: { kunde: 5, info: 'Der Sender lässt alles drin.' }, schlecht: { kunde: -4, info: 'Jetzt 6 Minuten kürzer.' } } },
      { t: 'Ignorieren und schneiden lassen', kunde: -6, info: 'Der Schnitt fliegt das Beste raus.' }
    ], ignor: { kunde: -6, info: 'Der Sender kürzt selbst. Mit der Axt.' } },
  // --- Kinofilm ---
  { id: 'ki_explosion', art: ['kino'], typ: 'real', an: 'licht', titel: 'Pyrotechnik',
    text: 'Die Explosion ist für 16 Uhr geplant. Der Pyrotechniker ist jetzt schon nervös. Er hat „ein bisschen mehr“ eingepackt.',
    opt: [
      { t: 'Sicherheitsabstand verdoppeln', zeit: 10, skill: 'runner', info: 'Sicher ist sicher. Die Explosion ist trotzdem groß.' },
      { t: '„Ein bisschen mehr“ zünden', spar: 5, risiko: { p: 0.6, gut: { kunde: 12, info: 'Die größte Explosion der Filmgeschichte!' }, schlecht: { zeit: 25, geld: -500, info: 'Der Wohnwagen des Stars ist weg.' } } },
      { t: 'Explosion am Computer', geld: -400, info: 'Sieht gut aus. Riecht nach nichts.' }
    ], ignor: { zeit: 15, info: 'Feuerwehr-Kontrolle. Eine Stunde Papierkram.' } },
  { id: 'ki_greenscreen', art: ['kino'], typ: 'real', an: 'kamera', titel: 'Grünes Hemd',
    text: 'Der Star trägt vor dem Green Screen ein grünes Hemd. Auf dem Monitor schwebt jetzt nur sein Kopf.',
    opt: [
      { t: 'Hemd tauschen', zeit: 10, skill: 'runner', info: 'Blaues Hemd. Der Kopf hat wieder einen Körper.' },
      { t: 'Als „Geister-Szene“ umschreiben', spar: 10, kunde: -3, risiko: { p: 0.5, gut: { kunde: 10, info: 'Der Regisseur liebt es. Neuer Twist!' }, schlecht: { info: 'Niemand versteht es.' } } },
      { t: 'In der Post korrigieren', geld: -350, info: 'Die VFX-Firma kauft sich ein Boot.' }
    ], ignor: { qual: -1, info: 'Ein Film mit schwebendem Kopf.' } },
  { id: 'ki_pferd', art: ['kino'], typ: 'skurril', an: 'chef', titel: 'Das Filmpferd',
    text: 'Das Filmpferd Thunder hat mehr Instagram-Follower als der Hauptdarsteller. Es will nicht rückwärts gehen.',
    opt: [
      { t: 'Szene vorwärts drehen', zeit: 10, skill: 'regie', info: 'Das Drehbuch wird angepasst. Thunder ist zufrieden.' },
      { t: 'Thunder bekommt Karotten', geld: -20, zeit: 5, info: 'Thunder geht rückwärts. Und seitwärts. Für Karotten alles.' },
      { t: 'Film rückwärts abspielen', spar: 10, qual: -1, info: 'Thunder läuft vorwärts, im Film rückwärts. Der Staub fliegt komisch.' }
    ], ignor: { zeit: 20, info: 'Thunder streikt. Mit Pressemitteilung.' } },
  { id: 'ki_presse', art: ['kino'], typ: 'skurril', an: 'kunde', titel: 'Paparazzi',
    text: 'Paparazzi liegen auf dem Dach des Saloons. Einer ist durch die Decke gebrochen. Mitten in die Szene.',
    opt: [
      { t: 'Er spielt den Betrunkenen', spar: 5, kunde: 4, info: 'Er ist überzeugend. Er war es vorher schon.' },
      { t: 'Security holen', zeit: 10, geld: -100, info: 'Dach geräumt. Die Bilder sind schon online.' },
      { t: 'Exklusiv-Fotos verkaufen', geld: 400, kunde: -8, info: 'Gutes Geld. Der Produzent ist sauer.' }
    ], ignor: { kunde: -6, info: 'Set-Fotos im Internet. Spoiler!' } },
  { id: 'ki_wohnwagen', art: ['kino'], typ: 'skurril', an: 'runner', titel: 'Der Wohnwagen',
    text: 'Der Star kommt nicht aus dem Wohnwagen. Er meditiert. Die Tür ist abgeschlossen. Seit 40 Minuten.',
    opt: [
      { t: 'Gong vor der Tür', zeit: 5, info: 'Er kommt raus. Erleuchtet. Und pünktlich.' },
      { t: 'Szene mit dem Double drehen', spar: 10, kunde: -5, info: 'Das Double ist grandios. Der Star erfährt es aus der Presse.' },
      { t: 'Kekse vor die Tür legen', zeit: 10, stimm: 2, info: 'Funktioniert. Wie bei einem Waschbären.' }
    ], ignor: { zeit: 25, info: 'Meditation bis 17 Uhr.' } },
  { id: 'ki_kran', art: ['kino'], typ: 'real', an: 'kamera', titel: 'Kamerakran',
    text: 'Der Kamerakran hängt in der obersten Position fest. Mit Kamera. Und Kameramann.',
    opt: [
      { t: 'Von oben weiterdrehen', spar: 10, qual: 1, info: 'Vogelperspektive für alle Szenen. Episch!' },
      { t: 'Techniker rufen', zeit: 20, geld: -150, info: 'Der Kran ist unten. Der Kameramann auch. Grün im Gesicht.' },
      { t: 'Feuerwehrleiter', zeit: 10, skill: 'runner', info: 'Die Feuerwehr ist schnell. Und will ein Autogramm.' }
    ], ignor: { zeit: 20, info: 'Kameramann ruft „Hilfe“ im Take.' } },
  { id: 'ki_catering', art: ['kino'], typ: 'skurril', an: 'ton', titel: 'Hummer-Catering',
    text: 'Das Kino-Catering serviert Hummer. Zum Frühstück. Die Hummer sind leider noch lebendig und laufen ins Set.',
    opt: [
      { t: 'Hummer ins Meer zurück (Teich)', zeit: 10, stimm: 6, info: 'Die Crew rettet 40 Hummer. Wichtiger Tag.' },
      { t: 'Hummer bekommen eine Szene', spar: 5, kunde: 6, info: 'Außerirdische Krabben! Die Effekte sparen wir.' },
      { t: 'Normales Catering bestellen', geld: 200, stimm: -4, info: 'Hummer storniert. 200 Euro gespart. Laune im Keller.' }
    ], ignor: { qual: -1, info: 'Ein Hummer im Hintergrund jeder Szene.' } },
  { id: 'ki_budget', art: ['kino'], typ: 'real', an: 'kunde', titel: 'Budget-Alarm',
    text: 'Der Produzent hat ausgerechnet, dass jede Minute Verzögerung 1.000 Euro kostet. Er steht mit einer Stoppuhr am Set.',
    opt: [
      { t: 'Zwei Szenen zusammenlegen', spar: 15, qual: -1, kunde: 4, info: 'Die Stoppuhr ist zufrieden. Die Kunst weniger.' },
      { t: 'Ihm die Stoppuhr wegnehmen', stimm: 5, kunde: -6, info: 'Großer Applaus von der Crew.' },
      { t: 'Weiter wie geplant', info: 'Die Stoppuhr tickt hörbar. Im Ton.' }
    ], ignor: { stimm: -4, info: 'Er klickt die Stoppuhr bei jedem Take.' } }
]);

// „Muss weg“-Ereignis passend zum Kunden (im Buero bleibt der Golf-Chef)
DS.CHEFWEG_FIRMA = DS.SPECIAL.chefweg;
DS.chefwegFuer = function (k) {
  if (!k.chefGeht) return DS.CHEFWEG_FIRMA;
  return { id: 'chefweg', typ: 'real', an: 'chef', titel: k.chef + ' muss weg',
    text: 'Es ist ' + DS.uhr(((DS.starFenster && DS.starFenster(k)) || {}).bis || 780) + ' Uhr. ' + k.chef + ' ' + k.chefGeht + '. Die wichtigste Szene ist noch nicht im Kasten.',
    opt: [
      { t: 'Um fünf Minuten betteln', risiko: { p: 0.6, gut: { kunde: -3, info: 'Bleibt. Aber nur, weil es um sie oder ihn geht.' }, schlecht: { kunde: -15, qual: -1, info: 'Weg. Termin ist Termin.' } } },
      { t: 'Später per Videocall nachdrehen', kunde: -10, qual: -1, info: 'Bild ruckelt, Ton hallt. Aber es ist drin.' },
      { t: 'Double von hinten filmen', kunde: -18, stimm: 10, info: 'Von hinten sieht es fast gleich aus. Fast.' }
    ],
    ignor: { kunde: -20, qual: -1, info: 'Weg, ohne die Szene. Großer Ärger.' } };
};

// ---------- Ausruestung: wofuer man Geld verdient ----------
// Dauerhafte Verbesserungen der eigenen Produktionsfirma, am Vorabend kaufbar.
DS.AUSRUESTUNG = [
  { id: 'akkus', stufen: [{ name: 'Akku- und Kartenkoffer', preis: 1500, wirkung: 'Kein Ärger mehr mit leeren Akkus und vollen Karten.' }] },
  { id: 'kaffee', stufen: [{ name: 'Siebträger fürs Set', preis: 2500, wirkung: 'Crew startet mit ♥ +5 in jeden Drehtag.' },
    { name: 'Eigene Catering-Küche', preis: 12000, wirkung: 'Crew startet mit ♥ +9 in jeden Drehtag.' }] },
  { id: 'funk', stufen: [{ name: 'Profi-Funkset', preis: 4000, wirkung: 'Probleme lösen geht 8 % schneller.' },
    { name: 'Headsets für die ganze Crew', preis: 18000, wirkung: 'Probleme lösen geht 15 % schneller.' }] },
  { id: 'led', stufen: [{ name: 'LED-Lichtkoffer', preis: 6000, wirkung: 'Aufbau und Umbau 10 % schneller.' },
    { name: 'LED-Lichtwand', preis: 25000, wirkung: 'Aufbau und Umbau 18 % schneller.' }] },
  { id: 'website', stufen: [{ name: 'Showreel und Website', preis: 8000, wirkung: '+8 % Honorar bei jedem Auftrag.' },
    { name: 'Werbekampagne', preis: 30000, wirkung: '+15 % Honorar bei jedem Auftrag.' }] },
  { id: 'sprinter', stufen: [{ name: 'Eigener Film-Sprinter', preis: 12000, wirkung: 'Umbau weitere 5 % schneller, kein Abschleppen.' },
    { name: 'Technik-LKW', preis: 35000, wirkung: 'Umbau weitere 10 % schneller, kein Abschleppen.' }] },
  { id: 'agentur', stufen: [{ name: 'Vertrag mit Crew-Agentur', preis: 16000, wirkung: 'Alle Gagen 8 % günstiger.' },
    { name: 'Exklusivvertrag mit der Agentur', preis: 45000, wirkung: 'Alle Gagen 15 % günstiger.' }] },
  { id: 'drohne', stufen: [{ name: 'Eigene Kameradrohne', preis: 22000, wirkung: 'Außenszenen: 50 % Chance auf eine Klappe mehr.' }] },
  { id: 'buero', stufen: [{ name: 'Eigenes Produktionsbüro', preis: 35000, wirkung: '+2 Ruf nach jedem Auftrag.' },
    { name: 'Eigene Studiohalle', preis: 100000, wirkung: '+4 Ruf nach jedem Auftrag.' }] }
];
// Ausbaustufe eines Teils (0 = nicht gekauft); alte Spielstaende speicherten true = Stufe 1
DS.aus = function (id) { var v = DS.save && DS.save.ausruestung && DS.save.ausruestung[id]; return v === true ? 1 : (v | 0); };
DS.hat = function (id) { return DS.aus(id) > 0; };
DS.ausItem = function (id) { for (var i = 0; i < DS.AUSRUESTUNG.length; i++) if (DS.AUSRUESTUNG[i].id === id) return DS.AUSRUESTUNG[i]; return null; };
// naechste kaufbare Stufe eines Teils, oder null wenn voll ausgebaut
DS.ausNaechste = function (a) { var st = DS.aus(a.id); return st < a.stufen.length ? Object.assign({ id: a.id, stufe: st + 1, max: a.stufen.length }, a.stufen[st]) : null; };
DS.ausAngebote = function () { return DS.AUSRUESTUNG.map(DS.ausNaechste).filter(Boolean); };
DS.ausKaufen = function (n) { DS.save.geld -= n.preis; DS.save.ausruestung = DS.save.ausruestung || {}; DS.save.ausruestung[n.id] = n.stufe; };
DS.ausStufenGesamt = function () { return DS.AUSRUESTUNG.reduce(function (s, a) { return s + a.stufen.length; }, 0); };
DS.ausStufenGekauft = function () { return DS.AUSRUESTUNG.reduce(function (s, a) { return s + DS.aus(a.id); }, 0); };
// Wirkungen je Ausbaustufe
DS.ausWert = function (id, werte) { return werte[Math.min(DS.aus(id), werte.length - 1)]; };
DS.honorar = function (k) { var m = DS.schnellMod && DS.schnellMod(); return Math.round(k.honorar * DS.ausWert('website', [1, 1.08, 1.15]) * (m && m.budget || 1)); };
// Gagen: groessere Produktionen zahlen hoehere Tagessaetze (haelt die Marge bei 40-50 %)
DS.GAGE_FAKTOR = [1, 0.85, 0.9, 1.57, 1.35, 1.19]; // mit Veteranen-Marktpreis abgestimmt (Ø Crewkosten wie 0.12.0)
// Veteranen aus frueheren Stufen verlangen mindestens den Marktpreis der aktuellen Stufe:
// Euro pro Stern, gemittelt ueber die Leute dieser Rolle und Stufe
DS.marktProStern = function (rolle, st) {
  DS._markt = DS._markt || {};
  var key = rolle + st;
  if (DS._markt[key] == null) {
    var l = (DS.CREW[rolle] || []).filter(function (c) { return (c.stufe || 0) === st; });
    DS._markt[key] = l.length ? l.reduce(function (a, c) { return a + c.gage / c.staerke; }, 0) / l.length : 0;
  }
  return DS._markt[key];
};
DS.rolleVon = function (c) { for (var r in DS.CREW) if (DS.CREW[r].indexOf(c) >= 0) return r; return null; };
DS.gageVon = function (c, k) {
  var ks = k ? DS.kundeStufe(k) : 0, f = k ? DS.GAGE_FAKTOR[ks] || 1 : 1, basis = c.gage;
  if (k && (c.stufe || 0) < ks) basis = Math.max(basis, Math.round(DS.marktProStern(DS.rolleVon(c), ks) * c.staerke));
  return Math.round(basis * f * DS.ausWert('agentur', [1, 0.92, 0.85]) / 10) * 10;
};
// Wertung: jede Auftragsart hat eigene Schwerpunkte (Summe 100 %)
DS.GEWICHTE = {
  imagefilm: { kunde: 40, stimm: 15, budget: 25, zeit: 20, grund: 'Firmen achten aufs Budget.' },
  werbespot: { kunde: 45, stimm: 15, budget: 20, zeit: 20, grund: 'Bei Werbung zählt, was der Kunde sagt.' },
  musikvideo: { kunde: 40, stimm: 25, budget: 15, zeit: 20, grund: 'Im Musikvideo muss die Stimmung stimmen.' },
  doku: { kunde: 35, stimm: 20, budget: 30, zeit: 15, grund: 'TV-Sendungen haben kleine Budgets, aber Zeit.' },
  serie: { kunde: 35, stimm: 20, budget: 15, zeit: 30, grund: 'Serien leben vom engen Zeitplan.' },
  kino: { kunde: 45, stimm: 20, budget: 15, zeit: 20, grund: 'Im Kino zählt das Ergebnis auf der Leinwand.' }
};
DS.gewichte = function (k) { return DS.GEWICHTE[(k && k.stufe) || 'imagefilm'] || DS.GEWICHTE.imagefilm; };
// Honorar nach Ergebnis
DS.ERGEBNIS_BONUS = { 1: -0.3, 2: -0.15, 3: 0, 4: 0.05, 5: 0.15 };

// ---------- Mehrtaegige Produktionen: TV-Sendung und Serie 2 Tage, Kino 3 Tage ----------
(function () {
  function sz(p, a) { // a = [titel, zone, dauer, skill, flag]
    return a.map(function (z, i) { var o = { id: p + (i + 1), titel: z[0], zone: z[1], dauer: z[2], skill: z[3] }; if (z[4]) o[z[4]] = true; return o; });
  }
  var tage = {
    sonnenhof: { honorar: 26800, tage: [sz('b', [['Hilde und die Kälbchen', 'foyer', 65, 'ton', 'chef'], ['Stallarbeit im Gegenlicht', 'buero', 70, 'licht'], ['Opa repariert alles', 'meeting', 60, 'kamera'], ['Abendbrot nach der Ernte', 'kantine', 55, 'ton', 'kantine'], ['Sonnenuntergang über der Weide', 'aussen', 55, 'kamera', 'aussen']])] },
    bienen: { honorar: 27500, tage: [sz('b', [['„Klingt komisch, ist aber so“', 'foyer', 65, 'ton', 'chef'], ['Die Kuh im Haarnetz', 'buero', 65, 'licht'], ['Tube für Tube am Band', 'meeting', 75, 'kamera'], ['Zahnputz-Test mit Kindern', 'kantine', 55, 'regie', 'kantine'], ['Die Zahnpasta geht auf Reisen', 'aussen', 60, 'kamera', 'aussen']])] },
    kaese: { honorar: 31500, tage: [sz('b', [['Gottfried gegen die Molkerei', 'foyer', 70, 'ton', 'chef'], ['Laibe wenden im Keller', 'buero', 65, 'licht'], ['Die Käseharfe', 'meeting', 65, 'kamera'], ['Familienstreit beim Essen', 'kantine', 60, 'ton', 'kantine'], ['Almabtrieb (geprobt)', 'aussen', 60, 'kamera', 'aussen']])] },
    tatort: { honorar: 34500, tage: [sz('b', [['Das Geständnis', 'foyer', 70, 'ton', 'chef'], ['Spurensicherung im Revier', 'buero', 65, 'licht'], ['Die zweite Leiche', 'meeting', 60, 'licht'], ['Kommissare streiten beim Kaffee', 'kantine', 55, 'ton', 'kantine'], ['Verfolgungsjagd zu Fuß', 'aussen', 65, 'kamera', 'aussen']])] },
    klinik: { honorar: 35500, tage: [sz('b', [['Not-OP mit Liebeserklärung', 'foyer', 70, 'ton', 'chef'], ['Zwillinge im Schwesternzimmer', 'buero', 65, 'kamera'], ['Gedächtnisverlust in der Maske', 'meeting', 60, 'licht'], ['Hochzeit in der Kantine', 'kantine', 60, 'ton', 'kantine'], ['Hubschrauberlandung (Pappe)', 'aussen', 55, 'kamera', 'aussen']])] },
    wg: { honorar: 36500, tage: [sz('b', [['Tobi und der Vermieter', 'foyer', 65, 'ton', 'chef'], ['Putzplan-Krise', 'buero', 65, 'kamera'], ['Das Date im Bad', 'meeting', 60, 'licht'], ['Spieleabend mit Publikum', 'kantine', 65, 'ton', 'kantine'], ['Umzugskarton-Chaos', 'aussen', 50, 'kamera', 'aussen']])] },
    sternen: { honorar: 68000, tage: [
      sz('b', [['„Ich bin dein Hausmeister!“', 'buero', 75, 'licht', 'chef'], ['Kopfgeldjäger in der Weltraum-Kneipe', 'foyer', 70, 'kamera'], ['Todessternchen-Angriff (grün)', 'meeting', 80, 'kamera'], ['Ewok-Ersatz: Gartenzwerge im Zelt', 'kantine', 65, 'ton', 'kantine'], ['Laufender Blechhaufen im Sand', 'aussen', 60, 'licht', 'aussen']]),
      sz('c', [['Der letzte Leuchtschwert-Kampf', 'foyer', 70, 'ton', 'chef'], ['Fluchtkapsel im Cockpit', 'buero', 70, 'licht'], ['Graben-Flug vor Green Screen', 'meeting', 75, 'kamera'], ['Ordensverleihung im Zelt', 'kantine', 60, 'ton', 'kantine'], ['Das Sternchen explodiert', 'aussen', 65, 'kamera', 'aussen']])] },
    western: { honorar: 71000, tage: [
      sz('b', [['Gandulf verliert seinen Hut', 'foyer', 70, 'ton', 'chef'], ['Die Socken-Karte im Cockpit-Set', 'buero', 65, 'licht'], ['Riesenspinne vor Green Screen', 'meeting', 75, 'kamera'], ['Orks beim Mittagessen', 'kantine', 60, 'ton', 'kantine'], ['Pferde-Ritt (zwei Ponys)', 'aussen', 60, 'kamera', 'aussen']]),
      sz('c', [['„Mein Schaaatz!“ (die Socke)', 'foyer', 65, 'ton', 'chef'], ['Der Rat der Völker', 'buero', 65, 'licht'], ['Der Vulkan (grün, sehr grün)', 'meeting', 70, 'kamera'], ['Krönung im Festzelt', 'kantine', 60, 'ton', 'kantine'], ['Der lange Abschied am Hafen', 'aussen', 70, 'kamera', 'aussen']])] },
    amour: { honorar: 74000, tage: [
      sz('b', [['Bösewicht mit Grillzange und Katze', 'foyer', 75, 'licht', 'chef'], ['Q zeigt neue Gadgets', 'buero', 65, 'licht'], ['Unterwasser-Kampf vor Green Screen', 'meeting', 70, 'kamera'], ['Martini im Casino-Zelt', 'kantine', 60, 'ton', 'kantine'], ['Verfolgungsjagd im Sportwagen', 'aussen', 60, 'kamera', 'aussen']]),
      sz('c', [['„Wir haben Sie erwartet, Mr. Blond“', 'foyer', 75, 'licht', 'chef'], ['Countdown der Grill-Bombe', 'buero', 65, 'kamera'], ['Fallschirmsprung vor Green Screen', 'meeting', 70, 'licht'], ['Die Gala-Explosion', 'kantine', 60, 'ton', 'kantine'], ['Kuss im Sonnenuntergang (Pflicht)', 'aussen', 60, 'kamera', 'aussen']])] }
  };
  DS.KUNDEN.forEach(function (k) { var t = tage[k.id]; if (t) { k.tage = t.tage; k.honorar = t.honorar; } });
})();
DS.tageVon = function (k) { return 1 + (k.tage ? k.tage.length : 0); };
// Kunde mit den Szenen eines bestimmten Drehtags (alles andere wie beim Kunden)
DS.tagKunde = function (k, tag) {
  tag = tag || 1;
  if (tag <= 1 || !k.tage) return k;
  var t = Object.create(k); t.szenen = k.tage[tag - 2]; return t;
};
DS.planKunde = function (plan) { return DS.tagKunde(DS.KUNDEN[plan.kunde], plan.tag || 1); };
// Kurzer Rueckblick auf die bisherigen Drehtage (fuer das Briefing am Folgeabend)
DS.rueckblick = function (plan) {
  var w = plan.tagWerte || [];
  return w.map(function (t, i) { return 'Tag ' + (i + 1) + ': ★ ' + Math.round(t.kundeWert) + ' %, ♥ ' + Math.round(t.stimm) + ' %' + (t.offen ? ', ' + t.offen + ' Szene(n) offen' : ''); }).join(' · ') + '. Morgen geht es weiter.';
};

// ---------- Vierter Kinofilm: Parodie auf die grosse Autorennen-Filmreihe ----------
(function () {
  function sz(p, a) { return a.map(function (z, i) { var o = { id: p + (i + 1), titel: z[0], zone: z[1], dauer: z[2], skill: z[3] }; if (z[4]) o[z[4]] = true; return o; }); }
  DS.KUNDEN.push({ id: 'furios', stufe: 'kino', firma: 'Kino „Fast & Furios“', logo: 'FURIOS', farbe: 'o', titel: '„Fast & Furios 14: Tiefergelegt“', honorar: 76000,
    chef: 'Action-Star Dom Diesel', chefGeht: 'muss zum Familien-Grillen', marketing: 'Produzent Mr. Turbo',
    brief: 'Teil 14 der Raser-Saga. Es geht um Familie. Und um einen Opel Manta mit Raketenantrieb. Die Physik hat Drehverbot.',
    szenen: sz('s', [['Dom redet über Familie', 'foyer', 70, 'ton', 'chef'], ['Nitro-Knopf im Cockpit', 'buero', 65, 'licht'], ['Auto springt vom Hochhaus (grün)', 'meeting', 80, 'kamera'], ['Straßenrennen-Party im Zelt', 'kantine', 65, 'ton', 'kantine'], ['Burnout auf dem Backlot', 'aussen', 60, 'kamera', 'aussen']]),
    tage: [
      sz('b', [['Dom hebt ein Auto (aus Pappe)', 'foyer', 70, 'ton', 'chef'], ['Hacker-Garage im Cockpit-Set', 'buero', 65, 'licht'], ['Auto im Weltall vor Green Screen', 'meeting', 80, 'kamera'], ['Familien-Barbecue im Zelt', 'kantine', 60, 'ton', 'kantine'], ['Viertelmeile auf der Hauptstraße', 'aussen', 65, 'kamera', 'aussen']]),
      sz('c', [['„Ich hab Familie.“ (Showdown)', 'foyer', 70, 'ton', 'chef'], ['Tresor am Abschleppseil', 'buero', 70, 'licht'], ['U-Boot gegen Manta (grün)', 'meeting', 75, 'kamera'], ['Siegerfeier mit Corona-Limo', 'kantine', 60, 'ton', 'kantine'], ['Der große Sprung über die Brücke', 'aussen', 70, 'kamera', 'aussen']])] });
})();
// Kino-Ereignis passend zur Raser-Saga
DS.EVENTS.push({ id: 'ki_nitro', art: ['kino'], typ: 'skurril', an: 'kamera', titel: 'Zu viel Nitro',
  text: 'Der Stunt-Manta hat so viel Nitro bekommen, dass er beim Anlassen schon 30 Meter weit fährt. Rückwärts.',
  opt: [
    { t: 'Rückwärts-Szene draus machen', spar: 10, kunde: 4, info: 'Der Produzent nennt es „ikonisch“.' },
    { t: 'Mechaniker drosselt das Nitro', zeit: 15, geld: -120, info: 'Jetzt fährt er nur noch 15 Meter. Vorwärts.' },
    { t: 'Den Star einfach daneben stellen', zeit: 5, skill: 'kamera', info: 'Dom posiert. Das Auto steht. Alles sieht schnell aus.' }
  ], ignor: { zeit: 20, info: 'Der Manta parkt im Catering-Zelt.' } });

// ---------- Fuenfter Kinofilm: Parodie auf die grosse Science-Fiction-Reihe mit den Pillen ----------
(function () {
  function sz(p, a) { return a.map(function (z, i) { var o = { id: p + (i + 1), titel: z[0], zone: z[1], dauer: z[2], skill: z[3] }; if (z[4]) o[z[4]] = true; return o; }); }
  DS.KUNDEN.push({ id: 'matratze', stufe: 'kino', firma: 'Kino „Die Matratze“', logo: 'MATRATZE', farbe: 'g', titel: '„Die Matratze: Reloaded“', honorar: 78000,
    chef: 'Star Nemo Anders', chefGeht: 'muss zum Sonnenbrillen-Fitting', marketing: 'Produzentin Frau Orakel',
    brief: 'Ist die Welt echt? Nein, sie ist ein Studio. Nemo muss sich zwischen roter und blauer Pille entscheiden. Beides sind Tic Tacs.',
    szenen: sz('s', [['Rote oder blaue Pille?', 'foyer', 70, 'ton', 'chef'], ['Grüner Zahlenregen im Cockpit', 'buero', 65, 'licht'], ['Kugeln ausweichen in Zeitlupe', 'meeting', 80, 'kamera'], ['Agent Schmidt im Zelt (100 Mal)', 'kantine', 65, 'ton', 'kantine'], ['Das klingelnde Telefon', 'aussen', 55, 'kamera', 'aussen']]),
    tage: [
      sz('b', [['„Es gibt keinen Löffel“', 'foyer', 70, 'ton', 'chef'], ['Kung-Fu per Download', 'buero', 70, 'licht'], ['Wandlauf vor Green Screen', 'meeting', 75, 'kamera'], ['Das Orakel backt Kekse', 'kantine', 60, 'ton', 'kantine'], ['Verfolgung auf dem Dach', 'aussen', 65, 'kamera', 'aussen']]),
      sz('c', [['Nemo fliegt (an Seilen)', 'foyer', 70, 'ton', 'chef'], ['Der Architekt redet sehr lange', 'buero', 70, 'licht'], ['Endkampf im Regen (grün)', 'meeting', 80, 'kamera'], ['Rave in der Unterwelt', 'kantine', 60, 'ton', 'kantine'], ['Sonnenaufgang über Maschinen', 'aussen', 60, 'kamera', 'aussen']])] });
})();
DS.EVENTS.push({ id: 'ki_zeitlupe', art: ['kino'], typ: 'skurril', an: 'licht', titel: 'Bullet Time',
  text: 'Für die Zeitlupe stehen 120 Fotokameras im Kreis. Eine hat den Akku vergessen. Natürlich die wichtigste.',
  opt: [
    { t: 'Lücke als „Glitch“ verkaufen', spar: 10, kunde: -3, info: 'Die Fans halten es für eine geheime Botschaft.' },
    { t: 'Runner holt Akku', zeit: 15, skill: 'runner', info: '120 von 120. Die Zeitlupe ist perfekt.' },
    { t: 'Mit Handy nachfotografieren', zeit: 5, qual: -1, info: 'Ein Bild ist hochkant. Man sieht es.' }
  ], ignor: { qual: -1, info: 'Mitten in der Zeitlupe ruckelt es.' } });

// ---------- Sechster Kinofilm: Parodie auf die grosse Zeitreise-Filmreihe ----------
(function () {
  function sz(p, a) { return a.map(function (z, i) { var o = { id: p + (i + 1), titel: z[0], zone: z[1], dauer: z[2], skill: z[3] }; if (z[4]) o[z[4]] = true; return o; }); }
  DS.KUNDEN.push({ id: 'zeitreise', stufe: 'kino', firma: 'Kino „Vorwärts in die Vergangenheit“', logo: 'ZEITREISE', farbe: 'lb', titel: '„Vorwärts in die Vergangenheit“', honorar: 80000,
    chef: 'Star Marvin McFliege', chefGeht: 'muss pünktlich ins Jahr 1955', marketing: 'Produzent Herr Fluxkompensator',
    brief: 'Ein Teenager reist mit einem Zeitreise-Trabi in die Vergangenheit. Der Trabi braucht 88 km/h. Er schafft 62. Bergab.',
    szenen: sz('s', [['Doc Blitz erklärt die Zeitreise', 'foyer', 70, 'ton', 'chef'], ['Die Garage voller Uhren', 'buero', 65, 'licht'], ['Der Trabi verschwindet (grün)', 'meeting', 80, 'kamera'], ['Tanzabend 1955 im Zelt', 'kantine', 65, 'ton', 'kantine'], ['Blitzeinschlag in die Kirchturmuhr', 'aussen', 60, 'licht', 'aussen']]),
    tage: [
      sz('b', [['„1,21 Kilowatt!“', 'foyer', 70, 'ton', 'chef'], ['Fluxkompensator lötet sich selbst', 'buero', 65, 'licht'], ['Schwebebrett vor Green Screen', 'meeting', 75, 'kamera'], ['Marvin spielt Gitarre zu laut', 'kantine', 60, 'ton', 'kantine'], ['Verfolgung mit dem Schwebebrett', 'aussen', 65, 'kamera', 'aussen']]),
      sz('c', [['Doc Blitz kommt aus der Zukunft', 'foyer', 70, 'ton', 'chef'], ['Brief aus dem Jahr 1885', 'buero', 65, 'licht'], ['Fliegender Trabi (sehr grün)', 'meeting', 80, 'kamera'], ['Familienfoto wird wieder scharf', 'kantine', 60, 'ton', 'kantine'], ['88 km/h auf dem Backlot (bergab)', 'aussen', 65, 'kamera', 'aussen']])] });
})();
DS.EVENTS.push({ id: 'ki_zeit', art: ['kino'], typ: 'skurril', an: 'regie', titel: 'Anachronismus',
  text: 'In der Szene von 1955 trägt ein Komparse eine Smartwatch. Und sie piept. Und er geht ran.',
  opt: [
    { t: 'Er ist jetzt auch ein Zeitreisender', spar: 10, kunde: 3, info: 'Neue Nebenfigur! Die Fans spekulieren jahrelang.' },
    { t: 'Uhr abnehmen, neu drehen', zeit: 10, skill: 'regie', info: 'Jetzt ist es wieder 1955. Fast.' },
    { t: 'Später wegretuschieren', geld: -200, info: 'Die Uhr verschwindet. Die Rechnung nicht.' }
  ], ignor: { qual: -1, info: 'Die Smartwatch bleibt im Film. Ein Fehler für die Ewigkeit.' } });

// ---------- Siebter Kinofilm: Parodie auf die grosse Dinosaurier-Filmreihe ----------
(function () {
  function sz(p, a) { return a.map(function (z, i) { var o = { id: p + (i + 1), titel: z[0], zone: z[1], dauer: z[2], skill: z[3] }; if (z[4]) o[z[4]] = true; return o; }); }
  DS.KUNDEN.push({ id: 'jurassic', stufe: 'kino', firma: 'Kino „Jurassic Parkplatz“', logo: 'JURASSIC', farbe: 'g', titel: '„Jurassic Parkplatz“', honorar: 82000,
    chef: 'Star Dr. Alan Grabbel', chefGeht: 'muss zur Fossilien-Messe', marketing: 'Produzent Mr. Hammond-Meier',
    brief: 'Ein Milliardär klont Dinosaurier auf einem Supermarkt-Parkplatz. Was soll schon schiefgehen. Der T-Rex ist aus Gummi und hat Launen.',
    szenen: sz('s', [['„Willkommen im Jurassic Parkplatz!“', 'foyer', 70, 'ton', 'chef'], ['Kontrollraum mit Bildschirmschoner', 'buero', 65, 'licht'], ['Brachiosaurus vor Green Screen', 'meeting', 80, 'kamera'], ['Raptoren in der Großküche', 'kantine', 65, 'ton', 'kantine'], ['Das zitternde Wasserglas', 'aussen', 60, 'kamera', 'aussen']]),
    tage: [
      sz('b', [['„Das Leben findet einen Weg“', 'foyer', 70, 'ton', 'chef'], ['Strom aus, Zäune aus', 'buero', 65, 'licht'], ['T-Rex jagt den Jeep (grün)', 'meeting', 80, 'kamera'], ['Dino-Eier im Zelt ausbrüten', 'kantine', 60, 'ton', 'kantine'], ['Flucht über den Elektrozaun', 'aussen', 65, 'kamera', 'aussen']]),
      sz('c', [['Grabbel versteckt sich im Baum', 'foyer', 70, 'ton', 'chef'], ['Neustart im Kontrollraum', 'buero', 65, 'licht'], ['Raptor öffnet die Tür (grün)', 'meeting', 75, 'kamera'], ['Der T-Rex brüllt im Foyer-Zelt', 'kantine', 60, 'ton', 'kantine'], ['Hubschrauber in den Sonnenuntergang', 'aussen', 60, 'kamera', 'aussen']])] });
})();
DS.EVENTS.push({ id: 'ki_dino', art: ['kino'], typ: 'skurril', an: 'licht', titel: 'Der Gummi-T-Rex',
  text: 'Der animatronische T-Rex hat sich im Regen verschluckt. Er nickt jetzt nur noch. Ununterbrochen. Wie ein Wackeldackel.',
  opt: [
    { t: 'Nicken als „Drohgebärde“ drehen', spar: 10, kunde: -3, info: 'Im Kino gruselt sich niemand. Aber alle lachen.' },
    { t: 'Techniker föhnt ihn trocken', zeit: 20, geld: -100, info: 'Er brüllt wieder. Etwas heiser.' },
    { t: 'Nur Schatten an der Wand', zeit: 5, skill: 'licht', qual: 1, info: 'Ein Schatten macht mehr Angst als jeder Gummi-Dino.' }
  ], ignor: { qual: -1, info: 'Der Dino nickt im ganzen Film zustimmend.' } });

// ---------- Alle Auftraege als Parodien auf bekannte Firmen, Musiker und Fernsehformate ----------
(function () {
  var P = {
    kowalski: { firma: 'Würst Schraubenwelt', logo: 'WÜRST', titel: '„Wir verschrauben die Welt“', chef: 'Seniorchef Reinhold Würst', marketing: 'Frau Brettschneider',
      brief: 'Imagefilm für den Schrauben-Riesen aus dem Ländle. Der Chef will „modern, aber schwäbisch“. Das Marketing will „jung, aber mit Dübel“.',
      tage: [['Chef-Statement am Firmenlogo', 'Vertrieb bei der „kreativen Arbeit“', 'Interview Personalchefin', 'Lockere Mittagspause (gestellt)', 'Totale vom Schraubenlager']] },
    kruemel: { firma: 'Krampf Backstuben', logo: 'KRAMPF', titel: '„Backen mit Krampf (und Hefe)“', chef: 'Bäckermeister Krampf', marketing: 'Frau Krampf junior',
      brief: 'Die Zentrale der Bäckereikette soll „nach frischen Brötchen aussehen“. Es ist ein Bürogebäude mit Teppichboden.',
      tage: [['Meister Krampf begrüßt die Welt', 'Brötchen-Logistik am Bildschirm', 'Azubi-Interview: „Warum Mehl?“', 'Gemeinsames Frühstück (um 12 Uhr)', 'Lieferwagen fährt ins Morgenrot']] },
    pfennig: { firma: 'Deutsche Bahnsteig AG', logo: 'BAHNSTEIG', titel: '„Pünktlich wie nie“', chef: 'Vorstand Dr. Weiche', marketing: 'Herr Gleis',
      brief: 'Imagefilm für die Bahn-Zentrale zum Thema Pünktlichkeit. Ihr müsst also pünktlich fertig werden. Die Ironie ist allen bewusst.',
      tage: [['Dr. Weiche erklärt die Verspätung', 'Fahrplan-Chaos am Bildschirm', 'Interview mit dem Zugbegleiter', 'Mittagspause im Bordbistro-Stil', 'Bahnsteig-Schild im Gegenlicht']] },
    frischfix: { firma: 'Lidle Supermarkt', logo: 'LIDLE', titel: '„Lidle lohnt sich (fast)“',
      brief: 'TV-Spot für den Discounter. Die Agentur will „Emotion“. Die Filialleiterin will „mehr Bananen im Angebot“. Beides gleichzeitig.' },
    knusper: { firma: "Knellogg's Cornflakes", logo: 'KNELLOGGS', titel: '„Weckt den Tiger in dir (halb)“', chef: 'Gründer Kalle Knellogg',
      brief: 'Frühstücks-Spot. Das Flake muss in Zeitlupe fallen und der Tiger (Kostüm, 38 Grad) muss gute Laune haben.',
      tage: [['Der Tiger beißt ins Flake', 'Familie greift begeistert zu', 'Flakes fallen in Zeitlupe', 'Kinder jubeln an der Kasse', 'Lieferwagen voller Crunch']] },
    blubb: { firma: 'Kola-Kola', logo: 'KOLA KOLA', titel: '„Mach mal Pause (aber kurz)“',
      brief: 'Weihnachtsspot im Hochsommer. Die Brause muss perlen, die Kundschaft muss strahlen, und der Weihnachtstruck muss irgendwie auf den Parkplatz.',
      tage: [['Herr Sprudel öffnet die Flasche', 'Kühlregal voller Glück', 'Perlen in Makro', 'Anstoßen an der Kasse', 'Der Weihnachtstruck im Juli']] },
    blechwolf: { firma: 'Dammstein', logo: 'DAMMSTEIN', titel: '„Du hast (keine Zeit)“', chef: 'Frontmann Zill', marketing: 'Bandmanager Ricky',
      brief: 'Video der härtesten Band des Landes. Viel Feuer, viel rollendes R, viel Lautstärke. Die Pyrotechnik hat eine eigene Versicherung.',
      tage: [['Zill singt mit Flammenwerfer', 'Gitarrenriff an der Bar', 'Backstage: Band beim Muskelöl', 'Fans im Moshpit', 'Feuerwerk im Hinterhof']] },
    luna: { firma: 'Helene Fischstäbchen', logo: 'HELENE', titel: '„Atemlos durch den Drehtag“', chef: 'Schlagerstar Helene', chefGeht: 'muss zur Samstagabend-Show',
      brief: 'Schlager-Video. Helene will Glitzer, Konfetti und einen Hubschrauber. Die Plattenfirma will Glitzer, aber billiger.',
      tage: [['Helene im Glitzerregen', 'Schunkeln an der Bar', 'Umziehen in 30 Sekunden', 'Fan-Choreo zum Refrain', 'Helene im Regen (bestellt)']] },
    kartoffel: { firma: 'Capital Brot', logo: 'BROT', titel: '„Brot, Brot, Brot“', chef: 'Rapper Capital Brot', chefGeht: 'muss zur Shisha-Bar-Eröffnung',
      brief: 'Deutschrap-Video. Goldketten, ein tiefergelegter Lieferwagen und sehr viel Autotune. Bitte nichts davon essen.',
      tage: [['Brot rappt auf der Bühne', 'Apfelschorle statt Champagner', 'Autotune-Session im Backstage', 'Crowd geht ab', 'Tiefergelegter Lieferwagen im Hof']] },
    sonnenhof: { firma: 'Kuppelshow „Bauer sucht Sau“', logo: 'BAUER', titel: '„Bauer sucht Sau“', marketing: 'Moderatorin Frau Kuppel',
      brief: 'Kuppelshow. Bäuerin Hilde sucht keinen Mann, sondern ihre entlaufene Sau Berta. Die Redaktion will trotzdem Romantik.',
      tage: [['Hilde stellt sich vor', 'Morgens im Stall', 'Der Traktor will nicht', 'Mittagessen mit den Kandidaten', 'Suche nach Berta auf der Weide'],
        ['Das erste Date (mit Sau)', 'Stallarbeit im Gegenlicht', 'Opa repariert alles', 'Abendbrot mit Liebesbrief', 'Sonnenuntergang über der Weide']] },
    bienen: { firma: 'Die Sendung mit der Kuh', logo: 'KUH', titel: '„Streifen in der Zahnpasta“', chef: 'Erzähler Armin Melkwald', chefGeht: 'muss ins Tonstudio zum Einsprechen',
      marketing: 'Redakteurin vom Kinderkanal', darst: 'Die Kuh (im Kostüm)', looks: { chef: 'erzaehler', darst: 'kuhkostuem' },
      brief: 'Sachgeschichte: Wie kommen die Streifen in die Zahnpasta? Armin erklärt es so, dass es jedes Kind versteht. Die Kuh winkt. Klingt komisch, ist aber so.' },
    kaese: { firma: 'Gallileo', logo: 'GALLILEO', titel: '„Gallileo: Wasserrutschen-Test“', marketing: 'Gallileo-Redakteurin',
      chef: 'Moderatorin Funda Vanrutsch', chefGeht: 'muss zur nächsten Moderation', looks: { chef: 'moderatorin', darst: 'ma1' }, darst: 'Physiker Dr. Gleitmann',
      brief: 'Wie schnell ist die längste Rutsche der Stadt? Funda Vanrutsch macht den Test – selbst! Jede Szene braucht eine Zahl, einen Vergleich in Fußballfeldern und „unglaublich“.' },
    tatort: { firma: 'Krimi „Tatwort“', logo: 'TATWORT', titel: '„Tatwort: Tod im Mehrzweckraum“' },
    klinik: { firma: 'Serie „In aller Feindschaft“', logo: 'KLINIK', titel: '„In aller Feindschaft“',
      brief: 'Arztserie, Staffel 26. Jeder liebt jeden, alle sind verwandt, und keiner arbeitet je eine Schicht zu Ende.' },
    wg: { firma: 'Serie „Bottrop – Tag & Nacht“', logo: 'BOTTROP', titel: '„Bottrop – Tag & Nacht“', chef: 'Laiendarsteller Tobi Tusch',
      brief: 'Scripted Reality. Alle schreien, keiner kann Text, und jede Szene endet mit einem langen Blick in die Kamera.',
      tage: [['Tobis Drama am Küchentisch', 'Streit um den Kühlschrank', 'Verwechslung in der Maske', 'WG-Party mit Kamerablick', 'Auszug mit Tränen'],
        ['Tobi und der Vermieter', 'Putzplan-Krise', 'Das Date im Bad', 'Spieleabend mit Kamerablick', 'Umzugskarton-Chaos']] }
  };
  DS.KUNDEN.forEach(function (k) {
    var p = P[k.id]; if (!p) return;
    ['firma', 'logo', 'titel', 'chef', 'chefGeht', 'marketing', 'brief', 'looks', 'darst'].forEach(function (f) { if (p[f]) k[f] = p[f]; });
    if (p.tage) p.tage.forEach(function (titel, t) { var l = t === 0 ? k.szenen : k.tage && k.tage[t - 1]; if (l) titel.forEach(function (x, i) { l[i].titel = x; }); });
  });
  // Pfennig ist jetzt die Bahn: kundeneigene Ereignisse anpassen
  function ev(id, text, infos) { var e = DS.evSuche(id); if (!e) return; e.text = text; infos.forEach(function (x, i) { if (x && e.opt[i]) { if (x.t) e.opt[i].t = x.t; if (x.info) e.opt[i].info = x.info; } }); }
  ev('frist', 'Heute ist Fahrplanwechsel. Alle Mitarbeiter rennen mit neuen Fahrplänen durchs Bild. Im Laufschritt.', [null, null, { info: 'Der Runner kennt jetzt alle Gleise auswendig.' }]);
  ev('taschenrechner', 'Dr. Weiche will im Film vorrechnen, warum 40 Minuten Verspätung „statistisch pünktlich“ sind. Dafür prüft er gratis euer Budget.',
    [{ info: 'Er findet 250 Euro. Und rechnet im Bild eine Verspätung schön. Stolz.' }]);
  ev('aktenturm', 'Im Büro steht ein Turm aus alten Fahrplänen, zwei Meter hoch. Der Beleuchter will eine Lampe darauf stellen. „Spart ein Stativ.“',
    [{ risiko: null }, { info: 'Sieht sehr nach Bahn aus. Perfekt.' }]);
  var at = DS.evSuche('aktenturm'); if (at) { at.opt[0].risiko.gut.info = 'Hält. Fahrpläne sind stabiler als Züge.'; at.opt[0].risiko.schlecht.info = 'Der Turm fällt. Alle Fahrpläne gemischt. Merkt keiner.'; }
})();

// ---------- Vierte Serie: Parodie auf die Autobahn-Actionserie ----------
(function () {
  function sz(p, a) { return a.map(function (z, i) { var o = { id: p + (i + 1), titel: z[0], zone: z[1], dauer: z[2], skill: z[3] }; if (z[4]) o[z[4]] = true; return o; }); }
  DS.KUNDEN.push({ id: 'kobra', stufe: 'serie', firma: 'Serie „Alarm für Kobra 11½“', logo: 'KOBRA', farbe: 'b', titel: '„Alarm für Kobra 11½“', honorar: 38500,
    chef: 'Star-Kommissar Ben Blech', chefGeht: 'muss zum Stunt-Briefing', marketing: 'Senderchefin Frau Crash',
    brief: 'Die Autobahnpolizei-Serie. Pro Folge müssen mindestens drei Autos fliegen, heute sind es sieben. Die Autobahn ist eine gesperrte Straße hinterm Studio.',
    szenen: sz('s', [['Blech springt über die Motorhaube', 'foyer', 70, 'ton', 'chef'], ['Lagebesprechung im Revier', 'buero', 65, 'licht'], ['Unfallopfer in der Maske', 'meeting', 60, 'licht'], ['Zeugen in der Raststätte', 'kantine', 60, 'ton', 'kantine'], ['Auto fliegt über die Leitplanke', 'aussen', 70, 'kamera', 'aussen']]),
    tage: [sz('b', [['Verhör mit Sonnenbrille', 'foyer', 65, 'ton', 'chef'], ['Partner streiten im Revier', 'buero', 65, 'kamera'], ['Schminken für die Explosion', 'meeting', 60, 'licht'], ['Schlägerei an der Raststätte', 'kantine', 60, 'kamera', 'kantine'], ['Sieben Autos in einer Szene', 'aussen', 75, 'kamera', 'aussen']])] });
})();
DS.EVENTS.push({ id: 'se_crash', art: ['serie'], typ: 'skurril', an: 'kamera', titel: 'Der Stuntwagen',
  text: 'Der Stuntwagen soll spektakulär über die Leitplanke fliegen. Er bleibt stattdessen mit qualmendem Auspuff davor stehen. Und hupt.',
  opt: [
    { t: 'Zweiten Wagen aus dem Fundus holen', zeit: 20, geld: -300, info: 'Dieser fliegt. Sehr weit. Zu weit.' },
    { t: 'Aus fünf Kamerawinkeln schneiden', spar: 10, skill: 'kamera', info: 'Im Schnitt fliegt er fünfmal. Klassisch.' },
    { t: 'Hupen als Pointe drehen', kunde: -4, stimm: 6, info: 'Bester Outtake der Staffel.' }
  ], ignor: { zeit: 20, info: 'Der Wagen qualmt den ganzen Vormittag.' } });
(function () { [['frist', 'Fahrplanwechsel'], ['taschenrechner', 'Schönrechnen'], ['aktenturm', 'Der Fahrplan-Turm']].forEach(function (x) { var e = DS.evSuche(x[0]); if (e) e.titel = x[1]; }); })();

// ---------- Bekanntere Parodien fuer die ersten beiden Imagefilme ----------
(function () {
  function setze(id, f) { DS.KUNDEN.forEach(function (k) { if (k.id === id) for (var x in f) if (x !== 'szenen') k[x] = f[x]; else f.szenen.forEach(function (t, i) { k.szenen[i].titel = t; }); }); }
  setze('kowalski', { firma: 'Volksgagen AG', logo: 'VOLKSGAG', titel: '„Das Auto. Fast.“', chef: 'Konzernchef Dr. Kolben', marketing: 'Frau Brettschneider',
    brief: 'Imagefilm für den größten Autobauer im Land. Der Chef will „Emotion, aber mit Abgaswerten“. Das Marketing will „jung, aber mit Tradition seit 1937“.',
    szenen: ['Chef-Statement vor dem Firmenlogo', 'Ingenieure bei der „kreativen Arbeit“', 'Interview Personalchefin', 'Lockere Mittagspause (Currywurst)', 'Neuer Wagen rollt vom Werksgelände'] });
  setze('kruemel', { firma: 'Haribär', logo: 'HARIBÄR', titel: '„Haribär macht Kinder froh“', chef: 'Firmenpatriarch Hans Haribär', marketing: 'Frau Gummi',
    brief: 'Imagefilm für den Gummibärchen-Riesen. Alles soll bunt, fröhlich und „ein bisschen klebrig“ wirken. Erwachsene auch.',
    szenen: ['Herr Haribär begrüßt die Welt', 'Bärchen-Logistik am Bildschirm', 'Azubi-Interview: „Warum Gelatine?“', 'Naschpause mit allen (um 12 Uhr)', 'Lieferwagen voller Bärchen'] });
  function ev(id, f) { var e = DS.evSuche(id); if (!e) return; if (f.titel) e.titel = f.titel; if (f.text) e.text = f.text; (f.opt || []).forEach(function (o, i) { if (o) for (var x in o) e.opt[i][x] = o[x]; }); if (f.ignor) e.ignor.info = f.ignor; }
  ev('stapler', { text: 'Im Werk piept ein Gabelstapler beim Rückwärtsfahren. Er fährt nur rückwärts. Den ganzen Tag. Mit Autotüren.' });
  ev('schichtsirene', { text: 'Die Werkssirene heult zum Schichtwechsel. 800 Leute in Arbeitskleidung strömen durchs Set. Sie winken.', opt: [{ info: 'Gratis-Statisten! 800 Stück. Alle winken.' }] });
  ev('kapelle_k', { titel: 'Der Auto-Rap', text: 'Der Azubi hat einen Rap über Zylinderkopfdichtungen geschrieben. „Vier Takte, ein Motor“. Er will ihn unbedingt vortragen.' });
  ev('kapelle', { text: 'Die Werkskapelle probt im Nebenraum für die Betriebsfeier. Ein Schlager. In Blech. Mit Hupen-Solo.' });
  ev('mehlstaub', { titel: 'Zuckerstaub', text: 'Jemand hat einen Sack Puderzucker als Deko ins Foyer gestellt. Und ihn umgeworfen. Das Licht hat jetzt „Atmosphäre“.',
    opt: [{ info: 'Sieht toll aus. Alles klebt.' }, { info: 'Der Staubsauger ist jetzt süß.' }, { info: 'Alles leicht weiß. Wie ein Wintermärchen. Im Juli.' }], ignor: 'Die Kamera ist jetzt kandiert.' });
  ev('broetchen', { titel: 'Gummibärchen-Lawine', text: 'Der Chef hat 400 Tüten Gummibärchen für den Dreh bestellt. „Für das Gefühl.“ Sie liegen überall. Auch auf der Kamera.',
    opt: [{ t: 'Statt Catering: Bärchen!', info: '200 Euro gespart. Die Crew hat einen Zuckerschock.' }, { info: 'Sehr thematisch. Sehr, sehr viele Bärchen.' }, { info: 'Die Nachbarskinder lieben euch. Ruhe beim Dreh!' }],
    ignor: 'Jemand tritt auf ein Bärchen. Mitten im Take. Quietsch.' });
  ev('teigmaschine', { titel: 'Die Rührmaschine', text: 'Im Keller testet jemand die neue Fruchtgummi-Rührmaschine. Das ganze Haus vibriert im Takt. Wumm. Wumm. Wumm.',
    opt: [null, { info: 'Die Maschine macht Mittag. Die Masse ruht.' }] });
})();

// ---------- Fortschritt ueber Auftraege: alle Auftraege einer Stufe gedreht = naechste Stufe ----------
DS.stufenKunden = function (st) { var l = []; DS.KUNDEN.forEach(function (k, i) { if (DS.kundeStufe(k) === st) l.push(i); }); return l; };
DS.stufenStand = function (st, erledigt) {
  erledigt = erledigt || {};
  var l = DS.stufenKunden(st), fertig = l.filter(function (i) { return erledigt[DS.KUNDEN[i].id]; }).length;
  return { fertig: fertig, gesamt: l.length, frac: l.length ? fertig / l.length : 1, name: DS.STUFEN[st].name, naechste: DS.STUFEN[st + 1] || null };
};
// Naechster Auftrag: erster noch nicht gedrehter der aktuellen Stufe; ist alles gedreht (Ende), reihum
DS.naechsterKunde = function (s) {
  var st = s.stufe || 0, l = DS.stufenKunden(st), er = s.erledigt || {};
  for (var i = 0; i < l.length; i++) if (!er[DS.KUNDEN[l[i]].id]) return l[i];
  s.zaehler = s.zaehler || {}; var n = s.zaehler[st] || 0;
  return l[n % l.length];
};

// ---------- Szenen passend zu jedem Set, mit Herausforderungen (v0.11) ----------
// Herausforderungen: Zeitfenster (Betrieb, Morgenlicht, Abendlicht), Tiere, Stunt/Pyro, Statisten, Greenscreen, Ton-kritisch.
// Dazu: chef (Star zu bestimmten Zeiten, je Auftrag/Tag verschieden) und aussen (Wetter).
DS.HERAUS = {
  mittag: { icon: '¤', name: 'Betrieb', von: 12 * 60, bis: 13 * 60 + 30, farbe: 0x35c9a8, gut: 'Voller Betrieb – echtes Leben im Bild!', schlecht: 'Kein Betrieb – leeres Bild.', info: 'nur 12:00–13:30 ist Betrieb' },
  morgen: { icon: '☀', name: 'Morgenlicht', von: 7 * 60, bis: 9 * 60 + 30, farbe: 0xef7d57, gut: 'Goldenes Morgenlicht!', schlecht: 'Das Morgenlicht ist weg.', info: 'Morgenlicht nur bis 9:30' },
  abend: { icon: '☾', name: 'Abendlicht', von: 16 * 60 + 30, bis: 18 * 60 + 30, farbe: 0xb55ab5, gut: 'Traumhaftes Abendlicht!', schlecht: 'Zu früh fürs Abendlicht – flach und grau.', info: 'Abendlicht erst ab 16:30' },
  tiere: { icon: '♞', name: 'Tiere', info: 'Tiere trödeln – dauert länger, ein guter Runner hilft' },
  stunt: { icon: '✸', name: 'Stunt', info: 'Stunt kostet extra, gute Kamera braucht weniger Takes' },
  statisten: { icon: '☺', name: 'Statisten', info: 'Statisten kosten Gage, gute Regie braucht weniger Takes' },
  green: { icon: '▣', name: 'Greenscreen', info: 'Greenscreen: das Licht entscheidet' },
  leise: { icon: '♪', name: 'Ton', info: 'Ton-kritisch: der Ton entscheidet' }
};
DS.FENSTER = ['mittag', 'morgen', 'abend'];
// Prueft ein Zeitfenster: Szene muss im Fenster beginnen und mind. 20 Min. davon nutzen
DS.fensterOk = function (sz, von) {
  return (sz.h || []).every(function (h) { var f = DS.HERAUS[h]; return !f.von || (von >= f.von && von <= f.bis - 20); });
};
DS.szeneIcons = function (sz) { return (sz.chef ? '★' : '') + (sz.h || []).map(function (h) { return DS.HERAUS[h].icon; }).join('') + (sz.aussen ? '☂' : ''); };
// Farbe je Symbol, passend zu den Strichen in der Dispo-Zeitleiste
DS.iconFarbe = function (ch) {
  if (ch === '★') return DS.COL.gelb; if (ch === '☂') return DS.COL.hblau;
  for (var h in DS.HERAUS) if (DS.HERAUS[h].icon === ch && DS.HERAUS[h].farbe) return DS.HERAUS[h].farbe;
  return DS.COL.text;
};
DS.statistenKosten = function (k) { return Math.round(k.honorar * 0.02 / 10) * 10; };
DS.stuntKosten = function (k) { return Math.round(k.honorar * 0.03 / 10) * 10; };
(function () {
  var Z = ['buero', 'foyer', 'kantine', 'meeting', 'aussen'];
  // Tag: 5 Szenen [titel, zone, dauer, skill, ...flags]
  var S = {
    kowalski: [[['Dr. Kolben enthüllt das Modell', 'foyer', 70, 'ton', 'chef'], ['Ingenieure am Reißbrett', 'buero', 80, 'licht'], ['Mechaniker schraubt im Takt', 'meeting', 60, 'kamera'], ['Currywurst-Mittag im Werk', 'kantine', 55, 'licht', 'mittag'], ['Neuwagen rollt vom Hof', 'aussen', 45, 'kamera', 'aussen']]],
    kruemel: [[['Haribär begrüßt die Welt', 'foyer', 65, 'ton', 'chef'], ['Bärchen-Bestellung am Telefon', 'buero', 75, 'ton', 'leise'], ['Neue Sorte im Kessel', 'meeting', 60, 'licht'], ['Naschpause der Belegschaft', 'kantine', 60, 'licht', 'mittag'], ['Bär-Laster fährt los', 'aussen', 50, 'kamera', 'aussen']]],
    pfennig: [[['Dr. Weiche erklärt die Verspätung', 'foyer', 75, 'ton', 'chef'], ['Weichenchaos auf dem Monitor', 'buero', 80, 'licht'], ['Schulung der Zugbegleiter', 'meeting', 65, 'ton', 'leise'], ['Pendler im Mittagsansturm', 'kantine', 55, 'licht', 'mittag'], ['Der Zug fährt ein (pünktlich!)', 'aussen', 45, 'kamera', 'aussen', 'morgen']]],
    frischfix: [[['Frau Kirr präsentiert Bananen', 'foyer', 65, 'ton', 'chef'], ['Der perfekte Griff ins Regal', 'buero', 75, 'kamera'], ['Lagerteam tanzt zum Jingle', 'meeting', 65, 'regie', 'statisten'], ['Glückliche Kassenschlange', 'kantine', 55, 'licht', 'mittag'], ['Einkaufswagen-Ballett', 'aussen', 45, 'kamera', 'aussen', 'abend']]],
    knusper: [[['Kalle Knellogg beißt ins Flake', 'foyer', 60, 'ton', 'chef'], ['Familie am Frühstückstisch', 'buero', 75, 'regie', 'statisten'], ['Flakes fallen in Zeitlupe', 'meeting', 75, 'kamera'], ['Kinder stürmen das Buffet', 'kantine', 55, 'regie', 'mittag'], ['Der Crunch-Laster rollt an', 'aussen', 45, 'kamera', 'aussen', 'morgen']]],
    blubb: [[['Herr Sprudel öffnet die Flasche', 'foyer', 60, 'ton', 'chef'], ['Schneekanone über den Tannen', 'buero', 70, 'kamera', 'stunt'], ['Perlende Flasche im Makro', 'meeting', 75, 'licht'], ['Anstoßen am Glühweinstand', 'kantine', 55, 'regie', 'statisten'], ['Der Weihnachtstruck leuchtet', 'aussen', 50, 'kamera', 'aussen', 'abend']]],
    blechwolf: [[['Zill singt mit Flammenwerfer', 'buero', 70, 'kamera', 'chef', 'stunt'], ['Gitarrenriff vor der Mauer', 'foyer', 60, 'licht'], ['Band ölt die Muskeln', 'meeting', 60, 'kamera'], ['Fans springen im Moshpit', 'kantine', 65, 'regie', 'statisten'], ['Feuerwerk über dem Hof', 'aussen', 50, 'licht', 'aussen', 'abend']]],
    luna: [[['Helene schwebt die Treppe hinab', 'buero', 70, 'licht', 'chef'], ['Schunkeln im Glitzerregen', 'foyer', 60, 'kamera'], ['Umziehen in 30 Sekunden', 'meeting', 60, 'regie'], ['Fan-Choreo zum Refrain', 'kantine', 70, 'regie', 'statisten'], ['Autogramme für die Fans', 'aussen', 45, 'ton', 'aussen', 'abend']]],
    kartoffel: [[['Brot rappt vor der Mauer', 'buero', 65, 'ton', 'chef'], ['Apfelschorle statt Champagner', 'foyer', 60, 'licht'], ['Autotune-Session im Bus', 'meeting', 65, 'ton', 'leise'], ['Die Crew tanzt an der Ecke', 'kantine', 60, 'regie', 'statisten'], ['Tuning-Auto springt die Kreuzung', 'aussen', 55, 'kamera', 'aussen', 'stunt']]],
    sonnenhof: [[['Hilde stellt sich vor', 'foyer', 70, 'ton', 'chef'], ['Die Ferkel wachen auf', 'buero', 75, 'runner', 'tiere', 'morgen'], ['Der Traktor will nicht', 'meeting', 65, 'kamera'], ['Mittagessen mit Kandidaten', 'kantine', 60, 'ton', 'mittag'], ['Suche nach Sau Berta', 'aussen', 60, 'runner', 'aussen', 'tiere']],
      [['Das erste Date (mit Sau)', 'foyer', 65, 'ton', 'chef'], ['Stall ausmisten im Duett', 'buero', 70, 'licht'], ['Das ganze Dorf hilft beim Heu', 'meeting', 60, 'regie', 'statisten'], ['Liebesbrief beim Abendbrot', 'kantine', 55, 'ton', 'abend'], ['Kühe kommen zum Melken', 'aussen', 55, 'runner', 'aussen', 'tiere']]],
    bienen: [[['„Das war Englisch!“', 'foyer', 65, 'ton', 'chef'], ['Rein in den Mischkessel', 'buero', 70, 'kamera'], ['Die Streifen-Maschine', 'meeting', 70, 'ton', 'leise'], ['Mittag in der Werkskantine', 'kantine', 55, 'regie', 'mittag', 'statisten'], ['Der Laster an der Rampe', 'aussen', 60, 'kamera', 'aussen']],
      [['„Klingt komisch, ist aber so“', 'foyer', 65, 'ton', 'chef'], ['Die Kuh im Haarnetz', 'buero', 65, 'licht'], ['Tube für Tube am Band', 'meeting', 75, 'kamera', 'statisten'], ['Zahnputz-Test mit Kindern', 'kantine', 55, 'regie', 'leise'], ['Die Zahnpasta geht auf Reisen', 'aussen', 60, 'kamera', 'aussen', 'abend']]],
    kaese: [[['„Wir machen den Test!“', 'foyer', 70, 'ton'], ['Erstes Team im Rutschentest', 'buero', 70, 'kamera', 'stunt'], ['Experte misst die Rutsche', 'meeting', 65, 'licht', 'chef'], ['XXL-Pommes im Fett-Check', 'kantine', 55, 'ton', 'mittag'], ['Krass! 100 Badegäste im Test', 'aussen', 60, 'regie', 'aussen', 'statisten']],
      [['Selbstversuch: Funda rutscht', 'buero', 70, 'kamera', 'stunt'], ['Besucher in Fußballfeldern', 'foyer', 60, 'regie'], ['Die große Grafik: 42 km/h!', 'meeting', 65, 'licht', 'green'], ['Experte im Fake-Check', 'kantine', 55, 'ton', 'leise', 'chef'], ['Fazit im Abendrot: Unglaublich!', 'aussen', 55, 'kamera', 'aussen', 'abend']]],
    tatort: [[['„Wo waren Sie um 20 Uhr?“', 'foyer', 70, 'ton', 'chef'], ['Fallbesprechung an der Pinnwand', 'buero', 70, 'licht'], ['Die Leiche darf nicht atmen', 'meeting', 60, 'ton', 'leise'], ['Zeugen in der Kantine', 'kantine', 60, 'regie', 'mittag'], ['Absperrband und Blaulicht', 'aussen', 55, 'kamera', 'aussen', 'abend']],
      [['Das Geständnis', 'foyer', 70, 'ton', 'chef'], ['Spurensicherung mit Lupe', 'buero', 65, 'licht'], ['Die zweite Leiche', 'meeting', 60, 'licht'], ['Kommissare streiten beim Kaffee', 'kantine', 55, 'ton', 'leise'], ['Verfolgung über den Bauzaun', 'aussen', 65, 'kamera', 'aussen', 'stunt']]],
    klinik: [[['Dr. Schmalz gesteht seine Liebe', 'foyer', 70, 'ton', 'chef'], ['Visite am Krankenbett', 'buero', 70, 'licht'], ['Not-OP mit Herzmonitor', 'meeting', 60, 'ton', 'leise'], ['Klatsch beim Mittagstablett', 'kantine', 60, 'regie', 'mittag'], ['Rettungswagen mit Blaulicht', 'aussen', 55, 'kamera', 'aussen', 'stunt']],
      [['Zwillinge am Empfang', 'foyer', 70, 'ton', 'chef'], ['Gedächtnisverlust nach Visite', 'buero', 65, 'licht'], ['Liebe unter der OP-Lampe', 'meeting', 60, 'ton', 'leise'], ['Hochzeit in der Cafeteria', 'kantine', 60, 'regie', 'statisten'], ['Flucht im Morgenmantel', 'aussen', 55, 'kamera', 'aussen', 'morgen']]],
    wg: [[['Tobis Drama am Küchentisch', 'foyer', 65, 'ton', 'chef'], ['Streit um die Fernbedienung', 'buero', 70, 'kamera'], ['Spiegelmonolog beim Zähneputzen', 'meeting', 60, 'licht'], ['Die WG-Party eskaliert', 'kantine', 65, 'regie', 'statisten'], ['Auszug mit Tränen', 'aussen', 50, 'kamera', 'aussen', 'abend']],
      [['Tobi und der Vermieter', 'foyer', 65, 'ton', 'chef'], ['Putzplan-Krise', 'buero', 65, 'kamera'], ['Date hinter dem Duschvorhang', 'meeting', 60, 'ton', 'leise'], ['Kater-Frühstück nach der Party', 'kantine', 65, 'licht', 'morgen'], ['Nachbarn tragen Umzugskartons', 'aussen', 50, 'regie', 'aussen', 'statisten']]],
    kobra: [[['Blech springt über die Haube', 'foyer', 70, 'kamera', 'chef', 'stunt'], ['Lagebesprechung im Verkehrslärm', 'buero', 65, 'ton', 'leise'], ['Stunt-Auto wird präpariert', 'meeting', 60, 'licht'], ['Trucker-Plausch am Rasthof', 'kantine', 60, 'regie', 'mittag'], ['Auto fliegt über die Leitplanke', 'aussen', 70, 'kamera', 'aussen', 'stunt']],
      [['Verhör mit Sonnenbrille', 'foyer', 65, 'ton', 'chef'], ['Stau-Panorama mit Statisten', 'buero', 65, 'regie', 'statisten'], ['Schminken für die Explosion', 'meeting', 60, 'licht'], ['Schlägerei am Automaten', 'kantine', 60, 'kamera', 'stunt'], ['Sieben Autos, ein Stau', 'aussen', 75, 'kamera', 'aussen', 'abend']]],
    sternen: [[['Ankunft am Raumschiff', 'buero', 75, 'licht', 'chef'], ['Die Kneipe voller Aliens', 'foyer', 70, 'regie', 'statisten'], ['Raumschlacht vor Green Screen', 'meeting', 80, 'licht', 'green'], ['Lagerfeuer der Rebellen', 'kantine', 65, 'ton', 'abend'], ['Zwei Sonnen über den Dünen', 'aussen', 60, 'kamera', 'aussen', 'morgen']],
      [['„Ich bin dein Hausmeister!“', 'buero', 75, 'ton', 'chef'], ['Kopfgeldjäger am Tresen', 'foyer', 70, 'kamera'], ['Todessternchen-Angriff', 'meeting', 80, 'licht', 'green'], ['Droiden-Reparatur im Lager', 'kantine', 65, 'licht'], ['Blechhaufen läuft durch Sand', 'aussen', 60, 'kamera', 'aussen', 'stunt']],
      [['Der letzte Leuchtschwert-Kampf', 'foyer', 70, 'kamera', 'chef'], ['Startklar für den letzten Flug', 'buero', 70, 'licht', 'morgen'], ['Graben-Flug vor Green Screen', 'meeting', 75, 'licht', 'green'], ['Ordensverleihung im Lager', 'kantine', 60, 'regie', 'statisten'], ['Das Sternchen explodiert', 'aussen', 65, 'kamera', 'aussen', 'stunt']]],
    western: [[['Gandulf versperrt den Weg', 'foyer', 70, 'ton', 'chef'], ['Hobbits am runden Türchen', 'buero', 65, 'licht'], ['Markttag im Auenland', 'meeting', 75, 'regie', 'statisten'], ['Festessen auf der Wiese', 'kantine', 65, 'ton', 'mittag'], ['Die Gefährten brechen auf', 'aussen', 60, 'kamera', 'aussen', 'morgen']],
      [['Gandulf verliert seinen Hut', 'foyer', 70, 'ton', 'chef'], ['Die Socken-Karte', 'buero', 65, 'licht'], ['Ponys scheuen am Markt', 'meeting', 75, 'runner', 'tiere'], ['Feuerwerk über der Festwiese', 'kantine', 60, 'kamera', 'stunt', 'abend'], ['Pony-Ritt über den Hügel', 'aussen', 60, 'runner', 'aussen', 'tiere']],
      [['„Mein Schaaatz!“ (die Socke)', 'foyer', 65, 'ton', 'chef', 'leise'], ['Der Rat der Völker', 'buero', 65, 'regie', 'statisten'], ['Puppen-Drache über dem Markt', 'meeting', 70, 'kamera', 'stunt'], ['Die Krönung auf der Festwiese', 'kantine', 60, 'licht', 'abend'], ['Der lange Abschied', 'aussen', 70, 'kamera', 'aussen']]],
    amour: [[['„Blond. James Blond.“', 'foyer', 70, 'ton', 'chef'], ['Q zeigt neue Gadgets', 'buero', 65, 'licht'], ['Ski-Jagd vor Green Screen', 'meeting', 75, 'licht', 'green'], ['Martini, geschüttelt', 'kantine', 60, 'ton', 'leise'], ['Hubschrauber hebt ab', 'aussen', 60, 'kamera', 'aussen', 'stunt']],
      [['Bösewicht mit Katze', 'foyer', 75, 'runner', 'chef', 'tiere'], ['Laser-Uhr schneidet den Tisch', 'buero', 65, 'licht'], ['Unterwasser-Kampf (grün)', 'meeting', 70, 'licht', 'green'], ['Casino-Gala im Smoking', 'kantine', 60, 'regie', 'statisten'], ['Sportwagen-Jagd am Heliport', 'aussen', 60, 'kamera', 'aussen', 'stunt']],
      [['„Wir haben Sie erwartet“', 'foyer', 75, 'ton', 'chef'], ['Countdown der Grill-Bombe', 'buero', 65, 'kamera'], ['Fallschirmsprung (grün)', 'meeting', 70, 'licht', 'green'], ['Die Gala-Explosion', 'kantine', 60, 'kamera', 'stunt'], ['Der Abschiedskuss am Heli', 'aussen', 60, 'kamera', 'aussen', 'abend']]],
    furios: [[['Dom redet über Familie', 'foyer', 70, 'ton', 'chef', 'leise'], ['Start mit Nitro-Knopf', 'buero', 65, 'kamera', 'stunt'], ['Reifenwechsel in 3 Sekunden', 'meeting', 70, 'kamera'], ['Dom wendet die Würstchen', 'kantine', 65, 'regie', 'mittag'], ['Burnout, bis die Reifen qualmen', 'aussen', 60, 'kamera', 'aussen', 'abend']],
      [['Dom hebt ein Auto (aus Pappe)', 'foyer', 70, 'ton', 'chef'], ['Straßenrennen mit Zuschauern', 'buero', 65, 'regie', 'statisten'], ['Crash in den Reifenstapel', 'meeting', 70, 'kamera', 'stunt'], ['Neon-Barbecue am Grillplatz', 'kantine', 60, 'ton', 'abend'], ['Die Viertelmeile', 'aussen', 65, 'kamera', 'aussen', 'morgen']],
      [['„Ich hab Familie.“ (Showdown)', 'foyer', 70, 'ton', 'chef'], ['Tresor am Abschleppseil', 'buero', 70, 'kamera', 'stunt'], ['Motor-Tuning im Neonlicht', 'meeting', 65, 'licht'], ['Siegerfeier mit der Familie', 'kantine', 60, 'regie', 'statisten'], ['Der große Sprung', 'aussen', 70, 'kamera', 'aussen', 'stunt']]],
    matratze: [[['Rote oder blaue Pille?', 'foyer', 70, 'ton', 'chef', 'leise'], ['Zahlenregen auf dem Dach', 'buero', 65, 'licht'], ['Kugeln ausweichen (grün)', 'meeting', 80, 'licht', 'green'], ['Rave in der Unterwelt', 'kantine', 65, 'regie', 'statisten'], ['Das klingelnde Telefon', 'aussen', 55, 'kamera', 'aussen', 'abend']],
      [['„Es gibt keinen Löffel“', 'foyer', 70, 'ton', 'chef'], ['Sprung von Dach zu Dach', 'buero', 70, 'kamera', 'stunt'], ['Wandlauf vor Green Screen', 'meeting', 75, 'licht', 'green'], ['Das Orakel backt Kekse', 'kantine', 60, 'ton', 'leise'], ['Agent Schmidt rückt an', 'aussen', 65, 'kamera', 'aussen', 'morgen']],
      [['Nemo fliegt (an Seilen)', 'foyer', 70, 'kamera', 'chef', 'stunt'], ['Der Architekt redet lange', 'buero', 70, 'ton', 'leise'], ['Endkampf im Regen (grün)', 'meeting', 80, 'licht', 'green'], ['Hundert Agenten Schmidt', 'kantine', 60, 'regie', 'statisten'], ['Nemo blickt über die Stadt', 'aussen', 60, 'kamera', 'aussen', 'morgen']]],
    zeitreise: [[['Doc Blitz erklärt die Zeitreise', 'foyer', 70, 'ton', 'chef'], ['Der Blitz-Flyer am Uhrturm', 'buero', 65, 'kamera', 'morgen'], ['Der Trabi verschwindet', 'meeting', 80, 'kamera', 'stunt'], ['Tanzabend 1955', 'kantine', 65, 'regie', 'statisten'], ['Blitz über der Hauptstraße', 'aussen', 60, 'licht', 'aussen', 'abend']],
      [['„1,21 Kilowatt!“', 'foyer', 70, 'ton', 'chef'], ['Brief aus dem Jahr 1885', 'buero', 65, 'licht'], ['Fluxkompensator glüht', 'meeting', 75, 'licht'], ['Marvin spielt zu laut Gitarre', 'kantine', 60, 'ton', 'leise'], ['Schwebebrett-Verfolgung', 'aussen', 65, 'kamera', 'aussen', 'stunt']],
      [['Doc kommt aus der Zukunft', 'foyer', 70, 'ton', 'chef'], ['Familienfoto am Rathaus', 'buero', 65, 'regie', 'statisten'], ['Der fliegende Trabi', 'meeting', 80, 'kamera', 'stunt'], ['Der erste Kuss beim Ball', 'kantine', 60, 'licht', 'abend'], ['88 km/h!', 'aussen', 65, 'kamera', 'aussen', 'morgen']]],
    jurassic: [[['Willkommen am Parktor!', 'foyer', 70, 'ton', 'chef'], ['Der T-Rex blinzelt', 'buero', 65, 'licht'], ['Ein Dino-Ei knackt leise', 'meeting', 80, 'ton', 'leise'], ['Buffet im Besucherzelt', 'kantine', 65, 'regie', 'mittag'], ['Das zitternde Wasserglas', 'aussen', 60, 'kamera', 'aussen']],
      [['„Das Leben findet einen Weg“', 'foyer', 70, 'ton', 'chef'], ['Plötzlich ist der Strom weg', 'buero', 65, 'licht', 'abend'], ['Kontrollpult neu starten', 'meeting', 80, 'licht'], ['Touristen fliehen aus dem Zelt', 'kantine', 60, 'regie', 'statisten'], ['T-Rex jagt den Jeep', 'aussen', 65, 'kamera', 'aussen', 'stunt']],
      [['Grabbel klettert aufs Tor', 'foyer', 70, 'kamera', 'chef', 'stunt'], ['Hühner spielen Raptoren', 'buero', 65, 'runner', 'tiere'], ['Neustart im Brutlabor', 'meeting', 75, 'licht'], ['Abschiedsfeier im Zelt', 'kantine', 60, 'regie', 'statisten'], ['Flucht mit dem Jeep', 'aussen', 60, 'kamera', 'aussen', 'abend']]]
  };
  var PFX = ['s', 'b', 'c'];
  DS.KUNDEN.forEach(function (k) {
    var t = S[k.id]; if (!t) return;
    var tage = t.map(function (tag, d) {
      return tag.map(function (z, i) {
        var o = { id: PFX[d] + (i + 1), titel: z[0], zone: z[1], dauer: z[2], skill: z[3], h: [] };
        z.slice(4).forEach(function (f) { if (f === 'chef' || f === 'aussen') o[f] = true; else o.h.push(f); });
        return o;
      });
    });
    k.szenen = tage[0]; k.tage = tage.length > 1 ? tage.slice(1) : null;
  });
})();

// ---------- Star-Zeiten: je Auftrag und Drehtag verschieden (v0.11.1) ----------
DS.STAR_ARTEN = {
  bis13: { bis: 13 * 60 }, bis1130: { bis: 11 * 60 + 30 }, ab11: { von: 11 * 60 }, ab14: { von: 14 * 60 },
  mitte: { von: 10 * 60, bis: 15 * 60 }, frei: null
};
DS.STARZEIT = {
  kowalski: ['bis13'], kruemel: ['ab11'], pfennig: ['mitte'], frischfix: ['frei'], knusper: ['bis1130'], blubb: ['ab14'],
  blechwolf: ['ab11'], luna: ['bis13'], kartoffel: ['ab14'], sonnenhof: ['frei', 'bis13'], bienen: ['mitte', 'frei'], kaese: ['bis13', 'ab11'],
  tatort: ['bis13', 'ab14'], klinik: ['ab11', 'mitte'], wg: ['ab14', 'frei'], kobra: ['mitte', 'bis13'],
  sternen: ['bis13', 'ab11', 'frei'], western: ['ab14', 'bis1130', 'mitte'], amour: ['mitte', 'bis13', 'ab11'], furios: ['ab11', 'frei', 'bis13'],
  matratze: ['ab14', 'mitte', 'bis1130'], zeitreise: ['frei', 'ab11', 'bis13'], jurassic: ['bis1130', 'ab14', 'mitte']
};
// Fenster des Stars fuer diesen Auftrag/Drehtag: { von?, bis? } oder null (den ganzen Tag da)
DS.starFenster = function (k) { var m = DS.schnellMod && DS.schnellMod(); if (m && m.star) return m.star; var l = DS.STARZEIT[k.id] || ['bis13']; return DS.STAR_ARTEN[l[Math.min(l.length, k.starTag || 1) - 1]] || null; };
DS.starText = function (k) { var f = DS.starFenster(k); if (!f) return 'den ganzen Tag da';
  if (f.von && f.bis) return 'nur ' + DS.uhr(f.von) + '–' + DS.uhr(f.bis) + ' da'; return f.von ? 'erst ab ' + DS.uhr(f.von) + ' da' : 'nur bis ' + DS.uhr(f.bis) + ' da'; };
(function () { var alt = DS.tagKunde; DS.tagKunde = function (k, tag) { var t = alt(k, tag); if (t === k) { t = Object.create(k); t.szenen = k.szenen; } t.starTag = tag || 1; return t; }; })();

// ---------- Crew-Bedarf eines Auftrags (ueber alle Drehtage): was die Szenen von jeder Rolle verlangen ----------
DS.HERAUS_ROLLE = { stunt: 'kamera', statisten: 'regie', green: 'licht', leise: 'ton', tiere: 'runner' };
DS.crewBedarf = function (k) {
  var b = {}; DS.ROLLEN.forEach(function (r) { b[r.id] = { szenen: 0, heraus: {}, anzahl: 0, icons: '' }; });
  [k.szenen].concat(k.tage || []).forEach(function (tag) { tag.forEach(function (sz) {
    if (b[sz.skill]) b[sz.skill].szenen++;
    (sz.h || []).forEach(function (h) { var r = DS.HERAUS_ROLLE[h]; if (!r) return; b[r].heraus[h] = (b[r].heraus[h] || 0) + 1; b[r].anzahl++; b[r].icons += DS.HERAUS[h].icon; });
  }); });
  DS.ROLLEN.forEach(function (r) { var x = b[r.id], jede = r.id === 'regie' || r.id === 'kamera';
    x.empfehlung = x.anzahl >= 1 ? '★5 holt eine Klappe mehr' : (jede ? '★3 solide' : '★2 reicht oft');
    var teile = Object.keys(x.heraus).map(function (h) { return x.heraus[h] + '× ' + DS.HERAUS[h].icon + ' ' + DS.HERAUS[h].name; });
    x.text = r.name + ': ' + (teile.length ? teile.join(', ') : (jede ? 'zählt bei jeder Szene' : !x.szenen ? 'keine besonderen Szenen' : x.szenen + ' Szene' + (x.szenen === 1 ? '' : 'n') + ' mit Schwerpunkt')) + ' – ' + x.empfehlung;
  });
  return b;
};

// Legende der Drehtag-Dispo (kurz = bei vielen Zeitfenstern)
DS.dispoLegende = function (fenster, kurz) {
  var leg = [[kurz ? '★' : '★ Star', DS.COL.gelb]];
  fenster.forEach(function (h) { leg.push([DS.HERAUS[h].icon, DS.HERAUS[h].farbe]); });
  leg.push([kurz ? '☂' : '☂ Regen', DS.COL.hblau], [kurz ? '| Pause' : '| Pause spät.', DS.COL.hgruen], ['| Feierabend', DS.COL.rot], ['– Überstd.', DS.COL.orange]);
  return leg;
};
DS.legendeBreite = function (leg) { return leg.reduce(function (a, e) { return a + DS.textBreite(e[0]) + 6; }, 0) - 6; };
// Textbreite in Pixeln mit der echten Pixelschrift (wie DS.txt)
DS.textBreite = function (str) {
  var w = 0; (DS.clean ? DS.clean(str) : str).split('').forEach(function (c) {
    var g = DS.GLYPHS && DS.GLYPHS[c], mi = 9, ma = -1;
    if (g) g.forEach(function (r) { r.split('').forEach(function (ch, x) { if (ch === 'X') { mi = Math.min(mi, x); ma = Math.max(ma, x); } }); });
    w += ma < 0 ? 4 : ma - mi + 2;
  });
  return Math.max(0, w - 1);
};

// ---------- Ereignisse an den Drehort binden (0.13.2) ----------
// Sets, die komplett draussen liegen: dort gibt es keine Leuchtstoffroehren, Glastueren oder Etagen
DS.DRAUSSEN = { blubb: 1, blechwolf: 1, kartoffel: 1, kaese: 1, kobra: 1, sternen: 1, western: 1, furios: 1, matratze: 1, zeitreise: 1, jurassic: 1 };
(function () {
  function setze(id, f) { DS.EVENTS.forEach(function (e) { if (e.id === id) f(e); }); }
  [['ws_kunde_probe', ['frischfix']], ['ws_regal', ['frischfix']], ['ws_food', ['knusper']],
   ['tauben', ['kowalski', 'kruemel', 'pfennig', 'frischfix']], ['zwerge', ['kowalski', 'kruemel', 'pfennig', 'frischfix']],
   ['autokran', ['kowalski', 'kruemel', 'pfennig', 'frischfix']],
   ['dk_ferkel', ['sonnenhof']], ['se_publikum', ['wg']], ['se_crash', ['kobra']], ['se_blut', ['tatort', 'klinik', 'kobra']],
   ['ki_nitro', ['furios']], ['ki_zeit', ['zeitreise']], ['ki_dino', ['jurassic']], ['ki_zeitlupe', ['matratze']], ['ki_pferd', ['western', 'zeitreise']]
  ].forEach(function (z) { setze(z[0], function (e) { e.kunde = z[1]; }); });
  ['flackern', 'spiegel', 'sicherung'].forEach(function (id) { setze(id, function (e) { e.drinnen = true; }); });
  setze('mv_fans', function (e) { e.text = '200 Fans haben vom Dreh erfahren und drängen sich am Absperrgitter. Sie wollen rein. Sehr laut.'; });
  setze('mv_nachbar', function (e) { e.text = 'Ein Nachbar steht im Bademantel am Absperrband. Es ist zu laut. Es ist ein Musikvideo. Er versteht es nicht.'; });
  setze('se_continuity', function (e) { e.text = e.text.replace('die Kommissarin', 'die Hauptdarstellerin'); });
  setze('ki_presse', function (e) { e.text = e.text.replace('auf dem Dach des Saloons', 'auf dem Dach der Kulisse'); });
})();

// ---------- Eigene Ereignisse je Auftrag (0.13.2): passend zum Set, gegen Wiederholungen ----------
(function () {
  function E(kunde, id, typ, an, titel, text, opt, ignor) {
    var k = DS.KUNDEN.filter(function (x) { return x.id === kunde; })[0];
    DS.EVENTS.push({ id: id, art: [k.stufe || 'imagefilm'], kunde: [kunde], typ: typ, an: an, titel: titel, text: text, opt: opt, ignor: ignor });
  }
  // Werbespots
  E('frischfix', 'lx_pfand', 'skurril', 'runner', 'Pfandautomat', 'Der Pfandautomat am Eingang piept bei jeder Flasche. Eine Rentnerin bringt 300 Flaschen. Einzeln.',
    [{ t: 'Rentnerin als Statistin einbauen', zeit: 5, kunde: 6, info: 'Sie lächelt in die Kamera. Natürlich. Unbezahlbar.' },
     { t: 'Pfandbon abkaufen, Automat aus', geld: -60, spar: 5, info: 'Für 7,50 € Pfand zahlt ihr 60 €. Ruhe.' },
     { t: 'Ton wegfiltern', skill: 'ton', zeit: 10, info: 'Das Piepen ist weg. Fast.' }], { zeit: 25, info: 'Piep. Piep. Piep. Die Takes sind unbrauchbar.' });
  E('frischfix', 'lx_banane', 'real', 'kunde', 'Braune Bananen', 'Frau Kirr hat die Bananen für ihre Szene in die Sonne gelegt. Jetzt sind sie braun. „Reifer ist ehrlicher.“',
    [{ t: 'Neue Bananen aus dem Laden holen', zeit: 10, geld: -15, info: 'Gelb, krumm, perfekt.' },
     { t: 'Mit Farbe nachhelfen', skill: 'licht', zeit: 5, risiko: { p: 0.5, gut: { info: 'Im Licht sehen sie frisch aus.' }, schlecht: { qual: -1, info: 'Sie sehen jetzt gelb lackiert aus. Weil sie es sind.' } } },
     { t: 'Frau Kirr überreden: Bananenbrot!', kunde: -4, stimm: 4, info: 'Sie ist beleidigt. Die Crew isst Bananenbrot.' }], { kunde: -10, info: 'Im Spot liegen braune Bananen. Frau Kirr findet es „authentisch“.' });
  E('knusper', 'kn_tiger', 'real', 'runner', 'Tiger schwitzt', 'Im Tigerkostüm sind es 38 Grad. Der Tiger will nur noch mit Ventilator weiterspielen. Der Ventilator ist im Bild.',
    [{ t: 'Kühlpause mit Eis am Stiel', zeit: 15, stimm: 6, info: 'Der Tiger ist wieder froh. Und klebrig.' },
     { t: 'Ventilator hinter die Packung stellen', skill: 'kamera', zeit: 5, info: 'Die Mähne weht heroisch. Zufall wird Stil.' },
     { t: 'Durchziehen, Kostüm ist Kostüm', stimm: -8, kunde: -3, info: 'Der Tiger lächelt. Gequält.' }], { stimm: -12, info: 'Der Tiger bricht mitten im Take zusammen. Dramatisch.' });
  E('knusper', 'kn_milch', 'skurril', 'licht', 'Milch ist Leim', 'Für die perfekte Zeitlupe nimmt die Food-Stylistin Holzleim statt Milch. Die Flakes kleben jetzt an der Schüssel. Und am Ton.',
    [{ t: 'Echte Milch, mehr Takes', zeit: 20, info: 'Die Flakes werden matschig, aber ehrlich.' },
     { t: 'Gegenlicht, damit es nach Milch aussieht', skill: 'licht', zeit: 5, info: 'Strahlend weiß. Und völlig ungenießbar.' },
     { t: 'Agentur fragen', zeit: 10, kunde: 3, info: 'Die Agentur findet Leim „mutig“.' }], { qual: -1, info: 'Der Leim glänzt komisch im Bild.' });
  E('blubb', 'kb_schnee', 'real', 'licht', 'Kunstschnee schmilzt', 'Es sind 31 Grad. Der Kunstschnee auf den Tannen wird zu Kunst-Matsch. Der Weihnachtsmann schwitzt durch den Bart.',
    [{ t: 'Neuen Schnee aus der Kanone', geld: -120, zeit: 10, info: 'Frischer Pulverschnee. Für zehn Minuten.' },
     { t: 'Schatten bauen und schneller drehen', skill: 'licht', spar: 5, info: 'Im Schatten hält der Winter durch.' },
     { t: 'Sommer-Weihnacht als Idee verkaufen', risiko: { p: 0.4, gut: { kunde: 10, info: 'Die Agentur liebt „Weihnachten unter Palmen“.' }, schlecht: { kunde: -12, info: 'Herr Sprudel will Schnee. Echten.' } } }], { qual: -1, info: 'Die Tannen tropfen sichtbar.' });
  E('blubb', 'kb_truck', 'skurril', 'runner', 'Truck-Hupe', 'Der Weihnachtstruck hat eine Melodiehupe. Sie spielt „Jingle Bells“. Sie lässt sich nicht abstellen.',
    [{ t: 'Fahrer sucht die Sicherung', zeit: 15, info: 'Nach 15 Minuten: Stille. Und ein Seufzen der ganzen Crew.' },
     { t: 'Hupe in den Spot einbauen', skill: 'ton', kunde: 5, info: 'Der Jingle passt erstaunlich gut zur Musik.' },
     { t: 'Truck wegfahren lassen', zeit: 10, qual: -1, info: 'Ohne Truck fehlt das Herz des Spots.' }], { zeit: 20, stimm: -6, info: 'Jingle Bells. Den ganzen Tag. Alle summen genervt mit.' });
  // Musikvideos
  E('blechwolf', 'bw_feuer', 'real', 'licht', 'Feuerfässer qualmen', 'Die Feuerfässer qualmen pechschwarz. Der Wind dreht. Die Band ist nicht mehr zu sehen. Nur noch zu hören. Gerade so.',
    [{ t: 'Fässer umstellen', zeit: 15, info: 'Der Rauch zieht ab. Die Muskeln glänzen wieder.' },
     { t: 'Rauch als Effekt nutzen', skill: 'licht', kunde: 6, info: 'Silhouetten im Rauch. Zill ist begeistert.' },
     { t: 'Weiterdrehen und hoffen', risiko: { p: 0.5, gut: { info: 'Der Wind dreht zurück.' }, schlecht: { qual: -1, stimm: -4, info: 'Alle husten im Takt.' } } }], { qual: -1, info: 'Die halbe Szene ist schwarzer Rauch.' });
  E('blechwolf', 'bw_rrr', 'skurril', 'ton', 'Das rollende R', 'Zill rollt das R so heftig, dass die Mikros übersteuern. „Rrrammstein“ hat er bei der Tonprobe gesagt. Der Pegel ist tot.',
    [{ t: 'Mikro weiter weg stellen', skill: 'ton', zeit: 5, info: 'Das R rollt jetzt in sicherer Entfernung.' },
     { t: 'Zill bitten, leiser zu rollen', risiko: { p: 0.3, gut: { info: 'Er rollt nur noch mittel.' }, schlecht: { kunde: -8, info: 'Zill ist beleidigt. Er rollt jetzt aus Prinzip lauter.' } } },
     { t: 'Neues Mikro besorgen', geld: -90, zeit: 15, info: 'Das Ersatzmikro hält dem R stand.' }], { qual: -1, info: 'Jedes R knarzt im Ton.' });
  E('luna', 'ln_treppe', 'real', 'runner', 'Glitzertreppe glatt', 'Auf der Showtreppe liegt so viel Glitzer, dass sie spiegelglatt ist. Helene soll sie in High Heels hinabschweben.',
    [{ t: 'Treppe absaugen', zeit: 15, info: 'Sicher, aber nur noch halb so glitzernd.' },
     { t: 'Rutschfeste Sohlen aufkleben', geld: -40, zeit: 5, info: 'Sie schwebt. Ohne zu rutschen.' },
     { t: 'Einfach vorsichtig sein', risiko: { p: 0.6, gut: { info: 'Elegant wie immer.' }, schlecht: { zeit: 20, stimm: -6, info: 'Sie rutscht. Lächelnd. Bis ganz nach unten.' } } }], { zeit: 25, info: 'Erst ein Sturz, dann eine lange Pause.' });
  E('luna', 'ln_publikum', 'skurril', 'kunde', 'Schunkel-Publikum', 'Das Studiopublikum schunkelt im falschen Takt. Seit dem dritten Refrain. Und es ist ansteckend.',
    [{ t: 'Einklatscher anheizen lassen', zeit: 10, kunde: 4, info: 'Nach drei Anläufen schunkeln alle gleich.' },
     { t: 'Nur Nahaufnahmen von Helene', skill: 'kamera', info: 'Wer schunkelt, ist nicht mehr im Bild.' },
     { t: 'Metronom auf die Leinwand', geld: -30, zeit: 5, info: 'Das Publikum folgt dem Blinken. Fast.' }], { qual: -1, info: 'Im Video schunkelt die halbe Halle gegen den Takt.' });
  E('kartoffel', 'kf_spaeti', 'skurril', 'runner', 'Späti-Besitzer', 'Der Späti-Besitzer will, dass sein Laden im Video vorkommt. Sonst dreht er die Musik in seinem Laden auf. Er hat die Boxen schon raus.',
    [{ t: 'Späti groß ins Bild', kunde: -3, zeit: 5, info: 'Brot findet es „real“. Die Plattenfirma nicht.' },
     { t: 'Apfelschorle für alle kaufen', geld: -80, stimm: 5, info: 'Er ist versöhnt. Die Crew auch.' },
     { t: 'Verhandeln', skill: 'regie', zeit: 5, info: 'Ein kurzer Schwenk über sein Schild. Alle zufrieden.' }], { zeit: 20, info: 'Schlager aus dem Späti. Laut. Stundenlang.' });
  E('kartoffel', 'kf_bus', 'real', 'ton', 'Tonstudio im Bus', 'Im Tonstudio-Bus ist die Batterie leer. Kein Strom, kein Beat. Brot rappt jetzt a cappella. Er klingt wie eine Kartoffel.',
    [{ t: 'Starthilfe vom Tuning-Auto', zeit: 15, info: 'Der Bass bebt wieder. Das Tuning-Auto auch.' },
     { t: 'Aggregat mieten', geld: -150, zeit: 5, info: 'Strom aus der Kiste. Brummt leise.' },
     { t: 'A cappella als Stil verkaufen', risiko: { p: 0.4, gut: { kunde: 8, info: '„Unplugged!“ Die Fans lieben es.' }, schlecht: { kunde: -10, info: 'Die Plattenfirma will den Beat zurück.' } } }], { qual: -1, info: 'Die Szene hat keinen Beat. Und kein Gefühl.' });
  // TV-Sendungen
  E('sonnenhof', 'sh_kandidat', 'skurril', 'regie', 'Der Kandidat', 'Der Kandidat für Hilde ist da. Er hat Blumen dabei. Für die Sau. Hilde ist irritiert. Die Sau nicht.',
    [{ t: 'Einfach laufen lassen', kunde: 8, zeit: 10, info: 'Echtes Fernsehen. Die Redaktion jubelt.' },
     { t: 'Die Szene neu stellen', skill: 'regie', zeit: 5, info: 'Jetzt bekommt Hilde die Blumen. Sie lacht.' },
     { t: 'Pause für alle', stimm: 4, zeit: 15, info: 'Die Sau frisst die Blumen. Problem gelöst.' }], { kunde: -6, info: 'Der Moment ist weg. Die Blumen auch.' });
  E('sonnenhof', 'sh_gestank', 'real', 'ton', 'Güllewagen', 'Der Nachbar fährt Gülle. Direkt neben dem Interview. Die Crew atmet nur noch durch den Mund. Der Ton hört das.',
    [{ t: 'Warten, bis er fertig ist', zeit: 20, info: 'Danach riecht es nur noch normal nach Bauernhof.' },
     { t: 'Interview in die Küche verlegen', skill: 'ton', zeit: 10, info: 'Drinnen ist es ruhig. Und es riecht nach Kuchen.' },
     { t: 'Nachbar fragen, ob er mitspielt', risiko: { p: 0.5, gut: { kunde: 6, info: 'Er erzählt vom Landleben. Großartig.' }, schlecht: { zeit: 15, info: 'Er erzählt vom Landleben. Sehr lange.' } } }], { stimm: -8, info: 'Alle drehen mit Wäscheklammer auf der Nase.' });
  E('tatort', 'tt_leiche', 'skurril', 'regie', 'Die Leiche niest', 'Die Leiche hat Heuschnupfen. Sie niest in jedem Take. Die Kommissare lachen jedes Mal.',
    [{ t: 'Antihistaminikum aus der Apotheke', geld: -20, zeit: 15, info: 'Die Leiche ist wieder still. Wie es sich gehört.' },
     { t: 'Mit Tuch abdecken', skill: 'regie', zeit: 5, info: 'Ein dramatisches Tuch. Und darunter ein Niesen.' },
     { t: 'Niesen ins Drehbuch: „Er lebt!“', risiko: { p: 0.3, gut: { kunde: 10, info: 'Der Sender liebt den Twist.' }, schlecht: { kunde: -10, info: 'Der Sender will eine richtige Leiche.' } } }], { zeit: 20, info: 'Hatschi. Schnitt. Hatschi. Schnitt.' });
  E('tatort', 'tt_blaulicht', 'real', 'licht', 'Blaulicht blinkt falsch', 'Das Blaulicht am Polizeiwagen blinkt im Takt der Kamera. Auf dem Monitor ist es immer aus.',
    [{ t: 'Verschluss anpassen', skill: 'kamera', zeit: 5, info: 'Jetzt blinkt es auch im Bild.' },
     { t: 'Blaues Licht von außen dazu', skill: 'licht', zeit: 10, info: 'Mit Folie und Lampe: Blaulicht deluxe.' },
     { t: 'In der Nachbearbeitung retten', geld: -100, info: 'Der Cutter malt das Blaulicht nach. Teuer.' }], { qual: -1, info: 'Ein Polizeieinsatz ohne Blaulicht.' });
  E('klinik', 'kl_piepen', 'real', 'ton', 'Herzmonitor piept', 'Der Requisiten-Herzmonitor piept in einem echten Rhythmus. Der Notarzt-Berater sagt: „Der Patient hat Vorhofflimmern.“',
    [{ t: 'Monitor stumm, Ton später', skill: 'ton', zeit: 5, info: 'Das Piepen kommt sauber aus der Konserve.' },
     { t: 'Berater einbauen', kunde: 6, zeit: 10, info: 'Jetzt stimmt alles. Medizinisch korrekt kitschig.' },
     { t: 'Ignorieren, Fernsehen ist Fernsehen', kunde: -4, info: 'Ein paar Ärzte werden Leserbriefe schreiben.' }], { kunde: -6, info: 'Im Netz lachen alle über das Flimmern.' });
  E('klinik', 'kl_kittel', 'skurril', 'runner', 'Kittel vertauscht', 'Die Wäscherei hat die Arztkittel vertauscht. Dr. Schmalz trägt jetzt einen Kittel mit „Lieselotte“ auf der Brust.',
    [{ t: 'Namensschild überkleben', zeit: 5, info: 'Jetzt steht da „Dr. Schm…“. Reicht.' },
     { t: 'Kittel aus dem echten Krankenhaus leihen', geld: -40, zeit: 15, info: 'Echt. Und sehr gestärkt.' },
     { t: 'Ins Drehbuch: Er hat ihn geliehen', skill: 'regie', kunde: 4, info: 'Neue Nebenhandlung: Wer ist Lieselotte?' }], { qual: -1, info: '„Lieselotte“ ist in jeder Nahaufnahme.' });
  E('wg', 'wg_kater', 'skurril', 'regie', 'Echter Kater', 'Die Darsteller haben gestern die WG-Party „zur Einfühlung“ echt gefeiert. Heute spielen sie den Kater. Sehr echt.',
    [{ t: 'Kaffee und Brötchen für alle', geld: -40, zeit: 10, stimm: 6, info: 'Die Augen gehen langsam wieder auf.' },
     { t: 'Kater-Szene vorziehen', skill: 'regie', spar: 5, kunde: 4, info: 'Method Acting! Die Szene ist großartig.' },
     { t: 'Strenge Ansage', stimm: -8, info: 'Alle sind wach. Und schlecht gelaunt.' }], { zeit: 20, info: 'Alle spielen in Zeitlupe.' });
  E('wg', 'wg_vermieter', 'real', 'kunde', 'Echter Vermieter', 'Der echte Vermieter der Altbau-Kulisse steht in der Tür. Er will wissen, wer die Dielen mit Bierkästen zerkratzt.',
    [{ t: 'Unterschreiben, dass ihr das zahlt', geld: -150, info: 'Er geht. Mit einer Kopie.' },
     { t: 'Als Gaststar einladen', risiko: { p: 0.5, gut: { kunde: 8, info: 'Er spielt den Vermieter. Grandios grimmig.' }, schlecht: { zeit: 20, info: 'Er will jede Szene nochmal. Mit Zollstock.' } } },
     { t: 'Teppich drüberlegen', skill: 'runner', zeit: 5, info: 'Was man nicht sieht, ist nicht da.' }], { zeit: 25, stimm: -4, info: 'Er misst jede Diele aus. Während ihr dreht.' });
  E('kobra', 'ko_leitplanke', 'real', 'runner', 'Autobahn nicht gesperrt', 'Die Autobahnmeisterei hat die Sperrung für morgen eingetragen. Heute fahren echte Lastwagen. Neben dem Stunt.',
    [{ t: 'Polizei um Hilfe bitten', zeit: 20, info: 'Die Polizei sperrt. Und will Autogramme.' },
     { t: 'Nur Nahaufnahmen hinter der Leitplanke', skill: 'kamera', zeit: 5, qual: -1, info: 'Sicher, aber ohne große Totale.' },
     { t: 'Lastwagen in den Hintergrund einbauen', risiko: { p: 0.5, gut: { kunde: 8, info: 'Echter Verkehr! Mehr Action geht nicht.' }, schlecht: { zeit: 25, info: 'Ein Lastwagen hupt die ganze Szene kaputt.' } } }], { zeit: 30, info: 'Stunt verschoben, bis der Verkehr nachlässt.' });
  E('kobra', 'ko_pylonen', 'skurril', 'kamera', 'Pylonen-Klau', 'Jemand hat alle Pylonen der Unfallstelle eingesammelt. Die Raststätte verkauft sie jetzt als „Kobra-Souvenir“.',
    [{ t: 'Pylonen zurückkaufen', geld: -90, zeit: 10, info: 'Mit Rabatt. Weil ihr das Original seid.' },
     { t: 'Mit Kreide auf den Asphalt malen', skill: 'licht', zeit: 5, info: 'Im Gegenlicht sieht es fast wie Pylonen aus.' },
     { t: 'Szene ohne Absperrung', kunde: -6, info: 'Der Sender fragt nach Sicherheit. Zu Recht.' }], { qual: -1, info: 'Die Unfallstelle wirkt sehr spontan.' });
  // Kino
  E('sternen', 'st_sand', 'real', 'kamera', 'Sand im Getriebe', 'Der Wüstenwind bläst Sand in jede Ritze. In die Kamera, die Droiden und das Leuchtschwert. Alles knirscht.',
    [{ t: 'Kamera in Folie packen', skill: 'kamera', zeit: 10, info: 'Sieht aus wie ein Pausenbrot. Funktioniert.' },
     { t: 'Windschutz aus Planen bauen', zeit: 15, stimm: -3, info: 'Die Wüste hat jetzt eine Wand.' },
     { t: 'Sand als Atmosphäre nutzen', risiko: { p: 0.5, gut: { kunde: 8, info: 'Episch. Die Dünen leben.' }, schlecht: { geld: -200, info: 'Das Objektiv ist zerkratzt.' } } }], { qual: -1, info: 'Alles knirscht und rauscht.' });
  E('sternen', 'st_alien', 'skurril', 'regie', 'Alien hat Hunger', 'Das Alien in der Weltraum-Kneipe kann im Kostüm nichts essen. Es isst trotzdem. Durch die Nase des Kostüms.',
    [{ t: 'Pause zum Abschminken', zeit: 20, stimm: 5, info: 'Das Alien isst Gulasch. Wie ein Mensch.' },
     { t: 'Strohhalm durchs Kostüm', geld: -10, zeit: 5, info: 'Es trinkt Suppe. Durch den Rüssel. Perfekt.' },
     { t: 'Alien bleibt hungrig', stimm: -6, info: 'Das Alien knurrt. Echt.' }], { stimm: -8, info: 'Das Alien isst während der Szene. Sichtbar.' });
  E('western', 'hr_tuer', 'skurril', 'kamera', 'Zu runde Tür', 'Die Hobbit-Tür ist so klein, dass Gandulf nur auf Knien durchkommt. Er hat ein künstliches Knie. Und eine Meinung.',
    [{ t: 'Perspektive tricksen', skill: 'kamera', zeit: 5, info: 'Von unten gefilmt wirkt die Tür riesig. Und Gandulf erst recht.' },
     { t: 'Tür vergrößern lassen', geld: -150, zeit: 15, info: 'Die Tür ist jetzt nur noch rund, nicht mehr klein.' },
     { t: 'Double kriecht', zeit: 10, kunde: -3, info: 'Man sieht es. Aber nur ein bisschen.' }], { stimm: -6, info: 'Gandulf kriecht schimpfend durch jede Einstellung.' });
  E('western', 'hr_socke', 'real', 'runner', 'Die Socke ist weg', 'Die Hauptrequisite, der Ring aus Ringelsocke, ist verschwunden. Zuletzt gesehen: in der Waschmaschine des Caterings.',
    [{ t: 'Neue Socke stricken lassen', geld: -60, zeit: 20, info: 'Oma Hertha strickt in Rekordzeit.' },
     { t: 'Wäsche durchsuchen', skill: 'runner', zeit: 10, info: 'Gefunden. Zwischen 40 Geschirrtüchern.' },
     { t: 'Mit anderer Socke drehen', kunde: -6, info: 'Die Fans werden es bemerken. Und posten.' }], { qual: -1, info: 'Der „Schaaatz“ hat jetzt eine andere Farbe.' });
  E('amour', 'jb_martini', 'skurril', 'regie', 'Geschüttelt, nicht gerührt', 'James Blond besteht auf einem echten Martini für die Bar-Szene. Er hat schon drei echte Martinis getestet.',
    [{ t: 'Wasser mit Olive reichen', skill: 'regie', zeit: 5, info: 'Er merkt es nicht. Er spielt großartig.' },
     { t: 'Szene schnell vorziehen', spar: 5, kunde: 4, info: 'Charmant und noch gerade so standfest.' },
     { t: 'Kaffeepause für den Star', zeit: 20, info: 'Blond wird wieder zu Blond.' }], { qual: -1, info: '„Blond. Jamesh Blond.“' });
  E('amour', 'jb_katze', 'real', 'runner', 'Die Katze des Bösewichts', 'Die weiße Katze des Bösewichts will nicht auf dem Schoß sitzen. Sie sitzt auf der Kamera. Lieber.',
    [{ t: 'Katzenminze auf den Schoß', geld: -15, zeit: 10, info: 'Die Katze schnurrt böse. Perfekt.' },
     { t: 'Plüschkatze nehmen', kunde: -6, info: 'Man sieht es. Der Bösewicht schämt sich.' },
     { t: 'Mit Katze auf der Kamera drehen', skill: 'kamera', risiko: { p: 0.4, gut: { kunde: 8, info: 'Ein Schwanz wedelt durchs Bild. Kult.' }, schlecht: { zeit: 20, info: 'Die Katze springt. Ins Set. Und weg.' } } }], { zeit: 25, info: 'Die Szene wartet auf die Katze. Die Katze nicht.' });
  E('furios', 'ff_familie', 'skurril', 'regie', 'Familien-Monolog', 'Dom will seinen Satz über Familie verlängern. Von 8 auf 400 Wörter. Er hat ihn auswendig gelernt. Er fängt jetzt an.',
    [{ t: 'Alles drehen, später kürzen', zeit: 20, kunde: 6, info: 'Dom ist glücklich. Der Cutter weint.' },
     { t: 'Nach Wort 8 „Cut!“', skill: 'regie', risiko: { p: 0.5, gut: { info: 'Dom nickt. „Familie versteht das.“' }, schlecht: { stimm: -8, info: 'Dom fühlt sich verraten. Von der Familie.' } } },
     { t: 'Monolog in die Grillszene verlegen', zeit: 10, info: 'Beim Grillen redet er sowieso.' }], { zeit: 30, info: '400 Wörter. Familie.' });
  E('furios', 'ff_gummi', 'real', 'licht', 'Reifenqualm', 'Der Burnout erzeugt so viel Reifenqualm, dass der Nachbar die Feuerwehr gerufen hat. Die Feuerwehr bringt Bratwurst mit.',
    [{ t: 'Feuerwehr zum Grillen einladen', zeit: 15, stimm: 5, info: 'Alle essen. Der Qualm zieht ab.' },
     { t: 'Qualm mit Gegenlicht nutzen', skill: 'licht', kunde: 8, info: 'Das Bild des Films. Wirklich.' },
     { t: 'Weniger Gas', qual: -1, info: 'Kein Qualm, aber auch kein Burnout.' }], { zeit: 25, info: 'Die Feuerwehr löscht. Gründlich.' });
  E('matratze', 'mx_mantel', 'skurril', 'runner', 'Der lange Mantel', 'Nemos Ledermantel ist so lang, dass er bei jedem Sprung im Lüftungskasten hängen bleibt.',
    [{ t: 'Mantel kürzen', geld: -40, zeit: 10, kunde: -3, info: 'Etwas weniger cool. Aber er fliegt.' },
     { t: 'Windmaschine von unten', skill: 'licht', zeit: 5, info: 'Der Mantel weht dramatisch nach oben. Weg vom Kasten.' },
     { t: 'Sprung nur im Greenscreen', zeit: 15, info: 'Sicher, aber ohne echtes Dach.' }], { zeit: 20, info: 'Nemo hängt. Wieder.' });
  E('matratze', 'mx_gruen', 'real', 'licht', 'Grünes Code-Licht', 'Das grüne Code-Licht färbt alles grün. Auch den Greenscreen-Kampf. Jetzt ist Nemo unsichtbar.',
    [{ t: 'Code-Licht aus für die Szene', skill: 'licht', zeit: 5, info: 'Nemo ist wieder da. Ganz in Schwarz.' },
     { t: 'Blauen Hintergrund nehmen', geld: -120, zeit: 15, info: 'Bluescreen. Wie früher.' },
     { t: 'Als Effekt lassen', risiko: { p: 0.4, gut: { kunde: 8, info: 'Unsichtbarer Kampf! Avantgarde!' }, schlecht: { qual: -1, info: 'Der Produzent sieht nur grünen Matsch.' } } }], { qual: -1, info: 'Halb Nemo, halb Hintergrund.' });
  E('zeitreise', 'zr_uhr', 'real', 'kamera', 'Die Uhr geht richtig', 'Die Rathausuhr soll für die Szene 22:04 zeigen. Sie zeigt die echte Uhrzeit. Und lässt sich nicht verstellen.',
    [{ t: 'Zeiger mit Klebeband fixieren', zeit: 10, info: '22:04. Für immer. Oder bis zum Regen.' },
     { t: 'Uhr nur unscharf zeigen', skill: 'kamera', info: 'Man ahnt die Zeit. Das reicht.' },
     { t: 'Szene um 22:04 drehen', zeit: 30, stimm: -6, info: 'Echte Zeit. Echte Überstunden.' }], { kunde: -8, info: 'Die Fans zählen die Minuten. Laut.' });
  E('zeitreise', 'zr_trabi', 'skurril', 'runner', 'Trabi springt nicht an', 'Der Zeitmaschinen-Trabi springt nicht an. 88 km/h sind so nicht zu schaffen. Eher 0.',
    [{ t: 'Anschieben, alle Mann', zeit: 15, stimm: 4, info: 'Die Crew schiebt. Doc gestikuliert.' },
     { t: 'Abschleppseil hinter den Van', skill: 'runner', zeit: 10, info: 'Der Trabi fliegt. Gezogen.' },
     { t: 'Mechaniker rufen', geld: -120, zeit: 5, info: 'Ein Tropfen Öl, ein Tritt, läuft.' }], { zeit: 30, info: 'Zeitreise verschoben. Ohne Zeitmaschine.' });
  E('jurassic', 'jp_glas', 'real', 'ton', 'Das Wasserglas', 'Für die Szene mit dem zitternden Wasserglas braucht es tiefe Bässe. Der Subwoofer bringt nur das Catering-Zelt zum Wackeln.',
    [{ t: 'Gitarrensaite unter das Glas spannen', skill: 'ton', zeit: 10, info: 'Pling. Das Wasser zittert. Kinogeschichte.' },
     { t: 'Jemand hüpft unter dem Tisch', zeit: 5, stimm: 3, info: 'Es funktioniert. Und alle lachen.' },
     { t: 'Effekt nachträglich', geld: -150, info: 'Das Wasser zittert digital.' }], { qual: -1, info: 'Das Glas zittert nicht. Der Regisseur schon.' });
  E('jurassic', 'jp_huhn', 'skurril', 'runner', 'Raptoren-Hühner', 'Die Hühner, die die Raptoren spielen, sind ausgebüxt. Sie jagen jetzt die Statisten. Ziemlich überzeugend.',
    [{ t: 'Hühner mit Körnern einfangen', zeit: 15, info: 'Gackernd zurück im Gehege.' },
     { t: 'Weiterdrehen, ist doch echt', skill: 'kamera', kunde: 8, info: 'Panik in den Augen der Statisten. Unbezahlbar.' },
     { t: 'Hühner in die Pause schicken', zeit: 10, stimm: -3, info: 'Die Statisten trauen sich nicht mehr in die Nähe.' }], { zeit: 25, stimm: -6, info: 'Chaos. Gackerndes Chaos.' });
})();

// ---------- Kosten: Aufstellung mit Erklaerung (Planung, Drehtag, Abrechnung) ----------
DS.POSTEN = {
  statisten: ['☺ Statisten', '2 % vom Honorar je Statisten-Szene (bei 3 Takes)'],
  stunt: ['✸ Stunts', '3 % vom Honorar je Stunt-Szene (bei 3 Takes)'],
  ueberstd: ['⏰ Überstunden', '150 € je halbe Stunde nach Feierabend'],
  ereignisse: ['! Ereignisse', 'Deine Entscheidungen bei Problemen']
};
DS.leerePosten = function () { return { statisten: 0, stunt: 0, ueberstd: 0, ereignisse: 0 }; };
DS.summePosten = function (a, b) { var r = DS.leerePosten(); [a, b].forEach(function (p) { if (p) for (var k in r) r[k] += p[k] || 0; }); return r; };
// o: { k (Auftrag), plan, cw, tage, posten (bisher), offen (Szenen, die noch nicht begonnen haben), ueberMin (Prognose), bonus, fertig }
DS.kostenZeilen = function (o) {
  var k = o.k, rows = [], hon = DS.honorar(k), summe = 0;
  function z(label, betrag, info, farbe) { rows.push({ l: label, b: Math.round(betrag), i: info, c: farbe }); summe += Math.round(betrag); }
  z('Honorar', hon, 'Fest vereinbart' + (DS.hat('website') ? ', inkl. Werbebonus' : ''), DS.COL.hgruen);
  if (o.bonus) z('Ergebnis-Bonus', o.bonus, o.bonus > 0 ? 'Für gute Klappen' : 'Abzug für wenige Klappen', o.bonus > 0 ? DS.COL.hgruen : DS.COL.orange);
  z('Gagen', -o.cw.gagen * o.tage, DS.euro(o.cw.gagen) + ' pro Drehtag' + (o.tage > 1 ? ' × ' + o.tage + ' Tage' : ''), DS.COL.text);
  var fk = DS.firmenkosten(k);
  if (fk.summe) z('Firmenkosten', -fk.summe, 'Miete ' + DS.euro(fk.miete) + ' · Versich. ' + DS.euro(fk.versicherung) + (fk.wartung ? ' · Wartung ' + DS.euro(fk.wartung) : ''), DS.COL.text);
  var p = DS.summePosten(o.plan.postenBisher, o.posten), offen = o.offen || [];
  var nStat = offen.filter(function (sz) { return (sz.h || []).indexOf('statisten') >= 0; }).length, nStunt = offen.filter(function (sz) { return (sz.h || []).indexOf('stunt') >= 0; }).length;
  var jeStat = DS.extraKosten('statisten', k, DS.takesErwartet('statisten', o.cw)), jeStunt = DS.extraKosten('stunt', k, DS.takesErwartet('stunt', o.cw));
  var stat = p.statisten - nStat * jeStat, stunt = p.stunt - nStunt * jeStunt;
  var ueberTotal = Math.ceil(Math.max(0, o.ueberMin || 0) / 30) * 150, ueber = Math.min(p.ueberstd, -ueberTotal);
  var voraus = !o.fertig && (nStat || nStunt || ueberTotal > -p.ueberstd) ? ' (inkl. Prognose)' : '';
  function jeSzene(h, proz) {
    var basis = h === 'stunt' ? DS.stuntKosten(k) : DS.statistenKosten(k), rolle = DS.ROLLEN.filter(function (r) { return r.id === DS.TAKE_ROLLE[h]; })[0].name;
    return DS.euro(basis) + ' je Szene bei 3 Takes · gute ' + rolle + ' spart';
  }
  if (stat) z(DS.POSTEN.statisten[0], stat, jeSzene('statisten', 2), DS.COL.gelb);
  if (stunt) z(DS.POSTEN.stunt[0], stunt, jeSzene('stunt', 3), DS.COL.gelb);
  if (ueber) z(DS.POSTEN.ueberstd[0], ueber, '150 € je angefangene halbe Std. · ' + Math.round(-ueber / 150 * 30) + ' Min.', DS.COL.orange);
  if (p.ereignisse) z(DS.POSTEN.ereignisse[0], p.ereignisse, DS.POSTEN.ereignisse[1], p.ereignisse > 0 ? DS.COL.hgruen : DS.COL.text);
  var pb = DS.summePosten(o.plan.postenBisher), rest = (o.plan.kostenBisher || 0) - (pb.statisten + pb.stunt + pb.ueberstd + pb.ereignisse);
  if (Math.abs(rest) >= 1) z('Vortage', rest, 'Weitere Kosten der bisherigen Drehtage', DS.COL.text);
  return { rows: rows, summe: summe, voraus: voraus };
};
DS.zeigeKostenFenster = function (scene, titel, k, fuss) {
  var D = 1700, items = [], alt = scene.speed;
  function L(o) { items.push(o); return o; }
  function zu() { items.forEach(function (o) { o.destroy(); }); if (scene.setSpeed && alt != null) scene.setSpeed(alt); }
  if (scene.setSpeed && alt != null) scene.setSpeed(0);
  var h = 36 + k.rows.length * 20, y = Math.round(135 - h / 2);
  L(scene.add.rectangle(0, 0, 480, 270, 0x000000, 0.6).setOrigin(0, 0).setDepth(D).setInteractive()).on('pointerup', zu);
  L(DS.panel(scene, 90, y, 300, h, { depth: D, fill: 0x29366f, rand: DS.COL.gelb }));
  L(DS.txt(scene, 98, y + 6, titel + k.voraus, { color: DS.COL.gelb, depth: D + 1 }));
  k.rows.forEach(function (r, i) {
    var yy = y + 20 + i * 20;
    L(DS.txt(scene, 98, yy, r.l, { color: r.c, depth: D + 1 }));
    L(DS.txt(scene, 382, yy, (r.b > 0 ? '+' : '') + DS.euro(r.b), { align: 'right', color: r.b < 0 ? DS.COL.text : DS.COL.hgruen, depth: D + 1 }));
    L(DS.txt(scene, 106, yy + 9, r.i, { color: DS.COL.hell, depth: D + 1 }));
  });
  var ys = y + 22 + k.rows.length * 20;
  var g = L(scene.add.graphics().setDepth(D + 1)); g.fillStyle(DS.COL.gelb, 0.6); g.fillRect(98, ys - 2, 284, 1);
  L(DS.txt(scene, 98, ys + 1, fuss, { color: DS.COL.gelb, depth: D + 1 }));
  L(DS.txt(scene, 382, ys + 1, DS.euro(k.summe), { align: 'right', color: k.summe < 0 ? DS.COL.rot : DS.COL.hgruen, depth: D + 1 }));
};

// ---------- Takes: gute Regie (Statisten) bzw. Kamera (Stunts) braucht weniger Wiederholungen ----------
// Im Schnitt 3 Takes bei ★★★ (= bisheriger Preis), 2,2 bei ★★★★★, 3,8 bei ★; dazu Zufall ±1 Take
DS.TAKE_ROLLE = { statisten: 'regie', stunt: 'kamera' };
DS.takesErwartet = function (h, cw) { var st = (cw && cw.staerke && cw.staerke[DS.TAKE_ROLLE[h]]) || 3; return 4.2 - 0.4 * st; };
DS.takesWuerfeln = function (h, cw) { return DS.clamp(Math.round(DS.takesErwartet(h, cw) + (Math.random() * 2 - 1)), 1, 6); };
DS.extraKosten = function (h, k, takes) { var basis = h === 'stunt' ? DS.stuntKosten(k) : DS.statistenKosten(k); return Math.round(basis * takes / 3 / 10) * 10; };

// ---------- Weitere Ereignisse je Auftragsart und allgemein (0.13.7): mehr Abwechslung ----------
(function () {
  function E(art, id, typ, an, titel, text, opt, ignor, extra) { var e = { id: id, art: art, typ: typ, an: an, titel: titel, text: text, opt: opt, ignor: ignor }; for (var k in (extra || {})) e[k] = extra[k]; DS.EVENTS.push(e); }
  var WS = ['werbespot'], MV = ['musikvideo'], DK = ['doku'], SE = ['serie'], KI = ['kino'];
  // Werbespot
  E(WS, 'ws2_claim', 'skurril', 'kunde', 'Neuer Claim', 'Der Kunde hat nachts einen neuen Slogan erfunden. Er reimt sich nicht. Er soll trotzdem in jede Szene.',
    [{ t: 'Claim einbauen', zeit: 15, kunde: 6, info: 'Er strahlt. Die Agentur weniger.' }, { t: 'Als Bonus-Version drehen', zeit: 10, geld: -60, info: 'Zwei Versionen. Beide glücklich.' }, { t: 'Höflich ablehnen', skill: 'regie', risiko: { p: 0.5, gut: { info: 'Er sieht es ein. Fast.' }, schlecht: { kunde: -10, info: 'Er schreibt eine lange E-Mail.' } } }], { kunde: -8, info: 'Der Claim fehlt. Der Kunde merkt es.' });
  E(WS, 'ws2_produkt', 'real', 'runner', 'Falsches Produkt', 'Die Requisite hat die alte Verpackung geliefert. Seit Montag gibt es ein neues Design. Mit Stern.',
    [{ t: 'Neue Packungen holen', zeit: 20, geld: -40, info: 'Frisch aus dem Lager. Mit Stern.' }, { t: 'Etikett nachdrucken', skill: 'runner', zeit: 10, info: 'Aufkleber drüber. Sieht echt aus.' }, { t: 'Packung nur von hinten zeigen', qual: -1, info: 'Kreativ. Aber wenig verkaufsfördernd.' }], { kunde: -12, info: 'Im Spot sieht man das alte Design.' });
  E(WS, 'ws2_lacher', 'skurril', 'regie', 'Lachkrampf', 'Die Darstellerin muss beim Satz „Jetzt neu mit noch mehr!“ jedes Mal lachen. Take 11. Die Crew lacht mit.',
    [{ t: 'Pause und Wasser', zeit: 10, stimm: 4, info: 'Danach klappt es. Fast ernst.' }, { t: 'Lachen einbauen', skill: 'regie', kunde: 5, info: 'Es wirkt sympathisch. Die Agentur liebt es.' }, { t: 'Text umschreiben', zeit: 5, kunde: -3, info: '„Jetzt neu!“ Kürzer, ernster, langweiliger.' }], { zeit: 20, info: 'Take 25. Immer noch Kichern.' });
  E(WS, 'ws2_logo', 'real', 'licht', 'Logo spiegelt', 'Das glänzende Logo spiegelt jede Lampe. Auf dem Monitor sieht man statt der Marke nur einen weißen Fleck.',
    [{ t: 'Mattspray drauf', zeit: 5, geld: -20, info: 'Matt. Lesbar. Die Agentur atmet auf.' }, { t: 'Licht umbauen', skill: 'licht', zeit: 10, info: 'Mit einer Fahne weg von der Spiegelung.' }, { t: 'In der Nachbearbeitung retten', geld: -150, info: 'Der Grafiker zeichnet das Logo nach.' }], { qual: -1, kunde: -6, info: 'Das Logo ist ein heller Klecks.' });
  E(WS, 'ws2_freigabe', 'real', 'kunde', 'Rechtsabteilung', 'Die Rechtsabteilung des Kunden ruft an: Das Wort „unschlagbar“ ist nicht erlaubt. Es kommt in drei Szenen vor.',
    [{ t: 'Neu drehen mit „richtig gut“', zeit: 20, info: 'Juristisch sauber. Emotional so mittel.' }, { t: 'Wort später stumm schalten', skill: 'ton', zeit: 5, info: 'Ein kleines Piep. Wie beim Fernsehen.' }, { t: 'Diskutieren', risiko: { p: 0.3, gut: { info: 'Die Rechtsabteilung gibt nach.' }, schlecht: { zeit: 25, kunde: -5, info: 'Eine Stunde Telefonkonferenz.' } } }], { kunde: -10, info: 'Der Spot muss später teuer geändert werden.' });
  E(WS, 'ws2_influencer', 'skurril', 'kunde', 'Influencer-Cameo', 'Der Kunde hat einen Influencer bestellt, der „kurz“ ins Bild soll. Er braucht 40 Minuten für sein Make-up.',
    [{ t: 'Warten', zeit: 25, kunde: 6, info: 'Er postet den Dreh. Reichweite!' }, { t: 'Ohne ihn anfangen', stimm: 2, kunde: -5, info: 'Er kommt beleidigt zur letzten Szene.' }, { t: 'Er spielt einen Kunden im Hintergrund', skill: 'regie', zeit: 5, info: 'Er merkt es nicht. Alle anderen schon.' }], { zeit: 30, info: 'Alle warten auf den Influencer.' });
  // Musikvideo
  E(MV, 'mv2_outfit', 'real', 'runner', 'Outfit gerissen', 'Die Glitzerhose des Stars ist beim Probetanzen gerissen. Hinten. Großflächig.',
    [{ t: 'Nähen lassen', zeit: 15, info: 'Hält. Solange keiner springt.' }, { t: 'Neues Outfit kaufen', geld: -120, zeit: 10, info: 'Noch mehr Glitzer. Der Star ist begeistert.' }, { t: 'Nur von vorne filmen', skill: 'kamera', qual: -1, info: 'Statisch, aber sicher.' }], { stimm: -6, qual: -1, info: 'Alle wissen es. Der Star auch.' });
  E(MV, 'mv2_label', 'skurril', 'kunde', 'Plattenfirma am Telefon', 'Die Plattenfirma will den Refrain kürzer. Und den Song umbenennen. Und ein anderes Video. Bis heute Abend.',
    [{ t: 'Neue Version zusätzlich drehen', zeit: 25, kunde: 8, info: 'Zwei Videos zum Preis von Überstunden.' }, { t: 'Manager vorschieben', skill: 'regie', zeit: 5, info: 'Der Manager telefoniert. Ihr dreht weiter.' }, { t: 'Ignorieren', kunde: -8, info: 'Die Plattenfirma ist sauer. Der Song bleibt.' }], { kunde: -12, info: 'Nachdreh droht.' });
  E(MV, 'mv2_konfetti', 'real', 'licht', 'Konfetti-Kanone', 'Die Konfetti-Kanone hat ausgelöst. Vor dem Take. Jetzt liegt überall Glitzer. Auch in der Kamera.',
    [{ t: 'Aufräumen und neu laden', zeit: 20, geld: -50, info: 'Zweiter Schuss, diesmal im Take.' }, { t: 'Konfetti am Boden als Look', skill: 'licht', kunde: 5, info: 'Funkelnder Boden. Sieht gewollt aus.' }, { t: 'Ohne Konfetti weiter', qual: -1, info: 'Etwas weniger Party.' }], { qual: -1, info: 'Glitzer im Objektiv. Bis zum Schluss.' });
  E(MV, 'mv2_stimme', 'skurril', 'ton', 'Stimme weg', 'Der Star hat sich beim Einsingen heiser geschrien. Er flüstert nur noch. Das Playback ist laut, aber die Lippen müssen passen.',
    [{ t: 'Tee mit Honig, Pause', zeit: 15, stimm: 3, info: 'Die Stimme kommt halb zurück.' }, { t: 'Nur Playback, er bewegt die Lippen', skill: 'ton', info: 'Lippensynchron. Niemand merkt es.' }, { t: 'Close-ups streichen', qual: -1, info: 'Mehr Totale, weniger Gesicht.' }], { qual: -1, info: 'Die Lippen hinken dem Song hinterher.' });
  E(MV, 'mv2_tourbus', 'skurril', 'runner', 'Falscher Tourbus', 'Ein fremder Tourbus parkt direkt vor dem Set. Eine Polka-Band steigt aus und baut auf.',
    [{ t: 'Polka-Band in den Clip', risiko: { p: 0.4, gut: { kunde: 10, info: 'Polka trifft Beat. Viral!' }, schlecht: { kunde: -8, info: 'Die Plattenfirma versteht es nicht.' } } }, { t: 'Freundlich umparken lassen', zeit: 15, info: 'Sie parken. Und spielen trotzdem.' }, { t: 'Mittagessen spendieren, dafür Ruhe', geld: -80, stimm: 3, info: 'Polka-Band satt und still.' }], { zeit: 20, info: 'Polka im Hintergrund. Den ganzen Tag.' });
  E(MV, 'mv2_tanzboden', 'real', 'kamera', 'Rutschiger Boden', 'Nach der Nebelmaschine ist der Boden feucht. Die Tänzer rutschen in der Drehung aus.',
    [{ t: 'Boden trocknen', zeit: 15, info: 'Wischen, föhnen, weiter.' }, { t: 'Choreo ohne Drehungen', skill: 'regie', zeit: 5, info: 'Weniger spektakulär, keiner fällt.' }, { t: 'In Zeitlupe filmen', skill: 'kamera', kunde: 4, info: 'Selbst das Rutschen sieht elegant aus.' }], { stimm: -6, zeit: 15, info: 'Ein Tänzer landet im Catering.' });
  // TV-Sendung
  E(DK, 'dk2_protagonist', 'real', 'regie', 'Kamerascheu', 'Die Hauptperson der Sendung redet vor der Kamera plötzlich nur noch in ganzen Sätzen. Wie ein Nachrichtensprecher.',
    [{ t: 'Kamera weg, einfach plaudern', skill: 'regie', zeit: 10, info: 'Nach fünf Minuten ist alles wieder echt.' }, { t: 'Mit versteckter Kamera', skill: 'kamera', kunde: 5, info: 'Ehrliche Momente. Mit Einverständnis.' }, { t: 'So lassen', kunde: -6, info: 'Wirkt steif. Die Redaktion seufzt.' }], { qual: -1, info: 'Die Sendung klingt wie eine Behördenansage.' });
  E(DK, 'dk2_redaktion', 'skurril', 'kunde', 'Redakteurin ruft an', 'Die Redakteurin hätte gern „mehr Emotion“. Und eine Träne. Am liebsten eine echte. Von irgendwem.',
    [{ t: 'Einfühlsames Interview', skill: 'regie', zeit: 15, kunde: 6, info: 'Eine echte Träne. Ganz ohne Druck.' }, { t: 'Zwiebeln schneiden lassen', risiko: { p: 0.5, gut: { kunde: 4, info: 'Tränen! Echte Zwiebeltränen.' }, schlecht: { kunde: -6, info: 'Man sieht die Zwiebel im Bild.' } } }, { t: 'Ehrlich bleiben', kunde: -3, stimm: 3, info: 'Die Crew findet es richtig.' }], { kunde: -8, info: 'Die Redaktion ist enttäuscht.' });
  E(DK, 'dk2_wespe', 'real', 'runner', 'Wespennest', 'Unter dem Tisch für das Interview hängt ein Wespennest. Die Wespen finden das Mikrofon interessant.',
    [{ t: 'Platz wechseln', zeit: 15, info: 'Neuer Platz, neues Licht, keine Wespen.' }, { t: 'Zuckerwasser als Ablenkung', geld: -5, zeit: 5, info: 'Die Wespen trinken. Ihr dreht.' }, { t: 'Durchziehen', risiko: { p: 0.5, gut: { info: 'Die Wespen bleiben friedlich.' }, schlecht: { stimm: -10, zeit: 15, info: 'Der Ton wird gestochen.' } } }], { stimm: -8, info: 'Alle wedeln. Die ganze Zeit.' });
  E(DK, 'dk2_gewitter', 'real', 'licht', 'Gewitterwolken', 'Über dem Hof türmen sich schwarze Wolken. Das Licht wechselt alle zwei Minuten von hell zu dunkel.',
    [{ t: 'Licht fest setzen', skill: 'licht', zeit: 10, info: 'Mit Lampen ausgeglichen. Gleichmäßig.' }, { t: 'Dramatische Wolken mitnehmen', skill: 'kamera', kunde: 6, info: 'Großartige Stimmungsbilder.' }, { t: 'Unterstellen und warten', zeit: 25, info: 'Das Gewitter zieht vorbei.' }], { qual: -1, info: 'Jede Einstellung hat ein anderes Licht.' });
  E(DK, 'dk2_mueller', 'skurril', 'kunde', 'Der Nachbar erzählt', 'Ein Nachbar kommt vorbei und erzählt die Geschichte des Hofes. Von 1743 an. Er ist erst bei 1801.',
    [{ t: 'Zuhören und filmen', zeit: 20, kunde: 6, info: 'Er ist ein Schatz. Die Redaktion will mehr.' }, { t: 'Termin für später machen', skill: 'runner', info: 'Er kommt morgen wieder. Mit Fotos.' }, { t: 'Höflich unterbrechen', stimm: -2, info: 'Er geht. Beim Jahr 1802.' }], { zeit: 25, info: 'Wir sind bei 1866. Weiter geht es.' });
  E(DK, 'dk2_drohne', 'real', 'kamera', 'Drohnenverbot', 'Ein Schild: Naturschutzgebiet, Drohnen verboten. Die Drohne ist schon in der Luft.',
    [{ t: 'Sofort landen', zeit: 5, qual: -1, info: 'Brav. Die Luftbilder fehlen.' }, { t: 'Genehmigung beim Amt erfragen', zeit: 20, info: 'Der Förster erlaubt fünf Minuten.' }, { t: 'Schnell fertig fliegen', risiko: { p: 0.5, gut: { kunde: 6, info: 'Grandiose Bilder. Niemand hat es gesehen.' }, schlecht: { geld: -300, info: 'Der Förster hat es gesehen. Bußgeld.' } } }], { geld: -200, info: 'Bußgeld vom Förster.' });
  // Serie
  E(SE, 'se2_garderobe', 'skurril', 'runner', 'Doppelter Pullover', 'Zwei Darsteller tragen zufällig denselben Pullover. In derselben Szene. Sie sind verfeindet.',
    [{ t: 'Einer zieht sich um', zeit: 10, info: 'Der Kostümfundus hat genug Pullover.' }, { t: 'Ins Drehbuch: Sie hassen auch den Pullover', skill: 'regie', kunde: 5, info: 'Ein Running Gag ist geboren.' }, { t: 'Jacke drüber', zeit: 3, qual: -1, info: 'Bei 28 Grad. Man sieht es.' }], { kunde: -6, info: 'Die Zuschauer schreiben Kommentare.' });
  E(SE, 'se2_text', 'real', 'regie', 'Textschwäche', 'Der Gaststar hat seinen Text nicht gelernt. Er liest ihn von Zetteln ab, die überall im Set kleben.',
    [{ t: 'Zettel geschickt verstecken', skill: 'kamera', zeit: 10, info: 'Man sieht keinen Zettel. Fast keinen.' }, { t: 'Kurze Sätze, viele Schnitte', skill: 'regie', zeit: 15, info: 'Funktioniert. Mehr Arbeit im Schnitt.' }, { t: 'Teleprompter mieten', geld: -150, zeit: 10, info: 'Er liest jetzt professionell ab.' }], { qual: -1, info: 'Die Augen wandern sichtbar zum Zettel.' });
  E(SE, 'se2_quote', 'skurril', 'kunde', 'Quote fällt', 'Die Quote der letzten Folge war schlecht. Der Sender will jetzt mehr Action. In dieser Folge. Ab sofort.',
    [{ t: 'Eine Explosion einbauen', geld: -200, kunde: 8, info: 'Ein Mülleimer explodiert. Der Sender ist glücklich.' }, { t: 'Spannendere Schnitte', skill: 'kamera', kunde: 4, info: 'Schneller, enger, aufregender.' }, { t: 'Freundlich auf das Konzept verweisen', kunde: -5, info: 'Der Sender ist skeptisch.' }], { kunde: -10, info: 'Der Sender droht mit Absetzung.' });
  E(SE, 'se2_kunstregen', 'real', 'licht', 'Kunstregen', 'Die Regenmaschine regnet nur auf eine Seite des Sets. Die andere Hälfte ist trocken. Und sonnig.',
    [{ t: 'Maschine umstellen', zeit: 15, info: 'Jetzt regnet es überall. Auch auf die Crew.' }, { t: 'Nur die nasse Hälfte filmen', skill: 'kamera', zeit: 5, info: 'Enge Einstellungen, nasser Look.' }, { t: 'Mit Gartenschlauch nachhelfen', stimm: 3, geld: -10, info: 'Der Runner gibt alles. Sehr nass.' }], { qual: -1, info: 'Halb Regen, halb Sonne. Wetterchaos.' });
  E(SE, 'se2_statist', 'skurril', 'kamera', 'Der Dauerstatist', 'Ein Statist spielt in jeder Szene mit. Mal als Arzt, mal als Polizist, mal als Passant. Immer derselbe.',
    [{ t: 'Neue Statisten holen', zeit: 15, geld: -80, info: 'Endlich neue Gesichter.' }, { t: 'Mit Hut und Bart tarnen', skill: 'runner', zeit: 5, info: 'Jetzt ist er unerkennbar. Fast.' }, { t: 'Lassen, es fällt keinem auf', risiko: { p: 0.5, gut: { info: 'Niemand merkt es.' }, schlecht: { kunde: -8, info: 'Die Fans machen ein Meme daraus.' } } }], { kunde: -5, info: 'Er ist jetzt Kult. Leider.' });
  E(SE, 'se2_kaffeefleck', 'real', 'runner', 'Kaffeefleck', 'Der Hauptdarsteller hat Kaffee auf sein Hemd gekippt. Das Hemd ist für drei Folgen festgelegt. Es gibt nur eins.',
    [{ t: 'Fleck auswaschen und föhnen', zeit: 20, info: 'Sauber. Und knitterig.' }, { t: 'Fleck ins Drehbuch einbauen', skill: 'regie', kunde: 4, info: 'Er hatte einen harten Morgen. Glaubwürdig.' }, { t: 'Seitlich filmen', skill: 'kamera', qual: -1, info: 'Man sieht ihn nur im Profil.' }], { qual: -1, kunde: -4, info: 'Der Fleck spielt mit.' });
  // Kino
  E(KI, 'ki2_regen', 'real', 'licht', 'Echter Regen', 'Für die Szene ist Sonne geplant. Es regnet. Echt. Die Kunstsonne verliert gegen das Wetter.',
    [{ t: 'Regen-Version der Szene', skill: 'regie', kunde: 6, zeit: 10, info: 'Dramatischer als geplant. Der Produzent liebt es.' }, { t: 'Zelt über das Set', zeit: 20, geld: -150, info: 'Trocken unter Plane, mit Lampen-Sonne.' }, { t: 'Warten', zeit: 30, info: 'Nach einer halben Stunde reißt es auf.' }], { qual: -1, zeit: 20, info: 'Nasse Technik, nasse Stimmung.' });
  E(KI, 'ki2_star', 'skurril', 'regie', 'Methode', 'Der Hauptdarsteller lebt seine Rolle. Seit drei Wochen. Er antwortet nur noch als seine Figur.',
    [{ t: 'Mitspielen', skill: 'regie', zeit: 5, kunde: 5, info: 'Ihr redet ihn mit Rollennamen an. Er spielt großartig.' }, { t: 'Agent anrufen', zeit: 15, info: 'Der Agent spricht mit ihm. In der Rolle.' }, { t: 'Ignorieren', stimm: -5, info: 'Die Crew ist genervt. Er bleibt in der Rolle.' }], { stimm: -8, info: 'Er gibt Regieanweisungen. In der Rolle.' });
  E(KI, 'ki2_vfx', 'real', 'kamera', 'Tracking-Marker fehlen', 'Für die Effekte braucht der Greenscreen Tracking-Punkte. Die Marker liegen im anderen Studio.',
    [{ t: 'Marker aus Klebeband basteln', skill: 'kamera', zeit: 10, info: 'Selbstgemacht. Funktioniert.' }, { t: 'Marker holen lassen', zeit: 25, info: 'Ein Fahrer bringt sie. Durch den Stau.' }, { t: 'Ohne drehen, später retten', geld: -300, info: 'Die Effektfirma stellt eine dicke Rechnung.' }], { geld: -250, qual: -1, info: 'Die Effekte wackeln.' });
  E(KI, 'ki2_komparsen', 'skurril', 'runner', '200 Komparsen', 'Für die Massenszene sind 200 Komparsen gebucht. Es kommen 40. Und ein Hund.',
    [{ t: 'Mit Kameratricks vervielfachen', skill: 'kamera', zeit: 15, info: 'Gleiche Leute, fünf Positionen. Wirkt wie 200.' }, { t: 'Crew als Komparsen', stimm: 4, zeit: 10, qual: -1, info: 'Die Crew hat Spaß. Man erkennt den Ton.' }, { t: 'Nachbuchen', geld: -400, zeit: 30, info: 'Der Bus mit 160 Leuten kommt am Nachmittag.' }], { qual: -1, kunde: -6, info: 'Die Massenszene ist eine Gruppe.' });
  E(KI, 'ki2_premiere', 'real', 'kunde', 'Trailer-Termin', 'Der Verleih will einen Teaser für ein Festival. Er braucht heute eine Einstellung. Die beste. Sofort.',
    [{ t: 'Beste Einstellung exportieren', zeit: 15, kunde: 8, info: 'Der Teaser ist großartig. Der Verleih jubelt.' }, { t: 'Auf morgen vertrösten', kunde: -6, info: 'Der Verleih ist enttäuscht.' }, { t: 'Assistent kümmert sich', skill: 'runner', zeit: 5, kunde: 3, info: 'Läuft nebenbei. Nicht die beste, aber gut.' }], { kunde: -10, info: 'Der Teaser fehlt beim Festival.' });
  E(KI, 'ki2_drache', 'skurril', 'licht', 'Animatronik streikt', 'Die teure Animatronik-Figur bewegt sich nur noch in Zeitlupe. Die Technik sucht den Fehler. Mit Taschenlampe.',
    [{ t: 'Zeitlupe als Stil', skill: 'kamera', kunde: 4, info: 'Bedrohlich langsam. Wirkt größer.' }, { t: 'Puppenspieler mit Stangen', zeit: 15, geld: -100, info: 'Handarbeit. Sieht charmant aus.' }, { t: 'Warten auf die Technik', zeit: 30, info: 'Ein Kabel war locker.' }], { zeit: 25, qual: -1, info: 'Die Figur steht still. Die Szene auch.' });
  // Allgemein (passen drinnen und draussen)
  var AL = null;
  E(AL, 'al_wespe', 'real', 'runner', 'Wespe am Catering', 'Eine Wespe hat das Catering entdeckt. Sie hat Freunde eingeladen. Viele Freunde.',
    [{ t: 'Catering abdecken', zeit: 5, stimm: -2, info: 'Die Crew isst jetzt unter Folie.' }, { t: 'Lockfalle mit Saft', geld: -5, zeit: 5, info: 'Die Wespen haben eine Party. Woanders.' }, { t: 'Ignorieren', risiko: { p: 0.5, gut: { info: 'Sie ziehen weiter.' }, schlecht: { stimm: -8, info: 'Der Kameramann wird gestochen.' } } }], { stimm: -6, info: 'Alle essen mit einer Hand und wedeln mit der anderen.' });
  E(AL, 'al_schuhe', 'skurril', 'ton', 'Quietschende Schuhe', 'Die neuen Schuhe der Darstellerin quietschen bei jedem Schritt. Der Ton hört nur noch Quietschen.',
    [{ t: 'Socken über die Schuhe', zeit: 5, info: 'Leise. Sieht man nicht.' }, { t: 'Schritte nachvertonen', skill: 'ton', geld: -50, info: 'Im Studio mit Kokosnüssen. Klassisch.' }, { t: 'Barfuß spielen', stimm: -2, kunde: -3, info: 'Mutig. Kalt.' }], { qual: -1, info: 'Quietsch. Quietsch. Quietsch.' });
  E(AL, 'al_navi', 'skurril', 'runner', 'Navi-Fehler', 'Der Runner sollte Ersatzakkus holen. Das Navi hat ihn in eine Nachbarstadt mit gleichem Straßennamen geschickt.',
    [{ t: 'Zurückfahren lassen', zeit: 20, info: 'Er kommt. Mit Akkus und einer Geschichte.' }, { t: 'Akkus vor Ort kaufen', geld: -90, zeit: 5, info: 'Der Elektroladen um die Ecke rettet den Tag.' }, { t: 'Mit Strom aus der Steckdose drehen', skill: 'kamera', zeit: 10, info: 'Kabel überall. Es geht.' }], { zeit: 30, info: 'Ohne Akkus steht alles.' });
  E(AL, 'al_geburtstag', 'skurril', 'regie', 'Crew-Geburtstag', 'Die Tonfrau hat heute Geburtstag. Das Catering hat einen Kuchen mit Wunderkerzen gebracht. Mitten in den Take.',
    [{ t: 'Kurz feiern', zeit: 10, stimm: 8, info: 'Alle singen. Schief. Mit Herz.' }, { t: 'Nach dem Take feiern', skill: 'regie', stimm: 3, info: 'Erst die Arbeit, dann der Kuchen.' }, { t: 'Kuchen in die Szene', risiko: { p: 0.4, gut: { kunde: 4, stimm: 5, info: 'Echte Freude im Bild.' }, schlecht: { zeit: 15, info: 'Der Kunde findet Kuchen unpassend.' } } }], { stimm: -5, info: 'Die Tonfrau ist traurig. Leise traurig.' });
  E(AL, 'al_handyfoto', 'real', 'kunde', 'Leak!', 'Ein Foto vom Set ist im Netz aufgetaucht. Jemand aus dem Kundenteam hat es gepostet. Mit Spoiler.',
    [{ t: 'Freundlich löschen lassen', zeit: 10, kunde: -2, info: 'Gelöscht. Nach 300 Likes.' }, { t: 'Als Marketing nutzen', risiko: { p: 0.5, gut: { kunde: 8, info: 'Der Hype ist riesig.' }, schlecht: { kunde: -8, info: 'Der Kunde wollte es geheim halten.' } } }, { t: 'Handy-Regel am Set', skill: 'runner', stimm: -3, info: 'Alle Handys in die Kiste. Murren.' }], { kunde: -8, info: 'Der Spoiler macht die Runde.' });
  E(AL, 'al_strom', 'real', 'licht', 'Kabel überfahren', 'Ein Lieferwagen ist über das Stromkabel gefahren. Die Lampen flackern jetzt im Takt der Musik aus dem Radio.',
    [{ t: 'Kabel tauschen', zeit: 15, geld: -40, info: 'Neues Kabel, ruhiges Licht.' }, { t: 'Notstrom vom Aggregat', skill: 'licht', zeit: 5, info: 'Brummt, aber leuchtet.' }, { t: 'Flackern als Effekt', kunde: -4, info: 'Disco-Look. Nicht bestellt.' }], { qual: -1, info: 'Das Licht flackert im Bild.' });
  E(AL, 'al_lunch', 'skurril', 'runner', 'Falsches Catering', 'Das Catering hat das Essen für eine Hochzeit geliefert. Drei Etagen Torte und 200 Lachsschnittchen. Die Hochzeit hat jetzt eure Linsensuppe.',
    [{ t: 'Einfach essen', stimm: 8, geld: -60, info: 'Die beste Mittagspause aller Zeiten.' }, { t: 'Zurücktauschen', zeit: 20, info: 'Die Hochzeit war nicht begeistert von der Suppe.' }, { t: 'Torte in die Szene', risiko: { p: 0.4, gut: { kunde: 5, info: 'Sieht festlich aus!' }, schlecht: { kunde: -5, info: 'Passt null zum Konzept.' } } }], { stimm: -3, info: 'Chaos beim Essen.' });
  E(AL, 'al_brille', 'skurril', 'kamera', 'Brille vergessen', 'Der Schärfezieher hat seine Brille vergessen. Er schätzt die Entfernungen jetzt nach Gefühl.',
    [{ t: 'Ersatzbrille aus dem Kostüm', zeit: 5, info: 'Eine Hornbrille aus den 70ern. Er sieht scharf. Und alt.' }, { t: 'Autofokus benutzen', skill: 'kamera', info: 'Moderne Technik rettet den Tag.' }, { t: 'Nach Gefühl', risiko: { p: 0.5, gut: { info: 'Sein Gefühl ist gut.' }, schlecht: { qual: -1, info: 'Die Nase ist scharf, die Augen nicht.' } } }], { qual: -1, info: 'Unscharfe Bilder. Künstlerisch, sagt er.' });
  E(AL, 'al_parkuhr', 'real', 'runner', 'Knöllchen-Alarm', 'Die Politesse schreibt alle Autos der Crew auf. Sie ist bei Wagen sechs von elf.',
    [{ t: 'Alle umparken', zeit: 15, stimm: -2, info: 'Elf Autos, ein Parkhaus, viel Lauferei.' }, { t: 'Knöllchen bezahlen', geld: -110, info: '10 € pro Auto. Teure Ruhe.' }, { t: 'Charmant verhandeln', skill: 'runner', risiko: { p: 0.5, gut: { info: 'Sie drückt ein Auge zu. Beide sogar.' }, schlecht: { geld: -110, info: 'Sie schreibt weiter. Schneller.' } } }], { geld: -150, info: 'Elf Knöllchen und ein Abschleppauftrag.' });
  E(AL, 'al_hitze', 'real', 'licht', 'Hitzewelle', 'Es ist so heiß, dass die Schminke verläuft. Die Darsteller sehen nach zwei Minuten aus wie nach einem Marathon.',
    [{ t: 'Pausen mit Ventilator', zeit: 15, stimm: 4, info: 'Kühl und frisch. Kurz.' }, { t: 'Puder-Dauerschicht', skill: 'runner', zeit: 5, geld: -20, info: 'Die Maske pudert nach jedem Take.' }, { t: 'Durchziehen', qual: -1, stimm: -5, info: 'Glänzende Stirnen überall.' }], { stimm: -8, qual: -1, info: 'Alle schwitzen. Im Bild.' });
})();

// ---------- Sonder-Szenarien fuers Schnellspiel: bekannter Auftrag mit verruecktem Dreh ----------
DS.SONDER = [
  { id: 'sparfuchs', basis: 'frischfix', titel: 'Sparfuchs-Woche', text: 'Der Discounter spart beim Spot. Und zwar an euch: halbes Budget, volle Erwartungen.', mod: { budget: 0.5 } },
  { id: 'migraene', basis: 'luna', titel: 'Die Diva hat Migräne', text: 'Helene kommt um 13 Uhr. Sie geht um 15 Uhr. Mit Sonnenbrille. Dazwischen: alles drehen, was sie braucht.', mod: { star: { von: 13 * 60, bis: 15 * 60 } } },
  { id: 'monsun', basis: 'blubb', titel: 'Monsun im Winterwald', text: 'Der Wetterbericht sagt: ab 10 Uhr Regen. Sicher. Viel. Der Kunstschnee wird zu Kunstsuppe.', mod: { wetter: { regen: true, ab: 10 * 60, chance: 100 } } },
  { id: 'praktikanten', basis: 'kowalski', titel: 'Praktikanten-Tag', text: 'Die ganze Stamm-Crew ist auf Fortbildung. Übrig sind Praktikanten und Onkel Heinz.', mod: { maxSterne: 2 } },
  { id: 'montag', basis: 'tatort', titel: 'Montagmorgen', text: 'Das Wochenende war zu kurz. Die Crew startet müde, grummelig und ohne Kaffee.', mod: { laune: 35 } },
  { id: 'chaos', basis: 'wg', titel: 'Alles brennt', text: 'Vollmond, Freitag der 13. und Merkur rückwärts. Gleichzeitig. Es passiert alles doppelt.', mod: { ereignisse: 2 } },
  { id: 'kritiker', basis: 'sternen', titel: 'Der Kritiker ist da', text: 'Ein berühmter Filmkritiker schaut zu. Er hat noch nie etwas gut gefunden. Der Kunde startet skeptisch.', mod: { kunde: 35 } },
  { id: 'vorstand', basis: 'pfennig', titel: 'Zwei Stunden Vorstand', text: 'Dr. Weiche hat genau zwei Stunden: 10 bis 12 Uhr. Pünktlich. Das ist bei der Bahn neu.', mod: { star: { von: 10 * 60, bis: 12 * 60 }, budget: 1.2 } },
  { id: 'hitzefrei', basis: 'bienen', titel: 'Hitzefrei', text: '38 Grad in der Fabrikhalle. Die Kuh schwitzt im Kostüm, die Crew auch. Und es passiert mehr als sonst.', mod: { laune: 50, ereignisse: 1.5 } },
  { id: 'echtrex', basis: 'jurassic', titel: 'Der T-Rex ist echt', text: 'Der Produzent hat gespart: Statt Animatronik gibt es einen Mann im Kostüm. Weniger Budget, mehr Chaos.', mod: { budget: 0.8, ereignisse: 1.5 } }
];

// ---------- Wendungen in der Karriere: witzige Ueberraschungen gegen Wiederholungen ----------
// Schwerere Wendungen bringen mehr Honorar (budget > 1). Etwa 40 % der Auftraege ab dem zweiten.
DS.WENDUNGEN = [
  { id: 'montag', titel: 'Montagmorgen', text: 'Die Crew ist müde und grummelig. Dafür zahlt der Kunde 10 % Aufschlag für den frühen Termin.', mod: { laune: 40, budget: 1.1 } },
  { id: 'kritiker', titel: 'Der Kritiker', text: 'Ein Bekannter des Chefs ist Kritiker und schaut zu. Der Kunde startet skeptisch, zahlt aber 15 % mehr.', mod: { kunde: 40, budget: 1.15 } },
  { id: 'vollmond', titel: 'Vollmond', text: 'Vollmond, Freitag der 13. und ein Hund mit Schluckauf. Es wird viel passieren. Gefahrenzulage: 15 %.', mod: { ereignisse: 1.6, budget: 1.15 } },
  { id: 'unwetter', titel: 'Unwetterwarnung', text: 'Ab 13 Uhr regnet es. Sicher. Viel. Der Kunde zahlt 10 % mehr für die Eile.', mod: { wetter: { regen: true, ab: 13 * 60, chance: 100 }, budget: 1.1 } },
  { id: 'sternekoch', titel: 'Sternekoch am Catering', text: 'Das Catering macht heute ein Sternekoch. Aus Versehen. Die Crew ist im siebten Himmel.', mod: { laune: 88 } },
  { id: 'jubilaeum', titel: 'Firmenjubiläum', text: 'Der Kunde feiert 100 Jahre. Alles muss perfekt sein. Er ist nervös, zahlt aber 20 % mehr.', mod: { kunde: 45, budget: 1.2 } },
  { id: 'lokalsender', titel: 'Der Lokalsender filmt mit', text: 'Ein Lokalsender dreht eine Reportage über euren Dreh. Mehr Trubel, mehr Ruhm: 10 % mehr Honorar.', mod: { ereignisse: 1.3, budget: 1.1 } },
  { id: 'kurzerstar', titel: 'Der Star hat einen Anschlusstermin', text: 'Der Star ist heute nur von 11 bis 14 Uhr da. Danach: Talkshow. Der Kunde zahlt 15 % Eilzuschlag.', mod: { star: { von: 11 * 60, bis: 14 * 60 }, budget: 1.15 } },
  { id: 'hitze', titel: 'Hitzewelle', text: '36 Grad im Schatten. Wo kein Schatten ist, sind es mehr. Die Laune schmilzt, das Eis auch.', mod: { laune: 55, ereignisse: 1.2, budget: 1.05 } },
  { id: 'gluecksfee', titel: 'Glückstag', text: 'Der Kunde hat im Lotto gewonnen. Er ist bester Laune und findet heute fast alles toll.', mod: { kunde: 75 } },
  { id: 'sparkurs', titel: 'Sparkurs', text: 'Der Kunde muss sparen: 15 % weniger Honorar. Dafür ist er heute sehr dankbar für alles.', mod: { budget: 0.85, kunde: 70 } },
  { id: 'praktikum', titel: 'Tag der offenen Tür', text: '30 Schulkinder schauen beim Dreh zu. Sie stellen Fragen. Viele Fragen. Der Kunde zahlt 10 % für die PR.', mod: { ereignisse: 1.4, laune: 75, budget: 1.1 } }
];
// Aktive Sonderregeln: Schnellspiel-Szenario oder Wendung des laufenden Karriere-Auftrags
DS.schnellMod = function () {
  var s = DS.save; if (!s) return {};
  if (s.schnell) return s.schnellMod || {};
  var w = s.plan && s.plan.wendung, d = w && DS.WENDUNGEN.filter(function (x) { return x.id === w; })[0];
  return d ? d.mod : {};
};
DS.wendungVon = function (plan) { return plan && plan.wendung ? DS.WENDUNGEN.filter(function (x) { return x.id === plan.wendung; })[0] : null; };

// 0.14.1: 216 weitere Ereignisse (kundenspezifisch + allgemein), damit sich weniger wiederholt
DS.EVENTS = DS.EVENTS.concat([{"id":"sh3_berta","art":["doku"],"kunde":["sonnenhof"],"typ":"real","an":"kamera","titel":"Berta gesichtet!","text":"Ein Dorfkind ruft: Berta steht hinter der Scheune! Hilde rennt mitten im Interview los. Mit Funkmikro am Kittel.","opt":[{"t":"Handkamera hinterher","skill":"kamera","risiko":{"p":0.5,"gut":{"qual":1,"kunde":6,"info":"Wackelig, echt, großartig. Berta entkommt trotzdem."},"schlecht":{"zeit":15,"qual":-1,"info":"Nur Matsch, Heu und ein Stück Hildes Rücken."}}},{"t":"Ruhig umbauen, Szene nachstellen","zeit":20,"kunde":-4,"info":"Hilde sucht dieselbe Sau ein zweites Mal. Weniger überzeugend."},{"t":"Nur den Ton laufen lassen","skill":"ton","zeit":5,"info":"Hildes Keuchen und Rufen sind Gold für den Abspann."}],"ignor":{"kunde":-10,"info":"Der einzige echte Berta-Moment des Tages ist nicht im Kasten."}},{"id":"sh3_herzheu","art":["doku"],"kunde":["sonnenhof"],"typ":"skurril","an":"kunde","titel":"Herz aus Heu","text":"Frau Kuppel hat im Saustall ein großes Herz aus Heu gelegt. Für die Romantik. Die Schweine fressen es gerade auf.","opt":[{"t":"Schnell neues Herz legen","zeit":15,"kunde":5,"info":"Das zweite Herz hält genau einen Take lang."},{"t":"Das Fressen filmen","skill":"regie","kunde":-3,"qual":1,"info":"Liebe geht durch den Magen. Frau Kuppel schmollt."},{"t":"Herz aus Brettern zimmern","zeit":10,"geld":-40,"stimm":-2,"info":"Unromantisch, aber unverdaulich."}],"ignor":{"kunde":-8,"info":"Vom Herz bleibt nur ein Strich. Frau Kuppel ist untröstlich."}},{"id":"sh3_angst","art":["doku"],"kunde":["sonnenhof"],"typ":"real","an":"regie","titel":"Kandidat fürchtet Schweine","text":"Kandidat Uwe soll mit Hilde den Stall ausmisten. Er hat Angst vor Schweinen. Er sagt es erst jetzt.","opt":[{"t":"Szene in die Scheune verlegen","zeit":15,"kunde":-3,"info":"Ausmisten ohne Schweine. Der Sinn leidet etwas."},{"t":"Hilde macht ihm Mut","skill":"regie","risiko":{"p":0.5,"gut":{"kunde":7,"qual":1,"info":"Uwe streichelt ein Ferkel. Frau Kuppel weint vor Glück."},"schlecht":{"zeit":20,"stimm":-3,"info":"Uwe sitzt auf dem Traktor und will nicht runter."}}},{"t":"Runner übernimmt den Part","stimm":-4,"zeit":5,"kunde":-2,"info":"Der Runner mistet. Und wird ab jetzt „Uwe 2“ genannt."}],"ignor":{"zeit":25,"kunde":-6,"info":"Uwe versteckt sich im Hofladen. Lange."}},{"id":"sh3_hofladen","art":["doku"],"kunde":["sonnenhof"],"typ":"real","an":"runner","titel":"Hofladen hat geöffnet","text":"Im Hofladen stehen echte Kunden und wollen Eier. Hilde verkauft lieber, als zu drehen. „Kundschaft geht vor.“","opt":[{"t":"Warten, bis alle bedient sind","zeit":20,"stimm":2,"info":"Die Crew kauft gleich mit ein. Frische Eier für alle."},{"t":"Kunden als Statisten nutzen","skill":"regie","zeit":5,"kunde":4,"info":"Echtes Dorfleben im Bild. Frau Kuppel ist begeistert."},{"t":"Restliche Eier aufkaufen","geld":-60,"spar":10,"info":"Laden leer, Hilde frei. Die Crew isst eine Woche Rührei."}],"ignor":{"zeit":25,"info":"Hilde wiegt Kartoffeln ab. Die Kamera wartet."}},{"id":"sh3_brief","art":["doku"],"kunde":["sonnenhof"],"typ":"skurril","an":"kunde","titel":"Der Liebesbrief","text":"Die Redaktion hat Hildes Liebesbrief vorgeschrieben. Hilde liest ihn beim Abendbrot vor wie eine Steuererklärung.","opt":[{"t":"Hilde eigene Worte finden lassen","zeit":15,"qual":1,"kunde":-3,"info":"Der Brief ist jetzt an Berta. Ehrlich und rührend."},{"t":"Noch zehn Takes probieren","zeit":25,"stimm":-4,"kunde":4,"info":"Take elf klingt fast wie Liebe. Hilde ist erschöpft."},{"t":"Brief vom Kandidaten lesen lassen","skill":"regie","zeit":5,"info":"Er stottert charmant. Es geht."}],"ignor":{"kunde":-7,"qual":-1,"info":"Im Film klingt Romantik jetzt wie ein Bescheid vom Amt."}},{"id":"sh3_traktor","art":["doku"],"kunde":["sonnenhof"],"typ":"skurril","an":"kamera","titel":"Traktor fährt rückwärts","text":"Frau Kuppel will Hilde und Kandidat auf dem Traktor in den Sonnenuntergang fahren lassen. Er fährt nur noch rückwärts.","opt":[{"t":"Rückwärts drehen, umgekehrt zeigen","skill":"kamera","zeit":10,"info":"Funktioniert. Nur der Rauch zieht verdächtig nach innen."},{"t":"Mechaniker aus dem Dorf holen","zeit":25,"geld":-80,"qual":1,"info":"Vorwärts, Sonne, Kuss auf die Wange. Knapp geschafft."},{"t":"Beide laufen zu Fuß","kunde":-4,"spar":5,"info":"Romantisch genug. Frau Kuppel wollte aber Motor."}],"ignor":{"kunde":-8,"info":"Die Sonne ist weg. Der Traktor steht noch."}},{"id":"dk3_glocken","art":["doku"],"typ":"real","an":"ton","titel":"Mittagsläuten","text":"Die Dorfkirche läutet zwölf Uhr. Mitten im besten Interviewsatz. Danach ist eine Hochzeit. Mit Läuten.","opt":[{"t":"Pause bis zur Stille","zeit":15,"stimm":3,"info":"Die Crew macht Mittag. Die Glocken auch irgendwann."},{"t":"Interview in die Scheune","skill":"ton","zeit":10,"info":"Dumpfer, aber brauchbar. Die Hochzeit klingt fern."},{"t":"Glocken als Stimmung behalten","qual":-1,"spar":5,"info":"Sehr ländlich. Der Satz ist nur halb zu verstehen."}],"ignor":{"zeit":25,"info":"Bim, bam. Dann die Hochzeit. Bim, bam."}},{"id":"dk3_zecke","art":["doku"],"typ":"real","an":"kamera","titel":"Zecke!","text":"Der Kameramann hat nach dem Wiesendreh eine Zecke am Bein. Er hält das für ein Zeichen. Ein schlechtes.","opt":[{"t":"Zeckenkarte aus dem Verbandskasten","zeit":5,"stimm":2,"info":"Raus damit. Der Kameramann ist erleichtert."},{"t":"Zum Landarzt fahren","zeit":30,"geld":-20,"stimm":4,"info":"Gute Behandlung, langer Weg. Der Dreh steht."},{"t":"Assistent übernimmt die Kamera","skill":"kamera","zeit":10,"qual":-1,"info":"Der Assi dreht. Das Bild ist etwas mutig."}],"ignor":{"stimm":-8,"zeit":15,"info":"Der Kameramann schaut nur noch auf sein Bein."}},{"id":"dk3_schafe","art":["doku"],"typ":"skurril","an":"regie","titel":"Schafherde","text":"Eine Herde von 400 Schafen zieht über den Weg. Genau durchs Bild. Der Schäfer hat Zeit. Sehr viel Zeit.","opt":[{"t":"Die Herde schön mitfilmen","skill":"kamera","zeit":15,"qual":1,"info":"Wunderbare Bilder. Passen nur zu keiner Szene."},{"t":"Schäfer um Eile bitten","geld":-50,"zeit":5,"info":"Der Hund treibt schneller. Gegen eine Spende."},{"t":"Anderen Drehort suchen","zeit":20,"stimm":-3,"info":"Neue Ecke, neues Licht, alte Laune."}],"ignor":{"zeit":30,"info":"Määäh. Eine halbe Stunde lang. Mit Glöckchen."}},{"id":"dk3_vogel","art":["doku"],"typ":"real","an":"regie","titel":"Seltener Vogel","text":"Ein Naturschützer taucht auf. Im Busch brütet ein seltener Vogel. Die Crew soll flüstern. Und auf Zehenspitzen gehen.","opt":[{"t":"Leise weiterdrehen","zeit":15,"stimm":-3,"info":"Alles flüstert. Der Vogel brütet ungestört."},{"t":"Auf die andere Hofseite ziehen","zeit":20,"info":"Weit weg vom Busch. Der Schützer winkt freundlich."},{"t":"Den Vogel mit ins Programm","skill":"kamera","risiko":{"p":0.4,"gut":{"qual":1,"info":"Ein Bild für den Naturfilmpreis. Fast."},"schlecht":{"zeit":20,"info":"Der Vogel zeigt sich nicht. Zwanzig Minuten Busch."}}}],"ignor":{"zeit":20,"stimm":-4,"info":"Der Naturschützer hält einen langen Vortrag."}},{"id":"dk3_mikro","art":["doku"],"typ":"skurril","an":"ton","titel":"Mikro noch an","text":"Der Interviewpartner geht zur Toilette. Mit eingeschaltetem Funkmikro. Der Tonmann hört alles. Wirklich alles.","opt":[{"t":"Diskret Bescheid geben","zeit":5,"stimm":2,"info":"Rot vor Scham, aber dankbar."},{"t":"Einfach Ton abdrehen","spar":5,"info":"Stille. Aber das Mikro ist jetzt aus. Später fehlt der Anfang."},{"t":"Ton als Pause nutzen","stimm":5,"zeit":10,"info":"Die Tonleute lachen. Ein wenig zu lange."}],"ignor":{"stimm":-6,"info":"Die Aufnahme landet im Ordner. Jemand findet sie später."}},{"id":"dk3_rohschnitt","art":["doku"],"typ":"real","an":"kunde","titel":"Rohschnitt bis heute Abend","text":"Die Redaktion will heute Abend einen Rohschnitt sehen. „Nur grob.“ Der Cutter sitzt 300 Kilometer weit weg.","opt":[{"t":"Material per Kurier schicken","geld":-150,"kunde":5,"info":"Der Kurier fährt. Die Redaktion bekommt ihren Schnitt."},{"t":"Am Laptop selbst schneiden","zeit":20,"stimm":-4,"kunde":3,"info":"Grob ist ein großes Wort. Aber es geht."},{"t":"Auf morgen vertrösten","skill":"regie","risiko":{"p":0.5,"gut":{"info":"Die Redaktion hat Verständnis. Heute ausnahmsweise."},"schlecht":{"kunde":-9,"info":"Die Redaktion hat kein Verständnis. Gar keins."}}}],"ignor":{"kunde":-10,"info":"Die Redaktion ruft dreimal an. Niemand geht ran."}},{"id":"dk3_dialekt","art":["doku"],"typ":"skurril","an":"ton","titel":"Tiefster Dialekt","text":"Der Dorfbewohner erzählt herzlich und lange. Im tiefsten Dialekt. Niemand in der Crew versteht ein Wort.","opt":[{"t":"Untertitel einplanen","geld":-100,"qual":1,"info":"Ein Übersetzer aus dem Nachbardorf hilft. Gegen Bares."},{"t":"Bitte auf Hochdeutsch","zeit":10,"qual":-1,"info":"Er spricht jetzt steif und förmlich. Die Seele ist weg."},{"t":"Einfach nicken und drehen","skill":"regie","risiko":{"p":0.5,"gut":{"spar":5,"info":"Später stellt sich raus: es war wunderbar."},"schlecht":{"kunde":-6,"info":"Er hat über die Redaktion geschimpft. Ausführlich."}}}],"ignor":{"zeit":20,"info":"Er erzählt weiter. Alle lächeln ratlos."}},{"id":"dk3_nebel","art":["doku"],"typ":"real","an":"kamera","titel":"Morgennebel","text":"Dichter Nebel liegt über den Feldern. Traumhaft schön. Nur gestern war bei derselben Szene strahlende Sonne.","opt":[{"t":"Warten, bis er sich lichtet","zeit":25,"info":"Um zehn kommt die Sonne. Der Anschluss stimmt wieder."},{"t":"Nebel als Stimmung nutzen","skill":"kamera","qual":1,"kunde":-3,"info":"Wunderschön. Die Redaktion fragt nach dem Anschluss."},{"t":"Erst Innenszenen vorziehen","zeit":10,"stimm":-2,"info":"Umbau, aber die Zeit ist genutzt."}],"ignor":{"zeit":20,"qual":-1,"info":"Halb Nebel, halb Sonne. Der Anschluss ist hin."}},{"id":"dk3_katze","art":["doku"],"typ":"skurril","an":"ton","titel":"Windschutz adoptiert","text":"Die Hofkatze hat den Fell-Windschutz vom Mikro gestohlen. Sie hält ihn für ihr Junges. Sie faucht.","opt":[{"t":"Mit Leckerli tauschen","zeit":10,"geld":-10,"info":"Die Katze lässt los. Für eine Dose Thunfisch."},{"t":"Ohne Windschutz drehen","qual":-1,"spar":5,"info":"Jede Böe rauscht. Aber es läuft."},{"t":"Ersatz aus Socke basteln","skill":"ton","zeit":5,"stimm":3,"info":"Eine Wollsocke über dem Mikro. Hält erstaunlich gut."}],"ignor":{"qual":-1,"zeit":15,"info":"Wind auf jeder Aufnahme. Die Katze ist glücklich."}},{"id":"dk3_landfrauen","art":["doku"],"typ":"skurril","an":"runner","titel":"Die Landfrauen","text":"Die Landfrauen haben 14 Torten für die Crew gebacken. Dafür möchten alle 14 Frauen ins Bild. Einzeln.","opt":[{"t":"Gruppenbild mit Torten","zeit":10,"stimm":5,"info":"Alle glücklich, alle satt. Ein Bild für die Dorfchronik."},{"t":"Torten höflich ablehnen","stimm":-5,"spar":5,"info":"Die Landfrauen sind beleidigt. Die Crew noch mehr."},{"t":"Jede kurz interviewen","zeit":30,"qual":1,"stimm":4,"info":"Ganz tolle O-Töne. Und sehr viel Sahne."}],"ignor":{"stimm":-4,"zeit":15,"info":"Die Landfrauen stehen trotzdem im Bild. In jedem."}},{"id":"dk3_funkloch","art":["doku"],"typ":"real","an":"kunde","titel":"Funkloch","text":"Kein Netz auf dem Hof. Die Redaktion muss eine Szene freigeben. Empfang gibt es nur auf dem Misthaufen.","opt":[{"t":"Runner telefoniert vom Mist aus","zeit":10,"stimm":-3,"info":"Freigabe da. Der Runner riecht danach."},{"t":"Ins Dorf fahren","zeit":20,"info":"Im Café gibt es Netz. Und Kuchen."},{"t":"Ohne Freigabe weiterdrehen","spar":5,"risiko":{"p":0.5,"gut":{"info":"Die Redaktion hätte genau das gewollt."},"schlecht":{"kunde":-8,"info":"Die Redaktion wollte alles anders."}}}],"ignor":{"zeit":25,"kunde":-4,"info":"Niemand gibt frei. Alle warten auf ein Signal."}},{"id":"dk3_ameisen","art":["doku"],"typ":"skurril","an":"kamera","titel":"Ameisenstraße","text":"Das Stativ steht mitten auf einer Ameisenstraße. Die Ameisen klettern jetzt in die Kamera. In Kolonne.","opt":[{"t":"Kamera umstellen und säubern","zeit":15,"info":"Alle Ameisen raus. Hoffentlich."},{"t":"Makroaufnahme der Ameisen","skill":"kamera","zeit":10,"qual":1,"info":"Tolle Naturbilder. Passen fast überall rein."},{"t":"Einfach weiterdrehen","spar":5,"risiko":{"p":0.4,"gut":{"info":"Die Ameisen ziehen weiter. Nichts passiert."},"schlecht":{"geld":-150,"zeit":20,"info":"Eine Ameise sitzt auf dem Sensor. Reinigung nötig."}}}],"ignor":{"geld":-120,"zeit":15,"info":"Die Kamera krabbelt von innen. Ab zur Reinigung."}},{"id":"kw3_delle","art":["imagefilm"],"kunde":["kowalski"],"typ":"real","an":"kamera","titel":"Delle im Neuwagen","text":"In der Werkstatt ist ein Schraubenschlüssel vom Werkzeugwagen gefallen. Auf den Neuwagen. Die Delle glänzt sehr emotional.","opt":[{"t":"Ausbeuler aus der Werkstatt holen","zeit":20,"stimm":2,"info":"Der Mechaniker drückt sie raus. Er ist sehr stolz."},{"t":"Wagen nur von links filmen","skill":"kamera","zeit":5,"risiko":{"p":0.5,"gut":{"info":"Niemand sieht die Delle. Auch Dr. Kolben nicht."},"schlecht":{"kunde":-8,"info":"Im Showroom-Spiegel sieht man sie trotzdem. Groß."}}},{"t":"Zweiten Wagen vom Hof holen","zeit":15,"geld":-120,"info":"Überführung, Kennzeichen ab, poliert. Teuer, aber makellos."}],"ignor":{"kunde":-10,"qual":-1,"info":"Frau Brettschneider entdeckt die Delle in der Abnahme."}},{"id":"kw3_enthuellung","art":["imagefilm"],"kunde":["kowalski"],"typ":"real","an":"regie","titel":"Das Tuch hakt","text":"Dr. Kolben zieht schwungvoll am Tuch über dem Neuwagen. Es hängt am Außenspiegel fest. Er zieht weiter. Mit Emotion.","opt":[{"t":"Spiegel abschrauben, neu drehen","zeit":15,"info":"Ohne Spiegel gleitet das Tuch perfekt. Fällt keinem auf."},{"t":"Seidentuch kaufen lassen","zeit":10,"geld":-80,"qual":1,"info":"Seide rutscht. Die Enthüllung sieht nach Messe aus."},{"t":"Einfach nochmal versuchen","skill":"regie","risiko":{"p":0.4,"gut":{"kunde":4,"info":"Take 6 sitzt. Dr. Kolben verbeugt sich."},"schlecht":{"zeit":20,"kunde":-6,"info":"Spiegel ab, Tuch kaputt, Dr. Kolben schwitzt."}}}],"ignor":{"zeit":25,"kunde":-6,"info":"Dr. Kolben ringt zehn Minuten mit dem Tuch. Das Tuch gewinnt."}},{"id":"kw3_reissbrett","art":["imagefilm"],"kunde":["kowalski"],"typ":"skurril","an":"kunde","titel":"Kein Reißbrett mehr","text":"Für die Ingenieure am Reißbrett fehlt das Reißbrett. Gezeichnet wird seit 1989 am PC. „Tradition seit 1937“, sagt das Marketing.","opt":[{"t":"Reißbrett aus dem Werksmuseum","zeit":20,"kunde":6,"info":"Es ist verstaubt, wackelt und ist sehr traditionell."},{"t":"Bücherregal als Reißbrett tarnen","skill":"licht","zeit":10,"stimm":2,"info":"Im Gegenlicht sieht das sogar nach Arbeit aus."},{"t":"Ingenieure am Tablet zeigen","kunde":-5,"spar":10,"info":"Jung ja, Tradition nein. Frau Brettschneider seufzt."}],"ignor":{"kunde":-8,"info":"Die Ingenieure zeichnen auf einem Pizzakarton. Man sieht es."}},{"id":"kw3_batterie","art":["imagefilm"],"kunde":["kowalski"],"typ":"real","an":"runner","titel":"Neuwagen springt nicht","text":"Szene: Neuwagen rollt vom Hof. Der Neuwagen rollt nicht. Das Standlicht war seit dem Showroom-Dreh an.","opt":[{"t":"Starthilfe vom Firmenwagen","zeit":15,"info":"Kabel ran, Motor an. Dr. Kolben schaut weg."},{"t":"Crew schiebt, Kamera tief","skill":"kamera","zeit":5,"stimm":-4,"info":"Im Bild rollt er stolz. Unterm Bild schnauft die Crew."},{"t":"Werksdienst mit Neubatterie rufen","geld":-150,"zeit":10,"kunde":3,"info":"Schnell und diskret. Der Konzern hat es nicht gesehen."}],"ignor":{"zeit":30,"kunde":-8,"info":"Der Neuwagen steht. Dr. Kolben nennt es „Parkszene“."}},{"id":"kw3_currywurst","art":["imagefilm"],"kunde":["kowalski"],"typ":"skurril","an":"kunde","titel":"Die vegane Wurst","text":"Für den Currywurst-Mittag will Frau Brettschneider die vegane Wurst zeigen. Die Kantine weigert sich. „Das ist ein Werk.“","opt":[{"t":"Beide Würste in die Kaffeeecke","zeit":10,"kunde":4,"stimm":-2,"info":"Zwei Würste, zwei Lager. Die Kantine schmollt."},{"t":"Vegane Wurst selbst besorgen","zeit":15,"geld":-40,"kunde":6,"info":"Der Runner bringt sie. Der Koch brät sie mit spitzen Fingern."},{"t":"Kantinenchef überzeugen","skill":"regie","risiko":{"p":0.5,"gut":{"stimm":4,"kunde":5,"info":"Er probiert. Er sagt nichts. Er nickt."},"schlecht":{"zeit":20,"info":"Grundsatzdebatte über Wurst. 20 Minuten."}}}],"ignor":{"kunde":-9,"info":"Die Kantine serviert nur Schweinewurst. Das Marketing tobt."}},{"id":"kw3_takt","art":["imagefilm"],"kunde":["kowalski"],"typ":"skurril","an":"ton","titel":"Schrauben im Takt","text":"Der Mechaniker soll im Takt schrauben. Sein Akkuschrauber kreischt aber in einem eigenen Takt. Er nennt es Jazz.","opt":[{"t":"Schrauber-Ton später nachvertonen","skill":"ton","zeit":10,"info":"Im Schnitt schraubt er jetzt perfekt im Takt."},{"t":"Takt an den Schrauber anpassen","zeit":5,"kunde":-3,"info":"Die Musik klingt jetzt nach Baustelle. Ehrlich halt."},{"t":"Mechaniker per Klick-Ohrstöpsel","geld":-60,"zeit":15,"qual":1,"info":"Mit Metronom im Ohr schraubt er wie ein Uhrwerk."}],"ignor":{"qual":-1,"stimm":-3,"info":"Die Szene klingt wie ein Zahnarzt im Gewitter."}},{"id":"kr3_baer_schmilzt","art":["imagefilm"],"kunde":["kruemel"],"typ":"real","an":"licht","titel":"Der Riesenbär neigt sich","text":"Einer der Riesen-Gummibären in der Bärenhalle steht zu nah am Scheinwerfer. Er wird weich. Er verbeugt sich langsam.","opt":[{"t":"Kaltlicht-LEDs aufbauen","skill":"licht","zeit":15,"geld":-90,"qual":1,"info":"Kühl, hell, standfest. Der Bär richtet sich nicht mehr auf."},{"t":"Bär in den Kühlraum fahren","zeit":25,"info":"Nach 25 Minuten steht er wieder stramm."},{"t":"Als Gruß an die Welt verkaufen","kunde":-4,"spar":10,"info":"Frau Gummi findet die Verbeugung „etwas devot“."}],"ignor":{"geld":-250,"kunde":-8,"info":"Der Bär fällt auf das Bonbonglas. Beide sind hin."}},{"id":"kr3_kessel","art":["imagefilm"],"kunde":["kruemel"],"typ":"skurril","an":"regie","titel":"Die neue Sorte schäumt","text":"Im Labor soll die neue Sorte im Kessel entstehen. Gurke-Zimt. Sie schäumt über und riecht nach Weihnachten im Gemüsebeet.","opt":[{"t":"Laufen lassen, das ist Bild!","skill":"kamera","risiko":{"p":0.5,"gut":{"qual":1,"kunde":4,"info":"Brodelnder Kessel, glückliche Laborantin. Großes Kino."},"schlecht":{"zeit":20,"stimm":-4,"info":"Der Schaum erreicht die Kamera. Alles klebt."}}},{"t":"Bewährte Sorte Kirsche nehmen","zeit":10,"kunde":-4,"info":"Sicher, aber Herr Haribär wollte die Neuheit zeigen."},{"t":"Kessel putzen, neu ansetzen","zeit":25,"stimm":-2,"info":"Diesmal mit halber Menge. Schäumt nur dekorativ."}],"ignor":{"zeit":25,"stimm":-6,"info":"Das Labor ist grün und klebrig. Die Crew riecht nach Zimt."}},{"id":"kr3_sprachen","art":["imagefilm"],"kunde":["kruemel"],"typ":"skurril","an":"kunde","titel":"Haribär grüßt die Welt","text":"Hans Haribär will die Welt begrüßen. In allen 38 Ländern, in denen es Haribär gibt. In der Landessprache. Er kann keine davon.","opt":[{"t":"Alle 38 Grüße drehen","zeit":30,"kunde":8,"stimm":-4,"info":"Sein Finnisch klingt wie ein Niesen. Er ist glücklich."},{"t":"Fünf Sprachen, Rest als Untertitel","skill":"regie","zeit":10,"kunde":2,"info":"Kompromiss. Herr Haribär winkt zum Ausgleich doppelt."},{"t":"Ein großes „Hallo“ für alle","spar":10,"kunde":-6,"info":"Effizient. Frau Gummi nennt es „nicht international“."}],"ignor":{"zeit":25,"kunde":-5,"info":"Herr Haribär improvisiert Sprachen. Keine davon existiert."}},{"id":"kr3_zucker","art":["imagefilm"],"kunde":["kruemel"],"typ":"skurril","an":"runner","titel":"Runner im Zuckerrausch","text":"Der Runner hat in der Naschecke „nur probiert“. Von jeder Sorte. Jetzt rennt er Kreise um die Kuchentheke und redet sehr schnell.","opt":[{"t":"Ihn Kabel schleppen lassen","spar":10,"stimm":2,"info":"Noch nie war der Lieferhof so schnell verkabelt."},{"t":"Wasser und eine Pause verordnen","zeit":10,"info":"Nach zehn Minuten ist er wieder ein Mensch."},{"t":"Als Statist in die Naschpause","skill":"regie","risiko":{"p":0.5,"gut":{"kunde":5,"info":"Echte Begeisterung! Frau Gummi ist entzückt."},"schlecht":{"zeit":15,"info":"Er grinst in jede Kamera. Und in die Linse."}}}],"ignor":{"zeit":15,"stimm":-5,"info":"Er stolpert über ein Kabel und reißt die Lampe mit."}},{"id":"kr3_laster","art":["imagefilm"],"kunde":["kruemel"],"typ":"real","an":"runner","titel":"Bär zu hoch fürs Tor","text":"Der Bär-Lastwagen soll vom Lieferhof losfahren. Der Plüschbär auf dem Dach passt nicht unters Hoftor. Um eine Ohrlänge.","opt":[{"t":"Bär abschnallen, später montieren","zeit":20,"stimm":-2,"info":"Drei Leute auf dem Dach. Der Bär hat jetzt eine Schramme."},{"t":"Abfahrt im Hof drehen","skill":"kamera","zeit":5,"qual":-1,"info":"Er fährt los. Nur halt drei Meter. Dann Schnitt."},{"t":"Luft aus den Reifen lassen","risiko":{"p":0.5,"gut":{"spar":5,"info":"Zwei Zentimeter tiefer. Das Ohr streift. Er ist durch."},"schlecht":{"geld":-180,"zeit":15,"info":"Das Ohr bleibt am Tor. Das Tor auch kaputt."}}}],"ignor":{"geld":-200,"kunde":-6,"info":"Der Fahrer probiert es einfach. Der Bär ist jetzt einohrig."}},{"id":"kr3_rosa","art":["imagefilm"],"kunde":["kruemel"],"typ":"real","an":"kamera","titel":"Rosa ist Lachs","text":"Frau Gummi schaut auf den Monitor. Das Haribär-Rosa sieht aus wie Räucherlachs. „Unsere Farbe ist geschützt.“","opt":[{"t":"Weißabgleich mit Farbtafel","skill":"kamera","zeit":10,"qual":1,"info":"Jetzt stimmt das Rosa bis auf die dritte Nachkommastelle."},{"t":"Wird in der Farbkorrektur gemacht","kunde":-5,"spar":5,"info":"Frau Gummi glaubt das nicht. Sie notiert sich etwas."},{"t":"Gelfolien kaufen und tauschen","zeit":15,"geld":-70,"kunde":4,"info":"Mit Rosafilter strahlt alles. Auch die Crew."}],"ignor":{"kunde":-10,"info":"Frau Gummi lässt die Rechtsabteilung „mal draufschauen“."}},{"id":"pf3_uhr","art":["imagefilm"],"kunde":["pfennig"],"typ":"real","an":"kamera","titel":"Die Bahnhofsuhr läuft","text":"Die Bahnhofsuhr in der Halle läuft echt. In jedem Take ist es später. Im Schnitt springt die Zeit wie ein Fahrplan.","opt":[{"t":"Uhr anhalten und festkleben","zeit":10,"kunde":-3,"info":"Steht auf 12 Uhr. Herr Gleis: „Endlich pünktlich.“"},{"t":"Uhr aus dem Bild nehmen","skill":"kamera","spar":5,"kunde":-5,"info":"Keine Uhr im Film über Pünktlichkeit. Herr Gleis ist irritiert."},{"t":"Uhr zwischen Takes zurückstellen","zeit":15,"stimm":-3,"qual":1,"info":"Mühsam, aber jeder Schnitt passt auf die Sekunde."}],"ignor":{"qual":-1,"kunde":-6,"info":"Dr. Weiche redet zwei Minuten. Die Uhr zeigt 40 Minuten."}},{"id":"pf3_anzeige","art":["imagefilm"],"kunde":["pfennig"],"typ":"skurril","an":"licht","titel":"Die ehrliche Tafel","text":"Die Anzeigetafel ist an echte Daten angeschlossen. Jeder Zug: „+25“. Dr. Weiche erklärt gerade die Pünktlichkeit.","opt":[{"t":"Tafel ausschalten und anleuchten","skill":"licht","zeit":10,"info":"Leere Tafel, schönes Licht. Wirkt wie ein Feiertag."},{"t":"IT bitten, Fake-Daten einzuspielen","zeit":20,"kunde":5,"info":"Alles „pünktlich“. Die IT lacht laut am Telefon."},{"t":"Durchdrehen, es ist ehrlich","risiko":{"p":0.4,"gut":{"kunde":6,"qual":1,"info":"Herr Gleis findet die Selbstironie mutig. Wirklich."},"schlecht":{"kunde":-10,"info":"Dr. Weiche sieht es im Monitor. Er wird sehr still."}}}],"ignor":{"kunde":-10,"info":"Hinter Dr. Weiche steht „Zug fällt aus“. In Großbuchstaben."}},{"id":"pf3_durchsage","art":["imagefilm"],"kunde":["pfennig"],"typ":"real","an":"ton","titel":"Durchsage im Take","text":"Am Bahnsteig kommt ständig eine Durchsage vom Nachbargleis. Immer mitten im Satz. Immer „Verzögerungen im Betriebsablauf“.","opt":[{"t":"Zwischen den Durchsagen drehen","skill":"ton","zeit":15,"info":"Kurze Takes, viel Warten. Es reicht knapp."},{"t":"Bei der Leitstelle Ruhe erbitten","zeit":10,"risiko":{"p":0.5,"gut":{"spar":10,"info":"Die Leitstelle schaltet ab. Ruhe für 20 Minuten."},"schlecht":{"zeit":10,"info":"Die Bitte hat Verspätung. Durchsagen gehen weiter."}}},{"t":"Alles im Studio nachsprechen","geld":-150,"qual":-1,"spar":10,"info":"Schneller Dreh. Aber der Ton klingt nach Kabine."}],"ignor":{"qual":-1,"stimm":-4,"info":"Jeder Satz endet mit „Wir bitten um Ihr Verständnis“."}},{"id":"pf3_flipchart","art":["imagefilm"],"kunde":["pfennig"],"typ":"real","an":"kunde","titel":"48 Seiten Flipchart","text":"Für die Schulung der Zugbegleiter hat Herr Gleis ein Flipchart vorbereitet. 48 Seiten. Er will jede Seite im Bild umblättern.","opt":[{"t":"Alle 48 Seiten drehen","zeit":25,"kunde":8,"stimm":-3,"info":"Herr Gleis blättert mit Hingabe. Die Zugbegleiter gähnen echt."},{"t":"Drei Seiten, Rest als Zeitraffer","skill":"regie","zeit":10,"kunde":3,"info":"Im Zeitraffer wirkt die Schulung fast dynamisch."},{"t":"Nur das Deckblatt zeigen","spar":10,"kunde":-7,"info":"„Pünktlichkeit 2.0“. Mehr sieht man nicht. Herr Gleis grollt."}],"ignor":{"zeit":30,"info":"Herr Gleis hält die ganze Schulung. Auch die Fragerunde."}},{"id":"pf3_zug_frueh","art":["imagefilm"],"kunde":["pfennig"],"typ":"skurril","an":"regie","titel":"Der Zug ist zu früh","text":"Szene: Der Zug fährt pünktlich ein. Der Zug fährt ein. Zehn Minuten zu früh. Die Kamera ist noch nicht mal ausgepackt.","opt":[{"t":"Lokführer bitten: nochmal rein","zeit":20,"stimm":2,"info":"Er setzt zurück. Er ist zum ersten Mal der Wartende."},{"t":"Handkamera, sofort drauf!","skill":"kamera","risiko":{"p":0.5,"gut":{"qual":1,"spar":10,"info":"Wackelig, aber echt. Herr Gleis liebt die Dynamik."},"schlecht":{"qual":-1,"info":"Man sieht vor allem Schotter und einen Daumen."}}},{"t":"Einfahrt aus Archivmaterial","geld":-120,"kunde":-3,"info":"Teure Lizenz. Und der Zug im Archiv ist von 1998."}],"ignor":{"zeit":30,"kunde":-8,"info":"Der Zug fährt wieder ab. Pünktlich. Ohne Film."}},{"id":"pf3_bistro","art":["imagefilm"],"kunde":["pfennig"],"typ":"skurril","an":"runner","titel":"Nur kalte Getränke","text":"Im Bordbistro soll Kaffee dampfen. An der Maschine klebt ein Zettel: „Heute leider nur kalte Getränke“. Seit 2019.","opt":[{"t":"Kaffee von der Crew-Theke holen","zeit":10,"info":"Lauwarm, aber dampft unter Licht. Fast."},{"t":"Trockeneis in die Tasse","skill":"licht","geld":-50,"qual":1,"info":"Es dampft prächtig. Bitte nicht trinken."},{"t":"Kaltgetränk zeigen, ist ehrlich","kunde":-6,"spar":5,"info":"Herr Gleis versteht den Witz. Dr. Weiche nicht."}],"ignor":{"kunde":-6,"stimm":-3,"info":"Im Film steht der Zettel deutlich lesbar im Hintergrund."}},{"id":"if3_drehkreuz","art":["imagefilm"],"typ":"real","an":"runner","titel":"Besucherausweis gesperrt","text":"Die Besucherausweise der Crew funktionieren nur bis 10 Uhr. Jetzt ist 10:02. Das Drehkreuz lässt niemanden mehr durch.","opt":[{"t":"Empfang neue Ausweise drucken lassen","zeit":20,"info":"Der Drucker braucht Toner. Dann geht es."},{"t":"Jemand hält die Tür auf","zeit":5,"stimm":-3,"info":"Ein Praktikant spielt den ganzen Tag Türsteher."},{"t":"Kunde ruft den Sicherheitschef","kunde":-4,"spar":5,"info":"Schnell gelöst. Der Kunde fand das peinlich."}],"ignor":{"zeit":30,"stimm":-4,"info":"Die halbe Crew steht vor dem Drehkreuz. Mit Lichtkoffern."}},{"id":"if3_lachen","art":["imagefilm"],"typ":"real","an":"regie","titel":"Lachen auf Kommando","text":"Das Team im Großraumbüro soll „spontan und herzlich“ lachen. Es klingt wie eine Bilanzpressekonferenz.","opt":[{"t":"Regie erzählt einen Witz","skill":"regie","risiko":{"p":0.5,"gut":{"qual":1,"stimm":3,"info":"Echtes Lachen! Sogar die Buchhaltung."},"schlecht":{"stimm":-3,"zeit":10,"info":"Totenstille. Jemand hustet."}}},{"t":"Kuchen ins Büro bringen","geld":-40,"zeit":10,"stimm":4,"info":"Mit Kuchen lacht jeder ehrlicher."},{"t":"Lachen ohne Ton, mit Musik drüber","spar":5,"kunde":-3,"info":"Stumme Freude. Wirkt etwas wie Stockfoto."}],"ignor":{"qual":-1,"kunde":-5,"info":"Im Film lachen alle, als hätten sie Zahnweh."}},{"id":"if3_altes_logo","art":["imagefilm"],"typ":"real","an":"kunde","titel":"Das alte Logo","text":"Im Foyer hängt noch das alte Firmenlogo. Das neue kommt nächste Woche. Der Film soll aber morgen online gehen.","opt":[{"t":"Neues Logo als Folie drucken","zeit":15,"geld":-90,"kunde":6,"info":"Leicht schief geklebt, aber brandneu."},{"t":"Logo später digital ersetzen","skill":"kamera","geld":-150,"qual":1,"info":"Die Postproduktion jubelt nicht, macht es aber sauber."},{"t":"Foyer-Szene streichen","spar":10,"kunde":-5,"info":"Der Chef mochte das Foyer. Sehr."}],"ignor":{"kunde":-10,"info":"Das alte Logo ist im Film. Der Vorstand ist entsetzt."}},{"id":"if3_telefonate","art":["imagefilm"],"typ":"real","an":"ton","titel":"Großraum-Telefonate","text":"Im Großraumbüro telefonieren zwölf Leute gleichzeitig mit Headset. Laut. Einer davon mit seiner Mutter.","opt":[{"t":"Ruhe-Schild und freundlich bitten","zeit":10,"kunde":-2,"info":"Sie flüstern. Die Kunden am Telefon beschweren sich."},{"t":"Richtmikrofon ganz nah ran","skill":"ton","info":"Mikro knapp über dem Kopf. Es geht gerade so."},{"t":"Ins leere Besprechungszimmer","zeit":15,"qual":-1,"stimm":2,"info":"Ruhig, aber das Großraum-Flair ist weg."}],"ignor":{"qual":-1,"info":"Im Statement hört man klar: „Ja, Mama, ich ess was.“"}},{"id":"if3_bewegungsmelder","art":["imagefilm"],"typ":"skurril","an":"licht","titel":"Licht geht aus","text":"Die Bürobeleuchtung hat Bewegungsmelder. Beim Interview sitzen alle still. Nach vier Minuten: Dunkelheit.","opt":[{"t":"Praktikant winkt alle drei Minuten","stimm":-2,"info":"Er winkt unsichtbar am Bildrand. Mit Hingabe."},{"t":"Eigenes Licht aufbauen","skill":"licht","zeit":15,"qual":1,"info":"Unabhängig von der Decke. Schöner sowieso."},{"t":"Haustechnik umprogrammieren","zeit":10,"risiko":{"p":0.5,"gut":{"info":"Licht bleibt an. Die Haustechnik ist ein Held."},"schlecht":{"zeit":20,"info":"Jetzt ist das Licht im ganzen Stockwerk aus."}}}],"ignor":{"zeit":20,"qual":-1,"info":"Mitten in der Antwort wird es dunkel. Dreimal."}},{"id":"if3_jubilaeum","art":["imagefilm"],"typ":"skurril","an":"kunde","titel":"40 Jahre Herr Pohl","text":"Herr Pohl aus dem Lager ist seit 40 Jahren im Haus. Der Chef will, dass er eine Rede hält. Herr Pohl hat 11 Seiten dabei.","opt":[{"t":"Die ganze Rede drehen","zeit":25,"kunde":6,"stimm":2,"info":"Rührend. Auch die Stelle über den Betriebsausflug 1991."},{"t":"Nur den letzten Satz nehmen","skill":"regie","zeit":5,"kunde":2,"info":"„Danke für alles.“ Herr Pohl ist knapp zufrieden."},{"t":"Auf den Bonus-Teil verschieben","spar":5,"kunde":-5,"info":"Der Chef findet, es gebe keinen Bonus-Teil."}],"ignor":{"zeit":25,"kunde":-4,"info":"Herr Pohl hält die Rede trotzdem. Ohne Kamera."}},{"id":"if3_hoodie","art":["imagefilm"],"typ":"skurril","an":"kunde","titel":"Krawatte oder Hoodie","text":"Der Chef kommt im Anzug. Das Marketing will ihn „wie ein Start-up“ im Hoodie. Der Chef besitzt keinen Hoodie.","opt":[{"t":"Hoodie im Merch-Shop kaufen","zeit":10,"geld":-45,"kunde":3,"info":"Mit Firmenlogo, zwei Nummern zu groß. Sehr Start-up."},{"t":"Anzug ohne Krawatte","skill":"regie","kunde":2,"stimm":1,"info":"Ein offener Kragen. Revolution für die Firma."},{"t":"Beide Varianten drehen","zeit":20,"kunde":6,"stimm":-3,"info":"Alle sind glücklich. Außer der Crew."}],"ignor":{"kunde":-7,"info":"Chef und Marketing streiten am Set. Es wird nicht gedreht."}},{"id":"if3_becher","art":["imagefilm"],"typ":"real","an":"runner","titel":"Falscher Becher","text":"Die Hauptdarstellerin aus dem Vertrieb hält einen Kaffeebecher mit dem Logo der Konkurrenz. Seit sieben Takes.","opt":[{"t":"Alle sieben Takes neu drehen","zeit":25,"qual":1,"info":"Jetzt mit Firmenbecher. Und Kaffee drin."},{"t":"Logo digital wegretuschieren","geld":-120,"info":"Der Becher ist jetzt weiß. Und leicht unscharf."},{"t":"Takes mit Becher außer Bild nehmen","skill":"kamera","zeit":5,"risiko":{"p":0.5,"gut":{"info":"Zwei Takes passen. Nichts zu sehen."},"schlecht":{"kunde":-8,"info":"Der Kunde entdeckt den Becher in der Spiegelung."}}}],"ignor":{"kunde":-12,"info":"Der Konkurrenzbecher ist im fertigen Film. Er ist sehr gut sichtbar."}},{"id":"if3_drohne","art":["imagefilm"],"typ":"real","an":"kamera","titel":"Drohne im Foyer","text":"Für die große Plansequenz soll die Drohne durchs Foyer fliegen. Die Mitarbeiter ducken sich. Einer hat einen Regenschirm.","opt":[{"t":"Flug wagen, Profi am Steuer","skill":"kamera","risiko":{"p":0.5,"gut":{"qual":1,"kunde":6,"info":"Spektakulär. Der Chef will es als Werbespot."},"schlecht":{"geld":-300,"info":"Die Drohne parkt im Ficus. Für immer."}}},{"t":"Gimbal-Kamera, zu Fuß","zeit":15,"info":"Treppauf, treppab. Fast so schön."},{"t":"Foyer vorher räumen lassen","zeit":20,"kunde":-3,"stimm":2,"info":"Leeres Foyer, sicherer Flug, aber wenig Leben."}],"ignor":{"zeit":15,"stimm":-4,"info":"Die Mitarbeiter weigern sich, unter der Drohne zu arbeiten."}},{"id":"if3_wlan","art":["imagefilm"],"typ":"real","an":"regie","titel":"Teleprompter ohne WLAN","text":"Die Teleprompter-App braucht WLAN. Das Gäste-Passwort hat nur die IT. Die IT ist in der Mittagspause. Bis 14 Uhr.","opt":[{"t":"Handy-Hotspot nutzen","geld":-20,"zeit":5,"info":"Läuft. Das Datenvolumen der Regie leider nicht mehr."},{"t":"Text auf Papptafeln schreiben","zeit":15,"stimm":2,"info":"Der Praktikant schreibt schön. Der Chef liest langsam."},{"t":"Chef soll frei sprechen","skill":"regie","risiko":{"p":0.4,"gut":{"qual":1,"kunde":4,"info":"Frei klingt er plötzlich menschlich."},"schlecht":{"zeit":25,"info":"Er spricht frei. Sehr frei. 14 Minuten lang."}}}],"ignor":{"zeit":30,"info":"Alle warten auf die IT. Die IT holt sich noch ein Eis."}},{"id":"if3_fensterputzer","art":["imagefilm"],"typ":"skurril","an":"kamera","titel":"Die Fassadengondel","text":"Mitten im Chef-Interview senkt sich hinterm Fenster eine Gondel mit Fensterputzern ins Bild. Sie winken. Und putzen gründlich.","opt":[{"t":"Warten, bis sie unten sind","zeit":15,"info":"Danach ist das Fenster blitzblank. Schöner Hintergrund."},{"t":"Kamera umstellen, Wand im Rücken","skill":"kamera","zeit":10,"qual":-1,"info":"Kein Fenster, keine Gondel, keine Aussicht."},{"t":"Gondel in den Film einbauen","risiko":{"p":0.5,"gut":{"kunde":5,"stimm":3,"info":"Der Chef winkt zurück. Wirkt herrlich nahbar."},"schlecht":{"kunde":-6,"info":"Der Kunde findet, das wirkt „unseriös“."}}}],"ignor":{"qual":-1,"kunde":-5,"info":"Im Statement sieht man einen Gummiabzieher über dem Chefkopf."}},{"id":"if3_pokale","art":["imagefilm"],"typ":"skurril","an":"licht","titel":"Die Pokalwand","text":"Der Chef will vor seiner Pokalwand sprechen. 37 Auszeichnungen. Alle aus poliertem Chrom. Jede spiegelt eine Lampe.","opt":[{"t":"Mattspray auf die Pokale","skill":"licht","zeit":10,"geld":-25,"info":"Kein Blitzen mehr. Der Chef darf es nicht erfahren."},{"t":"Licht ganz neu setzen","zeit":20,"qual":1,"info":"Jetzt glänzen sie edel statt grell."},{"t":"Ein paar Pokale wegräumen","spar":5,"kunde":-5,"info":"Der Chef merkt sofort, dass der Golfpokal fehlt."}],"ignor":{"qual":-1,"kunde":-4,"info":"Im Film blitzt es hinter dem Chef wie in einer Disco."}},{"id":"sw3_preisschild","art":["kino"],"kunde":["sternen"],"typ":"skurril","an":"kamera","titel":"Preisschild am Schwert","text":"Am Leuchtschwert von Chad Brock klebt noch das Baumarkt-Etikett. Im Close-up gut lesbar: „Sonderangebot 19,99“.","opt":[{"t":"Etikett abknibbeln","zeit":10,"info":"Die Klebereste glänzen jetzt. Aber nur ein bisschen."},{"t":"Später wegretuschieren lassen","geld":-120,"info":"Die Effektfirma rechnet pro Ziffer ab."},{"t":"Chad hält den Daumen drauf","skill":"kamera","risiko":{"p":0.5,"gut":{"spar":5,"info":"Chad hält das Schwert wie ein echter Profi."},"schlecht":{"qual":-1,"info":"Im dritten Take rutscht der Daumen. 19,99 im Bild."}}}],"ignor":{"kunde":-8,"info":"Mr. Money sieht den Preis im Muster. Er will den Kassenbon."}},{"id":"sw3_droide","art":["kino"],"kunde":["sternen"],"typ":"real","an":"ton","titel":"Der surrende Droide","text":"Der ferngesteuerte Droide am Landeplatz surrt bei jeder Fahrt wie ein Rasierer. Chads Dialog am Raumschiff ist weg.","opt":[{"t":"Droiden von Hand schieben","zeit":15,"stimm":-3,"info":"Zwei Runner schieben. Unsichtbar im Bild, spürbar im Rücken."},{"t":"Dialog nachsynchronisieren","geld":-150,"info":"Chad muss ins Tonstudio. Er will dafür extra Gage."},{"t":"Surren als Droidensprache","skill":"ton","risiko":{"p":0.5,"gut":{"kunde":5,"info":"Mr. Money liebt es: „Das verkaufen wir als Spielzeug!“"},"schlecht":{"qual":-1,"info":"Klingt wie ein Rasierer. Weil es einer ist."}}}],"ignor":{"qual":-1,"zeit":10,"info":"Jeder Take mit Droide ist unbrauchbar. Er fährt trotzdem mit."}},{"id":"sw3_nieten","art":["kino"],"kunde":["sternen"],"typ":"skurril","an":"regie","titel":"Der Nietenzähler","text":"Ein Fan hat sich als Alien-Komparse eingeschlichen. Er zählt die Nieten am Raumschiff. „In Episode 12 waren es 48.“","opt":[{"t":"Zwei Nieten ankleben","zeit":10,"geld":-20,"info":"48 Nieten. Der Fan nickt feierlich."},{"t":"Fan als Berater einspannen","stimm":-3,"kunde":4,"info":"Er korrigiert jetzt auch die Kostüme. Ungefragt."},{"t":"Fan höflich hinausbitten","risiko":{"p":0.5,"gut":{"info":"Er geht. Leise schluchzend, aber er geht."},"schlecht":{"kunde":-8,"info":"Er postet alles. Mr. Money bekommt Anrufe."}}}],"ignor":{"kunde":-6,"stimm":-4,"info":"Er kommentiert jeden Take laut. Mr. Money hört gut zu."}},{"id":"sw3_zweitesonne","art":["kino"],"kunde":["sternen"],"typ":"real","an":"licht","titel":"Sonne Nummer zwei","text":"Für „Zwei Sonnen über den Dünen“ braucht es einen Riesenscheinwerfer. Sein Aggregat steht mitten im Rebellenlager.","opt":[{"t":"Langes Kabel durch die Dünen","zeit":20,"info":"300 Meter Kabel, im Sand versteckt. Fast."},{"t":"Zweite Sonne am Computer","geld":-150,"kunde":-3,"info":"Mr. Money zahlt zähneknirschend für eine Pixel-Sonne."},{"t":"Aggregat als Rebellen-Technik","skill":"licht","risiko":{"p":0.5,"gut":{"qual":1,"info":"Mit Antenne und Rost: sieht nach echter Saga aus."},"schlecht":{"zeit":10,"stimm":-3,"info":"Es brummt im Ton und sieht aus wie ein Aggregat."}}}],"ignor":{"qual":-1,"info":"Nur eine Sonne. Die Fans schreiben 4.000 Kommentare."}},{"id":"sw3_faesser","art":["kino"],"kunde":["sternen"],"typ":"skurril","an":"runner","titel":"Volle Fässer","text":"Die Fässer in der Weltraum-Kneipe sind nicht leer. Die Aliens haben es gemerkt. Die Kneipenszene wird immer echter.","opt":[{"t":"Fässer sofort leeren","zeit":15,"stimm":-4,"info":"Die Aliens schauen traurig zu. Durch ihre Masken."},{"t":"Schnell drehen, solange es lustig ist","risiko":{"p":0.5,"gut":{"qual":1,"spar":5,"info":"Die lebendigste Kneipenszene der ganzen Saga."},"schlecht":{"qual":-1,"zeit":10,"info":"Ein Alien schläft am Tresen ein. Mitten im Bild."}}},{"t":"Gegen Wasserfässer tauschen","zeit":10,"geld":-30,"stimm":-2,"info":"Die Aliens nennen dich jetzt nur noch „Imperium“."}],"ignor":{"qual":-1,"zeit":15,"info":"Die Aliens singen. Laut und falsch. Die Szene ist hin."}},{"id":"sw3_gymnastikball","art":["kino"],"kunde":["sternen"],"typ":"skurril","an":"kunde","titel":"Das Todessternchen","text":"Mr. Money hat gerechnet: Ein echtes Modell ist billiger als Computereffekte. Er bringt einen grau bemalten Gymnastikball.","opt":[{"t":"Mit dem Ball drehen","kunde":6,"qual":-1,"info":"Mr. Money strahlt. Die Fans erkennen den Gymnastikball."},{"t":"Ball drehen, Effekt trotzdem","zeit":15,"geld":-60,"info":"Beides im Kasten. Mr. Money glaubt, sein Ball kommt rein."},{"t":"Ihm den Effekt schönreden","skill":"regie","risiko":{"p":0.5,"gut":{"kunde":3,"info":"Er sieht ein: Pixel rollen nicht vom Tisch."},"schlecht":{"kunde":-8,"info":"Er nimmt den Ball beleidigt mit ins Büro."}}}],"ignor":{"kunde":-6,"zeit":15,"info":"Der Ball rollt durch die Greenbox. Mr. Money rennt hinterher."}},{"id":"hr3_perspektive","art":["kino"],"kunde":["western"],"typ":"real","an":"kamera","titel":"Zu weit weg","text":"Damit die Hobbits klein wirken, sitzen sie acht Meter hinter Gandulf. Sie verstehen ihn nicht und lachen an falscher Stelle.","opt":[{"t":"Funk-Ohrstöpsel für alle","zeit":10,"geld":-80,"info":"Jetzt lachen sie pünktlich. Und gleichzeitig."},{"t":"Schilder hochhalten lassen","zeit":15,"stimm":-2,"info":"Ein Schild mit „LACHEN“. Es klappt. Meistens."},{"t":"Näher ran, Kamera tiefer","skill":"kamera","risiko":{"p":0.5,"gut":{"spar":10,"info":"Tiefer Winkel, alle winzig. Fast genial."},"schlecht":{"qual":-1,"info":"Die Hobbits sind jetzt so groß wie Gandulf."}}}],"ignor":{"zeit":20,"qual":-1,"info":"Die Hobbits kichern bei Gandulfs ernstester Rede."}},{"id":"hr3_bart","art":["kino"],"kunde":["western"],"typ":"skurril","an":"runner","titel":"Bart im Zaun","text":"Gandulfs Rauschebart hat sich im Zaun am Wanderweg verfangen. Er steckt fest. Mit Würde, aber fest.","opt":[{"t":"Bart etwas kürzen","zeit":5,"qual":-1,"info":"Ein Kinnbärtchen bleibt. Gandulf trauert laut."},{"t":"Zaun vorsichtig abbauen","zeit":15,"info":"Gandulf ist frei. Der Zaun liegt jetzt auf dem Weg."},{"t":"Szene: Gandulf versperrt den Weg","skill":"regie","risiko":{"p":0.5,"gut":{"kunde":5,"info":"Frau Saga findet es „sehr gandulfig“."},"schlecht":{"zeit":15,"stimm":-3,"info":"Er steht eine Stunde. Danach ist er sehr beleidigt."}}}],"ignor":{"zeit":25,"stimm":-5,"info":"Gandulf hängt fest und hält einen Monolog über Zäune."}},{"id":"hr3_feuerwerk","art":["kino"],"kunde":["western"],"typ":"real","an":"kunde","titel":"Feuerwerk bei Tag","text":"Das Feuerwerk über der Festwiese ist für 22 Uhr geplant. Frau Saga will es jetzt. Um 14 Uhr. „Man sieht es doch.“","opt":[{"t":"Auf die Dämmerung warten","zeit":30,"kunde":-3,"info":"Prachtvoll. Und teuer in Überstunden."},{"t":"Jetzt zünden, Nacht am Computer","geld":-150,"kunde":4,"info":"Tag wird Nacht per Software. Frau Saga ist zufrieden."},{"t":"Ihr einen Probeschuss zeigen","risiko":{"p":0.5,"gut":{"geld":-40,"kunde":2,"info":"Man sieht nur grauen Rauch. Sie gibt nach: 22 Uhr."},"schlecht":{"geld":-40,"kunde":-5,"info":"Sie findet den Rauch schön. Nun streiten alle."}}}],"ignor":{"kunde":-8,"qual":-1,"info":"Frau Saga zündet selbst. Am Tag. Man sieht grauen Qualm."}},{"id":"hr3_kraehe","art":["kino"],"kunde":["western"],"typ":"skurril","an":"runner","titel":"Nest im Drachenmaul","text":"Der Puppen-Drache hängt am Seil über dem Markt. Eine Krähe hat in seinem Maul ein Nest gebaut. Sie verteidigt es.","opt":[{"t":"Vogelexperten rufen","zeit":10,"geld":-90,"info":"Nest umgesetzt. Krähe beleidigt, aber alles legal."},{"t":"Krähe mitspielen lassen","skill":"kamera","risiko":{"p":0.5,"gut":{"qual":1,"info":"Der Drache kreischt auf Kommando. Gänsehaut."},"schlecht":{"zeit":15,"stimm":-3,"info":"Die Krähe greift den Kameramann an. Zweimal."}}},{"t":"Drachen-Szene streichen","spar":10,"kunde":-6,"info":"Kein Drache. Frau Saga notiert sich das."}],"ignor":{"zeit":20,"stimm":-4,"info":"Jeder Versuch endet mit Federn im Gesicht."}},{"id":"hr3_wiese","art":["kino"],"kunde":["western"],"typ":"real","an":"licht","titel":"Gelbes Auenland","text":"Das Hügelland soll saftig grün sein. Nach drei heißen Wochen ist die Festwiese gelb wie Stroh.","opt":[{"t":"Wiese grün einsprühen","zeit":15,"geld":-200,"info":"Rasenfarbe aus dem Gartencenter. Satt grün. Riecht komisch."},{"t":"Später per Farbkorrektur","skill":"kamera","risiko":{"p":0.5,"gut":{"info":"Mit Filter und Mut: Auenland pur."},"schlecht":{"qual":-1,"info":"Jetzt sind auch die Hobbits leicht grün."}}},{"t":"Als Spätsommer verkaufen","spar":5,"kunde":-5,"info":"Frau Saga: „Im Buch war aber Frühling.“"}],"ignor":{"qual":-1,"kunde":-5,"info":"Das Auenland sieht aus wie ein Stoppelfeld."}},{"id":"hr3_pilze","art":["kino"],"kunde":["western"],"typ":"skurril","an":"runner","titel":"Essbare Deko","text":"Die Deko-Pilze am Wanderweg sind echte Champignons. Die Hobbit-Komparsen essen sie zwischen den Takes. Es werden weniger.","opt":[{"t":"Neue Pilze kaufen","zeit":10,"geld":-40,"info":"Der Gemüsehändler fragt nicht nach. Gut so."},{"t":"Pilzpfanne im Gasthaus spendieren","geld":-60,"stimm":5,"info":"Alle sind satt. Die Deko bleibt jetzt stehen."},{"t":"Kahlen Weg einfach drehen","spar":5,"qual":-1,"info":"Der Wanderweg wirkt nackt. Aber es geht schnell."}],"ignor":{"qual":-1,"zeit":10,"info":"Kein Pilz mehr am Weg. Dafür sehr zufriedene Hobbits."}},{"id":"jb3_rotor","art":["kino"],"kunde":["amour"],"typ":"real","an":"ton","titel":"Kuss im Rotorwind","text":"Für den Abschiedskuss am Heli läuft der Rotor. Man hört kein Wort. Und das Toupet von Roger Moos will abheben.","opt":[{"t":"Rotor aus, Windmaschine an","zeit":15,"geld":-120,"info":"Wind von der Seite. Das Toupet hält."},{"t":"Ton später nachsprechen","geld":-80,"kunde":-2,"info":"Moos spricht im Studio nach. Die Lippen passen fast."},{"t":"Toupet festkleben, Rotor an","skill":"ton","risiko":{"p":0.5,"gut":{"qual":1,"info":"Echter Wind, echte Haare, echtes Kino."},"schlecht":{"kunde":-6,"zeit":10,"info":"Das Toupet fliegt Richtung Monaco. Fast."}}}],"ignor":{"qual":-1,"zeit":15,"info":"Der Kuss ist stumm, das Toupet ist weg."}},{"id":"jb3_roulette","art":["kino"],"kunde":["amour"],"typ":"skurril","an":"runner","titel":"Die Bank verliert","text":"Die Casino-Komparsen spielen zwischen den Takes echt Roulette. Einer hat 40.000 Requisiten-Euro gewonnen. Er will Auszahlung.","opt":[{"t":"Chips einsammeln","zeit":5,"stimm":-4,"info":"Die Komparsen murren. Die Bank gewinnt immer."},{"t":"Ihm 50 echte Euro Prämie","geld":-50,"stimm":4,"info":"Er feiert wie in Monte Carlo."},{"t":"Eine Runde um alles spielen","risiko":{"p":0.5,"gut":{"stimm":6,"info":"Doppelte Null. Die Crew jubelt. Er gibt auf."},"schlecht":{"zeit":15,"stimm":-3,"info":"Er gewinnt wieder. Jetzt will er den Hubschrauber."}}}],"ignor":{"zeit":20,"stimm":-5,"info":"Alle zocken weiter. Keiner steht auf seiner Marke."}},{"id":"jb3_tisch","art":["kino"],"kunde":["amour"],"typ":"skurril","an":"kamera","titel":"Zu früh geschnitten","text":"Für die Laser-Uhr ist der Tisch im Labor vorgesägt. Ein Komparse hat sich draufgestützt. Jetzt sind es zwei Tische.","opt":[{"t":"Ersatztisch bauen lassen","zeit":15,"geld":-150,"info":"Neuer Tisch, neu vorgesägt. Absperrband drum."},{"t":"Erst die Hälften drehen","skill":"kamera","zeit":5,"kunde":-3,"info":"Erst das Ergebnis, dann der Laser. Frau Golden runzelt die Stirn."},{"t":"Mit Holzleim flicken","risiko":{"p":0.5,"gut":{"spar":5,"info":"Hält genau bis zum Laser. Perfekt."},"schlecht":{"zeit":20,"info":"Der Leim hält zu gut. Der Laser schneidet nichts."}}}],"ignor":{"qual":-1,"kunde":-5,"info":"Die Laser-Uhr schneidet einen Tisch, der schon kaputt ist."}},{"id":"jb3_smoking","art":["kino"],"kunde":["amour"],"typ":"real","an":"regie","titel":"Der enge Smoking","text":"Der Maßsmoking von Roger Moos ist eingelaufen. Bei der Casino-Gala platzt beim Sitzen ein Knopf. Hörbar.","opt":[{"t":"Schneiderin kommen lassen","zeit":20,"geld":-60,"info":"Neu genäht. Sitzt wie angegossen."},{"t":"Nur im Stehen drehen","skill":"kamera","risiko":{"p":0.5,"gut":{"spar":5,"info":"Blond lehnt lässig am Tisch. Wirkt wie Absicht."},"schlecht":{"qual":-1,"info":"Er setzt sich doch. Plopp. Im Bild."}}},{"t":"Mit Sicherheitsnadeln","spar":5,"qual":-1,"info":"Hält. Glitzert aber im Casino-Licht."}],"ignor":{"zeit":15,"kunde":-5,"info":"Der nächste Knopf trifft den Croupier."}},{"id":"jb3_countdown","art":["kino"],"kunde":["amour"],"typ":"skurril","an":"ton","titel":"Die Bombe piept","text":"Die Requisiten-Grillbombe zählt herunter. Bei null piept sie, bis jemand den Code eingibt. Niemand kennt den Code.","opt":[{"t":"Batterie rausnehmen","zeit":5,"qual":-1,"info":"Stille. Aber das Display ist jetzt auch dunkel."},{"t":"Requisiteur anrufen","zeit":15,"info":"Der Code ist 0007. Natürlich."},{"t":"Piepen in die Musik einbauen","skill":"ton","kunde":3,"stimm":-3,"info":"Spannend für das Publikum. Nervig für die Crew."}],"ignor":{"zeit":15,"stimm":-6,"info":"Es piept den ganzen Tag. Alle träumen davon."}},{"id":"jb3_hoehenangst","art":["kino"],"kunde":["amour"],"typ":"real","an":"regie","titel":"Fallschirm auf 40 cm","text":"Für den Fallschirmsprung hängt Roger Moos am Kran vor dem Greenscreen. Er hat Höhenangst. Er schwebt 40 Zentimeter hoch.","opt":[{"t":"Stuntdouble springen lassen","geld":-200,"info":"Das Double springt. Moos nickt anerkennend von unten."},{"t":"Ganz tief, mit Windmaschine","skill":"kamera","risiko":{"p":0.5,"gut":{"qual":1,"info":"Mit Wind und Weitwinkel wirkt es wie 4.000 Meter."},"schlecht":{"qual":-1,"info":"Seine Schuhe streifen im Bild den Boden."}}},{"t":"Ihm gut zureden","zeit":20,"kunde":3,"info":"Nach Atemübungen schafft er 60 Zentimeter. Applaus."}],"ignor":{"zeit":25,"kunde":-5,"info":"Moos klammert sich an den Kran. Der Sprung fällt aus."}},{"id":"ff3k_ampel","art":["kino"],"kunde":["furios"],"typ":"real","an":"licht","titel":"Startampel kaputt","text":"Die Startampel an der Startlinie zeigt nur Gelb. Rot und Grün sind durchgebrannt. Ein Rennen ohne Grün ist ein Parkplatz.","opt":[{"t":"Ersatzbirnen holen","zeit":20,"geld":-30,"info":"Neue Birnen, alles leuchtet. Spät, aber richtig."},{"t":"Grüne Folie über Gelb","skill":"licht","risiko":{"p":0.5,"gut":{"spar":5,"info":"Folie drauf, Grün leuchtet. Genial billig."},"schlecht":{"qual":-1,"info":"Es leuchtet oliv. Sieht aus wie ein Senf-Start."}}},{"t":"Start mit Fahne statt Ampel","zeit":5,"kunde":-4,"info":"Klassisch. Mr. Turbo vermisst seine Lämpchen."}],"ignor":{"zeit":20,"qual":-1,"info":"Die Fahrer warten auf Grün. Es kommt nicht."}},{"id":"ff3k_pappauto","art":["kino"],"kunde":["furios"],"typ":"skurril","an":"runner","titel":"Das Pappauto brennt","text":"Das Pappauto, das Dom heben soll, ist im Wind über den Grillplatz gerollt. Es liegt im Grill. Es brennt ein bisschen.","opt":[{"t":"Neues Auto aus Kartons","zeit":20,"geld":-40,"info":"Umzugskartons mit Edding-Felgen. Hält."},{"t":"Dom hebt ein echtes Auto","risiko":{"p":0.4,"gut":{"kunde":6,"info":"Vier Helfer unterm Bildrand. Wirkt sehr echt."},"schlecht":{"stimm":-5,"zeit":15,"info":"Rücken. Dom liegt. Die Familie massiert."}}},{"t":"Das Wrack heben lassen","skill":"regie","kunde":-3,"spar":5,"info":"Dom hebt ein Wrack. Klingt schon nach Teil 15."}],"ignor":{"zeit":20,"stimm":-3,"info":"Das Pappauto ist Asche. Dom hebt nur noch Würstchen."}},{"id":"ff3k_boxenstopp","art":["kino"],"kunde":["furios"],"typ":"real","an":"kamera","titel":"Drei Sekunden?","text":"Der Reifenwechsel soll 3 Sekunden dauern. Die Komparsen brauchen 4 Minuten. Und einen Blick in die Anleitung.","opt":[{"t":"In viele Schnitte zerlegen","skill":"kamera","zeit":10,"info":"Zwölf Schnitte, drei Sekunden. Wirkt nach Profis."},{"t":"Echtes Boxenteam buchen","geld":-250,"qual":1,"info":"Drei Sekunden. Echte Profis. Alle staunen."},{"t":"Im Zeitraffer drehen","spar":10,"qual":-1,"info":"Alle wuseln wie Ameisen. Mr. Turbo kichert. Nicht gut."}],"ignor":{"zeit":25,"info":"Der Reifenwechsel dauert länger als der ganze Film."}},{"id":"ff3k_wuerstchen","art":["kino"],"kunde":["furios"],"typ":"skurril","an":"runner","titel":"Würstchen-Schwund","text":"Dom wendet am Grillplatz echte Würstchen. Zwischen den Takes isst die Crew sie weg. Es sind noch zwei. Es kommt Take 9.","opt":[{"t":"Nachschub vom Metzger","zeit":15,"geld":-40,"info":"Zwei Kilo Würstchen. Vermutlich reicht das. Vermutlich."},{"t":"Tofuwürste vom Catering","zeit":5,"stimm":2,"kunde":-2,"info":"Dom merkt es: „Auch Tofu ist Familie.“"},{"t":"Crew deutlich verwarnen","spar":5,"stimm":-5,"info":"Keiner isst mehr. Alle starren hungrig auf den Grill."}],"ignor":{"zeit":20,"qual":-1,"info":"Dom wendet in Take 9 ein leeres Grillgitter."}},{"id":"ff3k_looping","art":["kino"],"kunde":["furios"],"typ":"skurril","an":"kunde","titel":"Manta mit Looping","text":"Mr. Turbo will, dass der Manta über die Rennstrecke fliegt. Mit Looping. „Die Physik hat doch Drehverbot!“","opt":[{"t":"Looping am Computer zusagen","geld":-300,"kunde":8,"info":"Mr. Turbo jubelt. Die Effektfirma auch."},{"t":"Stuntkoordinator erklärt es","skill":"regie","risiko":{"p":0.5,"gut":{"kunde":2,"info":"Er sieht es ein. Ein halber Looping reicht ihm."},"schlecht":{"kunde":-8,"info":"Er nennt den Stuntkoordinator „Familienverräter“."}}},{"t":"Großer Sprung über eine Rampe","zeit":20,"kunde":3,"info":"Ein großer Satz. Mr. Turbo nennt es Mini-Looping."}],"ignor":{"kunde":-10,"info":"Mr. Turbo baut selbst eine Rampe. Mit Bierkisten."}},{"id":"ff3k_zuschauer","art":["kino"],"kunde":["furios"],"typ":"real","an":"regie","titel":"Müde Zuschauer","text":"Die Zuschauer-Komparsen an der Strecke sollen jubeln. Es ist halb drei nachts. Die Hälfte schläft auf den Reifenstapeln.","opt":[{"t":"Kaffee und Kuchen für alle","zeit":10,"geld":-60,"stimm":3,"info":"Koffein wirkt. Der Jubel klingt fast echt."},{"t":"Schläfer in die Unschärfe","skill":"kamera","spar":5,"qual":-1,"info":"Vorne Jubel, hinten Schnarchen. Man ahnt es."},{"t":"Dom heizt die Menge an","risiko":{"p":0.5,"gut":{"stimm":5,"qual":1,"info":"Dom brüllt „Familie!“. Alle sind hellwach."},"schlecht":{"zeit":15,"info":"Dom hält wieder seine Familien-Rede. 20 Minuten."}}}],"ignor":{"qual":-1,"zeit":10,"info":"Das Straßenrennen hat Publikum. Es schläft."}},{"id":"ki3a_funkkette","art":["kino"],"typ":"real","an":"regie","titel":"Zu viele Assistenten","text":"Die Produktion ist riesig: 14 Regieassistenten funken. Drei rufen „Action“, zwei „Cut“, einer bestellt Pizza.","opt":[{"t":"Funkkanäle neu verteilen","zeit":15,"info":"Jede Abteilung ein Kanal. Endlich Ordnung."},{"t":"Altmodisch: Megafon","spar":5,"stimm":-3,"info":"Laut, klar, alle zucken zusammen."},{"t":"Erst mal die Pizza annehmen","zeit":10,"geld":-80,"stimm":5,"info":"Das Chaos bleibt, aber alle sind satt."}],"ignor":{"zeit":20,"info":"Die Statisten laufen los, bleiben stehen, laufen wieder."}},{"id":"ki3a_wohnwagenlaenge","art":["kino"],"typ":"skurril","an":"regie","titel":"Der längere Wohnwagen","text":"Der Agent des Stars hat nachgemessen: Der Wohnwagen des Co-Stars ist 20 Zentimeter länger. Laut Vertrag ein Skandal.","opt":[{"t":"Wohnwagen tauschen","zeit":20,"stimm":-2,"info":"Umzug mit Kostümen und Kaktus. Frieden."},{"t":"Fahrradträger anschrauben","geld":-120,"kunde":2,"info":"Jetzt 30 Zentimeter länger. Der Agent ist zufrieden."},{"t":"Maßband kreativ halten","risiko":{"p":0.5,"gut":{"spar":5,"info":"Plötzlich sind beide gleich lang. Mathematik!"},"schlecht":{"kunde":-8,"zeit":10,"info":"Der Agent misst nach. Mit Laser und Anwalt."}}}],"ignor":{"zeit":30,"kunde":-6,"info":"Der Star kommt erst raus, wenn das Maßband stimmt."}},{"id":"ki3a_leerplatte","art":["kino"],"typ":"real","an":"kamera","titel":"Leerplatte vergessen","text":"Die Effektfirma braucht vom Motiv eine Aufnahme ohne Darsteller. Alle haben sie vergessen. Der Umbau ist schon halb fertig.","opt":[{"t":"Alles zurückbauen","zeit":20,"stimm":-3,"info":"Leerplatte im Kasten. Die Bühnencrew flucht."},{"t":"Effektfirma retuschiert","geld":-250,"info":"Teuer, aber der Umbau läuft weiter."},{"t":"Mit halbem Aufbau drehen","skill":"kamera","risiko":{"p":0.5,"gut":{"spar":5,"info":"Gleiche Brennweite, gleiche Höhe. Passt."},"schlecht":{"qual":-1,"info":"Ein Lampenstativ fehlt. Man sieht es. Immer."}}}],"ignor":{"qual":-1,"geld":-150,"info":"Die Effektfirma schickt eine Rechnung. Und Tränen."}},{"id":"ki3a_buchhalter","art":["kino"],"typ":"skurril","an":"kunde","titel":"Der Buchhalter am Set","text":"Der Buchhalter der Produktion streicht live Posten. Er hat gerade den großen Knall-Effekt gekürzt. Auf ein Knallbonbon.","opt":[{"t":"Mit dem Knallbonbon drehen","spar":10,"qual":-1,"info":"Ein Knall, etwas Konfetti. Sehr kunstvoll."},{"t":"Dafür Catering kürzen","stimm":-6,"kunde":3,"info":"Der große Knall ist gerettet. Mittags gibt es Knäckebrot."},{"t":"Buchhalter als Komparse besetzen","skill":"regie","risiko":{"p":0.5,"gut":{"kunde":5,"info":"Er spielt mit. Der große Knall ist genehmigt."},"schlecht":{"zeit":15,"kunde":-4,"info":"Er will jetzt Großaufnahmen. Und Gage."}}}],"ignor":{"qual":-1,"kunde":-5,"info":"Der Buchhalter streicht weiter. Jetzt den Kran."}},{"id":"mx3_sonnenbrille","art":["kino"],"kunde":["matratze"],"typ":"real","an":"kamera","titel":"Sonnenbrille bei Nacht","text":"Nemo trägt auf dem Dach nachts seine schwarze Sonnenbrille. Er sieht nichts. Die Dachkante sieht er auch nicht.","opt":[{"t":"Brille nur für Nahaufnahmen","zeit":10,"qual":-1,"info":"Sicher, aber die Totale wirkt nackt."},{"t":"Kanten mit Leuchtband markieren","zeit":15,"geld":-40,"info":"Nemo findet den Weg. In der Post wird retuschiert."},{"t":"Einfach weiterdrehen","skill":"kamera","risiko":{"p":0.5,"gut":{"stimm":2,"info":"Nemo schwebt cool übers Dach. Wie geplant."},"schlecht":{"zeit":20,"stimm":-6,"info":"Nemo stolpert in die Kisten. Pause mit Kühlpack."}}}],"ignor":{"zeit":25,"stimm":-5,"info":"Nemo läuft gegen den Lichtturm. Zweimal."}},{"id":"mx3_zelle","art":["kino"],"kunde":["matratze"],"typ":"skurril","an":"ton","titel":"Die Zelle klingelt","text":"Die Telefonzelle in der Gasse ist eine Attrappe ohne Anschluss. Sie klingelt trotzdem. Immer genau bei „Und bitte!“.","opt":[{"t":"Ton sucht die Ursache","skill":"ton","zeit":15,"info":"Ein altes Funkmodul im Hörer. Ausgebaut."},{"t":"Klingeln in die Szene einbauen","kunde":4,"qual":-1,"info":"Frau Orakel nennt es „ein Zeichen“."},{"t":"Zelle mit Decken dämmen","zeit":5,"geld":-30,"stimm":-2,"info":"Gedämpftes Klingeln. Alle sind leicht verstört."}],"ignor":{"zeit":20,"stimm":-5,"info":"Es klingelt weiter. Keiner traut sich ranzugehen."}},{"id":"mx3_rave","art":["kino"],"kunde":["matratze"],"typ":"real","an":"regie","titel":"Müder Unterwelt-Rave","text":"Die Rave-Statisten tanzen seit sechs Stunden in der Unterwelt. Inzwischen wippen sie nur noch. Mit geschlossenen Augen.","opt":[{"t":"Energiedrinks für alle","geld":-80,"stimm":3,"info":"Der Rave lebt. Kurzzeitig sehr intensiv."},{"t":"Zehn Minuten Pause","zeit":10,"stimm":5,"info":"Frisch getanzt sieht es wieder echt aus."},{"t":"Nur die Vorderen scharf zeigen","skill":"kamera","qual":-1,"spar":5,"info":"Hinten wippt es unscharf. Geht so durch."}],"ignor":{"qual":-1,"stimm":-4,"info":"Der Rave sieht aus wie eine Wartezimmerszene."}},{"id":"mx3_pillen","art":["kino"],"kunde":["matratze"],"typ":"skurril","an":"runner","titel":"Die roten Pillen sind weg","text":"Nemo hat zwischen den Takes alle roten Tic Tacs gegessen. Es sind nur noch blaue da. Die Szene heißt „Rote oder blaue Pille?“.","opt":[{"t":"Runner holt neue Packung","zeit":15,"geld":-10,"info":"Der Kiosk hat nur Orange. Nach Suche: Rot."},{"t":"Blaue rot anmalen","skill":"licht","zeit":5,"risiko":{"p":0.5,"gut":{"info":"Im Rotlicht glaubt es jeder."},"schlecht":{"qual":-1,"info":"Die Pille ist lila. Die Fans werden es merken."}}},{"t":"Farbe in der Post ändern","geld":-150,"kunde":-3,"info":"Teuer. Frau Orakel seufzt hörbar."}],"ignor":{"zeit":20,"kunde":-6,"info":"Nemo wählt zwischen blau und blau. Großes Kino."}},{"id":"mx3_agenten","art":["kino"],"kunde":["matratze"],"typ":"real","an":"regie","titel":"Zu wenig Agenten Schmidt","text":"Für „Hundert Agenten Schmidt“ hat der Kostümverleih zwölf Anzüge geschickt. Der Rest kommt morgen.","opt":[{"t":"Zwölf Schmidts mehrfach filmen","skill":"kamera","zeit":25,"info":"Acht Durchgänge. Am Ende sind es hundert."},{"t":"Anzüge aus dem Second-Hand","geld":-250,"zeit":10,"info":"Hundert Schmidts. Manche in Karo."},{"t":"Szene auf zwölf umschreiben","kunde":-6,"spar":10,"info":"„Zwölf Agenten Schmidt“ klingt nach Kinderbuch."}],"ignor":{"zeit":30,"kunde":-6,"info":"Zwölf Agenten stehen ratlos in der Gasse."}},{"id":"mx3_kekse","art":["kino"],"kunde":["matratze"],"typ":"skurril","an":"kunde","titel":"Die Orakel-Kekse","text":"Frau Orakel hat die Kekse für die Orakel-Szene selbst gebacken. Sie sind hart wie Dachziegel. Nemo soll genüsslich reinbeißen.","opt":[{"t":"Kekse beim Bäcker kaufen","geld":-25,"kunde":-5,"info":"Weich und lecker. Frau Orakel ist gekränkt."},{"t":"Nemo spielt den Biss nur","skill":"regie","zeit":10,"info":"Schnitt vor dem Kauen. Keiner merkt es."},{"t":"Echt reinbeißen lassen","risiko":{"p":0.4,"gut":{"kunde":6,"info":"Nemo kaut tapfer. Frau Orakel strahlt."},"schlecht":{"zeit":25,"stimm":-4,"info":"Ein Zahn wackelt. Ab zum Notzahnarzt."}}}],"ignor":{"kunde":-8,"info":"Die Kekse liegen unberührt. Frau Orakel merkt es."}},{"id":"zr3_jukebox","art":["kino"],"kunde":["zeitreise"],"typ":"skurril","an":"ton","titel":"Echte Jukebox von 1955","text":"Die Jukebox im Diner ist echt aus dem Jahr 1955. Sie spielt nur gegen Groschen. Groschen hat seit Jahrzehnten niemand.","opt":[{"t":"Runner fragt im Antiquariat","zeit":20,"geld":-20,"info":"Fünf Groschen und eine Postkarte von 1961."},{"t":"Musik später anlegen","skill":"ton","zeit":5,"qual":-1,"info":"Die Statisten tanzen zu nichts. Man sieht es."},{"t":"Jukebox aufschrauben","risiko":{"p":0.5,"gut":{"stimm":4,"info":"Ein Klaps an der Seite. Elvis läuft."},"schlecht":{"geld":-200,"info":"Eine Feder springt raus. Der Verleih schickt eine Rechnung."}}}],"ignor":{"zeit":20,"stimm":-4,"info":"Stille im Diner. Der Tanz sieht aus wie Gymnastik."}},{"id":"zr3_shake","art":["kino"],"kunde":["zeitreise"],"typ":"real","an":"licht","titel":"Schmelzende Milchshakes","text":"Die Milchshakes am Diner-Tresen schmelzen unter den Scheinwerfern. Nach jedem Take sieht es aus wie Kakao-Suppe.","opt":[{"t":"Kartoffelbrei als Shake-Ersatz","zeit":15,"geld":-20,"info":"Hält ewig. Riecht nach Mittagessen."},{"t":"Licht kühler und weiter weg","skill":"licht","zeit":10,"info":"Der Shake überlebt drei Takes."},{"t":"Ständig neue Shakes mixen","geld":-60,"stimm":3,"info":"Die Crew trinkt die Reste. Beliebt."}],"ignor":{"qual":-1,"info":"Im Film trinkt Marvin einen traurigen Brei."}},{"id":"zr3_tolle","art":["kino"],"kunde":["zeitreise"],"typ":"real","an":"regie","titel":"Die Tolle fällt","text":"Marvins 50er-Jahre-Haartolle hält genau einen Take. Dann hängt sie ihm ins Gesicht. Das Haarspray ist alle.","opt":[{"t":"Runner holt Haarspray","zeit":15,"geld":-15,"info":"Die Tolle steht wieder. Wie ein Brett."},{"t":"Mit Zuckerwasser fixieren","risiko":{"p":0.5,"gut":{"spar":5,"info":"Hält bombenfest. Alter Maskentrick."},"schlecht":{"zeit":15,"stimm":-3,"info":"Eine Wespe hat Marvins Frisur entdeckt."}}},{"t":"Marvin trägt eine Mütze","kunde":-5,"info":"Herr Fluxkompensator: „Das ist nicht 1955.“"}],"ignor":{"qual":-1,"zeit":10,"info":"Die Tolle wechselt den Anschluss in jedem Take."}},{"id":"zr3_gitarre","art":["kino"],"kunde":["zeitreise"],"typ":"skurril","an":"ton","titel":"Zu laut Gitarre","text":"Für „Marvin spielt zu laut Gitarre“ hat Marvin den Verstärker echt aufgedreht. Drei Nachbarn stehen schon am Absperrband.","opt":[{"t":"Leise spielen, Ton später","skill":"ton","zeit":10,"info":"Im Film ist es laut. Am Set nur noch Gezupfe."},{"t":"Nachbarn Kuchen bringen","geld":-40,"zeit":5,"info":"Die Nachbarn bleiben. Und wippen mit."},{"t":"Volle Lautstärke, ein Take","risiko":{"p":0.5,"gut":{"qual":1,"info":"Ein Take. Er sitzt. Die Fenster auch noch."},"schlecht":{"zeit":25,"info":"Die Polizei kommt wegen Ruhestörung."}}}],"ignor":{"zeit":20,"stimm":-4,"info":"Die Nachbarn rufen das Ordnungsamt. Dreh unterbrochen."}},{"id":"zr3_flux","art":["kino"],"kunde":["zeitreise"],"typ":"skurril","an":"kunde","titel":"Der Namensgeber","text":"Herr Fluxkompensator will, dass der Fluxkompensator im Trabi seinen Namen trägt. Gut lesbar. Auf einem Messingschild.","opt":[{"t":"Schild anschrauben","geld":-50,"zeit":10,"kunde":7,"qual":-1,"info":"Er macht ein Foto. Die Fans werden es auch tun."},{"t":"Schild klein am Rand","skill":"kamera","zeit":5,"kunde":2,"info":"Im Bild kaum zu sehen. Er hat es gesehen."},{"t":"Freundlich ablehnen","kunde":-7,"stimm":2,"info":"Er fragt danach noch dreimal."}],"ignor":{"kunde":-9,"info":"Herr Fluxkompensator fühlt sich übergangen. Laut."}},{"id":"zr3_oldtimer","art":["kino"],"kunde":["zeitreise"],"typ":"real","an":"runner","titel":"Besitzer des Oldtimers","text":"Der Besitzer des Oldtimers auf der Hauptstraße lässt niemanden ans Lenkrad. Er fährt selbst. In Funktionsjacke.","opt":[{"t":"Ihn in Kostüm stecken","zeit":15,"geld":-30,"info":"Er sieht aus wie 1955. Er findet es toll."},{"t":"Nur von hinten filmen","skill":"kamera","qual":-1,"spar":5,"info":"Man sieht einen Hinterkopf. Ein moderner."},{"t":"Zusatzgage für Marvin am Steuer","geld":-200,"kunde":2,"info":"Für 200 Euro gibt er den Schlüssel her."}],"ignor":{"zeit":20,"info":"Der Oldtimer fährt mit Funktionsjacke durchs Jahr 1955."}},{"id":"jp3_ei","art":["kino"],"kunde":["jurassic"],"typ":"real","an":"regie","titel":"Das Ei knackt nicht","text":"Das Dino-Ei im Brutlabor soll leise knacken. Es ist aus Gips. Es knackt nicht leise. Es zerbricht in sechs Teile.","opt":[{"t":"Neues Ei aus Zuckerglas","zeit":20,"geld":-90,"qual":1,"info":"Es knackt zart. Ganz großes Kino."},{"t":"Ei kleben und nur Ton nehmen","skill":"ton","zeit":10,"info":"Ein Knackgeräusch aus Walnüssen. Passt."},{"t":"Nur in Nahaufnahme","spar":5,"qual":-1,"info":"Man sieht einen Riss. Und Kleber."}],"ignor":{"zeit":25,"info":"Das Ei ist ein Puzzle. Die Requisite klebt stundenlang."}},{"id":"jp3_rentnerin","art":["kino"],"kunde":["jurassic"],"typ":"skurril","an":"runner","titel":"Echter Parkschein","text":"Eine Rentnerin will auf dem Set-Parkplatz neben dem Jeep parken. Sie hat einen gültigen Parkschein. Und Zeit.","opt":[{"t":"Runner verhandelt","skill":"runner","zeit":10,"info":"Sie parkt woanders. Gegen ein Foto mit dem T-Rex."},{"t":"Sie als Statistin mitspielen lassen","kunde":3,"qual":-1,"info":"Flucht vor dem T-Rex mit Rollator. Mutig."},{"t":"Parkticket erstatten","geld":-20,"zeit":5,"stimm":1,"info":"Sie fährt zufrieden zum Supermarkt."}],"ignor":{"zeit":20,"qual":-1,"info":"Ein silberner Kleinwagen steht jetzt im Jura."}},{"id":"jp3_nebel","art":["kino"],"kunde":["jurassic"],"typ":"real","an":"kamera","titel":"Dschungel beschlägt","text":"Die Nebelanlage macht den Dschungel schön feucht. Auch die Linse. Auf dem Monitor sieht alles aus wie im Badezimmer.","opt":[{"t":"Nebel runterfahren","zeit":5,"qual":-1,"info":"Klares Bild. Der Dschungel wirkt wie ein Gartencenter."},{"t":"Linsenheizung besorgen","zeit":20,"geld":-120,"info":"Klar und neblig zugleich. Perfekt."},{"t":"Zwischen Takes wischen","skill":"kamera","zeit":15,"stimm":-2,"info":"Der Assi wischt. Und wischt. Und wischt."}],"ignor":{"qual":-1,"zeit":10,"info":"Alles milchig. Der T-Rex sieht aus wie ein Gespenst."}},{"id":"jp3_funk","art":["kino"],"kunde":["jurassic"],"typ":"skurril","an":"licht","titel":"Der T-Rex hört mit","text":"Der Gummi-T-Rex reagiert auf die Funkfernbedienung des Jeeps. Jedes Mal, wenn jemand aufschließt, brüllt er.","opt":[{"t":"Jeep nur mit Schlüssel öffnen","zeit":10,"stimm":-2,"info":"Klappt. Wenn alle dran denken."},{"t":"Frequenz umstellen lassen","geld":-150,"zeit":15,"info":"Der Techniker kommt. Der T-Rex schweigt."},{"t":"Das Brüllen nutzen","skill":"regie","risiko":{"p":0.5,"gut":{"qual":1,"kunde":4,"info":"Grabbel erschrickt echt. Bester Take des Tages."},"schlecht":{"zeit":15,"stimm":-4,"info":"Der T-Rex brüllt mitten in den Dialog. Zehnmal."}}}],"ignor":{"zeit":25,"stimm":-5,"info":"Der T-Rex brüllt bei jeder Autotür. Alle sind nervös."}},{"id":"jp3_zaun","art":["kino"],"kunde":["jurassic"],"typ":"real","an":"regie","titel":"Angst vor dem Zaun","text":"Ein Statist glaubt, der Elektrozaun am Parktor steht wirklich unter Strom. Er weigert sich, auf die Leiter zu steigen.","opt":[{"t":"Regie fasst den Zaun selbst an","skill":"regie","zeit":5,"stimm":3,"info":"Nichts passiert. Applaus von der Crew."},{"t":"Anderen Statisten nehmen","zeit":15,"geld":-60,"info":"Der Ersatz klettert. Etwas zu fröhlich."},{"t":"Szene ohne Kletterei","spar":10,"kunde":-5,"info":"Mr. Hammond-Meier vermisst die Spannung."}],"ignor":{"zeit":20,"info":"Der Statist verhandelt eine Stunde mit dem Zaun."}},{"id":"jp3_cameo","art":["kino"],"kunde":["jurassic"],"typ":"skurril","an":"kunde","titel":"Hammond-Meier brütet","text":"Mr. Hammond-Meier will im Brutlabor einen Cameo-Auftritt. Er will ein Dino-Ei ausbrüten. Er sitzt schon drauf.","opt":[{"t":"Cameo schnell drehen","zeit":15,"kunde":8,"info":"Er brütet hingebungsvoll. Ein Take reicht ihm."},{"t":"Kamera ohne Karte laufen lassen","skill":"kamera","zeit":5,"risiko":{"p":0.5,"gut":{"info":"Er merkt nichts und ist glücklich."},"schlecht":{"kunde":-10,"info":"Er will die Aufnahme sehen. Es gibt keine."}}},{"t":"Auf später vertrösten","kunde":-4,"stimm":2,"info":"Er steht auf. Das Ei ist platt."}],"ignor":{"kunde":-8,"zeit":10,"info":"Er bleibt sitzen und blockiert das Brutlabor."}},{"id":"ki3b_double","art":["kino"],"typ":"skurril","an":"regie","titel":"Das Stuntdouble","text":"Das Stuntdouble des Stars ist da. Es ist einen Kopf größer und hat eine knallrote Lockenmähne. Der Star nicht.","opt":[{"t":"Locken unter Perücke stopfen","zeit":15,"stimm":-3,"info":"Ein paar Locken quellen raus. Ähnlicher wird es kaum."},{"t":"Nur von weit hinten filmen","skill":"kamera","qual":-1,"info":"Ein Punkt springt. Könnte jeder sein."},{"t":"Kleineres Double anfordern","geld":-300,"zeit":25,"info":"Teuer, aber passend. Fast."}],"ignor":{"qual":-1,"kunde":-6,"info":"Im Stunt hat der Star plötzlich rote Locken."}},{"id":"ki3b_anschluss","art":["kino"],"typ":"real","an":"kamera","titel":"Anschlussfehler","text":"Die Continuity merkt: Gestern trug der Star das Pflaster links. Heute rechts. Die Szene spielt drei Sekunden später.","opt":[{"t":"Fotos von gestern prüfen","skill":"kamera","zeit":10,"info":"Links. Eindeutig. Pflaster gewechselt."},{"t":"Einfach nach Gefühl","spar":5,"risiko":{"p":0.5,"gut":{"info":"Zufällig richtig geraten. Glück gehabt."},"schlecht":{"qual":-1,"info":"Das Pflaster wandert. Das Internet wird es lieben."}}},{"t":"Szene von gestern nachdrehen","zeit":30,"geld":-150,"qual":1,"info":"Jetzt passt alles. Der Zeitplan nicht."}],"ignor":{"qual":-1,"info":"Das Pflaster springt im Film von Wange zu Wange."}},{"id":"ki3b_fans","art":["kino"],"typ":"skurril","an":"runner","titel":"Der Fanclub","text":"Ein Fanclub hat herausgefunden, wo gedreht wird. 30 Leute stehen am Absperrband und kreischen bei jedem „Und bitte!“.","opt":[{"t":"Star macht Autogrammstunde","zeit":20,"stimm":3,"kunde":3,"info":"Danach sind die Fans glücklich und still."},{"t":"Sicherheitsdienst rufen","geld":-180,"zeit":10,"info":"Die Fans werden höflich weggeschoben."},{"t":"Kreischen als Atmo nutzen","skill":"ton","qual":-1,"spar":5,"info":"Die Szene hat jetzt Stadion-Stimmung."}],"ignor":{"zeit":25,"stimm":-4,"info":"Jeder Take endet in Kreischen. Und Handyblitzen."}},{"id":"ki3b_seiten","art":["kino"],"typ":"real","an":"regie","titel":"Neue Drehbuchseiten","text":"Ein Bote bringt neue Drehbuchseiten. Auf gelbem Papier. Die Szene, die gleich gedreht wird, ist jetzt ganz anders.","opt":[{"t":"Darsteller lernen lassen","zeit":25,"qual":1,"info":"Neuer Text sitzt. Der Plan wackelt."},{"t":"Alte Fassung drehen","spar":5,"kunde":-8,"info":"Die Produktion ist verstimmt. Sehr."},{"t":"Text vom Teleprompter","geld":-120,"zeit":10,"info":"Die Augen wandern. Man merkt es kaum."}],"ignor":{"zeit":20,"kunde":-6,"info":"Halb alter, halb neuer Text. Niemand versteht die Szene."}},{"id":"al3_schluessel","typ":"real","an":"runner","titel":"Wo ist der Van-Schlüssel?","text":"Der Schlüssel für den Technik-Van ist weg. Im Van liegt das komplette Licht. Alle klopfen ihre Jackentaschen ab.","opt":[{"t":"Alle Taschen durchsuchen","zeit":15,"stimm":-2,"info":"Gefunden: in der Brotbox des Beleuchters."},{"t":"Ersatzschlüssel holen lassen","zeit":25,"geld":-30,"info":"Der Runner fährt. Der Rest wartet."},{"t":"Mit vorhandenem Licht drehen","skill":"licht","spar":5,"qual":-1,"info":"Zwei Lampen und Gottvertrauen."}],"ignor":{"zeit":30,"stimm":-4,"info":"Eine halbe Stunde Suche. Am Ende im Zündschloss."}},{"id":"al3_festplatte","typ":"real","an":"kamera","titel":"Die Festplatte klickt","text":"Die Backup-Festplatte mit dem Material vom Vormittag macht ein leises Klickgeräusch. Leise Klickgeräusche sind nie gut.","opt":[{"t":"Sofort auf zweite Platte kopieren","zeit":20,"info":"Alles gerettet. Die alte Platte klickt weiter."},{"t":"Neue Platte kaufen lassen","geld":-150,"zeit":10,"info":"Neu, schnell, teuer. Sicher ist sicher."},{"t":"Ignorieren und weiterdrehen","risiko":{"p":0.5,"gut":{"spar":5,"info":"Die Platte hält durch. Diesmal."},"schlecht":{"zeit":30,"qual":-1,"info":"Zwei Szenen sind weg. Nachdreh."}}}],"ignor":{"zeit":30,"qual":-1,"info":"Die Platte schweigt für immer. Mit dem Vormittag."}},{"id":"al3_eiswagen","typ":"real","an":"ton","titel":"Der Eiswagen","text":"Ein Eiswagen parkt um die Ecke. Alle fünf Minuten spielt er seine Melodie. Laut. Und immer mitten im Take.","opt":[{"t":"Eis für alle, er fährt weiter","geld":-90,"stimm":6,"info":"Die Crew schleckt glücklich. Der Wagen klingelt davon."},{"t":"Takes zwischen die Melodie legen","zeit":15,"info":"Fünf Minuten Takt. Die Crew zählt mit."},{"t":"Ton filtert es später raus","skill":"ton","risiko":{"p":0.5,"gut":{"info":"Weggefiltert. Man hört nur noch ein leises Bimmeln."},"schlecht":{"qual":-1,"info":"Die Melodie bleibt. Jetzt ist sie im Film."}}}],"ignor":{"zeit":10,"stimm":-2,"info":"Jeder dritte Take endet mit Eiswagen-Musik."}},{"id":"al3_niesen","typ":"real","an":"ton","titel":"Der Heuschnupfen","text":"Die Darstellerin hat Heuschnupfen. Sie niest in jeden zweiten Satz. Ihre Taschentücher sind alle.","opt":[{"t":"Runner holt Tabletten","zeit":15,"geld":-15,"info":"Nach 20 Minuten wirken sie. Sie ist nur etwas müde."},{"t":"Kurze Sätze, viele Schnitte","skill":"ton","zeit":10,"info":"Zwischen den Niesern passt genau ein Satz."},{"t":"Niesen ins Drehbuch schreiben","kunde":-4,"stimm":3,"info":"Die Crew lacht. Der Kunde weniger."}],"ignor":{"zeit":20,"qual":-1,"info":"Jeder Take endet mit „Hatschi“."}},{"id":"al3_umleitung","typ":"real","an":"runner","titel":"Stadtlauf","text":"Heute ist Stadtlauf. Alle Straßen zum Drehort sind gesperrt. Die Hälfte der Crew steckt noch hinter der Absperrung.","opt":[{"t":"Zu Fuß das Equipment holen","zeit":20,"stimm":-4,"info":"Die Crew schleppt Koffer zwischen Läufern."},{"t":"Mit halber Crew anfangen","spar":5,"qual":-1,"info":"Es geht. Irgendwie. Ohne Licht-Assi."},{"t":"Lastenrad-Kurier buchen","geld":-120,"zeit":10,"info":"Der Kurier überholt die Läufer. Applaus."}],"ignor":{"zeit":30,"info":"Die Crew trudelt nach dem Zieleinlauf ein. Mit Medaille."}},{"id":"al3_unwetter","typ":"real","an":"regie","titel":"Unwetterwarnung","text":"Der Wetterdienst warnt ab 17 Uhr vor Sturm. Der Plan geht bis 19 Uhr. Die Rückfahrt der Crew geht über die Autobahn.","opt":[{"t":"Zwei Szenen streichen","spar":15,"kunde":-6,"info":"Alle kommen trocken heim. Der Kunde zählt nach."},{"t":"Tempo machen","skill":"regie","risiko":{"p":0.5,"gut":{"stimm":3,"info":"Alles im Kasten um 16:58. Heldenhaft."},"schlecht":{"qual":-1,"stimm":-4,"info":"Hektik. Zwei Szenen wirken gehetzt."}}},{"t":"Hotel für alle buchen","geld":-400,"stimm":4,"info":"Volles Programm. Und Frühstücksbuffet."}],"ignor":{"zeit":20,"stimm":-6,"info":"Der Sturm kommt früher. Die Crew bricht hektisch ab."}},{"id":"al3_kuchen","typ":"skurril","an":"kunde","titel":"Mutters Kuchen","text":"Die Mutter des Kunden hat Kuchen für die Crew gebacken. Rosinen-Sauerkraut. Sie wartet am Buffet auf Lob.","opt":[{"t":"Die Crew isst tapfer","stimm":-5,"kunde":6,"info":"Sie strahlt. Die Crew sieht blass aus."},{"t":"Regie lobt stellvertretend","skill":"regie","kunde":3,"zeit":5,"info":"Eine Rede über Mut beim Backen. Sie ist gerührt."},{"t":"Kuchen „für später“ einpacken","stimm":2,"kunde":-4,"info":"Sie sieht den Kuchen im Müll. Leider."}],"ignor":{"kunde":-6,"info":"Niemand nimmt ein Stück. Die Mutter erzählt es dem Kunden."}},{"id":"al3_linkedin","typ":"skurril","an":"kunde","titel":"Foto für LinkedIn","text":"Die Kundschaft will ein Foto hinter der Kamera. Mit Kopfhörern. Fürs Firmenprofil. Ein Strohhut ist auch dabei.","opt":[{"t":"Fotoshooting erlauben","zeit":15,"kunde":7,"info":"Sofort gepostet. 3 Likes. Großer Stolz."},{"t":"Schnell zwischen zwei Takes","skill":"kamera","zeit":5,"kunde":3,"info":"Ein Klick. Strohhut sitzt. Weiter gehts."},{"t":"Nach Drehschluss vertrösten","kunde":-5,"stimm":2,"info":"Bis Feierabend wird alle 20 Minuten nachgefragt."}],"ignor":{"zeit":15,"kunde":-5,"info":"Jemand stellt sich ungefragt an die Kamera. Der Fokus ist verstellt."}},{"id":"al3_kaffeealle","typ":"real","an":"runner","titel":"Kaffee ist alle","text":"Um zehn Uhr ist der Kaffee alle. Die Crew hat für vier Stunden Kaffee getrunken. In zwei Stunden.","opt":[{"t":"Runner fährt zum Großmarkt","zeit":20,"geld":-40,"stimm":4,"info":"Fünf Kilo Bohnen. Die Laune kehrt zurück."},{"t":"Coffee-Bike bestellen","geld":-200,"stimm":7,"info":"Ein Barista mit Fahrrad. Die Crew liebt dich."},{"t":"Tee anbieten","stimm":-5,"spar":5,"info":"Kamillentee. Die Crew starrt dich an."}],"ignor":{"stimm":-8,"zeit":15,"info":"Koffeinentzug. Die Crew bewegt sich in Zeitlupe."}},{"id":"al3_monitor","typ":"real","an":"kamera","titel":"Regiemonitor friert ein","text":"Der Regiemonitor zeigt nur noch ein Standbild. Ein sehr schönes Standbild. Seit zehn Minuten.","opt":[{"t":"Kabel tauschen","skill":"kamera","zeit":10,"info":"Das Kabel war geknickt. Bild ist zurück."},{"t":"Ersatzmonitor mieten","geld":-180,"zeit":15,"info":"Neu, groß, leuchtend. Der Kunde ist beeindruckt."},{"t":"Über das Kameradisplay schauen","spar":5,"kunde":-5,"stimm":-2,"info":"Alle drängeln sich um ein winziges Display."}],"ignor":{"qual":-1,"kunde":-4,"info":"Die Regie dreht blind. Eine Szene ist unscharf."}},{"id":"al3_toilette","typ":"skurril","an":"runner","titel":"Die Toilette klemmt","text":"Die einzige Toilette am Drehort ist von innen verschlossen. Drinnen ist niemand. Draußen stehen acht Leute an.","opt":[{"t":"Schlüsseldienst rufen","geld":-120,"zeit":15,"info":"Tür auf. Jubel. Ein Handtuch lag am Riegel."},{"t":"Toilettenwagen bestellen","geld":-250,"stimm":4,"info":"Luxus mit Duftspender. Die Crew ist begeistert."},{"t":"Runner klettert durchs Fenster","risiko":{"p":0.5,"gut":{"stimm":5,"info":"Er schafft es. Ein Held mit Klobürste."},"schlecht":{"zeit":20,"stimm":-3,"info":"Er hängt fest. Halb drinnen, halb draußen."}}}],"ignor":{"zeit":25,"stimm":-7,"info":"Die Crew wandert zur Tankstelle. Einzeln. Lange."}},{"id":"al3_horoskop","typ":"skurril","an":"kunde","titel":"Das Horoskop","text":"Die Kundschaft hat ihr Horoskop gelesen: „Heute keine wichtigen Entscheidungen treffen.“ Ab jetzt wird kein Take mehr abgenommen.","opt":[{"t":"Ein anderes Horoskop zeigen","skill":"runner","zeit":5,"risiko":{"p":0.5,"gut":{"kunde":4,"info":"Laut Zweitzeitung ist heute ein Glückstag."},"schlecht":{"kunde":-6,"info":"Der Trick fliegt auf. Skorpione merken so was."}}},{"t":"Alles doppelt drehen","zeit":25,"qual":1,"info":"Entschieden wird morgen. In Ruhe."},{"t":"Eine Kollegin entscheiden lassen","kunde":-3,"spar":5,"info":"Sie ist Löwe. Sie entscheidet sofort."}],"ignor":{"zeit":20,"kunde":-6,"info":"Auf jede Frage folgt Schweigen. Stundenlang."}},{"id":"bw3_muskeloel","art":["musikvideo"],"kunde":["blechwolf"],"typ":"skurril","an":"regie","titel":"Zu viel Muskelöl","text":"Die Band hat sich für die Öl-Szene eingeölt. Gründlich. Der Gitarrist kann seine Gitarre nicht mehr festhalten.","opt":[{"t":"Alle abschrubben, neu ölen","zeit":20,"stimm":-3,"info":"Sauber, glänzend, genervt. Aber die Gitarre hält."},{"t":"Gitarre mit Tape festkleben","skill":"regie","zeit":5,"risiko":{"p":0.5,"gut":{"info":"Hält. Sieht sogar extra hart aus."},"schlecht":{"qual":-1,"zeit":10,"info":"Die Gitarre rutscht mitsamt Tape. Im Take."}}},{"t":"Riff nur in Nahaufnahme","skill":"kamera","kunde":-4,"info":"Man sieht Finger. Zill will aber Muskeln sehen."}],"ignor":{"zeit":15,"qual":-1,"info":"Die Gitarre fliegt ins Publikum. Teuer und nicht im Skript."}},{"id":"bw3_versicherung","art":["musikvideo"],"kunde":["blechwolf"],"typ":"real","an":"regie","titel":"Pyro-Versicherung","text":"Der Herr von der Pyro-Versicherung misst den Abstand zum Flammenwerfer. Er will 15 Meter. Die Bühne hat 9.","opt":[{"t":"Bühne umbauen","zeit":25,"stimm":-3,"info":"15 Meter. Zill singt jetzt sehr weit weg."},{"t":"Kleinere Flammen nehmen","kunde":-6,"info":"Ricky nennt es „Teelicht-Rock“."},{"t":"Zusatzpolice abschließen","geld":-250,"info":"Der Herr nickt. Die Flamme bleibt groß."}],"ignor":{"zeit":30,"kunde":-6,"info":"Er lässt die Pyro sperren, bis alles stimmt."}},{"id":"bw3_moshpit","art":["musikvideo"],"kunde":["blechwolf"],"typ":"skurril","an":"regie","titel":"Höflicher Moshpit","text":"Die Statisten im Moshpit entschuldigen sich bei jedem Rempler. „Oh, Verzeihung!“ – Der Ton hört alles.","opt":[{"t":"Ton weglassen, Musik drüber","skill":"ton","zeit":5,"info":"Ohne Ton sehen sie fast gefährlich aus."},{"t":"Echte Metal-Fans dazuholen","geld":-120,"zeit":15,"info":"Die Fans zeigen, wie es geht. Zwei blaue Flecken."},{"t":"Zill brüllt sie an","skill":"regie","risiko":{"p":0.5,"gut":{"kunde":4,"info":"Jetzt toben sie. Rollendes R wirkt Wunder."},"schlecht":{"stimm":-5,"info":"Zwei Statisten weinen und gehen nach Hause."}}}],"ignor":{"qual":-1,"info":"Im Video sieht man einen sehr rücksichtsvollen Moshpit."}},{"id":"bw3_mauer","art":["musikvideo"],"kunde":["blechwolf"],"typ":"real","an":"ton","titel":"Die Mauer bröckelt","text":"Bei jedem Basslauf rieselt Putz von der Ruinenmauer. Hinter dem Gitarristen. Die Mauer ist sehr alt.","opt":[{"t":"Bass leiser drehen","skill":"ton","stimm":-2,"info":"Die Band spielt nach Gefühl. Die Mauer bleibt."},{"t":"Riff vor die Bühne verlegen","zeit":20,"info":"Andere Mauer, weniger Graffiti, kein Putz."},{"t":"Weiterdrehen, sieht episch aus","risiko":{"p":0.5,"gut":{"qual":1,"info":"Der Staub im Gegenlicht ist pures Gold."},"schlecht":{"zeit":25,"geld":-100,"info":"Ein Stück Mauer landet auf einer Box."}}}],"ignor":{"zeit":20,"stimm":-4,"info":"Ein Brocken fällt. Alle rennen. Pause zum Fegen."}},{"id":"bw3_merch","art":["musikvideo"],"kunde":["blechwolf"],"typ":"real","an":"kunde","titel":"Ricky und die Shirts","text":"Bandmanager Ricky hat 40 Tour-Shirts dabei. Jeder im Video soll eins tragen. Auch die Ruine.","opt":[{"t":"Alle Statisten in Shirts","zeit":10,"kunde":6,"qual":-1,"info":"Das Video sieht jetzt aus wie ein Merch-Katalog."},{"t":"Nur ein Shirt an die Mauer","kunde":2,"info":"Ricky nickt. Ein Kompromiss mit Nägeln."},{"t":"Ablehnen, Kunst geht vor","skill":"regie","kunde":-6,"stimm":3,"info":"Die Crew klatscht. Ricky nicht."}],"ignor":{"kunde":-8,"info":"Ricky verteilt die Shirts selbst. Mitten im Take."}},{"id":"bw3_morgengrauen","art":["musikvideo"],"kunde":["blechwolf"],"typ":"real","an":"kamera","titel":"Die Sonne kommt","text":"Das Feuerwerk über dem Hof ist erst um fünf dran. Sonnenaufgang ist um Viertel nach. Nachtdreh ohne Nacht droht.","opt":[{"t":"Feuerwerk vorziehen","zeit":15,"stimm":-3,"info":"Umbau im Laufschritt. Es knallt pünktlich im Dunkeln."},{"t":"Später nachdunkeln lassen","skill":"kamera","geld":-150,"info":"Die Postproduktion macht wieder Nacht. Gegen Geld."},{"t":"Einfach hoffen","risiko":{"p":0.4,"gut":{"qual":1,"info":"Feuerwerk im ersten Morgenrot. Sieht teuer aus."},"schlecht":{"qual":-1,"kunde":-6,"info":"Feuerwerk bei Tageslicht. Man sieht Rauch."}}}],"ignor":{"qual":-1,"kunde":-8,"info":"Das Feuerwerk verpufft im hellen Morgenhimmel."}},{"id":"lu3_hubschrauber","art":["musikvideo"],"kunde":["luna"],"typ":"skurril","an":"kunde","titel":"Der Hubschrauber","text":"Helene wollte einen Hubschrauber. Dörte bringt einen. Ferngesteuert, 40 Zentimeter, aus dem Spielzeugladen.","opt":[{"t":"Nah filmen, wirkt größer","skill":"kamera","zeit":10,"risiko":{"p":0.5,"gut":{"kunde":5,"info":"Mit Weitwinkel fast echt. Helene ist gerührt."},"schlecht":{"qual":-1,"info":"Er stürzt in die Publikumsreihe. Applaus."}}},{"t":"Hubschrauber im Schnitt einbauen","geld":-200,"kunde":4,"info":"Ein Effekt-Heli kreist später über der Treppe."},{"t":"Helene vom Konfetti ablenken","kunde":-5,"stimm":2,"info":"Sie merkt es. Schmollt aber nur kurz."}],"ignor":{"kunde":-10,"info":"Helene fragt jede Stunde nach dem Hubschrauber."}},{"id":"lu3_reissverschluss","art":["musikvideo"],"kunde":["luna"],"typ":"real","an":"runner","titel":"Reißverschluss klemmt","text":"Umziehen in 30 Sekunden. Der Reißverschluss vom Glitzerkleid klemmt nach 20. Helene steckt halb drin fest.","opt":[{"t":"Mit Seife und Geduld","zeit":15,"info":"Ruckeln, schieben, geschafft. 15 Minuten statt 30 Sekunden."},{"t":"Kleid hinten festnähen","skill":"regie","zeit":5,"stimm":-2,"info":"Hält. Helene darf sich nur noch nicht umdrehen."},{"t":"Szene mit Cut statt am Stück","qual":-1,"spar":5,"info":"Der Schnitt verrät den Trick. Schneller gehts trotzdem."}],"ignor":{"zeit":25,"stimm":-4,"info":"Helene bleibt in der Garderobe. Alle warten."}},{"id":"lu3_rentnerbus","art":["musikvideo"],"kunde":["luna"],"typ":"real","an":"regie","titel":"Der Bus fährt um vier","text":"Das Studiopublikum kam mit dem Seniorenbus. Der fährt um 16 Uhr zurück. Die Fan-Choreo ist für 17 Uhr geplant.","opt":[{"t":"Choreo vorziehen","zeit":15,"stimm":-3,"info":"Umbau im Galopp. Die Senioren schunkeln pünktlich."},{"t":"Busfahrer bestechen","geld":-150,"info":"Er bleibt bis sechs. Gegen Bares und Kuchen."},{"t":"Publikum später nachstellen","skill":"kamera","qual":-1,"info":"Fünf Runner mit Perücken. Von hinten geht es."}],"ignor":{"qual":-1,"kunde":-6,"info":"Die Choreo tanzen drei Leute vor leeren Stühlen."}},{"id":"lu3_autogramm","art":["musikvideo"],"kunde":["luna"],"typ":"skurril","an":"runner","titel":"Falsche Autogrammkarten","text":"Die Autogrammkarten sind da. Gedruckt steht drauf: „Helene Fischbrötchen“. 2000 Stück.","opt":[{"t":"Neue Karten im Copyshop","geld":-80,"zeit":20,"info":"Druckfrisch. Riecht nach Toner statt Fisch."},{"t":"Auf Rückseite unterschreiben","zeit":5,"kunde":-3,"info":"Die Fans drehen die Karten um. Einige lachen."},{"t":"Als Sammlerstück verkaufen","risiko":{"p":0.5,"gut":{"kunde":4,"stimm":3,"info":"Die Fans lieben den Fehldruck. Ausverkauft."},"schlecht":{"kunde":-8,"info":"Dörte findet das gar nicht lustig."}}}],"ignor":{"kunde":-8,"info":"Im Video signiert Helene Fischbrötchen. Gut lesbar."}},{"id":"lu3_lichttuerme","art":["musikvideo"],"kunde":["luna"],"typ":"real","an":"licht","titel":"Dörte spart Licht","text":"Dörte von der Plattenfirma hat die Stromrechnung gesehen. Sie will die Hälfte der Lichttürme abschalten.","opt":[{"t":"Abschalten, Glitzer ausgleichen","skill":"licht","qual":-1,"kunde":4,"info":"Es glitzert weniger. Dörte strahlt dafür."},{"t":"Helene entscheiden lassen","risiko":{"p":0.5,"gut":{"kunde":3,"info":"Helene will alles an. Dörte gibt nach."},"schlecht":{"zeit":20,"stimm":-4,"info":"Zwanzig Minuten Streit an der Treppe."}}},{"t":"Lichter an, Rechnung selbst zahlen","geld":-200,"info":"Die Treppe leuchtet. Das Budget nicht mehr."}],"ignor":{"kunde":-6,"qual":-1,"info":"Dörte schaltet selbst ab. Die falschen."}},{"id":"lu3_doppelgaengerin","art":["musikvideo"],"kunde":["luna"],"typ":"skurril","an":"runner","titel":"Zwei Helenen","text":"Am Bühneneingang steht ein Fan im identischen Glitzerkleid. Sie ist schon halb die Treppe hoch. Niemand hat es gemerkt.","opt":[{"t":"Freundlich hinausbegleiten","zeit":10,"stimm":-2,"info":"Sie geht. Unter Tränen und mit Selfie."},{"t":"Als Lichtdouble behalten","skill":"licht","spar":10,"kunde":-3,"info":"Perfekt zum Einleuchten. Helene ist leicht eifersüchtig."},{"t":"Beide auf die Treppe stellen","risiko":{"p":0.5,"gut":{"kunde":6,"info":"Helene findet es lustig. Ein Duett-Moment."},"schlecht":{"kunde":-8,"info":"Helene ist nicht amüsiert. Gar nicht."}}}],"ignor":{"zeit":15,"kunde":-6,"info":"Die falsche Helene schwebt die Treppe hinab. Im Take."}},{"id":"kf3_schorle","art":["musikvideo"],"kunde":["kartoffel"],"typ":"real","an":"runner","titel":"Schorle schäumt nicht","text":"Apfelschorle statt Champagner. Beim Rumspritzen kommt aber nur ein trauriges Plätschern aus der Flasche.","opt":[{"t":"Flaschen vorher schütteln","zeit":10,"stimm":-2,"info":"Es spritzt. Auch auf die Kamera. Alles klebt."},{"t":"Echten Sekt vom Späti","geld":-60,"kunde":3,"info":"Schäumt perfekt. Brot trinkt trotzdem Schorle."},{"t":"Schaum später reinrechnen","skill":"kamera","geld":-100,"info":"Digitaler Schaum. Big Knolle merkt nichts."}],"ignor":{"qual":-1,"info":"Im Video tröpfelt die Flasche. Sehr wenig Gangster."}},{"id":"kf3_hydraulik","art":["musikvideo"],"kunde":["kartoffel"],"typ":"real","an":"kamera","titel":"Hydraulik hängt","text":"Das Tuning-Auto an der Ecke soll hüpfen. Die Hydraulik hat aufgegeben. Der Wagen hängt links tiefer als die Stimmung.","opt":[{"t":"Schrauber anrufen","geld":-150,"zeit":20,"info":"Er kommt, flucht, repariert. Der Wagen hüpft wieder."},{"t":"Schräg filmen, wirkt gewollt","skill":"kamera","info":"Gekippter Horizont. Sieht nach Absicht aus."},{"t":"Crew schaukelt das Auto","risiko":{"p":0.5,"gut":{"stimm":3,"info":"Vier Leute, ein Takt. Es hüpft fast echt."},"schlecht":{"stimm":-5,"zeit":10,"info":"Ein Runner klemmt sich die Finger."}}}],"ignor":{"qual":-1,"kunde":-6,"info":"Das Auto steht nur schief rum. Big Knolle ist enttäuscht."}},{"id":"kf3_ampel","art":["musikvideo"],"kunde":["kartoffel"],"typ":"real","an":"regie","titel":"Die Ampel","text":"Die Kreuzungsszene braucht freie Straße. Die Ampel gibt alle 90 Sekunden für genau 12 Sekunden Ruhe.","opt":[{"t":"In 12-Sekunden-Häppchen drehen","zeit":25,"info":"Viele kurze Takes. Der Schnitt wird lustig."},{"t":"Straße kurz sperren lassen","geld":-200,"info":"Ordnungsamt kommt mit Absperrung. Teuer, aber ruhig."},{"t":"Autos im Hintergrund lassen","qual":-1,"spar":10,"info":"Ein Lieferwagen hupt mitten im Refrain."}],"ignor":{"zeit":20,"stimm":-4,"info":"Jeder Take wird von einem Bus zerschnitten."}},{"id":"kf3_knolle","art":["musikvideo"],"kunde":["kartoffel"],"typ":"skurril","an":"kunde","titel":"Big Knolle will rein","text":"Label-Boss Big Knolle will einen Auftritt im Video. In jeder Szene. Im Hintergrund. Mit Sonnenbrille und ernstem Blick.","opt":[{"t":"Er darf in jede Szene","kunde":8,"qual":-1,"info":"Big Knolle ist überall. Wie ein Wasserzeichen."},{"t":"Ein großer Auftritt im Bus","zeit":10,"kunde":4,"info":"Er nickt im Takt am Mischpult. Ganz der Boss."},{"t":"Nein, Brot ist der Star","skill":"regie","risiko":{"p":0.4,"gut":{"stimm":3,"info":"Brot sagt es selbst. Knolle akzeptiert."},"schlecht":{"kunde":-10,"info":"Knolle verlässt beleidigt den Hinterhof."}}}],"ignor":{"kunde":-8,"info":"Knolle stellt sich einfach ins Bild. Mitten im Take."}},{"id":"kf3_funktune","art":["musikvideo"],"kunde":["kartoffel"],"typ":"skurril","an":"ton","titel":"Autotune im Funk","text":"Im Studiobus hat jemand das Autotune auf die Funkgeräte gelegt. Jede Ansage klingt jetzt wie ein Hit.","opt":[{"t":"Tonmann entwirrt die Kabel","skill":"ton","zeit":15,"info":"Funk wieder normal. Leider."},{"t":"Einfach so weiterarbeiten","stimm":5,"qual":-1,"info":"Die Crew singt Anweisungen. Es geht drunter und drüber."},{"t":"Neue Funkgeräte leihen","geld":-90,"zeit":10,"info":"Klar und deutlich. Etwas langweilig."}],"ignor":{"zeit":20,"info":"Niemand versteht mehr, wer gerade was singt."}},{"id":"kf3_muellabfuhr","art":["musikvideo"],"kunde":["kartoffel"],"typ":"skurril","an":"runner","titel":"Die Müllabfuhr","text":"Die Müllabfuhr ist im Hinterhof. Sie nimmt den Requisiten-Müll vor der Graffiti-Mauer mit. Ordentlich. Komplett.","opt":[{"t":"Hinterherrennen","zeit":15,"risiko":{"p":0.5,"gut":{"stimm":2,"info":"Der Fahrer gibt alles zurück. Sortiert."},"schlecht":{"stimm":-4,"info":"Weg ist weg. Gepresst."}}},{"t":"Neuen Müll vom Späti holen","geld":-40,"zeit":10,"info":"Kartons, Dosen, Tüten. Der Späti hat genug."},{"t":"Sauberer Hinterhof, auch gut","kunde":-5,"spar":5,"info":"Big Knolle findet das „viel zu ordentlich“."}],"ignor":{"qual":-1,"kunde":-5,"info":"Brot rappt vor einem blitzblanken Hinterhof."}},{"id":"mv3_lippen","art":["musikvideo"],"typ":"real","an":"regie","titel":"Text vergessen","text":"Der Star kennt die zweite Strophe seines eigenen Songs nicht. Er bewegt die Lippen zu „Rhabarber“.","opt":[{"t":"Text auf Pappe hinter Kamera","zeit":10,"info":"Der Runner hält Schilder. Die Lippen passen."},{"t":"Strophe nur von hinten drehen","skill":"kamera","qual":-1,"info":"Viel Rücken. Sehr geheimnisvoll."},{"t":"Weitermachen, merkt keiner","risiko":{"p":0.5,"gut":{"spar":10,"info":"Im Schnitt fällt es tatsächlich nicht auf."},"schlecht":{"kunde":-8,"info":"Die Plattenfirma kann Lippen lesen."}}}],"ignor":{"qual":-1,"kunde":-5,"info":"Im Video singt der Star sichtbar „Rhabarber“."}},{"id":"mv3_windmaschine","art":["musikvideo"],"typ":"real","an":"kamera","titel":"Die Windmaschine","text":"Die Windmaschine soll die Haare wehen lassen. Sie weht sie direkt in den Mund des Stars. Bei jedem Refrain.","opt":[{"t":"Maschine runterdrehen","qual":-1,"spar":5,"info":"Ein laues Lüftchen. Kaum Haar-Drama."},{"t":"Neuen Winkel suchen","skill":"kamera","zeit":15,"info":"Wind von schräg hinten. Die Haare fliegen schön."},{"t":"Haare festsprayen","zeit":10,"stimm":2,"info":"Wind ohne Wehen. Der Star findet es super."}],"ignor":{"zeit":15,"stimm":-3,"info":"Der Star spuckt Haare. Take um Take."}},{"id":"mv3_ersatztaenzer","art":["musikvideo"],"typ":"real","an":"regie","titel":"Der Ersatztänzer","text":"Ein Tänzer ist krank. Der Ersatz ist zwei Köpfe kleiner und kennt die Choreo nur vom Video. Auf dem Handy. Gespiegelt.","opt":[{"t":"Choreo mit ihm proben","zeit":20,"info":"Nach 20 Minuten tanzt er richtig herum."},{"t":"Ihn in die letzte Reihe stellen","skill":"kamera","qual":-1,"spar":5,"info":"Man sieht ihn kaum. Man sieht die Lücke."},{"t":"Ohne ihn neu aufstellen","risiko":{"p":0.5,"gut":{"stimm":2,"info":"Die Truppe improvisiert. Sieht geplant aus."},"schlecht":{"zeit":15,"stimm":-4,"info":"Drei Tänzer laufen ineinander."}}}],"ignor":{"qual":-1,"stimm":-3,"info":"Einer tanzt immer spiegelverkehrt. Alle sehen es."}},{"id":"mv3_exmitglied","art":["musikvideo"],"typ":"skurril","an":"regie","titel":"Das Ex-Bandmitglied","text":"Ein ehemaliges Bandmitglied steht am Set. Es war 1998 drei Wochen dabei und will jetzt auch ins Video.","opt":[{"t":"Kurzer Gastauftritt","zeit":10,"kunde":-4,"info":"Er nickt einmal ins Bild. Die Plattenfirma tobt."},{"t":"Zum Catering schicken","geld":-30,"stimm":2,"info":"Er isst und erzählt Geschichten von 1998."},{"t":"Sicherheitsdienst rufen","zeit":5,"stimm":-3,"info":"Er geht laut. Sehr laut. Mit Anekdoten."}],"ignor":{"zeit":20,"info":"Er erzählt jedem von 1998. Auch dem Star. Im Take."}},{"id":"mv3_glitzerauge","art":["musikvideo"],"typ":"real","an":"runner","titel":"Glitzer im Auge","text":"Das Glitzer-Make-up ist ins Auge des Stars gerutscht. Es tränt. Die Wimperntusche läuft in schwarzen Bächen.","opt":[{"t":"Augen spülen, neu schminken","zeit":25,"info":"Neu geschminkt. Diesmal mit weniger Glitzer."},{"t":"Großer Sonnenbrillen-Look","skill":"regie","kunde":-3,"spar":5,"info":"Sieht cool aus. Die Plattenfirma wollte die Augen."},{"t":"Tränen als Gefühl verkaufen","risiko":{"p":0.5,"gut":{"qual":1,"info":"Echte Emotion! Die Plattenfirma ist gerührt."},"schlecht":{"kunde":-6,"info":"Es sieht nach Kohlenkeller aus, nicht nach Gefühl."}}}],"ignor":{"zeit":20,"stimm":-2,"info":"Der Star sieht nichts. Er läuft gegen ein Stativ."}},{"id":"mv3_schlagzeug","art":["musikvideo"],"typ":"real","an":"ton","titel":"Schlagzeug im Eigentakt","text":"Der Schlagzeuger hört das Playback nicht. Er trommelt seine eigene Version. Sie ist schneller und lauter. Viel lauter.","opt":[{"t":"Monitorbox neben ihn stellen","skill":"ton","zeit":10,"info":"Jetzt hört er es. Er trommelt sogar im Takt."},{"t":"Gummifelle aufs Schlagzeug","geld":-50,"stimm":-2,"info":"Er haut drauf, nichts klingt. Er ist beleidigt."},{"t":"Seine Version nehmen","kunde":-6,"stimm":3,"info":"Die Band feiert. Die Plattenfirma nicht."}],"ignor":{"qual":-1,"info":"Im Video trommelt er sichtbar an der Musik vorbei."}},{"id":"mv3_fankuchen","art":["musikvideo"],"typ":"skurril","an":"runner","titel":"Der Fan-Kuchen","text":"Ein Fan hat eine Torte mit dem Gesicht des Stars gebacken. Lebensgroß. Der Star will sie unbedingt im Video haben.","opt":[{"t":"Torte ins Video einbauen","zeit":15,"kunde":3,"info":"Der Star singt seine Torte an. Seltsam rührend."},{"t":"Torte ans Catering geben","stimm":5,"kunde":-4,"info":"Die Crew isst das Gesicht. Der Star schaut traurig zu."},{"t":"Torte kühl stellen, später","risiko":{"p":0.5,"gut":{"info":"Nach Drehschluss ein schönes Foto. Alle glücklich."},"schlecht":{"stimm":-3,"kunde":-3,"info":"Die Torte schmilzt. Das Gesicht auch."}}}],"ignor":{"zeit":15,"stimm":-3,"info":"Der Fan steht mit Torte im Bild. Bei jedem Take."}},{"id":"mv3_bodyguard","art":["musikvideo"],"typ":"skurril","an":"runner","titel":"Der Bodyguard","text":"Der Bodyguard des Stars lässt niemanden näher als zwei Meter heran. Auch nicht die Maske. Auch nicht das Mikro.","opt":[{"t":"Mit ihm verhandeln","skill":"regie","zeit":10,"info":"Er erlaubt Maske. Unter strenger Aufsicht."},{"t":"Ihm eine Rolle im Video geben","kunde":3,"stimm":2,"info":"Er spielt den Bodyguard. Sehr überzeugend."},{"t":"Star bitten, ihn wegzuschicken","kunde":-5,"spar":5,"info":"Der Star seufzt. Der Bodyguard schmollt im Auto."}],"ignor":{"zeit":25,"info":"Niemand kommt an den Star ran. Niemand."}},{"id":"mv3_makingof","art":["musikvideo"],"typ":"real","an":"kamera","titel":"Das Making-of-Team","text":"Die Plattenfirma hat ein Making-of-Team geschickt. Es steht immer genau da, wo die Kamera gleich hinschwenkt.","opt":[{"t":"Feste Ecke für sie absperren","zeit":10,"kunde":-2,"info":"Sie filmen jetzt aus der Ecke. Murrend."},{"t":"Sie im Schnitt rausretuschieren","geld":-120,"info":"Digital weg. Analog immer noch im Weg."},{"t":"Kamerafahrt anpassen","skill":"kamera","risiko":{"p":0.5,"gut":{"kunde":3,"info":"Beide Teams kriegen ihre Bilder."},"schlecht":{"qual":-1,"info":"Der Schwenk wirkt jetzt sehr zögerlich."}}}],"ignor":{"qual":-1,"stimm":-3,"info":"In jedem dritten Take winkt ein Making-of-Kamerakind."}},{"id":"mv3_mama","art":["musikvideo"],"typ":"skurril","an":"kunde","titel":"Die Mutter des Stars","text":"Die Mutter des Stars ist da. Sie sitzt hinter dem Monitor und kommentiert jeden Take: „Kind, zieh eine Jacke an.“","opt":[{"t":"Ihr einen Regiestuhl geben","stimm":-3,"kunde":4,"info":"Sie fühlt sich wichtig. Der Star trägt Jacke."},{"t":"Zum Kaffee entführen","geld":-25,"zeit":10,"info":"Ein Runner opfert sich. Drei Stunden Familienfotos."},{"t":"Star soll es selbst regeln","risiko":{"p":0.5,"gut":{"spar":5,"info":"„Mama, bitte.“ Sie geht zum Catering."},"schlecht":{"stimm":-4,"kunde":-4,"info":"Familienstreit am Monitor. Alle hören mit."}}}],"ignor":{"zeit":15,"kunde":-4,"info":"Der Star dreht jetzt in Jacke. Musikvideo mit Erkältungsschutz."}},{"id":"mv3_inear","art":["musikvideo"],"typ":"real","an":"ton","titel":"Falscher Kanal im Ohr","text":"Im In-Ear des Stars läuft nicht das Playback, sondern der Crew-Funk. Er singt gerade „Wo ist das Gaffa?“.","opt":[{"t":"Kanal neu einstellen","skill":"ton","zeit":10,"info":"Playback im Ohr. Gaffa bleibt verschollen."},{"t":"Funk für den Take abschalten","spar":5,"stimm":-3,"info":"Die Crew verständigt sich mit Pantomime."},{"t":"Ohne In-Ear, Lautsprecher","qual":-1,"info":"Laut ist es. Ganz synchron nicht."}],"ignor":{"qual":-1,"stimm":-2,"info":"Der Star singt den Funkverkehr. Lippensynchron unmöglich."}},{"id":"mv3_linkshaender","art":["musikvideo"],"typ":"skurril","an":"kamera","titel":"Die Linkshänder-Gitarre","text":"Die geliehene Hochglanz-Gitarre ist für Linkshänder. Der Gitarrist ist Rechtshänder. Er hält sie trotzdem. Falsch herum.","opt":[{"t":"Bild im Schnitt spiegeln","skill":"kamera","geld":-60,"info":"Gespiegelt passt es. Das Bandlogo steht jetzt rückwärts."},{"t":"Seine alte Gitarre holen","zeit":20,"qual":-1,"info":"Sie ist verkratzt. Sehr echt, wenig Hochglanz."},{"t":"Er spielt einfach Luftgitarre","stimm":4,"kunde":-5,"info":"Er hat Spaß. Die Plattenfirma eher nicht."}],"ignor":{"qual":-1,"kunde":-5,"info":"Gitarrenfans bemerken es sofort. Die Kommentare glühen."}},{"id":"ta3_hausmeister","art":["serie"],"kunde":["tatort"],"typ":"skurril","an":"regie","titel":"Der schuldige Blick","text":"Der Hausmeister-Darsteller guckt schon in Szene 1 so schuldig, dass das Team ihn verhaften will. Er nennt es Vorbereitung.","opt":[{"t":"Ihn ruhig auf neutral coachen","skill":"regie","zeit":15,"qual":1,"info":"Er guckt jetzt nur noch leicht verdächtig. Perfekt."},{"t":"Ihn nur von hinten filmen","zeit":5,"kunde":-4,"info":"Frau Primetime fragt, warum der Hausmeister keinen Kopf hat."},{"t":"Allen anderen auch Schuld spielen","risiko":{"p":0.5,"gut":{"stimm":5,"kunde":5,"info":"Jetzt ist jeder verdächtig. Echter Sonntagskrimi."},"schlecht":{"zeit":20,"stimm":-4,"info":"Bruno Kalk guckt auch schuldig. Der Kommissar."}}}],"ignor":{"kunde":-10,"qual":-1,"info":"Nach drei Minuten weiß jeder Zuschauer: Es war der Hausmeister."}},{"id":"ta3_verhoerlampe","art":["serie"],"kunde":["tatort"],"typ":"real","an":"licht","titel":"Die Verhörlampe","text":"Die Verhörlampe ist so heiß, dass Bruno Kalk seine Schminke wegschwitzt. Der Verdächtige wirkt entspannter als der Kommissar.","opt":[{"t":"LED-Lampe nachkaufen","geld":-120,"zeit":10,"info":"Gleiches Licht, kühle Stirn. Kalk verhört wieder mit Würde."},{"t":"Lampe nur für die Totale an","skill":"licht","zeit":5,"qual":-1,"info":"In den Nahen fehlt das Verhörlicht. Es sieht nach Kaffeeklatsch aus."},{"t":"Pudern nach jedem Take","zeit":20,"stimm":-3,"info":"Die Maske pudert im Akkord. Kalk niest Puder."}],"ignor":{"qual":-1,"kunde":-5,"info":"Kalk glänzt wie ein Spiegelei. Der Verdächtige lacht."}},{"id":"ta3_faeden","art":["serie"],"kunde":["tatort"],"typ":"skurril","an":"runner","titel":"Fäden aufgeräumt","text":"Die Reinigung hat die roten Fäden der Ermittlungswand abgenommen und ordentlich aufgerollt. Keiner weiß mehr, wer wen kennt.","opt":[{"t":"Mit dem Standfoto neu spannen","zeit":20,"qual":1,"info":"Jeder Faden sitzt wieder. Wie bei der echten Kripo."},{"t":"Einfach irgendwie verbinden","zeit":5,"kunde":-6,"info":"Jetzt ist das Opfer mit dem Kantinenkoch verlobt. Laut Wand."},{"t":"Kalk ermittelt am Laptop","geld":-40,"stimm":3,"info":"Moderner Krimi. Kalk tippt mit zwei Fingern. Rührend."}],"ignor":{"zeit":15,"kunde":-6,"info":"Die Fallbesprechung zeigt eine leere Wand. Sehr existenziell."}},{"id":"ta3_leber","art":["serie"],"kunde":["tatort"],"typ":"skurril","an":"kamera","titel":"Wer hat die Leber?","text":"Die Gummi-Organe der Pathologie lagen neben dem Catering. Der Beleuchter hat in die Leber gebissen. Sie war nicht aus Gummi.","opt":[{"t":"Neue Leber beim Metzger holen","geld":-30,"zeit":15,"info":"Die neue Leber ist frischer. Die Pathologin schaut skeptisch."},{"t":"Bisswunde ins Drehbuch","kunde":4,"stimm":4,"zeit":5,"info":"„Der Täter hatte Hunger.“ Frau Primetime liebt die Spur."},{"t":"Leber unscharf im Hintergrund","skill":"kamera","zeit":5,"qual":-1,"info":"Ein rötlicher Fleck. Könnte auch Gulasch sein."}],"ignor":{"zeit":20,"stimm":-5,"info":"Der Beleuchter hat eine Lebensmittelvergiftung. Und ein Alibi."}},{"id":"ta3_zweite_leiche","art":["serie"],"kunde":["tatort"],"typ":"skurril","an":"kunde","titel":"Leiche mit Beziehungen","text":"Frau Primetime will, dass ihr Mann die zweite Leiche spielt. Er hat sich schon hingelegt. Er redet aber gern.","opt":[{"t":"Ihn liegen lassen","zeit":15,"kunde":8,"stimm":-3,"info":"Er kommentiert jeden Take. Aber Frau Primetime strahlt."},{"t":"Ihm eine Zeugenrolle geben","skill":"regie","zeit":10,"kunde":3,"info":"Er sagt drei Sätze in der Kantine. Er ist stolz."},{"t":"Profi-Leiche bleibt","kunde":-10,"stimm":4,"qual":1,"info":"Die Leiche liegt reglos. Frau Primetime liegt im Schmollen."}],"ignor":{"zeit":20,"kunde":-6,"info":"Die Leiche fragt ständig, ob sie gut aussieht."}},{"id":"ta3_revier_pc","art":["serie"],"kunde":["tatort"],"typ":"real","an":"ton","titel":"Update im Revier","text":"Der Requisiten-PC im Revier installiert Updates. Er pfeift dabei. Er pfeift genau beim Satz „Wo waren Sie um 20 Uhr?“.","opt":[{"t":"Stecker ziehen","zeit":5,"risiko":{"p":0.5,"gut":{"info":"Ruhe. Der Bildschirm ist nur jetzt leider schwarz."},"schlecht":{"zeit":20,"info":"Beim Neustart beginnt das Update von vorn. Lauter."}}},{"t":"Update durchlaufen lassen","zeit":25,"stimm":3,"info":"Kaffeepause. Danach pfeift er nicht mehr. Er ist jetzt neu."},{"t":"Pfeifen später rausfiltern","skill":"ton","geld":-60,"info":"Die Tonmischung bekommt Überstunden. Kalk klingt trotzdem gut."}],"ignor":{"qual":-1,"zeit":10,"info":"Im Verhör pfeift es. Zuschauer rufen beim Sender an."}},{"id":"kl3_op_maske","art":["serie"],"kunde":["klinik"],"typ":"real","an":"ton","titel":"Liebe hinter Maske","text":"Dr. Schmalz gesteht unter der OP-Lampe seine Liebe. Mit OP-Maske. Der Ton hört nur „Mmmpf, mmmpf“.","opt":[{"t":"Maske runter, medizinisch egal","kunde":5,"qual":-1,"info":"Romantisch. Die echte Fachberaterin am Set schlägt die Hände vors Gesicht."},{"t":"Text später nachsynchronisieren","skill":"ton","geld":-80,"zeit":5,"info":"Die Stimme sitzt. Die Lippen bewegen sich ja nicht sichtbar."},{"t":"Ansteckmikro in die Maske","zeit":15,"info":"Er klingt jetzt wie im Taucheranzug. Aber verständlich."}],"ignor":{"kunde":-8,"info":"Das große Liebesgeständnis lautet „Mmmpf“. Frau Quote tobt."}},{"id":"kl3_echter_patient","art":["serie"],"kunde":["klinik"],"typ":"skurril","an":"regie","titel":"Ein echter Patient","text":"Ein Mann humpelt in die Notaufnahme-Kulisse und will behandelt werden. Dr. Schmalz will ihn untersuchen. Er ist kein Arzt.","opt":[{"t":"Runner fährt ihn ins echte Krankenhaus","zeit":20,"stimm":2,"info":"Bänderdehnung. Er bekommt ein Autogramm zum Gips."},{"t":"Erste-Hilfe-Kasten der Crew","zeit":10,"info":"Der Sanitäter vom Set kühlt den Fuß. Er humpelt zufrieden ab."},{"t":"Ihn als Statisten behalten","skill":"regie","kunde":4,"risiko":{"p":0.5,"gut":{"qual":1,"info":"Sein Humpeln ist so echt wie nichts sonst in Staffel 26."},"schlecht":{"zeit":25,"kunde":-6,"info":"Er will jetzt doch geröntgt werden. Mit Kamera."}}}],"ignor":{"zeit":25,"stimm":-4,"info":"Dr. Schmalz hat den Fuß geschient. Mit einem Kochlöffel."}},{"id":"kl3_stammbaum","art":["serie"],"kunde":["klinik"],"typ":"skurril","an":"kunde","titel":"Der Stammbaum","text":"Frau Quote hat umgeschrieben: Die Schwester ist jetzt Halbschwester und Ex-Frau von Dr. Schmalz. Die Darsteller fragen: Wie?","opt":[{"t":"Stammbaum an die Wand malen","zeit":20,"qual":1,"info":"Mit Pfeilen. Alle verstehen es. Fast."},{"t":"Einfach spielen, nicht denken","stimm":-5,"kunde":5,"info":"Die Szene wird gedreht. Die Darsteller wirken verstört. Passt."},{"t":"Frau Quote um Klarheit bitten","skill":"regie","risiko":{"p":0.4,"gut":{"kunde":3,"info":"Sie streicht die Ex-Frau. Nur Halbschwester. Erleichterung."},"schlecht":{"zeit":20,"kunde":-5,"info":"Sie erklärt es. Jetzt ist sie auch noch ihre Tante."}}}],"ignor":{"qual":-1,"stimm":-4,"info":"Jeder spielt eine andere Verwandtschaft. Der Kuss wird komisch."}},{"id":"kl3_kacheln","art":["serie"],"kunde":["klinik"],"typ":"real","an":"licht","titel":"Grüne Gesichter","text":"Die grünen Kacheln werfen ihr Licht in alle Gesichter. Die Ärzte sehen kränker aus als die Patienten.","opt":[{"t":"Kacheln mit Molton abhängen","skill":"licht","zeit":15,"qual":1,"info":"Rosige Ärzte. Die Klinik sieht wieder nach Klinik aus."},{"t":"In der Farbkorrektur retten","geld":-100,"info":"Die Coloristin seufzt und rechnet ab."},{"t":"So lassen: Dramatik!","kunde":-5,"spar":5,"info":"Frau Quote fragt, ob Dr. Schmalz einen Virus spielt."}],"ignor":{"qual":-1,"kunde":-6,"info":"Alle sehen aus wie Frösche im Kittel."}},{"id":"kl3_bildschirmschoner","art":["serie"],"kunde":["klinik"],"typ":"skurril","an":"kamera","titel":"Mallorca im OP","text":"Mitten in der Not-OP springt der Herzmonitor auf den Bildschirmschoner. Strand, Palmen, „Urlaub buchen!“.","opt":[{"t":"Monitor neu einrichten","zeit":15,"info":"Die Kurve läuft wieder. Mallorca bleibt im Herzen."},{"t":"Monitor aus dem Bild drehen","skill":"kamera","zeit":5,"qual":-1,"info":"Die Not-OP hat jetzt keinen Herzschlag mehr im Bild."},{"t":"Kurve später einkopieren","geld":-90,"zeit":5,"info":"Die Effektfirma bastelt einen Puls. Sauber, aber teuer."}],"ignor":{"kunde":-8,"info":"Der Patient stirbt vor einem Palmenstrand. Fans schreiben Briefe."}},{"id":"kl3_krankenwagen","art":["serie"],"kunde":["klinik"],"typ":"real","an":"runner","titel":"Wagen im Einsatz","text":"Der geliehene Krankenwagen ist ein echter Reservewagen. Er wird zu einem Einsatz gerufen. Mitten im Blaulicht-Take.","opt":[{"t":"Szene ohne Wagen umbauen","zeit":20,"qual":-1,"info":"Die Trage kommt zu Fuß. Notaufnahme mit Wanderung."},{"t":"Warten, bis er zurück ist","zeit":30,"stimm":3,"info":"Lange Pause. Die Crew spielt Tischkicker im Wartebereich."},{"t":"Ersatzwagen vom Verleih","geld":-250,"zeit":10,"info":"Ein Wagen mit Werbung für Matratzen. Wird überklebt."}],"ignor":{"zeit":30,"kunde":-5,"info":"Ohne Wagen keine Notaufnahme. Frau Quote schaut auf die Uhr."}},{"id":"wg3_blick","art":["serie"],"kunde":["wg"],"typ":"skurril","an":"regie","titel":"Der ewige Blick","text":"Tobi soll am Ende der Szene lang in die Kamera blicken. Er blickt seit vier Minuten. Er hört nicht auf, bis jemand „Cut“ sagt.","opt":[{"t":"„Cut!“ rufen","zeit":5,"info":"Tobi blinzelt erleichtert. Der Blick war trotzdem zu lang."},{"t":"Ganzen Blick drinlassen","kunde":6,"qual":-1,"info":"Kiki liebt es: „Das ist Kunst!“ Der Schnitt weniger."},{"t":"Tobi Länge beibringen","skill":"regie","zeit":15,"stimm":-2,"qual":1,"info":"Mit Stoppuhr. Drei Sekunden. Tobi zählt laut mit."}],"ignor":{"zeit":20,"info":"Tobi blickt. Die Speicherkarte nicht mehr."}},{"id":"wg3_schreien","art":["serie"],"kunde":["wg"],"typ":"real","an":"ton","titel":"Ruhestörung","text":"Alle schreien wie im Drehbuch. Die echten Nachbarn im Altbau haben die Polizei gerufen. Wegen Ruhestörung. Mal wieder.","opt":[{"t":"Polizisten Kaffee anbieten","zeit":15,"geld":-20,"info":"Sie bleiben, gucken zu und wollen ein Foto mit Tobi."},{"t":"Leiser schreien lassen","skill":"ton","qual":-1,"stimm":2,"info":"Flüster-Streit. Der Ton verstärkt. Klingt wie ein Hörspiel."},{"t":"Nachbarn als Statisten holen","kunde":4,"risiko":{"p":0.5,"gut":{"stimm":4,"info":"Frau Kowalczyk aus dem 2. Stock ist ein Naturtalent."},"schlecht":{"zeit":20,"info":"Die Nachbarn schreien jetzt mit. Lauter als alle."}}}],"ignor":{"zeit":25,"stimm":-4,"info":"Die Polizei unterbricht den Dreh. Zweimal."}},{"id":"wg3_discokugel","art":["serie"],"kunde":["wg"],"typ":"real","an":"licht","titel":"Discokugel dreht durch","text":"Der Motor der Discokugel im Partyraum hat einen Wackler. Sie dreht entweder gar nicht oder wie ein Schleudergang.","opt":[{"t":"Kugel von Hand drehen","zeit":10,"stimm":-2,"info":"Der Praktikant dreht mit einer Stange. Zwei Stunden lang."},{"t":"Neuen Motor besorgen","geld":-60,"zeit":15,"info":"Gleichmäßige Glitzerpunkte. Die Party kann eskalieren."},{"t":"Licht-Effekt ohne Kugel","skill":"licht","spar":5,"risiko":{"p":0.5,"gut":{"info":"Bewegte Lichtpunkte aus dem Scheinwerfer. Sieht besser aus."},"schlecht":{"qual":-1,"info":"Es sieht aus wie ein Bildschirmschoner von 1998."}}}],"ignor":{"qual":-1,"stimm":-3,"info":"Im Schleudergang fliegt ein Spiegelplättchen in die Bowle."}},{"id":"wg3_bad","art":["serie"],"kunde":["wg"],"typ":"real","an":"kamera","titel":"Zu enges Bad","text":"Tobi, Kamera und Tonangel passen nicht gleichzeitig ins Bad. Einer muss in die Dusche. Der Kameramann sieht schon nass aus.","opt":[{"t":"Kamera in die Dusche","skill":"kamera","zeit":10,"qual":1,"info":"Ungewöhnliche Perspektive. Kiki nennt es „mutig“."},{"t":"Durch die offene Tür filmen","spar":5,"qual":-1,"info":"Man sieht viel Türrahmen und ein bisschen Tobi."},{"t":"Bad-Wand ausbauen lassen","geld":-150,"zeit":20,"info":"Die Bauabteilung schraubt. Jetzt ist Platz für alle."}],"ignor":{"zeit":20,"stimm":-4,"info":"Jemand dreht aus Versehen die Dusche auf. Der Ton ist nass."}},{"id":"wg3_zwilling","art":["serie"],"kunde":["wg"],"typ":"skurril","an":"kunde","titel":"Tobi und Tobi","text":"Kiki will einen Twist: Tobi hat einen Zwillingsbruder. Den spielt auch Tobi. Der Unterschied ist eine Mütze.","opt":[{"t":"Splitscreen sauber drehen","skill":"kamera","zeit":25,"kunde":8,"info":"Zwei Tobis am Küchentisch. Beide können keinen Text."},{"t":"Rücken-Double mit Mütze","zeit":10,"geld":-50,"kunde":3,"info":"Ein Runner spielt Tobis Hinterkopf. Sehr überzeugend."},{"t":"Kiki den Twist ausreden","kunde":-8,"spar":10,"info":"Sie ist beleidigt. Der Dreh ist dafür pünktlich."}],"ignor":{"zeit":15,"kunde":-6,"info":"Tobi spielt beide Rollen. Gleichzeitig. Mit halber Mütze."}},{"id":"wg3_kueche","art":["serie"],"kunde":["wg"],"typ":"real","an":"runner","titel":"Echte Putzplan-Krise","text":"Nach der Mittagspause sieht die WG-Küche schlimmer aus als im Drehbuch. Kiki findet das super. Der Anschluss nicht.","opt":[{"t":"Küche auf Fotostand putzen","zeit":20,"stimm":-3,"qual":1,"info":"Jeder Krümel an seinem Platz. Wie heute Morgen."},{"t":"Dreck als neue Szene nutzen","kunde":5,"qual":-1,"info":"Plötzlich ist die Küche im Schnitt dreckig. Niemand weiß, warum."},{"t":"Reinigungstrupp rufen","geld":-90,"zeit":10,"info":"Zwei Profis, zehn Minuten. Die Crew schämt sich ein bisschen."}],"ignor":{"qual":-1,"kunde":-4,"info":"In jeder Einstellung steht ein anderer Teller. Fans zählen mit."}},{"id":"ko3_leitplanke","art":["serie"],"kunde":["kobra"],"typ":"real","an":"regie","titel":"Leitplanke aus Stahl","text":"Die Leitplanke für den Flug-Stunt ist eine echte. Aus Stahl. Der Stuntkoordinator hatte eine aus Weichholz bestellt.","opt":[{"t":"Holzplanke nachliefern lassen","zeit":30,"geld":-80,"info":"Sie kommt. Lackiert sieht sie stählerner aus als Stahl."},{"t":"Stunt auf andere Stelle legen","skill":"regie","zeit":15,"qual":-1,"info":"Das Auto fliegt jetzt über einen Bauzaun. Fast so spektakulär."},{"t":"Stuntfahrer mutiger machen","risiko":{"p":0.4,"gut":{"kunde":8,"qual":1,"info":"Der Flug ist brutal echt. Frau Crash applaudiert."},"schlecht":{"geld":-400,"stimm":-6,"info":"Das Auto klebt an der Planke. Der Fahrer ist okay, das Auto nicht."}}}],"ignor":{"zeit":25,"stimm":-5,"info":"Der Stuntkoordinator streikt, bis jemand die Planke wegträgt."}},{"id":"ko3_bremsspuren","art":["serie"],"kunde":["kobra"],"typ":"real","an":"kamera","titel":"Gerade Bremsspuren","text":"Die gemalten Bremsspuren an der Unfallstelle sind schnurgerade. Das Unfallauto steht aber quer. Physik lässt grüßen.","opt":[{"t":"Spuren neu malen","zeit":20,"qual":1,"info":"Eine schöne Kurve in Schwarz. Der Asphalt riecht nach Farbe."},{"t":"Auto gerade hinstellen","zeit":10,"kunde":-4,"info":"Der Unfall sieht jetzt aus wie ordentliches Parken."},{"t":"Spuren aus dem Bild halten","skill":"kamera","spar":5,"risiko":{"p":0.5,"gut":{"info":"Enge Einstellungen. Keiner sieht die Spuren."},"schlecht":{"qual":-1,"info":"In der Totalen sind sie drin. Fans machen Screenshots."}}}],"ignor":{"qual":-1,"kunde":-5,"info":"Ein Verkehrsexperte schreibt dem Sender einen langen Brief."}},{"id":"ko3_automat","art":["serie"],"kunde":["kobra"],"typ":"skurril","an":"runner","titel":"Der spendable Automat","text":"Bei der Schlägerei am Rasthof spuckt der echte Snackautomat bei jedem Treffer Schokoriegel. Die Statisten hauen fester.","opt":[{"t":"Automat leer räumen","zeit":10,"stimm":3,"info":"Die Crew hat Proviant für eine Woche. Der Pächter nicht."},{"t":"Requisiten-Automat bauen","geld":-120,"zeit":20,"qual":1,"info":"Aus Pappe, ohne Riegel. Die Statisten sind enttäuscht."},{"t":"Riegel bezahlen, weiterdrehen","geld":-40,"kunde":3,"info":"Fliegende Riegel in der Schlägerei. Frau Crash findet das witzig."}],"ignor":{"geld":-80,"zeit":15,"info":"Der Pächter will Ersatz für 90 Riegel und eine Delle."}},{"id":"ko3_traktor","art":["serie"],"kunde":["kobra"],"typ":"real","an":"ton","titel":"Bauer auf der Autobahn","text":"Ein Bauer tuckert mit dem Traktor über die gesperrte Fahrbahn. „Ich fahr hier seit 30 Jahren lang.“ Die Sperrung ist neu.","opt":[{"t":"Freundlich umleiten","zeit":15,"info":"Er dreht um. Langsam. Sehr langsam."},{"t":"Traktor in die Szene einbauen","skill":"regie","kunde":5,"risiko":{"p":0.5,"gut":{"qual":1,"info":"Ben Blech springt über den Traktor. Spektakulär."},"schlecht":{"zeit":20,"info":"Der Bauer hält mitten im Bild an und will Autogramme."}}},{"t":"Abwarten und Ton später machen","geld":-70,"spar":5,"info":"Bild ohne Ton. Der Motorlärm kommt später aus der Konserve."}],"ignor":{"zeit":25,"info":"Der Traktor fährt mitten durch die Lagebesprechung."}},{"id":"ko3_achtes_auto","art":["serie"],"kunde":["kobra"],"typ":"skurril","an":"kunde","titel":"Eins geht noch","text":"Frau Crash hat nachgezählt: sieben fliegende Autos. Die Konkurrenz hatte acht. Auf dem Parkplatz steht ein freier Kombi.","opt":[{"t":"Achtes Auto kaufen und fliegen","geld":-350,"zeit":20,"kunde":10,"info":"Acht Autos in der Luft. Frau Crash hat Tränen in den Augen."},{"t":"Ein Auto zweimal fliegen lassen","skill":"kamera","zeit":15,"kunde":4,"info":"Anderer Winkel, andere Farbe in der Post. Keiner merkt es."},{"t":"Nein, sieben reichen","kunde":-8,"stimm":3,"info":"Die Stuntcrew atmet auf. Frau Crash nicht."}],"ignor":{"kunde":-10,"info":"Frau Crash spricht von einer „Folge zum Schämen“."}},{"id":"ko3_sonnenuntergang","art":["serie"],"kunde":["kobra"],"typ":"real","an":"licht","titel":"Explosion im Abendrot","text":"Die Explosion soll vor der Abendsonne krachen. Die Sonne geht in 20 Minuten unter. Der Pyrotechniker braucht 30.","opt":[{"t":"Pyrotechniker antreiben","risiko":{"p":0.5,"gut":{"qual":1,"kunde":6,"info":"Peng, Feuerball, Sonne. Ein Bild für den Vorspann."},"schlecht":{"zeit":20,"stimm":-5,"info":"Zu spät. Die Explosion knallt in die Dämmerung."}}},{"t":"Abendsonne mit Licht faken","skill":"licht","geld":-150,"zeit":15,"info":"Zwei große Lampen mit Orangefolie. Fast echt."},{"t":"Morgen früh im Sonnenaufgang","zeit":10,"geld":-200,"info":"Neuer Termin, neue Sperrung. Aber das Licht stimmt."}],"ignor":{"qual":-1,"kunde":-6,"info":"Die Explosion im Dunkeln wirkt wie ein Grillanzünder."}},{"id":"se3_letzte_seite","art":["serie"],"typ":"real","an":"regie","titel":"Letzte Seite fehlt","text":"Im Drehbuch fehlt die letzte Seite der Szene. Der Autor ist auf einer Alm ohne Netz. Die Szene endet mitten im Satz.","opt":[{"t":"Darsteller improvisieren lassen","skill":"regie","risiko":{"p":0.5,"gut":{"qual":1,"stimm":4,"info":"Der beste Dialog der Staffel. Keiner darf es dem Autor sagen."},"schlecht":{"zeit":20,"kunde":-6,"info":"Die Szene endet mit „Und dann ... äh ... genau.“"}}},{"t":"Runner fährt zur Alm","zeit":30,"geld":-40,"info":"Der Autor schreibt den Schluss auf eine Serviette."},{"t":"Szene auf morgen schieben","spar":5,"kunde":-5,"info":"Heute geht es schneller. Morgen wird es eng."}],"ignor":{"zeit":20,"qual":-1,"info":"Alle stehen da und warten auf einen Satz, den es nicht gibt."}},{"id":"se3_werbepause","art":["serie"],"typ":"real","an":"kunde","titel":"Werbung im Kuss","text":"Der Sender hat die Werbepause neu gesetzt. Sie liegt jetzt genau mitten im großen Kuss. Er braucht einen Cliffhanger.","opt":[{"t":"Kuss mit dramatischer Pause","zeit":15,"kunde":6,"info":"Lippen fast da, Musik, Werbung. Die Quote dankt."},{"t":"Kuss kürzer drehen","spar":5,"qual":-1,"info":"Ein Bussi. Romantik ist das nicht."},{"t":"Sender umstimmen","skill":"regie","risiko":{"p":0.4,"gut":{"kunde":4,"info":"Die Werbung rutscht eine Szene weiter. Kuss gerettet."},"schlecht":{"kunde":-8,"info":"Der Sender findet Widerworte „uninteressant“."}}}],"ignor":{"kunde":-8,"info":"Die Werbung schneidet den Kuss mitten durch. Für Joghurt."}},{"id":"se3_zu_dunkel","art":["serie"],"typ":"real","an":"licht","titel":"Zu dunkel für den Sender","text":"Der Sender meldet: Die letzte Folge war zu dunkel. Zuschauer haben nur Rauschen gesehen. Ab heute bitte alles heller.","opt":[{"t":"Alles neu ausleuchten","skill":"licht","zeit":25,"qual":1,"info":"Hell, aber mit Stimmung. Der Sender ist versöhnt."},{"t":"Einfach alle Lampen hochdrehen","spar":5,"qual":-1,"info":"Es sieht aus wie in einem Baumarkt. Aber man sieht es."},{"t":"Leihlampen dazumieten","geld":-180,"zeit":10,"kunde":4,"info":"Mehr Licht, mehr Strom, mehr Rechnung."}],"ignor":{"kunde":-10,"info":"Der Sender schreibt: „Wir sehen wieder nichts.“"}},{"id":"se3_echte_namen","art":["serie"],"typ":"real","an":"ton","titel":"Falscher Name","text":"Ein Darsteller ruft die Kollegin dreimal bei ihrem echten Namen statt bei der Rolle. Sie heißt Gabi. Die Figur nicht.","opt":[{"t":"Nochmal, mit Namensschild","zeit":15,"info":"Ein Zettel hinter der Kamera. Beim vierten Take klappt es."},{"t":"Name später ersetzen","skill":"ton","geld":-60,"zeit":5,"info":"Der Ton schneidet den richtigen Namen rein. Klingt nach Roboter."},{"t":"Figur heißt ab jetzt Gabi","kunde":-6,"stimm":5,"spar":5,"info":"Die Autoren sind empört. Gabi freut sich."}],"ignor":{"qual":-1,"kunde":-5,"info":"In der Folge heißt die Figur abwechselnd Gabi und nicht Gabi."}},{"id":"se3_figur_stirbt","art":["serie"],"typ":"skurril","an":"regie","titel":"Ich sterbe nicht","text":"Die Darstellerin hat im Drehbuch gelesen, dass ihre Figur stirbt. Sie weigert sich. Sie hat sich am Set festgekettet.","opt":[{"t":"Mit ihr reden","skill":"regie","zeit":20,"stimm":3,"info":"Sie stirbt. Aber nur scheintot. Der Weg zurück ist offen."},{"t":"Sender anrufen lassen","zeit":10,"kunde":-5,"info":"Ein Anruf, dann ein Schlüssel. Sie ist sehr leise jetzt."},{"t":"Sterbeszene mit Kette drehen","risiko":{"p":0.4,"gut":{"qual":1,"kunde":5,"info":"Tragisch und sehr ungewöhnlich. Der Sender ist begeistert."},"schlecht":{"zeit":25,"stimm":-5,"info":"Die Kette klirrt in jeder Sterbe-Sekunde. Neu drehen."}}}],"ignor":{"zeit":30,"info":"Niemand findet den Schlüssel. Die Szene wartet."}},{"id":"se3_frisur","art":["serie"],"typ":"real","an":"runner","titel":"Beim Friseur gewesen","text":"Der Hauptdarsteller war gestern beim Friseur. Szene 3 und 4 spielen am selben Abend. Dazwischen fehlen fünf Zentimeter Haar.","opt":[{"t":"Perücke besorgen","geld":-120,"zeit":20,"qual":1,"info":"Sie sitzt. Er sieht aus wie gestern. Fast besser."},{"t":"Mütze ins Drehbuch schreiben","zeit":5,"kunde":-4,"info":"Er trägt jetzt auch drinnen eine Mütze. Niemand fragt."},{"t":"Hoffen, dass keiner es merkt","spar":10,"risiko":{"p":0.5,"gut":{"info":"Im Schnitt fällt es nicht auf. Glück gehabt."},"schlecht":{"kunde":-8,"qual":-1,"info":"Ein Fan-Forum hat es nach drei Minuten gemerkt."}}}],"ignor":{"qual":-1,"kunde":-6,"info":"Die Haare wachsen und schrumpfen zwischen den Schnitten."}},{"id":"se3_comeback","art":["serie"],"typ":"skurril","an":"kunde","titel":"Der Tote kehrt zurück","text":"Der Sender hat abstimmen lassen: Die Zuschauer wollen eine Figur zurück, die vor drei Staffeln gestorben ist. Heute noch.","opt":[{"t":"Darsteller herbeitelefonieren","zeit":25,"geld":-200,"kunde":10,"info":"Er kommt. Er spielt seinen eigenen Zwilling."},{"t":"Er erscheint als Traum","skill":"licht","zeit":10,"kunde":4,"info":"Viel Nebel, viel Gegenlicht. Es ist ein Double."},{"t":"Auf die nächste Folge vertagen","kunde":-8,"stimm":2,"info":"Die Zuschauer werden vertröstet. Der Sender schäumt."}],"ignor":{"kunde":-12,"info":"Der Sender liest die Fan-Kommentare laut vor. Am Telefon."}},{"id":"se3_eingelaufen","art":["serie"],"typ":"skurril","an":"runner","titel":"Kostüme eingelaufen","text":"Die Kostümabteilung hat alle Kostüme bei 90 Grad gewaschen. Sie passen jetzt nur noch dem Kinderdarsteller.","opt":[{"t":"Ersatz im Fundus suchen","zeit":20,"qual":-1,"info":"Fast gleich. Die Knöpfe sind anders. Fans merken das."},{"t":"Neue Kostüme kaufen","geld":-250,"zeit":15,"info":"Ladenneu, passend, teuer. Die Kostümbildnerin weint leise."},{"t":"Kostüme dehnen lassen","skill":"runner","risiko":{"p":0.5,"gut":{"stimm":4,"info":"Mit Dampf und Gewalt passen sie wieder."},"schlecht":{"zeit":25,"info":"Eine Naht platzt mitten im Take. Laut."}}}],"ignor":{"zeit":25,"stimm":-5,"info":"Alle spielen mit Hochwasserhosen. Die Würde ist weg."}},{"id":"se3_streit","art":["serie"],"typ":"real","an":"regie","titel":"Funkstille","text":"Zwei Hauptdarsteller haben sich gestritten. Sie reden nur noch über das Skriptgirl miteinander. In der Liebesszene.","opt":[{"t":"Beide zum Versöhnungskaffee","skill":"regie","zeit":20,"stimm":5,"info":"Nach zwei Tassen umarmen sie sich. Etwas steif."},{"t":"Getrennt drehen, im Schnitt kleben","zeit":15,"qual":-1,"info":"Sie lieben sich in Schuss und Gegenschuss. Nie im selben Bild."},{"t":"Die Spannung nutzen","risiko":{"p":0.5,"gut":{"qual":1,"kunde":5,"info":"Die Liebesszene knistert. Vor allem vor Wut."},"schlecht":{"zeit":20,"stimm":-6,"info":"Statt Kuss gibt es eine Ohrfeige. Nicht im Drehbuch."}}}],"ignor":{"zeit":25,"stimm":-6,"info":"Das Skriptgirl kündigt als Übersetzerin."}},{"id":"se3_vorschau","art":["serie"],"typ":"skurril","an":"kamera","titel":"Vorschau auf nichts","text":"Der Sender braucht heute die Vorschau „Nächste Woche ...“. Die nächste Folge ist aber noch nicht geschrieben.","opt":[{"t":"Dramatische Blicke drehen","skill":"kamera","zeit":15,"kunde":5,"info":"Zehn Leute gucken erschrocken. Passt zu jeder Folge."},{"t":"Alte Szenen neu schneiden","geld":-80,"spar":5,"info":"Der Cutter mischt drei Staffeln. Keiner merkt es."},{"t":"Autoren am Telefon fragen","zeit":25,"risiko":{"p":0.5,"gut":{"qual":1,"info":"Sie erfinden live einen Plot. Er ist sogar gut."},"schlecht":{"kunde":-6,"info":"Jetzt muss die nächste Folge im Weltall spielen."}}}],"ignor":{"kunde":-8,"info":"Die Vorschau zeigt ein Standbild und das Wort „Bald“."}},{"id":"ff3_durchsage","art":["werbespot"],"kunde":["frischfix"],"typ":"real","an":"ton","titel":"Durchsage an Kasse 3","text":"Mitten im emotionalen Take knackt der Lautsprecher: „Kasse 3 bitte, Kasse 3.“ Es gibt keine Kasse 3.","opt":[{"t":"Frau Kirr soll die Anlage abstellen","zeit":15,"kunde":-3,"info":"Sie sucht den Schlüssel. Dann den Schlüssel zum Schlüssel."},{"t":"Ton später nachvertonen","geld":-120,"spar":5,"info":"Das Studio übernimmt. Leon will trotzdem „Live-Gefühl“."},{"t":"Zwischen den Durchsagen drehen","skill":"ton","risiko":{"p":0.5,"gut":{"spar":5,"info":"Die Lücke reicht genau für einen Take."},"schlecht":{"zeit":15,"stimm":-4,"info":"„Herr Müller bitte zum Leergut.“ Take 9 im Eimer."}}}],"ignor":{"zeit":20,"qual":-1,"info":"Im Spot ruft jemand nach Kasse 3. Für immer."}},{"id":"ff3_wagenrad","art":["werbespot"],"kunde":["frischfix"],"typ":"skurril","an":"runner","titel":"Der Eierwagen","text":"Fürs Einkaufswagen-Ballett hat ein Wagen ein eierndes Rad. Er zieht immer nach links. Zur Konkurrenz.","opt":[{"t":"Wagen aus dem Ballett nehmen","zeit":5,"kunde":-3,"info":"Das Ballett ist jetzt asymmetrisch. Leon leidet."},{"t":"Rad mit Tape und Gefühl reparieren","zeit":15,"stimm":2,"info":"Der Runner ist jetzt Einkaufswagen-Mechaniker."},{"t":"Den Eierer als Solist besetzen","skill":"regie","kunde":4,"risiko":{"p":0.5,"gut":{"qual":1,"info":"Ein Wagen tanzt aus der Reihe. Leon nennt es „Poesie“."},"schlecht":{"zeit":15,"info":"Der Solist rammt das Kühlregal. Neuaufbau."}}}],"ignor":{"zeit":15,"kunde":-6,"info":"Der Wagen rollt in jeden Take. Immer nach links."}},{"id":"ff3_preisschild","art":["werbespot"],"kunde":["frischfix"],"typ":"real","an":"kunde","titel":"Preis oder Gefühl","text":"Frau Kirr will das Schild „Bananen 0,99“ groß im Bild. Leon will „Emotion ohne Zahlen“. Beide schauen dich an.","opt":[{"t":"Schild riesig ins Bild","kunde":5,"stimm":-3,"info":"Frau Kirr strahlt. Leon schreibt in sein Notizbuch."},{"t":"Schild unscharf im Hintergrund","skill":"kamera","zeit":10,"info":"Man ahnt den Preis. Beide halb zufrieden."},{"t":"Zwei Versionen drehen","zeit":20,"geld":-50,"kunde":6,"info":"Jeder kriegt seine. Der Zeitplan kriegt nichts."}],"ignor":{"kunde":-10,"info":"Beide streiten am Monitor. Gedreht wird nichts."}},{"id":"ff3_lagerchoreo","art":["werbespot"],"kunde":["frischfix"],"typ":"skurril","an":"regie","titel":"Eigene Choreo","text":"Das Lagerteam hat für den Jingle heimlich eine eigene Choreo einstudiert. Mit Hubwagen. Und Spagat.","opt":[{"t":"Die Choreo drehen","zeit":20,"stimm":6,"kunde":3,"info":"Der Hubwagen-Spagat geht viral. Intern."},{"t":"Bei der geplanten Choreo bleiben","stimm":-5,"spar":5,"info":"Das Lagerteam tanzt. Ohne Freude. Mit Blick."},{"t":"Spagat als Schlussbild nehmen","skill":"regie","zeit":10,"risiko":{"p":0.5,"gut":{"qual":1,"info":"Perfektes Ende. Leon klatscht."},"schlecht":{"geld":-60,"stimm":-3,"info":"Die Hose reißt. Kostüm-Notfall."}}}],"ignor":{"zeit":15,"stimm":-6,"info":"Sie tanzen trotzdem ihre Choreo. In jedem Take."}},{"id":"ff3_loeschpulver","art":["werbespot"],"kunde":["frischfix"],"typ":"skurril","an":"runner","titel":"Löschpulver im Lager","text":"Der Runner hat im Lager den Feuerlöscher umgestoßen. Er hat ausgelöst. Das Lager sieht jetzt aus wie Winter.","opt":[{"t":"Alles aufsaugen","zeit":25,"stimm":-3,"info":"Zwei Staubsauger, eine Stunde Husten. Sauber."},{"t":"Szene im Regalgang drehen","zeit":10,"kunde":-4,"info":"Frau Kirr: „Das Lager war doch das Herzstück!“"},{"t":"Neuen Löscher kaufen, Rest wegpusten","geld":-90,"zeit":10,"info":"Mit Laubbläser. Die Paletten glänzen wie neu."}],"ignor":{"zeit":25,"qual":-1,"info":"Im Spot schneit es im Lager. Niemand weiß, warum."}},{"id":"ff3_kassiererin","art":["werbespot"],"kunde":["frischfix"],"typ":"real","an":"kunde","titel":"Alles muss gescannt werden","text":"Für die glückliche Kassenschlange besteht die echte Kassiererin darauf: Jede Ware wird gescannt. Und bezahlt.","opt":[{"t":"Alles bezahlen","geld":-150,"stimm":3,"info":"Die Crew hat jetzt 40 Bananen. Und Glück."},{"t":"Frau Kirr überzeugen lassen","zeit":15,"kunde":-3,"info":"Nach Telefonat mit der Zentrale: Ausnahme genehmigt."},{"t":"Leere Kassenbänder drehen","skill":"kamera","zeit":5,"qual":-1,"info":"Glückliche Kunden ohne Einkauf. Seltsam."}],"ignor":{"zeit":20,"kunde":-5,"info":"Jeder Take dauert, bis gescannt ist. Piep. Piep. Piep."}},{"id":"kn3_crunch","art":["werbespot"],"kunde":["knusper"],"typ":"real","an":"ton","titel":"Kein Crunch","text":"Die Flakes liegen seit Stunden unter den Lampen. Sie knuspern nicht mehr. Sie seufzen nur noch.","opt":[{"t":"Frische Packung öffnen","zeit":10,"geld":-20,"info":"Crunch ist zurück. Mona nickt."},{"t":"Crunch mit Luftpolsterfolie faken","skill":"ton","spar":5,"risiko":{"p":0.5,"gut":{"info":"Klingt knuspriger als echte Flakes."},"schlecht":{"kunde":-6,"info":"Kalle Knellogg hört Plastik. Er hört alles."}}},{"t":"Crunch-Tonaufnahme extra ansetzen","zeit":20,"qual":1,"info":"Zehn Minuten Kauen ins Mikro. Perfekt."}],"ignor":{"qual":-1,"kunde":-6,"info":"Im Spot hört man Matsch. Kalle ist entsetzt."}},{"id":"kn3_highspeed","art":["werbespot"],"kunde":["knusper"],"typ":"real","an":"kamera","titel":"Vier Sekunden Speicher","text":"Die Zeitlupenkamera speichert nur vier Sekunden. Der Assistent löst jedes Mal zu früh aus. Die Flakes fallen danach.","opt":[{"t":"Neuen Auslöse-Takt proben","zeit":15,"info":"Nach fünf Proben sitzt es. Die Flakes auch."},{"t":"Kamerafrau übernimmt selbst","skill":"kamera","risiko":{"p":0.6,"gut":{"qual":1,"info":"Ein Flake fällt wie eine Feder. Mona weint fast."},"schlecht":{"zeit":15,"stimm":-3,"info":"Wieder zu früh. Der Assistent grinst."}}},{"t":"Langsamer drehen, Rest in der Post","geld":-150,"spar":10,"info":"Die Post rechnet Zeitlupe nach. Teuer, aber fertig."}],"ignor":{"zeit":25,"qual":-1,"info":"Vier Sekunden Schüssel, null Sekunden Flake."}},{"id":"kn3_uwe","art":["werbespot"],"kunde":["knusper"],"typ":"skurril","an":"runner","titel":"Der Tiger heißt Uwe","text":"Der Tiger hat in der Pause den Kopf abgenommen. Die Werbekinder haben es gesehen. „Der Tiger ist Uwe!“","opt":[{"t":"Uwe als Tigerpfleger erklären","skill":"regie","zeit":10,"risiko":{"p":0.5,"gut":{"stimm":4,"info":"Die Kinder glauben es. Uwe auch langsam."},"schlecht":{"zeit":15,"info":"Ein Kind weint. Ein anderes will Uwe sein."}}},{"t":"Kinder mit Eis ablenken","geld":-40,"zeit":5,"info":"Der Tiger ist vergessen. Das Eis nicht."},{"t":"Uwe kommt nur noch mit Kopf","stimm":-6,"spar":5,"info":"Uwe trinkt jetzt durch einen Strohhalm im Maul."}],"ignor":{"zeit":20,"stimm":-4,"info":"Die Kinder rufen „Uwe!“ in jeden Take."}},{"id":"kn3_bauschaum","art":["werbespot"],"kunde":["knusper"],"typ":"skurril","an":"kunde","titel":"Biss ins Riesenflake","text":"Kalle Knellogg will für die Szene ins Riesen-Cornflake beißen. Echt. Das Riesenflake ist aus Bauschaum.","opt":[{"t":"Essbares Flake-Stück ankleben","zeit":15,"geld":-30,"info":"Er beißt in Waffel. Er merkt nichts. Er ist glücklich."},{"t":"Biss nur andeuten lassen","skill":"regie","kunde":-4,"info":"Kalle: „Ich bin doch kein Schauspieler!“ Er spielt aber."},{"t":"Gegenschuss: er beißt ins echte Flake","zeit":10,"qual":-1,"info":"Großer Flake, kleiner Biss. Der Schnitt holpert."}],"ignor":{"kunde":-8,"geld":-60,"info":"Kalle hat gebissen. Zahnarzt-Termin auf Produktionskosten."}},{"id":"kn3_buffet","art":["werbespot"],"kunde":["knusper"],"typ":"real","an":"runner","titel":"Buffet geplündert","text":"Für die Szene „Kinder stürmen das Buffet“ haben die Kinder geprobt. Schon vor dem Take. Das Buffet ist leer.","opt":[{"t":"Catering-Theke plündern","zeit":10,"stimm":-5,"info":"Das Buffet ist voll. Die Crew hat kein Frühstück."},{"t":"Runner kauft im Supermarkt nach","zeit":25,"geld":-80,"info":"Neues Buffet. Die Kinder sind jetzt satt und müde."},{"t":"Leeres Buffet drehen: „Nach dem Sturm“","skill":"regie","risiko":{"p":0.4,"gut":{"kunde":5,"info":"Mona findet die Pointe genial."},"schlecht":{"kunde":-8,"info":"Kalle: „Wo ist mein Produkt?“"}}}],"ignor":{"zeit":20,"kunde":-6,"info":"Die Kinder stürmen einen leeren Tisch. Traurig."}},{"id":"kn3_gold","art":["werbespot"],"kunde":["knusper"],"typ":"real","an":"licht","titel":"Nicht golden genug","text":"Mona hält einen Farbfächer neben die Flakes. „Das ist Ocker. Wir wollen Sonnenaufgang.“ Die Flakes sind gebacken.","opt":[{"t":"Licht wärmer filtern","skill":"licht","zeit":10,"info":"Goldene Flakes. Der Tiger ist jetzt orange-orange."},{"t":"Flakes nachrösten lassen","zeit":20,"geld":-40,"info":"Die Food-Stylistin föhnt jedes Flake. Golden."},{"t":"In der Farbkorrektur lösen","geld":-120,"spar":5,"kunde":-3,"info":"Mona: „Ich will es aber JETZT sehen.“"}],"ignor":{"kunde":-8,"info":"Mona nennt den Spot „Ocker-Desaster“. Laut."}},{"id":"bl3_perlen","art":["werbespot"],"kunde":["blubb"],"typ":"real","an":"runner","titel":"Brause ohne Perlen","text":"Das Kühlregal am Packshot hat bei 33 Grad aufgegeben. Die Brause ist warm. Sie perlt wie Tee.","opt":[{"t":"Eiswürfel von der Tankstelle","zeit":20,"geld":-40,"info":"Drei Säcke Eis. Die Flaschen perlen wieder."},{"t":"Mit Brausetablette nachhelfen","skill":"kamera","zeit":5,"risiko":{"p":0.5,"gut":{"qual":1,"info":"Perlen wie im Märchen. Das Makro glänzt."},"schlecht":{"zeit":15,"info":"Die Flasche schäumt über. Alles klebt."}}},{"t":"Perlen digital einfügen","geld":-150,"kunde":-3,"info":"Herr Sprudel: „Unsere Perlen sind echt!“"}],"ignor":{"qual":-1,"kunde":-8,"info":"Die Brause im Spot sieht aus wie Kräutertee."}},{"id":"bl3_atem","art":["werbespot"],"kunde":["blubb"],"typ":"skurril","an":"kunde","titel":"Kein Atemhauch","text":"Herr Sprudel vermisst den Atemhauch der Darsteller. „Es ist doch Winter!“ Das Thermometer sagt 32 Grad.","opt":[{"t":"Atem digital nachrüsten","geld":-120,"kunde":4,"info":"Kleine Wölkchen. Teuer, aber sehr weihnachtlich."},{"t":"Kühlspray in den Mund?","skill":"regie","risiko":{"p":0.4,"gut":{"kunde":5,"info":"Ein Hauch! Kurz. Sprudel jubelt."},"schlecht":{"stimm":-6,"info":"Die Darsteller husten. Und schwitzen weiter."}}},{"t":"Erklären, dass es Spätsommer ist","zeit":5,"kunde":-6,"info":"Sprudel: „Im Spot ist Dezember!“ Stille."}],"ignor":{"kunde":-9,"info":"Sprudel fragt bei jedem Take nach dem Atem."}},{"id":"bl3_lichterkette","art":["werbespot"],"kunde":["blubb"],"typ":"real","an":"licht","titel":"Der Truck frisst Strom","text":"Der Weihnachtstruck hat 12.000 Lämpchen. Wenn er leuchtet, geht der Generator in die Knie. Und mit ihm die Schneekanone.","opt":[{"t":"Zweiten Generator mieten","geld":-250,"zeit":15,"info":"Alles leuchtet. Alles schneit. Alles kostet."},{"t":"Schneekanone vorher laufen lassen","skill":"licht","zeit":10,"info":"Erst Schnee, dann Licht. Es klappt im Wechsel."},{"t":"Nur die Hälfte der Lämpchen an","spar":5,"kunde":-5,"info":"Der Truck sieht aus wie ein halbes Weihnachten."}],"ignor":{"zeit":25,"stimm":-4,"info":"Stromausfall. Dreimal. Im Dunkeln schmilzt der Schnee."}},{"id":"bl3_eiswagen","art":["werbespot"],"kunde":["blubb"],"typ":"skurril","an":"runner","titel":"Eiswagen im Winterwald","text":"Ein echter Eiswagen bimmelt die Zufahrt hoch. Alle Statisten in Daunenjacken stehen sofort Schlange.","opt":[{"t":"Eis für alle ausgeben","geld":-80,"stimm":6,"zeit":10,"info":"Glückliche Statisten. Mit Schokomund."},{"t":"Eiswagen höflich wegschicken","skill":"regie","risiko":{"p":0.5,"gut":{"info":"Er fährt. Das Bimmeln verklingt."},"schlecht":{"zeit":15,"stimm":-5,"info":"Er parkt hinter den Tannen. Und bimmelt."}}},{"t":"Weiterdrehen, Pause verschieben","spar":5,"stimm":-6,"info":"Die Statisten schauen sehnsüchtig zum Eiswagen."}],"ignor":{"zeit":20,"info":"Halber Markt steht am Eiswagen. Der Glühweinstand ist leer."}},{"id":"bl3_schaum","art":["werbespot"],"kunde":["blubb"],"typ":"real","an":"kunde","titel":"Die Flasche explodiert","text":"Herr Sprudel öffnet die Flasche für die Szene. Sie lag im Truck in der Sonne. Sie war geschüttelt. Jetzt ist er es auch.","opt":[{"t":"Sprudel umziehen, neu schminken","zeit":25,"kunde":3,"info":"Frisches Hemd. Diesmal eine kalte Flasche."},{"t":"Hand-Double öffnet die Flasche","zeit":10,"geld":-60,"kunde":-3,"info":"Sprudel: „Das ist MEINE Flasche!“"},{"t":"Schaumszene als Freude verkaufen","skill":"regie","risiko":{"p":0.5,"gut":{"kunde":6,"qual":1,"info":"Sprudel lacht. Es wird der Lieblingstake."},"schlecht":{"kunde":-8,"info":"Sprudel lacht nicht. Er tropft."}}}],"ignor":{"kunde":-10,"info":"Ein klebriger Marketingvorstand redet nur noch mit Jessy."}},{"id":"bl3_ringlicht","art":["werbespot"],"kunde":["blubb"],"typ":"skurril","an":"licht","titel":"Jessys Ringlicht","text":"Influencerin Jessy besteht auf ihrem Ringlicht. Im Winterwald. Man sieht es in jeder Pupille als kleinen Donut.","opt":[{"t":"Ringlicht erlauben","kunde":5,"qual":-1,"info":"Jessy strahlt. Ihre Augen auch. Ringförmig."},{"t":"Eigenes Licht als „Ringlicht Pro“","skill":"licht","zeit":10,"risiko":{"p":0.5,"gut":{"kunde":3,"info":"Jessy merkt nichts. Bestes Licht des Tages."},"schlecht":{"kunde":-6,"info":"Jessy erkennt eine Softbox. Sie ist gekränkt."}}},{"t":"Donut-Augen in der Post retuschieren","geld":-100,"info":"Pupillen ohne Donut. Rechnung mit Donut-Zuschlag."}],"ignor":{"kunde":-7,"stimm":-3,"info":"Jessy dreht nicht ohne Ringlicht. Alle warten."}},{"id":"ws3_storyboard","art":["werbespot"],"typ":"skurril","an":"kamera","titel":"Unmögliches Storyboard","text":"Laut Storyboard sitzt die Kamera in Einstellung 4 im Produkt. Und fliegt dann raus. Durchs Logo.","opt":[{"t":"Mit Weitwinkel annähern","skill":"kamera","zeit":15,"info":"Nicht im Produkt, aber sehr nah dran."},{"t":"Spezial-Optik mieten","geld":-300,"zeit":20,"qual":1,"info":"Ein Endoskop-Objektiv. Es sieht aus wie Magie."},{"t":"Einstellung streichen","spar":10,"kunde":-6,"info":"Die Agentur zeichnet beleidigt ein neues Storyboard."}],"ignor":{"zeit":25,"kunde":-6,"info":"Eine Stunde Diskussion über Physik. Physik gewinnt."}},{"id":"ws3_familie","art":["werbespot"],"typ":"skurril","an":"regie","titel":"Die Werbefamilie","text":"Die gecastete Werbefamilie trifft sich zum ersten Mal. Vater und Sohn sind gleich alt. Der Sohn hat mehr Bart.","opt":[{"t":"Sohn rasieren lassen","zeit":15,"stimm":-2,"info":"Weniger Bart, mehr Sohn. Fast glaubhaft."},{"t":"Die beiden zu Brüdern machen","skill":"regie","kunde":-3,"info":"Neue Familie: zwei Brüder und eine sehr junge Mutter."},{"t":"Ersatz-Sohn aus der Kartei","geld":-200,"zeit":25,"info":"Ein echter Sohn. Mit Anfahrt und Gage."}],"ignor":{"qual":-1,"kunde":-6,"info":"Im Spot sieht der Sohn älter aus als der Vater."}},{"id":"ws3_handmodel","art":["werbespot"],"typ":"real","an":"kunde","titel":"Pflaster am Handmodel","text":"Das Handmodel hat sich beim Frühstück in den Finger geschnitten. Die Hände sind versichert. Das Pflaster nicht.","opt":[{"t":"Pflaster wegschminken","skill":"licht","zeit":15,"info":"Im Gegenlicht sieht man nichts. Hoffentlich."},{"t":"Hand des Runners nehmen","spar":5,"risiko":{"p":0.4,"gut":{"stimm":4,"info":"Der Runner hat überraschend elegante Hände."},"schlecht":{"qual":-1,"info":"Abgekaute Nägel. Groß im Packshot."}}},{"t":"Ersatz-Handmodel buchen","geld":-250,"zeit":20,"info":"Neue Hände per Taxi. Mit Handcreme-Pause."}],"ignor":{"qual":-1,"kunde":-6,"info":"Im Packshot leuchtet ein Pflaster mit Dinos."}},{"id":"ws3_sekunden","art":["werbespot"],"typ":"real","an":"regie","titel":"45 Sekunden Text","text":"Der Spot ist 20 Sekunden lang. Der Text der Agentur dauert 45 Sekunden. Gesprochen von einem Auktionator.","opt":[{"t":"Text mit der Agentur kürzen","zeit":20,"kunde":-3,"info":"Jedes Wort wird verteidigt. Am Ende passt es."},{"t":"Darsteller spricht schneller","skill":"ton","risiko":{"p":0.4,"gut":{"spar":5,"info":"Er schafft es in 21 Sekunden. Rekord."},"schlecht":{"qual":-1,"info":"Klingt wie Kleingedrucktes beim Arzneimittel."}}},{"t":"Zwei Fassungen drehen","zeit":25,"geld":-60,"kunde":4,"info":"Kurz und lang. Die Agentur liebt Auswahl."}],"ignor":{"zeit":25,"kunde":-6,"info":"Der Text passt nicht. Die Agentur merkt es im Schnitt."}},{"id":"ws3_heldenpackung","art":["werbespot"],"typ":"real","an":"runner","titel":"Die Heldenpackung","text":"Es gibt genau eine perfekte Packung für den Packshot. Ohne Delle, ohne Kratzer. Der Runner hat sich draufgesetzt.","opt":[{"t":"Delle mit Föhn ausbeulen","skill":"kamera","zeit":15,"info":"Von vorne perfekt. Hinten sieht es keiner."},{"t":"Neue Packung per Kurier","geld":-180,"zeit":25,"info":"Die Ersatzpackung kommt in Luftpolsterfolie. Mit Bodyguard."},{"t":"Delle wegretuschieren","geld":-100,"kunde":-3,"info":"Die Agentur: „Das sieht man doch im Monitor!“"}],"ignor":{"qual":-1,"kunde":-8,"info":"Im Packshot hat das Produkt einen Po-Abdruck."}},{"id":"ws3_referenz","art":["werbespot"],"typ":"skurril","an":"kunde","titel":"Der Referenzfilm","text":"Die Agentur zeigt ihren Referenzfilm: eine Verfolgungsjagd aus einem Hollywood-Blockbuster. „So, nur günstiger.“","opt":[{"t":"Kamerafahrt mit dem Rollwagen","skill":"kamera","zeit":15,"kunde":3,"info":"Ein Hauch Hollywood. Sehr kleiner Hauch."},{"t":"Ehrlich übers Budget reden","stimm":3,"kunde":-5,"info":"Die Agentur nickt. Und schaut traurig."},{"t":"Drohne einsetzen","geld":-200,"risiko":{"p":0.5,"gut":{"kunde":6,"info":"Spektakulärer Flug. Die Agentur ist begeistert."},"schlecht":{"zeit":20,"info":"Die Drohne verfängt sich in der Deko."}}}],"ignor":{"kunde":-8,"info":"Die Agentur schaut den Referenzfilm. Immer wieder. Seufzend."}},{"id":"ws3_videocall","art":["werbespot"],"typ":"real","an":"kunde","titel":"Abnahme per Videocall","text":"Der Kunde nimmt den Take per Videocall ab. Er sieht nur Pixel. „Ist das das Produkt oder ein Hund?“","opt":[{"t":"Datei per Cloud schicken","zeit":20,"info":"Hochladen dauert. Die Abnahme kommt mit Daumen."},{"t":"Handy vor den Monitor halten","spar":5,"risiko":{"p":0.5,"gut":{"kunde":3,"info":"Wackelig, aber er erkennt das Produkt."},"schlecht":{"kunde":-8,"info":"Er erkennt nur die Hand des Runners."}}},{"t":"Ohne Abnahme weiterdrehen","spar":10,"kunde":-6,"info":"Er hatte sich auf das Abnicken gefreut."}],"ignor":{"zeit":20,"kunde":-6,"info":"Der Kunde fragt alle zwei Minuten: „Hört ihr mich?“"}},{"id":"ws3_buyout","art":["werbespot"],"typ":"real","an":"regie","titel":"Buyout-Streit","text":"Ein Komparse liest im Vertrag, dass der Spot auch im Internet läuft. Er will mehr Gage. Er hat einen Cousin, der Anwalt ist.","opt":[{"t":"Gage nachbessern","geld":-150,"stimm":2,"info":"Er unterschreibt. Der Cousin ist enttäuscht."},{"t":"Komparsen aus dem Bild nehmen","skill":"kamera","zeit":15,"info":"Neue Kadrierung. Er schaut beleidigt von draußen zu."},{"t":"Vertrag in Ruhe erklären","skill":"regie","risiko":{"p":0.5,"gut":{"info":"Er versteht. Es war schon alles drin."},"schlecht":{"zeit":20,"stimm":-3,"info":"Der Cousin ruft an. Lange."}}}],"ignor":{"zeit":25,"geld":-200,"info":"Am Ende zahlt die Produktion. Plus Cousin."}},{"id":"ws3_fokusgruppe","art":["werbespot"],"typ":"skurril","an":"kunde","titel":"Die Fokusgruppe","text":"Die Marktforschung meldet: Die Fokusgruppe fand den Hauptdarsteller „zu sympathisch“. Man glaubt ihm nicht.","opt":[{"t":"Darsteller etwas grimmiger","skill":"regie","zeit":10,"info":"Er lächelt jetzt mit Vorbehalt. Der Kunde ist zufrieden."},{"t":"Fokusgruppe ignorieren","spar":5,"kunde":-6,"info":"Der Kunde hat für die Studie bezahlt. Er erwähnt es."},{"t":"Beide Varianten drehen","zeit":20,"geld":-50,"kunde":5,"info":"Nett und grimmig. Die nächste Fokusgruppe entscheidet."}],"ignor":{"kunde":-8,"info":"Der Kunde liest am Set laut aus der Studie vor."}},{"id":"ws3_satt","art":["werbespot"],"typ":"real","an":"regie","titel":"Satt nach Take 23","text":"Der Darsteller muss beim Biss ins Produkt genießen. Take 23. Er kann nicht mehr. Der Spucknapf ist schon voll.","opt":[{"t":"Pause zum Verdauen","zeit":20,"stimm":3,"info":"Er macht einen Verdauungsspaziergang. Dann Take 24."},{"t":"Nur noch so tun","skill":"kamera","risiko":{"p":0.5,"gut":{"spar":5,"info":"Geschickter Winkel. Man sieht den Biss nicht."},"schlecht":{"qual":-1,"info":"Man sieht, dass er nicht beißt. Und leidet."}}},{"t":"Zweiten Esser einwechseln","geld":-120,"zeit":10,"info":"Frischer Magen. Gleiches Lächeln. Fast."}],"ignor":{"qual":-1,"stimm":-4,"info":"Sein Genussgesicht sieht inzwischen nach Übelkeit aus."}},{"id":"ws3_award","art":["werbespot"],"typ":"skurril","an":"regie","titel":"Die Award-Version","text":"Der Kreativdirektor will heimlich eine „Award-Version“ drehen. Schwarzweiß, ohne Produkt, mit Pantomime.","opt":[{"t":"Ihm eine Einstellung schenken","zeit":15,"stimm":3,"info":"Er dreht seinen Pantomimen. Er ist sehr glücklich."},{"t":"Nein, erst das Pflichtprogramm","spar":5,"stimm":-4,"info":"Er verzieht sich schmollend ans Catering."},{"t":"Kunde fragen, ob das okay ist","risiko":{"p":0.4,"gut":{"kunde":5,"geld":150,"info":"Der Kunde liebt Preise. Er zahlt sogar extra."},"schlecht":{"kunde":-8,"info":"Der Kunde: „Ohne Produkt?!“ Eisige Stille."}}}],"ignor":{"zeit":25,"info":"Er dreht trotzdem. Mit deiner Crew. Heimlich."}},{"id":"ws3_ehefrau","art":["werbespot"],"typ":"skurril","an":"kunde","titel":"Die Frau des Kunden","text":"Der Kunde hat seine Frau mitgebracht. Sie war mal im Schultheater. Sie möchte „nur eine kleine Rolle“. Mit Text.","opt":[{"t":"Stumme Rolle im Hintergrund","zeit":10,"kunde":6,"info":"Sie winkt elegant. Der Kunde ist gerührt."},{"t":"Ihr einen Satz geben","risiko":{"p":0.4,"gut":{"kunde":8,"info":"Sie ist erstaunlich gut. Alle sind baff."},"schlecht":{"zeit":20,"info":"Take 14. Sie betont jedes Wort anders."}}},{"t":"Höflich ablehnen","kunde":-6,"info":"Der Kunde ist verstimmt. Seine Frau noch mehr."}],"ignor":{"kunde":-8,"info":"Sie steht beleidigt neben dem Monitor. Den ganzen Tag."}}]);

// Ereignisse, die nur vor bzw. nach der Mittagspause Sinn ergeben
(function () {
  [['wg3_kueche', 'nachPause']].forEach(function (z) { var e = DS.evSuche(z[0]); if (e) e[z[1]] = true; });
})();

// Ereignisse mit Uhrzeit-Bezug: Zeitfenster setzen und feste Uhrzeiten in relative Angaben umschreiben,
// damit der Text zur Spieluhr passt (Drehtage laufen tagsueber, auch bei Nacht-Sets)
(function () {
  var H = function (h, m) { return h * 60 + (m || 0); };
  function e(id, f) { var x = DS.evSuche(id); if (x) f(x); }
  function info(o, t) { o.info = t; }
  // Zeitfenster
  e('dk3_glocken', function (x) { x.zeitVon = H(11, 40); x.zeitBis = H(12, 20); info(x.opt[0], 'Die Crew wartet kurz. Die Glocken hören irgendwann auf.'); });
  e('ko3_sonnenuntergang', function (x) { x.zeitVon = H(16, 30); });
  e('dk3_nebel', function (x) { x.zeitBis = H(10, 30); });
  e('ki_catering', function (x) { x.zeitBis = H(10, 30); });
  e('al3_festplatte', function (x) { x.zeitVon = H(12); });
  e('gleiche_ecke', function (x) { x.zeitVon = H(11, 30); });
  e('mx3_rave', function (x) { x.seit = 330; });
  e('kn3_crunch', function (x) { x.seit = 120; });
  e('catering', function (x) { x.vorPause = true; });
  e('al_lunch', function (x) { x.vorPause = true; });
  e('if3_wlan', function (x) { x.zeitVon = H(11, 30); x.zeitBis = H(14); x.text = 'Die Teleprompter-App braucht WLAN. Das Gäste-Passwort hat nur die IT. Die IT ist in der Mittagspause. Noch eine Stunde.'; });
  e('lu3_rentnerbus', function (x) { x.zeitBis = H(15, 30); x.offen = 'Fan-Choreo'; x.text = 'Das Studiopublikum kam mit dem Seniorenbus. Der fährt um 16 Uhr zurück. Die Fan-Choreo ist noch nicht im Kasten.'; info(x.opt[1], 'Er bleibt zwei Stunden länger. Gegen Bares und Kuchen.'); });
  e('if3_drehkreuz', function (x) { x.seit = 240; x.text = 'Die Besucherausweise der Crew gelten nur vier Stunden. Die sind gerade um. Das Drehkreuz lässt niemanden mehr durch.'; });
  e('al3_kaffeealle', function (x) { x.seit = 90; x.vorPause = false; x.zeitBis = H(12); x.text = 'Der Kaffee ist alle. Es ist noch nicht mal Mittag. Die Crew hat für vier Stunden Kaffee getrunken. In zwei Stunden.'; });
  e('al3_unwetter', function (x) { x.zeitBis = H(16); x.text = 'Der Wetterdienst warnt für den frühen Abend vor Sturm. Der Plan geht länger. Die Rückfahrt der Crew geht über die Autobahn.'; x.opt[1].risiko.gut.info = 'Alles im Kasten, bevor es losgeht. Heldenhaft.'; });
  // Nacht-Uhrzeiten bei Nacht-Sets: der Drehtag laeuft trotzdem tagsueber
  e('ff3k_zuschauer', function (x) { x.seit = 300; x.text = 'Die Zuschauer-Komparsen an der Strecke sollen jubeln. Sie stehen seit Stunden da. Die Hälfte schläft auf den Reifenstapeln.'; });
  e('bw3_morgengrauen', function (x) {
    x.titel = 'Zu hell fürs Feuerwerk'; x.text = 'Das Feuerwerk über dem Hof soll im Dunkeln knallen. Es ist aber taghell. Und der Pyrotechniker will heute noch nach Hause.';
    x.opt[0].t = 'Feuerwerk ans Ende legen'; info(x.opt[0], 'Umbau im Laufschritt. Es knallt in der Dämmerung.');
    x.opt[2].t = 'Einfach jetzt zünden'; x.opt[2].risiko.gut.info = 'Vor dunklen Gewitterwolken. Sieht teuer aus.'; x.opt[2].risiko.schlecht.info = 'Feuerwerk bei Tageslicht. Man sieht Rauch.';
    x.ignor.info = 'Das Feuerwerk verpufft am hellen Himmel.';
  });
  e('hr3_feuerwerk', function (x) { x.text = 'Das Feuerwerk über der Festwiese ist für die Dämmerung geplant. Frau Saga will es jetzt. Am helllichten Tag. „Man sieht es doch.“'; x.opt[2].risiko.gut.info = 'Man sieht nur grauen Rauch. Sie gibt nach: Es knallt in der Dämmerung.'; });
  // feste Uhrzeiten in Folgen und Texten -> relativ
  e('parkplatz', function (x) { x.ignor.info = 'Der Chef parkt den Van mit seinem Auto zu. Bis Feierabend.'; });
  e('ws_food', function (x) { x.ignor.info = 'Flake 300 klebt kurz vor Feierabend.'; });
  e('mv_nebel', function (x) { x.ignor.info = 'Nebel für den Rest des Tages.'; });
  e('dk_matsch', function (x) { x.ignor.info = 'Der Van steckt stundenlang fest.'; });
  e('ki_wohnwagen', function (x) { x.ignor.info = 'Die Meditation dauert noch eine Stunde.'; });
  e('se_crash', function (x) { x.ignor.info = 'Der Wagen qualmt stundenlang.'; });
  e('mv_gage', function (x) { x.text = 'Die geliehene Goldkette muss in zwei Stunden zurück zum Juwelier. Sie ist bereits leicht verbogen.'; });
  e('autokran', function (x) { x.text = 'Ein Autokran parkt direkt vor dem Firmenschild. Er bleibt drei Stunden. Der Fahrer macht Brotzeit.'; });
  e('ki_explosion', function (x) { x.text = 'Die Explosion ist erst in drei Stunden dran. Der Pyrotechniker ist jetzt schon nervös. Er hat „ein bisschen mehr“ eingepackt.'; });
  e('teigmaschine', function (x) { info(x.opt[1], 'Die Maschine macht Pause. Die Masse ruht.'); });
  e('einmal_take', function (x) { if (x.opt[0].risiko) x.opt[0].risiko.gut.info = 'Der Take war perfekt. Alle gönnen sich einen Kaffee.'; });
})();

// Geld in Ereignissen waechst mit der Auftragsgroesse (Imagefilm 1x, TV-Sendung ca. 3,5x, Kino bis 8x)
DS.EV_ZEIT = 1.35; // Zeitkosten in Ereignissen
// Kundenerwartung je Stufe: so viel Klappen ueber ★3 braucht eine Szene, bevor der Kunde zufriedener wird (mehrtaegige Drehs etwas milder)
DS.KUNDEN_ERWARTUNG = [0, 0.2, 0.4, 0.3, 0.5, 0.5];
DS.evFaktor = function (k) { return DS.clamp(Math.round(DS.honorar(k) / 8000 * 10) / 10, 1, 8); }; // TV-Sendung ca. 3,5x, Serie ca. 4,5x, Kino bis 8x

// Diva-Ereignisse: nur wenn eine ★5-Person gebucht ist; {name} wird durch ihren Namen ersetzt
DS.EVENTS = DS.EVENTS.concat([
  { id: 'dv_wohnwagen', diva: true, typ: 'skurril', an: 'regie', titel: 'Zu kleiner Wohnwagen', text: '{name} findet den Wohnwagen zu klein. Und zu beige. In einem kleineren Wohnwagen kann {name} „nicht kreativ sein“.',
    opt: [{ t: 'Größeren Wohnwagen mieten', geld: -400, info: '{name} zieht um. Mit drei Koffern und einer Palme.' },
      { t: 'Gut zureden', skill: 'regie', risiko: { p: 0.5, gut: { info: '{name} gibt nach. Vorerst.' }, schlecht: { zeit: 25, stimm: -4, info: '{name} schmollt eine halbe Stunde im zu kleinen Wohnwagen.' } } },
      { t: 'Einfach ohne {name} anfangen', qual: -1, stimm: 3, kunde: -3, info: 'Die Crew legt los. Die Szene wird schwächer, die Laune besser.' }],
    ignor: { zeit: 30, stimm: -5, info: '{name} kommt erst nach einer halben Stunde raus.' } },
  { id: 'dv_sonderwunsch', diva: true, typ: 'skurril', an: 'regie', titel: 'Sonderwunsch', text: '{name} will für die nächste Einstellung eine aufwendige Extra-Fahrt. „Sonst ist das nicht meine Kunst.“',
    opt: [{ t: 'Die Fahrt bauen', zeit: 35, qual: 1, info: 'Die Fahrt ist wunderschön. Und dauert.' },
      { t: 'Kompromiss: kurze Fahrt', zeit: 15, stimm: -2, info: 'Halbe Fahrt, halbe Kunst. {name} seufzt hörbar.' },
      { t: 'Nein sagen', stimm: -7, info: '{name} redet den Rest des Tages nur das Nötigste. Die Crew leidet mit.' }],
    ignor: { zeit: 15, stimm: -6, info: '{name} baut die Fahrt eigenmächtig. Halb.' } },
  { id: 'dv_nachverhandlung', diva: true, typ: 'real', an: 'regie', titel: 'Nachverhandlung', text: '{name} hat Gagen verglichen und will heute mehr Geld. Sofort. Sonst wird nicht weitergearbeitet.',
    opt: [{ t: 'Zahlen', geld: -500, stimm: -3, info: '{name} lächelt. Die anderen haben es gesehen.' },
      { t: 'Hart bleiben', skill: 'regie', risiko: { p: 0.5, gut: { info: '{name} gibt nach. Grummelnd.' }, schlecht: { zeit: 35, stimm: -5, info: '{name} streikt eine halbe Stunde im Auto.' } } },
      { t: 'Bonus bei 5 Klappen versprechen', kunde: -2, stimm: -1, info: '{name} ist besänftigt. Der Kunde hat zugehört und runzelt die Stirn.' }],
    ignor: { zeit: 40, stimm: -6, info: '{name} sitzt im Auto und telefoniert mit dem Agenten.' } },
  { id: 'dv_kritik', diva: true, typ: 'real', an: 'regie', titel: 'Ungefragte Kritik', text: '{name} erklärt der übrigen Crew, wie man richtig arbeitet. Laut. Vor allen. Auch dem Kunden.',
    opt: [{ t: 'Unter vier Augen bremsen', zeit: 10, info: '{name} ist pikiert, aber leiser.' },
      { t: '{name} öffentlich loben', stimm: -5, kunde: 2, info: '{name} strahlt. Die Crew nicht.' },
      { t: 'Laufen lassen', stimm: -9, info: 'Die Crew verdreht die Augen. Gemeinsam.' }],
    ignor: { stimm: -10, info: 'Die Crew redet beim Catering über nichts anderes.' } },
  { id: 'dv_presse', diva: true, typ: 'skurril', an: 'regie', titel: 'Interview für {name}', text: 'Ein Magazin will {name} interviewen. Jetzt. Am Set. {name} hat schon zugesagt.',
    opt: [{ t: 'Interview erlauben, 25 Minuten', zeit: 25, kunde: 4, info: 'Gute Presse für die Produktion. Der Kunde freut sich.' },
      { t: 'Auf nach Drehschluss verschieben', stimm: -3, info: '{name} ist beleidigt. Die Reporterin wartet am Catering.' },
      { t: 'Interview mit der ganzen Crew', zeit: 30, stimm: 5, info: 'Die Crew darf auch mal in die Kamera. {name} teilt ungern.' }],
    ignor: { zeit: 25, info: '{name} gibt das Interview trotzdem. Mitten im Umbau.' } },
  { id: 'dv_verschlafen', diva: true, typ: 'real', an: 'regie', titel: '{name} ist nicht da', text: '{name} hat „die Zeit vergessen“ und sitzt noch beim Frühstück im Hotel. Ohne {name} geht es nicht weiter.',
    opt: [{ t: 'Warten', zeit: 35, info: '{name} kommt. Gut gelaunt. Als Einzige.' },
      { t: 'Taxi schicken', geld: -150, zeit: 15, info: '{name} wird abgeholt. Mit Croissant.' },
      { t: 'Ohne {name} umstellen', zeit: 10, qual: -1, info: 'Die Szene geht weiter. Ohne den Star-Touch.' }],
    ignor: { zeit: 45, stimm: -4, info: 'Alle warten. {name} kommt mit Sonnenbrille.' } }
]);

// ---------- Laufende Firmenkosten pro Auftrag: Miete (je Stufe), Versicherung (3 % vom Honorar), Wartung (3 % vom Ausruestungswert) ----------
DS.MIETE = [300, 600, 1000, 2500, 3500, 6000];
DS.ausWertGesamt = function () { return DS.AUSRUESTUNG.reduce(function (s, a) { for (var i = 0; i < DS.aus(a.id); i++) s += a.stufen[i].preis; return s; }, 0); };
DS.firmenkosten = function (k) {
  if (DS.save && DS.save.schnell) return { miete: 0, versicherung: 0, wartung: 0, summe: 0 }; // Schnellspiel: nur der Dreh zaehlt
  var miete = DS.MIETE[DS.kundeStufe(k)] || 0, vers = Math.round(DS.honorar(k) * 0.03 / 10) * 10, wart = Math.round(DS.ausWertGesamt() * 0.03 / 10) * 10;
  return { miete: miete, versicherung: vers, wartung: wart, summe: miete + vers + wart };
};

// Tageszeit-Pruefung aller Meldungen (0.15.4): Anreise-Probleme nur kurz nach Drehbeginn, „seit einer Stunde“ erst nach einer Stunde usw.
(function () {
  var H = function (h, m) { return h * 60 + (m || 0); };
  function e(id, f) { var x = DS.evSuche(id); if (x) f(x); }
  e('stau', function (x) { x.frueh = 90; });
  e('parkplatz', function (x) { x.frueh = 60; });
  e('al3_umleitung', function (x) { x.frueh = 45; });
  e('dv_verschlafen', function (x) { x.frueh = 60; });
  e('if3_drehkreuz', function (x) { x.frueh = 300; }); // „gerade um“: zwischen 4 und 5 Std. Drehzeit
  e('mettigel', function (x) { x.vorPause = true; });
  e('catering_mitarbeiter', function (x) { x.vorPause = true; });
  e('yoga', function (x) { x.zeitVon = H(11, 30); x.zeitBis = H(14); });
  e('koch_dj', function (x) { x.zeitVon = H(11, 30); x.zeitBis = H(14); });
  e('sw', function (x) { x.seit = 60; });
  e('ws_jingle', function (x) { x.seit = 60; });
  e('dk_kuh', function (x) { x.seit = 60; });
  e('ki_wohnwagen', function (x) { x.seit = 40; });
  e('bn3_elsa', function (x) { x.seit = 40; });
  e('mx3_rave', function (x) { x.seit = 360; });
  e('dk_wetter', function (x) { x.zeitVon = H(16); });
  e('sh3_traktor', function (x) { x.zeitVon = H(16); });
  e('ki_explosion', function (x) { x.zeitBis = H(14); });
  e('ki2_komparsen', function (x) { x.zeitBis = H(13); });
  e('glanz', function (x) { x.text = 'Die Maske hat den Puder am anderen Set liegen lassen. Die Stirn des Chefs glänzt wie eine frisch polierte Bowlingkugel.'; });
  e('pf3_zug_frueh', function (x) { x.text = 'Szene: Der Zug fährt pünktlich ein. Der Zug fährt ein. Zehn Minuten zu früh. Die Kamera steht noch auf dem anderen Bahnsteig.'; });
  e('mx3_sonnenbrille', function (x) { x.titel = 'Sonnenbrille auf dem Dach'; x.text = 'Nemo trägt auf dem Dach seine schwarze Sonnenbrille. Er sieht nichts. Die Dachkante sieht er auch nicht.'; });
  e('al3_schluessel', function (x) { x.text = 'Der Schlüssel für den Technik-Van ist weg. Im Van liegen das Ersatzlicht und alle Akkus. Alle klopfen ihre Jackentaschen ab.'; });
  e('dk3_nebel', function (x) { x.opt[0].info = 'Gegen Mittag kommt die Sonne. Der Anschluss stimmt wieder.'; });
  e('kn3_buffet', function (x) { x.opt[0].info = 'Das Buffet ist voll. Die Crew hat keine Snacks mehr.'; });
  e('dv_wohnwagen', function (x) { x.opt[2].t = 'Ohne {name} weitermachen'; });
  e('zr_uhr', function (x) { x.opt[2].t = 'Warten, bis die Zeiger passen'; x.opt[2].info = 'Um 10:04 sieht die Uhr aus wie um 22:04. Bis dahin wartet die Crew.'; });
})();
// „Der Chef muss weg“ (Firmen): echte Uhrzeit statt fest „13 Uhr“
DS.chefwegFuer = (function (alt) {
  return function (k) {
    var ev = alt(k); if (k.chefGeht) return ev;
    var x = JSON.parse(JSON.stringify(ev)), bis = ((DS.starFenster && DS.starFenster(k)) || {}).bis || 780;
    x.text = x.text.replace(/Es ist \d+ Uhr\./, 'Es ist ' + DS.uhr(bis) + ' Uhr.'); return x;
  };
})(DS.chefwegFuer);

// Drinnen/draussen (0.16.0): Ereignisse, die ein Gebaeude brauchen, nur bei Sets mit Innenraeumen; andere draussen-tauglich formuliert
(function () {
  function e(id, f) { var x = DS.evSuche(id); if (x) f(x); }
  ['brummen', 'nebel', 'konfetti', 'nachbar_licht', 'gleiche_ecke'].forEach(function (id) { e(id, function (x) { x.drinnen = true; }); });
  e('kaffee', function (x) { x.text = 'Die Kaffeemaschine im Catering-Zelt klingt beim Mahlen wie ein startender Jet. Sie mahlt alle vier Minuten. Automatisch.'; });
  e('sponsor', function (x) { x.text = x.text.replace('steht vor der Tür', 'steht am Absperrband'); });
  e('ki_presse', function (x) { x.text = 'Paparazzi sitzen im Baum über der Kulisse. Ein Ast ist abgebrochen. Einer ist mitten in die Szene gefallen.'; x.opt.forEach(function (o) { if (o.info) o.info = o.info.replace('Dach geräumt', 'Baum geräumt'); }); });
})();


// ---------- Gallileo im Spassbad (0.16.1): Kaese-Ereignisse raus, eigene Spassbad-Ereignisse rein ----------
(function () {
  var weg = ['ks_keller', 'ks_harfe', 'ks3_unglaublich', 'ks3_loecher', 'ks3_echo', 'ks3_bruch', 'ks3_bruder', 'ks3_theke'];
  DS.EVENTS = DS.EVENTS.filter(function (e) { return weg.indexOf(e.id) < 0; });
  // laendliche Ereignisse der TV-Sendungen nur noch bei den Bauernhof-Sendungen
  ['dk_kuh', 'dk_echt', 'dk_matsch', 'dk_hahn', 'dk_gummi', 'dk_wetter', 'dk_trecker', 'dk2_gewitter', 'dk2_mueller', 'dk2_drohne', 'dk3_glocken', 'dk3_zecke',
    'dk3_schafe', 'dk3_vogel', 'dk3_dialekt', 'dk3_nebel', 'dk3_katze', 'dk3_landfrauen', 'dk3_funkloch'].forEach(function (id) { var e = DS.evSuche(id); if (e) e.kunde = ['sonnenhof']; });
})();


// Drehort je Auftrag (statt nur je Auftragsart): die Sets unterscheiden sich innerhalb einer Stufe
DS.ORTE = {
  knusper: 'Werbestudio, Halle 2', blubb: 'Kunstschnee-Winterwald', blechwolf: 'Industrieruine am Stadtrand', luna: 'TV-Studio mit Showtreppe',
  kartoffel: 'Hinterhof in der Stadt', bienen: 'Zahnpastafabrik Strahleweiß', kaese: 'Spaßbad „Rutschenparadies“', klinik: 'Krankenhaus-Kulisse',
  wg: 'Altbau-WG in Bottrop', kobra: 'Gesperrte Autobahn', sternen: 'Wüstenplanet im Steinbruch', western: 'Grünes Hügelland',
  amour: 'Casino-Kulisse mit Heliport', furios: 'Rennstrecke im Gewerbegebiet', matratze: 'Dächer der Kulissenstadt', zeitreise: 'Kleinstadt-Kulisse 1955',
  jurassic: 'Dschungel auf dem Parkplatz'
};

// Wendungen, die nur zu Firmenkunden passen (0.16.8)
(function () {
  DS.WENDUNGEN.forEach(function (w) {
    if (w.id === 'jubilaeum') w.art = ['imagefilm', 'werbespot'];
    if (w.id === 'praktikum') { w.titel = 'Schulklasse zu Besuch'; w.text = '30 Schulkinder schauen beim Dreh zu. Sie stellen Fragen. Viele Fragen. Der Kunde zahlt 10 % für die gute PR.'; }
  });
})();

// Kurzname des Stars fuer Legende und Hinweise je Auftrag (statt je Auftragsart, z. B. nicht „Bauer“ bei Gallileo)
DS.CHEF_KURZ = { kowalski: 'Dr. Kolben', kruemel: 'Haribär', pfennig: 'Dr. Weiche', frischfix: 'Frau Kirr', knusper: 'Kalle', blubb: 'Herr Sprudel',
  blechwolf: 'Zill', luna: 'Helene', kartoffel: 'Brot', sonnenhof: 'Hilde', bienen: 'Armin', kaese: 'Funda', tatort: 'Kalk', klinik: 'Dr. Schmalz', wg: 'Tobi',
  kobra: 'Ben Blech', sternen: 'Chad', western: 'Gandulf', amour: 'Roger', furios: 'Dom', matratze: 'Nemo', zeitreise: 'Marvin', jurassic: 'Dr. Grabbel' };
DS.chefKurz = function (k) { return DS.CHEF_KURZ[k.id] || DS.motivVon(k).chefKurz || 'Star'; };

// ---------- Gallileo wie ein echter Beitrag (0.16.17): Moderatorin Funda, Redakteurin, Experte; kein „Herr Fakt“, kein „Bodo“ ----------
(function () {
  var k = DS.KUNDEN.filter(function (x) { return x.id === 'kaese'; })[0];
  if (k) { k.marketing = 'Gallileo-Redakteurin'; k.darst = 'Physiker Dr. Gleitmann'; k.looks = { chef: 'moderatorin', darst: 'ma1' }; k.chefGeht = 'muss zur nächsten Moderation';
    k.brief = 'Wie schnell ist die längste Rutsche der Stadt? Moderatorin Funda Vanrutsch macht den Test – selbst! Die Redaktion will in jeder Szene eine Zahl, einen Vergleich in Fußballfeldern und „unglaublich“.'; }
  DS.STARZEIT.kaese = ['frei', 'frei']; // die Moderatorin ist den ganzen Tag dabei
  DS.EVENTS = DS.EVENTS.filter(function (e) { return !/^gl2?_/.test(e.id); });
  var G = function (o) { o.art = ['doku']; o.kunde = ['kaese']; return o; };
  DS.EVENTS = DS.EVENTS.concat([
    G({ id: 'gl_lichtschranke', typ: 'real', an: 'licht', titel: 'Rekord-Möwe', text: 'Die Lichtschranke an der Rutsche misst 142 km/h. Die Redakteurin jubelt schon. Es war eine Möwe.',
      opt: [{ t: 'Lichtschranke neu kalibrieren', skill: 'licht', zeit: 20, info: 'Jetzt misst sie Rutscher. Und keine Möwen mehr.' },
        { t: '142 km/h einfach senden', risiko: { p: 0.3, gut: { kunde: 8, info: 'Die Redakteurin: „Unglaublich!“ Niemand prüft nach.' }, schlecht: { kunde: -10, info: 'Ein Zuschauer schreibt: „Das war eine Möwe.“ Mit Standbild.' } } },
        { t: 'Mit der Stoppuhr messen', zeit: 10, qual: -1, info: 'Daumen drauf: ungefähr 41 km/h. Ungefähr.' }],
      ignor: { kunde: -6, qual: -1, info: 'Die Grafik zeigt eine Möwe in Rekordzeit.' } }),
    G({ id: 'gl_pfeife', typ: 'real', an: 'runner', titel: 'Nicht rennen!', text: 'Der Bademeister pfeift. Laufen am Beckenrand ist verboten. Auch für den Kamerawagen. Auch für Funda.',
      opt: [{ t: 'Kamerawagen im Schritttempo', zeit: 15, info: 'Die Fahrt dauert. Der Bademeister nickt zufrieden.' },
        { t: 'Den Pfiff in den Beitrag nehmen', stimm: 3, kunde: 2, zeit: 5, info: 'Funda: „Sicherheit geht vor – auch bei Gallileo!“ Die Redakteurin mag es.' },
        { t: 'Mit dem Bademeister verhandeln', skill: 'regie', risiko: { p: 0.4, gut: { info: 'Er drückt ein Auge zu. Genau eins.' }, schlecht: { zeit: 20, stimm: -4, info: 'Er liest die Badeordnung vor. Komplett. Mit Anhang.' } } }],
      ignor: { zeit: 20, stimm: -3, info: 'Es pfeift bei jedem Take. Der Ton weint.' } }),
    G({ id: 'gl_badekappe', typ: 'skurril', an: 'kamera', titel: 'Die Badekappe', text: 'Die Testrutscherin trägt die Badekappe mit Sendungslogo verkehrt herum. Im Bild steht jetzt „OƎLLILLAG“.',
      opt: [{ t: 'Kappe neu aufsetzen, nochmal', zeit: 12, info: 'Logo richtig rum. Die Frisur nicht mehr.' },
        { t: 'Bild in der Post spiegeln', geld: -120, info: 'Gespiegelt passt das Logo. Die Rutsche dreht jetzt links.' },
        { t: 'Dr. Gleitmann erklärt es als Test', kunde: -3, info: '„Spiegelschrift senkt den Wasserwiderstand.“ Unglaublich. Und falsch.' }],
      ignor: { kunde: -5, info: 'Die Sendung heißt ab jetzt „Oellillag“. Zumindest auf der Kappe.' } }),
    G({ id: 'gl_wasserdicht', typ: 'real', an: 'kamera', titel: 'Fast wasserdicht', text: 'Die Unterwasserkamera ist wasserdicht. Laut Verpackung. Laut Monitor nicht mehr.',
      opt: [{ t: 'Ersatzkamera mieten', geld: -400, zeit: 10, info: 'Die neue ist wirklich dicht. Und teuer.' },
        { t: 'Nur noch von oben filmen', qual: -1, info: 'Kein Unterwasserbild. Die Redakteurin vermisst die Blubberblasen.' },
        { t: 'Kamera in einen Gefrierbeutel', skill: 'kamera', risiko: { p: 0.5, gut: { info: 'Hält dicht. Sieht sogar ein bisschen nach Kunst aus.' }, schlecht: { geld: -300, info: 'Der Beutel hat ein Loch. Die Kamera jetzt auch.' } } }],
      ignor: { qual: -1, zeit: 15, info: 'Die Kamera blubbert. Dann nicht mehr.' } }),
    G({ id: 'gl_pommes', typ: 'skurril', an: 'runner', titel: 'Mittagsansturm', zeitVon: 690, zeitBis: 840, text: 'An der Pommesbude ist Mittagsansturm. Die Schlange steht quer durchs Bild. Mit Ketchup.',
      opt: [{ t: 'Pommes für alle Wartenden', geld: -150, info: 'Die Schlange ist weg. Satt und glücklich.' },
        { t: 'Schlange als Badeleben drehen', kunde: 2, qual: -1, info: 'Echt, laut, fettig. Funda zählt live die Pommes.' },
        { t: 'Warten, bis es ruhiger ist', zeit: 20, info: 'Nach 20 Minuten ist die Schlange kürzer. Der Hunger der Crew nicht.' }],
      ignor: { zeit: 15, stimm: -2, info: 'Ein Badegast ruft „Mayo!“ in jeden Take.' } }),
    G({ id: 'gl_rekord', typ: 'skurril', an: 'kunde', titel: 'Der Weltrekord', text: 'Die Redakteurin will einen Weltrekord im Beitrag: 50 Leute gleichzeitig auf der Rutsche. Der Bademeister will das nicht. Sehr deutlich.',
      opt: [{ t: 'Kompromiss: zehn Leute', zeit: 15, kunde: 3, info: 'Zehn Leute, ein Gekreische. Der Bademeister zählt nach.' },
        { t: 'Dr. Gleitmann rechnet es durch', risiko: { p: 0.5, gut: { kunde: 8, info: 'Er rechnet vor, wie schnell 50 Leute wären. Mit Grafik. Unglaublich.' }, schlecht: { zeit: 20, kunde: -2, info: 'Die Rechnung dauert. Und ergibt: „Bitte nicht.“' } } },
        { t: 'Nein, Sicherheit geht vor', kunde: -6, stimm: 2, info: 'Der Bademeister nickt anerkennend. Die Redakteurin schmollt im Schatten.' }],
      ignor: { kunde: -8, info: 'Die Redakteurin plant den Rekord eben selbst. Der Bademeister pfeift ab.' } }),
    G({ id: 'gl_quietschen', typ: 'real', an: 'ton', titel: 'Das Quietschen', text: 'Jeder Rutscher quietscht in der dritten Kurve. Laut. Wie ein Gummientchen in Not.',
      opt: [{ t: 'Mehr Wasser auf die Rutsche', zeit: 15, info: 'Mit mehr Wasser gleiten alle leise. Und schneller.' },
        { t: 'Ton später ersetzen', geld: -200, info: 'Das Tonstudio legt Rauschen drüber. Klingt nach Meer.' },
        { t: 'Dr. Gleitmann erklärt die Reibung', kunde: 2, zeit: 10, info: '„Das Quietschen ist Reibung. Reibung bremst.“ Perfekt für den Beitrag.' }],
      ignor: { qual: -1, info: 'Der ganze Beitrag quietscht.' } }),
    G({ id: 'gl_sonnencreme', typ: 'real', an: 'licht', titel: 'Alles glänzt', text: 'Alle Badegäste glänzen von Sonnencreme. Im Gegenlicht sieht das Becken aus wie eine Discokugel.',
      opt: [{ t: 'Licht abschatten', skill: 'licht', zeit: 15, info: 'Großer Schirm, weiches Licht. Kein Glanz mehr.' },
        { t: 'Puder für alle im Bild', geld: -100, zeit: 10, info: 'Die Maske pudert 30 Badegäste. Einer niest.' },
        { t: 'Glanz als Sommer-Look', kunde: -2, info: 'Die Redakteurin nennt es „unglaublich sommerlich“. Gemeint ist: zu hell.' }],
      ignor: { qual: -1, info: 'Das Becken blendet. Die Zuschauer setzen Sonnenbrillen auf.' } }),
    G({ id: 'gl_arschbombe', typ: 'skurril', an: 'regie', titel: 'Arschbomben-Alarm', text: 'Eine Schulklasse veranstaltet einen Arschbomben-Wettbewerb. Mitten im Messbecken. Die Wellen fälschen jede Messung.',
      opt: [{ t: 'Klasse als Testpersonen einbauen', zeit: 15, stimm: 4, info: 'Zwölf Kinder, eine Welle. Der beste Take des Tages.' },
        { t: 'Bademeister pfeift ab', zeit: 5, kunde: -2, info: 'Stille im Becken. Zwölf enttäuschte Gesichter.' },
        { t: 'Arschbomben statt Rutsche messen', skill: 'regie', risiko: { p: 0.4, gut: { kunde: 6, info: 'Neue Rubrik: „Wie groß ist die Welle?“ Die Redakteurin ist entzückt.' }, schlecht: { zeit: 20, info: 'Die Messung dauert. Die Klasse will jeder dreimal.' } } }],
      ignor: { zeit: 20, kunde: -4, info: 'Die Lichtschranke misst nur noch Wellen.' } }),
    G({ id: 'gl_zahl', typ: 'real', an: 'kunde', titel: 'Keine Zahl', text: 'Die Redaktion braucht für jede Szene eine Zahl. Bei der Pommesbude fällt niemandem eine ein. Die Redakteurin ist verzweifelt.',
      opt: [{ t: 'Pommes zählen lassen', zeit: 15, info: '4.382 Pommes am Tag. Ungefähr. Die Redakteurin strahlt.' },
        { t: 'Eine Zahl schätzen', risiko: { p: 0.5, gut: { kunde: 5, info: '„Eine Million Liter Ketchup im Jahr!“ Unglaublich. Niemand prüft nach.' }, schlecht: { kunde: -8, info: 'Der Pommesbudenbesitzer widerspricht. Im Bild.' } } },
        { t: 'Grafik-Team anrufen', geld: -150, info: 'Das Grafik-Team liefert eine Zahl. Und eine Rechnung.' }],
      ignor: { kunde: -5, info: 'Die Szene hat keine Zahl. Die Redakteurin spricht den ganzen Tag darüber.' } }),
    G({ id: 'gl_drehkreuz', typ: 'real', an: 'runner', titel: 'Das Drehkreuz', frueh: 60, text: 'Das Drehkreuz an der Kasse lässt die Crew nicht rein. Es will Eintritt. Pro Person. Pro Koffer.',
      opt: [{ t: 'Eintritt zahlen', geld: -120, info: 'Alle drin. Mit Quittung und Gratis-Schwimmnudel.' },
        { t: 'Koffer über den Zaun heben', zeit: 15, stimm: -2, info: 'Die Crew hebt. Der Rücken des Beleuchters protestiert.' },
        { t: 'Den Bademeister holen', zeit: 10, info: 'Er hat den Schlüssel. Und Zeit. Sehr viel Zeit.' }],
      ignor: { zeit: 25, info: 'Die halbe Crew steht vor dem Drehkreuz und zählt Kleingeld.' } }),
    G({ id: 'gl_wellenbad', typ: 'skurril', an: 'ton', titel: 'Achtung, Wellen!', text: 'Alle 30 Minuten startet das Wellenbad. Mit Gong und Durchsage: „Achtung, Wellen!“ Laut. Über das ganze Bad.',
      opt: [{ t: 'Takes zwischen die Wellen legen', zeit: 15, info: 'Die Crew dreht im 30-Minuten-Takt. Alle zählen mit.' },
        { t: 'Spende für den Förderverein', geld: -150, info: 'Die Durchsage bleibt heute aus. Für 150 Euro.' },
        { t: 'Gong als Startsignal nutzen', kunde: 2, qual: -1, info: 'Gong, Rutschen, Messen. Klingt nach Wissenschaft.' }],
      ignor: { zeit: 15, qual: -1, info: '„Achtung, Wellen!“ ist jetzt in jedem dritten Take.' } }),
    G({ id: 'gl2_fussballfeld', typ: 'skurril', an: 'kunde', titel: 'Wie viele Fußballfelder?', text: 'Die Redakteurin will die Rutsche in Fußballfeldern ausdrücken. Sie ist 0,8 Fußballfelder lang. Das klingt ihr zu klein.',
      opt: [{ t: '„So lang wie 47 Badehandtücher“', kunde: 4, info: 'Funda sagt es mit großen Augen. Die Redakteurin ist glücklich.' },
        { t: 'Handtücher wirklich auslegen', zeit: 20, kunde: 7, info: 'Die Crew legt 47 Handtücher aus. Von oben sieht es großartig aus.' },
        { t: 'Bei 0,8 Fußballfeldern bleiben', kunde: -4, info: 'Die Redakteurin seufzt. „Das teilt keiner.“' }],
      ignor: { kunde: -5, info: 'Die Redakteurin rechnet den ganzen Tag laut in Fußballfeldern.' } }),
    G({ id: 'gl2_sprecher', typ: 'skurril', an: 'ton', titel: 'Die Off-Stimme', text: 'Der Off-Sprecher ist live zugeschaltet und kommentiert alles mit tiefer Stimme. Auch die Pause. „Hier ... isst der Beleuchter ... ein Brötchen.“',
      opt: [{ t: 'Leitung kappen', stimm: -2, info: 'Stille. Die Crew vermisst ihn ein bisschen.' },
        { t: 'Ihn mitkommentieren lassen', zeit: 10, stimm: 5, info: '„Und jetzt ... dreht sie ... die Kamera.“ Die Crew lacht Tränen.' },
        { t: 'Seine Sätze gleich mitschneiden', skill: 'ton', risiko: { p: 0.5, gut: { kunde: 5, info: 'Der Text ist fertig, bevor gedreht ist. Die Redakteurin ist begeistert.' }, schlecht: { zeit: 15, info: 'Im Mitschnitt hört man vor allem das Brötchen.' } } }],
      ignor: { zeit: 10, stimm: -3, info: '„Hier ... ignoriert man ... den Sprecher.“' } }),
    G({ id: 'gl2_selbstversuch', typ: 'skurril', an: 'darst', titel: 'Der Selbstversuch', text: 'Funda will für den Beitrag 100 Mal hintereinander rutschen. „Wir machen den Test!“ Nach dem 12. Mal ist sie grün im Gesicht.',
      opt: [{ t: 'Bei 12 abbrechen und hochrechnen', kunde: 2, info: '„Hochgerechnet: unglaublich!“ Funda legt sich kurz in den Schatten.' },
        { t: 'Testrutscher übernehmen', zeit: 25, stimm: -3, info: 'Drei Testrutscher schaffen zusammen 100. Sie reden danach nur noch in Kurven.' },
        { t: 'Zeitraffer aus 12 Fahrten', geld: -150, qual: 1, info: 'Im Schnitt sind es 100 Fahrten. Niemand merkt die Wiederholung.' }],
      ignor: { zeit: 20, kunde: -4, info: 'Funda muss sich hinlegen. Eine halbe Stunde.' } }),
    G({ id: 'gl2_melone', typ: 'skurril', an: 'kamera', titel: 'Melone auf der Rutsche', text: 'Für den Vergleich schickt Dr. Gleitmann eine Wassermelone die Rutsche hinunter. Sie ist schneller als jeder Mensch. Und landet nicht im Becken.',
      opt: [{ t: 'Zeitlupe vom Aufprall', skill: 'kamera', risiko: { p: 0.6, gut: { kunde: 7, info: 'Die beste Zeitlupe der Staffel. Funda flüstert „unglaublich“.' }, schlecht: { zeit: 20, info: 'Die Melone trifft die Kamera. Reinigung.' } } },
        { t: 'Melone im Netz sichern', zeit: 15, info: 'Gebremst, sicher, langweilig.' },
        { t: 'Funda fängt die Melone', stimm: 4, kunde: -2, info: 'Funda fängt sie. Funda ist jetzt rosa.' }],
      ignor: { zeit: 15, stimm: -2, info: 'Melonenstücke im ganzen Becken. Der Bademeister pfeift empört.' } }),
    G({ id: 'gl2_thermometer', typ: 'real', an: 'licht', titel: 'Wie warm ist das Wasser?', text: 'Die Redaktion will die Wassertemperatur „live und unglaublich“. Das Thermometer zeigt 24 Grad. Die Redakteurin hätte gern 30.',
      opt: [{ t: 'In der Sonne messen', zeit: 10, kunde: 4, info: 'Nach zehn Minuten in der Sonne: 31 Grad. Fast ehrlich.' },
        { t: 'Ehrlich 24 Grad zeigen', kunde: -3, stimm: 2, info: 'Dr. Gleitmann nickt. „Wissenschaft ist kein Wellnessbad.“' },
        { t: 'Grafik mit Flammen dazu', geld: -120, kunde: 3, info: 'Das Wasser sieht jetzt kochend aus. Die Redakteurin strahlt.' }],
      ignor: { kunde: -4, info: 'Jemand hält das Thermometer in seinen Kaffee.' } }),
    G({ id: 'gl2_animation', typ: 'skurril', an: 'regie', titel: 'Die 3D-Animation', text: 'Die Grafikabteilung hat die Rutsche schon animiert. In der Animation hat sie einen Looping. Die echte Rutsche hat keinen.',
      opt: [{ t: 'Animation zurückschicken', zeit: 15, geld: -100, info: 'Neue Animation, ohne Looping. Die Redakteurin ist traurig.' },
        { t: 'Der Bademeister stellt es klar', kunde: -2, stimm: 3, info: '„Looping? Nicht in meinem Bad.“ Bester O-Ton der Folge.' },
        { t: 'Looping einfach drinlassen', risiko: { p: 0.4, gut: { kunde: 6, info: 'Die Zuschauer lieben den Looping. Das Bad bekommt Anfragen.' }, schlecht: { kunde: -9, info: 'Das Spaßbad beschwert sich: „Wir haben keinen Looping!“' } } }],
      ignor: { kunde: -5, info: 'Im Beitrag hat die Rutsche jetzt einen Looping. Das Bad schreibt einen Brief.' } }),
    G({ id: 'gl2_kinder', typ: 'skurril', an: 'runner', titel: 'Die Besserwisser', text: 'Eine Gruppe Kinder hat die Rutsche selbst gemessen. Mit Stoppuhr und Handy. Ihr Ergebnis: 44 km/h. Dr. Gleitmann hat 42.',
      opt: [{ t: 'Kinder ins Bild holen', zeit: 15, stimm: 4, kunde: 3, info: '„Die Kinder hatten recht.“ Dr. Gleitmann sagt es tapfer in die Kamera.' },
        { t: 'Nachmessen, wer recht hat', zeit: 25, info: 'Es sind 43 km/h. Alle haben ein bisschen recht.' },
        { t: 'Ignorieren, 42 steht fest', kunde: -2, info: 'Die Kinder buhen. Laut.' }],
      ignor: { zeit: 10, kunde: -3, info: 'Die Kinder rufen „44!“ in jeden Take.' } }),
    G({ id: 'gl2_titel', typ: 'skurril', an: 'kunde', titel: 'Der Beitragstitel', text: 'Die Redakteurin braucht einen Titel für den Beitrag. Ihre Vorschläge: „Rutsch-Wissen XXL“, „Die Physik der Pommes“ und „Unglaublich nass“.',
      opt: [{ t: '„Unglaublich nass“ nehmen', kunde: 4, info: 'Die Redakteurin freut sich so sehr, dass sie es dreimal sagt.' },
        { t: 'Crew darf abstimmen', zeit: 10, stimm: 5, info: 'Gewonnen hat: „Funda rutscht.“ Funda ist geschmeichelt.' },
        { t: 'Der Chefredaktion überlassen', kunde: -2, info: 'Die Chefredaktion nimmt: „Rutsch-Wissen XXL“. Niemand ist glücklich.' }],
      ignor: { kunde: -3, info: 'Die Redakteurin fragt jeden nach einem Titel. Auch Badegäste.' } }),
    G({ id: 'gl2_schwimmnudel', typ: 'skurril', an: 'licht', titel: 'Experiment Schwimmnudel', text: 'Dr. Gleitmann will zeigen, wie viele Schwimmnudeln einen Menschen tragen. Er hat 200 bestellt. Es sind 200 gekommen. In Pink.',
      opt: [{ t: 'Das Experiment drehen', zeit: 25, kunde: 6, info: 'Es sind 37 Nudeln. Funda schwimmt auf einer pinken Insel. Unglaublich.' },
        { t: 'Nudeln als Deko im Hintergrund', qual: 1, stimm: 2, info: 'Das Becken sieht jetzt aus wie ein Bonbonglas. Schön.' },
        { t: 'Nudeln zurückschicken', geld: -80, kunde: -3, info: 'Die Rücksendung kostet. Dr. Gleitmann sieht den Nudeln traurig nach.' }],
      ignor: { zeit: 10, info: 'Die Schwimmnudeln treiben in jedes Bild.' } }),
    G({ id: 'gl2_erstes', typ: 'skurril', an: 'kamera', titel: 'Das erste Kamerateam', text: 'Funda will sagen: „Wir sind das erste Kamerateam, das beim Rutschentest mitrutschen darf!“ Dafür muss die Kamera durch die Rutsche. Mit Kameramann.',
      opt: [{ t: 'Kamera mit Kameramann rutschen lassen', skill: 'kamera', risiko: { p: 0.5, gut: { kunde: 8, qual: 1, info: 'Wackelig, nass, großartig. „Das erste Kamerateam!“ Funda sagt es dreimal.' }, schlecht: { zeit: 25, geld: -200, info: 'Kameramann und Kamera kommen getrennt unten an. Beide nass.' } } },
        { t: 'Mini-Kamera allein rutschen lassen', geld: -150, kunde: 4, info: 'Die Mini-Kamera rutscht. Das Bild dreht sich. Die Redakteurin nennt es „unglaublich authentisch“.' },
        { t: '„Das erste Team, das zuschaut“', kunde: -3, info: 'Funda sagt den Satz trotzdem. Er klingt nicht mehr so stolz.' }],
      ignor: { kunde: -5, info: 'Ein anderes Team war schneller. Die Redaktion erfährt es aus dem Internet.' } }),
    G({ id: 'gl2_funda', typ: 'skurril', an: 'darst', titel: 'Funda rutscht', text: 'Funda steht oben auf dem Turm. Für den Selbstversuch will sie mit dem Mikro in der Hand rutschen. Und dabei moderieren.',
      opt: [{ t: 'Wasserdichtes Mikro besorgen', geld: -180, zeit: 10, kunde: 4, info: 'Funda rutscht und moderiert. „Unglaublich ... schnell ... aaah!“ Perfekt.' },
        { t: 'Einfach los, Ton später', skill: 'ton', risiko: { p: 0.5, gut: { kunde: 7, info: 'Ihr Jubeln klingt sogar unter Wasser gut. Die Szene des Jahres.' }, schlecht: { zeit: 20, qual: -1, info: 'Das Mikro ist im Becken. Funda auch. Nochmal von oben.' } } },
        { t: 'Moderation erst unten im Becken', zeit: 5, kunde: -2, info: 'Sie rutscht stumm und sagt unten: „Das war ... unglaublich.“ Etwas zahm.' }],
      ignor: { zeit: 15, kunde: -4, info: 'Funda wartet oben auf dem Turm. Mit Mikro. Sehr lange.' } }),
    G({ id: 'gl2_doppelt', typ: 'skurril', an: 'kunde', titel: 'Wir haben es getestet', text: 'Die Redaktion will jede Aussage „getestet“ haben. Auch „Wasser ist nass“. Die Redakteurin möchte das jetzt filmen.',
      opt: [{ t: 'Kurz drehen, Funda testet', zeit: 5, kunde: 3, info: '„Wir haben es getestet: Wasser ist nass.“ Funda bleibt todernst.' },
        { t: 'Als Gag ans Ende des Beitrags', zeit: 10, stimm: 4, kunde: 2, info: 'Die Crew lacht beim Dreh. Das hört man. Es ist gut so.' },
        { t: 'Höflich ablehnen', kunde: -4, info: 'Die Redakteurin testet heimlich. Ohne Kamera. Sie ist enttäuscht.' }],
      ignor: { kunde: -4, zeit: 10, info: 'Die Redakteurin lässt jetzt alles testen. Auch, ob Pommes warm sind.' } })
  ]);
})();

// ---------- Die Sendung mit der Kuh (0.17.0): Sachgeschichte in der Zahnpastafabrik ----------
(function () {
  var G = function (o) { o.art = ['doku']; o.kunde = ['bienen']; return o; };
  DS.EVENTS = DS.EVENTS.concat([
    G({ id: 'kh_englisch', typ: 'skurril', an: 'ton', titel: 'Das war Englisch', text: 'Für die Sprachen-Ansage soll der Werksleiter den Titel auf Englisch sagen. Er kann nur Schwäbisch. Und das sehr gut.',
      opt: [{ t: '„Das war Schwäbisch!“', kunde: 5, info: 'Die Redakteurin lacht Tränen. So kommt es in die Sendung.' },
        { t: 'Ein Kind aus der Kantine fragen', zeit: 15, info: 'Das Kind sagt es perfekt. Und will ein Autogramm von der Kuh.' },
        { t: 'Armin spricht es ein', skill: 'ton', risiko: { p: 0.5, gut: { info: 'Klingt wie immer. Sicher ist sicher.' }, schlecht: { zeit: 15, info: 'Armins Englisch klingt nach Sauerland. Dritter Versuch.' } } }],
      ignor: { kunde: -4, info: 'Die Ansage fehlt. Die Redakteurin vermisst die Sprachen.' } }),
    G({ id: 'kh_klingtkomisch', typ: 'skurril', an: 'kunde', titel: 'Klingt komisch', text: 'Die Redakteurin will „Klingt komisch, ist aber so“ dreimal in der Sachgeschichte. Armin findet: Einmal reicht. Und nur, wenn es wirklich komisch klingt.',
      opt: [{ t: 'Dreimal, an passenden Stellen', zeit: 15, kunde: 6, info: 'Bei den Streifen klingt es wirklich komisch. Die Redakteurin ist glücklich.' },
        { t: 'Einmal, dafür perfekt', stimm: 3, kunde: -2, info: 'Armin sagt es mit Augenzwinkern. Die Crew applaudiert leise.' },
        { t: 'Die Kuh hält ein Schild hoch', kunde: 3, qual: -1, info: 'Ein Schild mit dem Satz. Die Kuh hält es verkehrt herum.' }],
      ignor: { kunde: -5, info: 'Die Redakteurin sagt den Satz jetzt selbst. Hinter der Kamera. Laut.' } }),
    G({ id: 'kh_geheimnis', typ: 'real', an: 'regie', titel: 'Betriebsgeheimnis', text: 'Der Werksleiter stoppt die Kamera: Wie die Streifen in die Tube kommen, ist Betriebsgeheimnis. Genau das ist aber die Sachgeschichte.',
      opt: [{ t: 'Mit Trickfilm erklären', geld: -250, info: 'Ein Zeichentrick zeigt die Streifen-Düse. Klingt komisch, ist aber so.' },
        { t: 'Werksleiter überzeugen', skill: 'regie', risiko: { p: 0.5, gut: { kunde: 6, info: 'Er erlaubt es. „Aber nur für die Kinder.“ Bestes Bild der Folge.' }, schlecht: { zeit: 25, kunde: -3, info: 'Er holt die Rechtsabteilung. Am Telefon. Lange.' } } },
        { t: 'Nur die Maschine von außen', qual: -1, info: 'Man sieht eine Maschine. Was drin passiert, bleibt ein Rätsel.' }],
      ignor: { zeit: 20, kunde: -5, info: 'Die Kamera steht still, bis jemand eine Lösung hat.' } }),
    G({ id: 'kh_kostuem', typ: 'real', an: 'darst', titel: 'Heiß im Kuh-Kostüm', text: 'In der Fabrikhalle ist es warm. Im Kuh-Kostüm ist es sehr warm. Die Kuh winkt schon nicht mehr. Sie wedelt nur noch matt.',
      opt: [{ t: 'Pause mit Ventilator', zeit: 15, stimm: 3, info: 'Die Kuh sitzt vor dem Ventilator. Die Ohren flattern.' },
        { t: 'Zweite Person ins Kostüm', geld: -150, info: 'Ein Praktikant übernimmt. Die Kuh ist jetzt etwas kleiner.' },
        { t: 'Weiterwinken, nur kurz', risiko: { p: 0.4, gut: { info: 'Die Kuh hält durch. Ein Held mit Hörnern.' }, schlecht: { zeit: 25, stimm: -5, info: 'Die Kuh muss sich hinlegen. Mitten im Bild.' } } }],
      ignor: { zeit: 20, stimm: -4, info: 'Die Kuh setzt sich auf eine Palette und streikt.' } }),
    G({ id: 'kh_haarnetz', typ: 'skurril', an: 'runner', titel: 'Haarnetz-Pflicht', text: 'In der Produktion herrscht Haarnetz-Pflicht. Für alle. Auch für die Kuh. Das Haarnetz passt nicht über die Hörner.',
      opt: [{ t: 'Zwei Haarnetze kombinieren', zeit: 10, kunde: 3, info: 'Die Kuh trägt jetzt einen Turban aus Haarnetzen. Sehr hygienisch.' },
        { t: 'Hörner abnehmen', kunde: -3, info: 'Eine Kuh ohne Hörner. Die Kinder werden Fragen haben.' },
        { t: 'Kuh wartet draußen', zeit: 5, qual: -1, info: 'Die Kuh winkt durch die Glasscheibe. Es wirkt ein bisschen traurig.' }],
      ignor: { zeit: 20, info: 'Die Hygiene-Beauftragte sperrt die Halle, bis alle ein Netz tragen.' } }),
    G({ id: 'kh_tube', typ: 'skurril', an: 'licht', titel: 'Die Tube platzt', text: 'Eine Testtube platzt unter der Presse. Rot-weiß-blaue Streifen kleben jetzt an der Lampe. Und an Armin.',
      opt: [{ t: 'Alles putzen, nochmal', zeit: 20, info: 'Sauber. Die Lampe riecht jetzt nach Minze.' },
        { t: 'Armin erklärt den Unfall', kunde: 5, qual: 1, info: '„So sieht das aus, wenn zu viel Druck drauf ist.“ Perfekte Sachgeschichte.' },
        { t: 'Neue Lampe vom Verleih', geld: -180, info: 'Neue Lampe, frisches Licht. Die alte bleibt minzig.' }],
      ignor: { qual: -1, info: 'Im Bild ist alles leicht gestreift. Auch das Licht.' } }),
    G({ id: 'kh_laerm', typ: 'real', an: 'ton', titel: 'Laute Abfüllung', text: 'Die Abfüllmaschine macht 90 Dezibel. Armin erklärt gerade das Wichtigste. Man sieht nur seinen Mund.',
      opt: [{ t: 'Maschine kurz anhalten', skill: 'ton', zeit: 15, info: 'Stille. Armin erklärt. Die Produktion steht. Der Werksleiter schaut auf die Uhr.' },
        { t: 'Text später einsprechen', geld: -150, info: 'Armin spricht im Studio nach. Klingt wie immer.' },
        { t: 'Mit Untertitel senden', kunde: -3, info: 'Für eine Kindersendung mit viel Text. Die Redakteurin seufzt.' }],
      ignor: { qual: -1, info: 'Im Beitrag hört man vor allem die Maschine.' } }),
    G({ id: 'kh_warum', typ: 'skurril', an: 'chef', titel: 'Warum?', text: 'Ein Kind aus der Werksführung fragt Armin: „Warum?“ Er erklärt. „Warum?“ Er erklärt. „Warum?“ Das geht seit zehn Minuten so.',
      opt: [{ t: 'Das Kind in den Beitrag holen', zeit: 15, kunde: 6, info: 'Die Warum-Fragen werden der rote Faden. Die Redakteurin liebt es.' },
        { t: 'Armin beantwortet alles', zeit: 25, stimm: 3, info: 'Nach 14 Warums kommt Armin bei der Erdkruste an. Das Kind ist zufrieden.' },
        { t: 'Die Kuh lenkt ab', kunde: -1, info: 'Die Kuh winkt. Das Kind fragt: „Warum?“' }],
      ignor: { zeit: 15, info: '„Warum?“ ist jetzt in jedem Take.' } }),
    G({ id: 'kh_minze', typ: 'real', an: 'kamera', titel: 'Minze in der Luft', text: 'Im Mischraum riecht es so stark nach Minze, dass allen die Augen tränen. Der Kameramann sieht nur noch verschwommen.',
      opt: [{ t: 'Lüften und Pause', zeit: 15, info: 'Frische Luft. Die Augen trocknen. Der Raum riecht weiter.' },
        { t: 'Mit Schutzbrille weiterdrehen', geld: -80, info: 'Die Crew sieht aus wie im Labor. Passt sogar.' },
        { t: 'Weiterdrehen, tapfer', skill: 'kamera', risiko: { p: 0.5, gut: { info: 'Der Kameramann dreht nach Gefühl. Scharf.' }, schlecht: { qual: -1, info: 'Alles unscharf. Wie durch Tränen. Weil durch Tränen.' } } }],
      ignor: { zeit: 10, stimm: -3, info: 'Die ganze Crew weint. Vor Minze.' } }),
    G({ id: 'kh_elefant', typ: 'skurril', an: 'kunde', titel: 'Der kleine blaue Esel', text: 'Der kleine blaue Esel aus dem Vorspann soll auch in die Fabrik. Sein Kostüm ist in der Reinigung. Die Redakteurin besteht trotzdem darauf.',
      opt: [{ t: 'Esel per Trickfilm einbauen', geld: -200, kunde: 5, info: 'Der Esel winkt digital neben der Kuh. Sieht aus wie immer.' },
        { t: 'Kostüm aus der Reinigung holen', zeit: 30, kunde: 4, info: 'Der Esel ist da. Noch etwas feucht. Und gebügelt.' },
        { t: 'Nur die Kuh, ehrlich', kunde: -4, info: 'Die Redakteurin vermisst den Esel. Die Kinder vermutlich auch.' }],
      ignor: { kunde: -5, info: 'Die Redakteurin malt einen Esel auf einen Karton. Er ist im Bild.' } }),
    G({ id: 'kh_streifen', typ: 'skurril', an: 'licht', titel: 'Falsche Streifen', text: 'Ausgerechnet heute läuft eine Sorte ohne Streifen. Weiß. Komplett weiß. Die Sachgeschichte heißt aber „Streifen in der Zahnpasta“.',
      opt: [{ t: 'Auf die Streifen-Charge warten', zeit: 30, info: 'Um zwei Uhr kommen die Streifen. Endlich.' },
        { t: 'Ganz ehrlich erklären', kunde: 3, stimm: 2, info: 'Armin: „Heute ohne Streifen. Klingt komisch, ist aber so.“ Passt perfekt.' },
        { t: 'Streifen mit Lebensmittelfarbe', risiko: { p: 0.4, gut: { info: 'Sieht echt aus. Fast echter als echt.' }, schlecht: { kunde: -8, info: 'Der Werksleiter sieht es und ist entsetzt. Mit Recht.' } } }],
      ignor: { qual: -1, info: 'Die Sachgeschichte über Streifen zeigt keine Streifen.' } }),
    G({ id: 'kh_jingle', typ: 'skurril', an: 'regie', titel: 'Der Ohrwurm', text: 'Die Titelmelodie läuft zum Testen über die Hallenlautsprecher. Seitdem summt die ganze Fabrik mit. Auch beim Take.',
      opt: [{ t: 'Lautsprecher aus', zeit: 5, stimm: -2, info: 'Stille. Innerlich summen alle weiter.' },
        { t: 'Summende Fabrik filmen', kunde: 5, zeit: 10, info: 'Die Arbeiter summen am Band. Der schönste Moment der Folge.' },
        { t: 'Ohrstöpsel für alle', geld: -60, info: 'Endlich Ruhe. Bis zur Pause.' }],
      ignor: { zeit: 10, info: 'In jedem Take summt jemand. Meistens der Ton.' } })
  ]);
})();

// ---------- Gallileo: 12 weitere Ereignisse gegen Wiederholungen (0.17.2) ----------
(function () {
  var G = function (o) { o.art = ['doku']; o.kunde = ['kaese']; return o; };
  DS.EVENTS = DS.EVENTS.concat([
    G({ id: 'gl3_zeitlupe', typ: 'real', an: 'kamera', titel: '1000 Bilder pro Sekunde', text: 'Die Zeitlupenkamera filmt mit 1000 Bildern pro Sekunde. Dafür braucht sie dreimal so viel Licht. Die Sonne ist gerade hinter einer Wolke.',
      opt: [{ t: 'Auf die Sonne warten', zeit: 20, info: 'Die Wolke zieht weiter. Jeder Tropfen glitzert einzeln.' },
        { t: 'Zwei Lampen dazustellen', skill: 'licht', zeit: 10, info: 'Hell genug. Funda blinzelt in der Zeitlupe sehr langsam.' },
        { t: 'Mit normaler Kamera drehen', qual: -1, kunde: -2, info: 'Keine Superzeitlupe. Die Redakteurin vermisst die Tropfen.' }],
      ignor: { qual: -1, info: 'Die Zeitlupe ist so dunkel, dass man nur Umrisse sieht.' } }),
    G({ id: 'gl3_superlativ', typ: 'skurril', an: 'kunde', titel: 'Die längste? Die schnellste!', text: 'Die Rutsche ist nicht die längste der Stadt. Die im Nachbarort ist länger. Die Redakteurin will trotzdem einen Superlativ.',
      opt: [{ t: '„Die schnellste im Umkreis“', kunde: 5, info: 'Stimmt sogar – im Umkreis von 800 Metern.' },
        { t: '„Die bunteste der Stadt“', kunde: 2, stimm: 2, info: 'Unbestreitbar. Niemand hat die anderen gezählt.' },
        { t: 'Ehrlich bleiben', kunde: -4, info: 'Funda sagt „eine ziemlich lange Rutsche“. Die Redakteurin seufzt.' }],
      ignor: { kunde: -5, info: 'Im Beitrag ist sie jetzt die längste Rutsche Europas. Der Nachbarort schreibt.' } }),
    G({ id: 'gl3_fakecheck', typ: 'real', an: 'regie', titel: 'Der Fake-Check', text: 'Für den Fake-Check soll Funda testen, ob man mit Sonnencreme schneller rutscht. Das Bad hat Sonnencreme auf der Rutsche streng verboten.',
      opt: [{ t: 'Mit Erlaubnis auf der Testbahn', zeit: 20, kunde: 5, info: 'Der Bademeister sperrt eine Bahn. Ergebnis: 3 km/h schneller. Unglaublich.' },
        { t: 'Dr. Gleitmann rechnet es nur aus', kunde: 2, info: 'Eine Formel auf der Tafel. Kein Test, aber eine Zahl.' },
        { t: 'Heimlich testen', risiko: { p: 0.3, gut: { kunde: 7, info: 'Niemand merkt es. Spektakuläre Fahrt.' }, schlecht: { kunde: -8, zeit: 20, info: 'Der Bademeister merkt es sofort. Die Rutsche muss geputzt werden.' } } }],
      ignor: { kunde: -4, info: 'Der Fake-Check bleibt ungeprüft. Die Redaktion ist enttäuscht.' } }),
    G({ id: 'gl3_zuschauerfrage', typ: 'skurril', an: 'darst', titel: 'Die Zuschauerfrage', text: 'Ein Zuschauer hat gefragt: „Rutscht man mit Badehose oder ohne schneller?“ Die Redakteurin will die Frage unbedingt beantworten.',
      opt: [{ t: 'Badehose gegen Neoprenanzug', zeit: 20, kunde: 6, info: 'Der Neoprenanzug gewinnt. Die Frage ist beantwortet, jugendfrei.' },
        { t: 'Dr. Gleitmann erklärt Reibung', kunde: 3, info: '„Glatter Stoff ist schneller.“ Kurz, klar, ohne Experiment.' },
        { t: 'Frage elegant überspringen', kunde: -3, info: 'Funda lächelt die Frage weg. Die Redakteurin nicht.' }],
      ignor: { kunde: -4, info: 'Die Frage bleibt offen. Der Zuschauer fragt nächste Woche wieder.' } }),
    G({ id: 'gl3_profi', typ: 'skurril', an: 'regie', titel: 'Profi gegen Laie', text: 'Für den Vergleich rutscht ein Profi-Rutscher gegen Funda. Der Profi hat einen Spezialanzug und Helm. Funda hat einen Badeanzug und Mut.',
      opt: [{ t: 'Fairer Vergleich, gleiches Material', zeit: 15, info: 'Beide im Badeanzug. Der Profi gewinnt trotzdem. Knapp.' },
        { t: 'Funda gewinnt im Schnitt', kunde: 4, qual: -1, info: 'Ein geschickter Schnitt. Funda ist vorne. Fast glaubwürdig.' },
        { t: 'Einfach rutschen lassen', risiko: { p: 0.5, gut: { kunde: 7, info: 'Funda gewinnt wirklich. Der Profi ist sprachlos.' }, schlecht: { kunde: 3, info: 'Funda verliert haushoch. Ehrlich und sehr lustig.' } } }],
      ignor: { zeit: 15, info: 'Der Profi rutscht allein. Mehrmals. Niemand misst.' } }),
    G({ id: 'gl3_countdown', typ: 'skurril', an: 'ton', titel: 'Drei, zwei, eins …', text: 'Jede Testfahrt beginnt mit Fundas Countdown. Der Funk hat eine Sekunde Verzögerung. Die Testrutscher starten bei „zwei“.',
      opt: [{ t: 'Startsignal mit Flagge', zeit: 10, info: 'Flagge runter, Rutscher los. Ganz ohne Funk.' },
        { t: 'Countdown nachträglich anpassen', geld: -120, info: 'Im Schnitt passt es. Funda sagt „eins“ genau beim Start.' },
        { t: 'Testrutscher sollen warten', skill: 'ton', risiko: { p: 0.5, gut: { info: 'Sie warten. Bis „los“. Perfekt.' }, schlecht: { zeit: 15, info: 'Sie starten jetzt bei „drei“. Noch zu früh.' } } }],
      ignor: { qual: -1, info: 'In jedem Take startet jemand zu früh.' } }),
    G({ id: 'gl3_drohne', typ: 'real', an: 'kamera', titel: 'Drohne über dem Becken', text: 'Für die Totale soll eine Drohne über das Becken fliegen. Der Bademeister sagt: nicht über Badegästen. Das Bad ist voll.',
      opt: [{ t: 'Drehen vor Badeöffnung', zeit: 25, info: 'Morgens um sieben, leeres Becken, perfekte Totale.' },
        { t: 'Vom Rutschenturm filmen', skill: 'kamera', zeit: 10, info: 'Fast so hoch wie die Drohne. Und erlaubt.' },
        { t: 'Grafik statt Luftbild', geld: -200, info: 'Eine 3D-Totale vom Grafikteam. Sieht aus wie ein Videospiel.' }],
      ignor: { qual: -1, info: 'Keine Totale. Der Beitrag beginnt mitten im Becken.' } }),
    G({ id: 'gl3_zahlderwoche', typ: 'skurril', an: 'kunde', titel: 'Die Zahl der Woche', text: 'Am Ende jedes Beitrags steht die „Zahl der Woche“. Die Redakteurin schwankt zwischen 42 km/h, 4.382 Pommes und 0,8 Fußballfeldern.',
      opt: [{ t: 'Crew stimmt ab', zeit: 10, stimm: 4, info: '4.382 Pommes gewinnen. Die Kantine ist stolz.' },
        { t: '42 km/h – die Rutsche ist das Thema', kunde: 4, info: 'Klar und passend. Die Redakteurin nickt.' },
        { t: 'Alle drei nehmen', kunde: -2, info: 'Drei Zahlen der Woche. Die Grafik wird sehr voll.' }],
      ignor: { kunde: -3, info: 'Die Redakteurin entscheidet sich bis Drehschluss nicht.' } }),
    G({ id: 'gl3_badeschluss', typ: 'real', an: 'runner', titel: 'Badeschluss-Durchsage', zeitVon: 1020, text: 'Die Durchsage kündigt den Badeschluss an. Alle Gäste sollen das Becken verlassen. Auch die Testrutscher. Mitten im letzten Test.',
      opt: [{ t: 'Verlängerung beim Bad buchen', geld: -250, info: 'Eine Stunde mehr, nur für die Crew. Ein leeres Bad ist schön.' },
        { t: 'Schnell den letzten Take', zeit: 5, qual: -1, info: 'Geschafft. Im Hintergrund packen alle ihre Taschen.' },
        { t: 'Mit dem Bademeister reden', skill: 'regie', risiko: { p: 0.5, gut: { info: 'Zehn Minuten Kulanz. Gerade genug.' }, schlecht: { zeit: 15, kunde: -2, info: 'Keine Kulanz. Der Test muss morgen wiederholt werden.' } } }],
      ignor: { qual: -1, kunde: -3, info: 'Der Test endet mit dem Licht aus.' } }),
    G({ id: 'gl3_gaensehaut', typ: 'skurril', an: 'darst', titel: 'Gänsehaut', text: 'Funda war jetzt zehnmal im Becken. Sie hat Gänsehaut und blaue Lippen. Die Moderation klingt etwas zitterig.',
      opt: [{ t: 'Bademantel und Tee', zeit: 15, stimm: 3, info: 'Funda wärmt sich auf. Die Lippen werden wieder rosa.' },
        { t: 'Das Zittern erklären lassen', kunde: 4, info: 'Dr. Gleitmann erklärt Gänsehaut. Funda zittert dazu passend.' },
        { t: 'Weiter, sie ist Profi', risiko: { p: 0.5, gut: { info: 'Funda moderiert tapfer. Man merkt nichts.' }, schlecht: { zeit: 20, info: 'Die Moderation klingt wie ein Motor im Winter. Nochmal.' } } }],
      ignor: { zeit: 15, stimm: -3, info: 'Funda muss sich aufwärmen. Die Crew wartet.' } }),
    G({ id: 'gl3_schwimmfluegel', typ: 'skurril', an: 'licht', titel: 'Schwimmflügel-Experiment', text: 'Dr. Gleitmann will zeigen, wie viele Schwimmflügel man braucht, um eine Kamera schwimmen zu lassen. Die Kamera gehört dem Verleih.',
      opt: [{ t: 'Mit Attrappe testen', zeit: 15, kunde: 4, info: 'Eine Kamera aus Pappe, 6 Schwimmflügel. Unglaublich schwimmfähig.' },
        { t: 'Mit echter Kamera, vorsichtig', risiko: { p: 0.6, gut: { kunde: 7, info: 'Sie schwimmt! Der Verleih erfährt es nie.' }, schlecht: { geld: -500, info: 'Sie schwimmt nicht. Der Verleih erfährt es sofort.' } } },
        { t: 'Experiment streichen', kunde: -3, info: 'Dr. Gleitmann packt die Schwimmflügel traurig ein.' }],
      ignor: { kunde: -3, info: 'Dr. Gleitmann bläst den ganzen Tag Schwimmflügel auf. Ohne Experiment.' } }),
    G({ id: 'gl3_kinderzone', typ: 'real', an: 'ton', titel: 'Das Kinderbecken', text: 'Neben der Messstation liegt das Kinderbecken. Es ist sehr laut. Sehr fröhlich. Und es hört nie auf.',
      opt: [{ t: 'Interview hinter die Pommesbude', skill: 'ton', zeit: 10, info: 'Ruhiger. Nur der Fettgeruch stört ein bisschen.' },
        { t: 'Kinder ins Bild holen', kunde: 3, stimm: 3, info: 'Zwölf Kinder winken. Der Beitrag wirkt plötzlich sehr lebendig.' },
        { t: 'Ton später nachbearbeiten', geld: -150, info: 'Das Tonstudio filtert das Kreischen. Fast ganz.' }],
      ignor: { qual: -1, info: 'Im Interview kreischt es im Hintergrund durchgehend.' } })
  ]);
})();

// ---------- Gallileo (0.17.2): Funda moderiert den ganzen Tag, der Experte hat nur ein Zeitfenster ----------
(function () {
  var k = DS.KUNDEN.filter(function (x) { return x.id === 'kaese'; })[0];
  if (k) { k.chef = 'Experte Dr. Gleitmann'; k.darst = 'Moderatorin Funda Vanrutsch'; k.chefGeht = 'muss zurück an die Uni';
    k.looks = { chef: 'physiker', darst: 'moderatorin' };
    k.brief = 'Wie schnell ist die längste Rutsche der Stadt? Funda Vanrutsch macht den Test – selbst! Physiker Dr. Gleitmann misst nach, hat aber wenig Zeit. Dazu: Zahlen, Fußballfelder, „unglaublich“.'; }
  DS.STARZEIT.kaese = ['ab11', 'bis13']; // Tag 1: Experte kommt erst um 11, Tag 2: muss um 13 Uhr zurück an die Uni
  DS.CHEF_KURZ.kaese = 'Experte';
})();
