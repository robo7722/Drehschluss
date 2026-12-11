// Automatischer Test: startet das Spiel headless, klickt durch und macht Screenshots
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const out = process.argv[2] || '/tmp/ds';
  require('fs').mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 960, height: 540 } });
  const errors = [];
  p.on('pageerror', e => errors.push('pageerror: ' + e.message));
  p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.type() + ': ' + m.text()); });
  const url = 'file://' + path.resolve(__dirname, process.env.DATEI || '../index.html');
  await p.goto(url + '?test=1&speed=' + (process.env.SPEED || 40));
  await p.waitForTimeout(800);
  await p.screenshot({ path: out + '/1_titel.png' });
  const click = async (x, y) => { await p.mouse.click(x * 2, y * 2); await p.waitForTimeout(120); };
  await click(240, 122); // Neue Karriere
  await p.waitForTimeout(300);
  await p.screenshot({ path: out + '/2_briefing.png' });
  // Dispo darf vor der Crew nicht anwaehlbar sein
  await click(162, 42);
  const tabVorher = await p.evaluate(() => DS.game.scene.getScene('Plan').tab);
  console.log('Dispo vor Crew anwaehlbar?', tabVorher === 'dispo' ? 'JA (FEHLER)' : 'nein ✓');
  await click(407, 255); // Weiter: Crew
  await p.screenshot({ path: out + '/3_crew_leer.png' });
  await click(407, 255); // Weiter: Dispo darf ohne volle Crew nichts tun
  console.log('Weiter ohne volle Crew?', (await p.evaluate(() => DS.game.scene.getScene('Plan').tab)) === 'crew' ? 'blockiert ✓' : 'FEHLER');
  // je Rolle den mittleren Kandidaten buchen
  for (let i = 0; i < 5; i++) { await click(430, 58 + 59 + 42); }
  await p.screenshot({ path: out + '/4_crew_voll.png' });
  await click(407, 255); // Weiter: Dispo
  await p.screenshot({ path: out + '/5_dispo.png' });
  await click(36, 120); // Zeile 1 runter
  await click(132, 62); // Drehbeginn spaeter
  await p.screenshot({ path: out + '/5b_dispo.png' });
  await click(412, 255); // Start
  await p.waitForTimeout(1500);
  await p.screenshot({ path: out + '/6_dreh.png' });
  for (let i = 0; i < 6; i++) { await p.waitForTimeout(1500); await p.screenshot({ path: out + '/7_dreh_' + i + '.png' }); const sc = await p.evaluate(() => DS.game.scene.getScenes(true).map(s => s.scene.key).join(',')); if (sc === 'Ergebnis') break; }
  for (let i = 0; i < 40; i++) { const sc = await p.evaluate(() => DS.game.scene.getScenes(true).map(s => s.scene.key).join(',')); if (sc === 'Ergebnis') break; await p.waitForTimeout(500); }
  await p.waitForTimeout(3500);
  await p.screenshot({ path: out + '/8_ergebnis.png' });
  const info = await p.evaluate(() => ({ szene: DS.game.scene.getScenes(true).map(s => s.scene.key), save: DS.save, w: DS.letzteWertung }));
  console.log(JSON.stringify(info, null, 1).slice(0, 1500));
  console.log('FEHLER:', errors.length ? errors.join('\n') : 'keine');
  await b.close();
})();
