// Işık Dedektifi (G06-02-12) — oyuna özel kurallar: optik doğruluk, ölçme akışı, hata kodu, kayıt.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { gamesDir, tools } from '../helpers/game-rules';

const ID = 'G06-02-12';
const dir = join(gamesDir, ID);
const win: any = {};
for (const f of ['optics.js', 'rules.js']) new Function('window', readFileSync(join(dir, 'game', f), 'utf8'))(win);
const R = win.GAME_RULES;
const O = win.ISIK_OPTICS;
const manifest = JSON.parse(readFileSync(join(dir, 'masal.json'), 'utf8'));
const tr = JSON.parse(readFileSync(join(dir, 'game', 'i18n', 'tr.json'), 'utf8'));
const fresh = (seed = 1) => R.init(seed, tools(seed));
const act = (S: any, id: string) => {
  const a = R.actions(S).find((x: any) => x.id === id);
  if (!a) return false;
  R.apply(S, a, tools(1));
  return true;
};
/** Doğru eylemlerle verilen koşula kadar ilerler, olayları toplar. */
function play(S: any, until: (S: any) => boolean, events: any[] = []) {
  for (let n = 0; n < 2000 && !S.done && !until(S); n++) { expect(act(S, R.goodAction(S))).toBe(true); events.push(...S.events); }
  return events;
}
const toRound = (S: any, r: number) => play(S, (x) => x.level === 0 && x.round === r && (x.stage === 'aim' || x.stage === 'build'));
/** Işını (ya da normali) verilen açıya getirir. */
function draw(S: any, kind: 'ray' | 'normal', goal: number) {
  if (S[kind] === null) act(S, `${kind}-l`);
  for (let n = 0; n < 90 && S[kind] !== O.norm(goal); n++) act(S, `${kind}-l`);
  expect(S[kind]).toBe(O.norm(goal));
}

describe(`${ID} optik`, () => {
  it('her açıda gelme açısı yansıma açısına eşit ve iki ışın normalin iki yanında', () => {
    for (let theta = 0; theta < 180; theta += 5) {
      for (let dirIn = 0; dirIn < 360; dirIn += 5) {
        const n = O.facingNormal(dirIn, theta);
        const out = O.reflect(dirIn, theta);
        const inc = O.incidence(dirIn, theta);
        if (inc > 89.9) continue; // ayna boyunca giden ışın
        expect(O.diff(out, n)).toBeCloseTo(inc, 6);
        const side = (a: number) => Math.sin(((a - n) * Math.PI) / 180);
        if (inc > 0.1) expect(Math.sign(side(out))).toBe(-Math.sign(side(dirIn + 180)));
      }
    }
  });

  it('duvar ışığı durdurur; karşılıklı aynalar sonsuz döngü yapmaz', () => {
    const wall = O.trace({ cols: 8, rows: 6, lamp: { x: 0, y: 2, dir: 0 }, tiles: [{ type: 'wall', id: 'w', x: 3, y: 2 }, { type: 'target', id: 't', x: 6, y: 2 }] });
    expect(wall.lit).toEqual([]);
    expect(wall.end.type).toBe('wall');
    const loop = O.trace({ cols: 8, rows: 6, lamp: { x: 3, y: 2, dir: 0 }, tiles: [{ type: 'mirror', id: 'a', x: 5, y: 2, angle: 90 }, { type: 'mirror', id: 'b', x: 1, y: 2, angle: 90 }] });
    expect(loop.beams.length).toBeLessThanOrEqual(5);
  });

  it('tek aynalı düzenler: ışık cevaptaki yöne gider, lamba ve açığa çıkan yer tahtadadır, 45° yok', () => {
    for (const key of ['tahmin', 'normal']) {
      R.VARIANTS[key].forEach((v: any, n: number) => {
        const S = { level: 0, round: key === 'tahmin' ? 1 : 2, vi: 0, order: { [key]: [n] } };
        const sc = R.scene(S);
        const t = O.trace(sc);
        expect(t.bounces[0].outDir).toBeCloseTo(v.out, 6);
        expect(t.bounces[0].incidence).toBeCloseTo(v.i, 6);
        expect(v.i).not.toBe(45);
        for (const p of [sc.lamp, sc.reveal]) {
          expect(p.x).toBeGreaterThanOrEqual(-0.1); expect(p.x).toBeLessThanOrEqual(7.1);
          expect(p.y).toBeGreaterThanOrEqual(-0.1); expect(p.y).toBeLessThanOrEqual(5.1);
        }
      });
    }
  });

  it('iki aynalı her düzenin tek çözümü var, başlangıçta çözülmüş değil', () => {
    R.VARIANTS.kur.forEach((v: any, n: number) => {
      const S: any = { level: 0, round: 3, vi: 0, order: { kur: [n] }, mirrors: v.start };
      expect(O.trace(R.scene(S)).lit).toEqual([]);
      const solutions: number[][] = [];
      for (let a = 0; a < 180; a += 15) for (let b = 0; b < 180; b += 15) {
        S.mirrors = [a, b];
        if (O.trace(R.scene(S)).lit.includes('goal')) solutions.push([a, b]);
      }
      expect(solutions).toEqual([v.sol]);
    });
  });
});

