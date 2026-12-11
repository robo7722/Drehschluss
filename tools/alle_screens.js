// Fotografiert jeden Bildschirm und jedes Ereignis zur Sichtpruefung (480x270, 1:1)
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const out = process.argv[2]; require('fs').mkdirSync(out, { recursive: true });
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 480, height: 270 } });
  const errors = []; p.on('pageerror', e => errors.push(e.message));
  await p.goto('file://' + path.resolve(__dirname, '../index.html')); await p.waitForTimeout(700);
  await p.evaluate(() => { localStorage.clear(); DS.waehlePlatz(1); });
  const shot = async (n) => { await p.waitForTimeout(250); await p.screenshot({ path: out + '/' + n + '.png' }); };
  const go = async (key, data) => { await p.evaluate(([k, d]) => { DS.game.scene.getScenes(true)[0].scene.start(k, d); }, [key, data]); await p.waitForTimeout(500); };
  await go('Titel'); await shot('a_titel_neu');
  for (let k = 0; k < 3; k++) {
    await p.evaluate((k) => { DS.save = DS.neueKarriere(); DS.save.naechster = k; DS.save.geld = -12345; DS.save.ruf = 30; DS.save.auftraege = 12; }, k);
    await go('Plan'); await shot('b_briefing_' + k);
    await p.evaluate(() => { const s = DS.game.scene.getScene('Plan'); s.plan.wetter = { regen: false, ab: 800, chance: 20 }; s.zeigeTab(); }); await shot('b_briefing_sonne_' + k);
    for (const r of ['regie', 'kamera', 'ton', 'licht', 'runner']) {
      await p.evaluate((r) => { const s = DS.game.scene.getScene('Plan'); s.plan.schritt = 2; s.tab = 'crew'; s.rolle = r; s.zeigeTab(); }, r); await shot('c_crew_' + k + '_' + r);
    }
    await p.evaluate(() => { const s = DS.game.scene.getScene('Plan'); s.plan.crew = { regie: 'fred', kamera: 'olaf', ton: 'kai', licht: 'tobi', runner: 'heinz' };
      s.plan.wetter = { regen: true, ab: 720, chance: 90 }; s.plan.reihe = ['s2', 's3', 's4', 's1', 's5', 'pause']; s.plan.start = 570; s.plan.schritt = 3; s.tab = 'dispo'; s.zeigeTab(); });
    for (let i = 0; i < 6; i++) { await p.evaluate((i) => { const s = DS.game.scene.getScene('Plan'); s.sel = i; s.zeigeTab(); }, i); await shot('d_dispo_' + k + '_zeile' + i); }
    await p.evaluate(() => { const s = DS.game.scene.getScene('Plan'); s.plan.start = 420; s.sel = 0; s.zeigeTab(); }); await shot('d_dispo_' + k + '_frueh');
  }
  // Drehtag
  await p.evaluate(() => { DS.save = DS.neueKarriere(); DS.save.tippGesehen = true; const plan = { kunde: 2, crew: { regie: 'svenja', kamera: 'jacky', ton: 'bernd', licht: 'uwe', runner: 'mia' }, reihe: ['s5','s1','s2','pause','s4','s3'], start: 480, wetter: { regen: true, ab: 600, chance: 100 } }; DS.save.plan = plan; DS.game.scene.getScenes(true)[0].scene.start('Dreh', { plan }); });
  await p.waitForTimeout(800);
  await p.evaluate(() => { const s = DS.aktiveSzene; s.queue = []; s.st.blocked = 125; s.st.clock = 1150; s.st.kosten = -4000; });
  await shot('e_dreh_extremwerte');
  const ids = await p.evaluate(() => DS.EVENTS.map(e => e.id).concat(Object.keys(DS.SPECIAL)));
  for (const id of ids) {
    await p.evaluate((id) => { const s = DS.aktiveSzene; s.schliesseDialog(); s.bubbles.slice().forEach(b => s.entferneBlase(b)); s.zeigeBlase(DS.eventById(id)); s.oeffneDialog(s.bubbles[0]); }, id);
    await shot('f_ev_' + id);
    // laengsten Ergebnistext zeigen
    await p.evaluate((id) => { const s = DS.aktiveSzene, ev = DS.eventById(id); let best = null, bl = 0;
      ev.opt.forEach(o => { [o, o.risiko && o.risiko.gut, o.risiko && o.risiko.schlecht].filter(Boolean).forEach(x => { if (x.info && x.info.length > bl) { bl = x.info.length; best = { o, x }; } }); });
      const o = best.o; if (o.risiko) { o._r = o.risiko; o.risiko = { p: best.x === o._r.gut ? 1 : 0, gut: o._r.gut, schlecht: o._r.schlecht }; }
      s.waehle(s.bubbles[0], o); if (o._r) { o.risiko = o._r; delete o._r; } }, id);
    await shot('g_erg_' + id);
  }
  await p.evaluate(() => { const s = DS.aktiveSzene; s.schliesseDialog(); s.zeigeBlase(DS.eventById('pause')); s.zeigeBlase(DS.eventById('aenderung')); }); await shot('h_banner');
  await p.evaluate(() => { const s = DS.aktiveSzene; s.erklaereBlase(s.bubbles[0]); }); await shot('h_erklaerung');
  await p.evaluate(() => { const s = DS.aktiveSzene; s.schliesseDialog(); s.oeffneMenue(); }); await shot('h_menue');
  // Ergebnis-Varianten
  for (const [n, d] of [['schlecht', { stimm: 10, kundeWert: 5, kosten: -6000, ueberMin: 170, offen: 2, ende: 1260 }], ['gut', { stimm: 95, kundeWert: 98, kosten: 0, ueberMin: 0, offen: 0, ende: 960 }]]) {
    await p.evaluate(([n, d]) => { DS.save = DS.neueKarriere(); DS.TEST = true; const kom = DS.KOMMENTARE; DS.pick = (a) => a.reduce((x, y) => y.length > x.length ? y : x);
      DS.game.scene.getScenes(true)[0].scene.start('Ergebnis', Object.assign({ kunde: 1, gagen: 2700, qual: { s1: 5, s2: 1, s3: 3 }, log: [1, 2, 3], start: 480 }, d)); }, [n, d]);
    await p.waitForTimeout(3800); await shot('i_ergebnis_' + n);
  }
  await p.evaluate(() => { DS.TEST = false; DS.save.dreh = { st: { clock: 700 } }; DS.save.plan = {}; DS.save.geld = -123456; DS.save.ruf = 999; DS.save.auftraege = 99; DS.speichern(); DS.game.scene.getScenes(true)[0].scene.start('Titel'); });
  await p.waitForTimeout(500); await shot('j_titel_stand');
  await p.evaluate(() => DS.game.scene.getScene('Titel').zeigeSpielstaende('Importiert in Spielstand 1 ✓')); await shot('j_spielstaende');
  await p.evaluate(() => DS.game.scene.getScene('Titel').frageLoeschen(1)); await shot('j_loeschen');
  console.log('Fehler:', errors.join('\n') || 'keine');
  await b.close();
})();
