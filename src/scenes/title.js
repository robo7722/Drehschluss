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
  create: function (data) {
    var self = this;
    DS.beendeSchnell(); // aus dem Schnellspiel zurueck: Karriere wieder aktiv
    if (data && data.schnellMenue) this.time.delayedCall(350, function () { self.zeigeSchnell(); });
    this.add.image(0, 0, 'titelbg').setOrigin(0, 0);
    DS.einblenden(this, 'titel');
    // Suchscheinwerfer am Himmel
    var strahl = this.add.graphics().setBlendMode(Phaser.BlendModes.ADD).setAlpha(0.13);
    var winkel = { a: -0.5, b: 0.6 };
    function zeichneStrahl() {
      strahl.clear(); strahl.fillStyle(0xffe6a8, 1);
      [[90, winkel.a], [390, winkel.b]].forEach(function (s) {
        var x = s[0], y = 214, l = 260, w = 0.09; // steht hinter den Haeusern, wie bei einer Premiere
        strahl.fillTriangle(x, y, x + Math.sin(s[1] - w) * l, y - Math.cos(s[1] - w) * l, x + Math.sin(s[1] + w) * l, y - Math.cos(s[1] + w) * l);
      });
    }
    this.add.image(0, 0, 'titelvorn').setOrigin(0, 0); // Haeuserzeile vorne verdeckt die Scheinwerfer-Sockel
    this.tweens.add({ targets: winkel, a: 0.35, b: -0.3, duration: 5200, yoyo: true, repeat: -1, ease: 'Sine.inOut', onUpdate: zeichneStrahl });
    zeichneStrahl();
    // funkelnde Sterne
    for (var st = 0; st < 10; st++) {
      var sx = 20 + ((st * 97) % 440), sy = 22 + ((st * 53) % 110);
      var stern = this.add.rectangle(sx, sy, 1, 1, 0xffffff).setAlpha(0);
      this.tweens.add({ targets: stern, alpha: 1, duration: 600, yoyo: true, repeat: -1, delay: st * 470, repeatDelay: 2400 + st * 130 });
    }
    // Logo mit Umriss und Farbverlauf
    var lx = 240, ly = 40, logoTeile = [];
    [[-2, 0], [2, 0], [0, -2], [0, 2], [-2, -2], [2, 2], [-2, 2], [2, -2]].forEach(function (o) {
      logoTeile.push(self.add.bitmapText(lx + o[0], ly + o[1], 'pix', 'DREHSCHLUSS', 40).setOrigin(0.5, 0).setTint(0x1a1c2c));
    });
    logoTeile.push(this.add.bitmapText(lx, ly + 5, 'pix', 'DREHSCHLUSS', 40).setOrigin(0.5, 0).setTint(0x5d275d));
    var logo = this.add.bitmapText(lx, ly, 'pix', 'DREHSCHLUSS', 40).setOrigin(0.5, 0);
    logo.setTint(0xfff1b8, 0xfff1b8, 0xef7d57, 0xef7d57);
    logoTeile.push(logo);
    // Glanzstreifen ueber das Logo
    var glanz = this.add.rectangle(-40, ly + 14, 10, 36, 0xffffff, 0.5).setAngle(20).setBlendMode(Phaser.BlendModes.ADD);
    var maske = logo.createBitmapMask(); glanz.setMask(maske);
    this.tweens.add({ targets: glanz, x: 520, duration: 1100, delay: 1200, repeat: -1, repeatDelay: 3800, ease: 'Sine.inOut' });
    this.tweens.add({ targets: logoTeile.concat([glanz]), y: '-=2', duration: 1600, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    var unter = DS.txt(this, 240, 86, DS.save.goldeneKlappe ? '★ GOLDENE KLAPPE ★ · FREIES SPIEL' : 'DER DREHTAG-SIMULATOR', { align: 'center', color: DS.save.goldeneKlappe ? DS.COL.gelb : DS.COL.hell, shadow: true });
    // Klappe
    var kl = this.add.sprite(70, 58, 'klappe', 0).setScale(2);
    var kr = this.add.sprite(410, 58, 'klappe', 0).setScale(2).setFlipX(true);
    this.time.addEvent({ delay: 2600, loop: true, callback: function () {
      kl.setFrame(1); kr.setFrame(1);
      self.time.delayedCall(260, function () { kl.setFrame(0); kr.setFrame(0); DS.sfx('klappe'); self.cameras.main.shake(60, 0.003); });
    } });
    // Ein paar Figuren als Deko
    var deko = ['regie', 'kamera', 'ton', 'licht', 'runner'], crew = [];
    for (var i = 0; i < deko.length; i++) {
      var p = this.add.sprite(176 + i * 32, 250, 'p_' + deko[i], 0).setScale(2).setOrigin(0.5, 1);
      crew.push(p);
      (function (spr, k) {
        self.time.addEvent({ delay: 220 + k * 13, loop: true, callback: function () { spr.setFrame(spr.frame.name === 1 ? 2 : 1); } });
        self.tweens.add({ targets: spr, x: spr.x + 6, yoyo: true, repeat: -1, duration: 900 + k * 120, ease: 'Sine.inOut', onYoyo: function () { spr.toggleFlipX(); }, onRepeat: function () { spr.toggleFlipX(); } });
      })(p, i);
    }
    this.gansQuatsch(crew);

    var s = DS.save;
    var hatSpiel = s.auftraege > 0 || s.plan || s.dreh;
    var y = 102;
    if (hatSpiel) {
      DS.button(this, 160, y, 160, 22, 'Weiter ▶', function () { self.weiter(); }, { color: DS.COL.gruen });
    } else {
      DS.button(this, 160, y, 160, 22, 'Neues Spiel ▶', function () { DS.save = DS.neueKarriere(); DS.speichern(); DS.wechsel(self, 'Plan'); }, { color: DS.COL.gruen });
    }
    DS.button(this, 160, y + 26, 160, 22, '▶▶ Schnellspiel', function () { self.zeigeSchnell(); }, { color: DS.COL.lila });
    DS.button(this, 160, y + 52, 160, 17, 'Spielstände', function () { self.zeigeSpielstaende(); }, { color: DS.COL.blau });
    var musikBtn = DS.button(this, 160, y + 73, 78, 17, '♪ Musik: ' + (s.musik ? 'an' : 'aus'), function () {
      DS.save.musik = !DS.save.musik; DS.speichern(); musikBtn.setLabel('♪ Musik: ' + (DS.save.musik ? 'an' : 'aus')); DS.musikAktualisieren();
    }, { color: DS.COL.panel2 });
    var tonBtn = DS.button(this, 242, y + 73, 78, 17, 'Ton: ' + (s.ton ? 'an' : 'aus'), function () {
      DS.save.ton = !DS.save.ton; DS.speichern(); tonBtn.setLabel('Ton: ' + (DS.save.ton ? 'an' : 'aus')); DS.sfx('klick');
    }, { color: DS.COL.panel2 });
    if (DS.installEvent && !DS.istApp()) {
      var ib = DS.button(this, 160, y + 94, 160, 17, '▼ Als App installieren', function () {
        DS.installieren(function (ok) { DS.toast(self, ok ? 'Wird installiert ✓' : 'Installation abgebrochen', ok ? DS.COL.hgruen : DS.COL.orange); ib.setVisible(false); });
      }, { color: DS.COL.panel2 });
    }
    if (DS.startHinweis) { DS.toast(this, DS.startHinweis, DS.COL.hblau); DS.startHinweis = null; }
    var fb = this.add.graphics(); DS.rrect(fb, 2, 255, 160, 13, 0x0d0e18, 1); DS.rrect(fb, 444, 255, 34, 13, 0x0d0e18, 1);
    DS.txt(this, 6, 258, 'v' + DS.VERSION + ' · Stufe ' + ((DS.save.stufe || 0) + 1) + ': ' + DS.STUFEN[DS.save.stufe || 0].name, { color: DS.COL.rand });
    DS.txt(this, 474, 258, 'RONE', { align: 'right', color: DS.COL.rand });
  },
  weiter: function () {
    var s = DS.save;
    if (s.dreh && s.plan) DS.wechsel(this, 'Dreh', { plan: s.plan, weiter: s.dreh });
    else DS.wechsel(this, 'Plan');
  },

  // Fenster mit 3 Speicherplaetzen, Export und Import
  // Schnellspiel: geschaffte Auftraege nochmal spielen, mit Rekord
  // Die Gans macht Unsinn: zwickt die Crew, rennt quer durchs Bild, posiert im Lichtkegel ...
  gansQuatsch: function (crew) {
    var self = this, HEIM = 372, besetzt = false;
    var gans = this.add.sprite(HEIM, 249, 'gans', 0).setScale(2).setOrigin(0.5, 1).setDepth(5);
    var takt = 300;
    (function watschel() { gans.setFrame(gans.frame.name === 0 ? 1 : 0); self.time.delayedCall(takt, watschel); })();
    function blase(t, farbe) {
      // Sprechblase ueber den Koepfen der Crew, mit Zipfel zur Gans
      var x = Phaser.Math.Clamp(gans.x, 30, 450), tx = DS.txt(self, 0, -5, t, { align: 'center', color: farbe || DS.COL.gelb });
      var w = Math.ceil(tx.width) + 8, gr = self.add.graphics();
      gr.fillStyle(0x0d0e18, 0.85); gr.fillRoundedRect(-w / 2, -8, w, 15, 3);
      gr.fillTriangle(-3, 7, 3, 7, (gans.x - x) * 0.3, 12);
      var b = self.add.container(x, 199, [gr, tx]).setDepth(6);
      self.tweens.add({ targets: b, y: 195, alpha: 0, delay: 650, duration: 450, onComplete: function () { b.destroy(); } });
    }
    function honk(t) { blase(t || 'HONK!'); DS.sfx('honk'); }
    function geh(x, ms, weiter) { // Kopf zeigt nach links; nach rechts gespiegelt
      gans.setFlipX(x > gans.x); takt = ms < 600 ? 90 : 160;
      self.tweens.add({ targets: gans, x: x, duration: ms, ease: 'Linear', onComplete: function () { takt = 300; if (weiter) weiter(); } });
    }
    function huepf(spr, h) { self.tweens.add({ targets: spr, y: spr.y - (h || 8), duration: 130, yoyo: true, ease: 'Quad.out' }); }
    function fertig() { geh(HEIM, 1600, function () { gans.setFlipX(false); besetzt = false; plane(); }); }
    var streiche = [
      function () { // jemanden aus der Crew zwicken
        var opfer = crew[Math.floor(Math.random() * crew.length)];
        geh(opfer.x + 14, Math.abs(gans.x - opfer.x) * 14, function () {
          gans.setFlipX(false); honk(); huepf(opfer, 12);
          self.time.delayedCall(250, function () { opfer.toggleFlipX(); huepf(opfer, 6); });
          self.time.delayedCall(900, fertig);
        });
      },
      function () { // quer durch die Crew rennen, alle springen zur Seite
        honk('HONK HONK!');
        geh(110, 1100, function () { self.time.delayedCall(300, function () { geh(HEIM, 1100, function () { gans.setFlipX(false); besetzt = false; plane(); }); }); });
        crew.forEach(function (c, i) { self.time.delayedCall(280 + (4 - i) * 160, function () { huepf(c, 14); }); self.time.delayedCall(1700 + i * 160, function () { huepf(c, 10); }); });
      },
      function () { // im Lichtkegel posieren wie ein Star
        geh(240, 1900, function () {
          gans.setFlipX(false); blase('★', DS.COL.gelb);
          self.tweens.add({ targets: gans, scaleX: 2.6, scaleY: 2.6, duration: 300, yoyo: true, hold: 900, onComplete: function () { honk(); self.time.delayedCall(500, fertig); } });
          crew.forEach(function (c) { self.time.delayedCall(400, function () { c.setFlipX(c.x < 240); }); });
        });
      },
      function () { // flattern und schnattern
        honk('SCHNATTER!');
        self.tweens.add({ targets: gans, y: 237, duration: 160, yoyo: true, repeat: 2, ease: 'Quad.out', onComplete: function () { besetzt = false; plane(); } });
      },
      function () { // sich im Kreis drehen, bis es schwindelig wird
        var n = 0;
        self.time.addEvent({ delay: 110, repeat: 11, callback: function () { gans.toggleFlipX(); if (++n === 12) { blase('?!', DS.COL.hell); self.tweens.add({ targets: gans, angle: 12, duration: 150, yoyo: true, repeat: 1, onComplete: function () { gans.setFlipX(false); besetzt = false; plane(); } }); } } });
      },
      function () { // rechts aus dem Bild, kommt mit geklauter Wurst vom Catering zurueck
        geh(500, 1500, function () {
          self.time.delayedCall(700, function () {
            var wurst = self.add.rectangle(gans.x - 10, gans.y - 22, 8, 3, 0xb86f50).setDepth(6);
            gans.setFlipX(false);
            self.tweens.add({ targets: [gans, wurst], x: '-=' + (500 - HEIM), duration: 1500, onComplete: function () {
              honk('MEINS!'); self.time.delayedCall(700, function () { self.tweens.add({ targets: wurst, alpha: 0, duration: 400, onComplete: function () { wurst.destroy(); besetzt = false; plane(); } }); });
            } });
          });
        });
      }
    ];
    var letzter = -1;
    function los() {
      if (besetzt) return; besetzt = true;
      var n; do { n = Math.floor(Math.random() * streiche.length); } while (n === letzter); letzter = n;
      streiche[n]();
    }
    function plane() { self.time.delayedCall(2500 + Math.random() * 3000, los); }
    plane();
    // antippen: sofortiger Streich
    gans.setInteractive({ useHandCursor: true }).on('pointerdown', function () { if (besetzt) honk(); else los(); });
  },

  zeigeSchnell: function (reiter) {
    var self = this, D = 500, items = [];
    reiter = reiter || 'auftraege';
    function L(o) { items.push(o); return o; }
    function zu() { items.forEach(function (o) { o.destroy(); }); }
    L(this.add.rectangle(0, 0, 480, 270, 0x000000, 0.7).setOrigin(0, 0).setDepth(D).setInteractive());
    L(DS.panel(this, 14, 6, 452, 258, { depth: D }));
    L(DS.txt(this, 22, 12, '▶▶ Schnellspiel', { color: DS.COL.gelb, depth: D + 1 }));
    var r1 = L(DS.button(this, 250, 9, 100, 14, 'Aufträge', function () { zu(); self.zeigeSchnell('auftraege'); }, { color: DS.COL.panel2, depth: D + 1 }));
    var r2 = L(DS.button(this, 354, 9, 104, 14, 'Sonder-Szenarien', function () { zu(); self.zeigeSchnell('sonder'); }, { color: DS.COL.lila, depth: D + 1 }));
    (reiter === 'sonder' ? r2 : r1).setActive2(true);
    L(DS.txt(this, 22, 26, 'Gleiches Budget, Crew-Angebot und Wetter für alle. Zählt nicht für die Karriere.', { color: DS.COL.hell, depth: D + 1 }));
    var frei = DS.schnellFrei(), rek = DS.rekorde();
    function zeile(x, y, w, titel, offen, r, start) {
      var b = L(DS.button(self, x, y, w, 15, '', function () { if (offen) { zu(); start(); } }, { color: offen ? DS.COL.panel2 : 0x262b44, depth: D + 1 }));
      if (!offen) b.setEnabled(false);
      L(DS.txt(self, x + 4, y + 3, titel, { color: offen ? DS.COL.text : DS.COL.grau, depth: D + 2 }));
      L(DS.txt(self, x + w - 4, y + 3, offen ? (r ? '★ ' + r.note : 'neu') : '–', { align: 'right', color: r ? DS.COL.gelb : DS.COL.hell, depth: D + 2 }));
    }
    if (reiter === 'auftraege') {
      if (!frei.length) L(DS.txt(this, 240, 120, 'Noch nichts freigeschaltet: Schaffe zuerst Aufträge in der Karriere.', { align: 'center', color: DS.COL.orange, depth: D + 1 }));
      DS.KUNDEN.forEach(function (k, i) {
        var spalte = i < 12 ? 0 : 1, z = i < 12 ? i : i - 12;
        var name = k.firma.replace(/^(Kino|Serie|Doku|TV-Sendung|Show|Kuppelshow|Krimi|Sitcom) /, ''); if (name.length > 24) name = name.slice(0, 23) + '…';
        zeile(20 + spalte * 222, 38 + z * 16, 216, (DS.tageVon(k) > 1 ? DS.tageVon(k) + 'T ' : '') + name, frei.indexOf(i) >= 0, rek[k.id], function () { DS.starteSchnell(self, i); });
      });
    } else {
      DS.SONDER.forEach(function (so, i) {
        var ki = DS.KUNDEN.findIndex(function (k) { return k.id === so.basis; }), offen = frei.indexOf(ki) >= 0, y = 38 + i * 19;
        zeile(20, y, 440, so.titel, offen, rek['sonder:' + so.id], function () { DS.starteSchnell(self, ki, so.id); });
        L(DS.txt(self, 160, y + 3, offen ? DS.KUNDEN[ki].firma : 'frei nach: ' + DS.KUNDEN[ki].firma, { color: DS.COL.hell, depth: D + 2 }));
      });
    }
    L(DS.button(this, 190, 244, 100, 16, 'Schließen', function () { zu(); }, { color: DS.COL.panel2, depth: D + 1 }));
  },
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
          DS.platz = n; DS.save = DS.neueKarriere(); DS.speichern(); DS.wechsel(self, 'Plan');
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
