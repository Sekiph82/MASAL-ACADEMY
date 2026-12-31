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
// Bir işin bütün avlu düzenleri.
const variants = (id: string): number[] => R.LAYOUTS[id].map((_: unknown, v: number) => v);
const jobAt = (id: string, v: number) => R.jobOf({ id, again: 0, v });
// Kamera doğrultusunda (güneyden) engel var mı: rules.js'teki ışın testinin aynı şekilleri.
const blocks = (p: number[], d: number[], o: any) => {
  if (o.k === 'ball') {
    const q = [p[0]! - o.c[0], p[1]! - o.c[1], p[2]! - o.c[2]];
    const b = q[0]! * d[0]! + q[1]! * d[1]! + q[2]! * d[2]!, disc = b * b - (q[0]! ** 2 + q[1]! ** 2 + q[2]! ** 2 - o.r ** 2);
    return disc > 0 && -b + Math.sqrt(disc) > 0.05;
  }
  let t0 = 0.05, t1 = 1e9;
  for (let i = 0; i < 3; i++) {
    let a = (o.min[i] - p[i]!) / d[i]!, c = (o.max[i] - p[i]!) / d[i]!;
    if (a > c) [a, c] = [c, a];
    t0 = Math.max(t0, a); t1 = Math.min(t1, c);
  }
  return t0 <= t1;
};
const q0 = (id: string) => R.jobOf({ id, again: 0 }).spots[0].id;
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
  it('yerdeki gölge resmi her iş, her düzen, her yer ve saat için kuralla aynı', { timeout: 60000 }, () => {
    const G = R.GRID;
    let checked = 0, shaded = 0;
    for (const id of Object.keys(R.LAYOUTS)) for (const v of variants(id)) {
      const q = jobAt(id, v);
      for (let hour = 7; hour <= 17; hour += 1) for (const sp of q.spots) {
        if (sp.roof) continue;
        const i = Math.floor((sp.p[0] - G.x0) / G.step), j = Math.floor((sp.p[2] - G.z0) / G.step);
        const x0 = G.x0 + i * G.step, z0 = G.z0 + j * G.step;
        const dark = R.shadeMap(q, hour, { x0, z0, step: G.step, nx: 1, nz: 1 })[0];
        expect(dark, `${id}/${v} ${sp.id} ${hour}`).toBe(R.lit(q, { p: [x0 + G.step / 2, 0.15, z0 + G.step / 2] }, hour) ? 0 : 1);
        expect(R.lit(q, sp, hour), `${id}/${v} ${sp.id} ${hour} orta`).toBe(dark === 0);
        checked++; shaded += dark;
      }
    }
    expect(checked).toBeGreaterThan(3000);
    expect(shaded).toBeGreaterThan(500);
  });
  it('çatıdaki gölge resmi, düzeneğin durduğu noktada kuralla aynı', { timeout: 60000 }, () => {
    const N = 56, M = 28;
    let checked = 0, shaded = 0;
    for (const id of Object.keys(R.LAYOUTS)) for (const v of variants(id)) {
      const q = jobAt(id, v), f = R.roofFace(q), sp = q.spots.find((x: any) => x.roof);
      for (let hour = 7; hour <= 17; hour += 2) {
        const map = R.roofMap(q, hour, N, M);
        const i = Math.floor(((sp.p[0] - f.x0) / (f.x1 - f.x0)) * N), j = Math.floor(((sp.p[2] - f.z0) / (f.z1 - f.z0)) * M);
        expect(map[j * N + i] === 0, `${id}/${v} ${hour}`).toBe(R.lit(q, sp, hour));
        checked++; shaded += map[j * N + i];
      }
    }
    expect(checked).toBeGreaterThan(1000);
    expect(shaded).toBeGreaterThan(50);
  });
  it('her yer kameradan görünür (güneyden bakış)', () => {
    for (const id of Object.keys(R.LAYOUTS)) for (const v of variants(id)) {
      const q = jobAt(id, v), el = ((id === 'T7' ? 27 : 25) * Math.PI) / 180;
      const d = [0.0001, Math.sin(el), Math.cos(el)];
      for (const sp of q.spots) for (const o of q.occ.filter((x: any) => !(sp.own && x.own))) {
        expect(blocks([sp.p[0], sp.p[1] + 0.4, sp.p[2]], d, o), `${id}/${v} ${sp.id} örten ${o.art}`).toBe(false);
      }
    }
  });
  it('her düzende tek doğru yer var; çatı çoğu zaman doğru değil', () => {
    let roof = 0;
    const ids = Object.keys(R.LAYOUTS);
    for (const id of ids) {
      const places = new Set<string>();
      let own = 0;
      for (const v of variants(id)) {
        const q = jobAt(id, v), sols = R.solutions(q);
        const at_ = [...new Set(sols.map((x: any) => x.spot))] as string[];
        expect(at_.length, `${id}/${v}`).toBe(1);
        expect(new Set(sols.map((x: any) => x.dev)).size).toBe(1);
        expect(at_[0]).toBe(R.LAYOUTS[id][v].right);
        places.add(at_[0]!);
      }
      // oyunda doğru yer önce eşit olasılıkla çekilir
      for (let seed = 1; seed <= 600; seed++) own += R.LAYOUTS[id][R.deal(id, seed, 0)].right === q0(id) ? 1 : 0;
      roof += own / 600;
      expect(places.size, id).toBeGreaterThan(1);
    }
    expect(roof / ids.length).toBeLessThanOrEqual(0.36);
  });
  it('yaylada her düzende panelin yönü önemlidir; üç yön de sorulur', () => {
    const dirs = new Set<string>();
    for (const v of variants('T7')) {
      const q = jobAt('T7', v), sols = R.solutions(q);
      expect(sols.length, `T7/${v}`).toBe(1);
      for (const d of R.DIRS.filter((x: string) => x !== sols[0].dir)) expect(R.simulate(q, { ...sols[0], dir: d }).ok, `T7/${v} ${d}`).toBe(false);
      dirs.add(sols[0].dir);
    }
    expect([...dirs].sort()).toEqual(['bati', 'dogu', 'guney']);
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
  it('"Aküsüz kur" aküyü gerçekten söker ve düzenek yeniden yürütülür', () => {
    const { s, sol } = good3('T2');
    build(s, sol.dev, sol.spot, true);
    play(s, 'fix');
    expect(s.build.aku).toBe(false);
    play(s, 'run');
    expect(s.res.waste).toBe(false);
    expect(s.res.ok).toBe(true);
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
    for (const v of variants(id)) {
      const q = jobAt(id, v);
      for (const sp of q.spots) {
        const w = pick(q, sp);
        if (!w) continue;
        const res = R.simulate(q, { dev: w[0], spot: sp.id, aku: w[1], dir: 'guney' });
        if (sp.block && !['E_PANEL_SU', 'E_SU_PANEL', 'E_CIHAZ', 'E_ULASIM', 'E_ONARIM'].includes(code)) continue;
        expect(res.ok).toBe(false);
        expect(res.err).toBe(code);
        expect(R.ERROR_TO_LEVEL[code]).toBe('G06-02-20-L01');
        seen++;
      }
    }
    expect(seen).toBeGreaterThan(0);
  });
  it('yer yanlışsa avlu yeniden dağıtılır: aynı avluda sıradaki yer denenemez', () => {
    let moved = 0;
    for (let seed = 1; seed <= 30; seed++) {
      const s = at('T2', 'build', seed), sol = R.solutions(R.job(s))[0];
      const bad = R.job(s).spots.find((x: any) => x.id !== sol.spot);
      const res = build(s, sol.dev, bad.id);
      expect(R.PLACE).toContain(res.err);
      expect(R.redeal(s)).toBe(true);
      const before = s.queue[s.ti].v;
      play(s, 'fix');
      expect(s.queue[s.ti]).toMatchObject({ id: 'T2', again: 1 });
      expect(s.queue[s.ti].v).not.toBe(before);
      moved += R.solutions(R.job(s))[0].spot !== sol.spot ? 1 : 0;
    }
    expect(moved).toBeGreaterThan(12);
  });
  it('düzenek yanlışsa aynı avluda düzeltilir; aynı kurulum yeniden yürütülemez', () => {
    const s = at('T2', 'build'), sol = R.solutions(R.job(s))[0];
    build(s, 'panel', sol.spot);
    expect(R.redeal(s)).toBe(false);
    play(s, 'fix');
    expect(legal(s)).not.toContain('run');
    play(s, 'dev-isitici');
    expect(legal(s)).toContain('run');
  });
});

