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
