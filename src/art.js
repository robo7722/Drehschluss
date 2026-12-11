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
// Halbtransparent ueber vorhandene Pixel legen
PC.prototype.blend = function (x, y, c, al) {
  x = Math.floor(x); y = Math.floor(y);
  if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
  var a = rgba(c), i = (y * this.w + x) * 4, d = this.d;
  d[i] = d[i] + (a[0] - d[i]) * al; d[i + 1] = d[i + 1] + (a[1] - d[i + 1]) * al; d[i + 2] = d[i + 2] + (a[2] - d[i + 2]) * al;
  if (d[i + 3] === 0) { d[i + 3] = 255; }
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
  DS.objDefs[key] = { fw: fw, fd: fd, ox: ax / w, oy: ay / h };
}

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
    var acc = look.acc;
    if (look.bald) { pc.rect(ox + 6, 2, 4, 1, pal.s); pc.rect(ox + 5, 3, 6, 1, pal.s); }
    if (look.longhair) { pc.rect(ox + 5, 5, 1, 4, pal.h); pc.rect(ox + 10, 5, 1, 4, pal.h); }
    if (acc === 'beret') { pc.rect(ox + 5, 1, 7, 2, 'k'); pc.px(ox + 8, 0, 'k'); pc.rect(ox + 5, 9, 6, 1, 'r'); }
    if (acc === 'cap') { pc.rect(ox + 5, 2, 6, 2, 'r'); pc.rect(ox + 3, 3, 3, 1, 'r'); }
    if (acc === 'phones') { pc.rect(ox + 5, 1, 6, 1, 'k'); pc.rect(ox + 4, 4, 2, 3, 'k'); pc.rect(ox + 10, 4, 2, 3, 'k'); }
    if (acc === 'boom') { pc.line(ox + 11, 12, ox + 15, 0, 'gr'); pc.rect(ox + 13, 0, 3, 2, 'dg'); }
    if (acc === 'gloves') { pc.px(ox + 4, 12, 'k'); pc.px(ox + 11, 12, 'k'); pc.rect(ox + 6, 13, 4, 1, 'y'); }
    if (acc === 'walkie') { pc.rect(ox + 11, 10, 2, 3, 'k'); pc.px(ox + 12, 8, 'k'); pc.px(ox + 12, 9, 'k'); }
    if (acc === 'tie') { pc.px(ox + 7, 9, 'r'); pc.px(ox + 8, 9, 'r'); pc.rect(ox + 7, 10, 2, 3, 'r'); pc.px(ox + 6, 9, 'w'); pc.px(ox + 9, 9, 'w'); }
    if (acc === 'clip') { pc.rect(ox + 11, 10, 3, 4, 'cr'); pc.rect(ox + 12, 9, 1, 1, 'dg'); }
    if (acc === 'glasses') { pc.rect(ox + 5, 5, 3, 1, 'k'); pc.rect(ox + 9, 5, 3, 1, 'k'); }
    if (acc === 'sonnenbrille') { pc.rect(ox + 5, 5, 6, 1, 'k'); pc.px(ox + 6, 5, '#41a6f6'); pc.px(ox + 9, 5, '#41a6f6'); }
    if (acc === 'hut') { pc.rect(ox + 3, 3, 10, 1, '#8a5a3c'); pc.rect(ox + 5, 1, 6, 2, '#a87850'); pc.rect(ox + 5, 2, 6, 1, '#5c3a28'); }
    if (acc === 'hare') { // Hasenkostuem
      pc.rect(ox + 6, 0, 1, 3, 'w'); pc.rect(ox + 9, 0, 1, 3, 'w');
    }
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
    h.L(0.1, 1.9, 0.85, 5, 8, '#3b5dc9');
    box(pc, ax, ay, 0.55, 0.2, 1.4, 0.8, 11, 7, '#f4f4f4', '#cfd6dd', '#e6e9ec');
    h.L(0.6, 0.95, 0.8, 12, 17, '#29366f'); h.L(1.0, 1.35, 0.8, 12, 17, '#29366f'); h.R(1.4, 0.25, 0.75, 12, 17, '#29366f');
    box(pc, ax, ay, 0.85, 0.35, 1.05, 0.65, 18, 3, '#41a6f6', '#29366f', '#3b5dc9');
    var t = P(0.25, 0.85, 7); pc.text('POLIZEI', t[0], t[1] - 2, '#29366f', 0.5);
    rad(0.45); rad(1.55);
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
    [[-14, 4], [14, 5], [-9, -6], [10, -7], [0, -10], [-16, 10], [16, 11]].forEach(function (b) { pc.line(c[0], c[1], c[0] + b[0], c[1] + b[1], '#2d8a4a'); pc.line(c[0], c[1] + 1, c[0] + b[0], c[1] + b[1] + 1, '#38b764'); pc.line(c[0], c[1] - 1, c[0] + b[0] / 2, c[1] + b[1] / 2 - 1, '#5ac06e'); });
    pc.rect(c[0] - 1, c[1] + 1, 3, 2, '#5c3a28');
  }, { ins: 0.3 });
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

