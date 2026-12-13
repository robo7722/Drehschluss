// Drehschluss – alle Grafiken werden per Code als Pixel-Art erzeugt (von Claude gezeichnet).
// Palette: "Sweetie 16" (frei verwendbar).
var DS = window.DS || (window.DS = {});

DS.PAL = {
  k: '#1a1c2c', pu: '#5d275d', r: '#b13e53', o: '#ef7d57', y: '#ffcd75', lg: '#a7f070',
  g: '#38b764', tl: '#257179', db: '#29366f', b: '#3b5dc9', lb: '#41a6f6', c: '#73eff7',
  w: '#f4f4f4', gr: '#94b0c2', dg: '#566c86', dk: '#333c57',
  // Zusatzfarben
  br: '#8a5a3c', lbr: '#c28a5c', dbr: '#5c3a28', sk1: '#f2c29b', sk2: '#c98e62', sk3: '#7d5032',
  hb: '#3a2416', hbl: '#e8c46a', hr: '#a8402c', hg: '#9a9a9a', cr: '#e6dcc8', cr2: '#cfc3aa',
  gl: '#2d8a4a', gd: '#22663a', as: '#4a4f5c', as2: '#424653', st: '#b8b0a4', st2: '#a69e92'
};
DS.HEX = function (h) { return parseInt(h.slice(1), 16); };

function rgba(c) {
  if (c == null) return null;
  if (typeof c === 'string') {
    if (DS.PAL[c]) c = DS.PAL[c];
    var n = parseInt(c.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255, 255];
  }
  return c;
}
function shade(c, f) {
  var a = rgba(c);
  return [Math.max(0, Math.min(255, Math.round(a[0] * f))), Math.max(0, Math.min(255, Math.round(a[1] * f))), Math.max(0, Math.min(255, Math.round(a[2] * f))), 255];
}
DS.shade = shade;

// ---------- PixelCanvas: pixelgenaues Zeichnen ohne Kantenglaettung ----------
function PC(w, h) { this.w = w; this.h = h; this.d = new Uint8ClampedArray(w * h * 4); }
PC.prototype.px = function (x, y, c) {
  x = Math.floor(x); y = Math.floor(y);
  if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
  var a = rgba(c); if (!a) return;
  var i = (y * this.w + x) * 4;
  this.d[i] = a[0]; this.d[i + 1] = a[1]; this.d[i + 2] = a[2]; this.d[i + 3] = a[3];
};
PC.prototype.get = function (x, y) {
  if (x < 0 || y < 0 || x >= this.w || y >= this.h) return 0;
  return this.d[(y * this.w + x) * 4 + 3];
};
PC.prototype.rect = function (x, y, w, h, c) {
  for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) this.px(x + i, y + j, c);
};
PC.prototype.line = function (x0, y0, x1, y1, c) {
  x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
  var dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, e = dx + dy;
  for (;;) {
    this.px(x0, y0, c);
    if (x0 === x1 && y0 === y1) break;
    var e2 = 2 * e;
    if (e2 >= dy) { e += dy; x0 += sx; }
    if (e2 <= dx) { e += dx; y0 += sy; }
  }
};
// Polygon per Scanline (Pixelmitte), keine Glaettung
PC.prototype.poly = function (pts, c) {
  var minY = Infinity, maxY = -Infinity, i;
  for (i = 0; i < pts.length; i++) { minY = Math.min(minY, pts[i][1]); maxY = Math.max(maxY, pts[i][1]); }
  for (var y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
    var sy = y + 0.5, xs = [];
    for (i = 0; i < pts.length; i++) {
      var a = pts[i], b = pts[(i + 1) % pts.length];
      if ((a[1] <= sy && b[1] > sy) || (b[1] <= sy && a[1] > sy)) {
        xs.push(a[0] + (sy - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
      }
    }
    xs.sort(function (p, q) { return p - q; });
    for (i = 0; i + 1 < xs.length; i += 2) {
      var x0 = Math.ceil(xs[i] - 0.5), x1 = Math.floor(xs[i + 1] - 0.5);
      for (var x = x0; x <= x1; x++) this.px(x, y, c);
    }
  }
};
// Sprite aus Textzeilen mit Farbtabelle
PC.prototype.spr = function (rows, pal, ox, oy, flip) {
  for (var j = 0; j < rows.length; j++) {
    var row = rows[j];
    for (var i = 0; i < row.length; i++) {
      var ch = row[i]; if (ch === '.' || ch === ' ') continue;
      var col = pal[ch]; if (col == null) continue;
      this.px(ox + (flip ? row.length - 1 - i : i), oy + j, col);
    }
  }
};
// Weicher Umriss: Farbe des Nachbarpixels, abgedunkelt (keine schwarzen Punkte neben den Augen)
PC.prototype.outlineWeich = function (f, alpha, auslassen) {
  var w = this.w, h = this.h, src = new Uint8ClampedArray(this.d), self = this;
  function A(x, y) { return (x < 0 || y < 0 || x >= w || y >= h) ? 0 : src[(y * w + x) * 4 + 3]; }
  for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
    if (A(x, y) || (auslassen && auslassen(x, y))) continue;
    var n = A(x - 1, y) ? [x - 1, y] : A(x + 1, y) ? [x + 1, y] : A(x, y - 1) ? [x, y - 1] : A(x, y + 1) ? [x, y + 1] : null;
    if (!n) continue;
    var i = (n[1] * w + n[0]) * 4;
    self.px(x, y, [Math.round(src[i] * f), Math.round(src[i + 1] * f), Math.round(src[i + 2] * f), alpha]);
  }
};
// Umriss um alle gesetzten Pixel
PC.prototype.outline = function (c) {
  var w = this.w, h = this.h, src = new Uint8ClampedArray(this.d), self = this;
  function A(x, y) { return (x < 0 || y < 0 || x >= w || y >= h) ? 0 : src[(y * w + x) * 4 + 3]; }
  for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
    if (A(x, y)) continue;
    if (A(x - 1, y) || A(x + 1, y) || A(x, y - 1) || A(x, y + 1)) self.px(x, y, c);
  }
};
// Text in Pixelschrift (optional schraeg fuer Iso-Waende)
PC.prototype.text = function (str, x, y, c, slope) {
  slope = slope || 0;
  var col = 0;
  for (var k = 0; k < str.length; k++) {
    var gl = DS.GLYPHS[str[k]];
    if (gl) for (var r = 0; r < gl.length; r++) for (var i = 0; i < gl[r].length; i++) {
      if (gl[r][i] === 'X') { var cx = col + i; this.px(x + cx, y + r + Math.floor(cx * slope), c); }
    }
    col += 6;
  }
};
// Kleine 3x5-Schrift fuer Aufschriften auf Requisiten
var MINI = { A: ['010', '101', '111', '101', '101'], B: ['110', '101', '110', '101', '110'], C: ['011', '100', '100', '100', '011'], D: ['110', '101', '101', '101', '110'],
  E: ['111', '100', '110', '100', '111'], F: ['111', '100', '110', '100', '100'], G: ['011', '100', '101', '101', '011'], H: ['101', '101', '111', '101', '101'],
  I: ['111', '010', '010', '010', '111'], J: ['001', '001', '001', '101', '010'], K: ['101', '101', '110', '101', '101'], L: ['100', '100', '100', '100', '111'],
  M: ['101', '111', '111', '101', '101'], N: ['110', '101', '101', '101', '101'], O: ['010', '101', '101', '101', '010'], P: ['110', '101', '110', '100', '100'],
  Q: ['010', '101', '101', '110', '011'], R: ['110', '101', '110', '101', '101'], S: ['011', '100', '010', '001', '110'], T: ['111', '010', '010', '010', '010'],
  U: ['101', '101', '101', '101', '111'], V: ['101', '101', '101', '101', '010'], W: ['101', '101', '111', '111', '101'], X: ['101', '101', '010', '101', '101'],
  Y: ['101', '101', '010', '010', '010'], Z: ['111', '001', '010', '100', '111'], 'Ä': ['101', '010', '101', '111', '101'], 'Ö': ['101', '010', '101', '101', '010'],
  'Ü': ['101', '000', '101', '101', '111'], '0': ['111', '101', '101', '101', '111'], '1': ['010', '110', '010', '010', '111'], '2': ['110', '001', '010', '100', '111'],
  '3': ['110', '001', '010', '001', '110'], '4': ['101', '101', '111', '001', '001'], '5': ['111', '100', '110', '001', '110'], '7': ['111', '001', '010', '010', '010'],
  '&': ['010', '101', '010', '101', '011'], '-': ['000', '000', '111', '000', '000'], '!': ['010', '010', '010', '000', '010'], "'": ['010', '010', '000', '000', '000'], '.': ['000', '000', '000', '000', '010'] };
DS.MINI = MINI;
PC.prototype.textMini = function (str, x, y, c, slope) {
  slope = slope || 0; var col = 0; str = String(str).toUpperCase();
  for (var k = 0; k < str.length; k++) {
    var gl = MINI[str[k]];
    var dy = Math.round(col * slope); // jeder Buchstabe aufrecht, treppenartig versetzt (sauberer als geschert)
    if (gl) for (var r = 0; r < 5; r++) for (var i = 0; i < 3; i++) if (gl[r][i] === '1') this.px(x + col + i, y + r + dy, c);
    col += 4;
  }
};
DS.miniBreite = function (str) { return String(str).length * 4 - 1; };
// Halbtransparent ueber vorhandene Pixel legen
PC.prototype.blend = function (x, y, c, al) {
  x = Math.floor(x); y = Math.floor(y);
  if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
  var a = rgba(c), i = (y * this.w + x) * 4, d = this.d;
  if (d[i + 3] === 0) { d[i] = a[0]; d[i + 1] = a[1]; d[i + 2] = a[2]; d[i + 3] = Math.round(al * 255); return; } // leer: nur Lichtschimmer, kein dunkles Raster
  d[i] = d[i] + (a[0] - d[i]) * al; d[i + 1] = d[i + 1] + (a[1] - d[i + 1]) * al; d[i + 2] = d[i + 2] + (a[2] - d[i + 2]) * al;
};
// Farbverlauf mit 4x4-Bayer-Raster (Retro-Look): von c1 (oben) zu c2 (unten) in n Stufen
var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
PC.prototype.grad = function (x, y, w, h, c1, c2, n) {
  n = n || 8; var a = rgba(c1), b = rgba(c2), stufen = [];
  for (var s = 0; s < n; s++) { var t = s / (n - 1); stufen.push([Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t), 255]); }
  for (var j = 0; j < h; j++) {
    var f = (h > 1 ? j / (h - 1) : 0) * (n - 1), base = Math.floor(f), fr = f - base;
    for (var i = 0; i < w; i++) {
      var th = (BAYER[((y + j) & 3) * 4 + ((x + i) & 3)] + 0.5) / 16;
      this.px(x + i, y + j, stufen[Math.min(n - 1, base + (fr > th ? 1 : 0))]);
    }
  }
};
// Alles abdunkeln/einfaerben (fuer Hintergruende)
PC.prototype.toene = function (f, tint, ta) {
  var d = this.d, t = tint ? rgba(tint) : null;
  for (var i = 0; i < d.length; i += 4) {
    if (!d[i + 3]) continue;
    for (var k = 0; k < 3; k++) { var v = d[i + k] * f; if (t) v = v + (t[k] - v) * ta; d[i + k] = v; }
  }
};
PC.prototype.toTexture = function (scene, key) {
  if (scene.textures.exists(key)) scene.textures.remove(key);
  var tex = scene.textures.createCanvas(key, this.w, this.h);
  tex.getContext().putImageData(new ImageData(this.d, this.w, this.h), 0, 0);
  tex.refresh();
  return tex;
};
DS.PC = PC;

// ---------- Isometrie ----------
DS.TW = 32; DS.TH = 16;
// Gitterpunkt -> Pixel relativ zu Ursprung (ax, ay)
function iso(ax, ay, gx, gy, z) { return [ax + (gx - gy) * 16, ay + (gx + gy) * 8 - (z || 0)]; }
DS.iso = iso;

// Iso-Quader: Fussabdruck (x0,y0)-(x1,y1) in Kacheln, Hoehe z0..z0+h in Pixeln
function box(pc, ax, ay, x0, y0, x1, y1, z0, h, top, left, right, edge) {
  var P = function (x, y, z) { return iso(ax, ay, x, y, z); };
  left = left || shade(top, 0.72); right = right || shade(top, 0.86);
  if (h > 0) {
    pc.poly([P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z0 + h), P(x0, y1, z0 + h)], left);
    pc.poly([P(x1, y0, z0), P(x1, y1, z0), P(x1, y1, z0 + h), P(x1, y0, z0 + h)], right);
  }
  pc.poly([P(x0, y0, z0 + h), P(x1, y0, z0 + h), P(x1, y1, z0 + h), P(x0, y1, z0 + h)], top);
  if (edge !== false) {
    var e = edge || shade(top, 1.12);
    var a = P(x0, y1, z0 + h), b = P(x1, y1, z0 + h), c = P(x1, y0, z0 + h);
    pc.line(a[0], a[1], b[0] - 1, b[1], e);
    pc.line(b[0], b[1], c[0], c[1], e);
  }
}
DS.box = box;

// Objekt-Textur mit Fussabdruck fw x fd Kacheln und maxH Pixel Hoehe
DS.objDefs = {};
function makeObj(scene, key, fw, fd, maxH, draw, opt) {
  var w = (fw + fd) * 16 + 4, h = (fw + fd) * 8 + maxH + 4;
  var ax = fd * 16 + 2, ay = maxH + 2;
  var pc = new PC(w, h);
  if (!opt || opt.schatten !== false) { // weicher Bodenschatten
    var S = function (x, y) { return iso(ax, ay, x, y, 0); }, ins = opt && opt.ins != null ? opt.ins : 0.12;
    pc.poly([S(ins + 0.08, ins + 0.08), S(fw - ins + 0.1, ins + 0.08), S(fw - ins + 0.1, fd - ins + 0.1), S(ins + 0.08, fd - ins + 0.1)], [12, 14, 28, 70]);
  }
  draw(pc, ax, ay, function (x, y, z) { return iso(ax, ay, x, y, z); });
  pc.toTexture(scene, key);
  DS.objDefs[key] = { fw: fw, fd: fd, ox: ax / w, oy: ay / h, maxH: maxH };
  // Gedrehte Variante (Spiegelung tauscht im Iso-Raster die Achsen): Front zeigt dann nach rechts unten
  if (!DS.OBJ_TEXT[key]) {
    var m = new PC(w, h);
    for (var yy = 0; yy < h; yy++) for (var xx = 0; xx < w; xx++) {
      var i0 = (yy * w + xx) * 4, i1 = (yy * w + (w - 1 - xx)) * 4;
      m.d[i1] = pc.d[i0]; m.d[i1 + 1] = pc.d[i0 + 1]; m.d[i1 + 2] = pc.d[i0 + 2]; m.d[i1 + 3] = pc.d[i0 + 3];
    }
    m.toTexture(scene, key + '_d');
    DS.objDefs[key + '_d'] = { fw: fd, fd: fw, ox: (w - ax) / w, oy: ay / h, maxH: maxH, gedreht: true, basis: key };
  }
}
// Zwischenwand-Segment (1 Kachel lang, 0,12 dick, 11 px hoch): 'x' liegt an der Vorderkante der Kachel, 'y' an der rechten Kante
DS.makeZwischenwand = function (scene, key, farbe, achse) {
  if (scene.textures.exists(key)) return;
  var H = 11, kappe = shade(farbe, 1.18), seite = shade(farbe, 0.78), front = shade(farbe, 0.92);
  makeObj(scene, key, 1, 1, H + 2, function (pc, ax, ay, P) {
    if (achse === 'x') box(pc, ax, ay, 0, 0.88, 1, 1, 0, H, kappe, front, seite, shade(farbe, 1.3));
    else box(pc, ax, ay, 0.88, 0, 1, 1, 0, H, kappe, seite, front, shade(farbe, 1.3));
    var h = HH(pc, P);
    if (achse === 'x') h.L(0, 1, 1, 0, 2, shade(farbe, 0.6)); else h.R(1, 0, 1, 0, 2, shade(farbe, 0.6));
  }, { schatten: false });
  DS.OBJ_TEXT[key] = 1;
};
// Requisiten mit Schrift: nicht spiegeln (Schrift waere sonst verkehrt herum)
DS.OBJ_TEXT = { glas: 1, van: 1, truck: 1, kolatruck: 1, baertruck: 1, kiosk: 1, garage: 1, tor: 1, polizei: 1, aufsteller: 1, flakes: 1 };

// ---------- Figuren ----------
// 16 x 22 Pixel je Bild, 3 Bilder: Stehen, Schritt A, Schritt B
var BODY = [
  '................',
  '................',
  '......hhhh......',
  '.....hhhhhh.....',
  '.....hsssshh....',
  '.....sesses.....',
  '.....ssssss.....',
  '......ssss......',
  '.......ss.......',
  '.....tttttt.....',
  '....tttttttt....',
  '....tTttttTt....',
  '....s.tttt.s....',
  '......tttt......',
  '......pppp......',
  '......pppp......'
];
var LEGS = [
  ['......pp.pp.....', '......pp.pp.....', '......pp.pp.....', '......ff.ff.....'],
  ['......pp.pp.....', '.....pp...pp....', '.....pp...pp....', '.....ff...ff....'],
  ['......pp.pp.....', '......pp.pp.....', '.......p.pp.....', '.......f.ff.....']
];

DS.makePerson = function (scene, key, look) {
  var fw = 16, fh = 22, pc = new PC(fw * 3, fh);
  var pal = {
    h: look.hair || 'hb', s: look.skin || 'sk1', e: 'k', t: look.shirt || 'b',
    T: shade(look.shirt || 'b', 0.75), p: look.pants || 'dk', f: look.shoes || 'k'
  };
  for (var f = 0; f < 3; f++) {
    var ox = f * fw, oy = 0;
    var bob = f === 0 ? 0 : 0;
    pc.spr(BODY, pal, ox, oy + bob);
    pc.spr(LEGS[f], pal, ox, oy + 16 + bob);
    // Details: Glanz im Haar, Kragen, Schattenseite am Shirt, Guertel
    pc.px(ox + 7, 3, shade(pal.h, 1.45)); pc.px(ox + 8, 3, shade(pal.h, 1.25));
    pc.px(ox + 7, 9, shade(pal.t, 1.25)); pc.px(ox + 8, 9, shade(pal.t, 1.25));
    for (var sy = 10; sy <= 13; sy++) pc.px(ox + (sy < 12 ? 11 : 9), sy, shade(pal.t, 0.8));
    pc.rect(ox + 6, 14, 4, 1, shade(pal.p, 0.7));
    var acc = look.acc, kf = look.kf || 'r', hc = pal.h;
    // Frisuren und Gesichter (eigener Look je Crew-Mitglied)
    if (look.locken) { pc.rect(ox + 5, 1, 6, 1, hc); pc.rect(ox + 4, 2, 1, 4, hc); pc.rect(ox + 11, 2, 1, 4, hc); pc.px(ox + 10, 4, hc); }
    if (look.bob) { pc.rect(ox + 4, 3, 1, 5, hc); pc.rect(ox + 11, 3, 1, 5, hc); pc.rect(ox + 5, 5, 1, 3, hc); pc.rect(ox + 10, 5, 1, 3, hc); }
    if (look.zopf) { pc.px(ox + 11, 3, hc); pc.px(ox + 11, 4, hc); pc.rect(ox + 12, 4, 1, 5, hc); pc.px(ox + 11, 9, hc); pc.px(ox + 11, 4, shade(hc, 0.7)); }
    if (look.dutt) { pc.rect(ox + 7, 0, 2, 2, hc); pc.px(ox + 6, 1, hc); pc.px(ox + 9, 1, hc); pc.px(ox + 7, 0, shade(hc, 1.3)); }
    if (look.bart) { pc.px(ox + 5, 6, hc); pc.px(ox + 10, 6, hc); pc.rect(ox + 6, 7, 4, 1, hc); pc.rect(ox + 7, 8, 2, 1, hc); pc.rect(ox + 7, 6, 2, 1, shade(hc, 0.8)); }
    if (look.schnurr) { pc.rect(ox + 6, 6, 4, 1, hc); }
    if (look.bald) { pc.rect(ox + 6, 2, 4, 1, pal.s); pc.rect(ox + 5, 3, 6, 1, pal.s); }
    if (look.longhair) { pc.rect(ox + 5, 5, 1, 4, pal.h); pc.rect(ox + 10, 5, 1, 4, pal.h); }
    var accs = [].concat(acc || []);
    accs.forEach(function (acc) {
    // lustige Details passend zur Beschreibung (meist in der linken Hand)
    if (acc === 'altkamera') { pc.rect(ox + 1, 10, 4, 3, 'dk'); pc.px(ox + 2, 11, 'lb'); pc.rect(ox + 2, 9, 2, 1, 'k'); }
    if (acc === 'stift') { pc.rect(ox + 3, 9, 1, 4, 'o'); pc.px(ox + 3, 8, 'k'); pc.rect(ox + 2, 10, 1, 3, 'g'); pc.px(ox + 2, 9, 'k'); }
    if (acc === 'joghurt') { pc.rect(ox + 1, 11, 3, 3, 'w'); pc.rect(ox + 1, 10, 3, 1, '#e57cc0'); }
    if (acc === 'pokal') { pc.rect(ox + 1, 9, 4, 2, 'y'); pc.px(ox + 2, 11, 'y'); pc.px(ox + 3, 11, 'y'); pc.rect(ox + 1, 12, 4, 1, 'o'); pc.px(ox + 2, 9, 'w'); }
    if (acc === 'kaffee') { pc.rect(ox + 1, 11, 3, 3, 'w'); pc.rect(ox + 1, 11, 3, 1, 'dbr'); pc.px(ox + 2, 9, 'gr'); }
    if (acc === 'megafon') { pc.rect(ox + 1, 10, 3, 3, 'w'); pc.rect(ox + 1, 9, 1, 5, 'w'); pc.px(ox + 3, 13, 'r'); }
    if (acc === 'gimbal') { pc.rect(ox + 3, 8, 1, 5, 'k'); pc.rect(ox + 1, 6, 3, 2, 'dk'); pc.px(ox + 1, 6, 'lb'); }
    if (acc === 'zweig') { pc.px(ox + 11, 1, 'g'); pc.px(ox + 12, 0, 'g'); pc.px(ox + 11, 0, 'lg'); pc.px(ox + 4, 2, 'g'); }
    if (acc === 'filmrolle') { pc.rect(ox + 1, 7, 4, 4, 'dk'); pc.rect(ox + 1, 8, 2, 2, 'gr'); }
    if (acc === 'monokel') { pc.px(ox + 10, 5, 'y'); pc.px(ox + 10, 4, 'y'); pc.px(ox + 11, 6, 'y'); pc.px(ox + 11, 7, 'y'); }
    if (acc === 'taschenlampe') { pc.rect(ox + 1, 11, 3, 2, 'dk'); pc.px(ox + 1, 11, 'y'); pc.px(ox + 1, 12, 'y'); }
    if (acc === 'tuete') { pc.rect(ox + 1, 10, 4, 4, 'y'); pc.px(ox + 1, 11, 'r'); pc.px(ox + 2, 12, 'g'); pc.px(ox + 1, 13, 'lb'); }
    if (acc === 'stativ') { pc.line(ox + 1, 15, ox + 6, 8, 'gr'); pc.line(ox + 3, 15, ox + 7, 8, 'dg'); }
    if (acc === 'folie') { pc.rect(ox + 1, 8, 4, 5, 'o'); pc.px(ox + 1, 9, 'y'); }
    if (acc === 'reflektor') { pc.rect(ox + 1, 6, 4, 8, 'w'); pc.px(ox + 1, 8, 'gr'); pc.px(ox + 2, 11, 'gr'); }
    if (acc === 'stock') { pc.line(ox + 3, 12, ox + 2, 21, 'br'); pc.px(ox + 4, 12, 'br'); }
    if (acc === 'hund') { pc.rect(ox + 1, 18, 4, 2, 'br'); pc.rect(ox + 1, 16, 2, 2, 'br'); pc.px(ox + 1, 16, 'k'); pc.px(ox + 1, 20, 'br'); pc.px(ox + 4, 20, 'br'); pc.px(ox + 5, 17, 'br'); pc.px(ox + 1, 18, 'dbr'); }
    if (acc === 'amp') { pc.rect(ox + 1, 10, 4, 4, 'k'); pc.rect(ox + 1, 11, 2, 2, 'dg'); pc.rect(ox + 1, 9, 2, 1, 'gr'); }
    if (acc === 'halm') { pc.px(ox + 10, 7, 'y'); pc.px(ox + 11, 7, 'y'); pc.px(ox + 12, 6, 'y'); }
    if (acc === 'mappe') { pc.rect(ox + 1, 10, 3, 4, 'r'); pc.rect(ox + 1, 10, 3, 1, 'y'); pc.px(ox + 2, 12, 'w'); }
    if (acc === 'kegel') { pc.px(ox + 2, 9, 'o'); pc.px(ox + 2, 10, 'w'); pc.rect(ox + 1, 11, 3, 1, 'o'); pc.rect(ox + 1, 12, 3, 1, 'w'); pc.rect(ox + 1, 13, 5, 1, 'o'); }
    if (acc === 'schal') { pc.rect(ox + 5, 9, 6, 1, 'r'); pc.rect(ox + 5, 10, 1, 4, 'r'); }
    if (acc === 'lupe') { pc.px(ox + 2, 8, 'gr'); pc.px(ox + 1, 9, 'gr'); pc.px(ox + 3, 9, 'gr'); pc.px(ox + 2, 10, 'gr'); pc.px(ox + 2, 9, 'c'); pc.px(ox + 3, 11, 'br'); }
    if (acc === 'kabel') { pc.line(ox + 5, 9, ox + 10, 13, 'g'); pc.line(ox + 6, 9, ox + 10, 12, 'gd'); }
    if (acc === 'handy') { pc.rect(ox + 2, 10, 2, 3, 'k'); pc.px(ox + 2, 10, 'lb'); }
    if (acc === 'strahlen') { pc.px(ox + 2, 2, 'y'); pc.px(ox + 13, 2, 'y'); pc.px(ox + 1, 5, 'y'); pc.px(ox + 14, 5, 'y'); pc.px(ox + 3, 0, 'y'); pc.px(ox + 12, 0, 'y'); }
    if (acc === 'konfetti') { pc.px(ox + 2, 1, 'r'); pc.px(ox + 13, 2, 'y'); pc.px(ox + 1, 6, 'lb'); pc.px(ox + 14, 7, 'g'); pc.px(ox + 3, 3, 'y'); pc.px(ox + 12, 5, '#e57cc0'); }
    if (acc === 'discokugel') { pc.px(ox + 2, 8, 'dg'); pc.rect(ox + 1, 9, 3, 3, 'gr'); pc.px(ox + 1, 9, 'w'); pc.px(ox + 3, 10, 'c'); pc.px(ox + 2, 11, 'dg'); }
    if (acc === 'birne') { pc.px(ox + 2, 9, 'y'); pc.rect(ox + 1, 10, 3, 2, 'y'); pc.px(ox + 1, 10, 'w'); pc.px(ox + 2, 12, 'gr'); }
    if (acc === 'gaffa') { pc.rect(ox + 1, 10, 3, 3, 'gr'); pc.px(ox + 2, 11, 'dg'); }
    if (acc === 'korb') { pc.rect(ox + 1, 11, 4, 3, 'br'); pc.px(ox + 2, 10, 'w'); pc.px(ox + 3, 10, 'cr'); pc.px(ox + 1, 10, 'dbr'); }
    if (acc === 'blumen') { pc.px(ox + 5, 10, 'y'); pc.px(ox + 9, 11, 'w'); pc.px(ox + 7, 12, 'y'); pc.px(ox + 10, 10, 'w'); }
    if (acc === 'messer') { pc.px(ox + 6, 9, 'k'); pc.px(ox + 9, 9, 'k'); pc.px(ox + 6, 10, 'k'); pc.px(ox + 9, 10, 'k'); pc.rect(ox + 6, 11, 4, 2, 'dk'); pc.px(ox + 7, 11, 'c'); pc.px(ox + 8, 11, 'c'); }
    if (acc === 'fell') { pc.rect(ox + 1, 8, 3, 3, 'lbr'); pc.px(ox + 1, 8, 'cr'); pc.px(ox + 2, 11, 'dbr'); }
    if (acc === 'mond') { pc.px(ox + 13, 1, 'y'); pc.px(ox + 14, 2, 'y'); pc.px(ox + 14, 3, 'y'); pc.px(ox + 13, 4, 'y'); }
    if (acc === 'muetze') { pc.rect(ox + 5, 1, 6, 3, kf); pc.rect(ox + 5, 3, 6, 1, shade(kf, 0.7)); pc.px(ox + 8, 0, kf); }
    if (acc === 'stirnband') { pc.rect(ox + 5, 3, 6, 1, kf); }
    if (acc === 'beret') { pc.rect(ox + 5, 1, 7, 2, 'k'); pc.px(ox + 8, 0, 'k'); pc.rect(ox + 5, 9, 6, 1, 'r'); }
    if (acc === 'cap') { pc.rect(ox + 5, 2, 6, 2, kf); pc.rect(ox + 3, 3, 3, 1, kf); }
    if (acc === 'phones') { pc.rect(ox + 5, 1, 6, 1, 'k'); pc.rect(ox + 4, 4, 2, 3, 'k'); pc.rect(ox + 10, 4, 2, 3, 'k'); }
    if (acc === 'boom') { pc.line(ox + 11, 12, ox + 14, 1, 'gr'); pc.rect(ox + 12, 0, 3, 2, 'dg'); }
    if (acc === 'gloves') { pc.px(ox + 4, 12, 'k'); pc.px(ox + 11, 12, 'k'); pc.rect(ox + 6, 13, 4, 1, 'y'); }
    if (acc === 'walkie') { pc.rect(ox + 11, 10, 2, 3, 'k'); pc.px(ox + 12, 8, 'k'); pc.px(ox + 12, 9, 'k'); }
    if (acc === 'tie') { pc.px(ox + 7, 9, 'r'); pc.px(ox + 8, 9, 'r'); pc.rect(ox + 7, 10, 2, 3, 'r'); pc.px(ox + 6, 9, 'w'); pc.px(ox + 9, 9, 'w'); }
    if (acc === 'clip') { pc.rect(ox + 11, 10, 3, 4, 'cr'); pc.rect(ox + 12, 9, 1, 1, 'dg'); }
    if (acc === 'glasses') { pc.rect(ox + 5, 5, 6, 1, 'c'); pc.px(ox + 6, 5, 'k'); pc.px(ox + 9, 5, 'k'); pc.rect(ox + 5, 4, 2, 1, 'dk'); pc.rect(ox + 9, 4, 2, 1, 'dk'); pc.px(ox + 7, 5, 'dk'); pc.px(ox + 8, 5, 'dk'); }
    if (acc === 'sonnenbrille') { pc.rect(ox + 5, 5, 2, 2, 'k'); pc.rect(ox + 9, 5, 2, 2, 'k'); pc.px(ox + 7, 5, 'dk'); pc.px(ox + 8, 5, 'dk'); pc.px(ox + 5, 5, '#41a6f6'); pc.px(ox + 9, 5, '#41a6f6'); }
    if (acc === 'hut') { pc.rect(ox + 3, 3, 10, 1, '#8a5a3c'); pc.rect(ox + 5, 1, 6, 2, '#a87850'); pc.rect(ox + 5, 2, 6, 1, '#5c3a28'); }
    if (acc === 'hare') { // Hasenkostuem
      pc.rect(ox + 6, 0, 1, 3, 'w'); pc.rect(ox + 9, 0, 1, 3, 'w');
    }
    });
  }
  // keine Umrisspunkte am Hals/Kinn (sahen aus wie zweite Augen)
  pc.outlineWeich(0.42, 230, function (x, y) { var lx = x % fw; return y >= 6 && y <= 8 && lx >= 4 && lx <= 11; });
  var tex = pc.toTexture(scene, key);
  for (var i = 0; i < 3; i++) tex.add(i, 0, i * fw, 0, fw, fh);
};

// Gans (2 Bilder)
function makeGoose(scene) {
  var pc = new PC(28, 14);
  var A = ['....kk......', '...kwwo.....', '...www......', '....ww......', '....ww......', '....www.....', '...wwwwwww..', '..wwwwwwwwww', '..wgwwwwwwww', '...wwwwwww..', '....o..o....', '....o..o....'];
  var B = ['............', '....kk......', '...kwwo.....', '...www......', '....ww......', '....www.....', '...wwwwwww..', '..wwwwwwwwww', '..wgwwwwwwww', '...wwwwwww..', '...o....o...', '...o....o...'];
  var pal = { k: 'k', w: 'w', o: 'o', g: 'gr' };
  pc.spr(A, pal, 1, 1); pc.spr(B, pal, 15, 1);
  pc.outline([26, 28, 44, 220]);
  var t = pc.toTexture(scene, 'gans'); t.add(0, 0, 0, 0, 14, 14); t.add(1, 0, 14, 0, 14, 14);
}

// Filmklappe (geschlossen/offen)
function makeClapper(scene) {
  var pc = new PC(64, 30);
  for (var f = 0; f < 2; f++) {
    var ox = f * 32;
    pc.rect(ox + 2, 12, 28, 16, 'k');
    pc.rect(ox + 4, 16, 24, 1, 'w'); pc.rect(ox + 4, 21, 24, 1, 'w');
    pc.rect(ox + 14, 17, 1, 10, 'w');
    if (f === 0) {
      for (var i = 0; i < 28; i++) for (var j = 0; j < 5; j++) pc.px(ox + 2 + i, 7 + j, ((i + j * 0) >> 2) % 2 ? 'w' : 'k');
    } else {
      for (var i2 = 0; i2 < 28; i2++) {
        var yy = 7 - Math.floor(i2 * 0.4);
        for (var j2 = 0; j2 < 5; j2++) pc.px(ox + 2 + i2, yy + j2, (i2 >> 2) % 2 ? 'w' : 'k');
      }
    }
    pc.rect(ox + 2, 12, 28, 1, 'gr');
  }
  pc.outline('w');
  var t = pc.toTexture(scene, 'klappe'); t.add(0, 0, 0, 0, 32, 30); t.add(1, 0, 32, 0, 32, 30);
}

