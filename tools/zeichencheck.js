// prueft, ob alle Texte nur Zeichen der Pixelschrift nutzen
global.window = global; global.Phaser = {};
require('../src/font.js'); require('../src/data.js'); require('../src/ereignisse.js');
const fs = require('fs');
let bad = new Set();
const txt = fs.readFileSync(__dirname + '/../src/data.js', 'utf8') + fs.readFileSync(__dirname + '/../src/ereignisse.js', 'utf8') + ['core.js','scenes/title.js','scenes/plan.js','scenes/shoot.js','scenes/result.js'].map(f => fs.readFileSync(__dirname + '/../src/' + f, 'utf8')).join('');
const strs = txt.match(/'[^'\n]*'/g) || [];
for (const s of strs) for (const c of s.slice(1, -1)) if (DS.FONT_CHARS.indexOf(c) < 0 && c.charCodeAt(0) > 126) bad.add(c);
for (const c of DS.FONT_CHARS) if (!DS.GLYPHS[c] && c !== ' ') bad.add('ohne Glyphe: ' + c);
console.log(bad.size ? 'Problemzeichen: ' + [...bad].join(' ') : 'Zeichen ok');
// Zusatz: alle Spieltexte (Kunden, Crew, Ereignisse, Ausruestung, Motive) muessen in der Pixelschrift vorkommen
(function () {
  global.window = global.window || {};
  const fs = require('fs'), path = require('path');
  ['font', 'data', 'ereignisse', 'stufen', 'sets'].forEach(f => eval(fs.readFileSync(path.join(__dirname, '../src/' + f + '.js'), 'utf8')));
  const DS = window.DS, bad = new Set();
  function walk(o) { if (typeof o === 'string') { for (const ch of o) if (ch !== '\n' && DS.clean(ch) !== ch) bad.add(ch + ' in: ' + o.slice(0, 50)); } else if (o && typeof o === 'object') for (const k in o) if (typeof o[k] !== 'function') walk(o[k]); }
  [DS.KUNDEN, DS.CREW, DS.EVENTS, DS.AUSRUESTUNG, DS.MOTIVE, DS.SPECIAL, DS.STUFEN, DS.SETS].forEach(walk);
  console.log(bad.size ? 'Unbekannte Zeichen:\n' + [...bad].join('\n') : 'Alle Spieltexte ok');
})();
