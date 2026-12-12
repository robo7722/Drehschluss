// Testet Tipp-Erklaerung, Banner, Menue, Speichern mitten im Drehtag und Fortsetzen
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const out = process.argv[2] || require('os').tmpdir() + '/ds-speichertest'; require('fs').mkdirSync(out, { recursive: true });
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 960, height: 540 } });
  const p = await ctx.newPage();
  const errors = []; p.on('pageerror', e => errors.push(e.message));
  const url = 'file://' + path.resolve(__dirname, '../index.html');
  await p.goto(url); await p.waitForTimeout(600);
  await p.evaluate(() => { localStorage.clear(); DS.waehlePlatz(1); });
  await p.reload(); await p.waitForTimeout(600);
  await p.screenshot({ path: out + '/s0_titel.png' });
  await p.mouse.click(240 * 2, 118 * 2); await p.waitForTimeout(400); // Neues Spiel
  await p.evaluate(() => {
    DS.save.tutorial = { aus: true };
    const plan = DS.save.plan; plan.crew = { regie: 'svenja', kamera: 'jacky', ton: 'bernd', licht: 'uwe', runner: 'mia' };
    plan.reihe = ['s5','s1','s2','pause','s4','s3']; DS.speichern();
    DS.game.scene.getScene('Plan').scene.start('Dreh', { plan });
  });
  await p.waitForTimeout(1200);
  await p.evaluate(() => { const s = DS.aktiveSzene; s.setSpeed(4); });
  await p.waitForTimeout(5000);
  await p.evaluate(() => { const s = DS.aktiveSzene; s.queue = []; s.zeigeBlase(DS.eventById('akku')); });
  await p.waitForTimeout(900);
  await p.screenshot({ path: out + '/s1_erklaerung.png' });
  await p.evaluate(() => { const s = DS.aktiveSzene; s.schliesseDialog(); DS.save.tippGesehen = true; s.zeigeBlase(DS.eventById('gans')); });
  await p.waitForTimeout(700);
  await p.screenshot({ path: out + '/s2_banner.png' });
  await p.mouse.click(240 * 2, 25 * 2); await p.waitForTimeout(300);
  await p.screenshot({ path: out + '/s3_dialog.png' });
  await p.evaluate(() => DS.aktiveSzene.schliesseDialog());
  await p.mouse.click(324 * 2, 8 * 2); await p.waitForTimeout(300);
  await p.screenshot({ path: out + '/s4_menue.png' });
  await p.mouse.click(240 * 2, 132 * 2); await p.waitForTimeout(300); // Speichern
  const vorher = await p.evaluate(() => ({ uhr: DS.aktiveSzene.st.clock, blasen: DS.aktiveSzene.bubbles.length, fertig: Object.keys(DS.aktiveSzene.st.fertig) }));
  await p.reload(); await p.waitForTimeout(800);
  await p.screenshot({ path: out + '/s5_titel_mit_stand.png' });
  await p.mouse.click(240 * 2, 118 * 2); await p.waitForTimeout(1200); // Weiter
  const nachher = await p.evaluate(() => ({ uhr: DS.aktiveSzene.st.clock, blasen: DS.aktiveSzene.bubbles.length, fertig: Object.keys(DS.aktiveSzene.st.fertig), szene: DS.game.scene.getScenes(true).map(s => s.scene.key) }));
  await p.screenshot({ path: out + '/s6_fortgesetzt.png' });
  // Spielstaende-Fenster
  await p.evaluate(() => DS.aktiveSzene.scene.start('Titel')); await p.waitForTimeout(500);
  await p.mouse.click(240 * 2, 154 * 2); await p.waitForTimeout(400);
  await p.screenshot({ path: out + '/s7_spielstaende.png' });
  console.log('vorher', JSON.stringify(vorher)); console.log('nachher', JSON.stringify(nachher));
  console.log('Fehler:', errors.join('\n') || 'keine');
  await b.close();
})();
