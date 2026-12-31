// Orman Kâşifi (G06-04-16) — kurallar: tekrar/yardım akışı, hata kodları, yer karıştırma, kayıt, lisanslar.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { gamesDir, loadRules, tools } from '../helpers/game-rules';

// @ts-ignore oyunun saf modülleri (DOM yok)
import { places, toMap, fromMap, MAP, SITES, CAMP_S, BRANCH_S, LABEL_S, GROUND_SPOTS, logPoint, taskArea, guideArea, glowArea } from '../../../games/grade-06/G06-04-16/game/places.js';
// @ts-ignore
import { limbAxis } from '../../../games/grade-06/G06-04-16/game/forest/world.js';

const ID = 'G06-04-16';
const dir = join(gamesDir, ID);
const R = loadRules(ID);
const tr: Record<string, string> = JSON.parse(readFileSync(join(dir, 'game', 'i18n', 'tr.json'), 'utf8'));
const manifest = JSON.parse(readFileSync(join(dir, 'masal.json'), 'utf8'));
const fresh = (seed = 1) => R.init(seed, tools(seed));
const act = (S: any, id: string) => {
  expect(R.actions(S).map((a: any) => a.id)).toContain(id);
  R.apply(S, { id });
  return S.events;
};
function play(S: any, until: (S: any) => boolean, events: any[] = []) {
  for (let n = 0; n < 200 && !S.done && !until(S); n++) events.push(...act(S, R.goodAction(S)));
  return events;
}
const done = (ev: any[]) => ev.filter((e) => e.type === 'level_completed').map((e) => e.payload);

describe(`${ID} kurallar`, () => {
  it('aynı tohum aynı oyunu verir; farklı tohumlar farklı görev sırası verir', () => {
    expect(fresh(3).order).toEqual(fresh(3).order);
    expect(new Set([1, 2, 3, 4, 5, 6].map((s) => JSON.stringify(fresh(s).order))).size).toBeGreaterThan(1);
  });

  it('dört bölüm doğru oynanınca biter ve hepsi bağımsız sayılır', () => {
    for (const seed of [1, 2, 3, 7, 11]) {
      const S = fresh(seed);
      const ev = play(S, () => false);
      expect(R.status(S)).toBe('won');
      expect(done(ev).map((p) => [p.levelId, p.tasksIndependentCorrect])).toEqual(R.LEVELS.map((l: any) => [l.id, 1]));
    }
  });

  it('yanlışta neden söylenir, yeni ipucu gelir, yardımlı doğrudan sonra yardımsız yeni görev zorunlu', () => {
    const S = fresh(1);
    act(S, 'ready');
    const first = R.variant(S);
    const wrong = R.CAMP.find((c: string) => c !== first);
    const ev = act(S, `take-${wrong}`);
    expect(ev.find((e: any) => e.type === 'attempt').payload).toMatchObject({ correct: false, errorCode: 'E_THING', hintLevel: 0 });
    expect(tr[S.last.key]).toBeTruthy();
    act(S, 'again');
    const second = R.variant(S);
    expect(second).not.toBe(first);
    expect(S.hint).toBe(1);
    act(S, `take-${second}`);
    act(S, 'next'); // yardımlı doğru → bölüm kapanmaz
    expect(S.li).toBe(0);
    expect(S.hint).toBe(0);
    const third = R.variant(S);
    expect(third).not.toBe(second);
    act(S, `take-${third}`);
    const closed = done(act(S, 'next'));
    expect(closed).toEqual([expect.objectContaining({ tasksCorrect: 0, tasksIndependentCorrect: 0 })]);
  });

  it('bölüm atlanamaz: doğru çözmeden sonraki bölüme geçen eylem yok', () => {
    const S = fresh(1);
    for (let n = 0; n < 300; n++) {
      const li = S.li;
      const bad = R.actions(S).find((a: any) => R.tags(S, a).includes('K1:violate'));
      const id = bad?.id ?? (S.stage === 'wrong' ? 'again' : R.goodAction(S));
      if (S.stage === 'right') throw new Error('yanlış seçerek doğruya ulaşılmamalı');
      R.apply(S, { id });
      expect(S.li).toBe(li);
      if (S.stage === 'tell') break;
    }
  });

  it('yer sözcüğü ve eşya ayrı hata kodu üretir', () => {
    const S = fresh(2);
    play(S, (x) => x.li === 1 && x.stage === 'find');
    const [thing, place] = R.target(S).split('-');
    const other = thing === 'torch' ? 'compass' : 'torch';
    const elsewhere = place === 'branch' ? 'ground' : 'branch';
    const copy = JSON.parse(JSON.stringify(S));
    expect(act(S, `take-${thing}-${elsewhere}`).at(-1).payload.errorCode).toBe('E_PLACE');
    expect(act(copy, `take-${other}-${place}`).at(-1).payload.errorCode).toBe('E_THING');
  });

  it('nesnelerin yeri denemeden denemeye karışır (yer ezberlenemez)', () => {
    const spots = new Set<number>();
    for (let seed = 1; seed <= 30; seed++) {
      const S = fresh(seed);
      act(S, 'ready');
      spots.add(R.layout(S).log.indexOf(R.target(S)));
    }
    expect(spots.size).toBe(4);
  });

  it('yardım ilk iki bölümde hep, sonraki bölümlerde yalnız yanlıştan sonra açık', () => {
    const S = fresh(1);
    act(S, 'ready');
    expect(R.actions(S).map((a: any) => a.id)).toContain('help');
    play(S, (x) => x.li === 2 && x.stage === 'find');
    expect(R.actions(S).map((a: any) => a.id)).not.toContain('help');
  });

  it('cümle: yanlış fiil biçimi ve yanlış sıra ayrı açıklanır; yapım işi bitmeden cümle açılmaz', () => {
    const S = fresh(1);
    play(S, (x) => x.li === 3 && x.stage === 'tool');
    const fix = R.FIX[R.variant(S)];
    act(S, `tool-${fix.tool}`);
    expect(S.stage).toBe('do');
    play(S, (x) => x.stage === 'tell');
    const copy = JSON.parse(JSON.stringify(S));
    const wrongForm = fix.words.findIndex((_: string, i: number) => !fix.answer.includes(i));
    for (const i of fix.answer.map((a: number, k: number) => (k === 1 ? wrongForm : a))) act(S, `word-${i}`);
    act(S, 'say');
    expect(S.last.key).toBe('fb.miss.form');
    for (const i of [...fix.answer].reverse()) act(copy, `word-${i}`);
    act(copy, 'say');
    expect(copy.last.key).toBe('fb.miss.order');
  });

  it('kayıt düz JSON: kopyadan devam aynı sonucu verir, kişisel veri yok', () => {
    const S = fresh(5);
    play(S, (x) => x.li === 2);
    const saved = JSON.parse(JSON.stringify(S));
    play(S, () => false);
    play(saved, () => false);
    expect(saved).toEqual(S);
    expect(JSON.stringify(S)).not.toMatch(/nickname|profile/);
  });

  it('olaylarda hintLevel 0–3, yanlış olmayanda errorCode null', () => {
    const S = fresh(4);
    for (const e of play(S, () => false).filter((x) => x.type === 'attempt')) {
      expect(e.payload.errorCode).toBeNull();
      expect([0, 1, 2, 3]).toContain(e.payload.hintLevel);
    }
  });
});

