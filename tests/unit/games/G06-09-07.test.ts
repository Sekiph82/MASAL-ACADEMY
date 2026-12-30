// Dünya Müziği (G06-09-07) — kural, konu ve müzik verisi testleri. Ses çalmaz: music.js yalnız veri olarak okunur.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { gamesDir, loadRules, tools } from '../helpers/game-rules';

const ID = 'G06-09-07', dir = join(gamesDir, ID), R = loadRules(ID);
const read = (...p: string[]) => readFileSync(join(dir, ...p), 'utf8');
const tr = JSON.parse(read('game', 'i18n', 'tr.json')), manifest = JSON.parse(read('masal.json'));
const music = (() => { const win: any = {}; new Function('window', read('game', 'music.js'))(win); return win.MEYDAN_MUSIC; })();
const fresh = (seed = 1): any => ({ _rng: 1, seed, turn: 0, log: [], ...R.init(seed, tools(seed)) });
const SEEDS = Array.from({ length: 80 }, (_, i) => i + 1);
const ids = (S: any): string[] => R.actions(S).map((a: any) => a.id);
const act = (S: any, id: string) => { expect(ids(S), `${S.step}: ${id}`).toContain(id); R.apply(S, { id }); return S.events; };
const good = (S: any): string => [...R.goodActions(S)][0] as string;
const until = (S: any, step: string) => { let n = 0; while (S.step !== step && n++ < 100) act(S, good(S)); expect(S.step).toBe(step); return S; };
const place = (S: any, id: string, side: string) => { act(S, 'pick-' + id); act(S, 'to-' + side); };
const build = (seed: number, override: Record<string, string> = {}) => {
  const S = until(fresh(seed), 'build');
  for (const id of R.INSTRUMENTS) place(S, id, override[id] ?? R.want(id));
  return S;
};
const attempt = (events: any[]) => events.find((e) => e.type === 'attempt').payload;

describe('konu', () => {
  it('takımlar program s.79 listeleriyle uyumlu: davul ve zil ortak, gerisi tek takıma ait', () => {
    expect(R.roster('mehter').sort()).toEqual(['davul', 'kos', 'nakkare', 'zil', 'zurna']);
    expect(R.roster('bando').sort()).toEqual(['davul', 'trampet', 'trompet', 'tuba', 'zil']);
    expect(R.INSTRUMENTS.filter((id: string) => R.HOME[id] === 'ortak').sort()).toEqual(['davul', 'zil']);
  });
  it('her çalgının adı ve yanlış yerleştirme açıklaması var', () => {
    for (const id of R.INSTRUMENTS) { expect(tr['name.' + id], id).toBeTruthy(); expect(tr['no.' + id].length, id).toBeGreaterThan(30); }
  });
});

describe('akış', () => {
  it('doğru yol her tohumda biter, atlama yok, hepsi yardımsız sayılır', () => {
    for (const seed of SEEDS) {
      const S = fresh(seed);
      for (const id of R.solve(S)) { expect(R.tags(S, { id }).every((x: string) => x.endsWith(':follow'))).toBe(true); act(S, id); }
      expect(R.status(S)).toBe('won');
      expect(S.records.map((r: any) => r.id)).toEqual(['kur', 'golge1', 'golge2', 'golge3', 'golge4']);
      expect(S.records.every((r: any) => r.clean)).toBe(true);
    }
  });
  it('iki gösteri izlenmeden takım kurulamaz; hepsi yerleşmeden geçit başlamaz', () => {
    const S = fresh(3);
    expect(ids(S)).not.toContain('start');
    act(S, 'watch-mehter'); expect(ids(S)).not.toContain('start');
    act(S, 'watch-bando'); act(S, 'start');
    for (const id of R.INSTRUMENTS.slice(0, 7)) place(S, id, R.want(id));
    expect(ids(S)).not.toContain('march');
  });
  it('aynı tohum aynı perdeleri verir; tohumlar sıralamayı ve perdeleri değiştirir', () => {
    expect(fresh(9).rounds).toEqual(fresh(9).rounds);
    expect(new Set(SEEDS.map((s) => fresh(s).order.join())).size).toBeGreaterThan(40);
    expect(new Set(SEEDS.map((s) => fresh(s).rounds[0].type))).toEqual(new Set(['mehter', 'kopru', 'bando']));
  });
  it('perde türü ile içindeki çalgılar tutarlı; dört perde dört ayrı küme, üç tür de var', () => {
    for (const seed of SEEDS) {
      const { rounds } = fresh(seed);
      expect(new Set(rounds.map((r: any) => r.key)).size).toBe(4);
      expect(new Set(rounds.map((r: any) => r.type)).size).toBe(3);
      for (const r of rounds) {
        const own = r.set.filter((id: string) => R.HOME[id] !== 'ortak');
        if (r.type === 'kopru') expect(own).toEqual([]); else expect(own.map((id: string) => R.HOME[id])).toEqual([r.type]);
      }
    }
  });
});

