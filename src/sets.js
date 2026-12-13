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

  // Standplaetze der Leute (je Set ueberschreibbar mit SET.plaetze)
  var PLAETZE = { kunde: [6.6, 1.5], chef: [4.6, 1.5], darst: [3.5, 1.6], ma1: [1.5, 1.15], ma2: [2.5, 1.15], ma3: [3.5, 1.35],
    kantine: [[0.6, 7.35], [1.5, 7.35], [3.5, 7.35]], pause: [[0.5, 7.35], [1.5, 7.35], [2.5, 7.7], [3.5, 7.35], [0.5, 7.9], [1.5, 7.9]] };
  DS.plaetze = function (id) { var s = DS.SETS[id], o = {}, k; for (k in PLAETZE) o[k] = PLAETZE[k]; if (s && s.plaetze) for (k in s.plaetze) o[k] = s.plaetze[k]; return o; };
  // Drehort-Aufstellung: kompakt um den Spielort (Spot), immer innerhalb des Bereichs.
  // Spot je Bereich: Standard unten, je Set ueberschreibbar mit SET.spots
  var SPOTS = { buero: [1.0, 2.8], foyer: [5.0, 2.8], kantine: [1.0, 8.8], meeting: [5.0, 8.8], aussen: [9.0, 3.0] };
  DS.spotVon = function (id, zone) { var s = DS.SETS[id]; return (s && s.spots && s.spots[zone]) || SPOTS[zone]; };
  // Ein Schritt hinter der Tuer in den Raum hinein (gerade durch die Tuer, dann abbiegen)
  DS.schrittRein = function (zone) { var d = DS.ZONES[zone].door; return zone === 'aussen' ? [9.5, 5.5] : (d[1] === 4 ? [d[0] + 0.5, 3.5] : [d[0] + 0.5, 7.5]); };
  DS.formation = function (id, zone, chefSzene) {
    var S = DS.spotVon(id, zone), Z = DS.ZONES[zone], x = S[0], y = S[1];
    var X0 = Z.x0 + 0.25, X1 = Z.x1 + 1 - 0.25, Y0 = Z.y0 + 0.25, Y1 = Z.y1 + 1 - 0.25;
    function k(dx, dy) { return [DS.clamp(x + dx, X0, X1), DS.clamp(y + dy, Y0, Y1)]; }
    function kp(dx, dy) { return [DS.clamp(x + dx, Z.x0, Z.x1), DS.clamp(y + dy, Z.y0, Z.y1)]; } // Requisit (1x1) ganz im Bereich
    var leute = { kamera: k(1.3, 0.9), licht: k(-0.6, 1.0), ton: k(0.4, -0.6), regie: k(2.3, 0.45), runner: k(1.0, 1.8), kunde: k(2.6, -0.5) };
    leute[chefSzene ? 'chef' : 'darst'] = k(0, 0);
    if (chefSzene) leute.darst = k(-0.6, -0.6);
    var extras = [k(-0.35, 0.45), k(0.65, -0.2), k(0.1, 0.95)]; // Statisten rund um das Motiv
    return { spot: S, leute: leute, extras: extras, props: { kamera: kp(0.55, 0.25), lampe: kp(-1.0, -0.4), monitor: kp(1.7, -0.7), stuhl: kp(2.0, 0.9) } };
  };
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
      umgebung: { strasse: false, ring: ['#5d626b', '#566c86'], feld: function (gx, gy, r) { return r < 0.3 ? '#4e525c' : '#4a4f5c'; },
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
    // ================= TV-Sendung =================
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
      boden: { buero: B('#2a2d3a', '#262935', 'beton', '#38b764'), foyer: B('#333c57', '#2a2d3a', 'beton', '#38b764'), kantine: B('#1d2030', '#1a1c2c', 'beton', '#38b764'), meeting: B('#38b764', '#33a85c', 'glatt'), flur: B('#262935', '#262935', 'beton', '#38b764'), aussen: B('#262935', '#2a2d3a', 'asphalt', '#38b764') },
      umgebung: { strasse: false, ring: ['#2a2d3a', '#262935'], feld: function (gx, gy, r) { return ((gx + gy) & 1) ? '#262935' : '#23262f'; },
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
      umgebung: { strasse: false, ring: ['#2d8a4a', '#267a40'], feld: function (gx, gy, r) { return r < 0.4 ? '#2a8346' : '#2d8a4a'; },
        bauten: [{ x0: -6, y0: 0, x1: -5, y1: 1, h: 0, art: 'palme' }, { x0: -5, y0: 5, x1: -4, y1: 6, h: 0, art: 'palme' }, { x0: 1, y0: -6, x1: 2, y1: -5, h: 0, art: 'palme' }, { x0: 5, y0: -7, x1: 6, y1: -6, h: 0, art: 'baum' }, { x0: 9, y0: -9, x1: 13, y1: -5, h: 40, art: 'fels', farbe: '#5c3a28' }, { x0: 15, y0: 3, x1: 16, y1: 4, h: 0, art: 'palme' }] },
      moebel: [['dino', 0, 3], ['farn', 3, 0], ['farn', 0, 0], ['farn', 2, 0], ['farn', 3, 4], ['stromzaun', 1, 0],
        ['tor', 5, 0], ['stromzaun', 4, 3], ['stromzaun', 7, 3], ['farn', 7, 1], ['farn', 4, 4],
        ['ktisch', 0, 8], ['ktisch', 2, 7], ['theke', 0, 6], ['farn', 3, 10],
        ['kessel', 5, 6], ['kessel', 6, 6], ['konsole', 6, 9], ['monitor', 4, 8], ['kapsel', 7, 6],
        ['van', 10, 6], ['jeep', 10, 1], ['stromzaun', 9, 0], ['farn', 11, 3], ['wagen', 11, 10]]
    }
  };
  // ================= Einrichtung (v0.10): logisch angeordnet, Mitte frei fuer den Dreh =================
  // Regeln: Wandmoebel mit dem Ruecken an Rueckwand/Bereichskante, niedrige Dinge vorne, Tueren und Wege frei.
  // Eintrag ['name', x, y] oder ['name', x, y, 'd'] (gedreht: Front zeigt nach rechts unten).
  var HOF = function (a) { return [['van', 10, 6]].concat(a); };
  // Arbeitsplatz an der Rueckwand: Schreibtisch (Bildschirm zeigt in den Raum) mit Buerostuhl davor
  var PULT = function (x) { return [['tisch', x, 0, 'd'], ['buerostuhl', x, 1]]; };
  var BEET_OBEN = [8, 0, 12, 1, '#3f9a5a', null, 'beet'], BEET_UNTEN = [8, 10, 12, 11, '#3f9a5a', null, 'beet'];
  var EINRICHTUNG = {
    kowalski: {
      moebel: [['buecherregal', 0, 0]].concat(PULT(1), PULT(2), [['aktenschrank', 3, 0], ['karton', 0, 4],   ['auto_blau', 4, 0], ['pflanze', 7, 0], ['blumenkuebel', 4, 4],   ['ktisch', 0, 6], ['kaffee', 3, 6], ['papierkorb', 0, 10],   ['werkbank', 4, 6, 'd'], ['werkzeugwagen', 6, 6], ['reifen', 7, 6], ['feuerloescher', 7, 7], ['motor', 4, 10],   ['hecke', 8, 0, 'd'], ['auto_weiss', 10, 0], ['hecke', 8, 1, 'd'], ['pylon', 10, 7], ['sandsack', 11, 7], ['busch', 8, 10], ['auto_gelb', 10, 10]]),
      wand: [['l', 1.95, 'tafel'], ['h', 6, 'banner', '#3b5dc9'], ['l', 9.85, 'poster', '#3b5dc9'], ['l', 10.35, 'bild', '#38b764'], ['l', 8.85, 'urkunde']],
      teppich: [[4.05, 0.05, 7.95, 1.1, '#e6e9ec', '#c9d1da', 1]]
    },
    kruemel: {
      moebel: [['buecherregal', 0, 0]].concat(PULT(1), PULT(2), [['bonbonglas', 3, 0], ['papierkorb', 0, 4],   ['baer', 4, 0], ['bonbonglas', 5, 0], ['karton', 6, 0], ['baer', 7, 0], ['kiste', 4, 4],   ['ktisch', 0, 6], ['catering', 3, 6], ['papierkorb', 0, 10],   ['kessel', 4, 6], ['kessel', 6, 6], ['werkbank', 7, 6, 'd'], ['feuerloescher', 4, 10],   ['busch', 8, 0], ['baertruck', 10, 0], ['karton', 8, 1], ['sandsack', 10, 7], ['palette', 8, 10], ['kiste', 9, 10], ['blumenkuebel', 11, 10]]),
      wand: [['h', 5.05, 'schild', '#b13e53', 'HARIBÄR'], ['l', 1.95, 'poster', '#e0a7c0'], ['l', 2.5, 'bild', '#ffcd75'], ['l', 9.85, 'poster', '#ef7d57'], ['l', 10.35, 'bild', '#b13e53']],
      teppich: [[4.6, 1.3, 7.4, 3.7, '#ffe6a8'], [8, 0, 10, 1, '#3f9a5a', null, 'beet'], BEET_UNTEN]
    },
    pfennig: {
      moebel: [['konsole', 0, 0], ['buerostuhl', 1, 1], ['konsole', 2, 0], ['buerostuhl', 2, 1], ['papierkorb', 0, 4],   ['fahrkarte', 4, 0], ['tafel', 5, 0, 'd'], ['bank', 6, 0], ['bahnuhr', 7, 0], ['tonne_grau', 4, 4],   ['ktisch', 0, 6], ['kaffee', 3, 6], ['tonne_blau', 0, 10],   ['flip', 4, 6, 'd'], ['ctisch', 6, 6], ['papierkorb', 4, 10],   ['zug', 8, 0], ['zug', 10, 0], ['bank', 8, 10], ['tonne_grau', 10, 9], ['laterne', 11, 10]],
      wand: [['l', 1.95, 'monitor', '#41a6f6'], ['l', 2.85, 'urkunde'], ['h', 4.03, 'schild', '#3b5dc9', 'ZUG'], ['l', 6.2, 'schild', '#b13e53', 'BISTRO']],
      teppich: [[8, 0, 12, 1, '#5c3a28', null, 'gleis'], [8, 1, 12, 1.12, '#ffcd75', '#ffcd75', 1]]
    },
    frischfix: {
      moebel: [['regal', 0, 0], ['regal', 1, 0], ['regal', 2, 0], ['kuehl', 3, 0], ['wagen', 0, 4],   ['obststand', 4, 0], ['obst', 6, 0], ['palette', 7, 0], ['wagen', 4, 4],   ['kasse', 0, 6], ['regal', 3, 6], ['karton', 0, 10],   ['palette', 4, 6], ['karton', 6, 6], ['kiste', 7, 6], ['feuerloescher', 7, 7], ['muellsack', 4, 10],   ['schild', 8, 0], ['auto_blau', 10, 0], ['tonne_blau', 8, 1], ['pylon', 10, 7], ['sandsack', 11, 7], ['busch', 8, 10], ['auto_gelb', 10, 10]],
      wand: [['h', 4, 'schild', '#3b5dc9', 'ANGEBOT'], ['l', 1.2, 'poster', '#ffcd75'], ['l', 3, 'schild', '#38b764', 'OBST'], ['l', 6.4, 'schild', '#b13e53', 'KASSE'], ['l', 9.55, 'poster', '#3b5dc9']],
      teppich: [[9, 0, 10, 1, '#3f9a5a', null, 'beet']]
    },
    knusper: {
      moebel: [['kueche', 0, 0], ['kuehlschrank', 2, 0], ['papierkorb', 3, 0], ['papierkorb', 0, 4],   ['flakes', 4, 0], ['ctisch', 5, 0], ['muellsack', 4, 4],   ['ktisch', 0, 6], ['muellsack', 0, 10],   ['softbox', 4, 6], ['ctisch', 6, 6], ['case', 4, 10],   ['kiste', 8, 0], ['truck', 10, 0], ['karton', 8, 1], ['pylon', 10, 7], ['sandsack', 11, 7], ['busch', 8, 10], ['wohnwagen', 10, 10]],
      wand: [['l', 1.5, 'gitter'], ['h', 5.03, 'schild', '#ffcd75', 'STUDIO'], ['l', 6.5, 'schild', '#b13e53', 'RUHE!'], ['l', 8.6, 'gitter']]
    },
    blubb: {
      moebel: [['tanne', 0, 0], ['tanne', 1, 0], ['tanne', 2, 0], ['karton', 0, 4],   ['stand', 4, 0], ['stand', 6, 0], ['kiste', 4, 4],   ['bar', 0, 6], ['busch', 0, 10],   ['kuehl', 4, 6], ['softbox', 6, 6], ['tanne', 7, 6], ['karton', 4, 10],   ['sandsack', 8, 0], ['kolatruck', 10, 0], ['sandsack', 10, 7], ['lampe', 10, 9], ['busch', 9, 10], ['tanne', 11, 10]],
      teppich: [[10, 6, 12, 7, '#a69a88', null, 'schotter'], [10, 0, 12, 1, '#5d626b', null, 'strasse']]
    },
    blechwolf: {
      moebel: [['buehne', 0, 0], ['box', 2, 0], ['reifen', 0, 4],   ['mauer', 4, 0, 'd'], ['mauer', 5, 0, 'd'], ['mauer', 6, 0, 'd'], ['mauer', 7, 0, 'd'], ['tonne_blau', 4, 4],   ['lichtturm', 0, 6], ['muellsack', 1, 6], ['tonne_grau', 0, 10],   ['spiegel', 4, 6, 'd'], ['kleider', 6, 6, 'd'], ['catering', 7, 6], ['case', 4, 10],   ['sandsack', 8, 0], ['wohnwagen', 10, 0], ['muellsack', 8, 1], ['pylon', 10, 7], ['sandsack', 11, 7], ['reifen', 10, 9], ['tonne_grau', 8, 10], ['karton', 9, 10], ['kiste', 11, 10]],
      logo: { stil: 'neon' }
    },
    luna: {
      moebel: [['treppe', 0, 0], ['lichtturm', 2, 0], ['sessel', 0, 4, 'd'],   ['buehne', 4, 0], ['mikro', 6, 0], ['blumenkuebel', 4, 4],   ['publikum', 0, 6], ['case', 0, 10],   ['spiegel', 4, 6, 'd'], ['kleider', 6, 6, 'd'], ['garderobe', 7, 6], ['sessel', 4, 10, 'd'],   ['absperr', 8, 0, 'd'], ['auto_weiss', 10, 0], ['absperr', 8, 1, 'd'], ['pylon', 10, 7], ['absperr', 8, 10], ['absperr', 9, 10], ['laterne', 11, 10]],
      wand: [['h', 4.2, 'schild', '#b13e53', 'LIVE'], ['l', 2, 'leuchte'], ['l', 6.4, 'schild', '#5d275d', 'PUBLIKUM']],
      logo: { stil: 'neon' }
    },
    kartoffel: {
      moebel: [['mauer', 0, 0, 'd'], ['mauer', 1, 0, 'd'], ['tonne', 2, 0], ['muellsack', 3, 0], ['karton', 0, 4],   ['kiosk', 4, 0], ['kasten', 6, 0], ['tonne_gelb', 4, 4],   ['tuning', 0, 6], ['hydrant', 0, 10],   ['mischpult', 4, 6], ['wohnwagen', 6, 6], ['case', 4, 10],   ['tonne_gelb', 8, 0], ['auto_rot', 10, 0], ['ampel', 8, 1], ['pylon', 10, 7], ['hydrant', 8, 10], ['auto_blau', 10, 10]],
    },
    sonnenhof: {
      moebel: [['heu', 0, 0], ['trog', 1, 0], ['heu', 2, 0], ['schubkarre', 3, 0], ['sau', 0, 4],   ['stand', 4, 0], ['regal', 6, 0], ['kanne', 7, 0], ['obst', 4, 4],   ['herd', 0, 6], ['kuehlschrank', 3, 6], ['kanne', 0, 10],   ['werkzeugwagen', 4, 6], ['traktor', 6, 6], ['trog', 4, 10],   ['zaun', 8, 0], ['zaun', 9, 0], ['zaun', 10, 0], ['zaun', 11, 0], ['kuh', 8, 1], ['sau', 10, 1], ['baum', 11, 1], ['zaun', 8, 10], ['zaun', 9, 10], ['baum', 11, 10]],
      bodenPlus: { aussen: B('#3f9a5a', '#38904f', 'gras'), streifen: B('#3f9a5a', '#38904f', 'gras') },
      wand: [['l', 1.95, 'brett'], ['h', 4.2, 'schild', '#38b764', 'LADEN'], ['l', 6.3, 'schild', '#8a5a3c', 'KÜCHE'], ['l', 9.85, 'brett']],
      logo: { stil: 'holz' },
      teppich: [[10, 6, 12, 7, '#a69a88', null, 'schotter']]
    },
    bienen: {
      moebel: [['bienenkasten', 0, 0], ['bienenkasten', 1, 0], ['blumen', 2, 0], ['blumen', 0, 4],   ['flip', 4, 0, 'd'], ['kanne', 5, 0], ['heu', 6, 0], ['schubkarre', 4, 4],   ['ktisch', 0, 6], ['sonnenschirm', 3, 6], ['busch', 0, 10],   ['kuh', 6, 6], ['trog', 4, 10],   ['busch', 8, 0], ['heu', 10, 0], ['baum', 11, 0], ['kuh', 8, 1], ['heu', 10, 1], ['busch', 11, 1], ['blumen', 10, 7], ['kanne', 8, 10], ['baum', 11, 10]],
      logo: { stil: 'holz' }
    },
    kaese: {
      moebel: [['kaeseregal', 0, 0], ['kaeseregal', 1, 0], ['kaeseregal', 2, 0], ['kaeseregal', 3, 0], ['kiste', 0, 4],   ['kaeseregal', 4, 0], ['tresen', 5, 0], ['kaeseregal', 7, 0], ['kanne', 4, 4],   ['ktisch', 0, 6], ['kaffee', 3, 6], ['kanne', 0, 10],   ['kessel', 4, 6], ['kessel', 6, 6], ['kessel', 7, 6], ['karton', 4, 10],   ['zaun', 8, 0], ['zaun', 9, 0], ['zaun', 10, 0], ['baum', 11, 0], ['kuh', 8, 1], ['trog', 10, 1], ['busch', 8, 10], ['busch', 9, 10], ['baum', 11, 10]],
      wand: [['l', 1.95, 'brett'], ['h', 5, 'schild', '#ef7d57', 'KÄSE'], ['l', 6.3, 'urkunde']],
      teppich: [[10, 6, 12, 7, '#a69a88', null, 'schotter']]
    },
    tatort: {
      moebel: [['pinnwand', 0, 0, 'd']].concat(PULT(1), PULT(2), [['aktenschrank', 3, 0], ['papierkorb', 0, 4],   ['verhoer', 5, 0], ['feuerloescher', 4, 4],   ['ktisch', 0, 6], ['papierkorb', 0, 10],   ['vorhang', 4, 6, 'd'], ['bett', 6, 6], ['case', 4, 10],   ['absperr', 8, 0, 'd'], ['polizei', 10, 0], ['absperr', 8, 1, 'd'], ['pylon', 10, 7], ['sandsack', 11, 7], ['absperr', 8, 10], ['absperr', 9, 10], ['laterne', 11, 10]]),
      wand: [['l', 1.95, 'tafel'], ['h', 4.3, 'spiegel'], ['l', 7, 'poster', '#566c86'], ['l', 8.05, 'schild', '#566c86', 'KANTINE']],
      teppich: [[8.5, 2.3, 10.5, 3.2, '#c9d1da', '#c9d1da', 1]]
    },
    klinik: {
      moebel: [['bett', 0, 0], ['vorhang', 2, 0, 'd'], ['monitor', 3, 0, 'd'], ['papierkorb', 0, 4],   ['tresen', 4, 0], ['wasser', 6, 0, 'd'], ['aktenschrank', 7, 0], ['sessel', 4, 4, 'd'],   ['ktisch', 0, 6], ['automat', 3, 6], ['blumenkuebel', 0, 10],   ['monitor', 4, 6, 'd'], ['bett', 6, 6], ['feuerloescher', 4, 10],   ['schild', 8, 0], ['auto_weiss', 10, 0], ['pflanze', 8, 1], ['pylon', 10, 7], ['sandsack', 11, 7], ['bank', 8, 10], ['bank', 9, 10], ['busch', 10, 10], ['baum', 11, 10]],
      wand: [['l', 1.95, 'bild', '#38b764'], ['l', 2.6, 'urkunde'], ['h', 4.05, 'schild', '#38b764', 'EMPFANG'], ['l', 6.45, 'schild', '#b13e53', 'OP']],
      teppich: [[10, 10, 12, 11, '#3f9a5a', null, 'beet']]
    },
    wg: {
      moebel: [['sofa', 0, 0], ['kasten', 2, 0], ['tv', 3, 0, 'd'], ['couchtisch', 0, 4],   ['kueche', 4, 0], ['kuehlschrank', 6, 0], ['kaffee', 7, 0], ['kasten', 4, 4],   ['box', 0, 6], ['box', 1, 6], ['discokugel', 3, 6], ['sessel', 0, 10, 'd'],   ['spiegel', 4, 6, 'd'], ['vorhang', 6, 6, 'd'], ['kleider', 7, 6, 'd'], ['papierkorb', 4, 10],   ['tonne_grau', 8, 0], ['truck', 10, 0], ['tonne', 8, 1], ['pylon', 10, 7], ['sandsack', 11, 7], ['muellsack', 8, 10], ['laterne', 9, 10], ['tonne_blau', 11, 10]],
      wand: [['l', 1.95, 'poster', '#b13e53'], ['l', 2.55, 'bild', '#41a6f6'], ['h', 4.03, 'schild', '#38b764', 'KÜCHE'], ['l', 6.2, 'schild', '#5d275d', 'PARTY']],
      teppich: [[0.6, 1.2, 3.4, 3.6, '#b13e53'], [0.3, 7.0, 3.7, 9.6, '#5d275d']]
    },
    kobra: {
      moebel: [['leitplanke', 0, 0], ['leitplanke', 1, 0], ['leitplanke', 2, 0], ['leitplanke', 3, 0], ['pylon', 0, 4],   ['auto_rot', 4, 0], ['pylon', 7, 0], ['sandsack', 4, 4],   ['ktisch', 0, 6], ['muellsack', 0, 10],   ['werkbank', 4, 6, 'd'], ['reifen', 6, 6], ['werkzeugwagen', 7, 6], ['motor', 4, 10],   ['leitplanke', 8, 0], ['leitplanke', 9, 0], ['polizei', 10, 0], ['sandsack', 10, 7], ['auto_blau', 9, 10]],
      teppich: [[0, 4.82, 8, 4.92, '#ffcd75', '#ffcd75', 1], [0.2, 2.45, 0.7, 2.55, '#f4f4f4', '#f4f4f4', 1], [1.2, 2.45, 1.7, 2.55, '#f4f4f4', '#f4f4f4', 1], [2.2, 2.45, 2.7, 2.55, '#f4f4f4', '#f4f4f4', 1], [3.2, 2.45, 3.7, 2.55, '#f4f4f4', '#f4f4f4', 1], [4.2, 2.45, 4.7, 2.55, '#f4f4f4', '#f4f4f4', 1], [5.2, 2.45, 5.7, 2.55, '#f4f4f4', '#f4f4f4', 1], [6.2, 2.45, 6.7, 2.55, '#f4f4f4', '#f4f4f4', 1], [7.2, 2.45, 7.7, 2.55, '#f4f4f4', '#f4f4f4', 1], [2.0, 0.33, 4.05, 0.4, '#262935', '#262935', 1], [2.0, 0.62, 4.05, 0.69, '#262935', '#262935', 1]]
    },
    sternen: {
      moebel: [['raumschiff', 0, 0], ['felsen', 0, 4],   ['bar', 4, 0], ['fass', 6, 0], ['kiste', 4, 4],   ['wohnwagen', 0, 6], ['sandsack', 0, 10],   ['lampe', 4, 6], ['greenscreen', 6, 6], ['muellsack', 4, 10],   ['felsen', 8, 0], ['karton', 10, 0], ['droide', 8, 1], ['sandsack', 10, 7], ['case', 10, 9], ['felsen', 8, 10], ['karton', 9, 10], ['felsen', 11, 10]],
      teppich: [[10, 6, 12, 7, '#a69a88', null, 'schotter'], [0, 6, 2, 7, '#a69a88', null, 'schotter']]
    },
    western: {
      moebel: [['huegelhaus', 0, 0], ['huegelhaus', 2, 0], ['pilz', 0, 4],   ['bar', 5, 0], ['kanne', 4, 4],   ['ktisch', 0, 6], ['feuerfass', 3, 6], ['pilz', 0, 10],   ['stand', 6, 6], ['schubkarre', 4, 10],   ['busch', 8, 0], ['zaun', 9, 0], ['zaun', 10, 0], ['baum', 11, 0], ['pilz', 8, 1], ['blumen', 10, 7], ['zaun', 8, 10], ['zaun', 9, 10], ['baum', 11, 10]],
      logo: { stil: 'holz' }
    },
    amour: {
      moebel: [['konsole', 0, 0], ['buerostuhl', 1, 1], ['kapsel', 2, 0], ['werkbank', 3, 0, 'd'], ['case', 0, 4],   ['roulette', 4, 0], ['roulette', 6, 0], ['sessel', 4, 4, 'd'],   ['bar', 0, 6], ['jukebox', 3, 6], ['sessel', 0, 10, 'd'],   ['lampe', 4, 6], ['greenscreen', 6, 6], ['case', 4, 10],   ['blumenkuebel', 8, 0], ['pylon', 9, 0], ['heli', 10, 0], ['pylon', 10, 7], ['sandsack', 11, 7], ['laterne', 8, 10], ['auto_blau', 10, 10]],
      wand: [['l', 1.95, 'monitor', '#73eff7'], ['h', 7.3, 'leuchte'], ['l', 7, 'spiegel'], ['l', 7.5, 'leuchte'], ['l', 9.3, 'bild', '#38b764']],
      teppich: [[0.3, 6.3, 3.7, 9.7, '#5c1f2c'], [10.05, 0.05, 11.95, 1.95, '#4a4f5c', '#ffcd75', 1]], logo: { stil: 'neon' }
    },
    furios: {
      moebel: [['tuning', 0, 0], ['reifen', 0, 4],   ['garage', 4, 0], ['neon', 6, 0, 'd'], ['reifen', 4, 4],   ['ktisch', 0, 6], ['feuerfass', 3, 6], ['tonne_grau', 0, 10],   ['werkzeugwagen', 6, 6], ['motor', 7, 6], ['reifen', 4, 10],   ['reifen', 8, 0], ['tuning', 10, 0], ['tonne', 8, 1], ['pylon', 10, 7], ['sandsack', 11, 7], ['reifen', 8, 10], ['auto_rot', 10, 10]],
      teppich: [[0.05, 1.1, 3.95, 1.3, '#f4f4f4', '#1a1c2c', 1]], logo: { stil: 'neon' }, plaetze: { ma3: [1.6, 1.5], darst: [2.5, 1.6] }
    },
    matratze: {
      moebel: [['kiste', 0, 0], ['tonne', 1, 0], ['karton', 2, 0], ['kiste', 0, 4],   ['telefonzelle', 4, 0], ['kulisse', 5, 0, 'd'], ['tonne_blau', 4, 4],   ['lichtturm', 0, 6], ['box', 1, 6], ['case', 0, 10],   ['lampe', 4, 6], ['greenscreen', 6, 6], ['sandsack', 4, 10],   ['tonne_gelb', 8, 0], ['auto_blau', 10, 0], ['pylon', 10, 7], ['tonne_blau', 10, 9], ['muellsack', 8, 10], ['laterne', 9, 10], ['karton', 11, 10]],
      logo: { stil: 'neon' }
    },
    zeitreise: {
      moebel: [['bahnuhr', 0, 0], ['bank', 1, 0], ['bank', 2, 0], ['blumen', 3, 0], ['blumenkuebel', 0, 4],   ['tresen', 4, 0], ['jukebox', 6, 0], ['stuhl', 4, 4],   ['box', 0, 6], ['lichtturm', 1, 6], ['papierkorb', 0, 10],   ['werkbank', 4, 6, 'd'], ['bahnuhr', 6, 6], ['motor', 7, 6], ['werkzeugwagen', 4, 10, 'd'],   ['ampel', 8, 0], ['trabi', 10, 0], ['laterne', 8, 1], ['pylon', 10, 7], ['sandsack', 11, 7], ['hydrant', 8, 10], ['auto_rot', 10, 10]],
    },
    jurassic: {
      moebel: [['dino', 0, 0], ['farn', 0, 4],   ['tor', 4, 0], ['sandsack', 4, 4],   ['ktisch', 0, 6], ['farn', 0, 10],   ['kessel', 4, 6], ['konsole', 6, 6], ['buerostuhl', 7, 7], ['feuerloescher', 4, 10],   ['stromzaun', 8, 0], ['jeep', 10, 0], ['stromzaun', 8, 1], ['sandsack', 10, 7], ['palme', 8, 10], ['farn', 9, 10], ['busch', 10, 10], ['palme', 11, 10]],
      teppich: [BEET_UNTEN], logo: { stil: 'holz' }
    }
  };
  // Umfeld: hinter der Rueckwand (y = -2) und links neben dem Gelaende (x = -2), passend zum Set
  var BU = function (a) { return a.map(function (q) { return [q[0], q[1], q[0] + 1, q[1] + 1, '#3f9a5a', null, 'beet']; }); };
  var UMFELD = {
    kowalski: [['busch', 1, -2], ['blumenkuebel', 2, -2], ['laterne', 4, -2], ['hydrant', -2, 1], ['briefkasten', -2, 2]],
    kruemel: [['busch', 1, -2], ['tonne_gelb', 2, -2], ['laterne', 4, -2], ['hydrant', -2, 1], ['briefkasten', -2, 2]],
    pfennig: [['blumenkuebel', 2, -2], ['laterne', 4, -2], ['hydrant', -2, 1], ['tonne_blau', -2, 2]],
    frischfix: [['tonne_gelb', 1, -2], ['blumenkuebel', 2, -2], ['laterne', 4, -2], ['hydrant', -2, 1], ['briefkasten', -2, 2]],
    knusper: [['case', 1, -2], ['karton', 2, -2], ['laterne', 4, -2], ['tonne_grau', -2, 1], ['kiste', -2, 2]],
    blubb: [['busch', 1, -2]],
    blechwolf: [['reifen', 1, -2], ['kiste', 2, -2], ['lichtturm', 3, -2], ['tonne_blau', -2, 1], ['karton', -2, 2]],
    luna: [['blumenkuebel', 1, -2], ['laterne', 4, -2], ['hydrant', -2, 1]],
    kartoffel: [['tonne_blau', 1, -2], ['briefkasten', 2, -2], ['laterne', 4, -2], ['tonne_grau', -2, 1], ['muellsack', -2, 2]],
    sonnenhof: [['blumen', 1, -2], ['busch', 2, -2], ['tanne', 4, -2], ['busch', -2, 1], ['heu', -2, 2]],
    bienen: [['bienenkasten', 2, -2]],
    kaese: [['busch', 1, -2], ['blumen', -2, 1], ['heu', -2, 2]],
    tatort: [['laterne', 4, -2], ['hydrant', -2, 1], ['tonne_grau', -2, 2]],
    klinik: [['busch', 1, -2], ['blumenkuebel', 2, -2], ['laterne', 4, -2], ['hydrant', -2, 1], ['briefkasten', -2, 2]],
    wg: [['tonne_gelb', 1, -2], ['karton', 2, -2], ['blumenkuebel', 3, -2], ['hydrant', -2, 1], ['briefkasten', -2, 2]],
    kobra: [['busch', 1, -2], ['busch', 3, -2], ['busch', -2, 1], ['blumen', -2, 2]],
    sternen: [['kaktus', 1, -2], ['case', 2, -2], ['kaktus', 3, -2]],
    western: [['blumen', -2, 1]],
    amour: [['blumenkuebel', 1, -2], ['pflanze', 2, -2], ['hydrant', -2, 1]],
    furios: [['tonne_grau', -2, 1], ['muellsack', -2, 2]],
    matratze: [['tonne', 1, -2], ['muellsack', -2, 2]],
    zeitreise: [['busch', 1, -2], ['briefkasten', 2, -2], ['laterne', 4, -2], ['blumenkuebel', -2, 2]],
    jurassic: [['busch', 1, -2]]
  };


  for (var uid in UMFELD) EINRICHTUNG[uid].umfeld = UMFELD[uid];
  var BESCHREIBUNG = { "kowalski": "Autowerk: Büro mit Bücherregal, zwei Arbeitsplätzen mit Bürostuhl und Aktenschrank; Showroom mit Neuwagen auf Podest; Kantine mit Kaffeeecke; Werkstatt mit Werkbank, Werkzeugwagen, Reifen und Motor; Werkshof mit Firmenwagen. Draußen Hydrant, Briefkasten, Laterne.", "kruemel": "Bonbon-Zentrale in Rosa und Gelb: Büro mit Arbeitsplätzen, Bärenhalle mit zwei Riesen-Gummibären und Bonbongläsern, Naschecke mit Kuchentheke, Labor mit Kesseln und Werkbank, Lieferhof mit Bär-Lastwagen und Paletten.", "pfennig": "Bahn-Zentrale: Leitstelle mit zwei Konsolen-Arbeitsplätzen, Bahnhofshalle mit Fahrkartenautomat, Anzeigetafel, Bank und Bahnhofsuhr, Bordbistro, Besprechung mit Flipchart; draußen ein Zug auf Gleisen am Bahnsteig.", "frischfix": "Discounter: Regalgang mit Kühlregal, Eingang mit Obststand und Einkaufswagen, Kassenzone, Lager mit Paletten, Kartons und Feuerlöscher; Parkplatz mit zwei Autos und Mülltonnen.", "knusper": "Werbestudio in schwarzer Halle: Küchenset mit Kühlschrank und Riesen-Cornflakes, Frühstückstisch, Catering-Theke, Packshot-Tisch mit Softbox; Studiohof mit Truck und Wohnwagen.", "blubb": "Draußen, Kunstschnee im Juli: Winterwald aus Tannen, Weihnachtsmarkt mit zwei Ständen, Glühweinbude mit Catering, Packshot mit Kühlregal und Softbox; der rote Weihnachtstruck auf eigener Zufahrt.", "blechwolf": "Industrieruine bei Nacht: Bühne mit Boxen, Ruinenmauer mit Graffiti, Moshpit mit Lichttürmen, Backstage mit Spiegel, Kleiderstange und Catering; Hof mit Wohnwagen, Tonnen und Feuerfässern.", "luna": "TV-Show in der Studiohalle: Showtreppe mit Lichttürmen, Doppelbühne, Publikumsreihe mit Mischpult, Garderobe mit Spiegel, Kleiderstange und Sessel; Bühneneingang mit Absperrungen.", "kartoffel": "Stadt: Hinterhof mit Graffiti-Mauer und Müll, Späti mit Getränkekästen, Straßenecke mit Tuning-Auto, Studiobus mit Mischpult und Mikro; Straße mit Ampel, Hydrant und zwei Autos.", "sonnenhof": "Bauernhof mit Holzwänden: Saustall mit Heu, Trog und Schubkarre, Hofladen mit Stand und Regal, Bauernküche, Scheune mit Traktor und Werkzeugwagen; Weide mit Zaun, Kuh, Schwein und Bäumen.", "bienen": "Komplett draußen: Bienenwiese mit Bienenkästen und Blumen, Erklär-Ecke mit Flipchart, Picknick unterm Sonnenschirm, Kuhweide; Feldweg mit Heuballen, Büschen und Bäumen.", "kaese": "Käserei mit weißen Kacheln: Käsekeller voller Regale, Käsetheke, Verkostungstisch, Käseküche mit drei Kupferkesseln; draußen Kuhweide mit Zaun und Trog.", "tatort": "Studiohalle: Revier mit Ermittlungswand und zwei Arbeitsplätzen, Verhörraum, Kantine, Pathologie mit Bahre und Vorhang; draußen abgesperrter Tatort mit Polizeiwagen.", "klinik": "Krankenhaus mit grünen Kacheln: Station mit Bett, Vorhang und Monitor, Empfang mit Wasserspender und Wartesessel, Cafeteria, OP mit Bett und Monitor; Notaufnahme mit Krankenwagen.", "wg": "Altbau-WG: Wohnzimmer mit Sofa, Fernseher und Bierkästen, WG-Küche, Partyraum mit Boxen, Discokugel und Sessel, Bad mit Spiegel; Straße mit Umzugstruck und Mülltonnen.", "kobra": "Gesperrte Autobahn: Fahrbahn mit Markierung und Leitplanke, Unfallstelle mit Bremsspuren, Pylonen und Bauzaun, Raststätte, Stuntwerkstatt; Gegenspur mit Polizeiwagen.", "sternen": "Wüstenplanet: Landeplatz mit Raumschiff und Droide, Weltraum-Kneipe mit Bar und Fässern, Lager mit Wohnwagen auf Schotter, Greenscreen; Dünen mit Felsen, Kakteen und zweitem Raumschiff.", "western": "Grünes Hügelland: Hobbitdorf mit runden Türen, Gasthaus mit Bar und Fässern, Festwiese, Marktstand mit Heu und Schubkarre; Wanderweg mit Zaun, Pilzen, Blumen und Bäumen.", "amour": "Edles Casino: Geheimlabor mit Konsole, Kapsel und Werkbank, Casino-Saal mit zwei Roulettetischen, Martini-Bar mit Jukebox, Greenscreen mit Kran; Heliport mit Hubschrauber auf markiertem Landeplatz.", "furios": "Straßenrennen bei Nacht: Startlinie mit Tuning-Auto und Ampeln, Tuning-Garage mit Neon und Werkbank, Grillplatz, Reifenlager mit Werkzeugwagen; Rennstrecke mit zwei Autos.", "matratze": "Dächer bei Nacht: Dach mit Kisten und Lichtturm, Telefonzelle mit Tür-Kulisse, Unterwelt-Rave mit Lichttürmen und Boxen, Greenscreen; Gasse mit zweiter Telefonzelle und schwarzem Wagen.", "zeitreise": "Kleinstadt 1955: Rathausplatz mit Uhr, Bänken und Blumen, Diner mit Tresen und Jukebox, Tanzball mit Lichtern, Docs Garage mit Uhr und Werkbank; Hauptstraße mit Zeitreise-Trabi und Oldtimer.", "jurassic": "Dschungel: lebensgroßer T-Rex, das große Parktor mit Elektrozaun, Besucherzelt, Brutlabor mit Kesseln und Konsolen-Arbeitsplatz; Parkplatz mit Jeep, Palmen und Farnen." };
  for (var bid in BESCHREIBUNG) EINRICHTUNG[bid].beschreibung = BESCHREIBUNG[bid];
  for (var vid in EINRICHTUNG) { var mv = EINRICHTUNG[vid].moebel; if (!mv.some(function (m) { return m[0] === 'van'; })) mv.push(['van', 10, 6]); }
  for (var eid in EINRICHTUNG) { var E = EINRICHTUNG[eid], Z = DS.SETS[eid]; for (var ek in E) { if (ek === 'bodenPlus') { Z.boden = Z.boden || {}; for (var bk in E.bodenPlus) Z.boden[bk] = E.bodenPlus[bk]; } else Z[ek] = E[ek]; } }

  // Gallileo testet Wasserrutschen (0.16.1): Spassbad unter freiem Himmel statt Kaeserei
  var FL = function (a, b, f) { return B(a, b, 'fliesen', null, { fugen: f }); };
  DS.SETS.kaese = {
    typ: 'aussen', zonen: { buero: 'Rutsche', foyer: 'Kasse', kantine: 'Pommesbude', meeting: 'Messstation', aussen: 'Liegewiese' },
    beschreibung: 'Spaßbad unter freiem Himmel: Rutschenturm mit Landebecken und Schwimmbecken, Kasse mit Aufsteller, Pommesbude mit Sonnenschirm und Tischen, Messstation mit Konsole, Monitor und Grafik-Tafel; Liegewiese mit Liegen und Bademeister-Hochsitz.',
    boden: { buero: FL('#cfe9f2', '#c3e2ee', '#a8d4e4'), foyer: FL('#e6e9ec', '#dde1e5', '#c4ccd4'), kantine: FL('#e6dcc8', '#ddd2bc', '#c9bca2'), meeting: FL('#e6e9ec', '#dde1e5', '#c4ccd4'),
      flur: FL('#e6e9ec', '#dde1e5', '#c4ccd4'), aussen: B('#4aa860', '#3f9a5a', 'gras'), streifen: B('#4aa860', '#3f9a5a', 'gras') },
    umgebung: { strasse: false, ring: ['#4aa860', '#3f9a5a'], feld: function (gx, gy, r) { return r < 0.5 ? '#4aa860' : '#3f9a5a'; },
      bauten: [{ x0: -6, y0: 2, x1: -2, y1: 6, h: 16, art: 'huegel' }, { x0: 0, y0: -8, x1: 5, y1: -3, h: 24, art: 'haus', farbe: '#f4f4f4', dach: '#3b5dc9', quer: true }, { x0: 10, y0: -5, x1: 11, y1: -4, h: 0, art: 'baum' }, { x0: 15, y0: 4, x1: 16, y1: 5, h: 0, art: 'baum' }] },
    moebel: [['rutsche', 0, 0], ['becken', 2, 0], ['liege', 0, 4], ['liege', 2, 4],
      ['kasse', 4, 0], ['aufsteller', 6, 0], ['schild', 7, 1], ['blumenkuebel', 4, 4],
      ['pommesbude', 0, 6], ['sonnenschirm', 3, 6], ['ktisch', 0, 8], ['ktisch', 2, 9], ['sonnenschirm', 0, 10],
      ['konsole', 4, 6], ['monitor', 6, 6], ['tafel', 7, 7], ['lichtturm', 4, 10],
      ['hochsitz', 9, 1], ['liege', 8, 3], ['liege', 9, 3], ['sonnenschirm', 10, 3], ['van', 10, 6], ['liege', 8, 9], ['liege', 9, 9], ['busch', 11, 10], ['baum', 11, 0]],
    umfeld: [['hecke', 1, -2], ['hecke', 2, -2], ['palme', 4, -2], ['hecke', -2, 1], ['blumen', -2, 2]],
    // Rutsche und Becken belegen die hintere Reihe: Wartepositionen davor auf die Fliesen
    plaetze: { ma1: [0.6, 2.5], ma2: [1.5, 2.55], ma3: [2.5, 2.6], darst: [3.5, 2.95] },
    logo: { stil: 'holz' }
  };

  // Die Sendung mit der Kuh (0.17.0): Sachgeschichte in der Zahnpastafabrik statt Bienenwiese
  DS.SETS.bienen = {
    typ: 'innen', zonen: { buero: 'Mischraum', foyer: 'Erzähl-Ecke', kantine: 'Kantine', meeting: 'Abfüllung', aussen: 'Laderampe' },
    beschreibung: 'Zahnpastafabrik mit weißen Kacheln: Mischraum mit drei Kesseln, Erzähl-Ecke mit Riesen-Zahnpastatube und Tafel, Werkskantine, Abfüllung mit Fließbändern, draußen die Laderampe mit Paletten und Laster.',
    boden: { buero: B('#f4f4f4', '#e6e9ec', 'fliesen', null, { fugen: '#cfd6dd' }), foyer: B('#ef7d57', '#e07048', 'teppich', '#f29a78'), kantine: B('#e6dcc8', '#ddd2bc', 'fliesen', null, { fugen: '#c9bca2' }),
      meeting: B('#d6dee6', '#cfd6dd', 'fliesen', null, { fugen: '#b4c0cc' }), flur: B('#d6dee6', '#cfd6dd', 'fliesen', null, { fugen: '#b4c0cc' }), aussen: B('#7d838d', '#757b85', 'beton', '#94b0c2') },
    waende: { hinten: ['#e6e9ec', '#f4f4f4'], links: ['#d6dee6', '#f4f4f4'], stil: 'kacheln' },
    moebel: [['kessel', 0, 0], ['kessel', 1, 0], ['kessel', 2, 0], ['karton', 3, 0], ['palette', 0, 4],
      ['zahnpasta', 4, 0], ['tafel', 6, 0], ['softbox', 7, 1], ['blumenkuebel', 4, 4],
      ['theke', 0, 6], ['automat', 3, 6], ['ktisch', 0, 8], ['ktisch', 2, 8],
      ['fliessband', 4, 6], ['fliessband', 6, 6], ['konsole', 4, 9], ['karton', 7, 10],
      ['palette', 8, 0], ['karton', 9, 0], ['truck', 10, 1], ['van', 10, 6], ['palette', 8, 9], ['karton', 9, 10]],
    wand: [['h', 5.05, 'schild', '#ef7d57', 'KUH'], ['l', 1.95, 'schild', '#41a6f6', 'MISCHEN'], ['l', 6.3, 'schild', '#b13e53', 'ABFÜLLUNG']],
    umfeld: [['laterne', 4, -2], ['hydrant', -2, 1], ['tonne_blau', -2, 2]],
    logo: { stil: 'neon' }
  };
})();
