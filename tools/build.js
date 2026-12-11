// Baut dist/Drehschluss-<Version>.html: eine einzige Datei mit allem drin (zum Verschicken / Doppelklicken)
const fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..');
let html = fs.readFileSync(root + '/index.html', 'utf8');
// Einzeldatei: keine Web-App-Teile (Manifest/Icons gibt es dort nicht)
html = html.replace(/<link rel="(manifest|icon|apple-touch-icon)"[^>]*>\n?/g, '');
const ver = (fs.readFileSync(root + '/src/data.js', 'utf8').match(/VERSION = '([^']+)'/) || [])[1];
html = html.replace(/<script src="([^"?]+)(?:\?[^"]*)?"><\/script>/g, (m, src) => {
  const code = fs.readFileSync(path.join(root, src), 'utf8').replace(/<\/script>/g, '<\\/script>');
  return '<script>/* ' + src + ' */\n' + code + '\n</script>';
});
fs.mkdirSync(root + '/dist', { recursive: true });
const out = root + '/dist/Drehschluss-' + ver + '.html';
fs.writeFileSync(out, html);
console.log(out, fs.statSync(out).size, 'Bytes');
