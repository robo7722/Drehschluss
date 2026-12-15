# Credits und Lizenzen

## Spiel-Engine
- **Phaser 3.90.0** – MIT-Lizenz – https://phaser.io (Datei `lib/phaser.min.js`)

## Grafik
- Alle Grafiken in Version 0.1 (Boden, Wände, Möbel, Figuren, Filmzeug, Gans, Klappe) werden **per Code als Pixel-Art erzeugt** (`src/art.js`), gezeichnet von Claude für dieses Projekt.
- Farbpalette: „Sweetie 16“ von GrafxKid (frei verwendbar).
- Freie Asset-Pakete (Kenney, itch.io, bevorzugt CC0) sind laut Projektplan vorgesehen, wurden in 0.1 aber noch nicht eingebunden (kenney.nl war aus der Build-Umgebung nicht erreichbar). Wenn welche dazukommen: hier mit Name, Autor, Lizenz und Link eintragen.

## Schrift
- Eigene 5×7-Pixelschrift mit Umlauten und Symbolen (`src/font.js`), gezeichnet von Claude.

## Musik und Klang (ab 0.4.0)
- **Musik** (`assets/musik/`): drei Stücke, erzeugt mit **ElevenLabs Music** (eleven_music_v2_5) im Konto des Projektinhabers für dieses Spiel:
  - `titel.mp3` – Titelmusik (Chiptune, fröhlich)
  - `planung.mp3` – ruhige Musik für die Planung am Vorabend
  - `dreh.mp3` – flottere Musik für den Drehtag
  Alle drei rein instrumental (per Spracherkennung geprüft), lautstärke-normalisiert. Die Schleife springt im Takt zurück (Punkte in `DS.MUSIK_SCHLEIFE`, `src/audio.js`).
- **Soundeffekte** (`assets/ton/`): Klick, Sprechblase, Erfolg, Misserfolg, Fanfare, Kasse, Wisch, Warnung, Stern – erzeugt mit **ElevenLabs Sound Effects** (eleven_text_to_sound_v2), gekürzt und normalisiert.
- Nutzung laut ElevenLabs-Bedingungen des zahlenden Kontos. Die Filmklappe und alle Ersatzklänge (wenn die Dateien fehlen, z. B. beim Öffnen per Doppelklick ohne Einzeldatei-Build) entstehen weiter live per WebAudio (`src/audio.js`).

## Parodien
Alle Auftraggeber, Bands, Sendungen und Filme im Spiel sind Parodien mit abgewandelten Namen. Es werden keine echten Logos, Figuren, Bilder oder Musikstücke verwendet; Ähnlichkeiten sind als humorvolle Anspielung gemeint.
