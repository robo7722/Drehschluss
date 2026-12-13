// Misst alle Spieltexte mit der echten Pixelschrift und meldet, was nicht in seinen Platz passt
global.window = global; global.Phaser = {};
require('../src/font.js'); require('../src/data.js'); require('../src/ereignisse.js'); global.ImageData = function(){}; require('../src/art.js');
global.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
require('../src/core.js'); try { require('../src/stufen.js'); } catch (e) { console.log('stufen.js nicht ladbar: ' + e.message); }
const adv = {};
for (const c of DS.FONT_CHARS) {
  const g = DS.GLYPHS[c]; if (!g) { adv[c] = 4; continue; }
  let mi = 9, ma = -1; g.forEach(r => [...r].forEach((ch, x) => { if (ch === 'X') { mi = Math.min(mi, x); ma = Math.max(ma, x); } }));
  adv[c] = ma < 0 ? 4 : ma - mi + 2;
}
const W = s => { s = DS.clean(s); let w = 0; for (const c of s) w += adv[c] || 4; return Math.max(0, w - 1); };
const zeilen = (s, max) => { const ws = DS.clean(s).split(' '); let n = 1, cur = ''; for (const w of ws) { const t = cur ? cur + ' ' + w : w; if (W(t) > max && cur) { n++; cur = w; } else cur = t; } return n; };
const probleme = [];
const chk = (wo, s, max) => { const w = W(s); if (w > max) probleme.push(`${wo}: ${w}px > ${max}px  „${s}“`); };
const chkL = (wo, s, max, maxZ) => { const z = zeilen(s, max); if (z > maxZ) probleme.push(`${wo}: ${z} Zeilen > ${maxZ}  „${s.slice(0, 70)}…“`); };