describe(`${ID} içerik ve paket`, () => {
  it('her görev çeşidinin İngilizce ipucu, Türkçe yardımı ve geri bildirimi var', () => {
    for (const l of R.LEVELS) for (const v of l.variants) {
      expect(tr[`clue.L${l.n}.${v}`], `clue.L${l.n}.${v}`).toMatch(/[.]$/);
      expect(tr[`help.L${l.n}.${v}`], `help.L${l.n}.${v}`).toBeTruthy();
    }
    for (const c of [...R.CAMP, ...R.PROBLEMS]) expect(tr[`fb.ok.${c}`], c).toBeTruthy();
    expect(manifest.levels.map((l: any) => l.levelId)).toEqual(R.LEVELS.map((l: any) => l.id));
    expect(manifest.errorToLevel).toEqual(R.ERROR_TO_LEVEL);
  });

  it('kaynak manifestindeki her dosya yerinde ve özeti tutuyor; lisans metinleri pakette', () => {
    const list = JSON.parse(readFileSync(join(dir, 'game', 'assets', 'manifest.json'), 'utf8')).assets;
    expect(list.length).toBeGreaterThan(20);
    for (const a of list) {
      const p = join(dir, 'game', a.path);
      expect(existsSync(p), a.path).toBe(true);
      expect(createHash('sha256').update(readFileSync(p)).digest('hex'), a.path).toBe(a.sha256);
      expect(a.license, a.path).toMatch(/^(MIT|OFL-1\.1|project-original)$/);
    }
    for (const f of ['opus-demos-MIT.txt', 'squirrel-view-MIT.txt', 'three.js-MIT.txt', 'Figtree-OFL.txt', 'YoungSerif-OFL.txt'])
      expect(statSync(join(dir, 'game', 'licenses', f)).size).toBeGreaterThan(500);
  });
});

