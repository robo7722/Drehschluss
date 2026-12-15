// Drehschluss – Musik und Klaenge
// Musik und Effekte: mit ElevenLabs erzeugt (siehe CREDITS.md). Fehlen die Dateien
// (z. B. beim Oeffnen per Doppelklick), springen erzeugte 8-Bit-Klaenge ein.
var DS = window.DS || (window.DS = {});

DS.KLANG_DATEIEN = ['klick', 'pop', 'gut', 'schlecht', 'ende', 'geld', 'wisch', 'warnung', 'stern', 'klappe'];
DS.KLANG_LAUT = { klick: 0.5, pop: 0.55, gut: 0.6, schlecht: 0.6, ende: 0.7, geld: 0.55, wisch: 0.35, warnung: 0.5, stern: 0.5, klappe: 1.0 };
DS.MUSIK_LAUT = { titel: 0.45, planung: 0.32, dreh: 0.3 };
// Schleifen im Takt: Lied laeuft von vorn (mit Intro), springt bei Schlag 'bis' auf Schlag 'von' zurueck.
// Beide Stellen sind Taktanfaenge mit gleicher Begleitung; Schlag 0 = Dateianfang. 'pegel' = dB, um die das
// Liedende leiser ist als die Einstiegsstelle (wird vor der Naht weich angeglichen).
DS.MUSIK_SCHLEIFE = {
  titel: { bpm: 118, von: 64, bis: 192, pegel: 0.6 },
  planung: { bpm: 100, von: 80, bis: 184, pegel: 1.0 },
  dreh: { bpm: 128, von: 80, bis: 304, pegel: 0.5 }
};
DS.KLANG_ENDUNG = { klappe: 'wav' }; // Klappe verlustfrei: exakt der Klang der ersten Version, nur lauter
DS.EINGEBETTET = DS.EINGEBETTET || null; // im Einzeldatei-Build: { 'ton/klick': 'data:...' }
DS.puffer = {};
DS.audio = null;

DS.quelle = function (pfad) {
  if (DS.EINGEBETTET && DS.EINGEBETTET[pfad]) return DS.EINGEBETTET[pfad];
  var n = pfad.split('/').pop();
  return 'assets/' + pfad + '.' + (pfad.indexOf('ton/') === 0 && DS.KLANG_ENDUNG[n] || 'mp3') + '?v=' + DS.VERSION;
};

DS.audioKontext = function () {
  if (!DS.audio) {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    DS.audio = new AC();
  }
  return DS.audio;
};

DS.ladeKlaenge = function () {
  if (location.protocol === 'file:' && !DS.EINGEBETTET) return; // fetch geht dort nicht
  var a = DS.audioKontext(); if (!a || !window.fetch) return;
  DS.KLANG_DATEIEN.forEach(function (n) {
    fetch(DS.quelle('ton/' + n)).then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); })
      .then(function (b) { return new Promise(function (ok, nein) { a.decodeAudioData(b, ok, nein); }); })
      .then(function (buf) { DS.puffer[n] = buf; })
      .catch(function () { /* Ersatzklang */ });
  });
};

// Leichte Vibration (App: ueber die Bruecke DrehApp, Browser: Vibrations-API; iPhone kann das nicht)
DS.vibriere = function (ms) {
  if (DS.TEST) return;
  try {
    if (window.DrehApp && window.DrehApp.vibrieren) window.DrehApp.vibrieren(ms);
    else if (navigator.vibrate) navigator.vibrate(ms);
  } catch (e) { /* ohne Vibration weiter */ }
};
DS.sfx = function (art) {
  if (!DS.save || !DS.save.ton) return;
  if (art === 'klappe') DS.vibriere(25); // Klappe schlaegt: kurz vibrieren
  try {
    var a = DS.audioKontext(); if (!a) return;
    if (a.state === 'suspended') a.resume();
    var g = a.createGain(); g.connect(a.destination);
    if (art === 'klappe') DS.musikDucken();
    if (DS.puffer[art]) {
      var s = a.createBufferSource(); s.buffer = DS.puffer[art];
      g.gain.value = DS.KLANG_LAUT[art] || 0.5; s.connect(g); s.start();
      return;
    }
    DS.sfxSynth(a, g, art);
  } catch (e) { /* kein Ton */ }
};

