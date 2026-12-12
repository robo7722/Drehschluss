// Prueft alle Sets auf logische Einrichtung. Regeln:
//  1 Alles liegt in der Karte und in genau einem Bereich (nicht im Flur)     2 Keine Ueberlappungen
//  3 Tueren, Ausgang draussen und Laufwege (Tuer -> Schritt in den Raum -> Ziel) bleiben frei
//  4 Standplaetze der Crew, Drehrequisiten und Plaetze der Leute sind frei (Sitzen nur auf Sitzmoebeln)
//  5 Wandmoebel stehen mit dem Ruecken an Wand/Kante, die echte Vorderseite zeigt in den Raum
//  5b Alles mit Vorderseite schaut in den Raum, nie aus dem Bereich hinaus
//  6 Was man benutzt, hat davor eine freie, erreichbare Kachel; Schreibtisch/Konsole mit Buerostuhl davor,
//    der Bildschirm zeigt zum Stuhl; jeder Buerostuhl gehoert zu einem Arbeitsplatz
//  7 Untergrund passt: Pflanzen nur auf Gras/Erde/Sand/Schnee oder im Beet; Fahrzeuge nur auf Asphalt,
//    Beton, Pflaster, Fliesen (Showroom), Schotter oder Feldweg (Traktor auch Feld, Raumschiff auch Sand,
//    Zug nur auf Gleis); Tiere nur auf Wiese/Erde; Ampel und Leitplanke nur an der Strasse
//  7b Fahrzeuge rundum mit einer Kachel Abstand zu anderen Fahrzeugen; ausladende Kronen/Rotoren ohne hohe Nachbarn
//  7c Zaeune, Leitplanken, Absperrungen, Hecken laufen in Richtung ihrer Reihe und stehen nie einzeln
//  7h Ohne Waende (draussen/Halle): hohe Objekte verschiedener Bereiche mit einer Kachel Abstand
//  7g Dichte: Raeume 3-5 Objekte, draussen 6-10, Waende mit Deko; vorne nur Niedriges (Crew steht dahinter)
//  7f Nichts im Spielfeld liegt unter Zeit-Panel oder Leisten
//  7e Einzelstuecke (Buehne mit Schlagzeug, Dino, Tor, Kiosk, Hubschrauber ...) nur einmal pro Set
//  7d Abwechslung: gleiches Requisit hoechstens 2x pro Set (Reihen-Dinge bis 6x)
//  8 Schrift-Requisiten werden nicht gespiegelt; Wanddeko haengt nicht vor Fenstern und nicht hinter Moebeln; hohe Dinge vorne = Hinweis
//  Aufruf: node tools/setcheck.js [setId ...]   FREI=1 zeigt die freien Kacheln
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage(); const fehler = [];
  p.on('pageerror', e => fehler.push(e.message));
  await p.goto('file://' + path.resolve(__dirname, '../index.html') + '?test=1'); await p.waitForTimeout(2500);
  const nur = process.argv.slice(2);
  if (process.env.FREI) await p.evaluate((w) => { window.__FREI = 1; window.__WARUM = w; }, process.env.WARUM ? process.env.WARUM.split(',').map(Number) : null);
  p.on('console', m => { if (process.env.WARUM) console.log('WARUM:', m.text()); });
  const erg = await p.evaluate((nur) => {
    // Objekte, die mit der Rueckseite an eine Wand gehoeren (Front zeigt in den Raum)
    const WAND = new Set(['regal', 'kuehl', 'automat', 'kueche', 'herd', 'sofa', 'tv', 'pinnwand', 'kaeseregal', 'kuehlschrank', 'spiegel',
      'konsole', 'werkbank', 'fahrkarte', 'jukebox', 'telefonzelle', 'kulisse', 'greenscreen', 'buecherregal', 'aktenschrank', 'kaffee', 'drucker', 'wasser',
      'flip', 'tafel', 'buehne', 'treppe', 'mauer', 'garage', 'kiosk', 'neon', 'kapsel']);
    // Echte Vorderseite der Sprites (ungedreht): 'x' = zeigt nach rechts unten, sonst 'y' = nach links unten
    const FRONT_X = new Set(['tisch', 'flip', 'pinnwand', 'mauer', 'kulisse', 'spiegel', 'werkbank', 'tafel', 'neon', 'aufsteller', 'kleider', 'vorhang', 'wasser', 'tv', 'monitor', 'lampe', 'kamera', 'regiestuhl', 'stuhl', 'ampel']);
    // Dinge, die man benutzt: davor muss eine Kachel frei und erreichbar sein
    const NUTZ = new Set(['regal', 'kuehl', 'automat', 'kueche', 'herd', 'kaeseregal', 'kuehlschrank', 'spiegel', 'konsole', 'werkbank', 'fahrkarte', 'jukebox', 'telefonzelle',
      'buecherregal', 'aktenschrank', 'kaffee', 'drucker', 'wasser', 'flip', 'tafel', 'pinnwand', 'tisch', 'theke', 'tresen', 'bar', 'kasse', 'obststand', 'stand', 'kiosk', 'kapsel', 'tv', 'garage', 'kleider', 'roulette']);
    const PULT = new Set(['tisch', 'konsole']); // Arbeitsplatz: Buerostuhl davor
    const SITZ = new Set(['buerostuhl', 'stuhl', 'sessel', 'bank']);
    const GRUEN = new Set(['baum', 'busch', 'hecke', 'farn', 'blumen', 'palme', 'tanne', 'kaktus', 'pilz']);
    const TUEREN = { buero: [2, 4], foyer: [5, 4], kantine: [2, 6], meeting: [5, 6], aussen: [8, 5] };
    const out = {};
    const ZN = ['buero', 'foyer', 'kantine', 'meeting', 'aussen'];
    function zr(z) { const Z = DS.ZONES[z]; return [Z.x0, Z.y0, Z.x1 + 1, Z.y1 + 1]; }
    function drin(r, R, eps) { eps = eps || 0; return r[0] >= R[0] - eps && r[1] >= R[1] - eps && r[2] <= R[2] + eps && r[3] <= R[3] + eps; }
    function schnitt(a, b) { return Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > 0.001 && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > 0.001; }
    function schrumpf(r, d) { return [r[0] + d, r[1] + d, r[2] - d, r[3] - d]; }
    function punktIn(q, r, m) { return q[0] > r[0] - m && q[0] < r[2] + m && q[1] > r[1] - m && q[1] < r[3] + m; }
    function segTrifft(a, c, r) { // Strecke a-c gegen Rechteck (Liang-Barsky)
      let t0 = 0, t1 = 1; const dx = c[0] - a[0], dy = c[1] - a[1];
      const P = [-dx, dx, -dy, dy], Q = [a[0] - r[0], r[2] - a[0], a[1] - r[1], r[3] - a[1]];
      for (let i = 0; i < 4; i++) { if (P[i] === 0) { if (Q[i] < 0) return false; } else { const t = Q[i] / P[i]; if (P[i] < 0) { if (t > t1) return false; if (t > t0) t0 = t; } else { if (t < t0) return false; if (t < t1) t1 = t; } } }
      return true;
    }
    function pruefe(id, S) {
      const typ = S.typ || 'innen', E = [], W = [];
      const obj = (S.moebel || []).map((m, i) => {
        let k = m[0]; if (m[3] === 'd') { if (DS.OBJ_TEXT[m[0]]) E.push(m[0] + ' @' + m[1] + ',' + m[2] + ': Objekt mit Schrift darf nicht gedreht werden'); else k = m[0] + '_d'; }
        const d = DS.objDefs[k]; if (!d) { E.push('unbekanntes Objekt ' + m[0]); return null; }
        let fr = m[0] === 'buerostuhl' ? '-y' : (FRONT_X.has(m[0]) ? 'x' : 'y');
        if (m[3] === 'd') fr = { x: 'y', y: 'x', '-y': '-x' }[fr];
        return { n: m[0] + (m[3] === 'd' ? '↻' : '') + ' @' + m[1] + ',' + m[2], basis: m[0], dreh: m[3] === 'd', front: fr, r: [m[1], m[2], m[1] + d.fw, m[2] + d.fd] };
      }).filter(Boolean);
      // 1/2 Grenzen und Bereiche
      obj.forEach(o => {
        if (!drin(o.r, [0, 0, DS.MAP_W, DS.MAP_H])) { E.push(o.n + ': außerhalb der Karte'); return; }
        const z = ZN.find(z => drin(o.r, zr(z)));
        if (!z) E.push(o.n + ': ragt über Bereichsgrenze/Flur'); else o.z = z;
      });
      // 3 Ueberlappung
      for (let i = 0; i < obj.length; i++) for (let j = i + 1; j < obj.length; j++) if (schnitt(obj[i].r, obj[j].r)) E.push(obj[i].n + ' überlappt ' + obj[j].n);
      // 4 Tueren und Durchgang draussen
      for (const z of ZN) { const t = TUEREN[z]; const r = [t[0], t[1], t[0] + 1, t[1] + 1]; obj.forEach(o => { if (schnitt(o.r, r)) E.push(o.n + ': blockiert Tür ' + z); }); }
      obj.forEach(o => { if (schnitt(o.r, [8, 5, 12, 6])) E.push(o.n + ': blockiert Ausgang (Zeile 5 draußen)'); });
      // 5-7 Standplaetze, Requisiten, Wege
      const pl = DS.plaetze(id), punkte = [];
      for (const z of ZN) for (const chef of [false, true]) {
        const F = DS.formation(id, z, chef), t = TUEREN[z], tc = [t[0] + 0.5, t[1] + 0.5];
        for (const pid in F.leute) punkte.push({ n: z + ':' + pid, q: F.leute[pid], tuer: tc });
        (F.extras || []).forEach((q, i) => punkte.push({ n: z + ':statist' + i, q, tuer: tc }));
        for (const pk in F.props) { const q = F.props[pk], r = [q[0], q[1], q[0] + 1, q[1] + 1];
          obj.forEach(o => { if (schnitt(schrumpf(o.r, 0.12), schrumpf(r, 0.12))) E.push(o.n + ': im Weg von Requisit ' + pk + ' (' + z + ')'); }); }
      }
      ['ma1', 'ma2', 'ma3', 'chef', 'darst', 'kunde'].forEach(pid => { const q = pl[pid], z = DS.zoneAt(Math.floor(q[0]), Math.floor(q[1])); const t = TUEREN[z] || [8, 5]; punkte.push({ n: 'Platz ' + pid, q, tuer: [t[0] + 0.5, t[1] + 0.5] }); });
      pl.kantine.forEach((q, i) => punkte.push({ n: 'Kantine ' + i, q, tuer: [2.5, 6.5] }));
      pl.pause.forEach((q, i) => punkte.push({ n: 'Pause ' + i, q, tuer: [2.5, 6.5] }));
      DS.ROLLEN.forEach((r, i) => punkte.push({ n: 'Start ' + r.id, q: [8.7 + (i % 3) * 0.42, 6.4 + Math.floor(i / 3) * 0.6 + (i % 2) * 0.2], tuer: [8.5, 5.5] }));
      [['kamera', 9.0, 7.6], ['lampe', 8.6, 8.3], ['monitor', 10.3, 8.2], ['stuhl', 10.8, 8.6]].forEach(a => { const r = [a[1], a[2], a[1] + 1, a[2] + 1]; obj.forEach(o => { if (schnitt(schrumpf(o.r, 0.12), schrumpf(r, 0.12))) E.push(o.n + ': im Weg von Start-Requisit ' + a[0]); }); });
      const gemeldet = new Set();
      punkte.forEach(pt => { const z = DS.zoneAt(Math.floor(pt.tuer[0]), Math.floor(pt.tuer[1])); pt.schritt = DS.schrittRein(z); });
      punkte.forEach(pt => obj.forEach(o => {
        if (SITZ.has(o.basis) && pt.n.match(/^(Platz|Kantine|Pause)/) && punktIn(pt.q, o.r, 0.12)) return; // sitzt dort
        if (punktIn(pt.q, o.r, 0.12)) { const k = o.n + pt.n; if (!gemeldet.has(k)) { gemeldet.add(k); E.push(o.n + ': steht auf Standplatz ' + pt.n); } }
        else if (segTrifft(pt.tuer, pt.schritt, schrumpf(o.r, 0.08)) || segTrifft(pt.schritt, pt.q, schrumpf(o.r, 0.08))) { const k = o.n + 'w' + pt.n; if (!gemeldet.has(k)) { gemeldet.add(k); E.push(o.n + ': versperrt Weg Tür→' + pt.n); } }
      }));
      // 8 Blickrichtung: Wandobjekte mit dem Ruecken an Wand bzw. Bereichskante (nach echter Vorderseite)
      obj.forEach(o => {
        if (!WAND.has(o.basis) || !o.z) return;
        const R = zr(o.z), hinten = Math.abs(o.r[1] - R[1]) < 0.01, links = Math.abs(o.r[0] - R[0]) < 0.01;
        const ok = o.front === 'y' ? hinten : links;
        if (!ok) (typ !== 'aussen' && o.z !== 'aussen' ? E : W).push(o.n + ': Front zeigt ' + (o.front === 'y' ? 'nach links unten, Rücken muss an die hintere Kante' : 'nach rechts unten, Rücken muss an die linke Kante') + (links && o.front === 'y' ? ' – drehen (d)?' : (hinten && o.front === 'x' ? ' – drehen (d)?' : '')));
      });
      // 8a Alles mit Vorderseite schaut in den Raum: Front nicht zur vorderen (unten links) oder rechten Kante hinaus
      const OHNE_FRONT = new Set(['pflanze', 'ficus', 'baum', 'busch', 'hecke', 'blumen', 'farn', 'palme', 'tanne', 'kaktus', 'pilz', 'felsen', 'heu', 'fass', 'tonne', 'tonne_blau', 'tonne_gelb', 'tonne_grau',
        'kiste', 'karton', 'case', 'palette', 'reifen', 'motor', 'sandsack', 'muellsack', 'pylon', 'papierkorb', 'couchtisch', 'laterne', 'discokugel', 'kessel', 'bonbonglas', 'droide', 'sau', 'kuh', 'trog', 'kanne', 'obst',
        'blumenkuebel', 'hydrant', 'feuerloescher', 'ktisch', 'ctisch', 'roulette', 'bett', 'wagen', 'schubkarre', 'zaun', 'stromzaun', 'leitplanke', 'absperr', 'bauzaun', 'tor', 'dino', 'van', 'auto_blau', 'auto_weiss',
        'auto_gelb', 'auto_rot', 'jeep', 'tuning', 'trabi', 'polizei', 'truck', 'kolatruck', 'baertruck', 'wohnwagen', 'traktor', 'heli', 'raumschiff', 'zug', 'kran', 'mikro', 'garderobe', 'lichtturm', 'ampel', 'baer',
        'buerostuhl', 'glas', 'gleis', 'verhoer', 'bienenkasten', 'feuerfass', 'kasten', 'bank', 'stehlampe', 'sonnenschirm', 'pavillon', 'mauer', 'buehne']);
      obj.forEach(o => { if (!o.z || OHNE_FRONT.has(o.basis)) return; const R = zr(o.z);
        if (o.front === 'y' && Math.abs(o.r[3] - R[3]) < 0.01) E.push(o.n + ': Front zeigt aus dem Bereich (nach vorne) – drehen oder umstellen');
        if (o.front === 'x' && Math.abs(o.r[2] - R[2]) < 0.01) E.push(o.n + ': Front zeigt aus dem Bereich (nach rechts) – drehen oder umstellen'); });
      // 8b Bedienseite frei und erreichbar; Arbeitsplaetze mit Buerostuhl davor
      const belegt = (cx, cy) => obj.find(o => cx + 0.5 > o.r[0] && cx + 0.5 < o.r[2] && cy + 0.5 > o.r[1] && cy + 0.5 < o.r[3]);
      obj.forEach(o => {
        if (!NUTZ.has(o.basis) || !o.z) return;
        const zellen = [];
        if (o.front === 'y') for (let x = o.r[0]; x < o.r[2]; x++) zellen.push([x, o.r[3]]); else for (let y = o.r[1]; y < o.r[3]; y++) zellen.push([o.r[2], y]);
        let stuhl = false, frei = 0;
        zellen.forEach(c => {
          if (c[0] >= DS.MAP_W || c[1] >= DS.MAP_H) return;
          const b = belegt(c[0], c[1]);
          if (!b) { frei++; return; }
          if (b.basis === 'buerostuhl' && PULT.has(o.basis) && b.front === (o.front === 'y' ? '-y' : '-x')) { stuhl = true; frei++; return; }
          E.push(o.n + ': davor steht ' + b.n + ' – kein Platz zum Benutzen');
        });
        if (!frei) E.push(o.n + ': Bedienseite nicht erreichbar');
        if (PULT.has(o.basis) && !stuhl) E.push(o.n + ': Arbeitsplatz ohne passenden Bürostuhl davor (Bildschirm zeigt ' + (o.front === 'y' ? 'nach links unten' : 'nach rechts unten') + ')');
      });
      obj.forEach(o => { if (o.basis === 'buerostuhl' && !obj.some(q => PULT.has(q.basis) && ((o.front === '-y' && q.front === 'y' && q.r[3] === o.r[1] && q.r[0] <= o.r[0] && q.r[2] >= o.r[2]) || (o.front === '-x' && q.front === 'x' && q.r[2] === o.r[0] && q.r[1] <= o.r[1] && q.r[3] >= o.r[3])))) E.push(o.n + ': Bürostuhl ohne Schreibtisch davor'); });
      // 8c Untergrund: Pflanzen, Fahrzeuge, Tiere, Strassenmoebel
      const kunde = DS.KUNDEN.find(k => k.id === id), sc = DS.game.scene.getScenes(true)[0] || DS.game.scene.scenes[0];
      if (!DS._bodenSpec || !DS._bodenSpec[id]) DS.makeBackground(sc, '__pruef_' + id, kunde);
      const bs = DS._bodenSpec[id];
      function boden(x, y) {
        const t = (S.teppich || []).slice().reverse().find(t => x + 0.5 > t[0] && x + 0.5 < t[2] && y + 0.5 > t[1] && y + 0.5 < t[3] && t[6] !== 1);
        if (t) return { beet: 'gras', gleis: 'gleis', strasse: 'asphalt', schotter: 'schotter' }[t[6]] || 'teppich';
        return (bs(DS.zoneAt(x, y), x) || {}).m || 'glatt';
      }
      const HART = ['asphalt', 'beton', 'spur', 'glatt', 'schotter'];
      const REGEL = [
        { n: 'Pflanze', o: GRUEN, ok: ['gras', 'erde', 'sand', 'schnee'] },
        { n: 'Fahrzeug', o: new Set(['van', 'auto_blau', 'auto_weiss', 'auto_gelb', 'auto_rot', 'jeep', 'tuning', 'trabi', 'polizei', 'truck', 'kolatruck', 'baertruck', 'wohnwagen']), ok: HART.concat(['fliesen', 'erde']) },
        { n: 'Traktor', o: new Set(['traktor']), ok: HART.concat(['erde', 'gras']) },
        { n: 'Hubschrauber', o: new Set(['heli']), ok: ['beton', 'asphalt', 'glatt'] },
        { n: 'Raumschiff', o: new Set(['raumschiff']), ok: HART.concat(['sand']) },
        { n: 'Zug', o: new Set(['zug']), ok: ['gleis'] },
        { n: 'Tier', o: new Set(['kuh', 'sau']), ok: ['gras', 'erde'] },
        { n: 'Ampel', o: new Set(['ampel']), ok: ['asphalt', 'spur', 'beton'] },
        { n: 'Leitplanke', o: new Set(['leitplanke']), ok: ['asphalt', 'spur', 'beton', 'gras'] }
      ];
      obj.forEach(o => {
        if (!o.z) return; const rg = REGEL.find(r => r.o.has(o.basis)); if (!rg) return;
        const falsch = new Set();
        for (let x = o.r[0]; x < o.r[2]; x++) for (let y = o.r[1]; y < o.r[3]; y++) { const m = boden(x, y); if (rg.ok.indexOf(m) < 0) falsch.add(m); }
        if (falsch.size) E.push(o.n + ': ' + rg.n + ' auf ' + [...falsch].join('/') + ' – erlaubt: ' + rg.ok.join(', '));
      });
      // 8d Ausladende Objekte (Krone, Schirm, Ausleger) brauchen ringsum Luft: kein hohes Nachbarobjekt, das hineinragt
      const AUS = new Set(['baum', 'palme', 'sonnenschirm', 'kran']);
      obj.forEach(o => { if (!AUS.has(o.basis)) return;
        obj.forEach(q => { if (q === o) return; const nah = q.r[0] < o.r[2] + 1 && q.r[2] > o.r[0] - 1 && q.r[1] < o.r[3] + 1 && q.r[3] > o.r[1] - 1;
          const dq = DS.objDefs[q.dreh ? q.basis + '_d' : q.basis]; if (typ === 'innen' && q.z && o.z && q.z !== o.z) return; if (nah && dq.maxH >= 24 && !AUS.has(q.basis)) E.push(o.n + ': Krone/Ausleger ragt in ' + q.n + ' (zu dicht, ' + dq.maxH + ' px hoch)'); }); });
      // 8e Fahrzeuge: vorne und hinten (Laengsachse, inkl. Ecken) kein anderes Fahrzeug - sonst schieben sie sich optisch ineinander
      const FZ = new Set(['van', 'auto_blau', 'auto_weiss', 'auto_gelb', 'auto_rot', 'jeep', 'tuning', 'trabi', 'polizei', 'truck', 'kolatruck', 'baertruck', 'wohnwagen', 'traktor', 'heli', 'raumschiff', 'zug']);
      obj.forEach(v => { if (!FZ.has(v.basis)) return; const lang = (v.r[2] - v.r[0]) >= (v.r[3] - v.r[1]);
        const enden = [[v.r[0] - 1, v.r[1] - 1, v.r[2] + 1, v.r[3] + 1]]; // rundum eine Kachel (auch seitlich, sonst wirkt es gequetscht)
        obj.forEach(q => { if (q === v || (v.basis === 'zug' && q.basis === 'zug')) return; const dq = DS.objDefs[q.dreh ? q.basis + '_d' : q.basis];
          if (typ === 'innen' && q.z && v.z && q.z !== v.z) return; // Glas/Zwischenwand dazwischen
          if (!FZ.has(q.basis) && dq.maxH < 16) return; // niedrige Dinge (Pylon, Sandsack ...) duerfen daneben
          if (enden.some(e => schnitt(e, q.r))) E.push(v.n + ': ' + (FZ.has(q.basis) ? 'Stoßstange an Stoßstange mit ' : 'zu dicht an ') + q.n + ' – rundum eine Kachel Abstand'); }); });
      // 11 Umfeld: ausserhalb des Spielfelds, nicht in Gebaeuden, nicht unter Anzeigen, nicht vor dem Logo-Schild
      const UM = (S.umfeld || []).map(m => { const k = m[3] === 'd' ? m[0] + '_d' : m[0], d = DS.objDefs[k]; if (!d) { E.push('Umfeld: unbekannt ' + m[0]); return null; }
        const img = DS.game.textures.get(k).getSourceImage(), sx = 232 + (m[1] - m[2]) * 16, sy = 58 + (m[1] + m[2]) * 8;
        const cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height; const g = cv.getContext('2d'); g.drawImage(img, 0, 0); const px = g.getImageData(0, 0, img.width, img.height).data;
        let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1; for (let y = 0; y < img.height; y++) for (let x = 0; x < img.width; x++) if (px[(y * img.width + x) * 4 + 3] > 100) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
        const lx = sx - d.ox * img.width, ly = sy - d.oy * img.height;
        return { n: 'Umfeld ' + m[0] + ' @' + m[1] + ',' + m[2], basis: m[0], r: [m[1], m[2], m[1] + d.fw, m[2] + d.fd], bb: [lx + x0, ly + y0, lx + x1 + 1, ly + y1 + 1] }; }).filter(Boolean);
      const env = (S.umgebung && S.umgebung.bauten) || ((DS.UMGEBUNG[id] || {}).bauten) || [];
      const L = S.logo || {}, lgx = L.x != null ? L.x : -3.2, lya = L.y != null ? L.y : 4.4, st = DS.STUFEN[DS.kundeStufe(kunde)];
      const llen = (Math.max(kunde.logo.length * 6 + 2, DS.miniBreite((L.unter || st.name).toUpperCase())) + 14) / 16;
      const lp = [[lgx, lya, 0], [lgx, lya + llen, 0], [lgx, lya, 46], [lgx, lya + llen, 46]].map(q => [232 + (q[0] - q[1]) * 16, 58 + (q[0] + q[1]) * 8 - q[2]]);
      const lbb = [Math.min(...lp.map(q => q[0])) - 2, Math.min(...lp.map(q => q[1])), Math.max(...lp.map(q => q[0])) + 2, Math.max(...lp.map(q => q[1])) + 4];
      const bbSchnitt = (a, b) => Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > 1 && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > 1;
      UM.forEach((u, i) => {
        const vorn = u.r[0] >= DS.MAP_W || u.r[1] >= DS.MAP_H;
        if (!(u.r[2] <= 0 || u.r[3] <= 0 || vorn)) E.push(u.n + ': liegt nicht außerhalb des Spielfelds');
        if (vorn) { // vor dem Spielfeld: darf nicht ins Gelaende ragen (Rautenflaeche der Karte am Boden)
          const K = [[232, 58], [232 + DS.MAP_W * 16, 58 + DS.MAP_W * 8], [232 + (DS.MAP_W - DS.MAP_H) * 16, 58 + (DS.MAP_W + DS.MAP_H) * 8], [232 - DS.MAP_H * 16, 58 + DS.MAP_H * 8]];
          const innenK = (x, y) => { let c = false; for (let i = 0, j = 3; i < 4; j = i++) { const a = K[i], b = K[j]; if (((a[1] > y) !== (b[1] > y)) && (x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0])) c = !c; } return c; };
          let ragt = false; for (let x = u.bb[0] + 1; x < u.bb[2] - 1 && !ragt; x += 2) for (let y = u.bb[1] + 1; y < u.bb[3] - 1 && !ragt; y += 2) if (innenK(x, y)) ragt = true;
          if (ragt) E.push(u.n + ': ragt von vorne ins Spielfeld');
        }
        env.forEach(b => { if (schnitt(u.r, [b.x0, b.y0, b.x1, b.y1])) E.push(u.n + ': steht in einem Umgebungsgebäude'); });
        UM.forEach((v, j) => { if (j > i && schnitt(u.r, v.r)) E.push(u.n + ' überlappt ' + v.n); });
        if (u.bb[1] < 19 || (u.bb[2] > 350 && u.bb[1] < 89) || u.bb[3] > 245) E.push(u.n + ': unter einer Anzeige verdeckt');
        if (bbSchnitt(u.bb, lbb)) E.push(u.n + ': verdeckt das Logo-Schild');
      });
      // 8f Linien-Objekte (Zaun, Leitplanke, Absperrung, Hecke, Mauer) laufen in Richtung ihrer Reihe
      const ACHSE = { zaun: 'x', leitplanke: 'x', absperr: 'x', hecke: 'x', bauzaun: 'x', stromzaun: 'y', mauer: 'y' };
      obj.concat((S.umfeld || []).map(m => ({ n: 'Umfeld ' + m[0] + ' @' + m[1] + ',' + m[2], basis: m[0], dreh: m[3] === 'd', r: [m[1], m[2], m[1] + 1, m[2] + 1] }))).forEach((o, i, alle) => {
        if (!ACHSE[o.basis]) return; const ax = o.dreh ? (ACHSE[o.basis] === 'x' ? 'y' : 'x') : ACHSE[o.basis];
        const nb = (dx, dy) => alle.some(q => q !== o && q.basis === o.basis && q.r[0] === o.r[0] + dx && q.r[1] === o.r[1] + dy);
        const rx = nb(1, 0) || nb(-1, 0), ry = nb(0, 1) || nb(0, -1);
        if ((rx && !ry && ax !== 'x') || (ry && !rx && ax !== 'y')) E.push(o.n + ': steht quer zur Reihe' + (DS.OBJ_TEXT[o.basis] ? '' : ' – drehen (d)'));
        if (!rx && !ry && o.basis !== 'mauer') E.push(o.n + ': einzelnes Stück ohne Reihe – Zäune/Leitplanken/Absperrungen/Hecken nur als Reihe');
      });
      // 12 Abwechslung: dasselbe Requisit hoechstens 2x pro Set (Reihen-Dinge wie Zaun, Regal, Leitplanke bis 6x)
      const REIHE = new Set(['regal', 'kaeseregal', 'zaun', 'stromzaun', 'leitplanke', 'absperr', 'hecke', 'mauer', 'bauzaun', 'tanne', 'bienenkasten', 'kessel', 'buerostuhl', 'tisch', 'lichtturm', 'zug', 'reifen']);
      const zaehl = {}; (S.moebel || []).concat(S.umfeld || []).forEach(m => { if (m[0] !== 'van') zaehl[m[0]] = (zaehl[m[0]] || 0) + 1; });
      const NATUR = new Set(['blumen', 'busch', 'farn', 'pilz', 'felsen', 'baum', 'palme', 'heu', 'pflanze']);
      const UNIKAT = new Set(['buehne', 'dino', 'tor', 'treppe', 'garage', 'kiosk', 'heli', 'raumschiff', 'jukebox', 'greenscreen', 'kran', 'traktor', 'discokugel', 'verhoer', 'telefonzelle', 'kapsel', 'mischpult', 'fahrkarte', 'obststand', 'kueche', 'herd']);
      for (const k in zaehl) if (UNIKAT.has(k) && zaehl[k] > 1) E.push(k + ': ' + zaehl[k] + '× – ist ein Einzelstück (z. B. nur ein Schlagzeug pro Bühne)');
      for (const k in zaehl) { if (UNIKAT.has(k)) continue; const max = k === 'tanne' ? 8 : (REIHE.has(k) ? 6 : (NATUR.has(k) ? 4 : 2)); if (zaehl[k] > max) E.push(k + ': ' + zaehl[k] + '× im Set – höchstens ' + max + '× (mehr Abwechslung)'); }
      // 13 Keine Moebel unter den Anzeigen (Zeit-Panel oben rechts, Leisten oben/unten)
      (S.moebel || []).forEach(m => { const k = m[3] === 'd' ? m[0] + '_d' : m[0], d = DS.objDefs[k]; if (!d) return;
        const img = DS.game.textures.get(k).getSourceImage(), sx = 232 + (m[1] - m[2]) * 16, sy = 58 + (m[1] + m[2]) * 8;
        const cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height; const g = cv.getContext('2d'); g.drawImage(img, 0, 0); const px = g.getImageData(0, 0, img.width, img.height).data;
        const lx = sx - d.ox * img.width, ly = sy - d.oy * img.height; let n = 0;
        for (let y = 0; y < img.height; y++) for (let x = 0; x < img.width; x++) if (px[(y * img.width + x) * 4 + 3] > 100) { const X = lx + x, Y = ly + y; if (Y < 19 || Y > 245 || (X > 350 && Y < 89)) n++; }
        if (n > 4) E.push(m[0] + ' @' + m[1] + ',' + m[2] + ': ' + n + ' px unter einer Anzeige verdeckt'); });
      // 15 Ohne Waende (draussen, Halle): Bereiche nicht ineinander verschwimmen lassen - hohe Objekte verschiedener Bereiche mit Abstand
      if (typ !== 'innen') obj.forEach((a, i) => obj.forEach((b, j) => { if (j <= i || !a.z || !b.z || a.z === b.z) return;
        const ha = DS.objDefs[a.dreh ? a.basis + '_d' : a.basis].maxH, hb = DS.objDefs[b.dreh ? b.basis + '_d' : b.basis].maxH;
        if (ha < 16 || hb < 16) return;
        const paar = [a.basis, b.basis].sort().join('+'); if (paar === 'dino+tor') return; // gehoert zusammen
        if (schnitt([a.r[0] - 1, a.r[1] - 1, a.r[2] + 1, a.r[3] + 1], b.r)) E.push(a.n + ' (' + a.z + ') klebt an ' + b.n + ' (' + b.z + ') – Bereiche verschwimmen, eine Kachel Abstand'); }));
      // 14 Dichte: Raeume weder leer noch ueberladen; Waende mit Deko
      const proZone = {}; obj.forEach(o => { if (o.z && o.basis !== 'buerostuhl') proZone[o.z] = (proZone[o.z] || 0) + (o.r[2] - o.r[0]) * (o.r[3] - o.r[1]); });
      ZN.forEach(z => { const n = proZone[z] || 0, min = z === 'aussen' ? 6 : 3, max = z === 'aussen' ? 14 : 6;
        if (n < min) E.push('Bereich ' + z + ': nur ' + n + ' Kacheln belegt – zu leer (mind. ' + min + ')'); if (n > max) E.push('Bereich ' + z + ': ' + n + ' Kacheln belegt – überladen (höchstens ' + max + ')'); });
      if (typ !== 'aussen') { const W2 = S.wand || [];
        if (!W2.some(w => (w[0] === 'h' && w[1] < 4) || (w[0] === 'l' && w[1] < 5))) E.push('Büro-Bereich: Wände ohne Deko');
        if (!W2.some(w => w[0] === 'h' && w[1] >= 4)) E.push('Foyer-Bereich: Rückwand ohne Deko');
        if (!W2.some(w => w[0] === 'l' && w[1] >= 6)) E.push('Kantinen-Bereich: Wand ohne Deko'); }
      // 9 Hohe Objekte an der Vorderkante verdecken die Crew dahinter
      obj.forEach(o => { if (!o.z) return; const R = zr(o.z), d = DS.objDefs[o.dreh ? o.basis + '_d' : o.basis];
        if (o.z !== 'aussen' && Math.abs(o.r[3] - R[3]) < 0.01 && d.maxH > 24) E.push(o.n + ': hoch (' + d.maxH + ' px) an der Vorderkante – verdeckt die Crew dahinter (höchstens 24 px)'); });
      // 10b Wanddeko darf nicht hinter Moebeln an der Wand verschwinden
      const DZ = { bild: 13, poster: 10, tafel: 10, brett: 19, monitor: 14, urkunde: 16, leuchte: 24, spiegel: 8, banner: 12, schild: 29, gitter: 2, graffiti: 6, kacheln: 2 };
      const DB = { bild: 0.6, poster: 0.45, tafel: 1.1, brett: 0.9, monitor: 0.8, urkunde: 0.3, leuchte: 0.2, spiegel: 0.4, banner: 0.7, schild: 0.5, gitter: 0.9, graffiti: 1, kacheln: 1 };
      (S.wand || []).forEach(w => { const a0 = w[1], a1 = w[1] + (w[2] === 'schild' ? (DS.miniBreite(w[4] || 'EXIT') + 4) / 16 : (DB[w[2]] || 0.5));
        obj.forEach(o => { const d = DS.objDefs[o.dreh ? o.basis + '_d' : o.basis]; const an = w[0] === 'h' ? (o.r[1] === 0 && o.r[0] < a1 && o.r[2] > a0) : (o.r[0] === 0 && o.r[1] < a1 && o.r[3] > a0);
          if (an && d.maxH > DZ[w[2]] + 1) E.push('Wanddeko ' + w[2] + ' @' + w[0] + ' ' + w[1] + ': hängt hinter ' + o.n + ' (verdeckt)'); }); });
      // 10 Wanddeko gegen Fenster
      const fenster = typ === 'innen' && !(S.waende && S.waende.fenster === false);
      (S.wand || []).filter(w => w[2] !== 'schild').forEach(w => {
        const br = { bild: 0.6, poster: 0.45, tafel: 1.1, brett: 0.9, monitor: 0.8, urkunde: 0.3, leuchte: 0.2, spiegel: 0.4, banner: 0.7, schild: 0.5, gitter: 0.9, graffiti: 1, kacheln: 1 }[w[2]] || 0.5;
        const a0 = w[1], a1 = w[1] + br;
        if (w[0] === 'h' && (a0 < 0 || a1 > 8)) E.push('Wanddeko ' + w.join(',') + ': außerhalb der Rückwand');
        if (w[0] === 'l' && (a0 < 0 || a1 > 11 || (a1 > 5 && a0 < 6))) E.push('Wanddeko ' + w.join(',') + ': außerhalb der linken Wand/Tür');
        if (fenster) for (let x = 0; x < 11; x++) {
          const istF = w[0] === 'h' ? (x < 4 || x === 7) && x < 8 : (x % 2 === 1 && x !== 5);
          if (istF && Math.min(a1, x + 0.8) - Math.max(a0, x + 0.2) > 0.02) E.push('Wanddeko ' + w.join(',') + ': hängt vor Fenster');
        }
      });
      return { E, W, n: obj.length };
    }
    for (const id in DS.SETS) {
      if (nur.length && !nur.includes(id)) continue;
      const S = DS.SETS[id];
      out[id] = pruefe(id, S);
      if (window.__FREI) { // Karte: welche Kacheln vertragen ein 1x1-Objekt?
        const zeilen = [];
        for (let y = 0; y < DS.MAP_H; y++) { let z = ''; for (let x = 0; x < DS.MAP_W; x++) {
          const T = Object.assign({}, S, { moebel: [['kiste', x, y]], wand: [] }); const r = pruefe(id, T); z += r.E.length ? '#' : '.'; if (window.__WARUM && r.E.length && x === window.__WARUM[0] && y === window.__WARUM[1]) console.log(r.E.join(' / ')); } zeilen.push(z); }
        out[id].karte = zeilen;
      }
    }
    return out;
  }, nur);
  let summeE = 0, summeW = 0;
  for (const id in erg) {
    const r = erg[id]; summeE += r.E.length; summeW += r.W.length;
    console.log('== ' + id + ' (' + r.n + ' Objekte): ' + r.E.length + ' Fehler, ' + r.W.length + ' Hinweise');
    if (r.karte) { console.log('    x: 012345678901'); r.karte.forEach((z, y) => console.log('   ' + String(y).padStart(2) + ' ' + z)); }
    else { r.E.forEach(e => console.log('  ✗ ' + e)); r.W.forEach(w => console.log('  · ' + w)); }
  }
  console.log('GESAMT: ' + summeE + ' Fehler, ' + summeW + ' Hinweise · Seitenfehler: ' + (fehler.join(' | ') || 'keine'));
  await b.close();
})();
