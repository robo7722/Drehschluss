// Ereignis-Dialoge: rendert jede Frage und jedes Ergebnis (Risiko gut/schlecht) der Ereignisse eines Auftrags und prueft, dass alle Texte im Kasten liegen und sich nicht ueberlappen. NUR=kaese,bienen (Standard: alle Auftraege)
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 480, height: 270 } });
 const errs = []; p.on('pageerror', e => errs.push(e.message));
 await p.goto('file://' + require('path').resolve(__dirname, '../index.html') + ''); await p.waitForTimeout(700);
 const probleme = []; let n = 0;
 for (const kid of (process.env.NUR ? process.env.NUR.split(',') : await p.evaluate(() => DS.KUNDEN.map(k => k.id)))) {
  await p.evaluate((kid) => { DS.save = DS.neueKarriere(); DS.save.ton = false; DS.save.tutorial = { aus: true }; DS.save.tutGesehen = {}; const ki = DS.KUNDEN.findIndex(k => k.id === kid); const k = DS.KUNDEN[ki];
   const plan = { kunde: ki, crew: { regie: 'svenja', kamera: 'jacky', ton: 'bernd', licht: 'uwe', runner: 'mia' }, reihe: k.szenen.map(s => s.id).concat(['pause']), start: 480, wetter: { regen: false, ab: 900, chance: 10 } };
   DS.save.plan = plan; DS.game.scene.getScenes(true)[0].scene.start('Dreh', { plan }); }, kid); await p.waitForTimeout(4000);
  const ids = await p.evaluate((kid) => DS.EVENTS.filter(e => e.kunde && e.kunde.indexOf(kid) >= 0).map(e => e.id), kid);
  for (const id of ids) {
   const r = await p.evaluate((id) => {
    const s = DS.aktiveSzene; s.tut = function () {}; const P = [];
    const pruefe = (wo) => { const objs = s.dialog || []; const pr = (objs.find(o => o.panelRect) || {}).panelRect; const box = pr ? { x: pr.x, y: pr.y, right: pr.x + pr.w, bottom: pr.y + pr.h } : null;
      if (!box) { P.push(wo + ': kein Dialog'); return; }
      if (box.y < 0 || box.bottom > 270) P.push(wo + ': Kasten außerhalb ' + Math.round(box.y) + '–' + Math.round(box.bottom));
      const texte = objs.filter(o => o.type === 'BitmapText' && o.visible !== false && o.text);
      texte.forEach(t => { const g = t.getBounds(); if (g.right > box.right - 3 || g.x < box.x + 2 || g.bottom > box.bottom - 1 || g.y < box.y) P.push(wo + ': Text ragt raus „' + (t.text || '').slice(0, 40) + '“'); });
      for (let i = 0; i < texte.length; i++) for (let j = i + 1; j < texte.length; j++) { const a = texte[i].getBounds(), c = texte[j].getBounds();
        if (a.width && c.width && a.x < c.right - 1 && c.x < a.right - 1 && a.y < c.bottom - 2 && c.y < a.bottom - 2) P.push(wo + ': Überlappung „' + (texte[i].text || '').slice(0, 25) + '“ / „' + (texte[j].text || '').slice(0, 25) + '“'); } };
    const ev = DS.eventById(id); const faelle = [];
    ev.opt.forEach((o, i) => { if (o.risiko) { faelle.push([i, 0.0]); faelle.push([i, 0.999]); } else faelle.push([i, 0.5]); });
    const rnd = Math.random;
    faelle.forEach(([i, zahl], k) => {
      s.queue = []; s.schliesseDialog(); s.bubbles.slice().forEach(bb => s.entferneBlase(bb)); s.zeigeBlase(ev); s.oeffneDialog(s.bubbles[0]);
      if (k === 0) pruefe(id + ' Frage');
      Math.random = () => zahl; try { s.waehle(s.bubbles[0], ev.opt[i]); } finally { Math.random = rnd; }
      pruefe(id + ' Antwort ' + (i + 1) + (ev.opt[i].risiko ? (zahl < 0.5 ? ' gut' : ' schlecht') : ''));
    });
    s.schliesseDialog(); return { P, n: faelle.length + 1 }; }, id);
   probleme.push(...r.P); n += r.n;
  }
 }
 console.log('Dialoge geprüft:', n, '· Probleme:', probleme.length); console.log(probleme.slice(0, 40).join('\n')); console.log('Seitenfehler', errs.slice(0, 5)); await b.close(); })();
