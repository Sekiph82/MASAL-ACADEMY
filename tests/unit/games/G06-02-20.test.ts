import { describe, expect, it } from 'vitest';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gamesDir, loadRules, tools } from '../helpers/game-rules';

const ID = 'G06-02-20';
const dir = join(gamesDir, ID);
const R = loadRules(ID);
const tr = JSON.parse(readFileSync(join(dir, 'game', 'i18n', 'tr.json'), 'utf8')) as Record<string, string>;
type S = Record<string, any>;
const fresh = (seed = 3): S => ({ _rng: 1, seed, turn: 0, log: [], ...R.init(seed, tools(seed)) });
const legal = (s: S): string[] => [...R.actions(s)].map((a: any) => (typeof a === 'string' ? a : a.id));
const play = (s: S, ...ids: string[]) => {
  for (const id of ids) {
    expect(legal(s), `${s.step}: ${id}`).toContain(id);
    R.apply(s, { id }, tools(s.seed));
  }
  return s;
};
const good = (s: S) => [...R.goodActions(s)][0] as string;
const until = (s: S, stop: (s: S) => boolean) => {
  for (let n = 0; n < 300 && !stop(s) && !s.done; n++) play(s, good(s));
  return s;
};
// Bir işin bütün avlu düzenlerini veren (tohum, tekrar) çiftleri.
const variants = (id: string): [number, number][] => {
  const found = new Map<number, [number, number]>();
  for (let seed = 1; found.size < R.LAYOUTS[id].length && seed < 500; seed++) {
    const layout = R.jobOf({ id, again: 0 }, seed).layout as number;
    if (!found.has(layout)) found.set(layout, [seed, 0]);
  }
  expect(found.size, id).toBe(R.LAYOUTS[id].length);
  return [...found.values()];
};
// Kamera doğrultusunda engel var mı (kural motorunun gölge sorgusu aynı ışın testini kullanır).
const blocks = (p: number[], d: number[], o: any) => {
  let t0 = 0.05, t1 = 1e9;
  for (let i = 0; i < 3; i++) {
    let a = (o.min[i] - p[i]!) / d[i]!, c = (o.max[i] - p[i]!) / d[i]!;
    if (a > c) [a, c] = [c, a];
    t0 = Math.max(t0, a); t1 = Math.min(t1, c);
  }
  return t0 <= t1;
};
const at = (id: string, step: string, seed = 3) => until(fresh(seed), (s) => s.queue[s.ti].id === id && s.step === step);
const build = (s: S, dev: string, spot: string, aku = false, dir_?: string) => {
  if (s.build.dev !== dev) play(s, `dev-${dev}`);
  if (s.build.spot !== spot) play(s, `spot-${spot}`);
  if (s.build.aku !== aku) play(s, 'aku');
  for (let i = 0; dir_ && i < 3 && s.build.dir !== dir_; i++) play(s, 'turn');
  play(s, 'run');
  return s.res;
};