// Tutorials: Text muss zwischen Titel und Knoepfen in den Kasten passen (Text ab y+20, Knoepfe ab y+h-21, Zeile 11 px)
{
  const fs = require('fs'), path = require('path');
  ['src/scenes/plan.js', 'src/scenes/shoot.js', 'src/scenes/result.js'].forEach(f => {
    const src = fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
    const re = /(?:DS\.tutorial\(\w+, |\w+\.tut\()'(\w+)', '[^']*', '((?:[^'\\]|\\.)*)', \{([^}]*)\}/g; let m;
    while ((m = re.exec(src))) {
      const hm = /h: (\d+)/.exec(m[3]), h = hm ? +hm[1] : 88, ym = /y: (\d+)/.exec(m[3]), y = ym ? +ym[1] : 150;
      const z = zeilen(m[2], 340), frei = Math.floor((h - 41) / 11);
      if (z > frei) probleme.push(`Tutorial ${m[1]} (${f}): ${z} Zeilen, Platz für ${frei} (h ${h})`);
      if (y + h > 242) probleme.push(`Tutorial ${m[1]} (${f}): ragt unten heraus (y ${y} + h ${h})`);
    }
  });
}
// Drehtag-Dispo: Legende muss in den Kasten passen (288 px), fuer jeden Auftrag und Drehtag
for (const k of DS.KUNDEN) for (let t = 1; t <= DS.tageVon(k); t++) {
  const kd = DS.tagKunde(k, t), fen = DS.FENSTER.filter(h => (kd.szenen || []).some(sz => (sz.h || []).indexOf(h) >= 0));
  let leg = DS.dispoLegende(fen, false); if (DS.legendeBreite(leg) > 288) leg = DS.dispoLegende(fen, true);
  const b = leg.reduce((a, e) => a + W(e[0]) + 6, 0) - 6;
  if (b > 288) probleme.push(`Dispo-Legende ${k.id} Tag ${t}: ${b}px > 288px`);
}
// Wendungen und Sonder-Szenarien: Briefing-Text (max. 3 Zeilen à 284 px)
(DS.WENDUNGEN || []).concat(DS.SONDER || []).forEach(w => chkL('Briefing ' + w.id, '▶▶ ' + w.titel + ': ' + w.text, 284, 3));
// Ereignisse
const alle = DS.EVENTS.concat(Object.values(DS.SPECIAL));
for (const e of alle) {
  chk('Dialog-Titel ' + e.id, '!? ' + e.titel, 330);
  chk('Banner ' + e.id, '! ' + e.titel + ' – hier oder Sprechblase antippen (+1 weitere) · noch 40 Min.', 474);
  const tz = zeilen(e.text, 384);
  const h = 22 + tz * 11 + 26 + e.opt.length * 28 + 18; if (h > 248) probleme.push(`Dialog zu hoch ${e.id}: ${h}`);
  e.opt.forEach((o, i) => {
    chk('Antwort ' + e.id, (i + 1) + '. ' + o.t, 372);
    const infos = [o.info, o.risiko && o.risiko.gut.info, o.risiko && o.risiko.schlecht.info].filter(Boolean);
    infos.forEach(t => chkL('Ergebnistext ' + e.id, '✗ Ging schief. ' + t, 320, 2));
  });
  if (e.ignor && e.ignor.info) chk('Toast ignoriert ' + e.id, 'Ignoriert: ' + e.titel + ' (+45 Min.  ♥-12  ★-20  Qualität -1)', 470);
}
// Crew
for (const r in DS.CREW) DS.CREW[r].forEach(c => {
  chk('Crew-Name links ' + c.id, c.name, 112);
  chk('Crew-Name Karte ' + c.id, c.name, 200);
  chk('Beruf ' + c.id, c.beruf, 86);
  chkL('Eigenheit ' + c.id, c.eigen, 207, 2); // wie maxWidth in plan.js
});
// Kunden
DS.KUNDEN.forEach(k => {
  chk('Kopfzeile ' + k.id, 'VORABEND · Auftrag: Imagefilm ' + k.titel, 466);
  chkL('Briefing ' + k.id, k.brief, 284, 4);
  chk('Ergebnis-Kopf ' + k.id, 'DREHSCHLUSS · ' + k.firma, 466);
  chk('Chef-Toast ' + k.id, k.chef + ' fährt zum Golf.', 470);
  k.szenen.forEach(sz => {
    chk('Dispo-Titel ' + k.id + '/' + sz.id, sz.titel, 466 - 180 - W('⚠ Überstunden') - 6);
    chk('Statuszeile Umbau ' + sz.id, 'Umbau: ' + DS.ZONES[sz.zone].name + ' · ' + sz.titel, 345);
    chk('Statuszeile Szene ' + sz.id, 'Szene 5: ' + sz.titel, 345);
    chk('Toast Im Kasten ' + sz.id, 'Im Kasten: ' + sz.titel + '  ★★★★★', 470);
  });
});
// Kommentare (Ergebnis: Breite 190, Platz bis y150 => 6 Zeilen)
for (const n in DS.KOMMENTARE) DS.KOMMENTARE[n].forEach(t => chkL('Kommentar ' + n, '„' + t + '“', 190, 5));
// Fusszeile Drehtag: Info links + Plan rechts teilen sich eine Zeile
const infoMax = W('⚠ Problem: noch 145 Min.');
const planMax = W('⚠ 125 Min. Verzug · fertig 20:40 · 130 Min. Überstd.');
if (infoMax + planMax + 10 > 470) probleme.push(`Fusszeile Drehtag: Info ${infoMax}px + Plan ${planMax}px überlappen`);
// Dialog-Lage
chkL('Dialog Lage', 'Lage: ⚠ 125 Min. Verzug · fertig 20:40 · 130 Min. Überstd. · Budget -1.250 €', 384, 2);
// Dispo-Kopf
const kenn = W('Feierabend 18:30 · fertig 20:45 · ⚠ 135 Min. Überstd.');
if (146 + W('früh: ♥-') + 6 > 468 - kenn) probleme.push(`Dispo-Kopf: Kennzahlen (${kenn}px) überlappen Drehbeginn`);
// Titel / Spielstaende
chk('Titel Spielstand-Zeile', 'Spielstand 3: ' + DS.platzInfo({ geld: -123456, ruf: 999, auftraege: 99, dreh: { st: { clock: 700 } }, zeit: new Date().toISOString() }), 470);
chk('Spielstand-Fenster Info', DS.platzInfo({ geld: -123456, ruf: 999, auftraege: 99, dreh: { st: { clock: 700 } }, zeit: new Date().toISOString() }), 390);
// Fusszeile Planung: links Platz bis zum Knopf (x 340)
['Schritt 1/3: Briefing lesen, dann Crew buchen.', 'Noch buchen: Regie, Kamera, Ton, Licht, Set-Runner', 'Schritt 2/3 · Crew komplett ✓ Weiter zur Dispo.',
 'Schritt 3/3 · 6 Zeilen mit ⚠ – umstellen oder drehen', 'Schritt 3/3 · Dispo passt ✓ Auf zum Drehtag!', 'Honorar 5.200 €  –  Gagen 4.050 €  =  1.150 €'].forEach(t => chk('Fusszeile Planung', t, 328));
['1 Briefing', '2 Crew', '3 Dispo'].forEach(t => chk('Reiter', t, 68));
['Weiter: Crew ▶', 'Weiter: Dispo ▶', 'Drehtag starten ▶'].forEach(t => chk('Hauptknopf', t, 126));
Object.values(DS.ROLLEN_WIRKUNG).forEach(t => chk('Rollen-Wirkung', t, 300));
['⏰ Arbeit ca. 10:45 Std. (+125)', '⏰ Probleme: 120 % Zeit'].forEach(t => chk('Crew-Zeit rechts (ab x 300)', t, 166));
chk('Briefing Crew-Satz', 'Bessere Crew (★) = schneller, schöner, teurer.', 284);
['♥ Stimmung: unter 40 dreht die Crew langsamer, über 80 schneller. 20 % der Wertung.', '★ Kunde zufrieden: 40 % der Wertung, bringt Ruf für größere Aufträge.', 'Tipp: ♥ und ★ oben antippen = Erklärung'].forEach(t => chk('Toast Erklaerung', t, 470));
['→ 1–5 Klappen: Geld + Ruf', '♥ unter 40: Crew langsam!', 'Ruf 40: Werbespot (bald)', '★ Kunde zufrieden          ', '⏰ pünktlich'].forEach(t => chk('Briefing Wertung', t, 146));
['Gesamtnote: 100 von 100'].forEach(t => chk('Ergebnis rechts', t, 196));
['★ Kunde · zählt 40 %'].forEach(t => chk('Ergebnis Zeile', t, 120));
['21:00 · +170 Min. Überstd.'].forEach(t => chk('Ergebnis Zeit rechts (neben Label)', t, 234 - 80));
console.log(probleme.length ? probleme.join('\n') : 'Alle Texte passen.');
console.log('(' + probleme.length + ' Probleme)');
// Dispo-Erklaerung: alle Warnungen einer Zeile zusammen, Platz 2 Zeilen a 456px
const lang = ['Chef geht um 13:00, Szene endet erst 13:24.', 'Kantine ist nur 12:00–13:30 voll, Szene beginnt 13:49 (schon leer).',
 'Regen ab ca. 14:30 (90 %), Außenszene endet 16:02.', 'Über 6 Std. ohne Pause – Pause davor legen.', 'Endet nach Feierabend (18:30): je halbe Std. 150 € und Laune.'];
for (const a of lang) for (const b of lang) if (a !== b) { const z = zeilen('⚠ ' + a + ' ' + b + ' (+1 weiteres Problem)', 456); if (z > 2) console.log('Dispo-Erklaerung zu lang:', a, b); }
for (const a of lang) if (zeilen('⚠ ' + a + ' Mit ▲▼ verschieben.', 456) > 2) console.log('zu lang:', a);
console.log('Dispo-Erklaerung geprueft.');
