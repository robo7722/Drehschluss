// Drehschluss – Start und Titelbildschirm
var DS = window.DS || (window.DS = {});

DS.BootScene = new Phaser.Class({
  Extends: Phaser.Scene,
  initialize: function () { Phaser.Scene.call(this, { key: 'Boot' }); },
  create: function () {
    DS.makeFont(this);
    DS.makeAllArt(this);
    this.scene.start('Titel');
  }
});

DS.TitleScene = new Phaser.Class({
  Extends: Phaser.Scene,
  initialize: function () { Phaser.Scene.call(this, { key: 'Titel' }); },
  create: function () {
    var self = this;
    this.add.image(0, 0, 'titelbg').setOrigin(0, 0);
    // Logo
    var logo = DS.txt(this, 240, 46, 'DREHSCHLUSS', { scale: 4, align: 'center', color: DS.COL.gelb, shadow: 0x5d275d });
    logo.schatten.y += 2; logo.schatten.x += 1;
    DS.txt(this, 240, 92, 'Der Drehtag-Simulator', { align: 'center', color: DS.COL.hell });
    // Klappe
    var kl = this.add.sprite(78, 64, 'klappe', 0).setScale(2);
    var kr = this.add.sprite(402, 64, 'klappe', 0).setScale(2).setFlipX(true);
    this.time.addEvent({ delay: 2200, loop: true, callback: function () {
      kl.setFrame(1); kr.setFrame(1);
      self.time.delayedCall(260, function () { kl.setFrame(0); kr.setFrame(0); DS.sfx('klappe'); self.cameras.main.shake(60, 0.004); });
    } });
    // Ein paar Figuren als Deko
    var deko = ['regie', 'kamera', 'ton', 'licht', 'runner'];
    for (var i = 0; i < deko.length; i++) {
      var p = this.add.sprite(176 + i * 32, 252, 'p_' + deko[i], 0).setScale(2).setOrigin(0.5, 1);
      (function (spr, k) {
        self.time.addEvent({ delay: 220 + k * 13, loop: true, callback: function () { spr.setFrame(spr.frame.name === 1 ? 2 : 1); } });
        self.tweens.add({ targets: spr, x: spr.x + 6, yoyo: true, repeat: -1, duration: 900 + k * 120, ease: 'Sine.inOut', onYoyo: function () { spr.toggleFlipX(); }, onRepeat: function () { spr.toggleFlipX(); } });
      })(p, i);
    }
    var gans = this.add.sprite(370, 250, 'gans', 0).setScale(2).setOrigin(0.5, 1);
    this.time.addEvent({ delay: 300, loop: true, callback: function () { gans.setFrame(gans.frame.name === 0 ? 1 : 0); } });

    var s = DS.save;
    var hatSpiel = s.auftraege > 0 || s.plan || s.dreh;
    var y = 108;
    if (hatSpiel) {
      DS.button(this, 165, y, 150, 20, 'Weiter ▶', function () { self.weiter(); }, { color: DS.COL.gruen });
      DS.txt(this, 240, y + 24, 'Spielstand ' + DS.platz + ': ' + DS.platzInfo(s), { align: 'center', color: DS.COL.hell });
    } else {
      DS.button(this, 165, y, 150, 20, 'Neues Spiel ▶', function () { DS.save = DS.neueKarriere(); DS.speichern(); self.scene.start('Plan'); }, { color: DS.COL.gruen });
      DS.txt(this, 240, y + 24, 'Du bist Aufnahmeleiter. Plane abends, rette tagsüber den Dreh.', { align: 'center', color: DS.COL.hell });
    }
    DS.button(this, 165, y + 38, 150, 16, 'Spielstände', function () { self.zeigeSpielstaende(); }, { color: DS.COL.blau });
    var tonBtn = DS.button(this, 165, y + 58, 150, 16, 'Ton: ' + (s.ton ? 'an' : 'aus'), function () {
      DS.save.ton = !DS.save.ton; DS.speichern(); tonBtn.setLabel('Ton: ' + (DS.save.ton ? 'an' : 'aus')); DS.sfx('klick');
    }, { color: DS.COL.rand });
    if (DS.installEvent && !DS.istApp()) {
      var ib = DS.button(this, 165, y + 78, 150, 16, '▼ Als App installieren', function () {
        DS.installieren(function (ok) { DS.toast(self, ok ? 'Wird installiert ✓' : 'Installation abgebrochen', ok ? DS.COL.hgruen : DS.COL.orange); ib.setVisible(false); });
      }, { color: DS.COL.lila });
    }
    if (DS.startHinweis) { DS.toast(this, DS.startHinweis, DS.COL.hblau); DS.startHinweis = null; }
    DS.txt(this, 6, 257, 'v' + DS.VERSION + ' · Stufe 1: Imagefilm', { color: DS.COL.grau });
    DS.txt(this, 474, 257, 'RONE', { align: 'right', color: DS.COL.grau });
  },
  weiter: function () {
    var s = DS.save;
    if (s.dreh && s.plan) this.scene.start('Dreh', { plan: s.plan, weiter: s.dreh });
    else this.scene.start('Plan');
  },

  // Fenster mit 3 Speicherplaetzen, Export und Import
  zeigeSpielstaende: function (meldung) {
    var self = this;
    if (this.menue) this.menue.forEach(function (o) { o.destroy(); });
    var items = this.menue = [];
    function L(o) { items.push(o); return o; }
    function zu() { items.forEach(function (o) { o.destroy(); }); self.menue = null; }
    L(this.add.rectangle(0, 0, 480, 270, 0x000000, 0.7).setOrigin(0, 0).setInteractive().setDepth(500));
    L(DS.panel(this, 30, 30, 420, 212, { depth: 500 }));
    L(DS.txt(this, 240, 38, 'Spielstände', { align: 'center', color: DS.COL.gelb, depth: 501 }));
    for (var n = 1; n <= DS.SLOTS; n++) (function (n) {
      var d = DS.ladePlatz(n), y = 54 + (n - 1) * 40, aktiv = n === DS.platz;
      L(DS.panel(self, 38, y, 404, 36, { fill: aktiv ? 0x29366f : 0x1f2338, rand: aktiv ? DS.COL.gelb : DS.COL.rand, depth: 501 }));
      L(DS.txt(self, 46, y + 5, 'Spielstand ' + n + (aktiv ? '  (aktiv)' : ''), { color: aktiv ? DS.COL.gelb : DS.COL.text, depth: 502 }));
      L(DS.txt(self, 46, y + 19, DS.platzInfo(d), { color: d ? DS.COL.hell : DS.COL.grau, depth: 502 }));
      if (d) {
        L(DS.button(self, 330, y + 4, 52, 14, 'Laden', function () { DS.waehlePlatz(n); self.scene.restart(); }, { color: DS.COL.gruen, depth: 502 }));
        L(DS.button(self, 386, y + 4, 52, 14, 'Löschen', function () { self.frageLoeschen(n); }, { color: DS.COL.rot, depth: 502 }));
      } else {
        L(DS.button(self, 330, y + 4, 108, 14, 'Neues Spiel', function () {
          DS.platz = n; DS.save = DS.neueKarriere(); DS.speichern(); self.scene.start('Plan');
        }, { color: DS.COL.gruen, depth: 502 }));
      }
    })(n);
    L(DS.txt(this, 240, 178, 'Spielstand als Datei sichern oder auf ein anderes Gerät holen:', { align: 'center', color: DS.COL.hell, depth: 501 }));
    L(DS.button(this, 46, 192, 190, 16, 'Aktiven Stand exportieren', function () { DS.speichern(); DS.exportieren(); self.zeigeSpielstaende('Datei wird heruntergeladen.'); }, { color: DS.COL.blau, depth: 501 }));
    L(DS.button(this, 244, 192, 190, 16, 'Datei importieren', function () {
      DS.importieren(function (ok) { self.zeigeSpielstaende(ok ? 'Importiert in Spielstand ' + DS.platz + ' ✓' : 'Das ist keine gültige Spielstand-Datei.'); });
    }, { color: DS.COL.blau, depth: 501 }));
    if (meldung) L(DS.txt(this, 240, 213, meldung, { align: 'center', color: DS.COL.hgruen, depth: 501 }));
    L(DS.button(this, 190, 222, 100, 16, 'Schließen', function () { zu(); self.scene.restart(); }, { color: DS.COL.panel2, depth: 501 }));
  },
  frageLoeschen: function (n) {
    var self = this, items = [];
    function L(o) { items.push(o); return o; }
    L(this.add.rectangle(0, 0, 480, 270, 0x000000, 0.6).setOrigin(0, 0).setInteractive().setDepth(600));
    L(DS.panel(this, 120, 95, 240, 70, { depth: 600 }));
    L(DS.txt(this, 240, 104, 'Spielstand ' + n + ' wirklich löschen?', { align: 'center', color: DS.COL.gelb, depth: 601 }));
    L(DS.button(this, 134, 136, 100, 18, 'Ja, löschen', function () {
      DS.loeschePlatz(n);
      if (n === DS.platz) DS.save = DS.neueKarriere();
      items.forEach(function (o) { o.destroy(); }); self.zeigeSpielstaende('Spielstand ' + n + ' gelöscht.');
    }, { color: DS.COL.rot, depth: 601 }));
    L(DS.button(this, 246, 136, 100, 18, 'Abbrechen', function () { items.forEach(function (o) { o.destroy(); }); }, { color: DS.COL.rand, depth: 601 }));
  }
});
