// Drehschluss – eigene 5x7-Pixelschrift (von Claude gezeichnet), als RetroFont fuer Phaser
var DS = window.DS || (window.DS = {});

DS.FONT_CHARS = ' !"#%&\'()*+,-./0123456789:;<=>?ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyzÄÖÜäöüß€„“…–·×±★♥♛☂⏰♪▲▼▶◀✓✗⚠¤☰|→½☀☾♞✸☺▣';

(function () {
  var G = {};
  function g(ch, rows) { G[ch] = rows.split(' '); }
  g('A', '.XXX. X...X X...X XXXXX X...X X...X X...X');
  g('B', 'XXXX. X...X X...X XXXX. X...X X...X XXXX.');
  g('C', '.XXX. X...X X.... X.... X.... X...X .XXX.');
  g('D', 'XXXX. X...X X...X X...X X...X X...X XXXX.');
  g('E', 'XXXXX X.... X.... XXXX. X.... X.... XXXXX');
  g('F', 'XXXXX X.... X.... XXXX. X.... X.... X....');
  g('G', '.XXX. X...X X.... X.XXX X...X X...X .XXXX');
  g('H', 'X...X X...X X...X XXXXX X...X X...X X...X');
  g('I', '.XXX. ..X.. ..X.. ..X.. ..X.. ..X.. .XXX.');
  g('J', '..XXX ...X. ...X. ...X. ...X. X..X. .XX..');
  g('K', 'X...X X..X. X.X.. XX... X.X.. X..X. X...X');
  g('L', 'X.... X.... X.... X.... X.... X.... XXXXX');
  g('M', 'X...X XX.XX X.X.X X.X.X X...X X...X X...X');
  g('N', 'X...X X...X XX..X X.X.X X..XX X...X X...X');
  g('O', '.XXX. X...X X...X X...X X...X X...X .XXX.');
  g('P', 'XXXX. X...X X...X XXXX. X.... X.... X....');
  g('Q', '.XXX. X...X X...X X...X X.X.X X..X. .XX.X');
  g('R', 'XXXX. X...X X...X XXXX. X.X.. X..X. X...X');
  g('S', '.XXXX X.... X.... .XXX. ....X ....X XXXX.');
  g('T', 'XXXXX ..X.. ..X.. ..X.. ..X.. ..X.. ..X..');
  g('U', 'X...X X...X X...X X...X X...X X...X .XXX.');
  g('V', 'X...X X...X X...X X...X X...X .X.X. ..X..');
  g('W', 'X...X X...X X...X X.X.X X.X.X X.X.X .X.X.');
  g('X', 'X...X X...X .X.X. ..X.. .X.X. X...X X...X');
  g('Y', 'X...X X...X .X.X. ..X.. ..X.. ..X.. ..X..');
  g('Z', 'XXXXX ....X ...X. ..X.. .X... X.... XXXXX');

  g('a', '..... ..... .XXX. ....X .XXXX X...X .XXXX');
  g('b', 'X.... X.... XXXX. X...X X...X X...X XXXX.');
  g('c', '..... ..... .XXX. X.... X.... X...X .XXX.');
  g('d', '....X ....X .XXXX X...X X...X X...X .XXXX');
  g('e', '..... ..... .XXX. X...X XXXXX X.... .XXX.');
  g('f', '..XX. .X..X .X... XXX.. .X... .X... .X...');
  g('g', '..... ..... .XXXX X...X X...X X...X .XXXX ....X .XXX.');
  g('h', 'X.... X.... X.XX. XX..X X...X X...X X...X');
  g('i', '..X.. ..... .XX.. ..X.. ..X.. ..X.. .XXX.');
  g('j', '...X. ..... ..XX. ...X. ...X. ...X. ...X. X..X. .XX..');
  g('k', 'X.... X.... X..X. X.X.. XX... X.X.. X..X.');
  g('l', '.XX.. ..X.. ..X.. ..X.. ..X.. ..X.. .XXX.');
  g('m', '..... ..... XX.X. X.X.X X.X.X X.X.X X.X.X');
  g('n', '..... ..... X.XX. XX..X X...X X...X X...X');
  g('o', '..... ..... .XXX. X...X X...X X...X .XXX.');
  g('p', '..... ..... XXXX. X...X X...X X...X XXXX. X.... X....');
  g('q', '..... ..... .XXXX X...X X...X X...X .XXXX ....X ....X');
  g('r', '..... ..... X.XX. XX..X X.... X.... X....');
  g('s', '..... ..... .XXXX X.... .XXX. ....X XXXX.');
  g('t', '.X... .X... XXX.. .X... .X... .X..X ..XX.');
  g('u', '..... ..... X...X X...X X...X X..XX .XX.X');
  g('v', '..... ..... X...X X...X X...X .X.X. ..X..');
  g('w', '..... ..... X...X X...X X.X.X X.X.X .X.X.');
  g('x', '..... ..... X...X .X.X. ..X.. .X.X. X...X');
  g('y', '..... ..... X...X X...X X...X X...X .XXXX ....X .XXX.');
  g('z', '..... ..... XXXXX ...X. ..X.. .X... XXXXX');

  g('Ä', 'X...X .XXX. X...X X...X XXXXX X...X X...X');
  g('Ö', 'X...X .XXX. X...X X...X X...X X...X .XXX.');
  g('Ü', '.X.X. X...X X...X X...X X...X X...X .XXX.');
  g('ä', '.X.X. ..... .XXX. ....X .XXXX X...X .XXXX');
  g('ö', '.X.X. ..... .XXX. X...X X...X X...X .XXX.');
  g('ü', '.X.X. ..... X...X X...X X...X X..XX .XX.X');
  g('ß', '.XX.. X..X. X..X. X.X.. X..X. X..X. X.XX.');

  g('0', '.XXX. X...X X..XX X.X.X XX..X X...X .XXX.');
  g('1', '..X.. .XX.. ..X.. ..X.. ..X.. ..X.. .XXX.');
  g('2', '.XXX. X...X ....X ...X. ..X.. .X... XXXXX');
  g('3', 'XXXX. ....X ....X .XXX. ....X ....X XXXX.');
  g('4', '...X. ..XX. .X.X. X..X. XXXXX ...X. ...X.');
  g('5', 'XXXXX X.... XXXX. ....X ....X X...X .XXX.');
  g('6', '..XX. .X... X.... XXXX. X...X X...X .XXX.');
  g('7', 'XXXXX ....X ...X. ..X.. .X... .X... .X...');
  g('8', '.XXX. X...X X...X .XXX. X...X X...X .XXX.');
  g('9', '.XXX. X...X X...X .XXXX ....X ...X. .XX..');

  g('.', '..... ..... ..... ..... ..... .XX.. .XX..');
  g(',', '..... ..... ..... ..... ..... .XX.. ..X.. .X...');
  g(':', '..... .XX.. .XX.. ..... .XX.. .XX.. .....');
  g(';', '..... .XX.. .XX.. ..... .XX.. ..X.. .X...');
  g('!', '..X.. ..X.. ..X.. ..X.. ..X.. ..... ..X..');
  g('?', '.XXX. X...X ....X ...X. ..X.. ..... ..X..');
  g('-', '..... ..... ..... .XXX. ..... ..... .....');
  g('+', '..... ..X.. ..X.. XXXXX ..X.. ..X.. .....');
  g('/', '....X ...X. ...X. ..X.. .X... .X... X....');
  g('(', '...X. ..X.. .X... .X... .X... ..X.. ...X.');
  g(')', '.X... ..X.. ...X. ...X. ...X. ..X.. .X...');
  g("'", '..X.. ..X.. .X...');
  g('"', '.X.X. .X.X.');
  g('„', '..... ..... ..... ..... ..... .X.X. .X.X. X.X..');
  g('“', '.X.X. X.X.. X.X..');
  g('%', 'XX..X XX..X ...X. ..X.. .X... X..XX X..XX');
  g('€', '..XXX .X... XXXX. .X... XXXX. .X... ..XXX');
  g('&', '.XX.. X..X. X.X.. .X... X.X.X X..X. .XX.X');
  g('*', '..... ..X.. X.X.X .XXX. X.X.X ..X.. .....');
  g('=', '..... ..... XXXXX ..... XXXXX ..... .....');
  g('<', '...X. ..X.. .X... X.... .X... ..X.. ...X.');
  g('>', '.X... ..X.. ...X. ....X ...X. ..X.. .X...');
  g('#', '.X.X. .X.X. XXXXX .X.X. XXXXX .X.X. .X.X.');
  g('_', '..... ..... ..... ..... ..... ..... XXXXX');
  g('…', '..... ..... ..... ..... ..... ..... X.X.X');
  g('–', '..... ..... ..... XXXXX ..... ..... .....');
  g('·', '..... ..... ..... ..X.. ..... ..... .....');
  g('×', '..... X...X .X.X. ..X.. .X.X. X...X .....');
  g('±', '..X.. ..X.. XXXXX ..X.. ..X.. ..... XXXXX');
  g('★', '..X.. ..X.. XXXXX .XXX. .X.X. X...X .....');
  g('♥', '..... .X.X. XXXXX XXXXX .XXX. ..X.. .....');
  g('♛', '..... X.X.X XXXXX XXXXX XXXXX ..... .....'); // Krone: der Kunde ist König
  g('☂', '.XXX. XXXXX X.X.X ..X.. ..X.. X.X.. .X...');
  g('⏰', '..... .XXX. X.X.X X.XXX X...X .XXX. .....');
  g('♪', '..XX. ..X.X ..X.. ..X.. XXX.. XXX.. .....');
  g('▲', '..... ..X.. .XXX. XXXXX ..... ..... .....');
  g('▼', '..... ..... XXXXX .XXX. ..X.. ..... .....');
  g('▶', 'X.... XX... XXX.. XXXX. XXX.. XX... X....');
  g('◀', '....X ...XX ..XXX .XXXX ..XXX ...XX ....X');
  g('✓', '..... ....X ...X. X..X. .XX.. .X... .....');
  g('✗', '..... X...X .X.X. ..X.. .X.X. X...X .....');
  g('⚠', '..X.. .X.X. .X.X. X.X.X X...X X.X.X XXXXX');
  g('→', '..... ..X.. ...X. XXXXX ...X. ..X.. .....');
  g('|', '..X.. ..X.. ..X.. ..X.. ..X.. ..X.. ..X..');
  g('☰', '..... XXXXX ..... XXXXX ..... XXXXX .....');
  g('¤', 'X.X.X ..... XXXXX XXXXX X.X.X ..... .....'); // Betrieb: Menschenmenge
  g('½', 'X.... X..X. X.X.. ..XX. .X..X X..X. ...XX');
  g('☀', 'X.X.X .XXX. XXXXX .XXX. X.X.X ..... .....');
  g('☾', '.XXX. XX... X.... X.... XX... .XXX. .....');
  g('♞', '..XX. .XXXX XXX.X ..XXX .XXX. XXXXX .....');
  g('✸', 'X...X .X.X. ..X.. XXXXX ..X.. .X.X. X...X');
  g('☺', '.XXX. X.X.X XXXXX X...X .XXX. .X.X. .....');
  g('▣', 'XXXXX X...X X.X.X X...X XXXXX ..... .....');
  DS.GLYPHS = G;
})();

