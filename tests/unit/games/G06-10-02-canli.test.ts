import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { gamesDir } from '../helpers/game-rules';

const dir = join(gamesDir, 'G06-10-02', 'game-v2');
const win: any = {};
new Function('window', readFileSync(join(dir, 'saha.js'), 'utf8'))(win);
const S = win.BKSAHA;
const tr = JSON.parse(readFileSync(join(dir, 'i18n', 'tr.json'), 'utf8'));

const run = (w: any, n: number, input: any = {}) => { for (let i = 0; i < n && !w.done; i++) S.tick(w, input); };
const until = (w: any, test: () => boolean, input: any = {}, max = 600) => { for (let i = 0; i < max && !test(); i++) S.tick(w, input); return test(); };
/** Alıştırmayı istenen savunma duruşuyla ve açık pas yoluyla aç. */
const open = (guard: 'yukari' | 'asagi', square = false) => {
  for (let seed = 1; seed < 300; seed++) {
    const w = S.make('pas', seed);
    const d = w.players[2];
    if (d.guard === guard && (d.o === 0) === square) return w;
  }
  throw new Error('durum bulunamadı');
};
const attempt = (w: any, key: string) => { S.tick(w, { [key]: true }); until(w, () => w.phase !== 'pas' && w.phase !== 'oyun'); return w; };
const right = (g: string) => (g === 'yukari' ? 'sektir' : 'gogus');
const wrong = (g: string) => (g === 'yukari' ? 'gogus' : 'sektir');
const moment = (mode: 'topa' | 'adama') => {
  for (let seed = 1; seed < 300; seed++) { const w = S.make('iki', seed); if (w.players[2].plan === mode) return w; }
  throw new Error('durum bulunamadı');
};
/** Topu savunmacı karar verene dek ileri sür. */
const advance = (w: any) => until(w, () => !!w.players[2].mode, { x: 1 });

describe('G06-10-02 canlı sürüm: pas alıştırması', () => {
  it('eller yukarıda: sektirme geçer, göğüs pası kesilir', () => {
    expect(attempt(open('yukari'), 'sektir').phase).toBe('kazanc');
    const w = attempt(open('yukari'), 'gogus');
    expect([w.phase, w.code, w.ball.owner]).toEqual(['kayip', 'E_PAS_GOGUS', 2]);
  });
  it('eller aşağıda: göğüs pası geçer, sektirme kesilir', () => {
    expect(attempt(open('asagi'), 'gogus').phase).toBe('kazanc');
    const w = attempt(open('asagi'), 'sektir');
    expect([w.phase, w.code]).toEqual(['kayip', 'E_PAS_SEKTIR']);
  });
  it('rakip tam aradaysa iki pas da gövdeye çarpar; yana adım yolu açar', () => {
    for (const guard of ['yukari', 'asagi'] as const) for (const key of ['gogus', 'sektir']) expect(attempt(open(guard, true), key).code).toBe('E_PAS_ARADA');
    const w = open('yukari', true);
    run(w, 60, { z: -1 });
    expect(attempt(w, 'sektir').phase).toBe('kazanc');
  });
  it('kayıptan sonra hemen yeni deneme, seri sıfırlanır', () => {
    const w = attempt(open('yukari'), 'gogus');
    expect(w.streak).toBe(0);
    run(w, 130);
    expect([w.phase, w.ball.owner]).toEqual(['oyun', 0]);
  });
  it('art arda altı doğru pas bölümü bitirir', () => {
    const w = S.make('pas', 7);
    for (let i = 0; i < 12 && !w.done; i++) {
      until(w, () => w.phase === 'oyun' && !w.prev.gogus);
      if (w.players[2].o === 0) run(w, 60, { z: w.players[0].z > 0 ? -1 : 1 });
      attempt(w, right(w.players[2].guard));
      run(w, 90);
    }
    expect([w.done, w.streak]).toEqual([true, S.target(w)]);
  });
  it('her denemede savunmanın yeri değişir', () => {
    const places = new Set(S.PAS.map((r: any) => JSON.stringify(r)));
    expect(places.size).toBeGreaterThanOrEqual(S.target({ level: 'pas' }));
  });
});

