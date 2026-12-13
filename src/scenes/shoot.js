// Drehschluss – Live-Phase: der Drehtag im isometrischen Set
var DS = window.DS || (window.DS = {});

DS.ShootScene = new Phaser.Class({
  Extends: Phaser.Scene,
  initialize: function () { Phaser.Scene.call(this, { key: 'Dreh' }); },

  create: function (data) {
    var self = this;
    this.plan = data.plan;
    this.kunde = DS.planKunde(this.plan);
    this.tage = DS.tageVon(this.kunde); this.tag = this.plan.tag || 1;
    this.cw = DS.crewWerte(this.plan);
    this.OX = 232; this.OY = 58;
    this._toasts = 0;
    this._toastY = 36; this._toastX = 176;
    DS.SPECIAL.chefweg = DS.chefwegFuer(this.kunde);
    DS.makeBackground(this, 'bg_' + this.kunde.id, this.kunde);
    this.add.image(0, 18, 'bg_' + this.kunde.id).setOrigin(0, 0).setDepth(-10);
    DS.einblenden(this, 'dreh');

    // ----- Zustand -----
    var startLaune = DS.clamp(70 + DS.ausWert('kaffee', [0, 5, 9]) + this.cw.laune - (this.plan.start < 8 * 60 ? (8 * 60 - this.plan.start) / 30 * 4 : 0), 10, 100);
    if (this.plan.stimmVortag != null) startLaune = Math.round((startLaune + this.plan.stimmVortag) / 2); // Laune vom Vortag wirkt nach
    var smod = DS.schnellMod(); if (smod.laune && !(this.plan.tag > 1)) startLaune = smod.laune; // Sonder-Szenario
    var w = this.plan.wetter;
    var regnet = Math.random() * 100 < w.chance;
    this.st = {
      clock: this.plan.start, phase: 'aufbau', timer: DS.aufbauZeit(this.cw), version: DS.VERSION, pausenMin: 0, ueberNext: DS.ARBEITSZEIT + 30,
      idx: -1, item: null, zone: 'aussen', progress: 0, need: 0, blocked: 0, qualMod: 0, qualOffen: 0,
      kosten: 0, stimm: startLaune, kunde: (smod.kunde || (DS.kundeStufe(this.kunde) === 0 && DS.save && DS.save.auftraege > 0 ? 54 : 60 - 3 * DS.kundeStufe(this.kunde))), arbeitSeit: this.plan.start, pauseDone: false, pauseWarned: false,
      regenAb: regnet ? w.ab + Math.round((Math.random() - 0.5) * 60) : 99999, regnet: false, regenEvent: false,
      chefDa: true, chefBleibt: false, chefEvent: false,
      fertig: {}, qual: {}, ist: {}, posten: DS.leerePosten(), log: [], ende: null, kantineBonus: null
    };
    this.soll = DS.planSchaetzung(this.plan, this.kunde);
    this.speed = 1;
    this.dialog = null;
    this.bubbles = [];
    this.leute = {};
    this.spawns = [];

    this.baueMoebel();
    this.baueLeute();
    // Star kommt erst spaeter: noch nicht im Set (bei geladenem Spielstand uebernimmt wiederherstellen den Zustand)
    var sfS = DS.starFenster(this.kunde);
    if (!data.weiter && sfS && sfS.von && this.plan.start < sfS.von) { this.st.chefDa = false; this.st.chefSpaeter = true; this.leute.chef.weg = true; this.leute.chef.spr.setVisible(false); }
    this.baueProps();
    for (var lk in this.leute) this.leute[lk].spr.setDepth(this.tiefeFuer(this.leute[lk]));
    this.baueHud();
    this.planeEvents();

    // Regen
    this.regenFx = this.add.particles(0, 0, 'tropfen', {
      x: { min: 0, max: 480 }, y: 10, lifespan: 900, speedY: { min: 220, max: 280 }, speedX: -40,
      quantity: 3, frequency: 25, alpha: 0.8, emitting: false
    }).setDepth(800);
    this.regenTint = this.add.rectangle(0, 18, 480, 228, 0x29366f, 0).setOrigin(0, 0).setDepth(799);
    // Tageslicht: morgens warm, abends orange, nach Feierabend blau
    this.tageslicht = this.add.rectangle(0, 18, 480, 228, 0xef7d57, 0).setOrigin(0, 0).setDepth(798);
    this.time.addEvent({ delay: 400, loop: true, callback: function () { self.licht(); } });
    DS.vignette(this, 801, 0.55);

    if (data.weiter) this.wiederherstellen(data.weiter);
    else {
      this.status('Ankunft am Set. Aufbau läuft...');
      this.titelkarte();
      this.time.delayedCall(3300, function () { var alt = self.speed; DS.tutorial(self, 'dreh', 'Der Drehtag läuft', 'Die Uhr tickt! Oben links: ♥ Crew-Laune und ♛ Kunde (antippen = Erklärung). Oben rechts: Feierabend, Puffer, Pause und die erwartete ★ Qualität der Szene. In der Leiste stellst du das Tempo ein (II = anhalten). Probleme erscheinen als Sprechblasen – antippen und entscheiden. „Dispo ▲“ unten links zeigt, ob Verzug etwas kostet. Über ☰ Menü geht es jederzeit zurück zur Dispo.', { ziel: [352, 21, 126, 76], y: 104, h: 119, beiStart: function () { self.setSpeed(0); }, danach: function () { self.setSpeed(alt || 2); } }); });
      if (!DS.save.auftraege) DS.toast(this, 'Tipp: ♥, ♛ und ★ antippen = Erklärung', DS.COL.hell);
    }
    this.licht();
    this.naechstesAutoSave = Math.floor(this.st.clock / 30) * 30 + 30;
    if (DS.TEST) this.setSpeed(DS.TEST_SPEED || 30);
    DS.aktiveSzene = this;
  },

  // Einblendung zum Drehbeginn
  titelkarte: function () {
    var self = this, D = 1050, items = [];
    var c = this.add.container(0, 0).setDepth(D); this._introKarte = c;
    var g = this.add.graphics();
    DS.rrect(g, 80, 62, 320, 72, 0x000000, 0.35);
    var p = DS.panel(this, 80, 58, 320, 72, { fill: 0x29366f, rand: DS.COL.gelb });
    var k = this.add.sprite(118, 94, 'klappe', 0).setScale(2);
    var t1 = DS.txt(this, 270, 72, this.tage > 1 ? 'DREHTAG ' + this.tag + '/' + this.tage : 'DREHTAG', { scale: 2, align: 'center', color: DS.COL.gelb, shadow: true });
    var t2 = DS.txt(this, 270, 94, this.kunde.firma, { align: 'center', color: DS.COL.text, shadow: true });
    var w = this.plan.wetter || {};
    var t3 = DS.txt(this, 270, 108, (w.regen ? '☂ Regen ab ca. ' + DS.uhr(w.ab - 30) + ' (' + w.chance + ' %)' : 'Meist sonnig, Regen ' + w.chance + ' %') + ' · Start ' + DS.uhr(this.plan.start), { align: 'center', color: DS.COL.hell });
    [g, p, k, t1.schatten, t1, t2.schatten, t2, t3].forEach(function (o) { c.add(o); });
    c.y = -140;
    this.tweens.add({ targets: c, y: 0, duration: 420, ease: 'Back.out' });
    this.time.delayedCall(500, function () { k.setFrame(1); });
    this.time.delayedCall(760, function () { k.setFrame(0); DS.sfx('klappe'); self.cameras.main.shake(70, 0.004); });
    this.tweens.add({ targets: c, y: -140, delay: DS.TEST ? 600 : 2600, duration: 360, ease: 'Back.in', onComplete: function () { c.destroy(true); } });
  },
  licht: function () {
    if (!this.st || !this.tageslicht) return;
    var c = this.st.clock, col = 0xef7d57, a = 0;
    if (c < 540) a = 0.1 * DS.clamp((540 - c) / 120, 0, 1);
    else if (c > 960 && c <= 1140) a = 0.13 * (c - 960) / 180;
    else if (c > 1140) { col = DS.mix(0xef7d57, 0x1d2350, DS.clamp((c - 1140) / 90, 0, 1)); a = 0.13 + 0.22 * DS.clamp((c - 1140) / 120, 0, 1); }
    this.tageslicht.fillColor = col; this.tageslicht.fillAlpha = a;
  },

  // ---------- Iso-Hilfen ----------
  iso: function (gx, gy) { return { x: this.OX + (gx - gy) * 16, y: this.OY + (gx + gy) * 8 }; },
  setzeObj: function (key, gx, gy) {
    var d = DS.objDefs[key], p = this.iso(gx, gy);
    var img = this.add.image(p.x, p.y, key).setOrigin(d.ox, d.oy);
    img.setDepth(this.iso(gx + d.fw, gy + d.fd).y - 2);
    this.tiefe = this.tiefe || [];
    var e = { img: img, x0: gx, y0: gy, x1: gx + d.fw, y1: gy + d.fd };
    e.b = img.getBounds(); img.tiefe = e;
    this.tiefe.push(e);
    return img;
  },
  // Iso-Tiefe einer Figur: vor allem, was hinter ihr steht, hinter allem, was vor ihr steht
  tiefeFuer: function (o) {
    var base = this.iso(o.gx, o.gy).y, lo = -1e9, hi = 1e9;
    var sx0 = o.spr.x - 8, sx1 = o.spr.x + 8, sy0 = o.spr.y - 22, sy1 = o.spr.y;
    var liste = this.tiefe || [];
    for (var i = 0; i < liste.length; i++) {
      var e = liste[i], b = e.b;
      if (b.right <= sx0 || b.x >= sx1 || b.bottom <= sy0 || b.y >= sy1) continue; // ueberlappt nicht
      var d = e.img.depth;
      if (o.gx >= e.x1 - 0.02 || o.gy >= e.y1 - 0.02) { if (d > lo) lo = d; }
      else if (o.gx <= e.x0 + 0.02 || o.gy <= e.y0 + 0.02) { if (d < hi) hi = d; }
    }
    var z = base;
    if (z <= lo) z = lo + 0.5;
    if (z >= hi && hi > lo) z = Math.max(lo + 0.25, hi - 0.5);
    return z;
  },

  baueMoebel: function () {
    var M = (DS.SETS[this.kunde.id] && DS.SETS[this.kunde.id].moebel) || DS.motivVon(this.kunde).moebel;
    var self = this;
    M.forEach(function (m) { self.setzeObj(m[3] === 'd' && DS.objDefs[m[0] + '_d'] ? m[0] + '_d' : m[0], m[1], m[2]); });
    // Umfeld ausserhalb des Spielfelds ist in den Hintergrund gemalt (hinter den Waenden)
    // Glasfront zum Aussenbereich als echte, tiefensortierte Scheiben (duenne Ebene bei x = 8)
    var SET = DS.SETS[this.kunde.id] || {};
    if ((SET.typ || 'innen') === 'innen' && SET.glas !== false) for (var y = 0; y < DS.MAP_H; y++) {
      if (y === 5) continue;
      var g = this.setzeObj('glas', 7, y), e = g.tiefe; e.x0 = 7.999; e.x1 = 8.0;
    }
    this.baueZwischenwaende();
    this.sortiereTiefe();
  },
  // Niedrige Zwischenwaende (Cutaway) zwischen Raeumen und Flur, mit Tueroeffnungen; tiefensortiert wie Moebel
  baueZwischenwaende: function () {
    var SET = DS.SETS[this.kunde.id] || {}, typ = SET.typ || 'innen';
    if (typ !== 'innen' || SET.raeume === false) return;
    var W2 = SET.waende || {}, inn = (DS.UMGEBUNG[this.kunde.id] || {}).innen || {};
    var fh = (W2.hinten || inn.wandHinten || ['#c9d1da'])[0], fl = (W2.links || inn.wandLinks || ['#aeb9c6'])[0];
    var kx = 'wandx_' + this.kunde.id, ky = 'wandy_' + this.kunde.id;
    DS.makeZwischenwand(this, kx, fh, 'x'); DS.makeZwischenwand(this, ky, fl, 'y');
    var self = this;
    function x(gx, L) { var g = self.setzeObj(kx, gx, L - 1), e = g.tiefe; e.y0 = L - 0.001; e.y1 = L; }
    function y(gy, L) { var g = self.setzeObj(ky, L - 1, gy), e = g.tiefe; e.x0 = L - 0.001; e.x1 = L; }
    for (var gx = 0; gx < 8; gx++) { if (gx !== 2 && gx !== 5) { x(gx, 5); x(gx, 6); } }
    for (var gy = 0; gy < 11; gy++) if (gy !== 5) y(gy, 4);
  },
  // Iso-Reihenfolge fuer Objekte, deren Bilder sich ueberdecken: A liegt hinter B, wenn A ganz links/hinter B steht
  hinter: function (a, b) { return a.x1 <= b.x0 + 0.001 || a.y1 <= b.y0 + 0.001; },
  sortiereTiefe: function () {
    var L = this.tiefe || [], n = L.length, self = this, i, j;
    L.forEach(function (e) { e.basis = self.iso(e.x1, e.y1).y - 2; e.d = e.basis; });
    var ueber = function (a, b) { var p = a.b, q = b.b; return !(p.right <= q.x || q.right <= p.x || p.bottom <= q.y || q.bottom <= p.y); };
    // Topologisch: wiederholt anheben, bis alle Paare stimmen (kleine Listen, wenige Durchlaeufe)
    for (var runde = 0; runde < n + 2; runde++) {
      var geaendert = false;
      for (i = 0; i < n; i++) for (j = 0; j < n; j++) {
        if (i === j) continue; var a = L[i], b = L[j];
        if (!ueber(a, b) || !self.hinter(a, b) || self.hinter(b, a)) continue;
        if (b.d <= a.d) { b.d = a.d + 0.01; geaendert = true; }
      }
      if (!geaendert) break;
    }
    L.forEach(function (e) { e.img.setDepth(e.d); });
  },
  // Tiefe eines bewegten Requisits (Kamera, Lampe ...) zwischen den festen Objekten
  tiefeObj: function (e) {
    var lo = -1e9, hi = 1e9, L = this.tiefe || [], self = this, base = this.iso(e.x1, e.y1).y - 2;
    L.forEach(function (f) {
      if (f === e) return; var p = e.b, q = f.b;
      if (p.right <= q.x || q.right <= p.x || p.bottom <= q.y || q.bottom <= p.y) return;
      if (self.hinter(f, e)) lo = Math.max(lo, f.img.depth); else if (self.hinter(e, f)) hi = Math.min(hi, f.img.depth);
    });
    var z = base; if (z <= lo) z = lo + 0.005; if (z >= hi && hi > lo) z = (lo + hi) / 2;
    return z;
  },

  // ---------- Figuren ----------
  neuePerson: function (id, look, gx, gy, name) {
    var p = this.iso(gx, gy);
    var spr = this.add.sprite(p.x, p.y, 'p_' + look, 0).setOrigin(0.5, 1);
    var o = { id: id, spr: spr, gx: gx, gy: gy, pfad: [], name: name, anim: 0, idle: Math.random() * 3000 };
    this.leute[id] = o;
    this.platziere(o);
    return o;
  },
  platziere: function (o) {
    var p = this.iso(o.gx, o.gy);
    o.spr.x = Math.round(p.x); o.spr.y = Math.round(p.y);
    o.spr.setDepth(this.tiefeFuer(o));
  },
  baueLeute: function () {
    var self = this, plan = this.plan;
    DS.ROLLEN.forEach(function (r, i) {
      var c = DS.crewById(r.id, plan.crew[r.id]);
      self.neuePerson(r.id, DS.crewKey(r.id, c.id), 8.7 + (i % 3) * 0.42, 6.4 + Math.floor(i / 3) * 0.6 + (i % 2) * 0.2, c.name);
    });
    var mo = DS.motivVon(this.kunde), lk = Object.assign({}, mo.looks || {}, this.kunde.looks || {}), pl = DS.plaetze(this.kunde.id); // Auftrag kann eigene Looks haben
    this.neuePerson('kunde', lk.kunde || 'kunde', pl.kunde[0], pl.kunde[1], this.kunde.marketing);
    this.neuePerson('chef', lk.chef || 'chef', pl.chef[0], pl.chef[1], this.kunde.chef);
    this.neuePerson('darst', lk.darst || 'darst', pl.darst[0], pl.darst[1], this.kunde.darst || mo.darst);
    this.neuePerson('ma1', 'ma1', pl.ma1[0], pl.ma1[1], 'Mitarbeiter');
    this.neuePerson('ma2', 'ma2', pl.ma2[0], pl.ma2[1], 'Mitarbeiterin');
    this.neuePerson('ma3', 'ma3', pl.ma3[0], pl.ma3[1], 'Mitarbeiter');
    this.leute.ma1.fest = this.leute.ma2.fest = this.leute.ma3.fest = true;
  },
  baueProps: function () {
    this.props = {
      kamera: this.setzeObj('kamera_hinten', 9.0, 7.6),
      lampe: this.setzeObj('lampe', 8.6, 8.3),
      monitor: this.setzeObj('monitor_d', 10.3, 8.2),
      stuhl: this.setzeObj('regiestuhl', 10.8, 8.6)
    };
  },
  setzeProp: function (key, gx, gy) {
    var img = this.props[key], d = DS.objDefs[img.texture.key], p = this.iso(gx, gy);
    var e = img.tiefe, self = this;
    if (e) { e.x0 = gx; e.y0 = gy; e.x1 = gx + d.fw; e.y1 = gy + d.fd; }
    this.tweens.add({ targets: img, x: p.x, y: p.y, duration: 500, onComplete: function () {
      if (e) { e.b = img.getBounds(); img.setDepth(self.tiefeObj(e)); }
      for (var k in self.leute) { var o = self.leute[k]; if (!o.weg) o.spr.setDepth(self.tiefeFuer(o)); }
    } });
    img.setDepth(this.iso(gx + d.fw, gy + d.fd).y - 2);
  },

  // Weg ueber Tueren und Flur
  route: function (o, zx, zy) {
    var von = DS.zoneAt(Math.floor(o.gx), Math.floor(o.gy)), nach = DS.zoneAt(Math.floor(zx), Math.floor(zy));
    var pfad = [];
    function tuer(z) { var d = DS.ZONES[z].door; return [d[0] + 0.5, d[1] + 0.5]; }
    function flur(z) { var d = DS.ZONES[z].door; return [z === 'aussen' ? 7.5 : d[0] + 0.5, 5.5]; }
    if (von !== nach) {
      if (von !== 'flur') { pfad.push(DS.schrittRein(von)); pfad.push(tuer(von)); pfad.push(flur(von)); }
      if (nach !== 'flur') { pfad.push(flur(nach)); pfad.push(tuer(nach)); pfad.push(DS.schrittRein(nach)); }
    }
    pfad.push([zx, zy]);
    o.pfad = pfad;
  },
  geheZu: function (id, zx, zy) {
    var o = this.leute[id]; if (!o) return;
    zx = DS.clamp(zx, 0.3, DS.MAP_W - 0.3); zy = DS.clamp(zy, 0.3, DS.MAP_H - 0.3);
    this.route(o, zx, zy);
  },
  bewege: function (dm) {
    var v = 0.6 * dm;
    for (var id in this.leute) {
      var o = this.leute[id];
      if (o.pfad.length) {
        var z = o.pfad[0], dx = z[0] - o.gx, dy = z[1] - o.gy, d = Math.sqrt(dx * dx + dy * dy);
        if (d <= v) { o.gx = z[0]; o.gy = z[1]; o.pfad.shift(); }
        else { o.gx += dx / d * v; o.gy += dy / d * v; }
        var sx = dx - dy;
        if (Math.abs(sx) > 0.01) o.spr.setFlipX(sx < 0);
        o.anim += dm;
        if (!o.gans) o.spr.setFrame(Math.floor(o.anim * 3) % 2 ? 1 : 2);
        this.platziere(o);
      } else if (!o.gans && o.spr.frame.name !== 0) {
        o.spr.setFrame(0);
      }
      if (o.blase) { o.blase.x = o.spr.x; o.blase.basisY = o.spr.y - 26; }
    }
  },

  // Crew an den Drehort stellen
  stelleAuf: function (zone) {
    var F = DS.formation(this.kunde.id, zone, this.st.item && this.st.item.chef && this.st.chefDa);
    for (var id in F.leute) if (!(id === 'kunde' && this.leute.kunde.weg)) this.geheZu(id, F.leute[id][0], F.leute[id][1]);
    for (var pk in F.props) this.setzeProp(pk, F.props[pk][0], F.props[pk][1]);
    var it = this.st.item, menge = it && it.h && (it.h.indexOf('statisten') >= 0 || it.h.indexOf('mittag') >= 0);
    if (menge) { var pk2 = zone === 'kantine' ? DS.plaetze(this.kunde.id).kantine : F.extras; this.geheZu('ma1', pk2[0][0], pk2[0][1]); this.geheZu('ma2', pk2[1][0], pk2[1][1]); this.geheZu('ma3', pk2[2][0], pk2[2][1]); }
  },


  // ---------- HUD ----------
  baueHud: function () {
    var self = this, D = 950;
    DS.panel(this, 0, 0, 480, 18, { fill: 0x1a1c2c, depth: D });
    this.hUhr = DS.txt(this, 5, 5, '', { color: DS.COL.text, depth: D + 1 });
    this.hGeld = DS.txt(this, 48, 5, '', { color: DS.COL.hgruen, depth: D + 1 });
    DS.txt(this, 104, 5, '♥', { color: DS.COL.rot, depth: D + 1 });
    this.hStimm = DS.bar(this, 112, 6, 44, 7, DS.COL.rot); this.hStimm.g.setDepth(D + 1);
    DS.txt(this, 162, 5, '♛', { color: DS.COL.gelb, depth: D + 1 });
    this.hKunde = DS.bar(this, 170, 6, 44, 7, DS.COL.gelb); this.hKunde.g.setDepth(D + 1);
    this.hWetter = DS.txt(this, 220, 5, '', { color: DS.COL.hblau, depth: D + 1 });
    // ♥ und ★ antippen = Erklaerung
    var erkl = {
      stimm: '♥ Stimmung: unter 40 dreht die Crew langsamer, über 80 schneller. ' + DS.gewichte(this.kunde).stimm + ' % der Wertung.',
      kunde: '♛ Kunde zufrieden: ' + DS.gewichte(this.kunde).kunde + ' % der Wertung, bringt Ruf. Steigt mit guter ★ Qualität der Szenen.'
    };
    [['stimm', 100, 60], ['kunde', 158, 60]].forEach(function (z) {
      var zone = self.add.zone(z[1], 0, z[2], 18).setOrigin(0, 0).setInteractive({ useHandCursor: true }).setDepth(D + 2);
      zone.on('pointerup', function () { DS.toast(self, erkl[z[0]], z[0] === 'stimm' ? DS.COL.rot : DS.COL.gelb); });
    });
    // Kontostand antippen: Kosten mit Erklaerung (bisher + voraussichtlich)
    var gz = this.add.zone(44, 0, 56, 18).setOrigin(0, 0).setInteractive({ useHandCursor: true }).setDepth(D + 2);
    gz.on('pointerup', function () { if (!self.dialog) self.zeigeKosten(); });
    DS.button(this, 300, 1, 48, 15, '☰ Menü', function () { self.oeffneMenue(); }, { color: DS.COL.panel2, depth: D + 2 });
    this.speedBtns = [];
    var defs = [[0, 'II'], [2, '▶'], [4, '▶▶']];
    defs.forEach(function (d, i) {
      var b = DS.button(self, 352 + i * 42, 1, 40, 15, d[1], function () { self.setSpeed(d[0]); }, { color: DS.COL.panel2, depth: D + 2 });
      b.speed = d[0]; self.speedBtns.push(b);
    });
    // Hinweisbalken fuer offene Probleme (antippbar)
    this.hBanner = this.add.container(0, 19).setDepth(D + 3).setVisible(false);
    var bg = this.add.graphics();
    var bt = DS.txt(this, 240, 3, '', { align: 'center', color: DS.COL.dunkel });
    var bz = this.add.zone(0, 0, 480, 13).setOrigin(0, 0).setInteractive({ useHandCursor: true });
    bz.on('pointerup', function () { if (self.bubbles.length && !self.dialog) self.oeffneDialog(self.bubbles[0]); });
    this.hBanner.add([bg, bt, bz]); this.hBanner.bg = bg; this.hBanner.t = bt;
    // Fusszeile
    DS.panel(this, 0, 244, 480, 26, { fill: 0x1a1c2c, depth: D });
    this.hStatus = DS.txt(this, 5, 247, '', { color: DS.COL.text, depth: D + 1 });
    this.hInfo = DS.txt(this, 5, 258, '', { color: DS.COL.hell, depth: D + 1 });
    this.hPlan = DS.txt(this, 475, 258, '', { align: 'right', color: DS.COL.hgruen, depth: D + 1 });
    this.hBar = DS.bar(this, 410, 248, 65, 6, DS.COL.hblau); this.hBar.g.setDepth(D + 1);
    this.hDots = this.add.graphics().setDepth(D + 1);
    var dz = this.add.zone(344, 244, 64, 14).setOrigin(0, 0).setInteractive({ useHandCursor: true }).setDepth(D + 2);
    dz.on('pointerup', function () { DS.toast(self, 'Szenen in Dispo-Reihenfolge: grün = im Kasten, gelb = läuft, grau = kommt noch', DS.COL.hell); });
    // Zeiten-Uebersicht oben rechts (antippen = ein-/ausklappen)
    var ZD = 880, zx = 352, zy = 21;
    this.zeitPanel = this.add.container(0, 0).setDepth(ZD);
    this.zeitPanel.add(DS.panel(this, zx, zy, 126, 76, { fill: 0x1a1c2c, alpha: 0.92 }));
    var zt = this.zeitTexte = {};
    [['fa', 'Feierabend'], ['fe', 'fertig ca.'], ['pu', 'Puffer'], ['pa', 'Pause'], ['ps', 'spätestens']].forEach(function (z, i) {
      var l = DS.txt(self, zx + 5, zy + 4 + i * 10, z[1], { color: DS.COL.hell });
      var v = DS.txt(self, zx + 121, zy + 4 + i * 10, '', { align: 'right', color: DS.COL.text });
      self.zeitPanel.add([l, v]); zt[z[0]] = { l: l, v: v };
    });
    // Qualitaet: Prognose der laufenden Szene (ohne Zufall) und Schnitt der heute gedrehten Szenen
    this.qualTexte = {
      l: DS.txt(self, zx + 5, zy + 54, 'Szene', { color: DS.COL.hell }),
      voll: DS.txt(self, zx + 40, zy + 54, '', { color: DS.COL.gelb }),
      leer: DS.txt(self, zx + 40, zy + 54, '', { color: DS.COL.grau }),
      ohne: DS.txt(self, zx + 121, zy + 54, '–', { align: 'right', color: DS.COL.grau })
    };
    ['l', 'voll', 'leer', 'ohne'].forEach(function (k) { self.zeitPanel.add(self.qualTexte[k]); });
    this.zeitLeiste = this.add.graphics(); this.zeitPanel.add(this.zeitLeiste);
    this.zeitKlein = DS.txt(this, zx + 121, zy + 3, '', { align: 'right', color: DS.COL.hell }); this.zeitKlein.setDepth(ZD).setVisible(false);
    var zz = this.add.zone(zx, zy, 126, 76).setOrigin(0, 0).setInteractive({ useHandCursor: true }).setDepth(ZD + 1);
    zz.on('pointerup', function () {
      self.zeitZu = !self.zeitZu; self.zeitPanel.setVisible(!self.zeitZu); self.zeitKlein.setVisible(self.zeitZu);
      zz.setSize(126, self.zeitZu ? 12 : 76);
    });
    // Dispo live: unten links ausklappbar (Zeitleiste mit Verfuegbarkeiten + Liste), damit man sieht, ob Verzug etwas kostet
    var DD = 890;
    this.dispoBox = this.add.container(0, 0).setDepth(DD).setVisible(false);
    this.dispoBox.add(DS.panel(this, 2, 116, 300, 128, { fill: 0x1a1c2c, schatten: false }).setAlpha(0.6)); // als Ganzes transparent (einzelne Schichten summieren sich sonst)
    this.dispoG = this.add.graphics(); this.dispoBox.add(this.dispoG);
    this.dispoTitel = DS.txt(this, 8, 120, 'Dispo live', { color: DS.COL.gelb }); this.dispoBox.add(this.dispoTitel);
    this.dispoZeit = DS.txt(this, 296, 120, '', { align: 'right', color: DS.COL.hgruen }); this.dispoBox.add(this.dispoZeit);
    // Legende unten im Kasten
    var kd = this.kunde, fen = DS.FENSTER.filter(function (h) { return (kd.szenen || []).some(function (sz) { return (sz.h || []).indexOf(h) >= 0; }); });
    var leg = DS.dispoLegende(fen, false), lgx = 8;
    if (DS.legendeBreite(leg) > 288) leg = DS.dispoLegende(fen, true); // bei vielen Zeitfenstern kuerzer
    leg.forEach(function (e) { var lt = DS.txt(self, lgx, 232, e[0], { color: e[1] }); self.dispoBox.add(lt); lgx += lt.width + 6; });
    for (var hh = 7; hh <= 21; hh += 2) this.dispoBox.add(DS.txt(this, DS.clamp(8 + Math.round((hh - 7) / 14 * 288), 11, 292), 154, String(hh), { align: 'center', color: DS.COL.grau }));
    this.dispoZeilen = [];
    for (var di = 0; di < this.plan.reihe.length; di++) {
      var dz1 = DS.txt(self, 8, 164 + di * 11, '', { color: DS.COL.hell }), dz2 = DS.txt(self, 38, 164 + di * 11, '', { color: DS.COL.text }), dz3 = DS.txt(self, 296, 164 + di * 11, '', { align: 'right', color: DS.COL.hgruen });
      self.dispoBox.add([dz1, dz2, dz3]); self.dispoZeilen.push([dz1, dz2, dz3]);
    }
    this.dispoKnopf = DS.button(this, 2, 229, 62, 13, 'Dispo ▲', function () {
      self.dispoAuf = !self.dispoAuf; self.dispoBox.setVisible(self.dispoAuf);
      if (self.dispoAuf) self.tut('dispolive', 'Dispo live', 'So sieht dein Tag jetzt aus: Szenen mit voraussichtlicher Uhrzeit. Darunter wann ★ Star, Zeitfenster und ☂ Regen passen, grün die späteste Pause, rot Feierabend, orange Überstunden. ⚠ zeigt, was durch Verzug verpasst wird.', { ziel: [2, 116, 300, 128], y: 8, h: 96 });
      self.dispoKnopf.setPosition(2, self.dispoAuf ? 103 : 229); self.dispoKnopf.setLabel(self.dispoAuf ? 'Dispo ▼' : 'Dispo ▲');
      self.zeigeDispo(self.prog);
    }, { color: DS.COL.panel2, depth: DD + 1 });
    this.setSpeed(2);
  },
  // Dispo live: gedreht ✓ (echte Zeiten), laeuft ▶, Rest als Prognose; ⚠ wenn durch Verzug etwas verpasst wird
  zeigeDispo: function (p) {
    if (!this.dispoZeilen) return;
    var self = this, st = this.st, k = this.kunde, rows = ((p && p.aktuell) ? [p.aktuell] : []).concat((p && p.rows) || []), probleme = 0, ist = st.ist || {};
    function kurz(t, n) { return t.length > n ? t.slice(0, n - 1) + '…' : t; }
    function zeileVon(id) { return rows.filter(function (x) { return id === 'pause' ? x.id === 'pause' : (x.sz && x.sz.id === id); })[0]; }
    rows.forEach(function (r) { if (r.warn.length) probleme++; });
    if (this.dispoKnopf) { this.dispoKnopf.setLabel((this.dispoAuf ? 'Dispo ▼' : 'Dispo ▲') + (probleme ? ' ⚠' + probleme : '')); }
    // Neue Warnungen (durch Verzug entstanden) einmal einblenden – auch wenn die Dispo zu ist
    var jetzt = {};
    rows.forEach(function (r) { if (r.warn.length) jetzt[(r.id === 'pause' ? 'pause' : r.sz.id) + '|' + r.warn[0].kurz] = r; });
    if (this._dispoWarn) {
      var neu = Object.keys(jetzt).filter(function (x) { return !self._dispoWarn[x]; });
      if (neu.length === 1) { var r2 = jetzt[neu[0]]; DS.toast(this, '⚠ Durch Verzug: ' + (r2.id === 'pause' ? 'Pause' : r2.sz.titel) + ' – ' + r2.warn[0].kurz, DS.COL.orange); }
      else if (neu.length > 1) DS.toast(this, '⚠ Durch Verzug: ' + neu.length + ' neue Probleme – siehe Dispo', DS.COL.orange);
    }
    this._dispoWarn = jetzt;
    if (!this.dispoAuf) return;
    this.dispoTitel.setText(probleme ? 'Dispo live · ⚠ ' + probleme : 'Dispo live · ✓');
    if (p) {
      var puf = Math.round(p.feierabend - p.ende); function hm(m) { m = Math.abs(m); return Math.floor(m / 60) + ':' + ('0' + (m % 60)).slice(-2); }
      this.dispoZeit.setText('fertig ' + DS.uhr(p.ende) + (puf >= 0 ? ' · Puffer ' + hm(puf) : ' · ' + hm(puf) + ' Überstd.'));
      this.dispoZeit.setTint(puf >= 0 ? DS.COL.hgruen : DS.COL.orange);
    }
    this.dispoTitel.setTint(probleme ? DS.COL.orange : DS.COL.gelb);
    // Zeitleiste wie in der Planung
    var g = this.dispoG, X0 = 8, X1 = 296, T0 = 7 * 60, T1 = 21 * 60, BY = 134, BH = 8;
    function X(t) { return Math.round(X0 + (DS.clamp(t, T0, T1) - T0) / (T1 - T0) * (X1 - X0)); }
    g.clear();
    g.fillStyle(0x000000, 0.5); g.fillRect(X0, BY, X1 - X0, BH);
    var nr = 0;
    this.plan.reihe.forEach(function (id) {
      var von, bis, r = zeileVon(id), fertig = id === 'pause' ? (st.pauseDone && ist.pause) : st.fertig[id];
      if (ist[id] && (fertig || (id === 'pause' && st.phase === 'pause'))) { von = ist[id].von; bis = ist[id].bis || Math.max(st.clock, von + 1); }
      else if (r) { von = r.von; bis = r.bis; }
      else return;
      if (id === 'pause') { g.fillStyle(DS.COL.hgruen, fertig ? 0.5 : 1); g.fillRect(X(von), BY, Math.max(1, X(bis) - X(von)), BH); return; }
      g.fillStyle(nr++ % 2 ? 0x94b0c2 : 0xd6dee6, fertig ? 0.45 : 1); g.fillRect(X(von), BY, Math.max(1, X(bis) - X(von) - 1), BH);
      if (r && r.warn.length) { g.fillStyle(DS.COL.rot, 1); g.fillRect(X(von), BY - 2, Math.max(1, X(bis) - X(von) - 1), 2); }
    });
    // Verfuegbarkeiten unter der Leiste: Star gelb, Zeitfenster in ihrer Farbe, Regen blau (gestrichelt = nur moeglich)
    var sf = DS.starFenster(k), sv = Math.max(this.plan.start, (sf && sf.von) || 0), sb = (sf && sf.bis) || T1;
    if (this.chefSpaeter === undefined || true) { g.fillStyle(DS.COL.gelb, 1); g.fillRect(X(sv), BY + BH + 1, Math.max(0, X(Math.min(sb, T1)) - X(sv)), 2); }
    DS.FENSTER.forEach(function (h) { if ((k.szenen || []).some(function (sz) { return (sz.h || []).indexOf(h) >= 0; })) { var H = DS.HERAUS[h]; g.fillStyle(H.farbe, 1); g.fillRect(X(H.von), BY + BH + 4, X(H.bis) - X(H.von), 2); } });
    var w = this.plan.wetter || {}, rx = X((w.ab || T1) - 30);
    g.fillStyle(DS.COL.hblau, 1);
    if (st.regnet) g.fillRect(X(st.regenAb), BY + BH + 7, X1 - X(st.regenAb), 2);
    else if (w.regen) g.fillRect(rx, BY + BH + 7, X1 - rx, 2);
    else if (w.chance) for (var dx = rx; dx < X1; dx += 6) g.fillRect(dx, BY + BH + 7, Math.min(3, X1 - dx), 2);
    if (p) {
      // Ueberstunden: Bereich zwischen Feierabend und voraussichtlichem Ende
      if (p.ende > p.feierabend) { g.fillStyle(DS.COL.orange, 0.35); g.fillRect(X(p.feierabend), BY - 1, X(p.ende) - X(p.feierabend), BH + 2); g.fillStyle(DS.COL.orange, 1); g.fillRect(X(p.feierabend), BY + BH, X(p.ende) - X(p.feierabend), 1); }
      g.fillStyle(DS.COL.rot, 1); g.fillRect(X(p.feierabend), BY - 3, 1, BH + 13);
      // spaeteste Pausenzeit (solange die Pause noch aussteht)
      if (p.pause && !p.pause.fertig && !p.pause.jetzt && p.pause.spaet) { g.fillStyle(DS.COL.hgruen, 1); g.fillRect(X(p.pause.spaet), BY - 3, 1, BH + 6); g.fillRect(X(p.pause.spaet) - 1, BY - 3, 3, 1); }
    }
    g.fillStyle(0xffffff, 1); g.fillRect(X(st.clock), BY - 4, 1, BH + 14);
    // Liste
    this.plan.reihe.forEach(function (id, i) {
      var z = self.dispoZeilen[i], r = zeileVon(id), sz = id === 'pause' ? null : DS.szeneById(k, id);
      var titel = sz ? sz.titel : 'Pause', ico = sz ? DS.szeneIcons(sz) : '', voll = (ico ? ico + ' ' : '') + titel, t2 = kurz(voll, 28);
      // Titel kuerzen, bis er nicht mehr in den Status rechts ragt
      function passt() { for (var n = 27; n > 6 && z[1].x + z[1].width > z[2].x - z[2].width - 4; n--) z[1].setText(kurz(voll, n)); }
      var dtxt = '', diff = 0;
      var fertig = id === 'pause' ? (st.pauseDone && ist.pause) : st.fertig[id], laeuft = (id === 'pause' && st.phase === 'pause') || (st.item && st.item.id === id);
      if (fertig) {
        z[0].setText(DS.uhr(ist[id].von)); z[0].setTint(DS.COL.grau); z[1].setText(t2); z[1].setTint(DS.COL.grau);
        z[2].setText('✓'); z[2].setTint(DS.COL.grau); passt(); return;
      }
      if (laeuft) {
        z[0].setText(DS.uhr(r ? r.von : (ist[id] ? ist[id].von : st.clock))); z[0].setTint(DS.COL.gelb); z[1].setText(t2); z[1].setTint(DS.COL.gelb);
        if (r && r.warn.length) { z[2].setText(dtxt + '⚠ ' + r.warn[0].kurz); z[2].setTint(DS.COL.orange); } else { z[2].setText(dtxt + (st.phase === 'umbau' ? 'Umbau' : (st.phase === 'warten' ? 'wartet' : (st.phase === 'pause' ? 'Pause' : 'läuft')))); z[2].setTint(DS.COL.gelb); }
        passt(); return;
      }
      z[0].setText(r ? DS.uhr(r.von) : '–'); z[0].setTint(DS.COL.hell);
      z[1].setText(t2); z[1].setTint(id === 'pause' ? DS.COL.hgruen : DS.COL.text);
      if (r && r.warn.length) { z[2].setText(dtxt + '⚠ ' + r.warn[0].kurz); z[2].setTint(DS.COL.orange); } else if (r && r.warte >= 5) { z[2].setText('⏰ wartet ' + Math.round(r.warte) + ' Min.'); z[2].setTint(DS.COL.hblau); } else { z[2].setText(dtxt + '✓'); z[2].setTint(diff >= 5 ? DS.COL.gelb : DS.COL.hgruen); }
      passt();
    });
  },
  kostenTut: function () {
    this.tut('kostendreh', 'Extra-Kosten', 'Szenen mit ☺ Statisten oder ✸ Stunts kosten extra, ebenso Überstunden und manche Entscheidungen. Tippe oben auf den Kontostand: Dort steht, wofür das Geld draufgeht und was voraussichtlich noch kommt.', { ziel: [44, 0, 56, 18], y: 60, h: 88 });
  },
  tut: function (key, titel, text, opt) {
    var self = this, alt = this.speed; opt = opt || {};
    opt.beiStart = function () { alt = self.speed; self.setSpeed(0); };
    opt.danach = function () { self.setSpeed(alt || 2); };
    return DS.tutorial(this, key, titel, text, opt);
  },
  zeigeKosten: function () {
    var st = this.st, k = DS.KUNDEN[this.plan.kunde], p = this.prog || this.prognose();
    var offen = this.kunde.szenen.filter(function (sz) { return !st.fertig[sz.id] && !(st.item && st.item.id === sz.id && st.phase === 'szene'); });
    var ueber = p ? Math.max(0, p.ende - p.feierabend) : 0;
    var kz = DS.kostenZeilen({ k: k, plan: this.plan, cw: this.cw, tage: this.tage, posten: st.posten, offen: offen, ueberMin: ueber });
    DS.zeigeKostenFenster(this, 'Kosten des Auftrags', kz, 'Voraussichtlicher Gewinn');
  },
  setSpeed: function (v) {
    this.speed = v;
    if (this.speedBtns) this.speedBtns.forEach(function (b) { b.setActive2(b.speed === v); });
  },
  status: function (t) { this.hStatus.setText(t); },
  arbeitMin: function () { return this.st.clock - this.plan.start - this.st.pausenMin; },

  // Wie gut liegen wir in der Zeit? Vergleich mit der Dispo vom Vorabend
  prognose: function () {
    var st = this.st, cw = this.cw, plan = this.plan, t = st.clock + st.blocked, sollEnde, idx = st.idx + 1, zone = st.zone;
    if (st.phase === 'aufbau') { t += Math.max(0, st.timer); sollEnde = plan.start + this.soll.aufbau; idx = 0; }
    else if (st.phase === 'pause') { t += Math.max(0, st.timer); sollEnde = this.sollBis(st.idx); }
    else if (st.phase === 'umbau' || st.phase === 'warten') { t += Math.max(0, st.timer) + st.item.dauer / DS.szeneTempo(st.item, cw, st.stimm); sollEnde = this.sollBis(st.idx); }
    else if (st.phase === 'szene') { t += Math.max(0, st.need - st.progress) / DS.szeneTempo(st.item, cw, st.stimm); sollEnde = this.sollBis(st.idx); }
    else return null;
    var rest = DS.zeitplan(plan, this.kunde, cw, { t: t, zone: zone, idx: idx, arbeitSeit: st.arbeitSeit, pauseDone: st.pauseDone, pausenMin: st.pausenMin, stimm: st.stimm });
    var pr = rest.rows.filter(function (x) { return x.id === 'pause'; })[0];
    var pause = st.phase === 'pause' ? { jetzt: true } : (st.pauseDone ? { fertig: true } : { von: pr ? pr.von : null, spaet: plan.start + DS.PAUSE_NACH + st.pausenMin });
    // Laufende Szene (Umbau oder Dreh) ebenfalls pruefen: verpasst sie durch Verzug etwas?
    var aktuell = null;
    if (st.item && (st.phase === 'umbau' || st.phase === 'warten' || st.phase === 'szene')) {
      var t0 = st.phase === 'umbau' || st.phase === 'warten' ? st.clock + st.blocked + Math.max(0, st.timer) : (st.ist && st.ist[st.item.id] ? st.ist[st.item.id].von : st.clock);
      if (st.phase !== 'szene') t0 -= DS.umbauZeit(st.item.zone, st.item.zone, cw); // Umbau ist schon erledigt bzw. laeuft: nicht doppelt rechnen
      var akt = DS.zeitplan({ reihe: [st.item.id], start: plan.start, wetter: plan.wetter }, this.kunde, cw, { t: t0, zone: st.item.zone, idx: 0, arbeitSeit: st.arbeitSeit, pauseDone: true, pausenMin: st.pausenMin, stimm: st.stimm });
      aktuell = akt.rows[0] || null;
      if (aktuell && st.phase === 'szene') { aktuell.bis = t; aktuell.warn = aktuell.warn.filter(function (w) { return !/zu früh|noch nicht/.test(w.kurz); }); }
    }
    return { verzug: sollEnde != null ? Math.round(t - sollEnde) : 0, ende: rest.ende, feierabend: rest.feierabend, pause: pause, rows: rest.rows, aktuell: aktuell };
  },
  sollBis: function (idx) {
    var r = this.soll.rows.filter(function (x) { return x.idx === idx; })[0];
    return r ? r.bis : null;
  },
  planText: function (p) {
    if (!p) return { t: '', c: DS.COL.hell };
    var v = p.verzug, t, c;
    if (Math.abs(v) < 5) { t = '✓ im Zeitplan'; c = DS.COL.hgruen; }
    else if (v > 0) { t = '⚠ ' + v + ' Min. Verzug'; c = v > 30 ? DS.COL.rot : DS.COL.orange; }
    else { t = '▲ ' + (-v) + ' Min. Vorlauf'; c = DS.COL.hgruen; }
    var puffer = p.feierabend - p.ende;
    var rest = ' · fertig ' + DS.uhr(p.ende) + (puffer >= 0 ? ' · Feierabend ' + DS.uhr(p.feierabend) : ' · ' + Math.round(-puffer) + ' Min. Überstd.');
    if (puffer < 0 && c === DS.COL.hgruen) c = DS.COL.orange;
    return { t: t + rest, c: c, kurz: t };
  },
  // Qualitaet ohne Zufall (Pech beim Take, Drohnenflug): Crew, Ereignis-Folgen, Huerden, Regen, Stimmung
  qualVorher: function (sz, mitToast) {
    var st = this.st, cw = this.cw, self = this;
    var basis = (cw.staerke.regie + cw.staerke.kamera + (cw.staerke[sz.skill] || 1)) / 3;
    var ROLLE = DS.HERAUS_ROLLE, extraQ = 0; // inkl. Tiere -> Runner
    (sz.h || []).forEach(function (h) { var r = ROLLE[h]; if (!r) return; var w = cw.staerke[r] || 1;
      if (w >= 5) extraQ += 1; /* nur ein ★5-Profi holt aus der Huerde die Extra-Klappe; ★3-4 meistern sie ohne Bonus */ else if (w <= 2) { extraQ -= 1; if (mitToast) DS.toast(self, DS.HERAUS[h].icon + ' ' + { stunt: 'Stunt verwackelt', statisten: 'Statisten stehen planlos rum', green: 'Greenscreen fleckig ausgeleuchtet', leise: 'Ton rauscht', tiere: 'Die Tiere machen, was sie wollen' }[h], DS.COL.orange); } });
    var q = DS.clamp(Math.round(basis + st.qualMod + cw.qual * 0.4) + extraQ, 1, 5); // +Qualitaet hebt ★4 nicht mehr allein auf 5★
    if (sz.aussen && st.regnet && !st.regenEvent) q = Math.max(1, q - 1);
    return q;
  },
  // Wirkung einer fertigen Szene auf den Kunden: ★3 neutral (hoehere Stufen erwarten mehr), ★5 mit ★5 in der Schluesselrolle = Meisterleistung
  kundeAusQual: function (q, sz) {
    return Math.round((q - 3 - (DS.KUNDEN_ERWARTUNG[DS.kundeStufe(this.kunde)] || 0)) * 3) + (q === 5 ? ((this.cw.staerke[sz.skill] || 0) >= 5 ? 4 : 2) : 0);
  },
  qualPrognose: function (sz) { var q = this.qualVorher(sz, false); if (this.st.stimm < 40 && q > 1) q -= 1; return q; },
  zeigeQual: function () {
    var qt = this.qualTexte; if (!qt) return;
    var st = this.st, sz = st.item, self = this;
    if (sz && !st.fertig[sz.id]) {
      var q = this.qualPrognose(sz), alt = this._qualAlt;
      qt.voll.setText('★★★★★'.slice(0, q)); qt.leer.setText('★★★★★'.slice(q)); qt.leer.x = qt.voll.x + (q ? qt.voll.width + 1 : 0);
      var dk = this.kundeAusQual(q, sz); // so viel bringt die Szene dem Kunden
      qt.ohne.setText('→ ♛' + (dk > 0 ? '+' : '') + dk); qt.ohne.setTint(dk > 0 ? DS.COL.hgruen : (dk < 0 ? DS.COL.orange : DS.COL.hell));
      if (alt && alt.id === sz.id && alt.q !== q) { // Aenderung durch Ereignis, Regen, Stimmung: kurz rot/gruen
        qt.voll.setTint(q < alt.q ? DS.COL.rot : DS.COL.hgruen);
        if (this._qualBlink) this._qualBlink.remove();
        this._qualBlink = this.time.delayedCall(1500, function () { self._qualBlink = null; if (self.qualTexte) self.qualTexte.voll.setTint(DS.COL.gelb); });
      } else if (!this._qualBlink) qt.voll.setTint(DS.COL.gelb);
      this._qualAlt = { id: sz.id, q: q };
    } else { qt.voll.setText(''); qt.leer.setText(''); var off = st.qualOffen || 0;
      qt.ohne.setText(off ? 'nächste ★' + (off > 0 ? '+' : '') + off : '–'); qt.ohne.setTint(off ? (off < 0 ? DS.COL.orange : DS.COL.hgruen) : DS.COL.grau); }
  },
  zeigeZeiten: function (p) {
    if (!p || !this.zeitTexte) return;
    var zt = this.zeitTexte, st = this.st, puffer = Math.round(p.feierabend - p.ende);
    function hm(m) { m = Math.max(0, Math.round(m)); return Math.floor(m / 60) + ':' + ('0' + (m % 60)).slice(-2); }
    zt.fa.v.setText(DS.uhr(p.feierabend)); zt.fa.v.setTint(DS.COL.text);
    zt.fe.v.setText(DS.uhr(p.ende)); zt.fe.v.setTint(puffer >= 0 ? DS.COL.hgruen : DS.COL.orange);
    if (puffer >= 0) { zt.pu.l.setText('Puffer'); zt.pu.v.setText(hm(puffer) + ' Std. ✓'); zt.pu.v.setTint(puffer < 30 ? DS.COL.gelb : DS.COL.hgruen); }
    else { zt.pu.l.setText('Überstd.'); zt.pu.v.setText('ca. ' + hm(-puffer) + ' ⚠'); zt.pu.v.setTint(-puffer > 60 ? DS.COL.rot : DS.COL.orange); }
    var pa = p.pause, pt, pc = DS.COL.text;
    if (pa.jetzt) { pt = 'läuft'; pc = DS.COL.hblau; }
    else if (pa.fertig) { pt = 'erledigt ✓'; pc = DS.COL.hgruen; }
    else if (pa.von == null) { pt = 'fehlt! ⚠'; pc = DS.COL.rot; }
    else if (pa.von > pa.spaet) { pt = DS.uhr(pa.von) + ' ⚠'; pc = DS.COL.orange; }
    else { pt = DS.uhr(pa.von) + (pa.von - st.clock < 60 ? ' (' + Math.max(0, Math.round(pa.von - st.clock)) + "')" : ''); pc = DS.COL.text; }
    zt.ps.v.setText(pa.fertig || pa.jetzt ? '–' : DS.uhr(pa.spaet)); zt.ps.v.setTint(DS.COL.hell);
    zt.pa.v.setText(pt); zt.pa.v.setTint(pc);
    this.zeigeQual();
    this.zeitKlein.setText((puffer >= 0 ? 'Puffer ' + hm(puffer) : 'Überstd. ' + hm(-puffer)) + ' ▼');
    this.zeitKlein.setTint(puffer >= 0 ? DS.COL.hgruen : DS.COL.orange);
    // Mini-Zeitleiste: Beginn bis 21 Uhr
    var g = this.zeitLeiste, x0 = 357, w = 116, y = 86, a = this.plan.start, b = DS.ABBRUCH || 21 * 60;
    function X(t) { return x0 + Math.round(DS.clamp((t - a) / (b - a), 0, 1) * w); }
    g.clear();
    DS.rrect(g, x0 - 1, y - 1, w + 2, 8, 0x0d0e18, 1, 1);
    g.fillStyle(0x3b5dc9, 1); g.fillRect(x0, y, X(st.clock) - x0, 6);
    g.fillStyle(puffer >= 0 ? 0x38b764 : 0xef7d57, 0.75); g.fillRect(X(st.clock), y + 1, Math.max(0, X(p.ende) - X(st.clock)), 4);
    if (pa.von != null && !pa.fertig && !pa.jetzt) { g.fillStyle(0xffcd75, 1); g.fillRect(X(pa.von), y, Math.max(2, X(pa.von + DS.PAUSE_DAUER) - X(pa.von)), 6); }
    g.fillStyle(0xb13e53, 1); g.fillRect(X(p.feierabend), y - 2, 1, 10);
    g.fillStyle(0xffffff, 1); g.fillRect(X(st.clock), y - 2, 1, 10);
  },
  aktualisiereHud: function () {
    var st = this.st, rest = DS.honorar(this.kunde) - this.cw.gagen * this.tage + (this.plan.kostenBisher || 0) + st.kosten;
    this.hUhr.setText('⏰' + DS.uhr(st.clock));
    this.hGeld.setText(DS.euro(rest));
    this.hGeld.setTint(rest < 0 ? DS.COL.rot : DS.COL.hgruen);
    this.hStimm.set(st.stimm / 100, st.stimm < 30 ? DS.COL.orange : DS.COL.rot);
    this.hKunde.set(st.kunde / 100);
    var ueber = this.arbeitMin() > DS.ARBEITSZEIT;
    this.hWetter.setText(ueber ? '⚠ Überstd.' : (st.regnet ? '☂ Regen' : ''));
    this.hWetter.setTint(ueber ? DS.COL.orange : DS.COL.hblau);
    // Fortschritt
    var info = '', v = 0;
    var gesamt = this.kunde.szenen.length, fertig = Object.keys(st.fertig).length;
    if (st.blocked > 0) info = '⚠ Problem: noch ' + Math.ceil(st.blocked) + ' Min.';
    else if (st.phase === 'szene') { v = st.progress / st.need; info = 'Dreh läuft ' + Math.floor(v * 100) + ' %'; }
    else if (st.phase === 'umbau') { v = 1 - st.timer / st.timerMax; info = 'Umbau: noch ' + Math.ceil(st.timer) + ' Min.'; }
    else if (st.phase === 'warten') info = 'Warten auf ' + (st.warteGrund || 'Zeitfenster') + ': noch ' + Math.ceil(st.timer) + ' Min.';
    else if (st.phase === 'aufbau') info = 'Aufbau: noch ' + Math.ceil(st.timer) + ' Min.';
    else if (st.phase === 'pause') info = 'Pause: noch ' + Math.ceil(st.timer) + ' Min.';
    this.hInfo.setText(info);
    this.hInfo.setTint(st.blocked > 0 ? DS.COL.orange : DS.COL.hell);
    this.hBar.set(st.phase === 'szene' || st.phase === 'umbau' ? v : 0);
    this.prog = this.prognose();
    var pt = this.planText(this.prog);
    // Vorlauf/Verzug ist nur gut, wenn dadurch nichts verpasst wird (Star, Licht, Regen, Pause)
    var nWarn = this.prog && this.prog.rows ? this.prog.rows.concat(this.prog.aktuell ? [this.prog.aktuell] : []).filter(function (r) { return r.warn.length; }).length : 0;
    this.hPlan.setText((pt.kurz || '') + (nWarn && pt.kurz ? ' · ⚠ ' + nWarn + ' in Dispo' : '')); this.hPlan.setTint(nWarn ? DS.COL.orange : pt.c);
    this.zeigeZeiten(this.prog);
    this.zeigeDispo(this.prog);
    // Punkte fuer Szenen
    // Szenen in Dispo-Reihenfolge: gruen = im Kasten, gelb (blinkt) = laeuft, grau = kommt noch, Strich = Pause
    var g = this.hDots; g.clear();
    var px = 346, blinkS = Math.floor(this.time.now / 350) % 2 === 0;
    this.plan.reihe.forEach(function (id) {
      if (id === 'pause') { g.fillStyle(st.pauseDone ? DS.COL.hblau : 0x3a4060, 1); g.fillRect(px, 247, 3, 8); px += 6; return; }
      var laeuft = st.item && st.item.id === id && !st.fertig[id];
      g.fillStyle(0x0d0e18, 1); g.fillRect(px - 1, 246, 10, 10);
      g.fillStyle(st.fertig[id] ? DS.COL.hgruen : (laeuft ? (blinkS ? DS.COL.gelb : DS.COL.orange) : 0x566c86), 1);
      g.fillRect(px, 247, 8, 8);
      if (st.fertig[id]) { g.fillStyle(0x1d5530, 1); g.fillRect(px + 2, 251, 1, 1); g.fillRect(px + 3, 252, 1, 1); g.fillRect(px + 4, 251, 1, 1); g.fillRect(px + 5, 250, 1, 1); }
      px += 11;
    });
    // Hinweisbalken
    if (this.bubbles.length && !this.dialog) {
      var b0 = this.bubbles[0], restMin = Math.max(0, Math.ceil(40 - (st.clock - b0.seit)));
      var blink = Math.floor(this.time.now / 400) % 2 === 0;
      this.hBanner.setVisible(true);
      var hb = this.hBanner.bg; hb.clear(); hb.fillStyle(0x000000, 0.35); hb.fillRect(0, 13, 480, 1);
      DS.verlauf(hb, 0, 0, 480, 13, DS.hell(blink ? DS.COL.gelb : DS.COL.orange, 0.2), DS.hell(blink ? DS.COL.gelb : DS.COL.orange, -0.1));
      hb.fillStyle(0xffffff, 0.35); hb.fillRect(0, 0, 480, 1);
      var mehr = this.bubbles.length > 1 ? ' (+' + (this.bubbles.length - 1) + ' weitere)' : '';
      this.hBanner.t.setText('! ' + b0.ev.titel + ' – hier oder Sprechblase antippen' + mehr + ' · noch ' + restMin + ' Min.');
    } else this.hBanner.setVisible(false);
  },

  // ---------- Menue und Speichern ----------
  oeffneMenue: function () {
    if (this.dialog || this.st.phase === 'ende') return;
    if (this._introKarte && this._introKarte.active) this._introKarte.setVisible(false); // Startkarte darf das Menue nicht verdecken
    var self = this, D = 1000, objs = [];
    this.dialog = objs;
    function L(o) { objs.push(o); return o; }
    L(this.add.rectangle(0, 0, 480, 270, 0x000000, 0.6).setOrigin(0, 0).setDepth(D).setInteractive());
    // Zurueck zur Dispo geht den ganzen Tag; ist schon gedreht worden, beginnt der Tag von vorn
    var begonnen = Object.keys(this.st.qual || {}).length > 0 || this.st.phase === 'szene', zurueck = true;
    L(DS.panel(this, 150, 46, 180, 172, { depth: D }));
    L(DS.txt(this, 240, 54, 'Pause – Menü', { align: 'center', color: DS.COL.gelb, depth: D + 1 }));
    L(DS.txt(this, 240, 66, 'Spielstand ' + DS.platz, { align: 'center', color: DS.COL.hell, depth: D + 1 }));
    L(DS.button(this, 165, 80, 150, 20, 'Weiterspielen ▶', function () { self.schliesseDialog(); }, { color: DS.COL.gruen, depth: D + 1 }));
    var bz = L(DS.button(this, 165, 106, 150, 20, '◀ Zurück zur Dispo', function () {
      if (!zurueck) return;
      DS.save.plan = self.plan; DS.save.dreh = null; self.plan.schritt = 3; DS.speichern();
      DS.wechsel(self, 'Plan');
    }, { color: DS.COL.orange, depth: D + 1 }));
    if (!zurueck) bz.setEnabled(false);
    L(DS.button(this, 165, 132, 150, 20, 'Speichern', function () {
      var ok = self.sichern(); self.schliesseDialog(); DS.toast(self, ok ? 'Gespeichert ✓ (Spielstand ' + DS.platz + ')' : 'Speichern nicht möglich!', DS.COL.hgruen);
    }, { color: DS.COL.blau, depth: D + 1 }));
    L(DS.button(this, 165, 158, 150, 20, 'Speichern & zum Titel', function () { self.sichern(); DS.wechsel(self, 'Titel'); }, { color: DS.COL.panel2, depth: D + 1 }));
    L(DS.txt(this, 240, 186, begonnen ? 'Zurück: Der Drehtag beginnt' : 'Autospeichern alle', { align: 'center', color: DS.COL.grau, depth: D + 1 }));
    L(DS.txt(this, 240, 196, begonnen ? 'dann von vorn.' : '30 Spielminuten.', { align: 'center', color: DS.COL.grau, depth: D + 1 }));
  },
  schnappschuss: function () {
    var st = this.st, o = {};
    for (var k in st) o[k] = st[k];
    o.item = st.item ? st.item.id : null;
    var leute = {};
    for (var id in this.leute) { var p = this.leute[id]; if (!p.temp) leute[id] = { gx: p.gx, gy: p.gy, weg: !!p.weg }; }
    return {
      st: JSON.parse(JSON.stringify(o)),
      queue: this.queue.map(function (q) { return { id: q.ev.id, at: q.at, tries: q.tries }; }),
      blasen: this.bubbles.map(function (b) { return { id: b.ev.id, seit: b.seit }; }),
      reserve: (this.reserve || []).map(function (e) { return e.id; }),
      leute: leute
    };
  },
  sichern: function () {
    if (DS.TEST || this.st.phase === 'ende') return false;
    DS.save.plan = this.plan;
    DS.save.dreh = this.schnappschuss();
    return DS.speichern();
  },
  wiederherstellen: function (w) {
    var self = this, st = w.st;
    st.item = st.item ? DS.szeneById(this.kunde, st.item) : null;
    this.st = st;
    this.queue = w.queue.map(function (q) { return { ev: DS.eventById(q.id), at: q.at, tries: q.tries }; }).filter(function (q) { return q.ev; });
    for (var id in w.leute) {
      var p = this.leute[id], d = w.leute[id]; if (!p) continue;
      p.gx = d.gx; p.gy = d.gy; p.pfad = []; this.platziere(p);
      if (d.weg) { p.weg = true; p.spr.setVisible(false); }
    }
    if (st.regnet) { this.regenFx.emitting = true; this.regenTint.fillAlpha = 0.18; }
    if (st.item && (st.phase === 'szene' || st.phase === 'umbau' || st.phase === 'warten')) this.stelleAuf(st.zone);
    if (st.phase === 'pause') this.geheZuPause();
    this.laedt = true;
    w.blasen.forEach(function (b) { var ev = DS.eventById(b.id); if (ev) { self.zeigeBlase(ev); self.bubbles[self.bubbles.length - 1].seit = b.seit; } });
    this.laedt = false;
    if (w.reserve) this.reserve = w.reserve.map(DS.eventById).filter(Boolean);
    this.status('Weiter gehts! ' + (st.item ? st.item.titel : ''));
    DS.toast(this, 'Spielstand geladen – ' + DS.uhr(st.clock) + ' Uhr', DS.COL.hgruen);
  },

  // ---------- Ereignisse ----------
  // Ereignisse fuer den Tag auswaehlen: zufaellig, aber lange nicht gesehene zuerst
  planeEvents: function () {
    var cw = this.cw, verlauf = DS.save.evVerlauf || [];
    function zuletzt(id) { var i = verlauf.lastIndexOf(id); return i < 0 ? -1 : i; } // -1 = noch nie gesehen
    function frischeZuerst(liste) {
      DS.shuffle(liste);
      // nie gesehene zuerst, dann die am laengsten nicht gesehenen; etwas Zufall gegen feste Reihenfolge
      return liste.map(function (e) { return { e: e, w: zuletzt(e.id) + Math.random() * 6 }; })
        .sort(function (a, b) { return a.w - b.w; }).map(function (x) { return x.e; });
    }
    var kid = this.kunde.id, art = this.kunde.stufe || 'imagefilm';
    // nur Ereignisse, die zu diesem Kunden und dieser Art Dreh passen
    var pool = DS.EVENTS.filter(function (e) {
      var weg = (DS.hat('akkus') && (e.id === 'akku' || e.id === 'karte')) || (DS.hat('sprinter') && (e.id === 'abschlepp' || e.id === 'parkplatz'));
      return !weg && !e.diva && (!e.eso || cw.eso) && (!e.kunde || e.kunde.indexOf(kid) >= 0) && (!e.art || e.art.indexOf(art) >= 0) && !(e.drinnen && DS.DRAUSSEN && DS.DRAUSSEN[kid]);
    });
    var real = frischeZuerst(pool.filter(function (e) { return e.typ === 'real'; }));
    var sk = frischeZuerst(pool.filter(function (e) { return e.typ === 'skurril'; }));
    var n = 9 + Math.floor(Math.random() * 3) + Math.floor(DS.kundeStufe(this.kunde) * 0.8);
    if (DS.kundeStufe(this.kunde) === 0 && DS.save && DS.save.auftraege > 0) n += 1; // erste Stufe nach dem Lern-Auftrag etwas fordernder
    n = Math.round(n * (DS.schnellMod().ereignisse || 1)); // Sonder-Szenario
    var nReal = Math.floor(n / 2) - 1 + Math.floor(Math.random() * 3); // mal mehr echte, mal mehr skurrile
    var wahl = real.slice(0, nReal).concat(sk.slice(0, n - nReal));
    // Reserve, falls ein Ereignis wegen des Drehorts nicht passt
    this.reserve = real.slice(nReal, nReal + 4).concat(sk.slice(n - nReal, n - nReal + 4));
    DS.shuffle(wahl);
    var est = DS.planSchaetzung(this.plan, this.kunde).ende;
    var von = this.plan.start + 40, bis = Math.max(von + 300, est - 10);
    var schritt = (bis - von) / wahl.length;
    this.queue = wahl.map(function (e, i) { return { ev: e, at: Math.round(von + schritt * i + Math.random() * schritt * 0.8), tries: 0 }; });
    // Stars mit Allueren: pro ★5-Person ein Diva-Ereignis (hoechstens zwei)
    var divaEv = frischeZuerst(DS.EVENTS.filter(function (e) { return e.diva; }));
    for (var dv = 0; dv < Math.min(2, (cw.divas || []).length) && dv < divaEv.length; dv++) this.queue.push({ ev: divaEv[dv], at: Math.round(von + Math.random() * (bis - von)), tries: 0 });
    // Ereignisse mit Zeitregel gleich in ihr Fenster legen, statt sie spaeter zu verwerfen
    var start = this.plan.start;
    this.queue.forEach(function (q) {
      var e = q.ev, lo = von, hi = bis;
      if (e.frueh != null) { lo = start + 15; hi = start + e.frueh - 5; }
      if (e.seit != null) lo = Math.max(lo, start + e.seit);
      if (e.zeitVon != null) lo = Math.max(lo, e.zeitVon);
      if (e.zeitBis != null) hi = Math.min(hi, e.zeitBis - 5);
      if (q.at < lo || q.at > hi) q.at = hi > lo ? Math.round(lo + Math.random() * (hi - lo)) : lo;
    });
    this.queue.sort(function (a, b) { return a.at - b.at; });
  },
  merkeEvent: function (id) {
    var v = DS.save.evVerlauf || (DS.save.evVerlauf = []);
    v.push(id);
    if (v.length > 400) v.splice(0, v.length - 400); // langes Gedaechtnis gegen Wiederholungen
  },
  pruefeEvents: function () {
    var st = this.st;
    if (this.bubbles.length >= 2) return;
    for (var i = 0; i < this.queue.length; i++) {
      var q = this.queue[i];
      if (st.clock < q.at) continue;
      var start = this.plan.start, kd = this.kunde;
      var szeneOffen = function (teil) { var sz = kd.szenen.filter(function (x) { return x.titel.indexOf(teil) >= 0; })[0]; return !sz || !st.fertig[sz.id]; };
      // Ort und Tageszeit muessen passen (z. B. „Pause faellig“ nur vor der Pause, „nach der Mittagspause“ nur danach)
      var passt = function (e) {
        if (e.zone && !(st.item && st.item.zone === e.zone)) return false;
        if (e.vorPause && (st.pauseDone || st.phase === 'pause' || st.clock - st.arbeitSeit < 240)) return false;
        if (e.nachPause && !st.pauseDone) return false;
        if (e.zeitVon != null && st.clock < e.zeitVon) return false; // feste Uhrzeit im Text (z. B. Mittagslaeuten)
        if (e.zeitBis != null && st.clock > e.zeitBis) return false;
        if (e.seit != null && st.clock - start < e.seit) return false;
        if (e.frueh != null && st.clock - start > e.frueh) return false; // nur kurz nach Drehbeginn (Anreise, Aufbau) // „seit Stunden“: erst nach so vielen Minuten Drehtag
        if (e.offen && !szeneOffen(e.offen)) return false; // nur solange diese Szene noch nicht gedreht ist
        return true;
      };
      var zoneOk = passt(q.ev);
      if (!zoneOk) {
        q.tries++; q.at += 15;
        if (q.tries > 3) {
          var ersatz = (this.reserve || []).filter(passt)[0];
          if (ersatz) { this.reserve.splice(this.reserve.indexOf(ersatz), 1); q.ev = ersatz; q.tries = 0; }
          else { this.queue.splice(i, 1); i--; }
        }
        continue;
      }
      this.queue.splice(i, 1);
      this.zeigeBlase(q.ev);
      return;
    }
  },
  // Ereignis an den Auftrag anpassen: Geld waechst mit der Auftragsgroesse, Ignorieren und Fehlschlaege treffen haerter,
  // Diva-Ereignisse bekommen den Namen der gebuchten Person
  skaliere: function (ev) {
    if (!ev || ev._skaliert) return ev;
    var f = DS.evFaktor(this.kunde), cw = this.cw, plan = this.plan;
    var x = JSON.parse(JSON.stringify(ev)); x._skaliert = true;
    function geld(o) { if (o && o.geld) o.geld = Math.round(o.geld * f / 10) * 10; }
    function hart(o, m) { if (!o) return; ['stimm', 'kunde', 'zeit'].forEach(function (k) { if (k === 'zeit' ? o[k] > 0 : o[k] < 0) o[k] = Math.round(o[k] * m); }); if (o.geld < 0) o.geld = Math.round(o.geld * m / 10) * 10; }
    // Zeit kostet mehr: jede Minute in Optionen und Folgen x1,35 (Fehlschlag und Ignorieren zusaetzlich haerter)
    function zeit(o) { if (o && o.zeit > 0) o.zeit = Math.round(o.zeit * DS.EV_ZEIT); }
    (x.opt || []).forEach(function (o) { geld(o); zeit(o); if (o.risiko) { geld(o.risiko.gut); geld(o.risiko.schlecht); zeit(o.risiko.gut); zeit(o.risiko.schlecht); hart(o.risiko.schlecht, 1.4); } });
    geld(x.ignor); zeit(x.ignor); hart(x.ignor, 1.5);
    if (x.diva) {
      var rollen = (cw.divas || []), r = rollen.length ? rollen[(x.id.length + (plan.kunde || 0)) % rollen.length] : 'regie';
      var c = DS.crewById(r, plan.crew[r]), name = c ? c.name : 'Der Star';
      var ers = function (t) { return t ? t.replace(/\{name\}/g, name) : t; };
      x.an = r; x.titel = ers(x.titel); x.text = ers(x.text);
      (x.opt || []).forEach(function (o) { o.t = ers(o.t); o.info = ers(o.info); if (o.risiko) { o.risiko.gut.info = ers(o.risiko.gut.info); o.risiko.schlecht.info = ers(o.risiko.schlecht.info); } });
      if (x.ignor) x.ignor.info = ers(x.ignor.info);
    }
    return x;
  },
  zeigeBlase: function (ev) {
    ev = this.skaliere(ev);
    var self = this, an = ev.an;
    // Zusaetzliche Figur auftauchen lassen
    if (ev.spawn) {
      var ziel = this.leute.darst, sx = DS.clamp(ziel.gx + 1.0, 0.3, 11.5), sy = DS.clamp(ziel.gy + 0.8, 0.3, 10.5);
      var key = ev.spawn === 'gans' ? 'gans' : 'p_' + ev.spawn;
      var p = this.neuePerson('spawn_' + ev.id, ev.spawn === 'gans' ? 'regie' : ev.spawn, 8.5, 5.5, ev.titel);
      if (ev.spawn === 'gans') { p.spr.setTexture('gans', 0); p.gans = true; }
      p.temp = true;
      this.geheZu(p.id, sx, sy);
      this.spawns.push(p.id);
      an = p.id;
    }
    if (an === 'chef' && (!this.st.chefDa)) an = 'kunde';
    if (an === 'kunde' && this.leute.kunde.weg) an = 'runner';
    var o = this.leute[an] || this.leute.runner;
    if (o.blase) o = this.leute.runner.blase ? this.leute.regie : this.leute.runner;
    var b = this.add.sprite(o.spr.x, o.spr.y - 26, 'blase', ev.typ === 'skurril' ? 1 : 0).setDepth(900);
    b.basisY = o.spr.y - 26;
    b.setInteractive(new Phaser.Geom.Rectangle(-6, -6, 30, 28), Phaser.Geom.Rectangle.Contains);
    b.ev = ev; b.person = o; b.seit = this.st.clock;
    if (!this.laedt) this.merkeEvent(ev.id);
    o.blase = b;
    b.on('pointerup', function () { self.oeffneDialog(b); });
    this.bubbles.push(b);
    DS.sfx('pop');
    this.tweens.add({ targets: b, scale: { from: 0.2, to: 1 }, duration: 200, ease: 'Back.out' });
    b.label = DS.txt(this, b.x, b.y - 16, 'tippen!', { align: 'center', color: DS.COL.gelb, shadow: true, depth: 901 });
    if (DS.TEST) this.time.delayedCall(50, function () { if (b.active && !self.dialog) self.oeffneDialog(b); });
    else if (!DS.save.tippGesehen) this.time.delayedCall(400, function () { if (b.active && !self.dialog) self.erklaereBlase(b); });
  },
  erklaereBlase: function (b) {
    var self = this, D = 1000, objs = [];
    this.dialog = objs;
    function L(o) { objs.push(o); return o; }
    L(this.add.rectangle(0, 0, 480, 270, 0x000000, 0.35).setOrigin(0, 0).setDepth(D).setInteractive());
    var ring = L(this.add.circle(b.x, b.y, 16).setStrokeStyle(2, DS.COL.gelb).setDepth(D + 1));
    this.tweens.add({ targets: ring, scale: 1.4, alpha: 0.3, yoyo: true, repeat: -1, duration: 400 });
    var py = b.y < 135 ? 140 : 30;
    L(DS.panel(this, 90, py, 300, 82, { depth: D + 1 }));
    L(DS.txt(this, 100, py + 7, 'Ein Problem am Set! Probleme erscheinen als Sprechblase ! über einer Person. Tippe die Blase (oder den gelben Balken oben) an, um zu entscheiden. Wartest du zu lange, regelt es sich von selbst – meistens schlecht.', { maxWidth: 280, color: DS.COL.text, depth: D + 2 }));
    L(DS.button(this, 290, py + 60, 90, 16, 'Verstanden', function () {
      DS.save.tippGesehen = true; DS.speichern(); self.schliesseDialog(); if (b.active) self.oeffneDialog(b);
    }, { color: DS.COL.gruen, depth: D + 2 }));
  },
  entferneBlase: function (b) {
    var i = this.bubbles.indexOf(b); if (i >= 0) this.bubbles.splice(i, 1);
    if (b.label) b.label.destroy();
    if (b.person && b.person.blase === b) b.person.blase = null;
    b.destroy();
    var ev = b.ev, self = this;
    if (ev.spawn) {
      var id = 'spawn_' + ev.id, o = this.leute[id];
      if (o) { this.geheZu(id, 8.5, 5.5); o.pfad.push([11.6, 5.5]); o.weg = true; }
    }
  },
  pruefeBlasen: function () {
    for (var i = this.bubbles.length - 1; i >= 0; i--) {
      var b = this.bubbles[i];
      if (this.st.clock - b.seit > 40) {
        var info = this.wende(b.ev.ignor || {}, null);
        this.st.log.push({ t: this.st.clock, titel: b.ev.titel, wahl: 'ignoriert', info: b.ev.ignor && b.ev.ignor.info });
        DS.toast(this, 'Ignoriert: ' + b.ev.titel + ' (' + info + ')', DS.COL.orange);
        DS.sfx('schlecht');
        this.entferneBlase(b);
      }
    }
  },

  effZeit: function (o) {
    var z = o.zeit || 0;
    if (o.skill && z > 0) z = Math.max(0, Math.round(z * (1.4 - 0.2 * (this.cw.staerke[o.skill] || 1))));
    if (z > 0 && DS.hat('funk')) z = Math.round(z * DS.ausWert('funk', [1, 0.92, 0.85]));
    return z;
  },
  wende: function (e, opt) {
    var st = this.st, teile = [];
    var zeit = opt ? this.effZeit(Object.assign({}, e, { skill: opt.skill })) : (e.zeit || 0);
    if (e.geld) { st.kosten += e.geld; st.posten = st.posten || DS.leerePosten(); st.posten.ereignisse += e.geld; teile.push((e.geld > 0 ? '+' : '') + DS.euro(e.geld)); }
    if (zeit) { st.blocked += zeit; teile.push('+' + zeit + ' Min.'); }
    if (e.spar) { this.spareZeit(e.spar); teile.push('–' + e.spar + ' Min.'); }
    if (e.stimm) { st.stimm = DS.clamp(st.stimm + e.stimm, 0, 100); teile.push('♥' + (e.stimm > 0 ? '+' : '') + e.stimm); }
    function vz(n) { return n > 0 ? '+' + n : (n < 0 ? String(n) : '±0'); }
    if (e.kunde) { st.kunde = DS.clamp(st.kunde + e.kunde, 0, 100); teile.push('♛' + vz(e.kunde)); }
    if (e.qual) { if (st.item) st.qualMod += e.qual; else st.qualOffen = (st.qualOffen || 0) + e.qual; /* in Pause/Wartezeit: zaehlt fuer die naechste Szene */
      teile.push((st.item ? 'Szene ★' : 'nächste Szene ★') + vz(e.qual));
      this.zeigeQual(); }
    if (e.pause) { st.pauseDone = true; st.arbeitSeit = st.clock + zeit; st.pausenMin += zeit; this.geheZuPause(); }
    return teile.length ? teile.join('  ') : 'keine Folgen';
  },
  // Kreative Abkuerzung: laufende Arbeit wird um n Minuten kuerzer
  spareZeit: function (n) {
    var st = this.st, rest = n;
    if (st.blocked > 0) { var b = Math.min(st.blocked, rest); st.blocked -= b; rest -= b; }
    if (rest > 0) {
      if (st.phase === 'szene' && st.item) st.progress = Math.min(st.need - 0.5, st.progress + rest * DS.szeneTempo(st.item, this.cw, st.stimm));
      else if (st.phase === 'umbau' || st.phase === 'aufbau') st.timer = Math.max(0.5, st.timer - rest);
      else st.gutschrift = (st.gutschrift || 0) + rest;
    }
    st.gespart = (st.gespart || 0) + n;
  },
  geheZuPause: function () {
    var self = this;
    var pp = DS.plaetze(this.kunde.id).pause;
    DS.ROLLEN.forEach(function (r, i) { var q = pp[i % pp.length]; self.geheZu(r.id, q[0], q[1]); });
  },

  oeffneDialog: function (b) {
    if (this.dialog) return;
    var self = this, ev = b.ev, D = 1000, objs = [];
    this.dialog = objs;
    function L(o) { objs.push(o); return o; }
    L(this.add.rectangle(0, 0, 480, 270, 0x000000, 0.55).setOrigin(0, 0).setDepth(D).setInteractive());
    var x = 40, w = 400;
    var probe = DS.txt(this, 0, 0, ev.text, { maxWidth: w - 16 });
    var th = probe.getTextBounds().local.height; probe.destroy();
    var pt = this.planText(this.prognose());
    var restGeld = DS.honorar(this.kunde) - this.cw.gagen * this.tage + (this.plan.kostenBisher || 0) + this.st.kosten;
    var lageTxt = 'Lage: ' + (pt.kurz || '') + ' · Budget ' + DS.euro(restGeld).replace(' ', '');
    var probe2 = DS.txt(this, 0, 0, lageTxt, { maxWidth: w - 16 });
    var lh = probe2.getTextBounds().local.height; probe2.destroy();
    var h = 22 + th + 6 + lh + 10 + ev.opt.length * 28 + 18;
    var y = Math.max(22, Math.round(135 - h / 2));
    L(DS.panel(this, x, y, w, h, { depth: D, rand: ev.typ === 'skurril' ? DS.COL.lila : DS.COL.rand }));
    L(DS.panel(this, x, y, w, 16, { depth: D, fill: ev.typ === 'skurril' ? 0x5d275d : 0x29366f }));
    L(DS.txt(this, x + 6, y + 4, (ev.typ === 'skurril' ? '!? ' : '⚠ ') + ev.titel, { color: DS.COL.gelb, depth: D + 1 }));
    L(DS.txt(this, x + w - 6, y + 4, DS.uhr(this.st.clock), { align: 'right', color: DS.COL.hell, depth: D + 1 }));
    L(DS.txt(this, x + 8, y + 22, ev.text, { maxWidth: w - 16, color: DS.COL.text, depth: D + 1 }));
    L(DS.txt(this, x + 8, y + 22 + th + 6, lageTxt, { maxWidth: w - 16, color: pt.c, depth: D + 1 }));
    var oy = y + 22 + th + 6 + lh + 8;
    ev.opt.forEach(function (o, i) {
      var z = self.effZeit(o);
      var kosten = [];
      if (o.geld) kosten.push(DS.euro(o.geld));
      if (z) kosten.push(z + ' Min.');
      if (o.spar) kosten.push('spart ' + o.spar + ' Min.');
      if (o.geld > 0) kosten[0] = '+' + DS.euro(o.geld);
      if (o.risiko) kosten.push('Risiko!');
      var by = oy + i * 28;
      L(DS.button(self, x + 8, by, w - 16, 25, '', function () { self.waehle(b, o); }, { color: DS.COL.panel2, depth: D + 1 }));
      L(DS.txt(self, x + 14, by + 3, (i + 1) + '. ' + o.t, { color: DS.COL.text, depth: D + 2 }));
      var hint = kosten.join(' · ');
      if (o.skill) hint += (hint ? ' · ' : '') + DS.ROLLEN.filter(function (r) { return r.id === o.skill; })[0].name + ' ' + '★★★★★'.slice(0, self.cw.staerke[o.skill]);
      L(DS.txt(self, x + 20, by + 13, hint || 'kostet nichts. Vermutlich.', { color: DS.COL.hell, depth: D + 2 }));
    });
    L(DS.txt(this, x + 8, y + h - 13, 'Ohne Entscheidung regelt sich das von selbst. Meistens schlecht.', { color: DS.COL.grau, depth: D + 1 }));
    this.tut('ereignis', 'Probleme lösen', 'Jede Antwort hat Folgen: ⏰ Zeit (manche sparen Zeit), € Geld, ♥ Stimmung, ♛ Kunde oder ★ Qualität der Szene. „Risiko!“ kann gut oder schlecht ausgehen. Stehen Sterne einer Rolle dabei, hilft eine starke Person in dieser Rolle. Wer zu lange wartet, dem nimmt der Zufall die Entscheidung ab.', { y: 4, h: 96 });
    if (DS.TEST) this.time.delayedCall(30, function () {
      if (self.dialog !== objs) return;
      // Test-Strategien fuer das Balancing: 'geld' loest mit Geld (wenig Zeit), 'zeit' spart Geld (nimmt Zeit in Kauf)
      var w = DS.TEST_WAHL, o = DS.pick(ev.opt), z = function (x) { return (x.zeit || 0) + (x.risiko ? 8 : 0); };
      if (w === 'geld') o = ev.opt.slice().sort(function (a, c) { return z(a) - z(c) || (a.geld || 0) - (c.geld || 0); })[0];
      if (w === 'zeit') o = ev.opt.slice().sort(function (a, c) { return (c.geld || 0) - (a.geld || 0) || z(a) - z(c); })[0];
      if (w === 'klug') { // wie ein guter Spieler: Kunde, Stimmung und Qualitaet zaehlen, Zeit und Geld kosten
        var Gw = DS.gewichte(self.kunde), euroJePunkt = DS.honorar(self.kunde) * 0.005 * Gw.kunde / Math.max(1, Gw.budget), wert = function (x) { return x ? (x.kunde || 0) * 1.5 + (x.stimm || 0) + (x.qual || 0) * 10 - (x.zeit || 0) * 0.4 + (x.spar || 0) * 0.4 + 1.5 * (x.geld || 0) / euroJePunkt : 0; }; // Geld wie die Wertung: 1 Budget-Punkt = 0,5 % Honorar
        var ges = function (x) { return wert(x) + (x.risiko ? x.risiko.p * wert(x.risiko.gut) + (1 - x.risiko.p) * wert(x.risiko.schlecht) : 0); };
        o = ev.opt.slice().sort(function (a, c) { return ges(c) - ges(a); })[0];
      }
      self.waehle(b, o);
    });
  },
  schliesseDialog: function () {
    if (!this.dialog) return;
    this.dialog.forEach(function (o) { o.destroy(); });
    this.dialog = null;
  },
  waehle: function (b, o) {
    var self = this, st = this.st, e = o, extra = '';
    if (o.risiko) {
      var gut = Math.random() < o.risiko.p;
      // Grundkosten der Option plus Ergebnis
      var aus = gut ? o.risiko.gut : o.risiko.schlecht;
      // Grundkosten der Antwort und Ausgang zu einer Wirkung zusammenfassen (z. B. ♛-3 und ♛+10 = ♛+7)
      e = { info: aus.info };
      ['geld', 'zeit', 'spar', 'stimm', 'kunde', 'qual'].forEach(function (k) { var v = (o[k] || 0) + (aus[k] || 0); if (v) e[k] = v; });
      ['pause', 'spawn'].forEach(function (k) { if (aus[k]) e[k] = aus[k]; });
      extra = gut ? '✓ Hat geklappt! ' : '✗ Ging schief. ';
      DS.sfx(gut ? 'gut' : 'schlecht');
    } else DS.sfx('gut');
    var folgen = this.wende(e, o);
    if (b.ev.id === 'chefweg' && o.risiko && gut) st.chefBleibt = true;
    st.log.push({ t: st.clock, titel: b.ev.titel, wahl: o.t, info: e.info });
    this.entferneBlase(b);
    this.schliesseDialog();
    // Ergebnis zeigen
    var D = 1000, objs = [];
    this.dialog = objs;
    function L(x) { objs.push(x); return x; }
    L(this.add.rectangle(0, 0, 480, 270, 0x000000, 0.4).setOrigin(0, 0).setDepth(D).setInteractive());
    L(DS.panel(this, 70, 90, 340, 80, { depth: D }));
    L(DS.txt(this, 80, 98, extra + (e.info || o.info || 'Erledigt.'), { maxWidth: 320, color: DS.COL.text, depth: D + 1 }));
    L(DS.txt(this, 80, 128, 'Folgen: ' + folgen, { maxWidth: 320, color: DS.COL.gelb, depth: D + 1 }));
    L(DS.button(this, 300, 146, 100, 18, 'Weiter ▶', function () { self.schliesseDialog(); }, { color: DS.COL.gruen, depth: D + 1 }));
    if (DS.TEST) this.time.delayedCall(30, function () { if (self.dialog === objs) self.schliesseDialog(); });
  },

  // ---------- Ablauf ----------
  naechstes: function () {
    var st = this.st;
    st.idx++;
    if (st.idx >= this.plan.reihe.length) { this.drehschluss(); return; }
    var id = this.plan.reihe[st.idx];
    if (id === 'pause') {
      if (st.pauseDone) { this.naechstes(); return; } // Pause gab es schon (z. B. per Ereignis): keine zweite
      st.phase = 'pause'; st.timer = DS.PAUSE_DAUER; st.item = null;
      st.ist = st.ist || {}; st.ist.pause = { von: st.clock, bis: st.clock + DS.PAUSE_DAUER };
      st.stimm = DS.clamp(st.stimm + 10, 0, 100); st.pauseDone = true; st.arbeitSeit = st.clock + DS.PAUSE_DAUER;
      this.geheZuPause();
      this.status('Mittagspause. ♥+10');
      DS.toast(this, 'Mittagspause! Die Crew stürmt das Essen.', DS.COL.hgruen);
      return;
    }
    var sz = this.kunde.szenen.filter(function (z) { return z.id === id; })[0];
    st.item = sz; st.qualMod = st.qualOffen || 0; st.qualOffen = 0; // Folgen aus Pause/Wartezeit gehen in diese Szene
    st.phase = 'umbau';
    st.timer = st.timerMax = DS.umbauZeit(st.zone, sz.zone, this.cw);
    st.zone = sz.zone;
    this.stelleAuf(sz.zone);
    this.status('Umbau: ' + DS.zonenName(this.kunde, sz.zone) + ' · ' + sz.titel);
  },
  szeneStart: function () {
    var st = this.st, sz = st.item, self = this;
    st.phase = 'szene'; st.progress = 0; st.need = sz.dauer;
    st.ist = st.ist || {}; st.ist[sz.id] = { von: st.clock };
    var nr = Object.keys(st.fertig).length + 1;
    this.status('Szene ' + nr + ': ' + sz.titel);
    this.klappe('Szene ' + nr + ', Klappe 1 – und bitte!');
    // Herausforderungen der Szene
    var cw = this.cw, k = this.kunde; st.szeneQual = 0;
    (sz.h || []).forEach(function (h) {
      var H = DS.HERAUS[h];
      if (H.von) {
        if (st.clock >= H.von && st.clock <= H.bis - 20) { st.kunde = DS.clamp(st.kunde + 6, 0, 100); DS.toast(self, H.icon + ' ' + H.gut + ' ♛+6', DS.COL.hgruen); }
        else { st.kunde = DS.clamp(st.kunde - 6, 0, 100); st.qualMod -= 1; DS.toast(self, H.icon + ' ' + H.schlecht + ' ♛-6', DS.COL.orange); }
      } else if (h === 'tiere') {
        var extra = Math.round(Math.random() * 20 * (1.4 - 0.2 * (cw.staerke.runner || 1)));
        st.need += extra; DS.toast(self, extra > 4 ? H.icon + ' Die Tiere trödeln: +' + extra + ' Min.' : H.icon + ' Die Tiere spielen mit!', extra > 4 ? DS.COL.orange : DS.COL.hgruen);
      } else if (h === 'stunt' || h === 'statisten') {
        // Takes: starke Regie (Statisten) bzw. Kamera (Stunts) braucht weniger Wiederholungen – mit Zufall
        var takes = DS.takesWuerfeln(h, cw), kosten = DS.extraKosten(h, k, takes);
        st.kosten -= kosten; st.posten = st.posten || DS.leerePosten(); st.posten[h] -= kosten; self.kostenTut();
        DS.toast(self, H.icon + ' ' + (h === 'stunt' ? 'Stunt' : 'Statisten') + ': ' + takes + (takes === 1 ? ' Take' : ' Takes') + ' · -' + DS.euro(kosten), takes <= 2 ? DS.COL.hgruen : (takes >= 4 ? DS.COL.orange : DS.COL.gelb));
      }
    });
    if (sz.chef && !st.chefDa) { st.qualMod -= 1; st.kunde = DS.clamp(st.kunde - 8, 0, 100); DS.toast(this, '★ Ohne ' + this.kunde.chef + ' – Ersatz springt ein. ♛-8', DS.COL.orange); }
  },
  szeneFertig: function () {
    var st = this.st, sz = st.item, cw = this.cw;
    var q = this.qualVorher(sz, true);
    if (sz.aussen && DS.hat('drohne') && Math.random() < 0.5) { q = Math.min(5, q + 1); DS.toast(this, 'Drohnenflug: Die Außenszene wird besser', DS.COL.hgruen); }
    // Tagesform: schlechte Stimmung und Pech beim Take kosten eine Klappe
    if (st.stimm < 40 && q > 1) { q -= 1; DS.toast(this, '♥ Miese Stimmung: Die Szene leidet', DS.COL.orange); }
    else if (Math.random() < 0.4 - 0.08 * (cw.staerke[sz.skill] || 3) && q > 1) { q -= 1; DS.toast(this, 'Pech beim Take: Es fehlt das gewisse Etwas', DS.COL.orange); } // ★5 in der Schluesselrolle: kaum Pech
    st.fertig[sz.id] = true; st.qual[sz.id] = q;
    if (st.ist && st.ist[sz.id]) st.ist[sz.id].bis = st.clock;
    // hoehere Stufen erwarten mehr: bei der TV-Sendung reichen ★4 kaum noch
    st.kunde = DS.clamp(st.kunde + this.kundeAusQual(q, sz), 0, 100); // 5★-Szene; mit ★5 in der Schluesselrolle: Meisterleistung
    var dkE = this.kundeAusQual(q, sz); DS.toast(this, 'Im Kasten: ' + sz.titel + '  ' + '★★★★★'.slice(0, q) + ' ♛' + (dkE > 0 ? '+' : '') + dkE, DS.COL.hgruen);
    this.tut('qualitaet', 'Szene im Kasten', 'Jede Szene bekommt 1–5 ★ Qualität. Es zählen Crew, Ereignisse, Hürden, Regen und Stimmung. ★4–5 machen den ♛ Kunden zufriedener, ★1–2 verärgern ihn. Größere Aufträge erwarten mehr. Oben rechts siehst du die Prognose der laufenden Szene und was sie dem ♛ Kunden bringt.', { ziel: [352, 21, 126, 76], y: 112, h: 108 });
    DS.sfx('gut');
    st.item = null;
    this.naechstes();
  },

  klappe: function (txt) {
    var self = this;
    var k = this.add.sprite(240, 186, 'klappe', 1).setScale(2).setDepth(980);
    var t = DS.txt(this, 240, 222, txt, { align: 'center', color: DS.COL.text, shadow: true, depth: 981 });
    this.time.delayedCall(250, function () { k.setFrame(0); DS.sfx('klappe'); self.cameras.main.shake(80, 0.003); });
    this.tweens.add({ targets: [k, t, t.schatten], alpha: 0, delay: 900, duration: 400, onComplete: function () { k.destroy(); t.destroy(); } });
  },

  sim: function (dm) {
    var st = this.st;
    st.clock += dm;
    if (st.phase === 'pause' && st.blocked <= 0) st.pausenMin += dm;
    // Ueberstunden: nach DS.ARBEITSZEIT Arbeit (Pausen zaehlen nicht)
    if (!st.ueberVorwarn && this.arbeitMin() >= DS.ARBEITSZEIT - 30 && this.arbeitMin() < DS.ARBEITSZEIT) {
      st.ueberVorwarn = true; DS.sfx('warnung'); DS.toast(this, 'Noch 30 Min. bis zu den Überstunden (' + DS.uhr(st.clock + 30) + ')', DS.COL.gelb);
    }
    if (!st.pauseVorwarn && !st.pauseDone && st.phase !== 'pause' && st.clock - st.arbeitSeit >= DS.PAUSE_NACH - 30 && st.clock - st.arbeitSeit < DS.PAUSE_NACH) {
      st.pauseVorwarn = true; DS.toast(this, 'Pause spätestens um ' + DS.uhr(st.arbeitSeit + DS.PAUSE_NACH) + ' – sonst wird die Crew sauer', DS.COL.gelb);
    }
    if (!st.ueberGemeldet && this.arbeitMin() >= DS.ARBEITSZEIT) {
      st.ueberGemeldet = true; DS.sfx('warnung'); DS.toast(this, (DS.ARBEITSZEIT / 60) + ' Std. Arbeit erreicht – ab jetzt Überstunden!', DS.COL.orange);
    }
    if (this.arbeitMin() >= st.ueberNext) {
      st.ueberNext += 30; st.kosten -= 150; st.posten = st.posten || DS.leerePosten(); st.posten.ueberstd -= 150; this.kostenTut(); st.stimm = DS.clamp(st.stimm - 4, 0, 100);
      DS.toast(this, 'Überstunden: -150 € · ♥-4', DS.COL.orange);
    }
    // Automatisch speichern
    if (st.clock >= this.naechstesAutoSave) { this.naechstesAutoSave += 30; this.sichern(); }
    // Regen
    if (!st.regnet && st.clock >= st.regenAb) {
      st.regnet = true; this.regenFx.emitting = true;
      this.tweens.add({ targets: this.regenTint, fillAlpha: 0.18, duration: 1500 });
      DS.toast(this, '☂ Es fängt an zu regnen.', DS.COL.hblau);
    }
    if (st.regnet && !st.regenEvent && st.item && st.item.aussen && st.phase === 'szene') {
      st.regenEvent = true; this.zeigeBlase(DS.SPECIAL.regen);
    }
    // Chef muss weg
    var chefSz = this.kunde.szenen.filter(function (z) { return z.chef; })[0], sf = DS.starFenster(this.kunde);
    // Star kommt spaeter: erst ab sf.von im Set
    if (st.chefSpaeter && sf && st.clock >= sf.von) {
      st.chefSpaeter = false; st.chefDa = true; var cc = this.leute.chef; cc.weg = false; cc.spr.setVisible(true);
      cc.gx = 11.6; cc.gy = 5.5; this.platziere(cc); var hp = DS.plaetze(this.kunde.id).chef; this.geheZu('chef', hp[0], hp[1]);
      DS.toast(this, '★ ' + this.kunde.chef + ' ist angekommen.', DS.COL.gelb);
    }
    if (st.chefDa && !st.chefBleibt && sf && sf.bis && st.clock >= sf.bis) {
      if (!st.fertig[chefSz.id] && !st.chefEvent) { st.chefEvent = true; this.zeigeBlase(DS.SPECIAL.chefweg); }
      else if (st.fertig[chefSz.id] || !this.offeneBlase('chefweg')) {
        st.chefDa = false; var c = this.leute.chef; c.blase && this.entferneBlase(c.blase);
        this.geheZu('chef', 8.5, 5.5); c.pfad.push([11.6, 5.2]); c.weg = true;
        DS.toast(this, this.kunde.chef + (this.kunde.chefGeht ? ' ist weg: ' + this.kunde.chefGeht + '.' : ' fährt zum Golf.'), DS.COL.hell);
      }
    }
    if (st.chefBleibt && st.fertig[chefSz.id]) st.chefBleibt = false;
    // Pausenregel
    if (!st.pauseWarned && !st.pauseDone && st.phase !== 'pause' && st.clock - st.arbeitSeit >= DS.PAUSE_NACH) {
      st.pauseWarned = true; this.zeigeBlase(DS.SPECIAL.pause);
    }
    if (st.pauseDone && st.pauseWarned && st.clock - st.arbeitSeit < DS.PAUSE_NACH) { /* ok */ }
    // Lange Tage druecken die Laune
    if (st.clock - this.plan.start > 600 && Math.floor(st.clock) % 30 === 0 && !st._lm) { st._lm = true; st.stimm = DS.clamp(st.stimm - 1, 0, 100); }
    if (Math.floor(st.clock) % 30 !== 0) st._lm = false;

    this.pruefeEvents();
    this.pruefeBlasen();

    // Fortschritt
    if (st.blocked > 0) { st.blocked = Math.max(0, st.blocked - dm); return; }
    if (st.gutschrift > 0 && (st.phase === 'umbau' || st.phase === 'szene')) { var gs = st.gutschrift; st.gutschrift = 0; this.spareZeit(gs); st.gespart -= gs; }
    if (st.phase === 'aufbau' || st.phase === 'umbau' || st.phase === 'pause' || st.phase === 'warten') {
      st.timer -= dm;
      if (st.timer <= 0) {
        if (st.phase === 'umbau' || st.phase === 'warten') {
          // zu frueh fuers Zeitfenster bzw. Star noch nicht da: die Crew wartet
          var fs = st.phase === 'umbau' && DS.fruehesterStart(st.item, this.kunde);
          if (fs && st.clock < fs.t - 1) { st.phase = 'warten'; st.timer = fs.t - st.clock; st.warteGrund = fs.grund; this.status('Warten auf ' + fs.grund + ' (ab ' + DS.uhr(fs.t) + ') · ' + st.item.titel); DS.toast(this, 'Zu früh dran: Die Crew wartet bis ' + DS.uhr(fs.t) + ' (' + fs.grund + ').', DS.COL.hblau); this.tut('warten', 'Die Crew wartet', 'Diese Szene ist zu früh dran: Das Zeitfenster geht erst später auf oder der Star ist noch nicht da. Die Crew wartet so lange. Das kostet Zeit, aber keine Qualität. Tipp: solche Szenen in der Dispo später einplanen.', { y: 60, h: 88 }); }
          else this.szeneStart();
        } else this.naechstes();
      }
    } else if (st.phase === 'szene') {
      st.progress += dm * DS.szeneTempo(st.item, this.cw, st.stimm);
      if (st.progress >= st.need) this.szeneFertig();
    }
    if (st.clock >= DS.ABBRUCH && st.phase !== 'ende') this.drehschluss();
  },
  offeneBlase: function (id) { return this.bubbles.some(function (b) { return b.ev.id === id; }); },

  drehschluss: function () {
    var st = this.st, self = this;
    if (st.phase === 'ende') return;
    st.phase = 'ende'; st.ende = st.clock;
    DS.save.dreh = null; DS.speichern();
    this.bubbles.slice().forEach(function (b) { self.entferneBlase(b); });
    this.schliesseDialog();
    var offen = this.kunde.szenen.filter(function (z) { return !st.fertig[z.id]; });
    offen.forEach(function () { st.kunde = DS.clamp(st.kunde - 20, 0, 100); });
    this.status(offen.length ? 'Abbruch! ' + offen.length + ' Szene(n) nicht gedreht.' : 'Alles im Kasten!');
    DS.sfx('ende');
    var D = 1100;
    this.add.rectangle(0, 0, 480, 270, 0x000000, 0.5).setOrigin(0, 0).setDepth(D);
    var k = this.add.sprite(240, 110, 'klappe', 1).setScale(4).setDepth(D + 1);
    var t = DS.txt(this, 240, 160, 'DREHSCHLUSS!', { scale: 3, align: 'center', color: DS.COL.gelb, shadow: true, depth: D + 2 });
    this.time.delayedCall(400, function () { k.setFrame(0); DS.sfx('klappe'); self.cameras.main.shake(150, 0.006); });
    this.time.delayedCall(DS.TEST ? 300 : 2200, function () {
      (function () {
        DS.wechsel(self, 'Ergebnis', {
          plan: self.plan, kunde: self.plan.kunde, ende: st.ende, stimm: st.stimm, kundeWert: st.kunde,
          kosten: st.kosten, posten: st.posten, gagen: self.cw.gagen, qual: st.qual, offen: offen.length, log: st.log, start: self.plan.start,
          ueberMin: Math.max(0, self.arbeitMin() - DS.ARBEITSZEIT), feierabend: self.plan.start + DS.ARBEITSZEIT + st.pausenMin
        });
      })();
    });
  },

  update: function (time, delta) {
    if (!this.st || this.st.phase === 'ende') return;
    var t = this.time.now;
    // Blasen wippen
    for (var i = 0; i < this.bubbles.length; i++) {
      var b = this.bubbles[i]; b.y = Math.round(b.basisY + Math.sin(t / 180 + i) * 1.5);
      if (b.label) { b.label.x = b.x; b.label.y = b.y - 18; if (b.label.schatten) { b.label.schatten.x = b.x + 1; b.label.schatten.y = b.y - 17; } b.label.setVisible(Math.floor(t / 350) % 2 === 0); }
    }
    if (this.dialog || this.speed === 0) { this.aktualisiereHud(); return; }
    var dm = Math.min(delta, 100) / 1000 * 2 * this.speed;
    while (dm > 0 && this.st.phase !== 'ende') {
      var s = Math.min(dm, 1);
      this.sim(s);
      this.bewege(s);
      dm -= s;
      if (this.dialog) break;
    }
    // temporaere Figuren aufraeumen
    for (var id in this.leute) {
      var o = this.leute[id];
      if (o.weg && !o.pfad.length) {
        if (o.temp) { o.spr.destroy(); delete this.leute[id]; } else { o.spr.setVisible(false); }
      }
    }
    // Gans folgt der Protagonistin
    var g = this.leute.spawn_gans;
    if (g && !g.weg && !g.pfad.length) {
      var d = this.leute.darst;
      var dx = d.gx + 0.7 - g.gx, dy = d.gy + 0.5 - g.gy;
      if (dx * dx + dy * dy > 1.2) this.geheZu('spawn_gans', d.gx + 0.7, d.gy + 0.5);
    }
    if (g) g.spr.setFrame(Math.floor(t / 250) % 2);
    // Leerlauf: kleine Bewegungen
    if (Math.random() < 0.004) {
      var ids = ['ma1', 'ma2', 'ma3'];
      var m = this.leute[DS.pick(ids)];
      if (m && !m.pfad.length && this.st.phase !== 'pause' && !(this.st.item && this.st.item.h && (this.st.item.h.indexOf('statisten') >= 0 || this.st.item.h.indexOf('mittag') >= 0))) {
        var h = DS.plaetze(this.kunde.id)[m.id];
        this.geheZu(m.id, h[0] + (Math.random() - 0.5) * 0.3, h[1] + (Math.random() - 0.5) * 0.3);
      }
    }
    this.aktualisiereHud();
  }
});
