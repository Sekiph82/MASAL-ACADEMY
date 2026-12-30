/*
 * Uygulamadan önce çalışır: oyun "…/game/index.html" adresinden açılınca yönlendirici
 * "index.html"i bir sayfa adı sanmasın diye adresi klasör adresine çevirir.
 */
;(function (window) {
  'use strict'
  var loc = window.location
  if (/\/index\.html$/.test(loc.pathname)) {
    window.history.replaceState(window.history.state, '', loc.pathname.slice(0, -'index.html'.length) + loc.search + loc.hash)
  }
})(window)
