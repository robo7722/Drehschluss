// Drehschluss – Musik und Klaenge
// Musik und Effekte: mit ElevenLabs erzeugt (siehe CREDITS.md). Fehlen die Dateien
// (z. B. beim Oeffnen per Doppelklick), springen erzeugte 8-Bit-Klaenge ein.
var DS = window.DS || (window.DS = {});

DS.KLANG_DATEIEN = ['klick', 'pop', 'gut', 'schlecht', 'ende', 'geld', 'wisch', 'warnung', 'stern'];
DS.KLANG_LAUT = { klick: 0.5, pop: 0.55, gut: 0.6, schlecht: 0.6, ende: 0.7, geld: 0.55, wisch: 0.35, warnung: 0.5, stern: 0.5, klappe: 0.9 };
DS.MUSIK_LAUT = { titel: 0.45, planung: 0.32, dreh: 0.3 };
DS.EINGEBETTET = DS.EINGEBETTET || null; // im Einzeldatei-Build: { 'ton/klick': 'data:...' }
DS.puffer = {};
DS.audio = null;

DS.quelle = function (pfad) {
  if (DS.EINGEBETTET && DS.EINGEBETTET[pfad]) return DS.EINGEBETTET[pfad];
  return 'assets/' + pfad + '.mp3?v=' + DS.VERSION;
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

DS.sfx = function (art) {
  if (!DS.save || !DS.save.ton) return;
  try {
    var a = DS.audioKontext(); if (!a) return;
    if (a.state === 'suspended') a.resume();
    var g = a.createGain(); g.connect(a.destination);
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
  if (art === 'klappe' || art === 'wisch') {
    var dauer = art === 'klappe' ? 0.09 : 0.25;
    var len = Math.floor(a.sampleRate * dauer), buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) {
      var k = i / len;
      d[i] = (Math.random() * 2 - 1) * (art === 'klappe' ? Math.pow(1 - k, 4) * (i < 30 ? 1.6 : 1) : Math.sin(Math.PI * k) * 0.5);
    }
    var src = a.createBufferSource(); src.buffer = buf;
    var f = a.createBiquadFilter(); f.type = 'bandpass';
    f.frequency.setValueAtTime(art === 'klappe' ? 2200 : 600, t);
    if (art === 'wisch') f.frequency.exponentialRampToValueAtTime(3000, t + dauer);
    src.connect(f); f.connect(g); g.gain.value = art === 'klappe' ? 1.0 : 0.25; src.start(t);
    // Holz-Klonk
    if (art === 'klappe') { var o2 = a.createOscillator(), g2 = a.createGain(); o2.type = 'triangle'; o2.frequency.setValueAtTime(320, t); o2.frequency.exponentialRampToValueAtTime(120, t + 0.06); g2.gain.setValueAtTime(0.5, t); g2.gain.exponentialRampToValueAtTime(0.001, t + 0.08); o2.connect(g2); g2.connect(a.destination); o2.start(t); o2.stop(t + 0.1); }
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

// ---------- Musik (HTML-Audio, laeuft auch offline aus dem Cache) ----------
DS.musikSpieler = {};
DS.musikWunsch = null;   // welches Stueck laufen soll
DS.musikFrei = false;    // erst nach erster Beruehrung (Autoplay-Regeln)

DS.musik = function (name) {
  DS.musikWunsch = name;
  DS.musikAktualisieren();
};

DS.musikAktualisieren = function () {
  var an = DS.save && DS.save.musik && !DS.TEST && DS.musikFrei && !document.hidden;
  var ziel = an ? DS.musikWunsch : null;
  if (ziel && !DS.musikSpieler[ziel]) {
    var el = new Audio(DS.quelle('musik/' + ziel)); el.loop = true; el.volume = 0; el.preload = 'auto';
    DS.musikSpieler[ziel] = el;
  }
  for (var n in DS.musikSpieler) {
    var sp = DS.musikSpieler[n];
    sp.zielLaut = n === ziel ? (DS.MUSIK_LAUT[n] || 0.35) : 0;
    if (sp.zielLaut > 0 && sp.paused) { var pr = sp.play(); if (pr && pr.catch) pr.catch(function () {}); }
  }
  if (!DS.musikTimer) DS.musikTimer = setInterval(DS.musikBlende, 50);
};

// weiche Ueberblendung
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
  document.addEventListener('visibilitychange', function () { DS.musikAktualisieren(); });
})();