// Ersatz und Filmklappe: per WebAudio erzeugt
DS.sfxSynth = function (a, g, art) {
  var t = a.currentTime;
  if (art === 'honk') { // Gans: zwei kurze, schnarrende Hupen mit fallender Tonhoehe
    [0, 0.17].forEach(function (d, n) {
      var o = a.createOscillator(), f = a.createBiquadFilter(), gg = a.createGain();
      o.type = 'sawtooth'; o.frequency.setValueAtTime(n ? 420 : 470, t + d); o.frequency.exponentialRampToValueAtTime(n ? 300 : 360, t + d + 0.13);
      f.type = 'bandpass'; f.frequency.value = 1100; f.Q.value = 2.5;
      gg.gain.setValueAtTime(0.0001, t + d); gg.gain.exponentialRampToValueAtTime(0.5, t + d + 0.015); gg.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.14);
      o.connect(f); f.connect(gg); gg.connect(g); o.start(t + d); o.stop(t + d + 0.15);
    });
    g.gain.value = 0.6; return;
  }
  if (art === 'klappe') { // Filmklappe wie in der ersten Version: kurzes, scharfes Klacken
    var len = Math.floor(a.sampleRate * 0.08), buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
    var src = a.createBufferSource(); src.buffer = buf;
    var f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1800;
    src.connect(f); f.connect(g); g.gain.value = 3.0; src.start(t); // lauter als frueher, damit es gegen die Musik ankommt
    return;
  }
  if (art === 'wisch') {
    var len2 = Math.floor(a.sampleRate * 0.25), buf2 = a.createBuffer(1, len2, a.sampleRate), d2 = buf2.getChannelData(0);
    for (var i2 = 0; i2 < len2; i2++) d2[i2] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i2 / len2) * 0.5;
    var src2 = a.createBufferSource(); src2.buffer = buf2;
    var f2 = a.createBiquadFilter(); f2.type = 'bandpass'; f2.frequency.setValueAtTime(600, t); f2.frequency.exponentialRampToValueAtTime(3000, t + 0.25);
    src2.connect(f2); f2.connect(g); g.gain.value = 0.25; src2.start(t);
    return;
  }
  var o = a.createOscillator(); o.connect(g);
  o.type = 'square';
  var tabelle = {
    klick: [660, 0.04, 0.08], pop: [880, 0.08, 0.1], gut: [523, 0.12, 0.1], schlecht: [196, 0.18, 0.1], ende: [784, 0.3, 0.1],
    geld: [988, 0.12, 0.08], warnung: [440, 0.16, 0.08], stern: [1175, 0.1, 0.07]
  };
  var p = tabelle[art] || tabelle.klick;
  o.frequency.setValueAtTime(p[0], t);
  if (art === 'pop') o.frequency.exponentialRampToValueAtTime(1320, t + p[1]);
  if (art === 'gut' || art === 'geld') { o.frequency.setValueAtTime(p[0], t); o.frequency.setValueAtTime(p[0] * 1.5, t + 0.07); }
  if (art === 'schlecht') o.frequency.exponentialRampToValueAtTime(110, t + p[1]);
  if (art === 'warnung') { o.frequency.setValueAtTime(440, t + 0.08); o.frequency.setValueAtTime(349, t + 0.08); }
  if (art === 'ende') { o.frequency.setValueAtTime(523, t); o.frequency.setValueAtTime(659, t + 0.1); o.frequency.setValueAtTime(784, t + 0.2); }
  g.gain.setValueAtTime(p[2], t); g.gain.exponentialRampToValueAtTime(0.001, t + p[1] + 0.05);
  o.start(t); o.stop(t + p[1] + 0.06);
};

