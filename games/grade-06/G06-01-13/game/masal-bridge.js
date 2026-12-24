// MASAL oyun tarafı köprü (düz JS). Game-Anything "plain" oyunlarına eklenir.
// Oyun öğrenci kimliğine erişmez; yalnız öğrenme olaylarını üst pencereye (PWA kabuğu) yollar.
// Kabuk yoksa (ör. `ga serve` / `ga validate` ile tek başına çalışırken) sessizce no-op olur.
(function () {
  'use strict';
  var CHANNEL = 'masal-sdk';
  var V = 1;
  var seq = 0;
  var lastHostSeq = -1;
  var handlers = {};
  var gameId = (document.documentElement && document.documentElement.dataset.masalGame) || 'unknown';
  var embedded = window.parent && window.parent !== window;
  var origin = window.location.origin;

  function emit(type, payload) {
    if (!embedded) return false;
    window.parent.postMessage({ channel: CHANNEL, v: V, gameId: gameId, seq: seq++, type: type, payload: payload }, origin);
    return true;
  }

  window.addEventListener('message', function (e) {
    if (!embedded || e.source !== window.parent || e.origin !== origin) return;
    var m = e.data;
    if (!m || m.channel !== CHANNEL || m.v !== V || m.gameId !== gameId) return;
    if (typeof m.seq !== 'number' || m.seq <= lastHostSeq) return;
    lastHostSeq = m.seq;
    (handlers[m.type] || []).forEach(function (fn) { try { fn(m.payload || {}); } catch (err) { console.error(err); } });
  });

  // Arka plana geçişte kaydet (TABLET_FIRST: duraklat/kaydet, geri dönüşte devam).
  document.addEventListener('visibilitychange', function () {
    (handlers[document.hidden ? 'pause' : 'resume'] || []).forEach(function (fn) { fn({}); });
  });

  window.MasalBridge = {
    embedded: embedded,
    gameId: gameId,
    emit: emit,
    on: function (type, fn) { (handlers[type] = handlers[type] || []).push(fn); },
  };
})();
