import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { gamesDir, loadRules } from '../helpers/game-rules';

// Kristal Madeni. Konu doğruluğu burada oyunun yardımcı işlevlerinden bağımsız, yeniden hesaplanır.
const ID = 'G06-01-13', dir = join(gamesDir, ID), R = loadRules(ID);
const json = (f: string) => JSON.parse(readFileSync(join(dir, f), 'utf8'));
vi.setConfig({ testTimeout: 90000 });
type S = any;
const clone = (s: S): S => JSON.parse(JSON.stringify(s));
const nth = (v: any, k: number) => { let x = v.a; for (let i = 1; i < k; i++) x = v.op === '×' ? x * v.n : x + v.n; return x; };
const values = (s: S): number[][] => s.grid.map((r: any[]) => r.map((c) => c.v));
/** Bağımsız eşleşme bulucu: her üçlü pencerede terimleri tek tek dener. */
function triples(g: number[][], v: any, len: number) {
  const T = Array.from({ length: len }, (_, i) => nth(v, i + 1)), out: number[][] = [];
  for (let r = 0; r < 6; r++) for (let c = 0; c < 7; c++) for (const [dr, dc] of [[0, 1], [1, 0]] as const) {
    if (r + 2 * dr > 5 || c + 2 * dc > 6) continue;
    const w = [0, 1, 2].map((i) => g[r + i * dr]![c + i * dc]!);
    if (T.some((_, i) => i + 2 < T.length && w[0] === T[i] && w[1] === T[i + 1] && w[2] === T[i + 2])) out.push(w);
  }
  return out;
}
const at = (li: number, seed: number) => { const s = R.init(seed); s.unlocked = 4; R.jumpTo(s, li); return s; };
const go = (s: S, id: string) => { expect(R.actions(s).map((a: any) => a.id)).toContain(id); R.apply(s, { id }); return s.events as any[]; };
const playTo = (s: S, stop: (s: S) => boolean) => { for (let i = 0; i < 900 && !stop(s); i++) go(s, R.expected(s)); expect(stop(s)).toBe(true); return s; };

