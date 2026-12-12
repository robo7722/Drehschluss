// Prueft fuer jeden Auftrag und Drehtag, ob es einen Drehplan gibt, der ALLE Regeln zugleich erfuellt:
// Star-Zeit, Zeitfenster (Betrieb, Morgen-, Abendlicht), Pause nach 6 Std., Feierabend (ohne Ueberstunden).
// Probiert alle Reihenfolgen, Pausenlagen und die im Spiel erlaubten Startzeiten (7:00-9:30) mit mittelstarker (★★★) und schwacher (★★) Crew,
// jeweils mit der Ausruestung, die man auf dieser Stufe typischerweise hat.
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage(); const fehler = [];
  p.on('pageerror', e => fehler.push(e.message));
  await p.goto('file://' + path.resolve(__dirname, '../index.html') + '?test=1'); await p.waitForTimeout(2000);
  const erg = await p.evaluate((W) => {
    function perms(a) { if (a.length <= 1) return [a]; const r = []; a.forEach((x, i) => perms(a.slice(0, i).concat(a.slice(i + 1))).forEach(q => r.push([x].concat(q)))); return r; }
    function crewMit(st) { const c = {}; DS.ROLLEN.forEach(r => { const l = DS.CREW[r.id].slice().sort((a, b) => Math.abs(a.staerke - st) - Math.abs(b.staerke - st)); c[r.id] = l[0].id; }); return c; }
    DS.save = DS.neueKarriere(); if (W) DS.save.plan = { wendung: W }; const out = [];
    DS.KUNDEN.forEach((k, ki) => {
      const tage = DS.tageVon(k);
      for (let tag = 1; tag <= tage; tag++) {
        const kd = DS.tagKunde(k, tag), ids = kd.szenen.map(s => s.id), reihen = [];
        perms(ids).forEach(pm => { for (let pi = 1; pi < pm.length; pi++) reihen.push(pm.slice(0, pi).concat(['pause'], pm.slice(pi))); });
        const ergebnis = {};
        [3, 2].forEach(st => {
          // stufentypische Ausruestung: wer Doku/Serie/Kino dreht, hat LED, Sprinter, Funk und Kaffee meist schon
          const ks = DS.kundeStufe(k); DS.save.ausruestung = ks >= 3 ? { led: 1, sprinter: 1, funk: 1, kaffee: 1 } : ks >= 1 ? { led: 1, kaffee: 1 } : {};
          const crew = crewMit(st); let gut = 0, best = null;
          for (const start of DS.STARTZEITEN) for (const reihe of reihen) {
            const plan = { kunde: ki, tag, crew, reihe, start, wetter: { regen: false, ab: 1200, chance: 10 } };
            const z = DS.planSchaetzung(plan, kd);
            const n = z.rows.reduce((s, r) => s + r.warn.length, 0);
            if (n === 0) { gut++; if (!best) best = DS.uhr(start) + ': ' + reihe.map(id => id === 'pause' ? 'Pause' : DS.szeneIcons(kd.szenen.find(s => s.id === id)) || '·').join(' '); }
          }
          ergebnis[st] = { gut, best };
        });
        out.push({ k: k.id, tag, star: DS.starText(kd), e: ergebnis });
      }
    });
    return out;
  }, process.env.WENDUNG || '');
  let probleme = 0;
  erg.forEach(r => {
    const m3 = r.e[3].gut, m2 = r.e[2].gut;
    const z = (r.k + ' Tag ' + r.tag).padEnd(16) + ('Star ' + r.star).padEnd(26) + ' ★★★: ' + String(m3).padStart(5) + ' Pläne ok · ★★: ' + String(m2).padStart(5);
    if (m3 === 0) { probleme++; console.log('✗ ' + z + '  → kein machbarer Plan!'); } else console.log('✓ ' + z + '  z. B. ' + r.e[3].best);
  });
  console.log(erg.length + ' Drehtage geprüft · ' + probleme + ' ohne machbaren Plan · Seitenfehler: ' + (fehler.join(' | ') || 'keine'));
  await b.close();
})();
