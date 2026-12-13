// Karriere-Test: spielt automatisch Auftrag fuer Auftrag durch alle Stufen bis zur Goldenen Klappe.
// Plant wie ein vernuenftiger Spieler (beste bezahlbare Crew, Dispo mit wenig Warnungen),
// die Ereignisse entscheidet der Testmodus zufaellig. Prueft Aufstiege, Ruf, Geld, Ausruestung.
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 480, height: 270 } });
  const errors = []; p.on('pageerror', e => errors.push(e.message));
  await p.goto('file://' + path.resolve(__dirname, '../index.html') + '?test=1&speed=' + (process.env.SPEED || 60)); await p.waitForTimeout(1500);
  await p.evaluate((r) => { DS.save = DS.neueKarriere(); DS.save.ton = false; DS.save.musik = false; if (r[0]) { DS.save.ruf = r[0]; DS.save.stufe = DS.stufeFuerRuf(r[0]); DS.save.naechster = DS.naechsterKunde(DS.save); } if (r[1]) DS.save.geld = r[1]; DS.TEST_CREW = r[2]; DS.TEST_WAHL = r[3]; }, [+process.env.START_RUF || 0, +process.env.START_GELD || 0, process.env.CREW || '', process.env.WAHL || '']);
  const szene = () => p.evaluate(() => DS.game.scene.getScenes(true).map(s => s.scene.key).join(','));
  const log = [], stufenGesehen = new Set(), aufstiege = [];
  let finale = false;
  for (let job = 0; job < (+process.env.MAX || 90); job++) {
    // NUR=kaese,bienen: nur diese Auftraege der Reihe nach spielen (gezielter Test einzelner Sendungen)
    if (process.env.NUR) await p.evaluate((id) => { const i = DS.KUNDEN.findIndex(k => k.id === id); DS.save.naechster = i; DS.save.plan = null; DS.save.dreh = null; DS.save.wendung = null; }, process.env.NUR.split(',')[job % process.env.NUR.split(',').length]);
    await p.evaluate(() => { const s = DS.game.scene.getScenes(true)[0]; s._wechselt = false; s.scene.start('Plan'); });
    await p.waitForTimeout(500);
    // Ausruestung kaufen, die bezahlbar ist (Reserve 1.000 €)
    await p.evaluate(() => { for (;;) { const n = DS.ausAngebote().sort((a, b) => a.preis - b.preis)[0]; if (!n || DS.save.geld - n.preis < 1000) break; DS.ausKaufen(n); (DS._kauf = DS._kauf || []).push(n.id + n.stufe + '@' + (DS.save.auftraege || 0)); } });
    // Planung: beste nicht gesperrte Crew, Dispo-Reihenfolge mit den wenigsten Warnungen
    const plan = await p.evaluate(() => {
      const s = DS.game.scene.getScene('Plan'), pl = s.plan, k = DS.KUNDEN[pl.kunde];
      DS.ROLLEN.forEach(r => { const l = pl.angebot[r.id].map(id => DS.crewById(r.id, id)).filter(c => !(c.ruf && DS.save.ruf < c.ruf)); if (DS.TEST_CREW === 'gemischt') { const bed = DS.crewBedarf(k), schluessel = r.id === 'regie' || r.id === 'kamera' || (bed[r.id] && bed[r.id].anzahl > 0); if (schluessel) l.sort((a, b) => b.staerke - a.staerke || a.gage - b.gage); else { const ok = l.filter(c => c.staerke >= 3); l.sort((a, b) => (b.staerke >= 3) - (a.staerke >= 3) || a.gage - b.gage); } } else if (DS.TEST_CREW === 'billig') l.sort((a, b) => a.gage - b.gage); else if (DS.TEST_CREW === 'mittel') l.sort((a, b) => (Math.abs(a.staerke - 4) - Math.abs(b.staerke - 4)) || a.gage - b.gage); else l.sort((a, b) => b.staerke - a.staerke || a.gage - b.gage); pl.crew[r.id] = l[0].id; });
      const ids = k.szenen.map(z => z.id); let best = null, bestW = 1e9;
      function perm(a, n) { if (n <= 1) { for (let pi = 0; pi <= a.length; pi++) { const r = a.slice(); r.splice(pi, 0, 'pause'); pl.reihe = r;
        const z = DS.planSchaetzung(pl, k); const w = z.rows.reduce((x, row) => x + row.warn.length, 0) * 100 + Math.max(0, z.ende - z.feierabend); if (w < bestW) { bestW = w; best = r; } } return; }
        for (let i = 0; i < n; i++) { perm(a, n - 1); const j = n % 2 ? 0 : i; const t = a[j]; a[j] = a[n - 1]; a[n - 1] = t; } }
      perm(ids.slice(), ids.length); pl.reihe = best; pl.start = 8 * 60; pl.schritt = 3;
      return { kunde: k.id, stufe: DS.kundeStufe(k), warnungen: Math.floor(bestW / 100), crew: Object.values(pl.crew).join(',') };
    });
    stufenGesehen.add(plan.stufe);
    let haengt = false, tageGedreht = 0; const tagLog = [];
    for (;;) { // ein oder mehrere Drehtage
      await p.evaluate(() => { const s = DS.game.scene.getScenes(true)[0]; s._wechselt = false; s.scene.start('Dreh', { plan: DS.save.plan }); });
      let t0 = Date.now();
      while (Date.now() - t0 < 5000 && (await szene()) !== 'Dreh') await p.waitForTimeout(100);
      const tagJetzt = await p.evaluate(() => DS.save.plan.tag || 1); tagLog.push(tagJetzt);
      while (Date.now() - t0 < 90000) { if ((await szene()) === 'Ergebnis') break; await p.waitForTimeout(400); }
      if ((await szene()) !== 'Ergebnis') { haengt = true; break; }
      await p.waitForTimeout(3600); tageGedreht++;
      if (!(await p.evaluate(() => DS.letzteWertung && DS.letzteWertung.zwischen))) break;
      // Vorabend des naechsten Tages: Dispo neu sortieren (Crew bleibt)
      await p.evaluate(() => { const pl = DS.save.plan, k = DS.planKunde(pl), ids = k.szenen.map(z => z.id); let best = null, bestW = 1e9;
        function perm(a, n) { if (n <= 1) { for (let pi = 0; pi <= a.length; pi++) { const r = a.slice(); r.splice(pi, 0, 'pause'); pl.reihe = r; const z = DS.planSchaetzung(pl, k); const w = z.rows.reduce((x, row) => x + row.warn.length, 0) * 100 + Math.max(0, z.ende - z.feierabend); if (w < bestW) { bestW = w; best = r; } } return; }
          for (let i = 0; i < n; i++) { perm(a, n - 1); const j = n % 2 ? 0 : i; const t = a[j]; a[j] = a[n - 1]; a[n - 1] = t; } }
        perm(ids.slice(), ids.length); pl.reihe = best; });
    }
    if (haengt) { console.log('HÄNGT bei Auftrag', job, plan.kunde); break; }
    const r = await p.evaluate(() => ({ w: DS.letzteWertung, ruf: DS.save.ruf, geld: DS.save.geld, stufe: DS.save.stufe, gold: DS.save.goldeneKlappe,
      naechster: DS.KUNDEN[DS.save.naechster].id, overlay: DS.game.scene.getScene('Ergebnis').children.list.some(o => o.type === 'Container' && o.depth >= 1200) }));
    log.push(job + 1 + '. ' + plan.kunde.padEnd(10) + ' St.' + (plan.stufe + 1) + ' Tage ' + tagLog.join('+') + ' → ' + r.w.klappen + ' Klappen, Note ' + r.w.gesamt + ' [K' + r.w.kunde + ' S' + r.w.stimm + ' B' + r.w.budget + ' Z' + r.w.zeit + ']' + ', Ruf ' + (r.w.ruf >= 0 ? '+' : '') + r.w.ruf + ' = ' + r.ruf + ', Konto ' + r.geld + (r.overlay ? '  [Einblendung]' : '') + ' → nächster ' + r.naechster);
    if (process.env.DETAIL) log.push('     Kosten: ' + JSON.stringify(r.w.daten));
    if (r.stufe > plan.stufe) aufstiege.push('Aufstieg nach ' + (job + 1) + ' Aufträgen auf Stufe ' + (r.stufe + 1) + ' (Ruf ' + r.ruf + ')' + (r.overlay ? ' ✓ Einblendung' : ' ✗ KEINE Einblendung'));
    if (r.gold) { finale = true; break; }
  }
  console.log(log.join('\n'));
  console.log(aufstiege.join('\n'));
  console.log('Stufen gespielt:', [...stufenGesehen].map(s => s + 1).join(', '), '· Goldene Klappe:', finale ? 'ja ✓' : 'nein');
  if (finale) { await p.evaluate(() => { const s = DS.game.scene.getScenes(true)[0]; s._wechselt = false; s.scene.start('Abspann'); }); await p.waitForTimeout(1500); console.log('Abspann:', await szene()); }
  console.log('Ausrüstung:', await p.evaluate(() => (DS._kauf || []).join(', ') + ' · ' + DS.ausStufenGekauft() + '/' + DS.ausStufenGesamt()));
  console.log('Seitenfehler:', errors.length ? errors.join(' | ') : 'keine');
  await b.close();
})();
