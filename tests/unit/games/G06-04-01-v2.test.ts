import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const dir = join(__dirname, '../../../games/grade-06/G06-04-01/game-v2');
const load = () => {
  const w: any = {};
  for (const f of ['content.js', 'rules.js', 'ga-kernel.js']) new Function('window', 'globalThis', readFileSync(join(dir, f), 'utf8'))(w, w);
  return w;
};
const W = load();
const C = W.MDA_CONTENT, R = W.GAME_RULES;
// küçük tohumlu rastgele
const rng = (seed: number) => {
  let s = seed >>> 0 || 1;
  const rand = () => { s = (Math.imul(s, 48271) >>> 0) % 2147483647 || 1; return s / 2147483647; };
  return { rand, int: (a: number, b: number) => a + Math.floor(rand() * (b - a + 1)), pick: <T>(a: T[]) => a[Math.floor(rand() * a.length)]! };
};
const solve = (S: any, t: any) => {
  const task = S.task;
  const step = (id: string) => { expect(R.actions(S).map((a: any) => a.id)).toContain(id); R.apply(S, { id }, t); };
  if (S.walk) return step('arrive');
  if (R.LEVELS[S.k].mode === 'show' && task.stage !== 'sneak') return step('watched');
  if (task.game === 'cat') return step(task.stage === 'search' ? 'look:' + task.spot : 'catch');
  if (task.stage === 'counter') { for (const k of Object.keys(task.order)) for (let i = 0; i < task.order[k]; i++) step('put:' + k); return step('lift'); }
  step('give:' + task.who);
};
const playTo = (id: string, seed: number) => {
  const t = rng(seed), S = R.init(seed, t);
  for (let i = 0; i < 400 && (S.walk || R.LEVELS[S.k]?.id !== id); i++) solve(S, t);
  return { S, t };
};

describe('G06-04-01 v2 kurallar', () => {
  it('doğru çözümle altı bölüm biter', () => {
    for (let seed = 1; seed <= 60; seed++) {
      const t = rng(seed), S = R.init(seed, t);
      for (let i = 0; i < 200 && R.status(S) === 'playing'; i++) solve(S, t);
      expect(R.status(S)).toBe('won');
      expect(S.slips).toBe(0);
    }
  });
  it('tek başına bölüm art arda iki doğru ister; yanlış sayacı sıfırlar ve yeni durum getirir', () => {
    const { S, t } = playTo('C3', 5);
    solve(S, t); solve(S, t);
    expect(S.streak).toBe(1);
    const old = S.task;
    R.apply(S, { id: 'look:' + Object.keys(C.SPOTS).find((k) => k !== old.spot) }, t);
    expect(S.streak).toBe(0);
    expect(S.task.spot).not.toBe(old.spot);
    expect(S.task.text).not.toBe(old.text);
    expect(S.last.why.length).toBeGreaterThan(20);
    for (let i = 0; i < 3; i++) solve(S, t);
    expect(R.LEVELS[S.k]?.id === 'C3' || S.walk).toBe(true);
    solve(S, t);
    expect(S.walk).toBe(true);
  });
  it('cümle hedefi söyler, ipucu yalnız cümledeki sözleri alıntılar', () => {
    for (let seed = 1; seed <= 300; seed++) {
      for (const id of ['C2', 'C3', 'K2', 'K3']) {
        const { S } = playTo(id, seed);
        const task = S.task, text = task.text.toLowerCase();
        if (task.game === 'cat') {
          expect(text).toContain(C.SPOTS[task.spot].en);
          if (task.other) expect(C.SPOTS[task.other].en).not.toBe(C.SPOTS[task.spot].en);
        } else {
          expect(text).toContain('who is ' + task.seats[task.who]);
          for (const k of Object.keys(task.order)) expect(text).toContain(task.order[k] > 1 ? C.FOODS[k].many : C.FOODS[k].one);
          expect(new Set(Object.values(task.seats)).size).toBe(4);
        }
        for (const h of R.hintFor(task)) expect(text).toContain(h.en.toLowerCase());
      }
    }
  });
  it('her hata kodu doğru tetiklenir', () => {
    const { S } = playTo('C3', 3);
    const a = { ...S.task, spot: 'redbox_in' };
    expect(R.lookError(a, 'redbox_behind')).toBe('E_PREPOSITION');
    expect(R.lookError(a, 'bluebox_in')).toBe('E_COLOUR');
    expect(R.lookError(a, 'desk_under')).toBe('E_PLACE');
    const k = { who: 'ece', order: { apple: 2, milk: 1 }, usual: 'water' };
    expect(R.giveError(k, 'leo', { apple: 2, milk: 1 })).toBe('E_PERSON');
    expect(R.giveError(k, 'ece', { apple: 2, water: 1 })).toBe('E_USUAL');
    expect(R.giveError(k, 'ece', { apple: 2, cake: 1 })).toBe('E_FOOD');
    expect(R.giveError(k, 'ece', { apple: 1, milk: 1 })).toBe('E_NUMBER');
    expect(R.giveError(k, 'ece', { apple: 2, milk: 1 })).toBeNull();
  });
  it('rastgele oyun: 20 denemede bölüm başına en çok 1 geçiş', () => {
    for (const id of ['C2', 'C3', 'K2', 'K3']) {
      let passed = 0;
      for (let seed = 101; seed <= 120; seed++) {
        const { S, t } = playTo(id, seed), k = S.k;
        // en çok 6 görev denemesi (her yanlış yeni görev açar), dünya eylemleri rastgele
        let tries = 0;
        for (let i = 0; i < 400 && S.k === k && tries < 6; i++) {
          const a = R.actions(S).filter((x: any) => !x.idle && x.id !== 'hint');
          const n = S.task.n;
          R.apply(S, t.pick(a), t);
          if (S.task && S.task.n !== n) tries++;
        }
        if (S.k > k) passed++;
      }
      expect(passed, id).toBeLessThanOrEqual(1);
    }
  });
  it('çekirdekte kayıt ve geri yükleme aynıdır', () => {
    const K = W.GAKernel(R);
    K.api.reset(9);
    K.api.step('watched');
    const snap = K.api.snapshot();
    K.api.step('catch');
    K.api.restore(snap);
    expect(K.api.state()).toEqual(snap);
  });
});