describe(`${ID} güneş ve gölge`, () => {
  it('güneş doğudan doğar, öğlen güneyde, batıdan batar', () => {
    expect(R.sunDir(6)[0]).toBeGreaterThan(0.99);
    expect(Math.abs(R.sunDir(12)[0])).toBeLessThan(1e-9);
    expect(R.sunDir(12)[2]).toBeGreaterThan(0.5);
    expect(Math.asin(R.sunDir(12)[1]) * 180 / Math.PI).toBeCloseTo(51, 0);
    expect(R.sunDir(18)[0]).toBeLessThan(-0.99);
  });
  it('yerdeki gölge resmi her iş, her düzen, her yer ve saat için kuralla aynı', () => {
    const G = R.GRID, map = new Uint8Array(G.nx * G.nz);
    const cell = (x: number, z: number) => [Math.floor((x - G.x0) / G.step), Math.floor((z - G.z0) / G.step)] as const;
    let checked = 0, shaded = 0;
    for (const id of Object.keys(R.LAYOUTS)) for (const [seed, again] of variants(id)) {
      const q = R.jobOf({ id, again }, seed);
      for (let hour = 7; hour <= 17; hour += 1) {
        R.shadeMap(q, hour, G, map);
        for (const sp of q.spots) {
          if (sp.roof) continue;
          const [i, j] = cell(sp.p[0], sp.p[2]);
          const centre = [G.x0 + (i + 0.5) * G.step, 0.15, G.z0 + (j + 0.5) * G.step];
          expect(map[j * G.nx + i], `${id}/${q.layout} ${sp.id} ${hour}`).toBe(R.lit(q, { p: centre }, hour) ? 0 : 1);
          expect(R.lit(q, sp, hour), `${id}/${q.layout} ${sp.id} ${hour} orta`).toBe(map[j * G.nx + i] === 0);
          checked++; shaded += map[j * G.nx + i] ?? 0;
        }
      }
    }
    expect(checked).toBeGreaterThan(300);
    expect(shaded).toBeGreaterThan(50);
  });
  it('her yer kameradan görünür', () => {
    for (const id of Object.keys(R.LAYOUTS)) for (const [seed, again] of variants(id)) {
      const q = R.jobOf({ id, again }, seed);
      const yayla = id === 'T7', roofSun = q.spots[0].profile;
      const walled = (side: number) => q.spots.some((s: any) => !s.roof && (s.profile === 'az' || s.profile === 'tam') && s.p[0] * side > 0);
      const az = ((yayla ? (roofSun === 'sabah' ? 38 : roofSun === 'ogleden' ? -38 : 8) : walled(-1) ? (walled(1) ? 0 : -9) : 11) * Math.PI) / 180, el = ((yayla ? 27 : 23) * Math.PI) / 180;
      const d = [Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)];
      for (const sp of q.spots) for (const o of q.occ.filter((x: any) => !(sp.own && x.own))) {
        expect(blocks(sp.p, d, o), `${id}/${q.layout} ${sp.id} örten ${o.art}`).toBe(false);
      }
    }
  });
  it('her düzende tek doğru yer var; çatı çoğu zaman doğru değil; her tekrarda doğru yer değişebilir', () => {
    let roof = 0, total = 0;
    for (const id of Object.keys(R.LAYOUTS)) {
      const places = new Set<string>();
      for (const [seed, again] of variants(id)) {
        const q = R.jobOf({ id, again }, seed), sols = R.solutions(q);
        const at_ = [...new Set(sols.map((x: any) => x.spot))] as string[];
        expect(at_.length, `${id}/${q.layout}`).toBe(1);
        expect(new Set(sols.map((x: any) => x.dev)).size).toBe(1);
        places.add(at_[0]!); total++; roof += q.spots[0].id === at_[0] ? 1 : 0;
      }
      expect(places.size, id).toBeGreaterThan(1);
    }
    expect(roof / total).toBeLessThanOrEqual(1 / 3);
  });
  it('yaylada bir düzende doğuya, öbüründe batıya çevirmek gerekir', () => {
    const dirs = new Set<string>();
    for (const [seed, again] of variants('T7')) {
      const sols = R.solutions(R.jobOf({ id: 'T7', again }, seed));
      if (sols.length === 1) dirs.add(sols[0].dir);
    }
    expect([...dirs].sort()).toEqual(['bati', 'dogu']);
  });
});

describe(`${ID} akü, israf ve öğretici yanlışlar`, () => {
  const good3 = (id: string) => { const s = at(id, 'build'); return { s, sol: R.solutions(R.job(s))[0] }; };
  it('çalışan düzeneğe takılan gereksiz akü sonucu bozmaz: iş görür, yalnız israftır', () => {
    for (const id of ['T2', 'T4', 'T5']) {
      const { s, sol } = good3(id);
      const res = build(s, sol.dev, sol.spot, true);
      expect(res.ok, id).toBe(true);
      expect(res.waste, id).toBe(true);
      expect(res.err, id).toBeNull();
      const dry = R.simulate(R.job(s), { dev: sol.dev, spot: sol.spot, aku: false, dir: 'guney' });
      expect([res.temp, res.cook, res.day]).toEqual([dry.temp, dry.cook, dry.day]);
      expect(legal(s)).toContain('fix');
      expect(s.miss).toBe(true);
    }
  });
  it('düzenek değişince akü sökülür', () => {
    const s = at('T2', 'build');
    play(s, 'aku', 'dev-panel');
    expect(s.build.aku).toBe(false);
    play(s, 'aku', 'dev-isitici');
    expect(s.build.aku).toBe(false);
  });
  const causes: [string, (q: any, sp: any) => [string, boolean] | null, string][] = [
    ['T2', (_q, sp) => (sp.profile === 'az' || sp.profile === 'tam' ? ['isitici', false] : null), 'E_GOLGE'],
    ['T2', () => ['panel', false], 'E_PANEL_SU'],
    ['T2', () => ['ocak', false], 'E_CIHAZ'],
    ['T3', (_q, sp) => (!sp.block ? ['panel', false] : null), 'E_GECE'],
    ['T3', () => ['isitici', false], 'E_SU_PANEL'],
    ['T4', (_q, sp) => (sp.block === 'merdiven' ? ['ocak', false] : null), 'E_ULASIM'],
    ['T5', (_q, sp) => (sp.block === 'onarim' ? ['panel', false] : null), 'E_ONARIM'],
  ];
  it.each(causes)('%s → %#: %s', (id, pick, code) => {
    let seen = 0;
    for (const [seed, again] of variants(id)) {
      const q = R.jobOf({ id, again }, seed);
      for (const sp of q.spots) {
        const w = pick(q, sp);
        if (!w) continue;
        const res = R.simulate(q, { dev: w[0], spot: sp.id, aku: w[1], dir: 'guney' });
        if (sp.block && !['E_PANEL_SU', 'E_SU_PANEL', 'E_CIHAZ'].includes(code) && code !== 'E_ULASIM' && code !== 'E_ONARIM') continue;
        expect(res.ok).toBe(false);
        expect(res.err).toBe(code);
        expect(R.ERROR_TO_LEVEL[code]).toBe('G06-02-20-L01');
        seen++;
      }
    }
    expect(seen).toBeGreaterThan(0);
  });
  it('yanlıştan sonra aynı kurulum yeniden yürütülemez', () => {
    const s = at('T2', 'build');
    build(s, 'panel', 'sol');
    play(s, 'fix');
    expect(legal(s)).not.toContain('run');
    play(s, 'dev-isitici');
    expect(legal(s)).toContain('run');
  });
});