// Sprechblase mit Ausrufezeichen (2 Farben)
function makeBubble(scene) {
  var pc = new PC(36, 16);
  for (var f = 0; f < 2; f++) {
    var ox = f * 18, col = f === 0 ? 'w' : 'y', ink = f === 0 ? 'r' : 'pu';
    pc.rect(ox + 2, 0, 12, 11, col); pc.rect(ox + 1, 1, 14, 9, col);
    pc.px(ox + 6, 11, col); pc.px(ox + 7, 11, col); pc.px(ox + 6, 12, col);
    pc.rect(ox + 7, 2, 2, 5, ink); pc.rect(ox + 7, 8, 2, 1, ink);
    pc.outline('k');
  }
  var t = pc.toTexture(scene, 'blase'); t.add(0, 0, 0, 0, 18, 16); t.add(1, 0, 18, 0, 18, 16);
}

function makeRain(scene) {
  var pc = new PC(2, 6); pc.rect(1, 0, 1, 2, 'c'); pc.rect(0, 2, 1, 3, 'lb');
  pc.toTexture(scene, 'tropfen');
  var p2 = new PC(4, 4); p2.rect(0, 0, 4, 4, 'w'); p2.toTexture(scene, 'pix4');
}

// ---------- Moebel und Filmzeug ----------
function makeFurniture(scene) {
  // Hilfen fuer Flaechen: L = linke Seite (y fest), R = rechte Seite (x fest), T = Deckel (z fest)
  function H(pc, P) {
    return {
      L: function (x0, x1, y, z0, z1, c) { pc.poly([P(x0, y, z0), P(x1, y, z0), P(x1, y, z1), P(x0, y, z1)], c); },
      R: function (x, y0, y1, z0, z1, c) { pc.poly([P(x, y0, z0), P(x, y1, z0), P(x, y1, z1), P(x, y0, z1)], c); },
      T: function (x0, y0, x1, y1, z, c) { pc.poly([P(x0, y0, z), P(x1, y0, z), P(x1, y1, z), P(x0, y1, z)], c); },
      dot: function (x, y, z, c) { var q = P(x, y, z); pc.px(q[0], q[1], c); },
      ln: function (x0, y0, z0, x1, y1, z1, c) { var a = P(x0, y0, z0), b = P(x1, y1, z1); pc.line(a[0], a[1], b[0], b[1], c); }
    };
  }
  // Schreibtisch mit Monitor, Tastatur, Tasse und Papierstapel
  makeObj(scene, 'tisch', 1, 1, 30, function (pc, ax, ay, P) {
    var h = H(pc, P);
    box(pc, ax, ay, 0.12, 0.2, 0.2, 0.85, 0, 11, '#8a5a3c'); box(pc, ax, ay, 0.84, 0.2, 0.92, 0.85, 0, 11, '#8a5a3c');
    box(pc, ax, ay, 0.2, 0.22, 0.84, 0.3, 3, 8, '#7a4f34');
    box(pc, ax, ay, 0.1, 0.18, 0.94, 0.87, 11, 2, '#c28a5c', '#8a5a3c', '#a87850', '#e0aa78');
    // Monitor mit Fuss
    box(pc, ax, ay, 0.3, 0.42, 0.4, 0.58, 13, 1, '#333c57');
    box(pc, ax, ay, 0.33, 0.47, 0.37, 0.53, 14, 4, '#333c57');
    box(pc, ax, ay, 0.3, 0.25, 0.38, 0.75, 18, 11, '#1a1c2c', '#1a1c2c', '#333c57');
    h.R(0.38, 0.29, 0.71, 19, 28, '#3b5dc9');
    h.R(0.381, 0.32, 0.5, 26, 27, '#73eff7'); h.R(0.381, 0.32, 0.62, 23, 24, '#94b0c2'); h.R(0.381, 0.32, 0.55, 21, 22, '#94b0c2');
    // Tastatur, Maus, Tasse, Papier
    box(pc, ax, ay, 0.5, 0.3, 0.62, 0.68, 13, 1, '#d6dee6', '#94b0c2', '#b4c0cc');
    for (var k = 0.34; k < 0.66; k += 0.08) h.dot(0.56, k, 14, '#566c86');
    box(pc, ax, ay, 0.56, 0.74, 0.62, 0.8, 13, 1, '#f4f4f4');
    box(pc, ax, ay, 0.72, 0.22, 0.82, 0.32, 13, 4, '#b13e53', '#8a2e40', '#b13e53'); h.dot(0.77, 0.27, 17, '#5c3a28');
    box(pc, ax, ay, 0.7, 0.6, 0.86, 0.8, 13, 2, '#f4f4f4', '#d6dee6', '#e6e6e6');
  });
  // Buerostuhl mit Sternfuss, Rollen und Armlehnen
  makeObj(scene, 'stuhl', 1, 1, 22, function (pc, ax, ay, P) {
    var h = H(pc, P);
    h.ln(0.5, 0.5, 1, 0.2, 0.5, 1, '#1a1c2c'); h.ln(0.5, 0.5, 1, 0.8, 0.5, 1, '#1a1c2c'); h.ln(0.5, 0.5, 1, 0.5, 0.2, 1, '#1a1c2c'); h.ln(0.5, 0.5, 1, 0.5, 0.8, 1, '#1a1c2c');
    [[0.2, 0.5], [0.8, 0.5], [0.5, 0.2], [0.5, 0.8]].forEach(function (r) { h.dot(r[0], r[1], 0, '#333c57'); });
    box(pc, ax, ay, 0.46, 0.46, 0.54, 0.54, 1, 6, '#566c86', '#333c57', '#566c86');
    box(pc, ax, ay, 0.28, 0.28, 0.72, 0.72, 7, 3, '#29366f', '#1d2756', '#24305f', '#3b5dc9');
    box(pc, ax, ay, 0.24, 0.3, 0.32, 0.7, 10, 11, '#29366f', '#1d2756', '#24305f', '#3b5dc9');
    h.R(0.32, 0.36, 0.64, 12, 19, '#3b5dc9');
    box(pc, ax, ay, 0.34, 0.26, 0.64, 0.3, 10, 4, '#1a1c2c'); box(pc, ax, ay, 0.34, 0.7, 0.64, 0.74, 10, 4, '#1a1c2c');
  });
  // Pflanze im Terrakotta-Topf, mehrere Blattschichten
  makeObj(scene, 'pflanze', 1, 1, 34, function (pc, ax, ay, P) {
    box(pc, ax, ay, 0.32, 0.32, 0.68, 0.68, 0, 7, '#c56a3e', '#9c4f2c', '#b25d35');
    box(pc, ax, ay, 0.28, 0.28, 0.72, 0.72, 7, 2, '#e08a5a', '#b25d35', '#c56a3e');
    box(pc, ax, ay, 0.33, 0.33, 0.67, 0.67, 8, 0, '#5c3a28');
    var c = P(0.5, 0.5, 9);
    var blatt = [[0, -22, 4], [-7, -16, 5], [6, -17, 5], [-10, -9, 5], [9, -9, 5], [-4, -12, 5], [4, -11, 5], [0, -6, 4], [-6, -3, 4], [6, -3, 4], [-2, -18, 4], [3, -21, 3]];
    blatt.forEach(function (b, i) {
      for (var y = -b[2]; y <= b[2]; y++) for (var x = -b[2]; x <= b[2]; x++) if (x * x + y * y * 1.6 <= b[2] * b[2]) {
        var col = (x + y > b[2] / 2) ? '#22663a' : ((x + y < -b[2] / 2) ? '#5ac06e' : '#38b764');
        pc.px(c[0] + b[0] + x, c[1] + b[1] + y, col);
      }
      pc.line(c[0], c[1], c[0] + b[0], c[1] + b[1] + 2, '#2d8a4a');
      pc.px(c[0] + b[0] - 1, c[1] + b[1] - 1, '#a7f070');
    });
  });
  // Drucker mit Papierfach und Statuslicht
  makeObj(scene, 'drucker', 1, 1, 20, function (pc, ax, ay, P) {
    var h = H(pc, P);
    box(pc, ax, ay, 0.15, 0.2, 0.85, 0.8, 0, 6, '#566c86', '#333c57', '#475a73');
    box(pc, ax, ay, 0.15, 0.2, 0.85, 0.8, 6, 9, '#d6dee6', '#94b0c2', '#b4c0cc', '#f4f4f4');
    h.L(0.2, 0.8, 0.8, 2, 4, '#333c57');
    box(pc, ax, ay, 0.25, 0.3, 0.7, 0.62, 15, 1, '#333c57');
    box(pc, ax, ay, 0.3, 0.34, 0.62, 0.6, 16, 1, '#f4f4f4');
    h.R(0.85, 0.62, 0.76, 10, 13, '#1a1c2c'); h.dot(0.85, 0.66, 12, '#38b764'); h.dot(0.85, 0.72, 12, '#ffcd75');
  });
  // Empfangstresen mit Holzlamellen, Klingel, Blumen
  makeObj(scene, 'tresen', 2, 1, 26, function (pc, ax, ay, P) {
    var h = H(pc, P);
    box(pc, ax, ay, 0.1, 0.25, 1.9, 0.85, 0, 14, '#f4f4f4', '#cfd6dd', '#e6e9ec');
    for (var x = 0.2; x < 1.9; x += 0.16) h.L(x, x + 0.07, 0.85, 1, 13, '#c28a5c');
    h.L(0.1, 1.9, 0.85, 0, 1, '#333c57');
    box(pc, ax, ay, 0.05, 0.2, 1.95, 0.9, 14, 2, '#8a5a3c', '#5c3a28', '#7a4f34', '#c28a5c');
    box(pc, ax, ay, 1.3, 0.35, 1.6, 0.7, 16, 1, '#1a1c2c'); box(pc, ax, ay, 1.36, 0.45, 1.4, 0.6, 17, 8, '#1a1c2c'); h.R(1.4, 0.45, 0.6, 18, 24, '#3b5dc9');
    box(pc, ax, ay, 0.3, 0.45, 0.42, 0.57, 16, 2, '#ffcd75', '#c9a050', '#e0b860'); h.dot(0.36, 0.51, 19, '#fff1b8');
    box(pc, ax, ay, 0.75, 0.4, 0.85, 0.5, 16, 6, '#73eff7', '#41a6f6', '#5ac0f0');
    var bl = P(0.8, 0.45, 23); [[-2, -2, '#b13e53'], [1, -3, '#ffcd75'], [2, 0, '#b13e53'], [-1, 1, '#ef7d57'], [0, -1, '#f4f4f4']].forEach(function (b) { pc.rect(bl[0] + b[0], bl[1] + b[1], 2, 2, b[2]); });
  });
  // Sofa mit Sitzkissen, Armlehnen und Zierkissen
  makeObj(scene, 'sofa', 2, 1, 20, function (pc, ax, ay, P) {
    var h = H(pc, P);
    box(pc, ax, ay, 0.15, 0.25, 0.22, 0.32, 0, 2, '#5c3a28'); box(pc, ax, ay, 1.78, 0.75, 1.85, 0.82, 0, 2, '#5c3a28');
    box(pc, ax, ay, 0.1, 0.2, 1.9, 0.85, 2, 5, '#8a2e40', '#6e2433', '#7d2a3a');
    box(pc, ax, ay, 0.1, 0.2, 1.9, 0.42, 7, 10, '#b13e53', '#8a2e40', '#9c3548', '#cf5a6e');
    box(pc, ax, ay, 0.28, 0.42, 1.0, 0.85, 7, 3, '#b13e53', '#8a2e40', '#9c3548', '#cf5a6e');
    box(pc, ax, ay, 1.0, 0.42, 1.72, 0.85, 7, 3, '#b13e53', '#8a2e40', '#9c3548', '#cf5a6e');
    box(pc, ax, ay, 0.1, 0.42, 0.28, 0.85, 7, 6, '#9c3548', '#7d2a3a', '#8a2e40', '#cf5a6e');
    box(pc, ax, ay, 1.72, 0.42, 1.9, 0.85, 7, 6, '#9c3548', '#7d2a3a', '#8a2e40', '#cf5a6e');
    box(pc, ax, ay, 0.35, 0.44, 0.55, 0.52, 10, 6, '#ffcd75', '#c9a050', '#e0b860');
    box(pc, ax, ay, 1.4, 0.44, 1.6, 0.52, 10, 6, '#41a6f6', '#29366f', '#3b5dc9');
  });
  // Wasserspender mit Flasche, Hahn und Bechern
  makeObj(scene, 'wasser', 1, 1, 34, function (pc, ax, ay, P) {
    var h = H(pc, P);
    box(pc, ax, ay, 0.3, 0.3, 0.7, 0.7, 0, 18, '#e6e9ec', '#b4c0cc', '#cfd6dd', '#ffffff');
    h.R(0.7, 0.38, 0.62, 8, 13, '#566c86'); h.R(0.7, 0.42, 0.48, 11, 12, '#b13e53'); h.R(0.7, 0.52, 0.58, 11, 12, '#3b5dc9');
    h.R(0.7, 0.36, 0.64, 6, 7, '#94b0c2');
    box(pc, ax, ay, 0.36, 0.36, 0.64, 0.64, 18, 12, '#41a6f6', '#29366f', '#3b5dc9', '#73eff7');
    box(pc, ax, ay, 0.36, 0.36, 0.64, 0.64, 26, 4, '#73eff7', '#41a6f6', '#5ac0f0');
    h.R(0.641, 0.4, 0.44, 19, 28, '#c9f6fb');
    box(pc, ax, ay, 0.44, 0.44, 0.56, 0.56, 30, 2, '#29366f');
    box(pc, ax, ay, 0.18, 0.6, 0.28, 0.7, 8, 8, '#f4f4f4', '#cfd6dd', '#e6e9ec');
  });
  // Kantinentisch (2x1) mit Tablett, Teller, Tassen und Hockern
  makeObj(scene, 'ktisch', 2, 1, 16, function (pc, ax, ay, P) {
    var h = H(pc, P);
    [[0.35, 0.12], [1.25, 0.12]].forEach(function (p) { box(pc, ax, ay, p[0], p[1] - 0.07, p[0] + 0.22, p[1] + 0.07, 0, 6, '#566c86', '#333c57', '#475a73', '#94b0c2'); });
    box(pc, ax, ay, 0.3, 0.42, 0.36, 0.58, 0, 8, '#333c57'); box(pc, ax, ay, 1.64, 0.42, 1.7, 0.58, 0, 8, '#333c57');
    box(pc, ax, ay, 0.1, 0.25, 1.9, 0.75, 8, 2, '#e6dcc8', '#b8ad97', '#cfc3aa', '#fffaf0');
    box(pc, ax, ay, 0.35, 0.35, 0.8, 0.65, 10, 1, '#b13e53', '#8a2e40', '#9c3548');
    box(pc, ax, ay, 0.45, 0.42, 0.65, 0.6, 11, 1, '#f4f4f4'); h.dot(0.55, 0.51, 12, '#ef7d57'); h.dot(0.52, 0.48, 12, '#38b764');
    box(pc, ax, ay, 1.1, 0.4, 1.2, 0.5, 10, 3, '#f4f4f4', '#cfd6dd', '#e6e9ec');
    box(pc, ax, ay, 1.4, 0.5, 1.5, 0.6, 10, 3, '#ffcd75', '#c9a050', '#e0b860');
    box(pc, ax, ay, 1.62, 0.32, 1.72, 0.4, 10, 4, '#f4f4f4');
    [[0.55, 0.88], [1.35, 0.88]].forEach(function (p) { box(pc, ax, ay, p[0], p[1] - 0.07, p[0] + 0.22, p[1] + 0.07, 0, 6, '#566c86', '#333c57', '#475a73', '#94b0c2'); });
  });
  // Kantinentheke: Edelstahl, Kaffeemaschine, Tassen, Obstschale, Kuchen unter Glas
  makeObj(scene, 'theke', 2, 1, 28, function (pc, ax, ay, P) {
    var h = H(pc, P);
    box(pc, ax, ay, 0.05, 0.15, 1.95, 0.85, 0, 13, '#94b0c2', '#566c86', '#7d93a8');
    for (var x = 0.15; x < 1.9; x += 0.45) h.L(x, x + 0.38, 0.85, 3, 11, '#6f8296');
    h.L(0.05, 1.95, 0.85, 12, 13, '#d6dee6');
    box(pc, ax, ay, 0.05, 0.15, 1.95, 0.85, 13, 1, '#e6e9ec', '#94b0c2', '#b4c0cc', '#ffffff');
    box(pc, ax, ay, 0.25, 0.3, 0.7, 0.7, 14, 13, '#1a1c2c', '#1a1c2c', '#333c57', '#566c86');
    h.R(0.7, 0.38, 0.62, 18, 25, '#333c57'); h.R(0.7, 0.42, 0.58, 22, 24, '#73eff7');
    box(pc, ax, ay, 0.72, 0.45, 0.8, 0.55, 14, 3, '#f4f4f4');
    for (var t = 0; t < 3; t++) box(pc, ax, ay, 0.95, 0.35 + t * 0.12, 1.03, 0.43 + t * 0.12, 14, 3 + (t % 2) * 2, '#f4f4f4', '#cfd6dd', '#e6e9ec');
    box(pc, ax, ay, 1.2, 0.35, 1.5, 0.65, 14, 2, '#8a5a3c');
    var ob = P(1.35, 0.5, 17); [[-2, -1, '#b13e53'], [1, -2, '#ffcd75'], [2, 0, '#38b764'], [-1, 0, '#ef7d57']].forEach(function (b) { pc.rect(ob[0] + b[0], ob[1] + b[1], 2, 2, b[2]); });
    box(pc, ax, ay, 1.6, 0.35, 1.85, 0.65, 14, 1, '#f4f4f4');
    box(pc, ax, ay, 1.64, 0.4, 1.8, 0.6, 15, 4, '#e0aa78', '#a87850', '#c28a5c', '#fff1b8');
    h.ln(1.62, 0.63, 15, 1.62, 0.63, 23, '#c9f6fb'); h.ln(1.83, 0.63, 15, 1.83, 0.63, 23, '#c9f6fb'); h.ln(1.83, 0.37, 15, 1.83, 0.37, 23, '#c9f6fb');
    h.ln(1.62, 0.63, 23, 1.83, 0.63, 23, '#c9f6fb'); h.ln(1.83, 0.63, 23, 1.83, 0.37, 23, '#c9f6fb'); h.dot(1.72, 0.5, 25, '#c9f6fb');
  });
  // Snackautomat mit bunten Faechern und Leuchtband
  makeObj(scene, 'automat', 1, 1, 38, function (pc, ax, ay, P) {
    var h = H(pc, P);
    box(pc, ax, ay, 0.15, 0.15, 0.85, 0.85, 0, 34, '#b13e53', '#8a2e40', '#9c3548', '#cf5a6e');
    h.L(0.2, 0.62, 0.85, 8, 31, '#1d2350');
    var farben = ['#ffcd75', '#38b764', '#41a6f6', '#ef7d57', '#f4f4f4', '#a7f070'];
    for (var r = 0; r < 4; r++) {
      h.L(0.22, 0.6, 0.85, 12 + r * 5, 12 + r * 5 + 0.6, '#566c86');
      for (var c = 0; c < 4; c++) { var q = P(0.25 + c * 0.09, 0.85, 13 + r * 5); pc.rect(q[0], q[1] - 3, 2, 3, farben[(r * 3 + c) % farben.length]); }
    }
    pc.line.apply(pc, P(0.24, 0.85, 30).concat(P(0.4, 0.85, 22)).concat(['#73eff7']));
    h.L(0.66, 0.8, 0.85, 18, 28, '#333c57'); h.dot(0.73, 0.85, 26, '#38b764'); h.dot(0.73, 0.85, 22, '#ffcd75');
    h.L(0.25, 0.6, 0.85, 2, 6, '#1a1c2c');
    box(pc, ax, ay, 0.15, 0.15, 0.85, 0.85, 34, 2, '#ffcd75', '#c9a050', '#e0b860');
  });
  // Konferenztisch (2x1) mit Laptops, Bloecken, Wasserflaschen
  makeObj(scene, 'ctisch', 2, 1, 18, function (pc, ax, ay, P) {
    var h = H(pc, P);
    box(pc, ax, ay, 0.3, 0.4, 0.42, 0.6, 0, 9, '#333c57'); box(pc, ax, ay, 1.58, 0.4, 1.7, 0.6, 0, 9, '#333c57');
    box(pc, ax, ay, 0.05, 0.1, 1.95, 0.9, 9, 2, '#5c3a28', '#3a2416', '#4a2e1e', '#8a5a3c');
    h.T(0.1, 0.15, 1.9, 0.2, 11.1, '#7a4f34');
    box(pc, ax, ay, 0.3, 0.2, 0.55, 0.42, 11, 1, '#b4c0cc'); h.R(0.3, 0.2, 0.42, 12, 17, '#94b0c2'); h.R(0.301, 0.23, 0.39, 13, 16, '#3b5dc9');
    box(pc, ax, ay, 1.2, 0.58, 1.45, 0.8, 11, 1, '#b4c0cc'); h.L(1.2, 1.45, 0.58, 12, 17, '#94b0c2'); h.L(1.23, 1.42, 0.581, 13, 16, '#3b5dc9');
    box(pc, ax, ay, 0.75, 0.6, 0.92, 0.78, 11, 1, '#ffcd75', '#c9a050', '#e0b860');
    box(pc, ax, ay, 1.5, 0.25, 1.65, 0.4, 11, 1, '#f4f4f4');
    box(pc, ax, ay, 0.95, 0.4, 1.01, 0.46, 11, 6, '#73eff7', '#41a6f6', '#5ac0f0'); box(pc, ax, ay, 1.08, 0.5, 1.14, 0.56, 11, 6, '#73eff7', '#41a6f6', '#5ac0f0');
    box(pc, ax, ay, 0.62, 0.3, 0.74, 0.42, 11, 1, '#1a1c2c');
  });
  // Flipchart mit Balkendiagramm, Pfeil und Stifteablage
  makeObj(scene, 'flip', 1, 1, 36, function (pc, ax, ay, P) {
    var h = H(pc, P);
    h.ln(0.45, 0.2, 0, 0.48, 0.3, 32, '#566c86'); h.ln(0.45, 0.8, 0, 0.48, 0.7, 32, '#566c86'); h.ln(0.65, 0.5, 0, 0.5, 0.5, 30, '#333c57');
    h.R(0.48, 0.15, 0.85, 12, 33, '#f4f4f4');
    h.R(0.48, 0.15, 0.85, 32, 34, '#333c57');
    h.R(0.481, 0.25, 0.32, 15, 19, '#41a6f6'); h.R(0.481, 0.38, 0.45, 15, 22, '#38b764'); h.R(0.481, 0.51, 0.58, 15, 25, '#ffcd75'); h.R(0.481, 0.64, 0.71, 15, 29, '#b13e53');
    h.ln(0.482, 0.22, 21, 0.482, 0.75, 31, '#b13e53'); h.dot(0.482, 0.74, 32, '#b13e53'); h.dot(0.482, 0.72, 31, '#b13e53');
    h.R(0.5, 0.15, 0.85, 11, 12, '#566c86');
    h.dot(0.52, 0.3, 12, '#b13e53'); h.dot(0.52, 0.4, 12, '#3b5dc9'); h.dot(0.52, 0.5, 12, '#38b764');
  }, { ins: 0.3 });
  // Fernseher auf Lowboard mit Firmenpraesentation
  makeObj(scene, 'tv', 1, 1, 32, function (pc, ax, ay, P) {
    var h = H(pc, P);
    box(pc, ax, ay, 0.3, 0.1, 0.7, 0.9, 0, 6, '#5c3a28', '#3a2416', '#4a2e1e', '#8a5a3c');
    h.R(0.7, 0.15, 0.48, 1, 5, '#3a2416'); h.R(0.7, 0.52, 0.85, 1, 5, '#3a2416');
    box(pc, ax, ay, 0.46, 0.4, 0.54, 0.6, 6, 3, '#1a1c2c');
    box(pc, ax, ay, 0.5, 0.0, 0.56, 1.0, 9, 21, '#1a1c2c', '#1a1c2c', '#333c57', '#566c86');
    h.R(0.56, 0.06, 0.94, 11, 28, '#29366f');
    h.R(0.561, 0.12, 0.5, 23, 26, '#f4f4f4');
    h.R(0.561, 0.12, 0.25, 13, 17, '#38b764'); h.R(0.561, 0.3, 0.43, 13, 20, '#ffcd75'); h.R(0.561, 0.48, 0.61, 13, 22, '#ef7d57');
    h.ln(0.562, 0.66, 14, 0.562, 0.88, 22, '#73eff7');
  });
  // Film-Sprinter (2x1): Hochdach-Transporter mit Schiebetuer, Fahrerhaus, Motorhaube
  makeObj(scene, 'van', 2, 1, 40, function (pc, ax, ay, P) {
    function q(a, b, c, d, col) { pc.poly([a, b, c, d], col); }
    var W = '#f4f4f4', S1 = '#d6dee6', S2 = '#b4c0cc', DUN = '#1a1c2c', GL = '#29366f', GL2 = '#3b5dc9';
    // Schatten am Boden
    q(P(0.0, 0.05, 0), P(2.0, 0.05, 0), P(2.0, 1.0, 0), P(0.0, 1.0, 0), [20, 22, 34, 120]);
    // Raeder (hinten sichtbar unter der Karosserie)
    function rad(x) { var c = P(x, 0.92, 4); pc.rect(c[0] - 4, c[1] - 4, 8, 8, DUN); pc.rect(c[0] - 3, c[1] - 5, 6, 10, DUN); pc.rect(c[0] - 2, c[1] - 2, 4, 4, '#94b0c2'); pc.px(c[0], c[1], '#566c86'); }
    // Laderaum mit Hochdach
    box(pc, ax, ay, 0.05, 0.1, 1.42, 0.9, 5, 25, W, S1, S2, '#ffffff');
    // Fahrerhaus (hintere Haelfte gleich hoch)
    box(pc, ax, ay, 1.42, 0.1, 1.6, 0.9, 5, 25, W, S1, S2, '#ffffff');
    // schraege Frontscheibe
    q(P(1.6, 0.1, 30), P(1.6, 0.9, 30), P(1.8, 0.9, 17), P(1.8, 0.1, 17), GL);
    q(P(1.6, 0.9, 30), P(1.8, 0.9, 17), P(1.8, 0.9, 5), P(1.6, 0.9, 5), S1); // Seite unter der Scheibe
    pc.line.apply(pc, P(1.62, 0.25, 29).concat(P(1.72, 0.25, 22)).concat(['#73eff7']));
    pc.line.apply(pc, P(1.66, 0.35, 27).concat(P(1.74, 0.35, 21)).concat(['#41a6f6']));
    // Motorhaube
    box(pc, ax, ay, 1.8, 0.12, 1.97, 0.88, 5, 12, W, S1, S2, '#ffffff');
    // Kuehlergrill, Scheinwerfer, Stossstange
    q(P(1.97, 0.32, 8), P(1.97, 0.68, 8), P(1.97, 0.68, 14), P(1.97, 0.32, 14), DUN);
    pc.line.apply(pc, P(1.97, 0.35, 11).concat(P(1.97, 0.65, 11)).concat(['#566c86']));
    var l1 = P(1.97, 0.2, 13), l2 = P(1.97, 0.8, 13);
    pc.rect(l1[0] - 1, l1[1] - 1, 3, 2, '#ffcd75'); pc.rect(l2[0] - 1, l2[1] - 1, 3, 2, '#ffcd75');
    q(P(1.99, 0.1, 4), P(1.99, 0.9, 4), P(1.99, 0.9, 7), P(1.99, 0.1, 7), '#333c57');
    q(P(0.05, 0.92, 4), P(1.99, 0.92, 4), P(1.99, 0.92, 7), P(0.05, 0.92, 7), '#333c57');
    // Seitenfenster Fahrertuer
    q(P(1.44, 0.9, 17), P(1.6, 0.9, 17), P(1.6, 0.9, 27), P(1.44, 0.9, 27), GL);
    pc.line.apply(pc, P(1.46, 0.9, 26).concat(P(1.52, 0.9, 19)).concat(['#41a6f6']));
    // Aussenspiegel
    var sp = P(1.6, 0.97, 20); pc.rect(sp[0] - 1, sp[1] - 2, 3, 4, DUN);
    // Tuerfugen: Fahrertuer und Schiebetuer mit Schiene
    pc.line.apply(pc, P(1.42, 0.9, 6).concat(P(1.42, 0.9, 28)).concat([S2]));
    pc.line.apply(pc, P(1.1, 0.9, 6).concat(P(1.1, 0.9, 28)).concat([S2]));
    pc.line.apply(pc, P(1.38, 0.9, 6).concat(P(1.38, 0.9, 28)).concat([S2]));
    pc.line.apply(pc, P(1.1, 0.9, 27).concat(P(1.38, 0.9, 27)).concat(['#94b0c2']));
    var gr = P(1.14, 0.9, 16); pc.rect(gr[0], gr[1], 2, 1, '#566c86');
    var gr2 = P(1.46, 0.9, 15); pc.rect(gr2[0], gr2[1], 2, 1, '#566c86');
    // Beschriftung und Zierstreifen
    q(P(0.05, 0.9, 9), P(0.98, 0.9, 9), P(0.98, 0.9, 11), P(0.05, 0.9, 11), '#b13e53');
    q(P(0.05, 0.9, 11), P(0.98, 0.9, 11), P(0.98, 0.9, 12), P(0.05, 0.9, 12), '#ef7d57');
    // Schriftzug FILM in schmaler Schrift, schraeg auf der Seitenwand
    var mini = ['XXX.X.X...X...X', 'X...X.X...XX.XX', 'XX..X.X...X.X.X', 'X...X.X...X...X', 'X...X.XXX.X...X'];
    var t0 = P(0.14, 0.9, 25);
    for (var mr = 0; mr < mini.length; mr++) for (var mc = 0; mc < mini[mr].length; mc++) if (mini[mr][mc] === 'X') pc.px(t0[0] + mc, t0[1] + mr + Math.floor(mc / 2), '#b13e53');
    // Radkaesten und Raeder
    rad(0.38); rad(1.55);
    // Dachreling mit Leiter
    pc.line.apply(pc, P(0.15, 0.2, 31).concat(P(1.3, 0.2, 31)).concat(['#566c86']));
    pc.line.apply(pc, P(0.15, 0.8, 31).concat(P(1.3, 0.8, 31)).concat(['#566c86']));
    for (var r = 0.25; r < 1.3; r += 0.2) pc.line.apply(pc, P(r, 0.2, 31).concat(P(r, 0.8, 31)).concat(['#94b0c2']));
    // Rueckleuchte
    var rl = P(0.05, 0.85, 12); pc.rect(rl[0] - 1, rl[1] - 2, 2, 4, '#b13e53');
  });
  // Firmenschild
  makeObj(scene, 'schild', 1, 1, 40, function (pc, ax, ay, P) {
    var h = H(pc, P);
    box(pc, ax, ay, 0.05, 0.3, 0.95, 0.7, 0, 3, '#94b0c2', '#566c86', '#7d93a8');
    box(pc, ax, ay, 0.12, 0.38, 0.88, 0.62, 3, 30, '#333c57', '#1a1c2c', '#29304a', '#566c86');
    h.L(0.18, 0.82, 0.62, 8, 28, '#29366f'); h.L(0.22, 0.78, 0.621, 24, 26, '#ffcd75'); h.L(0.22, 0.6, 0.621, 19, 21, '#94b0c2'); h.L(0.22, 0.7, 0.621, 15, 17, '#94b0c2');
    box(pc, ax, ay, 0.12, 0.38, 0.88, 0.62, 33, 2, '#ffcd75', '#c9a050', '#e0b860');
  });
  // Baum mit Krone in drei Lichtstufen
  makeObj(scene, 'baum', 1, 1, 56, function (pc, ax, ay, P) {
    box(pc, ax, ay, 0.44, 0.44, 0.56, 0.56, 0, 24, '#8a5a3c', '#5c3a28', '#7a4f34');
    var c = P(0.5, 0.5, 36);
    function blob(cx, cy, r, ry) {
      for (var y = -ry; y <= ry; y++) for (var x = -r; x <= r; x++) if ((x * x) / (r * r) + (y * y) / (ry * ry) <= 1) {
        var l = (x + y) / (r + ry);
        pc.px(c[0] + cx + x, c[1] + cy + y, l > 0.25 ? '#22663a' : (l < -0.35 ? '#5ac06e' : '#38b764'));
      }
    }
    blob(-6, 2, 9, 8); blob(6, 2, 9, 8); blob(0, -6, 11, 10); blob(0, 5, 10, 7);
    [[-4, -10], [3, -12], [-8, -3], [6, -4], [-2, 0]].forEach(function (q) { pc.px(c[0] + q[0], c[1] + q[1], '#a7f070'); pc.px(c[0] + q[0] + 1, c[1] + q[1], '#a7f070'); });
  }, { ins: 0.2 });
  // Hecke mit Blattstruktur
  makeObj(scene, 'hecke', 1, 1, 16, function (pc, ax, ay, P) {
    box(pc, ax, ay, 0.0, 0.1, 1.0, 0.6, 0, 12, '#2d8a4a', '#22663a', '#267a40', '#38b764');
    for (var i = 0; i < 26; i++) { var u = (Math.sin(i * 12.9) * 0.5 + 0.5), v = (Math.sin(i * 78.2) * 0.5 + 0.5); var q = P(u, 0.6, 2 + v * 9); pc.px(q[0], q[1], i % 3 ? '#38b764' : '#1d5530'); var t = P(u, 0.1 + v * 0.5, 12); pc.px(t[0], t[1], i % 2 ? '#5ac06e' : '#267a40'); }
  });
  // Parkbank mit Holzlatten und Metallfuessen
  makeObj(scene, 'bank', 1, 1, 16, function (pc, ax, ay, P) {
    box(pc, ax, ay, 0.22, 0.25, 0.3, 0.75, 0, 5, '#333c57'); box(pc, ax, ay, 0.7, 0.25, 0.78, 0.75, 0, 5, '#333c57');
    for (var y = 0.3; y < 0.78; y += 0.16) box(pc, ax, ay, 0.15, y, 0.85, y + 0.11, 5, 1, '#c28a5c', '#8a5a3c', '#a87850');
    box(pc, ax, ay, 0.22, 0.2, 0.3, 0.26, 5, 9, '#333c57'); box(pc, ax, ay, 0.7, 0.2, 0.78, 0.26, 5, 9, '#333c57');
    box(pc, ax, ay, 0.15, 0.2, 0.85, 0.26, 9, 2, '#c28a5c', '#8a5a3c', '#a87850'); box(pc, ax, ay, 0.15, 0.2, 0.85, 0.26, 12, 2, '#c28a5c', '#8a5a3c', '#a87850');
  });

  // --- Filmzeug ---
  // Filmkamera auf Stativ: Body, Objektiv mit Sonnenblende, Sucher, Tally-Licht
  makeObj(scene, 'kamera', 1, 1, 32, function (pc, ax, ay, P) {
    var h = H(pc, P);
    h.ln(0.5, 0.5, 17, 0.2, 0.45, 0, '#566c86'); h.ln(0.5, 0.5, 17, 0.7, 0.25, 0, '#566c86'); h.ln(0.5, 0.5, 17, 0.6, 0.8, 0, '#566c86');
    h.ln(0.5, 0.5, 8, 0.35, 0.47, 6, '#333c57'); h.ln(0.5, 0.5, 8, 0.62, 0.65, 6, '#333c57');
    box(pc, ax, ay, 0.42, 0.42, 0.58, 0.58, 16, 2, '#333c57');
    box(pc, ax, ay, 0.28, 0.36, 0.7, 0.64, 18, 8, '#333c57', '#1a1c2c', '#262b44', '#566c86');
    box(pc, ax, ay, 0.7, 0.42, 0.88, 0.58, 19, 6, '#1a1c2c', '#0d0e18', '#1a1c2c', '#566c86');
    box(pc, ax, ay, 0.88, 0.38, 0.95, 0.62, 18, 8, '#1a1c2c', '#0d0e18', '#1a1c2c');
    h.R(0.951, 0.45, 0.55, 20, 24, '#41a6f6'); h.dot(0.951, 0.47, 23, '#c9f6fb');
    box(pc, ax, ay, 0.3, 0.6, 0.42, 0.7, 24, 4, '#1a1c2c');
    box(pc, ax, ay, 0.45, 0.45, 0.6, 0.55, 26, 2, '#566c86');
    h.L(0.32, 0.4, 0.64, 22, 24, '#b13e53');
    h.R(0.7, 0.4, 0.46, 24, 25, '#b13e53');
    h.L(0.45, 0.62, 0.641, 20, 21, '#94b0c2');
  }, { ins: 0.25 });
  // Scheinwerfer mit Torblenden und Leuchtflaeche
  makeObj(scene, 'lampe', 1, 1, 42, function (pc, ax, ay, P) {
    var h = H(pc, P);
    h.ln(0.5, 0.5, 14, 0.25, 0.5, 0, '#94b0c2'); h.ln(0.5, 0.5, 14, 0.7, 0.3, 0, '#94b0c2'); h.ln(0.5, 0.5, 14, 0.6, 0.75, 0, '#94b0c2');
    box(pc, ax, ay, 0.47, 0.47, 0.53, 0.53, 14, 12, '#b4c0cc', '#7d93a8', '#94b0c2');
    box(pc, ax, ay, 0.35, 0.4, 0.62, 0.6, 26, 10, '#333c57', '#1a1c2c', '#262b44', '#566c86');
    h.R(0.62, 0.4, 0.6, 27, 35, '#ffcd75'); h.R(0.621, 0.44, 0.52, 29, 34, '#fff1b8');
    h.ln(0.66, 0.37, 26, 0.66, 0.37, 36, '#1a1c2c'); h.ln(0.66, 0.63, 26, 0.66, 0.63, 36, '#1a1c2c');
    h.ln(0.62, 0.4, 37, 0.7, 0.4, 39, '#1a1c2c'); h.ln(0.62, 0.6, 37, 0.7, 0.6, 39, '#1a1c2c');
    var g = P(0.66, 0.5, 31);
    for (var y = -8; y <= 8; y++) for (var x = 0; x <= 8; x++) if ((x * x) / 64 + (y * y) / 64 <= 1 && ((x + y) & 1) === 0) pc.blend(g[0] + x + 2, g[1] + y, '#fff1b8', 0.25);
  }, { ins: 0.25 });
  // Regiemonitor mit Sonnenblende
  makeObj(scene, 'monitor', 1, 1, 28, function (pc, ax, ay, P) {
    var h = H(pc, P);
    h.ln(0.5, 0.5, 13, 0.3, 0.5, 0, '#333c57'); h.ln(0.5, 0.5, 13, 0.65, 0.3, 0, '#333c57'); h.ln(0.5, 0.5, 13, 0.6, 0.72, 0, '#333c57');
    box(pc, ax, ay, 0.4, 0.25, 0.52, 0.75, 13, 11, '#1a1c2c', '#0d0e18', '#1a1c2c', '#333c57');
    h.R(0.52, 0.3, 0.7, 15, 22, '#257179'); h.R(0.521, 0.34, 0.5, 17, 20, '#73eff7'); h.R(0.521, 0.55, 0.66, 16, 18, '#38b764');
    h.ln(0.52, 0.25, 24, 0.62, 0.22, 26, '#1a1c2c'); h.ln(0.52, 0.75, 24, 0.62, 0.78, 26, '#1a1c2c'); h.ln(0.62, 0.22, 26, 0.62, 0.78, 26, '#1a1c2c');
  }, { ins: 0.25 });
  // Regiestuhl mit Stoffbespannung und Schriftzug
  makeObj(scene, 'regiestuhl', 1, 1, 24, function (pc, ax, ay, P) {
    var h = H(pc, P);
    h.ln(0.3, 0.3, 0, 0.7, 0.7, 9, '#8a5a3c'); h.ln(0.7, 0.7, 0, 0.3, 0.3, 9, '#8a5a3c');
    h.ln(0.3, 0.7, 0, 0.3, 0.7, 9, '#a87850'); h.ln(0.7, 0.7, 0, 0.7, 0.7, 9, '#a87850');
    box(pc, ax, ay, 0.28, 0.3, 0.72, 0.7, 9, 1, '#1a1c2c');
    box(pc, ax, ay, 0.26, 0.3, 0.3, 0.7, 9, 12, '#8a5a3c', '#5c3a28', '#7a4f34');
    h.R(0.3, 0.32, 0.68, 13, 20, '#1a1c2c');
    h.R(0.301, 0.38, 0.62, 15, 17, '#f4f4f4');
    box(pc, ax, ay, 0.3, 0.26, 0.72, 0.3, 9, 5, '#8a5a3c'); box(pc, ax, ay, 0.3, 0.7, 0.72, 0.74, 9, 5, '#8a5a3c');
  }, { ins: 0.25 });
}