// ---------- Musik ----------
// Normalfall: WebAudio. Die Stuecke sind ganze Lieder; die Schleife (DS.MUSIK_SCHLEIFE) springt auf einem
// Taktanfang zurueck, die Naht wird beim Laden in den Puffer gerechnet (DS.musikNaht). Fallback ohne fetch (Doppelklick auf index.html): HTML-Audio.
DS.musikSpieler = {};     // Fallback HTML-Audio
DS.musikKnoten = {};      // WebAudio: name -> { src, gain }
DS.musikPuffer = {};      // dekodierte Stuecke
DS.musikLaedt = {};
DS.musikWunsch = null;    // welches Stueck laufen soll
DS.musikFrei = false;     // erst nach erster Beruehrung (Autoplay-Regeln)

DS.musikWebAudio = function () { return !!(window.fetch && (location.protocol !== 'file:' || DS.EINGEBETTET) && DS.audioKontext()); };
DS.musikMaster = function () {
  var a = DS.audioKontext();
  if (!DS.musikBus) { DS.musikBus = a.createGain(); DS.musikBus.gain.value = 1; DS.musikBus.connect(a.destination); }
  return DS.musikBus;
};

// Schleifenpunkte in Sekunden
DS.musikPunkte = function (name) {
  var m = DS.MUSIK_SCHLEIFE[name]; if (!m) return null;
  return { von: m.von * 60 / m.bpm, bis: m.bis * 60 / m.bpm };
};
// Naht: direkt vor dem Taktanfang 60 ms weich in das ueberblenden, was vor der Einstiegsstelle klingt.
// So bleibt der Schlag selbst unangetastet und Ausklang + Harmonie laufen durch.
DS.musikNaht = function (buf, name) {
  var p = DS.musikPunkte(name), sr = buf.sampleRate, vor = Math.round(0.008 * sr), blende = Math.round(0.06 * sr), rampe = Math.round(8 * sr);
  if (!p || Math.round(p.bis * sr) > buf.length) return { von: 0, bis: buf.duration };
  var s = Math.round(p.von * sr) - vor, e = s + Math.round((p.bis - p.von) * sr), plus = Math.pow(10, DS.MUSIK_SCHLEIFE[name].pegel / 20) - 1;
  for (var c = 0; c < buf.numberOfChannels; c++) {
    var d = buf.getChannelData(c), i, w;
    for (i = 0; i < rampe; i++) d[e - rampe + i] *= 1 + plus * i / rampe;
    for (i = 0; i < blende; i++) { w = (i + 1) / blende * Math.PI / 2; d[e - blende + i] = d[e - blende + i] * Math.cos(w) + d[s - blende + i] * Math.sin(w); }
  }
  return { von: s / sr, bis: e / sr };
};

DS.musik = function (name) {
  DS.musikWunsch = name;
  DS.musikAktualisieren();
};

DS.musikAktualisieren = function () {
  var an = DS.save && DS.save.musik && !DS.TEST && DS.musikFrei && !document.hidden;
  var ziel = an ? DS.musikWunsch : null;
  if (!DS.musikWebAudio()) return DS.musikHtml(ziel);
  var a = DS.audioKontext(), jetzt = a.currentTime;
  if (document.hidden) { if (a.state === 'running') a.suspend(); return; }
  if (a.state === 'suspended' && DS.musikFrei) a.resume();
  // Ziel-Stueck laden und starten
  if (ziel && !DS.musikKnoten[ziel]) {
    if (!DS.musikPuffer[ziel]) {
      if (!DS.musikLaedt[ziel]) {
        DS.musikLaedt[ziel] = true;
        fetch(DS.quelle('musik/' + ziel)).then(function (r) { return r.arrayBuffer(); })
          .then(function (b) { return new Promise(function (ok, nein) { a.decodeAudioData(b, ok, nein); }); })
          .then(function (buf) { buf.schleife = DS.musikNaht(buf, ziel); DS.musikPuffer[ziel] = buf; DS.musikLaedt[ziel] = false; DS.musikAktualisieren(); })
          .catch(function () { DS.musikLaedt[ziel] = false; });
      }
    } else {
      var src = a.createBufferSource(), g = a.createGain();
      src.buffer = DS.musikPuffer[ziel]; src.loop = true; src.loopStart = src.buffer.schleife.von; src.loopEnd = src.buffer.schleife.bis;
      g.gain.setValueAtTime(0, jetzt); g.gain.linearRampToValueAtTime(DS.MUSIK_LAUT[ziel] || 0.35, jetzt + 1.2);
      src.connect(g); g.connect(DS.musikMaster()); src.start(jetzt);
      DS.musikKnoten[ziel] = { src: src, gain: g };
    }
  }
  // alle anderen weich ausblenden und stoppen
  for (var n in DS.musikKnoten) {
    if (n === ziel) continue;
    var k = DS.musikKnoten[n]; delete DS.musikKnoten[n];
    k.gain.gain.cancelScheduledValues(jetzt); k.gain.gain.setValueAtTime(k.gain.gain.value, jetzt); k.gain.gain.linearRampToValueAtTime(0, jetzt + 1.0);
    k.src.stop(jetzt + 1.1);
  }
  // nur das aktuelle und das naechste Stueck im Speicher halten (Handy)
  for (var p in DS.musikPuffer) if (p !== ziel && p !== DS.musikWunsch && !DS.musikKnoten[p]) delete DS.musikPuffer[p];
};

