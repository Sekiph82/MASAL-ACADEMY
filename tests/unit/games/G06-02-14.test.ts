// Renk Laboratuvarı (G06-02-14): bilim kuralı, görev ve kaynak testleri.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { gamesDir, loadRules } from '../helpers/game-rules';

const ID = 'G06-02-14', dir = join(gamesDir, ID), R = loadRules(ID);
const manifest = JSON.parse(readFileSync(join(dir, 'masal.json'), 'utf8'));
const act = (s: any, id: string) => { if (!R.actions(s).some((a: any) => a.id === id)) throw new Error(`yasal değil: ${id}`); R.apply(s, { id }); };
const play = (s: any, until: (s: any) => boolean) => { let g = 0; while (!until(s) && g++ < 900) act(s, R.expected(s)); return s; };
const at = (li: number, seed = 1) => { const s = R.init(seed); s.unlocked = 8; R.jumpTo(s, li); return s; };
const gate = (s: any, kind: string) => play(s, (x) => x.step === 'gate' && R.task(x).kind === kind);

describe(`${ID} bilim kuralı`, () => {
  it('yüzey yalnız yansıttığı ve ışıkta bulunan rengi geri gönderir', () => {
    const table: Record<string, Record<string, string>> = {
      beyaz: { beyaz: 'beyaz', kirmizi: 'kirmizi', yesil: 'yesil', mavi: 'mavi' },
      siyah: { beyaz: 'siyah', kirmizi: 'siyah', yesil: 'siyah', mavi: 'siyah' },
      kirmizi: { beyaz: 'kirmizi', kirmizi: 'kirmizi', yesil: 'siyah', mavi: 'siyah' },
      yesil: { beyaz: 'yesil', kirmizi: 'siyah', yesil: 'yesil', mavi: 'siyah' },
      mavi: { beyaz: 'mavi', kirmizi: 'siyah', yesil: 'siyah', mavi: 'mavi' },
    };
    for (const [surface, row] of Object.entries(table)) for (const [lamp, want] of Object.entries(row)) {
      expect(R.nameOf(R.look(surface, lamp)), `${surface} taş, ${lamp} ışık`).toBe(want);
      expect(R.seen(surface, lamp)).toBe(want !== 'siyah');
    }
  });
  it('gelen ışık = yansıyan + soğurulan', () => {
    for (const s of ['beyaz', 'siyah', 'kirmizi', 'yesil', 'mavi']) for (const l of ['beyaz', 'kirmizi', 'yesil', 'mavi'])
      expect(R.look(s, l).reduce((a: number, b: number) => a + b) + R.amount(s, l)).toBe(R.COLORS[l].reduce((a: number, b: number) => a + b));
  });
  it('renkli cam yalnız kendi rengini geçirir: GDD doğruluk tablosu (4 fener × camsız, 3 cam, iki cam)', () => {
    const B = ['kirmizi', 'yesil', 'mavi'];
    expect(R.passes('beyaz', [])).toEqual(B);
    for (const g of B) expect(R.passes('beyaz', [g]), `beyaz + ${g} cam`).toEqual([g]);
    for (const l of B) {
      expect(R.passes(l, [])).toEqual([l]);
      for (const g of B) expect(R.passes(l, [g]), `${l} fener + ${g} cam`).toEqual(l === g ? [l] : []);
    }
    for (const l of ['beyaz', ...B]) for (const a of B) for (const b of B) expect(R.passes(l, [a, b]), `${l} + ${a} + ${b}`).toEqual(a === b && (l === 'beyaz' || l === a) ? [a] : []);
    expect(R.stopAt('beyaz', 'mavi')).toBe('glass'); expect(R.stopAt('kirmizi', 'mavi')).toBe('lamp'); expect(R.stopAt('kirmizi', 'kirmizi')).toBe('glass');
  });
  it('aynı tohum aynı oyun; tanık yol 40 tohumda bütün bölümleri yanlışsız bitirir', () => {
    expect(JSON.stringify(R.init(7))).toBe(JSON.stringify(R.init(7)));
    for (let seed = 1; seed <= 40; seed++) {
      const s = R.init(seed), events: any[] = [];
      for (const id of R.solve(s)) { if (R.tags(s, { id }).some((x: string) => x.endsWith(':violate'))) throw new Error(`tanık yanlış: ${id}`); act(s, id); events.push(...s.events); }
      expect(R.status(s)).toBe('won'); expect(Object.keys(s.mastered)).toHaveLength(7);
      const tries = events.filter((e) => e.type === 'attempt'); expect(tries).toHaveLength(93); expect(tries.every((e) => e.payload.correct)).toBe(true);
      expect(new Set(tries.map((e) => e.payload.taskId)).size).toBe(93); expect(s.lanterns).toBe(93);
    }
  }, 60_000);
  it('her seçimli geçitte tek doğru, her taş sırasında tek görünen taş var; vitrin ve kampın her geçidi çözülür', () => {
    for (let seed = 1; seed <= 60; seed++) for (let li = 0; li < 6; li++) for (const t of at(li, seed).tasks) {
      if (t.kind === 'window' || t.kind === 'camp') { const n = R.solutions(t).length, all = R.freeKeys(t).reduce((a: number, k: string) => a * R.choices(t, k).length, 1); expect(n, t.id).toBeGreaterThan(0); expect(n / all, t.id).toBeLessThanOrEqual(0.25); continue; }
      if (t.kind === 'path') t.rows.forEach((row: string[], r: number) => expect(row.filter((c) => R.seen(c, t.lamps[r]) === (t.want[r] === 'seen')), t.id).toHaveLength(1));
      if (t.mode === 'choose') expect(t.lamps.flatMap((lamp: string) => t.options.filter((x: string) => R.judge({ ...t, lamp, choice: x }).ok)), t.id).toHaveLength(t.goal === 'dark' ? 2 : 1);
      else if (t.options) expect(t.options.filter((x: string) => R.judge({ ...t, choice: x }).ok), t.id).toHaveLength(1);
    }
  });
  const nameAt = (c: string, l: string) => R.nameOf(R.look(c, l));
  // Ters soruların her biri için: yalnız kanıttan (ekranda yazandan) çıkan doğru seçenekler.
  const fits = (t: any, row: any, x: string) =>
    t.kind === 'clue' ? row.clues.every(([c, v]: string[]) => nameAt(c!, x) === v)
    : t.kind === 'sign' ? row.arrows.every((a: string, i: number) => (x === 'beyaz' ? 'renkli' : nameAt(a, x) === nameAt('beyaz', x) ? 'yok' : 'kara') === row.want[i])
    : row.conds.every(([l, v]: string[]) => (nameAt(x, l!) === 'siyah') === (v === 'siyah'));
  const questions = (seed: number) => [...at(1, seed).tasks.filter((t: any) => t.kind === 'sign'), ...at(2, seed).tasks, ...at(3, seed).tasks].flatMap((t: any) => {
    if (['clue', 'sign'].includes(t.kind)) return t.rows.map((row: any) => ({ t, row, options: row.options as string[] }));
    if (t.kind === 'rays') return [{ t, row: t, options: ['kirmizi', 'yesil', 'mavi', 'beyaz'] }];
    return [];
  });
  it('ters sorularda cevap ışık modelinden tek çıkar; 1000 tohumda hiçbir yanlış seçenek de doğru değildir', () => {
    for (let seed = 1; seed <= 1000; seed++) {
      for (const q of questions(seed)) expect(q.options.filter((x) => fits(q.t, q.row, x)), q.t.id).toHaveLength(1);
      for (const t of [...at(2, seed).tasks, ...at(3, seed).tasks]) if (t.kind === 'path') t.rows.forEach((row: string[], r: number) => expect(row.filter((c) => R.seen(c, t.lamps[r]) === (t.want[r] === 'seen')), t.id).toHaveLength(1));
    }
  }, 400_000);
  it('ezber yollar 1000 tohumda her soru türünde şansı belirgin biçimde aşamaz', () => {
    // Ekrandaki sözcükler: fener, taş, ok adları ve görülen renkler.
    const words = (t: any, row: any): string[] => (t.kind === 'clue' ? row.clues.flat() : t.kind === 'sign' ? row.arrows : row.conds.map((c: string[]) => c[0]));
    const pools: Record<string, (q: any) => string[]> = {
      'adı geçmeyen renk': (q) => { const w = words(q.t, q.row), un = q.options.filter((x: string) => x !== 'beyaz' && !w.includes(x)); return un.length ? un : q.options.filter((x: string) => !w.includes(x)); },
      'adı geçen renk': (q) => q.options.filter((x: string) => words(q.t, q.row).includes(x)),
      'hep beyaz': () => ['beyaz'],
      ...Object.fromEntries([0, 1, 2, 3].map((i) => [`hep ${i + 1}. düğme`, (q: any) => [q.options[i]]])),
    };
    const score: Record<string, Record<string, [number, number]>> = {}, answers: Record<string, Record<string, number>> = {};
    for (let seed = 1; seed <= 1000; seed++) for (const q of questions(seed)) {
      const good = q.options.find((x: string) => fits(q.t, q.row, x))!, kind = q.t.kind as string;
      (answers[kind] ||= {})[good] = (answers[kind]![good] || 0) + 1;
      for (const [name, pool] of Object.entries(pools)) {
        const p = pool(q), cell = ((score[kind] ||= {})[name] ||= [0, 0]);
        cell[0] += p.includes(good) ? 1 / p.length : 0; cell[1] += 1; // eşit adaylar arasında rastgele seçimin beklenen başarısı
      }
    }
    const rate: Record<string, Record<string, number>> = {};
    for (const [kind, rows] of Object.entries(score)) {
      rate[kind] = Object.fromEntries(Object.entries(rows).map(([name, [hit, n]]) => [name, Math.round((100 * hit) / n)]));
      rate[kind]!['en sık cevap'] = Math.round((100 * Math.max(...Object.values(answers[kind]!))) / Object.values(answers[kind]!).reduce((a, b) => a + b));
    }
    console.log('ezber yolların soru başına başarısı (%):', JSON.stringify(rate));
    expect(Object.keys(rate).sort()).toEqual(['clue', 'rays', 'sign']);
    for (const rows of Object.values(rate)) for (const [name, r] of Object.entries(rows)) expect(r, name).toBeLessThanOrEqual(40); // dört seçenekte şans 25
  }, 400_000);
  it('rehberli bölümün cevapları tohuma ve tekrar oynamaya göre değişir', () => {
    const seen: Record<string, Set<string>> = { lamp: new Set(), prism: new Set(), rays: new Set(), ice: new Set() }, count: Record<string, Record<string, number>> = {};
    const answer = (t: any) => (t.kind === 'rays' ? t.target : t.kind === 'prism' ? R.passes(t.lamp, t.filters).join('+') + t.gap : t.options.find((x: string) => R.judge({ ...t, choice: x }).ok));
    for (let seed = 1; seed <= 1000; seed++) for (const t of [...at(0, seed).tasks, ...at(1, seed).tasks]) if (seen[t.kind]) { const a = answer(t); seen[t.kind]!.add(a); (count[t.kind] ||= {})[a] = (count[t.kind]![a] || 0) + 1; }
    for (const [kind, set] of Object.entries(seen)) expect(set.size, kind).toBeGreaterThanOrEqual(3);
    for (const [kind, c] of Object.entries(count)) expect(Math.max(...Object.values(c)) / Object.values(c).reduce((a, b) => a + b), kind).toBeLessThanOrEqual(0.66);
    let changed = 0;
    for (let seed = 1; seed <= 100; seed++) {
      const li = seed % 2, s = at(li, seed), read = () => s.tasks.filter((t: any) => seen[t.kind]).map(answer).join(), first = read();
      play(s, (x) => x.step === 'report'); act(s, 'again'); if (read() !== first) changed++;
    }
    expect(changed).toBeGreaterThan(90);
  }, 60_000);
  it('prizma geçidi her tohumda üç bölümde de eylemle sorulur; transferde dört durum eşit gelir', () => {
    const goals = new Set<string>(), cas: Record<string, number> = {}, pairs: Record<string, number> = {}, exact: Record<string, number> = {};
    const full = (t: any, o: object = {}) => { const x = { ...t, ...o }; return R.passes(x.lamp, x.filters).join() + '|' + R.stopAt(x.lamp, x.gap); };
    for (let seed = 1; seed <= 1000; seed++) for (const li of [1, 2, 3]) {
      const list = at(li, seed).tasks.filter((t: any) => t.kind === 'prism' && !t.rep); expect(list).toHaveLength(li === 3 ? 3 : 1);
      const t = list[0];
      if (li === 1) { expect(t.filters).toHaveLength(1); expect(R.passes(t.lamp, t.filters)).not.toContain(t.gap); cas[t.cas] = (cas[t.cas] || 0) + 1; }
      if (li === 2) {
        goals.add(t.goal + '-' + t.colour); expect(t.filters).toEqual([]);
        // Tek başına cam ya da tek başına fener seçimi cevabı belirlemez.
        const pairs = t.lamps.flatMap((l: string) => t.options.map((g: string) => [l, g])), good = pairs.filter(([l, g]: string[]) => R.judge({ ...t, lamp: l, choice: g }).ok);
        expect(good.length).toBeGreaterThan(0); expect(good.length / pairs.length).toBeLessThanOrEqual(0.5);
      }
      if (li === 3) {
        // Üç geçit üç ayrı durumdur ve doğru cevapları (kalas + kaldığı yer) birbirinden farklıdır.
        expect(new Set(list.map((x: any) => x.cas)).size).toBe(3);
        for (const x of list) {
          const want = R.passes(x.lamp, x.filters), why = R.stopAt(x.lamp, x.gap);
          expect(want, x.id).not.toContain(x.gap);
          expect(x.lamp === 'beyaz' ? 'white' : x.lamp === x.filters[0] ? 'same' : x.gap === x.lamp ? 'glass' : 'lamp').toBe(x.cas);
          // Cam rengi cevabı değiştirir: başka camda ya kalas ya da kaldığı yer başka olur.
          expect(R.BASIC.some((g: string) => full(x, { filters: [g] }) !== full(x)), x.id).toBe(true);
          const pair = (want.length ? 'yanar' : 'hiç') + '+' + why, key = x.cas + ':' + want.join();
          pairs[pair] = (pairs[pair] || 0) + 1; exact[want.join() + '+' + why] = (exact[want.join() + '+' + why] || 0) + 1;
        }
      }
    }
    expect(goals.size).toBe(9);
    for (const c of R.CASES) expect(cas[c], c).toBeGreaterThan(180);
    // Ezber cevap çifti (yanacak kalaslar + kaldığı yer) 4'te 1 sınırını aşmaz.
    const total = Object.values(exact).reduce((a, b) => a + b);
    console.log('transfer kalas cevap çiftleri (%):', JSON.stringify(Object.fromEntries(Object.entries(exact).map(([k, n]) => [k, +((100 * n) / total).toFixed(1)]))));
    for (const [k, n] of Object.entries(exact)) expect(n / total, k).toBeLessThanOrEqual(0.27);
  }, 60_000);
  it('prizma yanlışları doğru hata kodunu verir', () => {
    const t = { kind: 'prism', mode: 'planks', lamp: 'beyaz', filters: ['mavi'], gap: 'yesil', why: 'glass', on: [2] };
    expect(R.judge(t).ok).toBe(true);
    expect(R.judge({ ...t, why: 'lamp' }).code).toBe('E_WHERE'); expect(R.judge({ ...t, why: 'prism' }).code).toBe('E_WHERE');
    expect(R.judge({ ...t, on: [0, 1] }).code).toBe('E_FILTER');
    expect(R.judge({ ...t, lamp: 'kirmizi', on: [0, 2], why: 'lamp' }).code).toBe('E_PRISM_ADDS');
    const dark = { ...t, lamp: 'kirmizi', on: [] as number[], none: true, why: 'lamp' };
    expect(R.judge(dark).ok).toBe(true); expect(R.ready(dark)).toBe(true); expect(R.ready({ ...dark, none: false })).toBe(false); expect(R.ready({ ...dark, why: null })).toBe(false);
    const c = { kind: 'prism', mode: 'choose', lamp: 'beyaz', filters: [], want: ['yesil'], options: ['yok', 'kirmizi', 'yesil', 'mavi'] };
    expect(R.judge({ ...c, choice: 'yesil' }).ok).toBe(true); expect(R.judge({ ...c, choice: 'kirmizi' }).code).toBe('E_FILTER'); expect(R.judge({ ...c, choice: 'yok' }).code).toBe('E_WHITE');
  });
  it('aynı türden iki geçit art arda gelmez; en uzun bölüm altı geçittir ve üç kazanım da sorulur', () => {
    const kinds = R.LEVELS.slice(0, 4).flatMap((l: any) => l.plan.map(([k]: any) => k));
    kinds.forEach((k: string, i: number) => expect(k, `${i}. geçit`).not.toBe(kinds[i - 1]));
    expect(Math.max(...R.LEVELS.slice(0, 4).map((l: any) => l.plan.length))).toBe(6);
    expect(kinds).toEqual(expect.arrayContaining(['ice', 'prism', 'path', 'rays', 'sign', 'clue', 'lamp']));
  });
  it('yol: her dokunuş bir zıplama; taş tutarsa ilerlenir, tutmazsa o sırada kalınır ve geçilenler korunur', () => {
    const s = gate(at(1, 4), 'path'); const t = R.task(s), good = (r: number) => t.rows[r].findIndex((c: string) => R.seen(c, t.lamps[r])), bad = (r: number) => t.rows[r].findIndex((c: string) => !R.seen(c, t.lamps[r]));
    expect(R.actions(s).map((a: any) => a.id)).not.toContain('submit');
    act(s, `stone-0-${good(0)}`); expect(s.step).toBe('gate'); expect(R.actions(s).filter((a: any) => a.type === 'stone').map((a: any) => a.id)).toEqual(['stone-1-0', 'stone-1-1', 'stone-1-2']);
    act(s, `stone-1-${bad(1)}`); expect(s.step).toBe('missed'); act(s, 'retry'); expect(R.task(s).picks[0]).not.toBeNull(); expect(R.task(s).picks.slice(1)).toEqual([null, null]);
  });
  it('gizlen-görün yolu iki isteği de içerir ve her sırada fener değişir', () => {
    for (let seed = 1; seed <= 200; seed++) { const t = at(3, seed).tasks.find((x: any) => x.sneak); expect(new Set(t.lamps).size).toBe(3); expect(new Set(t.want).size).toBe(2); }
  });
  it('dördüncü bölüm kuralını (yardımsız çözüm, kaçırılan benzeriyle döner) açılış kartında söyler', () => {
    const s = at(3); expect(s.step).toBe('intro'); expect(R.task(s).intro).toBe('four');
    const tr = JSON.parse(readFileSync(join(dir, 'game', 'i18n', 'tr.json'), 'utf8')); expect(tr['intro.four.0']).toContain('yardımsız çözmelisin');
  });
  // Renk adı eşleştiren oyuncu: soruda adı geçen rengi seçer.
  const matcher = (s: any, rnd: () => number) => {
    const t = R.task(s), any = <T>(a: T[]) => a[Math.floor(rnd() * a.length)]!;
    if (s.step !== 'gate') return R.expected(s);
    if (R.actions(s).some((a: any) => a.id === 'submit')) return 'submit';
    if (t.kind === 'prism') {
      if (t.mode === 'choose') {
        if (t.lamp === null) return `source-${t.lamps.includes(t.colour) ? t.colour : any(t.lamps as string[])}`;
        return `glass-${t.options.includes(t.colour) ? t.colour : any(t.options as string[])}`;
      }
      if (t.gap && t.why === null && t.on.length) return 'gap-glass';
      const named = [t.lamp, ...t.filters], i = [0, 1, 2].findIndex((j) => named.includes(R.BASIC[j]) && !t.on.includes(j));
      return i >= 0 ? `plank-${i}` : `plank-${any([0, 1, 2])}`;
    }
    if (t.kind === 'path') { const r = t.picks.indexOf(null), named = t.note ? t.note.map((n: string[]) => n[0]) : [t.lamps[r]], hit = [0, 1, 2].filter((i) => named.includes(t.rows[r][i])); return `stone-${r}-${any(hit.length ? hit : [0, 1, 2])}`; }
    if (R.ROWS.includes(t.kind)) { const r = t.picks.indexOf(null), row = t.rows[r], words = t.kind === 'sign' ? row.arrows : row.clues.flat(); const hit = row.options.filter((x: string) => words.includes(x)); return `pick-${r}-${any(hit.length ? hit : row.options)}`; }
    if (t.kind === 'rays') { const i = t.rays.indexOf(null), named = t.conds.map((c: string[]) => c[0]); return `ray-${i}-${named.includes(['kirmizi', 'yesil', 'mavi'][i]!) ? 1 : 0}`; }
    return `cloth-${t.options.includes(t.lamp) ? t.lamp : any(t.options as string[])}`;
  };
  const prng = (seed: number) => () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  it('renk adı eşleştiren oyuncu 300 denemede bağımsız ve transfer bölümünü neredeyse hiç geçemez', () => {
    let passed = 0; const kinds: Record<string, [number, number]> = {};
    for (const li of [2, 3]) for (let seed = 1; seed <= 300; seed++) {
      const s = at(li, seed), rnd = prng(seed * 7 + li);
      for (let g = 0; g < 4 * s.tasks.length && s.step !== 'report' && s.step !== 'round'; g++) {
        act(s, matcher(s, rnd));
        const e = s.events.find((x: any) => x.type === 'attempt'); if (!e) continue;
        const t = R.task(s), k = t.sneak ? 'gizlen-görün' : t.note ? 'notlu yol' : t.kind, c = (kinds[k] ||= [0, 0]); c[1] += 1; if (e.payload.correct) c[0] += 1;
      }
      if (s.completed[R.LEVELS[li].id]) passed++;
    }
    const all = Object.values(kinds).reduce((a, c) => [a[0]! + c[0], a[1]! + c[1]], [0, 0]);
    console.log(`renk adı eşleştiren: bölüm ${passed}/600, geçit ${all[0]}/${all[1]}`, JSON.stringify(kinds));
    expect(passed).toBeLessThanOrEqual(12); expect(all[0]! / all[1]!).toBeLessThan(0.15);
  }, 400_000);
  it('rastgele dokunan oyuncu 300 denemenin hiçbirinde oyunu bitiremez', () => {
    let won = 0, l3 = 0;
    for (let seed = 1; seed <= 300; seed++) {
      const s = R.init(seed), rnd = prng(seed * 31 + 5);
      for (let g = 0; g < 1500 && !s.done; g++) { const a = R.actions(s).filter((x: any) => !x.idle && !['level', 'again', 'repair'].includes(x.type)); R.apply(s, a[Math.floor(rnd() * a.length)]); }
      if (s.done) won++; if (s.completed['G06-02-14-L03']) l3++;
    }
    console.log(`rastgele oyuncu: bitiren ${won}/300, bağımsız bölümü geçen ${l3}/300`);
    expect(won).toBeLessThanOrEqual(3); expect(l3).toBeLessThanOrEqual(12);
  }, 400_000);
  it('her hata kodu doğru yanlıştan doğar ve seviyenin listesindedir', () => {
    const found = new Set<string>();
    for (let seed = 1; seed <= 40; seed++) for (let li = 0; li < R.LEVELS.length; li++) for (let k = 0; k < at(li, seed).tasks.length; k++) {
      const s = play(at(li, seed), (x) => x.ti === k && x.step === 'gate'), rnd = prng(seed * 101 + k + li);
      for (let g = 0; g < 40 && s.step === 'gate'; g++) { const a = R.actions(s).filter((x: any) => !x.idle && ['stone', 'ray', 'plank', 'glass', 'lamp', 'cloth', 'pick', 'source', 'gap', 'g0', 'g1', 'c0', 'c1', 'c2', 'c', 'l', 'd', 's', 'p', 'pot'].includes(x.type)); if (R.ready(R.task(s)) && g > 6) break; act(s, a[Math.floor(rnd() * a.length)].id); }
      if (s.step === 'gate') { if (!R.ready(R.task(s))) continue; act(s, 'submit'); }
      const e = s.events.find((x: any) => x.type === 'attempt').payload; if (e.correct) continue;
      found.add(e.errorCode); expect(manifest.levels[li].errorCodes).toContain(e.errorCode);
      expect(s.step).toBe('missed'); act(s, 'retry'); expect(['gate', 'rest']).toContain(s.step); expect(R.ready(R.task(s))).toBe(false);
    }
    expect([...found].sort()).toEqual(Object.keys(R.ERROR_TO_LEVEL).sort());
  }, 30000);
  it('onarım bölümü hatanın konusunu öğreten bölümdür: tabela ve pelerin hataları o geçitlerin öğretildiği bölüme gider', () => {
    const taught = (kind: string, sneak = false) => R.LEVELS.find((l: any) => l.plan.some(([k, o]: any) => k === kind && !!o.sneak === sneak && o.intro)).id;
    expect(R.ERROR_TO_LEVEL.E_SAME_COLOR).toBe(taught('sign'));
    expect(R.ERROR_TO_LEVEL.E_CLOAK).toBe(taught('path', true));
    for (let seed = 1; seed <= 20; seed++) for (const li of [1, 3]) {
      const s = play(at(li, seed), (x) => x.step === 'gate' && R.task(x).kind === 'path' && R.task(x).sneak); wrong(s);
      expect(s.result.code).toBe('E_CLOAK');
    }
    const tr = JSON.parse(readFileSync(join(dir, 'game', 'i18n', 'tr.json'), 'utf8'));
    for (const code of Object.keys(R.ERROR_TO_LEVEL)) expect(tr['report.repair.' + code], code).toBeTruthy();
  });
  it('sonuç etiketleri hangi fenerde olduğunu söyler', () => {
    const tr = JSON.parse(readFileSync(join(dir, 'game', 'i18n', 'tr.json'), 'utf8'));
    for (const k of ['mark.dark', 'mark.seen', 'mark.hop']) { expect(tr[k], k).toContain('{n}'); expect(tr[k], k).toContain('{lamp} fener'); }
  });
  const wrong = (s: any) => { const t = R.task(s), r = t.picks.indexOf(null); act(s, `stone-${r}-${t.rows[r].findIndex((c: string) => R.seen(c, t.lamps[r]) !== (t.want[r] === 'seen'))}`); };
  it('yanlış taştan sonra rehberli bölümde o sıranın taşları karışır', () => {
    let moved = 0;
    for (let seed = 1; seed <= 20; seed++) {
      const s = gate(at(1, seed), 'path'), before = JSON.stringify(R.task(s).rows);
      wrong(s); act(s, 'retry'); expect(R.task(s).picks).toEqual([null, null, null]); if (JSON.stringify(R.task(s).rows) !== before) moved++;
    }
    expect(moved).toBeGreaterThan(12);
  });
  it('bağımsız bölümde yanlıştan sonra aynı konudan yeni geçit gelir; tek hata bölümü geçirir ama ustalık vermez', () => {
    const s = gate(at(2, 5), 'path'), old = R.task(s).id; wrong(s); act(s, 'retry');
    expect(R.task(s).kind).toBe('path'); expect(R.task(s).note).toHaveLength(2); expect(R.task(s).id).not.toBe(old); expect(R.task(s).picks).toEqual([null, null, null]);
    play(s, (x) => x.step === 'report'); expect(s.mastered).toEqual({}); expect(s.report).toMatchObject({ total: 9, first: 8, repair: 'G06-02-14-L01' });
    expect(s.events.find((e: any) => e.type === 'level_completed').payload.tasksIndependentCorrect).toBe(8);
  });
  it('kaçırılan her geçit benzeriyle döner; bölüm bütün geçitler temiz çözülünce biter, tur yinelenmez', () => {
    const s = gate(at(2, 9), 'path'); wrong(s); act(s, 'retry'); play(s, (x) => x.step === 'gate' && R.task(x).kind === 'clue');
    const t = R.task(s); t.rows.forEach((row: any, r: number) => act(s, `pick-${r}-${row.options.find((x: string) => !R.rowOk('clue', row, x))}`)); act(s, 'submit'); act(s, 'retry'); expect(R.task(s).key).not.toBe(t.key);
    play(s, (x) => x.step === 'report' || x.step === 'round'); expect(s.step).toBe('report'); expect(s.report).toMatchObject({ total: 9, first: 7, of: 9, clean: 9 }); expect(s.mastered).toEqual({});
  });
  it('rapor notu ile "Tekrar çalış" düğmesi aynı bölümü gösterir', () => {
    const s = at(2, 4); gate(s, 'rays'); const t = R.task(s);
    for (let i = 0; i < 3; i++) act(s, `ray-${i}-${1 - R.COLORS[t.target][i]}`); act(s, 'submit'); act(s, 'retry');
    play(s, (x) => x.step === 'report'); expect(s.report.repair).toBe('G06-02-14-L01'); expect(R.ERROR_TO_LEVEL[s.report.code]).toBe(s.report.repair);
  });
  it('ipucuyla geçilen geçit ustalık vermez; bağımsız bölümde en çok bir ipucu var', () => {
    const s = at(2, 3); act(s, 'hint'); expect(R.actions(s).map((a: any) => a.id)).not.toContain('hint'); play(s, (x) => x.step === 'report'); expect(s.report.first).toBe(8); expect(s.mastered).toEqual({});
  });
  it('taş ustasında çıkabilecek her hedefin ipucu ve açıklama metni vardır', () => {
    const tr = JSON.parse(readFileSync(join(dir, 'game', 'i18n', 'tr.json'), 'utf8')), targets = new Set<string>();
    for (let seed = 1; seed <= 100; seed++) for (const li of [1, 2]) for (const t of at(li, seed).tasks) if (t.kind === 'rays') targets.add(t.target);
    expect([...targets].sort()).toEqual(['beyaz', 'kirmizi', 'mavi', 'yesil']);
    for (const c of targets) for (const key of [`ok.rays.${c}`, `need.${c}`]) expect(tr[key], key).toBeTruthy();
  });
  it('oyun bitince bölüm tekrar oynanabilir ve onarım bölümü açılabilir', () => {
    const s = R.init(2); for (const id of R.solve(s)) act(s, id);
    expect(s.done).toBe(true); for (const i of [0, 1, 2, 3]) { const c = JSON.parse(JSON.stringify(s)); expect(R.jumpTo(c, i)).toBe(true); expect(c.done).toBe(false); expect(c.li).toBe(i); }
    const tr = JSON.parse(readFileSync(join(dir, 'game', 'i18n', 'tr.json'), 'utf8'));
  });
});

