// Drehschluss – Speichern, Hilfsfunktionen, Oberflaechen-Bausteine, Klang
var DS = window.DS || (window.DS = {});

// ---------- Speicherstaende (localStorage, 3 Plaetze, Export/Import) ----------
DS.SLOTS = 3;
DS.slotKey = function (n) { return 'drehschluss.platz' + n; };
DS.neueKarriere = function () {
  return { v: 1, geld: 0, ruf: 0, auftraege: 0, naechster: 0, ton: true, verlauf: [], plan: null, dreh: null, tippGesehen: false, zeit: null, evVerlauf: [] };
};
DS.pruefeStand = function (d) {
  if (!d || d.v !== 1 || typeof d.geld !== 'number' || typeof d.ruf !== 'number') return null;
  var n = DS.neueKarriere();
  for (var k in n) if (d[k] === undefined) d[k] = n[k];
  return d;
};
DS.ladePlatz = function (n) {
  try { var s = localStorage.getItem(DS.slotKey(n)); return s ? DS.pruefeStand(JSON.parse(s)) : null; } catch (e) { return null; }
};
DS.speichern = function () {
  if (DS.TEST) return true;
  try {
    DS.save.zeit = new Date().toISOString();
    localStorage.setItem(DS.slotKey(DS.platz), JSON.stringify(DS.save));
    localStorage.setItem('drehschluss.aktiv', String(DS.platz));
    return true;
  } catch (e) { return false; }
};
DS.loeschePlatz = function (n) { try { localStorage.removeItem(DS.slotKey(n)); } catch (e) {} };
DS.waehlePlatz = function (n) {
  DS.platz = n;
  DS.save = DS.ladePlatz(n) || DS.neueKarriere();
  try { localStorage.setItem('drehschluss.aktiv', String(n)); } catch (e) {}
};
DS.platzInfo = function (d) {
  if (!d) return 'leer';
  var t = d.zeit ? new Date(d.zeit) : null;
  var datum = t ? ('0' + t.getDate()).slice(-2) + '.' + ('0' + (t.getMonth() + 1)).slice(-2) + '. ' + ('0' + t.getHours()).slice(-2) + ':' + ('0' + t.getMinutes()).slice(-2) : '';
  var wo = d.dreh ? 'im Drehtag ' + DS.uhr(d.dreh.st.clock) : (d.plan ? 'in der Planung' : 'zwischen Aufträgen');
  return DS.euro(d.geld) + ' · Ruf ' + d.ruf + ' · ' + d.auftraege + ' Auftr. · ' + wo + (datum ? ' · ' + datum : '');
};
// Als Datei herunterladen
DS.exportieren = function () {
  var blob = new Blob([JSON.stringify(DS.save, null, 1)], { type: 'application/json' });
  var a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'Drehschluss-Spielstand-' + new Date().toISOString().slice(0, 10) + '.json';
  document.body.appendChild(a); a.click();
  setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
};
// Datei laden, cb(ok)
DS.importieren = function (cb) {
  var inp = document.createElement('input');
  inp.type = 'file'; inp.accept = '.json,application/json';
  inp.onchange = function () {
    var f = inp.files && inp.files[0]; if (!f) return cb(false);
    var r = new FileReader();
    r.onload = function () {
      try { var d = DS.pruefeStand(JSON.parse(r.result)); if (!d) return cb(false); DS.save = d; DS.speichern(); cb(true); }
      catch (e) { cb(false); }
    };
    r.readAsText(f);
  };
  inp.click();
};
(function () {
  var aktiv = 1;
  try {
    aktiv = parseInt(localStorage.getItem('drehschluss.aktiv') || '1', 10) || 1;
    // alten Speicherstand aus 0.1 uebernehmen
    var alt = localStorage.getItem('drehschluss.save.v1');
    if (alt && !localStorage.getItem(DS.slotKey(1))) { localStorage.setItem(DS.slotKey(1), alt); localStorage.removeItem('drehschluss.save.v1'); }
  } catch (e) {}
  DS.waehlePlatz(DS.clamp ? aktiv : aktiv);
})();

