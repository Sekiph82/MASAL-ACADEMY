import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { gamesDir, loadRules, tools } from '../helpers/game-rules';

const ID = 'G06-06-07';
const dir = join(gamesDir, ID);
const R = loadRules(ID);
const win: Record<string, any> = {};
new Function('window', readFileSync(join(dir, 'game', 'content.js'), 'utf8'))(win);
const TASKS = win.IS_CONTENT.TASKS as any[];
const step = (S: any, id: string) => { R.apply(S, { id }); return S; };
const legal = (S: any): string[] => R.actions(S).map((a: any) => a.id);
const solveUntil = (S: any, stop: (s: any) => boolean) => { for (let i = 0; i < 900 && !stop(S); i++) step(S, [...R.goodActions(S)][0] as string); return S; };
const open = (k: number, vi: number) => { const S = at(k); S.vi = vi; Object.assign(S, { notes: [], did: [], reps: {}, slips: [], placed: {}, hold: null, look: null, order: TASKS[k].variants[vi].things.map((x: any) => x.id) }); return S; };
const at = (k: number, seed = 5) => solveUntil(R.init(seed), (s) => s.k === k && s.stage === 'explore');

describe(`${ID} kurallar`, () => {
  it('belirlenimci; doğru yolla 20 iş ve 4 komşu dileğiyle ev yükselir', () => {
    expect(R.init(7)).toEqual(R.init(7));
    const S = R.init(7); for (let i = 0; i < 40 && S.stage !== 'done'; i++) solveUntil(S, (s) => s.stage === 'done');
    expect(S.stage).toBe('done');
    expect(S.count).toEqual({ total: 20, correct: 20, independent: 19 });
    expect([S.stones, S.helped.length, S.done.length]).toEqual([24, 4, 20]);
  });
  it('adada 20 iş; kılavuz dışında her işin üç çeşidi var; cevap tabela ya da numaralı halka değil, iştir', () => {
    expect(TASKS).toHaveLength(20);
    expect(R.LEVELS.map((l: any) => l.id)).toEqual(TASKS.map((_, i) => `${ID}-L${String(i + 1).padStart(2, '0')}`));
    for (const t of TASKS) expect(t.variants.length, t.id).toBe(t.phase === 'guided' ? 1 : 3);
    const verbs = new Set(TASKS.flatMap((t) => t.variants.flatMap((v: any) => v.ways[0].need.map((n: any) => v.deeds.find((d: any) => d.id === [n].flat()[0]).verb))));
    expect(verbs.size).toBeGreaterThanOrEqual(12);
    expect(readFileSync(join(dir, 'game', 'sets.js'), 'utf8')).not.toMatch(/const ring/);
    // Levha cevabı önceden söylemez: cümle ancak o eylem yapılınca tamamlanır (kaidede yalnız “çünkü …” durur).
    for (const t of TASKS) for (const v of t.variants as any[]) for (const s of v.signs ?? []) {
      expect(Object.keys(s.done).every((d) => v.deeds.some((x: any) => x.id === d && !x.soft && !x.bad)), t.id).toBe(true);
      if (s.base) expect(s.base[1], t.id).toMatch(/çünkü …$/);
    }
  });
  it('her çeşit dokunuşla çözülebilir; eylem, nesne ve gereken bilgiler gerçek', () => {
    TASKS.forEach((t, k) => t.variants.forEach((v: any, vi: number) => {
      const S = open(k, vi);
      for (let n = 0; n < 120 && S.stage === 'explore'; n++) { const id = [...R.goodActions(S)][0] as string; expect(legal(S), `${t.id}/${vi} ${id}`).toContain(id); step(S, id); }
      expect(S.result, `${t.id}/${vi}`).toMatchObject({ ok: true, seen: true });
      const ids = v.deeds.map((d: any) => d.id);
      expect(new Set(ids).size, t.id).toBe(ids.length);
      for (const d of v.deeds) if (d.with) expect(v.things.map((x: any) => x.id), `${t.id} ${d.with}`).toContain(d.with);
      for (const n of v.need) expect(v.looks.some((l: any) => l.id === n || l.asks.some((q: any) => q.id === n)), `${t.id} ${n}`).toBe(true);
    }));
  });
  it('yirmi işin hepsi el hareketiyle yapılır; her eylemin hareketi var, hiçbir hareket üçten çok işte kullanılmaz', () => {
    const used: Record<string, Set<number>> = {};
    for (let k = 0; k < 20; k++) {
      const S = at(k), task = (R as any).task(S);
      for (const v of task.variants) for (const d of v.deeds) {
        expect(d.hand, `iş ${k + 1}: ${d.id}`).toBeTruthy();
        (used[d.hand] ||= new Set()).add(k);
      }
    }
    for (const [hand, tasks] of Object.entries(used)) expect(tasks.size, `${hand}: ${[...tasks].map((k) => k + 1).join(',')}`).toBeLessThanOrEqual(3);
  });
  it('her yanlış seçim kendi sonucunu ve gerekçesini gösterir; gerekçe o seçim için doğrudur', () => {
    let tried = 0;
    TASKS.forEach((t, k) => t.variants.forEach((v: any, vi: number) => {
      // Tanık yolunun her adımında, o an yapılabilen her yanlış eylem ayrı ayrı denenir.
      const S = open(k, vi);
      for (let n = 0; n < 120 && S.stage === 'explore'; n++) {
        for (const id of legal(S).filter((x) => x.startsWith('do-'))) {
          const d = v.deeds.find((x: any) => x.id === id.slice(3)), w = d.bad || d.soft;
          if (!w) continue;
          const T = JSON.parse(JSON.stringify(S)); step(T, id); tried++;
          expect(w.text && w.why, `${t.id}/${vi} ${d.id}`).toBeTruthy();
          expect(R.CODES).toContain(w.code);
          if (d.bad) expect(T.result, `${t.id}/${vi} ${d.id}`).toMatchObject({ ok: false, text: w.text, why: w.why });
          else expect([T.stage, T.say, T.slips.includes(d.id), T.did], `${t.id}/${vi} ${d.id}`).toEqual(['explore', { from: 'soft', id: d.id }, true, d.stays ? [...S.did, d.id] : S.did]);
          // “Suyu kesmeden”, “kazmadan”, “suyken” gibi önkoşul gerekçeleri yalnız o koşul gerçekten yokken çıkar.
          for (const u of d.unless || []) expect(S.did).not.toContain(u);
        }
        step(S, [...R.goodActions(S)][0] as string);
      }
    }));
    expect(tried).toBeGreaterThan(250);
  });
  it('gerekçe sözleri: sofra konuğun kendi sözünü, fotoğraf başka bir yeri, sözler başka bir sözü söyler', () => {
    const tr = (x: string) => x.toLocaleLowerCase('tr');
    for (const v of TASKS.find((t) => t.id === 'sofra').variants) for (const d of v.deeds.filter((x: any) => x.soft)) {
      const [guest] = d.id.split('-'), said = v.looks.find((l: any) => l.id === guest).asks[0].a;
      expect(d.soft.why).toContain(said);
    }
    for (const v of TASKS.find((t) => t.id === 'yol').variants) {
      const wanted = v.ways[0].need.map((n: string) => n.split('-')[0]);
      for (const d of v.deeds.filter((x: any) => x.soft)) { const [place, i] = d.id.split('-'); expect(place).not.toBe(wanted[Number(i)]); }
    }
    for (const v of TASKS.find((t) => t.id === 'kare').variants) {
      // Kimse sırayı ya da kavramı söylemez; yalnız olan anlatılır.
      expect(tr(v.looks.flatMap((l: any) => l.asks)[0].a)).not.toMatch(/merhamet|saygı|sevgi|şefkat|önce/);
      for (const d of v.deeds.filter((x: any) => x.soft)) expect(v.ways[0].need).not.toContain(d.id);
    }
  });
  it('yanlış sıranın sonucu görünür; iki makul yol da kabul edilir, sonucu ayrıdır', () => {
    const k = TASKS.findIndex((t) => t.id === 'yagmur');
    const run = (ids: string[]) => { const S = open(k, 0); for (const id of ['look-yavru', 'look-nermin', 'ask-nasil', ...ids]) step(S, id); if (S.why) step(S, `why-${TASKS[k].variants[0].neden.ids[0]}`); return S.result; };
    const own = run(['take-kutu', 'do-sacak', 'do-geri']), called = run(['do-cagir', 'do-geri']), early = run(['do-geri']);
    expect([own.ok, called.ok, early.ok]).toEqual([true, true, false]);
    expect(own.text).not.toBe(called.text);
  });
  it('nesneler en az iki bilgiden sonra açılır; alıp geri koymak yanlış sayılmaz', () => {
    const S = R.init(1);
    expect(legal(S).some((i) => /^(take|do|ask)-/.test(i))).toBe(false);
    step(S, 'look-dede'); step(S, 'ask-nasil'); step(S, 'look-yer'); step(S, 'take-araba'); step(S, 'drop');
    expect([S.stage, S.hold, S.errors]).toEqual(['explore', null, {}]);
  });
  it('yanlış, ipuçlu ya da bakmadan çözüm ustalık vermez: başka durum gelir ve art arda iki doğru ister', () => {
    for (const how of ['wrong', 'hint', 'unseen', 'slip']) {
      const k = 1, S = at(k), v = TASKS[k].variants[0];
      if (how === 'hint') step(S, 'hint');
      if (how === 'unseen') { step(S, 'look-yer'); step(S, 'look-deniz'); } else { step(S, 'look-yer'); step(S, 'look-deniz'); step(S, 'ask-otur'); }
      if (how === 'wrong') step(S, 'do-seslen');
      else if (how === 'unseen') { for (const id of ['do-otur', 'take-simit', 'do-ver-simit', 'why-yer']) step(S, id); }
      else {
        if (how === 'slip') { step(S, 'take-top'); step(S, 'do-ver-top'); }
        if (how === 'slip') step(S, 'drop');
        solveUntil(S, (s) => s.stage === 'result');
      }
      expect(S.result.pass, how).toBe(false);
      step(S, 'next');
      expect([S.k, S.vi, S.stage, S.notes.length, S.did.length], how).toEqual([k, 1, 'explore', 0, 0]);
      expect(v.intro).not.toBe(TASKS[k].variants[S.vi].intro);
      solveUntil(S, (s) => s.stage === 'result'); expect(S.result.pass, how).toBe(false);
      step(S, 'next'); expect(S.vi).toBe(2);
      solveUntil(S, (s) => s.stage === 'card');
      expect(S.count.independent).toBe(0);
    }
  });
  it('olaylar: her deneme, ipucu, seviye başı ve sonu; adsız', () => {
    const S = R.init(1), types: string[] = S.events.map((e: any) => e.type);
    for (let i = 0; i < 4000 && S.stage !== 'done'; i++) { step(S, [...R.goodActions(S)][0] as string); types.push(...S.events.map((e: any) => e.type)); }
    for (const [t, n] of [['level_started', 20], ['tutorial_completed', 1], ['level_completed', 20], ['attempt', 20]] as const) expect(types.filter((x) => x === t), t).toHaveLength(n);
    expect(JSON.stringify(S)).not.toMatch(/nickname|profile/);
  });
  it('her hata kodu bir yanlışta kullanılır', () => {
    const used = new Set(TASKS.flatMap((t) => t.variants.flatMap((v: any) => v.deeds.flatMap((d: any) => [d.bad?.code, d.soft?.code, d.early?.code, ...Object.values(d.early || {}).map((x: any) => x?.code)]))).filter(Boolean));
    expect([...used].sort()).toEqual(R.CODES.filter((c: string) => c !== 'E_KANIT').sort());
  });
  it('kimse çözümü söylemez: sözlerde buyruk yok; kanıt adımı sahnedeki bir bakışı ister, yanlış gösterme bağımsız saymaz', () => {
    for (const t of TASKS) for (const v of t.variants) {
      for (const q of v.looks.flatMap((l: any) => l.asks)) expect(q.a, `${t.id}: ${q.a}`).not.toMatch(/(^|[ .;])(Önce|Sonra)[ ,]|(götür|koy|basın|verin|kapat|tak|temizle|dinle)[.!]/);
      if (!v.neden) continue;
      expect(v.looks.length, t.id).toBeGreaterThanOrEqual(3);
      for (const id of v.neden.ids) expect(v.looks.map((l: any) => l.id), `${t.id} ${id}`).toContain(id);
    }
    const S = at(3), wrong = TASKS[3].variants[0].looks.find((l: any) => !TASKS[3].variants[0].neden.ids.includes(l.id)).id;
    solveUntil(S, (s) => s.why);
    expect(legal(S).some((i) => /^(do|take|look)-/.test(i))).toBe(false);
    step(S, `why-${wrong}`); expect([S.stage, S.why, S.say.from]).toEqual(['explore', true, 'miss']);
    solveUntil(S, (s) => s.stage === 'result');
    expect([S.result.ok, S.result.clean, S.result.pass]).toEqual([true, false, false]);
    expect(Object.fromEntries(Object.entries(R.ERROR_TO_LEVEL))).toMatchObject({ E_ONUR: `${ID}-L01`, E_IHTIYAC: `${ID}-L02`, E_BEKLE: `${ID}-L03`, E_KANIT: `${ID}-L04`, E_SIRA: `${ID}-L07` });
    expect(JSON.parse(readFileSync(join(dir, 'masal.json'), 'utf8')).errorToLevel).toEqual(R.ERROR_TO_LEVEL);
  });
  it('ilk denemede rastgele dokunan biri hiçbir işi %10’dan sık “öğrenmiş” bitiremez (150 rastgele dokunuş)', () => {
    const { pick } = tools(11);
    const rates: string[] = [], over: string[] = [];
    for (let k = 0; k < 20; k++) {
      const start = JSON.stringify(at(k));
      let passed = 0;
      const RUNS = 300;
      for (let n = 0; n < RUNS; n++) {
        const S = JSON.parse(start); S.r2 = n * 977 + 1;
        for (let i = 0; i < 150 && S.stage === 'explore'; i++) step(S, pick(legal(S).filter((x) => !/^(idle|get-|give-|wish-|plant-|water-|find-|return-|bug-)/.test(x))) as string);
        // Kılavuzlu işte yanlışsız ve kanıtı ilk seferde gösterilmiş bitiş sayılır.
        if (S.stage === 'result' && S.result.ok && S.result.seen && (k === 0 ? !S.slips.length && !S.miss : S.result.pass)) passed++;
      }
      rates.push(`L${k + 1}:${Math.round((100 * passed) / RUNS)}`);
      if (passed / RUNS >= 0.1) over.push(`L${k + 1} ${TASKS[k].id} ${Math.round((100 * passed) / RUNS)}`);
    }
    console.log(rates.join(' '));
    expect(over).toEqual([]);
  }, 900000);
  it('cep, dilek ve İmece: isteği karşılayacak kadar yoksa verilmez; aynı komşu ikinci kez taş koymaz', () => {
    const S = R.init(2);
    expect(legal(S)).not.toContain('give-sevim');
    step(S, 'get-apple'); step(S, 'give-sevim');
    expect([S.stones, S.pocket.apple, S.wish.sevim]).toEqual([1, 0, null]);
    step(S, 'wish-sevim'); step(S, `get-${S.wish.sevim.t}`); step(S, 'give-sevim');
    expect(S.stones).toBe(1);
  });
  it('kayıt aynen döner; bozuk kayıt ya reddedilir ya süren işi baştan açar, asla çökmez', () => {
    const S = at(2, 9); step(S, 'look-yavru'); step(S, 'get-shell');
    expect(R.migrate(JSON.parse(JSON.stringify(S)))).toEqual({ ...S, events: [] });
    for (const bad of [null, {}, { ...S, v: 2 }]) expect(R.migrate(bad)).toBeNull();
    // Tek alanı bozuk kayıt: geçerli ilerleme (cep, biten işler) korunur.
    for (const patch of [{ vi: 9 }, { k: 20 }, { done: [...S.done, { k: 0, vi: 7 }] }, { stage: 'x' }, { stones: 'x' }, { pocket: undefined }, { errors: 5 }]) {
      const back = R.migrate({ ...JSON.parse(JSON.stringify(S)), ...patch });
      expect(back, JSON.stringify(patch)).not.toBeNull();
      expect(back.done.length, JSON.stringify(patch)).toBe(S.done.length);
      if (!('pocket' in patch)) expect(back.pocket.shell, JSON.stringify(patch)).toBe(S.pocket.shell);
      for (let i = 0; i < 80 && back.stage !== 'done'; i++) step(back, [...R.goodActions(back)][0] as string);
    }
    const broken: any[] = [{ order: undefined }, { notes: ['s-yok'] }, { did: ['yok'] }, { did: undefined }, { placed: null }, { reps: 3 }, { hold: 'yok' }, { slips: [1] }, { garden: null }, { lost: null }, { bugs: null }, { stage: 'result', result: null }, { stage: 'card', did: 5 }, { v: 3 }];
    for (const patch of broken) {
      const back = R.migrate({ ...JSON.parse(JSON.stringify(S)), ...patch });
      expect(back, JSON.stringify(patch)).not.toBeNull();
      for (let i = 0; i < 80 && back.stage !== 'done'; i++) step(back, [...R.goodActions(back)][0] as string);
      expect(() => R.actions(back)).not.toThrow();
      expect(back.done.length, JSON.stringify(patch)).toBeGreaterThan(2);
    }
  });
  it('iş 8: iki düğmenin uzunluğu ya da ayrıntısı cevabı ele vermez; her işte görev satırı var', () => {
    const k = TASKS.findIndex((t) => t.id === 'pano');
    let longer = 0, shorter = 0;
    for (const v of TASKS[k].variants) {
      const items = new Set<string>(v.deeds.map((d: any) => d.id.replace(/-(el|zil)$/, '')));
      for (const id of items) {
        const a = v.deeds.find((d: any) => d.id === `${id}-el`), b = v.deeds.find((d: any) => d.id === `${id}-zil`);
        if (!a || !b) continue;
        const good = v.ways[0].need.includes(a.id) ? a : b, other = good === a ? b : a;
        expect(other.label, `${id}: ${other.label}`).not.toMatch(/^Kendi başına yap$|^Zili çalıp herkesi çağır$/);
        expect(Math.abs(good.label.length - other.label.length), `${a.label} | ${b.label}`).toBeLessThanOrEqual(18);
        if (good.label.length > other.label.length) longer++; else if (good.label.length < other.label.length) shorter++;
      }
    }
    expect(longer).toBeGreaterThan(0); expect(shorter).toBeGreaterThan(0);
    for (const t of TASKS) for (const v of t.variants) expect(v.todo?.length, t.id).toBeGreaterThan(15);
  });
  it('eski dört işlik kayıt açılır ve beşinci işten sürer', () => {
    const S = at(3); solveUntil(S, (s) => s.stage === 'card');
    const old = JSON.parse(JSON.stringify(S)); Object.assign(old, { stage: 'free', stones: 8 }); delete old.garden; delete old.lost; delete old.bugs; old.pocket = { apple: 1, fig: 0, shell: 0 };
    const back = R.migrate(old);
    expect([back.k, back.stage, back.pocket.apple, back.pocket.fish, back.garden.length]).toEqual([4, 'explore', 1, 0, 3]);
  });
  it('adadaki oyun: dik, sula, kayıp eşyayı götür; İmece taşı vermez', () => {
    const S = R.init(4);
    for (const id of ['get-apple', 'plant-0-apple', 'water-0', 'water-0', 'find-gozluk', 'return-gozluk', 'bug-kelebek', 'get-fish']) { expect(legal(S), id).toContain(id); step(S, id); }
    expect([S.garden[0], S.lost.gozluk, S.bugs, S.pocket.fish, S.stones]).toEqual([{ kind: 'apple', water: 2 }, 2, ['kelebek'], 1, 0]);
    expect(legal(S)).not.toContain('water-0');
  });
  it('görseller, biçimler, sesler ve dil anahtarları yerinde', () => {
    const sets = readFileSync(join(dir, 'game', 'sets.js'), 'utf8');
    for (const t of TASKS) for (const v of t.variants) for (const m of [...v.props, ...v.things.filter((x: any) => !x.person)].map((x: any) => x.model)) expect(new RegExp(`(['\\s{,])${m}'?: \\(p`).test(sets), `${t.id} ${m}`).toBe(true);
    for (const a of ['dede-mutlu', 'deniz-mutlu', 'nermin-selam']) expect(existsSync(join(dir, 'game', 'assets', `${a}.webp`)), a).toBe(true);
    const main = readFileSync(join(dir, 'game', 'main.js'), 'utf8') + readFileSync(join(dir, 'game', 'index.html'), 'utf8');
    const tr = JSON.parse(readFileSync(join(dir, 'game', 'i18n', 'tr.json'), 'utf8'));
    for (const m of main.matchAll(/(?:t\('|data-i18n(?:-label)?=")([a-z]+\.[A-Za-z]+)/g)) expect(tr[m[1]!], m[1]).toBeTruthy();
    for (const g of R.GOODS) expect(tr[`good.${g}`]).toBeTruthy();
    for (const p of R.PEOPLE) expect(tr[`thanks.${p}`]).toBeTruthy();
    const audio = JSON.parse(readFileSync(join(dir, 'game', 'assets', 'audio', 'audio-manifest.json'), 'utf8'));
    for (const m of main.matchAll(/(?<![.\w])play\('([a-z-]+)'\)/g)) expect(audio.sounds[m[1]!], m[1]).toBeTruthy();
  });
});
