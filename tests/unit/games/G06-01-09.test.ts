import { describe, expect, it, vi } from 'vitest';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gamesDir, loadRules } from '../helpers/game-rules';

const id = 'G06-01-09', dir = join(gamesDir, id), R = loadRules(id);
const manifest = JSON.parse(readFileSync(join(dir, 'masal.json'), 'utf8'));
const codes = new Map<string, string[]>(manifest.levels.map((l: any) => [l.levelId, l.errorCodes]));
vi.setConfig({ testTimeout: 120000 });
const seeds = Array.from({ length: 60 }, (_, i) => i + 1);
const moves = (s: any) => R.actions(s).filter((a: any) => !a.idle && !a.id.startsWith('level-'));
const step = (s: any, a: string) => { expect(R.actions(s).map((x: any) => x.id), a).toContain(a); R.apply(s, { id: a }); return s.events; };
const rng = (seed: number) => () => (seed = (seed * 48271) % 2147483647) / 2147483647;

// Oyun kodundan bağımsız okuyucu: etikette yazan metni binde birlik tam sayıya çevirir.
const UNIT: Record<string, number> = { onda: 100, 'yüzde': 10, binde: 1 };
const WORD: Record<string, number> = { 'sıfır': 0, bir: 1, iki: 2, 'üç': 3, 'dört': 4, 'beş': 5, 'altı': 6, yedi: 7, sekiz: 8, dokuz: 9, on: 10, yirmi: 20, otuz: 30, 'kırk': 40, elli: 50, 'altmış': 60, 'yetmiş': 70, seksen: 80, doksan: 90 };
function number(text: string): number {
  return text.split(' ').reduce((n, w) => { if (w === 'yüz') return (n || 1) * 100; if (!(w in WORD)) throw new Error(`sayı değil: ${text}`); return n + WORD[w]!; }, 0);
}
function read(text: string): number {
  let m = /^(.+) tam(?: (.+))?$/.exec(text);
  if (m) return number(m[1]!) * 1000 + (m[2] ? read(m[2]) : 0);
  m = /^(onda|yüzde|binde) (.+)$/.exec(text);
  if (m) return number(m[2]!) * UNIT[m[1]!]!;
  m = /^(\d+)\/(10|100|1000)$/.exec(text);
  if (m) return Number(m[1]) * (1000 / Number(m[2]));
  m = /^(\d+)(?:,(\d{1,3}))?$/.exec(text);
  if (m) return Number(m[1]) * 1000 + Number((m[2] ?? '').padEnd(3, '0'));
  throw new Error(`okunamadı: ${text}`);
}
const solo = (s: any, li: number) => { R.jumpTo(s, li); while (s.step === 'lesson') step(s, 'learn'); return s; };

// Çarkları doğru kuran (yalnız siparişi okuyan) yardımcı.
const setDials = (s: any) => { while (R.level(s).dials && s.step === 'play' && !s.armed) step(s, R.expected(s)); };

describe('Süpermarket: ondalık doğruluk', () => {
  it('elle yazılmış eşitlik listesi: 0,3 = 0,30 = 3/10; 0,3 ile 0,03 farklı', () => {
    const FACTS: [string, number][] = [['0,3', 300], ['0,30', 300], ['0,300', 300], ['3/10', 300], ['30/100', 300], ['onda üç', 300], ['0,03', 30], ['3/100', 30], ['yüzde üç', 30], ['0,003', 3], ['binde üç', 3], ['0,305', 305], ['305/1000', 305], ['1,2', 1200], ['bir tam onda iki', 1200], ['bir tam yüzde dört', 1040], ['yüzde beş', 50], ['binde iki yüz üç', 203], ['1,04', 1040]];
    for (const [text, t] of FACTS) expect(read(text), text).toBe(t);
    expect(R.write(300, 'd')).toBe('0,3'); expect(R.write(300, 'z')).toBe('0,30'); expect(R.write(300, 'zz')).toBe('0,300');
    expect(R.write(300, 'f')).toBe('3/10'); expect(R.write(30, 'f')).toBe('3/100'); expect(R.write(305, 'f')).toBe('305/1000');
    expect(R.write(300, 'w')).toBe('onda üç'); expect(R.write(305, 'w')).toBe('binde üç yüz beş'); expect(R.write(400, 'h')).toBe('40/100');
    expect(R.digits(1040)).toEqual([1, 0, 4, 0]); expect(R.digits(30)).toEqual([0, 0, 3, 0]);
  });
  it('1’den 2000 binde birliğe kadar her yazım aynı değeri okutur (tam sayı, kayan nokta yok)', () => {
    for (let t = 1; t <= 2000; t++) for (const k of ['d', 'z', 'zz', 'f', 'w', 'h']) if (R.fits(t, k)) expect(read(R.write(t, k)), `${t} ${k}`).toBe(t);
  });
  it('oynanış boyunca her meyve ve sipariş etiketi kendi değerini yazar; sipariş yazımı ile cevap meyvesi aynı görünmez', () => {
    for (const seed of seeds) {
      const s = R.init(seed);
      for (const a of R.solve(s)) {
        for (const x of s.items) expect(read(R.write(x.t, x.k))).toBe(x.t);
        const o = R.order(s);
        if (o && s.step === 'play') for (const x of s.items) if (x.t === o.v) expect(R.write(x.t, x.k)).not.toBe(R.write(o.v, o.k));
        step(s, a);
      }
      expect(R.status(s)).toBe('won');
    }
  });
  it('yalnız eşit ağırlıklar birleşir ve sonuç tam toplamdır', () => {
    for (const seed of seeds.slice(0, 20)) {
      const s = R.init(seed); step(s, 'learn'); step(s, 'learn');
      for (const a of s.items) for (const b of s.items) {
        if (a === b) continue;
        const c = JSON.parse(JSON.stringify(s)); step(c, 'f-' + a.id); const ev = step(c, 'f-' + b.id), at = ev.find((e: any) => e.type === 'attempt').payload;
        expect(at.correct).toBe(a.t === b.t);
        if (a.t === b.t) expect(c.items.some((x: any) => x.t === a.t + b.t && x.id >= s.nextId)).toBe(true);
        else expect(c.items.filter((x: any) => x.id === a.id || x.id === b.id)).toHaveLength(2);
      }
    }
  });
  it('her aktarım sepetinde istenen toplama giden tek yol vardır', () => {
    for (const b of R.BASKETS) {
      const all = [...b.sol, ...b.extra], hits: number[][] = [];
      for (let m = 1; m < 1 << all.length; m++) { const sub = all.filter((_: number, i: number) => m & (1 << i)); if (sub.reduce((x: number, y: number) => x + y, 0) === b.v) hits.push(sub.sort((x: number, y: number) => x - y)); }
      expect(hits, String(b.v)).toEqual([[...b.sol].sort((x: number, y: number) => x - y)]);
    }
  });
});