describe(`${ID} pelerin, ilk örnek ve baykuş`, () => {
  const tr = JSON.parse(readFileSync(join(dir, 'game', 'i18n', 'tr.json'), 'utf8')) as Record<string, string>;
  const win: any = { GAME_RULES: R };
  new Function('window', readFileSync(join(dir, 'game', 'draw.js'), 'utf8'))(win);
  const view = { top: 90, bottom: 500, width: 1280 }, fill = (svg: string, cls: string) => svg.split(`<g class="${cls}"`)[1]!.split('</g>')[0]!.match(/fill="([^"]+)"/)![1];

  it('pelerin karanlıkta siyah taşla aynı renktir, yansıtan taşla değildir', () => {
    const s = gate(at(3, 3), 'path'), t = R.task(s);
    for (const lamp of ['kirmizi', 'yesil', 'mavi', 'beyaz']) {
      const svg = win.RENK_DRAW.plain(s, 1280, 560, lamp, view).svg, cloak = fill(svg, 'piril cloak');
      expect(cloak).toBe('#0b0912'); // siyah taşın karanlıktaki rengi
      const slabs = [...svg.matchAll(/<rect [^>]*?rx="[^"]*" fill="([^"]+)"/g)].map((m) => m[1]);
      expect(slabs.filter((c) => c !== cloak).length).toBeGreaterThan(0);
      expect(svg).not.toContain('class="piril"');
    }
    expect(t.sneak).toBe(true);
  });
  it('taşa konan pelerin taşın çizgisinin içinde kalır (düz görünüm, iki boyut, dört tur)', () => {
    let seen = 0;
    for (let seed = 1; seed <= 4; seed++) for (const li of [1, 3]) for (const [w, h] of [[1280, 560], [1400, 920]] as const) {
      const s = play(at(li, seed), (x) => x.step === 'gate' && R.task(x).kind === 'path' && R.task(x).sneak);
      const v = { top: 90, bottom: h - 90, width: w };
      for (let n = 0; n < 12 && s.step !== 'crossed'; n++) {
        act(s, R.expected(s));
        if (s.step === 'crossed') break;
        const { svg, spots } = win.RENK_DRAW.plain(s, w, h, 'beyaz', v), m = svg.match(/class="piril cloak low" transform="translate\(([-\d.]+) ([-\d.]+)\) scale\(([\d.]+)\)"/);
        if (!m) continue; seen++;
        const [x, y, k] = m.slice(1).map(Number), stone = Object.entries(spots as Record<string, { x: number; y: number; w: number; h: number }>).find(([id, o]) => id.startsWith('stone') && Math.abs(o.x - x!) < 1 && Math.abs(o.y - y!) < 1)![1];
        expect(100 * k! + 4).toBeLessThanOrEqual(stone.w); expect(53 * k!).toBeLessThanOrEqual(stone.h);
      }
    }
    expect(seen).toBeGreaterThan(15);
  });
  it('hiçbir cümle beyaz hayvanı yalnız taşın gizlediğini söylemez; gizlenme pelerinle anlatılır', () => {
    for (const [k, v] of Object.entries(tr)) if (/gizle|ayırt edil/i.test(v) && !/^(want|goal\.lamp|hint\.lamp|coach\.sneak)/.test(k)) expect(v.toLocaleLowerCase('tr'), k).toContain('pelerin');
    for (const k of ['goal.path.sneak', 'ok.sneak.dark', 'ok.sneak.seen', 'why.sneak.dark', 'why.sneak.seen', 'hint.sneak.1', 'intro.sneak.0']) expect(tr[k], k).toMatch(/[Pp]elerin/);
  });
  it('tabela ve gizlen-görün önce rehberli bölümde, azalan yardımla gelir', () => {
    for (let seed = 1; seed <= 100; seed++) {
      const two = at(1, seed).tasks, sign = two.find((t: any) => t.kind === 'sign'), sneak = two.find((t: any) => t.sneak);
      expect(sign).toMatchObject({ coach: true, intro: 'sign' }); expect(sneak).toMatchObject({ coach: true, intro: 'sneak' });
      expect(sneak.rows).toHaveLength(2); expect([...sneak.want].sort()).toEqual(['dark', 'seen']);
      for (const t of at(3, seed).tasks) expect(t.coach).toBeFalsy();
    }
    for (const k of ['coach.sign', 'coach.sign.alone', 'coach.sneak.dark', 'coach.sneak.seen', 'coach.sneak.alone']) expect(tr[k], k).toBeTruthy();
  });
  it('adı Baykuş geçen her geçitte baykuş vardır ve sade görünümde çizilir', () => {
    let named = 0;
    for (let seed = 1; seed <= 100; seed++) for (let li = 0; li < 4; li++) for (const t of at(li, seed).tasks) {
      const goal = t.sneak ? tr['goal.path.sneak'] : t.kind === 'sign' ? tr['goal.sign'] : t.kind === 'lamp' ? tr[t.hide ? 'goal.lamp.only' : 'goal.lamp'] : '';
      const texts = [goal, ...(t.intro ? Array.from({ length: R.INTRO[t.intro] }, (_, i) => tr[`intro.${t.intro}.${i}`]) : [])];
      if (texts.some((x) => x?.includes('Baykuş'))) { named++; expect(R.owl(t), t.id).toBe(true); }
    }
    expect(named).toBeGreaterThan(200);
    const s = gate(at(1, 2), 'sign'); expect(win.RENK_DRAW.plain(s, 1280, 560, null, view).svg).toContain('class="owl"');
  });
  it('eski kayıttaki yarım tur yine açılır: yeni tur ya da durma', () => {
    const s = at(2, 9); s.step = 'round'; s.report = { of: 4, clean: 2, need: 3, repair: null };
    act(s, 'stop'); expect(s.step).toBe('stopped'); expect(R.actions(s).map((a: any) => a.id)).toContain('more');
    act(s, 'more'); expect(s.step).toBe('gate'); expect(s.tasks).toHaveLength(18);
  });
});

