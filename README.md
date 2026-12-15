# Drehschluss – Der Drehtag-Simulator

Tycoon-Spiel mit Humor: Du bist Aufnahmeleiter. Abends planst du, am Drehtag rettest du live den Dreh.
Browserspiel mit Phaser 3, 480×270 Pixel-Art, Deutsch, läuft auf dem Handy (quer, Touch) und am PC.

## Starten
- **Als App (Handy/PC):** https://robo7722.github.io/Drehschluss/ öffnen → im Titel „▼ Als App installieren“ (oder Browser-Menü „App installieren“ / „Zum Startbildschirm“). Läuft danach offline im Vollbild.
- **Einfach:** `dist/Drehschluss-0.3.3.html` doppelklicken (eine Datei, alles drin, läuft offline).
- **Entwicklung:** `index.html` im Browser öffnen (lädt `lib/` und `src/` einzeln).
- **Einzeldatei neu bauen:** `node tools/build.js`

## Stand: Version 0.1 (Meilenstein 1)
Stufe 1 „Imagefilm“ ist komplett durchspielbar:
1. Titelbildschirm mit Karriere-Stand, Ton an/aus, Karriere löschen
2. Planung am Vorabend: Briefing mit Wetterbericht, Crew wählen (5 Rollen × 3 Kandidaten mit Stärke, Gage und Eigenheit, Top-Leute erst ab bestimmtem Ruf), Dispo per ▲▼ ordnen (5 Szenen + Mittagspause), Drehbeginn 07:00–09:30, Live-Schätzung mit Warnungen
3. Drehtag: isometrisches Firmengebäude (Büro, Foyer, Kantine, Meetingraum, Außen), Crew läuft zu den Motiven, Uhr mit Tempo II / ▶ / ▶▶ / ▶▶▶, 9–11 zufällige Ereignisse (halb realistisch, halb skurril) als Sprechblasen mit je 3 Lösungen, dazu Sonderereignisse (Regen bei Außenszene, Chef muss um 13 Uhr weg, 6 Stunden ohne Pause)
4. Drehschluss: Wertung nach Kunde, Stimmung, Budget, Zeit → 1–5 Klappen mit witzigem Kommentar → Geld und Ruf für die Karriere
5. Speichern im Browser (`localStorage`)

## Neu in 0.2
- Dispo mit Zeitstrahl (07–21 Uhr), Zeitfenstern für Chef, Kantine, Regen und Feierabend-Linie, klaren Warnungen pro Zeile und Erklärung zur gewählten Zeile
- Überstunden nach 10 Std. Arbeit ab Drehbeginn (Pausen zählen nicht) statt pauschal ab 18 Uhr
- Live-Zeitplan am Drehtag: Vorlauf/Verzug gegenüber der Dispo, voraussichtliches Ende, Feierabend; auch im Ereignis-Dialog
- Probleme deutlich: blinkendes „tippen!“ über der Blase, gelber antippbarer Balken oben mit Restzeit, einmalige Erklärung beim ersten Problem
- Speichersystem: 3 Spielstände, Speichern jederzeit (auch mitten im Drehtag, Menü ☰), Autospeichern alle 30 Spielminuten, Export/Import als Datei

Drei wechselnde Kunden: Schrauben Kowalski GmbH, Bäckerei Krümel & Söhne, Steuerkanzlei Dr. Pfennig.

## Android-App (APK)

App-Version 2: Vibration beim Klappenschlag (Brücke `DrehApp`). Installierte Version-1-Apps bieten das Update beim Start an.