describe('yanlışlar', () => {
  it.each([['kos', 'bando', 'E_MEHTER_OZEL'], ['zurna', 'kopru', 'E_MEHTER_OZEL'], ['tuba', 'mehter', 'E_BANDO_OZEL'], ['davul', 'mehter', 'E_ORTAK'], ['zil', 'bando', 'E_ORTAK']])('%s → %s: %s', (id, side, code) => {
    const S = build(4, { [id]: side });
    const a = attempt(act(S, 'march'));
    expect(a).toMatchObject({ correct: false, errorCode: code });
    expect(manifest.levels[0].errorCodes).toContain(code);
    expect(S.wrong).toBe(id);
    act(S, 'fix'); expect(S.place[id]).toBe(side); // yerler korunur, yalnız yanlış olan düzeltilir
    place(S, id, R.want(id));
    expect(attempt(act(S, 'march')).correct).toBe(true);
    expect(S.records[0]).toMatchObject({ clean: false });
  });
  it('gösteriyi kurarken yeniden izlemek yardım sayılır', () => {
    const S = until(fresh(2), 'build');
    expect(act(S, 'watch-mehter').some((e: any) => e.type === 'hint_used')).toBe(true);
    for (const id of R.INSTRUMENTS) place(S, id, R.want(id));
    expect(attempt(act(S, 'march')).hintLevel).toBe(1);
    expect(S.records[0].clean).toBe(false);
  });
  it('yanlış sancak açıklanır, aynı türden başka çalgılarla bir perde daha gelir', () => {
    for (const seed of SEEDS.slice(0, 20)) {
      const S = until(fresh(seed), 'curtain'), r = S.rounds[0];
      const wrong = R.SIDES.find((x: string) => x !== r.type);
      const a = attempt(act(S, 'gate-' + wrong));
      expect(a.errorCode).toBe(r.type === 'kopru' ? 'E_GOLGE_ORTAK' : 'E_GOLGE_AYIRT');
      expect(S.rounds).toHaveLength(5);
      expect(S.rounds[4].type).toBe(r.type);
      expect(S.rounds[4].key).not.toBe(r.key);
      while (!S.done) act(S, good(S));
      expect(S.records).toHaveLength(6);
    }
  });
  it('rastgele dokunmak yardımsız ustalık vermez', () => {
    let clean = 0;
    for (const seed of SEEDS) {
      const S = fresh(seed), rand = tools(seed + 500);
      for (let i = 0; i < 600 && !S.done; i++) { const list = ids(S).filter((x) => x !== 'listen'); act(S, list[rand.int(0, list.length - 1)] as string); }
      if (S.done && S.records.every((r: any) => r.clean)) clean++;
    }
    expect(clean).toBe(0);
  }, 30000); // yüklü makinede 5 sn yetmiyor
});

describe('kayıt', () => {
  it('her adımdan alınan kayıt JSON olarak geri okunup aynı biçimde biter', () => {
    const S = fresh(11);
    while (!S.done) {
      const copy = JSON.parse(JSON.stringify(S));
      for (const id of R.solve(copy)) R.apply(copy, { id });
      expect(copy.done).toBe(true);
      expect(copy.records).toHaveLength(5);
      act(S, good(S));
    }
  });
});

describe('müzik ve metin', () => {
  it('her takımın her çalgısının dört ölçülük bölümü var; vuruşlar görünür noktalarla aynı veriden', () => {
    for (const side of ['mehter', 'bando']) for (const id of R.roster(side)) {
      expect(music.PARTS[side][id], `${side} ${id}`).toHaveLength(32);
      expect(music.PARTS[side][id].slice(0, 8).some(Boolean)).toBe(true);
      expect(music.PARTS[side][id].every((v: number) => Number.isFinite(v))).toBe(true);
    }
  });
  it('perde arkasında ortak çalgılar iki takımda da aynı, nötr vuruşu çalar', () => {
    expect(Object.keys(music.PARTS.perde).sort()).toEqual(['davul', 'zil']);
  });
  it('geçit önce mehter, sonra bando, sonunda hepsi birlikte', () => {
    const cast = music.paradeCast(R.roster);
    expect(cast(0).map((x: any) => x.side)).toEqual(Array(5).fill('mehter'));
    expect(cast(32).map((x: any) => x.side)).toEqual(Array(5).fill('bando'));
    expect(new Set(cast(64).map((x: any) => x.id)).size).toBe(8);
  });
  it('dil anahtarları ve varlık manifesti tam', () => {
    const src = read('game', 'main.js');
    for (const m of src.matchAll(/\bt\('([a-z]+(?:\.[a-z]+)+)'/g)) expect(tr[m[1]!], m[1]).toBeTruthy();
    for (const side of R.SIDES) for (const k of ['zone', 'go', 'gate']) expect(tr[`${k}.${side}`]).toBeTruthy();
    for (const a of JSON.parse(read('game', 'assets', 'manifest.json')).assets) expect(existsSync(join(dir, 'game', 'assets', a.path)), a.path).toBe(true);
  });
});