describe(`${ID} kaynakları`, () => {
  it('yeniden kullanılan her dosya manifestte, lisans metni pakette', () => {
    const lic = readFileSync(join(dir, 'game', 'assets', 'pip', 'LICENSE'), 'utf8'); expect(lic).toContain('Copyright (c) 2026 Linus (LinusKon)'); expect(lic).toContain('MIT License');
    const m = JSON.parse(readFileSync(join(dir, 'game', 'assets', 'manifest.json'), 'utf8'));
    for (const a of m.assets) { const f = join(dir, 'game', 'assets', a.path); expect(existsSync(f), a.path).toBe(true); }
    const reused = m.assets.filter((a: any) => String(a.source?.url).includes('LinusKon/pip-and-pigment')); expect(reused.length).toBeGreaterThan(10);
    for (const a of reused) { expect(a.source.commit).toBe('e1e594f367813610df91dbce9003877be48d119b'); expect(createHash('sha256').update(readFileSync(join(dir, 'game', 'assets', a.path), 'utf8').replace(/\r\n/g, '\n')).digest('hex'), a.path).toBe(a.sha256); }
  });
});

describe(`${ID} masa geçitlerinde nesnede seçim`, () => {
  it('her masa geçidinde nesnelerin eylemleri yasaldır, her satırı ve ışığı kapsar ve cevabı değiştirmeden geçidi aşar', () => {
    for (let seed = 1; seed <= 40; seed++) for (const [li, kind] of [[1, 'rays'], [1, 'sign'], [2, 'clue'], [2, 'rays']] as const) {
      const s = gate(at(li, seed), kind), t = R.task(s), objs = R.objects(t);
      expect(objs).toHaveLength(kind === 'rays' ? 3 : t.rows.length);
      let g = 0;
      while (R.expected(s) !== 'submit' && g++ < 20) {
        const want = R.expected(s), now = R.objects(R.task(s));
        const onObject = now.flatMap((o: any) => (o.next ? [o.next] : o.picks.map((p: any) => p.id)));
        for (const id of onObject) expect(R.actions(s).map((a: any) => a.id), id).toContain(id);
        // Işıkta istenen "soğurulsun" ise nesneye iki kez dokunulur: önce yansısın, sonra soğurulsun.
        act(s, onObject.includes(want) ? want : want.replace(/-0$/, '-1'));
      }
      act(s, 'submit'); expect(s.step, `${kind} ${seed}`).toBe('crossed');
    }
  });
  it('yol ve kalas geçitlerinde ayrıca seçim nesnesi yoktur', () => {
    for (const t of at(1, 3).tasks.filter((x: any) => !['rays', 'sign'].includes(x.kind))) expect(R.objects(t)).toEqual([]);
  });
});