- Download: `Drehschluss.apk` auf der Spielseite (https://robo7722.github.io/Drehschluss/Drehschluss.apk).
- Die App lädt immer die Live-Version: Das Spiel prüft beim Start auf Updates und aktualisiert sich selbst; danach läuft es auch offline. Ohne Netz beim allerersten Start startet die mitgelieferte Version.
- Die App selbst prüft beim Start `version.json` → `apk`. Ist dort eine höhere Zahl als die eigene, bietet sie den Download der neuen APK an. Die Zahl steht in `android/apk-version.txt` und wird nur erhöht, wenn sich die App-Hülle ändert.
- Bauen: `ANDROID_HOME=… ./tools/apk.sh` (braucht build-tools 34, platform 34, Java und den Signaturschlüssel `~/.drehschluss.keystore`, der nicht im Repository liegt). Alle Updates müssen mit demselben Schlüssel signiert sein.

## Neu in 0.17.16
- Musik loopt jetzt im Takt: Titel, Planung und Drehtag laufen von vorn und springen dann auf einem Taktanfang an eine musikalisch passende Stelle zurück (vorher endete die Schleife mitten im Schlag). Punkte je Lied in `DS.MUSIK_SCHLEIFE`, Prüfung: `node tools/musikcheck.js`.

## Neu in 0.17.15
- Stufenaufstieg zeigt keinen Drehort mehr (jede Stufe hat mehrere Drehorte).

## Neu in 0.17.14
- Risiko-Antworten: Grundkosten und Ausgang werden zu einer Wirkung zusammengefasst (z. B. ♛-3 und ♛+10 = ♛+7). Zeit-Ersparnis von Risiko-Antworten wirkt jetzt auch. „Ging schief“ ist immer ein Nachteil (Gallileo „Profi gegen Laie“: Revanche kostet 15 Min.).
- Stufe heißt „Serie“ statt „Serie/Tatort“. Das Aufstiegsfenster zeigt den Drehort des ersten echten Auftrags der neuen Stufe.

## Neu in 0.17.13
- Budget-Wertung milder: volle Punkte schon bei 50 % Gewinnspanne (vorher 55 %).
- Sendung mit der Kuh (30.500 €) und Bauer sucht Sau (30.000 €) zahlen mehr. Vorher fraßen die Gagen fast das ganze Honorar, die Budget-Wertung fiel oft auf 0.
- Test-Bot: kluge Strategie gewichtet Geld wie die Wertung; Kostenposten für Test-Auswertungen (DETAIL=1).

## Neu in 0.17.12
- Economy: Zweite Ausbaustufen etwa 35 % günstiger (Catering 8.000, Headsets 12.000, LED-Wand 16.000, Werbekampagne 20.000, Technik-LKW 23.000, Agentur-Vertrag 29.000, Studiohalle 70.000 €).
- Firmenkosten gesenkt: Versicherung und Wartung je 2 % statt 3 %.
- Test-Bot bewertet Zeit-Ersparnis mit.

## Neu in 0.17.11
- Eine Antwort, eine Wirkung: Ereignis-Antworten wirken nur noch entweder auf den ♛ Kunden oder auf die ★ Qualität der Szene, nie auf beides. 197 Antworten mit beiden Folgen sind zu einem Kundenwert zusammengefasst (★1 = ♛3); wo das 0 ergab, bleibt ♛+1 oder ♛-1 in Richtung der Kundenreaktion.
- Folgen zeigen keine Verrechnung mehr, nur „♛+3“ oder „Szene ★-1“.

## Neu in 0.17.10
- Sendung mit der Kuh: „Heiß im Kuh-Kostüm“ klarer formuliert („Sie lehnt nur noch schwitzend am Kessel“).

## Neu in 0.17.9
- Qualität und Kunde in einer Anzeige: Oben rechts steht „Szene ★★★★ → ♛+2“, also die erwartete Qualität und was die Szene dem Kunden bringt. Die Zeile „Schnitt heute“ entfällt, der ♛-Balken oben zeigt das Gesamtbild.
- Ereignis-Folgen zeigen die Wirkung mit: „Szene ★-1 (→ ♛-3)“. „Im Kasten“ zeigt die Sterne und ♛ der fertigen Szene.

## Neu in 0.17.8
- Zeit sparen: 124 Ereignisse haben jetzt eine Abkürzung („Nur ein Take“, „Einfach weiterdrehen“ …), die 10–25 Min. spart, aber Qualität, Kunde, Laune oder Geld kostet. Jeder Auftrag hat mindestens ein Drittel solcher Ereignisse unter seinen eigenen.
- Eigenes Symbol für den Kunden: ♛ (der Kunde ist König). ★ steht jetzt nur noch für Qualität, Crew-Sterne und den Star.
- Tutorials an die neuen Anzeigen angepasst (Drehtag, Ereignisse, Crew, Wertung) und neues Tutorial „Szene im Kasten“, das die ★ Qualität erklärt. Geänderte Tutorials erscheinen noch einmal.

## Neu in 0.17.7
- Qualitäts-Folgen von Ereignissen in der Pause oder beim Warten gehen nicht mehr verloren: Sie zählen für die nächste Szene. Die Anzeige zeigt dann „nächste −1★“, das Ergebnis „Qualität −1 (nächste Szene)“.

## Neu in 0.17.6
- Qualitäts-Anzeige im Drehtag (oben rechts): „Szene ★★★★☆“ zeigt live die erwartete Qualität der laufenden Szene (Crew, Ereignis-Folgen, Hürden, Regen, Stimmung; ohne Zufall). Fällt ein Stern weg, blinkt die Anzeige rot, bei Gewinn grün.
- „Schnitt heute“ zeigt den Sterne-Schnitt aller heute gedrehten Szenen.
- Schrift: à/á werden wie é sauber dargestellt (z. B. „Déjà-vu“); Gallileo-Badekappe ohne Sonderzeichen.
- Tutorial: Zurück zur Dispo geht jederzeit über ☰ Menü.

## Neu in 0.17.5
- TV-Sendungs-Crew passt jetzt zum Fernsehen statt zum Naturfilm (Karriere und Schnellspiel): Pit Schwenk (TV-Kameramann), Hubert Kran (Kran-Kamera), Gustav Pegel (TV-Tonmeister), Jupp Ordner (Location-Scout), Tim Kärtchen, Hilde Häppchen. Neue Beschreibungen und Outfits ohne Safari-Hut.

## Neu in 0.17.4
- Neues Prüfwerkzeug tools/ereignisdialoge.js: öffnet jeden Ereignis-Dialog und jedes Ergebnis im Spiel und prüft, dass kein Text aus dem Kasten ragt.
- Geprüft: Gallileo, Sendung mit der Kuh und Bauer sucht Sau komplett (Texte, Dialoge, Ereignisse, Gameplay).

## Neu in 0.17.3
- Bauer sucht Sau näher am Original: Moderatorin Inka Pause besucht Landwirt Heinz, der beim Scheunenfest zwei Kandidatinnen für die Hofwoche wählt. Sau Berta ist eifersüchtig. Neue Szenen und 18 neue Ereignisse.
- Viel mehr Ereignisse: rund 290 neue, jeder Auftrag hat jetzt mindestens 14 eigene (TV-Sendungen und Serien 22+, Kinofilme 26+). Wiederholungen werden seltener.
- Gallileo: Die Tische an der Pommesbude stehen in einer Reihe.

## Neu in 0.17.2
- Gallileo: Moderatorin Funda ist den ganzen Tag dabei. Experte Dr. Gleitmann kommt an Tag 1 erst um 11 Uhr und muss an Tag 2 um 13 Uhr zurück an die Uni. Seine Szenen musst du in der Dispo einplanen.
- Gallileo: 12 neue Ereignisse (Zeitlupe, Fake-Check, Zahl der Woche, Badeschluss …), damit sich weniger wiederholt.

## Neu in 0.17.1

- Fehler behoben: „€ Abrechnung“ nach einem Zwischen-Drehtag (z. B. Tag 1 von 2) öffnete sich nicht – sie nutzte die Endwertung, die es erst nach dem letzten Tag gibt. Jetzt zeigt sie die Kosten dieses Drehtags (Gagen, Statisten, Stunts, Überstunden, Ereignisse). „Kosten heute“ in der Übersicht enthält jetzt auch die Gagen und stimmt mit der Abrechnung überein.

## Neu in 0.17.0 – Die Sendung mit der Kuh als echte Parodie

- **Neuer Drehort:** Statt Bienenwiese eine **Sachgeschichte in der Zahnpastafabrik Strahleweiß** – „Wie kommen die Streifen in die Zahnpasta?“, angelehnt an die Maus-Sachgeschichten. Set mit Mischraum (Kessel), Erzähl-Ecke (orangefarben, Riesen-Zahnpastatube), Werkskantine, Abfüllung (Fließbänder) und Laderampe. Neue Requisiten: Fließband, Riesen-Zahnpastatube.
- **Figuren wie im Original:** Erzähler Armin Melkwald (Star), die Redakteurin vom Kinderkanal (Kundin), die Kuh im Kostüm als Maskottchen. Titel „Streifen in der Zahnpasta“.
- **Szenen:** „Das war Englisch!“, Rein in den Mischkessel, Die Streifen-Maschine, Mittag in der Werkskantine, Der Laster an der Rampe · „Klingt komisch, ist aber so“, Die Kuh im Haarnetz, Tube für Tube am Band, Zahnputz-Test mit Kindern, Die Zahnpasta geht auf Reisen.
- **12 neue Ereignisse** (Das war Englisch, Klingt komisch, Betriebsgeheimnis, Heiß im Kuh-Kostüm, Haarnetz-Pflicht, Die Tube platzt, Laute Abfüllung, Warum?, Minze in der Luft, Der kleine blaue Esel, Falsche Streifen, Der Ohrwurm). Alle Bienen-Ereignisse entfernt, ländliche Ereignisse nur noch bei „Bauer sucht Sau“. Sonder-Szenario „Hitzefrei“ spielt jetzt in der Fabrikhalle.
- Kein Draußen-Set mehr; Drehort, Star-Kurzname („★ Armin da“) und alle Datenschichten angepasst.
- Geprüft: keine Bienen-Reste in den Spieldaten, Textcheck, Szenencheck (23/0), Machbarkeit 44/44, 12 Ereignisse × 3 Antworten, alle Briefings und 44 Dispos ohne Überlappung.

## Neu in 0.16.18

- **Zurück zur Dispo jederzeit:** Im Drehtag-Menü geht „◀ Zurück zur Dispo“ jetzt den ganzen Tag (vorher nur bis zur ersten Szene). Ist schon gedreht worden, beginnt der Drehtag danach von vorn – das Menü sagt es an. Damit lassen sich auch Drehtage neu planen, die vor einem Update begonnen wurden.

## Neu in 0.16.17 – Gallileo wie ein echter Beitrag

- Keine erfundenen Sendungsfiguren mehr: statt „Reporter Herr Fakt“ und „Bademeister Bodo“ gibt es die **Gallileo-Redakteurin** (Kundin), **Moderatorin Funda Vanrutsch** (Star, an beiden Drehtagen den ganzen Tag da) und **Physiker Dr. Gleitmann** als Experten. Der Bademeister ist nur noch Personal des Bades, ohne Namen.
- Alle 24 Gallileo-Ereignisse neu geschrieben (gleiche Spielwirkung, passende Rollen), alte Fassungen aus den Quelldateien entfernt.
- Wartepositionen im Spaßbad vor Rutsche und Becken gelegt – vorher standen Leute auf dem Becken.

## Neu in 0.16.16

- Gallileo-Titel „Gallileo: Wasserrutschen-Test“ (Gallileo bleibt im Titel, „Der große“ entfällt) – passt ganz in die Kopfzeile.

## Neu in 0.16.15

- Gallileo-Titel kurz „Wasserrutschen-Test“ – die Kopfzeile zeigt ihn jetzt ganz (vorher mit „…“ abgeschnitten).

## Neu in 0.16.14

- Alle Texte auf „TV-Sendung“ geprüft: Im laufenden Spiel (alle Daten, Ereignisse, Tutorials, Wendungen, Szenarien, Sets, Crew) kommt „Doku“/„Dokumentation“ nicht mehr vor. Auch die überschriebenen Grunddaten, Code-Kommentare und die Stufenübersicht im README sind umgestellt. Intern bleibt die Kennung `doku`.

## Neu in 0.16.13

- Stufe 4 heißt „TV-Sendung“ (statt „TV-Show“): passt zu Kuppelshow, Kindersendung und Wissensmagazin. Auftrag „Kuppelshow „Bauer sucht Sau““.

## Neu in 0.16.12

- Stufe 4 heißt jetzt **„TV-Show“** statt „Dokumentation“: „Bauer sucht Sau“ ist eine Kuppelshow, „Die Sendung mit der Kuh“ eine Kindersendung, „Gallileo“ ein Wissensmagazin. Texte angepasst („Kuppelshow“, „Kindersendung“, „der Sendung“), Berufe „Reportage-Filmer“, „TV-Kamerafrau“, „TV-Regisseur“. Intern bleibt die Kennung `doku`, Spielstände laufen weiter.

## Neu in 0.16.11

- Dispo-Legende und Hinweise nennen den Star jetzt bei allen Aufträgen beim Namen („★ Dr. Kolben da“, „★ Helene da“, „★ Gandulf da“ …) statt „Chef“, „Boss“ oder „Star“.
- Alle 44 Dispos (23 Aufträge, jeder Drehtag) automatisch vermessen: keine Überlappung, nichts ragt über den Rand. Bereichsnamen passen zu Sets und Szenen.

## Neu in 0.16.10

- Dispo: Bereichsname „Rutschenturm“ ragte ins Szenen-Symbol → „Rutsche“. Alle Bereichsnamen aller Sets vermessen (max. 64 px), alle passen.
- Star-Kurzname je Auftrag (`DS.chefKurz`): Legende und Hinweise zeigen „★ Funda da“ bzw. „Hilde“, „Kalle“ statt „Bauer“ bei allen Dokus.

## Neu in 0.16.9

- Gespeicherte Wendungen, die nicht zur Auftragsart passen (z. B. „Firmenjubiläum“ bei Gallileo aus einem Spielstand vor 0.16.8), werden beim Laden der Planung durch eine passende ersetzt. Laufende mehrtägige Drehs ab Tag 2 bleiben unverändert.

## Neu in 0.16.8

- **Fehler behoben: Wendungen wirkten nicht.** Seit 0.14.0 wurden Karriere-Wendungen nur angezeigt – eine zweite, später geladene Fassung von `DS.schnellMod` (nur Schnellspiel) überschrieb die richtige. Jetzt gelten Honorar-Zuschläge, müde oder gut gelaunte Crew, skeptische oder glückliche Kunden, mehr Ereignisse und der verkürzte Star-Termin wirklich. Das Schnellspiel ist unverändert.
- **Wendungen passend zur Auftragsart:** „Firmenjubiläum“ nur noch bei Imagefilm und Werbespot. „Tag der offenen Tür“ heißt jetzt „Schulklasse zu Besuch“ und passt überall.
- Alle 23 Briefings mit der längsten Wendung geprüft (keine Überlappung); Drehort „Gesperrte Autobahn“ gekürzt. Mit Star-Termin 11–14 Uhr bleiben alle 44 Drehtage machbar (`WENDUNG=kurzerstar node tools/machbarkeit.js`).

## Neu in 0.16.7

- **Drehort je Auftrag:** Vorher kam der Drehort aus der Auftragsart (alle Dokus „Sonnenhof (Bauernhof)“, alle Serien „Studio Babelsdorf“ …). Jetzt steht der richtige Ort da, z. B. „Spaßbad „Rutschenparadies““, „Bienenwiese am Feldrand“, „Gesperrte Autobahn hinterm Studio“ (`DS.ORTE`).
- **Briefing:** Bei einer Wendung oder einem Sonder-Szenario steht der Auftrag jetzt weiter da, die Wendung gelb darunter (vorher ersetzte sie den Auftragstext). Der Rest rutscht passend nach; bei wenig Platz entfällt zuerst die allgemeine Pausenregel.
- **Kopfzeile:** Lange Titel werden gekürzt, statt in die Konto-Anzeige zu ragen. Drehtag kompakt als „Tag 1/2“.

## Neu in 0.16.6

- **Tiere als Hürde:** Szenen mit Tieren (♞) werden jetzt wie Stunt, Statisten, Greenscreen und Ton gewertet – über den Runner. Ein ★5-Runner holt die Extra-Klappe, ★1–2 lassen die Tiere machen, was sie wollen. Damit lohnt ★5 auch bei den Dokus.
- Gallileo-Honorar 31.500 € (vorher 28.400 €).
- Bot-Vergleich Doku (kluge Entscheidungen): ★5 komplett Note Ø 74,7 / Kunde 88 / Budget 36 · ★4 komplett 71,7 / 77 / 43 · gemischt 71,7 / 84 / 44 (einmal 5 Klappen). Im Kino war gemischt am besten (79,3).

## Neu in 0.16.5 – ★5 macht den Unterschied

- **Hürden-Szenen** (Stunt, Statisten, Greenscreen, leiser Ton): Die Extra-Klappe holt nur noch ein ★5-Profi; ★3–4 meistern sie ohne Bonus, ★1–2 verpatzen sie. Crew-Hinweis: „★5 holt eine Klappe mehr“.
- **Pech beim Take** hängt an der Schlüsselrolle der Szene: ★3 16 %, ★4 8 %, ★5 0 %.
- **Meisterleistung:** Eine 5★-Szene mit ★5 in der Schlüsselrolle bringt beim Kunden +4 (sonst +2).
- „+Qualität“ der Regie +0,4 statt +0,5 (hebt eine reine ★4-Crew nicht mehr allein auf 5★).
- Allüren milder: ♥ –2 je Star (vorher –4).
- Bot-Vergleich (kluge Entscheidungen, Teilwertungen im Protokoll): Kino ★5-Crew Note Ø 76 / Kunde Ø 81 gegen ★4-Crew 74 / 72 – aber Budget 12 gegen 29. Bei der Doku (Budget zählt 30 %) ist die ★4-Crew klüger (77 gegen 69). ★5 ist besser, aber teuer; gemischte Crews mit ★5 in den Schlüsselrollen sind das Ziel.

## Neu in 0.16.4

- **Gallileo mit allen Klischees:** „Gallileo: Der große Wasserrutschen-Test“. Moderatorin Funda Vanrutsch ist der Star und rutscht im Selbstversuch selbst, Bademeister Bodo und Reporter Herr Fakt sind dabei. Szenen wie „Erstes Team im Rutschentest“, „So lang wie 0,8 Fußballfelder“, „XXL-Pommes im Fett-Check“, „Besucher in Fußballfeldern“, „Fake-Check: Macht Pommes schnell?“, „Fazit im Abendrot: Unglaublich!“.
- Neue Ereignisse: „Das erste Kamerateam“ (… das beim Rutschentest mitrutschen darf) und „Funda rutscht“ (mit Mikro, live moderiert).
- **Kundenerwartung je Stufe** (`DS.KUNDEN_ERWARTUNG`): Doku 0,3, Serie und Kino 0,5 (vorher 0,6 / 0,8 / 1,0). Gallileo hat zwei Hürden weniger.
- Bot-Test (kluge Entscheidungen, je 3 Aufträge): Doku bis Note 81, Serie bis 79, Kino bis 88 (5 Klappen). Top-Crew und ★4-Crew liegen gleichauf, die ★4-Crew hat mehr Geld übrig.

## Neu in 0.16.3

- **5 Klappen auf jeder Stufe erreichbar:** Der Stufenzuschlag der Klappen-Schwellen ist kleiner (+0,6 statt +2 Punkte je Stufe). 5 Klappen ab 84 (Imagefilm) bis 87 Punkten (Kino), 4 ab 70–73, 3 ab 55–58, 2 ab 42. Vorher brauchte das Kino 96 Punkte – praktisch unerreichbar.
- Bot-Test mit kluger Spielweise und Top-Crew: Imagefilm bis Note 87, Doku bis 78, Kino bis 80. Damit sind 4 Klappen solide und 5 Klappen mit sehr gutem Spiel drin.

## Neu in 0.16.2

- **10 weitere Gallileo-Ereignisse** rund ums Sendungsformat: Wie viele Fußballfelder?, Die Off-Stimme, Der Selbstversuch, Melone auf der Rutsche, Wie warm ist das Wasser?, Die 3D-Animation, Die Besserwisser, Der Beitragstitel, Experiment Schwimmnudel, Wir haben es getestet.
- Karriere-Bot: Strategie `WAHL=klug` (wählt wie ein guter Spieler).

## Neu in 0.16.1 – Gallileo im Spaßbad

- **Neue Folge:** „Gallileo: Wie schnell ist die Wasserrutsche?“ ersetzt die Käserei-Doku. Neues Set unter freiem Himmel: Rutschenturm mit Landebecken, Kasse, Pommesbude, Messstation mit Konsole und Grafik-Tafel, Liegewiese mit Bademeister-Hochsitz. Neue Requisiten: Wasserrutsche, Schwimmbecken, Sonnenliege, Hochsitz, Pommesbude.
- Neue Figuren: Bademeister Bodo (rot, mit Kappe) und eine Testschwimmerin; Reporter Herr Fakt bleibt. Zwei Drehtage mit neuen Szenen (Testfahrt mit Lichtschranke, Bodo rutscht selbst, Die große Grafik: 42 km/h! …). Beide Tage sind machbar.
- **12 neue Ereignisse** zur Folge (Rekord-Möwe, „Nicht rennen!“, Badekappe verkehrt herum, Fast wasserdicht, Mittagsansturm, Der Weltrekord, Das Quietschen, Alles glänzt, Arschbomben-Alarm, Keine Zahl, Das Drehkreuz, „Achtung, Wellen!“). Die Käse-Ereignisse sind entfernt.
- Ländliche Doku-Ereignisse (Kuh, Hahn, Hofkatze, Dorfkirche, Misthaufen …) kommen nur noch bei den Bauernhof-Dokus.
- **Balancing Geld gegen Zeit:** Ereigniskosten-Faktor gesenkt (Honorar/8.000, höchstens 8×: Doku ca. 3,5×, Serie ca. 4,5×). Bot-Vergleich auf Serien-Niveau: Sparfuchs (billigste Crew, löst mit Geld) Note Ø 67,8 · Top-Crew (teuerste Crew, löst mit Zeit) Ø 69,3 – beide Wege sind spielbar.
- Karriere-Bot: `CREW=billig|top` und `WAHL=geld|zeit` für Strategie-Vergleiche.

## Neu in 0.16.0 – Knappere Planung

- **Weniger Puffer:** Szenen dauern 12–20 % länger (je Stufe, `DS.SZENEN_ZEIT`). Sterne und Regie-Tempo machen weniger schneller (★5 nur noch 7 % statt 22 %, Regie-Tempo halb). Ein starker Beleuchter verkürzt Umbauten weniger. Die Arbeitszeit bleibt 10 Std.
  - Puffer mit bestem Plan (Median): ★3 mit stufentypischer Ausrüstung 35–65 Min., ★4 80–100 Min., ★5 mit voller Ausrüstung 120–140 Min. (vorher bis 223 Min.).
  - Alle 44 Drehtage bleiben mit ★3-Crew und stufentypischer Ausrüstung ohne Überstunden machbar (`tools/machbarkeit.js` prüft jetzt mit dieser Ausrüstung).
- **Upgrades abgeschwächt:** LED 10/18 % (vorher 15/25), Sprinter 5/10 % (10/20), Funk 8/15 % (15/25), Kaffee ♥ +5/+9 (+8/+14), Drohne nur noch 50 % Chance auf +1 Klappe, Website +8/+15 % (+10/+20), Agentur −8/−15 % (−10/−20).
- **Drinnen/draußen:** Ereignisse, die ein Gebäude brauchen (Feueralarm, Fenster gegenüber, Aktenvernichter, Lüftung, Zimmerpflanze), kommen nicht mehr bei Draußen-Sets. Die Jet-Kaffeemaschine steht jetzt im Catering-Zelt, der Energy-Drink-Vertreter am Absperrband, Paparazzi fallen aus dem Baum statt durch die Decke.

## Neu in 0.15.4

- **Höhere Zeitstrafen:** Alle Zeitkosten in Ereignissen ×1,35. Fehlschläge (×1,4) und Ignorieren (×1,5) kommen obendrauf. Beispiel Stadtlauf: Equipment zu Fuß holen 20 → 27 Min., ignoriert 30 → 62 Min.
- **Alle Meldungen auf Tageszeit geprüft** (438 inkl. Spezial-Ereignisse), 27 korrigiert:
  - Neue Regel `frueh`: Anreise-Probleme nur kurz nach Drehbeginn (Stadtlauf, Stau, Chef-Parkplatz, Star verschlafen).
  - „Seit einer Stunde/40 Minuten/sechs Stunden“ erst nach entsprechender Drehzeit; Mittags-Yoga und DJ-Koch nur mittags; Catering-Lieferungen nur vor der Pause; Abendlicht und Sonnenuntergang erst ab 16 Uhr.
  - Texte umgeschrieben, wo eine Zeitregel nicht passt (z. B. „Maske ist nicht gekommen“, „Kamera noch nicht ausgepackt“, „nachts auf dem Dach“).
  - „Der Chef muss weg“ nennt die echte Uhrzeit statt fest „13 Uhr“.
- Ereignisse mit Zeitregel werden direkt in ihr Zeitfenster geplant.

## Neu in 0.15.3

- Crew-Auswahl: Regie-Leute mit Qualitätsbonus sind mit „+Qualität“ markiert. Vorher war nur das Tempo sichtbar – ein schneller, günstiger Regisseur ohne Bonus wirkte dadurch einfach besser als ein langsamer mit schöneren Bildern.

## Neu in 0.15.2

- **Laufende Firmenkosten** pro Auftrag: Miete (300 € Imagefilm bis 6.000 € Kino), Versicherung (3 % vom Honorar) und Wartung (3 % vom Wert der gekauften Ausrüstung). Sie stehen in der Kostenvorschau und der Abrechnung, gehen vom Gewinn ab, zählen aber nicht in die Budget-Wertung des Drehs. Im Schnellspiel entfallen sie.
- Bot-Test: Konto bleibt immer im Plus, wächst aber langsamer (nach 13 Aufträgen 16.500 € statt 22.700 €); eine teure Serien-Crew drückt das Konto spürbar.

## Neu in 0.15.1

- Der einmalige Hinweis „Neu: Es wird ernst“ ist wieder entfernt.
- Karriere-Bot: `START_GELD` setzt das Startkapital (für Tests ab späteren Stufen).

## Neu in 0.15.0 – Es wird ernst

Mehr echte Entscheidungen: Geld, Stars und Fehler haben jetzt spürbare Folgen.
- **Ereigniskosten wachsen mit dem Auftrag:** Geld in Ereignissen wird mit der Auftragsgröße multipliziert (Imagefilm 1×, Musikvideo ca. 2×, Doku 5×, Serie 6–7×, Kino bis 12×). „Einfach bezahlen“ ist kein Selbstläufer mehr.
- **Stars mit Allüren:** ★5-Leute sind in der Crew-Auswahl mit „Allüren“ markiert. Jede/r drückt die Start-Stimmung (♥ –4) und bringt ein eigenes Diva-Ereignis mit (höchstens zwei pro Dreh): Nachverhandlung, Sonderwunsch, zu kleiner Wohnwagen, ungefragte Kritik, Presse-Interview, verschlafen.
- **Härtere Folgen:** Ignorierte Ereignisse wirken 1,5× so stark, fehlgeschlagene Risiken 1,4×.
- **Strengere Wertung:**
  - Szenen: 20 % Pech beim Take (–1 Klappe), bei mieser Stimmung (unter 40) immer –1.
  - Der Kunde erwartet pro Stufe mehr: Eine ★4-Szene bringt bei der Doku kaum noch Pluspunkte.
  - Budget 100 % erst bei 55 % Marge (vorher 45 %).
  - Klappen-Schwellen +4 Punkte (5 Klappen ab 86 + Stufenzuschlag).
- Tutorial „Stars mit Allüren“ bei der ersten ★5-Person.
- Bot-Test (beste Crew, zufällige Entscheidungen): vorher fast immer 5 Klappen, jetzt meist 3–4; Aufstiege weiter nach je 3 Aufträgen.

## Neu in 0.14.8

- Alle 65 Ereignisse mit Uhrzeit-Bezug geprüft. Ereignisse können jetzt Zeitfenster haben (`zeitVon`, `zeitBis`), erst nach einer Mindest-Drehzeit kommen (`seit`) oder nur, solange eine Szene noch offen ist (`offen`).
  - Mit Zeitfenster: Mittagsläuten (nur gegen 12 Uhr), Morgennebel und Hummer-Frühstück (nur morgens), Explosion im Abendrot (erst ab 16:30), IT in der Mittagspause, Unwetterwarnung, Kaffee ist alle, Festplatte mit Material vom Vormittag u. a.
  - „Seit Stunden“-Ereignisse erst nach entsprechender Drehzeit (Müder Rave, Kein Crunch, Müde Zuschauer, Besucherausweis).
  - „Der Bus fährt um vier“ nur vor 15:30 und nur, solange die Fan-Choreo noch nicht gedreht ist.
  - „Catering im Stau“ und „Falsches Catering“ nur vor der Mittagspause.
- Nacht-Uhrzeiten bei Tagdrehs umgeschrieben („halb drei nachts“, „Feuerwerk um fünf, Sonnenaufgang um Viertel nach“ → „Zu hell fürs Feuerwerk“).
- Feste Uhrzeiten in Folgen und Texten relativ formuliert („bis 17 Uhr“ → „stundenlang“, „um 15 Uhr zurück“ → „in zwei Stunden zurück“ usw.).

## Neu in 0.14.7

- Keine doppelten Pausen mehr:
  - Wer per Ereignis („Sechs Stunden ohne Pause!“) schon Pause gemacht hat, bekommt die geplante Mittagspause nicht noch einmal.
  - Nach der Pause kommt keine „Sechs Stunden“-Warnung mehr.
  - Das neue Ereignis „Pause laut Vertrag“ doppelte die eingebaute Pausen-Warnung und ist ersetzt durch „Der Eiswagen“.
- Ereignisse können jetzt an die Tageszeit gebunden sein: „Echte Putzplan-Krise“ (nach der Mittagspause) kommt nur noch nach der Pause.

## Neu in 0.14.6

- Dispo live: Die Wartezeit („⏰ wartet 27 Min.“) wird gerundet. Vorher stand dort eine lange Kommazahl, die den Szenentitel überdeckte. Titel werden außerdem automatisch gekürzt, falls der Status rechts mehr Platz braucht.

## Neu in 0.14.5

- Crew-Angebot: Nie mehr drei Leute mit gleichen Sternen in einer Rolle. Vorher konnte z. B. der stärkste Runner der Stufe fehlen (war beim letzten Mal gebucht), und alle drei Angebote hatten ★3 – dann zeigten alle „Probleme: 80 % Zeit“.

## Neu in 0.14.4

- Crew-Auswahl: Statt „Drehtag ca.“ steht jetzt „Arbeit ca.“ – die reine Arbeitszeit ohne Warten auf Star oder Zeitfenster. Vorher schluckte die Wartezeit jeden Unterschied, alle Kandidaten zeigten dasselbe Drehende. Jetzt sieht man, wie viel Puffer bessere Leute bringen (z. B. Licht ★5: –39 Min.).
- Die blaue allgemeine Empfehlung über den Kandidaten ist weg. Gelbe Hinweise (besondere Szenen, Mehrtagesdreh) bleiben.

## Neu in 0.14.3

- Titelbild: Die Suchscheinwerfer stehen jetzt hinter der Häuserzeile und strahlen darüber in den Himmel (vorher leuchteten sie von der Straße aus). Die vordere Skyline ist dafür eine eigene Ebene.
- Die Gans macht Quatsch: Sie zwickt jemanden aus der Crew, rennt quer durch alle durch, posiert im Lichtkegel, flattert und schnattert, dreht sich im Kreis oder klaut eine Wurst vom Catering. Mit Sprechblase und eigenem „Honk“. Antippen löst sofort einen Streich aus.

## Neu in 0.14.2

- Titelbild aufgeräumt: Die Infozeile unter „Weiter“ ist weg, „▶▶ Schnellspiel“ ist jetzt ein großer Knopf direkt darunter. Spielstände, Musik und Ton folgen darunter.

## Neu in 0.14.1

- **216 weitere Ereignisse**, insgesamt 429. Pro Auftrag gibt es jetzt 90–121 passende Ereignisse (vorher 65–92), dadurch deutlich weniger Wiederholungen.
  - Je Auftrag 6 eigene (passend zu Figuren, Set und Szenen), dazu 66 für eine ganze Auftragsart (z. B. alle Werbespots) und 12 für alle Drehs.
  - Alle Texte von Hand geprüft: Unpassendes ersetzt (z. B. Figuren- und Set-Bezüge, die nicht zu jedem Auftrag der Art passen).

## Neu in 0.14.0

- **Schnellspiel** (Titel → „▶▶ Schnell“): Jeder in irgendeinem Spielstand geschaffte Auftrag lässt sich nochmal spielen, mit Rekord (Gesamtnote, bei Gleichstand Gewinn), gemeinsam für alle Spielstände.
  - Faire Bedingungen: festes Budget (Honorar ohne Ausrüstung), alle Leute buchbar, gleiches Crew-Angebot und Wetter pro Szenario. Ereignisse bleiben zufällig.
  - Die Karriere bleibt unberührt, nichts wird gespeichert. Am Ende: „Nochmal“ oder „◀ Schnellspiel“.
- **10 Sonder-Szenarien** im Schnellspiel, freigeschaltet mit dem Grund-Auftrag: Sparfuchs-Woche, Die Diva hat Migräne, Monsun im Winterwald, Praktikanten-Tag, Montagmorgen, Alles brennt, Der Kritiker ist da, Zwei Stunden Vorstand, Hitzefrei, Der T-Rex ist echt.
- **12 Wendungen in der Karriere** (etwa 40 % der Aufträge ab dem zweiten, nie zweimal hintereinander): z. B. Montagmorgen, Der Kritiker, Vollmond, Unwetterwarnung, Sternekoch am Catering, Firmenjubiläum. Schwerere Wendungen bringen mehr Honorar. Sie stehen im Briefing.
- **40 weitere Ereignisse** (je 6 pro Auftragsart, 10 allgemeine), insgesamt 213, pro Auftrag 65–92. Das Gedächtnis gegen Wiederholungen umfasst jetzt 400 Ereignisse.
- **Geldzeile der Planung** als großer Knopf „€ Honorar … – Kosten … = … · Details ▶“.
- Korrekturen: Crew-Knöpfe mit gebuchter Person überlappten; Einblendungen rutschten nach einem Szenen-Neustart aus dem Bild; Kostenfenster-Text zu lang.
- Neues Prüfwerkzeug `tools/clipcheck_neu.js` (gezielt: Schnellspiel, Sonder-Szenarien, Wendungen, Kostenfenster). Der Textcheck prüft Wendungs- und Szenario-Texte.

## Neu in 0.13.6

- **Neue Tutorials auch bei bestehenden Spielständen:** jeweils genau einmal, selbst wenn früher „Tutorial aus“ gedrückt wurde. Erneutes „Tutorial aus“ beendet auch die neuen. Technisch: `DS.TUTORIAL_NEU` mit Stand je Tutorial, `tutorial.neuAus` im Spielstand. Künftige Tutorials bekommen einen höheren Stand und erscheinen dann wieder einmal.

## Neu in 0.13.5

- **Takes:** Statisten-Szenen brauchen mit guter Regie weniger Takes, Stunt-Szenen mit guter Kamera. Im Schnitt 3 Takes bei ★★★ (Preis wie bisher), etwa 2 bei ★★★★★ (rund 27 % günstiger), etwa 4 bei ★ (rund 27 % teurer), dazu Zufall ±1 Take. Die Einblendung nennt die Takes, die Kostenübersicht schätzt sie nach den Sternen.
- **Kostenfenster:** Euro-Betrag je Szene statt nur Prozent.
- **Neue Tutorials:** Kosten im Blick, Probleme lösen, Die Crew wartet, Extra-Kosten, Dispo live, Die Abrechnung, Der nächste Drehtag. Das Crew-Tutorial erwähnt jetzt die Stimmungs-Eigenschaften.
- Die Zeilen-Erklärung der Dispo zeigt nach Wichtigkeit nur, was in zwei Zeilen passt, und läuft nicht mehr in die Fußzeile.
- Textcheck prüft auch die Tutorials im Drehtag.

## Neu in 0.13.4

- **Kosten mit Erklärung:** Aufgeschlüsselt nach Gagen, ☺ Statisten (2 % vom Honorar je Szene), ✸ Stunts (3 %), ⏰ Überstunden (150 € je halbe Std.) und Ereignissen.
  - Planung: Die Fußzeile zeigt „Honorar – Kosten = Gewinn  Details ▶“, Antippen öffnet die voraussichtliche Aufstellung.
  - Drehtag: Kontostand oben antippen öffnet bisherige Kosten plus Prognose (das Spiel pausiert dabei).
  - Ergebnis: Knopf „€ Abrechnung“ mit allen Posten inklusive Ergebnis-Bonus. Bei mehreren Drehtagen sind die Tage zusammengerechnet.
- **Szenentitel:** 31 Titel umgeschrieben, keine „… im Morgenlicht/Abendlicht/Sonnenuntergang“-Formeln mehr. Die Kuh-Elsa-Szene auf der Kuhweide ersetzt die Bienenkönigin dort. Keine doppelten Szenen.

## Neu in 0.13.3

- **Zu früh ist kein Fehler mehr:** Ist eine Szene zu früh dran (Betrieb ab 12:00, Abendlicht ab 16:30, Star kommt später), wartet die Crew nach dem Umbau, bis es passt. Das kostet nur Zeit, also Achtung bei Überstunden und Pause.
  - Planungs-Dispo: „⏰ wartet 35 Min.“ und die Erklärung zur Zeile.
  - Drehtag: Phase „Warten auf ☾ Abendlicht: noch … Min.“, Einblendung, Dispo live zeigt „wartet“.
- Drehbeginn jetzt bis 10:00 möglich, damit ein schneller Tag nach hinten rutschen kann.
- Zeitfenster-Tutorial erklärt das Warten.

## Neu in 0.13.2

- **Ereignisse passen zum Drehort:**
  - Supermarkt-Ereignisse nur bei Lidle, Cornflakes nur bei Knellogg's.
  - Keine Leuchtröhren, Glastüren oder Sicherungen an Außen-Sets.
  - Ferkel nur auf dem Sonnenhof, Lach-Maschine nur in der Sitcom, Smartwatch-1955 nur in der Zeitreise usw.
- **34 neue Ereignisse,** zwei pro Auftrag (Werbespot bis Kino), passend zu Set und Story. Insgesamt 173, pro Auftrag 49–82 mögliche, dadurch deutlich weniger Wiederholungen.

## Neu in 0.13.1

- Crew-Tab: Die Texte in den Rollen-Knöpfen haben wieder Abstand zum oberen und unteren Rand.
- Clipping-Check: Text auf Knöpfen muss mindestens 2 px Abstand zum Knopfrand haben (neue Regel).

## Neu in 0.13.0

- **Dispo live im Drehtag:** Der Knopf „Dispo ▲“ unten links klappt eine Mini-Dispo aus, zu 80 % deckend:
  - Zeitleiste: gedrehte Szenen (echte Zeiten), laufende Szene und Prognose für den Rest, Jetzt-Strich.
  - Verfügbarkeiten darunter: Star, Zeitfenster, Regen (gestrichelt = möglich).
  - Späteste Pausenzeit (grüner Strich), Feierabend (rot), Überstunden (oranger Bereich).
  - Liste mit voraussichtlicher Startzeit und ⚠-Grund, auch für die laufende Szene.
  - Titel mit „fertig … · Puffer/Überstd.“, Legende unten.
  - Neue Probleme durch Verzug werden einmal eingeblendet. Unten rechts steht „⚠ n in Dispo“, so ist auch Vorlauf als Problem erkennbar (z. B. Star noch nicht da).
- **Erste Stufe nach dem Lern-Auftrag etwas fordernder:**
  - Klappen-Schwellen wie auf Stufe 2.
  - Ein Ereignis mehr.
  - Kundenzufriedenheit startet bei 54 statt 60 %.
  - Starke Crew der ersten Stufe etwa 10–15 % teurer.
  - Bot: Ø Note 74 statt 77, gelegentlich 3 Klappen.
- Clipping-Check prüft jetzt auch die ausgeklappte Drehtag-Dispo.
- **Vibration beim Klappenschlag** (25 ms, folgt dem Ton-Schalter):
  - Android-App ab App-Version 2, über die Brücke `DrehApp.vibrieren`, Berechtigung VIBRATE.
  - Android-Browser über das Vibrations-API.
  - iPhone: keine Vibration, das unterstützt Safari nicht.
- Textcheck prüft jetzt Tutorial-Texte, die Dispo-Legende und die Ereignisse aus den Auftragsdaten. Dabei gefunden: Banner „Komparse glotzt in Kamera“ gekürzt.

## Neu in 0.12.6

- **Fairere Gagen:** Veteranen aus früheren Stufen verlangen mindestens den Marktpreis der aktuellen Stufe (Euro pro Stern). Vorher behielten sie ihre alte Gage und waren oft billiger als Schwächere. Jetzt gibt es in keinem möglichen Angebot mehr jemanden mit mehr Sternen zum gleichen oder niedrigeren Preis.
- Gagen-Faktoren neu abgestimmt (1 / 0,85 / 0,9 / 1,57 / 1,35 / 1,19), damit eine Crew im Schnitt so viel kostet wie in 0.12.0.
- Bauer Jupp: 680 € statt 600 €.

## Neu in 0.12.5

- Symbol „Betrieb“ ¤: Menschenmenge statt Besteck, denn es gilt für Kassen, Bar, Gäste usw., nicht nur für die Kantine.
- Farbe „Betrieb“ jetzt türkis, damit sie sich klar vom Lila des Abendlichts abhebt.

## Neu in 0.12.4

- Die Filialleiterin bei Lidle heißt jetzt Frau Kirr.

## Neu in 0.12.3

- **Sicherheitsabfrage vor dem Drehtag:** „Drehtag jetzt starten?“ mit Beginn, voraussichtlichem Ende und Anzahl offener ⚠-Probleme.
- **Zurück zur Dispo:** im ☰ Menü des Drehtags, bis die erste Szene beginnt. Im Drehtag-Tutorial erwähnt.
- **Aufstiegsfenster** neu angeordnet (die Klappe überdeckte Text), Grammatik „zur Dokumentation/Serie“.
- Die Startkarte „DREHTAG“ verdeckt das Menü nicht mehr.
- Clipping-Check: Der Aufstiegs-Test war veraltet, das Fenster wurde nie geprüft. Jetzt wird es geprüft, und der Check meldet, wenn es fehlt.

## Neu in 0.12.2

- Einblendungen liegen immer über den „tippen!“-Beschriftungen der Sprechblasen (vorher konnten sich beide überlagern).

## Neu in 0.12.1

- **Regen in der Dispo:** Das Risiko wird jetzt immer angezeigt, als Prozent in der Legende. Durchgehender Strich = wahrscheinlich, gestrichelt = nur möglich. Der Strich beginnt ab der frühestmöglichen Zeit (30 Min. vor der Vorhersage). Vorher fehlte der Regen bei sonnig gemeldeten Tagen ganz, obwohl er trotzdem kommen konnte.
- Drehtag-Start, Briefing und Warnung nennen dasselbe Zeitfenster.
- Dispo-Legende gekürzt, damit sie auch bei mehreren Zeitfenstern passt.

## Neu in 0.12.0 (Economy)

- **Honorar nach Ergebnis:** 5 Klappen +15 %, 4 Klappen +5 %, 3 Klappen 100 %, 2 Klappen −15 %, 1 Klappe −30 %.
- **Gagen je Stufe:** Größere Produktionen zahlen höhere Tagessätze (Faktor 1 / 1 / 1,15 / 1,8 / 1,8 / 1,8). So bleibt die Marge bei etwa 45–60 %, und die Budget-Wertung zählt wieder.
- **Ausrüstung mit Ausbaustufen:** Catering-Küche, Headsets, LED-Lichtwand, Werbekampagne, Technik-LKW, Exklusivvertrag Agentur und Studiohalle. Insgesamt 372.000 € statt 107.000 €. Alte Spielstände werden übernommen.
- Bot-Karriere: Die Ausrüstung ist erst kurz vor Ende komplett, statt bei Auftrag 14 mit 432.000 € Rest.
- Tutorials, Briefing („mehr Klappen = mehr €“), Ergebnis-Bildschirm (Bonus-Anzeige), Sparziel und Statistik angepasst.
- **Wertung je Auftragsart:**

  | Auftragsart | Kunde | Stimmung | Budget | Zeit |
  |---|---|---|---|---|
  | Imagefilm | 40 % | 15 % | 25 % | 20 % |
  | Werbespot | 45 % | 15 % | 20 % | 20 % |
  | Musikvideo | 40 % | 25 % | 15 % | 20 % |
  | TV-Sendung | 35 % | 20 % | 30 % | 15 % |
  | Serie | 35 % | 20 % | 15 % | 30 % |
  | Kino | 45 % | 20 % | 15 % | 20 % |

  Die Gewichte stehen im Briefing, im Ergebnis und beim Aufstieg.
- **Dispo:**
  - Zeilen lassen sich gedrückt halten und an eine neue Stelle ziehen (zusätzlich zu ▲▼).
  - Eindeutige Farben: Szenen grau, Pause grün, Star gelb, Regen blau, Feierabend/Problem rot, Morgenlicht orange, Betrieb pink, Abendlicht lila. Die Symbole in der Liste haben dieselbe Farbe.
  - Neues Tutorial „Die Zeitleiste“.

## Neu in 0.11.6

- Crew-Tab: Sterne und Gage in den Rollen-Knöpfen sitzen nicht mehr auf dem Rand.
- Neues Tutorial „Geld investieren“: zeigt auf den Ausrüstung-Knopf, sobald das Konto für das erste Teil reicht.
- Shop-Tutorial mit Kauftipp.

## Neu in 0.11.5

- Crew-Tab: Freie Rollen zeigen keine Platzhalter-Figur mehr.

## Neu in 0.11.4

- Jedes der 72 Crew-Mitglieder hat einen eigenen Look, passend zum Namen (Frau/Mann) und zur Beschreibung:
  - Frisuren: Zopf, Dutt, Bob, Locken, Bart, Schnurrbart, Glatze
  - Mützen, Hüte, Stirnbänder
  - Gags, z. B. Karl mit Hund, Olaf mit alter Kamera, Jonas mit Joghurt, Sir Sound mit Monokel, Onkel Heinz mit Stock
- Porträt auf jeder Kandidaten-Karte im Crew-Tab; am Set laufen die gebuchten Leute mit ihrem Look.
- Brillen entfernt (sahen aus wie Streifen).
- 30 neue Crew-Mitglieder (eins je Stufe und Rolle), jeweils mit Look und Gag.
- Balance: Bei gleichen Sternen gibt es immer einen Unterschied (Preis, Tempo, Qualität oder Stimmung). Der Stärkste der Stufe ist immer im Angebot (Stufe 0: in jedem zweiten), die beste Sterne-Summe bleibt also wie vorher. Abwechslung im Angebot: +25 bis +43 %.

## Neu in 0.11.3

- Tutorials in Stufen:
  - Beim ersten Dreh nur die Grundlagen (Crew buchen, Dispo).
  - „Besondere Szenen“ (Symbole an den Rollen) und „Zeitfenster“ (¤ ☀ ☾) erscheinen erst beim ersten Auftrag, der sie wirklich hat.
- Empfehlungszeile im Crew-Tab gekürzt, sie lief am Rand über.

## Neu in 0.11.2

- Crew-Buchung mit Bedarf: Jede Rolle zeigt links die Szenen-Symbole des ganzen Auftrags (alle Drehtage), für die sie zählt (✸ Kamera, ☺ Regie, ▣ Licht, ♪ Ton, ♞ Runner).
- Oben rechts steht pro Rolle die Empfehlung, z. B. „Kamera (jede Szene): 2× ✸ Stunt – ★4+ lohnt sich“.
- Crew-Tutorial erklärt das.

## Neu in 0.11.1
- Star-Zeiten je Auftrag und Drehtag verschieden: nur bis 11:30 / 13:00, erst ab 11:00 / 14:00, nur 10:00–15:00 oder ganztags. Kommt der Star später, läuft er erst dann ins Set.
- `node tools/machbarkeit.js` prüft für alle 44 Drehtage, dass es einen Plan gibt, der alle Regeln zugleich erfüllt.

## Neu in 0.11 (passende Szenen mit Herausforderungen)
- **Alle 220 Szenen neu**, passend zum Set-Bereich und Thema (keine Kantinen-Szenen mehr in Wüste, Moshpit oder Autobahn). Bei mehreren Drehtagen jeder Tag mit anderen Szenen und anderer Mischung.
- **Herausforderungen je Szene** (Symbol vor dem Titel in der Dispo, Regeln im Briefing, Zeitfenster unter dem Zeitbalken):
  ★ Star bis 13 Uhr · ¤ Betrieb 12:00–13:30 · ☀ Morgenlicht 7:00–9:30 · ☾ Abendlicht ab 16:30 · ☂ Wetter ·
  ♞ Tiere (dauert länger, Runner hilft) · ✸ Stunt/Pyro (kostet, Kamera entscheidet) · ☺ Statisten (Gage, Regie entscheidet, Mitarbeiter laufen ins Bild) ·
  ▣ Greenscreen (Licht entscheidet) · ♪ Ton-kritisch (Ton entscheidet).
- `node tools/szenencheck.js` prüft: je Tag eine Szene pro Bereich, ein Star, eine Außenszene, keine doppelten Titel, jeder Drehtag eine andere Mischung.

## Neu in 0.10 (Sets logisch eingerichtet)
- **Alle 23 Sets neu eingerichtet** nach festen Regeln, geprüft mit `node tools/setcheck.js` (0 Fehler erforderlich):
  Möbel mit dem Rücken an Wand/Kante und echter Vorderseite in den Raum, Arbeitsplätze mit Bürostuhl (Bildschirm zeigt zum Stuhl),
  vor allem Benutzbaren eine freie, erreichbare Kachel, Türen und Laufwege frei, Drehfläche der Crew frei, Pflanzen nur auf Naturboden
  oder im Beet, Fahrzeuge nur auf Straße/Schotter mit Abstand, Tiere auf der Wiese, Zäune/Leitplanken als Reihe, Einzelstücke (Bühne mit
  Schlagzeug, Dino, Tor …) nur einmal, gleiche Requisiten höchstens 2×, Dichte je Raum, Wanddeko nicht hinter Möbeln oder vor Fenstern,
  nichts unter den Anzeigen, nichts ragt über seine Fläche.
- **Echte Tiefe:** Zwischenwände (Cutaway) und Glasfront sind tiefensortierte Objekte statt Hintergrundbild; Iso-Tiefe wird topologisch sortiert.
- **Logo-Schild** jedes Auftrags außerhalb des Spielfelds oben links; Umfeld (Bäume, Laternen, Hydranten …) hinter den Wänden.
- Neue Requisiten: Bürostuhl, Kamera von hinten, Bücherregal, Aktenschrank, Kaffee-Ecke, Mülltonnen in Farben, Karton, Feuerlöscher,
  Werkzeugwagen, Ficus, Softbox, Mischpult, Catering, Müllsack, Blumenkübel, Hydrant, Briefkasten, Bauzaun, Schubkarre u. a.;
  T-Rex in Iso-Ansicht, Hubschrauber auf 2×2-Landeplatz, Aufschriften in kleiner Pixelschrift.

## Neu in 0.8 / 0.9
- Aufstieg nach Aufträgen: alle Aufträge einer Stufe mit mindestens 3 Klappen gedreht = nächste Stufe; darunter wird der Dreh wiederholt.
- **Eigenes Set für jeden der 23 Aufträge** (`src/sets.js`): Gebäude, Studiohalle oder draußen, eigene Böden (Fliesen, Teppich, Holz, Beton, Gras, Sand, Schnee, Erde, Bühne), Wandstile (Fenster, Ziegel, Kacheln, Vorhang, Holz), Logo an der Wand oder auf einer Werbetafel, eigene Umgebung, eigene Raumnamen und rund 45 neue Requisiten.
- Musik als nahtlose Loops über WebAudio, Klappe laut und mit kurzem Musik-Ducking, zwei Spieltempos, Szenen-Anzeige in Dispo-Reihenfolge.

## Neu in 0.7
- **Mehrtägige Drehs:** TV-Sendung und Serie 2 Drehtage, Kino 3 Drehtage. Crew bleibt gebucht, jeden Abend neue Dispo und neues Wetter, Laune wirkt am nächsten Tag nach, Zwischenstand nach jedem Tag, Wertung über alle Tage.
- **Alle Aufträge sind Parodien** auf bekannte Firmen, Musiker, Formate und Filmreihen (z. B. Würst Schraubenwelt, Deutsche Bahnsteig AG, Lidle, Kola-Kola, Dammstein, Helene Fischstäbchen, Bauer sucht Sau, Tatwort, Alarm für Kobra 11½, Krieg der Sternchen, Fast & Furios, Die Matratze, Vorwärts in die Vergangenheit, Jurassic Parkplatz).
- **Tutorial** beim ersten Spielen (Vorabend, Crew, Dispo, Drehtag, Ergebnis, Ausrüstung), abschaltbar.

## Neu in 0.5 / 0.6 (fertige Karriere)
- **6 Stufen**, jede mit eigenem Drehort, 3 Kunden, eigener Crew und eigenen Ereignissen:
  Imagefilm (Firmenzentrale) · Werbespot (Supermarkt) · Musikvideo (Club) · TV-Sendung (Bauernhof, Bienenwiese, Spaßbad) · Serie/Tatort (Studio) · Kinofilm (Studiogelände).
- **Ruf-Balken** und Aufstieg: Stufe 2 ab Ruf 30, dann 65, 105, 150, 200. Höhere Stufen: kritischere Kunden, mehr Ereignisse, höhere Gagen und Honorare.
- **Ziel:** Ruf 260 in der Kino-Stufe = Goldene Klappe mit Abspann, danach freies Spiel.
- **Crew rotiert:** pro Auftrag 3 Leute je Rolle aus der eigenen Stufe plus ein Veteran; wer zuletzt dabei war, ist oft schon gebucht.
- **Ausrüstung (Geld ausgeben):** 9 dauerhafte Verbesserungen, z. B. Funkset, LED-Licht, eigener Sprinter, Drohne, eigenes Büro.
- Prüfwerkzeuge: `tools/clipcheck.js` (Clipping in allen Bildschirmen aller Stufen), `tools/karriere.js` (spielt die ganze Karriere automatisch durch).

## Neu in 0.4.0 (Politur)
- Neues UI: Panels mit Verlauf und Pixel-Ecken, 3D-Knöpfe mit Druck- und Hover-Effekt, glänzende Balken, Einblendungen als Karten, weiche Blenden zwischen allen Bildschirmen.
- Neuer Titel: Nachtstadt mit Skyline, Mond, Suchscheinwerfern, Logo mit Farbverlauf und Glanz.
- Jeder Auftraggeber hat eine eigene Umgebung: Kowalski im Gewerbegebiet (Hallen, Schlot, Tanks, Container), Krümel in der Altstadt (Giebelhäuser, Kirchturm, Pflaster), Pfennig im Bankenviertel (Glastürme, Plaza) – dazu eigene Innenfarben.
- Drehtag: Titelkarte zum Start, Tageslicht (morgens warm, abends orange, nach Feierabend blau), Vignette.
- Film-Transporter als richtiger Hochdach-Sprinter.
- Iso-Tiefe der Figuren: Figuren werden je Objekt korrekt davor oder dahinter gezeichnet.
- Musik (Titel, Planung, Drehtag) und Soundeffekte von ElevenLabs, Musik und Ton getrennt schaltbar.

## Aufbau
| Datei | Inhalt |
|---|---|
| `src/font.js` | Pixelschrift (Proportionalschrift aus 5×7-Glyphen) |
| `src/art.js` | alle Grafiken per Code, Iso-Hilfen, Raumaufteilung |
| `src/data.js` | Crew, Kunden/Szenen, 23 Ereignisse, Sonderereignisse, Kommentare |
| `src/core.js` | Speichern, UI-Bausteine, Klang, Dispo-Schätzung |
| `src/scenes/*.js` | Titel, Planung, Drehtag, Ergebnis |
| `tools/test.js` | automatischer Durchlauf mit Screenshots (`?test=1`) |
| `tools/zeichencheck.js` | prüft, ob alle Texte nur Zeichen der Pixelschrift nutzen |

## Testmodus
`index.html?test=1&speed=40` spielt automatisch (zufällige Entscheidungen, schnelle Uhr, Speicherstand wird nicht angefasst).

## Prüfwerkzeuge
- `node tools/setcheck.js` prüft alle Sets auf logische Einrichtung (Regeln stehen oben in der Datei); `FREI=1` zeigt freie Kacheln
- `node tools/textcheck.js` misst jeden Spieltext mit der Pixelschrift gegen seinen Platz (Überlauf, Zeilenzahl)
- `node tools/alle_screens.js <ordner>` fotografiert jeden Bildschirm, alle Ereignisse und Ergebnisse zur Sichtprüfung
- `node tools/musikcheck.js <ordner>` prüft die Musik-Schleifen (Takt, Pegel, Knackser) und legt Hörproben der Nähte ab
- `node tools/speichertest.js <ordner>` prüft Speichern und Fortsetzen mitten im Drehtag

## Web-App und Updates (ab 0.3.0)
- `manifest.webmanifest` + `icons/`: installierbar, Vollbild, quer.
- `sw.js`: Service Worker, speichert alle Dateien der aktuellen Version (offline spielbar). Jede Version hat ihren eigenen Cache, alte werden gelöscht.
- **Update-Check vor dem Start** (`src/update.js`): Beim Öffnen wird `version.json` frisch vom Server geholt. Ist dort eine neuere Version, steht im Startbild „Update auf Version X wird geladen …“, die neuen Dateien werden geholt und das Spiel startet neu. Ohne Netz oder nach 4 Sekunden ohne Antwort startet einfach die installierte Version. Schutz gegen Endlosschleifen eingebaut.
- **Neue Version veröffentlichen:** `DS.VERSION` in `src/data.js` erhöhen → `node tools/version.js` (schreibt `sw.js`, `version.json` und die `?v=`-Kennung der Scripts in `index.html`) → committen und pushen. Ohne Versionserhöhung bekommen installierte Apps nichts Neues.
- Test: `node tools/pwatest.js` (Service Worker, Offline-Start, Update-Ablauf mit Fake-Version) und `node tools/cachetest.js 127d4f6 1a439b2` (alte Versionen im Browser-Zwischenspeicher, wie am Handy).
- `node tools/abwechslung.js` simuliert 8 Drehtage und zählt, wie oft Ereignisse sich wiederholen
