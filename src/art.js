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
function makeObj(scene, key, fw, fd, maxH, draw) {
  var w = (fw + fd) * 16 + 4, h = (fw + fd) * 8 + maxH + 4;
  var ax = fd * 16 + 2, ay = maxH + 2;
  var pc = new PC(w, h);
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
    if (acc === 'hare') { // Hasenkostuem
      pc.rect(ox + 6, 0, 1, 3, 'w'); pc.rect(ox + 9, 0, 1, 3, 'w');
    }
  }
  pc.outline([26, 28, 44, 200]);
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
  // Schreibtisch mit Monitor
  makeObj(scene, 'tisch', 1, 1, 26, function (pc, ax, ay, P) {
    box(pc, ax, ay, 0.12, 0.2, 0.92, 0.85, 0, 12, 'lbr');
    box(pc, ax, ay, 0.35, 0.3, 0.45, 0.7, 12, 10, 'k', 'dk', 'dk');
    var a = P(0.45, 0.35, 14), b = P(0.45, 0.65, 14), c = P(0.45, 0.65, 21), d = P(0.45, 0.35, 21);
    pc.poly([a, b, c, d], 'lb');
    box(pc, ax, ay, 0.6, 0.4, 0.8, 0.7, 12, 1, 'gr');
  });
  // Buerostuhl
  makeObj(scene, 'stuhl', 1, 1, 18, function (pc, ax, ay, P) {
    box(pc, ax, ay, 0.4, 0.4, 0.6, 0.6, 0, 5, 'dk');
    box(pc, ax, ay, 0.3, 0.3, 0.7, 0.7, 5, 3, 'db');
    box(pc, ax, ay, 0.3, 0.3, 0.38, 0.7, 8, 8, 'db');
  });
  // Pflanze
  makeObj(scene, 'pflanze', 1, 1, 30, function (pc, ax, ay, P) {
    box(pc, ax, ay, 0.3, 0.3, 0.7, 0.7, 0, 8, 'o');
    var c = P(0.5, 0.5, 8);
    var pts = [[0, -18], [-6, -10], [6, -11], [-8, -4], [7, -3], [-3, -14], [3, -16], [0, -7], [-5, -1], [5, -1]];
    for (var i = 0; i < pts.length; i++) { pc.rect(c[0] + pts[i][0] - 2, c[1] + pts[i][1] - 2, 5, 4, i % 3 ? 'g' : 'gd'); }
    for (var k = 0; k < 6; k++) pc.px(c[0] + pts[k][0], c[1] + pts[k][1] - 1, 'lg');
  });
  // Drucker
  makeObj(scene, 'drucker', 1, 1, 16, function (pc, ax, ay) {
    box(pc, ax, ay, 0.15, 0.2, 0.85, 0.8, 0, 13, 'gr');
    box(pc, ax, ay, 0.3, 0.3, 0.7, 0.6, 13, 1, 'w');
  });
  // Empfangstresen (2x1)
  makeObj(scene, 'tresen', 2, 1, 18, function (pc, ax, ay) {
    box(pc, ax, ay, 0.1, 0.25, 1.9, 0.85, 0, 13, 'w', 'gr', 'cr');
    box(pc, ax, ay, 0.05, 0.2, 1.95, 0.9, 13, 2, 'dbr');
    box(pc, ax, ay, 1.3, 0.35, 1.6, 0.7, 15, 1, 'k');
  });
  // Sofa (2x1)
  makeObj(scene, 'sofa', 2, 1, 16, function (pc, ax, ay) {
    box(pc, ax, ay, 0.1, 0.2, 1.9, 0.85, 0, 7, 'r');
    box(pc, ax, ay, 0.1, 0.2, 1.9, 0.4, 7, 7, 'r');
    box(pc, ax, ay, 0.1, 0.2, 0.3, 0.85, 7, 4, 'r');
    box(pc, ax, ay, 1.7, 0.2, 1.9, 0.85, 7, 4, 'r');
  });
  // Wasserspender
  makeObj(scene, 'wasser', 1, 1, 28, function (pc, ax, ay) {
    box(pc, ax, ay, 0.3, 0.3, 0.7, 0.7, 0, 16, 'w');
    box(pc, ax, ay, 0.35, 0.35, 0.65, 0.65, 16, 9, 'lb', 'b', 'c');
  });
  // Kantinentisch (2x1) mit Hockern
  makeObj(scene, 'ktisch', 2, 1, 14, function (pc, ax, ay) {
    box(pc, ax, ay, 0.25, 0.05, 0.45, 0.2, 0, 6, 'dk'); box(pc, ax, ay, 1.15, 0.05, 1.35, 0.2, 0, 6, 'dk');
    box(pc, ax, ay, 0.2, 0.3, 1.8, 0.7, 0, 1, 'dg');
    box(pc, ax, ay, 0.3, 0.35, 1.7, 0.65, 1, 7, 'dk');
    box(pc, ax, ay, 0.1, 0.25, 1.9, 0.75, 8, 2, 'cr');
    box(pc, ax, ay, 0.65, 0.8, 0.85, 0.95, 0, 6, 'dk'); box(pc, ax, ay, 1.45, 0.8, 1.65, 0.95, 0, 6, 'dk');
  });
  // Theke mit Kaffeemaschine (2x1)
  makeObj(scene, 'theke', 2, 1, 26, function (pc, ax, ay) {
    box(pc, ax, ay, 0.05, 0.15, 1.95, 0.85, 0, 13, 'gr', 'dg', 'gr');
    box(pc, ax, ay, 0.05, 0.15, 1.95, 0.85, 13, 1, 'w');
    box(pc, ax, ay, 0.3, 0.3, 0.7, 0.7, 14, 11, 'k', 'dk', 'dk');
    box(pc, ax, ay, 0.4, 0.55, 0.6, 0.7, 16, 2, 'r');
    box(pc, ax, ay, 1.2, 0.35, 1.4, 0.55, 14, 4, 'w');
    box(pc, ax, ay, 1.5, 0.35, 1.7, 0.55, 14, 4, 'y');
  });
  // Snackautomat
  makeObj(scene, 'automat', 1, 1, 34, function (pc, ax, ay, P) {
    box(pc, ax, ay, 0.15, 0.15, 0.85, 0.85, 0, 30, 'r');
    var a = P(0.25, 0.85, 8), b = P(0.75, 0.85, 8), c = P(0.75, 0.85, 26), d = P(0.25, 0.85, 26);
    pc.poly([a, b, c, d], 'c');
    for (var i = 0; i < 3; i++) { var q = P(0.3, 0.85, 11 + i * 5); pc.rect(q[0], q[1], 6, 1, 'y'); }
  });
  // Konferenztisch (2x1)
  makeObj(scene, 'ctisch', 2, 1, 14, function (pc, ax, ay) {
    box(pc, ax, ay, 0.3, 0.35, 0.45, 0.65, 0, 9, 'dk'); box(pc, ax, ay, 1.55, 0.35, 1.7, 0.65, 0, 9, 'dk');
    box(pc, ax, ay, 0.05, 0.1, 1.95, 0.9, 9, 2, 'dbr', null, null, 'br');
  });
  // Flipchart
  makeObj(scene, 'flip', 1, 1, 34, function (pc, ax, ay, P) {
    box(pc, ax, ay, 0.45, 0.2, 0.5, 0.8, 0, 12, 'dk');
    var a = P(0.48, 0.15, 12), b = P(0.48, 0.85, 12), c = P(0.48, 0.85, 32), d = P(0.48, 0.15, 32);
    pc.poly([a, b, c, d], 'w');
    var e = P(0.48, 0.3, 26); pc.line(e[0], e[1], e[0] - 8, e[1] + 5, 'r');
    var f2 = P(0.48, 0.3, 22); pc.line(f2[0], f2[1], f2[0] - 6, f2[1] + 1, 'b');
    pc.line(e[0] - 2, e[1] + 6, e[0] - 8, e[1] + 9, 'g');
  });
  // TV-Bildschirm
  makeObj(scene, 'tv', 1, 1, 30, function (pc, ax, ay, P) {
    box(pc, ax, ay, 0.4, 0.3, 0.6, 0.7, 0, 10, 'dk');
    var a = P(0.55, 0.0, 10), b = P(0.55, 1.0, 10), c = P(0.55, 1.0, 28), d = P(0.55, 0.0, 28);
    pc.poly([a, b, c, d], 'k');
    var a2 = P(0.55, 0.1, 12), b2 = P(0.55, 0.9, 12), c2 = P(0.55, 0.9, 26), d2 = P(0.55, 0.1, 26);
    pc.poly([a2, b2, c2, d2], 'db');
    pc.line(a2[0] + 2, a2[1] - 4, a2[0] + 8, a2[1] - 9, 'b');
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
  makeObj(scene, 'schild', 1, 1, 36, function (pc, ax, ay, P) {
    box(pc, ax, ay, 0.1, 0.35, 0.9, 0.65, 0, 32, 'dk');
    box(pc, ax, ay, 0.1, 0.35, 0.9, 0.65, 32, 2, 'y');
  });
  // Baum
  makeObj(scene, 'baum', 1, 1, 52, function (pc, ax, ay, P) {
    box(pc, ax, ay, 0.42, 0.42, 0.58, 0.58, 0, 22, 'dbr');
    var c = P(0.5, 0.5, 34);
    for (var y = -16; y <= 16; y++) for (var x = -14; x <= 14; x++) {
      if ((x * x) / 196 + (y * y) / 256 <= 1) pc.px(c[0] + x, c[1] + y, ((x * 7 + y * 13) & 7) === 0 ? 'lg' : (x + y > 6 ? 'gd' : 'g'));
    }
  });
  // Hecke
  makeObj(scene, 'hecke', 1, 1, 14, function (pc, ax, ay) {
    box(pc, ax, ay, 0.0, 0.1, 1.0, 0.6, 0, 11, 'gd', null, null, 'g');
  });
  // Bank
  makeObj(scene, 'bank', 1, 1, 12, function (pc, ax, ay) {
    box(pc, ax, ay, 0.2, 0.2, 0.8, 0.8, 0, 5, 'br');
    box(pc, ax, ay, 0.2, 0.2, 0.8, 0.35, 5, 6, 'br');
  });

  // --- Filmzeug ---
  makeObj(scene, 'kamera', 1, 1, 30, function (pc, ax, ay, P) {
    var c = P(0.5, 0.5, 0), top = P(0.5, 0.5, 18);
    pc.line(c[0] - 6, c[1] + 2, top[0], top[1], 'dk'); pc.line(c[0] + 6, c[1] + 2, top[0], top[1], 'dk');
    pc.line(c[0], c[1] - 3, top[0], top[1], 'dk');
    box(pc, ax, ay, 0.3, 0.35, 0.75, 0.65, 18, 7, 'k', 'dk', 'dk');
    box(pc, ax, ay, 0.75, 0.42, 0.95, 0.58, 20, 4, 'dk', 'k', 'k');
    var l = P(0.95, 0.5, 22); pc.px(l[0], l[1], 'c');
    pc.px(top[0] - 1, top[1] - 8, 'r');
  });
  makeObj(scene, 'lampe', 1, 1, 40, function (pc, ax, ay, P) {
    var c = P(0.5, 0.5, 0), top = P(0.5, 0.5, 26);
    pc.line(c[0] - 5, c[1] + 2, top[0], top[1] + 14, 'gr'); pc.line(c[0] + 5, c[1] + 2, top[0], top[1] + 14, 'gr');
    pc.line(top[0], top[1] + 14, top[0], top[1], 'gr');
    var a = P(0.3, 0.5, 26), b = P(0.7, 0.5, 26), cc = P(0.7, 0.5, 38), d = P(0.3, 0.5, 38);
    pc.poly([a, b, cc, d], 'dk');
    var a2 = P(0.35, 0.5, 28), b2 = P(0.65, 0.5, 28), c2 = P(0.65, 0.5, 36), d2 = P(0.35, 0.5, 36);
    pc.poly([a2, b2, c2, d2], 'y');
  });
  makeObj(scene, 'monitor', 1, 1, 26, function (pc, ax, ay, P) {
    var c = P(0.5, 0.5, 0), top = P(0.5, 0.5, 14);
    pc.line(c[0] - 4, c[1] + 2, top[0], top[1], 'dk'); pc.line(c[0] + 4, c[1] + 2, top[0], top[1], 'dk');
    box(pc, ax, ay, 0.45, 0.25, 0.55, 0.75, 14, 9, 'k');
    var a = P(0.55, 0.3, 15), b = P(0.55, 0.7, 15), cc = P(0.55, 0.7, 22), d = P(0.55, 0.3, 22);
    pc.poly([a, b, cc, d], 'tl');
  });
  makeObj(scene, 'regiestuhl', 1, 1, 20, function (pc, ax, ay, P) {
    var a = P(0.3, 0.3, 0), b = P(0.7, 0.7, 0), s1 = P(0.3, 0.3, 9), s2 = P(0.7, 0.7, 9);
    pc.line(a[0], a[1], s2[0], s2[1], 'br'); pc.line(b[0], b[1], s1[0], s1[1], 'br');
    box(pc, ax, ay, 0.3, 0.3, 0.7, 0.7, 9, 1, 'k');
    box(pc, ax, ay, 0.3, 0.3, 0.7, 0.38, 10, 8, 'k');
    var t = P(0.38, 0.32, 16); pc.rect(t[0] - 2, t[1] - 1, 5, 1, 'w');
  });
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
  var env = DS.UMGEBUNG[client.id] || DS.UMGEBUNG.kowalski, inn = env.innen;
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
    else if (z === 'kantine') c = even ? DS.PAL.w : '#c9d3dc';
    else if (z === 'meeting') c = '#9c6b45';
    else if (z === 'flur') c = '#7f8796';
    else c = gx === 8 ? (even ? DS.PAL.gl : '#2f9450') : (even ? DS.PAL.as : DS.PAL.as2);
    var pts = [P(gx, gy), P(gx + 1, gy), P(gx + 1, gy + 1), P(gx, gy + 1)];
    pc.poly(pts, c);
    var t = P(gx, gy);
    // Muster
    for (var k = 0; k < 10; k++) {
      var u = rnd(gx, gy, k), v = rnd(gy, gx, k + 9);
      var p = P(gx + u, gy + v);
      if (z === 'buero') pc.px(p[0], p[1], inn.buero[2]);
      else if (z === 'aussen' && gx === 8) pc.px(p[0], p[1], k % 2 ? DS.PAL.lg : DS.PAL.gd);
      else if (z === 'aussen') { if (k < 3) pc.px(p[0], p[1], '#555b69'); }
      else if (z === 'foyer' && k < 2) pc.px(p[0], p[1], inn.foyer[2]);
    }
    if (z === 'meeting') { // Holzdielen
      for (var s = 1; s < 4; s++) { var a = P(gx + s / 4, gy), b = P(gx + s / 4, gy + 1); pc.line(a[0], a[1], b[0], b[1], '#86593a'); }
    }
    if (z === 'aussen' && gx >= 9 && gy % 3 === 0) { var l1 = P(gx + 0.1, gy), l2 = P(gx + 0.9, gy); pc.line(l1[0], l1[1], l2[0], l2[1], DS.PAL.w); }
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
  neffe: { hair: 'hbl', skin: 'sk1', shirt: 'lg', pants: 'b', acc: 'cap' }
};
