// Uebernimmt DS.VERSION aus src/data.js nach sw.js und version.json (vor jedem Push ausfuehren)
const fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..');
const ver = fs.readFileSync(root + '/src/data.js', 'utf8').match(/VERSION = '([^']+)'/)[1];
const sw = root + '/sw.js';
fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace(/const VERSION = '[^']+';/, "const VERSION = '" + ver + "';"));
// Script-Adressen mit Versionskennung, damit nie alte und neue Dateien gemischt werden
const ix = root + '/index.html';
fs.writeFileSync(ix, fs.readFileSync(ix, 'utf8').replace(/(<script src="[^"?]+)(\?v=[^"]*)?"/g, '$1?v=' + ver + '"'));
var apk = 1; try { apk = parseInt(fs.readFileSync(root + '/android/apk-version.txt', 'utf8'), 10) || 1; } catch (e) {}
fs.writeFileSync(root + '/version.json', JSON.stringify({ version: ver, apk: apk, datum: new Date().toISOString().slice(0, 10) }) + '\n');
console.log('Version', ver, '-> sw.js, version.json, index.html');
