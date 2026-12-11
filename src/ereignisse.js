// Drehschluss – weitere Zufallsereignisse (Stufe 1, Firmengebaeude)
// Aufbau wie in data.js: typ real/skurril, an = wer die Sprechblase bekommt, zone = nur bei Szene dort,
// opt = 3 Loesungen mit geld/zeit/stimm/kunde/qual, skill = Rolle verkuerzt die Zeit, risiko = Glueck/Pech, ignor = wenn keiner reagiert
var DS = window.DS || (window.DS = {});

DS.EVENTS = DS.EVENTS.concat([
  // ---------- realistisch ----------
  { id: 'parkplatz', typ: 'real', an: 'runner', titel: 'Chef-Parkplatz',
    text: 'Der Van steht auf dem Parkplatz des Chefs. Der Chef steht davor. Mit verschränkten Armen.',
    opt: [
      { t: 'Van sofort umparken', zeit: 12, skill: 'runner', info: 'Umgeparkt. Der Chef parkt ein. Zufrieden.' },
      { t: 'Ihm den Regiestuhl anbieten', kunde: 5, zeit: 5, info: 'Er sitzt jetzt im Regiestuhl und fühlt sich wichtig.' },
      { t: '„Das ist Kunst, das muss so.“', kunde: -8, stimm: 3, info: 'Er versteht nicht. Er parkt in der Feuerwehrzufahrt.' }
    ],
    ignor: { kunde: -10, info: 'Der Chef parkt den Van mit seinem Auto zu. Bis 18 Uhr.' } },
  { id: 'stativ', typ: 'real', an: 'kamera', titel: 'Stativ kaputt',
    text: 'Ein Stativbein ist abgebrochen. Die Kamera steht jetzt so schief wie die Stimmung im Marketing.',
    opt: [
      { t: 'Mit Gaffa-Tape flicken', zeit: 10, skill: 'kamera', info: 'Gaffa hält die Filmwelt zusammen. Wie immer.' },
      { t: 'Runner holt Ersatz-Stativ', geld: -60, zeit: 25, skill: 'runner', info: 'Neues Stativ, gerader Horizont.' },
      { t: 'Ab jetzt alles aus der Hand', qual: -1, stimm: 3, info: 'Wackelig. Der Kunde nennt es „dynamisch“.' }
    ],
    ignor: { qual: -1, zeit: 15, info: 'Schiefe Bilder. Ihr merkt es erst später.' } },
  { id: 'funk', typ: 'real', an: 'runner', titel: 'Funk-Chaos',
    text: 'Die Funkgeräte empfangen nur noch den Taxifunk. Auf Kanal 3 wird gerade eine Fahrt zum Flughafen vergeben.',
    opt: [
      { t: 'Kanal wechseln', zeit: 5, skill: 'runner', info: 'Kanal 7. Nur noch ein Trucker. Der ist nett.' },
      { t: 'Ab jetzt laut rufen', stimm: -4, info: 'Die Crew ist heiser. Aber man versteht sich.' },
      { t: 'Taxi zum Flughafen annehmen', geld: 35, kunde: -5, info: 'Der Runner fährt. 35 Euro Trinkgeld. Er ist weg.' }
    ],
    ignor: { zeit: 15, info: 'Niemand weiß, wer wo ist. Ein Klassiker.' } },
  { id: 'genehmigung', typ: 'real', an: 'runner', titel: 'Drehgenehmigung?',
    text: 'Der Sicherheitsdienst will die Drehgenehmigung sehen. Die liegt im Produktionsbüro. Ausgedruckt. In einer Mappe. Irgendwo.',
    opt: [
      { t: 'PDF aufs Handy schicken lassen', zeit: 10, skill: 'runner', info: 'Er liest jede Zeile. Zweimal. Dann darf es weitergehen.' },
      { t: 'Kunde bestätigt alles', kunde: -4, zeit: 5, info: 'Der Kunde muss telefonieren. Er findet das lästig.' },
      { t: 'Wachmann bekommt eine Sprechrolle', zeit: 15, stimm: 4, risiko: { p: 0.6, gut: { kunde: 6, info: 'Er spielt einen Wachmann. Überzeugend.' }, schlecht: { zeit: 15, info: 'Er will jetzt einen Agenten.' } } }
    ],
    ignor: { zeit: 35, info: 'Dreh unterbrochen, bis die Mappe gefunden ist.' } },
  { id: 'brille', typ: 'real', an: 'darst', titel: 'Brille spiegelt',
    text: 'In der Brille der Protagonistin spiegeln sich alle Lampen. Sie sieht aus wie ein Weihnachtsbaum.',
    opt: [
      { t: 'Lampe höher hängen', zeit: 12, skill: 'licht', info: 'Spiegelung weg, Gesicht schön.' },
      { t: 'Brille absetzen', stimm: -3, info: 'Sie sieht nichts mehr und läuft gegen den Tresen.' },
      { t: 'Gläser rausnehmen', zeit: 5, risiko: { p: 0.7, gut: { info: 'Niemand merkt es. Profi-Trick!' }, schlecht: { kunde: -6, info: 'Man sieht sie durch das leere Gestell blinzeln.' } } }
    ],
    ignor: { qual: -1, info: 'Die Brille blinkt in jedem Take.' } },
  { id: 'moire', typ: 'real', an: 'kamera', titel: 'Hemd flimmert',
    text: 'Das karierte Hemd des Kollegen flimmert in der Kamera wie ein kaputter Fernseher. Fachwort: Moire.',
    opt: [
      { t: 'Kamera etwas unschärfer stellen', zeit: 5, skill: 'kamera', qual: -1, info: 'Flimmern weg. Schärfe auch ein bisschen.' },
      { t: 'Hemd tauschen (mit dem Runner)', zeit: 10, stimm: 3, info: 'Der Runner trägt jetzt Karo. Steht ihm.' },
      { t: 'Runner kauft ein neues Hemd', geld: -40, zeit: 20, skill: 'runner', info: 'Einfarbig. Langweilig. Perfekt.' }
    ],
    ignor: { qual: -1, info: 'Im fertigen Film flimmert er. Hypnotisch.' } },
  { id: 'text', typ: 'real', an: 'chef', titel: 'Texthänger',
    text: 'Der Chef vergisst seinen Text. Seit Take 14. Der Satz hat sieben Wörter.',
    opt: [
      { t: 'Text auf ein Pappschild schreiben', zeit: 10, info: 'Er liest ab. Man sieht es ein bisschen.' },
      { t: 'Satz kürzen auf drei Wörter', kunde: -3, zeit: 5, skill: 'regie', info: '„Wir. Sind. Kowalski.“ Kraftvoll.' },
      { t: 'Ihn einfach frei reden lassen', risiko: { p: 0.4, gut: { kunde: 12, info: 'Er redet von Herzen. Alle haben Gänsehaut.' }, schlecht: { zeit: 30, info: 'Er erzählt vom Firmengründer. Von 1952 an.' } } }
    ],
    ignor: { zeit: 30, stimm: -4, info: 'Take 15 bis 31. Ihr zählt nicht mehr mit.' } },
  { id: 'muster', typ: 'real', an: 'kunde', titel: 'Kunde will sehen',
    text: 'Der Kunde will „nur ganz kurz“ alles sehen, was bisher gedreht wurde. Am Monitor. Jetzt.',
    opt: [
      { t: 'Kurze Auswahl zeigen', zeit: 10, skill: 'regie', kunde: 5, info: 'Nur die besten Takes. Der Kunde nickt.' },
      { t: 'Alles zeigen', zeit: 35, kunde: 8, info: 'Er sieht alles. Und hat Anmerkungen. Viele.' },
      { t: '„Das ist noch nicht gegradet.“', kunde: -5, info: 'Zauberwort. Er versteht nichts, nickt aber.' }
    ],
    ignor: { kunde: -10, info: 'Der Kunde fühlt sich übergangen.' } },
  { id: 'sicherung', typ: 'real', an: 'licht', titel: 'Sicherung raus',
    text: 'Das Licht und die Kaffeemaschine waren zu viel. Die Sicherung ist raus. Die halbe Etage ist dunkel.',
    opt: [
      { t: 'Strom auf zwei Kreise verteilen', zeit: 15, skill: 'licht', info: 'Gut verteilt. Kaffee und Licht vertragen sich.' },
      { t: 'Kaffeemaschine opfern', stimm: -8, zeit: 5, info: 'Licht an. Laune aus.' },
      { t: 'Hausmeister mit dem Sicherungskasten suchen', zeit: 30, info: 'Der Kasten ist im Keller. Hinter den Fahrrädern.' }
    ],
    ignor: { zeit: 40, info: 'Im Dunkeln dreht es sich schlecht.' } },
  { id: 'flugzeug', typ: 'real', an: 'ton', titel: 'Flugzeuge',
    text: 'Ein Flugzeug nach dem anderen. Der Flughafen hat heute Westwind und alle fliegen genau über euch.',
    opt: [
      { t: 'Zwischen den Fliegern drehen', zeit: 20, skill: 'ton', info: 'Takes im 3-Minuten-Takt. Sportlich.' },
      { t: 'Ansteckmikros statt Angel', zeit: 10, skill: 'ton', qual: -1, info: 'Leiser Flieger, aber Kleider-Rascheln.' },
      { t: 'Flugzeug im Film erklären („global!“)', kunde: 3, info: '„Wir sind international.“ Der Kunde liebt es.' }
    ],
    ignor: { qual: -1, info: 'Man hört jeden Flieger. Es klingt nach Urlaub.' } },
  { id: 'handy', typ: 'real', an: 'ton', titel: 'Handy klingelt',
    text: 'Mitten im besten Take klingelt ein Handy. Lauter Klingelton. Es ist deins.',
    opt: [
      { t: 'Entschuldigen, Runde Eis ausgeben', geld: -35, stimm: 8, info: 'Die Crew verzeiht. Gegen Eis verzeiht sie alles.' },
      { t: 'So tun, als wäre es der Ton', stimm: -6, info: 'Der Ton schaut dich lange an. Sehr lange.' },
      { t: 'Rangehen. Es ist die Produktion.', zeit: 10, kunde: -2, info: 'Sie wollte nur fragen, ob alles gut läuft.' }
    ],
    ignor: { stimm: -5, info: 'Es klingelt weiter. Melodie: „Atemlos“.' } },
  { id: 'aufzug', typ: 'real', an: 'licht', titel: 'Lastenaufzug steckt',
    text: 'Der Lastenaufzug steckt fest. Mit dem Lichtkoffer drin. Und dem Praktikanten.',
    opt: [
      { t: 'Notdienst rufen', zeit: 30, geld: -80, info: 'Beide sind befreit. Der Praktikant will Urlaub.' },
      { t: 'Mit kleinem Licht weiterdrehen', zeit: 5, qual: -1, skill: 'licht', info: 'Wenig Licht, viel Atmosphäre.' },
      { t: 'Hausmeister kennt einen Trick', risiko: { p: 0.5, gut: { zeit: 5, info: 'Ein Tritt an der richtigen Stelle. Tür auf.' }, schlecht: { zeit: 35, info: 'Der Trick war von 1987. Hat nicht geklappt.' } } }
    ],
    ignor: { zeit: 30, qual: -1, info: 'Ohne Licht. Und ohne Praktikant.' } },
  { id: 'catering', typ: 'real', an: 'runner', titel: 'Catering im Stau',
    text: 'Das Catering steckt im Stau. Die Crew wird hungrig. Und hungrige Crews werden grantig.',
    opt: [
      { t: 'Runner holt Brezen beim Bäcker', geld: -45, zeit: 10, skill: 'runner', stimm: 6, info: 'Brezen für alle. Frieden.' },
      { t: 'Snackautomat leer kaufen', geld: -30, stimm: 3, info: 'Schokoriegel zum Mittag. Zuckerschock.' },
      { t: 'Durchhalteparole', stimm: -10, info: '„Gleich ist es da!“ Es kommt nicht.' }
    ],
    ignor: { stimm: -12, info: 'Hunger. Die Crew guckt böse.' } },
  { id: 'putzen', typ: 'real', an: 'runner', zone: 'meeting', titel: 'Staubsauger',
    text: 'Die Reinigungskraft saugt genau jetzt den Meetingraum. Das steht so in ihrem Plan. Seit 11 Jahren.',
    opt: [
      { t: 'Freundlich fragen, ob sie später saugt', zeit: 5, risiko: { p: 0.6, gut: { stimm: 2, info: 'Sie saugt später. Sie mag Film.' }, schlecht: { zeit: 20, info: 'Plan ist Plan. Sie saugt.' } } },
      { t: 'Sie bekommt eine Rolle im Film', kunde: 4, zeit: 10, info: 'Sie saugt im Hintergrund. „Wir sind bodenständig.“' },
      { t: 'Warten', zeit: 20, info: 'Sehr sauberer Teppich jetzt.' }
    ],
    ignor: { zeit: 20, info: 'Sie saugt. Gründlich.' } },
  { id: 'presslufthammer', typ: 'real', an: 'ton', zone: 'aussen', titel: 'Presslufthammer',
    text: 'Gegenüber startet eine Baustelle. Mit Presslufthammer. Pünktlich zur Außenszene.',
    opt: [
      { t: 'Bauarbeitern Kaffee bringen', geld: -15, zeit: 10, risiko: { p: 0.7, gut: { info: 'Sie machen Pause. Alle sind Freunde.' }, schlecht: { zeit: 15, info: 'Kaffee getrunken, Hammer an.' } } },
      { t: 'Außenszene ohne Ton', qual: -1, info: 'Bild schön, Ton später.' },
      { t: 'Baustelle mitfilmen („Wir wachsen!“)', kunde: 5, zeit: 5, info: 'Der Kunde findet es visionär.' }
    ],
    ignor: { qual: -1, zeit: 10, info: 'Der Hammer ist in jedem Take.' } },
  { id: 'gegenlicht', typ: 'real', an: 'kamera', zone: 'aussen', titel: 'Sonne im Objektiv',
    text: 'Die Sonne knallt direkt ins Objektiv. Auf dem Monitor ist alles weiß. Wie im Himmel. Nur ohne Engel.',
    opt: [
      { t: 'Sonnenblende bauen', zeit: 10, skill: 'licht', info: 'Ein schwarzes Tuch und zwei Klammern. Kino!' },
      { t: 'Andere Seite drehen', zeit: 15, skill: 'kamera', info: 'Neuer Winkel. Sonne von hinten. Schön.' },
      { t: 'Als Effekt lassen', risiko: { p: 0.5, gut: { kunde: 8, info: 'Lens Flare! Der Kunde fühlt sich wie in Hollywood.' }, schlecht: { qual: -1, info: 'Man sieht nur Weiß.' } } }
    ],
    ignor: { qual: -1, info: 'Alles überbelichtet.' } },
  { id: 'zuviele', typ: 'real', an: 'kunde', titel: 'Zu viele Chefs',
    text: 'Fünf Leute vom Kunden stehen hinter dem Monitor und reden gleichzeitig. Jeder hat eine andere Meinung.',
    opt: [
      { t: 'Eine Person als Ansprechpartner festlegen', zeit: 5, skill: 'regie', kunde: 3, info: 'Ab jetzt redet nur noch Frau Brettschneider.' },
      { t: 'Zweiten Monitor in die Kantine stellen', geld: -20, zeit: 10, info: 'Sie schauen dort. Mit Kaffee. Ruhe am Set.' },
      { t: 'Alle Meinungen nacheinander drehen', zeit: 40, kunde: 10, info: 'Fünf Versionen. Alle glücklich. Der Schnitt nicht.' }
    ],
    ignor: { zeit: 20, stimm: -5, info: 'Diskussion statt Dreh.' } },
  { id: 'statisten', typ: 'real', an: 'runner', titel: 'Absagen',
    text: 'Zwei Statisten haben kurzfristig abgesagt. Begründung: „Bauchgefühl“.',
    opt: [
      { t: 'Crew-Mitglieder ins Bild setzen', zeit: 5, stimm: 4, info: 'Der Ton spielt einen Buchhalter. Glaubhaft.' },
      { t: 'Runner fragt im Haus herum', zeit: 15, skill: 'runner', kunde: 3, info: 'Echte Mitarbeiter. Ein bisschen steif.' },
      { t: 'Bild enger machen', qual: -1, info: 'Man sieht jetzt nur noch Hände. Moderne Kunst.' }
    ],
    ignor: { qual: -1, info: 'Leere Stühle im Hintergrund.' } },
  { id: 'vertraulich', typ: 'real', an: 'kunde', zone: 'buero', titel: 'Vertraulich!',
    text: 'Auf einem Bildschirm im Hintergrund sieht man eine vertrauliche Tabelle. Spalte: „Gehälter“.',
    opt: [
      { t: 'Bildschirm ausschalten', zeit: 3, info: 'Schwarzer Bildschirm. Sieht seriös aus.' },
      { t: 'Bildschirmschoner mit Firmenlogo', zeit: 10, kunde: 6, info: 'Das Logo schwebt durchs Bild. Werbung!' },
      { t: 'Takes nochmal drehen', zeit: 30, kunde: 3, info: 'Sicher ist sicher.' }
    ],
    ignor: { kunde: -15, info: 'Die Gehälter sind jetzt im Imagefilm. Ups.' } },

  // ---------- skurril ----------
  { id: 'influencer', typ: 'skurril', an: 'kunde', titel: 'Live-Stream',
    text: 'Die Nichte des Chefs ist Influencerin und streamt den Dreh live. 12 Zuschauer. Einer davon ist ihre Oma.',
    opt: [
      { t: 'Mitmachen und in die Kamera winken', stimm: 6, kunde: 4, info: 'Die Oma winkt zurück. Herzlich.' },
      { t: 'Freundlich bitten, aufzuhören', kunde: -4, info: 'Sie postet: „Filmleute sind voll unnett.“' },
      { t: 'Sie moderiert ein Making-of', zeit: 15, risiko: { p: 0.5, gut: { kunde: 12, info: 'Das Making-of geht viral. 40 Aufrufe!' }, schlecht: { zeit: 15, info: 'Sie filmt nur sich selbst.' } } }
    ],
    ignor: { zeit: 10, info: 'Sie fragt jeden einzelnen, was er gerade macht.' } },
  { id: 'tauben', typ: 'skurril', an: 'kamera', zone: 'aussen', titel: 'Taubenschwarm',
    text: 'Ein Taubenschwarm hat das Firmenschild als neuen Stammplatz entdeckt. Und markiert es.',
    opt: [
      { t: 'Schild putzen, Tauben verscheuchen', zeit: 20, stimm: -3, info: 'Sauber. Bis die Tauben zurückkommen.' },
      { t: 'Tauben sind jetzt Teil der Totale', kunde: -3, qual: 1, info: 'Fliegende Tauben in Zeitlupe. Poesie.' },
      { t: 'Gummi-Uhu aufstellen', geld: -25, zeit: 10, skill: 'runner', info: 'Der Uhu wirkt. Die Tauben flüchten. Der Hausmeister auch.' }
    ],
    ignor: { qual: -1, info: 'Das Schild ist jetzt fleckig. In HD.' } },
  { id: 'katze', typ: 'skurril', an: 'licht', titel: 'Bürokatze',
    text: 'Die Bürokatze Mausi legt sich auf die warme Lampe. Sie hat nicht vor, wieder aufzustehen.',
    opt: [
      { t: 'Mit Leckerli weglocken', geld: -5, zeit: 10, info: 'Mausi folgt dem Leckerli. Und dann dir. Den ganzen Tag.' },
      { t: 'Zweite Lampe nur für Mausi', geld: -30, zeit: 10, stimm: 6, info: 'Mausi hat jetzt ihr eigenes Spa.' },
      { t: 'Mausi wird Firmen-Maskottchen', kunde: 8, zeit: 15, info: 'Mausi im Imagefilm. Die Klickzahlen explodieren.' }
    ],
    ignor: { zeit: 20, info: 'Mausi schläft. Ihr wartet. Mausi schläft weiter.' } },
  { id: 'yoga', typ: 'skurril', an: 'darst', titel: 'Büro-Yoga',
    text: 'Die Marketingabteilung macht ihr Mittags-Yoga. Mitten im Bild. In Zeitlupe. Mit Klangschale.',
    opt: [
      { t: 'Yoga als „Work-Life-Balance“ filmen', kunde: 8, zeit: 10, info: 'Der herabschauende Hund ist jetzt im Imagefilm.' },
      { t: 'Crew macht mit', zeit: 15, stimm: 12, info: 'Entspannte Crew. Der Ton schläft fast ein.' },
      { t: 'Um Verlegung bitten', kunde: -5, zeit: 5, info: 'Ommmm... nein.' }
    ],
    ignor: { zeit: 20, info: 'Sonnengruß. Zwanzig Minuten lang.' } },
  { id: 'geburtstag', typ: 'skurril', an: 'kunde', titel: 'Geburtstag',
    text: 'Im Büro hat jemand Geburtstag. Alle singen. Schief. Mehrstimmig. Mit Kuchen.',
    opt: [
      { t: 'Mitsingen und Kuchen essen', zeit: 15, stimm: 10, info: 'Leckerer Kuchen. Schlimmer Gesang.' },
      { t: 'Das Ständchen filmen', zeit: 10, kunde: 8, info: '„Familiäres Betriebsklima.“ Perfekt fürs Video.' },
      { t: 'Weiterdrehen, im Hintergrund wird gesungen', qual: -1, stimm: -4, info: 'Man hört „Zum Geburtstag viel Glück“ in jedem Take.' }
    ],
    ignor: { zeit: 15, info: 'Alle essen Kuchen. Auch ohne euch.' } },
  { id: 'zauber', typ: 'skurril', an: 'chef', titel: 'Der Zaubertrick',
    text: 'Der Chef besteht darauf, im Imagefilm einen Zaubertrick vorzuführen. Er zieht eine Münze aus dem Ohr des Kameramanns.',
    opt: [
      { t: 'Zaubertrick drehen, später rausschneiden', zeit: 15, kunde: 6, info: 'Er ist glücklich. Der Schnitt wird es auch sein.' },
      { t: 'Zaubertrick als Abspann', zeit: 10, kunde: 10, qual: -1, info: '„Kowalski – wir zaubern Lösungen.“ Hmm.' },
      { t: 'Ehrlich sagen: passt nicht', kunde: -10, stimm: 3, info: 'Er zaubert seine gute Laune weg.' }
    ],
    ignor: { zeit: 15, info: 'Er zaubert trotzdem. Dreimal.' } },
  { id: 'pizzadrohne', typ: 'skurril', an: 'runner', titel: 'Pizza von oben',
    text: 'Eine Lieferdrohne landet mitten im Set und bringt vier Pizzen. Niemand hat Pizza bestellt.',
    opt: [
      { t: 'Pizza essen, Fragen später', stimm: 10, zeit: 10, info: 'Salami. Lecker. Irgendwo hungert jetzt jemand.' },
      { t: 'Zurückschicken', zeit: 5, info: 'Die Drohne fliegt beleidigt davon.' },
      { t: 'Pizza-Drohne in den Film einbauen', kunde: -4, stimm: 4, info: 'Der Kunde stellt Schrauben her. Keine Pizza.' }
    ],
    ignor: { stimm: -3, info: 'Die Pizzen werden kalt. Traurig.' } },
  { id: 'kapelle', kunde: ['kowalski'], typ: 'skurril', an: 'ton', titel: 'Werkskapelle',
    text: 'Die Werkskapelle probt im Nebenraum für die Firmenfeier. Ein Schlager. In Blech. In Dauerschleife.',
    opt: [
      { t: 'Kapelle als Musik für den Film', kunde: 10, risiko: { p: 0.5, gut: { info: 'Eigene Firmenhymne! Der Chef weint.' }, schlecht: { qual: -1, info: 'Die Tuba war zu laut. Viel zu laut.' } } },
      { t: 'Probe gegen Freibier verschieben', geld: -40, zeit: 5, info: 'Die Kapelle macht Pause. Mit Bier.' },
      { t: 'Zwischen den Liedern drehen', zeit: 25, skill: 'ton', info: 'Zwischen Strophe drei und vier. Geht.' }
    ],
    ignor: { qual: -1, info: 'Blasmusik auf jedem Take.' } },
  { id: 'sw', typ: 'skurril', an: 'kamera', titel: 'Schwarz-Weiß',
    text: 'Der Praktikant hat die Kamera auf Schwarz-Weiß gestellt. „Kunst“, sagt er. Seit einer Stunde.',
    opt: [
      { t: 'Zurückstellen, Takes nochmal drehen', zeit: 30, skill: 'kamera', info: 'Wieder bunt. Die Zeit ist weg.' },
      { t: 'Dem Kunden als „Retro-Look“ verkaufen', risiko: { p: 0.5, gut: { kunde: 10, info: '„Edel!“, sagt der Kunde. Glück gehabt.' }, schlecht: { kunde: -12, info: '„Unser Logo ist blau!“, sagt der Kunde.' } } },
      { t: 'Später einfärben lassen', geld: -150, info: 'Die Postproduktion lacht. Und schreibt eine Rechnung.' }
    ],
    ignor: { kunde: -10, info: 'Grau statt blau. Der Kunde ist irritiert.' } },
  { id: 'saugroboter', typ: 'skurril', an: 'kunde', titel: 'Saugroboter Horst',
    text: 'Der Saugroboter Horst fährt ständig durchs Bild. Er hat einen Namen und einen eigenen Willen.',
    opt: [
      { t: 'Horst ausschalten', zeit: 5, stimm: -2, info: 'Horst schläft. Die Kollegen sind traurig.' },
      { t: 'Horst bekommt ein Firmenlogo aufgeklebt', zeit: 10, kunde: 6, info: 'Horst fährt jetzt Werbung.' },
      { t: 'Horst in eine Kiste sperren', risiko: { p: 0.5, gut: { info: 'Horst ist ruhig.' }, schlecht: { zeit: 15, info: 'Horst entkommt. Er hatte einen Plan.' } } }
    ],
    ignor: { qual: -1, info: 'Horst ist in jedem Take. Er hat Fans.' } },
  { id: 'ballons', typ: 'skurril', an: 'licht', titel: 'Luftballons',
    text: '200 Firmen-Luftballons sind versehentlich losgelassen worden. Sie hängen an der Decke. Vor den Lampen.',
    opt: [
      { t: 'Alle einzeln runterholen', zeit: 25, stimm: 5, info: 'Ballons gerettet. Die Crew hat Muskelkater.' },
      { t: 'Ballons als Deko nutzen', kunde: 6, qual: -1, info: 'Festlich! Aber schummrig.' },
      { t: 'Mit der Nadel arbeiten', zeit: 15, stimm: -5, info: '200 Mal Peng. Der Ton hat Tinnitus.' }
    ],
    ignor: { qual: -1, info: 'Bunte Schatten überall.' } },
  { id: 'winker', typ: 'skurril', an: 'darst', titel: 'Der Winker',
    text: 'Ein Mitarbeiter will unbedingt ins Bild. Er winkt in jede Kamera. Auch in die vom Sicherheitsdienst.',
    opt: [
      { t: 'Ihm eine Mini-Rolle geben', zeit: 10, stimm: 4, kunde: 3, info: 'Er spielt „Kollege, der winkt“. Oscarreif.' },
      { t: 'Ihn mit einer Aufgabe wegschicken', skill: 'runner', zeit: 5, info: 'Er soll „den Kabelhalter holen“. Gibt es nicht. Er sucht noch.' },
      { t: 'Ignorieren', qual: -1, info: 'Er winkt. In jedem Take.' }
    ],
    ignor: { qual: -1, info: 'Er winkt. In jedem Take.' } },
  { id: 'autokran', typ: 'skurril', an: 'kamera', zone: 'aussen', titel: 'Autokran',
    text: 'Ein Autokran parkt direkt vor dem Firmenschild. Er bleibt bis 16 Uhr. Der Fahrer macht Brotzeit.',
    opt: [
      { t: 'Kranfahrer überreden', zeit: 10, risiko: { p: 0.5, gut: { info: 'Er fährt ein Stück vor. Gegen eine Breze.' }, schlecht: { zeit: 25, info: 'Brotzeit ist heilig.' } } },
      { t: 'Kran für eine Kranfahrt nutzen', geld: -100, zeit: 20, qual: 1, kunde: 8, info: 'Kamera am Kran! Spielberg-Feeling!' },
      { t: 'Totale von der anderen Seite', zeit: 15, skill: 'kamera', qual: -1, info: 'Man sieht das Schild schräg.' }
    ],
    ignor: { qual: -1, info: 'Ein gelber Kran im Imagefilm.' } },
  { id: 'gute_seite', typ: 'skurril', an: 'chef', titel: 'Die gute Seite',
    text: 'Der Chef will nur von links gefilmt werden. Rechts sei seine „Montagsseite“.',
    opt: [
      { t: 'Alles umbauen', zeit: 25, skill: 'licht', kunde: 8, info: 'Nur noch links. Er strahlt.' },
      { t: 'Kamera spiegeln (Trick!)', zeit: 5, skill: 'kamera', risiko: { p: 0.6, gut: { kunde: 6, info: 'Er merkt es nicht. Profi.' }, schlecht: { kunde: -8, info: 'Das Firmenlogo steht jetzt spiegelverkehrt.' } } },
      { t: '„Beide Seiten sind toll.“', kunde: -4, stimm: 2, info: 'Er glaubt dir nicht ganz.' }
    ],
    ignor: { kunde: -8, info: 'Er schmollt. Von beiden Seiten.' } },
  { id: 'zwilling', typ: 'skurril', an: 'darst', titel: 'Die Zwillingsschwester',
    text: 'Die Protagonistin hat ihre Zwillingsschwester mitgebracht. Die will auch mitspielen. Niemand kann sie unterscheiden.',
    opt: [
      { t: 'Beide spielen abwechselnd', zeit: 10, stimm: 6, risiko: { p: 0.5, gut: { kunde: 5, info: 'Doppelt so viel Energie!' }, schlecht: { qual: -1, info: 'Anschlussfehler. Die Frisuren sind verschieden.' } } },
      { t: 'Schwester wird Double', kunde: 3, info: 'Sie steht beim Einleuchten. Praktisch!' },
      { t: 'Schwester in die Kantine schicken', stimm: -3, info: 'Sie isst. Beleidigt.' }
    ],
    ignor: { zeit: 15, info: 'Wer war jetzt in welchem Take?' } },
  { id: 'obst', typ: 'skurril', an: 'runner', zone: 'kantine', titel: 'Requisiten-Obst',
    text: 'Jemand hat das Requisiten-Obst für die Kantinenszene aufgegessen. Die Spur aus Bananenschalen führt zum Ton.',
    opt: [
      { t: 'Runner kauft neues Obst', geld: -20, zeit: 15, skill: 'runner', info: 'Frisches Obst. Unter Bewachung.' },
      { t: 'Ton muss sich entschuldigen', stimm: -2, zeit: 5, info: 'Er sagt, das war Mausi.' },
      { t: 'Szene mit leeren Tellern', kunde: -5, info: '„Gesunde Ernährung: Fasten“.' }
    ],
    ignor: { qual: -1, info: 'Leere Obstschalen im Bild.' } },
  { id: 'bellen', typ: 'skurril', an: 'ton', titel: 'Hund bellt',
    text: 'Der Hund vom Nachbarn bellt bei jedem „Und bitte!“. Pünktlich. Wie ein Profi.',
    opt: [
      { t: 'Leise „bitte“ flüstern', zeit: 10, skill: 'regie', info: 'Der Hund hört es trotzdem. Aber schwächer.' },
      { t: 'Hund mit Wurst bestechen', geld: -5, zeit: 5, risiko: { p: 0.7, gut: { info: 'Der Hund ist jetzt im Team.' }, schlecht: { zeit: 15, info: 'Mehr Wurst = mehr Bellen.' } } },
      { t: 'Hund ist jetzt Teil des Sounddesigns', qual: -1, stimm: 4, info: 'Wuff. In Dolby.' }
    ],
    ignor: { qual: -1, info: 'Wuff. Auf jedem Take.' } },
  { id: 'koch_dj', typ: 'skurril', an: 'ton', zone: 'kantine', titel: 'DJ Koch',
    text: 'Der Kantinenkoch legt mittags auf. Techno. 140 BPM. Dazu Gulasch.',
    opt: [
      { t: 'Musik leiser drehen lassen', zeit: 5, risiko: { p: 0.6, gut: { info: 'Er dreht leiser. Er ist enttäuscht.' }, schlecht: { zeit: 15, info: 'Er dreht lauter. Missverständnis.' } } },
      { t: 'Kantinenszene mit Party-Stimmung', kunde: 5, qual: -1, info: 'Rave in der Kantine. Mutiges Image.' },
      { t: 'Koch bekommt Credits im Abspann', zeit: 10, stimm: 5, info: 'Er dreht leiser und strahlt.' }
    ],
    ignor: { qual: -1, info: 'Bumm-bumm-bumm in der Kantine.' } },
  { id: 'zwerge', typ: 'skurril', an: 'kamera', zone: 'aussen', titel: 'Gartenzwerge',
    text: 'Jemand hat vier Gartenzwerge vor das Firmenschild gestellt. Mit Sonnenbrillen.',
    opt: [
      { t: 'Zwerge wegräumen', zeit: 10, info: 'Zwerge weg. Einer fehlt. Wo ist er?' },
      { t: 'Zwerge stehen lassen', risiko: { p: 0.5, gut: { kunde: 10, info: '„Humor! Das macht uns sympathisch!“' }, schlecht: { kunde: -10, info: '„Wir sind doch keine Zwerge!“' } } },
      { t: 'Zwerge als Crew-Maskottchen behalten', stimm: 8, zeit: 5, info: 'Jeder bekommt einen Zwerg. Seltsames Glück.' }
    ],
    ignor: { kunde: -5, info: 'Zwerge im Imagefilm. Unklar, warum.' } },
  { id: 'betriebsrat', typ: 'skurril', an: 'regie', titel: 'Der Betriebsrat',
    text: 'Der Betriebsrat möchte prüfen, ob die Crew genug Pausen bekommt. Mit einem Formular. In dreifacher Ausfertigung.',
    opt: [
      { t: 'Formular ausfüllen', zeit: 15, info: 'Alles korrekt. Er stempelt zufrieden.' },
      { t: 'Ihn zum Kaffee einladen', geld: -5, zeit: 10, stimm: 3, info: 'Er erzählt vom Tarifvertrag. Spannend. Irgendwie.' },
      { t: 'Spontan 10 Minuten Pause machen', zeit: 10, stimm: 8, info: 'Er ist begeistert. Die Crew auch.' }
    ],
    ignor: { zeit: 20, info: 'Er wartet. Mit Formular.' } },
  { id: 'cut', typ: 'skurril', an: 'kunde', titel: '„Cut!“',
    text: 'Der Kunde ruft mitten im Take „Cut!“. Er findet das Wort einfach toll.',
    opt: [
      { t: 'Ihm ein eigenes Wort geben: „Prima!“', kunde: 6, zeit: 5, info: 'Er ruft jetzt „Prima!“. Stört weniger.' },
      { t: 'Freundlich erklären, wer „Cut“ ruft', kunde: -3, skill: 'regie', info: 'Er versteht. Ein bisschen.' },
      { t: 'Er darf einmal richtig „Action“ rufen', zeit: 5, kunde: 10, stimm: 3, info: 'Sein großer Moment. Er ist gerührt.' }
    ],
    ignor: { zeit: 20, info: 'Cut. Cut. Cut.' } },
  { id: 'glanz', typ: 'skurril', an: 'chef', titel: 'Der Glanz',
    text: 'Die Maske ist nicht gekommen. Die Stirn des Chefs glänzt wie eine frisch polierte Bowlingkugel.',
    opt: [
      { t: 'Runner besorgt Puder', geld: -15, zeit: 15, skill: 'runner', info: 'Matt und makellos.' },
      { t: 'Mit Küchenpapier abtupfen', zeit: 5, qual: -1, info: 'Weniger Glanz. Etwas Fussel.' },
      { t: 'Licht weicher machen', zeit: 10, skill: 'licht', info: 'Weiches Licht verzeiht alles.' }
    ],
    ignor: { qual: -1, info: 'Die Stirn reflektiert die Lampe ins Objektiv.' } },
  { id: 'feueruebung', typ: 'skurril', an: 'regie', titel: 'Feuerübung',
    text: 'Ausgerechnet heute ist Feuerübung. Alle müssen raus. Mit Warnwesten. In geordneter Reihe.',
    opt: [
      { t: 'Mitmachen und Gruppenfoto drehen', zeit: 20, kunde: 8, info: '„Sicherheit zuerst“. Toller Clip.' },
      { t: 'Im Gebäude bleiben', risiko: { p: 0.3, gut: { info: 'Keiner merkt es.' }, schlecht: { kunde: -10, zeit: 15, info: 'Der Brandschutzbeauftragte ist nicht amüsiert.' } } },
      { t: 'Pause draußen machen', zeit: 20, stimm: 6, info: 'Sonne, frische Luft, Laune gut.' }
    ],
    ignor: { zeit: 25, info: 'Alle stehen draußen. 25 Minuten.' } },
  { id: 'pappaufsteller', typ: 'skurril', an: 'kunde', titel: 'Der Pappchef',
    text: 'Im Foyer steht ein lebensgroßer Pappaufsteller vom Chef. Der Kunde will ihn in jeder Szene sehen.',
    opt: [
      { t: 'Pappchef überall dazustellen', zeit: 15, kunde: 10, qual: -1, info: 'Der Pappchef ist der Star des Films.' },
      { t: 'Nur in einer Szene', zeit: 5, kunde: 4, info: 'Kompromiss. Der Pappchef lächelt.' },
      { t: 'Pappchef „versehentlich“ umwerfen', risiko: { p: 0.5, gut: { stimm: 6, info: 'Leider kaputt. Wie schade.' }, schlecht: { kunde: -12, info: 'Der echte Chef hat es gesehen.' } } }
    ],
    ignor: { kunde: -6, info: 'Der Kunde stellt ihn selbst überall auf.' } },
  { id: 'helium', typ: 'skurril', an: 'darst', titel: 'Heliumstimme',
    text: 'Vom Geburtstag nebenan hat die Protagonistin Helium aus einem Ballon geatmet. Sie klingt wie ein Zeichentrick-Eichhörnchen.',
    opt: [
      { t: 'Zehn Minuten warten', zeit: 10, stimm: 5, info: 'Stimme zurück. Lachmuskeln trainiert.' },
      { t: 'Einen Take so drehen', stimm: 10, kunde: -2, info: 'Bester Outtake des Jahres.' },
      { t: 'Szene tauschen', zeit: 5, skill: 'regie', info: 'Erst die Szene ohne Text. Clever.' }
    ],
    ignor: { zeit: 10, info: 'Piep-Stimme. Alle lachen. Niemand dreht.' } }
]);

