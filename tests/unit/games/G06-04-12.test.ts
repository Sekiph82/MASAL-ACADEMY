import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gamesDir, loadRules } from '../helpers/game-rules';

const id = 'G06-04-12', R = loadRules(id);
const manifest = JSON.parse(readFileSync(join(gamesDir, id, 'masal.json'), 'utf8'));
const codes = new Map<string, string[]>(manifest.levels.map((l: any) => [l.levelId, l.errorCodes]));
const step = (s: any, a: string) => { expect(R.actions(s).map((x: any) => x.id), a).toContain(a); R.apply(s, { id: a }); };
// Yanlış cevap: şıkta hatalı seçenek; cümle kurmada ilk taşlar sırayla, cevaba denk gelirse sondan.
const wrongOf = (s: any) => {
  const q = R.cur(s); if (!q.tiles) return 'ans-' + q.opts.findIndex((o: any) => o.err);
  if (s.built.length === q.answer.length) return 'check';
  const free = q.tiles.map((_: any, i: number) => i).filter((i: number) => !s.built.includes(i));
  return 'word-' + (s.built.length ? free[0] : free.find((i: number) => q.tiles[i] !== q.answer[0]));
};
const seeds = Array.from({ length: 60 }, (_, i) => i + 1);

describe('Monster Challenge', () => {
  it('her soruda üç farklı seçenek, tek doğru ve manifestte kayıtlı hata kodları var; bir oturumda soru tekrarı yok', () => {
    for (const seed of seeds) {
      const s = R.init(seed), seen = new Set<string>();
      for (const a of R.solve(s)) {
        if (s.step === 'ask' && !s.built.length) {
          const q = R.cur(s); expect(seen.has(q.id), q.id).toBe(false); seen.add(q.id);
          if (q.tiles) { expect(q.tiles).toHaveLength(q.answer.length + 1); expect(new Set(q.tiles).size).toBe(q.tiles.length); expect(codes.get(R.level(s).id)).toEqual(expect.arrayContaining([q.extra[1], 'E_READ', 'E_ORDER'])); }
          else { expect(new Set(q.opts.map((o: any) => o.t)).size).toBe(3); expect(q.opts.filter((o: any) => !o.err)).toHaveLength(1); }
          if (q.tap) expect(q.fig.map((f: any) => f.name).sort()).toEqual(q.opts.map((o: any) => o.t).sort());
          for (const o of q.opts) if (o.err) expect(codes.get(R.level(s).id), `${q.id} ${o.err}`).toContain(o.err);
        }
        step(s, a);
      }
      expect(R.status(s)).toBe('won');
      expect(Object.keys(s.mastered)).toHaveLength(3);
    }
  }, 20000);
  it('profil kartlarındaki sayılar doğru cevabı bağımsız olarak doğrular', () => {
    const up = new Set(['tall', 'heavy', 'old', 'fast']); let n = 0;
    for (const seed of seeds) {
      const s = R.init(seed);
      for (const a of R.solve(s)) {
        if (s.step === 'ask' && R.cur(s).tpl === 'whoSup') {
          const q = R.cur(s), adj = q.id.match(/whoSup-(tall|short|heavy|light|old|young|fast|slow)/)![1]!;
          const vals = q.fig.map((f: any) => f.v); expect(new Set(vals).size).toBe(3);
          const best = q.fig.find((f: any) => f.v === (up.has(adj) ? Math.max(...vals) : Math.min(...vals)));
          expect(q.opts.find((o: any) => !o.err).t).toBe(best.name); n++;
        }
        step(s, a);
      }
    }
    expect(n).toBeGreaterThan(100);
  }, 20000);
  it('yanlış cevapta narlar beklemez kuralı: güneş gelmez, çamurcuk yürür, aynı beceriden farklı soru eklenir', () => {
    const s = R.init(3); step(s, 'learn');
    const sun = s.sun, hp = s.mobs[0].hp, c = s.mobs[0].c, q = R.cur(s);
    step(s, wrongOf(s));
    expect(s.sun).toBe(sun); expect(s.mobs[0]).toMatchObject({ hp, c: c - 1 });
    expect(s.q).toHaveLength(9); expect(s.q[8]).toMatchObject({ tpl: q.tpl, retest: true }); expect(s.q[8].id).not.toBe(q.id);
    step(s, 'next'); step(s, 'ans-' + R.cur(s).opts.findIndex((o: any) => !o.err)); expect(s.sun).toBe(sun + 50);
  });
  it('bitki dikme: güneş harcar, dolu kareye dikilmez, parası yetmeyen kart kapalıdır', () => {
    const s = R.init(1); step(s, 'learn'); step(s, 'card-nar');
    expect(R.actions(s).some((a: any) => a.id === 'put-1-0')).toBe(false);
    step(s, 'put-0-1'); expect(s.sun).toBe(50); expect(s.plants).toHaveLength(3);
    expect(R.actions(s).some((a: any) => a.id === 'card-nar')).toBe(false);
  });
  it('sürekli yanlış ve rastgele oyun: oyun kilitlenmez, ustalık ve bir sonraki bağımsız bölüm verilmez', () => {
    for (const seed of [1, 2, 3, 4, 5, 6]) {
      const s = R.init(seed); s.unlocked = 4; R.jumpTo(s, 4);
      let guard = 0; while (s.step !== 'end' && guard++ < 200) step(s, s.step === 'ask' ? wrongOf(s) : R.expected(s));
      expect(s.step).toBe('end'); expect(s.unlocked).toBe(4); expect(s.mastered).toEqual({}); expect(s.result.low).toBe(true);
      expect(R.actions(s).some((a: any) => a.id === 'again')).toBe(true);
      const old = s.q.map((q: any) => q.id); step(s, 'again');
      expect(s.q.some((q: any) => old.includes(q.id))).toBe(false);
    }
  });
  it('ipucu bağımsız başarı sayılmaz; sınavda ipucu ve bahçe eylemi yoktur', () => {
    const s = R.init(1); s.unlocked = 6; R.jumpTo(s, 4); step(s, 'hint'); while (s.step === 'ask') step(s, R.expected(s)); expect(s.indep).toBe(0); expect(s.firstRight).toBe(0);
    R.jumpTo(s, 6); expect(R.actions(s).filter((a: any) => /^(hint|card|put)/.test(a.id))).toEqual([]);
  });
  it('en çok tekrar eden öğrencide de soru biter gibi olmaz: her bölüm 7 kez üst üste, doğru ve yanlış', () => {
    for (const bad of [true, false]) for (let li = 0; li < 7; li++) {
      const s = R.init(li + 11); s.unlocked = 6; R.jumpTo(s, li);
      for (let v = 0; v < 7; v++) { let g = 0; while (s.step !== 'end' && g++ < 200) step(s, s.step === 'ask' && bad ? wrongOf(s) : R.expected(s)); expect(s.step).toBe('end'); step(s, 'again'); }
    }
  }, 20000);
  it('sınavı bitirince tekrar ve bölüm seçimi açıktır', () => {
    const s = R.init(1); for (const a of R.solve(s)) step(s, a);
    expect(s.done).toBe(true); const ids = R.actions(s).map((x: any) => x.id); expect(ids).toEqual(expect.arrayContaining(['again', 'level-0', 'level-5'])); step(s, 'again'); expect(s.done).toBe(false);
  });
  it('sahibi bulma sorusunun cevabı karttaki sayılardan tek çıkar', () => {
    for (let i = 0; i < 200; i++) {
      const q = R.make(i, 5, 1, i, [], 'owner'), v = Object.fromEntries(q.fig.map((f: any) => [f.name, f.v])), up = !/younger/.test(q.text), ref = q.text.match(/than (\w+)/)![1]!;
      let c = Object.keys(v).filter((n) => (up ? v[n]! > v[ref]! : v[n]! < v[ref]!)); if (/isn’t the/.test(q.text)) { const e = up ? Math.max(...Object.values(v) as number[]) : Math.min(...Object.values(v) as number[]); c = c.filter((n) => v[n] !== e); }
      expect(c).toHaveLength(1); expect(q.opts.find((o: any) => !o.err).t).toBe(c[0] + '’s');
    }
  });
  it('cümle kurmada ters sıralı cümle her zaman karttaki veriye aykırıdır ve açıklama hataya özeldir', () => {
    const up = new Set(['tall', 'heavy', 'old', 'fast']); let long = 0;
    for (let i = 0; i < 300; i++) {
      const s = R.init(1), q = R.make(i, 4, 1, i, [], 'build'), v = Object.fromEntries(q.fig.map((f: any) => [f.name, f.v])), a = q.answer[0], b = q.answer.at(-1);
      const adj = q.sub.match(/[a-z]{3,}(?=[)”])/)![0]; if (q.rule === 'long') long++;
      expect(q.rule === 'long' || up.has(adj) ? v[a] > v[b] : v[a] < v[b], q.id).toBe(true);
      const say = (w: string[]) => { const x = JSON.parse(JSON.stringify(s)); x.q[0] = q; x.step = 'ask'; x.built = w.map((k) => q.tiles.indexOf(k)); R.apply(x, { id: 'check' }); return x; };
      const mid = q.answer.slice(1, -1), rev = say([b, ...mid, a]), ask = say(['is', a, ...q.answer.slice(2)]);
      expect(rev.err).toBe('E_READ'); expect(rev.note).toMatch(/tersini/); expect(ask.err).toBe('E_ORDER'); expect(ask.note).toMatch(/soru olur/);
      expect(say(q.answer)).toMatchObject({ ok: true, note: null });
      expect(say([...q.answer.slice(0, -1), q.extra[0]])).toMatchObject({ ok: false, err: q.extra[1] });
    }
    expect(long).toBeGreaterThan(50);
  });
  it('dokunma sorusu: 1. bölümde -est yok; aynı karede iki çamurcuk durmaz; son dalga kısa sürer', () => {
    for (const seed of seeds) for (const bad of [false, true]) for (let li = 0; li < 6; li++) {
      const s = R.init(seed); s.unlocked = 6; R.jumpTo(s, li); let g = 0;
      while (s.step !== 'end' && g++ < 200) {
        if (li === 0 && s.step === 'ask') expect(R.cur(s).text).not.toMatch(/est\b/);
        if (s.step !== 'final') expect(new Set(s.mobs.map((m: any) => m.r + '-' + m.c)).size, `${seed} ${li} ${g}`).toBe(s.mobs.length);
        step(s, s.step === 'ask' && bad ? wrongOf(s) : R.expected(s)); if (s.frames) expect(s.frames.length).toBeLessThan(20);
      }
      expect(s.step).toBe('end');
    }
  }, 60000);
  it('kapıya varan çamurcuk sıranın başına döner; nar dikilmeyen sıra temizlenmez', () => {
    const s = R.init(2); s.plants = []; let g = 0; while (s.step !== 'end' && g++ < 200) step(s, R.expected(s));
    expect(s.result.clear).toBe(false); expect(s.mobs.length).toBeGreaterThan(0);
  });
  // Bahçe stratejisi: tabelası gösterilen sıradan başlayarak diken oyuncu; `wait` ise yalnız çamuru akmış canavara göre diker.
  const garden = (seed: number, li: number, pick: (s: any, r: number) => string, wait = false, each?: (s: any) => void) => {
    const s = R.init(seed); s.unlocked = 6; R.jumpTo(s, li); let g = 0;
    while (s.step !== 'end' && g++ < 400) {
      const need = [s.next, 0, 1, 2, 3, 4].filter((r, i, l) => l.indexOf(r) === i && (!wait || s.known[r])).sort((a, b) => s.plants.filter((p: any) => p.r === a).length - s.plants.filter((p: any) => p.r === b).length)
        .find((r) => !s.plants.some((p: any) => p.r === r && p.k === pick(s, r)));
      if (need !== undefined) {
        const k = pick(s, need); const ids = () => R.actions(s).map((a: any) => a.id);
        if (ids().includes('card-' + k)) { step(s, 'card-' + k); const put = ids().find((a: string) => a.startsWith(`put-${need}-`)); step(s, put ?? 'card-' + k); }
      }
      each?.(s); step(s, R.expected(s)); each?.(s);
    }
    return s.result;
  };
  it('bitki seçimi önemlidir: doğru bitki bahçeyi temizler, tek tür bitki temizleyemez', () => {
    const best: Record<string, string> = { Mimi: 'cilek', Bobo: 'cilek', Lulu: 'nar', Gogo: 'karpuz' }, clear: Record<string, number> = { best: 0, wait: 0, cilek: 0, nar: 0, karpuz: 0 }; let n = 0;
    for (let li = 0; li < 6; li++) for (let seed = 1; seed <= 15; seed++) {
      n++; if (garden(seed, li, (s, r) => best[s.lanes[r]]!).clear) clear.best!++;
      if (garden(seed, li, (s, r) => best[s.lanes[r]]!, true).clear) clear.wait!++;
      for (const k of ['cilek', 'nar', 'karpuz']) if (garden(seed, li, () => k).clear) clear[k]!++;
    }
    expect(clear.best! / n).toBeGreaterThan(0.9); expect(clear.wait! / n, 'tabelayı okumadan bekleyen').toBeLessThan(0.1); for (const k of ['cilek', 'nar', 'karpuz']) expect(clear[k]! / n, k).toBeLessThan(0.1);
  }, 60000);
  it('son dalgada iki boş sıranın yolcusu değişir: yeni tabela açılır, sahnedeki canavarın türü değişmez', () => {
    const best: Record<string, string> = { Mimi: 'cilek', Bobo: 'cilek', Lulu: 'nar', Gogo: 'karpuz' }, bad: string[] = []; let seen = 0;
    for (let seed = 1; seed <= 6; seed++) for (let li = 0; li < 6; li++) {
      let was: any = null; const at = `tohum ${seed} bölüm ${li + 1}`;
      garden(seed, li, (s, r) => best[s.lanes[r]]!, false, (s) => {
        const now = JSON.parse(JSON.stringify({ lanes: s.lanes, mobs: s.mobs, sun: s.sun, swapped: s.swapped })), old = new Map((was?.mobs ?? []).map((m: any) => [m.id, m.k]));
        for (const m of now.mobs) if (m.k !== now.lanes[m.r] || (old.has(m.id) && m.k !== old.get(m.id))) bad.push(at + ' tür');
        if (was && now.swapped && !was.swapped) {
          seen++; const [a, b] = now.swapped;
          if (now.lanes[a] !== was.lanes[b] || now.lanes[b] !== was.lanes[a] || was.lanes[a] === was.lanes[b]) bad.push(at + ' değişim');
          if (now.sun - was.sun < 100) bad.push(at + ' güneş');
          if (now.mobs.some((m: any) => now.swapped.includes(m.r) && old.has(m.id)) || !now.mobs.some((m: any) => now.swapped.includes(m.r))) bad.push(at + ' sıra');
        } else if (was && now.lanes.join() !== was.lanes.join()) bad.push(at + ' erken');
        was = now;
      });
    }
    expect(bad).toEqual([]); expect(seen).toBeGreaterThan(25);
  }, 60000);
  it('cevap yalnız bir adsa tabela sorudaki sıfatı yazmaz', () => {
    expect(R.leaks({ text: 'Who is the tallest?', opts: [{ t: 'Lulu', err: null }] }, 'It is the tallest of the four.')).toBe(true);
    expect(R.leaks({ text: 'Who is the tallest?', opts: [{ t: 'Lulu', err: null }] }, 'It is the heaviest of the four.')).toBe(false);
  });
  it('dört canavar her bölümde vardır; tabela yalnız o canavara uyar; atış yalnız uygun canavarı etkiler', () => {
    const M = R.MONSTERS as Record<string, { cm: number; kg: number }>, has: Record<string, string> = { Mimi: 'green leaf', Bobo: 'cooking pot', Lulu: 'blue umbrella', Gogo: 'rubber boot' };
    const fits = (text: string, x: string) => {
      if (/has got/.test(text)) return text.includes(has[x]!);
      return text.replace('.', '').split(/, but /).every((part) => {
        const c = part.match(/(taller|shorter|heavier|lighter) than (\w+)/), e = part.match(/(is|isn’t) the (tallest|shortest|heaviest)/);
        if (c) { const u = /tall|short/.test(c[1]!) ? 'cm' : 'kg', d = M[x]![u] - M[c[2]!]![u]; return /tall|heav/.test(c[1]!) ? d > 0 : d < 0; }
        const u = e![2] === 'heaviest' ? 'kg' : 'cm', v = Object.values(M).map((m) => m[u]), top = e![2] === 'shortest' ? Math.min(...v) : Math.max(...v);
        return (M[x]![u] === top) === (e![1] === 'is');
      });
    };
    for (const seed of seeds) for (let li = 0; li < 6; li++) {
      const s = R.init(seed); s.unlocked = 6; R.jumpTo(s, li); expect(new Set(s.lanes).size).toBe(4);
      for (let r = 0; r < 5; r++) expect(Object.keys(M).filter((x) => fits(R.clue(s, r), x)), R.clue(s, r)).toEqual([s.lanes[r]]);
      for (const m of s.mobs) expect(m.k).toBe(s.lanes[m.r]);
    }
  });
  it('“neden?” adımı: doğru cevaptan sonra kanıt cümlesi istenir; doğru ama kanıt olmayan cümle ayrı hata alır', () => {
    let the = 0, than = 0;
    for (let i = 0; i < 300; i++) for (const tpl of ['chain', 'owner']) {
      const s = R.init(1); s.unlocked = 6; R.jumpTo(s, 5); s.q[0] = R.make(i, 5, 1, i, [], tpl); const good = 'ans-' + s.q[0].opts.findIndex((o: any) => !o.err), q0 = s.q[0];
      step(s, good); expect(s.step).toBe('ask'); expect(s.why).toBe(true); expect(s.right).toBe(0);
      const q = R.cur(s); if (q.the) the++; else than++;
      expect(new Set(q.tiles).size).toBe(q.tiles.length);
      const say = (w: string[]) => { const x = JSON.parse(JSON.stringify(s)); for (const k of w) step(x, 'word-' + q.tiles.indexOf(k)); step(x, 'check'); return x; };
      const yes = say(q.answer); expect(yes).toMatchObject({ ok: true, right: 1, firstRight: 1 }); expect(yes.events.some((e: any) => e.type === 'attempt' && e.payload.stepId === 'reason' && e.payload.correct)).toBe(true);
      step(yes, 'next'); expect(yes.why).toBe(false);
      if (q.the) { expect(say([...q.answer.slice(0, 3), q.extra[0]]).err).toBe('E_COMP_SUP'); continue; }
      const third = say([...q.answer.slice(0, 4), q.extra[0]]); expect(['E_REASON', 'E_READ']).toContain(third.err); expect(third.firstRight).toBe(0); expect(third.q.at(-1)).toMatchObject({ retest: true, tpl });
      expect(say([q.answer[4], ...q.answer.slice(1, 4), q.answer[0]]).err).toBe('E_READ');
      // Kanıt gerçekten verilen bilgide var.
      if (tpl === 'chain') expect(q0.text).toContain(q.answer.join(' ') + '.'); else { const v = Object.fromEntries(q.fig.map((f: any) => [f.name, f.v])); expect(/younger/.test(q.answer[2]) ? v[q.answer[0]] < v[q.answer[4]] : v[q.answer[0]] > v[q.answer[4]]).toBe(true); expect(q0.text).toContain(`than ${q.answer[4]}`); }
    }
    expect(the).toBeGreaterThan(50); expect(than).toBeGreaterThan(200);
    const e = R.init(1); e.unlocked = 6; R.jumpTo(e, 6); expect(e.q.every((q: any) => q.reason === null)).toBe(true); // sınav doğruluğu ele vermez
  }, 60000);
  it('“neden?” adımının her yanlış dizilişinde açıklama doğrudur: ad sıfat sanılmaz, doğru cümleye yanlış, yanlış cümleye doğru denmez', () => {
    const perms = (l: string[], n: number): string[][] => (n === 0 ? [[]] : l.flatMap((x, i) => perms([...l.slice(0, i), ...l.slice(i + 1)], n - 1).map((p) => [x, ...p])));
    let given = 0, contra = 0;
    for (let i = 0; i < 40; i++) for (const tpl of ['chain', 'owner']) {
      const s = R.init(1); s.unlocked = 6; R.jumpTo(s, 5); const q0 = R.make(i, 5, 1, i, [], tpl); if (q0.reason.the) continue; s.q[0] = q0; step(s, 'ans-' + q0.opts.findIndex((o: any) => !o.err));
      const q = R.cur(s), comp = q.answer[2], base = JSON.stringify(s);
      // Bilgiyi testte ayrı kur: zincirde soru metninden, sahip sorusunda karttan.
      const rank: Record<string, number> = {}; if (tpl === 'chain') { const e = [...q0.text.matchAll(/(\w+) is \w+ than (\w+)\./g)].map((m) => [m[1]!, m[2]!]); const first = e.find((x) => !e.some((y) => y[1] === x[0]))!, last = e.find((x) => x !== first)!; [first[0]!, first[1]!, last[1]!].forEach((n, k) => { rank[n] = k; }); } else for (const f of q.fig) rank[f.name] = comp === 'younger' ? f.v : -f.v;
      for (const w of perms(q.tiles, 5)) {
        if (w.join(' ') === q.answer.join(' ')) continue;
        const x = JSON.parse(base); x.built = w.map((k) => q.tiles.indexOf(k)); R.apply(x, { id: 'check' });
        expect(x.note, w.join(' ')).toBeTruthy(); expect(x.note).not.toMatch(/“(Mimi|Bobo|Lulu|Gogo)”|diye bir sözcük yok|hepsi içinde/);
        const well = w[1] === 'is' && w[2] === comp && w[3] === 'than' && w[0]! in rank && w[4]! in rank;
        if (!well) { expect(x.err).toBe('E_ORDER'); expect(x.note).toMatch(/Sıra:|soru olur/); continue; }
        const yes = rank[w[0]!]! < rank[w[4]!]!; expect(x.err, w.join(' ')).toBe(yes ? 'E_REASON' : 'E_READ');
        if (yes) { expect(x.note).toMatch(/doğru, ama/); if (tpl === 'chain' && q0.text.includes(w.join(' ') + '.')) { given++; expect(x.note).toMatch(/^Bu ipucu doğru, ama .* göstermiyor\.$/); } } else { contra++; expect(x.note).toMatch(/uymuyor/); expect(x.note).toMatch(tpl === 'chain' ? /ipuçlarına/ : /karttaki/); }
      }
    }
    expect(given).toBeGreaterThan(20); expect(contra).toBeGreaterThan(100);
  }, 90000);
  it('tabela sorunun cevabını vermez: aynı yapı ya da sözcük geçiyorsa ve dokunma sorusunda kapalıdır', () => {
    let shut = 0, open = 0;
    for (const seed of seeds) for (let li = 0; li < 6; li++) {
      const s = R.init(seed); s.unlocked = 6; R.jumpTo(s, li);
      for (const q of s.q) for (let r = 0; r < 5; r++) {
        const c = R.clue(s, r), hide = R.leaks(q, c); if (hide) shut++; else open++;
        if (q.tap) expect(hide).toBe(true); const good = q.answer?.join(' ') ?? q.opts.find((o: any) => !o.err).t;
        for (const w of ['than', 'heavier', 'lighter', 'taller', 'shorter', 'tallest', 'shortest', 'heaviest', 'umbrella', 'leaf', 'pot', 'boot', 'has got']) if (!hide && good.includes(w)) expect(c, q.id).not.toContain(w);
      }
    }
    expect(shut).toBeGreaterThan(100); expect(open).toBeGreaterThan(100);
  });
  it('eski kayıt yeni bahçeyle açılır; sorular ve ilerleme korunur', () => {
    const s = R.init(5); step(s, 'learn'); s.completed.x = 1; const q = s.q.map((x: any) => x.id); for (const k of ['lanes', 'known', 'next', 'why', 'hinted']) delete s[k];
    R.migrate(s); expect(s.lanes).toHaveLength(5); expect(s.mobs.length).toBeGreaterThan(0); expect(s.q.map((x: any) => x.id)).toEqual(q); expect(s.completed.x).toBe(1); step(s, R.expected(s));
  });

  it('cevap verilince canavar yer değiştirmez: sırası aynı kalır, ışınlanmaz, vurulmadan kaybolmaz', () => {
    let tap = 0, seen = 0;
    for (let li = 0; li < 6; li++) for (let seed = 1; seed <= 12; seed++) for (const wrong of [false, true]) {
      const s = R.init(seed); s.unlocked = 6; R.jumpTo(s, li);
      for (let g = 0; s.step !== 'end' && g < 120; g++) {
        const before = s.mobs.map((m: any) => ({ ...m })), isTap = s.step === 'ask' && R.cur(s).tap;
        let id = R.expected(s);
        if (wrong && s.step === 'ask' && !R.cur(s).tiles && g % 3 === 0) id = 'ans-' + R.cur(s).opts.findIndex((o: any) => o.err);
        const answering = /^ans-|^check$/.test(id);
        R.apply(s, { id });
        if (!answering) continue;
        if (isTap) tap++;
        for (const m of before) {
          const now = s.mobs.find((x: any) => x.id === m.id);
          if (!now) { expect(s.plants.some((p: any) => p.r === m.r), `B${li + 1} t${seed}: ${m.k} bitki yokken kayboldu`).toBe(true); continue; }
          seen++; expect(now.r, `B${li + 1} t${seed}: sıra değişti`).toBe(m.r); expect(now.k).toBe(m.k); if (!s.fx.some((f: any) => f.k === 'home' && f.r === m.r)) expect(Math.abs(now.c - m.c), `B${li + 1} t${seed}: ışınlandı`).toBeLessThanOrEqual(1);
        }
      }
    }
    expect(tap).toBeGreaterThan(20); expect(seen).toBeGreaterThan(200);
  });
});