describe(`${ID} yeni fikirler`, () => {
  it('bir oyunda iki ayrı fikir gelir; kararlar olur / şartla / olmaz arasında değişir', () => {
    const seen = new Set<string>();
    for (let seed = 1; seed <= 12; seed++) {
      const a = R.jobOf({ id: 'T6', again: 0 }, seed), b = R.jobOf({ id: 'T8', again: 0 }, seed);
      expect(a.idea).not.toBe(b.idea);
      seen.add(R.IDEAS[a.idea].verdict); seen.add(R.IDEAS[b.idea].verdict);
    }
    expect([...seen].sort()).toEqual(['olmaz', 'olur', 'sart']);
  });
  it('karar, neden ve yarar/sınır doğru olmadan geçilmez; yanlışın açıklaması vardır', () => {
    const s = at('T6', 'verdict');
    const idea = R.job(s).idea, right = R.IDEAS[idea].verdict, wrong = R.VERDICTS.find((v: string) => v !== right)!;
    play(s, `idea-${wrong}`);
    expect(s.step).toBe('verdict');
    expect(tr[`idea.${idea}.v.${wrong}`]).toBeTruthy();
    play(s, `idea-${right}`, `why-${R.IDEAS[idea].why[1]}`);
    expect(s.step).toBe('reason');
    play(s, `why-${R.IDEAS[idea].why[0]}`, `why-${R.IDEAS[idea].more[0]}`);
    expect(s.step).toBe('said');
    play(s, 'next');
    expect(s.records.at(-1).clean).toBe(false);
  });
  it('seçeneklerde doğru olan boyundan tanınmaz', () => {
    const lists = [...Object.entries(R.IDEAS).flatMap(([k, v]: [string, any]) => [v.why.map((w: string) => tr[`idea.${k}.why.${w}`]), v.more.map((w: string) => tr[`idea.${k}.more.${w}`])]), R.WHY.T5.map((w: string) => tr[`T5.why.${w}`])];
    for (const list of lists) {
      const len = list.map((x: string) => x.length);
      expect(Math.max(...len) - Math.min(...len), list[0]).toBeLessThan(14);
      expect(len[0], list[0]).toBeLessThan(Math.max(...len));
    }
  });
});

describe(`${ID} akış, tekrar, kayıt`, () => {
  it('doğru oynanış 8 işi tekrarsız bitirir; aynı tohum aynı durumu verir', () => {
    const a = until(fresh(5), () => false), b = until(fresh(5), () => false);
    expect(a.done).toBe(true);
    expect(a.records).toHaveLength(8);
    expect(a.records.every((r: any) => r.clean)).toBe(true);
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
    expect(R.status(a)).toBe('won');
  });
  it('yanlışlı biten iş hemen ardından, başka doğru yerle yeniden gelir', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const s = at('T2', 'build', seed);
      const before = R.solutions(R.job(s))[0];
      build(s, 'panel', before.spot);
      play(s, 'fix');
      build(s, before.dev, before.spot);
      play(s, 'next');
      expect(s.queue[s.ti]).toEqual({ id: 'T2', again: 1 });
      expect(R.solutions(R.job(s))[0].spot, `tohum ${seed}`).not.toBe(before.spot);
    }
  });
  it('bir iş en çok iki kez daha gelir; oturum 11 işi geçmez', () => {
    const s = fresh(4);
    for (let n = 0; n < 600 && !s.done; n++) {
      if (s.step === 'build' && !s.hint && legal(s).includes('hint')) play(s, 'hint');
      else play(s, good(s));
    }
    expect(s.done).toBe(true);
    expect(s.queue.length).toBeLessThanOrEqual(11);
    for (const id of ['T2', 'T3']) expect(s.queue.filter((e: any) => e.id === id).length).toBeLessThanOrEqual(3);
  });
  it('yapılan kayıt geri yüklenebilir, eski ve bozuk kayıt reddedilir', () => {
    const s = at('T4', 'build');
    expect(R.validSave(JSON.parse(JSON.stringify(s)))).toBe(true);
    expect(R.validSave({ ...JSON.parse(JSON.stringify(s)), v: 1 })).toBe(false);
    expect(R.validSave(null)).toBeFalsy();
  });
});

