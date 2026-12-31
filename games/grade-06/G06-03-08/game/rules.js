/*
 * Görev Planlayıcısı: saf kurallar (DOM yok, zaman yok; rastgelelik yalnız tohumdan).
 * Game-Anything çekirdeği (ga-kernel.js) bu tanımdan window.__GA__ üretir; görünüm ve
 * birim testleri aynı dosyayı kullanır. Görev metinleri tasks.js içindedir.
 *
 * Bir görev: metinde çözümüyle birlikte verilen bir problem (T.O.6.24). Çocuk denenen
 * planı izler, sorunu bulur, haritada kendi planını kurar ve gerekçesini söyler.
 * Yanlış adımdan sonra aynı türün benzer biçimi hemen ardından gelir.
 */
;(function (window) {
  'use strict'

  var GAME = 'G06-03-08'
  var TASKS = window.GAME_TASKS
  var HOME = { q: 0, r: 0 }
  var MAX_ROUTE = 8

  function distance(a, b) {
    var dq = a.q - b.q
    var dr = a.r - b.r
    return (Math.abs(dq) + Math.abs(dr) + Math.abs(dq + dr)) / 2
  }

  /* ------------------------------------------------------------ seviyeler */
  var PLAN = [
    ['guided', ['nektar']], ['guided', ['petek']], ['guided', ['oncelik']], ['guided', ['kosul']], ['guided', ['beceri']],
    ['partial', ['adalet']], ['partial', ['pay']], ['partial', ['catisma']], ['partial', ['bedel']], ['partial', ['neden']],
    ['independent', ['bilgi', 'secim']], ['independent', ['bekleme', 'varsayim']], ['independent', ['duyuru', 'notlar']],
    ['transfer', ['yanetki', 'konusma']], ['transfer', ['sepet', 'sure']],
  ]
  var byKey = {}
  TASKS.forEach(function (t) { byKey[t.key] = t })

  /* Harita üzerinde sabit yerler (görevde koordinat verilmemişse). */
  var SPOTS = [{ q: -2, r: 0 }, { q: 2, r: -1 }, { q: -2, r: 2 }, { q: 1, r: 2 }]
  TASKS.forEach(function (t) {
    t.variants.forEach(function (v) {
      v.sites.forEach(function (s, i) { if (s.q === undefined) { s.q = SPOTS[i].q; s.r = SPOTS[i].r } })
    })
  })

  var LEVELS = PLAN.map(function (row, i) {
    var tasks = row[1].map(function (k) { return byKey[k] })
    var codes = {}
    var link = false
    var listen = false
    tasks.forEach(function (t) {
      listen = listen || !!t.listen
      t.variants.forEach(function (v) {
        v.steps.forEach(function (s) {
          codes[s.code] = true
          if (s.code === 'E_LINK_WORD') link = true
          if (s.mode === 'route') ['E_SUN_LATE', 'E_NOT_HOME', 'E_POUCH_WASTE', 'E_DROPS_SHORT'].forEach(function (c) { codes[c] = true })
        })
      })
    })
    return {
      id: GAME + '-L' + String(i + 1).padStart(3, '0'),
      n: i + 1,
      phase: row[0],
      tasks: row[1],
      /* T.O.6.24 okuma; bağlantı ifadesi adımı olan görevlerde T.Y.6.17. Kayıt yokken dinleme kanıtı sayılmaz. */
      outcomeIds: link ? ['G6-TR-71', 'G6-TR-89'] : ['G6-TR-71'],
      listening: listen,
      codes: Object.keys(codes),
    }
  })

  /* Her hata kodu, o sorunun ilk öğretildiği seviyeye yönlendirir. */
  var ERROR_TO_LEVEL = {}
  LEVELS.forEach(function (l) { l.codes.forEach(function (c) { if (!ERROR_TO_LEVEL[c]) ERROR_TO_LEVEL[c] = l.id }) })

  /* ------------------------------------------------------------ uçuş */
  function place(variant, stop) {
    if (stop === 'hive') return HOME
    return variant.sites.find(function (f) { return f.id === stop })
  }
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

  /* ------------------------------------------------------------ plan denetimi */
  function site(variant, id) { return variant.sites.find(function (s) { return s.id === id }) }
  function sum(variant, ids, field) { return ids.reduce(function (n, id) { return n + (site(variant, id)[field] || 0) }, 0) }

  /** Planın çiğnediği ilk koşulun nedeni; koşulların hepsi sağlanıyorsa null. */
  function violation(variant, step, plan, assign) {
    var jobs = variant.sites.map(function (s) { return s.id })
    for (var i = 0; i < step.rules.length; i++) {
      var r = step.rules[i]
      var bad = false
      if (r[0] === 'need') bad = plan.indexOf(r[1]) < 0
      else if (r[0] === 'ban') bad = plan.indexOf(r[1]) >= 0
      else if (r[0] === 'first') bad = plan[0] !== r[1]
      else if (r[0] === 'before') bad = plan.indexOf(r[1]) >= 0 && plan.indexOf(r[2]) >= 0 && plan.indexOf(r[1]) > plan.indexOf(r[2])
      else if (r[0] === 'maxcost') bad = sum(variant, plan, 'cost') > r[1] || (!variant.sites[0].cost && plan.length > r[1])
      else if (r[0] === 'mingain') bad = variant.sites[0].gain === undefined ? plan.length < r[1] : sum(variant, plan, 'gain') < r[1]
      else if (r[0] === 'can') bad = assign[r[1]] !== undefined && r[2].indexOf(assign[r[1]]) < 0
      else if (r[0] === 'max') bad = step.helpers.some(function (h) { return jobs.filter(function (j) { return assign[j] === h.id }).length > r[1] })
      else if (r[0] === 'min') bad = step.helpers.some(function (h) { return jobs.filter(function (j) { return assign[j] === h.id }).length < r[1] })
      if (bad) return r[r.length - 1]
    }
    return null
  }
  function complete(variant, step, assign) { return variant.sites.every(function (s) { return assign[s.id] !== undefined }) }

  /** Bütün geçerli planlar (küçük arama uzayı; uçuş dışındaki görevler). */
  var cache = new Map()
  function solutions(variant, step) {
    if (cache.has(step)) return cache.get(step)
    var ids = variant.sites.map(function (s) { return s.id })
    var out = []
    if (step.mode === 'who') {
      ;(function walk(i, a) {
        if (i === ids.length) { if (!violation(variant, step, [], a)) out.push(Object.assign({}, a)); return }
        step.helpers.forEach(function (h) { a[ids[i]] = h.id; walk(i + 1, a); delete a[ids[i]] })
      })(0, {})
    }
    else {
      ;(function walk(plan) {
        if (plan.length && !violation(variant, step, plan, {})) out.push(plan.slice())
        ids.forEach(function (id) {
          if (plan.indexOf(id) >= 0) return
          if (step.mode === 'set' && plan.length && ids.indexOf(id) < ids.indexOf(plan[plan.length - 1])) return
          plan.push(id); walk(plan); plan.pop()
        })
      })([])
    }
    cache.set(step, out)
    return out
  }

  /* ------------------------------------------------------------ durum */
  var level = function (S) { return LEVELS[S.li] }
  var taskDef = function (S) { return byKey[level(S).tasks[S.ti]] }
  var variantIndex = function (S) { return (S.start + S.attempt) % taskDef(S).variants.length }
  var variant = function (S) { return taskDef(S).variants[variantIndex(S)] }
  var step = function (S) { return variant(S).steps[S.si] }
  var taskId = function (S) { return level(S).id + ':' + taskDef(S).key + '-v' + (variantIndex(S) + 1) }
  var hinted = function (S) { return level(S).phase === 'partial' }

  function emit(S, type, payload) { S.events.push({ type: type, payload: payload }) }
  function shuffle(n) {
    var a = []
    for (var i = 0; i < n; i++) a.push(i)
    return a
  }
  /** Seçeneklerin ekrandaki sırası: tohumdan, her adım ve deneme için yeniden. */
  function order(S) {
    var st = step(S)
    if (!st || st.t !== 'pick') return []
    var list = shuffle(st.options.length)
    var x = (S.seed * 31 + S.li * 17 + S.ti * 11 + S.si * 7 + S.attempt * 5) >>> 0
    for (var i = list.length - 1; i > 0; i--) {
      x = (Math.imul(x, 1664525) + 1013904223) >>> 0
      var j = (x >>> 8) % (i + 1)
      var tmp = list[i]; list[i] = list[j]; list[j] = tmp
    }
    return list
  }

  function resetStep(S) {
    S.plan = []
    S.assign = {}
    S.job = null
  }
  function startTask(S) {
    S.si = 0
    S.stage = 'story'
    S.wrong = false
    S.hint = false
    S.flight = null
    S.feedback = null
    resetStep(S)
  }
  function startLevel(S, li) {
    S.li = li
    S.ti = 0
    S.attempt = 0
    S.run = { total: 0, correct: 0 }
    startTask(S)
    emit(S, 'level_started', { levelId: level(S).id, phase: level(S).phase })
  }
  function attempt(S, stepId, correct, errorCode, response) {
    if (!correct) {
      S.wrong = true
      S.errors[errorCode] = (S.errors[errorCode] || 0) + 1
    }
    emit(S, 'attempt', { levelId: level(S).id, taskId: taskId(S), stepId: stepId, correct: correct, errorCode: correct ? null : errorCode, hintLevel: S.hint ? 1 : 0, response: String(response).slice(0, 60) })
  }
  var stepId = function (S) { return (step(S).t === 'pick' ? 'pick' : step(S).mode) + (S.si + 1) }

  function advance(S) {
    S.feedback = { key: 'fb.ok', tone: 'ok' }
    if (S.si + 1 < variant(S).steps.length) {
      S.si++
      S.stage = 'step'
      resetStep(S)
    }
    else {
      S.stage = 'done'
    }
  }

  /** Bitmiş görevden sonra: yardım alındıysa benzer biçim, yoksa sıradaki görev ya da seviye. */
  function proceed(S) {
    var lv = level(S)
    S.run.total++
    S.served++
    if (!S.wrong) S.run.correct++
    if (S.wrong) {
      S.attempt++
      startTask(S)
      S.feedback = { key: 'fb.similar', tone: 'info' }
      return
    }
    S.stars.push(taskDef(S).key)
    S.attempt = 0
    if (S.ti + 1 < lv.tasks.length) {
      S.ti++
      startTask(S)
      return
    }
    var mastered = S.run.correct === S.run.total
    if (mastered) S.mastered[lv.id] = true
    S.completed[lv.id] = true
    emit(S, 'level_completed', { levelId: lv.id, phase: lv.phase, tasksTotal: S.run.total, tasksCorrect: S.run.correct, tasksIndependentCorrect: S.run.correct })
    if (lv.phase === 'guided') emit(S, 'tutorial_completed', { levelId: lv.id })
    if (S.li + 1 < LEVELS.length) {
      S.unlocked = Math.max(S.unlocked, S.li + 1)
      startLevel(S, S.li + 1)
    }
    else {
      S.done = true
    }
  }

  function isLegalSite(S, st, id) {
    if (st.mode === 'who') return S.job !== id
    if (st.mode === 'route') return S.plan.length < MAX_ROUTE && S.plan[S.plan.length - 1] !== id && !(id === 'hive' && !S.plan.length)
    return true
  }

  function goodActions(S) {
    var good = new Set()
    if (S.done) return good
    if (S.stage === 'story') { good.add('watch'); return good }
    if (S.stage === 'replay' || S.stage === 'flying') { good.add('land'); return good }
    if (S.stage === 'failed') { good.add('fix'); return good }
    if (S.stage === 'done') { good.add('proceed'); return good }
    var st = step(S)
    var v = variant(S)
    if (st.t === 'pick') {
      good.add('opt-' + order(S).indexOf(0))
    }
    else if (st.mode === 'route') {
      var follows = S.plan.every(function (p, i) { return st.solution[i] === p })
      if (!follows) good.add('undo')
      else good.add(S.plan.length === st.solution.length ? 'check' : 'site-' + st.solution[S.plan.length])
    }
    else if (st.mode === 'who') {
      var fits = solutions(v, st).filter(function (a) { return Object.keys(S.assign).every(function (j) { return a[j] === S.assign[j] }) })
      if (complete(v, st, S.assign) && !violation(v, st, [], S.assign)) good.add('check')
      else if (S.job) {
        var keep = solutions(v, st).filter(function (a) { return Object.keys(S.assign).every(function (j) { return j === S.job || a[j] === S.assign[j] }) })
        keep.forEach(function (a) { good.add('bee-' + a[S.job]) })
      }
      else {
        v.sites.forEach(function (s) {
          if (fits.length ? S.assign[s.id] === undefined : !fits.length && S.assign[s.id] !== undefined) good.add('site-' + s.id)
        })
      }
    }
    else {
      if (!violation(v, st, S.plan, {})) good.add('check')
      var sols = solutions(v, st)
      var reach = sols.filter(function (p) {
        return st.mode === 'set' ? S.plan.every(function (x) { return p.indexOf(x) >= 0 }) : S.plan.every(function (x, i) { return p[i] === x })
      })
      if (reach.length) {
        reach.forEach(function (p) {
          if (st.mode === 'seq') { if (p.length > S.plan.length) good.add('site-' + p[S.plan.length]) }
          else p.forEach(function (x) { if (S.plan.indexOf(x) < 0) good.add('site-' + x) })
        })
      }
      else {
        /* Ters giden seçimi geri almak doğru hamledir. */
        good.add('clear')
      }
    }
    return good
  }

  var RULES = {
    LEVELS: LEVELS,
    ERROR_TO_LEVEL: ERROR_TO_LEVEL,
    FLIGHT_FEEDBACK: FLIGHT_FEEDBACK,
    distance: distance,
    legs: legs,
    simulate: simulate,
    violation: violation,
    solutions: solutions,
    init: function (seed) {
      var S = { seed: seed, start: seed % 2 === 0 ? 1 : 0, li: 0, ti: 0, si: 0, attempt: 0, unlocked: 0, served: 0, errors: {}, completed: {}, mastered: {}, stars: [], done: false, events: [] }
      startLevel(S, 0)
      S.events = []
      return S
    },
    actions: function (S) {
      var acts = []
      var add = function (id, type) { acts.push({ id: id, type: type || id.split('-')[0] }) }
      if (S.done) return acts
      if (S.stage === 'story') add('watch')
      else if (S.stage === 'replay' || S.stage === 'flying') add('land')
      else if (S.stage === 'failed') add('fix')
      else if (S.stage === 'done') add('proceed')
      else {
        var st = step(S)
        if (st.t === 'pick') {
          for (var i = 0; i < st.options.length; i++) add('opt-' + i, 'pick')
        }
        else {
          var v = variant(S)
          if (st.mode === 'who' ? complete(v, st, S.assign) : S.plan.length) add('check')
          if (st.mode === 'route') { if (S.plan.length) add('undo') }
          else if (S.plan.length) add('clear')
          var ids = v.sites.map(function (s) { return s.id })
          if (st.mode === 'route') ids.push('hive')
          ids.forEach(function (id) { if (isLegalSite(S, st, id)) add('site-' + id, 'site') })
          if (st.mode === 'who' && S.job) st.helpers.forEach(function (h) { add('bee-' + h.id, 'bee') })
          if (hinted(S) && !S.hint) add('hint')
        }
      }
      if (S.stage === 'step') acts.push({ id: 'reread', type: 'idle', idle: true })
      return acts
    },
    apply: function (S, a) {
      S.events = []
      var id = a.id
      if (id === 'reread') { S.reread = (S.reread || 0) + 1; S.feedback = { key: 'fb.reread', tone: 'info' }; return }
      if (id === 'watch') { S.stage = 'replay'; S.feedback = null; return }
      if (id === 'land' && S.stage === 'replay') { S.stage = 'step'; S.feedback = null; return }
      if (id === 'fix') { S.stage = 'step'; S.feedback = null; return }
      if (id === 'proceed') { proceed(S); return }
      var st = step(S)
      var v = variant(S)
      if (id === 'land') {
        var result = simulate(v, S.plan)
        attempt(S, stepId(S), !result.error, result.error, S.plan.join('>'))
        S.flight = result
        if (result.error) { S.stage = 'failed'; S.feedback = { key: FLIGHT_FEEDBACK[result.error], tone: 'warn' } }
        else { S.flown = S.plan.slice(); advance(S) }
        return
      }
      if (id === 'hint') {
        S.hint = true
        emit(S, 'hint_used', { levelId: level(S).id, taskId: taskId(S), hintLevel: 1 })
        return
      }
      if (id.indexOf('opt-') === 0) {
        var index = order(S)[Number(id.slice(4))]
        attempt(S, stepId(S), index === 0, st.code, 'secenek' + (index + 1))
        if (index === 0) advance(S)
        else S.feedback = { text: st.options[index][1], tone: 'warn' }
        return
      }
      if (id === 'clear') { resetStep(S); S.feedback = null; return }
      if (id === 'undo') { S.plan.pop(); S.feedback = null; return }
      if (id.indexOf('bee-') === 0) { S.assign[S.job] = id.slice(4); S.job = null; S.feedback = null; return }
      if (id.indexOf('site-') === 0) {
        var target = id.slice(5)
        S.feedback = null
        if (st.mode === 'who') S.job = target
        else if (st.mode === 'route') S.plan.push(target)
        else if (S.plan.indexOf(target) >= 0) S.plan.splice(S.plan.indexOf(target), 1)
        else S.plan.push(target)
        return
      }
      if (id === 'check') {
        if (st.mode === 'route') { S.stage = 'flying'; S.feedback = null; return }
        var why = violation(v, st, S.plan, S.assign)
        var said = st.mode === 'who' ? v.sites.map(function (s) { return s.id + ':' + S.assign[s.id] }).join(',') : S.plan.join('>')
        attempt(S, stepId(S), !why, st.code, said)
        if (why) S.feedback = { text: why, tone: 'warn' }
        else { S.flown = S.plan.slice(); S.did = { plan: S.plan.slice(), assign: Object.assign({}, S.assign) }; advance(S) }
      }
    },
    status: function (S) { return S.done ? 'won' : 'playing' },
    phase: function (S) { return level(S).phase },
    progress: function (S) {
      if (S.done) return 1
      var before = 0
      var total = 0
      LEVELS.forEach(function (l, i) { total += l.tasks.length; if (i < S.li) before += l.tasks.length })
      var part = variant(S).steps.length ? Math.min(0.9, S.si / variant(S).steps.length) : 0
      return Math.min(0.999, (before + S.ti + part) / total)
    },
    tags: function (S, a) {
      var kind = a.id.split('-')[0]
      if (['opt', 'site', 'bee', 'check'].indexOf(kind) < 0) return []
      return ['K1:' + (goodActions(S).has(a.id) ? 'follow' : 'violate')]
    },
    goodActions: goodActions,
    jumpTo: function (S, li) {
      if (!(li >= 0 && li < LEVELS.length) || li > S.unlocked) return false
      S.events = []
      S.done = false
      startLevel(S, li)
      return true
    },
    level: level,
    taskDef: taskDef,
    variant: variant,
    step: step,
    taskId: taskId,
    order: order,
    hinted: hinted,
    task: function (key) { return byKey[key] },
  }

  window.GAME_RULES = RULES
})(window)