describe(`${ID} öğrenme akışı`, () => {
  it('doğrulama tanığı altı izi bitirir; karar eylemleri kurala uyar; yardımsız turlar bağımsız sayılır', () => {
    for (const seed of [1, 2, 7, 42]) {
      const S = fresh(seed);
      const events = [...S.events];
      for (const id of R.solve(S)) {
        const a = R.actions(S).find((x: any) => x.id === id);
        expect(a, id).toBeTruthy();
        expect(R.tags(S, a).every((t: string) => t.endsWith(':follow'))).toBe(true);
        R.apply(S, a, tools(1)); events.push(...S.events);
      }
      expect(R.status(S)).toBe('won');
      expect(events.filter((e) => e.type === 'level_started').map((e) => e.payload.levelId)).toEqual(R.LEVELS.map((l: any) => l.id));
      expect(events.filter((e) => e.type === 'tutorial_completed')).toHaveLength(1);
      const done = events.filter((e) => e.type === 'level_completed');
      expect(done.map((e) => e.payload.levelId)).toEqual(R.LEVELS.map((l: any) => l.id));
      expect(done[0].payload).toMatchObject({ tasksTotal: 3, tasksCorrect: 3, tasksIndependentCorrect: 3 });
      for (const d of done.slice(1)) expect(d.payload).toMatchObject({ tasksTotal: 2, tasksCorrect: 2, tasksIndependentCorrect: 1 });
      const attempts = events.filter((e) => e.type === 'attempt');
      expect(attempts.every((e) => e.payload.correct && e.payload.errorCode === null)).toBe(true);
      expect(new Set(attempts.map((e) => e.payload.taskId)).size).toBe(8);
    }
  });

  it('lamba, çizim yapılmadan yakılamaz; iki aynada en az bir çevirme gerekir', () => {
    const S = fresh(3);
    toRound(S, 1);
    expect(act(S, 'light')).toBe(false);
    toRound(S, 2);
    draw(S, 'normal', R.variant(S).normal);
    expect(act(S, 'light')).toBe(false);
    toRound(S, 3);
    expect(act(S, 'light')).toBe(false);
  });

  it('yanlış çizimler doğru hata koduna düşer ve neden sorulur', () => {
    const cases: [string, (v: any) => number][] = [
      ['E_SAME_SIDE', (v) => v.in + 180],
      ['E_BEHIND', (v) => v.in],
      ['E_SURFACE', (v) => v.normal + (O.diff(v.out, v.normal) && (O.norm(v.out - v.normal) < 180 ? 1 : -1)) * (90 - v.i)],
      ['E_ANGLE', (v) => v.normal + (O.norm(v.out - v.normal) < 180 ? 1 : -1) * (v.i > 40 ? v.i - 20 : v.i + 20)],
    ];
    const seen = new Set<string>();
    for (let seed = 1; seed <= 12; seed++) {
      for (const [code, wrong] of cases) {
        const S = fresh(seed);
        toRound(S, 1);
        const v = R.variant(S);
        if (code === 'E_ANGLE' && Math.abs((v.i > 40 ? v.i - 20 : v.i + 20) - (90 - v.i)) <= R.TOL) continue;
        draw(S, 'ray', wrong(v));
        act(S, 'light');
        const at = S.events.find((e: any) => e.type === 'attempt').payload;
        expect(at, `${code} seed ${seed}`).toMatchObject({ correct: false, errorCode: code, stepId: 'yansiyan' });
        expect(manifest.levels[0].errorCodes).toContain(at.errorCode);
        expect(S.why).toHaveLength(3);
        expect(new Set(S.why).size).toBe(3);
        expect(S.why).toContain(S.last.why);
        for (const w of S.why) expect(tr[`why.${w}`], w).toBeTruthy();
        // Sunulan diğer cümleler bu çizim için doğru olmamalı.
        const facts = R.rayFacts(v, S.ray);
        for (const w of S.why.filter((x: string) => x !== S.last.why)) expect(facts[w] ?? false).toBe(false);
        seen.add(code);
      }
    }
    expect([...seen].sort()).toEqual(['E_ANGLE', 'E_BEHIND', 'E_SAME_SIDE', 'E_SURFACE']);
  });

  it('5° parmak kayması hata sayılmaz, 10° sayılır', () => {
    for (const [off, ok] of [[5, true], [-5, true], [10, false]] as const) {
      const S = fresh(4);
      toRound(S, 1);
      draw(S, 'ray', R.variant(S).out + off);
      act(S, 'light');
      expect(S.last.ok).toBe(ok);
    }
  });

  it('yanlıştan sonra yeni düzen yardımlı gelir; yardımlı doğru yetmez, yardımsız bir düzen daha gerekir', () => {
    const S = fresh(5);
    const events: any[] = [];
    toRound(S, 1);
    const first = JSON.stringify(R.variant(S));
    draw(S, 'ray', R.variant(S).in + 180); act(S, 'light'); events.push(...S.events);
    act(S, `why-${S.last.why}`); events.push(...S.events);
    act(S, 'next'); events.push(...S.events);
    expect(S.round).toBe(1);
    expect(S.hint).toBe(1);
    const second = JSON.stringify(R.variant(S));
    expect(second).not.toBe(first);
    play(S, (x) => x.stage === 'shown', events);
    act(S, 'next');
    expect(S.round).toBe(1); // yardımla doğru: tur geçilmedi
    expect(S.hint).toBe(0);
    expect(JSON.stringify(R.variant(S))).not.toBe(second);
    play(S, (x) => x.level === 1, events);
    const done = events.find((e) => e.type === 'level_completed');
    expect(done.payload).toMatchObject({ tasksTotal: 3, tasksCorrect: 2, tasksIndependentCorrect: 2 });
    expect(events.some((e) => e.type === 'hint_used')).toBe(true);
  });

  it('yanlış neden seçimi E_REASON yazar ve sayfayı geçirmez', () => {
    const S = fresh(6);
    toRound(S, 3);
    act(S, 'turn1-l'); act(S, 'light');
    expect(S.last.ok).toBe(false);
    const wrong = S.why.find((w: string) => w !== S.last.why);
    act(S, `why-${wrong}`);
    expect(S.events[0].payload).toMatchObject({ errorCode: 'E_REASON', stepId: 'neden' });
    expect(S.stage).toBe('shown');
    expect(R.actions(S).some((a: any) => a.id === 'next')).toBe(false);
  });

  it('yanlış yakışlardan sonra da aynı tur sürer: deneme yanılma turu geçirmez', () => {
    for (let seed = 1; seed <= 8; seed++) {
      const S = fresh(seed);
      const t = tools(seed * 13);
      toRound(S, 3);
      let lights = 0, wrong = 0;
      for (let n = 0; n < 500 && S.level === 0; n++) {
        const a = t.pick(R.actions(S).filter((x: any) => x.id !== 'listen' && x.id !== 'hint')) as any;
        R.apply(S, a, t);
        for (const e of S.events) if (e.type === 'attempt' && e.payload.stepId === 'ayna') { lights += 1; if (!e.payload.correct) wrong += 1; }
      }
      if (S.level > 0) expect(lights).toBeGreaterThan(wrong);
      expect(wrong).toBeGreaterThan(0);
    }
  });

  it('kayıt: her aşamada kopyalanıp geri yüklenen durum aynı yoldan biter', () => {
    const S = fresh(9);
    for (let n = 0; n < 600 && !S.done; n++) {
      const copy = JSON.parse(JSON.stringify(S));
      expect(R.solve(copy)).toEqual(R.solve(S));
      expect(R.actions(copy)).toEqual(R.actions(S));
      act(S, R.goodAction(S));
    }
    expect(S.done).toBe(true);
    expect(JSON.stringify(S)).not.toMatch(/nickname|Deniz/);
  });

  it('aynı tohum aynı sıra; tohumlar düzen sırasını değiştirir', () => {
    expect(JSON.stringify(fresh(3))).toBe(JSON.stringify(fresh(3)));
    expect(new Set([1, 2, 3, 4, 5, 6].map((s) => JSON.stringify(fresh(s).order))).size).toBeGreaterThan(1);
  });

  it('ekrana çıkabilecek her metin anahtarı tr.json içinde', () => {
    const keys = ['fb.short', 'fb.okHelp', 'fb.again.help', 'fb.again.alone', 'fb.proofWrong', 'fb.miss.kur', 'fb.miss.kayip', 'fb.miss.ortak',
      'fb.miss.geri.ray', 'fb.miss.sil.check', 'fb.miss.sil.ray', 'fb.miss.not.lamp', 'fb.miss.not.ray', 'say.evidence', 'say.levelDone', 'say.done'];
    for (const r of ['surface', 'side', 'behind', 'unequal', 'normal', 'm1', 'm2', 'both']) keys.push(`why.${r}`, `explain.${r}`);
    for (const r of ['surface', 'side', 'behind', 'unequal', 'normal']) keys.push(`fb.miss.${r}`);
    for (const k of ['ornek', 'tahmin', 'normal', 'kur', 'done', 'level', 'geri', 'kayip', 'sil', 'not', 'ortak']) keys.push(`goal.${k}`);
    for (const k of ['ornek', 'next', 'tahmin', 'normal', 'kur']) keys.push(`fb.start.${k}`);
    for (const k of ['tahmin', 'normal', 'kur']) keys.push(`hint.${k}`, `fb.ok.${k}`, `say.ok.${k}`);
    for (const k of ['geri', 'kayip', 'sil', 'not', 'ortak']) keys.push(`hint.${k}`, `fb.ok.${k}`, `say.ok.${k}`, `say.${k}`, `say.${k}.alone`, `explain.${k}`);
    for (const l of R.LEVELS) keys.push(`level.${l.n}`);
    for (const p of ['firin', 'saat', 'tekne', 'kediler']) keys.push(`place.${p}`);
    expect(keys.filter((k) => !(k in tr))).toEqual([]);
  });
});

