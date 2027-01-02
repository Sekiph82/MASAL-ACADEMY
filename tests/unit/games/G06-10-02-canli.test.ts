import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { gamesDir } from '../helpers/game-rules';

const dir = join(gamesDir, 'G06-10-02', 'game-v2');
const win: any = {};
for (const file of ['saha.js', 'ga-kernel.js', 'rules.js']) new Function('window', readFileSync(join(dir, file), 'utf8'))(win);
const S = win.BKSAHA, R = win.GAME_RULES;
const tr = JSON.parse(readFileSync(join(dir, 'i18n', 'tr.json'), 'utf8'));
const LEVELS: string[] = S.ORDER;

const play = (w: any, input: () => any, stop: () => boolean, max = 2000) => { for (let i = 0; i < max && !stop(); i++) S.tick(w, input()); return w; };
const bot = (w: any, stop: () => boolean, max?: number) => play(w, () => S.bot(w), stop, max);
const lost = (w: any) => () => w.phase === 'kayip';
const rng = (seed: number) => () => { seed = (seed * 48271) % 2147483647; return seed / 2147483647; };
/** Rastgele basan çocuk: yarım saniyede bir yön ve düğme değiştirir. */
const randomRun = (level: string, seed: number, seconds: number) => {
  const w = S.make(level, seed), next = rng(seed + 7);
  const keys = ['gogus', 'sektir', 'bas', 'turnike', 'sut', 'degistir', 'tut', 'perde', 'iste'];
  let input: any = {};
  for (let i = 0; i < seconds * 60 && !w.done; i++) {
    if (i % 30 === 0) { input = { x: Math.floor(next() * 3) - 1, z: Math.floor(next() * 3) - 1 }; for (const k of keys) input[k] = next() < 0.2; }
    S.tick(w, input);
  }
  return w;
};

describe('G06-10-02 canlı sürüm: sekiz bölüm', () => {
  it('doğru oyuncu her bölümü planlanan sayıda art arda doğruyla bitirir', () => {
    expect(LEVELS).toHaveLength(8);
    for (const level of LEVELS) for (let seed = 1; seed <= 12; seed++) {
      const w = S.make(level, seed);
      bot(w, () => w.done, 20000);
      expect([level, seed, w.done, w.losses]).toEqual([level, seed, true, 0]);
      expect(w.wins).toBe(S.target(w));
    }
  });
  it('rastgele basan en çok 20 tohumda 1 kez bitirir', () => {
    for (const level of LEVELS) {
      let n = 0;
      for (let seed = 1; seed <= 20; seed++) if (randomRun(level, seed, 60).done) n++;
      expect([level, n <= 1]).toEqual([level, true]);
    }
  }, 60000);
  it('aynı tohum ve aynı girdiyle aynı sonucu verir, dünya JSON olarak saklanır', () => {
    for (const level of LEVELS) {
      const a = randomRun(level, 5, 8), b = randomRun(level, 5, 8);
      expect(JSON.stringify(a)).toBe(JSON.stringify(b));
      expect(JSON.parse(JSON.stringify(a))).toEqual(a);
    }
  });
});

