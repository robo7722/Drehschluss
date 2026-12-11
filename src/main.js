// Drehschluss – Spielstart
var DS = window.DS || (window.DS = {});

(function () {
  var q = new URLSearchParams(location.search);
  DS.TEST = q.has('test');
  DS.TEST_SPEED = parseInt(q.get('speed') || '30', 10);
  if (DS.TEST) { DS.save = DS.neueKarriere(); DS.save.ton = false; DS.save.musik = false; }

  DS.ladeKlaenge();
  DS.updateCheck(function () {
  var boot = document.getElementById('boot'); if (boot) boot.remove();
  DS.game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'spiel',
    width: 480,
    height: 270,
    backgroundColor: '#1a1c2c',
    pixelArt: true,
    roundPixels: true,
    antialias: false,
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    input: { activePointers: 2 },
    scene: [DS.BootScene, DS.TitleScene, DS.PlanScene, DS.ShootScene, DS.ResultScene, DS.AbspannScene]
  });
  });

  // Ton erst nach erster Beruehrung freigeben (Handy-Browser)
  window.addEventListener('pointerdown', function () {
    if (DS.audio && DS.audio.state === 'suspended') DS.audio.resume();
  });
})();
