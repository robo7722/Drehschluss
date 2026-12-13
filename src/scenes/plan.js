// Drehschluss – Planungsphase am Vorabend: Briefing, Crew, Dispo
var DS = window.DS || (window.DS = {});

DS.PlanScene = new Phaser.Class({
  Extends: Phaser.Scene,
  initialize: function () { Phaser.Scene.call(this, { key: 'Plan' }); },

  create: function () {
    var s = DS.save;
    // Alte Spielstaende: eine gespeicherte Wendung, die nicht zur Auftragsart passt (z. B. Firmenjubilaeum bei einer TV-Sendung), durch eine passende ersetzen
    if (s.plan && s.plan.wendung && !(s.plan.tag > 1)) {
      var kw = DS.KUNDEN[s.plan.kunde], artW = (kw && kw.stufe) || 'imagefilm', alt = DS.wendungVon(s.plan);
      if (alt && alt.art && alt.art.indexOf(artW) < 0) {
        var passt = DS.WENDUNGEN.filter(function (x) { return x.id !== alt.id && !x.mod.wetter && (!x.art || x.art.indexOf(artW) >= 0); });
        var neu = passt[Math.floor(Math.random() * passt.length)]; s.plan.wendung = neu.id; s.letzteWendung = neu.id;
      }
    }
    // Plan anlegen oder fortsetzen
    if (!s.plan || s.plan.kunde !== s.naechster % DS.KUNDEN.length) {
      var k = DS.KUNDEN[s.naechster % DS.KUNDEN.length];
      s.plan = {
        kunde: s.naechster % DS.KUNDEN.length, crew: {},
        reihe: k.szenen.map(function (z) { return z.id; }).concat(['pause']),
        start: 8 * 60, wetter: DS.neuesWetter()
      };
      s.plan.angebot = DS.crewAngebot(k, s.letzteCrew);
      // Wendung: ab dem zweiten Auftrag bei etwa 40 %, nie zweimal dieselbe hintereinander
      if (!s.schnell && s.auftraege >= 1 && Math.random() < 0.4) {
        var art = k.stufe || 'imagefilm', wl = DS.WENDUNGEN.filter(function (x) { return x.id !== s.letzteWendung && (!x.art || x.art.indexOf(art) >= 0); }), wd = wl[Math.floor(Math.random() * wl.length)];
        s.plan.wendung = wd.id; s.letzteWendung = wd.id;
        if (wd.mod.wetter) s.plan.wetter = Object.assign({}, wd.mod.wetter);
      }
      if (s.schnell) { // Schnellspiel: gleiches Wetter und Crew-Angebot fuer alle, Sonder-Regeln
        var mod = s.schnellMod || {};
        DS.mitSaat(s.schnellId || k.id, function () {
          s.plan.wetter = mod.wetter ? Object.assign({}, mod.wetter) : DS.neuesWetter();
          s.plan.angebot = DS.crewAngebot(k, {});
          if (mod.maxSterne) DS.ROLLEN.forEach(function (r) {
            s.plan.angebot[r.id] = DS.shuffle(DS.CREW[r.id].filter(function (c) { return c.staerke <= mod.maxSterne; })).slice(0, 3).sort(function (a, b) { return a.gage - b.gage; }).map(function (c) { return c.id; });
          });
        });
      }
      DS.speichern();
    }
    this.plan = s.plan;
    this._toastY = 226;
    if (!this.plan.angebot) this.plan.angebot = DS.crewAngebot(DS.KUNDEN[this.plan.kunde], s.letzteCrew);
    DS.einblenden(this, 'planung');
    if (!this.plan.schritt) this.plan.schritt = DS.crewWerte(this.plan).voll ? 3 : (Object.keys(this.plan.crew).length ? 2 : 1);
    this.kunde = DS.planKunde(this.plan);
    this.tage = DS.tageVon(this.kunde); this.tag = this.plan.tag || 1;
    this.rolle = 'regie';
    this.sel = 0;
    this.tab = this.plan.schritt >= 3 ? 'dispo' : (this.plan.schritt === 2 ? 'crew' : 'briefing');
    this.add.image(0, 0, 'planbg').setOrigin(0, 0);
    this.layer = [];
    this.baueKopf();
    this.zeigeTab();
  },

  // ----- feste Kopfzeile, Reiter, Fusszeile -----
  baueKopf: function () {
    var self = this, k = this.kunde;
    DS.panel(this, 0, 0, 480, 30, { fill: 0x1a1c2c });
    var kopf = DS.txt(this, 6, 4, 'VORABEND · ' + DS.STUFEN[DS.kundeStufe(k)].name + ' ' + k.titel, { color: DS.COL.gelb });
    DS.txt(this, 6, 16, k.firma + (this.tage > 1 ? ' · Drehtag ' + this.tag + '/' + this.tage : ''), { color: this.tage > 1 ? DS.COL.hblau : DS.COL.hell });
    this.kontoTxt = DS.txt(this, 474, 4, 'Konto ' + DS.euro(DS.save.geld), { align: 'right', color: DS.COL.hell });
    this.kontoTxt.setText = (function (o) { return function (v) { return o(v + ' · Ruf ' + DS.save.ruf); }; })(this.kontoTxt.setText.bind(this.kontoTxt)); this.kontoTxt.setText('Konto ' + DS.euro(DS.save.geld));
    // Kopfzeile kuerzen, bis sie nicht mehr in die Konto-Anzeige ragt
    var frei = (DS.save.schnell ? 474 : this.kontoTxt.x - this.kontoTxt.width) - 8, ktit = k.titel;
    while (kopf.x + kopf.width > frei && ktit.length > 8) { ktit = ktit.slice(0, -2); kopf.setText(DS.clean('VORABEND · ' + DS.STUFEN[DS.kundeStufe(k)].name + ' ' + ktit.replace(/[ ,:–-]+$/, '') + '…')); }
    if (!DS.save.schnell) DS.rufBalken(this, 330, 16, 144);
    this.tabs = {};
    var defs = [['briefing', '1 Briefing'], ['crew', '2 Crew'], ['dispo', '3 Dispo']];
    defs.forEach(function (d, i) {
      self.tabs[d[0]] = DS.button(self, 6 + i * 78, 34, 74, 16, d[1], function () { if (self.offen(d[0])) { self.tab = d[0]; self.zeigeTab(); } }, { color: DS.COL.panel2 });
      if (i < 2) DS.txt(self, 6 + i * 78 + 75, 38, '▶', { color: DS.COL.grau });
    });
    this.shopBtn = DS.button(this, 244, 34, 88, 16, '€ Ausrüstung', function () { self.zeigeShop(); }, { color: DS.COL.lila });
    var kaufbar = DS.ausAngebote().filter(function (a) { return DS.save.geld >= a.preis; });
    var wend = DS.wendungVon(this.plan);
    if (wend && !DS.save.schnell) this.time.delayedCall(800, function () { DS.toast(self, '▶▶ Wendung: ' + wend.titel + ' – siehe Briefing', DS.COL.gelb); });
    if (DS.save.schnell) { // Schnellspiel: kein Einkauf, kein Speichern, Rekord oben rechts
      this.shopBtn.setVisible(false); kaufbar = [];
      var rk = DS.rekorde()[DS.save.schnellId || k.id];
      this.kontoTxt.setVisible(false); DS.txt(this, 474, 4, '▶▶ Schnellspiel' + (rk ? ' · Rekord ' + rk.note : ''), { align: 'right', color: DS.COL.gelb });
      this.time.delayedCall(700, function () { DS.toast(self, '▶▶ Schnellspiel: zählt nur für den Rekord, nicht für die Karriere.', DS.COL.gelb); });
    }
    if (kaufbar.length) this.time.delayedCall(600, function () { DS.toast(self, 'Genug Geld auf dem Konto: Ausrüstung kaufen oder ausbauen? (€ Ausrüstung)', DS.COL.hgruen); });
    if (!DS.save.schnell) DS.button(this, 336, 34, 70, 16, 'Speichern', function () {
      DS.toast(self, DS.speichern() ? 'Gespeichert ✓ (Spielstand ' + DS.platz + ')' : 'Speichern nicht möglich!', DS.COL.hgruen);
    }, { color: DS.COL.panel2 });
    this.titelBtn = DS.button(this, 410, 34, 64, 16, '◀ Titel', function () { DS.speichern(); DS.wechsel(self, 'Titel'); }, { color: DS.COL.panel2 });
    // Fusszeile
    DS.panel(this, 0, 240, 480, 30, { fill: 0x1a1c2c });
    // Geldzeile als gut sichtbarer Knopf: oeffnet die Kostenaufstellung
    this.fussText = DS.button(this, 4, 242, 330, 14, '', function () { DS.zeigeKostenFenster(self, 'Voraussichtliche Kosten', self.kostenPrognose(), 'Voraussichtlicher Gewinn'); }, { color: DS.COL.blau });
    this.fussText2 = DS.txt(this, 6, 258, '', { color: DS.COL.hell });
    this.startBtn = DS.button(this, 340, 245, 134, 20, '', function () { self.weiter(); }, { color: DS.COL.gruen });
    this.aktualisiereFuss();
  },

  // Laden: dauerhafte Ausruestung fuer die eigene Produktionsfirma
  zeigeShop: function () {
    var self = this, D = 1500, items = [];
    this.time.delayedCall(50, function () { DS.tutorial(self, 'shop', 'Ausrüstung', 'Was du kaufst, wirkt für immer. Viele Teile kannst du später noch ausbauen. Tipp: Zuerst, was jeden Drehtag hilft (Laune, Tempo). Die großen Ausbauten lohnen sich ab den Kinofilmen.', { y: 100, h: 80 }); });
    function L(o) { items.push(o); return o; }
    function zu() { items.forEach(function (o) { o.destroy(); }); }
    L(this.add.rectangle(0, 0, 480, 270, 0x000000, 0.7).setOrigin(0, 0).setDepth(D).setInteractive());
    L(DS.panel(this, 14, 12, 452, 244, { depth: D }));
    L(DS.txt(this, 24, 18, 'Ausrüstung für deine Produktionsfirma', { color: DS.COL.gelb, depth: D + 1 }));
    L(DS.txt(this, 456, 18, 'Konto ' + DS.euro(DS.save.geld), { align: 'right', color: DS.save.geld >= 0 ? DS.COL.hgruen : DS.COL.rot, depth: D + 1 }));
    DS.AUSRUESTUNG.forEach(function (a, i) {
      var y = 31 + Math.round(i * 22.5), st = DS.aus(a.id), n = DS.ausNaechste(a), voll = !n, geht = n && DS.save.geld >= n.preis;
      var zeig = n || Object.assign({}, a.stufen[a.stufen.length - 1]);
      var stufeTxt = a.stufen.length > 1 ? ' · Stufe ' + (voll ? st : st + 1) + '/' + a.stufen.length : '';
      L(DS.panel(self, 20, y, 440, 22, { fill: st ? 0x1f3a2c : 0x1f2338, rand: st ? DS.COL.gruen : DS.COL.rand, depth: D + 1, schatten: false }));
      var nm = L(DS.txt(self, 26, y + 3, zeig.name, { color: voll ? DS.COL.hgruen : DS.COL.text, depth: D + 2 }));
      if (stufeTxt) L(DS.txt(self, 26 + nm.width, y + 3, stufeTxt, { color: DS.COL.grau, depth: D + 2 }));
      L(DS.txt(self, 26, y + 12, zeig.wirkung, { color: DS.COL.hell, depth: D + 2 }));
      if (n) L(DS.txt(self, 384, y + 7, DS.euro(n.preis), { align: 'right', color: geht ? DS.COL.gelb : DS.COL.orange, depth: D + 2 }));
      var b = L(DS.button(self, 390, y + 3, 66, 15, voll ? '✓ fertig' : (st ? 'Ausbauen' : 'Kaufen'), function () {
        DS.ausKaufen(n); DS.speichern();
        DS.sfx('geld'); self.kontoTxt.setText('Konto ' + DS.euro(DS.save.geld));
        zu(); self.zeigeShop(); self.zeigeTab();
        DS.toast(self, n.name + ' gekauft! ' + n.wirkung, DS.COL.hgruen);
      }, { color: DS.COL.gruen, depth: D + 2, klang: 'stern' }));
      if (voll || !geht) b.setEnabled(false);
      if (voll) b.setActive2(true);
    });
    L(DS.button(this, 190, 234, 100, 17, 'Schließen', function () { zu(); }, { color: DS.COL.panel2, depth: D + 1 }));
  },

  // Welcher Schritt ist schon freigeschaltet?
  offen: function (tab) {
    if (tab === 'briefing') return true;
    if (tab === 'crew') return this.plan.schritt >= 2;
    return this.plan.schritt >= 3 && DS.crewWerte(this.plan).voll;
  },
  // Hauptknopf unten rechts: fuehrt Schritt fuer Schritt durch die Planung
  weiter: function () {
    var voll = DS.crewWerte(this.plan).voll;
    if (this.tab === 'briefing') { this.plan.schritt = Math.max(this.plan.schritt, 2); this.tab = 'crew'; }
    else if (this.tab === 'crew') { if (!voll) return; this.plan.schritt = 3; this.tab = 'dispo'; this.sel = 0; }
    else if (this.tab === 'dispo') { this.starten(); return; }
    this.zeigeTab();
  },
  // Voraussichtliche Kosten: Gagen, Statisten/Stunts der Szenen von heute, Ueberstunden laut Dispo
  kostenPrognose: function () {
    var cw = DS.crewWerte(this.plan), sch = cw.voll ? DS.planSchaetzung(this.plan, this.kunde) : null;
    return DS.kostenZeilen({ k: DS.KUNDEN[this.plan.kunde], plan: this.plan, cw: cw, tage: this.tage, posten: null, offen: this.kunde.szenen, ueberMin: sch ? Math.max(0, sch.ende - sch.feierabend) : 0 });
  },
  aktualisiereFuss: function () {
    var cw = DS.crewWerte(this.plan), k = this.kunde;
    var kz = this.kostenPrognose(), rest = kz.summe, kosten = DS.honorar(k) - rest;
    this.fussText.setLabel('€ Honorar ' + DS.euro(DS.honorar(k)) + ' – Kosten ' + DS.euro(kosten) + ' = ' + DS.euro(rest) + '  · Details ▶');
    var fehlt = DS.ROLLEN.filter(function (r) { return !this.plan.crew[r.id]; }, this).map(function (r) { return r.name; });
    var hinweis, farbe = DS.COL.hell;
    if (this.tab === 'briefing') {
      hinweis = 'Schritt 1/3: Briefing lesen, dann Crew buchen.';
      this.startBtn.setLabel('Weiter: Crew ▶'); this.startBtn.setEnabled(true);
    } else if (this.tab === 'crew') {
      hinweis = fehlt.length ? 'Noch buchen: ' + fehlt.join(', ') : 'Schritt 2/3 · Crew komplett ✓ Weiter zur Dispo.';
      farbe = fehlt.length ? DS.COL.orange : DS.COL.hgruen;
      this.startBtn.setLabel('Weiter: Dispo ▶'); this.startBtn.setEnabled(cw.voll);
    } else {
      var sch = DS.planSchaetzung(this.plan, k);
      var n = sch.rows.filter(function (r) { return r.warn.length; }).length;
      hinweis = n ? 'Schritt 3/3 · ' + n + ' Zeilen mit ⚠ – umstellen oder drehen' : 'Schritt 3/3 · Dispo passt ✓ Auf zum Drehtag!';
      farbe = n ? DS.COL.orange : DS.COL.hgruen;
      this.startBtn.setLabel('Drehtag starten ▶'); this.startBtn.setEnabled(cw.voll);
    }
    this.fussText2.setText(hinweis); this.fussText2.setTint(farbe);
    for (var t in this.tabs) { this.tabs[t].setEnabled(this.offen(t)); this.tabs[t].setActive2(t === this.tab); }
  },

  leere: function () { this.layer.forEach(function (o) { o.destroy(); }); this.layer = []; },
  L: function (o) { this.layer.push(o); return o; },

  zeigeTab: function () {
    this.leere();
    if (this.tab === 'briefing') this.zeigeBriefing();
    if (this.tab === 'crew') this.zeigeCrew();
    if (this.tab === 'dispo') this.zeigeDispo();
    var self = this;
    if (this.tab === 'briefing' && !DS.tutorial(this, 'plan', 'Der Vorabend', 'Du bist Aufnahmeleiter und planst heute Abend den Drehtag. Oben siehst du die 3 Schritte: Briefing, Crew, Dispo. Lies den Auftrag und die Regeln unter „Heute wichtig“. Danach unten rechts weiter.', { ziel: [6, 54, 300, 182], y: 140, h: 96 })) {
      // Ausruestung erklaeren, sobald man sich das erste Teil leisten kann
      var geld = DS.save ? DS.save.geld : 0, leistbar = DS.ausAngebote().some(function (a) { return geld >= a.preis; });
      if (this.tag > 1 && DS.tutorial(this, 'folgetag', 'Der nächste Drehtag', 'Neuer Tag, gleiche Crew: Gebucht ist sie für alle Drehtage. Oben steht der Rückblick, die Laune vom Vortag wirkt nach. Szenen und Wetter sind neu – plane die Dispo für heute neu.', { ziel: [6, 54, 300, 182], y: 140, h: 80 })) return;
      if (leistbar) DS.tutorial(this, 'ausruestung', 'Geld investieren', 'Dein Konto reicht für die erste Ausrüstung! Oben über den lila Knopf kaufst du dauerhafte Vorteile: schnellere Umbauten, bessere Laune, mehr Honorar. Was du kaufst, wirkt bei allen weiteren Aufträgen.', { ziel: [244, 34, 88, 16], y: 120, h: 88 });
    }
    if (this.tab === 'crew') {
      var self2 = this, bed = DS.crewBedarf(DS.KUNDEN[this.plan.kunde]), mitBedarf = DS.ROLLEN.some(function (r) { return bed[r.id].anzahl; });
      var bedTut = function () { if (mitBedarf) DS.tutorial(self2, 'crewbedarf', 'Besondere Szenen', 'Dieser Auftrag hat besondere Szenen. Links bei jeder Rolle stehen ihre Symbole (✸ Kamera, ☺ Regie, ▣ Licht, ♪ Ton, ♞ Runner), oben rechts die Empfehlung. Bei mehreren Drehtagen zählen alle Tage.', { ziel: [6, 54, 150, 182], y: 140, h: 88 }); };
      var listeJetzt = (this.plan.angebot[this.rolle] || []).map(function (id) { return DS.crewById(self2.rolle, id); });
      if (listeJetzt.some(DS.istDiva) && DS.save.tutorial && DS.save.tutorial.crew && DS.tutorial(this, 'diva', 'Stars mit Allüren', '★5-Leute sind die Besten – und wissen das. „Allüren“ heißt: Sie drücken die Stimmung der Crew (♥ –2) und bringen eigene Ereignisse mit, etwa Nachverhandlungen oder Sonderwünsche. Manchmal ist ★4 die klügere Wahl.', { ziel: [162, 54, 312, 182], y: 140, h: 88 })) return;
      if (!DS.tutorial(this, 'crew', 'Die Crew buchen', 'Buche für jede der 5 Rollen eine Person. Mehr ★ = schneller und bessere ★ Qualität der Szenen, aber teurer. Regie und Kamera zählen bei jeder Szene. Manche bringen Stimmung mit (♥ + oder –).', { ziel: [162, 54, 312, 182], y: 140, h: 91, danach: bedTut })) bedTut();
    }
    if (this.tab === 'dispo') {
      var self3 = this, fenster = (this.kunde.szenen || []).some(function (sz) { return (sz.h || []).some(function (h) { return DS.FENSTER.indexOf(h) >= 0; }); });
      var kostTut = function () { DS.tutorial(self3, 'kosten', 'Kosten im Blick', 'Unten stehen Honorar, Kosten und Gewinn. „Details ▶“ zeigt alle Posten: Gagen, Szenen mit ☺ Statisten oder ✸ Stunts (gute Regie bzw. Kamera brauchen weniger Takes) und Überstunden. Weniger Kosten = bessere Budget-Wertung.', { ziel: [0, 240, 336, 30], y: 120, h: 96 }); };
      var fTut = function () { if (!fenster || !DS.tutorial(self3, 'fenster', 'Zeitfenster', 'Manche Szenen gehen nur zu bestimmten Uhrzeiten: ¤ Betrieb (türkis), ☀ Morgenlicht (orange), ☾ Abendlicht (lila). Die Striche unter der Zeitleiste zeigen, wann. Bist du zu früh, wartet die Crew – das kostet nur Zeit.', { ziel: [6, 54, 468, 182], y: 140, h: 88 , danach: kostTut })) kostTut(); };
      var farbTut = function () { if (!DS.tutorial(self3, 'dispofarben', 'Die Zeitleiste', 'Graue Blöcke sind deine Szenen, grün ist die Pause. Die Striche darunter: gelb = Star da, blau = Regen (gestrichelt = nur möglich). Rot = Feierabend; ein roter Strich über einer Szene heißt Problem.', { ziel: [6, 66, 468, 44], y: 140, h: 88, danach: fTut })) fTut(); };
      if (!DS.tutorial(this, 'dispo', 'Die Dispo (dein Drehplan)', 'Halte eine Zeile gedrückt und zieh sie an eine neue Stelle (oder ▲▼). Mit ◀▶ oben stellst du den Drehbeginn ein. ⚠ zeigt ein Problem, z. B. Star nicht da, Regen oder Pause fehlt. Tippe eine Szene an: unten steht, was zu beachten ist.', { ziel: [6, 54, 468, 182], y: 140, h: 96, danach: farbTut })) farbTut();
    }
    this.aktualisiereFuss();
    DS.speichern();
  },

  // ----- Briefing -----
  zeigeBriefing: function () {
    var self = this, k = this.kunde, w = this.plan.wetter, L = this.L.bind(this), m = DS.motivVon(k);
    // Auftrag
    L(DS.panel(this, 6, 54, 300, 182));
    L(DS.txt(this, 14, 60, 'Der Auftrag', { color: DS.COL.gelb }));
    var so = (DS.save.schnellSonder && DS.SONDER.filter(function (x) { return x.id === DS.save.schnellSonder; })[0]) || DS.wendungVon(this.plan);
    // Auftrag (bzw. Rueckblick am Folgetag), darunter eine Wendung oder ein Sonder-Szenario – nicht statt des Auftrags
    var yb = 74, tb = L(DS.txt(this, 14, yb, this.tag > 1 ? DS.rueckblick(this.plan) : k.brief, { maxWidth: 284, color: DS.COL.text }));
    yb += tb.height + 4;
    if (so && this.tag <= 1) { var tw = L(DS.txt(this, 14, yb, '▶▶ ' + so.titel + ': ' + so.text, { maxWidth: 284, color: DS.COL.gelb })); yb += tw.height + 4; }
    yb = Math.max(yb, 104);
    L(DS.txt(this, 14, yb, 'Drehort: ' + (DS.ORTE[k.id] || m.ort) + (this.tage > 1 ? ' · Tag ' + this.tag + '/' + this.tage : ''), { maxWidth: 284, color: this.tage > 1 ? DS.COL.hblau : DS.COL.hell }));
    // Regeln des Tages: kurz und knapp
    var yr = Math.max(132, yb + 16), g = L(this.add.graphics()); g.fillStyle(0x566c86, 0.5); g.fillRect(14, yr, 284, 1);
    L(DS.txt(this, 14, yr + 8, 'Heute wichtig', { color: DS.COL.gelb }));
    // Regeln aus den heutigen Szenen: Star, Zeitfenster, weitere Herausforderungen
    var heute = {}; (k.szenen || []).forEach(function (sz) { (sz.h || []).forEach(function (h) { heute[h] = true; }); });
    var regeln = [['★', k.chef + ' ' + DS.starText(k), DS.COL.gelb]];
    DS.FENSTER.forEach(function (h) { if (heute[h]) { var H = DS.HERAUS[h]; regeln.push([H.icon, H.name + ' nur ' + DS.uhr(H.von) + '–' + DS.uhr(H.bis), H.farbe]); } });
    var rest = ['tiere', 'stunt', 'statisten', 'green', 'leise'].filter(function (h) { return heute[h]; });
    if (rest.length) regeln.push([rest.map(function (h) { return DS.HERAUS[h].icon; }).join(''), rest.map(function (h) { return { green: 'Green', leise: 'Ton' }[h] || DS.HERAUS[h].name; }).join(', '), DS.COL.hblau]);
    regeln.push(['⏰', 'Pause nach 6 Std., Überstunden ab ' + (DS.ARBEITSZEIT / 60) + ' Std.', DS.COL.hblau]);
    var platz = Math.max(2, Math.min(5, Math.floor((238 - (yr + 22)) / 13))); // so viele Zeilen, wie ins Feld passen
    if (regeln.length > platz) regeln = regeln.filter(function (r) { return r[0] !== '⏰'; }); // die allgemeine Pausenregel zuerst weglassen
    regeln.slice(0, platz).forEach(function (r, i) {
      var ic = L(DS.txt(self, 16, yr + 22 + i * 13, r[0], { color: r[2] }));
      L(DS.txt(self, Math.max(30, 16 + ic.width + 6), yr + 22 + i * 13, r[1], { maxWidth: 266, color: DS.COL.text }));
    });
    // Wetter
    L(DS.panel(this, 312, 54, 162, 62));
    L(DS.txt(this, 320, 60, 'Wetter', { color: DS.COL.gelb }));
    if (w.regen) {
      L(DS.txt(this, 320, 76, '☂ Regen ab ca. ' + DS.uhr(w.ab - 30) + ' (' + w.chance + ' %)', { color: DS.COL.hblau }));
      L(DS.txt(this, 320, 90, 'Außen vorher drehen!', { color: DS.COL.hell }));
    } else {
      L(DS.txt(this, 320, 76, 'Sonnig', { color: DS.COL.gelb }));
      L(DS.txt(this, 320, 90, 'Regenrisiko ' + w.chance + ' %', { color: DS.COL.hell }));
    }
    // Wertung am Ende
    L(DS.panel(this, 312, 122, 162, 114));
    L(DS.txt(this, 320, 128, 'Wertung am Ende', { color: DS.COL.gelb }));
    var G = DS.gewichte(k), wz = [['♛ Kunde', G.kunde + ' %', DS.COL.gelb], ['♥ Crew-Laune', G.stimm + ' %', DS.COL.rot], ['€ Budget', G.budget + ' %', DS.COL.hgruen], ['⏰ Pünktlich', G.zeit + ' %', DS.COL.hblau]];
    wz.forEach(function (z, i) {
      L(DS.txt(self, 320, 144 + i * 14, z[0], { color: z[2] }));
      L(DS.txt(self, 466, 144 + i * 14, z[1], { align: 'right', color: DS.COL.hell }));
    });
    L(DS.txt(this, 320, 206, 'ab 3 Klappen geschafft', { color: DS.COL.hgruen }));
    L(DS.txt(this, 320, 220, 'mehr Klappen = mehr €', { color: DS.COL.gelb }));
  },

  // ----- Crew -----
  zeigeCrew: function () {
    var self = this, L = this.L.bind(this), plan = this.plan, bedarf = DS.crewBedarf(DS.KUNDEN[plan.kunde]);
    L(DS.panel(this, 6, 54, 150, 182));
    DS.ROLLEN.forEach(function (r, i) {
      var y = 58 + i * 35;
      var c = plan.crew[r.id] ? DS.crewById(r.id, plan.crew[r.id]) : null;
      var b = L(DS.button(self, 10, y, 142, 32, '', function () { self.rolle = r.id; self.zeigeTab(); }, { color: self.rolle === r.id ? DS.COL.blau : DS.COL.panel2 }));
      if (c) L(self.add.sprite(22, y + 30, 'p_' + DS.crewKey(r.id, c.id), 0).setOrigin(0.5, 1));
      L(DS.txt(self, 34, y + 2, r.name, { color: DS.COL.gelb }));
      var bed = bedarf[r.id];
      if (bed.icons) L(DS.txt(self, 148, y + 2, bed.icons.length > 4 ? bed.icons.slice(0, 3) + '+' : bed.icons, { align: 'right', color: DS.COL.gelb }));
      if (c) {
        L(DS.txt(self, 34, y + 11, c.name, { color: DS.COL.text }));
        L(DS.txt(self, 34, y + 21, DS.sterne(c.staerke).slice(0, c.staerke), { color: DS.COL.gelb }));
        L(DS.txt(self, 148, y + 21, DS.euro(DS.gageVon(c, DS.KUNDEN[plan.kunde])), { align: 'right', color: DS.COL.hell }));
      } else {
        L(DS.txt(self, 34, y + 14, '– noch frei –', { color: DS.COL.orange }));
      }
    });
    // Kandidaten
    var liste = (plan.angebot[this.rolle] || []).map(function (id) { return DS.crewById(self.rolle, id); }).filter(Boolean);
    L(DS.panel(this, 162, 54, 312, 182));
    // Was diese Rolle bewirkt
    // nur noch Hinweise mit Gewicht (Mehrtagesdreh, besondere Szenen); die blaue Allgemein-Empfehlung entfaellt
    if (this.tag > 1 || bedarf[this.rolle].anzahl) L(DS.txt(this, 168, 58, this.tag > 1 ? 'Die Crew ist für alle ' + this.tage + ' Drehtage gebucht.' : bedarf[this.rolle].text, { color: DS.COL.gelb }));
    // Drehtag-Dauer mit diesem Kandidaten (fehlende Rollen mit mittlerem Kandidaten geschaetzt)
    function dauer(rolle, id) {
      var crew = {};
      DS.ROLLEN.forEach(function (r) { var a = plan.angebot[r.id] || []; crew[r.id] = plan.crew[r.id] || a[1] || a[0]; });
      crew[rolle] = id;
      var p2 = { kunde: plan.kunde, crew: crew, reihe: plan.reihe, start: plan.start, wetter: plan.wetter };
      // reine Arbeitszeit ohne Wartezeiten: sonst schluckt das Warten auf Star oder Zeitfenster jeden Tempo-Unterschied
      var z = DS.planSchaetzung(p2, self.kunde);
      return z.ende - plan.start - z.rows.reduce(function (a, r) { return a + (r.warte || 0); }, 0);
    }
    function std(m) { m = Math.round(m); return Math.floor(m / 60) + ':' + ('0' + (m % 60)).slice(-2) + ' Std.'; }
    var aktuell = plan.crew[this.rolle];
    var basis = aktuell ? dauer(this.rolle, aktuell) : null;
    liste.forEach(function (c, i) {
      var y = 70 + i * 55;
      var gesperrt = c.ruf && DS.save.ruf < c.ruf;
      var gewaehlt = plan.crew[self.rolle] === c.id;
      L(DS.panel(self, 166, y, 304, 52, { fill: gewaehlt ? 0x29366f : 0x1f2338, rand: gewaehlt ? DS.COL.gelb : DS.COL.rand }));
      L(self.add.sprite(176, y + 48, 'p_' + DS.crewKey(self.rolle, c.id), 0).setOrigin(0.5, 1).setAlpha(gesperrt ? 0.45 : 1));
      var nameT = L(DS.txt(self, 185, y + 4, c.name, { color: gesperrt ? DS.COL.grau : DS.COL.text }));
      // Besonderheiten direkt sichtbar: Qualitaetsbonus (nur Regie wirkt) und Allueren
      var tagX = 185 + nameT.width + 6;
      if (self.rolle === 'regie' && c.qual > 0) { var qt = L(DS.txt(self, tagX, y + 4, '+Qualität', { color: DS.COL.hgruen })); tagX += qt.width + 6; }
      if (DS.istDiva(c)) L(DS.txt(self, tagX, y + 4, 'Allüren', { color: DS.COL.orange }));
      L(DS.txt(self, 185, y + 14, c.beruf, { color: DS.COL.hell }));
      L(DS.txt(self, 276, y + 14, '★★★★★', { color: 0x3a3f55 }));
      L(DS.txt(self, 276, y + 14, '★★★★★'.slice(0, c.staerke), { color: DS.COL.gelb }));
      L(DS.txt(self, 466, y + 4, 'Gage ' + DS.euro(DS.gageVon(c, DS.KUNDEN[plan.kunde])), { align: 'right', color: DS.COL.hell }));
      // Wirkung auf die Zeit
      var wtxt, wcol = DS.COL.text;
      if (self.rolle === 'runner') {
        wtxt = '⏰ Probleme: ' + Math.round((1.4 - 0.2 * c.staerke) * 100) + ' % Zeit';
      } else {
        var d = dauer(self.rolle, c.id);
        wtxt = '⏰ Arbeit ca. ' + std(d);
        if (basis != null && !gewaehlt) {
          var diff = Math.round(d - basis);
          if (Math.abs(diff) >= 1) { wtxt += ' (' + (diff > 0 ? '+' : '–') + Math.abs(diff) + ')'; wcol = diff < 0 ? DS.COL.hgruen : DS.COL.orange; }
        }
      }
      L(DS.txt(self, 466, y + 14, wtxt, { align: 'right', color: gesperrt ? DS.COL.grau : wcol }));
      L(DS.txt(self, 185, y + 25, c.eigen, { maxWidth: 207, color: gesperrt ? DS.COL.grau : 0xc9d3dc }));
      var lbl = gesperrt ? 'ab Ruf ' + c.ruf : (gewaehlt ? '✓ dabei' : 'Buchen');
      var btn = L(DS.button(self, 394, y + 32, 72, 16, lbl, function () {
        plan.crew[self.rolle] = c.id;
        // naechste freie Rolle anwaehlen
        var frei = DS.ROLLEN.filter(function (r) { return !plan.crew[r.id]; });
        if (frei.length) self.rolle = frei[0].id;
        self.zeigeTab();
      }, { color: DS.COL.gruen, klang: 'geld' }));
      if (gesperrt || gewaehlt || self.tag > 1) btn.setEnabled(false);
      if (gewaehlt) btn.setActive2(true);
    });
  },

  // ----- Dispo -----
  zeigeDispo: function () {
    var self = this, L = this.L.bind(this), plan = this.plan, k = this.kunde;
    var sch = DS.planSchaetzung(plan, k), rows = sch.rows, voll = sch.cw.voll;
    L(DS.panel(this, 6, 54, 468, 182));
    // Drehbeginn und Kennzahlen
    L(DS.txt(this, 12, 59, 'Drehbeginn', { color: DS.COL.gelb }));
    var startIdx = DS.STARTZEITEN.indexOf(plan.start);
    var bL = L(DS.button(this, 74, 56, 16, 14, '◀', function () { plan.start = DS.STARTZEITEN[Math.max(0, startIdx - 1)]; self.zeigeTab(); }, { color: DS.COL.panel2 }));
    L(DS.txt(this, 107, 59, DS.uhr(plan.start), { align: 'center', color: DS.COL.text }));
    var bR = L(DS.button(this, 124, 56, 16, 14, '▶', function () { plan.start = DS.STARTZEITEN[Math.min(DS.STARTZEITEN.length - 1, startIdx + 1)]; self.zeigeTab(); }, { color: DS.COL.panel2 }));
    bL.setEnabled(startIdx > 0); bR.setEnabled(startIdx < DS.STARTZEITEN.length - 1);
    var puffer = sch.feierabend - sch.ende;
    var kenn = 'Feierabend ' + DS.uhr(sch.feierabend) + ' · fertig ' + DS.uhr(sch.ende) + ' · ';
    kenn += puffer >= 0 ? '✓ ' + Math.floor(puffer / 60) + ':' + ('0' + Math.round(puffer % 60)).slice(-2) + ' Std. Puffer' : '⚠ ' + Math.round(-puffer) + ' Min. Überstd.';
    L(DS.txt(this, 468, 59, kenn, { align: 'right', color: puffer >= 0 ? DS.COL.hgruen : DS.COL.orange }));
    if (plan.start < 8 * 60) L(DS.txt(this, 146, 59, 'früh: ♥-', { color: DS.COL.orange }));

    // ---- Zeitstrahl 07:00 - 21:00 ----
    var X0 = 14, X1 = 466, T0 = 7 * 60, T1 = 21 * 60;
    function X(t) { return Math.round(X0 + (DS.clamp(t, T0, T1) - T0) / (T1 - T0) * (X1 - X0)); }
    var g = L(this.add.graphics());
    var BY = 80, BH = 9;
    // Legende (nacheinander gesetzt, ueberlappt nichts)
    var heuteF = DS.FENSTER.filter(function (h) { return (self.kunde.szenen || []).some(function (sz) { return (sz.h || []).indexOf(h) >= 0; }); });
    var lx = X0, leg = [['★ ' + DS.chefKurz(this.kunde) + ' da', DS.COL.gelb]].concat(heuteF.map(function (h) { return [DS.HERAUS[h].icon + ' ' + ({ morgen: 'Morgen', abend: 'Abend' }[h] || DS.HERAUS[h].name), DS.HERAUS[h].farbe]; }));
    leg.push(['☂ Regen ' + plan.wetter.chance + ' %', DS.COL.hblau]);
    leg.push(['| Feierabend', DS.COL.rot], ['– Problem', DS.COL.rot]);
    leg.forEach(function (e) { var t = L(DS.txt(self, lx, 69, e[0], { color: e[1] })); lx += t.width + 10; });
    g.fillStyle(0x000000, 0.5); g.fillRect(X0, BY, X1 - X0, BH);
    g.fillStyle(0x94b0c2, 0.5); g.fillRect(X(plan.start), BY, X(plan.start + sch.aufbau) - X(plan.start), BH);
    rows.forEach(function (r, i) {
      if (r.id === 'pause') { g.fillStyle(DS.COL.hgruen, 1); g.fillRect(X(r.von), BY, Math.max(1, X(r.bis) - X(r.von)), BH); return; }
      g.fillStyle(0x566c86, 1); g.fillRect(X(r.von - r.umbau), BY + 3, X(r.von) - X(r.von - r.umbau), 3);
      var nr = rows.slice(0, i).filter(function (x) { return x.id !== 'pause'; }).length;
      g.fillStyle(nr % 2 ? 0x94b0c2 : 0xd6dee6, 1); g.fillRect(X(r.von), BY, Math.max(1, X(r.bis) - X(r.von) - 1), BH);
      if (r.warn.length) { g.fillStyle(DS.COL.rot, 1); g.fillRect(X(r.von), BY - 2, Math.max(1, X(r.bis) - X(r.von) - 1), 2); }
      if (self.sel === i) { g.lineStyle(1, 0xffffff, 1); g.strokeRect(X(r.von) - 0.5, BY - 0.5, X(r.bis) - X(r.von), BH + 1); }
    });
    // Zeitfenster unter dem Balken
    var sfz = DS.starFenster(k), sv = Math.max(plan.start, (sfz && sfz.von) || 0), sb = (sfz && sfz.bis) || 21 * 60; g.fillStyle(DS.COL.gelb, 1); g.fillRect(X(sv), BY + BH + 1, Math.max(0, X(Math.min(sb, 21 * 60)) - X(sv)), 2);
    heuteF.forEach(function (h) { var H = DS.HERAUS[h]; g.fillStyle(H.farbe, 1); g.fillRect(X(H.von), BY + BH + 4, X(H.bis) - X(H.von), 2); });
    // Regen: ab fruehestens 30 Min. vor der Vorhersage; durchgehend = wahrscheinlich, gestrichelt = moeglich
    var rx = X(plan.wetter.ab - 30);
    g.fillStyle(DS.COL.hblau, 1);
    if (plan.wetter.regen) g.fillRect(rx, BY + BH + 7, X1 - rx, 2);
    else for (var dx = rx; dx < X1; dx += 6) g.fillRect(dx, BY + BH + 7, Math.min(3, X1 - dx), 2);
    // Feierabend-Linie
    g.fillStyle(DS.COL.rot, 1); g.fillRect(X(sch.feierabend), BY - 3, 1, BH + 13);
    // Stunden
    for (var h = 7; h <= 21; h += 2) {
      L(DS.txt(this, DS.clamp(X(h * 60), X0 + 3, X1 - 5), BY + BH + 10, String(h), { align: 'center', color: DS.COL.grau }));
    }

    // ---- Liste ----
    var LY = 112, RH = 17;
    this.input.dragDistanceThreshold = 4; // kurzes Antippen waehlt aus, Ziehen verschiebt
    rows.forEach(function (row, i) {
      var y = LY + i * RH;
      var isP = row.id === 'pause', sel = self.sel === i, warn = row.warn.length > 0;
      L(DS.panel(self, 10, y, 460, RH - 1, { fill: sel ? 0x29366f : (isP ? 0x22324a : 0x1f2338), rand: sel ? DS.COL.gelb : (warn ? DS.COL.orange : DS.COL.rand) }));
      var hit = L(self.add.zone(46, y, 424, RH - 1).setOrigin(0, 0).setInteractive({ useHandCursor: true, draggable: true }));
      hit.on('pointerup', function () { if (self._zieht || self.time.now - (self._zugEnde || -1e9) < 250) return; self.sel = i; self.zeigeTab(); });
      // Halten und ziehen: Zeile an eine neue Stelle schieben
      hit.on('dragstart', function () {
        self._zieht = { von: i, nach: i };
        self._zugLinie = L(self.add.rectangle(10, y - 1, 460, 2, DS.COL.gelb).setOrigin(0, 0).setDepth(50));
        self._zugText = L(DS.txt(self, 50, y + 5, (isP ? 'Pause' : row.sz.titel), { color: DS.COL.gelb }).setDepth(51));
        self._zugBox = L(self.add.rectangle(10, y, 460, RH - 1, 0x29366f, 0.9).setOrigin(0, 0).setStrokeStyle(1, DS.COL.gelb).setDepth(49));
      });
      hit.on('drag', function (pointer) {
        var j = DS.clamp(Math.floor((pointer.y - LY) / RH), 0, rows.length - 1);
        self._zieht.nach = j;
        self._zugLinie.y = LY + (j > i ? j + 1 : j) * RH - 1;
        self._zugBox.y = DS.clamp(pointer.y - RH / 2, LY - 4, LY + (rows.length - 1) * RH + 4); self._zugText.y = self._zugBox.y + 5;
      });
      hit.on('dragend', function () {
        var z = self._zieht; self._zieht = null; self._zugEnde = self.time.now;
        if (!z) return;
        if (z.nach !== z.von) { var r2 = plan.reihe, el = r2.splice(z.von, 1)[0]; r2.splice(z.nach, 0, el); }
        self.sel = z.nach; self.zeigeTab();
      });
      var up = L(DS.button(self, 12, y + 1, 16, 15, '▲', function () { self.verschiebe(i, -1); }, { color: DS.COL.panel2 }));
      var dn = L(DS.button(self, 29, y + 1, 16, 15, '▼', function () { self.verschiebe(i, 1); }, { color: DS.COL.panel2 }));
      up.setEnabled(i > 0); dn.setEnabled(i < rows.length - 1);
      L(DS.txt(self, 50, y + 5, DS.uhr(row.von) + '–' + DS.uhr(row.bis), { color: DS.COL.hell }));
      if (isP) {
        L(DS.txt(self, 112, y + 5, 'Pause', { color: DS.COL.hgruen }));
        L(DS.txt(self, 180, y + 5, 'Mittagspause, 30 Min. (Laune +)', { color: DS.COL.hgruen }));
      } else {
        L(DS.txt(self, 112, y + 5, DS.zonenName(self.kunde, row.sz.zone), { color: DS.COL.text }));
        var ix = 180;
        DS.szeneIcons(row.sz).split('').forEach(function (ch) { var it = L(DS.txt(self, ix, y + 5, ch, { color: DS.iconFarbe(ch) })); ix += it.width + 1; });
        L(DS.txt(self, ix + (ix > 180 ? 4 : 0), y + 5, row.sz.titel, { color: DS.COL.text }));
      }
      var wartet = !warn && row.warte >= 5, stat = warn ? '⚠ ' + row.warn[0].kurz : (wartet ? '⏰ wartet ' + row.warte + ' Min.' : '✓');
      L(DS.txt(self, 466, y + 5, stat, { align: 'right', color: warn ? DS.COL.orange : (wartet ? DS.COL.hblau : DS.COL.hgruen) }));
    });

    // ---- Erklaerung zur gewaehlten Zeile ----
    var row = rows[this.sel], txt = '', col = DS.COL.hell;
    if (row) {
      if (row.warn.length) {
        txt = '⚠ ' + row.warn.slice(0, 2).map(function (w) { return w.lang; }).join(' ');
        if (row.warn.length > 2) txt += ' (+' + (row.warn.length - 2) + ' weiteres Problem)';
        else if (row.warn.length === 1) txt += ' Zeile ziehen oder ▲▼ zum Verschieben.';
        col = DS.COL.orange;
      }
      else if (row.id === 'pause') txt = '✓ Pause passt. Die Crew isst, danach ist die Laune besser.';
      else {
        var wichtig = DS.ROLLEN.filter(function (r) { return r.id === row.sz.skill; })[0].name;
        // Teile nach Wichtigkeit; es kommt nur dazu, was in zwei Zeilen passt
        var teile = [row.warte >= 5 ? '⏰ Zu früh: Die Crew wartet ' + row.warte + ' Min. auf ' + row.warteGrund + '.' : '✓ Passt.'];
        (row.sz.h || []).forEach(function (h) { var H = DS.HERAUS[h]; if (!(H.von && row.warte >= 5)) teile.push(H.icon + ' ' + (H.von ? H.name + ' passt.' : H.info + '.')); });
        if (row.sz.chef && !(row.warte >= 5)) teile.push('Mit ' + DS.chefKurz(self.kunde) + ' (' + DS.starText(self.kunde) + ').');
        teile.push('Wichtig: ' + wichtig + '.', 'Dreh ca. ' + row.dauer + ' Min.', 'Umbau ' + row.umbau + ' Min.');
        txt = '';
        teile.forEach(function (t) { var c = txt ? txt + ' ' + t : t; if (DS.textBreite(c) <= 860) txt = c; });
      }
    }
    if (!voll) txt = 'Tipp: Erst die Crew komplett buchen, dann stimmen die Zeiten. ' + txt;
    L(DS.txt(this, 12, LY + rows.length * RH + 2, txt, { maxWidth: 456, color: col }));
  },

  verschiebe: function (i, d) {
    var r = this.plan.reihe, j = i + d;
    if (j < 0 || j >= r.length) return;
    var t = r[i]; r[i] = r[j]; r[j] = t;
    this.sel = j;
    this.zeigeTab();
  },

  starten: function () {
    if (this.tab !== 'dispo' || !DS.crewWerte(this.plan).voll || this._frage) return;
    // Sicherheitsabfrage, damit der Drehtag nicht aus Versehen startet
    var self = this, D = 1500, items = [], sch = DS.planSchaetzung(this.plan, this.kunde);
    var probleme = sch.rows.filter(function (r) { return r.warn.length; }).length;
    function L(o) { items.push(o); return o; }
    function zu() { items.forEach(function (o) { o.destroy(); }); self._frage = false; }
    this._frage = true;
    L(this.add.rectangle(0, 0, 480, 270, 0x000000, 0.6).setOrigin(0, 0).setDepth(D).setInteractive());
    L(DS.panel(this, 110, 78, 260, 104, { depth: D, fill: 0x29366f, rand: DS.COL.gelb }));
    L(DS.txt(this, 240, 86, 'Drehtag jetzt starten?', { align: 'center', color: DS.COL.gelb, depth: D + 1 }));
    L(DS.txt(this, 240, 102, 'Beginn ' + DS.uhr(this.plan.start) + ' · fertig ca. ' + DS.uhr(sch.ende), { align: 'center', color: DS.COL.text, depth: D + 1 }));
    L(DS.txt(this, 240, 116, probleme ? '⚠ ' + probleme + (probleme === 1 ? ' Zeile hat' : ' Zeilen haben') + ' noch ein Problem' : '✓ Keine Probleme in der Dispo', { align: 'center', color: probleme ? DS.COL.orange : DS.COL.hgruen, depth: D + 1 }));
    L(DS.txt(this, 240, 130, 'Danach ist die Dispo fest.', { align: 'center', color: DS.COL.hell, depth: D + 1 }));
    L(DS.button(this, 122, 152, 110, 20, '◀ Noch nicht', function () { zu(); }, { color: DS.COL.panel2, depth: D + 1 }));
    L(DS.button(this, 248, 152, 110, 20, 'Ja, Drehtag ▶', function () {
      zu(); DS.speichern(); DS.wechsel(self, 'Dreh', { plan: self.plan });
    }, { color: DS.COL.gruen, depth: D + 1 }));
  }
});