describe('Kristal Madeni', () => {
  it('aynı tohum aynı oyunu verir; doğru oynanınca beş bölüm biter ve iki ustalık verilir', () => {
    for (let seed = 1; seed <= 15; seed++) {
      const a = R.init(seed), b = R.init(seed), route = R.solve(a);
      expect(R.solve(b)).toEqual(route);
      for (const id of route) go(a, id);
      expect(a.done, `tohum ${seed}`).toBe(true);
      expect(Object.keys(a.mastered)).toEqual([`${ID}-L03`, `${ID}-L05`]);
      expect(route.length).toBeLessThan(400);
    }
  });

  it('her tahta: hazır eşleşme yok, çözüm hep var; çözüm gerçekten sönük yuvayı yakar', () => {
    for (let seed = 1; seed <= 15; seed++) for (const li of [0, 1, 2]) {
      const s = at(li, seed);
      for (let i = 0; i < 300 && s.step !== 'end'; i++) {
        if (s.step === 'mine') {
          const v = s.tasks[s.ti], g = values(s);
          expect(v.terms).toEqual(v.terms.map((_: number, k: number) => nth(v, k + 1)));
          expect(triples(g, v, v.terms.length)).toEqual([]);
          const m = R.usefulMoves(s.grid, v, s.lit); expect(m.length).toBeGreaterThan(0);
          const [[r, c], [q, d]] = [m[0].a, m[0].b]; [g[r]![c], g[q]![d]] = [g[q]![d]!, g[r]![c]!];
          const dark = s.lit.map((x: boolean, k: number) => (x ? 0 : nth(v, 4 + k))).filter(Boolean);
          expect(triples(g, v, v.terms.length).flat().some((x) => !dark.length || dark.includes(x))).toBe(true);
          expect(new Set(s.grid.flat().map((x: any) => x.id)).size).toBe(42);
        }
        go(s, R.expected(s));
      }
      expect(s.step).toBe('end');
    }
  });

  it('kapalı yuvayı yalnız doğru terim yakar; gösterilen terimleri kopyalamak görevi bitirmez', () => {
    let known = 0;
    for (let seed = 1; seed <= 15; seed++) {
      const s = playTo(at(2, seed), (x) => x.step === 'mine'), v = s.tasks[0];
      for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) {
        const t = clone(s); R.apply(t, { id: `tap-${r}-${c}` }); R.apply(t, { id: `tap-${r}-${c + 1}` });
        const f = t.fx.filter((x: any) => x.k === 'clear');
        for (const x of f) for (const w of x.vals) for (let i = 1; i < w.length; i++) expect(w[i]).toBe(v.op === '×' ? w[i - 1] * v.n : w[i - 1] + v.n);
        const lit = f.flatMap((x: any) => x.lit.map((l: any) => l.i));
        for (const i of lit) expect(f.flatMap((x: any) => x.vals.flat())).toContain(nth(v, 4 + i));
        if (f.length && !lit.length) { known++; expect(t.lit).toEqual(s.lit); expect(t.own).toBe(false); expect(t.events.filter((e: any) => e.type === 'attempt')).toEqual([]); }
      }
    }
    expect(known).toBeGreaterThan(0);
  });

  it('tipik yanlışlar doğru nedenle adlandırılır', () => {
    const add = { op: '+', a: 4, n: 3, terms: [4, 7, 10, 13, 16, 19, 22] }, mul = { op: '×', a: 3, n: 2, terms: [3, 6, 12, 24, 48] };
    const j = (v: any, ...x: number[]) => R.judgeTriple(v, x).err;
    expect(j(add, 5, 8, 11)).toBe('E_START'); expect(j(add, 4, 8, 16)).toBe('E_MULT'); expect(j(add, 13, 10, 7)).toBe('E_REVERSE');
    expect(j(add, 4, 10, 16)).toBe('E_SKIP'); expect(j(add, 7, 10, 14)).toBe('E_STEP'); expect(j(add, 14, 4, 9)).toBe('E_LOOSE');
    expect(j(mul, 6, 9, 12)).toBe('E_FIRST_DIFF'); expect(j(mul, 9, 18, 36)).toBe('E_START'); expect(j(mul, 24, 12, 6)).toBe('E_REVERSE');
    expect(R.judgeTriple(add, [7, 10, 14]).links.map((l: any) => l.t)).toEqual(['+3', '+4']);
  });

  it('lamba: yalnız ilk aralığa bakan kural ikinci aralıkta kırılır', () => {
    const s = playTo(at(1, 3), (x) => x.ti === 1 && x.step === 'tune'), v = s.tasks[1];
    expect(v.op).toBe('×'); const d = nth(v, 2) - v.a; while (s.dial.n < d) go(s, 'n-up');
    const e = go(s, 'lamp').find((x) => x.type === 'attempt');
    expect(s.beam.links.map((l: any) => l.ok)).toEqual([true, false]); expect(e.payload).toMatchObject({ correct: false, errorCode: 'E_FIRST_DIFF' }); expect(s.step).toBe('tune');
    const t = at(2, 5), w = t.tasks[0]; go(t, 'op-mul'); go(t, 'n-up'); if (w.op === '+') { go(t, 'lamp'); expect(t.log).toEqual(['E_MULT']); }
  });

  it('yanlış takas geri döner, tahta değişmez ve neden gösterilir', () => {
    for (let seed = 1; seed < 9; seed++) {
      const s = playTo(at(2, seed), (x) => x.step === 'mine'); let n = 0;
      for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) {
        const t = clone(s), before = JSON.stringify(t.grid); go(t, `tap-${r}-${c}`); go(t, `tap-${r}-${c + 1}`);
        if (t.fx.at(-1).k !== 'back') continue; n++;
        expect(JSON.stringify(t.grid)).toBe(before); if (t.bad.err === 'E_LOOSE') { expect(t.slips).toHaveLength(1); expect(t.events).toEqual([]); } else { expect(R.level(t).errors).toContain(t.bad.err); expect(t.events[0].payload).toMatchObject({ correct: false, errorCode: t.bad.err }); } expect(t.bad.vals).toHaveLength(3);
        const v = t.tasks[0]; t.bad.links.forEach((l: any, i: number) => expect(l.ok).toBe(t.bad.vals[i + 1] === (v.op === '×' ? t.bad.vals[i] * v.n : t.bad.vals[i] + v.n)));
      }
      expect(n).toBeGreaterThan(20);
    }
  });

  const set = (s: S, x: number) => { while (s.planks !== x) { const d = x - s.planks; go(s, d >= 10 ? 'more-10' : d > 0 ? 'more-1' : d <= -10 ? 'less-10' : 'less-1'); } };

  it('derin sondaj: seçenek yok, derinliği çocuk ayarlar; yalnız aranan terim kristali verir', () => {
    for (let seed = 1; seed <= 40; seed++) {
      const s = at(3, seed);
      while (s.step !== 'end') {
        if (s.step === 'well') {
          const v = s.tasks[s.ti], right = nth({ ...v, op: '+' }, v.k);
          expect(v.opts).toBeUndefined(); expect(R.actions(s).some((a: any) => a.id === 'dig')).toBe(false);
          const t = clone(s); set(t, right + v.n); go(t, 'dig');
          expect(t.note).toMatchObject({ on: true, order: v.k + 1, err: 'E_JUMPS' }); expect(t.step).toBe('well'); expect(R.actions(t).some((a: any) => a.id === 'dig')).toBe(false);
          const u = clone(s); set(u, right - 1); go(u, 'dig'); expect(u.note.on).toBe(false); expect(u.step).toBe('well');
          set(s, right); go(s, 'dig'); expect(s.step).toBe('cleared'); continue;
        }
        go(s, R.expected(s));
      }
    }
  });

  it('tünel geri bildirimi: fazla ve eksik ayrı; ilk yanlışta kural sayıları yok, ikincisinde var; iki eşit sayı yan yana gelmez', () => {
    const tr = json('game/i18n/tr.json');
    const say = (b: any, v: any) => (tr['fb.tunnel.' + b.tip] as string).replace(/\{(\w+)\}/g, (_, n) => String(({ p: b.p, full: b.full, left: b.left, k: v.k, j: v.k - 1, a: v.a, n: v.n } as any)[n]));
    for (let seed = 1; seed <= 25; seed++) {
      const base = at(4, seed), v = base.tasks[0];
      for (const [p, key] of [[v.ans + (v.ans === 15 ? 16 : 15), 'over'], [v.ans + 1, 'over'], [v.ans - v.n, 'under'], [v.ans - 1, 'under'], [1, 'none']] as const) {
        const s = clone(base); set(s, p); go(s, 'build');
        expect(s.built.tip).toBe(key + '.1');
        const first = say(s.built, v);
        expect(tr['fb.tunnel.' + s.built.tip]).not.toMatch(/\{a\}|\{n\}/);
        expect(first).not.toContain(String(v.ans));
        if (key === 'over') { expect(first).toContain(`${p - v.ans} kalas`); expect(first).not.toContain(`${v.k} bölme`); }
        if (key === 'under') { expect(s.built.full).toBeLessThan(v.k); expect(first).toContain(`${s.built.full} bölme`); expect(first).toContain(`${v.k} bölme`); }
        go(s, 'build'); expect(s.built.tip).toBe(key + '.2');
        expect(tr['fb.tunnel.' + s.built.tip]).not.toMatch(/\{a\}|\{n\}/); expect(tr['fb.tunnel.' + s.built.tip]).toContain('parlayan'); expect(say(s.built, v)).not.toContain(String(v.ans));
        expect(tr['hint.tunnel']).toMatch(/\{a\}.*\{n\}/); go(s, 'hint'); expect(s.hinted).toBeGreaterThan(0);
      }
    }
  });

  const swaps = (s: S) => {
    const out: [string, string][] = [];
    for (let r = 0; r < 6; r++) for (let c = 0; c < 7; c++) { if (c < 6) out.push([`tap-${r}-${c}`, `tap-${r}-${c + 1}`]); if (r < 5) out.push([`tap-${r}-${c}`, `tap-${r + 1}-${c}`]); }
    return out;
  };
  const swap = (t: S, m: [string, string]) => { go(t, m[0]); return go(t, m[1]); };

  it('kayıt dürüst: her geri dönen takas iz bırakır; kaza cevap sayılmaz, yanlış dizi hata koduyla yazılır ve ilk deneme biter', () => {
    let slips = 0, wrong = 0, links = 0;
    for (let seed = 1; seed <= 40; seed++) {
      const s = playTo(at(2, seed), (x) => x.step === 'mine'), v = s.tasks[0];
      for (const m of swaps(s)) {
        const t = clone(s); swap(t, m); if (t.fx.at(-1)?.k !== 'back') continue;
        // bağımsız ölçüt: taşınan kristallerden birine değen bir komşu bağı kurala uyuyorsa bu kaza olamaz
        const g = values(t); const [a, b] = m.map((id) => id.slice(4).split('-').map(Number)) as [number[], number[]];
        [g[a[0]!]![a[1]!], g[b[0]!]![b[1]!]] = [g[b[0]!]![b[1]!]!, g[a[0]!]![a[1]!]!];
        const next = (x: number, y: number) => y === (v.op === '×' ? x * v.n : x + v.n);
        const joined = [a, b].some(([r, c]) => [[0, 1], [1, 0]].some(([dr, dc]) => [-1, 0].some((o) => { const x = g[r! + o * dr!]?.[c! + o * dc!], y = g[r! + (o + 1) * dr!]?.[c! + (o + 1) * dc!]; return x !== undefined && y !== undefined && next(x, y); })));
        if (t.bad.err === 'E_LOOSE') { slips++; if (joined) links++; expect(t.slips).toHaveLength(1); expect(t.log).toEqual([]); expect(t.events).toEqual([]); }
        else { wrong++; expect(t.slips).toEqual([]); expect(t.log).toEqual([t.bad.err]); expect(t.wrong).toEqual([t.bad.err]); playTo(t, (x) => x.step === 'cleared'); expect(t.wasClean).toBe(false); }
      }
    }
    // üç komşuya bakıldığından, taşınan kristale değen uyumlu bağ bir takas öncesi dizide de olabilir; kazaların hiçbirinde olmamalı
    expect(links).toBe(0); expect(slips).toBeGreaterThan(100); expect(wrong).toBeGreaterThan(100);
    console.log(`geri dönen takas: ${wrong} yanlış cevap, ${slips} kaza`);
  });

  it('vagonda yazan üç sayıyı dizmek ve kendiliğinden yanan yuva bağımsız kanıt değildir', () => {
    const s = playTo(at(2, 3), (x) => x.step === 'mine'), v = s.tasks[0];
    s.lit = s.lit.map(() => true); s.cargo = v.load - 1;                       // yuvalar çocuğun takası olmadan yanmış
    playTo(s, (x) => x.step === 'cleared'); expect(s.own).toBe(false); expect(s.wasClean).toBe(false); expect(s.clean).toBe(0);
    const t = playTo(at(2, 3), (x) => x.step === 'cleared'); expect(t.own).toBe(true); expect(t.clean).toBe(1);
  });

  it('“ilk farkı hep ekle” botu katlanan damarda kalır ve 3. bölümü geçemez; toplama yolu tahtada tuzak olarak durur', () => {
    let traps = 0;
    for (let seed = 1; seed <= 300; seed++) {
      const s = at(2, seed); s.unlocked = 2; let mulClean = 0;
      for (let i = 0; i < 2000 && s.step !== 'end'; i++) {
        const v = s.tasks[s.ti];
        if (s.step === 'tune' && !s.wrong.length) {
          const d = v.terms[1] - v.terms[0]; while (s.dial.n < d && s.dial.n < 12) go(s, 'n-up'); go(s, 'lamp');
          if (v.op === '×') { expect(s.step).toBe('tune'); expect(s.log.at(-1)).toMatch(/E_FIRST_DIFF|E_MULT|E_RULE/); }
          continue;
        }
        if (s.step === 'mine' && v.op === '×' && s.lit.every((x: boolean) => !x) && s.cargo === 0) {
          expect(values(s).flat()).toContain(v.a + 3 * (v.terms[1] - v.a));       // toplayarak gidenin dördüncü sayısı
          expect(v.terms[3]).not.toBe(v.a + 3 * (v.terms[1] - v.a)); traps++;
        }
        const was = s.step; go(s, R.expected(s)); if (was !== 'cleared' && s.step === 'cleared' && v.op === '×' && s.wasClean) mulClean++;
      }
      expect(mulClean).toBe(0); expect(s.result.pass, `tohum ${seed}`).toBe(false); expect(s.result.needMul).toBe(true); expect(s.unlocked).toBe(2);
    }
    expect(traps).toBeGreaterThan(200);
    const j = R.judgeTriple({ op: '×', a: 4, n: 2, terms: [4, 8, 16, 32, 64] }, [8, 12, 16]); expect(j.err).toBe('E_FIRST_DIFF');
  });

  it('Fener’in iddiası: kurala uymayan ilk kristal bağımsız hesapla aynı; yanlış dokunuş yazılır, ustalık vermez', () => {
    const where = new Set<number>(), tr = json('game/i18n/tr.json');
    for (let seed = 1; seed <= 100; seed++) {
      const s = playTo(at(2, seed), (x) => x.step === 'claim'), c = s.claim;
      const first = c.seq.findIndex((x: number, i: number) => i > 0 && x - c.seq[i - 1] !== c.d); expect(c.ans).toBe(first); where.add(first);
      const t = clone(s), e = go(t, 'claim-' + ((first + 1) % 5));
      expect(e[0]!.payload).toMatchObject({ stepId: 'claim', correct: false, errorCode: 'E_CLAIM' }); expect(t.step).toBe('claim');
      playTo(t, (x) => x.step === 'end'); expect(t.mastered).toEqual({});
      expect(go(s, 'claim-' + first)[0]!.payload).toMatchObject({ stepId: 'claim', correct: true }); expect(s.step).toBe('cleared');
      go(s, 'next'); expect(s.step).toBe('end'); expect(s.mastered[`${ID}-L03`]).toBe(true);
    }
    expect(where.size).toBeGreaterThan(2); expect(tr['goal.claim']).toBeTruthy();
  });

  it('şekil görevi: tahtadaki her taş dizinin gerçek bir şeklidir, biçim cevabı ele veremez', () => {
    for (let seed = 1; seed <= 25; seed++) {
      const s = playTo(at(1, seed), (x) => x.step === 'mine'), v = s.tasks[0];
      expect(v.fig).toBe(true); expect(v.bad).toEqual([]);
      for (const x of values(s).flat()) expect(v.terms).toContain(x);
    }
  });

  it('tünel: kalas sayısı çizimden bağımsız sayımla aynı; eksik ve artan görünür', () => {
    // n yan yana şekilde ortak kenar bir kez sayılır: k·kenar − (k−1).
    const sides: Record<string, number> = { square: 4, triangle: 3, hex: 6, house: 5 };
    for (let seed = 1; seed <= 40; seed++) {
      const s = at(4, seed);
      expect(s.tasks[0].ans).toBe(s.tasks[0].k * sides[s.tasks[0].shape]! - (s.tasks[0].k - 1));
      const t = clone(s), v = t.tasks[0]; t.planks = v.a * v.k; go(t, 'build');
      expect(t.built).toMatchObject({ full: v.k, left: v.k - 1, err: 'E_PROPORTION' });
      t.planks = v.ans - v.n; go(t, 'build'); expect(t.built).toMatchObject({ full: v.k - 1, left: 0, err: 'E_JUMPS' });
    }
  });

  it('yardım ve yanlış bağımsız başarı sayılmaz; yerine yeni sayılarla görev gelir', () => {
    const s = playTo(at(2, 7), (x) => x.step === 'mine'); go(s, 'hint'); expect(s.point).toHaveLength(1);
    playTo(s, (x) => x.step === 'end'); expect(s.tasks).toHaveLength(4); expect(new Set(s.tasks.map((t: any) => t.id)).size).toBe(4);
    expect(s.tasks[3].bank).toBe(s.tasks[0].bank); expect(s.mastered[`${ID}-L03`]).toBeUndefined();
    const done = s.events.find((e: any) => e.type === 'level_completed').payload; expect(done.tasksIndependentCorrect).toBe(3); expect(done.tasksTotal).toBe(4);
  });

  it('rastgele dokunma geçirmez, takılma da olmaz', () => {
    let clean = 0;
    for (let seed = 1; seed <= 8; seed++) {
      let x = seed * 7919; const rand = () => ((x = (x * 48271) % 2147483647) / 2147483647);
      const s = at(2, seed); s.unlocked = 2; let ends = 0;
      for (let i = 0; i < 3000; i++) {
        const L = R.actions(s).filter((a: any) => !a.idle && !/^(level|repair|onward)/.test(a.id)); expect(L.length).toBeGreaterThan(0);
        R.apply(s, L[Math.floor(rand() * L.length)]); if (s.step === 'end') { ends++; clean += s.clean; }
      }
      expect(s.mastered).toEqual({}); expect(s.unlocked).toBe(2);
      const back = playTo(s, (y) => y.step === 'end' || y.step === 'cleared'); expect(back).toBeTruthy();
    }
    expect(clean).toBe(0);
  });

  // Rastgele TAKAS oynayan bot: kuralı lambada doğru verir, tahtada ise komşu çiftleri gelişigüzel değiştirir.
  it('rastgele takas ustalık vermez; uzun rastgele oyunda her tahtada bağımsız sayılan bir çözüm kalır', () => {
    let tasks = 0, clean = 0, boards = 0;
    const pairs: [number, number, number, number][] = [];
    for (let r = 0; r < 6; r++) for (let c = 0; c < 7; c++) { if (c < 6) pairs.push([r, c, r, c + 1]); if (r < 5) pairs.push([r, c, r + 1, c]); }
    const solvable = (s: S) => {
      const v = s.tasks[s.ti], dark = s.lit.map((x: boolean, k: number) => (x ? 0 : nth(v, 4 + k))).filter(Boolean), g = values(s);
      return pairs.some(([r, c, q, d]) => {
        [g[r]![c], g[q]![d]] = [g[q]![d]!, g[r]![c]!];
        const ok = triples(g, v, v.terms.length).flat().some((x) => !dark.length || dark.includes(x));
        [g[r]![c], g[q]![d]] = [g[q]![d]!, g[r]![c]!];
        return ok;
      });
    };
    for (let seed = 1; seed <= 60; seed++) {
      let x = seed * 104729; const rand = (n: number) => (x = (x * 48271) % 2147483647) % n;
      const s = at(2, seed); s.unlocked = 2;
      while (s.step !== 'end') {
        if (s.step !== 'mine') { if (s.step === 'cleared') { tasks++; clean += s.wasClean ? 1 : 0; } R.apply(s, { id: R.expected(s) }); continue; }
        expect(solvable(s), `tohum ${seed}`).toBe(true); boards++;
        for (let i = 0; i < 4000 && s.step === 'mine'; i++) {
          const [r, c, q, d] = pairs[rand(pairs.length)]!, before = s.light;
          R.apply(s, { id: `tap-${r}-${c}` }); R.apply(s, { id: `tap-${q}-${d}` });
          if (s.light !== before && s.step === 'mine') { expect(solvable(s), `tohum ${seed}`).toBe(true); boards++; }
        }
        expect(s.step, `rastgele takas takıldı, tohum ${seed}`).toBe('cleared');
      }
      expect(s.mastered).toEqual({}); expect(s.unlocked).toBe(2);
    }
    expect(boards).toBeGreaterThan(500); expect(clean / tasks).toBeLessThan(.02);
    console.log(`rastgele takas: ${clean}/${tasks} temiz görev, ${boards} tahta denetlendi`);
  });

  it('dizi hem yan yana hem alt alta sayılır; tahtaların çoğu iki yönde de hamle verir; kurala uyup sayılmayan hazır üçlü yok', () => {
    const T = [4, 7, 10, 13], board = (cells: [number, number, number][]) => { const g = Array.from({ length: R.ROWS }, () => Array.from({ length: R.COLS }, () => ({ v: 99 }))); for (const [r, c, v] of cells) g[r][c].v = v; return g; };
    expect(R.findRuns(board([[2, 1, 4], [2, 2, 7], [2, 3, 10]]), T)).toEqual([[[2, 1], [2, 2], [2, 3]]]);
    expect(R.findRuns(board([[1, 4, 4], [2, 4, 7], [3, 4, 10]]), T)).toEqual([[[1, 4], [2, 4], [3, 4]]]);
    let both = 0, boards = 0, slow = 0, reversed = 0;
    for (let seed = 1; seed <= 40; seed++) {
      const s = R.init(seed); let last = '';
      for (let i = 0; i < 900 && !s.done; i++) {
        const now = s.step === 'mine' ? JSON.stringify(R.shot(s.grid)) : last;
        if (now !== last) { last = now; const m = R.usefulMoves(s.grid, s.tasks[s.ti], s.lit); boards++; expect(m.length).toBeGreaterThan(0);
          const v = s.tasks[s.ti], g = s.grid.map((row: any[]) => row.map((q) => q.v)), next = (x: number) => (v.op === '×' ? x * v.n : x + v.n); let back = false;
          for (let r = 0; r < R.ROWS; r++) for (let c = 0; c < R.COLS; c++) for (const [dr, dc] of [[0, 1], [1, 0]] as const) {
            const x = [0, 1, 2].map((j) => g[r + dr * j]?.[c + dc * j]); if (x.includes(undefined)) continue;
            const up = next(x[0]) === x[1] && next(x[1]) === x[2], down = next(x[2]) === x[1] && next(x[1]) === x[0];
            if (up || down) { expect(x.every((q) => v.terms.includes(q)), `tohum ${seed}: ${x}`).toBe(true); expect(up).toBe(false); back = true; }
          }
          if (back) reversed++; if (m.some((x: any) => x.h) && m.some((x: any) => x.d)) both++; }
        const act = R.expected(s), t = performance.now(); R.apply(s, typeof act === 'string' ? { id: act } : act); slow = Math.max(slow, performance.now() - t);
      }
    }
    console.log(`iki yönlü tahta: ${both}/${boards}, ters duran üçlü ${reversed}, en uzun hamle ${slow.toFixed(0)} ms`);
    expect(both / boards).toBeGreaterThan(.75); expect(reversed / boards).toBeLessThan(.08);
  });

  it('olaylar sözleşmeye uyar: her hata kodu seviyesinde ve onarım eşlemesinde', () => {
    const m = json('masal.json'), codes = new Map(m.levels.map((l: any) => [l.levelId, l.errorCodes]));
    expect(m.outcomeIds).toEqual(['G6-MAT-10']);
    for (const l of R.LEVELS) { expect(codes.get(l.id)).toEqual(l.errors); for (const e of l.errors) expect(m.errorToLevel[e]).toBeTruthy(); }
  });

  it('metinler: kuralların ürettiği her hata için açıklama var; harf simgeli genel terim (3n+1) kullanılmaz', () => {
    const tr = json('game/i18n/tr.json');
    for (const e of ['E_STEP', 'E_START', 'E_SKIP', 'E_REVERSE', 'E_LOOSE', 'E_MULT', 'E_FIRST_DIFF']) expect(tr['fb.swap.' + e]).toBeTruthy();
    for (const e of ['E_RULE', 'E_MULT', 'E_FIRST_DIFF']) expect(tr['fb.rule.' + e]).toBeTruthy();
    for (const k of ['over', 'under', 'none']) for (const n of [1, 2]) expect(tr[`fb.tunnel.${k}.${n}`]).toBeTruthy();
    expect(Object.values(tr).join(' ')).not.toMatch(/\d\s?n\b/);
  });

  it('paket: motor ve bütün varlıklar manifestte, özetleri doğru; ağ adresi yok', () => {
    const am = json('game/assets/manifest.json');
    for (const a of am.assets) { const f = join(dir, 'game/assets', a.path); expect(existsSync(f), a.path).toBe(true); expect(createHash('sha256').update(readFileSync(f)).digest('hex')).toBe(a.source.sha256); expect(a.source.license).toBeTruthy(); }
    expect(am.assets.find((a: any) => a.path.endsWith('phaser.min.js')).source.sha256).toBe('6b0258dbe3caae278134e43b08d69820a9723ab1ae82c4ac365d9b839ad3131c');
    for (const f of ['main.js', 'view.js', 'rules.js', 'index.html', 'style.css']) expect(readFileSync(join(dir, 'game', f), 'utf8')).not.toMatch(/https?:\/\//);
  });
});