// ---------- Moebel und Requisiten der spaeteren Stufen ----------
function HH(pc, P) {
  return {
    L: function (x0, x1, y, z0, z1, c) { pc.poly([P(x0, y, z0), P(x1, y, z0), P(x1, y, z1), P(x0, y, z1)], c); },
    R: function (x, y0, y1, z0, z1, c) { pc.poly([P(x, y0, z0), P(x, y1, z0), P(x, y1, z1), P(x, y0, z1)], c); },
    T: function (x0, y0, x1, y1, z, c) { pc.poly([P(x0, y0, z), P(x1, y0, z), P(x1, y1, z), P(x0, y1, z)], c); },
    dot: function (x, y, z, c) { var q = P(x, y, z); pc.px(q[0], q[1], c); },
    ln: function (x0, y0, z0, x1, y1, z1, c) { var a = P(x0, y0, z0), b = P(x1, y1, z1); pc.line(a[0], a[1], b[0], b[1], c); },
    // Schild auf der vorderen Flaeche (entlang x): Band z0..z1, Text mittig in Mini-Schrift
    schild: function (x0, x1, y, z0, z1, bg, fg, txt) {
      pc.poly([P(x0, y, z0), P(x1, y, z0), P(x1, y, z1), P(x0, y, z1)], bg);
      var w = DS.miniBreite(txt), xs = x0 + ((x1 - x0) * 16 - w) / 2 / 16, zs = Math.round((z0 + z1) / 2 + 3), q = P(xs, y + 0.001, zs);
      pc.textMini(txt, Math.round(q[0]), q[1], fg, 0.5);
    },
    kreis: function (x, y, z, r, c, ry) { var q = P(x, y, z); ry = ry || r; for (var j = -ry; j <= ry; j++) for (var i = -r; i <= r; i++) if ((i * i) / (r * r) + (j * j) / (ry * ry) <= 1) pc.px(q[0] + i, q[1] + j, c); }
  };
}
var BUNT = ['#b13e53', '#ffcd75', '#38b764', '#41a6f6', '#ef7d57', '#f4f4f4', '#a7f070', '#5d275d'];
function makeMotivMoebel(scene) {
  // --- Supermarkt ---
  makeObj(scene, 'regal', 1, 1, 34, function (pc, ax, ay, P) {
    var h = HH(pc, P);
    box(pc, ax, ay, 0.1, 0.25, 0.9, 0.75, 0, 32, '#94b0c2', '#566c86', '#7d93a8', '#d6dee6');
    for (var f = 0; f < 4; f++) {
      var z = 3 + f * 7;
      h.L(0.12, 0.88, 0.75, z, z + 1, '#333c57');
      for (var i = 0; i < 6; i++) { var c = BUNT[(i * 3 + f * 5) % BUNT.length], x = 0.16 + i * 0.12; h.L(x, x + 0.09, 0.751, z + 1, z + 5 + (i % 2), c); h.dot(x + 0.03, 0.752, z + 4, '#f4f4f4'); }
    }
    h.L(0.1, 0.9, 0.75, 29, 32, '#38b764');
  });
  makeObj(scene, 'kuehl', 1, 1, 36, function (pc, ax, ay, P) {
    var h = HH(pc, P);
    box(pc, ax, ay, 0.1, 0.2, 0.9, 0.8, 0, 33, '#e6e9ec', '#94b0c2', '#b4c0cc', '#ffffff');
    h.L(0.15, 0.48, 0.8, 3, 29, '#29366f'); h.L(0.52, 0.85, 0.8, 3, 29, '#29366f');
    for (var f = 0; f < 4; f++) for (var i = 0; i < 5; i++) { var x = 0.18 + i * 0.13; if (x > 0.45 && x < 0.52) continue; h.L(x, x + 0.06, 0.801, 5 + f * 6, 9 + f * 6, BUNT[(i + f * 2) % 4 + 1]); }
    h.ln(0.2, 0.802, 28, 0.3, 0.802, 18, '#c9f6fb'); h.ln(0.58, 0.802, 28, 0.66, 0.802, 20, '#c9f6fb');
    h.L(0.1, 0.9, 0.8, 30, 33, '#41a6f6');
  });
  makeObj(scene, 'wagen', 1, 1, 18, function (pc, ax, ay, P) {
    var h = HH(pc, P);
    [[0.25, 0.3], [0.75, 0.3], [0.25, 0.7], [0.75, 0.7]].forEach(function (r) { h.dot(r[0], r[1], 0, '#1a1c2c'); h.dot(r[0], r[1], 1, '#566c86'); });
    h.ln(0.25, 0.3, 2, 0.75, 0.3, 2, '#94b0c2'); h.ln(0.25, 0.7, 2, 0.75, 0.7, 2, '#94b0c2');
    for (var x = 0.2; x <= 0.8; x += 0.12) { h.ln(x, 0.25, 6, x, 0.25, 14, '#b4c0cc'); h.ln(x, 0.75, 6, x, 0.75, 14, '#d6dee6'); }
    for (var y = 0.25; y <= 0.75; y += 0.12) h.ln(0.8, y, 6, 0.8, y, 14, '#d6dee6');
    h.ln(0.2, 0.75, 14, 0.8, 0.75, 14, '#f4f4f4'); h.ln(0.8, 0.25, 14, 0.8, 0.75, 14, '#f4f4f4'); h.ln(0.2, 0.25, 14, 0.8, 0.25, 14, '#b4c0cc');
    h.ln(0.1, 0.25, 15, 0.1, 0.75, 15, '#b13e53'); h.ln(0.1, 0.25, 14, 0.2, 0.25, 14, '#94b0c2'); h.ln(0.1, 0.75, 14, 0.2, 0.75, 14, '#94b0c2');
    h.kreis(0.5, 0.5, 9, 2, '#ffcd75'); h.kreis(0.62, 0.42, 9, 1, '#38b764');
  }, { ins: 0.2 });
  makeObj(scene, 'obst', 1, 1, 20, function (pc, ax, ay, P) {
    var h = HH(pc, P);
    box(pc, ax, ay, 0.15, 0.15, 0.85, 0.85, 0, 8, '#a87850', '#7a4f34', '#8a5a3c', '#c28a5c');
    [[0.3, 0.3, '#b13e53'], [0.55, 0.3, '#ffcd75'], [0.3, 0.6, '#38b764'], [0.6, 0.6, '#ef7d57']].forEach(function (o) {
      for (var i = 0; i < 6; i++) h.kreis(o[0] + (i % 3) * 0.07, o[1] + Math.floor(i / 3) * 0.08, 9 + (i % 2), 1, o[2]);
    });
    h.L(0.3, 0.6, 0.85, 3, 6, '#f4f4f4'); h.dot(0.4, 0.851, 5, '#b13e53'); h.dot(0.45, 0.851, 5, '#b13e53');
  });
  makeObj(scene, 'obststand', 2, 1, 26, function (pc, ax, ay, P) {
    var h = HH(pc, P);
    box(pc, ax, ay, 0.1, 0.2, 1.9, 0.85, 0, 10, '#8a5a3c', '#5c3a28', '#7a4f34');
    var reihen = ['#ffcd75', '#38b764', '#b13e53', '#ef7d57', '#a7f070', '#5d275d'];
    for (var i = 0; i < 6; i++) { var x0 = 0.15 + i * 0.29; box(pc, ax, ay, x0, 0.25, x0 + 0.26, 0.8, 10, 2, '#c28a5c', '#8a5a3c', '#a87850');
      for (var j = 0; j < 4; j++) h.kreis(x0 + 0.07 + (j % 2) * 0.1, 0.38 + Math.floor(j / 2) * 0.22, 13, 2, reihen[i], 1); }
    h.ln(0.15, 0.25, 10, 0.15, 0.25, 24, '#566c86'); h.ln(1.85, 0.25, 10, 1.85, 0.25, 24, '#566c86');
    for (var k = 0; k < 6; k++) h.L(0.12 + k * 0.3, 0.27 + k * 0.3, 0.3, 22, 25, k % 2 ? '#f4f4f4' : '#38b764');
  });
  makeObj(scene, 'aufsteller', 1, 1, 30, function (pc, ax, ay, P) {
    var h = HH(pc, P);
    box(pc, ax, ay, 0.35, 0.35, 0.65, 0.65, 0, 2, '#333c57');
    box(pc, ax, ay, 0.45, 0.2, 0.52, 0.8, 2, 24, '#b13e53', '#8a2e40', '#b13e53');
    h.R(0.52, 0.25, 0.75, 8, 24, '#ffcd75'); h.R(0.521, 0.3, 0.7, 16, 22, '#b13e53');
    var q = P(0.521, 0.4, 13); pc.text('%', q[0], q[1] - 4, '#b13e53', 0.5);
  });
  makeObj(scene, 'kasse', 2, 1, 22, function (pc, ax, ay, P) {
    var h = HH(pc, P);
    box(pc, ax, ay, 0.1, 0.3, 1.9, 0.75, 0, 11, '#94b0c2', '#566c86', '#7d93a8');
    box(pc, ax, ay, 0.15, 0.35, 1.3, 0.7, 11, 1, '#1a1c2c');
    for (var x = 0.25; x < 1.3; x += 0.2) h.ln(x, 0.36, 12, x, 0.69, 12, '#333c57');
    box(pc, ax, ay, 0.4, 0.4, 0.55, 0.6, 12, 3, '#ffcd75'); box(pc, ax, ay, 0.8, 0.42, 0.9, 0.6, 12, 5, '#b13e53');
    box(pc, ax, ay, 1.4, 0.35, 1.85, 0.7, 11, 3, '#e6e9ec', '#94b0c2', '#b4c0cc');
    box(pc, ax, ay, 1.55, 0.45, 1.7, 0.6, 14, 7, '#1a1c2c'); h.R(1.7, 0.47, 0.58, 16, 20, '#38b764');
    box(pc, ax, ay, 1.65, 0.75, 1.75, 0.85, 0, 18, '#333c57'); box(pc, ax, ay, 1.55, 0.75, 1.85, 0.85, 18, 3, '#41a6f6');
  });
  makeObj(scene, 'palette', 1, 1, 24, function (pc, ax, ay, P) {
    var h = HH(pc, P);
    box(pc, ax, ay, 0.1, 0.1, 0.9, 0.9, 0, 3, '#c28a5c', '#8a5a3c', '#a87850');
    box(pc, ax, ay, 0.15, 0.15, 0.85, 0.85, 3, 9, '#c9a050', '#8a5a3c', '#a87850', '#e0b860');
    box(pc, ax, ay, 0.2, 0.2, 0.6, 0.6, 12, 8, '#c9a050', '#8a5a3c', '#a87850', '#e0b860');
    h.L(0.25, 0.75, 0.85, 6, 7, '#b13e53'); h.R(0.85, 0.3, 0.7, 6, 7, '#b13e53');
    h.dot(0.4, 0.6, 16, '#1a1c2c'); h.dot(0.45, 0.6, 16, '#1a1c2c');
  });
  makeObj(scene, 'kiste', 1, 1, 18, function (pc, ax, ay, P) {
    var h = HH(pc, P);
    box(pc, ax, ay, 0.2, 0.2, 0.8, 0.8, 0, 14, '#333c57', '#1a1c2c', '#262b44', '#566c86');
    h.L(0.2, 0.8, 0.8, 1, 2, '#94b0c2'); h.L(0.2, 0.8, 0.8, 12, 13, '#94b0c2'); h.R(0.8, 0.2, 0.8, 1, 2, '#94b0c2'); h.R(0.8, 0.2, 0.8, 12, 13, '#94b0c2');
    h.L(0.4, 0.6, 0.801, 6, 8, '#ffcd75'); h.R(0.801, 0.4, 0.6, 7, 8, '#94b0c2');
  });
  // --- Club ---
  makeObj(scene, 'buehne', 2, 1, 30, function (pc, ax, ay, P) {
    var h = HH(pc, P);
    box(pc, ax, ay, 0.0, 0.0, 2.0, 1.0, 0, 5, '#1a1c2c', '#0d0e18', '#262b44', '#566c86');
    h.L(0.0, 2.0, 1.0, 1, 3, '#333c57');
    // Schlagzeug
    h.kreis(0.6, 0.45, 10, 4, '#b13e53', 3); h.kreis(0.6, 0.45, 11, 3, '#f4f4f4', 2);
    h.kreis(0.35, 0.65, 8, 2, '#d6dee6', 1); h.kreis(0.85, 0.65, 8, 2, '#d6dee6', 1);
    h.ln(0.3, 0.3, 6, 0.3, 0.3, 18, '#94b0c2'); h.kreis(0.3, 0.3, 18, 3, '#ffcd75', 1);
    h.ln(0.95, 0.3, 6, 0.95, 0.3, 16, '#94b0c2'); h.kreis(0.95, 0.3, 16, 3, '#ffcd75', 1);
    // Verstaerker
    box(pc, ax, ay, 1.3, 0.2, 1.8, 0.55, 5, 14, '#1a1c2c', '#0d0e18', '#262b44');
    h.L(1.33, 1.77, 0.55, 7, 17, '#333c57'); h.L(1.4, 1.7, 0.551, 16, 17, '#ffcd75');
    h.ln(1.2, 0.8, 5, 1.2, 0.8, 22, '#94b0c2'); h.dot(1.2, 0.8, 23, '#1a1c2c'); h.dot(1.2, 0.8, 24, '#566c86');
  });
  makeObj(scene, 'box', 1, 1, 30, function (pc, ax, ay, P) {
    var h = HH(pc, P);
    box(pc, ax, ay, 0.2, 0.25, 0.8, 0.75, 0, 26, '#1a1c2c', '#0d0e18', '#262b44', '#333c57');
    h.kreis(0.5, 0.751, 8, 4, '#333c57'); h.kreis(0.5, 0.752, 8, 2, '#566c86');
    h.kreis(0.5, 0.751, 19, 3, '#333c57'); h.kreis(0.5, 0.752, 19, 1, '#566c86');
    h.L(0.25, 0.75, 0.751, 24, 25, '#94b0c2');
  });
  makeObj(scene, 'mikro', 1, 1, 26, function (pc, ax, ay, P) {
    var h = HH(pc, P);
    h.ln(0.5, 0.5, 0, 0.3, 0.5, 0, '#566c86'); h.ln(0.5, 0.5, 0, 0.7, 0.4, 0, '#566c86'); h.ln(0.5, 0.5, 0, 0.55, 0.7, 0, '#566c86');
    h.ln(0.5, 0.5, 0, 0.5, 0.5, 20, '#94b0c2'); h.ln(0.5, 0.5, 20, 0.62, 0.5, 23, '#94b0c2');
    h.kreis(0.64, 0.5, 24, 1, '#1a1c2c', 2); h.dot(0.64, 0.5, 25, '#94b0c2');
  }, { ins: 0.3 });
  makeObj(scene, 'lichtturm', 1, 1, 40, function (pc, ax, ay, P) {
    var h = HH(pc, P);
    box(pc, ax, ay, 0.4, 0.4, 0.6, 0.6, 0, 3, '#333c57');
    h.ln(0.45, 0.45, 3, 0.45, 0.45, 34, '#94b0c2'); h.ln(0.55, 0.55, 3, 0.55, 0.55, 34, '#94b0c2');
    for (var z = 6; z < 34; z += 5) h.ln(0.45, 0.45, z, 0.55, 0.55, z + 4, '#566c86');
    box(pc, ax, ay, 0.3, 0.35, 0.7, 0.65, 34, 4, '#1a1c2c');
    [[0.38, '#b13e53'], [0.5, '#41a6f6'], [0.62, '#a7f070']].forEach(function (l) { h.R(0.7, l[0] - 0.04, l[0] + 0.04, 35, 37, l[1]); });
  }, { ins: 0.3 });
  makeObj(scene, 'bar', 2, 1, 32, function (pc, ax, ay, P) {
    var h = HH(pc, P);
    box(pc, ax, ay, 0.05, 0.2, 1.95, 0.85, 0, 14, '#5c3a28', '#3a2416', '#4a2e1e', '#8a5a3c');
    h.L(0.05, 1.95, 0.85, 3, 4, '#ffcd75');
    box(pc, ax, ay, 0.0, 0.15, 2.0, 0.9, 14, 2, '#1a1c2c', '#0d0e18', '#262b44', '#566c86');
    for (var i = 0; i < 9; i++) { var x = 0.15 + i * 0.2; box(pc, ax, ay, x, 0.25, x + 0.07, 0.32, 16, 6 + (i % 3) * 2, BUNT[i % BUNT.length], shade(BUNT[i % BUNT.length], 0.7), shade(BUNT[i % BUNT.length], 0.85)); }
    box(pc, ax, ay, 0.6, 0.6, 0.68, 0.68, 16, 4, '#c9f6fb'); box(pc, ax, ay, 1.3, 0.55, 1.38, 0.63, 16, 4, '#ffcd75');
  });
  makeObj(scene, 'neon', 1, 1, 34, function (pc, ax, ay, P) {
    var h = HH(pc, P);
    box(pc, ax, ay, 0.45, 0.45, 0.55, 0.55, 0, 16, '#333c57');
    h.R(0.55, 0.1, 0.9, 16, 30, '#1a1c2c');
    h.ln(0.56, 0.2, 18, 0.56, 0.4, 28, '#ef7d57'); h.ln(0.56, 0.4, 28, 0.56, 0.6, 18, '#ef7d57'); h.ln(0.56, 0.6, 18, 0.56, 0.8, 28, '#73eff7');
    var g = P(0.56, 0.5, 23); for (var y = -9; y <= 9; y++) for (var x = 1; x <= 8; x++) if (((x + y) & 1) === 0 && x * x + y * y < 80) pc.blend(g[0] + x, g[1] + y, '#ef7d57', 0.2);
  }, { ins: 0.3 });
  makeObj(scene, 'discokugel', 1, 1, 40, function (pc, ax, ay, P) {
    var h = HH(pc, P);
    h.ln(0.5, 0.5, 0, 0.5, 0.5, 28, '#566c86'); box(pc, ax, ay, 0.4, 0.4, 0.6, 0.6, 0, 2, '#333c57');
    var c = P(0.5, 0.5, 33);
    for (var j = -5; j <= 5; j++) for (var i = -5; i <= 5; i++) if (i * i + j * j <= 25) pc.px(c[0] + i, c[1] + j, ((i + 10) % 2 + (j + 10) % 2) === 1 ? '#d6dee6' : (i + j < 0 ? '#ffffff' : '#94b0c2'));
    [[-9, -2], [8, 3], [-6, 7], [5, -8]].forEach(function (o) { pc.px(c[0] + o[0], c[1] + o[1], '#fff1b8'); });
  }, { ins: 0.35 });
  makeObj(scene, 'spiegel', 1, 1, 30, function (pc, ax, ay, P) {
    var h = HH(pc, P);
    box(pc, ax, ay, 0.15, 0.2, 0.75, 0.8, 0, 12, '#f4f4f4', '#cfd6dd', '#e6e9ec');
    box(pc, ax, ay, 0.15, 0.2, 0.25, 0.8, 12, 16, '#333c57');
    h.R(0.25, 0.25, 0.75, 14, 26, '#c9f6fb'); h.ln(0.251, 0.35, 24, 0.251, 0.45, 16, '#ffffff');
    for (var y = 0.28; y <= 0.75; y += 0.12) { h.dot(0.26, y, 27, '#ffcd75'); h.dot(0.26, y, 13, '#ffcd75'); }
    box(pc, ax, ay, 0.45, 0.35, 0.52, 0.42, 12, 3, '#b13e53'); box(pc, ax, ay, 0.55, 0.6, 0.65, 0.68, 12, 2, '#5d275d');
  });
  makeObj(scene, 'tonne', 1, 1, 22, function (pc, ax, ay, P) {
    var h = HH(pc, P);
    box(pc, ax, ay, 0.25, 0.25, 0.75, 0.75, 0, 16, '#38b764', '#22663a', '#2d8a4a', '#5ac06e');
    box(pc, ax, ay, 0.22, 0.22, 0.78, 0.78, 16, 2, '#2d8a4a', '#1d5530', '#22663a');
    h.L(0.3, 0.7, 0.75, 6, 7, '#22663a'); h.dot(0.5, 0.751, 11, '#f4f4f4');
  });
  // --- Bauernhof ---
  makeObj(scene, 'kuh', 2, 1, 26, function (pc, ax, ay, P) {
    var h = HH(pc, P);
    [[0.5, 0.35], [0.5, 0.65], [1.4, 0.35], [1.4, 0.65]].forEach(function (b) { box(pc, ax, ay, b[0], b[1], b[0] + 0.08, b[1] + 0.08, 0, 9, '#f4f4f4', '#cfd6dd', '#e6e9ec'); });
    box(pc, ax, ay, 0.4, 0.3, 1.55, 0.75, 9, 10, '#f4f4f4', '#cfd6dd', '#e6e9ec', '#ffffff');
    h.L(0.6, 0.85, 0.75, 11, 17, '#1a1c2c'); h.L(1.1, 1.3, 0.75, 9, 15, '#1a1c2c'); h.T(0.7, 0.4, 1.0, 0.6, 19, '#1a1c2c'); h.R(1.55, 0.35, 0.5, 12, 17, '#1a1c2c');
    box(pc, ax, ay, 1.55, 0.38, 1.85, 0.68, 12, 9, '#f4f4f4', '#cfd6dd', '#e6e9ec');
    box(pc, ax, ay, 1.85, 0.42, 1.95, 0.64, 12, 5, '#f2b8a0', '#c98e7a', '#e0a08a');
    h.dot(1.86, 0.45, 18, '#1a1c2c'); h.dot(1.86, 0.6, 18, '#1a1c2c');
    h.ln(1.7, 0.38, 21, 1.7, 0.3, 24, '#e6dcc8'); h.ln(1.7, 0.68, 21, 1.7, 0.76, 24, '#e6dcc8');
    h.ln(0.4, 0.55, 16, 0.32, 0.55, 8, '#94b0c2'); h.kreis(1.15, 0.6, 7, 2, '#f2b8a0', 1);
  });
  makeObj(scene, 'heu', 1, 1, 18, function (pc, ax, ay, P) {
    var h = HH(pc, P);
    box(pc, ax, ay, 0.1, 0.2, 0.9, 0.8, 0, 13, '#e0b860', '#b8913f', '#c9a050', '#ffcd75');
    for (var i = 0; i < 20; i++) { var u = Math.sin(i * 7.7) * 0.5 + 0.5, v = Math.sin(i * 3.3) * 0.5 + 0.5; h.dot(0.1 + u * 0.8, 0.8, 1 + v * 11, '#ffcd75'); h.dot(0.9, 0.2 + u * 0.6, 1 + v * 11, '#8a6a2c'); }
    h.L(0.1, 0.9, 0.8, 4, 5, '#8a5a3c'); h.L(0.1, 0.9, 0.8, 9, 10, '#8a5a3c');
  });
  makeObj(scene, 'trog', 1, 1, 12, function (pc, ax, ay, P) {
    box(pc, ax, ay, 0.1, 0.3, 0.9, 0.7, 0, 7, '#8a5a3c', '#5c3a28', '#7a4f34', '#a87850');
    box(pc, ax, ay, 0.15, 0.35, 0.85, 0.65, 7, 0, '#41a6f6');
  });
  makeObj(scene, 'stand', 2, 1, 30, function (pc, ax, ay, P) {
    var h = HH(pc, P);
    box(pc, ax, ay, 0.1, 0.25, 1.9, 0.8, 0, 11, '#a87850', '#7a4f34', '#8a5a3c', '#c28a5c');
    var w = ['#ef7d57', '#38b764', '#ffcd75', '#b13e53', '#f4f4f4'];
    for (var i = 0; i < 5; i++) { var x0 = 0.15 + i * 0.35; for (var j = 0; j < 3; j++) h.kreis(x0 + 0.08 + j * 0.08, 0.5, 13, 2, w[i], 1); }
    box(pc, ax, ay, 1.55, 0.3, 1.75, 0.45, 11, 6, '#f4f4f4');
    h.ln(0.12, 0.27, 11, 0.12, 0.27, 27, '#5c3a28'); h.ln(1.88, 0.27, 11, 1.88, 0.27, 27, '#5c3a28');
    for (var k = 0; k < 6; k++) h.L(0.1 + k * 0.3, 0.4 + k * 0.3, 0.3, 25, 29, k % 2 ? '#f4f4f4' : '#b13e53');
  });
  makeObj(scene, 'kanne', 1, 1, 18, function (pc, ax, ay, P) {
    var h = HH(pc, P);
    box(pc, ax, ay, 0.3, 0.3, 0.6, 0.6, 0, 11, '#b4c0cc', '#7d93a8', '#94b0c2', '#d6dee6');
    box(pc, ax, ay, 0.38, 0.38, 0.52, 0.52, 11, 4, '#94b0c2'); box(pc, ax, ay, 0.35, 0.35, 0.55, 0.55, 15, 1, '#566c86');
    h.L(0.3, 0.6, 0.6, 6, 7, '#7d93a8');
  }, { ins: 0.25 });
  makeObj(scene, 'herd', 2, 1, 26, function (pc, ax, ay, P) {
    var h = HH(pc, P);
    box(pc, ax, ay, 0.05, 0.2, 1.95, 0.85, 0, 13, '#f4f4f4', '#cfd6dd', '#e6e9ec');
    for (var x = 0.15; x < 1.9; x += 0.45) { h.L(x, x + 0.38, 0.85, 2, 11, '#e6dcc8'); h.dot(x + 0.19, 0.851, 8, '#566c86'); }
    box(pc, ax, ay, 0.05, 0.2, 1.95, 0.85, 13, 1, '#8a5a3c', '#5c3a28', '#7a4f34', '#a87850');
    box(pc, ax, ay, 0.2, 0.3, 0.9, 0.75, 14, 1, '#333c57'); h.kreis(0.4, 0.5, 15, 2, '#566c86', 1); h.kreis(0.7, 0.5, 15, 2, '#b13e53', 1);
    box(pc, ax, ay, 0.6, 0.42, 0.8, 0.62, 15, 4, '#566c86', '#333c57', '#475a73');
    box(pc, ax, ay, 1.2, 0.35, 1.5, 0.65, 14, 2, '#f4f4f4'); h.kreis(1.35, 0.5, 17, 2, '#e0aa78', 1);
    box(pc, ax, ay, 1.65, 0.4, 1.8, 0.55, 14, 5, '#b13e53', '#8a2e40', '#9c3548');
  });
  makeObj(scene, 'traktor', 2, 1, 32, function (pc, ax, ay, P) {
    var h = HH(pc, P);
    function rad(x, y, r) { h.kreis(x, y, r, r, '#1a1c2c'); h.kreis(x, y, r, Math.max(1, r - 3), '#ffcd75'); h.dot(x, y, r, '#566c86'); }
    box(pc, ax, ay, 0.3, 0.3, 1.5, 0.7, 6, 10, '#38b764', '#22663a', '#2d8a4a', '#5ac06e');
    box(pc, ax, ay, 1.2, 0.35, 1.8, 0.65, 6, 7, '#38b764', '#22663a', '#2d8a4a');
    h.R(1.8, 0.4, 0.6, 8, 12, '#333c57');
    box(pc, ax, ay, 0.4, 0.3, 0.95, 0.7, 16, 12, '#29366f', '#1d2350', '#24305f');
    h.L(0.45, 0.9, 0.7, 18, 26, '#73eff7'); h.R(0.95, 0.35, 0.65, 18, 26, '#41a6f6');
    box(pc, ax, ay, 0.35, 0.25, 1.0, 0.75, 28, 2, '#38b764');
    h.ln(1.3, 0.45, 13, 1.3, 0.45, 24, '#333c57');
    rad(0.55, 0.85, 7); rad(1.6, 0.8, 4);
  });
  makeObj(scene, 'werkbank', 1, 1, 24, function (pc, ax, ay, P) {
    var h = HH(pc, P);
    box(pc, ax, ay, 0.1, 0.2, 0.2, 0.8, 0, 11, '#5c3a28'); box(pc, ax, ay, 0.8, 0.2, 0.9, 0.8, 0, 11, '#5c3a28');
    box(pc, ax, ay, 0.05, 0.15, 0.95, 0.85, 11, 2, '#a87850', '#7a4f34', '#8a5a3c', '#c28a5c');
    h.R(0.15, 0.15, 0.85, 13, 22, '#566c86');
    [[0.3, '#94b0c2'], [0.45, '#b13e53'], [0.6, '#94b0c2'], [0.75, '#ffcd75']].forEach(function (w) { h.ln(0.16, w[0], 20, 0.16, w[0], 15, w[1]); });
    box(pc, ax, ay, 0.45, 0.4, 0.7, 0.6, 13, 4, '#b13e53', '#8a2e40', '#9c3548');
  });
  makeObj(scene, 'zaun', 1, 1, 14, function (pc, ax, ay, P) {
    var h = HH(pc, P);
    for (var x = 0.1; x <= 0.95; x += 0.28) box(pc, ax, ay, x, 0.45, x + 0.06, 0.55, 0, 12, '#a87850', '#7a4f34', '#8a5a3c');
    h.L(0.0, 1.0, 0.55, 8, 9, '#c28a5c'); h.L(0.0, 1.0, 0.55, 4, 5, '#c28a5c');
  }, { schatten: false });
  // --- Studio / Serie ---
  makeObj(scene, 'pinnwand', 1, 1, 30, function (pc, ax, ay, P) {
    var h = HH(pc, P);
    h.ln(0.4, 0.2, 0, 0.45, 0.25, 26, '#566c86'); h.ln(0.4, 0.8, 0, 0.45, 0.75, 26, '#566c86');
    h.R(0.45, 0.15, 0.85, 10, 28, '#c28a5c');
    [[0.22, 22, '#f4f4f4'], [0.45, 24, '#ffcd75'], [0.65, 20, '#f4f4f4'], [0.3, 14, '#f4f4f4'], [0.6, 13, '#f2b8a0']].forEach(function (z) { h.R(0.451, z[0], z[0] + 0.12, z[1] - 4, z[1], z[2]); });
    h.ln(0.452, 0.28, 20, 0.452, 0.52, 22, '#b13e53'); h.ln(0.452, 0.52, 22, 0.452, 0.7, 18, '#b13e53'); h.ln(0.452, 0.36, 12, 0.452, 0.66, 11, '#b13e53');
  }, { ins: 0.3 });
  makeObj(scene, 'verhoer', 2, 1, 32, function (pc, ax, ay, P) {
    var h = HH(pc, P);
    box(pc, ax, ay, 0.4, 0.3, 0.48, 0.7, 0, 10, '#333c57'); box(pc, ax, ay, 1.5, 0.3, 1.58, 0.7, 0, 10, '#333c57');
    box(pc, ax, ay, 0.3, 0.2, 1.7, 0.8, 10, 2, '#7d838d', '#566c86', '#6b7a8f', '#94b0c2');
    box(pc, ax, ay, 0.6, 0.4, 0.85, 0.6, 12, 1, '#f4f4f4'); box(pc, ax, ay, 1.2, 0.45, 1.3, 0.55, 12, 4, '#f4f4f4');
    h.ln(1.0, 0.5, 30, 1.0, 0.5, 22, '#1a1c2c'); box(pc, ax, ay, 0.9, 0.4, 1.1, 0.6, 19, 3, '#333c57');
    var c = P(1.0, 0.5, 17); for (var y = 0; y < 12; y++) for (var x = -y; x <= y; x++) if (((x + y) & 1) === 0) pc.blend(c[0] + x, c[1] + y - 2, '#fff1b8', 0.18);
  });
  makeObj(scene, 'kulisse', 1, 1, 38, function (pc, ax, ay, P) {
    var h = HH(pc, P);
    box(pc, ax, ay, 0.4, 0.1, 0.5, 0.9, 0, 34, '#d9cbb5', '#a69e92', '#c8bba5');
    h.R(0.5, 0.25, 0.75, 14, 28, '#41a6f6'); h.R(0.501, 0.48, 0.52, 14, 28, '#f4f4f4'); h.R(0.501, 0.25, 0.75, 20, 21, '#f4f4f4');
    h.ln(0.38, 0.9, 0, 0.2, 0.9, 20, '#8a5a3c'); h.ln(0.38, 0.1, 0, 0.2, 0.1, 20, '#8a5a3c');
  }, { ins: 0.3 });
  makeObj(scene, 'kleider', 1, 1, 30, function (pc, ax, ay, P) {
    var h = HH(pc, P);
    h.ln(0.5, 0.15, 0, 0.5, 0.15, 26, '#94b0c2'); h.ln(0.5, 0.85, 0, 0.5, 0.85, 26, '#94b0c2'); h.ln(0.5, 0.15, 26, 0.5, 0.85, 26, '#d6dee6');
    var f = ['#b13e53', '#29366f', '#ffcd75', '#38b764', '#5d275d'];
    for (var i = 0; i < 5; i++) { var y = 0.22 + i * 0.13; h.R(0.5, y, y + 0.1, 10, 25, f[i]); h.R(0.501, y, y + 0.02, 10, 25, shade(f[i], 0.7)); }
  }, { ins: 0.3 });
  makeObj(scene, 'absperr', 1, 1, 18, function (pc, ax, ay, P) {
    var h = HH(pc, P);
    box(pc, ax, ay, 0.1, 0.45, 0.2, 0.55, 0, 13, '#ef7d57', '#b05a3c', '#d06a48'); box(pc, ax, ay, 0.8, 0.45, 0.9, 0.55, 0, 13, '#ef7d57', '#b05a3c', '#d06a48');
    for (var x = 0.15; x < 0.85; x += 0.1) h.L(x, x + 0.05, 0.55, 10, 12, (Math.round(x * 10) % 2) ? '#ffcd75' : '#1a1c2c');
  }, { schatten: false });
  makeObj(scene, 'polizei', 2, 1, 26, function (pc, ax, ay, P) {
    var h = HH(pc, P);
    function rad(x) { h.kreis(x, 0.9, 3, 3, '#1a1c2c'); h.kreis(x, 0.9, 3, 1, '#94b0c2'); }
    box(pc, ax, ay, 0.1, 0.15, 1.9, 0.85, 3, 8, '#f4f4f4', '#cfd6dd', '#e6e9ec');

    box(pc, ax, ay, 0.55, 0.2, 1.4, 0.8, 11, 7, '#f4f4f4', '#cfd6dd', '#e6e9ec');
    h.L(0.6, 0.95, 0.8, 12, 17, '#29366f'); h.L(1.0, 1.35, 0.8, 12, 17, '#29366f'); h.R(1.4, 0.25, 0.75, 12, 17, '#29366f');
    box(pc, ax, ay, 0.85, 0.35, 1.05, 0.65, 18, 3, '#41a6f6', '#29366f', '#3b5dc9');
    rad(0.45); rad(1.55);
    h.schild(0.1, 1.9, 0.85, 5, 12, '#3b5dc9', '#f4f4f4', 'POLIZEI');
  });
  // --- Kino-Gelaende ---
  makeObj(scene, 'konsole', 2, 1, 26, function (pc, ax, ay, P) {
    var h = HH(pc, P);
    box(pc, ax, ay, 0.1, 0.3, 1.9, 0.8, 0, 12, '#566c86', '#333c57', '#475a73', '#94b0c2');
    h.T(0.15, 0.35, 1.85, 0.75, 12.1, '#1a1c2c');
    for (var i = 0; i < 14; i++) { var u = 0.2 + (i % 7) * 0.24, v = 0.42 + Math.floor(i / 7) * 0.2; h.dot(u, v, 13, BUNT[i % 4 === 0 ? 0 : (i % 3) + 1]); }
    box(pc, ax, ay, 0.7, 0.32, 1.3, 0.36, 12, 12, '#1a1c2c'); h.L(0.75, 1.25, 0.36, 14, 23, '#73eff7');
    h.L(0.8, 1.2, 0.361, 18, 19, '#29366f'); h.dot(1.0, 0.362, 21, '#f4f4f4');
  });
  makeObj(scene, 'kapsel', 1, 1, 34, function (pc, ax, ay, P) {
    var h = HH(pc, P);
    box(pc, ax, ay, 0.2, 0.2, 0.8, 0.8, 0, 30, '#94b0c2', '#566c86', '#7d93a8', '#d6dee6');
    h.L(0.3, 0.7, 0.8, 6, 26, '#29366f'); h.L(0.35, 0.65, 0.801, 8, 24, '#73eff7'); h.L(0.36, 0.5, 0.802, 18, 23, '#c9f6fb');
    h.R(0.8, 0.35, 0.65, 26, 28, '#b13e53'); h.R(0.8, 0.35, 0.45, 4, 6, '#a7f070');
  });
  makeObj(scene, 'fass', 1, 1, 18, function (pc, ax, ay, P) {
    var h = HH(pc, P);
    box(pc, ax, ay, 0.28, 0.28, 0.72, 0.72, 0, 14, '#8a5a3c', '#5c3a28', '#7a4f34', '#a87850');
    h.L(0.28, 0.72, 0.72, 3, 4, '#333c57'); h.L(0.28, 0.72, 0.72, 10, 11, '#333c57'); h.R(0.72, 0.28, 0.72, 3, 4, '#333c57'); h.R(0.72, 0.28, 0.72, 10, 11, '#333c57');
  });
  makeObj(scene, 'kaktus', 1, 1, 28, function (pc, ax, ay, P) {
    var h = HH(pc, P);
    box(pc, ax, ay, 0.45, 0.45, 0.58, 0.58, 0, 24, '#38b764', '#22663a', '#2d8a4a', '#5ac06e');
    box(pc, ax, ay, 0.3, 0.48, 0.45, 0.55, 10, 3, '#38b764', '#22663a', '#2d8a4a'); box(pc, ax, ay, 0.3, 0.48, 0.37, 0.55, 13, 7, '#38b764', '#22663a', '#2d8a4a');
    box(pc, ax, ay, 0.58, 0.48, 0.72, 0.55, 14, 3, '#38b764', '#22663a', '#2d8a4a'); box(pc, ax, ay, 0.65, 0.48, 0.72, 0.55, 17, 6, '#38b764', '#22663a', '#2d8a4a');
    h.dot(0.5, 0.58, 24, '#f2b8a0');
  }, { ins: 0.3 });
  makeObj(scene, 'greenscreen', 2, 1, 40, function (pc, ax, ay, P) {
    var h = HH(pc, P);
    h.ln(0.15, 0.2, 0, 0.15, 0.2, 36, '#566c86'); h.ln(1.85, 0.2, 0, 1.85, 0.2, 36, '#566c86');
    h.L(0.15, 1.85, 0.2, 2, 36, '#38b764'); h.T(0.15, 0.2, 1.85, 0.8, 0.5, '#33a85c');
    for (var x = 0.3; x < 1.8; x += 0.3) h.dot(x, 0.21, 20, '#2d8a4a');
    h.L(0.15, 1.85, 0.2, 36, 37, '#333c57');
  }, { ins: 0.1 });
  makeObj(scene, 'kran', 1, 1, 44, function (pc, ax, ay, P) {
    var h = HH(pc, P);
    box(pc, ax, ay, 0.25, 0.25, 0.75, 0.75, 0, 4, '#333c57', '#1a1c2c', '#262b44');
    h.ln(0.5, 0.5, 4, 0.5, 0.5, 22, '#566c86');
    h.ln(0.1, 0.5, 18, 1.2, 0.5, 30, '#94b0c2'); h.ln(0.1, 0.52, 19, 1.2, 0.52, 31, '#d6dee6');
    box(pc, ax, ay, 0.05, 0.42, 0.2, 0.58, 14, 6, '#1a1c2c');
    box(pc, ax, ay, 1.08, 0.42, 1.25, 0.58, 24, 5, '#1a1c2c'); h.dot(1.25, 0.5, 26, '#41a6f6'); h.dot(1.1, 0.45, 30, '#b13e53');
  }, { ins: 0.25 });
  makeObj(scene, 'wohnwagen', 2, 1, 26, function (pc, ax, ay, P) {
    var h = HH(pc, P);
    h.kreis(0.7, 0.85, 3, 3, '#1a1c2c'); h.kreis(1.2, 0.85, 3, 3, '#1a1c2c');
    box(pc, ax, ay, 0.1, 0.15, 1.8, 0.85, 4, 18, '#f4f4f4', '#cfd6dd', '#e6e9ec', '#ffffff');
    h.L(0.1, 1.8, 0.85, 8, 10, '#ffcd75');
    h.L(0.3, 0.7, 0.85, 12, 18, '#29366f'); h.L(1.2, 1.4, 0.85, 5, 19, '#a87850'); h.dot(1.35, 0.851, 12, '#ffcd75');
    var st = P(1.3, 0.85, 22); pc.text('*', st[0], st[1] - 2, '#ffcd75', 0.5);
    h.ln(1.8, 0.5, 6, 1.98, 0.5, 6, '#566c86');
  });
  makeObj(scene, 'palme', 1, 1, 56, function (pc, ax, ay, P) {
    var h = HH(pc, P);
    for (var z = 0; z < 38; z += 3) h.kreis(0.5 + z * 0.002, 0.5, z, 2, z % 6 ? '#a87850' : '#8a5a3c', 1);
    var c = P(0.58, 0.5, 40);
    [[-12, 4], [12, 5], [-8, -6], [9, -7], [0, -10], [-13, 9], [13, 10]].forEach(function (b) { pc.line(c[0], c[1], c[0] + b[0], c[1] + b[1], '#2d8a4a'); pc.line(c[0], c[1] + 1, c[0] + b[0], c[1] + b[1] + 1, '#38b764'); pc.line(c[0], c[1] - 1, c[0] + b[0] / 2, c[1] + b[1] / 2 - 1, '#5ac06e'); });
    pc.rect(c[0] - 1, c[1] + 1, 3, 2, '#5c3a28');
  }, { ins: 0.3 });
}