describe('G06-10-02 canlı sürüm: yanlış oyunun doğal sonucu ve nedeni', () => {
  const guard = (level: string, g: string) => {
    for (let seed = 1; seed < 400; seed++) { const w = S.make(level, seed); if (w.players[2].guard === g) return w; }
    throw new Error('durum bulunamadı');
  };
  it('pas: eller yukarıda göğüs pası, aşağıda sektirme kesilir', () => {
    for (const [g, key, code] of [['yukari', 'gogus', 'E_PAS_GOGUS'], ['asagi', 'sektir', 'E_PAS_SEKTIR']]) {
      const w = guard('pas', g);
      // önce pas yolu açılana dek doğru adım atılır, sonra yanlış pas verilir
      for (let i = 0; i < 300; i++) { const a = S.bot(w); if (a.gogus || a.sektir) break; S.tick(w, a); }
      S.tick(w, { [key]: true });
      play(w, () => ({}), lost(w));
      expect(w.code).toBe(code);
    }
  });
  it('top sürme: el değiştirmeden ilerlersen kaptırırsın ya da çizgi kaçar', () => {
    const w = S.make('sur', 2);
    play(w, () => ({ x: 1 }), lost(w));
    expect(['E_SUR_YAKIN', 'E_SUR_CIZGI']).toContain(w.code);
  });
  it('sabit ayak: koşmaya çalışmak hatalı yürümedir', () => {
    const w = S.make('pivot', 1);
    play(w, () => ({ x: 1 }), lost(w));
    expect(w.code).toBe('E_PIVOT_FOOT');
  });
  it('turnike: hemen bırakılan top erken sayılır', () => {
    const w = S.make('turnike', 1);
    play(w, () => S.bot(w), () => S.inRange(w));
    S.tick(w, { turnike: true });
    play(w, () => ({}), lost(w));
    expect(w.code).toBe('E_ATIS_ERKEN');
  });
  it('şut: işarete gelmeden atış olmaz', () => {
    const w = S.make('sut', 1);
    S.tick(w, { sut: true });
    expect(w.phase).toBe('oyun');
  });
  it('perde: perde istemeden üstüne sürmek topu kaptırır', () => {
    const w = S.make('perde', 1);
    play(w, () => ({ x: 1 }), lost(w));
    expect(w.code).toBe('E_PERDE_YOK');
  });
  it('ikiye bir: savunmacının üstüne sürmek topu kaptırır', () => {
    const w = S.make('iki', 1);
    play(w, () => ({ x: 1 }), lost(w));
    expect(['E_IKI_ZORLA', 'E_IKI_USTUNE']).toContain(w.code);
  });
  it('ver-kaç: pas verip beklersen topu kaybedersin', () => {
    const w = S.make('verkac', 1);
    const key = w.players[2].guard === 'yukari' ? 'sektir' : 'gogus';
    S.tick(w, { [key]: true });
    play(w, () => ({}), lost(w));
    expect(w.code).toBe('E_VK_DUR');
  });
  it('her hata kodunun tek cümlelik Türkçe nedeni ve geri dönülecek bölümü var', () => {
    for (const l of R.LEVELS) for (const code of l.errors) {
      expect([code, typeof tr[`why.${code}`]]).toEqual([code, 'string']);
      expect(R.ERROR_TO_LEVEL[code]).toBeTruthy();
    }
    for (const key of Object.keys(tr)) if (key.startsWith('why.')) expect(Object.keys(R.ERROR_TO_LEVEL)).toContain(key.slice(4));
  });
  it('her bölümün ekran metinleri tam', () => {
    for (const level of LEVELS) for (const part of ['title', 'menuNote', 'goal', 'how', 'intro', 'case1', 'case2', 'introEnd', 'count', 'win', 'done']) expect([level, part, !!tr[`${level}.${part}`]]).toEqual([level, part, true]);
    for (const l of R.LEVELS) for (const b of l.buttons) expect(tr[`btn.${b}`]).toBeTruthy();
  });
});

describe('G06-10-02 canlı sürüm: çekirdek ve kayıt', () => {
  it('oyun çekirdeği yapı tanığıyla sekiz bölümü kazanır, resmi kazanım kodları kullanır', () => {
    const witness = R.structureWitness();
    const game = win.GAKernel(R);
    game.api.reset(witness.routes[0].seed);
    for (const a of witness.routes[0].actions) game.api.step(a);
    expect(game.api.status()).toBe('won');
    for (const l of R.LEVELS) expect(l.outcomeIds.every((id: string) => /^G6-BES-1[4-7]$/.test(id))).toBe(true);
  }, 60000);
  it('eski sürümün kayıtları açılır: yeni bölümler bitmiş sayılmaz, eski liste saklanır', () => {
    const saves = JSON.parse(readFileSync(join(gamesDir, '..', '..', 'tests', 'unit', 'games', 'G06-10-02.live-saves.json'), 'utf8'));
    expect(saves.length).toBeGreaterThan(5);
    for (const save of saves) {
      const back = R.restored(save);
      expect(back).toBeTruthy();
      expect(back.bitti.some(Boolean)).toBe(false);
      expect(back.eski.surum).toBeGreaterThanOrEqual(1);
    }
    expect(R.restored({ nonsense: true })).toBeNull();
    expect(R.restored(null)).toBeNull();
  });
  it('kendi kaydı ilerlemeyi ve sesi korur', () => {
    const game = win.GAKernel(R);
    game.api.reset(3);
    game.S.bitti[0] = true; game.S.open[1] = true; game.S.mute = true;
    const back = R.restored(game.api.snapshot());
    expect([back.bitti[0], back.open[1], back.mute]).toEqual([true, true, true]);
  });
});
