// Drehschluss – Abschluss: Wertung, Kommentar, Belohnung fuer die Karriere
var DS = window.DS || (window.DS = {});

DS.wertung = function (r) {
  var k = DS.KUNDEN[r.kunde];
  var gewinn = DS.honorar(k) - r.gagen + r.kosten;
  var budget = DS.clamp(Math.round(gewinn / (DS.honorar(k) * 0.5) * 100), 0, 100); // 100 % bei 50 % Marge (0.17.13, vorher 55 %)
  var ueber = Math.max(0, r.ueberMin || 0);
  var zeit = DS.clamp(Math.round(100 - ueber * 0.5), 0, 100);
  var stimm = Math.round(r.stimm), kunde = Math.round(r.kundeWert);
  var G = DS.gewichte(k);
  var gesamt = Math.round((G.kunde * kunde + G.stimm * stimm + G.budget * budget + G.zeit * zeit) / 100);
  if (r.offen) gesamt = Math.min(gesamt, 50);
  // hoehere Stufen: etwas anspruchsvoller (+0,6 je Stufe); 5 Klappen bleiben auf jeder Stufe mit sehr gutem Spiel erreichbar (84-87)
  var hart = Math.round(DS.kundeStufe(k) * 0.6);
  if (hart === 0 && DS.save && DS.save.auftraege > 0) hart = 1; // erste Stufe: nur der allererste Auftrag ist ein Lern-Auftrag
  var klappen = gesamt >= 84 + hart ? 5 : gesamt >= 70 + hart ? 4 : gesamt >= 55 + hart ? 3 : gesamt >= 42 ? 2 : 1;
  var ruf = [-3, 1, 5, 9, 14][klappen - 1] + DS.ausWert('buero', [0, 2, 4]);
  // Honorar nach Ergebnis: guter Dreh bringt mehr Geld, schlechter weniger
  var bonus = Math.round(DS.honorar(k) * (DS.ERGEBNIS_BONUS[klappen] || 0) / 10) * 10;
  gewinn += bonus;
  // laufende Firmenkosten gehen vom Gewinn ab, zaehlen aber nicht in die Budget-Wertung des Drehs
  var fix = DS.firmenkosten(k).summe; gewinn -= fix;
  return { fix: fix, bonus: bonus, gewinn: gewinn, budget: budget, zeit: zeit, stimm: stimm, kunde: kunde, gesamt: gesamt, klappen: klappen, ruf: ruf, ueber: ueber };
};

// Alle Drehtage einer Produktion zu einer Wertung zusammenfassen
DS.tageZusammen = function (r, tage) {
  var alle = (r.plan.tagWerte || []).concat([{ kundeWert: r.kundeWert, stimm: r.stimm, kosten: r.kosten, ueberMin: r.ueberMin, offen: r.offen, qual: r.qual, ende: r.ende }]);
  var n = alle.length, z = Object.assign({}, r), qual = {};
  function schnitt(f) { return alle.reduce(function (a, t) { return a + (t[f] || 0); }, 0) / n; }
  alle.forEach(function (t) { for (var q in t.qual) qual[q] = t.qual[q]; });
  z.kundeWert = schnitt('kundeWert'); z.stimm = schnitt('stimm'); z.ueberMin = schnitt('ueberMin');
  z.kosten = alle.reduce(function (a, t) { return a + t.kosten; }, 0);
  z.offen = alle.reduce(function (a, t) { return a + (t.offen || 0); }, 0);
  z.gagen = r.gagen * tage; z.qual = qual;
  z.posten = DS.summePosten(r.plan.postenBisher, r.posten);
  return z;
};

