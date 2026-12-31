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
const SEEDS = Array.from({ length: 60 }, (_, i) => i + 1);
const ids = (S: any): string[] => R.actions(S).map((a: any) => a.id);
const act = (S: any, id: string) => { expect(ids(S), `${S.li + 1} ${S.step}: ${id}`).toContain(id); R.apply(S, { id }); return S.events; };
const good = (S: any): string => [...R.goodActions(S)][0] as string;
const kinds: string[] = R.LEVELS.map((l: any) => l.kind);
/** kind görevinin oyna adımına doğru yoldan gel. */
const at = (kind: string, seed = 1) => {
  const S = fresh(seed), li = kinds.indexOf(kind);
  let n = 0;
  while (!(S.li === li && S.step === 'play') && n++ < 3000) R.apply(S, { id: good(S) });
  expect(S.li).toBe(li);
  return S;
};
const attempt = (events: any[]) => events.find((e) => e.type === 'attempt')?.payload;
const solveTask = (S: any) => { let n = 0; while (S.step === 'play' && n++ < 200) act(S, good(S)); return S; };

describe('görevler', () => {
  it('20 görev, 20 ayrı eylem; 1–17 program kazanımı, 18–20 zenginleştirme', () => {
    expect(R.LEVELS).toHaveLength(20);
    expect(new Set(kinds).size).toBe(20);
    expect(R.LEVELS.filter((l: any) => l.enrichment).map((l: any) => l.kind)).toEqual(['donustur', 'caz', 'yanki']);
  });
  it('doğru yol her tohumda baştan sona biter, hiçbir görev yinelenmez ve atlanmaz', () => {
    for (const seed of SEEDS) {
      const S = fresh(seed);
      for (const id of R.solve(S)) act(S, id);
      expect(R.status(S)).toBe('won');
      expect(S.records).toHaveLength(20);
      expect(S.records.every((r: any) => r.clean && r.repeats === 0)).toBe(true);
    }
  });
  it('yinelenen örnek ve yeni oyun başka bir düzen verir', () => {
    const changes: Record<string, Set<string>> = {};
    for (const seed of SEEDS) for (const kind of kinds) (changes[kind] ??= new Set()).add(JSON.stringify(R.TASKS[kind].make((tools(seed * 31 + 5) as any).rand ?? Math.random, 0)));
    for (const kind of kinds) expect(changes[kind]!.size, kind).toBeGreaterThan(2);
  });
  it('1. görevde gelenler, sayıları ve hiçbirine ait olmayan çalgı değişir', () => {
    const w = SEEDS.map((s) => fresh(s).w.order as string[]);
    expect(new Set(w.map((o) => o.length)).size).toBeGreaterThan(2);
    for (const o of w) expect(o.some((id) => !R.HOME[id])).toBe(true);
    expect(new Set(w.map((o) => [...o].sort().join())).size).toBeGreaterThan(30);
  });
});