DS.FONT_W = 6;
DS.FONT_H = 10;

DS.makeFont = function (scene) {
  if (scene.textures.exists('pixfont')) return;
  var cw = DS.FONT_W, ch = DS.FONT_H, perRow = 32, chars = DS.FONT_CHARS;
  var rows = Math.ceil(chars.length / perRow);
  var tex = scene.textures.createCanvas('pixfont', cw * perRow, ch * rows);
  var ctx = tex.getContext();
  ctx.fillStyle = '#ffffff';
  var breite = {};
  for (var i = 0; i < chars.length; i++) {
    var gl = DS.GLYPHS[chars[i]];
    if (!gl) { breite[chars[i]] = 3; continue; }
    // links buendig zuschneiden -> Proportionalschrift
    var minC = 9, maxC = -1, r, x;
    for (r = 0; r < gl.length; r++) for (x = 0; x < gl[r].length; x++) if (gl[r][x] === 'X') { minC = Math.min(minC, x); maxC = Math.max(maxC, x); }
    if (maxC < 0) { breite[chars[i]] = 3; continue; }
    breite[chars[i]] = maxC - minC + 1;
    var cx = (i % perRow) * cw, cy = Math.floor(i / perRow) * ch;
    for (r = 0; r < gl.length; r++)
      for (x = 0; x < gl[r].length; x++)
        if (gl[r][x] === 'X') ctx.fillRect(cx + x - minC, cy + r, 1, 1);
  }
  tex.refresh();
  var res = Phaser.GameObjects.RetroFont.Parse(scene, {
    image: 'pixfont', width: cw, height: ch, chars: chars, charsPerRow: perRow,
    offset: { x: 0, y: 0 }, spacing: { x: 0, y: 0 }, lineSpacing: 1
  });
  res.data.size = 10;
  for (var k = 0; k < chars.length; k++) {
    var c = res.data.chars[chars.charCodeAt(k)];
    if (c) c.xAdvance = breite[chars[k]] + 1;
  }
  scene.cache.bitmapFont.add('pix', res);
};

// Unbekannte Zeichen ersetzen, damit nichts verschwindet
DS.clean = function (s) {
  s = String(s)
    .replace(/[‚‘’´`]/g, "'")
    .replace(/[”]/g, '“')
    .replace(/—/g, '–')
    .replace(/[éèê]/g, 'e').replace(/[àáâ]/g, 'a').replace(/ı/g, 'i').replace(/ć/g, 'c');
  var out = '';
  for (var i = 0; i < s.length; i++) {
    var c = s[i];
    if (c === '\n' || DS.FONT_CHARS.indexOf(c) >= 0) out += c; else out += '?';
  }
  return out;
};