describe('G06-10-02 canlı sürüm: ikiye bir', () => {
  it('savunmacı topa gelirse pas, sonra turnike sayı olur', () => {
    const w = moment('topa');
    expect(advance(w)).toBe(true);
    run(w, 20);
    S.tick(w, { [right(w.players[2].guard)]: true });
    expect(until(w, () => w.phase !== 'pas')).toBe(true);
    expect([w.phase, w.ctl, w.code]).toEqual(['oyun', 1, null]);
    expect(until(w, () => S.inRange(w), { x: 1 })).toBe(true);
    S.tick(w, { turnike: true });
    until(w, () => w.layup.t >= S.LAYUP.top - 0.01, { turnike: true });
    until(w, () => w.phase !== 'turnike' && w.phase !== 'sut');
    expect([w.phase, w.wins]).toEqual(['kazanc', 1]);
  });
  it('savunmacı topa gelmişken üstüne sürmek topu kaptırır', () => {
    const w = moment('topa');
    until(w, () => w.phase === 'kayip', { x: 1 });
    expect(w.code).toBe('E_IKI_ZORLA');
  });
  it('savunmacı arkadaşta kalırsa pas tutulur', () => {
    const w = moment('adama');
    advance(w);
    run(w, 90);
    attempt(w, right(w.players[2].guard));
    expect(w.code).toBe('E_IKI_TUTULAN');
  });
  for (const [when, code] of [[0.25, 'E_TURNIKE_ERKEN'], [1.05, 'E_TURNIKE_GEC']] as const) {
    it(`turnikede bırakma anı: ${code}`, () => {
      const w = moment('adama');
      advance(w);
      const side = w.players[0].z >= 0 ? 1 : -1;
      expect(until(w, () => S.inRange(w), { x: 1, z: side * 0.35 })).toBe(true);
      S.tick(w, { turnike: true });
      until(w, () => w.layup.t >= when - 0.01, { turnike: true });
      until(w, () => w.phase === 'kayip');
      expect([w.code, w.streak]).toEqual([code, 0]);
    });
  }
  it('uzaktan turnike başlamaz', () => {
    const w = moment('adama');
    S.tick(w, { turnike: true });
    expect([w.phase, w.fx.some((e: any) => e.k === 'uzak')]).toEqual(['oyun', true]);
  });
});

describe('G06-10-02 canlı sürüm: rastgele oynamak ve metinler', () => {
  it('rastgele düğme ve yön basan oyuncu bölümleri geçemez', () => {
    let r = 1;
    const rnd = () => ((r = (r * 16807) % 2147483647) / 2147483647);
    for (const level of ['pas', 'iki']) {
      let passed = 0;
      for (let seed = 1; seed <= 40; seed++) {
        const w = S.make(level, seed);
        let cur: any = {};
        for (let n = 0; n < 90 * 60 && !w.done; n++) {
          if (n % 12 === 0) cur = { x: rnd() < 0.35 ? 1 : Math.floor(rnd() * 3) - 1, z: Math.floor(rnd() * 3) - 1, gogus: rnd() < 0.15, sektir: rnd() < 0.15, turnike: rnd() < 0.3 };
          S.tick(w, cur);
        }
        passed += w.done ? 1 : 0;
      }
      expect(passed, level).toBeLessThanOrEqual(1);
    }
  });
  it('her hata kodunun tek cümlelik nedeni var', () => {
    const codes = [...readFileSync(join(dir, 'saha.js'), 'utf8').matchAll(/'(E_[A-Z_]+)'/g)].map((m) => m[1]);
    for (const c of new Set(codes)) expect(tr[`why.${c}`], c).toBeTruthy();
  });
});
