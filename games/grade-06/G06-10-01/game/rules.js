// Spor Hakemi (G06-10-01) — saf kurallar. DOM yok; görünüm yalnız durumu okur.
// Bölüm 1 "Açılış maçı": T1 saha turu, T2 yan sahadan gelen top, T3 iki pozisyon (çelme / temiz top alma), T4 bilek burkulması.
(function () {
  'use strict';
  const LID = 'G06-10-01-L01';
  const TASKS = ['T1', 'T2', 'T3', 'T4'];
  // T1: sahadaki altı şey. need: move (kenara al), fix (kurula / sabitle), keep (yerinde kalsın).
  const ITEMS = [
    { id: 'su', need: 'fix' }, { id: 'canta', need: 'move' }, { id: 'eskitop', need: 'move' },
    { id: 'kale', need: 'fix' }, { id: 'huni', need: 'keep' }, { id: 'bank', need: 'keep' },
  ];
  const VERBS = ['move', 'fix', 'keep'];
  const VIEWS = ['v1', 'v2', 'v3'];
  const LAST = 11; // klipteki son an
  // T4: doğru iş ve ön koşulları. Öteki düğmeler yanlış uygulamalardır.
  const CARE = { whistle: [], space: ['whistle'], ask: ['whistle'], teacher: ['whistle'], cold: ['ask'], wrap: ['cold'], raise: ['wrap'] };
  const HARM = { lift: 'E_HAREKET', rub: 'E_SICAK', hot: 'E_SICAK', ice: 'E_DOGRUDAN_BUZ', play: 'E_YALNIZ' };
  const AID = ['whistle', 'space', 'ask', 'lift', 'teacher', 'cold', 'hot', 'rub', 'ice', 'wrap', 'raise', 'play'];
  const CODES = ['E_RISK_KALDI', 'E_GEREKSIZ_KALDIRMA', 'E_ONLEM_TURU', 'E_GEREKSIZ_DURDURMA', 'E_ERKEN', 'E_GEC', 'E_GORMEDI',
    'E_GORUS', 'E_FAUL_KACTI', 'E_FAUL_YOK', 'E_YON', 'E_SIRA', 'E_HAREKET', 'E_SICAK', 'E_DOGRUDAN_BUZ', 'E_YALNIZ'];

  const shuffle = (arr, tools) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = tools.int(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  function init(seed, tools) {
    // Taşınabilen üç eşya her maçta yer değiştirir; kale, huni ve bank yerindedir, saha yalnız aynalanabilir.
    const slots = shuffle([0, 1, 2], tools);
    const place = { su: slots[0], canta: slots[1], eskitop: slots[2] };
    const flip = tools.pick([-1, 1]);
    const foulFirst = tools.chance(0.5);
    const clips = [foulFirst, !foulFirst].map((foul) => {
      const views = shuffle(['near', 'blocked', 'far'], tools);
      return { foul, team: tools.pick(['kirmizi', 'mavi']), views: { v1: views[0], v2: views[1], v3: views[2] }, side: tools.pick([-1, 1]) };
    });
    return {
      v: 1, ti: 0, step: 'intro', place, flip, verbOrder: shuffle(VERBS, tools), sel: null, resolved: [],
      ball: { enter: 6 + tools.int(0, 1), side: tools.pick([-1, 1]) }, clips, ci: 0, view: null, moment: 0, call: null,
      aid: [], aidOrder: shuffle(AID.filter((a) => a !== 'whistle'), tools),
      hint: 0, tries: 0, dirty: false, records: [], msg: { key: 'intro.ready' }, done: false, events: [],
    };
  }

  const tid = (s) => TASKS[s.ti];
  const event = (s, type, payload) => s.events.push({ type, payload: { levelId: LID, ...payload } });
  const stepId = (s) => (tid(s) === 'T1' ? s.sel || 'duduk' : tid(s) === 'T2' ? 'top' : tid(s) === 'T3' ? `poz${s.ci + 1}` : `bakim${s.aid.length + 1}`);
  function attempt(s, code, response) {
    if (code) { s.dirty = true; s.tries += 1; }
    event(s, 'attempt', { taskId: tid(s), stepId: stepId(s), correct: !code, errorCode: code || null, hintLevel: s.hint, response: String(response) });
  }
  function finishTask(s) {
    s.records.push({ id: tid(s), clean: !s.dirty && s.hint === 0, tries: s.tries });
    s.step = 'result';
  }

  const inWindow = (s, m) => (tid(s) === 'T2' ? m >= s.ball.enter && m <= s.ball.enter + 2 : m >= 6 && m <= 9);
  function judgeBall(s, m) {
    const e = s.ball.enter;
    if (m === null) return 'E_GORMEDI';
    if (m < 5) return 'E_GEREKSIZ_DURDURMA';
    if (m < e) return 'E_ERKEN';
    return m <= e + 2 ? null : 'E_GEC';
  }
  // Pozisyon kararı: call = 'devam' | 'kirmizi' | 'mavi' (serbest vuruşu alan takım). clip.team = topu süren takım.
  function judgeCall(s) {
    const c = s.clips[s.ci], whistled = s.call !== null;
    if (c.views[s.view] !== 'near') return 'E_GORUS';
    if (!c.foul) return s.choice === 'devam' && !whistled ? null : 'E_FAUL_YOK';
    if (!whistled || s.choice === 'devam') return 'E_FAUL_KACTI';
    if (s.call < 6) return 'E_ERKEN';
    if (s.call > 9) return 'E_GEC';
    return s.choice === c.team ? null : 'E_YON';
  }

  function aidNext(s) { return Object.keys(CARE).filter((a) => !s.aid.includes(a) && CARE[a].every((p) => s.aid.includes(p))); }

  function actions(s) {
    let ids = [];
    if (s.done) return [];
    if (s.step === 'intro') ids = ['start'];
    else if (s.step === 'result') ids = ['next'];
    else if (s.step === 'explain') ids = ['retry'];
    else if (s.step === 'walk') ids = ITEMS.filter((i) => !s.resolved.includes(i.id)).map((i) => `go-${i.id}`);
    else if (s.step === 'judge') ids = [...s.verbOrder.map((v) => `do-${v}`), ...ITEMS.filter((i) => !s.resolved.includes(i.id) && i.id !== s.sel).map((i) => `go-${i.id}`)];
    else if (s.step === 'kickoff') ids = ['whistle'];
    else if (s.step === 'spot') ids = VIEWS.map((v) => `view-${v}`);
    else if (s.step === 'clip') {
      ids = [...(s.moment < LAST ? ['tick'] : []), 'whistle', ...(s.moment > 0 ? ['rewind'] : [])];
      if (s.moment === LAST && tid(s) === 'T2') ids.push('letgo');
      if (s.moment === LAST && tid(s) === 'T3') ids.push('sig-devam');
      if (tid(s) === 'T3') ids.push('move');
    } else if (s.step === 'signal') ids = ['sig-kirmizi', 'sig-mavi', 'sig-devam'];
    else if (s.step === 'care') ids = ['whistle', ...s.aidOrder.filter((a) => !s.aid.includes(a))].filter((a) => !s.aid.includes(a)).map((a) => `aid-${a}`);
    if (['walk', 'judge', 'spot', 'clip', 'signal', 'care'].includes(s.step) && s.hint < 2) ids.push('hint');
    // 'listen' boşta eylemidir: durumu değiştirmez, yönergeyi sesli okur.
    return [...ids.map((id) => ({ id, type: id.split('-')[0] })), { id: 'listen', idle: true }];
  }

  function startTask(s) {
    s.hint = 0; s.tries = 0; s.dirty = false; s.moment = 0; s.call = null; s.choice = null; s.view = null;
    const t = tid(s);
    s.step = t === 'T1' ? 'walk' : t === 'T3' ? 'spot' : t === 'T4' ? 'care' : 'clip';
    s.msg = { key: t === 'T3' ? 'T3.spot' : `${t}.start` };
  }
  function explain(s, code, response, key) { attempt(s, code, response); s.step = 'explain'; s.msg = { key: key || `err.${code}`, code }; }

  function apply(s, a) {
    s.events = [];
    const id = a.id, t = tid(s);
    if (id === 'listen') return;
    if (id === 'hint') { s.hint += 1; event(s, 'hint_used', { taskId: t, hintLevel: s.hint }); s.msg = { key: `hint.${t}.${s.hint}` }; return; }
    if (id === 'start') { event(s, 'level_started', { phase: 'guided' }); startTask(s); return; }
    if (id === 'next') {
      if (s.ti + 1 >= TASKS.length) {
        s.done = true; s.msg = { key: 'end.text' };
        const clean = s.records.filter((r) => r.clean).length;
        event(s, 'level_completed', { phase: 'guided', tasksTotal: TASKS.length, tasksCorrect: s.records.length, tasksIndependentCorrect: clean });
        return;
      }
      s.ti += 1; startTask(s); return;
    }
    if (id === 'retry') {
      s.moment = 0; s.call = null; s.choice = null;
      if (t === 'T1') { s.step = s.sel ? 'judge' : 'walk'; s.msg = { key: `T1.item.${s.sel}` }; }
      else if (t === 'T3') { s.step = 'spot'; s.view = null; s.msg = { key: 'T3.again' }; }
      else { s.step = 'clip'; s.msg = { key: `${t}.start` }; }
      return;
    }
    if (id.startsWith('go-')) { s.sel = id.slice(3); s.step = 'judge'; s.hint = Math.min(s.hint, 2); s.msg = { key: `T1.item.${s.sel}` }; return; }
    if (id.startsWith('do-')) {
      const verb = id.slice(3), item = ITEMS.find((i) => i.id === s.sel);
      if (verb === item.need) {
        attempt(s, null, `${item.id}:${verb}`); s.resolved.push(item.id); s.msg = { key: `ok.T1.${item.id}` }; s.sel = null;
        s.step = s.resolved.length === ITEMS.length ? 'kickoff' : 'walk';
        return;
      }
      const code = item.need === 'keep' ? 'E_GEREKSIZ_KALDIRMA' : verb === 'keep' ? 'E_RISK_KALDI' : 'E_ONLEM_TURU';
      explain(s, code, `${item.id}:${verb}`, `no.T1.${item.id}`);
      return;
    }
    if (id.startsWith('view-')) { s.view = id.slice(5); s.step = 'clip'; s.moment = 0; s.msg = { key: 'T3.watch' }; return; }
    if (id === 'move') { s.step = 'spot'; s.view = null; s.moment = 0; s.msg = { key: 'T3.spot' }; return; }
    if (id === 'tick') { s.moment = Math.min(LAST, s.moment + 1); if (s.moment === LAST) s.msg = { key: `${t}.end` }; return; }
    if (id === 'rewind') { s.moment = 0; s.msg = { key: t === 'T3' ? 'T3.watch' : `${t}.start` }; return; }
    if (id === 'whistle') {
      if (s.step === 'kickoff') { attempt(s, null, 'basla'); s.msg = { key: 'ok.T1.duduk' }; finishTask(s); return; }
      if (t === 'T2') {
        const code = judgeBall(s, s.moment);
        if (code) { explain(s, code, `an${s.moment}`); return; }
        attempt(s, null, `an${s.moment}`); s.call = s.moment; s.msg = { key: 'ok.T2' }; finishTask(s); return;
      }
      s.call = s.moment; s.step = 'signal'; s.msg = { key: 'T3.signal' }; return;
    }
    if (id === 'letgo') { explain(s, 'E_GORMEDI', 'duduk-yok'); return; }
    if (id.startsWith('sig-')) {
      s.choice = id.slice(4);
      const code = judgeCall(s), c = s.clips[s.ci], resp = `${s.view}:${s.call === null ? '-' : s.call}:${s.choice}`;
      if (code) { explain(s, code, resp); return; }
      attempt(s, null, resp);
      s.msg = { key: c.foul ? 'ok.T3.faul' : 'ok.T3.temiz' };
      if (s.ci === 0) { s.step = 'result'; s.half = true; }
      else finishTask(s);
      return;
    }
    if (id.startsWith('aid-')) {
      const k = id.slice(4);
      if (CARE[k] && CARE[k].every((p) => s.aid.includes(p))) {
        attempt(s, null, k); s.aid.push(k); s.msg = { key: `ok.T4.${k}` };
        if (s.aid.length === Object.keys(CARE).length) finishTask(s);
        return;
      }
      const code = CARE[k] ? 'E_SIRA' : HARM[k];
      attempt(s, code, k); s.msg = { key: CARE[k] ? `no.T4.${k}` : `err.${code}.${k}`, code };
    }
  }
  // İlk pozisyondan sonra "next" ikinci pozisyona geçer, görevi değiştirmez.
  function applyWrap(s, a) {
    if (a.id === 'next' && s.half) {
      s.events = []; s.half = false; s.ci = 1; s.step = 'spot'; s.view = null; s.call = null; s.choice = null; s.moment = 0; s.hint = 0; s.msg = { key: 'T3.second' };
      return;
    }
    apply(s, a);
  }

  function goodActions(s) { return new Set(goodList(s)); }
  function goodList(s) {
    const t = tid(s);
    if (s.done) return [];
    if (s.step === 'intro') return ['start'];
    if (s.step === 'result') return ['next'];
    if (s.step === 'explain') return ['retry'];
    if (s.step === 'walk') return ITEMS.filter((i) => !s.resolved.includes(i.id)).map((i) => `go-${i.id}`);
    if (s.step === 'judge') return [`do-${ITEMS.find((i) => i.id === s.sel).need}`];
    if (s.step === 'kickoff') return ['whistle'];
    if (s.step === 'spot') { const c = s.clips[s.ci]; return VIEWS.filter((v) => c.views[v] === 'near').map((v) => `view-${v}`); }
    if (s.step === 'clip') {
      if (t === 'T2') return s.moment < s.ball.enter ? ['tick'] : ['whistle'];
      const c = s.clips[s.ci];
      if (c.views[s.view] !== 'near') return ['move'];
      if (c.foul) return s.moment < 7 ? ['tick'] : ['whistle'];
      return s.moment < LAST ? ['tick'] : ['sig-devam'];
    }
    if (s.step === 'signal') { const c = s.clips[s.ci]; return [`sig-${c.foul ? c.team : 'devam'}`]; }
    return aidNext(s).map((a) => `aid-${a}`);
  }
  function solve(state) {
    const s = JSON.parse(JSON.stringify(state)), out = [];
    while (!s.done && out.length < 400) { const id = goodList(s)[0]; out.push(id); applyWrap(s, { id }); }
    return out;
  }
  // K kuralları: design/knowledge.json
  const RULE = { T1: 'K1', T2: 'K2', T3: 'K3', T4: 'K4' };
  function tags(s, a) {
    if (!/^(do-|sig-|aid-|letgo|whistle)/.test(a.id) || s.step === 'clip' && tid(s) === 'T3' && a.id === 'whistle') return [];
    const probe = JSON.parse(JSON.stringify(s));
    applyWrap(probe, a);
    const at = probe.events.find((e) => e.type === 'attempt');
    return at ? [`${RULE[tid(s)]}:${at.payload.correct ? 'follow' : 'violate'}`] : [];
  }

  const ERROR_TO_LEVEL = {}; CODES.forEach((c) => { ERROR_TO_LEVEL[c] = LID; });
  window.GAME_RULES = {
    LEVELS: [{ id: LID, phase: 'guided' }], ERROR_TO_LEVEL, CODES, TASKS, ITEMS, VERBS, VIEWS, LAST, CARE, HARM, AID,
    init, actions, apply: applyWrap, goodActions, solve, tags, inWindow, aidNext,
    task: (s) => TASKS[s.ti],
    status: (s) => (s.done ? 'won' : 'playing'),
    progress: (s) => (s.done ? 1 : (s.ti + (s.step === 'result' && !s.half ? 0.9 : s.ti === 2 ? s.ci * 0.45 : 0)) / TASKS.length),
    phase: () => LID,
  };
})();