// ---------- Ereignisse, die Zeit oder Geld sparen koennen (kreativ, aber mit Nebenwirkungen) ----------
// spar = Minuten, die die laufende Arbeit kuerzer wird; geld > 0 = Geld kommt rein
DS.EVENTS = DS.EVENTS.concat([
  { id: 'praktikant_idee', typ: 'real', an: 'runner', titel: 'Die Praktikanten-Idee',
    text: 'Der Praktikant schlägt vor, zwei Szenen in einer Einstellung zu drehen. Einfach die Kamera drehen. Alle schweigen. Es ist gar nicht dumm.',
    opt: [
      { t: 'Machen wir!', spar: 20, qual: -1, info: 'Zwei Szenen, ein Aufbau. Der Praktikant wächst zwei Zentimeter.' },
      { t: 'Regie prüft die Idee erst', zeit: 5, spar: 15, skill: 'regie', info: 'Regie verfeinert die Idee und nennt sie „meine Plansequenz“.' },
      { t: '„Danke, wir machen es wie geplant.“', stimm: -3, info: 'Der Praktikant notiert sich deinen Namen. Für später.' }
    ],
    ignor: { stimm: -2, info: 'Die Idee verpufft. Der Praktikant sortiert Kabel.' } },
  { id: 'handyfilm', typ: 'skurril', an: 'kamera', titel: 'Hochkant-Offensive',
    text: 'Der Kunde fragt, ob man nicht „einfach alles mit dem Handy“ drehen könnte. Hochkant. „Für Social Media.“',
    opt: [
      { t: 'Eine Szene hochkant mit dem Handy', spar: 25, qual: -2, kunde: 6, info: 'Fertig in Rekordzeit. Der Kunde liebt es. Die Kamera weint leise.' },
      { t: 'Zusätzlich ein Handy-Making-of', zeit: 10, kunde: 8, skill: 'runner', info: 'Der Runner filmt hochkant mit. Bonusmaterial!' },
      { t: 'Den Unterschied am Monitor zeigen', zeit: 8, skill: 'kamera', info: 'Der Kunde sieht es ein. Glaubt er.' }
    ],
    ignor: { kunde: -5, info: 'Der Kunde filmt jetzt selbst. Hochkant. Mit Daumen im Bild.' } },
  { id: 'einmal_take', typ: 'real', an: 'regie', titel: 'One Take Wonder',
    text: 'Die Mitarbeiterin vor der Kamera ist heute unfassbar gut. Erster Take, alles sitzt. Die Regie will trotzdem noch 14 Takes „zur Sicherheit“.',
    opt: [
      { t: '„Danke, ist im Kasten!“', spar: 15, risiko: { p: 0.75, gut: { kunde: 3, info: 'Der Take war perfekt. Alle gehen früher Mittag.' }, schlecht: { zeit: 20, info: 'Im Schnitt: Fliege auf der Nase. Nachdrehen.' } } },
      { t: 'Noch zwei Sicherheits-Takes', zeit: 5, spar: 8, info: 'Solide. Langweilig. Sicher.' },
      { t: 'Alle 14 Takes', zeit: 20, qual: 1, stimm: -5, info: 'Take 3 war der beste. Wie immer.' }
    ],
    ignor: { zeit: 15, info: 'Regie dreht alle 14. Natürlich.' } },
  { id: 'nachbar_licht', typ: 'skurril', an: 'licht', titel: 'Gratis-Sonne',
    text: 'Das Fenster gegenüber spiegelt die Sonne genau ins Set. Perfektes Licht. Kostenlos. Für ungefähr 20 Minuten.',
    opt: [
      { t: 'Sofort drehen, Lampen aus!', spar: 20, risiko: { p: 0.65, gut: { qual: 1, info: 'Traumhaftes Licht. Der Oberbeleuchter ist beleidigt.' }, schlecht: { zeit: 15, qual: -1, info: 'Eine Wolke. Und dann noch eine.' } } },
      { t: 'Mit Spiegeln nachhelfen', zeit: 5, spar: 12, skill: 'licht', info: 'Das Licht macht, was es soll. Selten.' },
      { t: 'Ignorieren, wir haben Lampen', info: 'Die Lampen sind auch schön. Sagen die Lampen.' }
    ],
    ignor: { info: 'Die Sonne zieht weiter. Ohne Groll.' } },
  { id: 'statist_profi', typ: 'skurril', an: 'kunde', titel: 'Der Ex-Schauspieler',
    text: 'Herr Bauer aus der Buchhaltung war früher Schauspieler. „Lindenstraße, 1994, Folge 412, Mann mit Hut.“ Er bietet sich an.',
    opt: [
      { t: 'Er spielt alle kleinen Rollen', spar: 15, geld: 80, kunde: -3, info: 'Spart Statisten-Gage. Er spielt jede Rolle mit Hut.' },
      { t: 'Eine Rolle, ohne Hut', zeit: 5, stimm: 4, info: 'Ohne Hut ist er ein anderer Mensch. Ein guter.' },
      { t: 'Höflich ablehnen', kunde: -2, info: 'Er trägt den Hut jetzt aus Protest.' }
    ],
    ignor: { zeit: 10, info: 'Er spielt trotzdem mit. Ungefragt. Im Hintergrund jeder Szene.' } },
  { id: 'sponsor', typ: 'skurril', an: 'runner', titel: 'Product Placement',
    text: 'Ein Energy-Drink-Vertreter steht vor der Tür. 300 Euro, wenn seine Dose in einer Szene zu sehen ist. „Nur ganz dezent.“',
    opt: [
      { t: 'Deal! Dose ins Bild', geld: 300, kunde: -10, info: '300 Euro. Die Dose ist größer als das Firmenlogo.' },
      { t: 'Nur im Making-of', geld: 100, info: '100 Euro. Er ist enttäuscht, zahlt aber.' },
      { t: 'Rauswerfen', stimm: -2, info: 'Er lässt eine Palette Dosen da. Die Crew ist jetzt sehr wach.' }
    ],
    ignor: { info: 'Er geht. Die Dose bleibt. Auf dem Tresen. Im Bild.' } },
  { id: 'drohne_kumpel', typ: 'real', an: 'kamera', titel: 'Kumpel mit Drohne',
    text: 'Der Kamera-Assi hat einen Kumpel mit Drohne in der Nähe. Der könnte die Außentotale in fünf Minuten fliegen. Genehmigung? „Klar. Also fast.“',
    opt: [
      { t: 'Fliegen lassen', spar: 20, geld: -50, risiko: { p: 0.6, gut: { kunde: 8, info: 'Epische Totale. Der Kunde will sie als Profilbild.' }, schlecht: { geld: -400, kunde: -5, info: 'Ordnungsamt. Bußgeld. Der Kumpel ist weg.' } } },
      { t: 'Nur mit Genehmigung', zeit: 15, skill: 'runner', info: 'Der Runner telefoniert. Es klappt. Erstaunlich.' },
      { t: 'Klassisch vom Dach', zeit: 10, skill: 'kamera', info: 'Vom Dach. Mit Höhenangst. Aber schön.' }
    ],
    ignor: { info: 'Der Kumpel fliegt trotzdem. Für sein eigenes Insta.' } },
  { id: 'catering_mitarbeiter', typ: 'skurril', an: 'runner', titel: 'Kantinen-Deal',
    text: 'Die Kantine bietet an, die Crew mitzuversorgen. Gratis. Einzige Bedingung: Ihr esst das Tagesgericht. Es heißt „Überraschung“.',
    opt: [
      { t: 'Catering abbestellen, Kantine nehmen', geld: 250, risiko: { p: 0.5, gut: { stimm: 5, info: 'Überraschung war Schnitzel. Jubel.' }, schlecht: { stimm: -12, info: 'Überraschung war Leber. Mit Rosinen.' } } },
      { t: 'Nur als Nachtisch', stimm: 3, info: 'Pudding für alle. Gute Entscheidung.' },
      { t: 'Danke, wir haben Catering', info: 'Die Köchin ist beleidigt. Merkt ihr am Kaffee.' }
    ],
    ignor: { info: 'Das Angebot verfällt. Die Überraschung bleibt ein Geheimnis.' } },
  { id: 'chef_express', typ: 'real', an: 'chef', titel: 'Chef hat es eilig',
    text: 'Der Chef muss früher weg und bietet an, seinen Text „einfach freier“ zu sprechen. Ohne Teleprompter. Ohne Plan. Mit Selbstvertrauen.',
    opt: [
      { t: 'Ein Take, frei Schnauze', spar: 20, risiko: { p: 0.55, gut: { kunde: 8, info: 'Authentisch! Die Marketingabteilung ist sprachlos.' }, schlecht: { kunde: -8, info: 'Er erzählt vom Golfurlaub. 6 Minuten.' } } },
      { t: 'Ton gibt Stichworte ins Ohr', zeit: 5, spar: 12, skill: 'ton', info: 'Knopf im Ohr. Er klingt wie ein Nachrichtensprecher.' },
      { t: 'Er bleibt, wie geplant', kunde: -4, info: 'Er bleibt. Er schaut ständig auf die Uhr.' }
    ],
    ignor: { kunde: -6, info: 'Der Chef geht einfach. Mitten im Satz.' } },
  { id: 'gleiche_ecke', typ: 'real', an: 'licht', titel: 'Licht steht schon',
    text: 'Der Beleuchter merkt: Das Licht vom Vormittag passt eigentlich auch für die nächste Szene. Wenn man die Pflanze etwas dreht.',
    opt: [
      { t: 'Pflanze drehen, Licht bleibt', spar: 15, info: 'Gleiches Licht, andere Pflanze. Niemand wird es merken.' },
      { t: 'Halb umbauen', spar: 8, qual: 1, skill: 'licht', info: 'Kompromiss mit Stil.' },
      { t: 'Alles neu leuchten', zeit: 10, qual: 1, info: 'Perfekt. Langsam. Perfekt.' }
    ],
    ignor: { info: 'Es wird komplett neu geleuchtet. Aus Prinzip.' } },
  { id: 'aushilfe', typ: 'skurril', an: 'runner', titel: 'Die Aushilfe',
    text: 'Eine Schülerpraktikantin vom Kunden will helfen. Sie trägt alles. Schnell. Leider auch Sachen, die stehen bleiben sollten.',
    opt: [
      { t: 'Sie hilft beim Umbau', spar: 15, risiko: { p: 0.6, gut: { stimm: 4, info: 'Turbo-Umbau! Sie bekommt eine Kappe.' }, schlecht: { zeit: 15, info: 'Sie hat die Kamera „ordentlich weggeräumt“. Im Keller.' } } },
      { t: 'Sie bringt Kaffee', stimm: 5, info: 'Bester Kaffee des Tages. Sie bleibt.' },
      { t: 'Zurück ins Büro schicken', kunde: -2, info: 'Sie macht jetzt Ablage. Traurig.' }
    ],
    ignor: { zeit: 5, info: 'Sie trägt ungefragt Stative durch die Gegend.' } },
  { id: 'versicherung', typ: 'skurril', an: 'kunde', titel: 'Rabatt-Angebot',
    text: 'Der Kunde bietet 200 Euro mehr, wenn sein Hund Bruno „kurz“ in jeder Szene vorkommt. Bruno ist eine Dogge. Bruno sabbert.',
    opt: [
      { t: 'Bruno spielt mit', geld: 200, zeit: 10, qual: -1, info: '200 Euro. Ein Objektiv ist nicht mehr zu retten.' },
      { t: 'Bruno nur im Abspann', geld: 80, info: 'Bruno im Abspann. Er ist der Star.' },
      { t: 'Kein Hund am Set', kunde: -5, info: 'Bruno bellt vom Auto aus. Den ganzen Tag.' }
    ],
    ignor: { zeit: 10, info: 'Bruno kommt trotzdem. Er legt sich auf das Kabel.' } },
  // ---------- passend zum jeweiligen Kunden ----------
  { id: 'stapler', typ: 'real', an: 'ton', kunde: ['kowalski'], titel: 'Gabelstapler',
    text: 'Im Hof piept ein Gabelstapler beim Rückwärtsfahren. Er fährt nur rückwärts. Den ganzen Tag. Mit Schrauben.',
    opt: [
      { t: 'Fahrer mit Kaffee bestechen', geld: -10, zeit: 5, skill: 'runner', info: 'Er macht Pause. Eine lange.' },
      { t: 'Den Stapler mit ins Bild nehmen', spar: 10, kunde: 5, info: 'Echte Industrie! Der Chef ist gerührt.' },
      { t: 'Ton filtert das raus', zeit: 10, skill: 'ton', info: 'Piep weg. Fast.' }
    ],
    ignor: { qual: -1, info: 'Jeder Satz endet jetzt mit Piepen.' } },
  { id: 'schichtsirene', typ: 'skurril', an: 'regie', kunde: ['kowalski'], titel: 'Schichtwechsel',
    text: 'Die Werkssirene heult zum Schichtwechsel. 80 Leute in Blaumännern strömen durchs Set. Sie winken.',
    opt: [
      { t: 'Als Massenszene drehen', spar: 15, kunde: 6, info: 'Gratis-Statisten! 80 Stück. Alle winken.' },
      { t: 'Warten, bis alle durch sind', zeit: 15, info: 'Nach 15 Minuten ist die Halle leer. Fast.' },
      { t: 'Absperrband spannen', zeit: 5, stimm: -3, skill: 'runner', info: 'Man klettert drüber. Freundlich.' }
    ],
    ignor: { zeit: 15, info: 'Schichtwechsel. Mitten durch den Take.' } },
  { id: 'kapelle_k', typ: 'skurril', an: 'ton', kunde: ['kowalski'], titel: 'Schrauben-Rap',
    text: 'Der Azubi hat einen Rap über Schrauben geschrieben. „M8 – das macht“. Er will ihn unbedingt vortragen.',
    opt: [
      { t: 'Als Abspann-Musik nehmen', spar: 5, geld: 150, kunde: 4, info: 'Keine Musik-Lizenz nötig! Es ist ein Ohrwurm. Leider.' },
      { t: 'Einmal anhören', zeit: 5, stimm: 6, info: 'Standing Ovations. Von der Gans.' },
      { t: 'Später, später', stimm: -2, info: 'Er rappt leise weiter. Während der Takes.' }
    ],
    ignor: { zeit: 5, info: 'Er rappt trotzdem. Laut.' } },
  { id: 'mehlstaub', typ: 'real', an: 'licht', kunde: ['kruemel'], titel: 'Mehlstaub',
    text: 'Jemand hat einen Sack Mehl als Deko ins Foyer gestellt. Und ihn umgeworfen. Das Licht hat jetzt „Atmosphäre“.',
    opt: [
      { t: 'Als Kino-Nebel nutzen', spar: 10, qual: 1, stimm: -2, info: 'Sieht toll aus. Alle niesen.' },
      { t: 'Aufsaugen', zeit: 15, skill: 'runner', info: 'Der Staubsauger klingt danach wie ein Bäcker.' },
      { t: 'Weitermachen, wird schon', qual: -1, info: 'Alles leicht weiß. Wie ein Wintermärchen. Im Juli.' }
    ],
    ignor: { qual: -1, info: 'Die Kamera ist jetzt paniert.' } },
  { id: 'broetchen', typ: 'skurril', an: 'runner', kunde: ['kruemel'], titel: 'Brötchen-Lawine',
    text: 'Der Chef hat 400 Brötchen für den Dreh bestellt. „Für das Gefühl.“ Sie liegen überall. Auch auf der Kamera.',
    opt: [
      { t: 'Statt Catering: Brötchen!', geld: 200, stimm: -4, info: '200 Euro gespart. Die Crew kann keine Brötchen mehr sehen.' },
      { t: 'Als Deko in jede Szene', kunde: 6, zeit: 10, info: 'Sehr thematisch. Sehr, sehr viele Brötchen.' },
      { t: 'An die Nachbarn verteilen', zeit: 10, stimm: 4, skill: 'runner', info: 'Die Nachbarn lieben euch. Ruhe beim Dreh!' }
    ],
    ignor: { zeit: 5, info: 'Jemand tritt auf ein Brötchen. Mitten im Take. Knirsch.' } },
  { id: 'teigmaschine', typ: 'real', an: 'ton', kunde: ['kruemel'], titel: 'Die Knetmaschine',
    text: 'Im Keller testet jemand die neue Teigknetmaschine. Das ganze Haus vibriert im Takt. Wumm. Wumm. Wumm.',
    opt: [
      { t: 'Im Takt schneiden (Musikvideo-Look)', spar: 10, kunde: -3, qual: 1, info: 'Sehr modern. Der Chef versteht es nicht.' },
      { t: 'Runner fragt freundlich', zeit: 8, skill: 'runner', info: 'Die Maschine macht Mittag. Der Teig ruht.' },
      { t: 'Ton dämpft mit Decken', zeit: 12, skill: 'ton', info: 'Decken überall. Gemütlich.' }
    ],
    ignor: { qual: -1, info: 'Wumm. Wumm. Wumm. In jeder Szene.' } },
  { id: 'frist', typ: 'real', an: 'kunde', kunde: ['pfennig'], titel: 'Abgabefrist',
    text: 'Heute ist Steuer-Abgabefrist. Alle Mitarbeiter rennen panisch durchs Bild. Mit Aktenordnern. Im Laufschritt.',
    opt: [
      { t: 'Als „dynamisches Team“ drehen', spar: 10, kunde: 4, info: 'Hektik sieht im Film aus wie Leidenschaft.' },
      { t: 'Szene verschieben', zeit: 15, info: 'Nach 15 Minuten ist die Frist vorbei. Ruhe.' },
      { t: 'Runner hilft beim Kopieren', zeit: 10, stimm: 3, skill: 'runner', info: 'Der Runner kann jetzt Umsatzsteuer.' }
    ],
    ignor: { zeit: 10, info: 'Ein Ordner fliegt durchs Bild. Dann zwei.' } },
  { id: 'taschenrechner', typ: 'skurril', an: 'chef', kunde: ['pfennig'], titel: 'Taschenrechner-Solo',
    text: 'Dr. Pfennig möchte im Film zeigen, wie schnell er Kopfrechnen kann. Er bietet an, dafür die Kalkulation zu prüfen. Gratis.',
    opt: [
      { t: 'Deal: er prüft das Budget', geld: 250, zeit: 10, kunde: 5, info: 'Er findet 250 Euro. Und rechnet im Bild 17 × 23. Stolz.' },
      { t: 'Kurzer Gag am Ende', zeit: 5, kunde: 3, info: 'Er rechnet. Er hat recht. Applaus.' },
      { t: '„Lieber nicht.“', kunde: -4, info: 'Er rechnet jetzt beleidigt im Kopf weiter.' }
    ],
    ignor: { zeit: 5, info: 'Er rechnet trotzdem vor. Laut.' } },
  { id: 'aktenturm', typ: 'skurril', an: 'licht', kunde: ['pfennig'], titel: 'Der Aktenturm',
    text: 'Im Büro steht ein Turm aus Akten, zwei Meter hoch. Der Beleuchter will eine Lampe darauf stellen. „Spart ein Stativ.“',
    opt: [
      { t: 'Lampe auf die Akten', spar: 10, risiko: { p: 0.6, gut: { info: 'Hält. Steuerrecht ist stabil.' }, schlecht: { zeit: 20, kunde: -5, info: 'Der Turm fällt. 2019 bis 2021 sind jetzt gemischt.' } } },
      { t: 'Akten als Deko lassen', kunde: 3, info: 'Sieht sehr nach Arbeit aus. Perfekt.' },
      { t: 'Stativ holen', zeit: 8, skill: 'runner', info: 'Sicher ist sicher.' }
    ],
    ignor: { info: 'Der Turm wackelt bedrohlich. Den ganzen Tag.' } }
]);
