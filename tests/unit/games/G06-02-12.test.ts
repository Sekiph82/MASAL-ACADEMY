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
  for (let n = 0; n < 600 && !S.done && !until(S); n++) { expect(act(S, R.goodAction(S))).toBe(true); events.push(...S.events); }
  return events;
}
const toRound = (S: any, r: number) => play(S, (x) => x.round === r && (x.stage === 'aim' || x.stage === 'build'));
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
        const S = { round: key === 'tahmin' ? 1 : 2, vi: 0, order: { [key]: [n] } };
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
      const S: any = { round: 3, vi: 0, order: { kur: [n] }, mirrors: v.start };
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
  it('doğrulama tanığı bitirir; karar eylemleri kurala uyar; üç tur yardımsız sayılır', () => {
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
      expect(events[0].type).toBe('level_started');
      expect(events.filter((e) => e.type === 'tutorial_completed')).toHaveLength(1);
      const done = events.filter((e) => e.type === 'level_completed');
      expect(done).toHaveLength(1);
      expect(done[0].payload).toMatchObject({ tasksTotal: 3, tasksCorrect: 3, tasksIndependentCorrect: 3 });
      const attempts = events.filter((e) => e.type === 'attempt');
      expect(attempts.every((e) => e.payload.correct && e.payload.errorCode === null)).toBe(true);
      expect(new Set(attempts.map((e) => e.payload.taskId))).toEqual(new Set(['IZ-TAHMIN', 'IZ-NORMAL', 'IZ-KUR']));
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
    play(S, () => false, events);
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
      for (let n = 0; n < 500 && !S.done; n++) {
        const a = t.pick(R.actions(S).filter((x: any) => x.id !== 'listen' && x.id !== 'hint')) as any;
        R.apply(S, a, t);
        for (const e of S.events) if (e.type === 'attempt' && e.payload.stepId === 'ayna') { lights += 1; if (!e.payload.correct) wrong += 1; }
      }
      if (S.done) expect(lights).toBeGreaterThan(wrong);
      expect(wrong).toBeGreaterThan(0);
    }
  });

  it('kayıt: her aşamada kopyalanıp geri yüklenen durum aynı yoldan biter', () => {
    const S = fresh(9);
    for (let n = 0; n < 200 && !S.done; n++) {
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
    const keys = ['hint.tahmin', 'hint.normal', 'hint.kur', 'fb.miss.kur', 'fb.short', 'fb.okHelp', 'fb.again.help', 'fb.again.alone'];
    for (const r of ['surface', 'side', 'behind', 'unequal', 'normal', 'm1', 'm2', 'both']) keys.push(`why.${r}`, `explain.${r}`);
    for (const r of ['surface', 'side', 'behind', 'unequal', 'normal']) keys.push(`fb.miss.${r}`);
    for (const k of ['ornek', 'tahmin', 'normal', 'kur', 'done']) keys.push(`goal.${k}`);
    for (const k of ['ornek', 'tahmin', 'normal', 'kur']) keys.push(`fb.start.${k}`);
    for (const k of ['tahmin', 'normal', 'kur']) keys.push(`fb.ok.${k}`, `say.ok.${k}`);
    expect(keys.filter((k) => !(k in tr))).toEqual([]);
  });
});