describe(`${ID} yeni fikirler`, () => {
  it('bir oyunda iki ayrı fikir gelir; yeniden gelen ikinci fikir ilkini getirmez; kararlar değişir', () => {
    const seen = new Set<string>();
    for (let seed = 1; seed <= 40; seed++) {
      const s = fresh(seed);
      const ideas: Record<string, string[]> = { T6: [], T8: [] };
      for (let n = 0; n < 900 && !s.done && s.step !== 'levelend'; n++) {
        const e = s.queue[s.ti];
        if (s.step === 'verdict') {
          ideas[e.id]!.push(e.idea);
          const wrong = R.VERDICTS.find((v: string) => v !== R.IDEAS[e.idea].verdict)!;
          if (e.again < 3) play(s, `idea-${wrong}`);
        }
        play(s, good(s));
      }
      expect(s.step).toBe('levelend');
      for (const t8 of ideas.T8!) expect(t8, `tohum ${seed}`).not.toBe(ideas.T6![0]);
      for (const i of [...ideas.T6!, ...ideas.T8!]) seen.add(R.IDEAS[i].verdict);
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
  it('doğru oynanış üç bölümü (8 + 16 + 13 iş) tekrarsız bitirir; aynı tohum aynı durumu verir', () => {
    const a = until(fresh(5), () => false), b = until(fresh(5), () => false);
    expect(a.done).toBe(true);
    expect(a.records).toHaveLength(37);
    expect(R.LEVELS.map((l: any, i: number) => a.records.filter((r: any) => r.lv === i).length)).toEqual([8, 16, 13]);
    expect(a.records.every((r: any) => r.clean)).toBe(true);
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
    expect(R.status(a)).toBe('won');
  });
  it('yardımsız çözülene kadar iş yeniden gelir; iki yanlıştan sonra bir kez birlikte kurulur', () => {
    const s = at('T2', 'build');
    const miss = () => {
      const sol = R.solutions(R.job(s))[0];
      build(s, 'panel', sol.spot);
      play(s, 'fix');
      build(s, sol.dev, sol.spot);
      play(s, 'next');
    };
    miss();
    expect(s.queue[s.ti]).toEqual(expect.objectContaining({ id: 'T2', again: 1 }));
    expect(s.hint).toBe(0);
    miss();
    expect(s.queue[s.ti].coach).toBe(true);
    expect(s.hint).toBe(1);
    play(s, ...R.solve(s).slice(0, 0));
    until(s, (x) => x.queue[x.ti].again === 3 && x.step === 'build');
    expect(s.queue[s.ti].coach).toBeFalsy();
    expect(R.mastered(s)).not.toContain('T2');
    until(s, (x) => x.step === 'levelend');
    expect(R.mastered(s)).toHaveLength(8);
  });
  it('bir oturum en çok on işte mola verir; mola sonrası kaldığı yerden sürer', () => {
    let rests = 0;
    for (let seed = 1; seed <= 10; seed++) {
      const s = fresh(seed);
      let run = 0, last = 0;
      for (let n = 0; n < 900 && !s.done && s.step !== 'levelend'; n++) {
        if (s.step === 'build' && !s.hint && s.queue[s.ti].again === 0 && legal(s).includes('hint')) play(s, 'hint');
        else if (s.step === 'build' && s.tries === 0 && s.queue[s.ti].again < 2 && R.job(s).kind !== 'idea') { const sol = R.solutions(R.job(s))[0]; build(s, 'panel' === sol.dev ? 'ocak' : 'panel', sol.spot); }
        else play(s, good(s));
        if (s.records.length > last) { run += s.records.length - last; last = s.records.length; }
        expect(run).toBeLessThanOrEqual(R.SITTING);
        if (s.step === 'rest') { rests++; run = 0; expect(R.validSave(JSON.parse(JSON.stringify(s)))).toBe(true); play(s, 'next'); }
      }
      expect(s.step).toBe('levelend');
    }
    expect(rests).toBeGreaterThan(0);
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
  // Yer yanlışsa avlu yeniden dağıtılır: bot her denemede yeni düzene bakar.
  const measure = (pick: (q: any, rand: ReturnType<typeof tools>, tried: Set<string>, t: number) => any) => {
    let first = 0, three = 0, total = 0;
    for (let seed = 1; seed <= 1500; seed++) {
      const rand = tools(seed + 9000);
      for (const id of Object.keys(R.LAYOUTS)) {
        let v = R.deal(id, seed, 0), tried = new Set<string>();
        total++;
        for (let t = 0; t < 3; t++) {
          const q = jobAt(id, v), b = pick(q, rand, tried, t);
          const res = R.simulate(q, b);
          if (res.ok && !res.waste) { three++; if (!t) first++; break; }
          if (R.PLACE.includes(res.err)) { v = R.deal(id, seed, t + 1, v); tried = new Set(); } else tried.add(JSON.stringify(b));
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
  it('"adı uyan düzenek + çatı + gece akü" alışkanlığı ilk denemede 0,35 altında', { timeout: 60000 }, () => {
    const r = measure((q, _r, _t, t) => ({ dev: want[q.need], spot: q.spots[0].id, aku: q.need === 'gece', dir: ['guney', 'bati', 'dogu'][q.turn ? t : 0] }));
    console.log(`bot çatı ${JSON.stringify(r)}`);
    expect(r.first).toBeLessThanOrEqual(0.35);
  });
  it('doğru düzenek + rastgele yer: üç denemede onda sekizin altında', { timeout: 60000 }, () => {
    const r = measure((q, rand) => ({ dev: want[q.need], spot: rand.pick(q.spots.map((x: any) => x.id)), aku: q.need === 'gece', dir: q.turn ? rand.pick(R.DIRS) : 'guney' }));
    console.log(`bot yer ${JSON.stringify(r)}`);
    expect(r.first).toBeLessThan(0.4);
    expect(r.three).toBeLessThan(0.8);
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
    for (const code of R.CODES.filter((c: string) => !['E_CIHAZ', 'E_BOSA', 'E_FIKIR', 'E_GEREKCE', 'E_TANI'].includes(c))) expect(tr[`err.${code}`], code).toBeTruthy();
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

describe(`${ID} zor yerler`, () => {
  const TREES = ['sabah', 'ogleden', 'az', 'tam', 'arka'];
  it.each(['T2', 'T3', 'T4', 'T5', 'T7'])('%s: "ağaçsız yeri seç" kestirmesi yarıdan az tutar; ağaçlı doğru yer de gelir', (id) => {
    let win = 0, treed = 0;
    const N = 1500;
    for (let seed = 1; seed <= N; seed++) {
      const q = jobAt(id, R.deal(id, seed, 0)), right = R.solutions(q)[0].spot;
      const bare = q.spots.filter((p: any) => !TREES.includes(p.profile)), pool = bare.length ? bare : q.spots;
      win += pool.filter((p: any) => p.id === right).length / pool.length;
      treed += TREES.includes(q.spots.find((p: any) => p.id === right).profile) ? 1 : 0;
    }
    console.log(`bot ağaçsız ${id} ${(win / N).toFixed(2)} ağaçlı doğru ${(treed / N).toFixed(2)}`);
    expect(win / N).toBeLessThan(0.4);
    expect(treed / N).toBeGreaterThan(0.3);
  });
  it('74d7092 düzen sıra numaraları korunur (eski kayıttaki avlu değişmez)', () => {
    for (const [id, n] of [['T2', 51], ['T3', 58], ['T4', 16], ['T5', 112], ['T7', 16]] as const) {
      expect(R.LAYOUTS[id].slice(0, n).every((l: any) => !l.fresh), id).toBe(true);
      expect(R.LAYOUTS[id].slice(n).every((l: any) => l.fresh), id).toBe(true);
    }
  });
});

describe(`${ID} 2. bölüm: onarım`, () => {
  const specs = () => R.levelJobs(1).filter((j: any) => !j.pool);
  it('12 farklı arıza; her düzende bozuk hâl çalışmaz, yalnız gerekenle çalışır', { timeout: 60000 }, () => {
    expect(specs()).toHaveLength(12);
    for (const j of specs()) {
      const list = R.REPAIR_LAYOUTS[j.id];
      expect(list.length, j.id).toBeGreaterThan(6);
      for (let v = 0; v < list.length; v++) {
        const q = R.jobOf({ id: j.id, again: 0, v }), dev = { sicak: 'isitici', gece: 'panel', ogle: 'ocak', gunduz: 'panel' }[j.need as 'gece'];
        expect(R.runSystem(q, R.broken(q, q.at)).ok, `${j.id}/${v}`).toBe(false);
        expect(R.runSystem(q, R.repaired(q, q.at, { tools: R.neededTools(q), spot: q.right, dev })).ok, `${j.id}/${v}`).toBe(true);
      }
    }
  });
  const toRepair = (seed = 3) => until(fresh(seed), (s) => s.lv === 1 && s.step === 'look');
  it('neden yanlış söylenirse iş yeniden gelir; gerekmeyen parça değiştirmek israftır', () => {
    const s = toRepair();
    const q = R.job(s);
    play(s, 'run');
    expect(s.res.ok).toBe(false);
    play(s, 'next', `cause-${R.FAULTS.find((f: string) => !q.faults.includes(f))}`);
    expect(s.step).toBe('diagnose');
    expect(s.miss).toBe(true);
    play(s, `cause-${q.faults[0]}`);
    expect(s.step).toBe('build');
    const extra = q.faults.includes('toz') ? 'tool-cevir' : 'tool-temizle';
    play(s, extra);
    for (let n = 0; n < 12 && s.step !== 'result'; n++) play(s, good(s) === extra ? (s.build, [...R.goodActions(s)][0] as string) : good(s));
  });
  it('yalnız gereken takılınca iş biter; fazlalık sökülünce kurulur', () => {
    const s = toRepair(9);
    play(s, 'run', 'next', `cause-${R.job(s).faults[0]}`, 'tool-degis', 'dev-ocak');
    play(s, ...[] as string[]);
    until(s, (x) => x.step === 'result');
    expect(s.res.ok).toBe(true);
  });
  it('pekiştirme işi aynı koşudaki bir arızayı yeni düzenle getirir', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const s = until(fresh(seed), (x) => x.lv === 1 && x.queue[x.ti].id === 'P1' && x.step === 'look');
      expect(['O1', 'O2', 'O3']).toContain(s.queue[s.ti].of);
    }
  });
  it('neden ekranında altı nedenin hepsi sunulur', () => {
    const s = fresh(3);
    expect(R.levelJobs(1)[0].id).toBe('O1');
    s.lv = 1; s.top = 1; s.queue = R.levelJobs(1).map((j: any) => ({ id: j.id, again: 0 })); s.ti = 0; s.step = 'diagnose'; s.fix = { tools: [], spot: null, dev: null, found: [] };
    expect(legal(s).filter((a) => a.startsWith('cause-')).sort()).toEqual(R.FAULTS.map((f: string) => 'cause-' + f).sort());
  });
});

describe(`${ID} 3. bölüm: gün planı`, () => {
  it('her gün çözülür, rastgele plan beşte birden az tutar, sırayla dizmek yetmez', () => {
    for (const [id, list] of Object.entries(R.DAYS) as [string, any[]][]) for (const [v, d] of list.entries()) {
      const p = R.dayPlans(d);
      expect(p.list.length, `${id}/${v}`).toBeGreaterThan(0);
      expect(p.list.length / R.allPlans(d).length, `${id}/${v}`).toBeLessThan(0.2);
      const naive = Object.fromEntries(d.cards.map((c: string, i: number) => [c, R.SLOTS[i]]));
      expect(R.simulateDay(d, naive).ok, `${id}/${v} sıra`).toBe(false);
    }
  });
  it('her günün dört düzeni var; yanlışta sırayla hepsi gelir, "hepsi sabah" seyrek tutar', () => {
    let all = 0, hit = 0;
    for (const list of Object.values(R.DAYS) as any[][]) {
      expect(list).toHaveLength(4);
      expect(new Set(list.map((d) => JSON.stringify(d))).size).toBe(4);
      for (const d of list) { all++; hit += R.simulateDay(d, Object.fromEntries(d.cards.map((c: string) => [c, 'sabah']))).ok ? 1 : 0; }
    }
    expect(hit / all).toBeLessThan(0.2);
    const s = fresh(5);
    until(s, (x) => x.lv === 2 && x.step === 'plan');
    const seen: number[] = [];
    for (let n = 0; n < 4; n++) {
      seen.push(s.queue[s.ti].v);
      for (const c of R.job(s).day.cards) play(s, `card-${c}`, 'slot-aksam');
      play(s, 'run', 'fix'); // yanlış plan, sonra yeni gün (ya da aynı gün)
      if (s.step === 'plan') { play(s, ...R.job(s).day.cards.flatMap((c: string) => [`card-${c}`, `slot-${R.dayPlans(R.job(s).day).list[0][c]}`]), 'run', 'next'); }
      until(s, (x) => x.step === 'plan' && R.entry(x).id === 'G1');
    }
    expect(new Set(seen).size).toBe(4);
  });
  it('geç kalan iş adıyla söylenir', () => {
    const d = { w: 'aaa', cards: ['sarj', 'firin'], b0: 6, lamp: 4, cap: 6 };
    expect(R.simulateDay(d, { sarj: 'sabah', firin: 'ikindi' })).toMatchObject({ err: 'E_GEC', at: 'ikindi', cards: ['firin'], by: 1 });
    expect(R.simulateDay(d, { sarj: 'sabah', firin: 'aksam' })).toMatchObject({ err: 'E_GEC', at: 'aksam', cards: ['firin'] });
  });
  it('akü hesabı: dolunca boşa gider, yetmeyince o saat aksar, gereksiz erteleme yanlıştır', () => {
    const d = { w: 'aaa', cards: ['sarj'], b0: 6, lamp: 4, cap: 6 };
    expect(R.flow(d, { sarj: 'sabah' }).blocks[0]).toMatchObject({ bat: 6, spill: 2 });
    expect(R.simulateDay(d, { sarj: 'yarin' }).err).toBe('E_ERTELE');
    expect(R.simulateDay({ ...d, w: 'kaa', b0: 0, cards: ['camasir'] }, { camasir: 'sabah' })).toMatchObject({ err: 'E_BULUT', at: 'sabah' });
    expect(R.simulateDay({ ...d, w: 'kkk', b0: 4, cards: ['sut'] }, { sut: 'yarin' }).err).toBe('E_BEKLEMEZ');
    expect(R.simulateDay({ ...d, b0: 0, w: 'akk', lamp: 6, cards: ['sarj'] }, { sarj: 'aksam' }).ok).toBe(false);
  });
});

describe(`${ID} bölümler ve eski kayıt`, () => {
  it('bölüm olayları doğru bölümü söyler; her kod kendi bölümünde', () => {
    const s = fresh(4), seen: string[] = [];
    for (let n = 0; n < 1600 && !s.done; n++) { play(s, good(s)); for (const e of s.events) if (e.type !== 'attempt') seen.push(`${e.type} ${e.payload.levelId.slice(-3)}`); }
    expect(seen.filter((x) => x.startsWith('level_'))).toEqual(['level_completed L01', 'level_started L02', 'level_completed L02', 'level_started L03', 'level_completed L03']);
  });
  // 74d7092 kaydında lv, fix ve plan yoktu.
  const old = (s: S) => { const c = JSON.parse(JSON.stringify(s)); delete c.lv; delete c.top; delete c.fix; delete c.plan; delete c.pick; c.records.forEach((r: any) => delete r.lv); return c; };
  it('yarıda kalmış eski kayıt kaldığı yerden sürer', () => {
    const s = at('T4', 'build'), back = R.upgrade(old(s));
    expect(R.validSave(old(s))).toBe(true);
    expect(back.queue[back.ti].id).toBe('T4');
    expect(R.mastered(back)).toHaveLength(3);
    until(back, () => false);
    expect(back.done).toBe(true);
  });
  it('bitirmiş eski kayıt yeni bölümden devam eder', () => {
    const s = until(fresh(6), (x) => x.step === 'levelend');
    const o = old(s); o.step = 'done'; o.done = true;
    expect(R.validSave(o)).toBe(true);
    const back = R.upgrade(o);
    expect(back).toMatchObject({ done: false, step: 'levelend', lv: 0 });
    play(back, 'next');
    expect(back).toMatchObject({ lv: 1, step: 'intro' });
    play(back, 'start');
    expect(back.step).toBe('look');
  });
  it('yalnız ulaşılmış bölüme dönülür', () => {
    const s = fresh(2);
    expect(R.goLevel(s, 'G06-02-20-L02')).toBeNull();
    until(s, (x) => x.lv === 2);
    const back = R.goLevel(s, 'G06-02-20-L02');
    expect(back).toMatchObject({ lv: 1, step: 'intro' });
    expect(R.validSave(back)).toBe(true);
    until(back, (x) => x.lv === 2);
    expect(back.lv).toBe(2);
  });
});
