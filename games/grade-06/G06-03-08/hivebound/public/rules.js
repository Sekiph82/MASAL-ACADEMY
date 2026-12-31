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
    ['guided', ['nektar']], ['guided', ['petek']], ['guided', ['kosul']], ['guided', ['adalet']], ['guided', ['sepet']],
    ['partial', ['oncelik']], ['partial', ['catisma']], ['partial', ['beceri']], ['partial', ['bedel']], ['partial', ['pay']],
    ['independent', ['bilgi', 'secim']], ['independent', ['bekleme', 'varsayim']], ['independent', ['duyuru', 'notlar']],
    ['transfer', ['yanetki', 'konusma']], ['transfer', ['neden', 'sure']],
  ]
  /*
   * Varsayılan: T.O.6.24 (G6-TR-71) probleme çözüm önerme. Ayrıkları:
   * duyuru, konusma: T.O.6.6 metnin açıkça verilen anlamı; notlar: T.O.6.10 metinleri karşılaştırma;
   * neden: T.O.6.8 basit çıkarımla örtük anlam.
   */
  var OUTCOMES = { duyuru: 'G6-TR-53', konusma: 'G6-TR-53', notlar: 'G6-TR-57', neden: 'G6-TR-55' }
  var byKey = {}
  TASKS.forEach(function (t) { byKey[t.key] = t })

  /* Harita üzerinde yerler: biçimden biçime karışır, doğru olanın sabit bir köşesi olmaz. */
  var SPOTS = [{ q: -2, r: 0 }, { q: 2, r: -1 }, { q: -2, r: 2 }, { q: 1, r: 1 }, { q: 0, r: -2 }]
  function scramble(n, seed) {
    var a = []
    for (var i = 0; i < n; i++) a.push(i)
    var x = seed >>> 0
    for (var j = a.length - 1; j > 0; j--) {
      x = (Math.imul(x, 1664525) + 1013904223) >>> 0
      var k = (x >>> 8) % (j + 1)
      var t = a[j]; a[j] = a[k]; a[k] = t
    }
    return a
  }
  TASKS.forEach(function (t, ti) {
    t.variants.forEach(function (v, vi) {
      var lists = [v.sites].concat(v.steps.filter(function (s) { return s.sites }).map(function (s) { return s.sites }))
      lists.forEach(function (list, li) {
        var spots = scramble(SPOTS.length, ti * 97 + vi * 13 + li * 5 + 3)
        list.forEach(function (s, i) { if (s.q === undefined) { s.q = SPOTS[spots[i]].q; s.r = SPOTS[spots[i]].r } })
      })
    })
  })

  var LEVELS = PLAN.map(function (row, i) {
    var tasks = row[1].map(function (k) { return byKey[k] })
    var codes = {}
    var listen = false
    tasks.forEach(function (t) {
      listen = listen || !!t.listen
      t.variants.forEach(function (v) {
        v.steps.forEach(function (s) {
          codes[s.code] = true
          if (s.mode === 'route') ['E_SUN_LATE', 'E_NOT_HOME', 'E_POUCH_WASTE', 'E_DROPS_SHORT'].forEach(function (c) { codes[c] = true })
        })
      })
    })
    return {
      id: GAME + '-L' + String(i + 1).padStart(3, '0'),
      n: i + 1,
      phase: row[0],
      tasks: row[1],
      /* Her görev gerçekten ölçtüğü çıktıya bağlanır (OUTCOMES). Ses kaydı yokken dinleme kanıtı sayılmaz. */
      outcomeIds: row[1].map(function (k) { return OUTCOMES[k] || 'G6-TR-71' }).filter(function (x, n, all) { return all.indexOf(x) === n }),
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
  var sitesOf = function (variant, step) { return (step && step.sites) || variant.sites }
  function site(variant, id) {
    return variant.sites.find(function (s) { return s.id === id }) || variant.steps.reduce(function (hit, st) { return hit || (st.sites || []).find(function (s) { return s.id === id }) }, null)
  }
  function sum(variant, ids, field) { return ids.reduce(function (n, id) { return n + (site(variant, id)[field] || 0) }, 0) }
  var jobsOf = function (variant) { return variant.sites.map(function (s) { return s.id }) }

  /** Planın çiğnediği ilk koşulun nedeni; koşulların hepsi sağlanıyorsa null. */
  function violation(variant, step, plan, assign) {
    var jobs = jobsOf(variant)
    if (step.mode === 'method') {
      for (var m = 0; m < step.rules.length; m++) {
        var w = step.rules[m]
        if (w[0] === 'need' ? plan.indexOf(w[1]) < 0 : jobs.length + plan.length > w[1]) return w[w.length - 1]
      }
      return null
    }
    for (var i = 0; i < step.rules.length; i++) {
      var r = step.rules[i]
      var bad = false
      if (r[0] === 'need') bad = plan.indexOf(r[1]) < 0
      else if (r[0] === 'ban') bad = plan.indexOf(r[1]) >= 0
      else if (r[0] === 'first') bad = plan[0] !== r[1]
      else if (r[0] === 'gap') bad = plan.indexOf(r[1]) >= 0 && plan.indexOf(r[2]) === plan.indexOf(r[1]) + 1
      else if (r[0] === 'before') bad = plan.indexOf(r[1]) >= 0 && plan.indexOf(r[2]) >= 0 && plan.indexOf(r[1]) > plan.indexOf(r[2])
      else if (r[0] === 'maxcost') bad = sum(variant, plan, 'cost') > r[1] || (!variant.sites[0].cost && plan.length > r[1])
      else if (r[0] === 'mingain') bad = plan.length < r[1]
      else if (r[0] === 'placed') bad = assign[r[1]] === undefined
      else if (r[0] === 'can') bad = assign[r[1]] !== undefined && r[2].indexOf(assign[r[1]]) < 0
      else if (r[0] === 'max') bad = step.helpers.some(function (h) { return jobs.filter(function (j) { return assign[j] === h.id }).length > r[1] })
      else if (r[0] === 'min') bad = step.helpers.some(function (h) { return jobs.filter(function (j) { return assign[j] === h.id }).length < r[1] })
      if (bad) return r[r.length - 1]
    }
    return null
  }
  function complete(variant, step, assign) { return variant.sites.every(function (s) { return assign[s.id] !== undefined }) }

  /** Haritadaki seçimden yürüyecek iş listesi. */
  function listOf(variant, step, plan) {
    if (step.mode === 'fill') return step.base.map(function (x) { return x === null ? plan[0] : x })
    if (step.mode === 'flag') return jobsOf(variant).filter(function (id) { return plan.indexOf(id) < 0 })
    return plan
  }

  /** Bütün geçerli seçimler (küçük arama uzayı). */
  var cache = new Map()
  function solutions(variant, step) {
    if (cache.has(step)) return cache.get(step)
    var ids = jobsOf(variant)
    var out = []
    if (step.mode === 'who' || step.mode === 'swap') {
      ;(function walk(i, a) {
        if (i === ids.length) { if (!violation(variant, step, [], a)) out.push(Object.assign({}, a)); return }
        step.helpers.forEach(function (h) { a[ids[i]] = h.id; walk(i + 1, a); delete a[ids[i]] })
      })(0, {})
    }
    else if (step.mode === 'move') {
      ;(function walk(i, a) {
        if (i === step.things.length) { if (!violation(variant, step, [], a)) out.push(Object.assign({}, a)); return }
        step.spots.forEach(function (x) { a[step.things[i]] = x; walk(i + 1, a); delete a[step.things[i]] })
      })(0, {})
    }
    else if (step.mode === 'count') {
      for (var n = 1; n <= MAX_ROUTE; n++) { var p = Array(n).fill(ids[0]); if (!violation(variant, step, p, {})) out.push(p) }
    }
    else {
      var unordered = step.mode === 'method' || step.mode === 'set' || step.mode === 'flag' || step.mode === 'try' || step.mode === 'later'
      ;(function walk(plan) {
        if (plan.length && !violation(variant, step, listOf(variant, step, plan), {})) out.push(plan.slice())
        if (step.mode === 'fill' && plan.length) return
        ids.forEach(function (id) {
          if (plan.indexOf(id) >= 0 || (step.mode === 'fill' && step.base.indexOf(id) >= 0)) return
          if (unordered && plan.length && ids.indexOf(id) < ids.indexOf(plan[plan.length - 1])) return
          plan.push(id); walk(plan); plan.pop()
        })
      })([])
    }
    cache.set(step, out)
    return out
  }

  /* ------------------------------------------------------------ planın yürümesi */
  /*
   * Arılar planı adım adım yapar. Her olay dünyada görülür: iş olur ya da sonucu bozulur.
   * Yargıyı violation() verir; burada yalnız hangi adımda, ne görüldüğü bulunur.
   */
  var keyOf = function (r) { return r.slice(0, -1).join(' ') }
  function broken(variant, r, at) {
    var own = variant.fx && variant.fx[keyOf(r)]
    return { at: at, ok: false, fx: own ? own[0] : 'shake', text: own ? own[1] : r[r.length - 1], why: r[r.length - 1] }
  }
  var nameOf = function (variant, id) { return site(variant, id).name }
  function done(variant, id) { return (variant.done && variant.done[id]) || nameOf(variant, id) + ': tamam.' }

  /** Sırayla yapılan işler: ilk bozulan adımda durur. */
  function runList(variant, step, plan) {
    var events = []
    var cost = 0
    for (var i = 0; i < plan.length; i++) {
      var job = plan[i]
      cost += site(variant, job).cost || 1
      var bad = step.rules.find(function (r) {
        if (r[0] === 'ban') return r[1] === job
        if (r[0] === 'first') return i === 0 && r[1] !== job
        // Gerekli ön iş ya sonraya bırakılmış ya da hiç yapılmamıştır: sonuç o anda görülür.
        if (r[0] === 'before') return r[2] === job && (plan.indexOf(r[1]) > i || (plan.indexOf(r[1]) < 0 && step.rules.some(function (x) { return x[0] === 'need' && x[1] === r[1] })))
        if (r[0] === 'gap') return r[2] === job && plan[i - 1] === r[1]
        if (r[0] === 'maxcost') return cost > r[1]
        return false
      })
      if (bad) { events.push(broken(variant, bad, job)); return events }
      events.push({ at: job, ok: true, text: done(variant, job) })
    }
    var why = violation(variant, step, plan, {})
    if (why) {
      var r = step.rules.find(function (x) { return x[x.length - 1] === why })
      events.push(broken(variant, r, r[0] === 'need' ? r[1] : plan[plan.length - 1]))
    }
    return events
  }
  /** Paylaşılan işler: arılar aynı anda çalışır; her turda her arı bir iş yapar. */
  function runShare(variant, step, assign) {
    var queue = step.helpers.map(function (h) { return variant.sites.filter(function (s) { return assign[s.id] === h.id }).map(function (s) { return s.id }) })
    var events = []
    for (var k = 0; ; k++) {
      var moves = []
      var bad = null
      step.helpers.forEach(function (h, n) {
        var job = queue[n][k]
        if (!job) return
        moves.push({ bee: h.id, at: job })
        if (bad) return
        var rule = step.rules.find(function (r) { return (r[0] === 'can' && r[1] === job && r[2].indexOf(h.id) < 0) || (r[0] === 'max' && k >= r[1]) })
        if (rule) bad = broken(variant, rule, job)
        // Yanlış işi yapan arının sonucu, kendi sözüyle görülür.
        if (rule && rule[0] === 'can') { bad.fx = 'tumble'; bad.text = '“Bunu yapamıyorum!” ' + rule[rule.length - 1] }
      })
      if (!moves.length) break
      if (bad) { bad.moves = moves; events.push(bad); return events }
      events.push({ at: moves[0].at, moves: moves, ok: true, text: moves.map(function (m) { return step.helpers.find(function (h) { return h.id === m.bee }).name + ': ' + nameOf(variant, m.at).toLocaleLowerCase('tr') }).join(' · ') + '.' })
    }
    var why = violation(variant, step, [], assign)
    if (why) events.push(broken(variant, step.rules.find(function (x) { return x[x.length - 1] === why }), events[events.length - 1].at))
    return events
  }
  /** Her iş sırayla yapılır; plan, özenle yapılacak işleri söyler. */
  function runMethod(variant, step, plan) {
    var events = []
    var cost = 0
    for (var i = 0; i < variant.sites.length; i++) {
      var s = variant.sites[i]
      var careful = plan.indexOf(s.id) >= 0
      cost += careful ? 2 : 1
      var bad = step.rules.find(function (r) { return r[0] === 'need' ? r[1] === s.id && !careful : cost > r[1] })
      if (bad) { events.push(broken(variant, bad, s.id)); return events }
      events.push({ at: s.id, ok: true, text: s.name + (careful ? ': özenle yapıldı.' : ': hızlıca yapıldı.') })
    }
    return events
  }
  /** Eşyalar sırayla taşınır; yanlış yere konanda sonuç görülür. */
  function runMove(variant, step, assign) {
    var events = []
    for (var i = 0; i < step.things.length; i++) {
      var thing = step.things[i]
      var bad = step.rules.find(function (r) { return r[1] === thing && r[0] === 'can' && r[2].indexOf(assign[thing]) < 0 })
      if (bad) { events.push(broken(variant, bad, assign[thing])); return events }
      events.push({ at: assign[thing], ok: true, text: nameOf(variant, thing) + ' → ' + nameOf(variant, assign[thing]).toLocaleLowerCase('tr') + '.' })
    }
    return events
  }
  function run(variant, step, plan, assign) {
    if (step.mode === 'method') return runMethod(variant, step, plan)
    if (step.mode === 'move') return runMove(variant, step, assign)
    return step.mode === 'who' || step.mode === 'swap' ? runShare(variant, step, assign) : runList(variant, step, listOf(variant, step, plan))
  }

  /** İki plan yarışı: seçilen planın yürüyüşü ve sonunda görülen durum. */
  function runPlan(variant, p) {
    var events = p.ids.map(function (id) { return { at: id, ok: true, text: nameOf(variant, id) } })
    events.push({ at: p.ids[p.ids.length - 1], ok: !p.why, fx: p.fx, text: p.end })
    return events
  }

  /** Yeni arı sözü aynen yapar; ilk yanlış bağlamada sonuç görülür. */
  function runTell(variant, step, words) {
    var events = []
    for (var i = 0; i < step.lines.length; i++) {
      var line = step.lines[i]
      var word = words[i]
      var pair = word === 'ama önce' ? [line.b, line.a] : word === 'ya da' ? [line.a] : [line.a, line.b]
      var said = line.sa + ' ' + word + ' ' + line.sb
      if (word !== line.want) {
        var why = line.want === 'ya da' ? '“Ya da” gerekirdi: ikisinden biri yeter.'
          : line.want === 'sonra' ? '“Sonra” gerekirdi: “' + nameOf(variant, line.a).toLocaleLowerCase('tr') + '” daha önce yapılacaktı.'
            : '“Ama önce” gerekirdi: “' + nameOf(variant, line.b).toLocaleLowerCase('tr') + '” daha önce yapılacaktı.'
        events.push({ at: pair[0], ok: false, fx: word === 'ya da' ? 'shake' : 'tumble', text: '“' + said + '” ' + why, why: why })
        return events
      }
      pair.forEach(function (id) { events.push({ at: id, ok: true, text: done(variant, id) }) })
    }
    return events
  }

  /** Çocuğun önce izlediği, denenmiş plan. */
  var WATCHED = ['seq', 'set', 'who', 'front', 'swap', 'count', 'later', 'edit', 'route']
  function triedRun(variant) {
    var st = variant.steps[0]
    if (st.mode === 'route' || WATCHED.indexOf(st.mode) < 0 || !variant.tried.length || (st.mode === 'set' && st.sites)) return []
    return run(variant, st, variant.tried, variant.triedAssign || {})
  }
  /** Dur görevinde arının gittiği yer metne aykırı mı? */
  function crosses(variant, step, i) {
    var id = variant.tried[i]
    return step.rules.find(function (r) { return r[0] === 'ban' && r[1] === id })
  }
  /** Tahmin görevinde planın gerçekten bozulduğu yer. */
  function breaksAt(variant, step) {
    var bad = runList(variant, step, variant.tried).find(function (e) { return !e.ok })
    return bad ? bad.at : null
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
  /** Kartta yan yana duran düğmelerin sırası: tohumdan, her adım ve deneme için yeniden. */
  function order(S) {
    var st = step(S)
    var n = !st ? 0 : st.mode === 'duel' ? st.plans.length : st.mode === 'tell' ? st.words.length : 0
    return n ? scramble(n, S.seed * 31 + S.li * 17 + S.ti * 11 + S.si * 7 + S.attempt * 5 + S.plan.length * 3) : []
  }

  function initialPlan(v, st) {
    if (!st) return []
    if (st.from === 'tried' || st.mode === 'front' || st.mode === 'cut' || st.mode === 'later' || st.mode === 'edit') return v.tried.slice()
    return []
  }
  function resetStep(S) {
    var st = step(S)
    var v = variant(S)
    S.plan = initialPlan(v, st)
    S.assign = st && st.mode === 'swap' ? Object.assign({}, v.triedAssign) : {}
    S.job = null
    S.moment = 0
    S.tested = []
    S.ran = []
    S.duel = null
    S.guess = null
    S.act = null
  }
  function startTask(S) {
    S.si = 0
    S.stage = 'story'
    S.wrong = false
    S.hint = false
    S.flight = null
    S.feedback = null
    S.heading = 0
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
  function attempt(S, correct, errorCode, response) {
    if (!correct) {
      S.wrong = true
      S.errors[errorCode] = (S.errors[errorCode] || 0) + 1
    }
    emit(S, 'attempt', { levelId: level(S).id, taskId: taskId(S), stepId: step(S).mode + (S.si + 1), correct: correct, errorCode: correct ? null : errorCode, hintLevel: S.hint ? 1 : 0, response: String(response).slice(0, 60) })
  }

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

  var sameAssign = function (a, b) { return Object.keys(b).every(function (k) { return a[k] === b[k] }) }

  /** Doğru oynayan birinin bu durumda yapacağı hamleler (tanık ve testler için). */
  function goodActions(S) {
    var good = new Set()
    if (S.done) return good
    if (S.stage === 'story') { good.add('watch'); return good }
    if (S.stage === 'replay' || S.stage === 'flying' || S.stage === 'running') { good.add(S.stage !== 'flying' && S.act && S.act.i + 1 < S.act.list.length ? 'next' : 'land'); return good }
    if (S.stage === 'failed') { good.add('fix'); return good }
    if (S.stage === 'done') { good.add('proceed'); return good }
    var st = step(S)
    var v = variant(S)
    var sol = st.solution
    var ok = function () { return !violation(v, st, listOf(v, st, S.plan), S.assign) }
    var sites = function (list) { list.forEach(function (x) { good.add('site-' + x) }) }
    if (st.mode === 'stop') good.add(crosses(v, st, S.heading) ? 'stop' : 'next')
    else if (st.mode === 'moments') good.add('site-' + st.moments[S.moment].ok[0])
    else if (st.mode === 'look') good.add('site-' + st.right)
    else if (st.mode === 'predict') good.add('site-' + breaksAt(v, st))
    else if (st.mode === 'duel') good.add(!S.ran[0] ? 'run-0' : !S.ran[1] ? 'run-1' : 'take-' + st.right)
    else if (st.mode === 'tell') good.add('word-' + st.words.indexOf(st.lines[S.plan.length].want))
    else if (st.mode === 'route') {
      var follows = S.plan.every(function (p, i) { return sol[i] === p })
      if (!follows) good.add('undo')
      else good.add(S.plan.length === sol.length ? 'check' : 'site-' + sol[S.plan.length])
    }
    else if (st.mode === 'who') {
      // Eldeki paylaşıma en yakın çözüme doğru ilerlenir; yanlış planı onarırken de bir hamle hep vardır.
      var near = function (a) { return Object.keys(S.assign).filter(function (j) { return a[j] === S.assign[j] }).length }
      var best = solutions(v, st).slice().sort(function (a, b) { return near(b) - near(a) })[0]
      if (complete(v, st, S.assign) && !violation(v, st, [], S.assign)) good.add('check')
      else if (S.job) good.add('bee-' + best[S.job])
      else sites(jobsOf(v).filter(function (j) { return S.assign[j] !== best[j] }))
    }
    else if (st.mode === 'swap') {
      if (ok()) good.add('check')
      else {
        var fits = function (a, b) {
          var next = Object.assign({}, S.assign)
          next[a] = S.assign[b]; next[b] = S.assign[a]
          return sameAssign(next, st.solution)
        }
        jobsOf(v).forEach(function (a) {
          if (S.job ? a !== S.job && fits(S.job, a) : jobsOf(v).some(function (b) { return b !== a && fits(a, b) })) good.add('site-' + a)
        })
        if (!good.size) good.add('clear')
      }
    }
    else if (st.mode === 'front') { if (ok()) good.add('check'); else sites(sol) }
    else if (st.mode === 'fill') { if (S.plan.length && ok()) good.add('check'); else sites(sol) }
    else if (st.mode === 'count') good.add(S.plan.length === sol.length ? 'check' : S.plan.length < sol.length ? 'site-' + sol[0] : 'undo')
    else if (st.mode === 'method') {
      if (ok()) good.add('check')
      else sites(S.plan.filter(function (x) { return sol.indexOf(x) < 0 }).concat(sol.filter(function (x) { return S.plan.indexOf(x) < 0 })).slice(0, 1))
    }
    else if (st.mode === 'move') {
      var wrong = st.things.filter(function (t) { return S.assign[t] !== sol[t] })
      if (!wrong.length) good.add('check')
      else if (S.job && S.assign[S.job] !== sol[S.job]) good.add('site-' + sol[S.job])
      else sites(wrong)
    }
    else if (st.mode === 'later') {
      if (ok()) good.add('check')
      else sites(S.plan.filter(function (x) { return sol.indexOf(x) < 0 }).concat(sol.filter(function (x) { return S.plan.indexOf(x) < 0 })).slice(0, 1))
    }
    else if (st.mode === 'edit') { if (ok()) good.add('check'); else sites(sol.filter(function (x) { return S.plan.indexOf(x) < 0 }).slice(0, 1)) }
    else if (st.mode === 'set' || st.mode === 'flag' || st.mode === 'try') {
      if (S.plan.length && ok()) good.add('check')
      else {
        var extra = S.plan.filter(function (x) { return sol.indexOf(x) < 0 })
        sites((extra.length ? extra : sol.filter(function (x) { return S.plan.indexOf(x) < 0 })).slice(0, 1))
      }
    }
    else {
      if (ok() && S.plan.length) good.add('check')
      var reach = solutions(v, st).filter(function (p) { return S.plan.every(function (x, i) { return p[i] === x }) })
      if (reach.length) reach.forEach(function (p) { if (p.length > S.plan.length) good.add('site-' + p[S.plan.length]) })
      /* Ters giden seçimi geri almak doğru hamledir. */
      else good.add('clear')
    }
    return good
  }

  var changed = function (S) { return S.plan.join() !== initialPlan(variant(S), step(S)).join() }

  function stepActions(S, add) {
    var st = step(S)
    var v = variant(S)
    var all = sitesOf(v, st).map(function (s) { return s.id })
    var tap = function (ids) { ids.forEach(function (id) { add('site-' + id, 'site') }) }
    if (st.mode === 'stop') { add('next'); add('stop'); return }
    if (st.mode === 'moments' || st.mode === 'look' || st.mode === 'predict') { tap(all); return }
    if (st.mode === 'duel') {
      add('run-0'); add('run-1')
      if (S.ran[0] && S.ran[1]) { add('take-0'); add('take-1') }
      return
    }
    if (st.mode === 'tell') {
      st.words.forEach(function (w, i) { add('word-' + i, 'word') })
      if (S.plan.length) add('clear')
      return
    }
    if (st.mode === 'route') {
      if (S.plan.length) { add('check'); add('undo') }
      tap(all.concat('hive').filter(function (id) { return S.plan.length < MAX_ROUTE && S.plan[S.plan.length - 1] !== id && !(id === 'hive' && !S.plan.length) }))
    }
    else if (st.mode === 'move') {
      if (st.things.every(function (t) { return S.assign[t] !== undefined })) add('check')
      tap(st.things.filter(function (t) { return S.job !== t }))
      if (S.job) tap(st.spots)
      if (Object.keys(S.assign).length) add('clear')
    }
    else if (st.mode === 'count') {
      if (S.plan.length) { add('check'); add('undo') }
      if (S.plan.length < MAX_ROUTE) tap(all)
    }
    else if (st.mode === 'method') {
      add('check')
      if (S.plan.length) add('clear')
      tap(all)
    }
    else if (st.mode === 'who') {
      if (complete(v, st, S.assign)) add('check')
      tap(all.filter(function (id) { return S.job !== id }))
      if (S.job) st.helpers.forEach(function (h) { add('bee-' + h.id, 'bee') })
    }
    else if (st.mode === 'swap') {
      add('check')
      tap(all)
      if (S.job || !sameAssign(S.assign, v.triedAssign)) add('clear')
    }
    else if (st.mode === 'fill') {
      if (S.plan.length) { add('check'); add('clear') }
      tap(all.filter(function (id) { return st.base.indexOf(id) < 0 }))
    }
    else {
      if (S.plan.length) add('check')
      if (changed(S)) add('clear')
      tap(all)
    }
    if (hinted(S) && !S.hint) add('hint')
  }

  /** Tek dokunuşla sonucu görülen adımlar (an, bakma, tahmin). */
  function tapNow(S, st, v, target) {
    S.feedback = null
    if (st.mode === 'look') {
      var src = st.sites.find(function (s) { return s.id === target })
      attempt(S, target === st.right, st.code, target)
      if (target === st.right) advance(S)
      else { S.feedback = { text: src.why, tone: 'warn' }; S.act = { list: [{ at: target, ok: false, fx: 'shake', text: src.why }], i: 0 } }
      return
    }
    if (st.mode === 'predict') {
      S.guess = target
      S.act = { list: run(v, st, v.tried, {}), i: 0 }
      S.stage = 'running'
      return
    }
    var m = st.moments[S.moment]
    var right = m.ok.indexOf(target) >= 0
    attempt(S, right, st.code, 'an' + (S.moment + 1) + ':' + target)
    if (!right) {
      S.act = { list: [{ at: target, ok: false, fx: m.fx, text: m.why[target], why: m.why[target] }], i: 0 }
      S.stage = 'failed'
      S.feedback = { text: m.why[target], tone: 'warn' }
      return
    }
    var act = { list: [{ at: target, ok: true, text: m.done }], i: 0 }
    S.moment++
    if (S.moment < st.moments.length) { S.act = act; S.feedback = { text: m.done, tone: 'ok' } }
    else { advance(S); if (S.stage === 'done') S.act = act }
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
    run: run,
    runPlan: runPlan,
    runTell: runTell,
    listOf: listOf,
    breaksAt: breaksAt,
    sitesOf: sitesOf,
    init: function (seed) {
      var S = { seed: seed, start: (seed >>> 0) % 3, li: 0, ti: 0, si: 0, attempt: 0, unlocked: 0, served: 0, errors: {}, completed: {}, mastered: {}, stars: [], done: false, events: [] }
      startLevel(S, 0)
      S.events = []
      return S
    },
    actions: function (S) {
      var acts = []
      var add = function (id, type) { acts.push({ id: id, type: type || id.split('-')[0] }) }
      if (S.done) return acts
      if (S.stage === 'story') add('watch')
      else if (S.stage === 'replay' || S.stage === 'flying' || S.stage === 'running') add(S.stage !== 'flying' && S.act && S.act.i + 1 < S.act.list.length ? 'next' : 'land')
      else if (S.stage === 'failed') add('fix')
      else if (S.stage === 'done') add('proceed')
      else stepActions(S, add)
      acts.push({ id: 'reread', type: 'idle', idle: true })
      return acts
    },
    apply: function (S, a) {
      S.events = []
      var id = a.id
      if (id === 'reread') { S.reread = (S.reread || 0) + 1; S.feedback = { key: 'fb.reread', tone: 'info' }; return }
      if (id === 'watch') {
        if (!S.begun) {
          S.begun = true
          if (S.li === 0) emit(S, 'level_started', { levelId: level(S).id, phase: level(S).phase })
        }
        S.feedback = null
        var seen = triedRun(variant(S))
        S.act = seen.length ? { list: seen, i: 0 } : null
        S.stage = seen.length || variant(S).steps[0].mode === 'route' ? 'replay' : 'step'
        return
      }
      if (id === 'next' && S.stage !== 'step') { S.act.i++; return }
      if (id === 'land' && S.stage === 'replay') { S.stage = 'step'; S.act = null; S.feedback = null; return }
      if (id === 'fix') { if (step(S).mode === 'tell') S.plan = []; S.stage = 'step'; S.act = null; S.heading = 0; S.feedback = null; return }
      if (id === 'proceed') { proceed(S); return }
      var st = step(S)
      var v = variant(S)
      if (st.mode === 'stop' && (id === 'next' || id === 'stop')) {
        var rule = crosses(v, st, S.heading)
        var at = v.tried[S.heading]
        if (id === 'stop') {
          attempt(S, !!rule, st.code, 'dur:' + at)
          if (rule) advance(S)
          else S.feedback = { text: 'Metin buraya gitmeyi yasaklamıyor; burada durma.', tone: 'warn' }
        }
        else if (rule) {
          attempt(S, false, st.code, 'devam:' + at)
          var seen2 = broken(v, rule, at)
          S.act = { list: [seen2], i: 0 }
          S.stage = 'failed'
          S.feedback = { text: seen2.why, tone: 'warn' }
        }
        else { S.heading++; S.feedback = { text: done(v, at), tone: 'ok' } }
        return
      }
      if (id === 'land' && S.stage === 'running') {
        if (st.mode === 'duel') {
          S.ran[S.duel] = true
          S.stage = 'step'; S.act = null; S.feedback = null
          return
        }
        var why = st.mode === 'tell' ? (S.act.list[S.act.list.length - 1].why || null)
          : st.mode === 'predict' ? (S.guess === breaksAt(v, st) ? null : 'Tahminin tutmadı. Plan “' + nameOf(v, breaksAt(v, st)).toLocaleLowerCase('tr') + '” adımında bozuldu.')
            : violation(v, st, listOf(v, st, S.plan), S.assign)
        // Kartta, dünyada görülen sonucun nedeni yazar.
        var seenBad = S.act.list.find(function (e) { return !e.ok })
        if (why && st.mode !== 'predict' && seenBad && seenBad.why) why = seenBad.why
        var said = st.mode === 'who' || st.mode === 'swap' || st.mode === 'move' ? v.sites.map(function (s) { return s.id + ':' + S.assign[s.id] }).join(',') : st.mode === 'predict' ? S.guess : S.plan.join('>')
        attempt(S, !why, st.code, said)
        if (why) { S.stage = 'failed'; S.feedback = { text: why, tone: 'warn' } }
        else { S.flown = []; var last = S.act; advance(S); if (S.stage === 'done') S.act = last }
        return
      }
      if (id === 'land') {
        var result = simulate(v, S.plan)
        attempt(S, !result.error, result.error, S.plan.join('>'))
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
      if (id.indexOf('run-') === 0) {
        S.duel = Number(id.slice(4))
        S.feedback = null
        S.act = { list: runPlan(v, st.plans[S.duel]), i: 0 }
        S.stage = 'running'
        return
      }
      if (id.indexOf('take-') === 0) {
        var pick = Number(id.slice(5))
        attempt(S, pick === st.right, st.code, 'plan' + (pick + 1))
        if (pick === st.right) advance(S)
        else S.feedback = { text: st.plans[pick].why, tone: 'warn' }
        return
      }
      if (id.indexOf('word-') === 0) {
        S.plan.push(st.words[Number(id.slice(5))])
        S.feedback = null
        if (S.plan.length === st.lines.length) { S.act = { list: runTell(v, st, S.plan), i: 0 }; S.stage = 'running' }
        return
      }
      if (id === 'clear') { resetStep(S); S.feedback = null; return }
      if (id === 'undo') { S.plan.pop(); S.feedback = null; return }
      if (id.indexOf('bee-') === 0) { S.assign[S.job] = id.slice(4); S.job = null; S.feedback = null; return }
      if (id.indexOf('site-') === 0) {
        var target = id.slice(5)
        if (st.mode === 'moments' || st.mode === 'look' || st.mode === 'predict') { tapNow(S, st, v, target); return }
        S.feedback = null
        S.act = null
        var i = S.plan.indexOf(target)
        if (st.mode === 'who') S.job = target
        else if (st.mode === 'move') {
          if (st.things.indexOf(target) >= 0) S.job = target
          else { S.assign[S.job] = target; S.job = null }
        }
        else if (st.mode === 'count') S.plan.push(target)
        else if (st.mode === 'swap') {
          if (!S.job) S.job = target
          else if (S.job === target) S.job = null
          else { var t = S.assign[S.job]; S.assign[S.job] = S.assign[target]; S.assign[target] = t; S.job = null }
        }
        else if (st.mode === 'route') S.plan.push(target)
        else if (st.mode === 'front') { S.plan.splice(i, 1); S.plan.unshift(target) }
        else if (st.mode === 'cut') S.plan = v.tried.slice(0, v.tried.indexOf(target) + 1)
        else if (st.mode === 'fill') S.plan = [target]
        else if (st.mode === 'edit') {
          var group = site(v, target).group
          S.plan = S.plan.map(function (x) { return site(v, x).group === group ? target : x })
        }
        else if (st.mode === 'try' && S.tested.indexOf(target) < 0) {
          S.tested.push(target)
          var shown = st.tests[target]
          S.act = { list: [{ at: target, ok: shown.fx === 'done', fx: shown.fx, text: shown.text }], i: 0 }
          S.feedback = { text: shown.text, tone: shown.fx === 'done' ? 'ok' : 'warn' }
        }
        else if (i >= 0) S.plan.splice(i, 1)
        else S.plan.push(target)
        return
      }
      if (id === 'check') {
        S.feedback = null
        if (st.mode === 'route') { S.stage = 'flying'; return }
        S.act = { list: run(v, st, S.plan, S.assign), i: 0 }
        S.stage = 'running'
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
      if (['site', 'bee', 'check', 'stop', 'word', 'take'].indexOf(kind) < 0) return []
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