DS.makeBackground = function (scene, key, client) {
  var W = 480, H = 230, ox = 232, oy = 40;
  var pc = new PC(W, H);
  var P = function (x, y, z) { return iso(ox, oy, x, y, z); };
  function rnd(i, j, s) { var n = Math.sin(i * 127.1 + j * 311.7 + (s || 0) * 74.7) * 43758.5453; return n - Math.floor(n); }
  var mname = DS.kundeStufe ? DS.STUFEN[DS.kundeStufe(client)].motiv : 'firma';
  var env = DS.UMGEBUNG[client.id] || DS.UMGEBUNG['m_' + mname] || DS.UMGEBUNG.kowalski, inn = env.innen;
  // --- Umgebung: Boden rund ums Gelaende ---
  pc.rect(0, 0, W, H, '#30343f');
  for (var ey = -16; ey < 28; ey++) for (var ex = -16; ex < 30; ex++) {
    if (ex >= 0 && ex < DS.MAP_W && ey >= 0 && ey < DS.MAP_H) continue;
    var q0 = P(ex, ey), qc = P(ex + 0.5, ey + 0.5);
    if (qc[0] < -20 || qc[0] > W + 20 || qc[1] < -20 || qc[1] > H + 20) continue;
    var ring = ex >= -1 && ex <= DS.MAP_W && ey >= -1 && ey <= DS.MAP_H;
    var strasse = (ey === DS.MAP_H + 1 || ey === DS.MAP_H + 2) || (ex === DS.MAP_W + 1 || ex === DS.MAP_W + 2);
    var ec = ring ? (((ex + ey) & 1) ? '#9aa1ab' : '#8f96a1') : (strasse ? '#3d414b' : env.feld(ex, ey, rnd(ex, ey, 3)));
    pc.poly([P(ex, ey), P(ex + 1, ey), P(ex + 1, ey + 1), P(ex, ey + 1)], ec);
    if (strasse && !ring) {
      if (ey === DS.MAP_H + 1 && (ex & 1) && !(ex === DS.MAP_W + 1 || ex === DS.MAP_W + 2)) { var m1 = P(ex + 0.2, ey + 1), m2 = P(ex + 0.7, ey + 1); pc.line(m1[0], m1[1], m2[0], m2[1], '#d9d3c0'); }
      if (ex === DS.MAP_W + 1 && (ey & 1) && !(ey === DS.MAP_H + 1 || ey === DS.MAP_H + 2)) { var m3 = P(ex + 1, ey + 0.2), m4 = P(ex + 1, ey + 0.7); pc.line(m3[0], m3[1], m4[0], m4[1], '#d9d3c0'); }
    }
    if (ring) { var k0 = P(ex, ey); pc.px(k0[0], k0[1], '#7d838d'); }
  }
  // Bordsteinkanten
  (function () { var a = P(-1, DS.MAP_H + 1), b = P(DS.MAP_W + 1, DS.MAP_H + 1), c = P(DS.MAP_W + 1, -1);
    pc.line(a[0], a[1], b[0], b[1], '#c9ccd2'); pc.line(b[0], b[1], c[0], c[1], '#c9ccd2'); })();
  // Gebaeude (von hinten nach vorne)
  env.bauten.slice().sort(function (a, b) { return (a.x0 + a.y0) - (b.x0 + b.y0); }).forEach(function (b) { bau(pc, P, b, rnd); });
  // Umgebung zuruecknehmen: Gelaende selbst soll leuchten
  pc.toene(0.74, '#29366f', 0.12);
  // Schlagschatten des Gebaeudes nach rechts unten
  for (var sy2 = 0; sy2 < 3; sy2++) { var s1 = P(-0.2, DS.MAP_H + 0.1 + sy2 * 0.25), s2 = P(DS.MAP_W + 0.1 + sy2 * 0.25, DS.MAP_H + 0.1 + sy2 * 0.25), s3 = P(DS.MAP_W + 0.1 + sy2 * 0.25, -0.2);
    pc.line(s1[0], s1[1], s2[0], s2[1], [20, 22, 34, 255]); pc.line(s2[0], s2[1], s3[0], s3[1], [20, 22, 34, 255]); }
  for (var gy = 0; gy < DS.MAP_H; gy++) for (var gx = 0; gx < DS.MAP_W; gx++) {
    var z = DS.zoneAt(gx, gy), c;
    var even = (gx + gy) % 2 === 0;
    if (z === 'buero') c = even ? inn.buero[0] : inn.buero[1];
    else if (z === 'foyer') c = even ? inn.foyer[0] : inn.foyer[1];
    else if (z === 'kantine') c = inn.kantine ? inn.kantine[even ? 0 : 1] : (even ? DS.PAL.w : '#c9d3dc');
    else if (z === 'meeting') c = inn.meeting ? inn.meeting[even ? 0 : 1] : '#9c6b45';
    else if (z === 'flur') c = inn.flur || '#7f8796';
    else c = gx === 8 ? (inn.streifen ? inn.streifen[even ? 0 : 1] : (even ? DS.PAL.gl : '#2f9450')) : (inn.aussen ? inn.aussen[even ? 0 : 1] : (even ? DS.PAL.as : DS.PAL.as2));
    var pts = [P(gx, gy), P(gx + 1, gy), P(gx + 1, gy + 1), P(gx, gy + 1)];
    pc.poly(pts, c);
    var t = P(gx, gy);
    // Muster
    for (var k = 0; k < 10; k++) {
      var u = rnd(gx, gy, k), v = rnd(gy, gx, k + 9);
      var p = P(gx + u, gy + v);
      if (z === 'buero') pc.px(p[0], p[1], inn.buero[2]);
      else if (z === 'aussen' && gx === 8) pc.px(p[0], p[1], k % 2 ? DS.PAL.lg : DS.PAL.gd);
      else if (z === 'aussen') { if (k < (inn.aussenPunkte || 3)) pc.px(p[0], p[1], inn.aussenTupfer || '#555b69'); }
      else if (z === 'kantine' && inn.tupfer) { if (k < 4) pc.px(p[0], p[1], inn.tupfer); }
      else if (z === 'foyer' && k < 2) pc.px(p[0], p[1], inn.foyer[2]);
    }
    if (z === 'meeting' && (!inn.meeting || inn.meeting[2])) { // Dielen/Fugen
      for (var s = 1; s < 4; s++) { var a = P(gx + s / 4, gy), b = P(gx + s / 4, gy + 1); pc.line(a[0], a[1], b[0], b[1], inn.meeting ? inn.meeting[2] : '#86593a'); }
    }
    if (z === 'aussen' && inn.parkplatz !== false && gx >= 9 && gy % 3 === 0) { var l1 = P(gx + 0.1, gy), l2 = P(gx + 0.9, gy); pc.line(l1[0], l1[1], l2[0], l2[1], DS.PAL.w); }
  }
  // Glasfront zwischen Haus und Aussenbereich (niedrig)
  for (var y2 = 0; y2 < DS.MAP_H; y2++) {
    if (y2 === 5) continue;
    var a1 = P(8, y2, 0), b1 = P(8, y2 + 1, 0), c1 = P(8, y2 + 1, 9), d1 = P(8, y2, 9);
    pc.poly([a1, b1, c1, d1], [115, 239, 247, 255]);
    pc.line(d1[0], d1[1], c1[0], c1[1], 'w');
    pc.line(a1[0], a1[1], d1[0], d1[1], 'gr');
  }
  // Trennlinien der Raeume (Fussleisten)
  function edgeLine(x0, y0, x1, y1, c) { var a = P(x0, y0), b = P(x1, y1); pc.line(a[0], a[1], b[0], b[1], c); }
  edgeLine(0, 5, 2, 5, 'dk'); edgeLine(3, 5, 5, 5, 'dk'); edgeLine(6, 5, 8, 5, 'dk');
  edgeLine(0, 6, 2, 6, 'dk'); edgeLine(3, 6, 5, 6, 'dk'); edgeLine(6, 6, 8, 6, 'dk');
  edgeLine(4, 0, 4, 5, 'dk'); edgeLine(4, 6, 4, 11, 'dk');

  // Hintere Waende
  var WH = DS.WALL_H;
  for (var x = 0; x < 8; x++) {
    var A = P(x, 0, 0), B = P(x + 1, 0, 0), C = P(x + 1, 0, WH), D = P(x, 0, WH);
    pc.poly([A, B, C, D], x >= 4 ? inn.wandHinten[1] : inn.wandHinten[0]);
    if (x < 4 || x === 7) { // Fenster
      pc.poly([P(x + 0.2, 0, 12), P(x + 0.8, 0, 12), P(x + 0.8, 0, 30), P(x + 0.2, 0, 30)], 'lb');
      pc.poly([P(x + 0.2, 0, 22), P(x + 0.5, 0, 30), P(x + 0.35, 0, 30), P(x + 0.2, 0, 26)], 'c');
      var f1 = P(x + 0.5, 0, 12), f2 = P(x + 0.5, 0, 30); pc.line(f1[0], f1[1], f2[0], f2[1], 'w');
    }
    var top1 = P(x, 0, WH), top2 = P(x + 1, 0, WH); pc.line(top1[0], top1[1], top2[0], top2[1], 'dg');
    var bot1 = P(x, 0, 2), bot2 = P(x + 1, 0, 2); pc.line(bot1[0], bot1[1], bot2[0], bot2[1], 'dg');
  }
  for (var y = 0; y < DS.MAP_H; y++) {
    var A2 = P(0, y, 0), B2 = P(0, y + 1, 0), C2 = P(0, y + 1, WH), D2 = P(0, y, WH);
    pc.poly([A2, B2, C2, D2], y >= 6 ? inn.wandLinks[1] : inn.wandLinks[0]);
    if (y % 2 === 1 && y !== 5) {
      pc.poly([P(0, y + 0.2, 12), P(0, y + 0.8, 12), P(0, y + 0.8, 30), P(0, y + 0.2, 30)], 'lb');
      pc.poly([P(0, y + 0.55, 30), P(0, y + 0.8, 22), P(0, y + 0.8, 26), P(0, y + 0.7, 30)], 'c');
    }
    if (y === 5) { // Tuer
      pc.poly([P(0, y + 0.2, 0), P(0, y + 0.8, 0), P(0, y + 0.8, 24), P(0, y + 0.2, 24)], 'br');
      var kn = P(0, y + 0.7, 12); pc.px(kn[0], kn[1], 'y');
    }
    var t1 = P(0, y, WH), t2 = P(0, y + 1, WH); pc.line(t1[0], t1[1], t2[0], t2[1], 'dg');
  }
  // Wandoberkante
  var e0 = P(0, 0, WH); pc.line(e0[0], e0[1], e0[0], e0[1] + WH, 'dg');
  // Firmenlogo im Foyer
  var L0 = P(4.35, 0, 30);
  var logo = client.logo;
  var len = logo.length * 6 + 6;
  pc.poly([P(4.25, 0, 20), P(4.25 + len / 16, 0, 20), P(4.25 + len / 16, 0, 33), P(4.25, 0, 33)], client.farbe || 'b');
  pc.text(logo, L0[0], L0[1] + 1, 'w', 0.5);
  // Uhr an der Kantinenwand
  var u = P(0, 8.5, 26); pc.rect(u[0] - 3, u[1] - 3, 6, 6, 'w'); pc.px(u[0], u[1] - 2, 'k'); pc.px(u[0], u[1] - 1, 'k'); pc.px(u[0] + 1, u[1], 'k');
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
  pc.toTexture(scene, 'titelbg');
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
  makeGoose(scene);
  makeClapper(scene);
  makeBubble(scene);
  makeRain(scene);
  makePlanBg(scene);
  makeTitleBg(scene);
  // Figuren
  for (var k in DS.LOOKS) DS.makePerson(scene, 'p_' + k, DS.LOOKS[k]);
};