DS.ResultScene = new Phaser.Class({
  Extends: Phaser.Scene,
  initialize: function () { Phaser.Scene.call(this, { key: 'Ergebnis' }); },

  create: function (r) {
    var self = this, k = DS.KUNDEN[r.kunde];
    var tage = DS.tageVon(k), tag = (r.plan && r.plan.tag) || 1;
    if (tage > 1 && tag < tage) { this.zwischenTag(r, k, tag, tage); return; }
    if (tage > 1) r = DS.tageZusammen(r, tage);
    var w = DS.wertung(r);
    // Karriere fortschreiben und speichern
    var s = DS.save;
    var rufVorher = s.ruf, alteStufe = s.stufe || 0, kst = DS.kundeStufe(k);
    s.geld += w.gewinn; s.ruf = Math.max(0, s.ruf + w.ruf); s.auftraege += 1;
    // Fortschritt: Auftrag als gedreht markieren; alle Auftraege der Stufe gedreht = Aufstieg
    s.erledigt = s.erledigt || {};
    var erledigtVorher = Object.assign({}, s.erledigt);
    var geschafft = w.klappen >= DS.MIN_KLAPPEN; // unter 3 Klappen: Auftrag wiederholen
    if (geschafft) s.erledigt[k.id] = Math.max(s.erledigt[k.id] || 0, w.klappen);
    var stand = DS.stufenStand(alteStufe, s.erledigt), letzte = DS.STUFEN.length - 1;
    var stufeFertig = kst === alteStufe && stand.fertig >= stand.gesamt;
    if (stufeFertig && alteStufe < letzte) s.stufe = alteStufe + 1;
    var aufstieg = s.stufe > alteStufe;
    var finale = !s.goldeneKlappe && stufeFertig && alteStufe === letzte;
    if (finale) s.goldeneKlappe = true;
    s.zaehler = s.zaehler || {}; s.zaehler[kst] = (s.zaehler[kst] || 0) + 1;
    if (r.plan && r.plan.crew) s.letzteCrew = r.plan.crew;
    s.naechster = DS.naechsterKunde(s);
    s.verlauf.push({ kunde: k.firma, klappen: w.klappen, gewinn: w.gewinn, datum: new Date().toISOString().slice(0, 10) });
    if (s.verlauf.length > 30) s.verlauf.shift();
    s.plan = null; s.dreh = null;
    DS.speichern();
    DS.letzteWertung = w; w.daten = { honorar: DS.honorar(k), gagen: r.gagen, kosten: r.kosten, posten: r.posten }; // fuer Test-Auswertungen

    this.add.image(0, 0, 'planbg').setOrigin(0, 0);
    DS.einblenden(this, 'titel');
    DS.panel(this, 0, 0, 480, 22, { fill: 0x1a1c2c });
    DS.txt(this, 240, 6, 'DREHSCHLUSS · ' + k.firma, { align: 'center', color: DS.COL.gelb });

    DS.panel(this, 8, 28, 250, 172);
    var G = DS.gewichte(k);
    var zeilen = [
      ['♛ Kunde · zählt ' + G.kunde + ' %', w.kunde, DS.COL.gelb, w.kunde + ' %'],
      ['♥ Stimmung · ' + G.stimm + ' %', w.stimm, DS.COL.rot, w.stimm + ' %'],
      ['€ Budget · ' + G.budget + ' %', w.budget, DS.COL.hgruen, 'Gewinn ' + DS.euro(w.gewinn) + (w.bonus ? ' · Bonus ' + (w.bonus > 0 ? '+' : '–') + Math.round(Math.abs(DS.ERGEBNIS_BONUS[w.klappen]) * 100) + ' %' : '')],
      ['⏰ Zeit · ' + G.zeit + ' %', w.zeit, DS.COL.hblau, DS.uhr(r.ende) + (w.ueber ? ' · +' + Math.round(w.ueber) + ' Min. Überstd.' : ' · pünktlich ✓')]
    ];
    zeilen.forEach(function (z, i) {
      var y = 36 + i * 30;
      DS.txt(self, 16, y, z[0], { color: z[2] });
      DS.txt(self, 250, y, z[3], { align: 'right', color: DS.COL.hell });
      var b = DS.bar(self, 16, y + 12, 234, 8, z[2]);
      var o = { v: 0 };
      self.tweens.add({ targets: o, v: z[1] / 100, duration: 700, delay: 200 + i * 250, onUpdate: function () { b.set(o.v); } });
      b.set(0);
    });
    // Szenen (bei mehreren Drehtagen: pro Tag zusammengefasst)
    var y2 = 160;
    DS.txt(this, 16, y2, 'Szenen:', { color: DS.COL.hell });
    if (tage > 1) {
      for (var td = 1; td <= tage; td++) {
        var szl = DS.tagKunde(k, td).szenen, im = szl.filter(function (sz) { return r.qual[sz.id]; });
        var schnitt = im.length ? im.reduce(function (a, sz) { return a + r.qual[sz.id]; }, 0) / im.length : 0;
        DS.txt(self, 60 + (td - 1) * 64, y2, 'T' + td + ' ' + im.length + '/' + szl.length + ' ★' + schnitt.toFixed(1).replace('.', ','), { color: im.length === szl.length ? DS.COL.gelb : DS.COL.orange });
      }
    } else k.szenen.forEach(function (sz, i) {
      var q = r.qual[sz.id];
      DS.txt(self, 70 + i * 37, y2, q ? '★★★★★'.slice(0, q) : '✗', { color: q ? DS.COL.gelb : DS.COL.rot });
    });
    if (r.offen) DS.txt(this, 16, y2 + 14, r.offen + ' Szene(n) nicht gedreht!', { color: DS.COL.rot });
    else DS.txt(this, 16, y2 + 14, 'Alle Szenen im Kasten.', { color: DS.COL.hgruen });
    DS.txt(this, 16, y2 + 26, 'Ereignisse gemeistert: ' + r.log.length, { color: DS.COL.hell });

    // Gesamtnote mit Klappen
    DS.panel(this, 264, 28, 208, 172);
    DS.txt(this, 368, 34, 'Gesamtnote: ' + w.gesamt + ' von 100', { align: 'center', color: DS.COL.gelb });

    for (var i = 0; i < 5; i++) {
      var kl = this.add.sprite(290 + i * 39, 62, 'klappe', 0).setAlpha(0.25).setTint(0x566c86);
      (function (spr, n) {
        if (n < w.klappen) self.time.delayedCall(1300 + n * 260, function () {
          spr.setAlpha(1).clearTint().setFrame(1).setScale(1.6);
          self.tweens.add({ targets: spr, scale: 1, duration: 220, ease: 'Back.out' });
          self.time.delayedCall(120, function () { spr.setFrame(0); DS.sfx('klappe'); DS.sfx('stern'); });
          if (n === w.klappen - 1 && w.gewinn > 0) self.time.delayedCall(500, function () { DS.sfx('geld'); });
        });
      })(kl, i);
    }
    var kommentar = DS.pick(DS.KOMMENTARE[w.klappen]);
    var extra = [];
    if (w.ueber > 60) extra.push('Die Crew rechnet die Überstunden schon nach.');
    if (w.gewinn < 0) extra.push('Du hast draufgezahlt. Autsch.');
    if (r.stimm < 30) extra.push('Die Crew bucht dich so bald nicht wieder.');
    var ktxt = DS.txt(this, 274, 84, '„' + kommentar + '“', { maxWidth: 190, color: DS.COL.text });
    ktxt.setAlpha(0);
    this.tweens.add({ targets: ktxt, alpha: 1, delay: 2600, duration: 400 });
    if (extra.length) { var et = DS.txt(this, 274, 140, extra[0], { maxWidth: 190, color: DS.COL.orange }); et.setAlpha(0); this.tweens.add({ targets: et, alpha: 1, delay: 2900, duration: 400 }); }

    if (s.schnell) { this.schnellEnde(r, k, w, tage); return; }
    // Sparziel: naechste Ausruestung
    var ziel = DS.ausAngebote().sort(function (a, b) { return a.preis - b.preis; })[0];
    if (ziel) {
      var fehlt = ziel.preis - s.geld;
      DS.txt(this, 368, 178, fehlt <= 0 ? '€ Kaufbar: ' + ziel.name + '!' : '€ Sparziel: ' + ziel.name + ' (noch ' + DS.euro(fehlt) + ')', { align: 'center', maxWidth: 196, color: fehlt <= 0 ? DS.COL.hgruen : DS.COL.hell });
    }
    // Belohnung
    DS.panel(this, 8, 204, 464, 34, { fill: 0x29366f });
    DS.txt(this, 16, 209, 'Karriere: ' + (w.gewinn >= 0 ? '+' : '') + DS.euro(w.gewinn) + ' · Ruf ' + (w.ruf >= 0 ? '+' : '') + w.ruf + ' · Konto ' + DS.euro(s.geld), { color: DS.COL.gelb });
    // Ruf-Balken fuellt sich (bei Aufstieg erst bis zum Ende, dann neue Stufe)
    var rb = DS.rufBalken(this, 16, 222, 250, { stufe: alteStufe, erledigt: erledigtVorher });
    var zielFrac = DS.rufStand(0, alteStufe, s.erledigt).frac, startFrac = DS.rufStand(0, alteStufe, erledigtVorher).frac, anim = { f: startFrac };
    this.tweens.add({ targets: anim, f: zielFrac, delay: 2000, duration: 900, ease: 'Cubic.out',
      onUpdate: function () { rb.bar.set(anim.f); },
      onComplete: function () { rb[0].setText(DS.rufStand(0, alteStufe, s.erledigt).text); if (aufstieg) self.zeigeAufstieg(s.stufe, rb); else if (finale) self.zeigeFinale(); } });

    var naechster = DS.KUNDEN[s.naechster];
    DS.button(this, 8, 246, 150, 20, '◀ Titel', function () { DS.wechsel(self, 'Titel'); }, { color: DS.COL.panel2 });
    DS.button(this, 164, 246, 112, 20, '€ Abrechnung', function () {
      var pl = Object.assign({}, r.plan || {}, { kostenBisher: 0, postenBisher: null });
      var kz = DS.kostenZeilen({ k: k, plan: pl, cw: { gagen: (r.gagen || 0) / tage }, tage: tage, posten: r.posten || DS.leerePosten(), bonus: w.bonus, fertig: true });
      var diff = w.gewinn - kz.summe; if (Math.abs(diff) >= 1) { kz.rows.push({ l: 'Sonstiges', b: diff, i: 'Weitere Kosten des Drehs', c: DS.COL.text }); kz.summe += diff; }
      DS.zeigeKostenFenster(self, 'Abrechnung', kz, 'Gewinn');
    }, { color: DS.COL.blau });
    DS.button(this, 282, 246, 190, 20, geschafft ? 'Nächster Auftrag ▶' : 'Nochmal drehen ▶', function () { DS.wechsel(self, 'Plan'); }, { color: geschafft ? DS.COL.gruen : DS.COL.orange });
    DS.txt(this, 464, 216, geschafft ? 'Nächster Kunde:' : 'Unter ' + DS.MIN_KLAPPEN + ' Klappen – nochmal:', { align: 'right', color: geschafft ? DS.COL.hell : DS.COL.orange });
    DS.txt(this, 464, 226, naechster.firma, { align: 'right', color: DS.COL.gelb });
    if (!geschafft) this.time.delayedCall(2400, function () { DS.sfx('schlecht'); DS.toast(self, 'Unter ' + DS.MIN_KLAPPEN + ' Klappen: Der Dreh wird wiederholt!', DS.COL.orange); });
    DS.sfx('ende');
    if (!aufstieg && !finale) this.time.delayedCall(3200, function () { DS.tutorial(self, 'ergebnis', 'Die Wertung', '♛ Kunde, ♥ Laune, € Budget und ⏰ Pünktlichkeit ergeben die Klappen; den Kunden machen gute ★ Szenen zufrieden. Mehr Klappen = mehr Honorar: 5 bringen +15 %, unter 3 gibt es Abzug. Jede Auftragsart wertet anders (siehe Briefing). Guter Ruf schaltet Top-Crew frei. Der gelbe Balken zeigt die Aufträge dieser Stufe: Sind alle gedreht, steigst du auf.', { ziel: [8, 204, 464, 34], y: 66, h: 115, danach: function () { DS.tutorial(self, 'abrechnung', 'Die Abrechnung', '„€ Abrechnung“ unten zeigt, woraus dein Gewinn besteht: Honorar, Bonus für die Klappen, Gagen und alle Extras. So siehst du, wo du beim nächsten Mal sparen kannst.', { ziel: [164, 246, 112, 20], y: 90, h: 80 }); } }); });
  },
  // Schnellspiel: Rekord statt Karriere
  schnellEnde: function (r, k, w, tage) {
    var self = this, rek = DS.rekordSetzen(DS.save.schnellId || k.id, w);
    DS.panel(this, 8, 204, 464, 34, { fill: 0x29366f });
    DS.txt(this, 16, 209, '▶▶ Schnellspiel · Note ' + w.gesamt + ' · ' + w.klappen + ' Klappen · Gewinn ' + DS.euro(w.gewinn), { color: DS.COL.gelb });
    DS.txt(this, 16, 223, rek.besser ? (rek.alt ? 'Neuer Rekord! Vorher: Note ' + rek.alt.note : 'Erster Rekord für diesen Auftrag!') : 'Rekord: Note ' + rek.alt.note + ' · ' + DS.euro(rek.alt.gewinn), { color: rek.besser ? DS.COL.hgruen : DS.COL.hell });
    if (rek.besser) this.time.delayedCall(2200, function () { DS.sfx('stern'); DS.toast(self, '★ Neuer Rekord!', DS.COL.hgruen); });
    DS.button(this, 8, 246, 150, 20, '◀ Schnellspiel', function () { DS.wechsel(self, 'Titel', { schnellMenue: true }); }, { color: DS.COL.panel2 });
    DS.button(this, 164, 246, 112, 20, '€ Abrechnung', function () {
      var pl = Object.assign({}, r.plan || {}, { kostenBisher: 0, postenBisher: null });
      var kz = DS.kostenZeilen({ k: k, plan: pl, cw: { gagen: (r.gagen || 0) / tage }, tage: tage, posten: r.posten || DS.leerePosten(), bonus: w.bonus, fertig: true });
      var diff = w.gewinn - kz.summe; if (Math.abs(diff) >= 1) { kz.rows.push({ l: 'Sonstiges', b: diff, i: 'Weitere Kosten des Drehs', c: DS.COL.text }); kz.summe += diff; }
      DS.zeigeKostenFenster(self, 'Abrechnung', kz, 'Gewinn');
    }, { color: DS.COL.blau });
    DS.button(this, 282, 246, 190, 20, 'Nochmal ▶', function () { DS.starteSchnell(self, DS.schnell ? DS.schnell.kunde : r.kunde, DS.schnell ? DS.schnell.sonder : null); }, { color: DS.COL.gruen });
    DS.sfx('ende');
  },
  // Zwischenstand nach einem Drehtag einer mehrtaegigen Produktion
  zwischenTag: function (r, k, tag, tage) {
    var self = this, s = DS.save, pl = s.plan || r.plan;
    s.plan = pl;
    pl.tagWerte = pl.tagWerte || [];
    pl.tagWerte.push({ kundeWert: r.kundeWert, stimm: r.stimm, kosten: r.kosten, ueberMin: r.ueberMin, offen: r.offen, qual: r.qual, ende: r.ende, ereignisse: r.log.length });
    pl.kostenBisher = (pl.kostenBisher || 0) + r.kosten;
    pl.postenBisher = DS.summePosten(pl.postenBisher, r.posten);
    pl.stimmVortag = r.stimm;
    pl.tag = tag + 1;
    var morgen = DS.tagKunde(k, pl.tag);
    pl.reihe = morgen.szenen.map(function (z) { return z.id; }).concat(['pause']);
    pl.wetter = DS.neuesWetter(); pl.start = 8 * 60; pl.schritt = 3;
    s.dreh = null; DS.speichern();
    DS.letzteWertung = { zwischen: true, tag: tag };
    this.add.image(0, 0, 'planbg').setOrigin(0, 0);
    DS.einblenden(this, 'planung');
    DS.panel(this, 0, 0, 480, 22, { fill: 0x1a1c2c });
    DS.txt(this, 240, 6, 'DREHTAG ' + tag + ' VON ' + tage + ' GESCHAFFT · ' + k.firma, { align: 'center', color: DS.COL.gelb });
    DS.panel(this, 60, 34, 360, 150);
    var gedreht = DS.tagKunde(k, tag).szenen.filter(function (sz) { return r.qual[sz.id]; }).length;
    var zeilen = [['♛ Kunde', Math.round(r.kundeWert) + ' %', DS.COL.gelb], ['♥ Crew-Laune', Math.round(r.stimm) + ' % (wirkt morgen nach)', DS.COL.rot],
      ['€ Kosten heute', DS.euro(r.kosten - (r.gagen || 0)), DS.COL.orange], ['⏰ Drehschluss', DS.uhr(r.ende) + (r.ueberMin > 0 ? ' · +' + Math.round(r.ueberMin) + ' Min. Überstd.' : ' · pünktlich ✓'), DS.COL.hblau],
      ['Szenen', gedreht + ' von 5 im Kasten', gedreht === 5 ? DS.COL.hgruen : DS.COL.orange]];
    zeilen.forEach(function (z, i) {
      DS.txt(self, 76, 46 + i * 16, z[0], { color: z[2] });
      DS.txt(self, 404, 46 + i * 16, z[1], { align: 'right', color: DS.COL.text });
    });
    DS.txt(this, 240, 136, 'Geld und Ruf gibt es nach dem letzten Drehtag.', { align: 'center', color: DS.COL.hell });
    DS.txt(this, 240, 150, 'Morgen: ' + morgen.szenen[0].titel + ' und 4 weitere Szenen', { align: 'center', maxWidth: 340, color: DS.COL.gelb });
    var k1 = this.add.sprite(240, 210, 'klappe', 1).setScale(2);
    this.time.delayedCall(300, function () { k1.setFrame(0); DS.sfx('klappe'); });
    DS.button(this, 8, 246, 150, 20, '◀ Titel', function () { DS.wechsel(self, 'Titel'); }, { color: DS.COL.panel2 });
    DS.button(this, 164, 246, 112, 20, '€ Abrechnung', function () {
      // Zwischentag: nur die Kosten dieses Tages (Honorar, Bonus und Firmenkosten gibt es erst nach dem letzten Tag)
      var plT = Object.assign({}, r.plan || {}, { kostenBisher: 0, postenBisher: null });
      var kz = DS.kostenZeilen({ k: k, plan: plT, cw: { gagen: r.gagen || 0 }, tage: 1, posten: r.posten || DS.leerePosten(), fertig: true });
      kz.rows = kz.rows.filter(function (z) { return ['Honorar', 'Ergebnis-Bonus', 'Firmenkosten'].indexOf(z.l) < 0; });
      kz.summe = kz.rows.reduce(function (a, z) { return a + z.b; }, 0);
      var soll = -(r.gagen || 0) + (r.kosten || 0), diff = Math.round(soll - kz.summe);
      if (Math.abs(diff) >= 1) { kz.rows.push({ l: 'Sonstiges', b: diff, i: 'Weitere Kosten des Drehtags', c: DS.COL.text }); kz.summe += diff; }
      DS.zeigeKostenFenster(self, 'Kosten Drehtag ' + tag, kz, 'Kosten heute');
    }, { color: DS.COL.blau });
    DS.button(this, 282, 246, 190, 20, 'Vorabend Tag ' + pl.tag + ' ▶', function () { DS.wechsel(self, 'Plan'); }, { color: DS.COL.gruen });
    DS.sfx('gut');
  },

  // Ende der Karriere: die Goldene Klappe
  zeigeFinale: function () {
    var self = this, D = 1200, items = [];
    DS.sfx('ende'); this.time.delayedCall(300, function () { DS.sfx('stern'); }); this.time.delayedCall(600, function () { DS.sfx('geld'); });
    this.cameras.main.flash(400, 255, 220, 120);
    items.push(this.add.rectangle(0, 0, 480, 270, 0x000000, 0.75).setOrigin(0, 0).setDepth(D).setInteractive());
    var c = this.add.container(0, 0).setDepth(D + 1); items.push(c);
    c.add(DS.panel(this, 70, 40, 340, 180, { fill: 0x3d2252, rand: DS.COL.gelb }));
    var k = this.add.sprite(240, 78, 'klappe', 0).setScale(2).setTint(0xffcd75); c.add(k);
    var t = DS.txt(this, 240, 112, 'DIE GOLDENE KLAPPE', { scale: 2, align: 'center', color: DS.COL.gelb, shadow: true }); c.add([t.schatten, t]);
    c.add(DS.txt(this, 240, 140, 'Alle Kinofilme gedreht. Du bist eine Legende!', { align: 'center', color: DS.COL.text }));
    c.add(DS.txt(this, 240, 153, 'Hollywood ruft an. Du gehst nicht ran.', { align: 'center', color: DS.COL.hell }));
    c.add(DS.button(this, 120, 182, 116, 20, 'Abspann ▶', function () { DS.wechsel(self, 'Abspann'); }, { color: DS.COL.gelb, dunkel: true }));
    c.add(DS.button(this, 244, 182, 116, 20, 'Weiterdrehen', function () { items.forEach(function (o) { o.destroy(); }); }, { color: DS.COL.panel2 }));
    c.alpha = 0; c.y = 20;
    this.tweens.add({ targets: c, alpha: 1, y: 0, duration: 500, ease: 'Back.out' });
    this.tweens.add({ targets: k, angle: { from: -8, to: 8 }, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  },
  // Grosse Einblendung beim Stufenaufstieg
  zeigeAufstieg: function (stufe, rb) {
    var self = this, st = DS.STUFEN[stufe], mo = DS.MOTIVE[st.motiv], D = 1200, items = [];
    function L(o) { items.push(o); return o; }
    DS.sfx('ende'); this.time.delayedCall(250, function () { DS.sfx('stern'); });
    this.cameras.main.flash(250, 255, 230, 160);
    L(this.add.rectangle(0, 0, 480, 270, 0x000000, 0.65).setOrigin(0, 0).setDepth(D).setInteractive());
    var c = this.add.container(0, 0).setDepth(D + 1); items.push(c);
    c.add(DS.panel(this, 70, 50, 340, 166, { fill: 0x29366f, rand: DS.COL.gelb }));
    var k = this.add.sprite(118, 88, 'klappe', 0).setScale(2); c.add(k);
    var t1 = DS.txt(this, 268, 62, 'AUFSTIEG!', { scale: 2, align: 'center', color: DS.COL.gelb, shadow: true }); c.add([t1.schatten, t1]);
    c.add(DS.txt(this, 268, 86, 'Neue Stufe: ' + st.name, { align: 'center', color: DS.COL.text }));
    var nk = DS.KUNDEN[(DS.save.naechster || 0) % DS.KUNDEN.length], nOrt = nk && DS.kundeStufe(nk) === stufe ? (DS.ORTE[nk.id] || DS.motivVon(nk).ort) : mo.ort; // Drehort des ersten Auftrags der neuen Stufe
    c.add(DS.txt(this, 268, 98, 'Drehort: ' + nOrt, { maxWidth: 196, align: 'center', color: DS.COL.hell }));
    c.add(DS.txt(this, 240, 132, 'Neue Kunden, neue Crew, höhere Gagen.', { align: 'center', color: DS.COL.hgruen }));
    var G = DS.GEWICHTE[st.id]; if (G) c.add(DS.txt(this, 240, 145, 'Wertung: ' + G.grund, { align: 'center', color: DS.COL.hblau }));
    var nx = DS.STUFEN[stufe + 1], anz = DS.stufenKunden(stufe).length;
    c.add(DS.txt(this, 240, 158, anz + ' Aufträge drehen' + (nx ? ', dann geht es ' + ({ doku: 'zur', serie: 'zur' }[nx.id] || 'zum') + ' ' + nx.name + '.' : ' – dann wartet die Goldene Klappe!'), { align: 'center', color: DS.COL.gelb }));
    c.add(DS.button(this, 180, 182, 120, 20, 'Weiter ▶', function () {
      items.forEach(function (o) { o.destroy(); });
      rb.forEach(function (o) { o.destroy(); });
      DS.rufBalken(self, 16, 222, 250);
    }, { color: DS.COL.gruen }));
    c.y = 30; c.alpha = 0;
    this.tweens.add({ targets: c, y: 0, alpha: 1, duration: 400, ease: 'Back.out' });
    this.time.delayedCall(500, function () { k.setFrame(1); });
    this.time.delayedCall(750, function () { k.setFrame(0); DS.sfx('klappe'); self.cameras.main.shake(100, 0.005); });
  }
});

// Abspann: Karriere-Bilanz und Credits
DS.AbspannScene = new Phaser.Class({
  Extends: Phaser.Scene,
  initialize: function () { Phaser.Scene.call(this, { key: 'Abspann' }); },
  create: function () {
    var self = this, s = DS.save;
    this.add.image(0, 0, 'titelbg').setOrigin(0, 0); this.add.image(0, 0, 'titelvorn').setOrigin(0, 0);
    DS.einblenden(this, 'titel');
    var v = s.verlauf || [], fuenf = v.filter(function (x) { return x.klappen === 5; }).length;
    var zeilen = [
      ['DREHSCHLUSS', DS.COL.gelb, 2], ['', 0], ['Deine Karriere', DS.COL.gelb], ['Aufträge: ' + s.auftraege, DS.COL.text], ['Ruf: ' + s.ruf, DS.COL.text],
      ['Konto: ' + DS.euro(s.geld), DS.COL.text], ['Drehtage mit 5 Klappen: ' + fuenf, DS.COL.text],
      ['Ausrüstung: ' + DS.ausStufenGekauft() + ' von ' + DS.ausStufenGesamt() + ' Stufen', DS.COL.text], ['', 0],
      ['Stufen', DS.COL.gelb]
    ];
    DS.STUFEN.forEach(function (st) { zeilen.push([st.name + ' ✓', DS.COL.hgruen]); });
    zeilen = zeilen.concat([['', 0], ['Mitgewirkt haben', DS.COL.gelb], ['Spielidee und Aufnahmeleitung: RONE', DS.COL.text], ['Programmierung und Pixel-Art: Claude', DS.COL.text],
      ['Musik und Klänge: ElevenLabs', DS.COL.text], ['Spiel-Engine: Phaser 3', DS.COL.text], ['', 0], ['Besonderer Dank', DS.COL.gelb], ['Der Gans. Sie war immer da.', DS.COL.hell],
      ['Allen Runnern dieser Welt.', DS.COL.hell], ['Dem Catering.', DS.COL.hell], ['', 0], ['Drehschluss!', DS.COL.gelb, 2]]);
    var band = this.add.graphics(); DS.verlauf(band, 110, 16, 260, 238, 0x0d0e18, 0x0d0e18, 0.55);
    var c = this.add.container(0, 280), y = 0;
    zeilen.forEach(function (z) {
      if (z[0]) { var t = DS.txt(self, 240, y, z[0], { align: 'center', color: z[1], scale: z[2] || 1, shadow: true }); c.add([t.schatten, t]); }
      y += z[2] ? 24 : 13;
    });
    this.tweens.add({ targets: c, y: -y + 120, duration: y * 45, ease: 'Linear' });
    DS.button(this, 380, 246, 92, 18, 'Zum Titel', function () { DS.wechsel(self, 'Titel'); }, { color: DS.COL.panel2, depth: 10 });
  }
});
