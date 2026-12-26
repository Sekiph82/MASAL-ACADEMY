// Devre Mühendisi (G06-02-21) — saf kurallar. DOM yok, saat yok, süre baskısı yok.
// Çocuğun kararı (telin boyu, kalınlığı, cinsi, reostanın ucu ve sürgüsü) devreyi değiştirir; şalter inince lamba sonucu gösterir.
// Fizik: telin direnci boyuyla artar, dik kesit alanı büyüdükçe azalır, cinse bağlıdır. Direnç artınca lamba sönükleşir.
// Öğrenciye formül ve sayı hesabı sorulmaz (program s.139: matematiksel bağlantıya girilmez); aşağıdaki sayılar yalnız çizim içindir.
(() => {
  'use strict';
  const LID = 'G06-02-21-L01';
  const LEVELS = [{ id: LID, phase: 'guided' }];
  // Oyun modeli: oranların sırası gerçektir (bakır < demir < nikel-krom); büyüklükleri, farklar ekranda görülsün diye sıkıştırıldı.
  const RHO = { bakir: 1, demir: 3, nikel: 9 };
  const AREA = { cok: 0.5, ince: 1, kalin: 2, ckalin: 4 };
  const COIL = 8;
  // Birinci işte istenen loşluk: bundan kısa tel bebeği uyutmaz, bundan uzunu odayı karartır.
  const NIGHT = [5, 6];
  const resistance = (m, t, len) => (RHO[m] * len) / AREA[t];
  // Görünen parlaklık (0–1): dirençle hep azalır. Tablo, oyunda karşılaşılan direnç basamakları gözle ayrılsın diye kurulu.
  const GLOW = [[0, 1], [2, 0.95], [4, 0.88], [6, 0.82], [9, 0.74], [12, 0.67], [18, 0.55], [27, 0.43], [36, 0.33], [45, 0.25], [54, 0.18], [63, 0.12], [72, 0.07], [144, 0]];
  const bright = (rw) => {
    const i = GLOW.findIndex(([r]) => r >= rw);
    if (i <= 0) return i === 0 ? 1 : 0;
    const [r0, b0] = GLOW[i - 1], [r1, b1] = GLOW[i];
    return b0 + ((rw - r0) / (r1 - r0)) * (b1 - b0);
  };
  const spool = (id) => { const [m, t] = id.split('.'); return { m, t }; };
  const same = (a, b) => Math.abs(a - b) < 1e-9;

  const ERROR_TO_LEVEL = Object.fromEntries(['E_LEN', 'E_BRIGHT', 'E_DARK', 'E_UNCHANGED', 'E_MUCH', 'E_START', 'E_THICK', 'E_FAIR', 'E_SAMEKIND', 'E_KIND', 'E_COMP', 'E_END', 'E_RHEO'].map((k) => [k, LID]));

  // Görev kurulumu: tur numarası yön ve hedefleri değiştirir; doğru cevap hep aynı yerde durmaz.
  function makeTasks(seed) {
    const v = seed >>> 0;
    const rot = (a, n) => a.map((_, i) => a[(i + n) % a.length]);
    return [
      { id: 'T1', kind: 'len', scene: 'bedroom', wire: 'nikel.ince', start: 2, goal: 'night', rule: 'K1' },
      { id: 'T2', kind: 'spool', scene: 'theatre', len: 4, start: 'nikel.ince', goal: v % 2 ? 'dimmer' : 'brighter', want: v % 2 ? 'nikel.cok' : 'nikel.kalin',
        rack: rot(['nikel.ckalin', 'nikel.kalin', 'nikel.ince', 'nikel.cok'], v % 4), rule: 'K2' },
      { id: 'T3', kind: 'fair', scene: 'shop', len: 4, rack: rot(['demir.kalin', 'bakir.ince', 'nikel.kalin', 'demir.ince', 'bakir.kalin', 'nikel.ince'], v % 6), rule: 'K3' },
      { id: 'T4', kind: 'spool', scene: 'bakery', len: 4, start: 'bakir.ince', goal: (v >> 1) % 2 ? 'min' : 'mid', want: (v >> 1) % 2 ? 'nikel.ince' : 'demir.ince',
        rack: rot(['nikel.ince', 'bakir.ince', 'demir.ince', 'nikel.kalin'], (v >> 2) % 4), rule: 'K4' },
      { id: 'T5', kind: 'spool', scene: 'boat', len: 4, start: 'nikel.ince', goal: 'same', ref: { wire: 'nikel.ince', len: 2 },
        rack: rot(['nikel.ince', 'demir.ince', 'nikel.cok', 'nikel.kalin'], v % 4), rule: 'K2' },
      { id: 'T6', kind: 'end', scene: 'theatre', wire: 'nikel.ince', slideRight: v % 4 < 2, goal: v % 2 ? 'brighter' : 'dimmer', part: (v >> 2) % 2, rule: 'K5' },
      { id: 'T7', kind: 'rheo', scene: 'night', wire: 'nikel.ince', end: (v >> 1) % 2 ? 'b' : 'a', ref: [2, 6, 3, 5][v % 4], start: 4, rule: 'K5' },
    ];
  }

  const task = (s) => s.tasks[s.ti];
  const event = (s, type, payload) => s.events.push({ type, payload: { levelId: LID, ...payload } });

  function freshCfg(q) {
    return { len: q.kind === 'len' ? q.start : q.len || null, spool: q.kind === 'spool' ? q.start : null, slots: [], end: q.kind === 'rheo' ? q.end : null, pos: q.kind === 'rheo' ? q.start : null, dirty: false };
  }
  function begin(s) { s.cfg = freshCfg(task(s)); s.step = 'build'; s.res = null; s.tries = 0; s.hint = 0; }
  function init(seed) {
    const s = { v: 1, seed: seed || 1, tasks: makeTasks(seed || 1), ti: 0, records: [], notes: [], events: [], done: false };
    begin(s);
    event(s, 'level_started', { phase: LEVELS[0].phase });
    return s;
  }

  // Reostada devreye giren sarım sayısı: hangi uca bağlandıysa sürgü o uçtan sayılır.
  const coilLength = (end, pos) => (end === 'a' ? pos : COIL - pos);
  // Gösteride sürgü, seçilen delikten sabit 4 aralık çekilir. İstenen: sahnenin hangi ışıkta başlayıp hangisinde biteceği.
  const PULL = 4;
  const farEnd = (q, pos) => pos + (q.slideRight ? PULL : -PULL);
  const startPegs = (q) => (q.slideRight ? [0, 2, 4] : [8, 6, 4]);
  // Devreye girmesi istenen sargı (başta, sonda): gün batımında uzar, gün doğumunda kısalır.
  const wantCoil = (q) => (q.goal === 'dimmer' ? [[0, 4], [4, 8]] : [[4, 0], [8, 4]])[q.part];

  // Karar: doğru mu, hangi hata, lambalar ne kadar parlak. Görünüm yalnız bunu çizer.
  function judge(s) {
    const q = task(s), c = s.cfg;
    if (q.kind === 'len') {
      const { m, t } = spool(q.wire), b = bright(resistance(m, t, c.len)), was = bright(resistance(m, t, q.start));
      const ok = NIGHT.includes(c.len);
      return { ok, err: ok ? null : c.len === q.start ? 'E_UNCHANGED' : c.len < q.start ? 'E_LEN' : c.len < NIGHT[0] ? 'E_BRIGHT' : 'E_DARK', b, was };
    }
    if (q.kind === 'spool') {
      const { m, t } = spool(c.spool), rw = resistance(m, t, q.len), b = bright(rw);
      const o = spool(q.start), was = bright(resistance(o.m, o.t, q.len));
      // İstenen ışık: ya taşınan fenerin eski hali (ref) ya da sahnedeki örnek lamba (want).
      const w = spool(q.ref ? q.ref.wire : q.want), goal = resistance(w.m, w.t, q.ref ? q.ref.len : q.len);
      const ok = same(rw, goal), dir = rw > goal ? 'dim' : 'bright';
      let err = null;
      if (!ok && q.id === 'T5') err = 'E_COMP';
      else if (!ok && c.spool === q.start) err = 'E_UNCHANGED';
      else if (!ok && q.id === 'T4') err = 'E_KIND';
      else if (!ok) err = (q.goal === 'brighter' ? b > was : b < was) ? 'E_MUCH' : 'E_THICK';
      return { ok, err, b, was, want: bright(goal), dir };
    }
    if (q.kind === 'fair') {
      const w = c.slots.map(spool), lamps = w.map((x) => bright(resistance(x.m, x.t, q.len)));
      const kinds = new Set(w.map((x) => x.m)).size, sizes = new Set(w.map((x) => x.t)).size;
      const err = kinds < 3 ? 'E_SAMEKIND' : sizes > 1 ? 'E_FAIR' : null;
      return { ok: !err, err, lamps, b: Math.max(...lamps) };
    }
    const { m, t } = spool(q.wire), at = (pos) => bright(resistance(m, t, coilLength(c.end, pos)));
    if (q.kind === 'end') {
      const last = farEnd(q, c.pos), from = at(c.pos), to = at(last);
      const used = [coilLength(c.end, c.pos), coilLength(c.end, last)], want = wantCoil(q);
      const ok = used[0] === want[0] && used[1] === want[1];
      return { ok, err: ok ? null : (used[1] > used[0]) === (want[1] > want[0]) ? 'E_START' : 'E_END', from, to, b: to };
    }
    const len = coilLength(c.end, c.pos), b = bright(resistance(m, t, len)), was = bright(resistance(m, t, q.ref));
    return { ok: len === q.ref, err: len === q.ref ? null : 'E_RHEO', b, was, dir: len > q.ref ? 'dim' : 'bright' };
  }

  function ready(s) {
    const q = task(s);
    if (q.kind === 'fair') return s.cfg.slots.length === 3;
    if (q.kind === 'end') return !!s.cfg.end && s.cfg.pos !== null;
    // Devreye dokunulmadan şalter beklemez: lamba zaten o telle yanıyor.
    return s.cfg.dirty;
  }

  function actions(s) {
    const ids = [];
    if (s.step === 'build') {
      const q = task(s);
      if (q.kind === 'len') for (let n = 1; n <= COIL; n++) ids.push('len-' + n);
      if (q.kind === 'spool') q.rack.forEach((_, i) => ids.push('spool-' + i));
      if (q.kind === 'fair') { q.rack.forEach((id, i) => { if (s.cfg.slots.length < 3 && !s.cfg.slots.includes(id)) ids.push('put-' + i); }); s.cfg.slots.forEach((_, i) => ids.push('take-' + i)); }
      if (q.kind === 'end') { ids.push('end-a', 'end-b'); startPegs(q).forEach((n) => ids.push('pos-' + n)); }
      if (q.kind === 'rheo') for (let n = 0; n <= COIL; n++) ids.push('pos-' + n);
      if (!s.hint) ids.push('hint');
      if (ready(s)) ids.push('switch');
    }
    if (s.step === 'result') ids.push(s.res.ok ? 'next' : 'fix');
    return [...ids.map((id) => ({ id, type: id.split('-')[0] })), { id: 'listen', idle: true }];
  }

  const answer = (s) => { const q = task(s), c = s.cfg; return q.kind === 'len' ? `len=${c.len}` : q.kind === 'spool' ? c.spool : q.kind === 'fair' ? c.slots.join(',') : q.kind === 'end' ? `end=${c.end},pos=${c.pos}` : `pos=${c.pos},end=${c.end}`; };

  function apply(s, a) {
    s.events = [];
    const id = a.id, n = Number(id.split('-')[1]), q = task(s), c = s.cfg;
    if (id === 'listen') return;
    if (id.startsWith('len-')) { c.len = n; c.dirty = true; return; }
    if (id.startsWith('spool-')) { c.spool = q.rack[n]; c.dirty = true; return; }
    if (id.startsWith('put-')) { c.slots.push(q.rack[n]); c.dirty = true; return; }
    if (id.startsWith('take-')) { c.slots.splice(n, 1); return; }
    if (id.startsWith('end-')) { c.end = id.slice(4); c.dirty = true; return; }
    if (id.startsWith('pos-')) { c.pos = n; c.dirty = true; return; }
    if (id === 'hint') { s.hint = 1; event(s, 'hint_used', { taskId: q.id, hintLevel: 1 }); return; }
    if (id === 'switch') {
      const res = judge(s);
      s.res = res; s.step = 'result'; s.tries += 1;
      event(s, 'attempt', { taskId: q.id, stepId: 'switch', correct: res.ok, errorCode: res.ok ? null : res.err, hintLevel: s.hint, response: answer(s) });
      return;
    }
    if (id === 'fix') { s.step = 'build'; s.res = null; if (q.kind === 'fair') c.slots = []; return; }
    if (id === 'next') {
      // Temiz: ilk şalterde ve ipucusuz doğru. Deftere yalnız devrede görülen sonuç yazılır.
      s.records.push({ id: q.id, clean: s.tries === 1 && !s.hint });
      s.notes.push(q.kind === 'fair' ? { id: q.id, slots: c.slots.slice() } : { id: q.id });
      if (s.ti + 1 < s.tasks.length) { s.ti += 1; begin(s); return; }
      s.step = 'done'; s.done = true;
      event(s, 'level_completed', { phase: LEVELS[0].phase, tasksTotal: s.tasks.length, tasksCorrect: s.records.length, tasksIndependentCorrect: 0 });
    }
  }

  // Doğrulama için: bulunulan durumdan sonraki doğru eylem.
  function goodList(s) {
    if (s.step === 'result') return [s.res.ok ? 'next' : 'fix'];
    if (s.step !== 'build') return [];
    const q = task(s), legal = actions(s).map((a) => a.id);
    const tryOk = (patch) => judge({ ...s, cfg: { ...s.cfg, ...patch } }).ok;
    if (q.kind === 'fair') {
      const want = (id) => spool(id).t === (s.cfg.slots[0] ? spool(s.cfg.slots[0]).t : spool(id).t) && !s.cfg.slots.some((x) => spool(x).m === spool(id).m);
      const bad = s.cfg.slots.findIndex((x, i) => s.cfg.slots.some((y, j) => j < i && (spool(y).m === spool(x).m || spool(y).t !== spool(x).t)));
      if (bad >= 0) return ['take-' + bad];
      if (s.cfg.slots.length === 3) return ['switch'];
      return q.rack.map((id, i) => [id, i]).filter(([id, i]) => legal.includes('put-' + i) && want(id)).map(([, i]) => 'put-' + i);
    }
    if (ready(s) && judge(s).ok) return ['switch'];
    if (q.kind === 'len') return legal.filter((id) => id.startsWith('len-') && tryOk({ len: Number(id.slice(4)) }));
    if (q.kind === 'spool') return q.rack.map((id, i) => [id, i]).filter(([id]) => tryOk({ spool: id })).map(([, i]) => 'spool-' + i);
    if (q.kind === 'end') {
      for (const e of ['a', 'b']) for (const n of startPegs(q)) if (tryOk({ end: e, pos: n })) return s.cfg.end !== e ? ['end-' + e] : ['pos-' + n];
    }
    return legal.filter((id) => id.startsWith('pos-') && tryOk({ pos: Number(id.slice(4)) }));
  }
  function solve(state) {
    const s = JSON.parse(JSON.stringify(state)), route = [];
    while (!s.done && route.length < 200) { const id = goodList(s)[0]; if (!actions(s).some((x) => x.id === id)) throw new Error(`${task(s).id} ${s.step}: ${id}`); route.push(id); apply(s, { id }); }
    return route;
  }

  window.GAME_RULES = {
    LEVELS, ERROR_TO_LEVEL, RHO, AREA, COIL, NIGHT, farEnd, startPegs, wantCoil, resistance, bright, spool, coilLength, makeTasks, task, judge, ready, init, actions, apply, solve,
    goodActions: (s) => new Set(goodList(s)),
    phase: () => LID, step: (s) => ({ kind: s.step }), status: (s) => (s.done ? 'won' : 'playing'),
    progress: (s) => (s.done ? 1 : (s.ti + (s.step === 'result' && s.res.ok ? 0.5 : 0)) / s.tasks.length),
    // Yalnız karar eylemi (şalter) etiketlenir: doğru devre kuralı izler, yanlış devre çiğner.
    tags(s, a) { return a.id === 'switch' ? [`${task(s).rule}:${judge(s).ok ? 'follow' : 'violate'}`] : []; },
  };
})();
