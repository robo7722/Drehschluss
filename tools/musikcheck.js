// Prueft die Musik-Schleifen im echten Spiel: laeuft jedes Lied, sitzt die Naht im Takt, kein Knacks, kein Pegelsprung?
// node tools/musikcheck.js [ordner]  -> mit Ordner: je Lied 24 s rund um die Naht als WAV zum Anhoeren
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..'), out = process.argv[2];
(async () => {
  const srv = http.createServer((q, a) => {
    const f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
    if (!f.startsWith(root) || !fs.existsSync(f)) { a.writeHead(404); return a.end(); }
    const t = { '.html': 'text/html', '.js': 'text/javascript', '.mp3': 'audio/mpeg', '.json': 'application/json' }[path.extname(f)] || 'application/octet-stream';
    a.writeHead(200, { 'Content-Type': t }); fs.createReadStream(f).pipe(a);
  }).listen(0);
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const p = await (await b.newContext({ serviceWorkers: 'block', viewport: { width: 960, height: 540 } })).newPage();
  let fehler = 0; p.on('pageerror', e => { fehler++; console.log('Seitenfehler:', e.message); });
  await p.goto('http://localhost:' + srv.address().port + '/'); await p.waitForTimeout(2500);
  await p.keyboard.press('Shift');
  for (const n of ['titel', 'planung', 'dreh']) {
    const r = await p.evaluate(async (n) => {
      DS.musik(n);
      for (let i = 0; i < 200 && !DS.musikKnoten[n]; i++) await new Promise(o => setTimeout(o, 50));
      const k = DS.musikKnoten[n]; if (!k) return { fehlt: true };
      const buf = k.src.buffer, sr = buf.sampleRate, von = k.src.loopStart, bis = k.src.loopEnd, m = DS.MUSIK_SCHLEIFE[n];
      // dieselbe Schleife mit derselben Technik offline abspielen: 12 s vor bis 12 s nach der Naht
      const oc = new OfflineAudioContext(2, 24 * sr, sr), s = oc.createBufferSource();
      s.buffer = buf; s.loop = true; s.loopStart = von; s.loopEnd = bis; s.connect(oc.destination); s.start(0, bis - 12);
      const o = await oc.startRendering(), L = o.getChannelData(0), R = o.getChannelData(1), N = 12 * sr;
      const rms = (a, e) => { let q = 0; for (let i = a | 0; i < (e | 0); i++) q += L[i] * L[i] + R[i] * R[i]; return 10 * Math.log10(q / (2 * (e - a))); };
      let naht = 0, sonst = 0;
      for (let i = 1; i < L.length; i++) { const d = Math.abs(L[i] - L[i - 1]); if (Math.abs(i - N) < 0.07 * sr) naht = Math.max(naht, d); else sonst = Math.max(sonst, d); }
      // Taktversatz: Einsaetze rund um Schleifenende und Einstiegsstelle uebereinander schieben (knapp ±1 Schlag, 1-ms-Schritte);
      // passt die Schleife, liegt die beste Uebereinstimmung bei 0. (Nur ein Taktraster zu messen uebersieht halbe Schlaege.
      // Ganze Schlaege daneben faengt die Pruefung auf volle Takte ab; ob die Harmonie passt, beim Aendern der Punkte extra pruefen.)
      const T = 60 / m.bpm * sr, w = sr / 1000, d0 = buf.getChannelData(0), d1 = buf.getChannelData(1);
      const huelle = (von, bis) => {
        const baender = [[], [], []]; let t1 = 0, t2 = 0;
        for (let i = 0; i < Math.floor((bis - von) / w); i++) {
          const q = [0, 0, 0];
          for (let j = Math.round(von + i * w); j < Math.round(von + (i + 1) * w); j++) { const x = (d0[j] || 0) + (d1[j] || 0); t1 += 0.03 * (x - t1); t2 += 0.25 * (x - t2); q[0] += t1 * t1; q[1] += (t2 - t1) ** 2; q[2] += (x - t2) ** 2; }
          q.forEach((v, k) => baender[k].push(v));
        }
        return baender.map(h => { const g = h.map((_, i) => { let s = 0; for (let k = -4; k <= 4; k++) s += h[i + k] || 0; return Math.log(Math.sqrt(s / 9 / w) + 1e-3); }); return g.map((v, i) => Math.max(0, v - (g[i - 4] ?? v))); });
      };
      const corr = (a, b, o) => { let sa = 0, sb = 0, ab = 0, aa = 0, bb = 0; const n = a.length; for (let i = 0; i < n; i++) { const x = a[i], y = b[i + o]; sa += x; sb += y; ab += x * y; aa += x * x; bb += y * y; } return (ab - sa * sb / n) / Math.sqrt((aa - sa * sa / n) * (bb - sb * sb / n)); };
      const rand = Math.round(0.9 * T / w), A = huelle(von * sr - 12 * T, von * sr + 4 * T), B = huelle(bis * sr - 12 * T - rand * w, bis * sr + 4 * T + (rand + 2) * w);
      let best = -1, versatz = 0;
      for (let o = 0; o <= 2 * rand; o++) { const c = (corr(A[0], B[0], o) + corr(A[1], B[1], o) + corr(A[2], B[2], o)) / 3; if (c > best) { best = c; versatz = o - rand; } }
      return { sr, von, bis, schlaege: (bis - von) * m.bpm / 60, sprung: naht, sonst, pegel: rms(N, N + 4 * T) - rms(N - 4 * T, N), versatz, gleich: best,
        pcm: Array.from({ length: L.length * 2 }, (_, i) => Math.max(-32768, Math.min(32767, Math.round((i % 2 ? R : L)[i >> 1] * 32767)))) };
    }, n);
    if (r.fehlt) { fehler++; console.log(n, 'FEHLT'); continue; }
    const takt = Math.abs(r.schlaege / 4 - Math.round(r.schlaege / 4)) < 0.001;
    const ok = takt && Math.abs(r.versatz) <= 5 && r.sprung <= r.sonst && Math.abs(r.pegel) < 2; if (!ok) fehler++;
    console.log((ok ? 'ok  ' : 'FEHLER ') + n + ': ' + r.von.toFixed(3) + '–' + r.bis.toFixed(3) + ' s = ' + (r.schlaege / 4).toFixed(3) + ' Takte · Taktversatz ' + r.versatz + ' ms (Aehnlichkeit ' + r.gleich.toFixed(2) + ') · Pegel ' + r.pegel.toFixed(1) + ' dB · groesster Sprung Naht/sonst ' + r.sprung.toFixed(3) + '/' + r.sonst.toFixed(3));
    if (out) {
      fs.mkdirSync(out, { recursive: true });
      const d = Buffer.from(Int16Array.from(r.pcm).buffer), h = Buffer.alloc(44);
      h.write('RIFF', 0); h.writeUInt32LE(36 + d.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22); h.writeUInt32LE(r.sr, 24); h.writeUInt32LE(r.sr * 4, 28); h.writeUInt16LE(4, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(d.length, 40);
      fs.writeFileSync(path.join(out, n + '.wav'), Buffer.concat([h, d]));
    }
  }
  await b.close(); srv.close(); console.log(fehler ? fehler + ' Fehler' : 'Alles ok'); process.exit(fehler ? 1 : 0);
})();
