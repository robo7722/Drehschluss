// Gezielte Clipping-Pruefung der neuen Fenster (Schnellspiel, Sonder, Kosten, Wendung)
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 480, height: 270 } });
  const errors = []; p.on('pageerror', e => errors.push(e.message));
  await p.goto('file://' + path.resolve(__dirname, '../index.html') + '?test=1&speed=0'); await p.waitForTimeout(1500);
  await p.evaluate(() => {
    DS.pruefeClip = function (scene, name) {
      const out = [], texte = [];
      function tiefe(o) { let d = o.depth || 0; let c = o.parentContainer; while (c) { d = Math.max(d, c.depth || 0); c = c.parentContainer; } return d; }
      function sichtbar(o) { let c = o; while (c) { if (!c.visible || c.alpha === 0) return false; c = c.parentContainer; } return true; }
      function sammle(liste) {
        liste.forEach(o => {
          if (o.list) { // Container (z. B. Knopf)
            if (o.w && sichtbar(o)) o.list.forEach(k => { if (k.type === 'BitmapText' && k.text && k.alpha > 0.5) { const bb = k.getBounds(); if (bb.width > o.w - 2) out.push(name + ': Knopftext zu breit „' + k.text + '“ (' + Math.round(bb.width) + ' > ' + (o.w - 2) + ')'); } });
            sammle(o.list); return;
          }
          if (o.type !== 'BitmapText' || !o.text || !o.text.trim() || !sichtbar(o)) return;
          if (o.tintTopLeft === 0 && o.alpha < 0.6) return; // Knopf-Schatten
          const bb = o.getBounds();
          if (bb.x < -0.5 || bb.right > 480.5 || bb.y < -0.5 || bb.bottom > 270.5) out.push(name + ': ausserhalb „' + o.text.slice(0, 40) + '“ ' + [Math.round(bb.x), Math.round(bb.y), Math.round(bb.right), Math.round(bb.bottom)].join(','));
          texte.push({ o, bb, d: tiefe(o) });
        });
      }
      sammle(scene.children.list);
      // Text darf nicht unter einem Bild derselben Ebene liegen (z. B. Klappe)
      const bilder = [];
      (function sb(l) { l.forEach(o => { if (o.list) sb(o.list); else if (o.type === 'Sprite' && sichtbar(o) && o.alpha > 0.5 && o.texture && !/^p_|blase|gans/.test(o.texture.key)) bilder.push({ o, bb: o.getBounds(), d: tiefe(o) }); }); })(scene.children.list);
      texte.forEach(t => bilder.forEach(bi => {
        if (bi.d !== t.d) return;
        const ox = Math.min(t.bb.right, bi.bb.right) - Math.max(t.bb.x, bi.bb.x), oy = Math.min(t.bb.bottom - 3, bi.bb.bottom) - Math.max(t.bb.y, bi.bb.y);
        if (ox > 1 && oy > 1) out.push(name + ': Text unter Bild (' + bi.o.texture.key + ') „' + t.o.text.slice(0, 40) + '“');
      }));
      // Text muss innerhalb seines Kastens bleiben (mind. 1 Pixel Abstand zum Rand)
      const kaesten = [];
      (function sp(l) { l.forEach(o => { if (o.list && o.zone && o.w && o.h && sichtbar(o)) { let ox = o.x, oy = o.y, c = o.parentContainer; while (c) { ox += c.x; oy += c.y; c = c.parentContainer; } kaesten.push({ r: { x: 0, y: 0, w: o.w, h: o.h }, ox, oy, d: tiefe(o), knopf: o }); } if (o.list) sp(o.list); else if (o.panelRect && sichtbar(o)) { let ox = 0, oy = 0, c = o.parentContainer; while (c) { ox += c.x; oy += c.y; c = c.parentContainer; } kaesten.push({ r: o.panelRect, ox, oy, d: tiefe(o) }); } }); })(scene.children.list);
      texte.forEach(t => {
        if (t.d >= 900) return; // Einblendungen schweben absichtlich ueber allem
        const cx = t.bb.centerX, cy = t.bb.centerY;
        const pass = kaesten.filter(k => k.knopf !== t.o.parentContainer && k.d <= t.d + 0.5 && cx >= k.r.x + k.ox && cx <= k.r.x + k.ox + k.r.w && cy >= k.r.y + k.oy && cy <= k.r.y + k.oy + k.r.h)
          .sort((a, b) => (b.d - a.d) || (a.r.w * a.r.h - b.r.w * b.r.h));
        if (!pass.length) return;
        const k = pass[0], x0 = k.r.x + k.ox, y0 = k.r.y + k.oy;
        const raus = [];
        if (t.bb.y < y0 + 2) raus.push('oben'); if (t.bb.bottom - 3 > y0 + k.r.h - 1) raus.push('unten');
        if (t.bb.x < x0 + 2) raus.push('links'); if (t.bb.right > x0 + k.r.w - 2) raus.push('rechts');
        if (raus.length) out.push(name + ': Text am Rand (' + raus.join(',') + ') „' + t.o.text.slice(0, 40) + '“');
      });
      // Schatten-Kopien rausfiltern
      const echt = texte.filter(t => !texte.some(u => u !== t && u.o.text === t.o.text && Math.abs(u.bb.x + 1 - t.bb.x) <= 1 && Math.abs(u.bb.y + 1 - t.bb.y) <= 2 && u.o.schatten === t.o));
      for (let i = 0; i < echt.length; i++) for (let j = i + 1; j < echt.length; j++) {
        const a = echt[i], c = echt[j];
        if (a.d !== c.d) continue;
        if (a.o.text === c.o.text) continue; // Umriss-Kopien (Logo)
        if (/^[★]+$/.test(a.o.text) && /^[★]+$/.test(c.o.text)) continue; // graue + gelbe Sterne
        const ox = Math.min(a.bb.right, c.bb.right) - Math.max(a.bb.x, c.bb.x), oy = Math.min(a.bb.bottom, c.bb.bottom) - Math.max(a.bb.y, c.bb.y);
        if (ox > 1 && oy > 2) out.push(name + ': Überlappung „' + a.o.text.slice(0, 30) + '“ / „' + c.o.text.slice(0, 30) + '“');
      }
      return out;
    };
  });
  const alle = [];
  const pruefe = async (name) => { await p.waitForTimeout(300); const r = await p.evaluate((n) => DS.pruefeClip(DS.game.scene.getScenes(true)[0], n), name); alle.push(...r); };
  const ev = (f, a) => p.evaluate(f, a);
  await ev(() => { localStorage.clear(); DS.TEST = false; DS.waehlePlatz(1); DS.save = DS.neueKarriere(); DS.save.tutorial = { aus: true, neuAus: 9 };
    DS.save.erledigt = {}; DS.KUNDEN.forEach(k => DS.save.erledigt[k.id] = 4); DS.speichern();
    const r = {}; DS.KUNDEN.forEach(k => r[k.id] = { note: 99, klappen: 5, gewinn: 99999 }); DS.SONDER.forEach(s => r['sonder:' + s.id] = { note: 100, klappen: 5, gewinn: 99999 });
    localStorage.setItem('drehschluss.rekorde', JSON.stringify(r)); DS.game.scene.getScenes(true)[0].scene.start('Titel'); });
  await p.waitForTimeout(1200); await pruefe('Titel');
  await ev(() => DS.game.scene.getScene('Titel').zeigeSchnell('auftraege')); await pruefe('Schnell Aufträge');
  await ev(() => { const s = DS.game.scene.getScene('Titel'); s.scene.restart(); }); await p.waitForTimeout(800);
  await ev(() => DS.game.scene.getScene('Titel').zeigeSchnell('sonder')); await pruefe('Schnell Sonder');
  for (const so of await ev(() => DS.SONDER.map(s => s.id))) {
    await ev((id) => { const s = DS.game.scene.getScenes(true)[0]; s._wechselt = false; DS.starteSchnell(s, 0, id); }, so); await p.waitForTimeout(1400);
    await pruefe('Sonder ' + so + ' Briefing');
    await ev(() => { const s = DS.game.scene.getScene('Plan'); const a = s.plan.angebot; DS.ROLLEN.forEach(r => s.plan.crew[r.id] = a[r.id][a[r.id].length - 1]); s.plan.schritt = 3; s.tab = 'crew'; s.zeigeTab(); s.aktualisiereFuss(); }); await pruefe('Sonder ' + so + ' Crew');
    await ev(() => { const s = DS.game.scene.getScene('Plan'); s.tab = 'dispo'; s.zeigeTab(); s.aktualisiereFuss(); DS.zeigeKostenFenster(s, 'Voraussichtliche Kosten', s.kostenPrognose(), 'Voraussichtlicher Gewinn'); }); await pruefe('Sonder ' + so + ' Kosten');
    await ev(() => { const s = DS.game.scene.getScenes(true)[0]; const plan = DS.save.plan; s._wechselt = false; plan.tag = DS.tageVon(DS.KUNDEN[plan.kunde]); plan.tagWerte = []; for (let t = 1; t < plan.tag; t++) plan.tagWerte.push({ kundeWert: 90, stimm: 80, kosten: -500, ueberMin: 0, offen: 0, qual: {}, ende: 1000 });
      s.scene.start('Ergebnis', { plan, kunde: plan.kunde, ende: 1250, stimm: 20, kundeWert: 95, kosten: -12345, posten: { statisten: -2000, stunt: -3000, ueberstd: -1500, ereignisse: -345 }, gagen: 9999, qual: {}, offen: 0, log: [], start: 480, ueberMin: 150, feierabend: 1110 }); });
    await p.waitForTimeout(3200); await pruefe('Sonder ' + so + ' Ergebnis');
    await p.mouse.click(220, 256); await pruefe('Sonder ' + so + ' Abrechnung');
  }
  // Karriere: jede Wendung im Briefing, Kostenfenster im Drehtag
  await ev(() => { DS.beendeSchnell(); });
  for (const w of await ev(() => DS.WENDUNGEN.map(x => x.id))) {
    await ev((w) => { DS.save = DS.neueKarriere(); DS.save.tutorial = { aus: true, neuAus: 9 }; DS.save.auftraege = 5; DS.save.naechster = 19; DS.save.plan = null; const s = DS.game.scene.getScenes(true)[0]; s._wechselt = false; s.scene.start('Plan');
      DS._w = w; }, w); await p.waitForTimeout(900);
    await ev(() => { const s = DS.game.scene.getScene('Plan'); s.plan.wendung = DS._w; s.tab = 'briefing'; s.zeigeTab(); s.aktualisiereFuss(); }); await pruefe('Wendung ' + w);
  }
  await ev(() => { const s = DS.game.scene.getScene('Plan'); const a = s.plan.angebot; DS.ROLLEN.forEach(r => s.plan.crew[r.id] = a[r.id][0]); const plan = s.plan; DS.save.plan = plan; s._wechselt = false; s.scene.start('Dreh', { plan }); });
  await p.waitForTimeout(3800);
  await ev(() => { const s = DS.aktiveSzene; s.setSpeed(0); s.queue = []; s.st.posten = { statisten: -2000, stunt: -3480, ueberstd: -1500, ereignisse: -345 }; s.st.clock = 1150; s.aktualisiereHud(); s.zeigeKosten(); }); await pruefe('Drehtag Kosten');
  const uniq = [...new Set(alle)];
  console.log(uniq.join('\n') || 'Kein Clipping gefunden.');
  console.log('(' + uniq.length + ' Probleme) · Seitenfehler:', errors.length ? errors.join(' | ') : 'keine');
  await b.close();
})();
