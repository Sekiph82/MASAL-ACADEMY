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

  // MEB durağı (giris/meb-oyun.js): bölüm bitince, yeni bölüm başlarken gerçek MEB soruları oyunun içinde açılır.
  // Yalnız site içinde yüklenir; dosya yoksa ya da öğrenci sınıf hesabıyla girmediyse oyun hiç değişmeden sürer.
  var mebUrl = embedded && document.currentScript ? new URL('../../../giris/meb-oyun.js', document.currentScript.src).href : null;
  var mebDone = null; // son biten bölüm { id, at }
  function meb(levelId, max) {
    if (!mebUrl) return Promise.resolve({ shown: 0, first: 0 });
    return import(mebUrl).then(function (m) { return m.mebDuragi({ gameId: gameId, levelId: levelId, max: max }); }).catch(function () { return { shown: 0, first: 0 }; });
  }
  function station(type, payload) {
    if (type === 'ready' && mebUrl) import(mebUrl).then(function (m) { return m.hazirla(gameId); }).catch(function () {});
    if (type === 'level_completed' && payload && payload.levelId) mebDone = { id: payload.levelId, at: Date.now() };
    if (type === 'level_started' && mebDone) {
      var d = mebDone; mebDone = null;
      // Bölüm sonu ekranı olmayan oyunlarda başarı efekti önce görünsün.
      setTimeout(function () { meb(d.id, 3); }, Date.now() - d.at < 400 ? 1800 : 250);
    }
  }

  function emit(type, payload) {
    if (!embedded) return false;
    station(type, payload);
    if (type === 'game_completed' && mebDone) { // son bölümün soruları, değerlendirme sayfasından önce
      var last = mebDone; mebDone = null;
      meb(last.id, 5).then(function () { send(type, payload); });
      return true;
    }
    return send(type, payload);
  }
  function send(type, payload) {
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
    /** MEB durağını oyun kendisi açmak isterse: MasalBridge.meb(levelId, enÇok) → Promise<{ shown, first }>. */
    meb: meb,
    on: function (type, fn) { (handlers[type] = handlers[type] || []).push(fn); },
  };
})();
