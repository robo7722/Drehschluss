// Drehschluss – Karriere-Stufen: Motive (Drehorte), Kunden, Crew je Stufe und passende Ereignisse
var DS = window.DS || (window.DS = {});

// Ruf-Schwellen wachsen langsam an (30, 35, 40, 45, 50 Punkte Abstand)
DS.STUFEN = [
  { id: 'imagefilm', name: 'Imagefilm', ruf: 0, motiv: 'firma' },
  { id: 'werbespot', name: 'Werbespot', ruf: 30, motiv: 'markt' },
  { id: 'musikvideo', name: 'Musikvideo', ruf: 65, motiv: 'halle' },
  { id: 'doku', name: 'Dokumentation', ruf: 105, motiv: 'hof' },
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
  // --- Stufe 4: Dokumentation auf dem Bauernhof ---
  { id: 'sonnenhof', stufe: 'doku', firma: 'Doku „Ein Jahr unter Kühen“', logo: 'SONNENHOF', farbe: 'g', titel: '„Ein Jahr unter Kühen“', honorar: 13800,
    chef: 'Bäuerin Hilde', chefGeht: 'muss melken', marketing: 'Redakteurin Frau Dr. Fernseh',
    brief: 'Doku fürs Abendprogramm. Alles muss echt sein. Die Redaktion will trotzdem, dass die Kuh „mehr Emotion“ zeigt.',
    szenen: [
      { id: 's1', titel: 'Hilde erklärt ihr Leben', zone: 'foyer', dauer: 70, skill: 'ton', chef: true },
      { id: 's2', titel: 'Morgens im Stall', zone: 'buero', dauer: 75, skill: 'licht' },
      { id: 's3', titel: 'Der Traktor will nicht', zone: 'meeting', dauer: 65, skill: 'ton' },
      { id: 's4', titel: 'Mittagessen mit der Familie', zone: 'kantine', dauer: 60, skill: 'kamera', kantine: true },
      { id: 's5', titel: 'Kühe auf der Weide', zone: 'aussen', dauer: 60, skill: 'kamera', aussen: true }
    ] },
  { id: 'bienen', stufe: 'doku', firma: 'Doku „Die Bienenflüsterin“', logo: 'BIENEN', farbe: 'y', titel: '„Die Bienenflüsterin“', honorar: 14200,
    chef: 'Imkerin Rosi', chefGeht: 'muss zum Schwarm', marketing: 'Redakteur Herr Quote',
    brief: 'Naturdoku. Rosi redet mit Bienen. Die Bienen antworten nicht. Die Redaktion will trotzdem „einen Dialog“.',
    szenen: [
      { id: 's1', titel: 'Rosi im Hofladen', zone: 'foyer', dauer: 65, skill: 'ton', chef: true },
      { id: 's2', titel: 'Honig schleudern im Stall', zone: 'buero', dauer: 70, skill: 'kamera' },
      { id: 's3', titel: 'Bienenkästen reparieren', zone: 'meeting', dauer: 65, skill: 'licht' },
      { id: 's4', titel: 'Honigbrot für alle', zone: 'kantine', dauer: 55, skill: 'ton', kantine: true },
      { id: 's5', titel: 'Bienenflug in Zeitlupe', zone: 'aussen', dauer: 65, skill: 'kamera', aussen: true }
    ] },
  { id: 'kaese', stufe: 'doku', firma: 'Doku „Käse, Kühe, Kapitalismus“', logo: 'KÄSEREI', farbe: 'o', titel: '„Käse, Kühe, Kapitalismus“', honorar: 14600,
    chef: 'Käsermeister Gottfried', chefGeht: 'muss den Käse wenden', marketing: 'Regisseurin der Redaktion',
    brief: 'Kritische Doku über Hofkäse. Gottfried ist sehr kritisch. Gegenüber allen. Vor allem der Kamera.',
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
      { id: 'hans', stufe: 3, name: 'Hans Wahrheit', beruf: 'Doku-Filmer', staerke: 4, gage: 1500, tempo: 0.95, qual: 1, eigen: 'Wartet stundenlang auf den echten Moment. Er kommt immer. Irgendwann.' },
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
      { id: 'anke', stufe: 3, name: 'Anke Ausdauer', beruf: 'Doku-Kamerafrau', staerke: 4, gage: 1300, eigen: 'Kann zwölf Stunden reglos im Gebüsch liegen. Hat sie schon.' },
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
      { id: 'erwin', stufe: 3, name: 'Erwin Ernst', beruf: 'Doku-Regisseur', staerke: 3, gage: 1200, tempo: 0.95, qual: 1, eigen: 'Lacht nie. Hat einmal gelächelt. Das war 1998.' },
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
  // --- Dokumentation ---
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
      { t: 'Einsinken filmen: „Landleben!“', spar: 5, kunde: 6, info: 'Beste Szene der Doku. Wirklich.' }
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
  { id: 'kaffee', stufen: [{ name: 'Siebträger fürs Set', preis: 2500, wirkung: 'Crew startet mit ♥ +8 in jeden Drehtag.' },
    { name: 'Eigene Catering-Küche', preis: 12000, wirkung: 'Crew startet mit ♥ +14 in jeden Drehtag.' }] },
  { id: 'funk', stufen: [{ name: 'Profi-Funkset', preis: 4000, wirkung: 'Probleme lösen geht 15 % schneller.' },
    { name: 'Headsets für die ganze Crew', preis: 18000, wirkung: 'Probleme lösen geht 25 % schneller.' }] },
  { id: 'led', stufen: [{ name: 'LED-Lichtkoffer', preis: 6000, wirkung: 'Aufbau und Umbau 15 % schneller.' },
    { name: 'LED-Lichtwand', preis: 25000, wirkung: 'Aufbau und Umbau 25 % schneller.' }] },
  { id: 'website', stufen: [{ name: 'Showreel und Website', preis: 8000, wirkung: '+10 % Honorar bei jedem Auftrag.' },
    { name: 'Werbekampagne', preis: 30000, wirkung: '+20 % Honorar bei jedem Auftrag.' }] },
  { id: 'sprinter', stufen: [{ name: 'Eigener Film-Sprinter', preis: 12000, wirkung: 'Umbau weitere 10 % schneller, kein Abschleppen.' },
    { name: 'Technik-LKW', preis: 35000, wirkung: 'Umbau weitere 20 % schneller, kein Abschleppen.' }] },
  { id: 'agentur', stufen: [{ name: 'Vertrag mit Crew-Agentur', preis: 16000, wirkung: 'Alle Gagen 10 % günstiger.' },
    { name: 'Exklusivvertrag mit der Agentur', preis: 45000, wirkung: 'Alle Gagen 20 % günstiger.' }] },
  { id: 'drohne', stufen: [{ name: 'Eigene Kameradrohne', preis: 22000, wirkung: 'Außenszenen eine Klappe besser.' }] },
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
DS.honorar = function (k) { var m = DS.schnellMod && DS.schnellMod(); return Math.round(k.honorar * DS.ausWert('website', [1, 1.1, 1.2]) * (m && m.budget || 1)); };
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
  return Math.round(basis * f * DS.ausWert('agentur', [1, 0.9, 0.8]) / 10) * 10;
};
// Wertung: jede Auftragsart hat eigene Schwerpunkte (Summe 100 %)
DS.GEWICHTE = {
  imagefilm: { kunde: 40, stimm: 15, budget: 25, zeit: 20, grund: 'Firmen achten aufs Budget.' },
  werbespot: { kunde: 45, stimm: 15, budget: 20, zeit: 20, grund: 'Bei Werbung zählt, was der Kunde sagt.' },
  musikvideo: { kunde: 40, stimm: 25, budget: 15, zeit: 20, grund: 'Im Musikvideo muss die Stimmung stimmen.' },
  doku: { kunde: 35, stimm: 20, budget: 30, zeit: 15, grund: 'Dokus haben kleine Budgets, aber Zeit.' },
  serie: { kunde: 35, stimm: 20, budget: 15, zeit: 30, grund: 'Serien leben vom engen Zeitplan.' },
  kino: { kunde: 45, stimm: 20, budget: 15, zeit: 20, grund: 'Im Kino zählt das Ergebnis auf der Leinwand.' }
};
DS.gewichte = function (k) { return DS.GEWICHTE[(k && k.stufe) || 'imagefilm'] || DS.GEWICHTE.imagefilm; };
// Honorar nach Ergebnis
DS.ERGEBNIS_BONUS = { 1: -0.3, 2: -0.15, 3: 0, 4: 0.05, 5: 0.15 };

// ---------- Mehrtaegige Produktionen: Doku und Serie 2 Tage, Kino 3 Tage ----------
(function () {
  function sz(p, a) { // a = [titel, zone, dauer, skill, flag]
    return a.map(function (z, i) { var o = { id: p + (i + 1), titel: z[0], zone: z[1], dauer: z[2], skill: z[3] }; if (z[4]) o[z[4]] = true; return o; });
  }
  var tage = {
    sonnenhof: { honorar: 26800, tage: [sz('b', [['Hilde und die Kälbchen', 'foyer', 65, 'ton', 'chef'], ['Stallarbeit im Gegenlicht', 'buero', 70, 'licht'], ['Opa repariert alles', 'meeting', 60, 'kamera'], ['Abendbrot nach der Ernte', 'kantine', 55, 'ton', 'kantine'], ['Sonnenuntergang über der Weide', 'aussen', 55, 'kamera', 'aussen']])] },
    bienen: { honorar: 27500, tage: [sz('b', [['Rosi erklärt den Schwarm', 'foyer', 65, 'ton', 'chef'], ['Wachs schmelzen', 'buero', 65, 'licht'], ['Kuh Elsa schnuppert am Honig', 'meeting', 75, 'kamera'], ['Honigverkostung mit Nachbarn', 'kantine', 55, 'ton', 'kantine'], ['Blütenmeer am Feldrand', 'aussen', 60, 'kamera', 'aussen']])] },
    kaese: { honorar: 28400, tage: [sz('b', [['Gottfried gegen die Molkerei', 'foyer', 70, 'ton', 'chef'], ['Laibe wenden im Keller', 'buero', 65, 'licht'], ['Die Käseharfe', 'meeting', 65, 'kamera'], ['Familienstreit beim Essen', 'kantine', 60, 'ton', 'kantine'], ['Almabtrieb (geprobt)', 'aussen', 60, 'kamera', 'aussen']])] },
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
    sonnenhof: { firma: 'Doku „Bauer sucht Sau“', logo: 'BAUER', titel: '„Bauer sucht Sau“', marketing: 'Moderatorin Frau Kuppel',
      brief: 'Kuppel-Doku. Bäuerin Hilde sucht keinen Mann, sondern ihre entlaufene Sau Berta. Die Redaktion will trotzdem Romantik.',
      tage: [['Hilde stellt sich vor', 'Morgens im Stall', 'Der Traktor will nicht', 'Mittagessen mit den Kandidaten', 'Suche nach Berta auf der Weide'],
        ['Das erste Date (mit Sau)', 'Stallarbeit im Gegenlicht', 'Opa repariert alles', 'Abendbrot mit Liebesbrief', 'Sonnenuntergang über der Weide']] },
    bienen: { firma: 'Die Sendung mit der Kuh', logo: 'KUH', titel: '„Die Sendung mit der Kuh“', chef: 'Moderator Kalle Erklär', chefGeht: 'muss zur nächsten Sachgeschichte',
      brief: 'Kinder-Doku: Wie kommt der Honig ins Glas? Alles muss in einfachen Sätzen erklärt werden. Auch für die Erwachsenen.',
      tage: [['Kalle erklärt den Bienenstock', 'Honig schleudern im Stall', 'Bienenkästen reparieren', 'Honigbrot für alle Kinder', 'Bienenflug in Zeitlupe'],
        ['„Klingt komisch, ist aber so“', 'Wachs schmelzen', 'Kuh Elsa schnuppert am Honig', 'Honigverkostung mit Nachbarn', 'Blütenmeer am Feldrand']] },
    kaese: { firma: 'Gallileo', logo: 'GALLILEO', titel: '„Gallileo: Wie wird Käse gemacht?“', marketing: 'Reporter Herr Fakt',
      brief: 'Wissensmagazin. Jede Szene braucht eine Zahl, eine Grafik und das Wort „unglaublich“. Gottfried findet nichts davon unglaublich.' },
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
    ['firma', 'logo', 'titel', 'chef', 'chefGeht', 'marketing', 'brief'].forEach(function (f) { if (p[f]) k[f] = p[f]; });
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
    bienen: [[['Kalle erklärt den Bienenstock', 'foyer', 65, 'ton', 'chef'], ['Bienen schwärmen aus', 'buero', 70, 'runner', 'tiere'], ['Kuh Elsa gibt ein Interview', 'meeting', 65, 'ton', 'tiere'], ['Honigbrot-Picknick', 'kantine', 55, 'regie', 'mittag'], ['Der Honigwagen fährt heim', 'aussen', 60, 'kamera', 'aussen', 'abend']],
      [['„Klingt komisch, ist aber so“', 'foyer', 65, 'ton', 'chef'], ['Wachs schmelzen am Kasten', 'buero', 65, 'licht'], ['Kuh Elsa schnuppert am Honig', 'meeting', 75, 'kamera', 'tiere'], ['Honigverkostung mit Nachbarn', 'kantine', 55, 'regie', 'statisten'], ['Blüten, so weit das Auge reicht', 'aussen', 60, 'kamera', 'aussen', 'morgen']]],
    kaese: [[['Gottfried redet Klartext', 'foyer', 70, 'ton', 'chef'], ['Interview im Gewölbe-Echo', 'buero', 70, 'ton', 'leise'], ['Die Käseharfe im Kessel', 'meeting', 70, 'kamera'], ['Verkostung mit Stammkunden', 'kantine', 55, 'regie', 'mittag'], ['Gottfried melkt von Hand', 'aussen', 55, 'runner', 'aussen', 'morgen', 'tiere']],
      [['Gottfried gegen die Molkerei', 'foyer', 70, 'ton', 'chef'], ['Laibe wenden im Gewölbe', 'buero', 65, 'licht'], ['Lab, Bruch und Zeitlupe', 'meeting', 65, 'kamera'], ['Familienstreit am Käsebrett', 'kantine', 60, 'ton', 'leise'], ['Almabtrieb (geprobt)', 'aussen', 60, 'runner', 'aussen', 'tiere']]],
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
    x.empfehlung = x.anzahl >= 2 ? '★4+ lohnt sich' : (x.anzahl === 1 ? '★3+ empfohlen' : (jede ? '★3 solide' : '★2 reicht oft'));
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
DS.DRAUSSEN = { blubb: 1, blechwolf: 1, kartoffel: 1, bienen: 1, kobra: 1, sternen: 1, western: 1, furios: 1, matratze: 1, zeitreise: 1, jurassic: 1 };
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
  // Dokus
  E('sonnenhof', 'sh_kandidat', 'skurril', 'regie', 'Der Kandidat', 'Der Kandidat für Hilde ist da. Er hat Blumen dabei. Für die Sau. Hilde ist irritiert. Die Sau nicht.',
    [{ t: 'Einfach laufen lassen', kunde: 8, zeit: 10, info: 'Echtes Fernsehen. Die Redaktion jubelt.' },
     { t: 'Die Szene neu stellen', skill: 'regie', zeit: 5, info: 'Jetzt bekommt Hilde die Blumen. Sie lacht.' },
     { t: 'Pause für alle', stimm: 4, zeit: 15, info: 'Die Sau frisst die Blumen. Problem gelöst.' }], { kunde: -6, info: 'Der Moment ist weg. Die Blumen auch.' });
  E('sonnenhof', 'sh_gestank', 'real', 'ton', 'Güllewagen', 'Der Nachbar fährt Gülle. Direkt neben dem Interview. Die Crew atmet nur noch durch den Mund. Der Ton hört das.',
    [{ t: 'Warten, bis er fertig ist', zeit: 20, info: 'Danach riecht es nur noch normal nach Bauernhof.' },
     { t: 'Interview in die Küche verlegen', skill: 'ton', zeit: 10, info: 'Drinnen ist es ruhig. Und es riecht nach Kuchen.' },
     { t: 'Nachbar fragen, ob er mitspielt', risiko: { p: 0.5, gut: { kunde: 6, info: 'Er erzählt vom Landleben. Großartig.' }, schlecht: { zeit: 15, info: 'Er erzählt vom Landleben. Sehr lange.' } } }], { stimm: -8, info: 'Alle drehen mit Wäscheklammer auf der Nase.' });
  E('bienen', 'bn_schwarm', 'real', 'runner', 'Schwarm am Mikro', 'Ein Bienenschwarm hat sich am Tonangel-Mikro niedergelassen. Tausend Bienen. Die Tonfrau hält sehr, sehr still.',
    [{ t: 'Imkerin holen', zeit: 15, info: 'Sie streicht den Schwarm in eine Kiste. Wie Butter.' },
     { t: 'Großaufnahme vom Schwarm', skill: 'kamera', kunde: 8, info: 'Die beste Einstellung der ganzen Doku.' },
     { t: 'Mikro langsam ablegen und gehen', zeit: 10, stimm: -4, info: 'Das Mikro gehört jetzt den Bienen.' }], { zeit: 25, stimm: -6, info: 'Keiner traut sich ans Mikro.' });
  E('bienen', 'bn_kuh', 'skurril', 'regie', 'Kuh im Bild', 'Kuh Elsa hat entdeckt, dass die Kamera brummt. Sie leckt am Objektiv. Gründlich.',
    [{ t: 'Objektiv putzen, weiterdrehen', zeit: 10, info: 'Sauber. Bis zum nächsten Lecken.' },
     { t: 'Elsa die Szene überlassen', kunde: 6, qual: 1, info: 'Die Kuh-Perspektive wird zum Highlight.' },
     { t: 'Zaun umstellen', zeit: 15, info: 'Elsa schaut beleidigt von der Seite zu.' }], { qual: -1, info: 'Alles ist leicht verschmiert. Kuh-Filter.' });
  E('kaese', 'ks_keller', 'real', 'licht', 'Kalter Käsekeller', 'Im Käsekeller sind es 9 Grad. Die Lampen beschlagen, die Linse beschlägt, Gottfried beschlägt.',
    [{ t: 'Linse anwärmen', skill: 'kamera', zeit: 5, info: 'Mit Handwärmern klappt es.' },
     { t: 'Heizstrahler aufstellen', geld: -50, risiko: { p: 0.6, gut: { info: 'Warm genug für die Technik.' }, schlecht: { kunde: -8, info: 'Gottfried: „Der Käse schwitzt!“' } } },
     { t: 'Kurze Takes, dann raus', zeit: 10, stimm: -3, info: 'Die Crew friert in Schichten.' }], { qual: -1, info: 'Alles im Keller ist neblig.' });
  E('kaese', 'ks_harfe', 'skurril', 'ton', 'Die Käseharfe', 'Gottfried spielt auf der Käseharfe ein Lied. Er hört nicht mehr auf. Es hat 34 Strophen. Alle über Lab.',
    [{ t: 'Als Abspannmusik verwenden', skill: 'ton', kunde: 6, info: 'Die Redaktion liebt es. Strophe 1 bis 3.' },
     { t: 'Höflich unterbrechen', risiko: { p: 0.5, gut: { info: 'Er lacht und legt die Harfe weg.' }, schlecht: { kunde: -8, info: 'Er spielt beleidigt weiter. Moll.' } } },
     { t: 'Mitsingen, dann Schluss', zeit: 15, stimm: 6, info: 'Die Crew kann jetzt alle Strophen über Lab.' }], { zeit: 25, info: 'Strophe 34. Endlich.' });
  // Serien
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
  // Doku
  E(DK, 'dk2_protagonist', 'real', 'regie', 'Kamerascheu', 'Die Hauptperson der Doku redet vor der Kamera plötzlich nur noch in ganzen Sätzen. Wie ein Nachrichtensprecher.',
    [{ t: 'Kamera weg, einfach plaudern', skill: 'regie', zeit: 10, info: 'Nach fünf Minuten ist alles wieder echt.' }, { t: 'Mit versteckter Kamera', skill: 'kamera', kunde: 5, info: 'Ehrliche Momente. Mit Einverständnis.' }, { t: 'So lassen', kunde: -6, info: 'Wirkt steif. Die Redaktion seufzt.' }], { qual: -1, info: 'Die Doku klingt wie eine Behördenansage.' });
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
  { id: 'hitzefrei', basis: 'bienen', titel: 'Hitzefrei', text: '38 Grad auf der Wiese. Die Bienen sind schlecht gelaunt. Die Crew auch. Und es passiert mehr als sonst.', mod: { laune: 50, ereignisse: 1.5 } },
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