describe(`${ID} ışın cümlesi, oklar ve kural aynı sonucu söyler`, () => {
  const win: any = { GAME_RULES: R };
  new Function('window', readFileSync(join(dir, 'game', 'draw.js'), 'utf8'))(win);
  const tr = JSON.parse(readFileSync(join(dir, 'game', 'i18n', 'tr.json'), 'utf8'));
  const up = (s: string) => s[0].toLocaleUpperCase('tr-TR') + s.slice(1);
  const color = (c: string) => tr[`color.${c}`].toLocaleLowerCase('tr-TR');
  const all = Object.keys(R.COLORS).flatMap((surface) => ['kirmizi', 'yesil', 'mavi', 'beyaz'].map((lamp) => [surface, lamp]));
  it.each(all)('%s taş, %s fener', (surface, lamp) => {
    const v = win.RENK_DRAW.verdict(surface, lamp), back: number[] = R.look(surface, lamp), inn: number[] = R.COLORS[lamp];
    const text: string = tr[v.key].replace('{Color}', up(color(v.color))).replace('{color}', color(v.color)).replace('\n', ' ');
    const out = R.BASIC.filter((_: string, i: number) => back[i]), eaten = R.BASIC.filter((_: string, i: number) => inn[i] && !back[i]);
    expect(v.out).toEqual(out);
    expect(v.eaten).toEqual(eaten);
    // Oklar yalnız yansıyan ışığın renginde; yansıma yoksa ok yok.
    expect(v.arrows.length > 0).toBe(R.seen(surface, lamp));
    for (const c of v.arrows) expect(R.COLORS[c]).toEqual(back);
    // Cümle: yansıyan ışığın adını söyler; bir kısmı soğurulduysa onu da söyler.
    expect(text).toContain(up(color(out.length ? R.nameOf(back) : lamp)) + ' ışık');
    expect(text.includes('yansıdı')).toBe(out.length > 0);
    expect(text.includes('öbür renkler soğuruldu')).toBe(out.length > 0 && eaten.length > 0);
    expect(text.includes('kapkara')).toBe(out.length === 0);
    expect(text.startsWith('Beyaz ışık yansıdı')).toBe(surface === 'beyaz' && lamp === 'beyaz');
    expect(text.startsWith('Beyaz ışık soğuruldu')).toBe(surface === 'siyah' && lamp === 'beyaz');
  });
});

