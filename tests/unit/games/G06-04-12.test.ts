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
          if (q.tap) for (const f of q.fig) expect(s.mobs.some((m: any) => m.k === f.name)).toBe(true);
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
  }, 20000);
  it('kapıya varan çamurcuk sıranın başına döner; nar dikilmeyen sıra temizlenmez', () => {
    const s = R.init(2); s.plants = []; let g = 0; while (s.step !== 'end' && g++ < 200) step(s, R.expected(s));
    expect(s.result.clear).toBe(false); expect(s.mobs.length).toBeGreaterThan(0);
  });
  // Bahçe stratejisi: s.known olan sıraya bitki seçen bir oyuncu.
  const garden = (seed: number, li: number, pick: (s: any, r: number) => string) => {
    const s = R.init(seed); s.unlocked = 6; R.jumpTo(s, li); let g = 0;
    while (s.step !== 'end' && g++ < 400) {
      const need = [0, 1, 2, 3, 4].filter((r) => s.known[r]).sort((a, b) => s.plants.filter((p: any) => p.r === a).length - s.plants.filter((p: any) => p.r === b).length)
        .find((r) => !s.plants.some((p: any) => p.r === r && p.k === pick(s, r)));
      if (need !== undefined) {
        const k = pick(s, need); const ids = () => R.actions(s).map((a: any) => a.id);
        if (ids().includes('card-' + k)) { step(s, 'card-' + k); const put = ids().find((a: string) => a.startsWith(`put-${need}-`)); step(s, put ?? 'card-' + k); }
      }
      step(s, R.expected(s));
    }
    return s.result;
  };
  it('bitki seçimi önemlidir: doğru bitki bahçeyi temizler, tek tür bitki temizleyemez', () => {
    const best: Record<string, string> = { Mimi: 'cilek', Bobo: 'cilek', Lulu: 'nar', Gogo: 'karpuz' }, clear: Record<string, number> = { best: 0, cilek: 0, nar: 0, karpuz: 0 }; let n = 0;
    for (let li = 0; li < 6; li++) for (let seed = 1; seed <= 15; seed++) {
      n++; if (garden(seed, li, (s, r) => best[s.lanes[r]]!).clear) clear.best!++;
      for (const k of ['cilek', 'nar', 'karpuz']) if (garden(seed, li, () => k).clear) clear[k]!++;
    }
    expect(clear.best! / n).toBeGreaterThan(0.9); for (const k of ['cilek', 'nar', 'karpuz']) expect(clear[k]! / n, k).toBeLessThan(0.1);
  }, 30000);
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
      const third = say([...q.answer.slice(0, 4), q.extra[0]]); expect(third.err).toBe('E_REASON'); expect(third.firstRight).toBe(0); expect(third.q.at(-1)).toMatchObject({ retest: true, tpl });
      expect(say([q.answer[4], ...q.answer.slice(1, 4), q.answer[0]]).err).toBe('E_READ');
      // Kanıt gerçekten verilen bilgide var.
      if (tpl === 'chain') expect(q0.text).toContain(q.answer.join(' ') + '.'); else { const v = Object.fromEntries(q.fig.map((f: any) => [f.name, f.v])); expect(/younger/.test(q.answer[2]) ? v[q.answer[0]] < v[q.answer[4]] : v[q.answer[0]] > v[q.answer[4]]).toBe(true); expect(q0.text).toContain(`than ${q.answer[4]}`); }
    }
    expect(the).toBeGreaterThan(50); expect(than).toBeGreaterThan(200);
    const e = R.init(1); e.unlocked = 6; R.jumpTo(e, 6); expect(e.q.every((q: any) => q.reason === null)).toBe(true); // sınav doğruluğu ele vermez
  });
  it('eski kayıt yeni bahçeyle açılır; sorular ve ilerleme korunur', () => {
    const s = R.init(5); step(s, 'learn'); s.completed.x = 1; const q = s.q.map((x: any) => x.id); for (const k of ['lanes', 'known', 'next', 'why', 'hinted']) delete s[k];
    R.migrate(s); expect(s.lanes).toHaveLength(5); expect(s.mobs.length).toBeGreaterThan(0); expect(s.q.map((x: any) => x.id)).toEqual(q); expect(s.completed.x).toBe(1); step(s, R.expected(s));
  });
});
