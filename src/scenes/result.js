// Drehschluss – Abschluss: Wertung, Kommentar, Belohnung fuer die Karriere
var DS = window.DS || (window.DS = {});

DS.wertung = function (r) {
  var k = DS.KUNDEN[r.kunde];
  var gewinn = k.honorar - r.gagen + r.kosten;
  var budget = DS.clamp(Math.round(gewinn / (k.honorar * 0.45) * 100), 0, 100);
  var ueber = Math.max(0, r.ueberMin || 0);
  var zeit = DS.clamp(Math.round(100 - ueber * 0.5), 0, 100);
  var stimm = Math.round(r.stimm), kunde = Math.round(r.kundeWert);
  var gesamt = Math.round(0.4 * kunde + 0.2 * stimm + 0.2 * budget + 0.2 * zeit);
  if (r.offen) gesamt = Math.min(gesamt, 50);
  var klappen = gesamt >= 82 ? 5 : gesamt >= 68 ? 4 : gesamt >= 54 ? 3 : gesamt >= 40 ? 2 : 1;
  var ruf = [-3, 1, 5, 9, 14][klappen - 1];
  return { gewinn: gewinn, budget: budget, zeit: zeit, stimm: stimm, kunde: kunde, gesamt: gesamt, klappen: klappen, ruf: ruf, ueber: ueber };
};

DS.ResultScene = new Phaser.Class({
  Extends: Phaser.Scene,
  initialize: function () { Phaser.Scene.call(this, { key: 'Ergebnis' }); },

  create: function (r) {
    var self = this, k = DS.KUNDEN[r.kunde];
    var w = DS.wertung(r);
    // Karriere fortschreiben und speichern
    var s = DS.save;
    s.geld += w.gewinn; s.ruf = Math.max(0, s.ruf + w.ruf); s.auftraege += 1; s.naechster = (s.naechster + 1) % DS.KUNDEN.length;
    s.verlauf.push({ kunde: k.firma, klappen: w.klappen, gewinn: w.gewinn, datum: new Date().toISOString().slice(0, 10) });
    if (s.verlauf.length > 30) s.verlauf.shift();
    s.plan = null; s.dreh = null;
    DS.speichern();
    DS.letzteWertung = w;

    this.add.image(0, 0, 'planbg').setOrigin(0, 0);
    DS.einblenden(this, 'titel');
    DS.panel(this, 0, 0, 480, 22, { fill: 0x1a1c2c });
    DS.txt(this, 240, 6, 'DREHSCHLUSS · ' + k.firma, { align: 'center', color: DS.COL.gelb });

    DS.panel(this, 8, 28, 250, 172);
    var zeilen = [
      ['★ Kunde · zählt 40 %', w.kunde, DS.COL.gelb, w.kunde + ' %'],
      ['♥ Stimmung · 20 %', w.stimm, DS.COL.rot, w.stimm + ' %'],
      ['€ Budget · 20 %', w.budget, DS.COL.hgruen, 'Gewinn ' + DS.euro(w.gewinn)],
      ['⏰ Zeit · 20 %', w.zeit, DS.COL.hblau, DS.uhr(r.ende) + (w.ueber ? ' · +' + Math.round(w.ueber) + ' Min. Überstd.' : ' · pünktlich ✓')]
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
    // Szenen
    var y2 = 160;
    DS.txt(this, 16, y2, 'Szenen:', { color: DS.COL.hell });
    k.szenen.forEach(function (sz, i) {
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
    if (extra.length) { var et = DS.txt(this, 274, 150, extra.join(' '), { maxWidth: 190, color: DS.COL.orange }); et.setAlpha(0); this.tweens.add({ targets: et, alpha: 1, delay: 2900, duration: 400 }); }

    // Belohnung
    DS.panel(this, 8, 204, 464, 34, { fill: 0x29366f });
    DS.txt(this, 16, 210, 'Für die Karriere:  ' + (w.gewinn >= 0 ? '+' : '') + DS.euro(w.gewinn) + '   Ruf ' + (w.ruf >= 0 ? '+' : '') + w.ruf, { color: DS.COL.gelb });
    DS.txt(this, 16, 222, 'Konto ' + DS.euro(s.geld) + ' · Ruf ' + s.ruf + ' · Aufträge ' + s.auftraege + ' · gespeichert ✓', { color: DS.COL.hell });

    var naechster = DS.KUNDEN[s.naechster];
    DS.button(this, 8, 246, 150, 20, '◀ Titel', function () { DS.wechsel(self, 'Titel'); }, { color: DS.COL.panel2 });
    DS.button(this, 282, 246, 190, 20, 'Nächster Auftrag ▶', function () { DS.wechsel(self, 'Plan'); }, { color: DS.COL.gruen });
    DS.txt(this, 464, 216, 'Nächster Kunde:', { align: 'right', color: DS.COL.hell });
    DS.txt(this, 464, 226, naechster.firma, { align: 'right', color: DS.COL.gelb });
    if (s.ruf >= 40) DS.txt(this, 220, 252, 'Werbespot kommt bald', { align: 'center', color: DS.COL.grau });
    DS.sfx('ende');
  }
});