describe(`${ID} iki fener birden: çizilen renk kendi fenerine, nota ve işarete uyar`, () => {
  const win: any = { GAME_RULES: R };
  new Function('window', readFileSync(join(dir, 'game', 'draw.js'), 'utf8'))(win);
  const BASIC: string[] = R.BASIC, LAMPS = ['kirmizi', 'yesil', 'mavi', 'beyaz'];
  // Çizimdeki dolgu renginden hangi ışığın göze döndüğü okunur.
  const bits = (fill: string) => (fill.startsWith('#') ? [1, 3, 5].map((i) => parseInt(fill.slice(i, i + 2), 16)) : fill.match(/\d+/g)!.map(Number));
  const colour = (fill: string) => { const v = bits(fill), top = Math.max(...v); return R.nameOf(v.map((x) => (top > 90 && x > top * .55 ? 1 : 0))); };
  const draw = (task: any, step: string, night: string | null) => win.RENK_DRAW.plain({ step, ti: 0, li: 2, tasks: [task], result: { ok: step === 'crossed' }, lanterns: 0, blooms: [], done: false }, 1280, 560, night, { top: 90, bottom: 520, width: 1280 }, null).svg as string;
  const fills = (svg: string, attr: string) => Object.fromEntries([...svg.matchAll(new RegExp(`<(?:rect|path)\\b[^>]*?fill="([^"]+)"[^>]*?data-${attr}="([\\d-]+)"`, 'g'))].map((m) => [m[2], m[1]]));
  // Bütün gece notu dizilişleri: iki not taşı (sıralı ikili) ve beyaz taşın üç yeri.
  const layouts = BASIC.flatMap((a) => BASIC.filter((b) => b !== a).flatMap((b) => [0, 1, 2].map((w) => { const s = [a, b]; s.splice(w, 0, 'beyaz'); return { stones: s, two: [a, b] }; })));
  it('gece notu: her sıra kendi fenerinin rengindedir (geçince de takılınca da)', () => {
    expect(layouts.length).toBe(18);
    for (const L of layouts) for (const p0 of LAMPS) for (const p1 of LAMPS) for (const step of ['crossed', 'missed']) {
      const picks = [p0, p1], rows = picks.map(() => ({ stones: L.stones, clues: L.two.map((c) => [c, R.nameOf(R.look(c, p0))]) }));
      // takılınca görünüme son fenerin rengi verilse bile sıralar kendi fenerinde kalır
      const got = fills(draw({ kind: 'clue', rows, picks }, step, step === 'missed' ? p1 : null), 'stone');
      picks.forEach((lamp, r) => {
        L.stones.forEach((c, i) => expect(colour(got[`${r}-${i}`]), `${step}: ${c} taş, ${lamp} fener`).toBe(R.nameOf(R.look(c, lamp))));
        const matches = rows[r].clues.every(([c, v]) => colour(got[`${r}-${L.stones.indexOf(c)}`]) === v);
        expect(matches).toBe(R.rowOk('clue', rows[r], lamp));
      });
    }
  });
  it('tabela: her tabela ve oku kendi fenerinin rengindedir', () => {
    for (const a of BASIC) for (const b of BASIC.filter((x) => x !== a)) for (const p0 of LAMPS) for (const p1 of LAMPS) for (const step of ['crossed', 'missed']) {
      const rows = [0, 1].map(() => ({ arrows: [a, b], want: ['kara', 'kara'] })), svg = draw({ kind: 'sign', rows, picks: [p0, p1] }, step, step === 'missed' ? p1 : null);
      const plates = fills(svg, 'sign'), arrows = fills(svg, 'arrow');
      [p0, p1].forEach((lamp, r) => {
        expect(colour(plates[`${r}`])).toBe(lamp);
        [a, b].forEach((c, i) => expect(colour(arrows[`${r}-${i}`]), `${c} ok, ${lamp} fener`).toBe(R.signSeen(c, lamp) === 'kara' ? 'siyah' : c));
      });
    }
  });
});

