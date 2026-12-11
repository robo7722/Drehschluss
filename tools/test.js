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
  await click(80, 42); // Crew
  await p.screenshot({ path: out + '/3_crew_leer.png' });
  // je Rolle den mittleren Kandidaten buchen
  for (let i = 0; i < 5; i++) { await click(430, 58 + 59 + 42); }
  await p.screenshot({ path: out + '/4_crew_voll.png' });
  await click(154, 42); // Dispo
  await p.screenshot({ path: out + '/5_dispo.png' });
  await click(29 + 7, 84 + 2 + 8); // Zeile 1 runter
  await click(412 + 20, 410 / 410 * 62); // Drehbeginn rechts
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
