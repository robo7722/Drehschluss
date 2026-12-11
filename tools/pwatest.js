// Testet Web-App: Manifest, Service Worker, Offline-Start und Update-Check vor dem Start
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path');
(async () => {
  const root = path.resolve(__dirname, '..');
  const tmp = '/tmp/claude-0/s/570006472545/scratchpad/pwa'; fs.rmSync(tmp, { recursive: true, force: true });
  fs.cpSync(root, tmp, { recursive: true, filter: s => !s.includes('/.git') });
  const srv = spawn('python3', ['-m', 'http.server', '8765'], { cwd: tmp, stdio: 'ignore' });
  await new Promise(r => setTimeout(r, 800));
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 960, height: 540 } });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const url = 'http://localhost:8765/';
  await p.goto(url); await p.waitForTimeout(2500);
  const v1 = await p.evaluate(async () => ({ version: DS.VERSION, sw: !!(await navigator.serviceWorker.getRegistration()), szene: DS.game && DS.game.scene.getScenes(true).map(s => s.scene.key) }));
  console.log('1. Erster Start:', JSON.stringify(v1));
  await p.reload(); await p.waitForTimeout(1500);
  console.log('   kontrolliert vom SW:', await p.evaluate(() => !!navigator.serviceWorker.controller));
  // Offline
  await ctx.setOffline(true); await p.reload(); await p.waitForTimeout(5500);
  console.log('2. Offline-Start:', await p.evaluate(() => DS.game ? DS.game.scene.getScenes(true).map(s => s.scene.key).join() + ' v' + DS.VERSION : 'kein Spiel'));
  await ctx.setOffline(false);
  // Neue Version auf dem "Server" veroeffentlichen
  const neu = '9.9.9';
  for (const f of ['src/data.js', 'sw.js']) { const fp = tmp + '/' + f; fs.writeFileSync(fp, fs.readFileSync(fp, 'utf8').replace(/VERSION = '[^']+'/, "VERSION = '" + neu + "'")); }
  fs.writeFileSync(tmp + '/version.json', JSON.stringify({ version: neu }));
  const texte = []; p.on('console', m => texte.push(m.text()));
  const gesehen = new Set(); let neuGeladen = 0;
  p.on('framenavigated', f => { if (f === p.mainFrame()) neuGeladen++; });
  await p.reload();
  for (let i = 0; i < 40; i++) {
    try { const t = await p.evaluate(() => { const e = document.getElementById('boottext'); return e ? e.textContent : null; }); if (t) gesehen.add(t); } catch (e) {}
    await p.waitForTimeout(100);
  }
  console.log('3. Startbild-Texte:', [...gesehen].join(' | '), '· Seitenaufrufe:', neuGeladen);
  await p.waitForTimeout(6000);
  console.log('   nach Update:', await p.evaluate(() => DS.game ? DS.game.scene.getScenes(true).map(s => s.scene.key).join() + ' v' + DS.VERSION : 'kein Spiel'));
  // Manifest
  const man = await (await p.request.get(url + 'manifest.webmanifest')).json();
  console.log('4. Manifest:', man.short_name, man.display, man.orientation, man.icons.length + ' Icons');
  console.log('Fehler:', errs.join('\n') || 'keine');
  await b.close(); srv.kill();
})();