describe(`${ID} sonuç kartları doğruyu söyler`, () => {
  const tr = JSON.parse(readFileSync(join(dir, 'game', 'i18n', 'tr.json'), 'utf8')) as Record<string, string>;
  const win: any = { GAME_RULES: R }; new Function('window', readFileSync(join(dir, 'game', 'say.js'), 'utf8'))(win);
  const t = (k: string, v: Record<string, unknown> = {}) => { if (!(k in tr)) throw new Error(`metin yok: ${k}`); return tr[k]!.replace(/\{(\w+)\}/g, (_, n) => { if (v[n] === undefined) throw new Error(`${k}: {${n}} boş`); return String(v[n]); }); };
  const SAY = win.RENK_SAY(t), lc = (c: string) => tr['color.' + c]!, count = (s: string, part: string) => s.toLocaleLowerCase('tr').split(part).length - 1;
  const check = (s: any) => {
    const r = s.result, k = R.task(s), text: string = SAY.why(s), id = `${k.id}: ${text}`, has = (p: string) => count(text, p) > 0;
    expect(text, id).not.toMatch(/undefined|null|\{/);
    if (k.kind === 'sign' && r.ok) {
      const states = k.rows.flatMap((row: any, i: number) => row.arrows.map((a: string) => R.signSeen(a, k.picks[i])));
      expect(count(text, 'kayboldu'), id).toBe(states.filter((x: string) => x === 'yok').length);
      expect(count(text, 'kapkara kaldı'), id).toBe(states.filter((x: string) => x === 'kara').length);
      expect(count(text, 'kendi renginde'), id).toBe(states.filter((x: string) => x === 'renkli').length);
    }
    if (k.kind === 'clue' && r.ok) expect(has('siyah göründü;'), id).toBe(k.rows.some((row: any) => row.clues.some((c: string[]) => c[1] === 'siyah')));
    if (k.kind === 'path' && !r.hop && r.ok) {
      const trod = k.picks.map((c: number, i: number) => k.rows[i][c]);
      if (k.sneak) { expect(has('gizlendiğin'), id).toBe(k.want.includes('dark')); expect(has('göründüğün'), id).toBe(k.want.includes('seen')); }
      else { expect(has('beyaz taş'), id).toBe(r.lamp !== 'beyaz' && trod.includes('beyaz')); if (has('siyah taşlardan')) expect(k.rows.flat()).toContain('siyah'); for (const [i, c] of trod.entries()) expect(R.seen(c, k.lamps[i]), id).toBe(true); }
    }
    if (k.kind === 'lamp' && !r.ok) { expect(R.seen(r.surface, r.lamp), id).toBe(has('göründü.') && has('ışığı geri yansıttı')); if (has('bütün taşlar görünmeliydi')) expect(k.hide).toBeNull(); }
    if (k.kind === 'ice' && !r.ok && k.ask === 'mid' && k.lamp === 'beyaz') { expect(has('siyah örtü'), id).toBe(r.surface === 'siyah'); expect(has('beyaz örtü'), id).toBe(r.surface === 'beyaz'); }
    if (k.kind === 'prism') {
      const out: string[] = R.passes(r.lamp, r.filters);
      expect(has('hiçbir kalas yanmadı'), id).toBe(out.length === 0);
      expect(has('üç kalas da yandı'), id).toBe(out.length === 3);
      if (out.length === 1) expect(has(`yalnız ${lc(out[0]!)} kalas yandı`), id).toBe(true);
      if (r.filters.length && out.length) expect(out, id).toEqual(r.filters);
      if (r.gap) { const inLamp = R.passes(r.lamp, []).includes(r.gap); expect(has('fenerden hiç çıkmadı'), id).toBe(!inLamp); expect(has('camda kaldı'), id).toBe(inLamp); expect(has(`${lc(r.gap)} ışık fenerden`), id).toBe(true); }
      if (has('doğru seçtin')) expect(r.got, id).toEqual(r.want);
    }
    return `${k.kind}${k.mode || ''}${r.ok}`;
  };
  it('600 oyunda doğru ve yanlış her sonuç cümlesi o anki durumla uyuşur', () => {
    const seen = new Set<string>(); let n = 0, seed = 7;
    const rnd = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
    for (let game = 1; game <= 600; game++) {
      const s = R.init(game);
      for (let g = 0; g < 2000 && !s.done; g++) {
        let id = R.expected(s);
        if (s.step === 'gate') { SAY.goal(R.task(s)); if (rnd() < 0.35) { const a = R.actions(s).filter((x: any) => !x.idle && !['level', 'again', 'repair', 'hint'].includes(x.type)); id = a[Math.floor(rnd() * a.length)].id; } }
        act(s, id);
        if (s.result && s.events.some((e: any) => e.type === 'attempt' || R.task(s).kind === 'path')) { seen.add(check(s)); n++; }
      }
      expect(s.done).toBe(true);
    }
    expect(n).toBeGreaterThan(8000);
    for (const kind of ['path', 'rays', 'lamp', 'ice', 'sign', 'clue', 'prismplanks', 'prismchoose']) for (const ok of [true, false]) expect(seen.has(kind + ok), `${kind} ${ok}`).toBe(true);
  }, 400_000);
});

describe(`${ID} transfer ustalığı ve eski kayıt`, () => {
  const prng = (seed: number) => () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  const BASIC = ['kirmizi', 'yesil', 'mavi'];
  // Ezberci oyuncular: kalas geçidinde sahneyi kullanmadan ya da yarım kuralla cevap verir; öbür geçitleri doğru geçer.
  const bots: Record<string, (t: any, r: () => number) => [string[], string]> = {
    'hiçbiri + fener': () => [[], 'lamp'],
    'beyazsa cam rengi, renkliyse hiçbiri': (t, r) => (t.lamp === 'beyaz' ? [t.filters, 'glass'] : [[], r() < 0.5 ? 'lamp' : 'glass']),
    'cam rengi + cam': (t) => [t.filters, 'glass'],
    'rastgele çift': (_, r) => [r() < 0.25 ? [] : [BASIC[Math.floor(r() * 3)]!], r() < 0.5 ? 'lamp' : 'glass'],
  };
  const answer = (s: any, lit: string[], why: string) => { BASIC.forEach((c, i) => { if (lit.includes(c)) act(s, `plank-${i}`); }); if (!lit.length) act(s, 'plank-none'); act(s, `gap-${why}`); act(s, 'submit'); };
  // Yalnız kaçırılan geçit geri gelir; ölçü, bölüm bitene kadar kalas geçitlerine verilen cevap sayısıdır.
  const rounds = (bot: (typeof bots)[string], seed: number, max: number) => {
    const s = at(3, seed), rnd = prng(seed * 13 + 1); let answers = 0, gates = 0, hit = 0;
    for (let g = 0; g < 400; g++) {
      if (s.step === 'report') return { passed: true, answers, gates, hit };
      if (s.step === 'gate' && R.task(s).kind === 'prism') {
        if (answers >= max) break;
        const fresh = !R.task(s).retest, [lit, why] = bot(R.task(s), rnd); answer(s, lit, why); answers++;
        if (fresh) { gates++; if (s.step === 'crossed') hit++; } continue;
      }
      act(s, R.expected(s));
    }
    return { passed: false, answers, gates, hit };
  };
  it('ezberci oyuncu transfer bölümünü az cevapta geçemez; tek geçitte şansı 4’te 1 dolayındadır', () => {
    const out: Record<string, any> = {};
    for (const [name, bot] of Object.entries(bots)) {
      let gates = 0, hit = 0; const win = [0, 0, 0];
      for (let seed = 1; seed <= 600; seed++) { const r = rounds(bot, seed, 24); gates += r.gates; hit += r.hit; if (r.passed) [5, 8, 24].forEach((n, i) => { if (r.answers <= n) win[i]!++; }); }
      out[name] = { 'geçit ilk deneme %': +((100 * hit) / gates).toFixed(1), '5 cevapta %': +(win[0]! / 6).toFixed(1), '8 cevapta %': +(win[1]! / 6).toFixed(1), '24 cevapta %': +(win[2]! / 6).toFixed(1) };
    }
    console.log('transfer ezberci sayıları:', JSON.stringify(out));
    for (const [name, r] of Object.entries(out)) { expect(r['geçit ilk deneme %'], name).toBeLessThanOrEqual(45); expect(r['8 cevapta %'], name).toBeLessThanOrEqual(10); }
  }, 400_000);
  it('kaçırılan geçit tek başına benzeriyle döner; temiz geçitler biter; iki yanılgıda iki temiz çözüm gerekir', () => {
    for (let seed = 1; seed <= 100; seed++) {
      const s = play(at(3, seed), (x) => x.step === 'gate'), ti = s.ti, first = R.task(s);
      const wrong = () => { const t = R.task(s), lit = BASIC.filter((c) => !R.passes(t.lamp, t.filters).includes(c)); answer(s, lit, 'lamp'); expect(s.step).toBe('missed'); act(s, 'retry'); };
      wrong(); expect(R.answerKey(R.task(s))).not.toBe(R.answerKey(first)); expect(R.task(s)).toMatchObject({ again: true, slip: false }); expect(R.task(s).key).not.toBe(first.key); expect(R.task(s).owe).toBe(false);
      wrong(); expect(R.task(s).owe).toBe(true);
      const solveOne = () => { while (s.step !== 'crossed') act(s, R.expected(s)); act(s, 'run'); };
      const was = R.answerKey(R.task(s)); solveOne(); expect(s.ti).toBe(ti); expect(R.answerKey(R.task(s))).not.toBe(was); solveOne(); expect(s.ti).toBe(ti + 1);
      play(s, (x) => x.step === 'report' || x.step === 'round');
      expect(s.step).toBe('report'); expect(s.tasks).toHaveLength(9); expect(s.report).toMatchObject({ first: 8, total: 9, clean: 9 }); expect(s.mastered['G06-02-14-L04']).toBeUndefined();
    }
  }, 60_000);
  it('yeni bölümler: her geçitte tek doğru fizikten çıkar; tekrarlar art arda gelir, aynısı yinelenmez, atlanmaz', () => {
    expect(R.LEVELS.map((l: any) => R.size(l))).toEqual([10, 15, 9, 9, 12, 11, 9, 10, 8]);
    for (let seed = 1; seed <= 200; seed++) for (let li = 0; li < R.LEVELS.length; li++) {
      const list = at(li, seed).tasks; expect(new Set(list.map((t: any) => t.kind + t.key)).size, `${li}/${seed}`).toBe(list.length);
      list.forEach((t: any, i: number) => { if (t.rep) { expect(t.kind).toBe(list[i - 1].kind); expect(t.intro).toBeNull(); expect(!!t.coach).toBe(false); } });
    }
    // Yardımsız çözülmeden bölüm bitmez: atlama eylemi yoktur.
    const s = at(4, 3); expect(R.actions(s).map((a: any) => a.id).filter((id: string) => /skip|run|more|onward/.test(id))).toEqual([]);
  }, 60_000);
  it('eski sürüm kaydında açılan bölümler ve ustalık korunur; yarım iş baştan başlar', () => {
    const old = { v: 2, li: 2, ti: 2, step: 'gate', unlocked: 3, mastered: { 'G06-02-14-L03': true }, completed: { 'G06-02-14-L01': { first: 3, total: 3 } }, lanterns: 11, blooms: ['mavi'], tasks: [{ kind: 'prism', mode: 'double' }] };
    const s = R.upgrade(JSON.parse(JSON.stringify(old)), 5);
    expect(s).toMatchObject({ v: 7, li: 2, ti: 0, unlocked: 3, mastered: old.mastered, completed: old.completed, lanterns: 11, blooms: ['mavi'], done: false });
    expect(s.tasks).toHaveLength(9); expect(R.actions(s).map((a: any) => a.id)).toEqual(expect.arrayContaining(['level-0', 'level-1', 'level-3']));
    play(s, (x) => x.step === 'report'); expect(s.report.total).toBe(9);
    expect(R.upgrade({ v: 3, li: 0, unlocked: 0 }, 1)).toMatchObject({ li: 0, unlocked: 0 });
    for (const bad of [null, {}, { v: 2 }, R.init(1), 'x']) expect(R.upgrade(bad, 1)).toBeNull();
    // Eski vitrin ve kamp görevi içeren sürüm 4 kaydı: görevler yenilenir, açılan bölümler ve fenerler kalır.
    const v4 = R.upgrade({ v: 4, li: 4, ti: 3, step: 'gate', unlocked: 4, mastered: {}, completed: {}, lanterns: 43, tasks: [{ kind: 'window', ask: 'pass' }] }, 3);
    expect(v4).toMatchObject({ v: 7, li: 4, ti: 0, unlocked: 4, lanterns: 43, done: false }); expect(v4.tasks).toHaveLength(12); expect(R.solve(v4).length).toBeGreaterThan(12);
    expect(R.upgrade({ v: 4, li: 5, unlocked: 5, done: true }, 1)).toMatchObject({ v: 7, li: 5, unlocked: 6 });
    // Altı bölümlük sürümde (v7, sayaçsız) biten kayıt açılır: kazanılanlar kalır, yedinci bölüm açılır.
    const six = JSON.parse(JSON.stringify(play(at(5, 3), (x) => x.step === 'report'))); delete six.sat; six.done = true; six.unlocked = 5;
    R.adopt(six); expect(six).toMatchObject({ done: false, unlocked: 6, li: 5 }); act(six, 'onward'); expect(six.li).toBe(6); play(six, (x) => x.step === 'report'); expect(six.report.total).toBe(9);
  });
});

describe(`${ID} vitrin ve gece kampı`, () => {
  const tr = JSON.parse(readFileSync(join(dir, 'game', 'i18n', 'tr.json'), 'utf8'));
  const prng = (seed: number) => () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  const BASIC = ['kirmizi', 'yesil', 'mavi'];
  const any = <T,>(r: () => number, a: T[]) => a[Math.floor(r() * a.length)]!;
  const gates = (li: number, seeds: number) => Array.from({ length: seeds }, (_, i) => at(li, i + 1).tasks).flat() as any[];
  it('vitrin: resim yalnız taşların rengi okunarak yakılır; istenende renk adı yoktur ve cevap fener + camların fiziğidir', () => {
    for (const t of gates(4, 60).filter((x) => x.mode !== 'photo')) {
      expect(t.panes.length).toBe(t.mode === 'one' ? 1 : 2);
      for (const p of t.panes) {
        p.stones.forEach((c: string, i: number) => { if (p.shape[i]) expect([p.colour, 'beyaz']).toContain(c); else expect([p.colour, 'beyaz']).not.toContain(c); });
        expect(p.stones.filter((c: string, i: number) => p.shape[i] && c === 'beyaz').length).toBeGreaterThan(0);
      }
      for (const ch of R.solutions(t)) t.panes.forEach((p: any, i: number) => p.stones.forEach((c: string, j: number) => {
        const back = R.look(c, R.lampOf(t, ch)), glass = R.glassOf(t, i, ch), out = glass === 'yok' ? back : back.map((x: number, n: number) => x * R.COLORS[glass][n]);
        expect(out.some(Boolean)).toBe(p.shape[j]);
      }));
    }
    for (const [k, v] of Object.entries(tr)) if (/^goal\.window/.test(k)) expect(v as string).not.toMatch(/kırmızı|yeşil|mavi/i);
  }, 30000);
  it('ters sorular: dün gecenin görüntüsünden fener ve cam, sabahın sıcaklıklarından fener ve örtü bulunur', () => {
    const shots = gates(4, 60).filter((t) => t.mode === 'photo');
    expect(shots.length).toBeGreaterThan(0);
    for (const t of shots) {
      const all = R.solutions(t); expect(all.length).toBeGreaterThan(0);
      for (const ch of all) t.panes.forEach((p: any, i: number) => p.stones.forEach((c: string, j: number) => expect(R.through(c, R.lampOf(t, ch), R.glassOf(t, i, ch))).toBe(p.photo[j])));
    }
    const night = gates(5, 60).filter((t) => t.mode === 'which');
    expect(night.length).toBeGreaterThan(0);
    for (const t of night) expect(R.solutions(t)).toHaveLength(1);
    expect(new Set(night.map((t) => R.solutions(t)[0].lamp)).size).toBe(3); // sabah okuması renkli fener ister; beyaz fener okumadan bellidir
  }, 30000);
  it('ısı: 4 fener × 5 örtü için kural, termometre ve cümle aynı dört basamağı söyler', () => {
    const win: any = { GAME_RULES: R };
    for (const f of ['draw.js', 'say.js']) new Function('window', readFileSync(join(dir, 'game', f), 'utf8'))(win);
    const t = (k: string, v: Record<string, unknown> = {}) => (tr[k] as string).replace(/\{(\w+)\}/g, (_, n) => String(v[n] ?? ''));
    const SAY = win.RENK_SAY(t), view = { top: 90, bottom: 500, width: 1280 };
    const want: Record<string, number[]> = { beyaz: [0, 0, 0, 0], kirmizi: [2, 0, 1, 1], yesil: [2, 1, 0, 1], mavi: [2, 1, 1, 0], siyah: [3, 1, 1, 1] }; // fener: beyaz, kırmızı, yeşil, mavi
    const top: number[] = [];
    for (const [cover, row] of Object.entries(want)) ['beyaz', ...BASIC].forEach((lamp, i) => {
      const n = row[i]!; expect(R.heat(cover, lamp), `${cover} örtü, ${lamp} ışık`).toBe(n);
      const task = { kind: 'camp', mode: 'dress', lamp, items: [{ thing: 'kazan', cover, want: n }], choice: {} };
      const state = { step: 'crossed', ti: 0, li: 5, tasks: [task], result: { ok: true, lamp, covers: [cover] }, lanterns: 0, blooms: [], done: false };
      const svg = win.RENK_DRAW.plain(state, 1280, 560, null, view).svg, y = +svg.match(/data-heat="0" x="[^"]+" y="([^"]+)"/)![1]!;
      if (top[n] === undefined) top[n] = y; else expect(y).toBeCloseTo(top[n]!);
      expect(SAY.why(state)).toContain(`${tr['thing.kazan']}, ${tr['color.' + cover]} örtü: ${tr['heat.' + n]}.`);
    });
    expect(top).toHaveLength(4); expect(top).toEqual([...top].sort((a, b) => b - a));
  });
  it('bir oturum, yanlışlar ve bölüm geçişleri de sayılarak, en çok on cevaptır', () => {
    for (let seed = 1; seed <= 25; seed++) {
      const s = R.init(seed), rnd = prng(seed * 7); let run = 0, longest = 0, rests = 0;
      for (let g = 0; g < 4000 && !s.done; g++) {
        if (s.step === 'rest') { rests++; run = 0; }
        let id = R.expected(s);
        if (s.step === 'gate' && rnd() < .08) { const a = R.actions(s).filter((x: any) => !x.idle && !['level', 'hint'].includes(x.type)); id = a[Math.floor(rnd() * a.length)].id; }
        act(s, id);
        if (s.events.some((x: any) => x.type === 'attempt')) longest = Math.max(longest, ++run);
      }
      expect(s.done, `tohum ${seed}`).toBe(true); expect(longest).toBeLessThanOrEqual(R.SIT); expect(rests).toBeGreaterThan(4);
    }
  }, 400_000);
  it('feneri sabit sanan ya da hep beyaz seçen kazanamaz: fener cevabı geçitten geçide değişir', () => {
    const lamps = new Set(gates(4, 60).filter((t) => !t.lamp).flatMap((t) => R.solutions(t).map((c: any) => c.lamp)));
    expect([...lamps].sort()).toEqual(['beyaz', ...BASIC].sort());
    expect(new Set(gates(5, 60).filter((t) => !t.lamp).flatMap((t) => R.solutions(t).map((c: any) => c.lamp)))).toEqual(new Set(['beyaz', ...BASIC]));
  });
  it('kampta yalnız ana renkler, beyaz ve siyah vardır; sıcaklık fener ile örtüden birlikte çıkar', () => {
    expect([...R.COVERS].sort()).toEqual(['beyaz', ...BASIC, 'siyah'].sort());
    for (const t of gates(5, 120)) {
      const all = R.solutions(t); expect(all.length).toBeGreaterThan(0);
      for (const ch of all) { const covers = t.items.map((_: any, i: number) => R.coverOf(t, i, ch)); expect(new Set(covers).size).toBe(3); covers.forEach((c: string, i: number) => expect(R.heat(c, R.lampOf(t, ch))).toBe(t.items[i].want)); }
      // Üçüncü renk geçidi: fener, serili örtülerden hiçbirinin rengi değildir.
      if (t.mode === 'third') for (const ch of all) expect(t.items.map((x: any) => x.cover)).not.toContain(ch.lamp);
      if (t.mode === 'third') for (const ch of all) expect(BASIC).toContain(ch.lamp);
    }
  });
  it('canlı vitrinde deneyerek bulunan temiz sayılmaz: yeni vitrin gelir, bölüm ilerlemez', () => {
    const s = play(at(4, 8), (x) => x.step === 'gate'), t = R.task(s), goal = R.solutions(t)[0], wrong = R.choices(t, 'g0').filter((g: string) => g !== goal.g0);
    act(s, `g0-${wrong[0]}`); act(s, `g0-${wrong[1]}`); act(s, `g0-${goal.g0}`); act(s, 'submit');
    expect(s.step).toBe('crossed'); expect(R.task(s).over).toBe(true);
    act(s, 'run'); expect(s.step).toBe('gate'); expect(s.ti).toBe(0); expect(R.task(s).moves).toBe(0); expect(R.answerKey(R.task(s))).not.toBe(R.answerKey(t));
  });
  it('yeniden gelen her geçidin cevabı bir öncekinden farklıdır; yanılınca üst üste iki temiz çözüm gerekir', () => {
    for (let seed = 1; seed <= 30; seed++) for (let li = 2; li < 6; li++) {
      const s = play(at(li, seed), (x) => x.step === 'gate'), rnd = prng(seed * 17 + li);
      for (let n = 0; n < 6 && s.step === 'gate'; n++) {
        const t = R.task(s), before = R.answerKey(t);
        for (let g = 0; g < 40 && s.step === 'gate'; g++) { const a = R.actions(s).filter((x: any) => !x.idle && !['level', 'hint'].includes(x.type)); act(s, any(rnd, a.map((x: any) => x.id))); }
        if (s.step !== 'missed') break;
        // Kamp: aynı bulmaca bir kez daha denenir; ikinci yanılgıda başka cevaplı benzeri gelir.
        const again = t.kind === 'camp' && !t.second;
        act(s, 'retry'); if (s.step === 'rest') act(s, 'resume');
        if (again) { expect(R.answerKey(R.task(s))).toBe(before); expect(R.task(s).second).toBe(true); expect(R.ready(R.task(s))).toBe(false); continue; }
        expect(R.answerKey(R.task(s)), `${li}/${seed}`).not.toBe(before); if (li > 3) expect(R.task(s).owe).toBe(true);
      }
    }
  }, 400_000);
  // Ezberciler: sahneye bakmadan ya da tek kuralla cevap verir. Ölçü, kaç cevapta bölümü bitirebildikleri.
  // Her örtü bir kez: kalıp dolu örtüyü isterse sıradaki boş örtü seçilir.
  const fill = (s: any, choose: (t: any, k: string) => string) => { for (const k of R.freeKeys(R.task(s))) { let v = choose(R.task(s), k); const t = R.task(s); if (k[0] === 'c' && (!v || Object.values(t.choice).includes(v))) v = R.choices(t, k).find((c: string) => !Object.values(t.choice).includes(c)); act(s, `${k}-${v}`); } act(s, 'submit'); };
  const run = (li: number, seed: number, max: number, choose: (t: any, k: string, r: () => number) => string) => {
    const s = at(li, seed), rnd = prng(seed * 29 + li); let answers = 0, first = 0, fresh = 0;
    for (let g = 0; g < 1000 && s.step !== 'report'; g++) {
      if (s.step === 'gate') { if (answers >= max) break; const t = R.task(s); answers++; fill(s, (x, k) => choose(x, k, rnd)); if (!t.retest) { fresh++; if ((s.step as string) === 'crossed') first++; } continue; }
      act(s, R.expected(s));
    }
    return { passed: s.step === 'report', first, fresh };
  };
  const bots: [number, string, (t: any, k: string, r: () => number) => string][] = [
    [4, 'rastgele', (t, k, r) => any(r, R.choices(t, k))],
    [4, 'beyaz fener + rastgele cam', (_, k, r) => (k === 'lamp' ? 'beyaz' : any(r, BASIC))],
    [4, 'beyaz fener + cam yok', (_, k) => (k === 'lamp' ? 'beyaz' : 'yok')],
    [5, 'rastgele', (t, k, r) => any(r, R.choices(t, k).filter((c: string) => k === 'lamp' || !Object.values(t.choice).includes(c)))],
    [5, 'fener = serin istenen örtünün rengi, örtüler açıktan koyuya', (t, k) => {
      if (k === 'lamp') return t.items.find((x: any) => x.cover && x.want === 0)?.cover || 'beyaz';
      const free = t.items.map((x: any, i: number) => ({ x, k: 'c' + i })).filter((o: any) => !o.x.cover).sort((a: any, b: any) => a.x.want - b.x.want);
      const left = R.choices(t, k).sort((a: string, b: string) => ['beyaz', 'kirmizi', 'yesil', 'mavi', 'siyah'].indexOf(a) - ['beyaz', 'kirmizi', 'yesil', 'mavi', 'siyah'].indexOf(b));
      const at2 = free.findIndex((o: any) => o.k === k); return left[at2 === 0 ? 0 : left.length - free.length + at2]!;
    }],
    [5, 'fener = bir örtünün rengi, serine beyaz, çok sıcağa siyah', (t, k) => {
      if (k === 'lamp') return t.items.find((x: any) => x.cover)?.cover || 'beyaz';
      const want = t.items[+k[1]!].want; return want === 0 ? 'beyaz' : want === 3 ? 'siyah' : R.choices(t, k).find((c: string) => c !== 'beyaz' && c !== 'siyah' && c !== t.choice.lamp)!;
    }],
  ];
  it('rastgele ve kalıp oyuncuları vitrini ve kampı kısa yoldan bitiremez', () => {
    for (const [li, name, bot] of bots) {
      let first = 0, fresh = 0; const win = [0, 0];
      for (let seed = 1; seed <= 400; seed++) { const a = run(li, seed, 15, bot), b = run(li, seed, 30, bot); first += a.first; fresh += a.fresh; if (a.passed) win[0]!++; if (b.passed) win[1]!++; }
      console.log(`L${li + 1} ${name}: ilk deneme %${((100 * first) / fresh).toFixed(1)}, 15 cevapta bölüm %${(win[0]! / 4).toFixed(1)}, 30 cevapta %${(win[1]! / 4).toFixed(1)}`);
      expect(first / fresh, name).toBeLessThan(0.4); expect(win[0]! / 400, name).toBeLessThanOrEqual(0.01); expect(win[1]! / 400, name).toBeLessThanOrEqual(0.03);
    }
  }, 400_000);
});

describe(`${ID} eleme, görüntü ve ikinci deneme`, () => {
  it('sabah okumaları "serin renkli örtünün rengi, yoksa beyaz" diye okunarak çoğu kez çözülemez', () => {
    let hit = 0, n = 0;
    for (let seed = 1; seed <= 300; seed++) for (const t of at(5, seed).tasks.filter((x: any) => x.mode === 'which')) {
      const guess = t.items.find((x: any) => x.cover && x.cover !== 'beyaz' && x.cover !== 'siyah' && x.want === 0)?.cover || 'beyaz';
      n++; if (R.solutions(t).some((c: any) => c.lamp === guess)) hit++;
      expect(R.solutions(t).length).toBe(1); expect(R.solutions(t)[0].lamp).not.toBe('beyaz');
    }
    expect(hit / n).toBe(0);
    const cases = new Set<string>(); for (let seed = 1; seed <= 60; seed++) for (const t of at(5, seed).tasks.filter((x: any) => x.mode === 'which')) cases.add(t.case);
    expect([...cases].sort()).toEqual(['black', 'two', 'white']);
  });
  it('gece görüntüsünde sol kanat hep okunur, sağ kanat seyrek kararır; önizleme ilk cevaptan sonra açılır', () => {
    let dark = 0, n = 0;
    for (let seed = 1; seed <= 300; seed++) for (const t of at(4, seed).tasks.filter((x: any) => x.mode === 'photo')) {
      expect(t.panes[0].shape.some(Boolean)).toBe(true); n++; if (!t.panes[1].shape.some(Boolean)) dark++;
      expect(R.blind(t)).toBe(true); expect(R.blind({ ...t, tries: 1 })).toBe(false);
    }
    expect(dark / n).toBeGreaterThan(0.1); expect(dark / n).toBeLessThan(0.35);
  });
  it('kampta yanlış kart sıradaki bakışı söyler; aynı bulmaca ikinci kez çözülse de benzeri gelir', () => {
    const s = play(at(5, 4), (x) => x.step === 'gate'), t = R.task(s), goal = R.solutions(t)[0];
    const keys = R.freeKeys(t); let all: any[] = [{}]; for (const k of keys) all = all.flatMap((ch) => R.choices(t, k).map((v: string) => ({ ...ch, [k]: v })));
    const bad = all.find((ch) => !R.fits(t, ch) && new Set(keys.filter((k: string) => k[0] === 'c').map((k: string) => ch[k])).size === keys.filter((k: string) => k[0] === 'c').length);
    for (const k of keys) act(s, `${k}-${bad[k]}`); act(s, 'submit'); expect(goal).toBeTruthy(); expect(s.step).toBe('missed'); act(s, 'retry'); expect(R.task(s).second).toBe(true);
    play(s, (x) => x.step === 'crossed'); act(s, 'run'); expect(s.step).toBe('gate'); expect(s.ti).toBe(0); expect(R.task(s).second).toBeUndefined(); expect(R.task(s).again).toBe(true);
  });
});

describe(`${ID} deney, iddia ve çorba yarışı`, () => {
  const all = (t: any) => R.freeKeys(t).reduce((list: any[], k: string) => list.flatMap((ch) => R.choices(t, k).map((v: string) => ({ ...ch, [k]: v }))), [{}]);
  it('adil deney: her doğru düzen yalnız sorulanı değiştirir, fark çıkmasa da geçer; rastgele düzen nadiren tutar', () => {
    let good = 0, n = 0; const asks = new Set<string>();
    for (let seed = 1; seed <= 60; seed++) for (const t of at(6, seed).tasks) {
      asks.add(t.ask); const list = all(t), ok = list.filter((ch: any) => R.fits(t, ch)); expect(ok.length).toBeGreaterThan(0); good += ok.length; n += list.length;
      for (const ch of ok) { expect(['c', 'l', 'd'].filter((k) => ch[k] !== t.a[k])).toEqual([{ ortu: 'c', fener: 'l', uzaklik: 'd' }[t.ask as string]]); }
      // Fark çıkmayan adil deneyler de kabul edilir: sorulandan başkası aynı olan her düzen doğrudur.
      expect(ok.length).toBe(list.filter((ch: any) => ['c', 'l', 'd'].filter((k) => ch[k] !== t.a[k]).join() === { ortu: 'c', fener: 'l', uzaklik: 'd' }[t.ask as string]).length);
    }
    expect([...asks].sort()).toEqual(['fener', 'ortu', 'uzaklik']); expect(good / n).toBeLessThan(0.11);
  });
  it('iddia: yalnız iddiayı bozan ve ne görüneceğini doğru söyleyen deneme geçer', () => {
    const claims = new Set<string>();
    for (let seed = 1; seed <= 60; seed++) for (const t of at(7, seed).tasks) {
      claims.add(t.claim); const list = all(t), ok = list.filter((ch: any) => R.fits(t, ch)); expect(ok.length).toBeGreaterThan(0); expect(ok.length / list.length).toBeLessThan(0.1);
      for (const ch of ok) {
        const shows = R.nameOf(R.look(ch.s, ch.l)); expect(ch.p).toBe(shows);
        if (t.claim === 'her') { expect(ch.s).toBe(t.x); expect(shows).toBe('siyah'); }
        if (t.claim === 'yalniz') { expect(ch.s).toBe(t.x); expect(ch.l).toBe(t.x); expect(shows).toBe(t.x); }
        if (t.claim === 'beyaz') { expect(ch.s).toBe('beyaz'); expect(shows).toBe(t.x); }
        if (t.claim === 'kara') { expect(ch.l).toBe(t.x); expect(ch.s).not.toBe('siyah'); expect(shows).toBe('siyah'); }
      }
    }
    expect([...claims].sort()).toEqual(['beyaz', 'her', 'kara', 'yalniz']);
  });
  it('çorba yarışı: sıralama tektir, sıcaklıklar ayrıdır; siyah her zaman birinci değildir', () => {
    let blackNotFirst = 0, n = 0;
    for (let seed = 1; seed <= 100; seed++) for (const t of at(8, seed).tasks) {
      const heats = t.pots.map((p: any) => R.heat(p.cover, p.lamp)); expect(new Set(heats).size).toBe(3);
      const black = t.pots.findIndex((p: any) => p.cover === 'siyah'); if (black >= 0) { n++; if (R.ranking(t)[0] !== black) blackNotFirst++; }
    }
    expect(blackNotFirst / n).toBeGreaterThan(0.25);
    // "Beyaz fenerliden başla" kalıbı tutmaz: beyaz örtü ışığı geri gönderir, serin geçidinde sıra ters döner.
    let white = 0, gates = 0;
    for (let seed = 1; seed <= 300; seed++) for (const g of at(8, seed).tasks) {
      const rank = R.ranking(g), lit = g.pots.map((p: any) => p.lamp === 'beyaz'), first = rank.map((i: number) => lit[i]);
      gates++; if (lit.some(Boolean) && first.join() === [...first].sort((a, b) => Number(b) - Number(a)).join()) white++;
      if (g.opt.echo || g.opt.cool) expect(g.pots.some((p: any) => p.cover === 'beyaz' || p.cover === p.lamp)).toBe(true);
    }
    expect(white / gates).toBeLessThan(0.5);
    const s = play(at(8, 2), (x) => x.step === 'gate'), t = R.task(s), want = R.ranking(t);
    for (const i of [want[1], want[0], want[2]]) act(s, `pot-${i}`); act(s, 'submit'); expect(s.step).toBe('missed'); expect(s.events[0].payload.errorCode).toBe('E_ORDER');
  });
  it('yeni geçitlerin amaç ve sonuç cümleleri eksiksiz kurulur ve o denemeyi anlatır', () => {
    const tr = JSON.parse(readFileSync(join(dir, 'game', 'i18n', 'tr.json'), 'utf8'));
    const tt = (k: string, v: any = {}) => { expect(tr[k], k).toBeTruthy(); return tr[k].replace(/\{(\w+)\}/g, (_: string, n: string) => { expect(v[n], `${k}:${n}`).not.toBeUndefined(); return v[n]; }); };
    const win: any = { GAME_RULES: R }; new Function('window', readFileSync(join(dir, 'game', 'say.js'), 'utf8'))(win); const SAY = win.RENK_SAY(tt); let x = 11; const rnd = () => ((x = (Math.imul(x, 1664525) + 1013904223) >>> 0) / 4294967296);
    for (const li of [6, 7, 8]) for (let seed = 1; seed <= 40; seed++) {
      const s = at(li, seed); play(s, (x) => x.step === 'gate');
      for (let n = 0; n < 8 && s.step === 'gate'; n++) {
        const t = R.task(s); SAY.goal(t);
        if (rnd() < 0.5) for (let g = 0; g < 40 && s.step === 'gate'; g++) { const a = R.actions(s).filter((x: any) => !x.idle && !['level', 'hint'].includes(x.type)); act(s, a[Math.floor(rnd() * a.length)].id); }
        else play(s, (x) => x.step !== 'gate');
        if (!s.result) break;
        const text = SAY.why(s); expect(text).not.toMatch(/undefined|\{|NaN/);
        if (t.kind === 'test') expect(text.includes('Adil deney')).toBe(s.result.ok);
        if (t.kind === 'claim') expect(text.includes(tr['claim.ok'])).toBe(s.result.ok);
        if (t.kind === 'race') expect(text.includes(tr['race.ok'])).toBe(s.result.ok);
        play(s, (x) => x.step === 'gate' || x.step === 'report' || x.step === 'round');
      }
    }
  });
});

describe(`${ID} rehber cümlesi`, () => {
  it('renkli fenerde beyaz ışıktan söz etmez', () => {
    const tr = JSON.parse(readFileSync(join(dir, 'game', 'i18n', 'tr.json'), 'utf8')), main = readFileSync(join(dir, 'game', 'main.js'), 'utf8');
    expect(tr['coach.prism']).toContain('beyaz ışığın içinde'); expect(tr['coach.prism.color']).not.toContain('beyaz');
    expect(main).toContain("k.lamp === 'beyaz' ? 'coach.prism' : 'coach.prism.color'");
  });
});

describe(`${ID} harita düğmeleri`, () => {
  it('her geçit türünde, her adımda her harita düğmesi o bölümü açar', () => {
    const open = R.LEVELS.length - 1, seen = new Set<string>(), made = new Set<string>();
    for (let start = 0; start <= open; start++) {
      const s = R.init(start + 1); s.unlocked = open;
      R.apply(s, { id: `level-${start}` });
      for (let g = 0; g < 900 && s.step !== 'report'; g++) {
        const kind = R.task(s).kind; made.add(kind);
        const key = `${s.li}:${kind}:${s.step}`;
        if (!seen.has(key)) {
          seen.add(key);
          for (const a of R.actions(s).filter((x: any) => x.type === 'level')) {
            const c = structuredClone(s); R.apply(c, a);
            expect(c.li, `${key} → ${a.id}`).toBe(Number(a.id.split('-')[1]));
          }
        }
        act(s, R.expected(s));
      }
    }
    for (const kind of made) expect([...seen].some((k) => k.split(':')[1] === kind && k.endsWith(':gate')), kind).toBe(true);
  });
});
