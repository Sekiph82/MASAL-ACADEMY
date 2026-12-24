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
      for (const a of R.solve(s)) for (const e of step(s, a)) if (e.type === 'attempt' && e.payload.stepId !== 'merge') seen.push(e.payload.taskId);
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
          if (e.payload.stepId !== 'merge') expect(R.order(s).v).not.toBe(before);
        }
      }
    }
    expect([...got].sort()).toEqual(['E_OTHER', 'E_PART', 'E_PLACE', 'E_SUM']);
  });
  it('cins ve boy ağırlıktan bağımsızdır', () => {
    for (const key of ['sp', 'sz']) {
      const byWeight = new Map<number, Set<number>>();
      for (const seed of seeds) for (const li of [0, 1, 2]) for (const x of solo(R.init(seed), li).items) (byWeight.get(x.t) ?? byWeight.set(x.t, new Set()).get(x.t)!).add(x[key]);
      for (const [t, set] of byWeight) expect(set.size, `${key} ${t}`).toBeGreaterThan(1);
    }
  });
  it('sipariş geldiğinde o ağırlıkta hazır meyve yoktur; kasa dolu gelir', () => {
    for (const seed of seeds) for (const li of [0, 1, 2]) {
      const s = solo(R.init(seed), li); let last = '';
      for (let i = 0; i < 200 && s.step !== 'end'; i++) {
        const key = `${s.ti}:${s.tries}`;
        if (key !== last) { last = key; expect(s.items.filter((x: any) => x.t === R.order(s).v)).toEqual([]); expect(s.items.filter((x: any) => !x.held).length).toBeGreaterThanOrEqual(12); expect(s.items.length).toBeLessThanOrEqual(R.MAX + 1); }
        step(s, R.expected(s));
      }
      expect(s.step).toBe('end');
    }
  });
  it('meyveleri tek tek teraziye denemek hiçbir müşteriye satış yaptırmaz', () => {
    for (const seed of seeds) for (const li of [0, 1, 2]) {
      const s = solo(R.init(seed), li);
      for (let i = 0; i < 150; i++) {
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
      step(s, 'f-' + a.id); const born = s.nextId; step(s, 'f-' + b.id);
      const made = s.items.find((x: any) => x.id === born && !x.held);
      if (made) { step(s, 'f-' + made.id); step(s, 'scale'); }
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
        if (li < 3) byPicture(p, rng(n * 17 + li));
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
      const [a, b] = s.items.filter((x: any) => x.t === v / 4);
      step(s, 'f-' + a.id); step(s, 'f-' + b.id);
      const born = s.items.find((x: any) => x.id === s.born);
      expect(born.t).toBe(v / 2);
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
  it('yanlış tartının açıklaması ekranda kalır: kasa yeniden dizilse de “Kasa doldu” onu ezmez', () => {
    let overflowed = 0;
    for (const seed of seeds) for (const li of [0, 1, 2]) {
      const s = solo(R.init(seed), li);
      for (let i = 0; i < 40 && s.step !== 'end'; i++) {
        if (i % 4 === 3) { step(s, 'crate'); continue; }
        if (s.sel !== null) step(s, 'f-' + s.sel);
        step(s, 'f-' + s.items[i % s.items.length].id); step(s, 'scale');
        if (s.cleared?.length) overflowed++;
        expect(R.message(s)).toEqual({ key: 'goal.wrong.scale', cls: 'bad' });
      }
    }
    expect(overflowed).toBeGreaterThan(50);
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
        const crate = s.items.filter((x: any) => !x.held), spots = R.layout(crate, s.plan, w, h, base), others = inside(spots), r = R.radius(R.held(s), base);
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
  it('her yeni ve yeniden dizilen kasada kurulabilir iki halkalı zincir vardır (200 tohum)', () => {
    let decks = 0;
    for (let seed = 1; seed <= 200; seed++) for (const li of [0, 1, 2]) {
      const s = solo(R.init(seed), li);
      const check = () => {
        const [a, b, c] = ['a', 'b', 'c'].map((k) => s.items.find((x: any) => x.id === s.plan?.[k]));
        expect([a?.t, b?.t, c?.t], `${seed}/${li}`).toEqual([R.order(s).v / 4, R.order(s).v / 4, R.order(s).v / 2]);
        for (const [w, h] of CRATES) {
          const base = R.fit(w, h), at = R.layout(s.items.filter((x: any) => !x.held), s.plan, w, h, base);
          expect(Math.hypot(at[b.id].x - at[c.id].x, at[b.id].y - at[c.id].y)).toBeLessThanOrEqual(at[b.id].r + at[c.id].r + 0.5);
          expect([at[b.id].y + at[b.id].r, at[c.id].y + at[c.id].r]).toEqual([h, h]);
        }
        const trial = JSON.parse(JSON.stringify(s)); step(trial, 'f-' + a.id); step(trial, 'f-' + b.id);
        const born = trial.items.find((x: any) => x.id === trial.born);
        expect(born.sz).toBe(b.sz); // yeni meyve ikincinin yerini aynen doldurur, c’ye değmeyi sürdürür
        expect(R.actions(trial).map((x: any) => x.id)).toContain('chain-' + c.id);
        decks++;
      };
      check();
      if (s.sel !== null) step(s, 'f-' + s.sel);
      step(s, 'f-' + s.plan.c); step(s, 'scale'); check(); // yanlış tartı: yeniden dizilen kasa
      for (let i = 0; i < 40 && s.step === 'play' && s.ti === 0; i++) step(s, R.expected(s));
      if (s.step === 'play') check(); // sıradaki müşteri
    }
    expect(decks).toBeGreaterThan(1500);
  });
  it('model bölümün ilk kasasında zincir gösterilir', () => {
    const s = solo(R.init(5), 0), g = R.guide(s);
    expect(R.message(s).key).toBe('goal.chain1'); step(s, 'f-' + g[0]); expect(R.message(s).key).toBe('goal.chain2'); step(s, 'f-' + g[1]);
    expect(R.actions(s).some((a: any) => a.id.startsWith('chain-'))).toBe(true);
    expect(R.guide(solo(R.init(5), 2))).toBeNull();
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
