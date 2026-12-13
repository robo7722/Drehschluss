// Drehschluss – Speichern, Hilfsfunktionen, Oberflaechen-Bausteine, Klang
var DS = window.DS || (window.DS = {});

// ---------- Speicherstaende (localStorage, 3 Plaetze, Export/Import) ----------
DS.SLOTS = 3;
DS.slotKey = function (n) { return 'drehschluss.platz' + n; };
DS.neueKarriere = function () {
  return { v: 1, geld: 0, ruf: 0, auftraege: 0, naechster: 0, ton: true, musik: true, verlauf: [], plan: null, dreh: null, stufe: 0, zaehler: {}, letzteCrew: {}, ausruestung: {}, goldeneKlappe: false, tutorial: {}, erledigt: {}, tippGesehen: false, zeit: null, evVerlauf: [] };
};
DS.pruefeStand = function (d) {
  if (!d || d.v !== 1 || typeof d.geld !== 'number' || typeof d.ruf !== 'number') return null;
  var n = DS.neueKarriere();
  for (var k in n) if (d[k] === undefined) d[k] = n[k];
  if (DS.stufeFuerRuf) d.stufe = Math.max(d.stufe || 0, DS.stufeFuerRuf(d.ruf));
  if (d.auftraege > 0 && !Object.keys(d.tutorial || {}).length) d.tutorial = { plan: 1, crew: 1, dispo: 1, dreh: 1, ergebnis: 1, shop: 1 }; // alte Spielstaende: kein Tutorial mehr
  return d;
};
DS.ladePlatz = function (n) {
  try { var s = localStorage.getItem(DS.slotKey(n)); return s ? DS.pruefeStand(JSON.parse(s)) : null; } catch (e) { return null; }
};
DS.speichern = function () {
  if (DS.TEST) return true;
  if (DS.save && DS.save.schnell) return true; // Schnellspiel wird nie gespeichert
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

// ---------- Farb- und Zeichenhelfer fuer das UI ----------
DS.mix = function (c1, c2, t) {
  var r = ((c1 >> 16) & 255) + ((((c2 >> 16) & 255) - ((c1 >> 16) & 255)) * t),
    g = ((c1 >> 8) & 255) + ((((c2 >> 8) & 255) - ((c1 >> 8) & 255)) * t),
    b = (c1 & 255) + (((c2 & 255) - (c1 & 255)) * t);
  return (Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(b);
};
DS.hell = function (c, t) { return t >= 0 ? DS.mix(c, 0xffffff, t) : DS.mix(c, 0x000000, -t); };
// Rechteck mit abgeschnittenen Pixel-Ecken (r = 1 oder 2)
DS.rrect = function (g, x, y, w, h, col, a, r) {
  r = r == null ? 2 : r;
  g.fillStyle(col, a == null ? 1 : a);
  if (w <= 2 * r || h <= 2 * r) { g.fillRect(x, y, w, h); return; }
  if (r === 2) { g.fillRect(x + 2, y, w - 4, 1); g.fillRect(x + 1, y + 1, w - 2, 1); g.fillRect(x, y + 2, w, h - 4); g.fillRect(x + 1, y + h - 2, w - 2, 1); g.fillRect(x + 2, y + h - 1, w - 4, 1); }
  else if (r === 1) { g.fillRect(x + 1, y, w - 2, h); g.fillRect(x, y + 1, 1, h - 2); g.fillRect(x + w - 1, y + 1, 1, h - 2); }
  else g.fillRect(x, y, w, h);
};
// Verlauf von oben (c1) nach unten (c2) in 2-Pixel-Streifen
DS.verlauf = function (g, x, y, w, h, c1, c2, a) {
  for (var j = 0; j < h; j += 2) { g.fillStyle(DS.mix(c1, c2, h > 2 ? j / (h - 2) : 0), a == null ? 1 : a); g.fillRect(x, y + j, w, Math.min(2, h - j)); }
};

DS.panel = function (scene, x, y, w, h, opt) {
  opt = opt || {};
  var g = scene.add.graphics();
  g.panelRect = { x: x, y: y, w: w, h: h }; // fuer die Clipping-Pruefung
  var fill = opt.fill != null ? opt.fill : DS.COL.panel;
  var rand = opt.rand != null ? opt.rand : DS.COL.rand;
  var al = opt.alpha != null ? opt.alpha : 1;
  if (opt.schatten !== false) { DS.rrect(g, x + 1, y + 3, w, h, 0x000000, 0.28); DS.rrect(g, x, y + 2, w, h, 0x000000, 0.3); }
  DS.rrect(g, x, y, w, h, 0x0d0e18, al);
  DS.rrect(g, x + 1, y + 1, w - 2, h - 2, rand, al, 1);
  // Inhalt mit leichtem Verlauf
  var ix = x + 2, iy = y + 2, iw = w - 4, ih = h - 4;
  if (iw > 0 && ih > 0) {
    DS.verlauf(g, ix, iy, iw, ih, DS.hell(fill, 0.07), DS.hell(fill, -0.12), al);
    g.fillStyle(0xffffff, 0.10 * al); g.fillRect(ix, iy, iw, 1);
    g.fillStyle(0x000000, 0.18 * al); g.fillRect(ix, iy + ih - 1, iw, 1);
  }
  // Glanzecke oben links
  g.fillStyle(0xffffff, 0.22 * al); g.fillRect(x + 2, y + 1, Math.min(10, w - 4), 1);
  if (opt.depth != null) g.setDepth(opt.depth);
  return g;
};

// Knopf: liefert Container mit setEnabled / setLabel
DS.button = function (scene, x, y, w, h, label, cb, opt) {
  opt = opt || {};
  var c = scene.add.container(Math.round(x), Math.round(y));
  var g = scene.add.graphics();
  var col = opt.color != null ? opt.color : DS.COL.blau;
  var ts = scene.add.bitmapText(Math.round(w / 2), 0, 'pix', DS.clean(label), 10).setOrigin(0.5, 0).setTint(0x000000).setAlpha(0.45);
  var t = scene.add.bitmapText(Math.round(w / 2), 0, 'pix', DS.clean(label), 10).setOrigin(0.5, 0);
  c.add([g, ts, t]);
  c.enabled = true; c.down = false; c.active2 = false; c.hover = false;
  function draw() {
    g.clear();
    var base = c.enabled ? col : 0x353a52;
    if (c.active2) base = opt.activeColor != null ? opt.activeColor : DS.COL.gelb;
    if (c.hover && c.enabled && !c.down) base = DS.hell(base, 0.1);
    var lip = c.enabled ? 2 : 1, dy = c.down ? lip : 0, fh = h - lip;
    // Schatten und Unterkante (3D)
    DS.rrect(g, 0, 1, w, h, 0x000000, 0.35);
    DS.rrect(g, 0, lip, w, fh, 0x0d0e18, 1);
    DS.rrect(g, 1, lip, w - 2, fh - 1, DS.hell(base, -0.38), 1, 1);
    // Flaeche
    DS.rrect(g, 0, dy, w, fh, 0x0d0e18, 1);
    DS.verlauf(g, 1, dy + 1, w - 2, fh - 2, DS.hell(base, 0.16), DS.hell(base, -0.1));
    g.fillStyle(0xffffff, c.enabled ? 0.38 : 0.1); g.fillRect(2, dy + 1, w - 4, 1);
    g.fillStyle(0xffffff, c.enabled ? 0.12 : 0.04); g.fillRect(1, dy + 2, 1, fh - 4);
    g.fillStyle(0x000000, 0.18); g.fillRect(2, dy + fh - 2, w - 4, 1);
    var ty = Math.round(fh / 2) - 4 + dy;
    t.y = ty; ts.y = ty + 1;
    var dunkelText = c.active2 || opt.dunkel;
    t.setTint(dunkelText ? DS.COL.dunkel : (c.enabled ? (opt.textColor != null ? opt.textColor : DS.COL.text) : 0x7a809a));
    ts.setVisible(c.enabled && !dunkelText);
  }
  draw();
  var zone = scene.add.zone(0, 0, w, h).setOrigin(0, 0).setInteractive({ useHandCursor: true });
  c.add(zone);
  zone.on('pointerover', function (p) { if (p && p.wasTouch) return; c.hover = true; draw(); });
  zone.on('pointerdown', function () { if (!c.enabled) return; c.down = true; draw(); });
  zone.on('pointerout', function () { c.hover = false; if (c.down) c.down = false; draw(); });
  zone.on('pointerup', function () {
    if (!c.enabled) return;
    var was = c.down; c.down = false; draw();
    if (was) { DS.sfx(opt.klang || 'klick'); cb && cb(); }
  });
  c.setEnabled = function (v) { c.enabled = v; draw(); return c; };
  c.setActive2 = function (v) { c.active2 = v; draw(); return c; };
  c.setLabel = function (v) { t.setText(DS.clean(v)); ts.setText(DS.clean(v)); return c; };
  c.zone = zone; c.w = w; c.h = h;
  if (opt.depth != null) c.setDepth(opt.depth);
  return c;
};

DS.bar = function (scene, x, y, w, h, color) {
  var g = scene.add.graphics();
  var o = { g: g, v: 0 };
  o.set = function (v, col) {
    o.v = v; g.clear();
    DS.rrect(g, x, y, w, h, 0x0d0e18, 0.9, 1);
    g.fillStyle(0xffffff, 0.06); g.fillRect(x + 1, y + h - 2, w - 2, 1);
    var c = col != null ? col : color;
    var fw = Math.round((w - 2) * DS.clamp(v, 0, 1));
    if (fw > 0) {
      DS.verlauf(g, x + 1, y + 1, fw, h - 2, DS.hell(c, 0.2), DS.hell(c, -0.15));
      g.fillStyle(0xffffff, 0.4); g.fillRect(x + 1, y + 1, fw, 1);
      g.fillStyle(0xffffff, 0.7); g.fillRect(x + fw, y + 1, 1, h - 2);
    }
    return o;
  };
  return o;
};

// Kurze Einblendung (stapelt sich sauber untereinander)
DS.toast = function (scene, str, color) {
  scene._tslots = (scene._tslots || []).map(function (t) { return t && t.active ? t : null; }); // Plaetze von zerstoerten Einblendungen (z. B. nach Szenen-Neustart) freigeben
  var slot = 0; while (scene._tslots[slot]) slot++;
  if (slot > 4) { // voll: aelteste Einblendung sofort entfernen, alle ruecken nach
    var alt = scene._tslots[0]; if (alt && alt._weg) alt._weg();
    slot = 0; while (scene._tslots[slot]) slot++; if (slot > 4) slot = 4;
  }
  var y = (scene._toastY || 22) + slot * 13;
  var t = DS.txt(scene, 240, y, str, { align: 'center', color: color || DS.COL.gelb, depth: 903 }); // ueber Blasen-Beschriftungen (901)
  var bw = Math.round(t.width) + 12;
  var cx = Math.round(DS.clamp(scene._toastX || 240, bw / 2 + 3, 477 - bw / 2)); t.x = cx;
  var bg = scene.add.graphics().setDepth(902);
  DS.rrect(bg, cx - bw / 2, y - 3, bw, 13, 0x000000, 0.3);
  DS.rrect(bg, cx - bw / 2, y - 3, bw, 12, 0x0d0e18, 0.92);
  DS.rrect(bg, cx - bw / 2 + 1, y - 2, bw - 2, 10, 0x262b44, 0.95, 1);
  bg.fillStyle(color || DS.COL.gelb, 1); bg.fillRect(cx - bw / 2 + 2, y - 2, 2, 10);
  scene._tslots[slot] = t;
  t.alpha = 0; bg.alpha = 0;
  scene.tweens.add({ targets: [t, bg], alpha: 1, duration: 140 });
  t._weg = function () { if (t._fort) return; t._fort = true; if (scene._tslots[slot] === t) scene._tslots[slot] = null; scene.tweens.killTweensOf([t, bg]); t.destroy(); bg.destroy(); };
  scene.tweens.add({ targets: [t, bg], alpha: 0, delay: 2600, duration: 500, onComplete: function () { t._weg(); } });
  return t;
};

// ---------- Tutorial beim ersten Spielen: kurze Karte mit Markierung ----------
// Tutorials, die nach dem ersten Release dazukamen, mit ihrem Stand. Wer "Tutorial aus" gedrueckt hat,
// sieht neue Tutorials trotzdem genau einmal – bis er erneut "Tutorial aus" drueckt.
DS.TUTORIAL_NEU = { ausruestung: 1, crewbedarf: 1, fenster: 1, dispofarben: 1, kosten: 2, ereignis: 2, warten: 2, kostendreh: 2, dispolive: 2, abrechnung: 2, folgetag: 2, diva: 3, qualitaet: 4 };
DS.TUTORIAL_STAND = 4;
// Geaenderte Tutorials: wer die alte Fassung gesehen hat, bekommt die neue noch einmal (bei eingeschaltetem Tutorial)
DS.TUTORIAL_VERSION = { dreh: 2, ereignis: 2, crew: 2, ergebnis: 2, qualitaet: 2 };
DS.tutGesehen = function (t, key) { var v = t[key]; if (!v) return false; return (v === true ? 1 : v) >= (DS.TUTORIAL_VERSION[key] || 1); };
DS.tutorial = function (scene, key, titel, text, opt) {
  opt = opt || {};
  var s = DS.save; if (!s || DS.TEST) return false;
  s.tutorial = s.tutorial || {};
  var neu = DS.TUTORIAL_NEU[key] && DS.TUTORIAL_NEU[key] > (s.tutorial.neuAus || 0);
  if (DS.tutGesehen(s.tutorial, key) || (s.tutorial.aus && !neu) || scene._tutOffen) return false;
  scene._tutOffen = true;
  var D = 1800, items = [];
  function L(o) { items.push(o); return o; }
  L(scene.add.rectangle(0, 0, 480, 270, 0x000000, 0.45).setOrigin(0, 0).setDepth(D).setInteractive());
  if (opt.ziel) {
    var z = opt.ziel, g = L(scene.add.graphics().setDepth(D + 1));
    g.lineStyle(2, DS.COL.gelb, 1); g.strokeRect(z[0] - 2, z[1] - 2, z[2] + 4, z[3] + 4);
    scene.tweens.add({ targets: g, alpha: 0.25, duration: 450, yoyo: true, repeat: -1 });
  }
  var y = opt.y != null ? opt.y : 150, h = opt.h || 88;
  L(DS.panel(scene, 60, y, 360, h, { depth: D + 2, fill: 0x29366f, rand: DS.COL.gelb }));
  L(DS.txt(scene, 70, y + 6, '? ' + titel, { color: DS.COL.gelb, depth: D + 3 }));
  L(DS.txt(scene, 70, y + 20, text, { maxWidth: 340, color: DS.COL.text, depth: D + 3 }));
  function zu() { scene._tutOffen = false; items.forEach(function (o) { o.destroy(); }); DS.speichern(); if (opt.danach) opt.danach(); }
  L(DS.button(scene, 326, y + h - 21, 86, 16, 'Verstanden', function () { s.tutorial[key] = DS.TUTORIAL_VERSION[key] || true; zu(); }, { color: DS.COL.gruen, depth: D + 3 }));
  L(DS.button(scene, 70, y + h - 21, 110, 16, 'Tutorial aus', function () { s.tutorial.aus = true; s.tutorial.neuAus = DS.TUTORIAL_STAND; s.tutorial[key] = DS.TUTORIAL_VERSION[key] || true; zu(); }, { color: DS.COL.panel2, depth: D + 3 }));
  if (opt.beiStart) opt.beiStart();
  return true;
};

// ---------- Fortschritt: Auftraege der aktuellen Stufe ----------
DS.rufStand = function (ruf, stufe, erledigt) {
  var r = DS.stufenStand(stufe, erledigt || DS.save.erledigt);
  if (!r.naechste && r.fertig >= r.gesamt) return { frac: 1, text: r.name + ' ' + r.fertig + '/' + r.gesamt + ' ✓' };
  return { frac: r.frac, text: r.name + ' ' + r.fertig + '/' + r.gesamt };
};
// klein: eine Zeile (Text + Balken); gross: Text darueber, Balken breit
DS.rufBalken = function (scene, x, y, w, opt) {
  opt = opt || {};
  var s = DS.save, st = opt.stufe != null ? opt.stufe : (s.stufe || 0), r = DS.rufStand(0, st, opt.erledigt);
  var D = opt.depth || 0, teile = [];
  var t = DS.txt(scene, x, y, r.text, { color: DS.COL.gelb, depth: D }); teile.push(t);
  var bw = Math.max(20, w - Math.round(t.width) - 4);
  var b2 = DS.bar(scene, x + w - bw, y + 1, bw, 7, DS.COL.gelb); b2.set(r.frac); b2.g.setDepth(D); teile.push(b2.g);
  teile.bar = b2;
  return teile;
};

// ---------- Szenenwechsel mit Blende ----------
DS.einblenden = function (scene, musik) {
  scene.cameras.main.fadeIn(280, 13, 14, 24);
  scene._wechselt = false;
  if (musik) DS.musik(musik);
};
DS.wechsel = function (scene, key, data) {
  if (scene._wechselt) return;
  scene._wechselt = true;
  DS.sfx('wisch');
  scene.cameras.main.fadeOut(220, 13, 14, 24);
  scene.time.delayedCall(240, function () { scene.scene.start(key, data); });
};
// Vignette: dunkle Raender fuer mehr Tiefe
DS.vignette = function (scene, depth, staerke) {
  if (!scene.textures.exists('vignette')) {
    var cv = document.createElement('canvas'); cv.width = 480; cv.height = 270;
    var x = cv.getContext('2d'), id = x.createImageData(480, 270), d = id.data;
    for (var py = 0; py < 270; py++) for (var px = 0; px < 480; px++) {
      var dx = (px - 240) / 240, dy = (py - 135) / 160, r = Math.sqrt(dx * dx + dy * dy);
      var a = DS.clamp((r - 0.55) / 0.6, 0, 1); a = Math.round(a * a * 8) * 32; // in Stufen (Pixel-Look)
      var i = (py * 480 + px) * 4; d[i] = 5; d[i + 1] = 6; d[i + 2] = 14; d[i + 3] = Math.min(255, a);
    }
    x.putImageData(id, 0, 0);
    scene.textures.addCanvas('vignette', cv);
  }
  return scene.add.image(0, 0, 'vignette').setOrigin(0, 0).setDepth(depth == null ? 50 : depth).setAlpha(staerke == null ? 0.6 : staerke);
};

// ---------- Planung berechnen (Schaetzung) ----------
// plan = { kunde: index, crew: {rolle: id}, reihe: ['s1','pause','s2',...], start: min }
// Stars mit Allueren: ★5-Leute druecken die Crew-Stimmung und bringen eigene Diva-Ereignisse mit
DS.DIVA_LAUNE = -2;
DS.istDiva = function (c) { return !!c && c.staerke >= 5; };
DS.crewWerte = function (plan) {
  var w = { laune: 0, gagen: 0, staerke: {}, tempo: 1, qual: 0, eso: false, voll: true, kunde: plan.kunde };
  for (var i = 0; i < DS.ROLLEN.length; i++) {
    var r = DS.ROLLEN[i].id, c = plan.crew[r] ? DS.crewById(r, plan.crew[r]) : null;
    if (!c) { w.voll = false; w.staerke[r] = 0; continue; }
    w.gagen += DS.gageVon(c, DS.KUNDEN[plan.kunde]); w.staerke[r] = c.staerke; w.laune += (c.laune || 0) + (DS.istDiva(c) ? DS.DIVA_LAUNE : 0);
    if (DS.istDiva(c)) (w.divas = w.divas || []).push(r);
    if (r === 'regie') { w.tempo = c.tempo || 1; w.qual = c.qual || 0; }
    if (c.eso) w.eso = true;
  }
  return w;
};
// Szenen-Dauer je Stufe (haelt den Puffer knapp; gemessen mit tools/puffer: ★3-Crew mit stufentypischer Ausruestung bleibt machbar)
DS.SZENEN_ZEIT = [1.2, 1.2, 1.2, 1.12, 1.17, 1.12];
DS.szenenZeit = function (k) { return DS.SZENEN_ZEIT[k ? DS.kundeStufe(k) : 0] || 1; };
DS.szeneTempo = function (sz, cw, stimm) {
  var st = cw.staerke;
  var avg = ((st.regie || 1) + (st.kamera || 1) + (st[sz.skill] || 1)) / 3;
  // ★3 = 0,9 wie bisher; ★5 nur noch 7 % schneller (vorher 22 %); Regie-Tempo wirkt halb, damit Top-Crews keinen Riesenpuffer haben
  var f = (0.81 + 0.03 * avg) * (1 + ((cw.tempo || 1) - 1) * 0.5);
  if (cw.kunde != null) f /= DS.szenenZeit(DS.KUNDEN[cw.kunde]);
  if (stimm != null) { if (stimm < 20) f *= 0.6; else if (stimm < 40) f *= 0.8; else if (stimm > 80) f *= 1.08; }
  return f;
};
DS.umbauZeit = function (von, nach, cw) {
  if (von === nach) return 10;
  var basis = (von === 'aussen' || nach === 'aussen') ? 35 : 25;
  return Math.round(basis * (1.09 - 0.03 * (cw.staerke.licht || 1)) * DS.ausWert('led', [1, 0.9, 0.82]) * DS.ausWert('sprinter', [1, 0.95, 0.9])); // ★3 ohne Ausruestung wie bisher
};
DS.aufbauZeit = function (cw) { return Math.round(DS.AUFBAU * (1.09 - 0.03 * (cw.staerke.licht || 1)) * DS.ausWert('led', [1, 0.9, 0.82])); };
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
    if (sz.h && sz.h.indexOf('tiere') >= 0) { dauer += Math.round(10 * (1.4 - 0.2 * ((cw && cw.staerke && cw.staerke.runner) || 1))); bis = von + dauer; } // Tiere: im Schnitt laenger
    // Zu frueh dran? Die Crew wartet, bis das Zeitfenster aufgeht bzw. der Star da ist
    var fs = DS.fruehesterStart(sz, kunde), warte = 0;
    if (fs && von < fs.t) { warte = fs.t - von; von = fs.t; bis = von + dauer; }
    var wr = [];
    var sf = sz.chef && DS.starFenster(kunde);
    if (sf && sf.bis && bis > sf.bis) wr.push({ kurz: '★ ist weg', lang: kunde.chef + ' geht um ' + DS.uhr(sf.bis) + ', Szene endet erst ' + DS.uhr(bis) + '.' });
    if (sf && sf.von && von < sf.von) wr.push({ kurz: '★ noch nicht da', lang: kunde.chef + ' kommt erst um ' + DS.uhr(sf.von) + ', Szene beginnt ' + DS.uhr(von) + '.' });
    (sz.h || []).forEach(function (h) { var H = DS.HERAUS[h]; if (!H.von || (von >= H.von && von <= H.bis - 20)) return;
      wr.push({ kurz: H.icon + (von < H.von ? ' zu früh' : ' vorbei'), lang: H.icon + ' ' + H.name + ' nur ' + DS.uhr(H.von) + '–' + DS.uhr(H.bis) + ', Szene beginnt ' + DS.uhr(von) + '.' }); });
    if (sz.aussen && w && w.regen && bis > w.ab - 30) wr.push({ kurz: 'Regengefahr', lang: 'Regen ab ca. ' + DS.uhr(w.ab - 30) + ' (' + w.chance + ' %), Außenszene endet ' + DS.uhr(bis) + '.' });
    if (!pause && bis - arbeitSeit > DS.PAUSE_NACH) wr.push({ kurz: 'Pause fehlt', lang: 'Über 6 Std. ohne Pause – Pause davor legen.' });
    if (bis > feierabend) wr.push({ kurz: 'Überstunden', lang: 'Endet nach Feierabend (' + DS.uhr(feierabend) + '): je halbe Std. 150 € und Laune.' });
    rows.push({ id: id, idx: i, sz: sz, umbau: umbau, von: von, bis: bis, dauer: dauer, warn: wr, warte: warte, warteGrund: warte ? fs.grund : '' });
    t = bis; zone = sz.zone;
  }
  return { rows: rows, ende: t, feierabend: feierabend };
};
// Fruehester sinnvoller Drehbeginn einer Szene: Zeitfenster (Betrieb, Abendlicht) und Star-Ankunft
DS.fruehesterStart = function (sz, kunde) {
  var t = 0, grund = '';
  var sf = sz.chef && DS.starFenster && DS.starFenster(kunde);
  if (sf && sf.von && sf.von > t) { t = sf.von; grund = '★ ' + DS.chefKurz(kunde); }
  (sz.h || []).forEach(function (h) { var H = DS.HERAUS[h]; if (H && H.von && H.von > 7 * 60 && H.von > t) { t = H.von; grund = H.icon + ' ' + H.name; } });
  return t ? { t: t, grund: grund } : null;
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

// ---------- Schnellspiel: bereits gespielte Auftraege fuer Highscores, ohne Einfluss auf die Karriere ----------
DS.REKORD_KEY = 'drehschluss.rekorde';
DS.rekorde = function () { try { return JSON.parse(localStorage.getItem(DS.REKORD_KEY) || '{}') || {}; } catch (e) { return {}; } };
// Rekord: hoechste Gesamtnote, bei Gleichstand mehr Gewinn
DS.rekordSetzen = function (id, w) {
  var r = DS.rekorde(), alt = r[id], neu = { note: w.gesamt, klappen: w.klappen, gewinn: w.gewinn, datum: new Date().toISOString().slice(0, 10) };
  var besser = !alt || neu.note > alt.note || (neu.note === alt.note && neu.gewinn > alt.gewinn);
  if (besser && !DS.TEST) { r[id] = neu; try { localStorage.setItem(DS.REKORD_KEY, JSON.stringify(r)); } catch (e) {} }
  return { besser: besser, alt: alt };
};
// Freigeschaltet: in irgendeinem Spielstand schon geschafft
DS.schnellFrei = function () {
  var frei = {};
  [1, 2, 3].forEach(function (n) { var s = n === DS.platz && DS.save && !DS.save.schnell ? DS.save : DS.ladePlatz(n); if (s && s.erledigt) for (var id in s.erledigt) frei[id] = true; });
  if (DS.schnell && DS.schnell.karriere.erledigt) for (var id2 in DS.schnell.karriere.erledigt) frei[id2] = true;
  return DS.KUNDEN.map(function (k, i) { return frei[k.id] ? i : -1; }).filter(function (i) { return i >= 0; });
};
DS.starteSchnell = function (scene, kundeIdx, sonderId) {
  var karriere = DS.schnell ? DS.schnell.karriere : DS.save;
  var temp = JSON.parse(JSON.stringify(karriere)); // Wegwerf-Kopie, wird nie gespeichert
  var so = sonderId ? DS.SONDER.filter(function (x) { return x.id === sonderId; })[0] : null;
  if (so) kundeIdx = DS.KUNDEN.findIndex(function (k) { return k.id === so.basis; });
  temp.schnell = true; temp.plan = null; temp.dreh = null; temp.naechster = kundeIdx;
  // Faire Bedingungen: festes Budget (Honorar ohne Ausruestung), alle Leute buchbar, gleiche Saat
  temp.ausruestung = {}; temp.ruf = 999; temp.letzteCrew = {};
  temp.schnellId = so ? 'sonder:' + so.id : DS.KUNDEN[kundeIdx].id; temp.schnellMod = so ? so.mod : {}; temp.schnellSonder = so ? so.id : null;
  temp.tutorial = Object.assign({}, temp.tutorial, { aus: true, neuAus: DS.TUTORIAL_STAND });
  DS.schnell = { karriere: karriere, kunde: kundeIdx, sonder: sonderId || null };
  DS.save = temp;
  DS.wechsel(scene, 'Plan');
};
DS.beendeSchnell = function () { if (DS.schnell) { DS.save = DS.schnell.karriere; DS.schnell = null; } };
// Fester Zufall (fuer faire Rekorde): gleiche Saat = gleiches Crew-Angebot und Wetter
DS.mitSaat = function (saat, fn) {
  var a = 0; for (var i = 0; i < saat.length; i++) a = (a * 31 + saat.charCodeAt(i)) | 0;
  var alt = Math.random;
  Math.random = function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  try { return fn(); } finally { Math.random = alt; }
};
DS.schnellMod = DS.schnellMod || function () { return (DS.save && DS.save.schnell && DS.save.schnellMod) || {}; }; // nur Ersatz: die volle Fassung (Schnellspiel + Wendungen) steht in stufen.js