// ---------- Hilfen ----------
DS.uhr = function (min) {
  min = Math.max(0, Math.round(min));
  var h = Math.floor(min / 60) % 24, m = min % 60;
  return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m;
};
DS.euro = function (n) {
  var neg = n < 0; n = Math.abs(Math.round(n));
  var s = String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return (neg ? '-' : '') + s + ' €';
};
DS.sterne = function (n, max) { var s = ''; for (var i = 0; i < (max || 5); i++) s += '★'; return s; };
DS.clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
DS.pick = function (arr) { return arr[Math.floor(Math.random() * arr.length)]; };
DS.shuffle = function (a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
DS.eventById = function (id) { for (var i = 0; i < DS.EVENTS.length; i++) if (DS.EVENTS[i].id === id) return DS.EVENTS[i]; return DS.SPECIAL[id] || null; };
DS.crewById = function (rolle, id) { var l = DS.CREW[rolle]; for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return null; };

// ---------- Oberflaeche ----------
DS.COL = {
  bg: 0x1a1c2c, panel: 0x262b44, panel2: 0x333c57, rand: 0x566c86, hell: 0x94b0c2,
  text: 0xf4f4f4, gelb: 0xffcd75, rot: 0xb13e53, gruen: 0x38b764, hgruen: 0xa7f070,
  blau: 0x3b5dc9, hblau: 0x41a6f6, orange: 0xef7d57, lila: 0x5d275d, grau: 0x566c86, dunkel: 0x1a1c2c
};

DS.txt = function (scene, x, y, str, opt) {
  opt = opt || {};
  var t = scene.add.bitmapText(Math.round(x), Math.round(y), 'pix', DS.clean(str), 10 * (opt.scale || 1));
  t.setTint(opt.color != null ? opt.color : DS.COL.text);
  if (opt.maxWidth) t.setMaxWidth(opt.maxWidth);
  if (opt.align === 'center') { t.setOrigin(0.5, 0); t.setCenterAlign && t.setCenterAlign(); }
  if (opt.align === 'right') t.setOrigin(1, 0);
  if (opt.depth != null) t.setDepth(opt.depth);
  if (opt.shadow) {
    var s = scene.add.bitmapText(t.x + 1, t.y + 1, 'pix', DS.clean(str), 10 * (opt.scale || 1)).setTint(opt.shadow === true ? 0x000000 : opt.shadow);
    s.setOrigin(t.originX, t.originY); if (opt.maxWidth) s.setMaxWidth(opt.maxWidth);
    s.setDepth((opt.depth || 0) - 0.01);
    t.schatten = s;
    var orig = t.setText.bind(t);
    t.setText = function (v) { s.setText(DS.clean(v)); return orig(DS.clean(v)); };
    var oVis = t.setVisible.bind(t);
    t.setVisible = function (v) { s.setVisible(v); return oVis(v); };
    var oDes = t.destroy.bind(t);
    t.destroy = function () { s.destroy(); return oDes(); };
  } else {
    var orig2 = t.setText.bind(t);
    t.setText = function (v) { return orig2(DS.clean(v)); };
  }
  return t;
};

DS.panel = function (scene, x, y, w, h, opt) {
  opt = opt || {};
  var g = scene.add.graphics();
  var fill = opt.fill != null ? opt.fill : DS.COL.panel;
  g.fillStyle(0x000000, 0.35); g.fillRect(x + 2, y + 2, w, h);
  g.fillStyle(opt.rand != null ? opt.rand : DS.COL.rand, 1); g.fillRect(x, y, w, h);
  g.fillStyle(fill, opt.alpha != null ? opt.alpha : 1); g.fillRect(x + 1, y + 1, w - 2, h - 2);
  g.fillStyle(0xffffff, 0.06); g.fillRect(x + 1, y + 1, w - 2, 1);
  if (opt.depth != null) g.setDepth(opt.depth);
  return g;
};

// Knopf: liefert Container mit setEnabled / setLabel
DS.button = function (scene, x, y, w, h, label, cb, opt) {
  opt = opt || {};
  var c = scene.add.container(Math.round(x), Math.round(y));
  var g = scene.add.graphics();
  var col = opt.color != null ? opt.color : DS.COL.blau;
  var t = scene.add.bitmapText(Math.round(w / 2), Math.round(h / 2) - 4, 'pix', DS.clean(label), 10).setOrigin(0.5, 0);
  t.setTint(opt.textColor != null ? opt.textColor : DS.COL.text);
  c.add([g, t]);
  c.enabled = true; c.down = false; c.active2 = false;
  function draw() {
    g.clear();
    var base = c.enabled ? col : 0x3a3f55;
    if (c.active2) base = opt.activeColor != null ? opt.activeColor : DS.COL.gelb;
    var dy = c.down ? 1 : 0;
    g.fillStyle(0x000000, 0.5); g.fillRect(0, 2, w, h - 1);
    g.fillStyle(base, 1); g.fillRect(0, dy, w, h - 1);
    g.fillStyle(0xffffff, c.enabled ? 0.22 : 0.08); g.fillRect(1, dy + 1, w - 2, 1);
    g.fillStyle(0x000000, 0.25); g.fillRect(1, dy + h - 3, w - 2, 1);
    t.y = Math.round(h / 2) - 5 + dy;
    t.setTint(c.active2 ? DS.COL.dunkel : (c.enabled ? (opt.textColor != null ? opt.textColor : DS.COL.text) : 0x777d93));
  }
  draw();
  var zone = scene.add.zone(0, 0, w, h).setOrigin(0, 0).setInteractive({ useHandCursor: true });
  c.add(zone);
  zone.on('pointerdown', function () { if (!c.enabled) return; c.down = true; draw(); });
  zone.on('pointerout', function () { if (c.down) { c.down = false; draw(); } });
  zone.on('pointerup', function () {
    if (!c.enabled) return;
    var was = c.down; c.down = false; draw();
    if (was) { DS.sfx('klick'); cb && cb(); }
  });
  c.setEnabled = function (v) { c.enabled = v; draw(); return c; };
  c.setActive2 = function (v) { c.active2 = v; draw(); return c; };
  c.setLabel = function (v) { t.setText(DS.clean(v)); return c; };
  c.zone = zone; c.w = w; c.h = h;
  if (opt.depth != null) c.setDepth(opt.depth);
  return c;
};

DS.bar = function (scene, x, y, w, h, color) {
  var g = scene.add.graphics();
  var o = { g: g, v: 0 };
  o.set = function (v, col) {
    o.v = v; g.clear();
    g.fillStyle(0x000000, 0.6); g.fillRect(x, y, w, h);
    var c = col != null ? col : color;
    var fw = Math.round((w - 2) * DS.clamp(v, 0, 1));
    g.fillStyle(c, 1); g.fillRect(x + 1, y + 1, fw, h - 2);
    g.fillStyle(0xffffff, 0.25); g.fillRect(x + 1, y + 1, fw, 1);
    return o;
  };
  return o;
};

// Kurze Einblendung (stapelt sich sauber untereinander)
DS.toast = function (scene, str, color) {
  scene._tslots = scene._tslots || [];
  var slot = 0; while (scene._tslots[slot]) slot++;
  if (slot > 5) slot = 5;
  var y = (scene._toastY || 22) + slot * 12;
  var t = DS.txt(scene, 240, y, str, { align: 'center', color: color || DS.COL.gelb, depth: 901 });
  var bw = t.width + 8;
  var bg = scene.add.rectangle(240, y - 2, bw, 11, 0x1a1c2c, 0.85).setOrigin(0.5, 0).setDepth(900);
  scene._tslots[slot] = t;
  scene.tweens.add({ targets: [t, bg], alpha: 0, delay: 2600, duration: 500, onComplete: function () { if (scene._tslots[slot] === t) scene._tslots[slot] = null; t.destroy(); bg.destroy(); } });
  return t;
};

// ---------- Klang (per WebAudio erzeugt) ----------
DS.audio = null;
DS.sfx = function (art) {
  if (!DS.save.ton) return;
  try {
    if (!DS.audio) DS.audio = new (window.AudioContext || window.webkitAudioContext)();
    var a = DS.audio, t = a.currentTime;
    if (a.state === 'suspended') a.resume();
    var g = a.createGain(); g.connect(a.destination);
    if (art === 'klappe') {
      var len = Math.floor(a.sampleRate * 0.08), buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
      for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
      var src = a.createBufferSource(); src.buffer = buf;
      var f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1800;
      src.connect(f); f.connect(g); g.gain.value = 0.9; src.start(t);
      return;
    }
    var o = a.createOscillator(); o.connect(g);
    o.type = 'square';
    var tabelle = {
      klick: [660, 0.04, 0.08], pop: [880, 0.08, 0.1], gut: [523, 0.12, 0.1], schlecht: [196, 0.18, 0.1], ende: [784, 0.3, 0.1]
    };
    var p = tabelle[art] || tabelle.klick;
    o.frequency.setValueAtTime(p[0], t);
    if (art === 'pop') o.frequency.exponentialRampToValueAtTime(1320, t + p[1]);
    if (art === 'gut') { o.frequency.setValueAtTime(523, t); o.frequency.setValueAtTime(784, t + 0.07); }
    if (art === 'schlecht') o.frequency.exponentialRampToValueAtTime(110, t + p[1]);
    if (art === 'ende') { o.frequency.setValueAtTime(523, t); o.frequency.setValueAtTime(659, t + 0.1); o.frequency.setValueAtTime(784, t + 0.2); }
    g.gain.setValueAtTime(p[2], t); g.gain.exponentialRampToValueAtTime(0.001, t + p[1] + 0.05);
    o.start(t); o.stop(t + p[1] + 0.06);
  } catch (e) { /* kein Ton */ }
};

// ---------- Planung berechnen (Schaetzung) ----------
// plan = { kunde: index, crew: {rolle: id}, reihe: ['s1','pause','s2',...], start: min }
DS.crewWerte = function (plan) {
  var w = { laune: 0, gagen: 0, staerke: {}, tempo: 1, qual: 0, eso: false, voll: true };
  for (var i = 0; i < DS.ROLLEN.length; i++) {
    var r = DS.ROLLEN[i].id, c = plan.crew[r] ? DS.crewById(r, plan.crew[r]) : null;
    if (!c) { w.voll = false; w.staerke[r] = 0; continue; }
    w.gagen += c.gage; w.staerke[r] = c.staerke; w.laune += c.laune || 0;
    if (r === 'regie') { w.tempo = c.tempo || 1; w.qual = c.qual || 0; }
    if (c.eso) w.eso = true;
  }
  return w;
};
DS.szeneTempo = function (sz, cw, stimm) {
  var st = cw.staerke;
  var avg = ((st.regie || 1) + (st.kamera || 1) + (st[sz.skill] || 1)) / 3;
  var f = (0.6 + 0.1 * avg) * cw.tempo;
  if (stimm != null) { if (stimm < 20) f *= 0.6; else if (stimm < 40) f *= 0.8; else if (stimm > 80) f *= 1.08; }
  return f;
};
DS.umbauZeit = function (von, nach, cw) {
  if (von === nach) return 10;
  var basis = (von === 'aussen' || nach === 'aussen') ? 35 : 25;
  return Math.round(basis * (1.3 - 0.1 * (cw.staerke.licht || 1)));
};
DS.aufbauZeit = function (cw) { return Math.round(DS.AUFBAU * (1.3 - 0.1 * (cw.staerke.licht || 1))); };
DS.szeneById = function (kunde, id) { for (var k = 0; k < kunde.szenen.length; k++) if (kunde.szenen[k].id === id) return kunde.szenen[k]; return null; };

// Zeitplan ab einem Zeitpunkt durchrechnen (fuer Dispo-Planung und Live-Prognose)
// ab = { t, zone, idx, arbeitSeit, pauseDone, pausenMin, stimm }
DS.zeitplan = function (plan, kunde, cw, ab) {
  var t = ab.t, zone = ab.zone, rows = [], arbeitSeit = ab.arbeitSeit, pause = ab.pauseDone, pausen = ab.pausenMin || 0;
  var offenePausen = 0, i;
  for (i = ab.idx; i < plan.reihe.length; i++) if (plan.reihe[i] === 'pause') offenePausen++;
  var feierabend = plan.start + DS.ARBEITSZEIT + pausen + offenePausen * DS.PAUSE_DAUER;
  var w = plan.wetter;
  for (i = ab.idx; i < plan.reihe.length; i++) {
    var id = plan.reihe[i];
    if (id === 'pause') {
      var pw = [];
      var pauseSpaet = plan.start + DS.PAUSE_NACH + pausen;
      if (t > pauseSpaet) pw.push({ kurz: 'zu spät', lang: 'Pause muss bis ' + DS.uhr(pauseSpaet) + ' sein (6 Std. nach Beginn), beginnt aber erst ' + DS.uhr(t) + '.' });
      rows.push({ id: 'pause', idx: i, von: t, bis: t + DS.PAUSE_DAUER, warn: pw });
      t += DS.PAUSE_DAUER; pause = true; arbeitSeit = t; pausen += DS.PAUSE_DAUER;
      continue;
    }
    var sz = DS.szeneById(kunde, id);
    var umbau = DS.umbauZeit(zone, sz.zone, cw);
    var von = t + umbau, dauer = Math.round(sz.dauer / DS.szeneTempo(sz, cw, ab.stimm != null ? ab.stimm : 70)), bis = von + dauer;
    var wr = [];
    if (sz.chef && bis > DS.CHEF_BIS) wr.push({ kurz: 'Chef ist weg', lang: 'Chef geht um 13:00, Szene endet erst ' + DS.uhr(bis) + '.' });
    if (sz.kantine && (von < DS.KANTINE_VON || von > DS.KANTINE_BIS - 20)) wr.push({ kurz: 'Kantine leer', lang: 'Kantine ist nur 12:00–13:30 voll, Szene beginnt ' + DS.uhr(von) + ' (' + (von < DS.KANTINE_VON ? 'noch' : 'schon') + ' leer).' });
    if (sz.aussen && w && w.regen && bis > w.ab - 30) wr.push({ kurz: 'Regengefahr', lang: 'Regen ab ca. ' + DS.uhr(w.ab) + ' (' + w.chance + ' %), Außenszene endet ' + DS.uhr(bis) + '.' });
    if (!pause && bis - arbeitSeit > DS.PAUSE_NACH) wr.push({ kurz: 'Pause fehlt', lang: 'Über 6 Std. ohne Pause – Pause davor legen.' });
    if (bis > feierabend) wr.push({ kurz: 'Überstunden', lang: 'Endet nach Feierabend (' + DS.uhr(feierabend) + '): je halbe Std. 150 € und Laune.' });
    rows.push({ id: id, idx: i, sz: sz, umbau: umbau, von: von, bis: bis, dauer: dauer, warn: wr });
    t = bis; zone = sz.zone;
  }
  return { rows: rows, ende: t, feierabend: feierabend };
};
DS.planSchaetzung = function (plan, kunde) {
  var cw = DS.crewWerte(plan), aufbau = DS.aufbauZeit(cw);
  var z = DS.zeitplan(plan, kunde, cw, { t: plan.start + aufbau, zone: 'aussen', idx: 0, arbeitSeit: plan.start, pauseDone: false, pausenMin: 0, stimm: 70 });
  z.aufbau = aufbau; z.cw = cw;
  return z;
};
DS.neuesWetter = function () {
  var regen = Math.random() < 0.65;
  var ab = (12 + Math.floor(Math.random() * 5)) * 60 + (Math.random() < 0.5 ? 0 : 30);
  return { regen: regen, ab: ab, chance: regen ? 60 + Math.floor(Math.random() * 4) * 10 : 10 + Math.floor(Math.random() * 3) * 10 };
};