describe('yanlışlar', () => {
  it('her görevde yanlış sonucun nedeni yazılıdır, hata kodu göreve eşlenir, ardından yardımsız yeni örnek gelir', () => {
    for (const kind of kinds) {
      let seen = 0;
      for (let seed = 1; seed <= 40 && !seen; seed++) {
        const S = at(kind, seed), rand = tools(seed + 900);
        for (let i = 0; i < 300 && !seen; i++) {
          const list = ids(S).filter((x) => !['listen', 'demo'].includes(x));
          if (list.includes('go') && R.TASKS[kind].check(S.w)) {
            const a = attempt(act(S, 'go')); seen = 1;
            expect(a.correct).toBe(false);
            expect(R.ERROR_TO_LEVEL[a.errorCode], a.errorCode).toBe(R.LEVELS[S.li].id);
            expect(manifest.levels[S.li].errorCodes).toContain(a.errorCode);
            expect(tr['no.' + S.why.key], `${kind} no.${S.why.key}`).toBeTruthy();
            act(S, 'fix'); solveTask(S);
            expect(S.why).toBeNull();
            const li = S.li; act(S, 'next');
            expect(S.li, `${kind}: atlanmaz`).toBe(li); expect(S.n).toBe(1); expect(S.step).toBe('play');
            solveTask(S); act(S, 'next');
            expect(S.records[li]).toMatchObject({ clean: false, repeats: 1 });
            break;
          }
          const rest = list.filter((x) => x !== 'go' && x !== 'undo');
          const pick = rest.length ? rest : list;
          if (!pick.length) break;
          act(S, pick[rand.int(0, pick.length - 1)] as string);
          if (S.step !== 'play') break;
        }
      }
      expect(seen, `${kind}: yanlış yol bulunamadı`).toBe(1);
    }
  }, 60000);
  it('oynarken örneğe dönmek yardım sayılır ve görev başka örnekle yinelenir', () => {
    const S = at('davet', 3);
    expect(act(S, 'demo').some((e: any) => e.type === 'hint_used')).toBe(true);
    solveTask(S); act(S, 'next');
    expect(S.li).toBe(kinds.indexOf('davet')); expect(S.n).toBe(1);
  });
  it('rastgele dokunmak görev geçirmez (ilk denemede doğru oranı düşük)', () => {
    for (const kind of kinds) {
      const T = R.TASKS[kind];
      let ok = 0;
      for (let i = 0; i < 300; i++) {
        let x = i * 7919 + 13;
        const rnd = () => (x = (x * 48271) % 2147483647) / 2147483647;
        const w = T.make(rnd, 0);
        for (let k = 0; k < 150; k++) {
          const acts = T.acts(w);
          if (!acts.length || (T.ready(w) && rnd() < 0.15)) break;
          T.apply(w, acts[Math.floor(rnd() * acts.length)]);
        }
        if (T.ready(w) && !T.check(w)) ok++;
      }
      expect(ok / 300, kind).toBeLessThan(0.3);
    }
  }, 60000);
});

describe('konu', () => {
  it('takımlar program s.79 listeleriyle uyumlu', () => {
    expect([...R.ENS.tasavvuf].sort()).toEqual(['bendir', 'kudum', 'ney', 'rebap']);
    expect(R.ENS.mehter).toEqual(expect.arrayContaining(['kos', 'nakkare', 'zurna', 'davul', 'zil', 'kudum']));
    expect(R.homes('ney').sort()).toEqual(['sanat', 'tasavvuf']);
    expect(R.decided(['davul'])).toEqual(['mehter', 'halk']);
    expect(R.decided(['davul', 'baglama'])).toEqual(['halk']);
  });
  it('dört kapıda kanıt görülmeden karar verilemez', () => {
    const S = at('kapi', 2), c = S.w.cases[0];
    act(S, 'gate-' + c.door);
    act(S, good(S)); while (S.w.i < 2) act(S, good(S));
    act(S, 'go');
    expect(S.why.code).toBe('E_KAPI_KANIT');
  });
});

describe('kayıt', () => {
  it('her adımdan alınan kayıt JSON olarak geri okunup biter', () => {
    const S = fresh(11);
    let n = 0;
    while (!S.done) {
      if (n++ % 9 === 0) { const copy = JSON.parse(JSON.stringify(S)); for (const id of R.solve(copy)) R.apply(copy, { id }); expect(copy.done).toBe(true); expect(copy.records).toHaveLength(20); }
      act(S, good(S));
    }
  }, 30000);
});

describe('müzik ve metin', () => {
  it('her görevde kullanılan her çalgının bir bölümü ve adı var', () => {
    for (const side of ['mehter', 'bando', 'halk', 'sanat', 'tasavvuf']) for (const id of R.ENS[side] ?? ['trompet', 'tuba', 'trampet', 'davul', 'zil']) {
      expect(music.part(id, side).length, `${side} ${id}`).toBeGreaterThan(0);
      expect(tr['name.' + id], id).toBeTruthy();
    }
  });
  it('her görevin başlığı, tanıtımı, amacı, doğrusu ve düğmesi yazılı; varlıklar tam', () => {
    for (const k of kinds) for (const p of ['title', 'learn', 'goal', 'ok', 'act.go']) expect(tr[`${p}.${k}`], `${p}.${k}`).toBeTruthy();
    for (const a of JSON.parse(read('game', 'assets', 'manifest.json')).assets) expect(existsSync(join(dir, 'game', 'assets', a.path)), a.path).toBe(true);
  });
});
