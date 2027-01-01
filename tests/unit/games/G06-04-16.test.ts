// Orman Kâşifi (G06-04-16) — kurallar: tekrar/yardım akışı, hata kodları, yer karıştırma, kayıt, lisanslar.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { gamesDir, loadRules, tools } from '../helpers/game-rules';

// @ts-ignore oyunun saf modülleri (DOM yok)
import { places, toMap, fromMap, MAP, SITES, LABEL_S, logPoint, taskArea, guideArea, glowArea, FIRST_SPOTS as FIRST } from '../../../games/grade-06/G06-04-16/game/places.js';
// @ts-ignore
import { TREES } from '../../../games/grade-06/G06-04-16/game/course.js';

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
  for (let n = 0; n < 900 && !S.done && !until(S); n++) events.push(...act(S, R.goodAction(S)));
  return events;
}
const done = (ev: any[]) => ev.filter((e) => e.type === 'level_completed').map((e) => e.payload);

describe(`${ID} kurallar`, () => {
  it('aynı tohum aynı oyunu verir; farklı tohumlar farklı görev sırası verir', () => {
    expect(fresh(3).order).toEqual(fresh(3).order);
    expect(new Set([1, 2, 3, 4, 5, 6].map((s) => JSON.stringify(fresh(s).order))).size).toBeGreaterThan(1);
  });

  it('yirmi bölüm doğru oynanınca biter ve hepsi bağımsız sayılır', () => {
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
    const seen = [third];
    for (let k = 0; k < 2; k++) {
      act(S, `take-${R.variant(S)}`);
      expect(done(act(S, 'next'))).toEqual([]); // art arda üç ayrı ipucu gerekir
      expect(seen).not.toContain(R.variant(S));
      seen.push(R.variant(S));
    }
    act(S, `take-${R.variant(S)}`);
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

  it('iz sürmede yanlış yer ayrı hata kodu üretir; aynı yerler her adımda seçilebilir kalır', () => {
    const S = fresh(2);
    play(S, (x) => x.li === 1 && x.stage === 'find');
    const all = ['take-at_oak', 'take-at_river', 'take-at_tent', 'take-br_oak', 'take-br_river', 'take-br_tent'];
    const ids = () => R.actions(S).map((a: any) => a.id).filter((id: string) => id.startsWith('take-')).sort();
    expect(ids()).toEqual(all);
    act(S, `take-${R.target(S)}`);
    expect(ids()).toEqual(all); // gidilen yer listeden düşmez: sırayı ipucu söyler
    const wrong = all.find((id) => id !== `take-${R.target(S)}`)!;
    expect(act(S, wrong).at(-1).payload.errorCode).toBe('E_TRAIL');
    expect(tr['fb.miss.E_TRAIL']).toBeTruthy();
  });

  it('nesnelerin yeri denemeden denemeye karışır (yer ezberlenemez)', () => {
    const spots = new Set<number>();
    for (let seed = 1; seed <= 30; seed++) {
      const S = fresh(seed);
      act(S, 'ready');
      spots.add(R.layout(S).log.indexOf(R.target(S)));
    }
    expect(spots.size).toBe(6);
  });

  it('her yanlış cümle kendi gerçek nedenini alır', () => {
    const kinds = (words: string[], answer: number[], said: string[]) => R.diagnose(words, answer, said.map((w) => words.indexOf(w))).kind;
    const w = ['you mustn’t', 'light', 'a fire here', 'you must', 'lights', 'feed'];
    expect(kinds(w, [0, 1, 2], ['you must', 'light', 'a fire here'])).toBe('needNot');
    expect(kinds(w, [0, 1, 2], ['you mustn’t', 'lights', 'a fire here'])).toBe('verb');
    expect(kinds(w, [0, 1, 2], ['you mustn’t', 'feed', 'a fire here'])).toBe('content');
    expect(kinds(w, [0, 1, 2], ['a fire here', 'light', 'you mustn’t'])).toBe('order');
    const f = ['we must', 'put out', 'the fire', 'some fire', 'a water'];
    expect([kinds(f, [0, 1, 2], ['we must', 'put out', 'some fire']), kinds(f, [0, 1, 2], ['we must', 'put out', 'a water'])]).toEqual(['article.some', 'article.uncount']);
    for (const k of ['needNot', 'needMust', 'needShould', 'verb', 'article.some', 'article.uncount', 'article.plural', 'place', 'content', 'order']) expect(tr[`fb.miss.${k}`]).toBeTruthy();
  });

  it('L2: yanlışta iz yeni ipucuyla baştan; yanlışsız üç iz gerekir; çok yanlış yapana iki tur', () => {
    const S = fresh(3);
    play(S, (x) => x.li === 1 && x.stage === 'find');
    const miss = () => { act(S, R.actions(S).map((a: any) => a.id).find((id: string) => id.startsWith('take-') && id !== R.goodAction(S))!); act(S, 'again'); };
    act(S, R.goodAction(S));
    const vi = S.vi;
    miss();
    expect([S.step, S.vi, S.clean, S.stage, S.done_work]).toEqual([0, vi + 1, 0, 'find', []]);
    for (let k = 0; k < 3; k++) act(S, R.goodAction(S));
    expect(S.stage).toBe('right');
    expect(done(act(S, 'next'))).toHaveLength(1);
    const W = fresh(3);
    play(W, (x) => x.li === 1 && x.stage === 'find');
    for (let k = 0; k < 3; k++) { act(W, R.actions(W).map((a: any) => a.id).find((id: string) => id.startsWith('take-') && id !== R.goodAction(W))!); act(W, 'again'); }
    for (let k = 0; k < 3; k++) act(W, R.goodAction(W));
    expect(done(act(W, 'next'))).toEqual([]);
    expect(W.li).toBe(1);
  });

  it('L5: kaçan kampçıdan sonra görev yeni notla baştan; bir yardımlı bir yardımsız tamamlanmadan geçilmez', () => {
    const S = fresh(3);
    play(S, (x) => x.li === 4 && x.stage === 'find');
    act(S, R.goodAction(S));
    const vi = S.vi, wrong = R.actions(S).map((a: any) => a.id).find((id: string) => id.startsWith('take-') && id !== R.goodAction(S))!;
    act(S, wrong);
    act(S, 'again');
    expect([S.step, S.vi, S.hint, S.done_work]).toEqual([0, vi + 1, 1, []]);
    play(S, (x) => x.stage === 'right');
    expect([S.li, S.more]).toEqual([4, 'task']);
    act(S, 'next');
    expect([S.step, S.vi, S.hint, S.stage, S.done_work]).toEqual([0, vi + 2, 0, 'find', []]);
    play(S, (x) => x.stage === 'right');
    expect(S.more).toBeNull();
    expect(done(act(S, 'next'))).toHaveLength(1);
  });

  it('eski kayıtta notu başka ipucundan kalan haber görevi notundan yeniden kurulur', () => {
    const S = fresh(3);
    play(S, (x) => x.li === 4 && x.stage === 'find');
    act(S, R.goodAction(S));
    const old = { ...JSON.parse(JSON.stringify(S)), ver: 2, done_work: [S.done_work[0] === 'note_oak' ? 'note_river' : 'note_oak'] };
    const back = R.restoreState(old, fresh(3));
    expect([back.li, back.step, back.stage, back.done_work]).toEqual([4, 0, 'find', []]);
  });

  it('dördüncü bölüm: yanlış sorun yeri cümleyle ayırt edilir; cümle yanlışından sonra bir de yeni cümle kurulur', () => {
    const S = fresh(2);
    play(S, (x) => x.li === 3 && x.stage === 'tool');
    act(S, `tool-${R.FIX[R.variant(S)].tool}`);
    const decoys = R.actions(S).map((a: any) => a.id).filter((id: string) => id.startsWith('try-'));
    expect(decoys).toHaveLength(2);
    const copy = JSON.parse(JSON.stringify(S));
    act(copy, decoys[0]);
    expect([copy.stage, copy.last.key, copy.last.code]).toEqual(['wrong', 'fb.miss.site', 'E_SOLUTION']);
    play(S, (x) => x.stage === 'tell');
    S.said = [...R.sentence(S).answer].reverse();
    act(S, 'say'); act(S, 'again');
    play(S, (x) => x.stage === 'right');
    expect(S.last.key).toBe('fb.ok.sayAgain');
    act(S, 'next');
    expect([S.stage, S.alt, S.hint]).toEqual(['tell', true, 0]);
    play(S, (x) => x.stage === 'right');
    expect(S.last.key).toBe('fb.ok.say.alt');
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
    S.said = fix.answer.map((a: number, k: number) => (k === 1 ? fix.words.findIndex((w: string) => /^(puts|puts out|plants)$/.test(w)) : a));
    act(S, 'say');
    expect(S.last.key).toBe('fb.miss.verb');
    for (const i of [...fix.answer].reverse()) act(copy, `word-${i}`);
    act(copy, 'say');
    expect(copy.last.key).toBe('fb.miss.order');
  });

  it('çöpler ayrı adlarla ayrı kutulara gider; yanlış kutu yalnız o adımı yineletir', () => {
    for (let seed = 1; seed < 40; seed++) {
      const S = fresh(seed);
      play(S, (x) => x.li === 3 && x.stage === 'tool');
      if (R.variant(S) !== 'litter') continue;
      act(S, 'tool-bag');
      play(S, (x) => x.stage === 'bin');
      expect(new Set(R.LITTER.map((x: string) => R.BIN_OF[x])).size).toBe(4);
      act(S, `bin-${R.BIN_OF[R.litterNow(S)]}`);
      const item = R.litterNow(S), vi = S.vi;
      act(S, `bin-${R.BINS.find((b: string) => b !== R.BIN_OF[item])}`);
      expect(tr[S.last.key]).toBeTruthy();
      act(S, 'again');
      expect([S.stage, S.sorted, S.vi, S.done_work.length, R.litterNow(S)]).toEqual(['bin', 1, vi, 4, item]);
      return;
    }
    throw new Error('çöp görevi çıkmadı');
  });

  it('ses yoksa sesli duyuru okunur: yardım sayılmaz ve bölüm geçilir', () => {
    const S = fresh(1);
    play(S, (x) => x.li === 10 && x.stage === 'find');
    act(S, 'nosound');
    expect([S.reading, S.hint]).toEqual([true, 0]);
    play(S, (x) => x.li === 11);
    expect(S.li).toBe(11);
  });

  it('boş, bozuk ve eski kayıt oyunu durdurmaz', () => {
    const base = () => fresh(1);
    for (const junk of [{}, { order: [] , li: 'x' }, { order: 5, li: 0 }, null, 'x']) expect(R.restoreState(junk, base())).toBeNull();
    for (const half of [{ order: base().order.slice(0, 4), li: 2, stage: 'find' }, { order: base().order, li: 7 }, { order: base().order, li: 3, stage: 'bin', done_work: 'x' }]) {
      const S = R.restoreState(half, base());
      expect(S.li).toBe(half.li);
      expect(S.stage).toBe('intro');
      play(S, () => false);
      expect(R.status(S)).toBe('won');
    }
    const good = fresh(3);
    play(good, (x) => x.li === 2 && x.stage === 'find');
    expect(R.restoreState(JSON.parse(JSON.stringify(good)), base())).toEqual({ ...good, events: [] });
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
    for (const l of R.LEVELS) {
      for (const v of l.variants) {
        for (const k of l.n === 20 ? [0, 1, 2].map((i) => `clue.L20.${v}.${i}`) : [`clue.L${l.n}.${v}`]) expect(tr[k], k).toMatch(/[.?!]$/);
        if (l.n <= 4 && !l.task) expect(tr[`help.L${l.n}.${v}`], `help.L${l.n}.${v}`).toBeTruthy();
        else expect(tr[`fb.ok.L${l.n}.${v}`], `fb.ok.L${l.n}.${v}`).toBeTruthy();
      }
      for (const k of ['intro.title', 'intro']) expect(tr[`${k}.L${l.n}`], `${k}.L${l.n}`).toBeTruthy();
      if ((l.n > 4 || l.task) && l.phase !== 'independent') expect(tr[`help.L${l.n}`], `help.L${l.n}`).toBeTruthy();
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
    for (const f of ['opus-demos-MIT.txt', 'squirrel-view-MIT.txt', 'three.js-MIT.txt', 'AtkinsonHyperlegibleNext-OFL.txt'])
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
    expect(by['old oak']).toEqual([0, 0]);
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
    expect(names).toEqual(['old oak', 'fallen log', 'river', 'tent']);
    for (const n of names.slice(1)) expect(Object.entries(tr).some(([k, v]) => /^(clue|en)\./.test(k) && v.includes(n))).toBe(true);
    const map = readFileSync(join(dir, 'game', 'map.js'), 'utf8');
    expect(map).not.toMatch(/SITES|layout|target/);
  });

  it('yol göstergesi ve arama alanı hangi nesnenin doğru olduğunu bilmez, tek adaya bakmaz', () => {
    const trees = Object.values(TREES).map((x: any) => x.at);
    const spots = [
      [trees[0], trees[1]],
      trees,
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

describe(`${ID} L05–L20`, () => {
  /** n. bölümün v. ipucunu kurar (kuralların kendi durumuyla). */
  const at = (n: number, vi: number) => {
    const S = fresh(1);
    play(S, (x) => x.li === n - 1 && x.stage === 'intro');
    S.vi = vi;
    act(S, 'ready');
    return S;
  };

  it('yirmi ayrı görev: başlık, hedef cümlesi ve iş dizisi birbirinden farklı', () => {
    expect(R.LEVELS).toHaveLength(20);
    expect(new Set(R.LEVELS.map((l: any) => tr[`intro.title.L${l.n}`])).size).toBe(20);
    expect(new Set(R.LEVELS.slice(4).map((l: any) => tr[`goal.L${l.n}.${l.who}`])).size).toBe(16);
    expect(new Set(R.LEVELS.map((l: any) => l.who))).toEqual(new Set(['squirrel', 'jay', 'human']));
    expect(new Set(R.LEVELS.map((l: any) => l.mode))).toEqual(new Set(['day', 'fog', 'night']));
  });

  it('rastgele dokunmak L01–L20’de öğrenme saymaz: 20 tohumda en çok 1 (60 dokunuş)', () => {
    for (const n of R.LEVELS.map((l: any) => l.n)) {
      let passed = 0;
      for (let seed = 1; seed <= 20; seed++) {
        const S = fresh(seed); const t = tools(seed * 31 + n);
        play(S, (x) => x.li === n - 1 && x.stage === 'intro');
        for (let i = 0; i < 60 && S.li === n - 1 && !S.done; i++) R.apply(S, t.pick(R.actions(S).filter((a: any) => !['listen', 'slow', 'help', 'nosound'].includes(a.id))));
        if (S.li > n - 1) passed++;
      }
      expect(passed, `L${n}`).toBeLessThanOrEqual(1);
    }
  }, 60000);

  it('L06–L10: her bölümde seçim ve İngilizce cümle birlikte gerekir; saklanma sözü cümlede yinelenir', () => {
    for (const l of R.LEVELS.slice(5, 10)) l.variants.forEach((_: string, vi: number) => {
      const steps = R.steps(at(l.n, vi));
      expect(steps[0].opts.length).toBe(4);
      expect(steps.at(-1).words.length).toBeGreaterThan(steps.at(-1).answer.length);
      expect(tr[`tell.L${l.n}`]).toBeTruthy();
      expect(tr[`clue.L${l.n}.${l.variants[vi]}`]).toMatch(/^[A-Z]/);
    });
  });

  it('her ipucu çeşidi çözülür; her adımdaki her yanlış seçenek nedenini söyler ve doğru sayılmaz', () => {
    for (const l of R.LEVELS.slice(4)) l.variants.forEach((_: string, vi: number) => {
      const S = at(l.n, vi);
      for (let guard = 0; guard < 40 && S.stage !== 'right'; guard++) {
        const good = R.goodAction(S);
        for (const a of R.actions(S).filter((x: any) => x.id.startsWith('take-') && !R.tags(S, x).includes('K1:apply'))) {
          const copy = JSON.parse(JSON.stringify(S));
          if (act(copy, a.id).find((e: any) => e.type === 'attempt').payload.correct) continue; // sırasız iki doğru
          expect(copy.stage).toBe('wrong');
          expect(tr[copy.last.key], copy.last.key).toBeTruthy();
          expect(tr[`word.${copy.last.vars.pick}`], `word.${copy.last.vars.pick}`).toBeTruthy();
          expect(l.errorCodes).toContain(copy.last.code);
        }
        const step = R.step(S);
        if (step.opts) for (const o of step.opts) expect(tr[`word.${o}`], `word.${o}`).toBeTruthy();
        act(S, good);
      }
      expect(S.stage).toBe('right');
      expect(tr[S.last.key], S.last.key).toBeTruthy();
    });
  });

  it('her levha ipucunun tek doğru levhası var; insan görevlerinde yerinden kaldırıp götürülen en az dört aday var', () => {
    R.LEVELS[15].variants.forEach((v: string, vi: number) => {
      const S = at(16, vi), step = R.step(S);
      expect(step.opts).toHaveLength(4);
      const right = step.opts.filter((o: string) => act(JSON.parse(JSON.stringify(S)), `take-${o}`).find((e: any) => e.type === 'attempt').payload.correct);
      expect(right).toEqual([R.variant(S)]);
      expect(tr[`clue.L16.${R.variant(S)}`], v).toBeTruthy();
    });
    for (const n of [12, 13, 14, 15, 18, 19]) R.LEVELS[n - 1].variants.forEach((_: string, vi: number) => {
      const steps = R.steps(at(n, vi));
      for (const s of steps.filter((x: any) => x.opts && !/^(use_|board_)/.test(x.opts[0]))) expect(s.opts.length).toBeGreaterThanOrEqual(4);
      expect(steps.some((x: any) => x.put || /^use_/.test(x.opts?.[0] ?? ''))).toBe(true); // bir yere götürülür ya da iş yapılır
    });
  });

  it('bağımsız bölümlerde Türkçe yardım yoktur; duyuru bölümünde «yazıyı göster» yardım sayılır', () => {
    for (const n of [16, 17, 20]) expect(R.actions(at(n, 0)).map((a: any) => a.id)).not.toContain('help');
    const S = at(11, 0);
    expect(act(S, 'help').map((e: any) => e.type)).toContain('hint_used');
    expect(S.hint).toBe(1);
  });

  it('kaynak oyunun gerilimi: yüksekten düşen sincap yuvadan başlar, kural durumu değişmez; bölümler arasında mola yok', () => {
    const main = readFileSync(join(dir, 'game', 'main.js'), 'utf8');
    expect(main).toMatch(/const DEADLY = 6/);
    expect(main).toMatch(/e\.fall > DEADLY/);
    expect(main.match(/startFree\b/g)!.length).toBe(2); // tanım + yalnız son ekrandaki düğme
    expect(main).toContain('feeders(U, B, world)');
  });
});

// ------------------------------------------------------------ ulaşılabilen her durum (L1–L5)
/** İngilizce yer sözü → ağaç; nesne sözü → eşya. Sınamanın kendi okuması: kuralların cevap alanını kullanmaz. */
const TREE_WORDS: [RegExp, string][] = [[/behind the old oak/, 'oak'], [/by the river/, 'river'], [/in front of the tent/, 'tent']];
const treeIn = (text: string) => TREE_WORDS.filter(([re]) => re.test(text)).map(([, k]) => k);
const THING_WORDS: [RegExp, string][] = [[/watch birds/, 'binoculars'], [/find north/, 'compass'], [/getting dark/, 'torch'], [/go fishing/, 'rod'], [/tie the tent/, 'rope'], [/drink water/, 'flask']];
const PROBLEM_WORDS: [RegExp, string][] = [[/bottles and bags/, 'litter'], [/campfire burning/, 'fire'], [/cut down the trees/, 'stumps'], [/turn off the tap/, 'tap'], [/radio/, 'noise'], [/balloons/, 'balloons']];
const words = (list: [RegExp, string][], text: string) => list.filter(([re]) => re.test(text)).map(([, k]) => k);

describe(`${ID} ulaşılabilen her durum`, () => {
  it('ipucu o durumda doğru, sunulan hedeflerden yalnız biri uyuyor, hedef sahnede var', () => {
    const seen = new Set<string>(), hit = new Set<string>();
    for (const seed of [1, 2, 3]) {
      const queue = [fresh(seed)];
      while (queue.length) {
        const S = queue.pop()!;
        if (S.li > 4 || S.done) continue;
        const key = [seed, S.li, S.stage, S.step, S.vi % 12, S.done_work.join('+'), S.said.join('+'), S.drill, S.more, S.back, S.hint, Math.min(S.clean, 8), R.need(S), S.sorted, S.alt].join('|');
        if (seen.has(key)) continue;
        seen.add(key);
        const n = S.li + 1, v = R.variant(S), acts = R.actions(S).map((a: any) => a.id);
        const clue = n === 2 || n === 5 ? tr[`clue.L${n}.${v}.${Math.min(2, S.step)}`] : tr[`clue.L${n}.${v}`];
        expect(clue, key).toBeTruthy();
        expect(clue, key).not.toMatch(/\bsame\b|\bthat (tree|camper|one)\b|\b(over|go|is) there\b/i);
        // geri bildirim kendi başına anlaşılır: ekranda olmayan bir cümleye («ilk/ikinci cümle») gönderme yok
        if (S.stage === 'wrong' || S.stage === 'right') {
          expect(tr[S.last.key], `${key} ${S.last.key}`).toBeTruthy();
          expect(tr[S.last.key], S.last.key).not.toMatch(/(ilk|ikinci|üçüncü|sıradaki|önceki) cümle|cümlesi/i);
        }
        // not bir tabeladır: kurulacak cümleyi (must / mustn’t) hazır vermez
        if (n === 5) expect(tr[`note.L5.${v}`], key).not.toMatch(/must|should/i);
        if (S.stage === 'find') {
          const offered = acts.filter((a: string) => a.startsWith('take-')).map((a: string) => a.slice(5));
          let fits: string[] = [];
          if (n === 1) {
            const where = treeIn(clue.length ? tr[`clue.at.${FIRST[R.layout(S).log.indexOf(v)][0]}`] : '');
            fits = words(THING_WORDS, clue).filter((x) => offered.includes(x));
            expect(where, key).toEqual([FIRST[R.layout(S).log.indexOf(fits[0])][0]]);
          } else if (n === 2) fits = treeIn(clue).map((k) => `${/feather/.test(clue) ? 'br' : 'at'}_${k}`).filter((x) => offered.includes(x));
          else if (n === 3) fits = words(PROBLEM_WORDS, clue).filter((x) => offered.includes(x));
          else if (n === 5) {
            const kind = S.step === 0 ? 'note' : 'camp';
            expect(offered.every((o) => o.startsWith(`${kind}_`)), key).toBe(true);
            fits = treeIn(clue).map((k) => `${kind}_${k}`).filter((x) => offered.includes(x));
            // eldeki not bu ipucunun notudur
            if (S.step > 0) expect(S.done_work[0], key).toBe(`note_${treeIn(tr[`clue.L5.${v}.0`])[0]}`);
            expect(tr[`note.L5.${v}`], key).toBeTruthy();
          }
          expect(fits, `${key} ${clue}`).toHaveLength(1);
          expect(R.goodAction(S), key).toBe(`take-${fits[0]}`);
          hit.add(`L${n}.${v}.${S.step}`);
        }
        const next = S.stage === 'tell' ? [...new Set([R.goodAction(S), S.said.length < 3 ? acts.filter((a: string) => a.startsWith('word-')).at(-1) : 'say'])].filter((a) => a && acts.includes(a as string)) : acts.filter((a: string) => !['listen', 'slow', 'undo'].includes(a));
        for (const a of next) { const copy = JSON.parse(JSON.stringify(S)); R.apply(copy, { id: a }); queue.push(copy); }
      }
    }
    for (const [n, steps] of [[2, 3], [5, 2]]) for (const v of R.LEVELS[n - 1].variants) for (let s = 0; s < steps; s++) expect(hit.has(`L${n}.${v}.${s}`), `L${n}.${v}.${s}`).toBe(true);
    for (const n of [1, 3]) for (const v of R.LEVELS[n - 1].variants) expect(hit.has(`L${n}.${v}.0`), `L${n}.${v}`).toBe(true);
    expect(seen.size).toBeGreaterThan(300);
  }, 120000);
});