describe(`${ID} 2-6. izler`, () => {
  const toLevel = (S: any, n: number) => play(S, (x) => x.level === n && (x.stage === 'aim' || x.stage === 'build'));
  const events = (S: any) => S.events.filter((e: any) => e.type === 'attempt').map((e: any) => e.payload);
  const inBoard = (p: any) => p.x >= -0.1 && p.x <= 7.1 && p.y >= -0.1 && p.y <= 5.1;

  it('her düzende parçalar tahtadadır; aynalı düzenlerin tek çözümü vardır', () => {
    for (let level = 1; level < R.LEVELS.length; level++) {
      const k = R.PLAN[level][0].k;
      R.VARIANTS[k].forEach((v: any, n: number) => {
        const S: any = { level, round: 0, vi: 0, order: { [k]: [n] }, mirrors: [...(v.sol ?? [])], stage: 'aim', wiped: null, ray: null, lampA: v.lamp };
        if (R.AIM.includes(k) && k !== 'sil') S.ray = R.answer(S).out;
        const sc = R.scene(S);
        expect([...sc.lamps, ...sc.tiles].every(inBoard), `${k} ${n}`).toBe(true);
        if (k === 'geri') expect(R.traceAll(sc).lit).toContain('goal');
        if (k === 'not') expect(R.traceAll({ ...sc, tiles: [...sc.tiles, { type: 'target', id: 'reveal', x: sc.reveal.x, y: sc.reveal.y }] }).lit).toContain('reveal');
        if (!R.BUILD.includes(k)) return;
        const goals = sc.tiles.filter((t: any) => t.type === 'target').map((t: any) => t.id);
        const solved = () => { const lit = R.traceAll(R.scene(S)).lit; return goals.every((g: string) => lit.includes(g)); };
        const solutions: number[] = [];
        for (let a = 0; a < 180; a += 15) { S.mirrors = [a]; if (solved()) solutions.push(a); }
        expect(solutions, `${k} ${n}`).toEqual(v.sol);
        S.mirrors = [...v.start];
        expect(solved()).toBe(false);
      });
    }
  });

  it('lambalar ve hedefler üst üste binmez; ışık aynaya sıyırarak ya da dimdik gelmez', () => {
    for (let level = 1; level < R.LEVELS.length; level++) {
      const k = R.PLAN[level][0].k;
      if (!R.BUILD.includes(k)) continue;
      for (const v of R.VARIANTS[k]) {
        const items = [...v.lamps, ...v.targets];
        items.forEach((a: number[], i: number) => items.slice(i + 1).forEach((b: number[]) => expect(Math.hypot(a[0] - b[0], a[1] - b[1])).toBeGreaterThan(1.1)));
        for (const l of v.lamps) { const inc = O.incidence(l[2], v.sol[0]); expect(inc).toBeGreaterThanOrEqual(15); expect(inc).toBeLessThanOrEqual(75); }
      }
    }
  });

  it('tebeşir turunda yalnız bir çizgi yanlıştır ve gerçek yoldan belirgin ayrılır', () => {
    for (const v of R.VARIANTS.sil) {
      v.items.forEach((it: any, i: number) => {
        const t = O.trace({ cols: 8, rows: 6, lamp: { x: it.H[0] + O.vec(it.in + 180).x * 1.7, y: it.H[1] + O.vec(it.in + 180).y * 1.7, dir: it.in }, tiles: [{ type: 'mirror', id: 'm', x: it.H[0], y: it.H[1], angle: it.theta }] });
        expect(t.bounces[0].outDir).toBeCloseTo(it.out, 6);
        expect(O.diff(it.claim, it.out) > 2 * R.TOL).toBe(i === v.bad);
      });
    }
    expect(new Set(R.VARIANTS.sil.map((v: any) => v.bad)).size).toBe(3);
  });

  it('yakış yanlışsa öğrenci doğru normali kendisi çizmeden geçemez; kanıt adımı E_NORMAL yazar', () => {
    for (let level = 1; level < R.LEVELS.length; level++) {
      const S = fresh(level + 3);
      toLevel(S, level);
      const k = R.round(S).k;
      if (R.BUILD.includes(k)) { act(S, 'turn1-l'); if (R.judge(S).ok) act(S, 'turn1-l'); }
      else {
        if (k === 'sil') act(S, `wipe-${R.variant(S).bad + 1}`);
        if (k === 'not') { while (S.lampA !== R.variant(S).lamp) act(S, R.goodAction(S)); }
        draw(S, 'ray', R.answer(S).in + 180);
      }
      expect(act(S, 'light'), k).toBe(true);
      expect(events(S).some((e: any) => !e.correct), k).toBe(true);
      expect(S.stage).toBe('evidence');
      expect(R.actions(S).some((a: any) => a.id === 'next' || a.id === 'check')).toBe(false);
      draw(S, 'normal', R.proof(S).normal + 45);
      act(S, 'check');
      expect(events(S)[0]).toMatchObject({ stepId: 'kanit', correct: false, errorCode: 'E_NORMAL' });
      expect(S.stage).toBe('evidence');
      draw(S, 'normal', R.proof(S).normal);
      act(S, 'check');
      expect(S.stage).toBe('explained');
      act(S, 'next');
      expect([S.level, S.round, S.hint]).toEqual([level, 0, 2]);
    }
  });

  it('hata kodları: tebeşir, not ve lamba adımları ayrı yazılır ve bildirilmiştir', () => {
    const S = fresh(8);
    toLevel(S, 3);
    act(S, `wipe-${((R.variant(S).bad + 1) % 3) + 1}`);
    draw(S, 'ray', R.answer(S).out);
    act(S, 'light');
    expect(events(S)[0]).toMatchObject({ stepId: 'denetim', errorCode: 'E_CHECK' });
    const N = fresh(9);
    toLevel(N, 4);
    const v = R.variant(N);
    // Açıyı yüzeyden değil normalden okuyan çocuk feneri normalle s° yapar.
    let guard = 0;
    while (O.diff(N.lampA, v.normal) !== v.s && guard++ < 40) act(N, O.norm(v.normal + v.s - N.lampA) <= 180 ? 'lamp-l' : 'lamp-r');
    draw(N, 'ray', R.answer(N).out);
    act(N, 'light');
    if (O.diff(N.lampA, v.lamp) > R.TOL) expect(events(N)[0]).toMatchObject({ stepId: 'lamba', errorCode: 'E_SURFACE' });
    for (const lv of manifest.levels) for (const c of lv.errorCodes) expect(Object.keys(manifest.errorToLevel)).toContain(c);
  });

  it('geçersiz kurulumla iz geçilemez: rastgele oynayış yanlış yakmadan altı izi bitiremez', () => {
    const S = fresh(2);
    const t = tools(99);
    for (let n = 0; n < 3000 && !S.done; n++) {
      const a = t.pick(R.actions(S).filter((x: any) => x.id !== 'listen' && x.id !== 'hint')) as any;
      R.apply(S, a, t);
    }
    expect(S.done).toBe(false);
  });
});
