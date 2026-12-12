// Prueft die Szenen aller Auftraege: je Tag 5 Szenen in den 5 Bereichen, genau eine Star-Szene, eine Aussenszene,
// keine doppelten Titel, bekannte Herausforderungen, und bei mehreren Drehtagen jeden Tag eine andere Mischung.
global.window = global; global.DS = {};
const fs = require('fs'), path = require('path');
['src/data.js', 'src/stufen.js'].forEach(f => eval(fs.readFileSync(path.join(__dirname, '..', f), 'utf8')));
let fehler = 0; const F = m => { fehler++; console.log('  ✗ ' + m); };
DS.KUNDEN.forEach(k => {
  const tage = [k.szenen].concat(k.tage || []), titel = new Set(), mix = [];
  tage.forEach((t, i) => {
    const zonen = t.map(s => s.zone).sort().join();
    if (zonen !== 'aussen,buero,foyer,kantine,meeting') F(k.id + ' Tag ' + (i + 1) + ': nicht genau eine Szene je Bereich');
    if (t.filter(s => s.chef).length !== 1) F(k.id + ' Tag ' + (i + 1) + ': nicht genau eine Star-Szene');
    if (!t.some(s => s.aussen)) F(k.id + ' Tag ' + (i + 1) + ': keine Außenszene');
    t.forEach(s => { if (titel.has(s.titel)) F(k.id + ': Titel doppelt „' + s.titel + '“'); titel.add(s.titel);
      (s.h || []).forEach(h => { if (!DS.HERAUS[h]) F(k.id + ': unbekannte Herausforderung ' + h); }); });
    mix.push(t.map(s => DS.szeneIcons(s)).join(''));
  });
  mix.forEach((m, i) => { if (mix.indexOf(m) !== i) F(k.id + ': Tag ' + (i + 1) + ' hat dieselbe Mischung wie ein anderer Tag'); });
});
console.log(DS.KUNDEN.length + ' Aufträge geprüft · ' + fehler + ' Fehler');
