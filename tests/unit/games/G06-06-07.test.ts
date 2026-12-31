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
const at = (k: number, seed = 5) => solveUntil(R.init(seed), (s) => s.k === k && s.stage === 'explore');

describe(`${ID} kurallar`, () => {
  it('belirlenimci; doğru yolla 20 iş ve 4 komşu dileğiyle ev yükselir', () => {
    expect(R.init(7)).toEqual(R.init(7));
    const S = R.init(7); for (let i = 0; i < 40 && S.stage !== 'done'; i++) solveUntil(S, (s) => s.stage === 'done');
    expect(S.stage).toBe('done');
    expect(S.count).toEqual({ total: 20, correct: 20, independent: 19 });
    expect([S.stones, S.helped.length, S.done.length]).toEqual([24, 4, 20]);
  });
  it('adada 20 iş oynanır; kimlikleri ve eylemleri farklı', () => {
    expect(TASKS).toHaveLength(20);
    expect(R.LEVELS.map((l: any) => l.id)).toEqual(TASKS.map((_, i) => `${ID}-L${String(i + 1).padStart(2, '0')}`));
    expect(new Set(TASKS.map((t) => t.id)).size).toBe(20);
    expect(new Set(TASKS.map((t) => t.act)).size).toBe(20);
    for (const t of TASKS) expect(t.variants.length, t.id).toBeGreaterThanOrEqual(t.phase === 'guided' ? 1 : 2);
    // 5-20: hiçbir iş “dört nesneden birini seç” değildir; en az iki yerleştirme ya da çıkarma ister.
    for (const t of TASKS.slice(4)) for (const v of t.variants) expect(v.solve.length, t.id).toBeGreaterThanOrEqual(1);
    for (const t of TASKS.slice(4)) expect(t.variants.some((v: any) => v.solve.length >= 2), t.id).toBe(true);
  });
  it('her durum çözülebilir; kuralların nesne ve yerleri gerçek; gerekli bilgiler var', () => {
    TASKS.forEach((t, k) => t.variants.forEach((v: any, vi: number) => {
      const S = at(k); S.vi = vi; Object.assign(S, { notes: [], hold: null, look: null, placed: Object.fromEntries(Object.entries(v.start || {}).map(([i, s]) => [i, { s, r: 0 }])), order: v.items.map((i: any) => i.id) });
      for (let n = 0; n < 120 && S.stage === 'explore'; n++) { const id = [...R.goodActions(S)][0] as string; expect(legal(S), `${t.id}/${vi} ${id}`).toContain(id); step(S, id); }
      expect(S.result, `${t.id}/${vi}`).toMatchObject({ ok: true, seen: true });
      for (const n of v.need) expect(v.looks.some((l: any) => l.id === n || l.asks.some((q: any) => q.id === n)), `${t.id} ${n}`).toBe(true);
      for (const r of v.rules) {
        expect(R.CODES).toContain(r.code);
        expect(r.text && r.why, `${t.id} kural metni`).toBeTruthy();
        for (const i of r.item ? [r.item] : r.is) expect(v.items.map((x: any) => x.id), `${t.id} ${i}`).toContain(i);
        for (const s of r.item ? r.in.filter(Boolean) : [r.at]) expect(v.spots.map((x: any) => x.id), `${t.id} ${s}`).toContain(s);
      }
    }));
  });
  it('nesneler en az iki bilgiden sonra açılır; alıp geri koymak yanlış sayılmaz', () => {
    const S = R.init(1);
    expect(legal(S).some((i) => i.startsWith('take-'))).toBe(false);
    expect(legal(S).some((i) => i.startsWith('ask-'))).toBe(false); // soru, kişiye dokununca yanında açılır
    step(S, 'look-dede'); expect(legal(S)).toContain('ask-nasil');
    step(S, 'ask-nasil'); step(S, 'take-araba'); step(S, 'drop');
    expect([S.stage, S.hold, S.errors]).toEqual(['explore', null, {}]);
  });
  it('yanlış, ipuçlu ya da bakmadan çözüm ustalık vermez: başka durum gelir ve art arda iki doğru ister', () => {
    for (const how of ['wrong', 'hint', 'unseen']) {
      const S = at(1);
      if (how === 'hint') step(S, 'hint');
      if (how === 'unseen') { step(S, 'look-yer'); step(S, 'look-alan'); } else { step(S, 'look-yer'); step(S, 'look-yuz'); step(S, 'ask-otur'); }
      step(S, how === 'wrong' ? 'take-top' : 'take-simit'); step(S, 'put-yan');
      step(S, 'next');
      expect([S.k, S.vi, S.stage, S.notes.length], how).toEqual([1, 1, 'explore', 0]);
      solveUntil(S, (s) => s.stage === 'result'); expect(S.result.pass, how).toBe(how === 'hint' ? false : false);
      step(S, 'next');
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
  it('her hata kodu bir kuralda kullanılır', () => {
    const used = new Set(TASKS.flatMap((t) => t.variants.flatMap((v: any) => v.rules.map((r: any) => r.code))));
    expect([...used].sort()).toEqual(R.CODES.filter((c: string) => c !== 'E_KANIT').sort());
  });
  it('her şeyi deneyen biri hiçbir bağımsız işi %20’den sık “öğrenmiş” bitiremez (150 rastgele dokunuş)', () => {
    const { pick } = tools(11);
    const rates: string[] = [];
    for (let k = 1; k < 20; k++) {
      const start = JSON.stringify(at(k));
      let passed = 0;
      const RUNS = 300;
      for (let n = 0; n < RUNS; n++) {
        const S = JSON.parse(start); S.r2 = n * 977 + 1;
        for (let i = 0; i < 150 && S.stage !== 'card'; i++) step(S, pick(legal(S).filter((x) => !/^(idle|get-|give-|wish-|plant-|water-|find-|return-|bug-)/.test(x))) as string);
        if (S.stage === 'card') passed++;
      }
      rates.push(`L${k + 1}:${Math.round((100 * passed) / RUNS)}`);
      expect(passed / RUNS, TASKS[k].id).toBeLessThan(0.2);
    }
    console.log(rates.join(' '));
  }, 900000);
  it('cep, dilek ve İmece: isteği karşılayacak kadar yoksa verilmez; aynı komşu ikinci kez taş koymaz', () => {
    const S = R.init(2);
    expect(legal(S)).not.toContain('give-sevim');
    step(S, 'get-apple'); step(S, 'give-sevim');
    expect([S.stones, S.pocket.apple, S.wish.sevim]).toEqual([1, 0, null]);
    step(S, 'wish-sevim'); step(S, `get-${S.wish.sevim.t}`); step(S, 'give-sevim');
    expect(S.stones).toBe(1);
  });
  it('kayıt aynen döner; bozuk ya da eski kayıt reddedilir', () => {
    const S = at(2, 9); step(S, 'look-kedi'); step(S, 'get-shell');
    const back = R.migrate(JSON.parse(JSON.stringify(S)));
    expect(back).toEqual({ ...S, events: [] });
    for (const bad of [null, {}, { ...S, v: 2 }, { ...S, k: 20 }, { ...S, notes: ['s-yok'] }, { ...S, pocket: undefined }]) expect(R.migrate(bad)).toBeNull();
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
  it('görseller, sesler ve dil anahtarları yerinde', () => {
    const arts = new Set<string>();
    for (const t of TASKS.slice(0, 4)) for (const v of t.variants) {
      for (const a of t.actors) if (!['kedi', 'fidan'].includes(a.id)) arts.add(a.art);
      for (const i of v.items) if (!['i-bekle', 'i-kucak', 'i-cagir', 'i-zil'].includes(i.art)) arts.add(i.art);
      for (const p of [...(v.props ?? []), ...v.good.shows]) if (p.art !== 'anne-kedi') arts.add(p.art);
      for (const [id, a] of Object.entries({ ...v.good.poses, ...(v.actorArt ?? {}) })) if (!['kedi', 'fidan'].includes(id)) arts.add(a as string);
    }
    expect([...arts].filter((a) => !existsSync(join(dir, 'game', 'assets', `${a}.webp`)))).toEqual([]);
    const main = readFileSync(join(dir, 'game', 'main.js'), 'utf8') + readFileSync(join(dir, 'game', 'index.html'), 'utf8');
    const tr = JSON.parse(readFileSync(join(dir, 'game', 'i18n', 'tr.json'), 'utf8'));
    for (const m of main.matchAll(/(?:t\('|data-i18n(?:-label)?=")([a-z]+\.[A-Za-z]+)/g)) expect(tr[m[1]!], m[1]).toBeTruthy();
    for (const g of R.GOODS) expect(tr[`good.${g}`]).toBeTruthy();
    for (const p of R.PEOPLE) expect(tr[`thanks.${p}`]).toBeTruthy();
    const audio = JSON.parse(readFileSync(join(dir, 'game', 'assets', 'audio', 'audio-manifest.json'), 'utf8'));
    for (const m of main.matchAll(/(?<![.\w])play\('([a-z-]+)'\)/g)) expect(audio.sounds[m[1]!], m[1]).toBeTruthy();
  });
});