describe(`${ID} tahmin botları`, () => {
  const want: Record<string, string> = { sicak: 'isitici', gece: 'panel', ogle: 'ocak', gunduz: 'panel' };
  const measure = (pick: (q: any, rand: ReturnType<typeof tools>, tried: Set<string>, t: number) => any) => {
    let first = 0, three = 0, total = 0;
    for (let seed = 1; seed <= 1500; seed++) {
      const rand = tools(seed + 9000);
      for (const id of Object.keys(R.LAYOUTS)) {
        const q = R.jobOf({ id, again: 0 }, seed), tried = new Set<string>();
        total++;
        for (let t = 0; t < 3; t++) {
          const b = pick(q, rand, tried, t);
          tried.add(JSON.stringify(b));
          const res = R.simulate(q, b);
          if (res.ok && !res.waste) { three++; if (!t) first++; break; }
        }
      }
    }
    return { first: first / total, three: three / total };
  };
  it('rastgele seçen üç denemede beşte birden az çözer', { timeout: 60000 }, () => {
    const r = measure((q, rand, tried) => { let b; do { b = rand.pick([...R.combos(q)]); } while (tried.has(JSON.stringify(b))); return b; });
    console.log(`bot rastgele ${JSON.stringify(r)}`);
    expect(r.three).toBeLessThan(0.2);
  });
  it('"adı uyan düzenek + çatı + gece akü" alışkanlığı ilk denemede üçte biri geçemez', { timeout: 60000 }, () => {
    const r = measure((q, _r, _t, t) => ({ dev: want[q.need], spot: q.spots[0].id, aku: q.need === 'gece', dir: ['guney', 'bati', 'dogu'][q.turn ? t : 0] }));
    console.log(`bot çatı ${JSON.stringify(r)}`);
    expect(r.first).toBeLessThanOrEqual(1 / 3);
  });
});

describe(`${ID} metin ve varlık`, () => {
  it('her hata, yer ve iş metni var; yasak sözcük yok', () => {
    for (const id of ['T1', 'T2', 'T3', 'T4', 'T5', 'T7']) {
      const q = R.jobOf({ id, again: 0 });
      for (const k of [`${id}.title`, id === 'T5' ? 'T5.need.sabah' : `${id}.need`, `who.${q.who}`]) expect(tr[k], k).toBeTruthy();
      for (const sp of q.spots ?? []) expect(tr[`spot.${sp.id}`], sp.id).toBeTruthy();
      if (id !== 'T1') for (const k of [id === 'T5' ? 'f1.sabah' : 'f1', 'f2', 'hint', 'ok', 'say.ok', 'say.no', 'say.block', 'say.waste']) expect(tr[`${id}.${k}`], `${id}.${k}`).toBeTruthy();
    }
    for (const code of R.CODES.filter((c: string) => !['E_CIHAZ', 'E_BOSA', 'E_FIKIR', 'E_GEREKCE'].includes(c))) expect(tr[`err.${code}`], code).toBeTruthy();
    for (const k of ['sicak', 'gece', 'gunduz', 'ogle.panel', 'ogle.isitici']) expect(tr[`err.E_CIHAZ.${k}`], k).toBeTruthy();
    expect(Object.values(tr).join(' ').toLocaleLowerCase('tr')).not.toMatch(/(^|[^a-zçğıöşü])(can|kalp)(ın|lar|ını)?($|[^a-zçğıöşü])/);
  });
  it('varlık listesindeki dosyalar var ve sha256 tutuyor', () => {
    const { assets } = JSON.parse(readFileSync(join(dir, 'game', 'assets', 'manifest.json'), 'utf8'));
    for (const a of assets) {
      const p = join(dir, 'game', 'assets', a.path);
      expect(existsSync(p), a.path).toBe(true);
      if (a.source.sha256) expect(createHash('sha256').update(readFileSync(p)).digest('hex'), a.path).toBe(a.source.sha256);
    }
  });
});