/** Dünya verisindeki devrik kütük matrisi: harita ve görev nesneleri bunu kullanır. */
function logMatrix(): number[] {
  const bin = readFileSync(join(dir, 'game', 'data', 'forest.bin'));
  const head = JSON.parse(bin.subarray(4, 4 + bin.readUInt32LE(0)).toString('utf8'));
  return head.find((r: any) => r.n === 'placed').j.log[1];
}

describe(`${ID} harita ve yol göstergesi`, () => {
  const log = logMatrix();
  const d = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[1] - b[1]);

  it('adı yazan her yer dünyadaki yeriyle aynı; harita dönüşümü geri alınabilir', () => {
    const by = Object.fromEntries(places(log).map((p: any) => [p.name, p.at]));
    expect(by.nest).toEqual([0, 0]);
    expect(by['long branch']).toEqual(limbAxis(LABEL_S.branch).slice(0, 2));
    expect(by['fallen log']).toEqual(logPoint(log, LABEL_S.log).slice(0, 2));
    for (const at of [...Object.values(by), ...Object.values(SITES)] as number[][]) {
      const px = toMap(at, 1000, 800);
      expect(px[0]).toBeGreaterThan(0);
      expect(px[0]).toBeLessThan(1000);
      expect(px[1]).toBeLessThan(800);
      fromMap(px, 1000, 800).forEach((v: number, i: number) => expect(v).toBeCloseTo(at[i], 6));
    }
    expect((MAP.x1 - MAP.x0) / (MAP.y1 - MAP.y0)).toBe(5 / 4); // kâğıt oranı: esnemez
  });

  it('haritada sorun yerleri adlandırılmaz; adlar oyundaki İngilizce sözlerdir', () => {
    const names = places(log).map((p: any) => p.name);
    expect(names).toEqual(['nest', 'long branch', 'fallen log']);
    for (const n of names.slice(1)) expect(Object.entries(tr).some(([k, v]) => /^(clue|en)\./.test(k) && v.includes(n))).toBe(true);
    const map = readFileSync(join(dir, 'game', 'map.js'), 'utf8');
    expect(map).not.toMatch(/SITES|layout|target/);
  });

  it('yol göstergesi ve arama alanı hangi nesnenin doğru olduğunu bilmez, tek adaya bakmaz', () => {
    const spots = [
      CAMP_S.map((s: number) => logPoint(log, s)),
      [...BRANCH_S.map((s: number) => limbAxis(s)), ...GROUND_SPOTS],
      Object.values(SITES),
    ] as number[][][];
    expect(taskArea.length).toBe(2); // yalnız dünya ve bölüm: doğru cevap girdisi yok
    spots.forEach((list, li) => {
      const area = guideArea(log, li, 'find');
      expect(area).toEqual(taskArea(log, li));
      for (const p of list) expect(d(p, area.at)).toBeLessThan(area.r);
      expect(area.r).toBeGreaterThanOrEqual(1.5); // bir noktayı değil bir alanı gösterir
    });
    for (const stage of ['intro', 'tell', 'right', 'wrong', 'done']) expect(guideArea(log, 3, stage)).toBeNull();
    // göstergeye uzaklık yazdırılmaz (yalnız serbest gezide)
    const main = readFileSync(join(dir, 'game', 'main.js'), 'utf8');
    expect(main).toContain('E.guide.quiet = true');
    expect(main).not.toMatch(/guide\.update\([^;]*scene\./);
  });

  it('ışık yalnız aynı görevde iki yanlıştan sonra, bölgeyi gösterir ve bağımsız sayılmaz', () => {
    const S = fresh(1);
    act(S, 'ready');
    expect(glowArea(log, 0, R.target(S), S.glow)).toBeNull();
    const miss = () => act(S, `take-${R.CAMP.find((c: string) => c !== R.target(S))}`);
    miss();
    act(S, 'again');
    expect(S.glow).toBe(false);
    miss();
    const ev = act(S, 'again');
    expect(S.glow).toBe(true);
    expect(ev.find((e: any) => e.type === 'hint_used').payload.hintLevel).toBe(2);
    expect(glowArea(log, 0, R.target(S), S.glow)).toEqual(taskArea(log, 0));
    act(S, R.goodAction(S));
    act(S, 'next');
    expect(S.li).toBe(0); // ışıklı doğru yetmez: bir de yardımsız
    expect(S.glow).toBe(false);
    for (const [site, at] of Object.entries(SITES) as [string, number[]][]) {
      const g = glowArea(log, 2, site, true);
      expect(d(g.at, at)).toBeGreaterThan(1);
      expect(d(g.at, at)).toBeLessThan(g.r);
    }
  });
});
