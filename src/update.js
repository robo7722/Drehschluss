// Drehschluss – Web-App: Service Worker, Update-Check vor dem Start, Installieren-Knopf
var DS = window.DS || (window.DS = {});

DS.istApp = function () {
  return (window.matchMedia && window.matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches) || window.navigator.standalone === true;
};

// Installieren (Android/Chrome): Ereignis merken, Knopf im Titel zeigt es an
DS.installEvent = null;
window.addEventListener('beforeinstallprompt', function (e) {
  e.preventDefault();
  DS.installEvent = e;
  if (DS.game) { var t = DS.game.scene.getScene('Titel'); if (t && t.scene.isActive()) t.scene.restart(); }
});
window.addEventListener('appinstalled', function () { DS.installEvent = null; });
DS.installieren = function (cb) {
  var e = DS.installEvent; if (!e) return cb && cb(false);
  e.prompt();
  e.userChoice.then(function (r) { DS.installEvent = null; cb && cb(r.outcome === 'accepted'); }, function () { cb && cb(false); });
};

function bootText(t) { var el = document.getElementById('boottext'); if (el) el.textContent = t; }

// Vor dem Start: neue Version auf dem Server? Dann holen und neu laden.
DS.updateCheck = function (weiter) {
  var fertig = false;
  function start(hinweis) {
    if (fertig) return; fertig = true;
    if (hinweis) DS.startHinweis = hinweis;
    weiter();
  }
  if (!('serviceWorker' in navigator) || location.protocol === 'file:' || DS.TEST) return start();
  bootText('Suche nach Updates …');
  var versuch = null;
  try { versuch = sessionStorage.getItem('ds.update.versuch'); } catch (e) {}
  navigator.serviceWorker.register('sw.js').then(function (reg) {
    var zeit = setTimeout(function () { start(); }, 4000); // langsames/kein Netz: einfach spielen
    fetch('version.json?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (v) {
      clearTimeout(zeit);
      if (!v || !v.version || v.version === DS.VERSION) {
        try { sessionStorage.removeItem('ds.update.versuch'); } catch (e) {}
        return start();
      }
      if (versuch === v.version) return start('Update auf ' + v.version + ' wird beim nächsten Start fertig.'); // keine Endlosschleife
      try { sessionStorage.setItem('ds.update.versuch', v.version); } catch (e) {}
      bootText('Update auf Version ' + v.version + ' wird geladen …');
      fertig = true;
      var neu = false;
      function neuLaden() { if (neu) return; neu = true; location.reload(); }
      navigator.serviceWorker.addEventListener('controllerchange', neuLaden);
      reg.update().then(function () {
        var w = reg.installing || reg.waiting;
        if (w) w.addEventListener('statechange', function () { if (w.state === 'activated') neuLaden(); });
      }).catch(neuLaden);
      setTimeout(neuLaden, 15000);
    }).catch(function () { clearTimeout(zeit); start(); });
  }).catch(function () { start(); });
};
