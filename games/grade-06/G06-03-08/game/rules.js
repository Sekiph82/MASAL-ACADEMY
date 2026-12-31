/*
 * Görev Planlayıcısı: saf kurallar (DOM yok, zaman yok, rastgelelik yok).
 * Oyun bu dosyayı <script> ile yükler; birim testleri aynı dosyayı okur.
 *
 * Bir görev: metinde çözümüyle birlikte verilen bir problem (T.O.6.24). Çocuk denenmiş
 * planı izler, sorunu bulur, haritada kendi planını kurar, gerekçesini bağlantı
 * ifadeleriyle söyler (T.Y.6.17), planı uçurur ve iki planı karşılaştırır.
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

  var HOME = { q: 0, r: 0 }
  function distance(a, b) {
    var dq = a.q - b.q
    var dr = a.r - b.r
    return (Math.abs(dq) + Math.abs(dr) + Math.abs(dq + dr)) / 2
  }

  /*
   * Her türde iki yakın (komşu) çiçek, karşı yanda bir çiçek ve uzakta büyük ayçiçeği var.
   * Güneş yalnız "komşu ikiliyi bir seferde, öteki çiçeği bir seferde" toplayan plana yeter.
   */
  function flower(id, look, q, r, drops) { return { id: id, look: look, q: q, r: r, drops: drops } }
  var LEVELS = [
    {
      id: 'G06-03-08-L001',
      title: 'level.1.title',
      outcomeIds: ['G6-TR-71', 'G6-TR-89'],
      variants: [
        {
          story: 'level.1.v1.story', helper: 'Tombik', helperOf: 'Tombik’in', need: 6, cap: 4, budget: 10,
          flowers: [flower('papatya', 'daisy', -2, 0, 2), flower('yonca', 'clover', -2, 1, 2), flower('gelincik', 'poppy', 2, -1, 2), flower('aycicegi', 'sunflower', 1, -4, 8)],
          tried: ['aycicegi', 'hive'],
        },
        {
          story: 'level.1.v2.story', helper: 'Pıtır', helperOf: 'Pıtır’ın', need: 7, cap: 4, budget: 10,
          flowers: [flower('menekse', 'clover', 2, 0, 2), flower('nergis', 'daisy', 2, -1, 2), flower('lale', 'poppy', -2, 1, 3), flower('aycicegi', 'sunflower', -1, 4, 8)],
          tried: ['aycicegi', 'hive'],
        },
        {
          story: 'level.1.v3.story', helper: 'Minnoş', helperOf: 'Minnoş’un', need: 6, cap: 4, budget: 10,
          flowers: [flower('gelincik', 'poppy', 0, 2, 3), flower('nergis', 'daisy', 1, 1, 1), flower('menekse', 'clover', -1, -1, 2), flower('aycicegi', 'sunflower', -4, 3, 8)],
          tried: ['aycicegi', 'hive'],
        },
      ],
    },
  ]

  function place(variant, stop) {
    if (stop === 'hive') return HOME
    return variant.flowers.find(function (f) { return f.id === stop })
  }

  /** Planın ayak uzunlukları (adım), kovandan başlayarak. */
  function legs(variant, plan) {
    var at = HOME
    return plan.map(function (stop) {
      var to = place(variant, stop)
      var d = distance(at, to)
      at = to
      return d
    })
  }

  /** Planı uçurur: her durakta kese, teslim edilen damla ve güneş; sonunda hata kodu ya da null. */
  function simulate(variant, plan) {
    var sun = 0
    var pouch = 0
    var delivered = 0
    var trips = 0
    var wasted = false
    var late = false
    var taken = {}
    var steps = []
    var at = HOME
    for (var i = 0; i < plan.length; i++) {
      var to = place(variant, plan[i])
      var d = distance(at, to)
      if (sun + d > variant.budget) { late = true; break }
      sun += d
      at = to
      if (plan[i] === 'hive') {
        if (pouch > 0) trips++
        delivered += pouch
        pouch = 0
      }
      else {
        var left = to.drops - (taken[plan[i]] || 0)
        var got = Math.min(left, variant.cap - pouch)
        if (left > 0 && got === 0) wasted = true
        taken[plan[i]] = (taken[plan[i]] || 0) + got
        pouch += got
      }
      steps.push({ stop: plan[i], sun: sun, pouch: pouch, delivered: delivered })
    }
    var home = plan[plan.length - 1] === 'hive'
    var error = late ? 'E_SUN_LATE' : !home ? 'E_NOT_HOME' : delivered < variant.need ? (wasted ? 'E_POUCH_WASTE' : 'E_DROPS_SHORT') : null
    return { steps: steps, sun: sun, pouch: pouch, delivered: delivered, trips: trips, late: late, error: error }
  }

  var FLIGHT_FEEDBACK = {
    E_SUN_LATE: 'fb.flight.late',
    E_NOT_HOME: 'fb.flight.nothome',
    E_POUCH_WASTE: 'fb.flight.full',
    E_DROPS_SHORT: 'fb.flight.short',
  }

  /* Seçenekler eşit uzunlukta; doğru olanın yeri türe ve denemeye göre değişir. */
  var DIAGNOSE = [
    { id: 'capacity', text: 'why.capacity', ok: true },
    { id: 'empty', text: 'why.empty', feedback: 'fb.why.empty' },
    { id: 'late', text: 'why.late', feedback: 'fb.why.late' },
  ]
  var EVALUATE = [
    { id: 'trips', text: 'explain.trips', ok: true },
    { id: 'steps', text: 'explain.steps', feedback: 'fb.explain.steps' },
    { id: 'flower', text: 'explain.flower', feedback: 'fb.explain.flower' },
  ]
  var SENTENCE = [
    [{ id: 'icin', text: 'ui.link.icin', ok: true }, { id: 'ama', text: 'ui.link.ama', feedback: 'fb.link.ama' }, { id: 'sonra', text: 'ui.link.sonra', feedback: 'fb.link.sonra' }],
    [{ id: 'buyuzden', text: 'ui.link.buyuzden', ok: true }, { id: 'cunku', text: 'ui.link.cunku', feedback: 'fb.link.cunku' }, { id: 'oysa', text: 'ui.link.oysa', feedback: 'fb.link.oysa' }],
  ]
  var ORDERS = [[1, 0, 2], [2, 1, 0], [0, 2, 1], [1, 2, 0], [2, 0, 1], [0, 1, 2]]
  function shuffled(list, n) {
    return ORDERS[n % ORDERS.length].map(function (i) { return list[i] })
  }

  var ERROR_TO_LEVEL = {}
  ;['E_PROBLEM_MISREAD', 'E_SUN_LATE', 'E_NOT_HOME', 'E_POUCH_WASTE', 'E_DROPS_SHORT', 'E_LINK_WORD', 'E_PLAN_EVALUATION']
    .forEach(function (code) { ERROR_TO_LEVEL[code] = LEVELS[0].id })

  window.GAME_RULES = {
    LEVELS: LEVELS,
    ERROR_TO_LEVEL: ERROR_TO_LEVEL,
    FLIGHT_FEEDBACK: FLIGHT_FEEDBACK,
    DIAGNOSE: DIAGNOSE,
    EVALUATE: EVALUATE,
    SENTENCE: SENTENCE,
    isTaskOpen: isTaskOpen,
    turkishVoice: turkishVoice,
    distance: distance,
    legs: legs,
    simulate: simulate,
    shuffled: shuffled,
  }
})(window)
