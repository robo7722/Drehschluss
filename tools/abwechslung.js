// Prueft ueber mehrere Drehtage, ob sich Ereignisse abwechseln (keine schnellen Wiederholungen)
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 480, height: 270 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + path.resolve(__dirname, '../index.html')); await p.waitForTimeout(800);
  const tage = await p.evaluate(async () => {
    DS.TEST = true; DS.save = DS.neueKarriere(); const res = [];
    for (let d = 0; d < 8; d++) {
      const plan = { kunde: d % 3, crew: { regie: 'svenja', kamera: 'jacky', ton: 'bernd', licht: 'uwe', runner: 'mia' }, reihe: ['s5','s1','s2','pause','s4','s3'], start: 480, wetter: { regen: false, ab: 900, chance: 0 } };
      DS.game.scene.getScenes(true)[0].scene.start('Dreh', { plan });
      await new Promise(r => setTimeout(r, 400));
      const s = DS.aktiveSzene; s.setSpeed(0);
      const ids = s.queue.map(q => q.ev.id); ids.forEach(id => s.merkeEvent(id));
      res.push(ids);
    }
    return res;
  });
  const alle = new Set(); let wiederholt = 0;
  tage.forEach((ids, d) => {
    const vorher = new Set(tage.slice(Math.max(0, d - 3), d).flat());
    const doppelt = ids.filter(i => vorher.has(i)); wiederholt += doppelt.length;
    ids.forEach(i => alle.add(i));
    console.log(`Tag ${d + 1}: ${ids.length} Ereignisse, davon ${doppelt.length} schon in den 3 Tagen davor`);
  });
  console.log('Verschiedene Ereignisse in 8 Tagen:', alle.size, '· Fehler:', errs.join(';') || 'keine');
  await b.close();
})();