// ---------- Requisiten fuer die einzelnen Sets (pro Kunde eigene Ausstattung) ----------
function makeSetMoebel(scene) {
  // Autos in Varianten: Farbe oben, Seite, Glas; stil: 'limo', 'trabi', 'jeep', 'tuning'
  function auto(key, top, seite, stil) {
    makeObj(scene, key, 2, 1, 26, function (pc, ax, ay, P) {
      var h = HH(pc, P), hoch = stil === 'jeep' ? 4 : 0;
      function rad(x) { h.kreis(x, 0.88, 3 + hoch / 2, 3, '#1a1c2c'); h.kreis(x, 0.88, 3 + hoch / 2, 1, '#94b0c2'); }
      var x1 = stil === 'trabi' ? 1.6 : 1.9;
      box(pc, ax, ay, 0.15, 0.15, x1, 0.85, 3 + hoch, 7, top, seite, shade(top, 0.9));
      var dach0 = stil === 'trabi' ? 0.5 : 0.6, dach1 = stil === 'trabi' ? 1.3 : 1.45;
      if (stil !== 'jeep') { box(pc, ax, ay, dach0, 0.2, dach1, 0.8, 10 + hoch, 6, top, seite, shade(top, 0.9)); h.L(dach0 + 0.05, dach1 - 0.05, 0.8, 11 + hoch, 15 + hoch, '#29366f'); h.R(dach1, 0.25, 0.75, 11 + hoch, 15 + hoch, '#41a6f6'); }
      else { h.ln(0.6, 0.2, 10 + hoch, 0.6, 0.8, 18, '#1a1c2c'); h.ln(1.4, 0.2, 10 + hoch, 1.4, 0.8, 18, '#1a1c2c'); h.ln(0.6, 0.8, 18, 1.4, 0.8, 18, '#1a1c2c'); h.R(x1, 0.3, 0.7, 6 + hoch, 9 + hoch, '#1a1c2c'); }
      h.R(x1, 0.2, 0.3, 6 + hoch, 8 + hoch, '#ffcd75'); h.R(x1, 0.7, 0.8, 6 + hoch, 8 + hoch, '#ffcd75');
      if (stil === 'tuning') { box(pc, ax, ay, 0.15, 0.25, 0.3, 0.75, 12, 1, '#1a1c2c'); h.ln(0.2, 0.3, 10, 0.2, 0.3, 12, '#1a1c2c'); h.L(0.3, 1.8, 0.85, 4, 5, '#73eff7'); }
      if (stil === 'trabi') { h.L(0.2, 1.55, 0.85, 6, 7, '#f4f4f4'); var g = P(1.0, 0.9, 8); for (var i = -6; i <= 6; i++) pc.blend(g[0] + i, g[1] + 2, '#73eff7', 0.5); }
      rad(0.5); rad(stil === 'trabi' ? 1.3 : 1.55);
    });
  }
  auto('auto_rot', '#b13e53', '#8a2e40'); auto('auto_blau', '#3b5dc9', '#29366f'); auto('auto_weiss', '#e6e9ec', '#b4c0cc');
  auto('auto_gelb', '#ffcd75', '#c9a050'); auto('jeep', '#38904f', '#22663a', 'jeep'); auto('tuning', '#5d275d', '#3d1a3d', 'tuning'); auto('trabi', '#94d8f0', '#6fb0cc', 'trabi');
  makeObj(scene, 'motor', 1, 1, 18, function (pc, ax, ay, P) { var h = HH(pc, P);
    box(pc, ax, ay, 0.2, 0.25, 0.8, 0.75, 0, 3, '#333c57'); box(pc, ax, ay, 0.3, 0.3, 0.7, 0.7, 3, 9, '#94b0c2', '#566c86', '#7d93a8', '#d6dee6');
    for (var y = 0.35; y < 0.7; y += 0.1) box(pc, ax, ay, 0.35, y, 0.65, y + 0.06, 12, 2, '#566c86'); h.R(0.7, 0.4, 0.6, 5, 9, '#b13e53'); });
  makeObj(scene, 'reifen', 1, 1, 18, function (pc, ax, ay, P) { var h = HH(pc, P);
    for (var z = 0; z < 4; z++) { h.kreis(0.5, 0.5, z * 4 + 2, 7, '#1a1c2c', 3); h.kreis(0.5, 0.5, z * 4 + 3, 3, '#333c57', 1); } });
  makeObj(scene, 'baer', 1, 1, 34, function (pc, ax, ay, P) { var h = HH(pc, P);
    box(pc, ax, ay, 0.25, 0.25, 0.75, 0.75, 0, 4, '#f4f4f4');
    h.kreis(0.5, 0.5, 12, 7, '#b13e53', 8); h.kreis(0.5, 0.5, 24, 6, '#b13e53', 5); h.kreis(0.38, 0.5, 29, 2, '#b13e53'); h.kreis(0.62, 0.5, 29, 2, '#b13e53');
    h.kreis(0.4, 0.6, 14, 2, '#cf5a6e'); h.dot(0.55, 0.62, 25, '#1a1c2c'); h.dot(0.6, 0.55, 25, '#1a1c2c'); h.kreis(0.62, 0.5, 18, 2, '#cf5a6e', 3); h.dot(0.45, 0.55, 26, '#f2b8c0'); });
  makeObj(scene, 'bonbonglas', 1, 1, 22, function (pc, ax, ay, P) { var h = HH(pc, P);
    box(pc, ax, ay, 0.3, 0.3, 0.7, 0.7, 0, 3, '#8a5a3c');
    box(pc, ax, ay, 0.32, 0.32, 0.68, 0.68, 3, 13, '#c9f6fb', '#94d8f0', '#b4e6f4');
    for (var i = 0; i < 14; i++) h.dot(0.35 + (i % 4) * 0.08, 0.66, 5 + Math.floor(i / 4) * 3, BUNT[i % BUNT.length]);
    box(pc, ax, ay, 0.35, 0.35, 0.65, 0.65, 16, 2, '#b13e53'); });
  makeObj(scene, 'tafel', 1, 1, 40, function (pc, ax, ay, P) { var h = HH(pc, P);
    h.ln(0.5, 0.3, 0, 0.5, 0.3, 26, '#566c86'); h.ln(0.5, 0.7, 0, 0.5, 0.7, 26, '#566c86');
    h.R(0.5, 0.05, 0.95, 24, 38, '#1a1c2c'); for (var z = 26; z < 37; z += 3) { h.ln(0.501, 0.12, z, 0.501, 0.55, z, '#ffcd75'); h.ln(0.501, 0.62, z, 0.501, 0.88, z, z % 6 ? '#f4f4f4' : '#b13e53'); } }, { ins: 0.3 });
  makeObj(scene, 'fahrkarte', 1, 1, 30, function (pc, ax, ay, P) { var h = HH(pc, P);
    box(pc, ax, ay, 0.3, 0.25, 0.7, 0.75, 0, 26, '#b13e53', '#8a2e40', '#9c3548', '#cf5a6e');
    h.L(0.35, 0.65, 0.75, 14, 22, '#29366f'); h.L(0.38, 0.62, 0.751, 16, 20, '#41a6f6'); h.L(0.4, 0.6, 0.75, 6, 8, '#1a1c2c'); h.L(0.35, 0.65, 0.75, 23, 25, '#f4f4f4'); });
  makeObj(scene, 'zug', 2, 1, 34, function (pc, ax, ay, P) { var h = HH(pc, P);
    box(pc, ax, ay, 0.0, 0.15, 2.0, 0.85, 3, 26, '#f4f4f4', '#cfd6dd', '#e6e9ec', '#ffffff');
    h.L(0.0, 2.0, 0.85, 8, 11, '#b13e53');
    for (var x = 0.1; x < 1.9; x += 0.32) h.L(x, x + 0.22, 0.85, 15, 24, '#29366f');
    h.R(2.0, 0.25, 0.75, 14, 25, '#29366f'); h.R(2.0, 0.3, 0.4, 6, 8, '#ffcd75'); h.R(2.0, 0.6, 0.7, 6, 8, '#ffcd75');
    h.T(0.0, 0.15, 2.0, 0.85, 29.1, '#94b0c2'); h.kreis(0.4, 0.88, 3, 2, '#1a1c2c'); h.kreis(1.6, 0.88, 3, 2, '#1a1c2c'); });
  makeObj(scene, 'gleis', 2, 1, 4, function (pc, ax, ay, P) { var h = HH(pc, P);
    for (var x = 0.05; x < 2; x += 0.2) h.ln(x, 0.2, 0, x, 0.8, 0, '#8a5a3c');
    h.ln(0, 0.32, 1, 2, 0.32, 1, '#94b0c2'); h.ln(0, 0.68, 1, 2, 0.68, 1, '#94b0c2'); }, { schatten: false });
  makeObj(scene, 'bahnuhr', 1, 1, 38, function (pc, ax, ay, P) { var h = HH(pc, P);
    h.ln(0.5, 0.5, 0, 0.5, 0.5, 28, '#566c86'); h.ln(0.52, 0.5, 0, 0.52, 0.5, 28, '#333c57');
    h.kreis(0.5, 0.5, 32, 5, '#1a1c2c'); h.kreis(0.5, 0.5, 32, 4, '#f4f4f4'); var c = P(0.5, 0.5, 32); pc.line(c[0], c[1], c[0], c[1] - 3, '#1a1c2c'); pc.line(c[0], c[1], c[0] + 2, c[1], '#1a1c2c'); pc.px(c[0] + 1, c[1] - 2, '#b13e53'); }, { ins: 0.3 });
  makeObj(scene, 'kueche', 2, 1, 30, function (pc, ax, ay, P) { var h = HH(pc, P);
    box(pc, ax, ay, 0.05, 0.2, 1.95, 0.85, 0, 13, '#f4f4f4', '#cfd6dd', '#e6e9ec');
    for (var x = 0.12; x < 1.9; x += 0.47) { h.L(x, x + 0.4, 0.85, 2, 11, '#ffcd75'); h.dot(x + 0.2, 0.851, 9, '#8a5a3c'); }
    box(pc, ax, ay, 0.05, 0.2, 1.95, 0.85, 13, 1, '#ef7d57', '#b05a3c', '#d06a48');
    box(pc, ax, ay, 0.3, 0.35, 0.8, 0.7, 14, 1, '#1a1c2c'); h.kreis(0.45, 0.52, 15, 2, '#566c86', 1); h.kreis(0.65, 0.52, 15, 2, '#566c86', 1);
    box(pc, ax, ay, 1.1, 0.4, 1.35, 0.65, 14, 4, '#f4f4f4'); h.dot(1.22, 0.52, 18, '#ffcd75'); box(pc, ax, ay, 1.5, 0.4, 1.7, 0.6, 14, 7, '#b13e53', '#8a2e40', '#9c3548'); });
  makeObj(scene, 'flakes', 1, 1, 40, function (pc, ax, ay, P) { var h = HH(pc, P);
    box(pc, ax, ay, 0.25, 0.3, 0.75, 0.7, 0, 34, '#ffcd75', '#c9a050', '#e0b860', '#fff1b8');
    h.L(0.3, 0.7, 0.7, 22, 30, '#b13e53'); h.L(0.35, 0.65, 0.701, 8, 18, '#f4f4f4');
    for (var i = 0; i < 6; i++) h.dot(0.4 + (i % 3) * 0.08, 0.702, 11 + Math.floor(i / 3) * 4, '#c28a5c');
    h.R(0.75, 0.35, 0.65, 25, 30, '#ef7d57'); h.dot(0.751, 0.45, 27, '#1a1c2c'); h.dot(0.751, 0.55, 27, '#1a1c2c'); }, { ins: 0.25 });
  makeObj(scene, 'tanne', 1, 1, 44, function (pc, ax, ay, P) { var h = HH(pc, P);
    box(pc, ax, ay, 0.45, 0.45, 0.55, 0.55, 0, 5, '#5c3a28');
    var c = P(0.5, 0.5, 6);
    for (var r = 0; r < 4; r++) { var b = 13 - r * 3, y0 = c[1] - r * 8; for (var j = 0; j < 10; j++) { var w = Math.round(b * (j / 10)); pc.rect(c[0] - w, y0 - 10 + j, w * 2 + 1, 1, j % 3 ? '#2d8a4a' : '#22663a'); } }
    [[-5, -6, '#b13e53'], [4, -10, '#ffcd75'], [-2, -16, '#41a6f6'], [3, -22, '#b13e53'], [-4, -26, '#ffcd75'], [5, -3, '#41a6f6']].forEach(function (k) { pc.rect(c[0] + k[0], c[1] + k[1], 2, 2, k[2]); });
    pc.rect(c[0] - 1, c[1] - 42, 3, 3, '#ffcd75'); }, { ins: 0.25 });
  function lkw(key, farbe, seite, aufschrift, lichter) { makeObj(scene, key, 2, 1, 34, function (pc, ax, ay, P) { var h = HH(pc, P);
    box(pc, ax, ay, 0.05, 0.15, 1.45, 0.85, 4, 24, farbe, seite, shade(farbe, 0.9), shade(farbe, 1.2));
    if (aufschrift) h.schild(0.15, 1.35, 0.85, 12, 22, farbe, '#f4f4f4', aufschrift);
    if (lichter) for (var x = 0.1; x < 1.4; x += 0.2) h.dot(x, 0.851, 27, BUNT[Math.round(x * 10) % BUNT.length]);
    box(pc, ax, ay, 1.45, 0.15, 1.95, 0.85, 4, 16, farbe, seite, shade(farbe, 0.9)); h.R(1.95, 0.25, 0.75, 12, 18, '#29366f'); h.L(1.5, 1.85, 0.85, 12, 18, '#41a6f6');
    h.kreis(0.35, 0.88, 3, 3, '#1a1c2c'); h.kreis(1.1, 0.88, 3, 3, '#1a1c2c'); h.kreis(1.7, 0.88, 3, 3, '#1a1c2c'); }); }
  lkw('truck', '#e6e9ec', '#b4c0cc'); lkw('kolatruck', '#b13e53', '#8a2e40', 'KOLA', true); lkw('baertruck', '#ffcd75', '#c9a050', 'BÄR');
  makeObj(scene, 'feuerfass', 1, 1, 28, function (pc, ax, ay, P) { var h = HH(pc, P);
    box(pc, ax, ay, 0.3, 0.3, 0.7, 0.7, 0, 14, '#566c86', '#333c57', '#475a73');
    h.L(0.3, 0.7, 0.7, 4, 5, '#8a5a3c'); h.L(0.3, 0.7, 0.7, 10, 11, '#8a5a3c');
    var c = P(0.5, 0.5, 14); [[0, -10, 3, '#ffcd75'], [-3, -6, 3, '#ef7d57'], [3, -7, 3, '#ef7d57'], [0, -4, 4, '#b13e53'], [1, -14, 2, '#fff1b8']].forEach(function (f) { for (var j = -f[2]; j <= f[2]; j++) for (var i = -f[2]; i <= f[2]; i++) if (i * i + j * j * 2 <= f[2] * f[2] * 2) pc.px(c[0] + f[0] + i, c[1] + f[1] + j, f[3]); }); }, { ins: 0.25 });
  makeObj(scene, 'mauer', 1, 1, 30, function (pc, ax, ay, P) { var h = HH(pc, P);
    box(pc, ax, ay, 0.4, 0.05, 0.55, 0.95, 0, 26, '#8a4a3c', '#6b3a30', '#7a3e33');
    for (var z = 4; z < 26; z += 4) h.ln(0.55, 0.05, z, 0.55, 0.95, z, '#6b3a30');
    h.R(0.551, 0.15, 0.85, 8, 20, '#5d275d'); h.R(0.552, 0.25, 0.45, 10, 18, '#a7f070'); h.R(0.552, 0.55, 0.75, 12, 16, '#41a6f6'); h.ln(0.553, 0.2, 18, 0.553, 0.8, 12, '#ffcd75'); }, { ins: 0.3 });
  makeObj(scene, 'treppe', 2, 1, 26, function (pc, ax, ay, P) { var h = HH(pc, P);
    for (var s = 0; s < 4; s++) box(pc, ax, ay, 0.1 + s * 0.2, 0.1, 1.9, 0.9, s * 5, 5, '#e6e9ec', '#94b0c2', '#b4c0cc', '#ffffff');
    for (var s2 = 0; s2 < 4; s2++) h.L(0.1 + s2 * 0.2, 1.9, 0.9, s2 * 5 + 1, s2 * 5 + 2, '#ffcd75');
    for (var i = 0; i < 10; i++) h.dot(0.9 + i * 0.1, 0.5, 21, BUNT[i % BUNT.length]); });
  makeObj(scene, 'publikum', 2, 1, 18, function (pc, ax, ay, P) { var h = HH(pc, P);
    box(pc, ax, ay, 0.05, 0.2, 1.95, 0.85, 0, 4, '#5d275d', '#3d1a3d', '#4a2050');
    for (var x = 0.15; x < 1.9; x += 0.25) { box(pc, ax, ay, x, 0.3, x + 0.18, 0.5, 4, 3, '#b13e53', '#8a2e40', '#9c3548'); box(pc, ax, ay, x, 0.3, x + 0.18, 0.36, 7, 6, '#b13e53', '#8a2e40', '#9c3548'); } });
  makeObj(scene, 'kiosk', 2, 1, 34, function (pc, ax, ay, P) { var h = HH(pc, P);
    box(pc, ax, ay, 0.1, 0.15, 1.9, 0.85, 0, 26, '#566c86', '#333c57', '#475a73');
    h.L(0.25, 1.75, 0.85, 8, 20, '#ffcd75'); for (var x = 0.3; x < 1.7; x += 0.15) h.L(x, x + 0.08, 0.851, 10, 13 + (x * 10 % 3), BUNT[Math.round(x * 13) % BUNT.length]);
    h.schild(0.1, 1.9, 0.85, 17, 25, '#b13e53', '#f4f4f4', 'SPÄTI');
    box(pc, ax, ay, 0.05, 0.1, 1.95, 0.9, 26, 2, '#333c57'); });
  makeObj(scene, 'pommesbude', 2, 1, 34, function (pc, ax, ay, P) { var h = HH(pc, P);
    box(pc, ax, ay, 0.1, 0.15, 1.9, 0.85, 0, 26, '#f4f4f4', '#cfd6dd', '#e6e9ec');
    h.L(0.25, 1.75, 0.85, 8, 20, '#ffcd75'); for (var x = 0.35; x < 1.7; x += 0.22) { h.L(x, x + 0.1, 0.851, 10, 15, '#b13e53'); h.L(x + 0.02, x + 0.08, 0.852, 15, 18, '#ffcd75'); }
    h.schild(0.1, 1.9, 0.85, 17, 25, '#ffcd75', '#b13e53', 'POMMES');
    box(pc, ax, ay, 0.05, 0.1, 1.95, 0.9, 26, 2, '#b13e53'); });
  makeObj(scene, 'sau', 1, 1, 16, function (pc, ax, ay, P) { var h = HH(pc, P);
    [[0.3, 0.35], [0.3, 0.6], [0.65, 0.35], [0.65, 0.6]].forEach(function (b) { box(pc, ax, ay, b[0], b[1], b[0] + 0.06, b[1] + 0.06, 0, 4, '#e0a08a'); });
    h.kreis(0.5, 0.5, 8, 6, '#f2b8a0', 4); h.kreis(0.82, 0.5, 9, 3, '#f2b8a0', 3); h.kreis(0.92, 0.5, 9, 1, '#e0a08a'); h.dot(0.8, 0.45, 11, '#1a1c2c'); h.dot(0.85, 0.42, 13, '#e0a08a'); h.dot(0.2, 0.5, 10, '#e0a08a'); h.kreis(0.45, 0.55, 6, 2, '#5c3a28', 1); });
  makeObj(scene, 'bienenkasten', 1, 1, 20, function (pc, ax, ay, P) { var h = HH(pc, P);
    box(pc, ax, ay, 0.25, 0.25, 0.75, 0.75, 0, 3, '#566c86');
    for (var z = 0; z < 3; z++) box(pc, ax, ay, 0.28, 0.28, 0.72, 0.72, 3 + z * 4, 4, z % 2 ? '#ffcd75' : '#e0b860', '#c9a050', '#d4ad55');
    box(pc, ax, ay, 0.25, 0.25, 0.75, 0.75, 15, 2, '#f4f4f4'); h.L(0.4, 0.55, 0.72, 4, 5, '#1a1c2c');
    [[0.9, 18], [1.0, 14], [0.95, 22]].forEach(function (b) { var q = P(b[0], 0.6, b[1]); pc.px(q[0], q[1], '#1a1c2c'); pc.px(q[0] + 1, q[1], '#ffcd75'); }); });
  makeObj(scene, 'blumen', 1, 1, 10, function (pc, ax, ay, P) {
    for (var i = 0; i < 14; i++) { var u = Math.sin(i * 12.9) * 0.4 + 0.5, v = Math.sin(i * 7.3) * 0.4 + 0.5, q = P(u, v, 0); pc.line(q[0], q[1], q[0], q[1] - 3, '#2d8a4a'); pc.rect(q[0] - 1, q[1] - 5, 2, 2, ['#ffcd75', '#b13e53', '#f4f4f4', '#41a6f6', '#5d275d'][i % 5]); } }, { schatten: false });
  makeObj(scene, 'kessel', 1, 1, 26, function (pc, ax, ay, P) { var h = HH(pc, P);
    box(pc, ax, ay, 0.2, 0.2, 0.8, 0.8, 0, 6, '#566c86');
    box(pc, ax, ay, 0.18, 0.18, 0.82, 0.82, 6, 12, '#c56a3e', '#9c4f2c', '#b25d35', '#e08a5a'); box(pc, ax, ay, 0.25, 0.25, 0.75, 0.75, 18, 0, '#fff1b8');
    h.ln(0.5, 0.5, 18, 0.5, 0.5, 24, '#94b0c2'); h.ln(0.3, 0.5, 24, 0.7, 0.5, 24, '#94b0c2'); });
  makeObj(scene, 'kaeseregal', 1, 1, 32, function (pc, ax, ay, P) { var h = HH(pc, P);
    box(pc, ax, ay, 0.15, 0.2, 0.85, 0.8, 0, 30, '#a87850', '#7a4f34', '#8a5a3c');
    for (var z = 4; z < 28; z += 8) { h.L(0.18, 0.82, 0.8, z, z + 1, '#5c3a28'); for (var x = 0.22; x < 0.78; x += 0.18) h.kreis(x + 0.05, 0.81, z + 4, 3, '#ffcd75', 2); } });
  makeObj(scene, 'bett', 2, 1, 22, function (pc, ax, ay, P) { var h = HH(pc, P);
    [[0.2, 0.25], [0.2, 0.7], [1.75, 0.25], [1.75, 0.7]].forEach(function (b) { box(pc, ax, ay, b[0], b[1], b[0] + 0.05, b[1] + 0.05, 0, 7, '#94b0c2'); });
    box(pc, ax, ay, 0.15, 0.2, 1.85, 0.8, 7, 3, '#d6dee6', '#94b0c2', '#b4c0cc'); box(pc, ax, ay, 0.2, 0.22, 1.8, 0.78, 10, 3, '#f4f4f4', '#cfd6dd', '#e6e9ec');
    box(pc, ax, ay, 0.6, 0.22, 1.8, 0.78, 12, 2, '#73eff7', '#41a6f6', '#5ac0f0'); box(pc, ax, ay, 0.22, 0.3, 0.5, 0.7, 12, 3, '#f4f4f4');
    box(pc, ax, ay, 0.1, 0.2, 0.15, 0.8, 7, 12, '#94b0c2'); h.ln(1.95, 0.5, 0, 1.95, 0.5, 20, '#94b0c2'); box(pc, ax, ay, 1.88, 0.45, 2.0, 0.55, 20, 3, '#c9f6fb'); });
  makeObj(scene, 'vorhang', 1, 1, 34, function (pc, ax, ay, P) { var h = HH(pc, P);
    h.ln(0.5, 0.05, 32, 0.5, 0.95, 32, '#94b0c2');
    for (var y = 0.1; y < 0.9; y += 0.1) h.R(0.5, y, y + 0.1, 2, 31, Math.round(y * 10) % 2 ? '#73eff7' : '#5ac0f0'); }, { ins: 0.3 });
  makeObj(scene, 'kasten', 1, 1, 20, function (pc, ax, ay, P) { var h = HH(pc, P);
    for (var z = 0; z < 3; z++) { box(pc, ax, ay, 0.2, 0.2, 0.8, 0.8, z * 6, 6, '#ffcd75', '#c9a050', '#e0b860'); h.L(0.3, 0.7, 0.8, z * 6 + 2, z * 6 + 4, '#1a1c2c'); }
    for (var i = 0; i < 9; i++) h.dot(0.27 + (i % 3) * 0.2, 0.27 + Math.floor(i / 3) * 0.2, 18, '#2d8a4a'); });
  makeObj(scene, 'kuehlschrank', 1, 1, 34, function (pc, ax, ay, P) { var h = HH(pc, P);
    box(pc, ax, ay, 0.2, 0.25, 0.75, 0.75, 0, 30, '#e6e9ec', '#b4c0cc', '#cfd6dd', '#ffffff');
    h.L(0.2, 0.75, 0.75, 19, 20, '#94b0c2'); h.L(0.25, 0.3, 0.751, 22, 27, '#566c86'); h.L(0.25, 0.3, 0.751, 10, 16, '#566c86');
    [[0.4, 24, '#ffcd75'], [0.55, 12, '#b13e53'], [0.45, 8, '#41a6f6']].forEach(function (m) { h.L(m[0], m[0] + 0.08, 0.752, m[1], m[1] + 3, m[2]); }); });
  makeObj(scene, 'leitplanke', 1, 1, 10, function (pc, ax, ay, P) { var h = HH(pc, P);
    for (var x = 0.15; x <= 0.9; x += 0.35) box(pc, ax, ay, x, 0.45, x + 0.05, 0.5, 0, 7, '#566c86');
    h.L(0.0, 1.0, 0.52, 4, 8, '#b4c0cc'); h.L(0.0, 1.0, 0.521, 5, 6, '#d6dee6'); }, { schatten: false });
  makeObj(scene, 'pylon', 1, 1, 14, function (pc, ax, ay, P) {
    var c = P(0.5, 0.5, 0); pc.rect(c[0] - 4, c[1] - 1, 9, 2, '#1a1c2c');
    for (var j = 0; j < 10; j++) { var w = Math.round(1 + j * 0.35); pc.rect(c[0] - w, c[1] - 11 + j, w * 2 + 1, 1, (j === 3 || j === 4 || j === 7) ? '#f4f4f4' : '#ef7d57'); } }, { ins: 0.35 });
  makeObj(scene, 'raumschiff', 2, 1, 30, function (pc, ax, ay, P) { var h = HH(pc, P);
    h.ln(0.4, 0.3, 0, 0.5, 0.4, 6, '#566c86'); h.ln(1.5, 0.7, 0, 1.4, 0.6, 6, '#566c86');
    pc.poly([P(0.1, 0.5, 8), P(1.0, 0.0, 8), P(1.95, 0.5, 10), P(1.0, 1.0, 8)], '#b4c0cc');
    pc.poly([P(0.1, 0.5, 8), P(1.0, 1.0, 8), P(1.0, 1.0, 12), P(0.1, 0.5, 12)], '#7d93a8');
    pc.poly([P(1.0, 1.0, 8), P(1.95, 0.5, 10), P(1.95, 0.5, 14), P(1.0, 1.0, 12)], '#94b0c2');
    box(pc, ax, ay, 0.8, 0.35, 1.4, 0.65, 12, 6, '#d6dee6', '#94b0c2', '#b4c0cc'); h.R(1.4, 0.4, 0.6, 13, 17, '#41a6f6');
    h.L(0.3, 0.9, 0.75, 10, 11, '#b13e53'); var e = P(0.1, 0.5, 10); pc.rect(e[0] - 3, e[1] - 1, 3, 3, '#73eff7'); });
  makeObj(scene, 'droide', 1, 1, 20, function (pc, ax, ay, P) { var h = HH(pc, P);
    box(pc, ax, ay, 0.3, 0.3, 0.7, 0.7, 2, 10, '#f4f4f4', '#cfd6dd', '#e6e9ec'); h.L(0.35, 0.65, 0.7, 5, 9, '#3b5dc9');
    h.kreis(0.5, 0.5, 13, 4, '#d6dee6', 3); h.dot(0.6, 0.6, 14, '#1a1c2c'); h.dot(0.55, 0.62, 15, '#b13e53');
    box(pc, ax, ay, 0.22, 0.45, 0.3, 0.55, 0, 9, '#94b0c2'); box(pc, ax, ay, 0.7, 0.45, 0.78, 0.55, 0, 9, '#94b0c2'); }, { ins: 0.25 });
  makeObj(scene, 'felsen', 1, 1, 22, function (pc, ax, ay, P) {
    pc.poly([P(0.1, 0.5, 0), P(0.5, 0.1, 0), P(0.9, 0.5, 0), P(0.6, 0.6, 18), P(0.3, 0.4, 16)], '#a8623a');
    pc.poly([P(0.1, 0.5, 0), P(0.5, 0.9, 0), P(0.9, 0.5, 0), P(0.6, 0.6, 18), P(0.3, 0.4, 16)], '#c97a4a');
    pc.poly([P(0.3, 0.4, 16), P(0.6, 0.6, 18), P(0.45, 0.45, 20)], '#e0a070'); });
  makeObj(scene, 'huegelhaus', 2, 1, 26, function (pc, ax, ay, P) { var h = HH(pc, P);
    var c = P(1.0, 0.5, 0);
    for (var j = -14; j <= 0; j++) for (var i = -19; i <= 19; i++) { var e2 = (i * i) / 361 + (j * j) / 196; if (e2 <= 1) pc.px(c[0] + i, c[1] + j + 4, e2 > 0.86 ? '#1d5530' : (((i * 7 + j * 3) & 7) === 0 ? '#a7f070' : (i + j < -10 ? '#7ad07e' : '#5ab86a'))); }
    h.kreis(1.0, 0.95, 7, 6, '#1a1c2c'); h.kreis(1.0, 0.96, 7, 5, '#3b5dc9'); h.dot(1.05, 0.97, 7, '#ffcd75');
    h.kreis(0.55, 0.95, 9, 2, '#f4f4f4'); h.kreis(1.45, 0.95, 9, 2, '#f4f4f4');
    var r = P(1.3, 0.4, 18); pc.rect(r[0], r[1] - 8, 3, 8, '#8a5a3c'); pc.blend(r[0] + 1, r[1] - 11, '#f4f4f4', 0.6); });
  makeObj(scene, 'pilz', 1, 1, 18, function (pc, ax, ay, P) { var h = HH(pc, P);
    box(pc, ax, ay, 0.43, 0.43, 0.57, 0.57, 0, 8, '#f4f4f4', '#cfd6dd', '#e6e9ec');
    h.kreis(0.5, 0.5, 11, 6, '#b13e53', 3); h.dot(0.4, 0.5, 12, '#f4f4f4'); h.dot(0.6, 0.45, 13, '#f4f4f4'); h.dot(0.55, 0.6, 11, '#f4f4f4'); }, { ins: 0.3 });
  makeObj(scene, 'roulette', 2, 1, 20, function (pc, ax, ay, P) { var h = HH(pc, P);
    box(pc, ax, ay, 0.2, 0.3, 1.8, 0.7, 0, 10, '#5c3a28', '#3a2416', '#4a2e1e');
    box(pc, ax, ay, 0.1, 0.2, 1.9, 0.8, 10, 2, '#2d8a4a', '#1d5530', '#22663a', '#8a5a3c');
    h.kreis(0.5, 0.5, 13, 5, '#3a2416', 3); h.kreis(0.5, 0.5, 13, 3, '#b13e53', 2); h.dot(0.5, 0.5, 14, '#ffcd75');
    for (var x = 0.9; x < 1.8; x += 0.12) for (var y = 0.3; y < 0.75; y += 0.15) h.dot(x, y, 12.5, (Math.round(x * 10 + y * 10) % 2) ? '#b13e53' : '#1a1c2c');
    [[1.0, '#ffcd75'], [1.3, '#41a6f6'], [1.6, '#f4f4f4']].forEach(function (c) { box(pc, ax, ay, c[0], 0.55, c[0] + 0.06, 0.61, 12, 3, c[1]); }); });
  // Hubschrauber auf 2x2-Landeplatz: Rotor bleibt ueber der eigenen Flaeche
  makeObj(scene, 'heli', 2, 2, 32, function (pc, ax, ay, P) { var h = HH(pc, P);
    h.ln(0.55, 0.72, 0, 1.45, 0.72, 0, '#1a1c2c'); h.ln(0.55, 1.28, 0, 1.45, 1.28, 0, '#1a1c2c');
    box(pc, ax, ay, 0.62, 0.76, 1.45, 1.24, 3, 12, '#1a1c2c', '#0d0e18', '#262b44', '#566c86'); h.R(1.45, 0.8, 1.2, 6, 13, '#41a6f6');
    box(pc, ax, ay, 0.12, 0.95, 0.62, 1.05, 8, 3, '#1a1c2c'); box(pc, ax, ay, 0.12, 0.92, 0.2, 1.08, 11, 5, '#b13e53');
    h.ln(1.0, 1.0, 15, 1.0, 1.0, 20, '#566c86'); h.ln(0.25, 0.25, 21, 1.75, 1.75, 21, '#94b0c2'); h.ln(1.75, 0.25, 21, 0.25, 1.75, 21, '#94b0c2'); }, { ins: 0.1 });
  makeObj(scene, 'ampel', 1, 1, 34, function (pc, ax, ay, P) { var h = HH(pc, P);
    h.ln(0.5, 0.5, 0, 0.5, 0.5, 22, '#333c57'); box(pc, ax, ay, 0.42, 0.4, 0.58, 0.6, 22, 12, '#1a1c2c');
    h.R(0.58, 0.45, 0.55, 30, 32, '#b13e53'); h.R(0.58, 0.45, 0.55, 26, 28, '#ffcd75'); h.R(0.58, 0.45, 0.55, 23, 25, '#a7f070'); }, { ins: 0.35 });
  makeObj(scene, 'garage', 2, 1, 32, function (pc, ax, ay, P) { var h = HH(pc, P);
    box(pc, ax, ay, 0.05, 0.1, 1.95, 0.9, 0, 26, '#7d838d', '#566c86', '#6b7a8f');
    h.L(0.3, 1.7, 0.9, 0, 20, '#1a1c2c'); for (var z = 14; z < 20; z += 2) h.L(0.3, 1.7, 0.901, z, z + 1, '#566c86');
    h.L(0.4, 1.0, 0.901, 2, 6, '#5d275d'); h.schild(0.05, 1.95, 0.9, 20, 27, '#ef7d57', '#1a1c2c', 'NITRO'); });
  makeObj(scene, 'telefonzelle', 1, 1, 36, function (pc, ax, ay, P) { var h = HH(pc, P);
    box(pc, ax, ay, 0.3, 0.3, 0.7, 0.7, 0, 32, '#b13e53', '#8a2e40', '#9c3548', '#cf5a6e');
    h.L(0.34, 0.66, 0.7, 4, 26, '#73eff7'); h.R(0.7, 0.34, 0.66, 4, 26, '#5ac0f0'); for (var z = 8; z < 26; z += 6) h.L(0.34, 0.66, 0.701, z, z + 1, '#8a2e40');
    h.L(0.32, 0.68, 0.7, 28, 31, '#1a1c2c'); h.dot(0.4, 0.702, 14, '#1a1c2c'); }, { ins: 0.3 });
  makeObj(scene, 'jukebox', 1, 1, 26, function (pc, ax, ay, P) { var h = HH(pc, P);
    box(pc, ax, ay, 0.25, 0.3, 0.75, 0.7, 0, 18, '#b13e53', '#8a2e40', '#9c3548');
    h.kreis(0.5, 0.71, 20, 5, '#ffcd75', 4); h.kreis(0.5, 0.711, 20, 3, '#ef7d57', 3); h.L(0.32, 0.68, 0.7, 6, 14, '#73eff7');
    for (var i = 0; i < 5; i++) h.dot(0.35 + i * 0.07, 0.701, 9, BUNT[i]); }, { ins: 0.25 });
  // Glasfront-Segment: steht auf der rechten Kante der Kachel, wird wie jedes Objekt nach Tiefe sortiert
  makeObj(scene, 'glas', 1, 1, 16, function (pc, ax, ay, P) { var h = HH(pc, P);
    pc.poly([P(1, 0, 1), P(1, 1, 1), P(1, 1, 13), P(1, 0, 13)], [150, 230, 245, 105]);
    h.ln(1, 0, 13, 1, 1, 13, '#f4f4f4'); h.ln(1, 0, 14, 1, 1, 14, '#c9d1da'); h.ln(1, 0, 0, 1, 1, 0, '#566c86');
    h.ln(1, 0.02, 0, 1, 0.02, 14, '#94b0c2'); h.ln(1, 0.5, 0, 1, 0.5, 13, [148, 176, 194, 180]);
    h.ln(1, 0.15, 4, 1, 0.35, 11, [255, 255, 255, 120]); h.ln(1, 0.62, 3, 1, 0.75, 9, [255, 255, 255, 90]); }, { schatten: false });
  // Buerostuhl, von hinten gesehen: man sitzt mit Blick zur Rueckwand (Front -y); gespiegelt: Blick zur linken Wand (-x)
  makeObj(scene, 'buerostuhl', 1, 1, 22, function (pc, ax, ay, P) { var h = HH(pc, P);
    [[0.3, 0.5], [0.7, 0.5], [0.5, 0.3], [0.5, 0.7]].forEach(function (b) { h.ln(0.5, 0.5, 3, b[0], b[1], 1, '#1a1c2c'); h.dot(b[0], b[1], 0, '#566c86'); });
    h.ln(0.5, 0.5, 3, 0.5, 0.5, 8, '#566c86');
    box(pc, ax, ay, 0.26, 0.26, 0.74, 0.7, 8, 3, '#3b5dc9', '#29366f', '#333c8a');
    box(pc, ax, ay, 0.24, 0.24, 0.3, 0.6, 10, 4, '#333c57'); box(pc, ax, ay, 0.7, 0.24, 0.76, 0.6, 10, 4, '#333c57');
    box(pc, ax, ay, 0.28, 0.66, 0.72, 0.78, 10, 12, '#3b5dc9', '#29366f', '#333c8a', '#5a7de0');
    h.L(0.34, 0.66, 0.78, 13, 20, '#333c8a'); }, { ins: 0.25 });
  // Filmkamera von hinten: Objektiv zeigt zum Motiv (nach hinten links), man sieht Sucher und Kontrollbildschirm
  makeObj(scene, 'kamera_hinten', 1, 1, 32, function (pc, ax, ay, P) { var h = HH(pc, P);
    h.ln(0.5, 0.5, 17, 0.2, 0.45, 0, '#566c86'); h.ln(0.5, 0.5, 17, 0.75, 0.3, 0, '#566c86'); h.ln(0.5, 0.5, 17, 0.6, 0.82, 0, '#566c86');
    box(pc, ax, ay, 0.42, 0.42, 0.58, 0.58, 16, 2, '#333c57');
    box(pc, ax, ay, 0.06, 0.4, 0.3, 0.6, 19, 6, '#1a1c2c', '#0d0e18', '#1a1c2c', '#566c86');
    box(pc, ax, ay, 0.3, 0.34, 0.74, 0.66, 18, 8, '#333c57', '#1a1c2c', '#262b44', '#566c86');
    h.R(0.741, 0.38, 0.62, 19, 25, '#1a1c2c'); h.R(0.742, 0.41, 0.59, 20, 24, '#41a6f6'); h.dot(0.743, 0.45, 23, '#c9f6fb');
    box(pc, ax, ay, 0.74, 0.62, 0.86, 0.7, 20, 3, '#1a1c2c'); h.dot(0.6, 0.661, 24, '#b13e53');
    box(pc, ax, ay, 0.45, 0.45, 0.6, 0.55, 26, 2, '#566c86'); }, { ins: 0.25 });
  // ---- Mehr Abwechslung: Stadt, Werkstatt, Hof, Filmset, Musik ----
  function tonneVar(key, farbe, deckel) { makeObj(scene, key, 1, 1, 22, function (pc, ax, ay, P) { var h = HH(pc, P);
    box(pc, ax, ay, 0.28, 0.3, 0.72, 0.7, 0, 16, farbe, shade(farbe, 0.7), shade(farbe, 0.85));
    box(pc, ax, ay, 0.24, 0.26, 0.76, 0.74, 16, 3, deckel, shade(deckel, 0.7), shade(deckel, 0.85));
    h.L(0.32, 0.68, 0.7, 10, 11, shade(farbe, 0.6)); h.dot(0.3, 0.71, 2, '#1a1c2c'); h.dot(0.7, 0.71, 2, '#1a1c2c'); }, { ins: 0.25 }); }
  tonneVar('tonne_blau', '#3b5dc9', '#29366f'); tonneVar('tonne_gelb', '#ffcd75', '#e0a640'); tonneVar('tonne_grau', '#7d838d', '#566c86');
  makeObj(scene, 'karton', 1, 1, 20, function (pc, ax, ay, P) { var h = HH(pc, P);
    box(pc, ax, ay, 0.2, 0.25, 0.75, 0.75, 0, 9, '#c9a066', '#9a7848', '#b08a58', '#e0bc80'); h.L(0.44, 0.52, 0.751, 0, 9, '#e6d3a8');
    box(pc, ax, ay, 0.3, 0.32, 0.68, 0.66, 9, 7, '#d4ae74', '#a68050', '#bc9460', '#e8c890'); h.T(0.46, 0.32, 0.52, 0.66, 16, '#e6d3a8'); }, { ins: 0.2 });
  makeObj(scene, 'feuerloescher', 1, 1, 16, function (pc, ax, ay, P) { var h = HH(pc, P);
    box(pc, ax, ay, 0.42, 0.42, 0.58, 0.58, 0, 11, '#b13e53', '#8a2e40', '#9c3548', '#cf5a6e'); box(pc, ax, ay, 0.46, 0.46, 0.54, 0.54, 11, 2, '#1a1c2c');
    h.ln(0.54, 0.5, 12, 0.62, 0.5, 8, '#1a1c2c'); h.L(0.42, 0.58, 0.58, 5, 7, '#f4f4f4'); }, { ins: 0.38 });
  makeObj(scene, 'werkzeugwagen', 1, 1, 20, function (pc, ax, ay, P) { var h = HH(pc, P);
    box(pc, ax, ay, 0.25, 0.3, 0.75, 0.7, 2, 14, '#b13e53', '#8a2e40', '#9c3548', '#cf5a6e');
    for (var z = 4; z < 16; z += 4) h.L(0.28, 0.72, 0.701, z, z + 2, '#8a2e40'); for (var z2 = 5; z2 < 16; z2 += 4) h.L(0.45, 0.55, 0.702, z2, z2 + 1, '#c9d1da');
    h.dot(0.28, 0.71, 1, '#1a1c2c'); h.dot(0.72, 0.71, 1, '#1a1c2c'); h.ln(0.3, 0.5, 16, 0.6, 0.45, 18, '#94b0c2'); }, { ins: 0.25 });
  makeObj(scene, 'ficus', 1, 1, 42, function (pc, ax, ay, P) { var h = HH(pc, P);
    box(pc, ax, ay, 0.36, 0.36, 0.64, 0.64, 0, 7, '#e6e9ec', '#b4c0cc', '#cfd6dd'); h.ln(0.5, 0.5, 7, 0.5, 0.5, 24, '#5c3a28');
    [[0.5, 30, 7, '#2d8a4a'], [0.44, 25, 5, '#38b764'], [0.58, 34, 5, '#38b764'], [0.5, 38, 4, '#5ac06e'], [0.6, 26, 4, '#22663a']].forEach(function (b) { h.kreis(b[0], 0.5, b[1], b[2], b[3], Math.max(2, b[2] - 2)); }); }, { ins: 0.35 });
  makeObj(scene, 'softbox', 1, 1, 40, function (pc, ax, ay, P) { var h = HH(pc, P);
    h.ln(0.5, 0.5, 18, 0.25, 0.4, 0, '#566c86'); h.ln(0.5, 0.5, 18, 0.72, 0.35, 0, '#566c86'); h.ln(0.5, 0.5, 18, 0.55, 0.8, 0, '#566c86'); h.ln(0.5, 0.5, 18, 0.5, 0.5, 26, '#566c86');
    box(pc, ax, ay, 0.38, 0.3, 0.62, 0.7, 26, 12, '#262935', '#1a1c2c', '#1f2230'); h.L(0.4, 0.6, 0.701, 27, 37, '#fff1d0'); h.L(0.42, 0.58, 0.702, 29, 35, '#ffffff'); }, { ins: 0.3 });
  makeObj(scene, 'mischpult', 1, 1, 18, function (pc, ax, ay, P) { var h = HH(pc, P);
    box(pc, ax, ay, 0.2, 0.3, 0.8, 0.7, 0, 9, '#262935', '#1a1c2c', '#1f2230');
    pc.poly([P(0.2, 0.3, 9), P(0.8, 0.3, 9), P(0.8, 0.7, 12), P(0.2, 0.7, 12)], '#333c57');
    for (var i = 0; i < 6; i++) { h.ln(0.26 + i * 0.09, 0.4, 10, 0.26 + i * 0.09, 0.6, 11.5, '#566c86'); h.dot(0.26 + i * 0.09, 0.45 + (i % 3) * 0.05, 11, BUNT[i]); } }, { ins: 0.2 });
  makeObj(scene, 'catering', 1, 1, 22, function (pc, ax, ay, P) { var h = HH(pc, P);
    box(pc, ax, ay, 0.15, 0.25, 0.85, 0.75, 0, 12, '#c9d1da', '#94b0c2', '#b4c0cc', '#e6e9ec'); h.L(0.2, 0.8, 0.751, 3, 9, '#94b0c2');
    [[0.25, '#ef7d57'], [0.42, '#ffcd75'], [0.6, '#38b764']].forEach(function (b) { box(pc, ax, ay, b[0], 0.35, b[0] + 0.13, 0.5, 12, 3, b[1]); });
    box(pc, ax, ay, 0.62, 0.5, 0.78, 0.66, 12, 6, '#f4f4f4', '#cfd6dd', '#e6e9ec'); h.dot(0.7, 0.58, 19, '#5c3a28'); }, { ins: 0.15 });
  makeObj(scene, 'muellsack', 1, 1, 12, function (pc, ax, ay, P) { var h = HH(pc, P);
    h.kreis(0.4, 0.55, 4, 5, '#1a1c2c', 4); h.kreis(0.62, 0.45, 4, 5, '#262935', 4); h.kreis(0.52, 0.5, 8, 4, '#333c57', 3); h.dot(0.52, 0.5, 12, '#ffcd75'); h.dot(0.45, 0.52, 9, '#566c86'); }, { ins: 0.3 });
  makeObj(scene, 'blumenkuebel', 1, 1, 18, function (pc, ax, ay, P) { var h = HH(pc, P);
    box(pc, ax, ay, 0.2, 0.2, 0.8, 0.8, 0, 8, '#94b0c2', '#6b7a8f', '#7d93a8', '#c9d1da'); h.T(0.24, 0.24, 0.76, 0.76, 8.5, '#5c3a28');
    h.kreis(0.5, 0.5, 11, 8, '#2d8a4a', 4); h.kreis(0.45, 0.55, 13, 5, '#38b764', 3);
    [[0.35, 0.45], [0.6, 0.4], [0.5, 0.65], [0.65, 0.6], [0.4, 0.62]].forEach(function (b, i) { h.dot(b[0], b[1], 14 + (i % 2), ['#ef7d57', '#ffcd75', '#f4f4f4', '#b13e53', '#41a6f6'][i]); }); }, { ins: 0.2 });
  makeObj(scene, 'hydrant', 1, 1, 14, function (pc, ax, ay, P) { var h = HH(pc, P);
    box(pc, ax, ay, 0.42, 0.42, 0.58, 0.58, 0, 9, '#b13e53', '#8a2e40', '#9c3548', '#cf5a6e'); box(pc, ax, ay, 0.44, 0.44, 0.56, 0.56, 9, 3, '#cf5a6e');
    box(pc, ax, ay, 0.36, 0.47, 0.42, 0.53, 5, 2, '#8a2e40'); box(pc, ax, ay, 0.58, 0.47, 0.64, 0.53, 5, 2, '#9c3548'); }, { ins: 0.38 });
  makeObj(scene, 'briefkasten', 1, 1, 22, function (pc, ax, ay, P) { var h = HH(pc, P);
    h.ln(0.5, 0.5, 0, 0.5, 0.5, 10, '#566c86'); box(pc, ax, ay, 0.34, 0.36, 0.66, 0.64, 10, 10, '#ffcd75', '#e0a640', '#f0b85a'); h.L(0.4, 0.6, 0.641, 16, 17, '#1a1c2c'); h.L(0.42, 0.58, 0.642, 12, 13, '#1a1c2c'); }, { ins: 0.35 });
  makeObj(scene, 'bauzaun', 1, 1, 22, function (pc, ax, ay, P) { var h = HH(pc, P);
    box(pc, ax, ay, 0.0, 0.42, 0.12, 0.58, 0, 2, '#ef7d57'); box(pc, ax, ay, 0.88, 0.42, 1.0, 0.58, 0, 2, '#ef7d57');
    h.ln(0.03, 0.5, 2, 0.03, 0.5, 20, '#94b0c2'); h.ln(0.97, 0.5, 2, 0.97, 0.5, 20, '#94b0c2'); h.ln(0.03, 0.5, 20, 0.97, 0.5, 20, '#94b0c2'); h.ln(0.03, 0.5, 3, 0.97, 0.5, 3, '#94b0c2');
    for (var x = 0.1; x < 0.95; x += 0.1) h.ln(x, 0.5, 3, x, 0.5, 20, [148, 176, 194, 150]); for (var z = 6; z < 20; z += 4) h.ln(0.03, 0.5, z, 0.97, 0.5, z, [148, 176, 194, 150]);
    h.L(0.2, 0.8, 0.5, 9, 14, '#ffcd75'); }, { schatten: false });
  makeObj(scene, 'schubkarre', 1, 1, 12, function (pc, ax, ay, P) { var h = HH(pc, P);
    h.kreis(0.8, 0.5, 2, 2, '#1a1c2c'); box(pc, ax, ay, 0.3, 0.3, 0.75, 0.7, 3, 6, '#38b764', '#22663a', '#2d8a4a'); h.T(0.34, 0.34, 0.71, 0.66, 9, '#5c3a28');
    h.ln(0.3, 0.35, 4, 0.05, 0.35, 5, '#8a5a3c'); h.ln(0.3, 0.65, 4, 0.05, 0.65, 5, '#8a5a3c'); h.ln(0.32, 0.35, 3, 0.32, 0.35, 0, '#566c86'); h.ln(0.32, 0.65, 3, 0.32, 0.65, 0, '#566c86'); }, { ins: 0.25 });
  // ---- Ausstattung fuer glaubwuerdige Sets ----
  makeObj(scene, 'buecherregal', 1, 1, 36, function (pc, ax, ay, P) { var h = HH(pc, P);
    box(pc, ax, ay, 0.1, 0.25, 0.9, 0.75, 0, 34, '#8a5a3c', '#5c3a28', '#7a4f34', '#a87850');
    h.L(0.14, 0.86, 0.75, 2, 32, '#3d2a1e');
    for (var f = 0; f < 4; f++) { var z = 3 + f * 7; h.L(0.14, 0.86, 0.751, z, z + 1, '#a87850');
      for (var i = 0; i < 7; i++) { var x = 0.17 + i * 0.095, hb = 4 + ((i + f) % 3 === 0 ? 1 : 0); if ((i * 7 + f * 3) % 11 === 0) continue; h.L(x, x + 0.07, 0.752, z + 1, z + 1 + hb, ['#b13e53', '#3b5dc9', '#38b764', '#ffcd75', '#f4f4f4', '#5d275d', '#ef7d57'][(i * 3 + f) % 7]); } } });
  makeObj(scene, 'aktenschrank', 1, 1, 26, function (pc, ax, ay, P) { var h = HH(pc, P);
    box(pc, ax, ay, 0.2, 0.3, 0.8, 0.7, 0, 24, '#94b0c2', '#6b7a8f', '#7d93a8', '#c9d1da');
    for (var z = 2; z < 24; z += 6) { h.L(0.24, 0.76, 0.701, z, z + 5, '#7d93a8'); h.L(0.44, 0.56, 0.702, z + 3, z + 4, '#e6e9ec'); } });
  makeObj(scene, 'stehlampe', 1, 1, 38, function (pc, ax, ay, P) { var h = HH(pc, P);
    h.kreis(0.5, 0.5, 0, 3, '#333c57', 1); h.ln(0.5, 0.5, 0, 0.5, 0.5, 28, '#566c86');
    box(pc, ax, ay, 0.38, 0.38, 0.62, 0.62, 27, 8, '#fff1b8', '#f2d27a', '#ffe6a0'); h.L(0.38, 0.62, 0.62, 30, 31, '#ffffff'); }, { ins: 0.35 });
  makeObj(scene, 'sessel', 1, 1, 20, function (pc, ax, ay, P) {
    box(pc, ax, ay, 0.2, 0.2, 0.8, 0.8, 0, 7, '#5d275d', '#3d1a3d', '#4a2050');
    box(pc, ax, ay, 0.2, 0.2, 0.8, 0.36, 7, 10, '#7a3a7a', '#4a2050', '#5d275d');
    box(pc, ax, ay, 0.2, 0.36, 0.32, 0.8, 7, 4, '#7a3a7a', '#4a2050', '#5d275d'); box(pc, ax, ay, 0.68, 0.36, 0.8, 0.8, 7, 4, '#7a3a7a', '#4a2050', '#5d275d');
    box(pc, ax, ay, 0.32, 0.36, 0.68, 0.78, 7, 1, '#8a4a8a'); });
  makeObj(scene, 'couchtisch', 1, 1, 12, function (pc, ax, ay, P) { var h = HH(pc, P);
    [[0.25, 0.25], [0.7, 0.25], [0.25, 0.7], [0.7, 0.7]].forEach(function (b) { box(pc, ax, ay, b[0], b[1], b[0] + 0.05, b[1] + 0.05, 0, 6, '#5c3a28'); });
    box(pc, ax, ay, 0.2, 0.2, 0.8, 0.8, 6, 2, '#a87850', '#7a4f34', '#8a5a3c');
    h.T(0.3, 0.3, 0.5, 0.45, 8.5, '#f4f4f4'); h.T(0.32, 0.32, 0.48, 0.38, 8.6, '#b13e53'); h.kreis(0.62, 0.6, 10, 1, '#f4f4f4'); }, { ins: 0.2 });
  makeObj(scene, 'kaffee', 1, 1, 26, function (pc, ax, ay, P) { var h = HH(pc, P);
    box(pc, ax, ay, 0.1, 0.25, 0.9, 0.75, 0, 12, '#e6e9ec', '#b4c0cc', '#cfd6dd', '#f4f4f4');
    h.L(0.15, 0.48, 0.751, 2, 10, '#cfd6dd'); h.L(0.52, 0.85, 0.751, 2, 10, '#cfd6dd');
    box(pc, ax, ay, 0.2, 0.3, 0.5, 0.6, 12, 12, '#1a1c2c', '#262935', '#333c57'); h.L(0.25, 0.45, 0.601, 18, 22, '#ef7d57'); h.dot(0.35, 0.602, 14, '#73eff7');
    [[0.6, 0.45], [0.7, 0.55], [0.8, 0.4]].forEach(function (b, i) { box(pc, ax, ay, b[0], b[1], b[0] + 0.06, b[1] + 0.06, 12, 3, ['#f4f4f4', '#b13e53', '#41a6f6'][i]); }); });
  makeObj(scene, 'papierkorb', 1, 1, 10, function (pc, ax, ay, P) { var h = HH(pc, P);
    box(pc, ax, ay, 0.4, 0.4, 0.6, 0.6, 0, 7, '#566c86', '#333c57', '#475a73'); h.dot(0.5, 0.48, 8, '#f4f4f4'); h.dot(0.46, 0.5, 8, '#e6e9ec'); }, { ins: 0.38 });
  makeObj(scene, 'garderobe', 1, 1, 34, function (pc, ax, ay, P) { var h = HH(pc, P);
    h.kreis(0.5, 0.5, 0, 3, '#5c3a28', 1); h.ln(0.5, 0.5, 0, 0.5, 0.5, 30, '#8a5a3c');
    h.ln(0.5, 0.5, 28, 0.35, 0.5, 31, '#8a5a3c'); h.ln(0.5, 0.5, 28, 0.65, 0.5, 31, '#8a5a3c');
    box(pc, ax, ay, 0.32, 0.45, 0.48, 0.58, 14, 13, '#b13e53', '#8a2e40', '#9c3548'); box(pc, ax, ay, 0.52, 0.42, 0.66, 0.55, 16, 11, '#29366f', '#1d2350', '#333c57');
    h.kreis(0.62, 0.48, 30, 2, '#ffcd75', 1); }, { ins: 0.35 });
  makeObj(scene, 'case', 1, 1, 16, function (pc, ax, ay, P) { var h = HH(pc, P);
    box(pc, ax, ay, 0.15, 0.3, 0.85, 0.7, 0, 9, '#262935', '#1a1c2c', '#1f2230', '#566c86');
    box(pc, ax, ay, 0.25, 0.35, 0.75, 0.65, 9, 5, '#333c57', '#1a1c2c', '#262935', '#566c86');
    h.L(0.15, 0.85, 0.7, 4, 5, '#94b0c2'); h.L(0.42, 0.58, 0.701, 1, 3, '#94b0c2'); h.R(0.85, 0.3, 0.7, 4, 5, '#94b0c2'); h.dot(0.2, 0.701, 8, '#c9d1da'); h.dot(0.8, 0.701, 8, '#c9d1da'); }, { ins: 0.2 });
  makeObj(scene, 'sandsack', 1, 1, 8, function (pc, ax, ay, P) { var h = HH(pc, P);
    h.kreis(0.4, 0.55, 2, 4, '#8a6a4c', 2); h.kreis(0.62, 0.48, 2, 4, '#7a5c40', 2); h.kreis(0.5, 0.5, 5, 4, '#a88a60', 2); h.dot(0.5, 0.5, 7, '#c9a878'); }, { ins: 0.3 });
  makeObj(scene, 'busch', 1, 1, 18, function (pc, ax, ay, P) { var h = HH(pc, P);
    h.kreis(0.5, 0.5, 6, 9, '#22663a', 6); h.kreis(0.4, 0.55, 9, 6, '#2d8a4a', 5); h.kreis(0.6, 0.45, 11, 6, '#38b764', 5); h.kreis(0.55, 0.5, 14, 4, '#5ac06e', 3);
    h.dot(0.35, 0.55, 12, '#a7f070'); h.dot(0.65, 0.4, 15, '#a7f070'); }, { ins: 0.2 });
  makeObj(scene, 'laterne', 1, 1, 50, function (pc, ax, ay, P) { var h = HH(pc, P);
    box(pc, ax, ay, 0.42, 0.42, 0.58, 0.58, 0, 4, '#333c57'); h.ln(0.5, 0.5, 4, 0.5, 0.5, 42, '#333c57'); h.ln(0.52, 0.5, 4, 0.52, 0.5, 42, '#475a73');
    box(pc, ax, ay, 0.38, 0.38, 0.62, 0.62, 40, 6, '#fff1b8', '#ffcd75', '#ffe6a0'); box(pc, ax, ay, 0.34, 0.34, 0.66, 0.66, 46, 2, '#1a1c2c'); }, { ins: 0.38 });
  makeObj(scene, 'sonnenschirm', 1, 1, 40, function (pc, ax, ay, P) { var h = HH(pc, P);
    h.kreis(0.5, 0.5, 0, 3, '#566c86', 1); h.ln(0.5, 0.5, 0, 0.5, 0.5, 30, '#e6e9ec');
    var c = P(0.5, 0.5, 30); for (var j = 0; j < 9; j++) { var w = 2 + Math.round(j * 1.5); for (var i = -w; i <= w; i++) pc.px(c[0] + i, c[1] - 8 + j, (Math.floor((i + 40) / 5) % 2) ? '#f4f4f4' : '#b13e53'); }
    pc.rect(c[0] - 1, c[1] - 10, 2, 2, '#f4f4f4'); }, { ins: 0.35 });
  makeObj(scene, 'pavillon', 2, 2, 40, function (pc, ax, ay, P) { var h = HH(pc, P);
    [[0.15, 0.15], [1.85, 0.15], [0.15, 1.85], [1.85, 1.85]].forEach(function (b) { h.ln(b[0], b[1], 0, b[0], b[1], 26, '#c9d1da'); });
    pc.poly([P(0.05, 0.05, 26), P(1.95, 0.05, 26), P(1.95, 1.95, 26), P(0.05, 1.95, 26)], '#e6e9ec');
    pc.poly([P(0.05, 1.95, 26), P(1.95, 1.95, 26), P(1, 1, 38)], '#cfd6dd'); pc.poly([P(1.95, 0.05, 26), P(1.95, 1.95, 26), P(1, 1, 38)], '#f4f4f4');
    for (var u = 0.05; u < 1.95; u += 0.3) { h.L(u, Math.min(u + 0.15, 1.95), 1.95, 22, 26, '#b13e53'); h.R(1.95, u, Math.min(u + 0.15, 1.95), 22, 26, '#b13e53'); }
    h.L(0.05, 1.95, 1.95, 21, 22, '#8a2e40'); }, { ins: 0.05 });
  // --- Zahnpastafabrik (Die Sendung mit der Kuh: Sachgeschichte) ---
  // Fliessband (2x1): Gestell, dunkles Band, gestreifte Tuben in Reihe
  makeObj(scene, 'fliessband', 2, 1, 24, function (pc, ax, ay, P) { var h = HH(pc, P);
    [[0.15, 0.3], [1.85, 0.3], [0.15, 0.7], [1.85, 0.7]].forEach(function (q) { h.ln(q[0], q[1], 0, q[0], q[1], 10, '#566c86'); });
    box(pc, ax, ay, 0.05, 0.25, 1.95, 0.75, 10, 3, '#333c57', '#1a1c2c', '#262b44');
    for (var x = 0.2; x < 1.85; x += 0.3) { box(pc, ax, ay, x, 0.4, x + 0.18, 0.6, 13, 3, '#f4f4f4', '#cfd6dd', '#e6e9ec'); h.T(x + 0.04, 0.4, x + 0.08, 0.6, 16.1, '#b13e53'); h.T(x + 0.1, 0.4, x + 0.14, 0.6, 16.1, '#41a6f6'); }
    box(pc, ax, ay, 0.8, 0.2, 1.2, 0.8, 13, 9, '#94b0c2', '#566c86', '#7d93a8'); h.L(0.85, 1.15, 0.8, 16, 19, '#ef7d57'); }, { ins: 0.05 });
  // Riesen-Zahnpastatube (1x1): weiss mit roten und blauen Streifen, Kappe oben
  makeObj(scene, 'zahnpasta', 1, 1, 40, function (pc, ax, ay, P) { var h = HH(pc, P);
    box(pc, ax, ay, 0.3, 0.3, 0.7, 0.7, 0, 4, '#e6e9ec', '#b4c0cc', '#cfd6dd');
    box(pc, ax, ay, 0.32, 0.32, 0.68, 0.68, 4, 26, '#f4f4f4', '#cfd6dd', '#e6e9ec');
    [8, 16, 24].forEach(function (z, i) { h.L(0.32, 0.68, 0.68, z, z + 3, i % 2 ? '#41a6f6' : '#b13e53'); h.R(0.68, 0.32, 0.68, z, z + 3, i % 2 ? '#3b5dc9' : '#8a2e40'); });
    box(pc, ax, ay, 0.4, 0.4, 0.6, 0.6, 30, 6, '#38b764', '#257179', '#2d8a4a'); }, { ins: 0.28 });
  // --- Spassbad (Gallileo testet Wasserrutschen) ---
  // Wasserrutsche (2x2): Turm mit Leiter und Plattform, gelb-orange Rutschbahn windet sich nach vorne ins Landebecken
  makeObj(scene, 'rutsche', 2, 2, 64, function (pc, ax, ay, P) { var h = HH(pc, P);
    box(pc, ax, ay, 0.15, 1.55, 0.85, 1.95, 0, 2, '#41a6f6', '#29366f', '#3b5dc9', '#73eff7'); // Landebecken
    box(pc, ax, ay, 0.1, 0.1, 0.6, 0.6, 0, 46, '#d6dee6', '#94b0c2', '#b4c0cc');
    for (var z = 4; z < 44; z += 6) h.L(0.22, 0.48, 0.6, z, z + 1, '#566c86');
    box(pc, ax, ay, 0.05, 0.05, 0.68, 0.68, 46, 3, '#41a6f6', '#29366f', '#3b5dc9', '#73eff7');
    [[0.05, 0.05], [0.68, 0.05], [0.05, 0.68], [0.68, 0.68]].forEach(function (q) { h.ln(q[0], q[1], 49, q[0], q[1], 57, '#e6e9ec'); });
    h.ln(0.05, 0.68, 57, 0.68, 0.68, 57, '#e6e9ec'); h.ln(0.68, 0.05, 57, 0.68, 0.68, 57, '#e6e9ec');
    var eck = [[0.7, 0.3, 46], [1.0, 0.25, 42], [1.35, 0.25, 38], [1.7, 0.35, 34], [1.8, 0.65, 30], [1.8, 1.0, 25], [1.7, 1.3, 20], [1.45, 1.5, 15], [1.15, 1.6, 10], [0.85, 1.65, 6], [0.6, 1.7, 3]], pfad = [];
    for (var e = 0; e < eck.length - 1; e++) for (var t = 0; t < 1; t += 0.25) pfad.push([eck[e][0] + (eck[e + 1][0] - eck[e][0]) * t, eck[e][1] + (eck[e + 1][1] - eck[e][1]) * t, eck[e][2] + (eck[e + 1][2] - eck[e][2]) * t, e]);
    [2, 4, 6, 8].forEach(function (e) { var q = eck[e]; h.ln(q[0], q[1], 0, q[0], q[1], q[2], '#94b0c2'); }); // Stuetzen
    pfad.sort(function (a, b) { return (a[0] + a[1]) - (b[0] + b[1]); }).forEach(function (q) {
      var r = 0.13, g = q[3] % 2; box(pc, ax, ay, q[0] - r, q[1] - r, q[0] + r, q[1] + r, q[2], 4, g ? '#ffcd75' : '#ef7d57', g ? '#c9a050' : '#b13e53', g ? '#e0b860' : '#cf5a6e', false);
    });
    h.dot(0.5, 1.75, 3, '#c9f6fb'); h.dot(0.35, 1.7, 3, '#c9f6fb'); h.dot(0.7, 1.85, 3, '#c9f6fb'); h.dot(0.45, 1.7, 6, '#c9f6fb'); }, { ins: 0.05 });
  // Schwimmbecken (2x2): gekachelter Rand, Wasser mit Bahnenleine und Leiter
  makeObj(scene, 'becken', 2, 2, 12, function (pc, ax, ay, P) { var h = HH(pc, P);
    box(pc, ax, ay, 0, 0, 2, 2, 0, 3, '#e6e9ec', '#b4c0cc', '#cfd6dd');
    h.T(0.14, 0.14, 1.86, 1.86, 3, '#41a6f6');
    h.ln(0.14, 0.95, 3, 1.86, 0.95, 3, '#ef7d57'); h.ln(0.14, 1.0, 3, 1.86, 1.0, 3, '#f4f4f4');
    [[0.4, 0.45], [1.3, 0.4], [0.7, 1.45], [1.5, 1.4], [1.0, 0.6]].forEach(function (q) { h.ln(q[0], q[1], 3, q[0] + 0.18, q[1], 3, '#73eff7'); });
    h.ln(1.86, 1.4, 3, 1.86, 1.4, 11, '#94b0c2'); h.ln(1.86, 1.6, 3, 1.86, 1.6, 11, '#94b0c2'); }, { schatten: false });
  // Sonnenliege (1x1): weiss mit blauen Streifen, Rueckenlehne hochgestellt, Handtuch
  makeObj(scene, 'liege', 1, 1, 14, function (pc, ax, ay, P) { var h = HH(pc, P);
    [[0.15, 0.35], [0.85, 0.35], [0.15, 0.65], [0.85, 0.65]].forEach(function (q) { h.ln(q[0], q[1], 0, q[0], q[1], 4, '#94b0c2'); });
    box(pc, ax, ay, 0.1, 0.3, 0.9, 0.7, 4, 1, '#f4f4f4', '#cfd6dd', '#e6e9ec');
    for (var x = 0.3; x < 0.9; x += 0.16) h.T(x, 0.3, x + 0.07, 0.7, 5, '#41a6f6');
    box(pc, ax, ay, 0.1, 0.3, 0.24, 0.7, 5, 8, '#f4f4f4', '#cfd6dd', '#e6e9ec');
    h.T(0.5, 0.34, 0.75, 0.66, 5.2, '#ffcd75'); }, { ins: 0.25 });
  // Bademeister-Hochsitz (1x1): rot-weisse Stelzen, Sitz mit Lehne, Rettungsring
  makeObj(scene, 'hochsitz', 1, 1, 50, function (pc, ax, ay, P) { var h = HH(pc, P);
    [[0.2, 0.2], [0.8, 0.2], [0.2, 0.8], [0.8, 0.8]].forEach(function (q, i) { for (var z = 0; z < 30; z += 6) h.ln(q[0], q[1], z, q[0], q[1], z + 5, (z / 6) % 2 ? '#f4f4f4' : '#b13e53'); });
    for (var r = 5; r < 30; r += 6) h.L(0.3, 0.7, 0.8, r, r + 1, '#e6e9ec');
    box(pc, ax, ay, 0.15, 0.15, 0.85, 0.85, 30, 3, '#f4f4f4', '#cfd6dd', '#e6e9ec');
    box(pc, ax, ay, 0.15, 0.15, 0.85, 0.28, 33, 10, '#b13e53', '#8a2e40', '#9c3548');
    h.kreis(0.5, 0.86, 18, 4, '#ef7d57', 4); h.kreis(0.5, 0.86, 18, 2, '#f4f4f4', 2); h.kreis(0.5, 0.86, 18, 1, '#1a1c2c', 1); }, { ins: 0.15 });
  // T-Rex in Iso-Ansicht: Seitenprofil entlang der x-Achse geschert, mit Koerpertiefe, 1-px-Umriss (Fussabdruck 4x1)
  makeObj(scene, 'dino', 4, 1, 84, function (pc, ax, ay, P) {
    var d = new PC(66, 48), G = '#6f9a3a', GH = '#8cb84a', GD = '#4f6a2a', L = '#d8c080', LD = '#b8a060';
    function ell(cx, cy, rx, ry, c) {
      for (var y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (var x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        var u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry; if (u * u + v * v <= 1) d.px(x, y, c);
      }
    }
    // hinteres Bein (dunkler)
    d.poly([[22, 31], [29, 31], [28, 41], [25, 43], [22, 43]], GD); d.rect(19, 42, 9, 3, GD);
    // Schwanz
    d.poly([[1, 28], [8, 23], [18, 19], [28, 18], [28, 33], [18, 32], [9, 31], [2, 30]], G);
    // Koerper, Hals, Kopf
    ell(32, 25, 13, 9, G);
    d.poly([[37, 21], [40, 11], [49, 10], [47, 24]], G);
    d.poly([[35, 5], [39, 1], [53, 1], [59, 4], [60, 9], [47, 10], [44, 13], [38, 13], [35, 10]], G);
    d.poly([[41, 12], [57, 12], [56, 15], [43, 16]], G);
    // Licht oben, Bauch, Flecken
    d.poly([[4, 27], [10, 23], [20, 20], [30, 18], [38, 17], [38, 19], [20, 22], [8, 26]], GH);
    d.rect(39, 2, 14, 1, GH); d.rect(37, 3, 4, 1, GH);
    ell(38, 28, 6, 4.5, L); ell(39, 30, 4, 2.5, LD); d.rect(44, 18, 3, 5, L);
    [[14, 24], [20, 22], [26, 21], [32, 19], [24, 26], [11, 27]].forEach(function (f) { d.rect(f[0], f[1], 2, 1, GD); });
    // Maul mit Zaehnen, Auge, Nasenloch
    d.rect(44, 11, 15, 1, '#1a1c2c');
    for (var x = 46; x < 58; x += 2) { d.px(x, 10, '#f4f4f4'); d.px(x + 1, 12, '#f4f4f4'); }
    d.rect(45, 3, 3, 3, '#ffcd75'); d.px(46, 4, '#1a1c2c'); d.rect(44, 2, 5, 1, GD);
    d.px(57, 5, GD);
    // Aermchen
    d.poly([[45, 21], [49, 23], [50, 25], [48, 25], [44, 23]], GD); d.px(50, 26, '#f4f4f4');
    // vorderes Bein mit Oberschenkel
    ell(31, 30, 7, 6, GD); ell(31, 29, 6, 5, G);
    d.poly([[29, 33], [36, 33], [36, 42], [33, 43], [30, 43]], G); d.rect(28, 43, 11, 2, G);
    d.rect(29, 34, 1, 8, GH);
    d.px(38, 45, '#f4f4f4'); d.px(36, 45, '#f4f4f4'); d.px(27, 44, '#f4f4f4');
    // Scherung: jede Spalte x um x/2 nach unten (Iso-Steigung), dunkle Rueckseite leicht nach hinten versetzt
    var e = new PC(74, 90);
    function kopie(dx, dy, f) {
      for (var y = 0; y < d.h; y++) for (var x = 0; x < d.w; x++) {
        var k = (y * d.w + x) * 4; if (!d.d[k + 3]) continue;
        e.px(x + dx, y + Math.floor(x / 2) + dy, [Math.round(d.d[k] * f), Math.round(d.d[k + 1] * f), Math.round(d.d[k + 2] * f), 255]);
      }
    }
    kopie(0, 3, 1);
    e.outlineWeich(0.42, 235);
    var g0 = -0.05, offX = ax + (g0 - 0.6) * 16, offY = ay + (g0 + 0.6) * 8 - 48;
    pc.poly([P(0.9, 0.3, 0), P(3.3, 0.3, 0), P(3.3, 0.95, 0), P(0.9, 0.95, 0)], [12, 14, 28, 70]);
    for (var y2 = 0; y2 < e.h; y2++) for (var x2 = 0; x2 < e.w; x2++) {
      var k2 = (y2 * e.w + x2) * 4; if (e.d[k2 + 3]) pc.px(offX + x2, offY + y2, [e.d[k2], e.d[k2 + 1], e.d[k2 + 2], e.d[k2 + 3]]);
    }
  }, { schatten: false });
  makeObj(scene, 'farn', 1, 1, 20, function (pc, ax, ay, P) {
    var c = P(0.5, 0.5, 0);
    [[-12, -8], [11, -9], [-7, -16], [6, -17], [0, -19], [-14, -2], [13, -3]].forEach(function (b, i) {
      pc.line(c[0], c[1], c[0] + b[0], c[1] + b[1], i % 2 ? '#2d8a4a' : '#38b764');
      for (var k = 1; k < 4; k++) { var x = c[0] + b[0] * k / 4, y = c[1] + b[1] * k / 4; pc.px(x - 1, y - 1, '#5ac06e'); pc.px(x + 1, y - 1, '#22663a'); } }); });
  makeObj(scene, 'tor', 3, 1, 50, function (pc, ax, ay, P) { var h = HH(pc, P);
    box(pc, ax, ay, 0.1, 0.38, 0.4, 0.62, 0, 40, '#8a5a3c', '#5c3a28', '#7a4f34'); box(pc, ax, ay, 2.6, 0.38, 2.9, 0.62, 0, 40, '#8a5a3c', '#5c3a28', '#7a4f34');
    for (var z = 6; z < 40; z += 8) { h.L(0.1, 0.4, 0.62, z, z + 1, '#5c3a28'); h.L(2.6, 2.9, 0.62, z, z + 1, '#5c3a28'); }
    box(pc, ax, ay, 0.0, 0.34, 3.0, 0.66, 40, 8, '#a87850', '#7a4f34', '#8a5a3c');
    h.schild(0.35, 2.65, 0.66, 40, 48, '#1a1c2c', '#ffcd75', 'JURASSIC');
    h.ln(0.4, 0.5, 30, 0.7, 0.5, 40, '#5c3a28'); h.ln(2.6, 0.5, 30, 2.3, 0.5, 40, '#5c3a28');
    [[0.25, 46], [2.75, 46]].forEach(function (f) { h.kreis(f[0], 0.5, f[1] + 2, 2, '#ef7d57'); h.kreis(f[0], 0.5, f[1] + 4, 1, '#ffcd75'); }); }, { ins: 0.2 });
  makeObj(scene, 'stromzaun', 1, 1, 26, function (pc, ax, ay, P) { var h = HH(pc, P);
    box(pc, ax, ay, 0.45, 0.1, 0.55, 0.2, 0, 24, '#566c86'); box(pc, ax, ay, 0.45, 0.8, 0.55, 0.9, 0, 24, '#566c86');
    for (var z = 4; z < 24; z += 4) h.ln(0.5, 0.15, z, 0.5, 0.85, z, '#94b0c2');
    h.R(0.55, 0.35, 0.65, 18, 22, '#ffcd75'); h.dot(0.551, 0.5, 20, '#1a1c2c'); }, { ins: 0.35 });
}

// ---------- Hintergrund (Boden und Waende) je Auftrag ----------
DS.MAP_W = 12; DS.MAP_H = 11; DS.WALL_H = 36;
DS.ZONES = {
  buero: { name: 'Büro', x0: 0, y0: 0, x1: 3, y1: 4, spot: [1.5, 2.6], door: [2, 4] },
  foyer: { name: 'Foyer', x0: 4, y0: 0, x1: 7, y1: 4, spot: [5.4, 2.2], door: [5, 4] },
  kantine: { name: 'Kantine', x0: 0, y0: 6, x1: 3, y1: 10, spot: [2.4, 9.6], door: [2, 6] },
  meeting: { name: 'Meeting', x0: 4, y0: 6, x1: 7, y1: 10, spot: [5.6, 9.7], door: [5, 6] },
  aussen: { name: 'Außen', x0: 8, y0: 0, x1: 11, y1: 10, spot: [9.6, 3.4], door: [8, 5] }
};
DS.zoneAt = function (gx, gy) {
  if (gy >= 5 && gy < 6 && gx < 8) return 'flur';
  for (var k in DS.ZONES) { var z = DS.ZONES[k]; if (gx >= z.x0 && gx <= z.x1 && gy >= z.y0 && gy <= z.y1) return k; }
  return 'flur';
};

// Wanddeko: [seite 'h' (hinten, entlang x) | 'l' (links, entlang y), position, art, farbe]
function wandDeko(pc, P, w) {
  var seite = w[0], u = w[1], art = w[2], f = w[3] || '#3b5dc9';
  function Pw(a, z) { return seite === 'h' ? P(a, 0, z) : P(0, a, z); }
  function feld(a0, a1, z0, z1, c) { pc.poly([Pw(a0, z0), Pw(a1, z0), Pw(a1, z1), Pw(a0, z1)], c); }
  function linie(a0, z0, a1, z1, c) { var p = Pw(a0, z0), q = Pw(a1, z1); pc.line(p[0], p[1], q[0], q[1], c); }
  var sl = seite === 'h' ? 0.5 : -0.5;
  if (art === 'bild') { feld(u, u + 0.6, 13, 26, '#5c3a28'); feld(u + 0.06, u + 0.54, 14.5, 24.5, '#94e0f0'); feld(u + 0.06, u + 0.54, 14.5, 18.5, f); linie(u + 0.1, 18, u + 0.3, 22, shade(f, 0.7)); linie(u + 0.3, 22, u + 0.5, 18, shade(f, 0.7)); var so = Pw(u + 0.42, 23); pc.px(so[0], so[1], '#ffcd75'); }
  else if (art === 'poster') { feld(u, u + 0.45, 10, 28, f); feld(u + 0.05, u + 0.4, 22, 26.5, '#f4f4f4'); feld(u + 0.08, u + 0.37, 12, 20, shade(f, 0.7)); var pp = Pw(u + 0.12, 16); pc.px(pp[0], pp[1], '#ffcd75'); }
  else if (art === 'tafel') { feld(u, u + 1.1, 10, 27, '#c9d1da'); feld(u + 0.05, u + 1.05, 11, 26, '#f4f4f4'); linie(u + 0.15, 23, u + 0.6, 23, '#3b5dc9'); linie(u + 0.15, 20, u + 0.8, 20, '#1a1c2c'); linie(u + 0.15, 17, u + 0.5, 17, '#b13e53'); linie(u + 0.6, 14, u + 0.95, 19, '#38b764'); }
  else if (art === 'brett') { feld(u, u + 0.9, 19, 20, '#8a5a3c'); for (var i = 0; i < 6; i++) { var a = u + 0.08 + i * 0.13; feld(a, a + 0.09, 20, 24 + (i % 3), BUNT[(i * 3 + Math.round(u * 7)) % BUNT.length]); } }
  else if (art === 'monitor') { feld(u, u + 0.8, 14, 26, '#1a1c2c'); feld(u + 0.05, u + 0.75, 15, 25, f); linie(u + 0.1, 17, u + 0.6, 23, shade(f, 1.3)); }
  else if (art === 'urkunde') { feld(u, u + 0.3, 16, 24, '#c9a050'); feld(u + 0.04, u + 0.26, 17, 23, '#fff1d0'); linie(u + 0.08, 21, u + 0.22, 21, '#566c86'); linie(u + 0.08, 19, u + 0.2, 19, '#566c86'); }
  else if (art === 'leuchte') { feld(u, u + 0.2, 26, 30, '#ffcd75'); feld(u + 0.06, u + 0.14, 24, 26, '#566c86'); }
  else if (art === 'spiegel') { feld(u, u + 0.4, 8, 28, '#c9d1da'); feld(u + 0.04, u + 0.36, 9, 27, '#b8e6f2'); linie(u + 0.1, 12, u + 0.25, 24, '#f4f4f4'); }
  else if (art === 'banner') { feld(u, u + 0.7, 12, 30, f); feld(u, u + 0.7, 28, 30, shade(f, 0.7)); feld(u + 0.1, u + 0.6, 16, 24, shade(f, 1.25)); }
  else if (art === 'schild') { var t = w[4] || 'EXIT', bw = (DS.miniBreite(t) + 4) / 16; feld(u, u + bw, 29, 36, f); linie(u, 29, u + bw, 29, shade(f, 0.6)); var q = Pw(u + 2 / 16, 35); pc.textMini(t, q[0], q[1], '#f4f4f4', sl); }
  else if (art === 'gitter') { for (var g = 0; g <= 6; g++) linie(u + g * 0.15, 2, u + g * 0.15, 30, '#566c86'); linie(u, 30, u + 0.9, 30, '#566c86'); linie(u, 16, u + 0.9, 16, '#566c86'); }
  else if (art === 'graffiti') { feld(u + 0.1, u + 0.9, 6, 14, f); feld(u + 0.25, u + 0.6, 9, 18, shade(f, 1.3)); linie(u, 10, u + 1, 16, '#ffcd75'); linie(u + 0.2, 20, u + 0.8, 8, '#f4f4f4'); }
  else if (art === 'kacheln') { for (var k = 0; k < 4; k++) linie(u, 4 + k * 4, u + 1, 4 + k * 4, shade(f, 0.85)); }
}
// Logo-Schild des Auftrags: grosse Werbetafel ausserhalb des Spielfelds, oben links neben dem Gelaende
function logoSchild(pc, P, client, SET) {
  var L = SET.logo || {}, logo = client.logo, st = DS.kundeStufe ? DS.STUFEN[DS.kundeStufe(client)] : null;
  var unter = (L.unter || (st ? st.name : '')).toUpperCase();
  var bw = Math.max(logo.length * 6 + 2, DS.miniBreite(unter)) + 14, len = bw / 16;
  var gx = L.x != null ? L.x : -3.2, ya = L.y != null ? L.y : 4.4, yb = ya + len, z0 = 18, z1 = 41;
  var farbe = rgba(client.farbe || 'b'), stil = L.stil || 'tafel';
  function Q(y, z) { return P(gx, y, z); }
  function feld(y0, y1, za, zb, c) { pc.poly([Q(y0, za), Q(y1, za), Q(y1, zb), Q(y0, zb)], c); }
  // Schatten am Boden
  pc.poly([P(gx - 0.15, ya, 0), P(gx + 0.35, ya, 0), P(gx + 0.35, yb, 0), P(gx - 0.15, yb, 0)], [12, 14, 28, 80]);
  // Pfosten bzw. Gerueststangen
  var pf = stil === 'holz' ? '#5c3a28' : (stil === 'neon' ? '#262935' : '#566c86');
  [ya + 0.35, yb - 0.35].forEach(function (y) { var a = Q(y, 0), b = Q(y, z0 + 2); pc.rect(a[0] - 1, b[1], 3, a[1] - b[1], pf); pc.line(a[0] - 1, b[1], a[0] - 1, a[1], shade(pf, 1.3)); });
  if (stil !== 'holz') { var s1 = Q(ya + 0.35, 6), s2 = Q(yb - 0.35, 14); pc.line(s1[0], s1[1], s2[0], s2[1], pf); var s3 = Q(ya + 0.35, 14), s4 = Q(yb - 0.35, 6); pc.line(s3[0], s3[1], s4[0], s4[1], pf); }
  // Tafel mit Rahmen und Oberkante
  var rahmen = stil === 'holz' ? '#8a5a3c' : (stil === 'neon' ? '#1a1c2c' : '#e6e9ec');
  feld(ya, yb, z0, z1, rahmen);
  pc.poly([Q(ya, z1), Q(yb, z1), P(gx - 0.12, yb, z1), P(gx - 0.12, ya, z1)], shade(rahmen, 1.15));
  feld(ya + 0.08, yb - 0.08, z0 + 2, z1 - 2, [farbe[0], farbe[1], farbe[2], 255]);
  feld(ya + 0.08, yb - 0.08, z0 + 2, z0 + 9, shade([farbe[0], farbe[1], farbe[2], 255], 0.6));
  if (stil === 'neon') { feld(ya + 0.02, yb - 0.02, z1 - 1, z1, '#73eff7'); feld(ya + 0.02, yb - 0.02, z0, z0 + 1, '#ef7d57'); }
  // Schrift: Logo gross, Auftragsart klein (Ebene zeigt nach rechts unten -> Steigung -0,5)
  var lw = logo.length * 6 - 1, y0 = yb - (len - lw / 16) / 2, q = Q(y0, z1 - 4);
  pc.text(logo, q[0] + 1, q[1] + 1, [20, 20, 30, 255], -0.5); pc.text(logo, q[0], q[1], '#f4f4f4', -0.5);
  var uw = DS.miniBreite(unter), y1 = yb - (len - uw / 16) / 2, q2 = Q(y1, z0 + 8);
  pc.textMini(unter, q2[0], q2[1], '#ffcd75', -0.5);
  // Lampen oben
  [ya + 0.5, yb - 0.5].forEach(function (y) { var a = Q(y, z1 + 1); pc.rect(a[0] - 1, a[1] - 3, 3, 3, '#333c57'); pc.px(a[0], a[1] - 1, '#ffcd75'); });
}

DS.makeBackground = function (scene, key, client) {
  var W = 480, H = 230, ox = 232, oy = 40;
  var pc = new PC(W, H);
  var P = function (x, y, z) { return iso(ox, oy, x, y, z); };
  function rnd(i, j, s) { var n = Math.sin(i * 127.1 + j * 311.7 + (s || 0) * 74.7) * 43758.5453; return n - Math.floor(n); }
  var mname = DS.kundeStufe ? DS.STUFEN[DS.kundeStufe(client)].motiv : 'firma';
  var env = DS.UMGEBUNG[client.id] || DS.UMGEBUNG['m_' + mname] || DS.UMGEBUNG.kowalski, inn = env.innen;
  var SETU = DS.SETS && DS.SETS[client.id];
  if (SETU && SETU.umgebung) env = { feld: SETU.umgebung.feld || env.feld, bauten: SETU.umgebung.bauten || env.bauten, innen: inn, ring: SETU.umgebung.ring, strasse: SETU.umgebung.strasse };
  // --- Umgebung: Boden rund ums Gelaende ---
  pc.rect(0, 0, W, H, '#30343f');
  for (var ey = -16; ey < 28; ey++) for (var ex = -16; ex < 30; ex++) {
    if (ex >= 0 && ex < DS.MAP_W && ey >= 0 && ey < DS.MAP_H) continue;
    var q0 = P(ex, ey), qc = P(ex + 0.5, ey + 0.5);
    if (qc[0] < -20 || qc[0] > W + 20 || qc[1] < -20 || qc[1] > H + 20) continue;
    var ring = ex >= -1 && ex <= DS.MAP_W && ey >= -1 && ey <= DS.MAP_H;
    var strasse = (ey === DS.MAP_H + 1 || ey === DS.MAP_H + 2) || (ex === DS.MAP_W + 1 || ex === DS.MAP_W + 2);
    if (env.strasse === false) strasse = false;
    if (env.ring === false) ring = false;
    var ec = ring ? (env.ring ? env.ring[(ex + ey) & 1] : (((ex + ey) & 1) ? '#9aa1ab' : '#8f96a1')) : (strasse ? '#3d414b' : env.feld(ex, ey, rnd(ex, ey, 3)));
    pc.poly([P(ex, ey), P(ex + 1, ey), P(ex + 1, ey + 1), P(ex, ey + 1)], ec);
    if (strasse && !ring) {
      if (ey === DS.MAP_H + 1 && (ex & 1) && !(ex === DS.MAP_W + 1 || ex === DS.MAP_W + 2)) { var m1 = P(ex + 0.2, ey + 1), m2 = P(ex + 0.7, ey + 1); pc.line(m1[0], m1[1], m2[0], m2[1], '#d9d3c0'); }
      if (ex === DS.MAP_W + 1 && (ey & 1) && !(ey === DS.MAP_H + 1 || ey === DS.MAP_H + 2)) { var m3 = P(ex + 1, ey + 0.2), m4 = P(ex + 1, ey + 0.7); pc.line(m3[0], m3[1], m4[0], m4[1], '#d9d3c0'); }
    }
    if (ring && !env.ring) { var k0 = P(ex, ey); pc.px(k0[0], k0[1], '#7d838d'); }
  }
  // Bordsteinkanten
  if (env.strasse !== false) (function () { var a = P(-1, DS.MAP_H + 1), b = P(DS.MAP_W + 1, DS.MAP_H + 1), c = P(DS.MAP_W + 1, -1);
    pc.line(a[0], a[1], b[0], b[1], '#c9ccd2'); pc.line(b[0], b[1], c[0], c[1], '#c9ccd2'); })();
  // Gebaeude (von hinten nach vorne)
  env.bauten.slice().sort(function (a, b) { return (a.x0 + a.y0) - (b.x0 + b.y0); }).forEach(function (b) { bau(pc, P, b, rnd); });
  // Umfeld-Requisiten (hinter/links vom Gelaende) direkt ins Bild malen: so verdecken Waende sie korrekt
  ((DS.SETS && DS.SETS[client.id] && DS.SETS[client.id].umfeld) || []).forEach(function (m) {
    var k = m[3] === 'd' && DS.objDefs[m[0] + '_d'] ? m[0] + '_d' : m[0], d = DS.objDefs[k];
    if (!d || !scene.textures.exists(k)) return;
    var img = scene.textures.get(k).getSourceImage(), cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height;
    var g = cv.getContext('2d'); g.drawImage(img, 0, 0); var px = g.getImageData(0, 0, img.width, img.height).data;
    var q = P(m[1], m[2]), lx = Math.round(q[0] - d.ox * img.width), ly = Math.round(q[1] - d.oy * img.height);
    for (var yy = 0; yy < img.height; yy++) for (var xx = 0; xx < img.width; xx++) {
      var i = (yy * img.width + xx) * 4, a = px[i + 3]; if (!a) continue;
      if (a >= 250) pc.px(lx + xx, ly + yy, [px[i], px[i + 1], px[i + 2], 255]); else pc.blend(lx + xx, ly + yy, [px[i], px[i + 1], px[i + 2], 255], a / 255);
    }
  });
  // Umgebung zuruecknehmen: Gelaende selbst soll leuchten
  pc.toene(0.74, '#29366f', 0.12);
  logoSchild(pc, P, client, (DS.SETS && DS.SETS[client.id]) || {});
  // Schlagschatten des Gebaeudes nach rechts unten
  for (var sy2 = 0; sy2 < 3; sy2++) { var s1 = P(-0.2, DS.MAP_H + 0.1 + sy2 * 0.25), s2 = P(DS.MAP_W + 0.1 + sy2 * 0.25, DS.MAP_H + 0.1 + sy2 * 0.25), s3 = P(DS.MAP_W + 0.1 + sy2 * 0.25, -0.2);
    pc.line(s1[0], s1[1], s2[0], s2[1], [20, 22, 34, 255]); pc.line(s2[0], s2[1], s3[0], s3[1], [20, 22, 34, 255]); }
  // ---------- Das Set selbst: Boeden, Waende, Logo (pro Kunde eigenes Set, sonst Motiv-Standard) ----------
  var SET = (DS.SETS && DS.SETS[client.id]) || {};
  var typ = SET.typ || 'innen';
  var B = SET.boden || {};
  // Standardboeden aus der bisherigen Motiv-Einrichtung
  var std = {
    buero: { c: [inn.buero[0], inn.buero[1]], m: 'teppich', t: inn.buero[2] },
    foyer: { c: [inn.foyer[0], inn.foyer[1]], m: 'fliesen', t: inn.foyer[2] },
    kantine: { c: inn.kantine || ['#f4f4f4', '#c9d3dc'], m: inn.tupfer ? 'raster' : 'fliesen', t: inn.tupfer },
    meeting: { c: inn.meeting ? [inn.meeting[0], inn.meeting[1]] : ['#9c6b45', '#9c6b45'], m: (!inn.meeting || inn.meeting[2]) ? 'holz' : 'beton', t: inn.meeting ? inn.meeting[2] : '#86593a' },
    flur: { c: [inn.flur || '#7f8796', inn.flur || '#7f8796'], m: 'glatt' },
    aussen: { c: inn.aussen || [DS.PAL.as, DS.PAL.as2], m: 'asphalt', t: inn.aussenTupfer || '#555b69', n: inn.aussenPunkte || 3, linien: inn.parkplatz !== false },
    streifen: { c: inn.streifen || [DS.PAL.gl, '#2f9450'], m: inn.streifen ? 'glatt' : 'gras', t: DS.PAL.lg }
  };
  function bodenSpec(z, gx) { if (z === 'aussen' && gx === 8) return B.streifen || (typ === 'aussen' ? B.aussen : null) || std.streifen; return B[z] || std[z]; }
  DS._bodenSpec = DS._bodenSpec || {}; DS._bodenSpec[client.id] = bodenSpec;
  function zeichneBoden(gx, gy, z) {
    var sp = bodenSpec(z, gx), even = (gx + gy) % 2 === 0, m = sp.m || 'glatt';
    var c = sp.c[even ? 0 : 1];
    if (m === 'raster') c = (sp.bunt || ['#5d275d', '#29366f', '#257179', '#b13e53'])[Math.floor(rnd(gx, gy, 7) * (sp.bunt ? sp.bunt.length : 4))];
    if (m === 'gras' || m === 'sand' || m === 'erde' || m === 'schnee') c = sp.c[rnd(gx, gy, 2) < 0.5 ? 0 : 1];
    pc.poly([P(gx, gy), P(gx + 1, gy), P(gx + 1, gy + 1), P(gx, gy + 1)], c);
    var n = sp.n || ({ teppich: 10, gras: 9, sand: 7, erde: 6, schnee: 5, asphalt: 3, beton: 3, fliesen: 2, buehne: 4, raster: 2 })[m] || 0;
    for (var k = 0; k < n; k++) {
      var p = P(gx + rnd(gx, gy, k), gy + rnd(gy, gx, k + 9));
      var tc = sp.t || shade(c, 1.15);
      if (m === 'gras') tc = k % 3 ? (sp.t || '#5ac06e') : shade(c, 0.8);
      if (m === 'buehne') tc = BUNT[(k + gx) % BUNT.length];
      pc.px(p[0], p[1], tc);
      if (m === 'gras' && k % 3 === 0) pc.px(p[0], p[1] - 1, tc);
    }
    if (m === 'holz') for (var s = 1; s < 4; s++) { var a = P(gx + s / 4, gy), b = P(gx + s / 4, gy + 1); pc.line(a[0], a[1], b[0], b[1], sp.t || shade(c, 0.85)); }
    if (m === 'fliesen' && sp.fugen) { var f1 = P(gx, gy), f2 = P(gx + 1, gy), f3 = P(gx, gy + 1); pc.line(f1[0], f1[1], f2[0], f2[1], sp.fugen); pc.line(f1[0], f1[1], f3[0], f3[1], sp.fugen); }
    if (m === 'asphalt' && sp.linien && gx >= 9 && gy % 3 === 0) { var l1 = P(gx + 0.1, gy), l2 = P(gx + 0.9, gy); pc.line(l1[0], l1[1], l2[0], l2[1], DS.PAL.w); }
    if (m === 'spur' && gx >= 9 && (gy & 1)) { var s1 = P(gx + 0.5, gy + 0.2), s2 = P(gx + 0.5, gy + 0.7); pc.line(s1[0], s1[1], s2[0], s2[1], '#f4f4f4'); }
  }
  for (var gy = 0; gy < DS.MAP_H; gy++) for (var gx = 0; gx < DS.MAP_W; gx++) zeichneBoden(gx, gy, DS.zoneAt(gx, gy));
  // Teppiche / Bodenmarkierungen: [x0, y0, x1, y1, farbe, rand]
  (SET.teppich || []).forEach(function (t) {
    if (t[6] === 'beet') { // Pflanzbeet: Bordstein, Erde, Gras
      pc.poly([P(t[0], t[1]), P(t[2], t[1]), P(t[2], t[3]), P(t[0], t[3])], '#b4c0cc');
      pc.poly([P(t[0] + 0.08, t[1] + 0.08), P(t[2] - 0.08, t[1] + 0.08), P(t[2] - 0.08, t[3] - 0.08), P(t[0] + 0.08, t[3] - 0.08)], t[4] || '#3f9a5a');
      for (var bx = t[0] + 0.15; bx < t[2] - 0.1; bx += 0.21) for (var by = t[1] + 0.2; by < t[3] - 0.1; by += 0.33) { var bq = P(bx + rnd(bx * 9, by * 7, 1) * 0.1, by); pc.px(bq[0], bq[1], '#5ac06e'); pc.px(bq[0], bq[1] - 1, '#5ac06e'); }
      return;
    }
    if (t[6] === 'strasse' || t[6] === 'schotter') { // Zufahrt: Asphalt mit Kante bzw. Schotterflaeche
      var sch = t[6] === 'schotter';
      pc.poly([P(t[0], t[1]), P(t[2], t[1]), P(t[2], t[3]), P(t[0], t[3])], sch ? '#8a8072' : '#5d626b');
      pc.poly([P(t[0] + 0.06, t[1] + 0.06), P(t[2] - 0.06, t[1] + 0.06), P(t[2] - 0.06, t[3] - 0.06), P(t[0] + 0.06, t[3] - 0.06)], sch ? '#a69a88' : '#4a4f5c');
      for (var sx = t[0] + 0.1; sx < t[2] - 0.05; sx += 0.17) for (var sy = t[1] + 0.12; sy < t[3] - 0.05; sy += 0.23) { var sq = P(sx + rnd(sx * 5, sy * 3, 4) * 0.08, sy); pc.px(sq[0], sq[1], sch ? (rnd(sx, sy, 6) < 0.5 ? '#c9bfae' : '#7a7062') : '#555b69'); }
      return;
    }
    if (t[6] === 'gleis') { // Schotter, Schwellen, Schienen entlang x
      pc.poly([P(t[0], t[1] + 0.1), P(t[2], t[1] + 0.1), P(t[2], t[3] - 0.1), P(t[0], t[3] - 0.1)], '#7d838d');
      for (var g = t[0] + 0.1; g < t[2]; g += 0.25) { var s1 = P(g, t[1] + 0.2), s2 = P(g, t[3] - 0.2); pc.line(s1[0], s1[1], s2[0], s2[1], t[4]); pc.line(s1[0] + 1, s1[1], s2[0] + 1, s2[1], t[4]); }
      [0.35, 0.65].forEach(function (v) { var r1 = P(t[0], t[1] + v), r2 = P(t[2], t[1] + v); pc.line(r1[0], r1[1], r2[0], r2[1], '#c9d1da'); pc.line(r1[0], r1[1] - 1, r2[0], r2[1] - 1, '#94b0c2'); });
      return;
    }
    pc.poly([P(t[0], t[1]), P(t[2], t[1]), P(t[2], t[3]), P(t[0], t[3])], t[5] || shade(t[4], 0.75));
    pc.poly([P(t[0] + 0.1, t[1] + 0.1), P(t[2] - 0.1, t[1] + 0.1), P(t[2] - 0.1, t[3] - 0.1), P(t[0] + 0.1, t[3] - 0.1)], t[4]);
    if (!t[6]) for (var u = t[0] + 0.25; u < t[2] - 0.2; u += 0.25) { var q = P(u, t[1] + 0.1), r = P(u, t[1] + 0.18); pc.px(q[0], q[1], shade(t[4], 1.2)); pc.px(r[0], r[1], shade(t[4], 1.2)); }
  });
  var WH = DS.WALL_H, W2 = SET.waende || {};
  var wandH = W2.hinten || inn.wandHinten, wandL = W2.links || inn.wandLinks, fenster = W2.fenster !== false && typ === 'innen';
  function wandMuster(Pw, x0, laenge, seite, farbe) {
    if (W2.stil === 'ziegel') for (var zz = 4; zz < WH; zz += 4) for (var u = 0; u < laenge; u += 0.25) { var a = Pw(x0 + u + ((zz / 4) & 1) * 0.125, zz), b = Pw(x0 + u + 0.2 + ((zz / 4) & 1) * 0.125, zz); pc.line(a[0], a[1], b[0], b[1], shade(farbe, 0.8)); }
    if (W2.stil === 'kacheln') for (var z2 = 4; z2 < 20; z2 += 4) { var a2 = Pw(x0, z2), b2 = Pw(x0 + laenge, z2); pc.line(a2[0], a2[1], b2[0], b2[1], shade(farbe, 0.88)); }
    if (W2.stil === 'vorhang') for (var u2 = 0.1; u2 < laenge; u2 += 0.2) { var a3 = Pw(x0 + u2, 2), b3 = Pw(x0 + u2, WH - 2); pc.line(a3[0], a3[1], b3[0], b3[1], shade(farbe, 0.75)); }
    if (W2.stil === 'holzwand') for (var z3 = 6; z3 < WH; z3 += 6) { var a4 = Pw(x0, z3), b4 = Pw(x0 + laenge, z3); pc.line(a4[0], a4[1], b4[0], b4[1], shade(farbe, 0.8)); }
  }
  if (typ !== 'aussen') {
    // Trennlinien der Raeume (Fussleisten)
    var fl = SET.fussleiste || 'dk';
    function edgeLine(x0, y0, x1, y1, c) { var a = P(x0, y0), b = P(x1, y1); pc.line(a[0], a[1], b[0], b[1], c); }
    if (SET.raeume !== false) {
      edgeLine(0, 5, 2, 5, fl); edgeLine(3, 5, 5, 5, fl); edgeLine(6, 5, 8, 5, fl);
      edgeLine(0, 6, 2, 6, fl); edgeLine(3, 6, 5, 6, fl); edgeLine(6, 6, 8, 6, fl);
      edgeLine(4, 0, 4, 5, fl); edgeLine(4, 6, 4, 11, fl);
    }
    // Hintere Waende
    for (var x = 0; x < 8; x++) {
      var A = P(x, 0, 0), B2 = P(x + 1, 0, 0), C = P(x + 1, 0, WH), D = P(x, 0, WH), wf = x >= 4 ? wandH[1] : wandH[0];
      pc.poly([A, B2, C, D], wf);
      wandMuster(function (u, zz) { return P(u, 0, zz); }, x, 1, 'h', wf);
      if (fenster && (x < 4 || x === 7)) {
        pc.poly([P(x + 0.2, 0, 12), P(x + 0.8, 0, 12), P(x + 0.8, 0, 30), P(x + 0.2, 0, 30)], 'lb');
        pc.poly([P(x + 0.2, 0, 22), P(x + 0.5, 0, 30), P(x + 0.35, 0, 30), P(x + 0.2, 0, 26)], 'c');
        var f1 = P(x + 0.5, 0, 12), f2 = P(x + 0.5, 0, 30); pc.line(f1[0], f1[1], f2[0], f2[1], 'w');
      }
      var top1 = P(x, 0, WH), top2 = P(x + 1, 0, WH); pc.line(top1[0], top1[1], top2[0], top2[1], 'dg');
      var bot1 = P(x, 0, 2), bot2 = P(x + 1, 0, 2); pc.line(bot1[0], bot1[1], bot2[0], bot2[1], 'dg');
    }
    for (var y = 0; y < DS.MAP_H; y++) {
      var A2 = P(0, y, 0), B3 = P(0, y + 1, 0), C2 = P(0, y + 1, WH), D2 = P(0, y, WH), wl = y >= 6 ? wandL[1] : wandL[0];
      pc.poly([A2, B3, C2, D2], wl);
      wandMuster(function (u, zz) { return P(0, u, zz); }, y, 1, 'l', wl);
      if (fenster && y % 2 === 1 && y !== 5) {
        pc.poly([P(0, y + 0.2, 12), P(0, y + 0.8, 12), P(0, y + 0.8, 30), P(0, y + 0.2, 30)], 'lb');
        pc.poly([P(0, y + 0.55, 30), P(0, y + 0.8, 22), P(0, y + 0.8, 26), P(0, y + 0.7, 30)], 'c');
      }
      if (y === 5) { // Tuer
        pc.poly([P(0, y + 0.2, 0), P(0, y + 0.8, 0), P(0, y + 0.8, 24), P(0, y + 0.2, 24)], 'br');
        var kn = P(0, y + 0.7, 12); pc.px(kn[0], kn[1], 'y');
      }
      var t1 = P(0, y, WH), t2 = P(0, y + 1, WH); pc.line(t1[0], t1[1], t2[0], t2[1], 'dg');
    }
    var e0 = P(0, 0, WH); pc.line(e0[0], e0[1], e0[0], e0[1] + WH, 'dg');
    (SET.wand || []).forEach(function (w) { wandDeko(pc, P, w); });
    if (SET.uhr !== false && typ === 'innen') { var uu = P(0, 8.5, 26); pc.rect(uu[0] - 3, uu[1] - 3, 6, 6, 'w'); pc.px(uu[0], uu[1] - 2, 'k'); pc.px(uu[0], uu[1] - 1, 'k'); pc.px(uu[0] + 1, uu[1], 'k'); }
  }
  if (SET.nacht) pc.toene(0.72, '#1d2350', 0.18);
  pc.toTexture(scene, key);
  return { ox: ox, oy: oy };
};

// Abend-Hintergrund fuer die Planung: Produktionsbuero bei Nacht, ruhig und dunkel
function makePlanBg(scene) {
  var pc = new PC(480, 270);
  pc.grad(0, 0, 480, 270, '#232846', '#151829', 10);
  // feines Rautenmuster
  for (var y = 0; y < 270; y += 8) for (var x = (y / 8) % 2 ? 4 : 0; x < 480; x += 8) pc.blend(x, y, '#3a4370', 0.35);
  // weiches Licht oben (Schreibtischlampe)
  for (var j = 0; j < 120; j++) for (var i = 0; i < 480; i++) {
    var dx = (i - 240) / 260, dy = j / 120, v = Math.max(0, 1 - dx * dx - dy) * 0.16;
    if (v > 0 && ((i + j) & 1) === 0) pc.blend(i, j, '#ffcd75', v * 0.5);
  }
  pc.toTexture(scene, 'planbg');
}

// Titelbild: naechtliche Stadt mit Filmset
function makeTitleBg(scene) {
  var W = 480, H = 270, pc = new PC(W, H);
  function rnd(i) { var n = Math.sin(i * 127.1 + 311.7) * 43758.5453; return n - Math.floor(n); }
  // Himmel
  pc.grad(0, 0, W, 150, '#0f1024', '#3d2252', 10);
  pc.grad(0, 150, W, 60, '#3d2252', '#7a3a5a', 6);
  // Sterne
  for (var i = 0; i < 120; i++) {
    var x = Math.floor(rnd(i) * W), y = Math.floor(rnd(i + 500) * 130) + 16;
    pc.px(x, y, i % 7 ? '#566c86' : (i % 3 ? '#94b0c2' : '#f4f4f4'));
  }
  // Mond
  for (var my = -9; my <= 9; my++) for (var mx = -9; mx <= 9; mx++) {
    var d = mx * mx + my * my; if (d > 81) continue;
    pc.px(410 + mx, 52 + my, d > 64 ? '#c9b98f' : ((mx + 3) * (mx + 3) + (my + 2) * (my + 2) < 6 ? '#d9c99f' : '#f4e6b8'));
  }
  for (var h = 0; h < 40; h++) for (var g = 0; g < 40; g++) { var dd = (g - 20) * (g - 20) + (h - 20) * (h - 20); if (dd > 100 && dd < 400 && ((g + h) & 1)) pc.blend(390 + g, 32 + h, '#f4e6b8', 0.06); }
  // Skyline hinten
  var x0 = 0, k = 0;
  while (x0 < W) {
    var bw = 14 + Math.floor(rnd(k + 40) * 26), bh = 30 + Math.floor(rnd(k + 80) * 60);
    pc.rect(x0, 210 - bh, bw, bh, '#2a1f45');
    for (var wy = 210 - bh + 5; wy < 205; wy += 6) for (var wx = x0 + 3; wx < x0 + bw - 3; wx += 5) if (rnd(wx * 3 + wy) > 0.72) pc.rect(wx, wy, 2, 3, '#5d4a7a');
    x0 += bw + 2; k++;
  }
  pc.toTexture(scene, 'titelbg');
  // Vordergrund als eigene Ebene: liegt ueber den Suchscheinwerfern, die hinter der Haeuserzeile stehen
  pc = new PC(W, H);
  // Skyline vorne
  x0 = -10; k = 0;
  while (x0 < W) {
    var bw2 = 22 + Math.floor(rnd(k + 140) * 30), bh2 = 20 + Math.floor(rnd(k + 180) * 46);
    pc.rect(x0, 220 - bh2, bw2, bh2, '#1b1530');
    if (rnd(k + 9) > 0.6) { pc.rect(x0 + bw2 / 2 - 1, 220 - bh2 - 8, 2, 8, '#1b1530'); pc.px(x0 + bw2 / 2 - 1, 220 - bh2 - 9, '#b13e53'); }
    for (var wy2 = 220 - bh2 + 4; wy2 < 214; wy2 += 7) for (var wx2 = x0 + 3; wx2 < x0 + bw2 - 3; wx2 += 6) if (rnd(wx2 * 7 + wy2 * 3) > 0.62) pc.rect(wx2, wy2, 3, 4, rnd(wx2 + wy2) > 0.5 ? '#ffcd75' : '#ef7d57');
    x0 += bw2 + 3; k++;
  }
  // Boden: Studiogelaende
  pc.grad(0, 220, W, 34, '#2c2440', '#1a1c2c', 5);
  for (var lx = 0; lx < W; lx += 24) pc.rect(lx, 236, 12, 1, '#3a3256');
  // Lichtkegel auf dem Boden (unter den Figuren)
  for (var cy = 0; cy < 14; cy++) for (var cx = -90; cx <= 90; cx++) {
    if ((cx * cx) / 8100 + ((cy - 7) * (cy - 7)) / 49 <= 1 && ((cx + cy) & 1) === 0) pc.blend(240 + cx, 240 + cy, '#ffcd75', 0.22);
  }
  // Filmstreifen oben/unten mit runden Loechern
  for (var st = 0; st < 2; st++) {
    var y0 = st === 0 ? 0 : 254;
    pc.rect(0, y0, W, 16, '#0d0e18');
    pc.rect(0, st === 0 ? 15 : 254, W, 1, '#333c57');
    for (var x2 = 4; x2 < W; x2 += 14) { pc.rect(x2 + 1, y0 + 5, 5, 6, '#333c57'); pc.rect(x2, y0 + 6, 7, 4, '#333c57'); pc.rect(x2 + 1, y0 + 6, 5, 1, '#566c86'); }
  }
  pc.toTexture(scene, 'titelvorn');
}

// ---------- Umgebung je Auftraggeber (rund um das Firmengelaende) ----------
DS.UMGEBUNG = {
  // Schraubenfabrik im Gewerbegebiet
  kowalski: {
    feld: function (gx, gy, r) { return r < 0.15 ? '#5a5f69' : ((gx + gy) % 2 ? '#62666f' : '#5d626b'); },
    innen: { buero: ['#5d6f8f', '#58698a', '#66789a'], foyer: ['#b8b0a4', '#a69e92', '#c8c0b4'], wandHinten: ['#c9d1da', '#d9cbb5'], wandLinks: ['#aeb9c6', '#e3e8ea'] },
    bauten: [
      { x0: -9, y0: -1, x1: -3, y1: 5, h: 34, art: 'halle', farbe: '#7d8a99', dach: '#5f6b78', streifen: '#ef7d57' },
      { x0: -9, y0: 6, x1: -4, y1: 10, h: 26, art: 'halle', farbe: '#8794a3', dach: '#66727f', streifen: '#3b5dc9' },
      { x0: 0, y0: -8, x1: 7, y1: -2, h: 46, art: 'halle', farbe: '#7a8696', dach: '#5a6574', streifen: '#ef7d57' },
      { x0: -3.6, y0: -4.6, x1: -2.6, y1: -3.6, h: 110, art: 'schlot' },
      { x0: 9, y0: -6, x1: 11, y1: -4, h: 40, art: 'tank', farbe: '#b8c4cf' },
      { x0: 12, y0: -6, x1: 14, y1: -4, h: 40, art: 'tank', farbe: '#a9b6c2' },
      { x0: 16, y0: 1, x1: 19, y1: 2, h: 13, art: 'box', farbe: '#b13e53' },
      { x0: 16, y0: 2.2, x1: 19, y1: 3.2, h: 13, art: 'box', farbe: '#3b5dc9' },
      { x0: 16, y0: 1, x1: 19, y1: 2, h: 13, z: 13, art: 'box', farbe: '#38b764' }
    ]
  },
  // Baeckerei in der Altstadt
  kruemel: {
    feld: function (gx, gy, r) { return (gx * 3 + gy * 5) % 7 === 0 ? '#9c8f80' : ((gx + gy) % 2 ? '#8e8274' : '#877b6e'); },
    innen: { buero: ['#a87850', '#9e714b', '#b5855c'], foyer: ['#c77c5a', '#b86e4e', '#d48c6a'], wandHinten: ['#efe0c4', '#f2d9b0'], wandLinks: ['#e6d3b3', '#f1e6d2'] },
    bauten: [
      { x0: -7, y0: -1, x1: -3, y1: 2, h: 30, art: 'haus', farbe: '#e8c46a', dach: '#b13e53' },
      { x0: -7, y0: 2.4, x1: -3, y1: 5.4, h: 36, art: 'haus', farbe: '#a7c7d9', dach: '#8a4030' },
      { x0: -7, y0: 5.8, x1: -3, y1: 8.8, h: 28, art: 'haus', farbe: '#f2b8a0', dach: '#b13e53' },
      { x0: -7, y0: 9.2, x1: -3, y1: 12, h: 32, art: 'haus', farbe: '#c9e3b0', dach: '#8a4030' },
      { x0: -1, y0: -7, x1: 2, y1: -3, h: 34, art: 'haus', farbe: '#f4f4f4', dach: '#8a4030', quer: true },
      { x0: 2.4, y0: -7, x1: 5.4, y1: -3, h: 30, art: 'haus', farbe: '#ffcd75', dach: '#b13e53', quer: true },
      { x0: 5.8, y0: -7, x1: 8.4, y1: -3, h: 38, art: 'haus', farbe: '#e0a7c0', dach: '#8a4030', quer: true },
      { x0: 9.5, y0: -9, x1: 11, y1: -7.5, h: 70, art: 'turm', farbe: '#d9cbb5', dach: '#257179' },
      { x0: 13.5, y0: -2, x1: 14.5, y1: -1, h: 0, art: 'baum' }, { x0: 15.5, y0: 4, x1: 16.5, y1: 5, h: 0, art: 'baum' },
      { x0: 2, y0: 15, x1: 3, y1: 16, h: 0, art: 'baum' }, { x0: 7, y0: 15, x1: 8, y1: 16, h: 0, art: 'baum' }
    ]
  },
  // Steuerkanzlei im Bankenviertel
  pfennig: {
    feld: function (gx, gy, r) { var p = ((gx + 40) % 4 === 0 || (gy + 40) % 4 === 0); return p ? '#a69e92' : (r < 0.5 ? '#3f9a5a' : '#38904f'); },
    innen: { buero: ['#6b7f76', '#647870', '#748a80'], foyer: ['#d8dde2', '#c9cfd6', '#eef1f4'], wandHinten: ['#d5e0dc', '#e4ebe8'], wandLinks: ['#b9cbc4', '#e9efed'] },
    bauten: [
      { x0: -8, y0: -1, x1: -3, y1: 4, h: 120, art: 'turm2', farbe: '#29366f', glas: '#41a6f6' },
      { x0: -8, y0: 5, x1: -4, y1: 9, h: 70, art: 'turm2', farbe: '#257179', glas: '#73eff7' },
      { x0: 0, y0: -9, x1: 5, y1: -3, h: 140, art: 'turm2', farbe: '#333c57', glas: '#94b0c2' },
      { x0: 6, y0: -8, x1: 10, y1: -4, h: 90, art: 'turm2', farbe: '#29366f', glas: '#41a6f6' },
      { x0: 12, y0: -7, x1: 15, y1: -4, h: 60, art: 'turm2', farbe: '#3b5dc9', glas: '#73eff7' },
      { x0: 16, y0: 2, x1: 17, y1: 3, h: 0, art: 'baum' }, { x0: 16, y0: 6, x1: 17, y1: 7, h: 0, art: 'baum' },
      { x0: 3, y0: 15, x1: 4, y1: 16, h: 0, art: 'baum' }
    ]
  }
};

// Umgebungen der spaeteren Motive
DS.UMGEBUNG.m_markt = {
  feld: function (gx, gy, r) { return ((gx + gy) % 2) ? '#9aa1ab' : '#8f96a1'; },
  innen: { buero: ['#e6eaee', '#d8dde2', '#f4f4f4'], foyer: ['#e0d6c4', '#d4c9b5', '#ece4d6'], kantine: ['#eef1f4', '#dfe4e9'], meeting: ['#8f949c', '#878c94', null],
    wandHinten: ['#e9efe6', '#d5e8cf'], wandLinks: ['#dfe7dc', '#f2f4f0'] },
  bauten: [
    { x0: -7, y0: -1, x1: -3, y1: 3, h: 26, art: 'haus', farbe: '#e8c46a', dach: '#b13e53' },
    { x0: -7, y0: 3.5, x1: -3, y1: 7, h: 22, art: 'halle', farbe: '#d6dee6', dach: '#94b0c2', streifen: '#b13e53' },
    { x0: -7, y0: 7.5, x1: -3, y1: 11, h: 30, art: 'haus', farbe: '#a7c7d9', dach: '#8a4030' },
    { x0: 0, y0: -7, x1: 4, y1: -3, h: 34, art: 'turm2', farbe: '#566c86', glas: '#94b0c2' },
    { x0: 5, y0: -7, x1: 8.5, y1: -3, h: 28, art: 'haus', farbe: '#f2b8a0', dach: '#8a4030', quer: true },
    { x0: 10, y0: -6, x1: 13, y1: -3, h: 24, art: 'halle', farbe: '#ffcd75', dach: '#c9a050', streifen: '#38b764' },
    { x0: 15.5, y0: 2, x1: 16.5, y1: 3, h: 0, art: 'baum' }, { x0: 15.5, y0: 7, x1: 16.5, y1: 8, h: 0, art: 'baum' },
    { x0: 16, y0: 4, x1: 18, y1: 5, h: 8, art: 'box', farbe: '#b13e53' }
  ]
};
DS.UMGEBUNG.m_halle = {
  feld: function (gx, gy, r) { return r < 0.2 ? '#3a3f4a' : ((gx + gy) % 2 ? '#454a56' : '#40454f'); },
  innen: { buero: ['#2a2d3a', '#262935', '#3a3f55'], foyer: ['#5c3a28', '#54351f', '#6b4630'], kantine: ['#5d275d', '#29366f'], tupfer: '#ef7d57',
    meeting: ['#4a4f5c', '#444956', null], flur: '#3a3f4a', wandHinten: ['#8a4a3c', '#7a3e33'], wandLinks: ['#7a3e33', '#6b3a30'],
    aussen: ['#4a4f5c', '#424653'], streifen: ['#566c86', '#4a5a70'] },
  bauten: [
    { x0: -9, y0: -1, x1: -3, y1: 5, h: 34, art: 'halle', farbe: '#8a4a3c', dach: '#5c3a28', streifen: '#ffcd75' },
    { x0: -9, y0: 6, x1: -4, y1: 11, h: 28, art: 'halle', farbe: '#7a3e33', dach: '#4a2e1e', streifen: '#73eff7' },
    { x0: 0, y0: -8, x1: 8, y1: -2, h: 44, art: 'halle', farbe: '#8a4a3c', dach: '#5c3a28', streifen: '#ef7d57' },
    { x0: -3.6, y0: -4.6, x1: -2.6, y1: -3.6, h: 90, art: 'schlot' },
    { x0: 10, y0: -6, x1: 13, y1: -4, h: 13, art: 'box', farbe: '#3b5dc9' },
    { x0: 14, y0: -2, x1: 17, y1: -1, h: 13, art: 'box', farbe: '#38b764' },
    { x0: 16, y0: 3, x1: 19, y1: 4, h: 13, art: 'box', farbe: '#b13e53' }
  ]
};
DS.UMGEBUNG.m_hof = {
  feld: function (gx, gy, r) { return ((gx + 100) % 4 < 2) ? ((gy % 2) ? '#8a5a3c' : '#7a4f34') : (r < 0.5 ? '#3f9a5a' : '#38904f'); },
  innen: { buero: ['#c9a050', '#b8913f', '#e0b860'], foyer: ['#a87850', '#9e714b', '#b5855c'], kantine: ['#e6dcc8', '#d8ccb5'], meeting: ['#7d838d', '#757b85', null],
    wandHinten: ['#b5855c', '#c28a5c'], wandLinks: ['#a87850', '#e6d3b3'], aussen: ['#3f9a5a', '#38904f'], aussenTupfer: '#a7f070', aussenPunkte: 6,
    streifen: ['#8a6a4c', '#7a5c40'], parkplatz: false, flur: '#8a7f70' },
  bauten: [
    { x0: -8, y0: -1, x1: -3, y1: 5, h: 30, art: 'haus', farbe: '#b13e53', dach: '#5c3a28' },
    { x0: 0, y0: -8, x1: 5, y1: -3, h: 32, art: 'haus', farbe: '#f4f4f4', dach: '#8a4030', quer: true },
    { x0: 6.5, y0: -7, x1: 8.5, y1: -5, h: 60, art: 'tank', farbe: '#b4c0cc' },
    { x0: -7, y0: 7, x1: -5, y1: 9, h: 0, art: 'baum' }, { x0: 10, y0: -5, x1: 11, y1: -4, h: 0, art: 'baum' },
    { x0: 15.5, y0: 3, x1: 16.5, y1: 4, h: 0, art: 'baum' }, { x0: 4, y0: 15, x1: 5, y1: 16, h: 0, art: 'baum' }
  ]
};
DS.UMGEBUNG.m_studio = {
  feld: function (gx, gy, r) { return ((gx + gy) % 2) ? '#62666f' : '#5d626b'; },
  innen: { buero: ['#6b7a8f', '#647388', '#7787a0'], foyer: ['#566c86', '#4f6380', '#60789a'], meeting: ['#d9cbb5', '#cfc0a8', null],
    wandHinten: ['#9aa1ab', '#b4c0cc'], wandLinks: ['#8f96a1', '#c9d1da'], streifen: ['#b8b0a4', '#a69e92'] },
  bauten: [
    { x0: -10, y0: -1, x1: -3, y1: 5, h: 48, art: 'halle', farbe: '#94b0c2', dach: '#7d93a8', streifen: '#29366f' },
    { x0: -9, y0: 6, x1: -4, y1: 11, h: 40, art: 'halle', farbe: '#a6b8c8', dach: '#7d93a8', streifen: '#b13e53' },
    { x0: 0, y0: -9, x1: 8, y1: -2, h: 52, art: 'halle', farbe: '#94b0c2', dach: '#7d93a8', streifen: '#ffcd75' },
    { x0: 10, y0: -7, x1: 12, y1: -5, h: 70, art: 'tank', farbe: '#d6dee6' },
    { x0: 15.5, y0: 3, x1: 16.5, y1: 4, h: 0, art: 'baum' }
  ]
};
DS.UMGEBUNG.m_backlot = {
  feld: function (gx, gy, r) { return r < 0.25 ? '#c9a060' : ((gx + gy) % 2 ? '#d9b77a' : '#d3b070'); },
  innen: { buero: ['#566c86', '#4f6380', '#73eff7'], foyer: ['#8a5a3c', '#7a4f34', '#a87850'], kantine: ['#f4f4f4', '#e6e9ec'], meeting: ['#38b764', '#33a85c', null],
    wandHinten: ['#c9d1da', '#d9b77a'], wandLinks: ['#b4c0cc', '#f4f4f4'], aussen: ['#d9b77a', '#cfa96a'], aussenTupfer: '#b8913f', streifen: ['#c28a5c', '#b07a4c'], parkplatz: false, flur: '#a69e92' },
  bauten: [
    { x0: -9, y0: -1, x1: -3, y1: 5, h: 50, art: 'halle', farbe: '#d6dee6', dach: '#94b0c2', streifen: '#b13e53' },
    { x0: -8, y0: 6, x1: -4, y1: 10, h: 30, art: 'haus', farbe: '#c28a5c', dach: '#8a4030' },
    { x0: 0, y0: -9, x1: 7, y1: -3, h: 56, art: 'halle', farbe: '#e6e9ec', dach: '#94b0c2', streifen: '#ffcd75' },
    { x0: 9.5, y0: -8, x1: 11.5, y1: -6, h: 80, art: 'tank', farbe: '#c9d1da' },
    { x0: 15, y0: 2, x1: 16, y1: 3, h: 0, art: 'baum' }, { x0: 4, y0: 15, x1: 5, y1: 16, h: 0, art: 'baum' }
  ]
};

// Gebaeude in Iso zeichnen
function bau(pc, P, b, rnd) {
  var f = b.farbe, z = b.z || 0;
  function q(a, c, d, e, col) { pc.poly([a, c, d, e], col); }
  if (b.art === 'huegel') { // gruener Huegel (Auenland, Weide)
    var hc = P((b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, 0), rx = (b.x1 - b.x0) * 12, ry = b.h || 18;
    for (var hy = -ry; hy <= 2; hy++) for (var hx = -rx; hx <= rx; hx++) if ((hx * hx) / (rx * rx) + (hy * hy) / (ry * ry) <= 1) pc.px(hc[0] + hx, hc[1] + hy, ((hx * 5 + hy * 3) & 7) === 0 ? '#5ac06e' : (hx + hy < -ry / 2 ? '#4aa860' : (b.farbe || '#38904f')));
    return;
  }
  if (b.art === 'fels') { // Tafelberg (Wuestenplanet, Western)
    var f0 = b.farbe || '#c97a4a';
    q(P(b.x0, b.y1, 0), P(b.x1, b.y1, 0), P(b.x1 - 0.4, b.y1, b.h), P(b.x0 + 0.3, b.y1, b.h), shade(f0, 0.8));
    q(P(b.x1, b.y0, 0), P(b.x1, b.y1, 0), P(b.x1 - 0.4, b.y1, b.h), P(b.x1 - 0.4, b.y0 + 0.3, b.h), f0);
    q(P(b.x0 + 0.3, b.y0 + 0.3, b.h), P(b.x1 - 0.4, b.y0 + 0.3, b.h), P(b.x1 - 0.4, b.y1, b.h), P(b.x0 + 0.3, b.y1, b.h), shade(f0, 1.15));
    for (var fz = 6; fz < b.h; fz += 7) { var fa = P(b.x0 + 0.2, b.y1, fz), fb = P(b.x1 - 0.3, b.y1, fz); pc.line(fa[0], fa[1], fb[0], fb[1], shade(f0, 0.7)); }
    return;
  }
  if (b.art === 'palme') {
    var pc0 = P((b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, 0);
    for (var pz = 0; pz < 34; pz++) pc.px(pc0[0] + Math.round(pz * 0.15), pc0[1] - pz, pz % 4 ? '#a87850' : '#8a5a3c');
    var pk = [pc0[0] + 5, pc0[1] - 34];
    [[-12, 4], [12, 5], [-8, -5], [9, -6], [0, -9]].forEach(function (w) { pc.line(pk[0], pk[1], pk[0] + w[0], pk[1] + w[1], '#2d8a4a'); pc.line(pk[0], pk[1] + 1, pk[0] + w[0], pk[1] + w[1] + 1, '#38b764'); });
    return;
  }
  if (b.art === 'baum') {
    var c = P((b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, 0);
    pc.rect(c[0] - 1, c[1] - 14, 3, 14, '#5c3a28');
    for (var y = -12; y <= 12; y++) for (var x = -10; x <= 10; x++) if ((x * x) / 100 + (y * y) / 144 <= 1) pc.px(c[0] + x, c[1] - 26 + y, ((x * 7 + y * 13) & 7) === 0 ? '#a7f070' : (x + y > 5 ? '#22663a' : '#2d8a4a'));
    return;
  }
  if (b.art === 'schlot') {
    var A = function (x, y, zz) { return P(x, y, zz); };
    q(A(b.x0, b.y1, 0), A(b.x1, b.y1, 0), A(b.x1, b.y1, b.h), A(b.x0, b.y1, b.h), '#8a5a3c');
    q(A(b.x1, b.y0, 0), A(b.x1, b.y1, 0), A(b.x1, b.y1, b.h), A(b.x1, b.y0, b.h), '#a86b48');
    for (var r = 10; r < b.h; r += 12) { q(A(b.x0, b.y1, r), A(b.x1, b.y1, r), A(b.x1, b.y1, r + 2), A(b.x0, b.y1, r + 2), '#f4f4f4'); }
    var t = A((b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, b.h);
    pc.rect(t[0] - 7, t[1] - 3, 14, 4, '#5c3a28');
    // Rauch
    var puffs = [[0, -8, 6], [5, -18, 8], [12, -30, 10], [22, -42, 12]];
    puffs.forEach(function (p, i) { for (var yy = -p[2]; yy <= p[2]; yy++) for (var xx = -p[2]; xx <= p[2]; xx++) if (xx * xx + yy * yy <= p[2] * p[2]) pc.blend(t[0] + p[0] + xx, t[1] + p[1] + yy, '#c9d1da', 0.55 - i * 0.1); });
    return;
  }
  var sf = shade(f, 0.78), rf = shade(f, 0.92);
  // Wandflaechen
  q(P(b.x0, b.y1, z), P(b.x1, b.y1, z), P(b.x1, b.y1, z + b.h), P(b.x0, b.y1, z + b.h), sf);
  q(P(b.x1, b.y0, z), P(b.x1, b.y1, z), P(b.x1, b.y1, z + b.h), P(b.x1, b.y0, z + b.h), rf);
  if (b.art !== 'haus') q(P(b.x0, b.y0, z + b.h), P(b.x1, b.y0, z + b.h), P(b.x1, b.y1, z + b.h), P(b.x0, b.y1, z + b.h), b.dach || shade(f, 1.08));
  // Kanten
  var e1 = P(b.x1, b.y1, z), e2 = P(b.x1, b.y1, z + b.h); pc.line(e1[0], e1[1], e2[0], e2[1], shade(f, 1.15));
  if (b.art === 'box') { // Container mit Rippen
    for (var cx = b.x0 + 0.2; cx < b.x1; cx += 0.25) { var c1 = P(cx, b.y1, z + 1), c2 = P(cx, b.y1, z + b.h - 1); pc.line(c1[0], c1[1], c2[0], c2[1], shade(f, 0.62)); }
    return;
  }
  if (b.art === 'tank') {
    for (var tz = 8; tz < b.h; tz += 10) { q(P(b.x0, b.y1, tz), P(b.x1, b.y1, tz), P(b.x1, b.y1, tz + 1), P(b.x0, b.y1, tz + 1), shade(f, 0.65)); q(P(b.x1, b.y0, tz), P(b.x1, b.y1, tz), P(b.x1, b.y1, tz + 1), P(b.x1, b.y0, tz + 1), shade(f, 0.75)); }
    return;
  }
  // Fenster
  function fensterreihe(seite) {
    var len = seite === 'L' ? b.x1 - b.x0 : b.y1 - b.y0;
    var sp = b.art === 'turm2' ? 0.5 : 0.75, fw = b.art === 'turm2' ? 0.36 : 0.35, zh = b.art === 'turm2' ? 7 : 9, zs = b.art === 'turm2' ? 9 : 13;
    for (var u = 0.25; u + fw < len - 0.1; u += sp) for (var zz = 7; zz + zh < b.h - 4; zz += zs) {
      var lit = rnd(u * 13 + zz, len + (seite === 'L' ? 1 : 7));
      var col = b.art === 'turm2' ? (lit > 0.8 ? '#ffcd75' : (lit > 0.4 ? b.glas : shade(b.glas, 0.7))) : (lit > 0.75 ? '#ffcd75' : '#41a6f6');
      if (b.art === 'halle' && zz > 7) continue;
      var a1, a2, a3, a4;
      if (seite === 'L') { a1 = P(b.x0 + u, b.y1, z + zz); a2 = P(b.x0 + u + fw, b.y1, z + zz); a3 = P(b.x0 + u + fw, b.y1, z + zz + zh); a4 = P(b.x0 + u, b.y1, z + zz + zh); }
      else { a1 = P(b.x1, b.y0 + u, z + zz); a2 = P(b.x1, b.y0 + u + fw, z + zz); a3 = P(b.x1, b.y0 + u + fw, z + zz + zh); a4 = P(b.x1, b.y0 + u, z + zz + zh); }
      q(a1, a2, a3, a4, col);
    }
  }
  fensterreihe('L'); fensterreihe('R');
  if (b.art === 'halle') { // Firmenstreifen und Rolltor
    q(P(b.x0, b.y1, z + b.h - 6), P(b.x1, b.y1, z + b.h - 6), P(b.x1, b.y1, z + b.h - 3), P(b.x0, b.y1, z + b.h - 3), b.streifen);
    q(P(b.x1, b.y0, z + b.h - 6), P(b.x1, b.y1, z + b.h - 6), P(b.x1, b.y1, z + b.h - 3), P(b.x1, b.y0, z + b.h - 3), shade(b.streifen, 0.9));
    var tm = (b.y0 + b.y1) / 2;
    q(P(b.x1, tm - 0.8, 0), P(b.x1, tm + 0.8, 0), P(b.x1, tm + 0.8, 18), P(b.x1, tm - 0.8, 18), '#566c86');
    for (var rz = 2; rz < 18; rz += 3) { var r1 = P(b.x1, tm - 0.8, rz), r2 = P(b.x1, tm + 0.8, rz); pc.line(r1[0], r1[1], r2[0], r2[1], '#333c57'); }
    // Sheddach-Zacken
    for (var sx = b.x0; sx < b.x1 - 0.1; sx += 1) q(P(sx, b.y0, b.h), P(sx, b.y1, b.h), P(sx + 0.5, b.y1, b.h + 6), P(sx + 0.5, b.y0, b.h + 6), shade(b.dach, 1.2));
  }
  if (b.art === 'haus') { // Satteldach
    var rh = 14;
    if (!b.quer) { // First entlang x
      var ym = (b.y0 + b.y1) / 2;
      q(P(b.x0, b.y0, b.h), P(b.x1, b.y0, b.h), P(b.x1, ym, b.h + rh), P(b.x0, ym, b.h + rh), shade(b.dach, 0.7));
      q(P(b.x0, b.y1, b.h), P(b.x1, b.y1, b.h), P(b.x1, ym, b.h + rh), P(b.x0, ym, b.h + rh), b.dach);
      pc.poly([P(b.x1, b.y0, b.h), P(b.x1, b.y1, b.h), P(b.x1, ym, b.h + rh)], rf);
    } else { // First entlang y
      var xm = (b.x0 + b.x1) / 2;
      q(P(b.x0, b.y0, b.h), P(b.x0, b.y1, b.h), P(xm, b.y1, b.h + rh), P(xm, b.y0, b.h + rh), shade(b.dach, 0.7));
      q(P(b.x1, b.y0, b.h), P(b.x1, b.y1, b.h), P(xm, b.y1, b.h + rh), P(xm, b.y0, b.h + rh), b.dach);
      pc.poly([P(b.x0, b.y1, b.h), P(b.x1, b.y1, b.h), P(xm, b.y1, b.h + rh)], sf);
    }
    var dm = P(b.x1, (b.y0 + b.y1) / 2, 0); pc.rect(dm[0] - 1, dm[1] - 11, 4, 11, '#5c3a28');
  }
  if (b.art === 'turm') {
    var cx2 = (b.x0 + b.x1) / 2, cy2 = (b.y0 + b.y1) / 2, sp2 = P(cx2, cy2, b.h + 30);
    pc.poly([P(b.x0, b.y1, b.h), P(b.x1, b.y1, b.h), sp2], b.dach);
    pc.poly([P(b.x1, b.y0, b.h), P(b.x1, b.y1, b.h), sp2], shade(b.dach, 1.2));
    var u2 = P(b.x1, cy2, b.h - 14); pc.rect(u2[0] - 3, u2[1] - 3, 6, 6, '#f4f4f4'); pc.px(u2[0], u2[1] - 2, '#1a1c2c'); pc.px(u2[0], u2[1] - 1, '#1a1c2c');
  }
}
DS.makeAllArt = function (scene) {
  makeFurniture(scene);
  makeMotivMoebel(scene);
  makeSetMoebel(scene);
  makeGoose(scene);
  makeClapper(scene);
  makeBubble(scene);
  makeRain(scene);
  makePlanBg(scene);
  makeTitleBg(scene);
  // Figuren
  for (var k in DS.LOOKS) DS.makePerson(scene, 'p_' + k, DS.LOOKS[k]);
  // jedes Crew-Mitglied mit eigenem Look
  for (var r in DS.CREW) DS.CREW[r].forEach(function (c) { DS.makePerson(scene, 'p_' + DS.crewKey(r, c.id), DS.crewLook(r, c.id)); });
};

// ---------- Crew-Looks: passend zu Name (Frau/Mann) und Beschreibung ----------
// [Geschlecht, Haar, Haut, Shirt, Hose, Extras]
DS.CREW_LOOK = {
  regie: {
    fred: ['m', 'hb', 'sk1', 'dk', 'k', 'schnurr'], svenja: ['w', 'hbl', 'sk1', 'w', 'k', 'longhair beret'],
    konstantin: ['m', 'hb', 'sk1', 'w', 'k', 'beret schnurr schal'], greta: ['w', 'hr', 'sk1', 'y', 'db', 'locken stift'],
    jonas: ['m', 'hbl', 'sk1', 'lb', 'dk', 'joghurt'], carla: ['w', 'k', 'sk2', 'r', 'k', 'bob pokal'],
    dj: ['m', 'k', 'sk3', 'pu', 'k', 'phones'], vera: ['w', '#e57cc0', 'sk1', '#e57cc0', '#b13e80', 'bob'],
    hans: ['m', 'hg', 'sk1', 'lbr', 'dk', 'bart kaffee'], ines: ['w', 'lbr', 'sk1', 'gl', 'db', 'dutt'],
    rolf: ['m', 'hg', 'sk1', 'db', 'dk', 'bald'], nina: ['w', 'k', 'sk1', 'r', 'k', 'longhair'],
    otto: ['m', 'w', 'sk1', 'k', 'k', 'bart beret megafon'], sun: ['w', 'k', 'sk1', 'tl', 'k', 'bob clip'],
    paula: ['w', 'hr', 'sk1', 'g', 'dk', 'zopf clip'], tarik: ['m', 'k', 'sk2', 'o', 'dk', 'bart megafon'],
    lola: ['w', '#a06cd5', 'sk1', 'k', 'pu', 'bob stirnband:c'], erwin: ['m', 'hg', 'sk1', 'dk', 'k', 'bart muetze:dg'],
    bea: ['w', 'hbl', 'sk1', 'r', 'k', 'longhair konfetti'], franz: ['m', 'hb', 'sk1', 'k', 'dk', 'schnurr schal kaffee']
  },
  kamera: {
    olaf: ['m', 'hb', 'sk1', 'g', 'db', 'cap schnurr altkamera'], jacky: ['w', 'hbl', 'sk1', 'b', 'k', 'zopf cap:db'],
    mehmet: ['m', 'k', 'sk2', 'dk', 'k', 'bart gimbal'], ben: ['m', 'lbr', 'sk1', 'o', 'db', 'muetze:tl'],
    leni: ['w', 'hb', 'sk1', 'w', 'dk', 'dutt lupe'], ferdi: ['m', 'hr', 'sk1', 'y', 'b', 'locken'],
    zoe: ['w', 'k', 'sk3', 'lb', 'k', 'zopf stirnband:w'], kalle: ['m', 'hbl', 'sk1', 'r', 'db', 'muetze:dk'],
    anke: ['w', 'lbr', 'sk1', 'gl', 'gd', 'zopf hut zweig'], pit: ['m', 'hb', 'sk1', 'gd', 'lbr', 'bart muetze:gl'],
    erik: ['m', 'k', 'sk1', 'dg', 'k', 'bart'], mira: ['w', 'hr', 'sk1', 'y', 'k', 'zopf'],
    lars: ['m', 'hg', 'sk1', 'k', 'dk', 'schnurr beret filmrolle'], yara: ['w', 'k', 'sk3', 'o', 'dk', 'locken longhair'],
    gabi: ['w', 'hbl', 'sk1', 'o', 'b', 'zopf cap:y'], jan: ['m', 'lbr', 'sk1', 'tl', 'dk', 'muetze:r'],
    nele: ['w', 'k', 'sk3', 'pu', 'k', 'locken longhair', 'c'], hubert: ['m', 'hb', 'sk1', 'gd', 'lbr', 'bart hut zweig'],
    svea: ['w', 'hr', 'sk1', 'db', 'k', 'dutt'], kofi: ['m', 'k', 'sk3', 'w', 'k', 'bart beret']
  },
  ton: {
    kai: ['m', 'hb', 'sk1', 'o', 'dk', 'phones taschenlampe'], lisa: ['w', 'hbl', 'sk1', 'pu', 'k', 'zopf tuete'],
    bernd: ['m', 'hg', 'sk1', 'db', 'k', 'bald schnurr'], olli: ['m', 'hr', 'sk1', 'tl', 'dk', 'locken phones'],
    susi: ['w', 'hb', 'sk1', 'dk', 'k', 'bob'], det: ['m', 'hb', 'sk1', 'r', 'k', 'bald phones'],
    basti: ['m', 'k', 'sk2', 'r', 'db', 'longhair bart'], rike: ['w', 'k', 'sk1', 'pu', 'k', 'bob'],
    gustav: ['m', 'hg', 'sk1', 'gl', 'lbr', 'bald bart phones'], tanja: ['w', 'hbl', 'sk1', 'g', 'k', 'dutt'],
    mo: ['m', 'k', 'sk3', 'y', 'k', 'phones'], ella: ['w', 'lbr', 'sk2', 'lb', 'k', 'longhair'],
    sir: ['m', 'w', 'sk1', 'k', 'k', 'bald bart monokel'], kim: ['w', 'k', 'sk1', 'r', 'dk', 'zopf'],
    hanne: ['w', 'hg', 'sk1', 'r', 'dk', 'dutt'], ali: ['m', 'k', 'sk2', 'g', 'k', 'phones'],
    jojo: ['w', 'hbl', 'sk1', 'y', 'db', 'locken longhair'], wolf: ['m', 'hb', 'sk1', 'gl', 'lbr', 'bart muetze:br fell'],
    ruth: ['w', 'k', 'sk2', 'pu', 'k', 'bob'], leon: ['m', 'hbl', 'sk1', 'dk', 'k', '']
  },
  licht: {
    tobi: ['m', 'hbl', 'sk1', 'y', 'b', 'cap:lb strahlen'], dragana: ['w', 'hb', 'sk1', 'dg', 'k', 'zopf stativ'],
    uwe: ['m', 'hg', 'sk1', 'dk', 'k', 'schnurr'], lux: ['m', 'lbr', 'sk1', 'y', 'dk', 'locken'],
    helle: ['w', 'hbl', 'sk1', 'w', 'lb', 'longhair'], jens: ['m', 'hb', 'sk1', 'r', 'k', 'muetze:k kabel'],
    laser: ['m', 'hb', 'sk1', 'pu', 'k', 'longhair bart'], rosa: ['w', 'hr', 'sk1', '#e57cc0', 'k', 'longhair taschenlampe'],
    sonja: ['w', 'hbl', 'sk2', 'o', 'dk', 'zopf hut'], kurt: ['m', 'hb', 'sk1', 'dk', 'k', 'bald bart'],
    noir: ['m', 'k', 'sk1', 'lbr', 'dk', 'hut schnurr'], pia: ['w', 'k', 'sk2', 'o', 'dk', 'bob folie'],
    gaffer: ['m', 'hb', 'sk3', 'dg', 'k', 'bart cap:y'], ronja: ['w', 'hbl', 'sk1', 'w', 'db', 'locken longhair reflektor'],
    mona: ['w', 'hb', 'sk2', 'db', 'k', 'longhair mond'], ole: ['m', 'hr', 'sk1', 'y', 'dk', 'locken'],
    disco: ['w', 'hbl', 'sk1', 'pu', '#e57cc0', 'locken longhair discokugel'], gerd: ['m', 'w', 'sk1', 'dk', 'k', 'bald schnurr birne'],
    jule: ['w', 'k', 'sk1', 'dg', 'k', 'zopf'], amadou: ['m', 'k', 'sk3', 'y', 'k', 'bart messer']
  },
  runner: {
    heinz: ['m', 'w', 'sk1', 'lbr', 'dk', 'bald schnurr stock'], paul: ['m', 'hb', 'sk1', 'b', 'dk', 'cap:b'],
    mia: ['w', 'hb', 'sk1', 'y', 'b', 'zopf handy'], flitz: ['m', 'hbl', 'sk1', 'o', 'b', 'cap:o', 'r'],
    ayse: ['w', 'k', 'sk2', 'tl', 'k', 'longhair'], karl: ['m', 'hb', 'sk1', 'db', 'k', 'cap:dk bart hund'],
    roadie: ['m', 'hb', 'sk1', 'k', 'k', 'longhair bart amp'], lea: ['w', 'hr', 'sk1', 'lg', 'k', 'zopf stirnband:lb'],
    bauer: ['m', 'hg', 'sk1', 'gl', 'db', 'hut halm'], tim: ['m', 'hbl', 'sk1', 'g', 'db', 'cap:g'],
    agnes: ['w', 'hb', 'sk1', 'db', 'k', 'dutt phones'], marco: ['m', 'k', 'sk2', 'w', 'dk', 'mappe'],
    pb: ['w', 'hbl', 'sk1', 'k', 'k', 'bob kaffee'], dennis: ['m', 'k', 'sk3', 'o', 'k', 'kegel'],
    nils: ['m', 'hbl', 'sk1', 'lg', 'b', 'cap:r'], frieda: ['w', 'hr', 'sk1', 'b', 'k', 'zopf gaffa'],
    bruno: ['m', 'hb', 'sk1', 'o', 'db', 'locken bart blumen'], hilde: ['w', 'hg', 'sk1', 'gl', 'db', 'dutt korb'],
    raffi: ['m', 'k', 'sk2', 'r', 'k', 'stirnband:w'], cleo: ['w', 'k', 'sk3', 'w', 'k', 'bob handy']
  }
};
DS.ROLLEN_WERKZEUG = { ton: 'boom', licht: 'gloves', runner: 'walkie' };
DS.crewKey = function (rolle, id) { return 'c_' + rolle + '_' + id; };
DS.crewLook = function (rolle, id) {
  var d = (DS.CREW_LOOK[rolle] || {})[id];
  if (!d) return DS.LOOKS[rolle];
  var look = { weiblich: d[0] === 'w', hair: d[1], skin: d[2], shirt: d[3], pants: d[4], acc: [] };
  if (d[6]) look.shoes = d[6];
  (d[5] || '').split(' ').filter(Boolean).forEach(function (x) {
    var t = x.split(':');
    if (['longhair', 'locken', 'bob', 'zopf', 'dutt', 'bart', 'schnurr', 'bald'].indexOf(t[0]) >= 0) look[t[0]] = true;
    else { look.acc.push(t[0]); if (t[1]) look.kf = t[1]; }
  });
  if (DS.ROLLEN_WERKZEUG[rolle]) look.acc.push(DS.ROLLEN_WERKZEUG[rolle]);
  return look;
};

DS.LOOKS = {
  regie: { hair: 'hb', skin: 'sk1', shirt: 'k', pants: 'dk', acc: 'beret' },
  kamera: { hair: 'hbl', skin: 'sk1', shirt: 'g', pants: 'db', acc: 'cap', longhair: true },
  ton: { hair: 'hg', skin: 'sk2', shirt: 'o', pants: 'dk', acc: 'boom' },
  licht: { hair: 'hr', skin: 'sk1', shirt: 'dk', pants: 'k', acc: 'gloves' },
  runner: { hair: 'k', skin: 'sk3', shirt: 'y', pants: 'b', acc: 'walkie' },
  kunde: { hair: 'hr', skin: 'sk1', shirt: 'pu', pants: 'k', acc: 'clip', longhair: true },
  chef: { hair: 'hg', skin: 'sk1', shirt: 'db', pants: 'db', acc: 'tie', bald: true },
  darst: { hair: 'hb', skin: 'sk2', shirt: 'lb', pants: 'dk', longhair: true },
  ma1: { hair: 'k', skin: 'sk3', shirt: 'w', pants: 'dg' },
  ma2: { hair: 'hbl', skin: 'sk1', shirt: 'r', pants: 'dk', longhair: true },
  ma3: { hair: 'hb', skin: 'sk2', shirt: 'tl', pants: 'k' },
  hase: { hair: 'w', skin: 'sk1', shirt: 'w', pants: 'w', shoes: 'gr', acc: 'hare' },
  feuer: { hair: 'k', skin: 'sk2', shirt: 'r', pants: 'k', acc: 'cap' },
  neffe: { hair: 'hbl', skin: 'sk1', shirt: 'lg', pants: 'b', acc: 'cap' },
  // Looks der spaeteren Stufen
  filiale: { hair: 'hr', skin: 'sk1', shirt: 'g', pants: 'dk', acc: 'clip', longhair: true },
  agentur: { hair: 'k', skin: 'sk2', shirt: 'k', pants: 'k' },
  rocker: { hair: 'k', skin: 'sk1', shirt: 'k', pants: 'db', longhair: true },
  popstar: { hair: 'y', skin: 'sk2', shirt: 'pu', pants: 'w', longhair: true },
  baeuerin: { hair: 'hg', skin: 'sk1', shirt: 'gl', pants: 'db', shoes: 'gd', acc: 'hut' },
  bademeister: { hair: 'hb', skin: 'sk2', shirt: 'r', pants: 'r', acc: 'cap' },
  physiker: { hair: 'w', skin: 'sk1', shirt: 'w', pants: 'db', bart: true },
  inka: { hair: 'y', skin: 'sk1', shirt: 'r', pants: 'k', longhair: true },
  landwirt: { hair: 'hb', skin: 'sk1', shirt: 'r', pants: 'db', shoes: 'gd', acc: 'cap' },
  moderatorin: { hair: 'k', skin: 'sk2', shirt: 'y', pants: 'k', longhair: true },
  erzaehler: { hair: 'hg', skin: 'sk1', shirt: 'b', pants: 'dk', bart: true },
  kuhkostuem: { hair: 'w', skin: 'sk1', shirt: 'w', pants: 'k' },
  kommissar: { hair: 'hg', skin: 'sk1', shirt: 'lbr', pants: 'dk', acc: 'hut' },
  star: { hair: 'hbl', skin: 'sk1', shirt: 'w', pants: 'w' }
};
