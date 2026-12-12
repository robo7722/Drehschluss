// Clipping-Pruefung: geht durch alle Bildschirme aller Stufen und meldet
// - Text ausserhalb des Bildschirms
// - Knopf-Beschriftung breiter als der Knopf
// - Texte, die sich auf derselben Ebene ueberlappen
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
  const pruefe = async (name) => { await p.waitForTimeout(250); const r = await p.evaluate((n) => DS.pruefeClip(DS.game.scene.getScenes(true)[0], n), name); alle.push(...r); };
  const go = async (key, data) => { await p.evaluate(([k, d]) => { const s = DS.game.scene.getScenes(true)[0]; s._wechselt = false; s.scene.start(k, d); }, [key, data]); await p.waitForTimeout(600); };
  // Titel
  await p.evaluate(() => { DS.save = DS.neueKarriere(); }); await go('Titel'); await pruefe('Titel neu');
  await p.evaluate(() => { DS.save.auftraege = 3; DS.save.ruf = 140; DS.save.stufe = 3; DS.save.geld = 123456; }); await go('Titel'); await pruefe('Titel Stand');
  await p.evaluate(() => DS.game.scene.getScene('Titel').zeigeSpielstaende()); await pruefe('Spielstände');
  const n = +process.env.NK || await p.evaluate(() => DS.KUNDEN.length);
  for (let k = 0; k < n; k++) {
    await p.evaluate((k) => { DS.save = DS.neueKarriere(); DS.save.geld = 99999; DS.save.ruf = 210; DS.save.stufe = DS.kundeStufe(DS.KUNDEN[k]); DS.save.naechster = k; }, k);
    await go('Plan'); await p.waitForTimeout(3200); // Einblendung abwarten
    const id = await p.evaluate(() => DS.KUNDEN[DS.save.plan.kunde].id);
    for (const reg of [false, true]) { await p.evaluate((reg) => { const s = DS.game.scene.getScene('Plan'); s.plan.wetter = { regen: reg, ab: 750, chance: reg ? 90 : 10 }; s.tab = 'briefing'; s.zeigeTab(); }, reg); await pruefe(id + ' Briefing' + (reg ? ' Regen' : '')); }
    for (const r of ['regie', 'kamera', 'ton', 'licht', 'runner']) { await p.evaluate((r) => { const s = DS.game.scene.getScene('Plan'); s.plan.schritt = 2; s.tab = 'crew'; s.rolle = r; s.zeigeTab(); }, r); await pruefe(id + ' Crew ' + r); }
    await p.evaluate(() => { const s = DS.game.scene.getScene('Plan'); const pl = s.plan; DS.ROLLEN.forEach(r => pl.crew[r.id] = pl.angebot[r.id][2] || pl.angebot[r.id][0]); pl.schritt = 3; s.tab = 'dispo'; s.zeigeTab(); });
    for (let i = 0; i < 6; i++) { await p.evaluate((i) => { const s = DS.game.scene.getScene('Plan'); s.sel = i; s.plan.start = 420 + i * 30; s.zeigeTab(); }, i); await pruefe(id + ' Dispo ' + i); }
    if (k === 0) { await p.evaluate(() => DS.game.scene.getScene('Plan').zeigeShop()); await pruefe('Shop'); }
    // Drehtag
    await p.evaluate(() => { DS.save.tippGesehen = true; const s = DS.game.scene.getScene('Plan'); s._wechselt = false; s.scene.start('Dreh', { plan: DS.save.plan }); });
    await p.waitForTimeout(1000); await pruefe(id + ' Titelkarte');
    await p.waitForTimeout(2800);
    await p.evaluate(() => { const s = DS.aktiveSzene; s.setSpeed(0); s.queue = []; s.st.clock = 1150; s.st.blocked = 125; s.st.kosten = -4321; }); await p.waitForTimeout(600);
    await pruefe(id + ' Drehtag');
    // ausgeklappte Dispo im Drehtag (mit Verzug, Ueberstunden, Warnungen)
    await p.evaluate(() => { const s = DS.aktiveSzene; s.dispoAuf = true; s.dispoBox.setVisible(true); s.dispoKnopf.setPosition(2, 103); s.aktualisiereHud(); }); await p.waitForTimeout(200);
    await pruefe(id + ' Drehtag Dispo');
    await p.evaluate(() => { const s = DS.aktiveSzene; s.dispoAuf = false; s.dispoBox.setVisible(false); s.dispoKnopf.setPosition(2, 229); });
    if (k % 3 === 0) { await p.evaluate(() => { const s = DS.aktiveSzene; s.oeffneMenue(); }); await pruefe(id + ' Menü'); }
    // Ergebnis
    await p.evaluate(() => { const plan = DS.save.plan; const s = DS.game.scene.getScenes(true)[0]; s._wechselt = false;
      plan.tag = 1; s.scene.start('Ergebnis', { plan, kunde: plan.kunde, ende: 1260, stimm: 22, kundeWert: 30, kosten: -9000, gagen: 4000, qual: { s1: 1, s2: 5, s3: 3 }, offen: 2, log: [], start: 480, ueberMin: 160, feierabend: 1110 }); });
    await p.waitForTimeout(3500); await pruefe(id + ' Ergebnis');
    const tage = await p.evaluate(() => DS.KUNDEN[DS.save.plan ? DS.save.plan.kunde : 0] && DS.save.plan ? DS.tageVon(DS.KUNDEN[DS.save.plan.kunde]) : 1);
    if (tage > 1) { // Zwischenergebnis war oben dran; jetzt Vorabend Tag 2 und Gesamtwertung
      await go('Plan'); await p.waitForTimeout(3200);
      for (const t of ['briefing', 'crew', 'dispo']) { await p.evaluate((t) => { const s = DS.game.scene.getScene('Plan'); s.tab = t; s.zeigeTab(); }, t); await pruefe(id + ' Tag2 ' + t); }
      await p.evaluate((tage) => { const plan = DS.save.plan; plan.tag = tage; plan.tagWerte = [{ kundeWert: 70, stimm: 60, kosten: -500, ueberMin: 30, offen: 0, qual: { s1: 4, s2: 3, s3: 5, s4: 4, s5: 2 }, ende: 1100 }];
        const s = DS.game.scene.getScenes(true)[0]; s._wechselt = false;
        s.scene.start('Ergebnis', { plan, kunde: plan.kunde, ende: 1260, stimm: 22, kundeWert: 30, kosten: -9000, gagen: 4000, qual: { b1: 3, b2: 5 }, offen: 2, log: [], start: 480, ueberMin: 160, feierabend: 1110 }); }, tage);
      await p.waitForTimeout(3500); await pruefe(id + ' Ergebnis gesamt');
    }
  }
  // Aufstieg
  await p.evaluate(() => { DS.save = DS.neueKarriere(); DS.save.ruf = 60; DS.save.stufe = 1; DS.save.erledigt = {}; DS.KUNDEN.forEach((k, i) => { if (i !== 3 && DS.kundeStufe(k) <= 1) DS.save.erledigt[k.id] = 4; }); const plan = { kunde: 3, crew: {}, reihe: ['s1'], start: 480 }; const s = DS.game.scene.getScenes(true)[0]; s._wechselt = false;
    s.scene.start('Ergebnis', { plan, kunde: 3, ende: 1000, stimm: 95, kundeWert: 98, kosten: 0, gagen: 1000, qual: { s1: 5, s2: 5, s3: 5, s4: 5, s5: 5 }, offen: 0, log: [], start: 480, ueberMin: 0, feierabend: 1110 }); });
  await p.waitForTimeout(4500);
  if (!(await p.evaluate(() => DS.game.scene.getScenes(true)[0].children.list.some(o => o.list && o.list.some(t => t.text === 'AUFSTIEG!'))))) alle.push('Aufstieg: Fenster erscheint im Test nicht (Test veraltet?)');
  await pruefe('Aufstieg');
  const uniq = [...new Set(alle)];
  console.log(uniq.join('\n') || 'Kein Clipping gefunden.');
  console.log('(' + uniq.length + ' Probleme) · Seitenfehler:', errors.length ? errors.join(' | ') : 'keine');
  await b.close();
})();
