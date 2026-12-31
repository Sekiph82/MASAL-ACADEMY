// Spor Hakemi (G06-10-01) — saf kurallar. DOM yok; görünüm yalnız durumu okur.
// L01 "Maçtan önce": T1 saha turu, T2 yan sahadan gelen cisim. L02 "Pozisyonlar": T3. L03 "İlk yardım": T4.
// Yardımsız ve hatasız bitmeyen görev, yeni senaryoyla art arda yinelenir; atlama yoktur.
(function () {
  'use strict';
  const GEN = window.HAKEM_TASKS;
  const DEF = Object.fromEntries(GEN.map((d) => [d.id, d]));
  const LIDS = [1, 2, 3, 4, 5, 6, 7].map((n) => `G06-10-01-L0${n}`);
  const TASKS = ['T1', 'T2', 'T3', 'T4', ...GEN.map((d) => d.id)];
  const LEVEL_OF = { T1: 0, T2: 0, T3: 1, T4: 2, ...Object.fromEntries(GEN.map((d) => [d.id, d.level])) };
  // Yardım aşaması: rehberli → kısmi → bağımsız → yeni durum (aktarım).
  const PHASE = LIDS.map((_, i) => ['guided', 'guided', 'guided', 'partial', 'independent', 'independent', 'transfer'][i]);
  // T1 havuzu. need: move (kenara al), fix (kurula / kapat / sabitle), keep (yerinde kalsın).
  const NEED = { su: 'fix', kale: 'fix', cukur: 'fix', canta: 'move', eskitop: 'move', ip: 'move', matara: 'move', huni: 'keep', bank: 'keep', bayrak: 'keep' };
  const ITEMS = Object.keys(NEED).map((id) => ({ id, need: NEED[id] }));
  const PAIRS = {
    move: [['canta', 'eskitop'], ['ip', 'matara'], ['canta', 'ip'], ['eskitop', 'matara']],
    fix: [['su', 'kale'], ['cukur', 'su'], ['kale', 'cukur']],
    keep: [['huni', 'bank'], ['bayrak', 'bank'], ['huni', 'bayrak']],
  };
  const VERBS = ['move', 'fix', 'keep'];
  const VIEWS = ['v1', 'v2', 'v3'];
  const LAST = 11; // klipteki son an
  const PERMS = [['near', 'blocked', 'far'], ['far', 'near', 'blocked'], ['blocked', 'far', 'near'], ['near', 'far', 'blocked'], ['blocked', 'near', 'far'], ['far', 'blocked', 'near']];
  // T4: dünyadaki nesne → o nesneden yapılabilecek 3-4 şey.
  const OBJECTS = { ref: ['whistle', 'play', 'stand'], friends: ['space', 'lift', 'leave'], hurt: ['ask', 'rub', 'press'], teacher: ['teacher', 'hide', 'later'], bag: ['cold', 'ice', 'wrap', 'hot'], foot: ['raise', 'pull', 'walk'] };
  // Doğru işler ve ön koşulları. Soğuk, sarma ve yükseltme kaynaklarda farklı sırayla verildiği için birbirine bağlı değildir.
  const CARE = { whistle: [], space: ['whistle'], ask: ['whistle'], teacher: ['whistle'], cold: ['ask'], wrap: ['ask'], raise: ['ask'] };
  const HARM = { play: 'E_YALNIZ', stand: 'E_HAREKET', lift: 'E_HAREKET', leave: 'E_YALNIZ', rub: 'E_SICAK', press: 'E_HAREKET', hide: 'E_YALNIZ', later: 'E_YALNIZ', ice: 'E_DOGRUDAN_BUZ', hot: 'E_SICAK', pull: 'E_HAREKET', walk: 'E_HAREKET' };
  const AID = Object.values(OBJECTS).flat();
  const CODES = ['E_RISK_KALDI', 'E_GEREKSIZ_KALDIRMA', 'E_ONLEM_TURU', 'E_GEREKSIZ_DURDURMA', 'E_ERKEN', 'E_GEC', 'E_GORMEDI',
    'E_GORUS', 'E_FAUL_KACTI', 'E_FAUL_YOK', 'E_YON', 'E_SIRA', 'E_HAREKET', 'E_SICAK', 'E_DOGRUDAN_BUZ', 'E_YALNIZ',
    'E_HAVA', 'E_ISINMA', 'E_EKIPMAN', 'E_KIRLI', 'E_SINIR', 'E_MOLA', 'E_SINIR_KISI'];
  const LEVEL_CODES = [CODES.slice(0, 7), ['E_ERKEN', 'E_GEC', 'E_GORUS', 'E_FAUL_KACTI', 'E_FAUL_YOK', 'E_YON'], CODES.slice(11, 16),
    ...[3, 4, 5, 6].map((l) => [...new Set(GEN.filter((d) => d.level === l).flatMap((d) => d.codes))])];
  const rotate = (arr, n) => arr.map((_, i) => arr[(i + n) % arr.length]);

  // Aynı görevin her yeni turu (round) başka eşya, yer, an ve yön getirir.
  function scenario(base, ti, round) {
    const v = base + round, side = (n) => (n % 2 ? 1 : -1);
    if (ti >= 4) return GEN[ti - 4].make(v);
    if (ti === 0) {
      const items = [...PAIRS.move[v % 4], ...PAIRS.fix[v % 3], ...PAIRS.keep[v % 3]];
      const place = {};
      items.filter((id) => NEED[id] !== 'keep' && id !== 'kale').forEach((id, i) => { place[id] = (v + i * 2) % 6; });
      return { items: rotate(items, v % 6), place, flip: side(v), verbs: rotate(VERBS, v % 3) };
    }
    if (ti === 1) return { object: v % 2 ? 'frizbi' : 'top', runner: ['mert', 'sude', 'ali'][v % 3], enter: 6 + (Math.floor(v / 2) % 2), side: side(v + Math.floor(v / 2)) };
    if (ti === 2) {
      const clips = [v % 2 === 0, v % 2 !== 0].map((foul, i) => {
        const p = PERMS[(v + i * 2) % 6];
        return { foul, team: (v + i + Math.floor(v / 2)) % 2 ? 'mavi' : 'kirmizi', views: { v1: p[0], v2: p[1], v3: p[2] }, side: side(v + i), pair: (v + i) % 3 };
      });
      return { clips };
    }
    const order = {};
    Object.keys(OBJECTS).forEach((k, i) => { order[k] = rotate(OBJECTS[k], (v + i) % OBJECTS[k].length); });
    return { hurt: ['deniz', 'mert', 'ece'][v % 3], leg: v % 2 ? 'sol' : 'sağ', spot: v % 4, order };
  }

  function init(seed) {
    const base = Math.abs(Math.floor(seed)) % 997;
    return {
      v: 2, base, ti: 0, round: 0, step: 'intro', sc: scenario(base, 0, 0), sel: null, resolved: [], ci: 0, view: null, moment: 0, call: null, choice: null,
      aid: [], focus: null, si: 0, did: [], marks: [], seen: [], placed: {}, held: null, spot: null, hint: 0, helped: false, tries: 0, dirty: false, records: [], msg: { key: 'intro.ready' }, done: false, events: [],
    };
  }

  const tid = (s) => TASKS[s.ti];
  const lid = (s) => LIDS[LEVEL_OF[tid(s)]];
  const gen = (s) => DEF[tid(s)];
  const stepOf = (s) => s.sc.steps[s.si];
  const event = (s, type, payload) => s.events.push({ type, payload: { levelId: lid(s), ...payload } });
  const stepId = (s) => (gen(s) ? `adim${s.si + 1}-${s.did.length + Object.keys(s.placed).length + 1}` : tid(s) === 'T1' ? s.sel || 'duduk' : tid(s) === 'T2' ? 'cisim' : tid(s) === 'T3' ? `poz${s.ci + 1}` : `bakim${s.aid.length + 1}`);
  function attempt(s, code, response) {
    if (code) { s.dirty = true; s.tries += 1; }
    event(s, 'attempt', { taskId: tid(s), stepId: stepId(s), correct: !code, errorCode: code || null, hintLevel: s.hint, response: String(response) });
  }
  // Görev biter; yardımsız ve hatasızsa sonraki, değilse aynısının yeni bir senaryosu gelir.
  function finishTask(s) { s.step = 'result'; s.ok = !s.dirty && !s.helped; }

  function judgeBall(s, m) {
    const e = s.sc.enter;
    if (m === null) return 'E_GORMEDI';
    if (m < 5) return 'E_GEREKSIZ_DURDURMA';
    if (m < e) return 'E_ERKEN';
    return m <= e + 2 ? null : 'E_GEC';
  }
  // Pozisyon kararı: choice = 'devam' | 'kirmizi' | 'mavi' (serbest vuruşu alan takım). clip.team = topu süren takım.
  function judgeCall(s) {
    const c = s.sc.clips[s.ci], whistled = s.call !== null;
    if (c.views[s.view] !== 'near') return 'E_GORUS';
    if (!c.foul) return s.choice === 'devam' && !whistled ? null : 'E_FAUL_YOK';
    if (!whistled || s.choice === 'devam') return 'E_FAUL_KACTI';
    if (s.call < 6) return 'E_ERKEN';
    if (s.call > 9) return 'E_GEC';
    return s.choice === c.team ? null : 'E_YON';
  }

  function aidNext(s) { return Object.keys(CARE).filter((a) => !s.aid.includes(a) && CARE[a].every((p) => s.aid.includes(p))); }
  const objectOf = (a) => Object.keys(OBJECTS).find((k) => OBJECTS[k].includes(a));
  const hintMax = (s) => {
    const phase = PHASE[LEVEL_OF[tid(s)]];
    return phase === 'guided' ? (s.round ? 1 : 2) : phase === 'partial' ? (s.round ? 0 : 1) : 0;
  };

  // ——— T05–T20 ortak adım motoru ———
  function genIds(s) {
    const q = stepOf(s), pick = (ids) => ids.map((i) => `pick-${i}`);
    if (q.type === 'menu') {
      const open = Object.keys(q.choices).filter((k) => q.choices[k].some((c) => !s.did.includes(c)));
      const out = pick(open.filter((k) => k !== s.focus));
      if (s.focus) out.push(...q.choices[s.focus].filter((c) => !s.did.includes(c)).map((c) => `opt-${c}`));
      return out;
    }
    if (q.type === 'order') return pick([...q.phases.flat(), ...Object.keys(q.bad)].filter((i) => !s.did.includes(i)));
    if (q.type === 'mark') return [...pick(q.targets), 'done'];
    if (q.type === 'pair') {
      const free = q.sources.filter((i) => !(q.once && Object.values(s.placed).includes(i)) && i !== s.held);
      return [...pick(free), ...(s.held ? pick(q.targets.filter((i) => !s.placed[i])) : [])];
    }
    if (q.type === 'pick' || q.type === 'spot') return pick(q.targets);
    const out = [...(s.moment < LAST ? ['tick'] : []), ...(s.moment > 0 ? ['rewind'] : []), ...pick(q.targets)];
    if (q.whistle) out.push('whistle');
    if (s.moment === LAST) out.push('letgo');
    return out;
  }
  const needOpen = (q, s) => q.need.filter((n) => !n.any.some((c) => s.did.includes(c)));
  const met = (n, s) => !n.after || n.after.every((c) => s.did.includes(c));
  function genStepDone(s) {
    s.focus = null; s.held = null;
    if (s.si + 1 >= s.sc.steps.length) { finishTask(s); return; }
    s.si += 1; s.moment = 0; s.msg = { key: `${tid(s)}.step${s.si + 1}` };
  }
  // Yanlış: açıklanır, görev temiz sayılmaz; çocuk aynı adımda yeniden karar verir.
  function genWrong(s, code, response, key) { attempt(s, code, response); s.msg = { key, code }; s.bad = { id: response, n: (s.bad?.n || 0) + 1 }; }
  function genApply(s, id) {
    const q = stepOf(s), t = tid(s), x = id.startsWith('pick-') ? id.slice(5) : null;
    if (id === 'tick') { s.moment = Math.min(LAST, s.moment + 1); if (s.moment === LAST) s.msg = { key: 'clip.end' }; return; }
    if (id === 'rewind') { s.moment = 0; s.msg = { key: s.si ? `${t}.step${s.si + 1}` : `${t}.start` }; return; }
    if (q.type === 'menu') {
      if (x) {
        s.focus = x;
        const th = s.sc.things.find((o) => o.id === x);
        if (!s.seen.includes(x)) s.seen.push(x);
        s.msg = { key: q.probes && th?.probe ? th.probe : `ask.${x === 'ref' || x === 'teacher' || x === 'bag' || x === 'friends' ? x : 'thing'}` };
        return;
      }
      const c = id.slice(4), need = q.need.find((n) => n.any.includes(c));
      if (need && met(need, s)) {
        attempt(s, null, c); s.did.push(c); s.focus = null; s.msg = { key: `ok.${c.split('.').pop()}` };
        if (!needOpen(q, s).length) genStepDone(s);
        return;
      }
      if (need) genWrong(s, need.code || 'E_SIRA', c, `early.${c.split('.').pop()}`);
      else genWrong(s, q.bad[c], c, `no.${c.split('.').pop()}`);
      return;
    }
    if (q.type === 'order') {
      const open = q.phases.find((p) => p.some((i) => !s.did.includes(i)));
      if (open.includes(x)) {
        attempt(s, null, x); s.did.push(x); s.msg = { key: `ok.${x}` };
        if (q.phases.flat().every((i) => s.did.includes(i))) genStepDone(s);
      } else genWrong(s, q.bad[x] || q.code, x, q.bad[x] ? `no.${x}` : `early.${x}`);
      return;
    }
    if (q.type === 'mark') {
      if (x) {
        const i = s.marks.indexOf(x), th = s.sc.things.find((o) => o.id === x);
        // İlk dokunuş bakar (ne gördüğünü söyler), sonraki dokunuş işaretler ya da kaldırır.
        if (!s.seen.includes(x)) { s.seen.push(x); s.msg = { key: th.probe }; return; }
        if (i < 0) { s.marks.push(x); s.msg = { key: 'mark.on' }; } else { s.marks.splice(i, 1); s.msg = { key: 'mark.off' }; }
        return;
      }
      const miss = q.must.filter((i) => !s.marks.includes(i)), extra = s.marks.filter((i) => !q.must.includes(i) && !q.may.includes(i));
      if (miss.length) genWrong(s, q.miss, `eksik:${miss.join('+')}`, `${t}.miss`);
      else if (extra.length) genWrong(s, q.extra, `fazla:${extra.join('+')}`, `${t}.extra`);
      else { attempt(s, null, s.marks.join('+')); s.msg = { key: `${t}.marked` }; genStepDone(s); }
      return;
    }
    if (q.type === 'pair') {
      if (q.sources.includes(x)) { s.held = x; s.msg = { key: q.once ? 'pair.cone' : `held.${x}` }; return; }
      const src = s.held;
      if (q.accept[x].includes(src)) {
        attempt(s, null, `${src}>${x}`); s.placed[x] = src; s.held = null; s.msg = { key: q.once ? 'ok.cone' : `ok.${src}` };
        if (q.groups.every((g) => g.some((i) => s.placed[i]))) genStepDone(s);
      } else genWrong(s, q.code, `${src}>${x}`, `${t}.wrong`);
      return;
    }
    if (q.type === 'pick') {
      if (q.good.includes(x)) { attempt(s, null, x); s.picked = x; s.msg = { key: `${t}.picked` }; genStepDone(s); }
      else genWrong(s, q.code[x], x, `no.${x}`);
      return;
    }
    if (q.type === 'spot') {
      if (q.good.includes(x)) { attempt(s, null, x); s.spot = x; genStepDone(s); }
      else genWrong(s, q.code, x, `${t}.spotwrong`);
      return;
    }
    // clip: an yakalanır. Yanlış an ya da yanlış kişi açıklanır, klip başa döner.
    const fail = (code, key) => { genWrong(s, code, `an${s.moment}:${x || id}`, key); s.moment = 0; };
    if (id === 'letgo') { fail(q.miss, `${t}.miss`); return; }
    if (x && !q.good.includes(x)) { fail(q.wrong, `${t}.who`); return; }
    if (s.moment < q.from) { fail(q.early, `${t}.early`); return; }
    if (s.moment > q.to) { fail(q.late, `${t}.late`); return; }
    attempt(s, null, `an${s.moment}:${x || id}`); s.call = s.moment; s.msg = { key: `${t}.caught` }; genStepDone(s);
  }
  function genGood(s) {
    const q = stepOf(s);
    if (q.type === 'menu') {
      const n = needOpen(q, s).find((m) => met(m, s)), c = n.any[0], k = Object.keys(q.choices).find((key) => q.choices[key].includes(c));
      return [s.focus === k ? `opt-${c}` : `pick-${k}`];
    }
    if (q.type === 'order') return q.phases.find((p) => p.some((i) => !s.did.includes(i))).filter((i) => !s.did.includes(i)).map((i) => `pick-${i}`);
    if (q.type === 'mark') { const miss = q.must.find((i) => !s.marks.includes(i)), extra = s.marks.find((i) => !q.must.includes(i) && !q.may.includes(i)); return [miss ? `pick-${miss}` : extra ? `pick-${extra}` : 'done']; }
    if (q.type === 'pair') {
      const g = q.groups.find((list) => !list.some((i) => s.placed[i])), target = g[0];
      const src = q.accept[target].find((i) => !(q.once && Object.values(s.placed).includes(i)));
      return [s.held === src ? `pick-${target}` : `pick-${src}`];
    }
    if (q.type === 'pick' || q.type === 'spot') return q.good.map((i) => `pick-${i}`);
    if (s.moment < q.from) return ['tick'];
    return [q.good.length ? `pick-${q.good[0]}` : 'whistle'];
  }

  function actions(s) {
    let ids = [];
    if (s.done) return [];
    if (s.step === 'intro') ids = ['start'];
    else if (s.step === 'result') ids = ['next'];
    else if (s.step === 'explain') ids = ['retry'];
    else if (s.step === 'walk') ids = s.sc.items.filter((i) => !s.resolved.includes(i)).map((i) => `go-${i}`);
    else if (s.step === 'judge') ids = [...s.sc.verbs.map((v) => `do-${v}`), ...s.sc.items.filter((i) => !s.resolved.includes(i) && i !== s.sel).map((i) => `go-${i}`)];
    else if (s.step === 'kickoff') ids = ['whistle'];
    else if (s.step === 'spot') ids = VIEWS.map((v) => `view-${v}`);
    else if (s.step === 'clip') {
      ids = [...(s.moment < LAST ? ['tick'] : []), 'whistle', ...(s.moment > 0 ? ['rewind'] : [])];
      if (s.moment === LAST && tid(s) === 'T2') ids.push('letgo');
      if (s.moment === LAST && tid(s) === 'T3') ids.push('sig-devam');
      if (tid(s) === 'T3') ids.push('move');
    } else if (s.step === 'signal') ids = ['sig-kirmizi', 'sig-mavi', 'sig-devam'];
    else if (s.step === 'gen') ids = genIds(s);
    else if (s.step === 'care') {
      ids = Object.keys(OBJECTS).filter((k) => k !== s.focus).map((k) => `obj-${k}`);
      if (s.focus) ids.push(...s.sc.order[s.focus].filter((a) => !s.aid.includes(a)).map((a) => `aid-${a}`));
    }
    if (['walk', 'judge', 'spot', 'clip', 'signal', 'care', 'gen'].includes(s.step) && s.hint < hintMax(s)) ids.push('hint');
    // 'listen' boşta eylemidir: durumu değiştirmez, yönergeyi sesli okur.
    return [...ids.map((id) => ({ id, type: id.split('-')[0] })), { id: 'listen', idle: true }];
  }

  function startTask(s) {
    s.sc = scenario(s.base, s.ti, s.round);
    Object.assign(s, { si: 0, did: [], marks: [], seen: [], placed: {}, held: null, spot: null, picked: null, bad: null, hint: 0, helped: false, tries: 0, dirty: false, sel: null, resolved: [], ci: 0, half: false, moment: 0, call: null, choice: null, view: null, aid: [], focus: null });
    const t = tid(s);
    s.step = t === 'T1' ? 'walk' : t === 'T3' ? 'spot' : t === 'T4' ? 'care' : 'clip';
    if (DEF[t]) s.step = 'gen';
    s.msg = { key: t === 'T3' ? 'T3.spot' : s.sc.intro || `${t}.start` };
    if (s.round && !s.sc.intro) s.msg = { key: DEF[t] ? `again.${DEF[t].level}` : `again.${t}` };
  }
  function startLevel(s) { if (s.round === 0 && (s.ti === 0 || LEVEL_OF[tid(s)] !== LEVEL_OF[TASKS[s.ti - 1]])) event(s, 'level_started', { phase: PHASE[LEVEL_OF[tid(s)]] }); }
  function advance(s) {
    if (!s.ok) { s.round += 1; startTask(s); return; }
    s.records.push({ id: tid(s), clean: s.round === 0, rounds: s.round + 1 });
    const level = LEVEL_OF[tid(s)];
    if (s.ti + 1 >= TASKS.length || LEVEL_OF[TASKS[s.ti + 1]] !== level) {
      const mine = s.records.filter((r) => LEVEL_OF[r.id] === level);
      event(s, 'level_completed', { phase: PHASE[level], tasksTotal: mine.length, tasksCorrect: mine.length, tasksIndependentCorrect: mine.filter((r) => r.clean).length });
    }
    if (s.ti + 1 >= TASKS.length) { s.done = true; s.msg = { key: 'end.text' }; return; }
    s.ti += 1; s.round = 0; startTask(s); startLevel(s);
  }
  function explain(s, code, response, key) { attempt(s, code, response); s.step = 'explain'; s.msg = { key: key || `err.${code}`, code }; }

  function apply(s, a) {
    s.events = [];
    const id = a.id;
    if (id === 'listen') return;
    const t = tid(s);
    if (id === 'hint') { s.hint += 1; s.helped = true; event(s, 'hint_used', { taskId: t, hintLevel: s.hint }); s.msg = { key: `hint.${t}.${s.hint}` }; return; }
    if (id === 'start') { startLevel(s); startTask(s); return; }
    if (s.step === 'gen' && id !== 'next') { genApply(s, id); return; }
    if (id === 'next') {
      if (s.half) { s.half = false; s.ci = 1; s.step = 'spot'; s.view = null; s.call = null; s.choice = null; s.moment = 0; s.msg = { key: 'T3.second' }; return; }
      advance(s); return;
    }
    if (id === 'retry') {
      s.moment = 0; s.call = null; s.choice = null;
      if (t === 'T1') { s.step = 'judge'; s.msg = { key: `T1.item.${s.sel}` }; }
      else if (t === 'T3') { s.step = 'spot'; s.view = null; s.msg = { key: 'T3.again' }; }
      else { s.step = 'clip'; s.msg = { key: `${t}.start` }; }
      return;
    }
    if (id.startsWith('go-')) { s.sel = id.slice(3); s.step = 'judge'; s.msg = { key: `T1.item.${s.sel}` }; return; }
    if (id.startsWith('do-')) {
      const verb = id.slice(3), need = NEED[s.sel];
      if (verb === need) {
        attempt(s, null, `${s.sel}:${verb}`); s.resolved.push(s.sel); s.msg = { key: `ok.T1.${s.sel}` }; s.sel = null;
        s.step = s.resolved.length === s.sc.items.length ? 'kickoff' : 'walk';
        return;
      }
      explain(s, need === 'keep' ? 'E_GEREKSIZ_KALDIRMA' : verb === 'keep' ? 'E_RISK_KALDI' : 'E_ONLEM_TURU', `${s.sel}:${verb}`, `no.T1.${s.sel}`);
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
      const code = judgeCall(s), c = s.sc.clips[s.ci], resp = `${s.view}:${s.call === null ? '-' : s.call}:${s.choice}`;
      if (code) { explain(s, code, resp); return; }
      attempt(s, null, resp);
      s.msg = { key: c.foul ? 'ok.T3.faul' : 'ok.T3.temiz' };
      if (s.ci === 0) { s.step = 'result'; s.half = true; }
      else finishTask(s);
      return;
    }
    if (id.startsWith('obj-')) { s.focus = id.slice(4); s.msg = { key: `obj.${s.focus}` }; return; }
    if (id.startsWith('aid-')) {
      const k = id.slice(4);
      s.last = { a: k, n: (s.last?.n || 0) + 1, ok: false };
      if (CARE[k] && CARE[k].every((p) => s.aid.includes(p))) {
        attempt(s, null, k); s.aid.push(k); s.msg = { key: `ok.T4.${k}` }; s.last.ok = true; s.focus = null;
        if (s.aid.length === Object.keys(CARE).length) finishTask(s);
        return;
      }
      const code = CARE[k] ? 'E_SIRA' : HARM[k];
      attempt(s, code, k); s.msg = { key: CARE[k] ? `no.T4.${k}` : `err.${code}.${k}`, code };
    }
  }

  function goodList(s) {
    const t = tid(s);
    if (s.done) return [];
    if (s.step === 'intro') return ['start'];
    if (s.step === 'result') return ['next'];
    if (s.step === 'gen') return genGood(s);
    if (s.step === 'explain') return ['retry'];
    if (s.step === 'walk') return s.sc.items.filter((i) => !s.resolved.includes(i)).map((i) => `go-${i}`);
    if (s.step === 'judge') return [`do-${NEED[s.sel]}`];
    if (s.step === 'kickoff') return ['whistle'];
    if (s.step === 'spot') { const c = s.sc.clips[s.ci]; return VIEWS.filter((v) => c.views[v] === 'near').map((v) => `view-${v}`); }
    if (s.step === 'clip') {
      if (t === 'T2') return s.moment < s.sc.enter ? ['tick'] : ['whistle'];
      const c = s.sc.clips[s.ci];
      if (c.views[s.view] !== 'near') return ['move'];
      if (c.foul) return s.moment < 7 ? ['tick'] : ['whistle'];
      return s.moment < LAST ? ['tick'] : ['sig-devam'];
    }
    if (s.step === 'signal') { const c = s.sc.clips[s.ci]; return [`sig-${c.foul ? c.team : 'devam'}`]; }
    return aidNext(s).map((a) => (s.focus === objectOf(a) ? `aid-${a}` : `obj-${objectOf(a)}`));
  }
  function goodActions(s) { return new Set(goodList(s)); }
  function solve(state) {
    const s = JSON.parse(JSON.stringify(state)), out = [];
    while (!s.done && out.length < 900) { const id = goodList(s)[0]; out.push(id); apply(s, { id }); }
    return out;
  }
  // K kuralları: design/knowledge.json
  const RULE = { T1: 'K1', T2: 'K2', T3: 'K3', T4: 'K4', T5: 'K1', T6: 'K5', T7: 'K6', T8: 'K4', T9: 'K1', T10: 'K3', T11: 'K3', T12: 'K4', T13: 'K1', T14: 'K2', T15: 'K4', T16: 'K7', T17: 'K2', T18: 'K8', T19: 'K4', T20: 'K1' };
  function tags(s, a) {
    if (!/^(do-|sig-|aid-|opt-|pick-|done|letgo|whistle)/.test(a.id) || s.step === 'clip' && tid(s) === 'T3' && a.id === 'whistle') return [];
    const probe = JSON.parse(JSON.stringify(s));
    apply(probe, a);
    const at = probe.events.find((e) => e.type === 'attempt');
    return at ? [`${RULE[tid(s)]}:${at.payload.correct ? 'follow' : 'violate'}`] : [];
  }

  const ERROR_TO_LEVEL = {};
  LEVEL_CODES.forEach((codes, i) => codes.forEach((c) => { ERROR_TO_LEVEL[c] ??= LIDS[i]; }));
  window.GAME_RULES = {
    LEVELS: LIDS.map((id, i) => ({ id, phase: PHASE[i] })), LEVEL_OF, DEF, ERROR_TO_LEVEL, LEVEL_CODES, CODES, TASKS, ITEMS, NEED, VERBS, VIEWS, LAST, CARE, HARM, AID, OBJECTS,
    init, actions, apply, goodActions, solve, tags, aidNext, scenario,
    task: (s) => TASKS[s.ti],
    status: (s) => (s.done ? 'won' : 'playing'),
    progress: (s) => (s.done ? 1 : (s.ti + (s.step === 'result' && !s.half ? 0.9 : s.ti === 2 ? s.ci * 0.45 : s.sc.steps ? (s.si + (s.did.length + Object.keys(s.placed).length) / 12) / 3 : 0)) / TASKS.length),
    phase: (s) => (s ? lid(s) : LIDS[0]),
  };
})();
