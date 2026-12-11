// Spielt nach, was am Handy passiert: Browser hat eine alte Version im Zwischenspeicher (wie GitHub Pages, 10 Min.),
// dann kommt die neue Version. Erwartung: kein Startbild ueber dem Spiel, neue Version laeuft.
// Aufruf: node tools/cachetest.js <alter-commit> [<alter-commit-2> ...]
const { chromium } = require('playwright');
const { execSync } = require('child_process');
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..');
const tmp = '/tmp/claude-0/s/570006472545/scratchpad/cachetest';
const typ = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png' };
let dir = '';
const srv = http.createServer((q, r) => {
  let f = decodeURIComponent(q.url.split('?')[0]); if (f.endsWith('/')) f += 'index.html';
  const fp = path.join(dir, f);
  if (!fs.existsSync(fp)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': typ[path.extname(fp)] || 'application/octet-stream', 'Cache-Control': 'max-age=600' });
  r.end(fs.readFileSync(fp));
}).listen(8766);
function export_(rev, ziel) { fs.rmSync(ziel, { recursive: true, force: true }); fs.mkdirSync(ziel, { recursive: true }); execSync(`git -C ${root} archive ${rev} | tar -x -C ${ziel}`); }
(async () => {
  const b = await chromium.launch();
  let alleOk = true;
  for (const alt of process.argv.slice(2)) {
    const ctx = await b.newContext({ viewport: { width: 960, height: 540 } }); const p = await ctx.newPage();
    const errs = []; p.on('pageerror', e => errs.push(e.message));
    export_(alt, tmp + '/alt'); dir = tmp + '/alt';
    await p.goto('http://localhost:8766/'); await p.waitForTimeout(3000);
    const vAlt = await p.evaluate(() => DS.VERSION);
    // neue Version "veroeffentlichen" (aktueller Arbeitsstand)
    if (process.env.NEU) export_(process.env.NEU, tmp + '/neu'); else { fs.rmSync(tmp + '/neu', { recursive: true, force: true }); fs.cpSync(root, tmp + '/neu', { recursive: true, filter: s => !s.includes('/.git') }); } dir = tmp + '/neu';
    let ergebnis = null;
    for (let start = 1; start <= 3; start++) {
      try { await p.reload(); } catch (e) {}
      await p.waitForTimeout(6000);
      ergebnis = await p.evaluate(() => {
        const boot = document.getElementById('boot');
        const sichtbar = boot && getComputedStyle(boot).display !== 'none';
        return { version: window.DS && DS.VERSION, szene: window.DS && DS.game ? DS.game.scene.getScenes(true).map(s => s.scene.key).join() : '-', startbildUeberSpiel: !!(sichtbar && document.querySelector('#spiel canvas')) };
      }).catch(e => ({ fehler: e.message }));
      console.log(`  alt ${vAlt} → Start ${start}:`, JSON.stringify(ergebnis));
      if (ergebnis.startbildUeberSpiel) alleOk = false;
    }
    if (ergebnis.version !== JSON.parse(fs.readFileSync(root + '/version.json')).version) { alleOk = false; console.log('  ✗ nach 3 Starts nicht auf neuer Version'); }
    if (errs.length) { alleOk = false; console.log('  Fehler:', errs.join('; ')); }
    await ctx.close();
  }
  console.log(alleOk ? 'ERGEBNIS: ok' : 'ERGEBNIS: PROBLEM');
  await b.close(); srv.close();
})();
