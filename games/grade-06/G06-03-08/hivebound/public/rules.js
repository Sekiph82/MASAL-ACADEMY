/*
 * Görev Planlayıcısı: saf kurallar (DOM yok, zaman yok, rastgelelik yok).
 * Oyun bu dosyayı <script> ile yükler; birim testleri aynı dosyayı okur.
 */
;(function (window) {
  'use strict'

  /** Bir göreve yanıt verilebilir mi: teslim edilmiş görevler ve teslim bekleyen sıradaki görev. */
  function isTaskOpen(levelIndex, done, gatePending) {
    return levelIndex <= done || (!!gatePending && levelIndex === done + 1)
  }

  /** Cihazdaki Türkçe ses; yoksa null. */
  function turkishVoice(voices) {
    return (voices || []).find(function (v) { return /^tr([-_]|$)/i.test(String(v.lang || '')) }) || null
  }

  window.GAME_RULES = {
    isTaskOpen: isTaskOpen,
    turkishVoice: turkishVoice,
  }
})(window)