DS.LOOKS = {
  regie: { hair: 'hb', skin: 'sk1', shirt: 'k', pants: 'dk', acc: 'beret' },
  kamera: { hair: 'hbl', skin: 'sk1', shirt: 'g', pants: 'db', acc: 'cap', longhair: true },
  ton: { hair: 'hg', skin: 'sk2', shirt: 'o', pants: 'dk', acc: 'boom' },
  licht: { hair: 'hr', skin: 'sk1', shirt: 'dk', pants: 'k', acc: 'gloves' },
  runner: { hair: 'k', skin: 'sk3', shirt: 'y', pants: 'b', acc: 'walkie' },
  kunde: { hair: 'hr', skin: 'sk1', shirt: 'pu', pants: 'k', acc: 'clip', longhair: true },
  chef: { hair: 'hg', skin: 'sk1', shirt: 'db', pants: 'db', acc: 'tie', bald: true },
  darst: { hair: 'hb', skin: 'sk2', shirt: 'lb', pants: 'dk', acc: 'glasses', longhair: true },
  ma1: { hair: 'k', skin: 'sk3', shirt: 'w', pants: 'dg' },
  ma2: { hair: 'hbl', skin: 'sk1', shirt: 'r', pants: 'dk', longhair: true },
  ma3: { hair: 'hb', skin: 'sk2', shirt: 'tl', pants: 'k' },
  hase: { hair: 'w', skin: 'sk1', shirt: 'w', pants: 'w', shoes: 'gr', acc: 'hare' },
  feuer: { hair: 'k', skin: 'sk2', shirt: 'r', pants: 'k', acc: 'cap' },
  neffe: { hair: 'hbl', skin: 'sk1', shirt: 'lg', pants: 'b', acc: 'cap' },
  // Looks der spaeteren Stufen
  filiale: { hair: 'hr', skin: 'sk1', shirt: 'g', pants: 'dk', acc: 'clip', longhair: true },
  agentur: { hair: 'k', skin: 'sk2', shirt: 'k', pants: 'k', acc: 'glasses' },
  rocker: { hair: 'k', skin: 'sk1', shirt: 'k', pants: 'db', acc: 'sonnenbrille', longhair: true },
  popstar: { hair: 'y', skin: 'sk2', shirt: 'pu', pants: 'w', acc: 'sonnenbrille', longhair: true },
  baeuerin: { hair: 'hg', skin: 'sk1', shirt: 'gl', pants: 'db', shoes: 'gd', acc: 'hut' },
  kommissar: { hair: 'hg', skin: 'sk1', shirt: 'lbr', pants: 'dk', acc: 'hut' },
  star: { hair: 'hbl', skin: 'sk1', shirt: 'w', pants: 'w', acc: 'sonnenbrille' }
};