// Musik kurz deutlich leiser, damit die Filmklappe laut durchkommt (danach weich zurueck)
DS.musikDucken = function () {
  if (DS.musikWebAudio() && DS.musikBus) {
    var a = DS.audioKontext(), t = a.currentTime, g = DS.musikBus.gain;
    g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0.12, t + 0.015);
    g.setValueAtTime(0.12, t + 0.25); g.linearRampToValueAtTime(1, t + 0.9);
    return;
  }
  for (var n in DS.musikSpieler) { var sp = DS.musikSpieler[n]; if (!sp.paused) sp.volume = Math.min(sp.volume, (sp.zielLaut || 0.3) * 0.15); }
  if (!DS.musikTimer) DS.musikTimer = setInterval(DS.musikBlende, 50);
};

// Fallback: HTML-Audio mit Schleife
DS.musikHtml = function (ziel) {
  if (ziel && !DS.musikSpieler[ziel]) {
    var el = new Audio(DS.quelle('musik/' + ziel)); el.loop = true; el.volume = 0; el.preload = 'auto';
    var p = DS.musikPunkte(ziel);
    if (p) el.addEventListener('timeupdate', function () { if (el.currentTime >= p.bis) el.currentTime -= p.bis - p.von; });
    DS.musikSpieler[ziel] = el;
  }
  for (var n in DS.musikSpieler) {
    var sp = DS.musikSpieler[n];
    sp.zielLaut = n === ziel ? (DS.MUSIK_LAUT[n] || 0.35) : 0;
    if (sp.zielLaut > 0 && sp.paused) { var pr = sp.play(); if (pr && pr.catch) pr.catch(function () {}); }
  }
  if (!DS.musikTimer) DS.musikTimer = setInterval(DS.musikBlende, 50);
};
DS.musikBlende = function () {
  var aktiv = false;
  for (var n in DS.musikSpieler) {
    var sp = DS.musikSpieler[n], z = sp.zielLaut || 0, v = sp.volume;
    if (Math.abs(v - z) > 0.01) { sp.volume = Math.max(0, Math.min(1, v + (z > v ? 0.02 : -0.03))); aktiv = true; }
    else { sp.volume = z; if (z === 0 && !sp.paused) { sp.pause(); if (n !== DS.musikWunsch) sp.currentTime = 0; } }
  }
  if (!aktiv) { clearInterval(DS.musikTimer); DS.musikTimer = null; }
};

(function () {
  function frei() {
    var a = DS.audioKontext(); if (a && a.state === 'suspended') a.resume();
    if (!DS.musikFrei) { DS.musikFrei = true; DS.musikAktualisieren(); }
  }
  window.addEventListener('pointerdown', frei);
  window.addEventListener('keydown', frei);
  document.addEventListener('visibilitychange', function () { var a = DS.audioKontext(); if (!document.hidden && a && a.state === 'suspended' && DS.musikFrei) a.resume(); DS.musikAktualisieren(); });
})();