describe('Süpermarket: kurallar', () => {
  it('aynı tohum aynı oyunu verir, hiçbir tekrar aynı görev kimliğini iki kez üretmez', () => {
    for (const seed of seeds) {
      expect(R.init(seed)).toEqual(R.init(seed));
      const s = R.init(seed), seen: string[] = [];
      for (const a of R.solve(s)) for (const e of step(s, a)) if (e.type === 'attempt' && e.payload.stepId !== 'merge') seen.push(e.payload.stepId + e.payload.taskId);
      expect(new Set(seen).size).toBe(seen.length);
    }
  });
  it('doğru oyun bağımsız bölümlerde yıldız verir; ipucuyla çözülen görev bağımsız sayılmaz', () => {
    const s = R.init(3); for (const a of R.solve(s)) step(s, a);
    expect(s.mastered).toEqual({ 'G06-01-09-L03': true, 'G06-01-09-L04': true });
    const g = R.init(3); R.jumpTo(g, 1); step(g, 'learn'); step(g, 'hint');
    let done: any; for (let i = 0; i < 100 && !done; i++) done = step(g, R.expected(g)).find((e: any) => e.type === 'attempt' && e.payload.stepId === 'scale');
    expect(done.payload.hintLevel).toBe(1);
  });
  it('her hata kodu tetiklenir ve manifestte vardır; yanlış tartıdan sonra müşteri başka bir ağırlık ister', () => {
    const got = new Set<string>();
    for (const seed of seeds) for (const li of [0, 1, 2, 3]) {
      const s = solo(R.init(seed), li), r = rng(seed + li * 977 + 1);
      for (let i = 0; i < 120 && s.step !== 'end'; i++) {
        const a = moves(s), before = R.order(s)?.v, id = a[Math.floor(r() * a.length)].id;
        for (const e of step(s, id)) if (e.type === 'attempt' && !e.payload.correct) {
          got.add(e.payload.errorCode); expect(codes.get(R.LEVELS[li].id), `${li} ${e.payload.errorCode}`).toContain(e.payload.errorCode);
          if (['scale', 'basket', 'order'].includes(e.payload.stepId) && s.step !== 'end') expect(R.order(s).v).not.toBe(before);
        }
      }
    }
    expect([...got].sort()).toEqual(['E_ORDER', 'E_OTHER', 'E_PART', 'E_PLACE', 'E_SUM']);
  });
  it('cins ve boy ağırlıktan bağımsızdır', () => {
    for (const key of ['sp', 'sz']) {
      const byWeight = new Map<number, Set<number>>();
      for (const seed of seeds) for (const li of [0, 1, 2]) for (const x of solo(R.init(seed), li).items) (byWeight.get(x.t) ?? byWeight.set(x.t, new Set()).get(x.t)!).add(x[key]);
      for (const [t, set] of byWeight) expect(set.size, `${key} ${t}`).toBeGreaterThan(1);
    }
  });
  it('sipariş geldiğinde o ağırlıkta hazır meyve yoktur; kasa dolu gelir', () => {
    for (const seed of seeds) for (const li of [0, 1]) {
      const s = solo(R.init(seed), li); let last = '';
      for (let i = 0; i < 200 && s.step !== 'end'; i++) {
        const key = `${s.ti}:${s.tries}`;
        if (key !== last) { last = key; expect(s.items.filter((x: any) => x.t === R.order(s).v)).toEqual([]); expect(s.items.filter((x: any) => !x.held).length).toBeGreaterThanOrEqual(li === 0 && s.ti === 1 ? R.LIGHT : 12); expect(s.items.length).toBeLessThanOrEqual(R.MAX + 1); }
        step(s, R.expected(s));
      }
      expect(s.step).toBe('end');
    }
  });
  it('meyveleri tek tek teraziye denemek hiçbir müşteriye satış yaptırmaz', () => {
    for (const seed of seeds) for (const li of [0, 1]) {
      const s = solo(R.init(seed), li);
      for (let i = 0; i < 150; i++) {
        setDials(s);
        const pick = s.items[i % s.items.length];
        if (s.sel !== null) step(s, 'f-' + s.sel);
        step(s, 'f-' + pick.id); step(s, 'scale');
        if (i % 7 === 6) step(s, 'crate');
      }
      expect(s.right, `${seed}/${li}`).toBe(0);
    }
  });
  // Resme bakarak oynayan: aynı cins ve boydaki iki meyveyi birleştirir, her yeni meyveyi teraziye dener.
  function byPicture(s: any, r: () => number) {
    for (let i = 0; i < 400 && s.step !== 'end'; i++) {
      const list = s.items, pairs: any[] = [];
      for (const a of list) for (const b of list) if (a.id < b.id && a.sp === b.sp && a.sz === b.sz) pairs.push([a, b]);
      if (!pairs.length) { step(s, 'crate'); continue; }
      const [a, b] = pairs[Math.floor(r() * pairs.length)];
      if (s.sel !== null) step(s, 'f-' + s.sel);
      setDials(s); step(s, 'f-' + a.id); const born = s.nextId; step(s, 'f-' + b.id);
      const made = s.items.find((x: any) => x.id === born && !x.held);
      if (made && s.step === 'play') { setDials(s); step(s, 'f-' + made.id); step(s, 'scale'); }
    }
  }
  it('rastgele dokunma ve resim eşleme hiçbir bölümü geçemez (600 deneme, bölüm başına)', () => {
    for (const li of [0, 1, 2, 3]) {
      const out = { randomEnded: 0, randomPassed: 0, picturePassed: 0, mastered: 0 };
      for (let n = 1; n <= 600; n++) {
        const s = solo(R.init(n), li), r = rng(n * 31 + li);
        for (let i = 0; i < 600 && s.step !== 'end'; i++) { const a = moves(s); R.apply(s, { id: a[Math.floor(r() * a.length)].id }); }
        if (s.step === 'end') { out.randomEnded++; if (s.result.pass) out.randomPassed++; }
        const p = solo(R.init(n + 5000), li);
        if (li < 2) byPicture(p, rng(n * 17 + li));
        if (p.step === 'end' && p.result.pass) out.picturePassed++;
        for (const x of [s, p]) if (x.mastered[R.LEVELS[li].id]) out.mastered++;
      }
      expect({ li, ...out }).toMatchObject({ li, randomPassed: 0, picturePassed: 0, mastered: 0 });
    }
  });
  it('zincir: yalnız doğru birleşmeden sonra, yalnız eşit ağırlıkla; kanıt sayılmaz', () => {
    let chains = 0;
    for (const seed of seeds) {
      const s = solo(R.init(seed), 0), v = R.order(s).v;
      expect(R.actions(s).some((a: any) => a.id.startsWith('chain-'))).toBe(false);
      const [a, b] = [s.plan.a, s.plan.b].map((id: number) => s.items.find((x: any) => x.id === id));
      step(s, 'f-' + a.id); step(s, 'f-' + b.id);
      const born = s.items.find((x: any) => x.id === s.born);
      expect(born.t).toBe(v / 2);
      expect(s.lanterns).toBe(0);
      const partners = R.actions(s).filter((x: any) => x.id.startsWith('chain-')).map((x: any) => s.items.find((y: any) => 'chain-' + y.id === x.id));
      expect(partners.length).toBeGreaterThan(0);
      for (const p of partners) { expect(p.t).toBe(born.t); expect(p.held).toBeFalsy(); }
      const events = step(s, 'chain-' + partners[0].id); chains++;
      expect(events).toEqual([]);
      expect(s.praise.type).toBe('chain'); expect(s.praise.links.map((l: any) => [l.a.t, l.b.t, l.t])).toEqual([[v / 4, v / 4, v / 2], [v / 2, v / 2, v]]);
      expect(R.actions(s).some((x: any) => x.id.startsWith('chain-'))).toBe(false); // istenen ağırlık doğunca zincir durur
      expect(s.right).toBe(0);
    }
    expect(chains).toBe(seeds.length);
  });
  it('yanlış tartının açıklaması ekranda kalır: kasa yeniden dizilse de başka yazı onu ezmez', () => {
    for (const seed of seeds) for (const li of [0, 1]) {
      const s = solo(R.init(seed), li);
      for (let i = 0; i < 40 && s.step !== 'end'; i++) {
        setDials(s);
        if (i % 4 === 3) { step(s, 'crate'); continue; }
        if (s.sel !== null) step(s, 'f-' + s.sel);
        step(s, 'f-' + s.items[i % s.items.length].id); step(s, 'scale');
        expect(R.message(s)).toEqual({ key: 'goal.wrong.scale', cls: 'bad' });
      }
    }
  });
  // Ekran boyları: 1400×876 ve 1280×560’ta ölçülen kasa.
  const CRATES = [[566, 768], [542, 454]] as const;
  const inside = (spots: Record<number, any>) => Object.values(spots);
  it('dolu kasada yığının üstünde bir meyvelik boşluk kalır; halka bir meyvenin içine düşmez', () => {
    for (const [w, h] of CRATES) {
      const base = R.fit(w, h);
      expect(base).toBeGreaterThanOrEqual(40);
      for (const seed of seeds) {
        const s = solo(R.init(seed), 0); for (let i = 0; i < 12; i++) step(s, 'crate');
        const crate = s.items.filter((x: any) => !x.held), spots = R.layout(crate, s.deck, w, h, base), others = inside(spots), r = R.radius(R.held(s), base);
        expect(others).toHaveLength(crate.length);
        for (const o of others) { expect(o.y - o.r).toBeGreaterThanOrEqual(base); expect(o.x + o.r).toBeLessThanOrEqual(w + 0.5); }
        for (const x of [0, w * 0.25, w * 0.5, w * 0.75, w]) {
          const at = R.land(x, r, others, w, h);
          expect(at.x).toBeGreaterThanOrEqual(r); expect(at.x).toBeLessThanOrEqual(w - r); expect(at.y).toBeLessThanOrEqual(h - r);
          for (const o of others) expect(Math.hypot(at.x - o.x, at.y - o.y)).toBeGreaterThan((r + o.r) * 0.9);
        }
      }
    }
  });
  // Yeni dizilen her kasayı dolaş (ilk kasa, yanlış tartı sonrası, sıradaki müşteri).
  function* decks(li: number, count: number) {
    let n = 0;
    for (let seed = 1; n < count; seed++) {
      const s = solo(R.init(seed), li);
      yield s; n++;
      setDials(s); if (s.sel !== null) step(s, 'f-' + s.sel); step(s, 'f-' + s.plan.c); step(s, 'scale'); yield s; n++;
      for (let i = 0; i < 60 && s.step === 'play' && s.ti === 0; i++) step(s, R.expected(s));
      if (s.step === 'play') { yield s; n++; }
    }
  }
  it('her kasada siparişi ve iki çeldiriciyi kuran üç aile aynı biçimdedir (bölüm başına 300 kasa)', () => {
    for (const li of [0, 1]) for (const s of decks(li, 300)) {
      const v = R.order(s).v, [a, b, c] = ['a', 'b', 'c'].map((k) => s.items.find((x: any) => x.id === s.plan?.[k]));
      const rungs: number[] = R.LEVELS[li].rungs, u0 = v / (2 * rungs.at(-1)!);
      expect([a?.t, b?.t, c?.t]).toEqual([u0, u0, 2 * u0]);
      const crate = s.items.filter((x: any) => !x.held), n = (w: number) => crate.filter((x: any) => x.t === w).length;
      expect(s.families).toHaveLength(3); expect(s.families[0]).toBe(u0);
      const weights = s.families.flatMap((u: number) => [...new Set(R.family(s, u))]);
      expect(new Set(weights).size).toBe(3 * new Set(rungs).size);
      for (const u of s.families) for (const m of new Set(rungs)) expect(n(u * m), `${v} ${u * m}`).toBe(rungs.filter((x) => x === m).length);
      const t = JSON.parse(JSON.stringify(s)); step(t, 'f-' + a.id); step(t, 'f-' + b.id);
      while (R.chainable(t).length) step(t, 'chain-' + R.chainable(t)[0].id);
      expect(t.items.some((x: any) => x.t === v)).toBe(true);
      expect(t.links).toHaveLength(li === 1 ? 3 : 2);
    }
  });
  it('yer, yükseklik, kenar, boy ve cins zincir parçasını ele vermez (bölüm başına 300 kasa)', () => {
    for (const li of [0, 1]) for (const [w, h] of [[566, 768], [542, 454]] as const) {
      const hit: Record<string, number> = {}, all: Record<string, number> = {}, order: number[] = [0, 0, 0]; let parts = 0, fruit = 0;
      for (const s of decks(li, 300)) {
        const base = R.fit(w, h), crate = s.items.filter((x: any) => !x.held), at = R.layout(crate, s.deck, w, h, base);
        const low = Math.max(...crate.map((x: any) => at[x.id].y + at[x.id].r)), high = Math.min(...crate.map((x: any) => at[x.id].y - at[x.id].r));
        const bottom = crate.filter((x: any) => at[x.id].y + at[x.id].r > low - 3).sort((x: any, y: any) => at[x.id].x - at[y.id].x);
        const byHeight = crate.slice().sort((x: any, y: any) => at[x.id].y - at[y.id].y || at[x.id].x - at[y.id].x);
        const traits = (x: any) => ({ 'sol alt': x === bottom[0], 'taban sırası': bottom.includes(x), 'en üst sıra': at[x.id].y - at[x.id].r < high + base, 'sol yarı': at[x.id].x < w / 2, 'duvar kenarı': at[x.id].x - at[x.id].r < 3 || at[x.id].x + at[x.id].r > w - 3, 'büyük': x.sz === 2, 'küçük': x.sz === 0, 'cins 0-3': x.sp < 4, ['sıra ' + byHeight.indexOf(x)]: true });
        const chain = [s.plan.a, s.plan.b, s.plan.c];
        for (const x of crate) { fruit++; const part = chain.includes(x.id); if (part) parts++; for (const [k, v] of Object.entries(traits(x))) if (v) { all[k] = (all[k] || 0) + 1; if (part) hit[k] = (hit[k] || 0) + 1; } }
        // Çiftin yönü: a, b'nin solunda mı; b, c'nin solunda mı; a, c'den yukarıda mı.
        if (at[s.plan.a].x < at[s.plan.b].x) order[0]!++; if (at[s.plan.b].x < at[s.plan.c].x) order[1]!++; if (at[s.plan.a].y < at[s.plan.c].y) order[2]!++;
      }
      const chance = parts / fruit;
      for (const [k, n] of Object.entries(all)) if (n >= 100) expect(Math.abs((hit[k] || 0) / n - chance), `${li} ${w}x${h} ${k}: ${((hit[k] || 0) / n).toFixed(2)} / ${chance.toFixed(2)}`).toBeLessThan(n < 300 ? 0.11 : 0.08);
      for (const n of order) expect(n / 300).toBeGreaterThan(0.25), expect(n / 300).toBeLessThan(0.75);
    }
  });
  it('meyve atmak siparişin parçalarını çoğaltmaz; dolu kasa atışı geri çevirir (1000 tohum; 0, 10, 30, 60 atış)', () => {
    for (const li of [0, 1]) for (const tosses of [0, 10, 30, 60]) {
      let own = 0, other = 0, fruit = 0, most = 0, refused = 0;
      for (let seed = 1; seed <= 1000; seed++) {
        const s = solo(R.init(seed), li);
        for (let i = 0; i < tosses; i++) { step(s, 'crate'); if (s.full) refused++; }
        const crate = s.items.filter((x: any) => !x.held); most = Math.max(most, crate.length); fruit += crate.length;
        const share = (u: number) => crate.filter((x: any) => R.family(s, u).includes(x.t)).length;
        own += share(s.families[0]); other += (share(s.families[1]) + share(s.families[2])) / 2;
        expect(crate.filter((x: any) => x.t === R.order(s).v)).toEqual([]);
        if (seed <= 100) { for (let i = 0; i < 300 && s.ti === 0; i++) step(s, R.expected(s)); expect(s.ti).toBe(1); } // sipariş hâlâ çözülür
      }
      expect(most).toBeLessThanOrEqual(R.MAX);
      if (tosses >= 10) expect(refused).toBeGreaterThan(0);
      console.log(`bölüm ${li + 1}, ${tosses} atış: sipariş ailesi ${(own / fruit).toFixed(3)}, çeldirici aile ${(other / fruit).toFixed(3)}`);
      expect(Math.abs(own - other) / fruit).toBeLessThan(0.01);
    }
  });
  it('dolu kasada atış nazikçe geri çevrilir: meyve elde kalır ve nedeni söylenir', () => {
    const s = solo(R.init(2), 0); for (let i = 0; i < 4; i++) step(s, 'crate');
    const h = R.held(s).id; step(s, 'crate');
    expect(R.held(s).id).toBe(h); expect(R.message(s).key).toBe('goal.full');
  });
  // Ağırlık hiç okumayan oyuncu: isterse önce kasayı doldurur, yeri ve sekmeleri kullanır, eleyerek eş arar, doğanı teraziye koyar.
  // `readsOrder`: yalnız siparişi okuyup çarkları kurabilen (akşam pazarında siparişi yazarak yoklayan) daha güçlü kör oyuncu.
  function blind(seed: number, li: number, readsOrder = false, tosses = 0) {
    const s = solo(R.init(seed), li), r = rng(seed * 13 + li + 1), pick = (l: any[]) => l[Math.floor(r() * l.length)];
    let taps = 0, deck = -1, failed = new Set<string>();
    const tap = (a: string) => { if (R.actions(s).some((x: any) => x.id === a)) { R.apply(s, { id: a }); taps++; } };
    const guess = () => { for (let i = 0; i < 4; i++) for (let k = Math.floor(r() * 4); k > 0; k--) tap('up-' + i); tap('arm'); };
    const write = (v: number) => { [Math.floor(v / 1000), Math.floor(v / 100) % 10, Math.floor(v / 10) % 10, v % 10].forEach((d, i) => { while (s.dial[i] !== d) tap('up-' + i); }); tap('arm'); };
    while (s.step !== 'end' && taps < 600) {
      if (s.step === 'basket') {
        if (R.level(s).line) { const rest = s.items.filter((x: any) => !s.scale.includes(x.id)); tap(rest.length ? 'f-' + pick(rest).id : 'bell'); }
        else if (!s.scale.length || r() < 0.6) tap('f-' + pick(s.items).id);
        else if (!s.armed) { if (readsOrder) write(R.order(s).v); else guess(); }
        else tap('bell');
        continue;
      }
      if (R.level(s).dials && !s.armed) { if (readsOrder) tap(R.expected(s)); else guess(); continue; }
      if (s.deck !== deck) { deck = s.deck; failed = new Set(); for (let i = 0; i < tosses; i++) tap('crate'); }
      const spots = R.layout(s.items.filter((x: any) => !x.held), s.deck, 542, 454, 44);
      const pairs: [any, any][] = [];
      for (const b of s.items) for (const a of s.items) if (!b.held && a.id !== b.id && !failed.has(a.id + '-' + b.id)) pairs.push([a, b]);
      if (!pairs.length) { tap('crate'); failed = new Set(); continue; }
      const b = pick([...new Set(pairs.map((p) => p[1]))]);
      const [a] = pairs.filter((p) => p[1] === b).sort((x, y) => (spots[x[0].id]?.y ?? 0) - (spots[y[0].id]?.y ?? 0))[0]!;
      if (s.sel !== null) tap('f-' + s.sel);
      const before = s.wrong.length, born = s.nextId;
      tap('f-' + a.id); tap('f-' + b.id);
      if (s.wrong.length > before) { failed.add(a.id + '-' + b.id); failed.add(b.id + '-' + a.id); continue; }
      for (let c = R.chainable(s)[0]; c; c = R.chainable(s)[0]) R.apply(s, { id: 'chain-' + c.id });
      const made = s.items.filter((x: any) => x.id >= born && !x.held).pop();
      if (made) { tap('f-' + made.id); tap('scale'); }
    }
    return { taps, sold: s.right, pass: s.step === 'end' && s.result.pass, mastered: !!s.mastered[R.LEVELS[li].id] };
  }
  it('ağırlık okumayan kör oyuncu, atışlı ya da atışsız, hiçbir bölümü %2’den sık geçemez (1000 tohum)', () => {
    for (const li of [0, 1, 2, 3]) for (const tosses of li < 2 ? [0, 10, 30, 60] : [0]) for (const reads of li === 1 || li === 3 ? [false, true] : [false]) {
      const N = 1000; let pass = 0, mastered = 0, taps = 0, sold = 0;
      for (let seed = 1; seed <= N; seed++) { const x = blind(seed, li, reads, tosses); taps += x.taps; sold += x.sold; if (x.pass) pass++; if (x.mastered) mastered++; }
      console.log(`kör: bölüm ${li + 1}${reads ? ' (siparişi okur)' : ''}, ${tosses} atış: geçti ${pass}/${N}, yıldız ${mastered}, satış başına dokunuş ${(taps / Math.max(1, sold)).toFixed(0)}`);
      expect(mastered).toBe(0);
      expect(pass).toBeLessThan(N * 0.02);
    }
  });
  it('zincir her eş ağırlıkla kurulur ve sipariş ağırlığı doğunca durur', () => {
    for (const seed of seeds) {
      const s = solo(R.init(seed), 0), u = s.families[1];
      const two = s.items.filter((x: any) => x.t === u && !x.held).slice(0, 2); step(s, 'f-' + two[0].id); step(s, 'f-' + two[1].id);
      const born = s.items.find((x: any) => x.id === s.born);
      expect(born.t).toBe(2 * u); expect(R.chainable(s).length).toBeGreaterThan(0);
      for (const x of R.chainable(s)) expect(x.t).toBe(born.t);
      step(s, 'chain-' + R.chainable(s)[0].id); expect(s.items.find((x: any) => x.id === s.born).t).toBe(4 * u);
    }
  });
  it('“Yeni siparişlerle oyna” yeni sipariş getirir: bir önceki oynayışın hiçbir siparişi gelmez', () => {
    for (const seed of seeds) for (const li of [0, 1]) {
      const s = solo(R.init(seed), li), runs: number[][] = [];
      for (let k = 0; k < 3; k++) {
        for (let i = 0; i < 200 && s.step !== 'end'; i++) step(s, R.expected(s));
        runs.push(s.asked.slice());
        step(s, 'again'); while (s.step === 'lesson') step(s, 'learn');
      }
      for (let k = 1; k < runs.length; k++) for (const v of runs[k]!) expect(runs[k - 1], `${seed}/${li} ${runs.join(' | ')}`).not.toContain(v);
    }
  });
  it('akşam pazarının 2. ve 4. sepeti basamak devri ister; her yeni sepetin tek çözümü vardır', () => {
    expect(R.BASKETS.filter((b: any) => R.carries(b)).length).toBeGreaterThanOrEqual(10);
    for (const b of R.BASKETS) if (R.carries(b)) expect(b.sol.reduce((x: number, y: number) => x + y, 0)).toBe(b.v);
    for (const seed of seeds) {
      const s = solo(R.init(seed), 3), seen: boolean[] = [];
      while (s.step !== 'end') { seen[s.ti] = R.carries(R.BASKETS.find((b: any) => b.v === R.order(s).v)); step(s, R.expected(s)); }
      expect(seen, String(seed)).toEqual([false, true, false, true]);
    }
  });
  it('yanlış sepette ağır mı hafif mi olduğu toplamdan bellidir ve sipariş yenilenir', () => {
    for (const seed of seeds) {
      const s = solo(R.init(seed), 3), v = R.order(s).v;
      step(s, 'f-' + s.items[0].id);
      for (let i = 0; i < 40 && !s.armed; i++) step(s, R.total(s) === 0 ? 'arm' : R.actions(s).some((a: any) => a.id === 'arm') ? (() => { const t = R.total(s), d = [Math.floor(t / 1000), Math.floor(t / 100) % 10, Math.floor(t / 10) % 10, t % 10], k = d.findIndex((x, j) => x !== s.dial[j]); return k < 0 ? 'arm' : 'up-' + k; })() : 'arm');
      step(s, 'bell');
      expect(s.note.type).toBe('sum'); expect(s.note.total).not.toBe(v); expect(R.order(s).v).not.toBe(v);
    }
  });
  it('tepsi en çok beş meyve alır; altıncısı nazikçe geri çevrilir', () => {
    for (const seed of seeds) {
      const s = solo(R.init(seed), 3);
      for (const x of s.items.slice(0, 8)) step(s, 'f-' + x.id);
      expect(s.scale).toHaveLength(R.TRAY); expect(R.message(s).key).toBe('goal.trayfull');
      step(s, 'f-' + s.scale[0]); expect(s.scale).toHaveLength(R.TRAY - 1);
    }
  });
  it('model bölümde aynı yazılışlı iki meyve hiç bulunmaz; yalnız görüntüsü aynı olanları eşleyen %2’den az geçer (1000 tohum)', () => {
    let pass = 0, sold = 0, checked = 0;
    for (let seed = 1; seed <= 1000; seed++) {
      const s = solo(R.init(seed), 0), r = rng(seed * 31 + 7);
      for (let i = 0; i < 400 && s.step !== 'end'; i++) {
        const texts = s.items.filter((x: any) => !x.held).map((x: any) => R.write(x.t, x.k));
        const pairs: any[] = [];
        for (const a of s.items) for (const b of s.items) if (a.id < b.id && R.write(a.t, a.k) === R.write(b.t, b.k)) pairs.push([a, b]);
        if (seed <= 300) { checked++; if (s.born === null) expect(new Set(texts).size, `${seed}: ${texts.join(' ')}`).toBe(texts.length); }
        if (!pairs.length) { if (R.actions(s).some((a: any) => a.id === 'crate') && s.items.filter((x: any) => !x.held).length < R.MAX) { step(s, 'crate'); continue; } break; }
        const [a, b] = pairs[Math.floor(r() * pairs.length)];
        if (s.sel !== null) step(s, 'f-' + s.sel);
        step(s, 'f-' + a.id); const born = s.nextId; step(s, 'f-' + b.id);
        const made = s.items.find((x: any) => x.id === born);
        if (made) { step(s, 'f-' + made.id); step(s, 'scale'); }
      }
      sold += s.right; if (s.step === 'end' && s.result.pass) pass++;
    }
    console.log(`aynı yazılışı eşleyen: geçti ${pass}/1000, satış ${sold}, denetlenen kasa ${checked}`);
    expect(pass).toBeLessThan(20);
  });
  it('arada sorulan toplam hiçbir şeyi kilitlemez: doğru etiket seçilebilir ya da boş verilir', () => {
    let asked = 0;
    for (const seed of seeds) {
      const s = solo(R.init(seed), 0);
      // Önce bir çeldirici aileyi birleştirir (sipariş ağırlığı doğmaz), sonra doğru oynar.
      const two = s.items.filter((x: any) => x.t === s.families[1] && !x.held).slice(0, 2); step(s, 'f-' + two[0].id); step(s, 'f-' + two[1].id);
      while (R.chainable(s).length) step(s, 'chain-' + R.chainable(s)[0].id);
      for (let i = 0; i < 100 && s.step !== 'end'; i++) {
        if (s.quiz) {
          asked++; const q = s.quiz; expect(q.options).toContain(q.t); expect(q.t).not.toBe(R.order(s).v);
          const t = JSON.parse(JSON.stringify(s)); step(t, 'say-' + q.options.indexOf(q.t)); expect(t.said.ok).toBe(true); expect(t.right).toBe(s.right);
          expect(R.actions(s).map((a: any) => a.id)).toContain(R.expected(s));
        }
        step(s, R.expected(s));
      }
      expect(s.step).toBe('end');
    }
    expect(asked).toBeGreaterThan(20);
  });
  it('manav ilk müşteriden sonra sondan başa düşünür, yarısını söylemez; yardım azalır', () => {
    const s = solo(R.init(4), 0); expect(R.message(s).key).toBe('goal.chain1');
    while (s.ti === 0) step(s, R.expected(s));
    const m = R.message(s); expect(m.key).toBe('goal.think.full'); expect(m.v).toContain(R.write(R.order(s).v, R.order(s).k));
    const g = solo(R.init(4), 1); setDials(g); expect(R.message(g).key).toBe('goal.think.short');
    while (g.ti === 0) step(g, R.expected(g)); setDials(g); expect(R.message(g).key).not.toMatch(/think/);
  });
  it('yanlış sepet uyarısı, soldan ilk ayrılan basamağı söyler (bağımsız hesapla, 2000 tohum)', () => {
    const fixed = (t: number) => (t / 1000).toFixed(3).padStart(6, '0').replace('.', '');
    let wrong = 0, differs = 0;
    for (let seed = 1; seed <= 2000; seed++) {
      const s = solo(R.init(seed), 3), r = rng(seed), v = R.order(s).v;
      const on = s.items.slice().sort(() => r() - 0.5).slice(0, 1 + Math.floor(r() * 5));
      const sum = on.reduce((a: number, x: any) => a + x.t, 0);
      if (sum === v) continue;
      wrong++;
      const a = fixed(sum), b = fixed(v); let k = 0; while (a[k] === b[k]) k++;
      // fixed(): [onlar, birler, onda, yüzde, binde]; kural: 0 = tam.
      expect(R.firstDiff(sum, v), `${sum} ${v}`).toBe(Math.max(0, k - 1));
      if (R.digits(Math.abs(sum - v)).findIndex((d: number) => d) !== Math.max(0, k - 1)) differs++;
    }
    expect(wrong).toBeGreaterThan(1900); expect(differs).toBeGreaterThan(100);
    expect(R.firstDiff(181, 1040)).toBe(0);
  });
  it('seçmeli soruda doğrunun ne büyüklük sırası ne de yeri kayırılır; yanlışlar basamak kaymasıdır', () => {
    const rank = [0, 0, 0], at = [0, 0, 0]; let n = 0;
    for (let seed = 1; seed <= 6000; seed++) {
      const s = solo(R.init(seed), 0);
      const two = s.items.filter((x: any) => x.t === s.families[1] && !x.held).slice(0, 2);
      step(s, 'f-' + two[0].id); step(s, 'f-' + two[1].id);
      while (R.chainable(s).length) step(s, 'chain-' + R.chainable(s)[0].id);
      const q = s.quiz; if (!q) continue;
      n++; const a = q.a.t;
      expect(new Set(q.options).size).toBe(3);
      for (const o of q.options) { expect(Number.isInteger(o)).toBe(true); expect([q.t, q.t / 10, q.t * 10, a + a / 10, a + a * 10]).toContain(o); }
      rank[q.options.filter((o: number) => o < q.t).length]++; at[q.options.indexOf(q.t)]++;
    }
    console.log(`seçmeli soru ${n}: sıra ${rank}, yer ${at}`);
    expect(n).toBeGreaterThan(1000);
    for (const c of [...rank, ...at]) expect(Math.abs(c / n - 1 / 3)).toBeLessThan(0.04);
  });
  it('basamak bozma: on küçük birlik bir büyük birlik eder; devirli sepetlerin hepsinde görünür', () => {
    expect(R.exchanges([60, 40])).toEqual([2]);
    expect(R.exchanges([600, 400])).toEqual([1]);
    expect(R.exchanges([6, 4])).toEqual([3]);
    expect(R.exchanges([195, 6])).toEqual([3, 2]);
    expect(R.exchanges([300, 5])).toEqual([]);
    for (const b of R.BASKETS) expect(R.exchanges(b.sol).length > 0).toBe(R.carries(b));
  });
  it('1. bölümün ikinci müşterisi hafif kasayla başlar; manav gerçek siparişin basamaklarını söyler', () => {
    for (const seed of seeds) {
      const s = solo(R.init(seed), 0), first = s.items.filter((x: any) => !x.held).length;
      expect(first).toBe(R.FILL);
      while (s.ti === 0) step(s, R.expected(s));
      expect(s.items.filter((x: any) => !x.held).length).toBe(R.LIGHT);
      const m = R.message(s), v = R.order(s).v;
      expect(m.key).toBe('goal.think.full');
      expect(m.n * ({ 'onda birlik': 100, 'yüzde birlik': 10, 'binde birlik': 1 } as any)[m.p]).toBe(v);
    }
  });
  it('2. bölümde üçlü zincir pazara fener asar', () => {
    for (const seed of seeds) {
      const s = solo(R.init(seed), 1); setDials(s);
      step(s, 'f-' + s.plan.a); step(s, 'f-' + s.plan.b); while (R.chainable(s).length) step(s, 'chain-' + R.chainable(s)[0].id);
      expect(s.links).toHaveLength(3); expect(s.lanterns).toBe(1); expect(R.message(s).key).toBe('goal.lantern');
    }
  });
  it('akşam pazarında terazi, toplamı çocuk yazmadan göstermez ve zil çalınmaz', () => {
    for (const seed of seeds) {
      const s = solo(R.init(seed), 3), ids = () => R.actions(s).map((a: any) => a.id);
      step(s, 'f-' + s.items[0].id); expect(ids()).not.toContain('bell');
      step(s, 'arm'); expect(s.armed).toBe(false); expect(s.note.type).toBe('tally');
      for (let i = 0; i < 40 && !s.armed; i++) { const t = R.total(s); [Math.floor(t / 1000), Math.floor(t / 100) % 10, Math.floor(t / 10) % 10, t % 10].forEach((d, k) => { while (s.dial[k] !== d) step(s, 'up-' + k); }); step(s, 'arm'); }
      expect(ids()).toContain('bell');
      step(s, 'f-' + s.items[1].id); expect(s.armed).toBe(false); expect(ids()).not.toContain('bell');
    }
  });
  it('model bölümün ilk kasasında zincir gösterilir', () => {
    const s = solo(R.init(5), 0), g = R.guide(s);
    expect(R.message(s).key).toBe('goal.chain1'); step(s, 'f-' + g[0]); expect(R.message(s).key).toBe('goal.chain2'); step(s, 'f-' + g[1]);
    expect(R.actions(s).some((a: any) => a.id.startsWith('chain-'))).toBe(true);
    expect(R.guide(solo(R.init(5), 1))).toBeNull();
  });
  it('2. bölümde terazi, çarklar siparişe kurulmadan tartmaz; yanlış kurulum nedeniyle birlikte sayılır', () => {
    for (const seed of seeds) {
      const s = solo(R.init(seed), 1);
      step(s, 'f-' + s.items[0].id);
      expect(R.actions(s).map((a: any) => a.id)).not.toContain('scale');
      step(s, 'arm'); expect(s.armed).toBe(false); expect(s.note.type).toBe('dial'); expect(s.wrong).toHaveLength(1);
      setDials(s); expect(s.armed).toBe(true); expect(R.dialValue(s)).toBe(R.order(s).v);
    }
  });
  it('vitrinde yalnız doğru sıra sayılır; yanlışta yeni dizi gelir', () => {
    for (const seed of seeds) {
      const s = solo(R.init(seed), 2), want = s.items.slice().sort((a: any, b: any) => (R.order(s).down ? b.t - a.t : a.t - b.t));
      expect(new Set(s.items.map((x: any) => x.t)).size).toBe(5);
      const t = JSON.parse(JSON.stringify(s)); for (const x of want.slice().reverse()) step(t, 'f-' + x.id); step(t, 'bell');
      expect(t.note.type).toBe('order'); expect(R.order(t).v).not.toBe(R.order(s).v);
      for (const x of want) step(s, 'f-' + x.id); step(s, 'bell'); expect(s.right).toBe(1);
    }
  });
  it('yalnız kasaya bırakmak hiçbir şeyi birleştirmez ve satmaz; dolu kasa oyunu durdurmaz', () => {
    for (const seed of seeds) {
      const s = solo(R.init(seed), 0);
      for (let i = 0; i < 80; i++) { const ev = step(s, 'crate'); expect(ev).toEqual([]); expect(s.items.length).toBeLessThanOrEqual(R.MAX + 1); }
      expect(s.right).toBe(0); expect(s.ti).toBe(0);
      for (let i = 0; i < 100 && s.ti === 0; i++) step(s, R.expected(s));
      expect(s.ti).toBe(1);
    }
  });
  it('hiçbir durumda oyuncu takılmaz: rastgele hamlelerden sonra da doğru oyunla bölüm biter', () => {
    for (const seed of seeds) for (const li of [0, 1, 2, 3]) {
      const s = solo(R.init(seed), li), r = rng(seed * 7 + li);
      for (let i = 0; i < seed * 3 && s.step !== 'end'; i++) { const a = moves(s); step(s, a[Math.floor(r() * a.length)].id); }
      for (let i = 0; i < 400 && s.step !== 'end'; i++) step(s, R.expected(s));
      expect(s.step, `${seed}/${li}`).toBe('end');
    }
  });
});

describe('Süpermarket: paket', () => {
  it('varlık manifestindeki sha256 değerleri dosyalarla aynı; Phaser dışarıdan yüklenmez', () => {
    const m = JSON.parse(readFileSync(join(dir, 'game', 'assets', 'manifest.json'), 'utf8'));
    for (const a of m.assets) {
      let buf: Buffer = readFileSync(join(dir, 'game', 'assets', a.path));
      if (a.path.endsWith('.js') && a.kind === 'code') buf = Buffer.from(buf.toString('utf8').replace(/\r\n/g, '\n'));
      expect(createHash('sha256').update(buf).digest('hex'), a.path).toBe(a.source.sha256);
    }
    expect(readFileSync(join(dir, 'game', 'index.html'), 'utf8')).not.toMatch(/https?:\/\//);
  });
});
