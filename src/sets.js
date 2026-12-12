// Drehschluss – ein eigenes Set pro Auftrag: Bauart, Boeden, Waende, Umgebung, Requisiten, Raumnamen.
// typ: 'innen' (Gebaeude mit Fenstern), 'halle' (Studio/Halle ohne Fenster), 'aussen' (unter freiem Himmel)
// Raster: Bereich 1 x0-3/y0-4, Bereich 2 x4-7/y0-4, Bereich 3 x0-3/y6-10, Bereich 4 x4-7/y6-10, Aussen x8-11
var DS = window.DS || (window.DS = {});

(function () {
  // Haeufige Bausteine
  var BUERO = [['tisch', 0, 0], ['stuhl', 0, 1], ['tisch', 2, 0], ['stuhl', 2, 1], ['tisch', 0, 3], ['drucker', 3, 0], ['pflanze', 3, 4]];
  var KANTINE = [['theke', 0, 6], ['automat', 3, 6], ['ktisch', 0, 8], ['ktisch', 2, 8], ['ktisch', 0, 10]];
  function B(c1, c2, m, t, extra) { var o = { c: [c1, c2], m: m, t: t }; if (extra) for (var k in extra) o[k] = extra[k]; return o; }
  var STADT = { feld: function (gx, gy, r) { return ((gx + gy) % 2) ? '#62666f' : '#5d626b'; } };

  DS.SETS = {
    // ================= Imagefilm =================
    kowalski: { // Volksgagen: Autowerk mit Showroom
      typ: 'innen', zonen: { buero: 'Büro', foyer: 'Showroom', kantine: 'Kantine', meeting: 'Werkstatt', aussen: 'Werkshof' },
      beschreibung: 'Autowerk: Büro mit blauem Teppich, Showroom mit glänzenden Fliesen und zwei Neuwagen, Werkstatt mit Motor und Reifenstapeln, Werkshof mit Firmenwagen. Rundherum Werkshallen und Schlot.',
      boden: { foyer: B('#eef1f4', '#dfe4e9', 'fliesen', null, { fugen: '#c9d1da' }), meeting: B('#7d838d', '#757b85', 'beton', '#94b0c2') },
      waende: { hinten: ['#c9d1da', '#eef1f4'], links: ['#aeb9c6', '#e3e8ea'] },
      moebel: BUERO.concat([['auto_blau', 6, 1], ['auto_weiss', 6, 3], ['pflanze', 4, 0], ['aufsteller', 4, 4]], KANTINE,
        [['motor', 5, 6], ['werkbank', 4, 8], ['reifen', 7, 6], ['reifen', 7, 10], ['motor', 6, 9]],
        [['schild', 9, 1], ['van', 10, 6], ['auto_rot', 10, 1], ['baum', 11, 3], ['auto_gelb', 10, 10], ['hecke', 9, 0]])
    },
    kruemel: { // Haribaer: bunte Suesswaren-Zentrale
      typ: 'innen', zonen: { buero: 'Büro', foyer: 'Bärenhalle', kantine: 'Naschecke', meeting: 'Labor', aussen: 'Lieferhof' },
      beschreibung: 'Bonbon-Zentrale: rosa und gelbe Wände, bunte Fliesen in der Bärenhalle mit zwei Riesen-Gummibären und Bonbongläsern, Naschecke mit Kuchentheke, Geschmackslabor mit Kesseln, Lieferhof mit Lastwagen. Rundherum Altstadt.',
      boden: { buero: B('#e0a7c0', '#d898b4', 'teppich', '#f2c0d4'), foyer: B('#ffcd75', '#f4f4f4', 'fliesen'), kantine: B('#f2b8c0', '#f4f4f4', 'fliesen'), meeting: B('#f4f4f4', '#e6e9ec', 'fliesen', null, { fugen: '#d6dee6' }) },
      waende: { hinten: ['#f2c0d4', '#ffe6a8'], links: ['#e8b0c8', '#fff1d0'] },
      moebel: BUERO.concat([['baer', 4, 0], ['baer', 7, 0], ['bonbonglas', 6, 1], ['bonbonglas', 7, 3], ['bonbonglas', 4, 4], ['sofa', 6, 3]],
        [['theke', 0, 6], ['bonbonglas', 3, 6], ['ktisch', 0, 8], ['ktisch', 2, 8], ['baer', 3, 10]],
        [['kessel', 5, 6], ['kessel', 6, 6], ['werkbank', 4, 8], ['bonbonglas', 7, 10]],
        [['schild', 9, 1], ['van', 10, 6], ['baertruck', 10, 1], ['baum', 11, 3], ['hecke', 9, 0]])
    },
    pfennig: { // Deutsche Bahnsteig: Zentrale mit eigenem Bahnsteig
      typ: 'innen', zonen: { buero: 'Leitstelle', foyer: 'Halle', kantine: 'Bistro', meeting: 'Meeting', aussen: 'Bahnsteig' },
      beschreibung: 'Bahn-Zentrale: Leitstelle mit Bildschirmen, Bahnhofshalle mit Anzeigetafel, Fahrkartenautomat und Bahnhofsuhr, Bordbistro, draußen ein echter Bahnsteig mit Gleis und Zug. Rundherum Glastürme.',
      boden: { foyer: B('#b8b0a4', '#a69e92', 'fliesen', '#c8c0b4'), kantine: B('#b13e53', '#9c3548', 'teppich', '#cf5a6e'), aussen: B('#9aa1ab', '#8f96a1', 'beton', '#b4c0cc'), streifen: B('#ffcd75', '#ffcd75', 'glatt') },
      waende: { hinten: ['#d5e0dc', '#e4ebe8'], links: ['#b9cbc4', '#e9efed'] },
      moebel: BUERO.concat([['tafel', 6, 1], ['fahrkarte', 4, 0], ['bahnuhr', 7, 0], ['bank', 6, 3], ['bank', 7, 3]], KANTINE,
        [['ctisch', 5, 7], ['stuhl', 5, 6], ['stuhl', 6, 6], ['flip', 7, 6], ['tv', 4, 8]],
        [['bahnuhr', 9, 1], ['van', 10, 6], ['gleis', 10, 0], ['zug', 10, 1], ['gleis', 10, 9], ['bank', 11, 4]])
    },
    // ================= Werbespot =================
    frischfix: { // Lidle: Discounter
      typ: 'innen', glas: false, zonen: { buero: 'Regalgang', foyer: 'Eingang', kantine: 'Kassen', meeting: 'Lager', aussen: 'Parkplatz' },
      beschreibung: 'Discounter: gelb-blaue Wände ohne Fenster, Regalgänge, Kühltruhe, Obststand am Eingang, drei Kassen, Lager mit Paletten, großer Parkplatz mit Einkaufswagen. Rundherum Gewerbegebiet.',
      boden: { buero: B('#e6eaee', '#d8dde2', 'fliesen', null, { fugen: '#c9d1da' }), foyer: B('#d8dde2', '#cfd5db', 'fliesen'), kantine: B('#e6eaee', '#d8dde2', 'fliesen'), meeting: B('#8f949c', '#878c94', 'beton', '#a0a6ae') },
      waende: { hinten: ['#ffcd75', '#3b5dc9'], links: ['#3b5dc9', '#ffcd75'], fenster: false },
      moebel: [['regal', 0, 0], ['regal', 1, 0], ['regal', 2, 0], ['kuehl', 3, 0], ['regal', 0, 3], ['wagen', 3, 3],
        ['obst', 4, 0], ['obststand', 6, 1], ['aufsteller', 4, 4], ['wagen', 6, 3], ['wagen', 7, 3], ['palette', 7, 0],
        ['kasse', 0, 6], ['regal', 3, 6], ['kasse', 0, 8], ['kasse', 0, 10], ['wagen', 3, 9],
        ['palette', 5, 6], ['palette', 6, 6], ['palette', 7, 6], ['palette', 4, 8], ['kuehl', 7, 10],
        ['schild', 9, 1], ['van', 10, 6], ['wagen', 9, 2], ['wagen', 10, 2], ['auto_blau', 10, 9], ['baum', 11, 0]]
    },
    knusper: { // Knellogg's: Werbestudio mit Kuechenset
      typ: 'halle', zonen: { buero: 'Küchenset', foyer: 'Frühstück', kantine: 'Catering', meeting: 'Packshot', aussen: 'Studiohof' },
      beschreibung: 'Werbestudio in einer schwarzen Halle: Küchenset mit gelben Fronten, Frühstückstisch mit Riesen-Cornflakes-Packung, Packshot-Ecke mit Scheinwerfern, Catering. Rundherum Studiohallen.',
      boden: { buero: B('#f4f4f4', '#ef7d57', 'fliesen'), foyer: B('#c28a5c', '#b5855c', 'holz', '#a87850'), kantine: B('#4a4f5c', '#444956', 'beton'), meeting: B('#f4f4f4', '#f4f4f4', 'glatt'), flur: B('#2a2d3a', '#2a2d3a', 'glatt') },
      waende: { hinten: ['#ffcd75', '#2a2d3a'], links: ['#2a2d3a', '#2a2d3a'], fenster: false }, raeume: false, uhr: false,
      umgebung: { bauten: [{ x0: -10, y0: -1, x1: -3, y1: 5, h: 48, art: 'halle', farbe: '#94b0c2', dach: '#7d93a8', streifen: '#ffcd75' }, { x0: 0, y0: -9, x1: 8, y1: -2, h: 52, art: 'halle', farbe: '#a6b8c8', dach: '#7d93a8', streifen: '#b13e53' }] },
      moebel: [['kueche', 0, 0], ['kuehlschrank', 2, 0], ['kueche', 0, 3], ['flakes', 3, 0], ['lampe', 3, 4],
        ['ctisch', 6, 1], ['stuhl', 6, 3], ['stuhl', 7, 3], ['flakes', 4, 0], ['lampe', 4, 4], ['kamera', 7, 0],
        ['theke', 0, 6], ['ktisch', 0, 8], ['ktisch', 2, 8], ['automat', 3, 6],
        ['flakes', 6, 6], ['lampe', 5, 6], ['lampe', 7, 7], ['monitor', 4, 8], ['bonbonglas', 7, 10],
        ['schild', 9, 1], ['van', 10, 6], ['kiste', 9, 2], ['kiste', 10, 2], ['baum', 11, 0]]
    },
    blubb: { // Kola-Kola: Weihnachtsdreh im Sommer, komplett draussen
      typ: 'aussen', logoX: 3.0, zonen: { buero: 'Winterwald', foyer: 'Markt', kantine: 'Glühwein', meeting: 'Packshot', aussen: 'Truck' },
      beschreibung: 'Draußen, Kunstschnee im Hochsommer: Winterwald mit Tannen, Weihnachtsmarkt mit Ständen, Glühweinstand, Packshot-Ecke, der große rote Weihnachtstruck. Rundherum grüner Park (es ist Juli).',
      boden: { buero: B('#f4f4f4', '#e6eef4', 'schnee', '#c9e3f0'), foyer: B('#eef4f8', '#f4f4f4', 'schnee', '#c9e3f0'), kantine: B('#e6eef4', '#f4f4f4', 'schnee', '#c9e3f0'), meeting: B('#f4f4f4', '#eef4f8', 'schnee', '#c9e3f0'), flur: B('#f4f4f4', '#f4f4f4', 'schnee', '#c9e3f0'), aussen: B('#3f9a5a', '#38904f', 'gras') },
      umgebung: { feld: function (gx, gy, r) { return r < 0.5 ? '#3f9a5a' : '#38904f'; }, strasse: false, ring: ['#4aa860', '#3f9a5a'],
        bauten: [{ x0: -6, y0: 1, x1: -5, y1: 2, h: 0, art: 'baum' }, { x0: -5, y0: 6, x1: -4, y1: 7, h: 0, art: 'baum' }, { x0: 2, y0: -6, x1: 3, y1: -5, h: 0, art: 'baum' }, { x0: 7, y0: -5, x1: 8, y1: -4, h: 0, art: 'baum' }, { x0: 15, y0: 3, x1: 16, y1: 4, h: 0, art: 'baum' }, { x0: 4, y0: 15, x1: 5, y1: 16, h: 0, art: 'baum' }] },
      moebel: [['tanne', 0, 0], ['tanne', 2, 0], ['tanne', 0, 3], ['tanne', 3, 4], ['tanne', 3, 0],
        ['stand', 6, 1], ['tanne', 4, 0], ['tanne', 7, 0], ['kiste', 6, 3], ['tanne', 4, 4],
        ['stand', 0, 6], ['ktisch', 0, 8], ['tanne', 3, 6], ['tanne', 0, 10],
        ['kuehl', 5, 6], ['lampe', 4, 8], ['kamera', 7, 7], ['tanne', 7, 10],
        ['van', 10, 6], ['kolatruck', 10, 1], ['tanne', 11, 3], ['tanne', 11, 10], ['lampe', 9, 9]]
    },
    // ================= Musikvideo =================
    blechwolf: { // Dammstein: Industrieruine unter freiem Himmel
      typ: 'aussen', nacht: true, zonen: { buero: 'Bühne', foyer: 'Ruine', kantine: 'Moshpit', meeting: 'Backstage', aussen: 'Hof' },
      beschreibung: 'Draußen bei Nacht: Hauptbühne mit Schlagzeug und Boxen auf Beton, Ruinenmauern mit Graffiti, Feuerfässer überall, Moshpit auf Kies, Backstage-Container. Rundherum verfallene Backsteinhallen und ein Schlot.',
      boden: { buero: B('#4a4f5c', '#444956', 'beton', '#566c86'), foyer: B('#5d626b', '#566c86', 'beton', '#7d838d'), kantine: B('#7a7a6a', '#6b6b5c', 'sand', '#94947a'), meeting: B('#4a4f5c', '#444956', 'beton'), flur: B('#5d626b', '#5d626b', 'beton'), aussen: B('#4a4f5c', '#424653', 'beton') },
      umgebung: { strasse: false, ring: ['#5d626b', '#566c86'], feld: function (gx, gy, r) { return r < 0.3 ? '#5a5a4c' : '#4a4f5c'; },
        bauten: [{ x0: -9, y0: -1, x1: -3, y1: 5, h: 30, art: 'halle', farbe: '#8a4a3c', dach: '#5c3a28', streifen: '#ef7d57' }, { x0: 0, y0: -8, x1: 7, y1: -2, h: 40, art: 'halle', farbe: '#7a3e33', dach: '#4a2e1e', streifen: '#ffcd75' }, { x0: -3.6, y0: -4.6, x1: -2.6, y1: -3.6, h: 90, art: 'schlot' }] },
      moebel: [['buehne', 0, 0], ['box', 2, 0], ['box', 3, 0], ['mikro', 2, 2], ['feuerfass', 0, 3], ['feuerfass', 3, 3],
        ['mauer', 4, 0], ['mauer', 7, 0], ['feuerfass', 6, 1], ['mauer', 7, 3], ['feuerfass', 4, 4],
        ['box', 0, 6], ['feuerfass', 3, 6], ['lichtturm', 0, 10], ['lichtturm', 3, 10],
        ['kiste', 5, 6], ['kiste', 6, 6], ['spiegel', 7, 6], ['sofa', 4, 8],
        ['van', 10, 6], ['feuerfass', 9, 1], ['tonne', 10, 1], ['mauer', 11, 3], ['feuerfass', 11, 10]]
    },
    luna: { // Helene Fischstaebchen: TV-Showbuehne
      typ: 'halle', zonen: { buero: 'Treppe', foyer: 'Bühne', kantine: 'Publikum', meeting: 'Garderobe', aussen: 'Eingang' },
      beschreibung: 'Große TV-Show in einer Studiohalle mit glitzerndem Vorhang: Showtreppe, Glitzerbühne mit Discokugel und Lichttürmen, Publikumsreihen, Garderobe mit Spiegeln und Kleiderstangen, Bühneneingang mit Fans.',
      boden: { buero: B('#2a2d3a', '#262935', 'buehne'), foyer: B('#29366f', '#1d2350', 'buehne'), kantine: B('#5d275d', '#4a2050', 'teppich', '#7a3a7a'), meeting: B('#d9cbb5', '#cfc0a8', 'teppich', '#e6dcc8'), flur: B('#2a2d3a', '#2a2d3a', 'glatt') },
      waende: { hinten: ['#5d275d', '#5d275d'], links: ['#3d1a3d', '#3d1a3d'], stil: 'vorhang', fenster: false }, raeume: false, uhr: false,
      moebel: [['treppe', 0, 0], ['lichtturm', 3, 0], ['lichtturm', 0, 3], ['discokugel', 3, 3],
        ['buehne', 6, 1], ['discokugel', 4, 0], ['lichtturm', 7, 0], ['box', 4, 4], ['box', 7, 3],
        ['publikum', 0, 7], ['publikum', 0, 9], ['lichtturm', 3, 6], ['kamera', 3, 10],
        ['spiegel', 5, 6], ['spiegel', 6, 6], ['kleider', 7, 6], ['kleider', 4, 8], ['sofa', 6, 9],
        ['van', 10, 6], ['absperr', 9, 1], ['absperr', 10, 1], ['baum', 11, 0], ['auto_weiss', 10, 9]]
    },
    kartoffel: { // Capital Brot: Hinterhof und Strasse
      typ: 'aussen', zonen: { buero: 'Hinterhof', foyer: 'Späti', kantine: 'Ecke', meeting: 'Studiobus', aussen: 'Straße' },
      beschreibung: 'Draußen in der Stadt: Hinterhof mit Graffiti-Mauern und Mülltonnen, Späti-Kiosk, Straßenecke mit Tuning-Auto, Tonstudio im Bus, Straße mit Ampel. Rundherum Wohnblocks.',
      boden: { buero: B('#5d626b', '#566c86', 'beton', '#7d838d'), foyer: B('#8f96a1', '#9aa1ab', 'fliesen'), kantine: B('#4a4f5c', '#424653', 'asphalt', '#5d626b'), meeting: B('#4a4f5c', '#424653', 'asphalt'), flur: B('#8f96a1', '#8f96a1', 'beton'), aussen: B('#3d414b', '#3d414b', 'spur') },
      umgebung: { bauten: [{ x0: -8, y0: -1, x1: -3, y1: 4, h: 60, art: 'turm2', farbe: '#7d838d', glas: '#ffcd75' }, { x0: -8, y0: 5, x1: -4, y1: 9, h: 50, art: 'turm2', farbe: '#8a7f70', glas: '#ef7d57' }, { x0: 0, y0: -9, x1: 5, y1: -3, h: 70, art: 'turm2', farbe: '#6b7a8f', glas: '#ffcd75' }, { x0: 6, y0: -8, x1: 10, y1: -4, h: 55, art: 'turm2', farbe: '#8a7f70', glas: '#94b0c2' }] },
      moebel: [['mauer', 0, 0], ['mauer', 2, 0], ['tonne', 3, 0], ['tonne', 0, 3], ['feuerfass', 3, 3],
        ['kiosk', 6, 1], ['kasten', 4, 0], ['kasten', 4, 4], ['tonne', 7, 3],
        ['tuning', 0, 7], ['box', 3, 6], ['mauer', 0, 10], ['kasten', 3, 9],
        ['wohnwagen', 5, 6], ['box', 4, 8], ['mikro', 7, 9],
        ['van', 10, 6], ['ampel', 9, 1], ['auto_rot', 10, 2], ['tonne', 11, 4], ['ampel', 11, 10]]
    },
    // ================= Dokumentation =================
    sonnenhof: { // Bauer sucht Sau: Bauernhof
      typ: 'innen', zonen: { buero: 'Saustall', foyer: 'Hofladen', kantine: 'Küche', meeting: 'Scheune', aussen: 'Weide' },
      beschreibung: 'Bauernhof mit Holzwänden: Saustall mit Schweinen auf Stroh, Hofladen mit Gemüse und Milchkannen, Bauernküche mit Herd, Scheune mit Traktor und Heu, Weide mit Zaun. Rundherum Felder, rote Scheune, Silo.',
      boden: { buero: B('#c9a050', '#b8913f', 'erde', '#e0b860'), foyer: B('#a87850', '#9e714b', 'holz'), kantine: B('#e6dcc8', '#d8ccb5', 'fliesen'), meeting: B('#8a6a4c', '#7a5c40', 'erde', '#a88a60') },
      waende: { hinten: ['#b5855c', '#c28a5c'], links: ['#a87850', '#e6d3b3'], stil: 'holzwand' },
      moebel: [['sau', 0, 0], ['sau', 1, 1], ['trog', 0, 3], ['heu', 3, 0], ['sau', 2, 0], ['heu', 3, 3],
        ['obst', 4, 0], ['stand', 6, 1], ['kanne', 6, 3], ['kanne', 7, 3], ['obst', 7, 0], ['pflanze', 4, 4],
        ['herd', 0, 6], ['regal', 3, 6], ['ktisch', 0, 8], ['ktisch', 2, 8], ['heu', 3, 10],
        ['traktor', 6, 6], ['heu', 4, 8], ['heu', 7, 10], ['kanne', 4, 10],
        ['schild', 9, 1], ['van', 10, 6], ['zaun', 9, 0], ['zaun', 10, 0], ['sau', 11, 3], ['baum', 8, 9], ['zaun', 11, 10]]
    },
    bienen: { // Die Sendung mit der Kuh: Wiese mit Bienen, draussen
      typ: 'aussen', zonen: { buero: 'Wiese', foyer: 'Erklären', kantine: 'Picknick', meeting: 'Kuhweide', aussen: 'Feldweg' },
      beschreibung: 'Komplett draußen auf dem Land: Bienenwiese mit Bienenkästen und Blumen, Erklär-Ecke mit Flipchart, Picknick-Tische, Kuhweide mit zwei Kühen, Feldweg. Rundherum Felder und Hügel.',
      boden: { buero: B('#4aa860', '#3f9a5a', 'gras'), foyer: B('#3f9a5a', '#38904f', 'gras'), kantine: B('#4aa860', '#3f9a5a', 'gras'), meeting: B('#38904f', '#2f8a48', 'gras'), flur: B('#a88a60', '#9a7c52', 'erde'), aussen: B('#a88a60', '#9a7c52', 'erde') },
      umgebung: { strasse: false, ring: ['#4aa860', '#3f9a5a'], feld: function (gx, gy, r) { return ((gx + 100) % 4 < 2) ? ((gy % 2) ? '#c9a050' : '#b8913f') : (r < 0.5 ? '#3f9a5a' : '#38904f'); },
        bauten: [{ x0: -6, y0: 2, x1: -2, y1: 6, h: 20, art: 'huegel' }, { x0: 1, y0: -7, x1: 6, y1: -3, h: 24, art: 'huegel' }, { x0: 10, y0: -5, x1: 11, y1: -4, h: 0, art: 'baum' }, { x0: 15, y0: 4, x1: 16, y1: 5, h: 0, art: 'baum' }] },
      moebel: [['bienenkasten', 0, 0], ['bienenkasten', 2, 0], ['blumen', 1, 1], ['blumen', 3, 0], ['bienenkasten', 0, 3], ['blumen', 3, 3],
        ['flip', 6, 1], ['blumen', 4, 0], ['kanne', 7, 0], ['blumen', 7, 3], ['heu', 4, 4],
        ['ktisch', 0, 8], ['ktisch', 2, 7], ['blumen', 0, 6], ['baum', 3, 10],
        ['kuh', 5, 6], ['kuh', 4, 8], ['zaun', 7, 6], ['zaun', 7, 7], ['trog', 7, 10],
        ['van', 10, 6], ['zaun', 9, 0], ['zaun', 10, 0], ['blumen', 11, 3], ['baum', 11, 10], ['heu', 11, 1]]
    },
    kaese: { // Gallileo: Kaeserei
      typ: 'innen', zonen: { buero: 'Käsekeller', foyer: 'Käsetheke', kantine: 'Probe', meeting: 'Käseküche', aussen: 'Kuhweide' },
      beschreibung: 'Käserei mit weißen Kacheln: Käsekeller mit Regalen voller Laibe, Käsetheke, Verkostung, Käseküche mit Kupferkesseln, draußen die Kuhweide. Rundherum Felder und Bergwiesen.',
      boden: { buero: B('#7d838d', '#757b85', 'beton', '#94b0c2'), foyer: B('#f4f4f4', '#e6e9ec', 'fliesen', null, { fugen: '#cfd6dd' }), kantine: B('#a87850', '#9e714b', 'holz'), meeting: B('#f4f4f4', '#e6e9ec', 'fliesen', null, { fugen: '#cfd6dd' }), aussen: B('#3f9a5a', '#38904f', 'gras'), streifen: B('#3f9a5a', '#38904f', 'gras') },
      waende: { hinten: ['#e6e9ec', '#f4f4f4'], links: ['#d6dee6', '#f4f4f4'], stil: 'kacheln' },
      umgebung: { feld: function (gx, gy, r) { return r < 0.5 ? '#3f9a5a' : '#38904f'; }, bauten: [{ x0: -7, y0: 1, x1: -3, y1: 6, h: 26, art: 'huegel' }, { x0: 0, y0: -8, x1: 5, y1: -3, h: 30, art: 'haus', farbe: '#f4f4f4', dach: '#8a4030', quer: true }, { x0: 15, y0: 3, x1: 16, y1: 4, h: 0, art: 'baum' }] },
      moebel: [['kaeseregal', 0, 0], ['kaeseregal', 1, 0], ['kaeseregal', 2, 0], ['kaeseregal', 3, 0], ['kaeseregal', 0, 3],
        ['tresen', 6, 1], ['kaeseregal', 4, 0], ['kaeseregal', 7, 0], ['pflanze', 4, 4],
        ['ktisch', 0, 8], ['ktisch', 2, 8], ['theke', 0, 6], ['kanne', 3, 6],
        ['kessel', 5, 6], ['kessel', 6, 6], ['kessel', 7, 7], ['werkbank', 4, 8], ['kanne', 7, 10],
        ['schild', 9, 1], ['van', 10, 6], ['kuh', 10, 1], ['zaun', 9, 0], ['zaun', 11, 3], ['baum', 11, 10]]
    },
    // ================= Serie =================
    tatort: { // Tatwort: Polizeirevier im Studio
      typ: 'halle', zonen: { buero: 'Revier', foyer: 'Verhör', kantine: 'Kantine', meeting: 'Pathologie', aussen: 'Tatort' },
      beschreibung: 'Studiohalle: Revier mit Schreibtischen und Ermittlungswand, Verhörraum mit Lampe, Kantine, Gerichtsmedizin mit Bahre, draußen ein abgesperrter Tatort mit Polizeiwagen.',
      boden: { buero: B('#6b7a8f', '#647388', 'teppich', '#7787a0'), foyer: B('#566c86', '#4f6380', 'beton'), meeting: B('#d6dee6', '#cfd6dd', 'fliesen', null, { fugen: '#b4c0cc' }) },
      waende: { hinten: ['#9aa1ab', '#566c86'], links: ['#8f96a1', '#c9d1da'], fenster: false },
      moebel: [['tisch', 0, 0], ['stuhl', 0, 1], ['tisch', 2, 0], ['stuhl', 2, 1], ['pinnwand', 0, 3], ['regal', 3, 0], ['wasser', 3, 4],
        ['verhoer', 6, 1], ['stuhl', 6, 3], ['kulisse', 4, 0], ['lampe', 4, 4]].concat(KANTINE,
        [['bett', 5, 7], ['vorhang', 4, 8], ['kleider', 7, 6], ['monitor', 7, 10]],
        [['absperr', 9, 1], ['van', 10, 6], ['polizei', 10, 2], ['absperr', 11, 4], ['baum', 11, 10], ['pylon', 9, 9]])
    },
    klinik: { // In aller Feindschaft: Krankenhaus
      typ: 'innen', zonen: { buero: 'Station', foyer: 'Empfang', kantine: 'Cafeteria', meeting: 'OP', aussen: 'Notfall' },
      beschreibung: 'Krankenhaus mit hellgrünen Kachelwänden: Station mit Betten und Vorhängen, Empfang, Cafeteria, OP mit Lampe und Monitoren, Notaufnahme mit Rettungswagen. Rundherum Klinikgebäude.',
      boden: { buero: B('#d6e8e0', '#c9e0d6', 'fliesen', null, { fugen: '#b4ccc0' }), foyer: B('#e6e9ec', '#d6dee6', 'fliesen'), kantine: B('#f4f4f4', '#e6e9ec', 'fliesen'), meeting: B('#b4e6d8', '#a8dccc', 'fliesen', null, { fugen: '#8fc8b8' }) },
      waende: { hinten: ['#c9e8dc', '#e6f4ee'], links: ['#b4ddd0', '#eef8f4'], stil: 'kacheln' },
      umgebung: { bauten: [{ x0: -8, y0: -1, x1: -3, y1: 4, h: 60, art: 'turm2', farbe: '#e6e9ec', glas: '#73eff7' }, { x0: 0, y0: -9, x1: 6, y1: -3, h: 70, art: 'turm2', farbe: '#d6dee6', glas: '#41a6f6' }] },
      moebel: [['bett', 0, 0], ['vorhang', 2, 0], ['bett', 0, 3], ['vorhang', 3, 3], ['monitor', 3, 0],
        ['tresen', 6, 1], ['wasser', 4, 0], ['pflanze', 7, 0], ['sofa', 6, 3]].concat(KANTINE,
        [['bett', 5, 7], ['lampe', 4, 8], ['monitor', 7, 6], ['monitor', 7, 10]],
        [['schild', 9, 1], ['van', 10, 6], ['auto_weiss', 10, 2], ['pylon', 11, 4], ['baum', 11, 10]])
    },
    wg: { // Bottrop – Tag & Nacht: WG-Wohnung
      typ: 'innen', zonen: { buero: 'Wohnen', foyer: 'WG-Küche', kantine: 'Partyraum', meeting: 'Bad', aussen: 'Straße' },
      beschreibung: 'Altbau-WG: Wohnzimmer mit Sofa, Fernseher und Bierkästen auf Dielen, WG-Küche mit Kühlschrank, Partyraum mit Discokugel, Bad mit Kacheln, Straße mit Umzugswagen. Rundherum Ruhrpott-Häuser.',
      boden: { buero: B('#a87850', '#9e714b', 'holz'), foyer: B('#e6dcc8', '#b13e53', 'fliesen'), kantine: B('#a87850', '#9e714b', 'holz'), meeting: B('#73eff7', '#41a6f6', 'fliesen', null, { fugen: '#f4f4f4' }) },
      waende: { hinten: ['#e6c8a0', '#f4f4f4'], links: ['#d9b890', '#c9e3f0'], stil: 'ziegel' },
      umgebung: { bauten: [{ x0: -7, y0: -1, x1: -3, y1: 2, h: 34, art: 'haus', farbe: '#8a4a3c', dach: '#5c3a28' }, { x0: -7, y0: 2.4, x1: -3, y1: 6, h: 30, art: 'haus', farbe: '#7a3e33', dach: '#5c3a28' }, { x0: 0, y0: -7, x1: 4, y1: -3, h: 36, art: 'haus', farbe: '#8a7f70', dach: '#5c3a28', quer: true }, { x0: 4.4, y0: -7, x1: 8.4, y1: -3, h: 30, art: 'haus', farbe: '#8a4a3c', dach: '#4a2e1e', quer: true }] },
      moebel: [['sofa', 0, 0], ['tv', 3, 0], ['kasten', 2, 0], ['kasten', 0, 3], ['pflanze', 3, 4],
        ['kuehlschrank', 4, 0], ['kueche', 6, 1], ['ktisch', 6, 3], ['kasten', 4, 4],
        ['discokugel', 1, 8], ['box', 0, 6], ['box', 3, 6], ['kasten', 0, 10], ['sofa', 2, 10],
        ['vorhang', 5, 6], ['wasser', 7, 6], ['kleider', 4, 8], ['spiegel', 7, 10],
        ['schild', 9, 1], ['van', 10, 6], ['truck', 10, 1], ['tonne', 11, 4], ['baum', 11, 10]]
    },
    kobra: { // Alarm fuer Kobra 11 1/2: Autobahn, draussen
      typ: 'aussen', zonen: { buero: 'Spur Nord', foyer: 'Unfall', kantine: 'Rasthof', meeting: 'Werkstatt', aussen: 'Spur Süd' },
      beschreibung: 'Draußen auf einer gesperrten Autobahn: zwei Fahrbahnen mit Leitplanken, Unfallstelle mit Pylonen und Polizeiwagen, Raststätte mit Tischen, Stuntwerkstatt mit Reifenstapeln. Rundherum Felder und Lärmschutzwände.',
      boden: { buero: B('#3d414b', '#3d414b', 'asphalt', '#4a4f5c'), foyer: B('#3d414b', '#3d414b', 'asphalt', '#4a4f5c'), kantine: B('#8f96a1', '#9aa1ab', 'fliesen'), meeting: B('#5d626b', '#566c86', 'beton'), flur: B('#3d414b', '#3d414b', 'spur'), aussen: B('#3d414b', '#3d414b', 'spur'), streifen: B('#3f9a5a', '#38904f', 'gras') },
      umgebung: { strasse: false, ring: ['#38904f', '#3f9a5a'], feld: function (gx, gy, r) { return ((gx + 100) % 4 < 2) ? '#c9a050' : '#3f9a5a'; }, bauten: [{ x0: -6, y0: -1, x1: -5, y1: 10, h: 18, art: 'box', farbe: '#94b0c2' }, { x0: 0, y0: -6, x1: 9, y1: -5, h: 18, art: 'box', farbe: '#94b0c2' }] },
      moebel: [['auto_rot', 0, 1], ['leitplanke', 3, 0], ['leitplanke', 3, 1], ['auto_blau', 1, 3], ['pylon', 0, 4],
        ['polizei', 6, 1], ['pylon', 4, 0], ['pylon', 4, 4], ['auto_weiss', 6, 3], ['leitplanke', 7, 0],
        ['ktisch', 0, 8], ['ktisch', 2, 8], ['automat', 3, 6], ['theke', 0, 6],
        ['reifen', 5, 6], ['reifen', 6, 6], ['werkbank', 4, 8], ['auto_gelb', 6, 9],
        ['van', 10, 6], ['leitplanke', 9, 0], ['leitplanke', 10, 0], ['polizei', 10, 2], ['pylon', 11, 10]]
    },
    // ================= Kino =================
    sternen: { // Krieg der Sternchen: Wuestenplanet
      typ: 'aussen', zonen: { buero: 'Landung', foyer: 'Kneipe', kantine: 'Lager', meeting: 'Greenbox', aussen: 'Dünen' },
      beschreibung: 'Draußen auf dem Wüstenplaneten: Landeplatz mit Raumschiff, Weltraum-Kneipe mit Bar und Fässern, Rebellenlager im Sand, Greenscreen-Ecke, Dünen mit Droiden und Felsen. Rundherum Tafelberge.',
      boden: { buero: B('#d9b77a', '#cfa96a', 'sand', '#b8913f'), foyer: B('#c28a5c', '#b07a4c', 'holz'), kantine: B('#d9b77a', '#cfa96a', 'sand', '#b8913f'), meeting: B('#38b764', '#33a85c', 'glatt'), flur: B('#d9b77a', '#cfa96a', 'sand'), aussen: B('#e0c088', '#d9b77a', 'sand', '#b8913f') },
      umgebung: { strasse: false, ring: ['#d9b77a', '#cfa96a'], feld: function (gx, gy, r) { return r < 0.3 ? '#c9a060' : ((gx + gy) % 2 ? '#d9b77a' : '#d3b070'); },
        bauten: [{ x0: -9, y0: 0, x1: -4, y1: 5, h: 40, art: 'fels' }, { x0: 1, y0: -9, x1: 6, y1: -4, h: 50, art: 'fels' }, { x0: 12, y0: -7, x1: 15, y1: -4, h: 30, art: 'fels', farbe: '#b86a3a' }] },
      moebel: [['raumschiff', 0, 0], ['droide', 3, 0], ['kiste', 0, 3], ['felsen', 3, 4],
        ['bar', 6, 1], ['fass', 4, 0], ['fass', 7, 0], ['droide', 6, 3], ['fass', 4, 4],
        ['wohnwagen', 0, 7], ['kiste', 3, 6], ['feuerfass', 0, 10], ['felsen', 3, 10],
        ['greenscreen', 5, 6], ['kran', 7, 7], ['lampe', 4, 8], ['lampe', 7, 10],
        ['van', 10, 6], ['droide', 9, 1], ['felsen', 11, 0], ['raumschiff', 10, 9], ['felsen', 11, 3]]
    },
    western: { // Der Herr der Ringelsocken: Auenland
      typ: 'aussen', zonen: { buero: 'Dorf', foyer: 'Gasthaus', kantine: 'Festwiese', meeting: 'Markt', aussen: 'Wanderweg' },
      beschreibung: 'Draußen im grünen Hügelland: Hobbitdorf mit runden Türen in den Hügeln, Gasthaus mit Bar und Fässern, Festwiese mit Tischen, Marktplatz mit Ständen und Karren, Wanderweg mit Pilzen und Zaun. Rundherum Hügel und Wald.',
      boden: { buero: B('#4aa860', '#3f9a5a', 'gras'), foyer: B('#a87850', '#9e714b', 'holz'), kantine: B('#4aa860', '#3f9a5a', 'gras'), meeting: B('#b5855c', '#a87850', 'fliesen'), flur: B('#a88a60', '#9a7c52', 'erde'), aussen: B('#a88a60', '#9a7c52', 'erde') },
      umgebung: { strasse: false, ring: ['#4aa860', '#3f9a5a'], feld: function (gx, gy, r) { return r < 0.5 ? '#3f9a5a' : '#38904f'; },
        bauten: [{ x0: -8, y0: 0, x1: -3, y1: 5, h: 26, art: 'huegel' }, { x0: 0, y0: -8, x1: 6, y1: -3, h: 30, art: 'huegel' }, { x0: -6, y0: 7, x1: -5, y1: 8, h: 0, art: 'baum' }, { x0: 9, y0: -6, x1: 10, y1: -5, h: 0, art: 'baum' }, { x0: 15, y0: 3, x1: 16, y1: 4, h: 0, art: 'baum' }] },
      moebel: [['huegelhaus', 0, 0], ['pilz', 3, 0], ['huegelhaus', 0, 3], ['blumen', 3, 3], ['zaun', 2, 2],
        ['bar', 6, 1], ['fass', 4, 0], ['fass', 7, 0], ['fass', 6, 3], ['pilz', 4, 4],
        ['ktisch', 0, 8], ['ktisch', 2, 7], ['feuerfass', 0, 6], ['baum', 3, 10],
        ['stand', 5, 6], ['fass', 7, 6], ['heu', 4, 8], ['kanne', 7, 10], ['blumen', 7, 8],
        ['van', 10, 6], ['pilz', 9, 1], ['zaun', 10, 0], ['zaun', 11, 0], ['baum', 11, 3], ['pilz', 11, 10]]
    },
    amour: { // James Blond: Casino mit Hubschrauberlandeplatz
      typ: 'innen', glas: true, zonen: { buero: 'Labor', foyer: 'Casino', kantine: 'Bar', meeting: 'Greenbox', aussen: 'Heliport' },
      beschreibung: 'Edles Casino mit dunkelroten Wänden: Geheimlabor mit Gadgets, Casino-Saal mit Roulette auf rotem Teppich, Martini-Bar, Greenscreen-Ecke, draußen Heliport mit Hubschrauber und Sportwagen. Rundherum Luxus-Türme.',
      boden: { buero: B('#2a2d3a', '#262935', 'beton', '#41a6f6'), foyer: B('#8a2e40', '#7d2a3a', 'teppich', '#b13e53'), kantine: B('#1a1c2c', '#262935', 'fliesen'), meeting: B('#38b764', '#33a85c', 'glatt'), aussen: B('#4a4f5c', '#424653', 'beton', '#ffcd75'), streifen: B('#e6e9ec', '#e6e9ec', 'glatt') },
      waende: { hinten: ['#3d1a3d', '#5c1f2c'], links: ['#3d1a3d', '#4a1a26'], fenster: false },
      umgebung: { bauten: [{ x0: -8, y0: -1, x1: -3, y1: 4, h: 110, art: 'turm2', farbe: '#1a1c2c', glas: '#ffcd75' }, { x0: 0, y0: -9, x1: 5, y1: -3, h: 130, art: 'turm2', farbe: '#29366f', glas: '#ffcd75' }, { x0: 6, y0: -8, x1: 10, y1: -4, h: 90, art: 'turm2', farbe: '#333c57', glas: '#73eff7' }] },
      moebel: [['konsole', 0, 0], ['monitor', 3, 0], ['kapsel', 0, 3], ['werkbank', 3, 3],
        ['roulette', 6, 1], ['roulette', 6, 3], ['pflanze', 4, 0], ['pflanze', 7, 0], ['lampe', 4, 4],
        ['bar', 0, 6], ['stuhl', 0, 8], ['stuhl', 2, 8], ['jukebox', 3, 6], ['sofa', 0, 10],
        ['greenscreen', 5, 6], ['kran', 7, 7], ['lampe', 4, 8], ['lampe', 7, 10],
        ['van', 10, 6], ['heli', 10, 1], ['auto_blau', 10, 9], ['pylon', 9, 0]]
    },
    furios: { // Fast & Furios: Strassenrennen
      typ: 'aussen', nacht: true, zonen: { buero: 'Startlinie', foyer: 'Garage', kantine: 'Grillplatz', meeting: 'Reifen', aussen: 'Strecke' },
      beschreibung: 'Draußen bei Nacht: Startlinie mit Ampel und zwei Tuning-Autos, Tuning-Garage mit Neon, Grillplatz der „Familie“, Reifenlager mit Motoren, Rennstrecke mit Reifenstapeln. Rundherum Hafenhallen und Container.',
      boden: { buero: B('#3d414b', '#3d414b', 'asphalt', '#f4f4f4'), foyer: B('#5d626b', '#566c86', 'beton'), kantine: B('#4a4f5c', '#424653', 'beton', '#ef7d57'), meeting: B('#5d626b', '#566c86', 'beton', '#7d838d'), flur: B('#3d414b', '#3d414b', 'spur'), aussen: B('#3d414b', '#3d414b', 'spur') },
      umgebung: { strasse: false, ring: ['#3d414b', '#424653'], feld: function (gx, gy, r) { return r < 0.2 ? '#3a3f4a' : ((gx + gy) % 2 ? '#454a56' : '#40454f'); },
        bauten: [{ x0: -9, y0: -1, x1: -3, y1: 5, h: 34, art: 'halle', farbe: '#566c86', dach: '#333c57', streifen: '#73eff7' }, { x0: 10, y0: -6, x1: 13, y1: -4, h: 13, art: 'box', farbe: '#b13e53' }, { x0: 14, y0: -2, x1: 17, y1: -1, h: 13, art: 'box', farbe: '#3b5dc9' }, { x0: 0, y0: -8, x1: 7, y1: -2, h: 40, art: 'halle', farbe: '#7d838d', dach: '#566c86', streifen: '#ef7d57' }] },
      moebel: [['tuning', 0, 0], ['ampel', 3, 0], ['auto_gelb', 0, 3], ['reifen', 3, 3],
        ['garage', 6, 1], ['neon', 4, 0], ['reifen', 7, 3], ['motor', 4, 4],
        ['feuerfass', 0, 6], ['ktisch', 0, 8], ['ktisch', 2, 8], ['box', 3, 6], ['auto_rot', 0, 10],
        ['reifen', 5, 6], ['reifen', 6, 6], ['reifen', 7, 6], ['motor', 4, 8], ['werkbank', 7, 10], ['reifen', 4, 10],
        ['van', 10, 6], ['reifen', 9, 0], ['reifen', 10, 0], ['tuning', 10, 2], ['ampel', 11, 10]]
    },
    matratze: { // Die Matratze: Dachlandschaft bei Nacht
      typ: 'aussen', nacht: true, zonen: { buero: 'Dach', foyer: 'Zelle', kantine: 'Unterwelt', meeting: 'Greenbox', aussen: 'Gasse' },
      beschreibung: 'Draußen bei Nacht auf den Dächern: dunkles Dach mit Lüftungskästen, grünes Code-Licht, Telefonzelle, Unterwelt-Rave mit Lichttürmen, Greenscreen-Ecke, Gasse mit schwarzem Wagen. Rundherum dunkle Hochhäuser mit grünen Fenstern.',
      boden: { buero: B('#2a2d3a', '#262935', 'beton', '#38b764'), foyer: B('#333c57', '#2a2d3a', 'beton', '#38b764'), kantine: B('#1a1c2c', '#1d5530', 'raster', null, { bunt: ['#1a1c2c', '#1d5530', '#22663a', '#262935'] }), meeting: B('#38b764', '#33a85c', 'glatt'), flur: B('#262935', '#262935', 'beton', '#38b764'), aussen: B('#262935', '#2a2d3a', 'asphalt', '#38b764') },
      umgebung: { strasse: false, ring: ['#2a2d3a', '#262935'], feld: function (gx, gy, r) { return r < 0.2 ? '#22663a' : '#262935'; },
        bauten: [{ x0: -8, y0: -1, x1: -3, y1: 4, h: 120, art: 'turm2', farbe: '#1a1c2c', glas: '#38b764' }, { x0: -8, y0: 5, x1: -4, y1: 9, h: 80, art: 'turm2', farbe: '#1a1c2c', glas: '#22663a' }, { x0: 0, y0: -9, x1: 5, y1: -3, h: 140, art: 'turm2', farbe: '#1a1c2c', glas: '#38b764' }, { x0: 6, y0: -8, x1: 10, y1: -4, h: 100, art: 'turm2', farbe: '#262935', glas: '#22663a' }] },
      moebel: [['kiste', 0, 0], ['kiste', 3, 0], ['tonne', 0, 3], ['lichtturm', 3, 3],
        ['telefonzelle', 6, 1], ['kulisse', 4, 0], ['kiste', 7, 3], ['lampe', 4, 4],
        ['lichtturm', 0, 6], ['box', 3, 6], ['lichtturm', 0, 10], ['discokugel', 2, 8],
        ['greenscreen', 5, 6], ['kran', 7, 7], ['lampe', 4, 8], ['lampe', 7, 10],
        ['van', 10, 6], ['telefonzelle', 9, 1], ['auto_blau', 10, 2], ['tonne', 11, 10]]
    },
    zeitreise: { // Vorwaerts in die Vergangenheit: Kleinstadt 1955
      typ: 'aussen', zonen: { buero: 'Rathaus', foyer: 'Diner', kantine: 'Tanzball', meeting: 'Garage', aussen: 'Straße' },
      beschreibung: 'Draußen in einer Kleinstadt von 1955: Rathausplatz mit Rasen und Bahnhofsuhr, Diner mit Jukebox, Tanzball mit Lichtern, Docs Garage voller Uhren und Erfindungen, Hauptstraße mit dem Zeitreise-Trabi und einem Oldtimer. Rundherum bunte Kleinstadthäuser und der Rathausturm.',
      boden: { buero: B('#4aa860', '#3f9a5a', 'gras'), foyer: B('#f4f4f4', '#b13e53', 'fliesen'), kantine: B('#a87850', '#9e714b', 'holz'), meeting: B('#7d838d', '#757b85', 'beton', '#ffcd75'), flur: B('#9aa1ab', '#8f96a1', 'fliesen'), aussen: B('#3d414b', '#3d414b', 'spur') },
      umgebung: { bauten: [{ x0: -7, y0: -1, x1: -3, y1: 2, h: 30, art: 'haus', farbe: '#e8c46a', dach: '#b13e53' }, { x0: -7, y0: 2.4, x1: -3, y1: 5.4, h: 26, art: 'haus', farbe: '#a7c7d9', dach: '#8a4030' }, { x0: -1, y0: -7, x1: 3, y1: -3, h: 34, art: 'haus', farbe: '#f2b8a0', dach: '#8a4030', quer: true }, { x0: 4, y0: -9, x1: 5.5, y1: -7.5, h: 70, art: 'turm', farbe: '#d9cbb5', dach: '#257179' }, { x0: 6, y0: -7, x1: 9, y1: -3, h: 30, art: 'haus', farbe: '#c9e3b0', dach: '#b13e53', quer: true }] },
      moebel: [['bahnuhr', 0, 0], ['bank', 2, 0], ['bank', 0, 3], ['blumen', 3, 0], ['baum', 3, 4],
        ['tresen', 6, 1], ['jukebox', 4, 0], ['stuhl', 6, 3], ['stuhl', 7, 3], ['pflanze', 7, 0],
        ['box', 0, 6], ['discokugel', 1, 8], ['lichtturm', 3, 6], ['lichtturm', 0, 10],
        ['werkbank', 5, 6], ['bahnuhr', 6, 6], ['bahnuhr', 7, 6], ['motor', 4, 8], ['konsole', 6, 9],
        ['van', 10, 6], ['trabi', 10, 1], ['auto_rot', 10, 9], ['ampel', 9, 0], ['baum', 11, 3]]
    },
    jurassic: { // Jurassic Parkplatz: Dschungel mit Parktor
      typ: 'aussen', zonen: { buero: 'Dschungel', foyer: 'Parktor', kantine: 'Zelt', meeting: 'Brutlabor', aussen: 'Parkplatz' },
      beschreibung: 'Draußen im Dschungel: dichte Farne, ein lebensgroßer T-Rex, das große Parktor, Elektrozäune, Besucherzelt, Brutlabor mit Dino-Eiern in Kesseln und ein Supermarkt-Parkplatz mit Jeep. Rundherum Urwald und Vulkanfelsen.',
      boden: { buero: B('#2d8a4a', '#267a40', 'gras', '#5ac06e'), foyer: B('#8a6a4c', '#7a5c40', 'erde'), kantine: B('#38904f', '#3f9a5a', 'gras'), meeting: B('#f4f4f4', '#e6e9ec', 'fliesen', null, { fugen: '#cfd6dd' }), flur: B('#8a6a4c', '#7a5c40', 'erde'), aussen: B('#4a4f5c', '#424653', 'asphalt', '#555b69', { linien: true }) },
      umgebung: { strasse: false, ring: ['#2d8a4a', '#267a40'], feld: function (gx, gy, r) { return r < 0.4 ? '#22663a' : '#2d8a4a'; },
        bauten: [{ x0: -6, y0: 0, x1: -5, y1: 1, h: 0, art: 'palme' }, { x0: -5, y0: 5, x1: -4, y1: 6, h: 0, art: 'palme' }, { x0: 1, y0: -6, x1: 2, y1: -5, h: 0, art: 'palme' }, { x0: 5, y0: -7, x1: 6, y1: -6, h: 0, art: 'baum' }, { x0: 9, y0: -9, x1: 13, y1: -5, h: 40, art: 'fels', farbe: '#5c3a28' }, { x0: 15, y0: 3, x1: 16, y1: 4, h: 0, art: 'palme' }] },
      moebel: [['dino', 0, 3], ['farn', 3, 0], ['farn', 0, 0], ['farn', 2, 0], ['farn', 3, 4], ['stromzaun', 1, 0],
        ['tor', 5, 0], ['stromzaun', 4, 3], ['stromzaun', 7, 3], ['farn', 7, 1], ['farn', 4, 4],
        ['ktisch', 0, 8], ['ktisch', 2, 7], ['theke', 0, 6], ['farn', 3, 10],
        ['kessel', 5, 6], ['kessel', 6, 6], ['konsole', 6, 9], ['monitor', 4, 8], ['kapsel', 7, 6],
        ['van', 10, 6], ['jeep', 10, 1], ['stromzaun', 9, 0], ['farn', 11, 3], ['wagen', 11, 10]]
    }
  };
})();
