// Mini Oyun Stüdyosu (G06-07-12) — kural, davranış ve tahmin botu testleri.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { gamesDir, loadRules, tools } from '../helpers/game-rules';

const ID = 'G06-07-12', dir = join(gamesDir, ID), R = loadRules(ID);
const json = (p: string) => JSON.parse(readFileSync(join(dir, p), 'utf8'));
const manifest = json('masal.json'), tr = json('game/i18n/tr.json');
const fresh = (): any => R.init();
const ids = (S: any): string[] => R.actions(S).map((a: any) => a.id);
const act = (S: any, id: string) => { expect(ids(S), `${R.keyOf(S)}: ${id}`).toContain(id); S.events = []; R.apply(S, { id }); return S.events as any[]; };
const run = (S: any) => { if (!ids(S).includes('play')) return; act(S, 'play'); act(S, 'seen'); };
/** Hatayı yakala, çözümü uygula, kendin dene, teslim et. */
const solve = (S: any) => { if (R.task(S).type === 'card') { for (const id of R.cardSol(R.keyOf(S), S.plants?.[R.keyOf(S)] || 0)) if (id !== 'izle' || !S.watched) act(S, id); return; } for (const id of R.task(S).sol) if (id !== `sel-${S.sel}`) act(S, id); };
const fix = (S: any) => { if (!S.found) run(S); solve(S); run(S); return act(S, 'teslim'); };
const L = (li: number, ti = 0) => { const S = fresh(); R.jumpTo(S, li); for (let i = 0; i < ti; i++) { fix(S); act(S, 'next'); } return S; };
const b = (k: string, body?: any[], n?: number) => ({ k, ...(n ? { n } : {}), ...(body ? { body } : {}) });
const full = (key: string, prog: any) => Object.fromEntries(R.T(key).hats.map((h: string) => [h, prog[h] || []]));
const judge = (key: string, prog: any) => { const t = R.T(key); return R.judgeCode(key, Object.fromEntries(t.hats.map((h: string) => [h, prog[h] || []]))).err; };

const DIFFERENT = ['zipla', 'yildiz', 'corap', 'kopru', 'ilkyildiz', 'ses', 'film', 'uzay', 'kapi', 'kur', 'ezme', 'kur3', 'test1', 'kart1',
  'dans1', 'dans2', 'dans3', 'dans5', 'oneri1', 'oneri2', 'oneri3', 'tani1', 'tani2'];
const ORDER = R.LEVELS.flatMap((l: any) => l.tasks);
describe('akış', () => {
  it('doğru yol kırk beş işi sırayla bitirir: 23 farklı, 22 tekrar, atlama yok', () => {
    const S = fresh(), events: any[] = [], keys: string[] = [];
    for (let i = 0; i < 1500 && !S.done; i++) {
      const id = R.nextGood(S);
      expect(R.tags(S, { id }).every((x: string) => x.endsWith(':follow'))).toBe(true);
      if (id === 'teslim') keys.push(R.keyOf(S));
      events.push(...act(S, id));
    }
    expect(keys).toEqual(ORDER);
    expect([keys.length, new Set(keys.map((k) => R.T(k).skill)).size]).toEqual([45, 17]);
    expect(keys.filter((k) => DIFFERENT.includes(k))).toHaveLength(23);
    for (const l of R.LEVELS) expect(l.tasks.length).toBeLessThanOrEqual(6);
    // her tekrar kendi becerisinin hemen ardından gelir
    for (const l of R.LEVELS) { const skills = l.tasks.map((k: string) => R.T(k).skill); expect(skills).toEqual([...skills].sort((a, c) => skills.indexOf(a) - skills.indexOf(c))); }
    expect(R.status(S)).toBe('won');
    expect(events.filter((e) => e.type === 'level_completed').map((e) => [e.payload.tasksTotal, e.payload.tasksIndependentCorrect])).toEqual(R.LEVELS.map((l: any) => [l.tasks.length, l.tasks.length]));
    expect(R.structureWitness({ seed: 1 }).fill).toBe(true);
  }, 90000);
  it('her görevin doğru yolu vardır; yedek görevlerin de', () => {
    const spare = [...new Set(DIFFERENT.flatMap((k) => [1, 2, 3, 4, 5, 6].map((n) => `${R.T(k).skill}+${n}`)))];
    for (const key of [...ORDER, ...spare]) {
      const S = fresh(); S.queue = [key]; R.apply(S, { id: 'idle' }); S.ti = 0;
      S.queue = [key, key]; S.ti = 0; S.stage = 'solved'; R.apply(S, { id: 'next' });
      expect(R.keyOf(S)).toBe(key);
      expect(fix(S)[0].payload, key).toMatchObject({ correct: true });
      if (R.T(key).type === 'code') expect(R.judgeCode(key, full(key, R.T(key).start)).err, key).toBeTruthy();
    }
  }, 300000);
  it('kayıt geri yüklenince aynı durum', () => {
    const S = L(0, 2); run(S); act(S, 'add-score');
    const T = JSON.parse(JSON.stringify(S));
    expect(R.actions(T)).toEqual(R.actions(S));
  });
  it('eski kayıt (sürüm 2 ve 3) aynı işte açılır; bitmiş stüdyo yeni bölüme geçer', () => {
    const old = (li: number, ti: number, more: any = {}) => ({ li, ti, visit: {}, prog: {}, solved: {}, events: [], mastered: {}, finished: {}, stage: 'work', found: true, tally: { total: 0, correct: 0, independent: 0 }, ...more });
    const level = (S: any) => R.LEVELS[S.li].id.slice(-3);
    const a = R.migrate(old(0, 2)); expect([R.keyOf(a), level(a)]).toEqual(['corap', 'L01']);
    const k = R.migrate(old(0, 3)); expect([R.keyOf(k), level(k)]).toEqual(['kopru', 'L06']);
    expect(R.keyOf(R.migrate(old(1, 1)))).toBe('film');
    expect(R.keyOf(R.migrate(old(2, 1)))).toBe('kapi');
    const d = R.migrate(old(2, 1, { done: true })); expect([d.done, level(d)]).toEqual([false, 'L09']);
    const v3 = R.migrate(old(0, 6, { queue: ['zipla', 'zipla2', 'yildiz', 'koro', 'corap', 'corap2', 'kopru', 'gecKopru', 'ilkyildiz', 'ilkyildiz2'] }));
    expect([R.keyOf(v3), level(v3)]).toEqual(['kopru', 'L06']);
  });
  it('yedek iş ne planlı işlerin aynısıdır ne de art arda tekrar eder (aynı durum en erken 6 yedek sonra döner)', () => {
    const face = (key: string) => { const t = R.T(key); return JSON.stringify([t.scene, t.start, t.wants, t.clip, t.frames, t.order, t.items, t.testers, t.wrong, t.type === 'card' ? t.prog : null, t.want, t.target, t.lines?.map((l: any) => [l.hat, l.k, l.cond])]); };
    for (const k of DIFFERENT) {
      const skill = R.T(k).skill, planned = ORDER.filter((x: string) => R.T(x).skill === skill).map(face);
      const spares = Array.from({ length: 24 }, (_, n) => face(`${skill}+${n + 1}`));
      spares.forEach((f, n) => {
        expect(planned, `${skill}+${n + 1}`).not.toContain(f);
        expect(spares.slice(n + 1, n + 6), `${skill}+${n + 1} yakın tekrar`).not.toContain(f);
      });
    }
  });
});

describe('davranış: bloklar oyunda ne yapıyorsa o', () => {
  const tap = [b('jump')], rep = (n: number) => [b('repeat', [b('plank')], n)];
  it('müşteri gerekmediğinde de dokunur: dokunuşta kalan fazlalık kabul edilmez', () => {
    expect(judge('kopru', { hat_start: rep(4), hat_tap: [b('plank')] })).toBe('E_OLAY');
    expect(judge('gecKopru', { hat_start: rep(3), hat_tap: rep(2) })).toBe('E_OLAY');
    expect(judge('koro', { hat_tap: [b('score')], hat_star: [b('score'), b('remove_star'), b('sound_pling')] })).toBe('E_OLAY');
  });
  it('hata cümlesi gösterilen oynayışta olur: eksik köprüde turp düşer ya da atlar', () => {
    const check = (key: string, prog: any, err: string, what: (s: any) => boolean) => {
      const r = R.judgeCode(key, full(key, prog)); expect(r.err).toBe(err);
      expect(what(R.customerPlay(key, full(key, prog), undefined, r.plan))).toBe(true);
    };
    check('kopru', { hat_start: rep(3), hat_tap: tap }, 'E_KISA', (s) => s.end === 'fell');
    check('gecKopru', { hat_tap: [b('plank')], hat_always: rep(3) }, 'E_HEP', (s) => s.planks > 3);
    expect(tr['err.E_YARIM']).toMatch(/zıplayıp/);
  });
  it('doğru yazımların hepsi kabul edilir', () => {
    expect(judge('zipla', { hat_tap: [b('jump'), b('sound_boing')] })).toBeNull();
    for (const star of [[b('score'), b('remove_star')], [b('remove_star'), b('score')]]) expect(judge('yildiz', { hat_tap: tap, hat_star: star })).toBeNull();
    expect(judge('corap', { hat_start: [b('turn')], hat_wall: [b('turn')] })).toBeNull();
    expect(judge('kopru', { hat_start: [b('plank'), b('plank'), b('repeat', [b('plank')], 2)] })).toBeNull();
    expect(judge('kapi', { hat_star: [b('score'), b('remove_star')], hat_always: [b('if_score3', [b('open_door')])] })).toBeNull();
    expect(judge('ezme', { hat_stomp: [b('squash'), b('jump')], hat_bump: [b('push')] })).toBeNull();
    expect(judge('ezme', { hat_stomp: [b('push')], hat_bump: [b('squash')] })).toBe('E_YANDAN_EZDI');
  });
  it('koşulla ilk buluşma: pling yalnız istenen yıldızda', () => {
    expect(judge('ilkyildiz', { hat_star: [b('score'), b('remove_star'), b('if_score1', [b('sound_pling')])] })).toBeNull();
    expect(judge('ilkyildiz', R.TASKS.ilkyildiz.start)).toBe('E_COKSES');
    expect(judge('ilkyildiz', { hat_star: [b('if_score1', [b('sound_pling')]), b('score'), b('remove_star')] })).toBe('E_YANLISYILDIZ');
  });
  it('ses makası ve film şeridi', () => {
    expect(R.judgeTrim(3, 6)).toBeNull(); expect(R.judgeTrim(3, 7)).toBeNull();
    expect(R.judgeTrim(0, 10)).toBe('E_SES_GEC'); expect(R.judgeTrim(4, 6)).toBe('E_SES_KESIK'); expect(R.judgeTrim(3, 5)).toBe('E_SES_KESIK'); expect(R.judgeTrim(3, 8)).toBe('E_SES_FAZLA');
    expect(R.judgeTrim(0, 10, R.TASKS.ses2.clip)).toBe('E_SES_OKSURUK');
    expect(R.judgeFilm(['f1', 'f2', 'f3', 'f4'])).toBeNull(); expect(R.judgeFilm(['f1', 'f2', 'f4'])).toBe('E_FILM_EKSIK');
    expect(R.judgeFilm(['f1', 'keci', 'f2', 'f3', 'f4'])).toBe('E_FILM_YABANCI'); expect(R.judgeFilm(['f2', 'f1', 'f3', 'f4'])).toBe('E_FILM_SIRA');
    expect(R.judgeFilm(['f4', 'f3', 'f2', 'f1'], R.TASKS.film2.order)).toBeNull();
  });
  it('kendi oyunu: aynı istek farklı sahnelerle karşılanır, eksik kural oyunda görünür', () => {
    const rules = { hat_tap: tap, hat_star: [b('score'), b('remove_star')] };
    const v = (slots: any[], prog: any = rules, more: any = {}) => R.judgeBuild('kur', full('kur', prog), { hero: 'turp', goal: 'door', slots, ...more }).err;
    expect(v(['crate', 'star', null, null])).toBeNull();
    expect(v(['star', null, 'crate', null])).toBeNull();
    expect(v(['crate', 'star', null, null], { hat_tap: [b('jump'), b('open_door')], hat_star: rules.hat_star })).toBeNull(); // kapı zaten açık
    expect(v([null, 'star', null, null])).toBe('E_KUR_ENGEL');
    expect(v(['crate', 'star', null, null], { hat_star: rules.hat_star })).toBe('E_KUR_ZIPLA');
    expect(v(['crate', 'star', null, null], { hat_tap: tap })).toBe('E_KUR_KALDI');
    expect(v(['crate', 'star', null, null], rules, { hero: 'sock' })).toBe('E_KUR_KAHRAMAN');
  });
});

describe('yeni işler', () => {
  it('oyuncu testi: başlangıçta biri takılır, rapordaki engel oynayışta gerçekten takıldığı yerdir', () => {
    for (const key of ['test1', 'test2', 'test3', 'oyuncu+1', 'oyuncu+2', 'oyuncu+3']) {
      const t = R.T(key), r = R.judgeTest(key, t.items);
      expect(r.err, key).toBe('E_TEST_DUSER');
      const sim = R.customerPlay(key, t.prog, null, r.plan, { items: t.items });
      expect([sim.end, sim.scene.crates.filter((x: number) => x <= sim.hero.x + 40).length], key).toEqual(['crate', r.n]);
      // yalnız bazı taşımalar çözer
      let good = 0, all = 0;
      t.items.forEach((x: any, i: number) => x && t.items.forEach((y: any, j: number) => { if (y) return; const it = [...t.items]; it[j] = x; it[i] = null; all++; if (!R.judgeTest(key, it).err) good++; }));
      expect(good, key).toBeGreaterThan(0); expect(good / all, key).toBeLessThan(0.45);
    }
  }, 120000);
  it('oyun kartı: yanlış satıra uyan oyuncu gözle görülür biçimde takılır; doğru kart sorunsuz oynatır', () => {
    const lines = new Set<string>();
    for (const key of ['kart1', 'kart2', 'kart3', 'kart+1', 'kart+2', 'kart+3', 'kart+4', 'kart+5', 'kart+6']) {
      const t = R.T(key), want = R.truthOf(key), bad = R.cardStart(key);
      const play = (c: any) => { const s = R.customerPlay(key, t.prog, null, R.cardPlan(key, c)); return s.end === 'win' && s.stars.every((x: any) => x.gone); };
      expect(play(want), key).toBe(true);
      expect(play(bad), `${key} yanlış kart da geçiyor`).toBe(false);
      expect(R.LINES.filter((l: string) => bad[l] !== want[l])).toEqual([t.wrong[0]]);
      const p = R.plants(key);
      expect(p.length, `${key} tek yanıltıcı satır`).toBeGreaterThan(1);
      for (let n = 0; n < p.length * 2; n++) {
        expect(play(R.cardStart(key, n)), `${key} ${n}`).toBe(false);
        const diff = (i: number) => R.LINES.find((l: string) => R.cardStart(key, i)[l] !== want[l]);
        expect(diff(n)).not.toBe(diff(n + 1));
      }
      lines.add(t.wrong[0]);
      for (const l of R.LINES) for (const o of R.OPTIONS[l]) {
        expect(tr[`card.${l}.${o}`]).toBeTruthy();
        expect(R.judgeCard(key, { ...want, [l]: o }).err === null).toBe(o === want[l]);
      }
    }
    expect(lines.size).toBe(3);
  });
  it('oyun kartı: yanlış teslimden sonra başka satır yanıltır, yeniden izlemek gerekir, hata satırı adıyla söylemez', () => {
    const S = fresh(); R.jumpTo(S, R.LEVELS.findIndex((l: any) => l.id.endsWith('L08'))); run(S); act(S, 'izle');
    const key = R.keyOf(S), first = { ...S.card }, want = R.truthOf(key);
    const other = R.LINES.find((l: string) => first[l] === want[l]);
    act(S, `kart-${other}`); const e = act(S, 'teslim')[0].payload;
    expect(e.correct).toBe(false); expect(tr[`err.${e.errorCode}`]).not.toMatch(/satır/);
    expect(ids(S)).toContain('izle'); expect(ids(S)).not.toContain('teslim'); expect(ids(S).some((x: string) => x.startsWith('kart-'))).toBe(false);
    act(S, 'izle');
    expect(R.LINES.find((l: string) => S.card[l] !== want[l])).not.toBe(R.LINES.find((l: string) => first[l] !== want[l]));
    solve(S); expect(act(S, 'teslim')[0].payload.correct).toBe(true);
  });
  it('eski ve bozuk kayıt: kart işi yeni alanlarla yeniden yüklenir, bozuk kayıt geri çevrilir', () => {
    const S = fresh(); R.jumpTo(S, R.LEVELS.findIndex((l: any) => l.id.endsWith('L08')));
    const old = { ...JSON.parse(JSON.stringify(S)), v: 4, card: { jump: null, star: null, door: null }, fb: { err: 'E_KART_ZIPLA' } };
    R.migrate(old); expect([old.v, old.fb, R.usable(old)]).toEqual([7, null, true]);
    for (const bad of [{ li: 99 }, { queue: ['yok'] }, { queue: ['yok+1'] }, { ti: 9 }, { stage: 'x' }, { card: undefined }]) expect(R.usable({ ...old, ...bad }), JSON.stringify(bad)).toBe(false);
  });
  it('dokunuşu hiçbir şey yapmayan oyun her siparişte geri döner', () => {
    const dead = { hat_tap: [], hat_star: [b('score'), b('remove_star')] };
    expect(R.judgeBuild('kur4', full('kur4', dead), { hero: 'sock', goal: 'door', slots: ['star', 'star', 'star', null] }).err).toBe('E_KUR_ZIPLA');
  });
  it('oyun kartı: önce oyun oynanır, sonra karta uyan oyuncu izlenir; satıra ancak ondan sonra dokunulur', () => {
    const S = fresh(); R.jumpTo(S, R.LEVELS.findIndex((l: any) => l.id.endsWith('L08')));
    expect(ids(S)).not.toContain('izle'); run(S);
    expect(ids(S)).toContain('izle'); expect(ids(S).some((x: string) => x.startsWith('kart-'))).toBe(false);
    act(S, 'izle'); expect(ids(S)).toContain('kart-kutu'); expect(ids(S)).not.toContain('teslim');
    solve(S); expect(act(S, 'teslim')[0].payload.correct).toBe(true);
  });
  it('duygu siparişi: kolay oyun “sıkıldım” diyeni, zor oyun küçük kardeşi memnun etmez', () => {
    const rules = { hat_tap: [b('jump')], hat_star: [b('score'), b('remove_star')] };
    const v = (key: string, slots: any[]) => R.judgeBuild(key, full(key, rules), { hero: 'turp', goal: 'door', slots }).err;
    expect(v('kur3', ['crate', null, null, 'star'])).toBe('E_KUR_KOLAY');
    expect(v('kur3', ['crate', 'crate', 'crate', 'star'])).toBeNull();
    expect(v('kur4', ['star', 'star', 'star', null])).toBeNull();
    expect(v('kur4', ['crate', 'star', 'star', 'high'])).toBe('E_KUR_ZOR');
    expect(v('kur4', ['star', 'star', null, null])).toBe('E_KUR_AZ');
  });
});

describe('kapı, yıldızlar bitmeden hiçbir dokunuş dizisiyle açılmamalı (bütün sahneler, bütün programlar)', () => {
  // Bu parçalarla bir programın kapıya etkisi yalnız şunlara bağlıdır: her iki başlıkta zıplama ve açma türü (hep / koşullu) ile yıldızı kaldırma.
  const opens = (list: any[], star: boolean) => {
    let removed = false, always = false, late = false, early = false, jump = '';
    const walk = (l: any[], guarded: boolean, after: boolean) => l.forEach((n) => {
      if (n.k === 'jump') { const kind = !guarded ? 'her' : after || !star ? 'sonra' : 'once'; if (jump !== 'her') jump = kind === 'her' ? 'her' : jump && jump !== kind ? 'once' : kind; }
      if (n.k === 'remove_star') removed = true;
      if (n.k === 'open_door') { if (!guarded) always = true; else if (after) late = true; else early = true; }
      if (n.body) walk(n.body, guarded || n.k === 'if_all', guarded ? after : removed);
    });
    walk(list, false, false);
    return { jump: jump || 'yok', removed: star && removed, open: always ? 'her' : !star ? (late || early ? 'kosul' : 'yok') : late ? 'sonra' : early ? 'once' : 'yok' };
  };
  const OPEN = b('open_door'), ALL = b('if_all', [OPEN]);
  const TAPS = [false, true].flatMap((j) => [[], [OPEN], [ALL]].map((o) => [...(j ? [b('jump')] : []), ...o]));
  const STARS = (extra: any[]) => [[b('score'), b('remove_star')], [b('score')]].flatMap((base) => [[], [OPEN]].map((o) => [...o, ...base, ...extra])).concat([[b('score'), b('remove_star'), ...extra, ALL], [b('score'), ALL, b('remove_star'), ...extra], [b('score'), ...extra, ALL], [b('score'), b('remove_star'), OPEN, ...extra]]);
  const scenes = () => { const out: any[][] = []; for (let n = 0; n < 256; n++) out.push([0, 1, 2, 3].map((i) => [null, 'crate', 'star', 'high'][(n >> (2 * i)) & 3])); return out; };
  it('indirgeme doğru: 4 bloğa kadar her program, temsilcisiyle aynı sonucu verir', () => {
    const palette = R.TASKS.kur2.palette, memo = new Map<string, boolean>();
    const some = [['star', 'star', 'crate', null], ['star', 'crate', 'high', null], ['crate', 'star', null, null]];
    const early = (prog: any, i: number) => R.explore(R.makeSim('kur2', full('kur2', prog), { hero: 'sock', goal: 'stars', slots: some[i] }), (x: any) => x.door.open && x.stars.some((y: any) => !y.gone));
    let n = 0;
    function* lists4(budget: number): Generator<[any[], number]> {
      yield [[], 0];
      if (budget <= 0) return;
      for (const k of palette) for (const [body, used] of k === 'if_all' ? lists4(budget - 1) : [[[], 0] as [any[], number]]) {
        for (const [rest, more] of lists4(budget - 1 - used)) yield [[k === 'if_all' ? b(k, body) : b(k), ...rest], 1 + used + more];
      }
    }
    const rep = (tap: any, star: any) => ({
      hat_tap: [...(tap.jump === 'her' ? [b('jump')] : tap.jump === 'yok' ? [] : [b('if_all', [b('jump')])]), ...(tap.open === 'her' ? [OPEN] : tap.open === 'kosul' ? [ALL] : [])],
      hat_star: [...(star.jump === 'her' ? [b('jump')] : star.jump === 'once' ? [b('if_all', [b('jump')])] : []), ...(star.open === 'her' ? [OPEN] : []), ...(star.open === 'once' ? [ALL] : []), ...(star.removed ? [b('remove_star')] : []), ...(star.open === 'sonra' ? [ALL] : []), ...(star.jump === 'sonra' ? [b('if_all', [b('jump')])] : [])],
    });
    const done = new Set<string>();
    for (const [tap, used] of lists4(4)) for (const [star] of lists4(4 - used)) {
      const a = opens(tap, false), c = opens(star, true), cls = JSON.stringify([a, c]);
      // aynı sınıftan her biçim en çok 6 kez, ayrı ayrı denenir
      const shape = `${cls}|${tap.map((x) => x.k)}|${star.map((x) => x.k)}`;
      if (done.has(shape)) continue; done.add(shape);
      if ((memo.get(`n${cls}`) as any) >= 6) continue; memo.set(`n${cls}`, (((memo.get(`n${cls}`) as any) || 0) + 1) as any);
      for (let i = 0; i < some.length; i++) {
        const key = `${cls}|${i}`; if (!memo.has(key)) memo.set(key, early(rep(a, c), i));
        expect(early({ hat_tap: tap, hat_star: star }, i), `${JSON.stringify(tap)} ${JSON.stringify(star)} sahne ${i}`).toBe(memo.get(key));
        n++;
      }
    }
    console.log(`indirgeme denetimi: ${n} program-sahne`);
  }, 600000);
  it.each(['kur2', 'kur3'])('%s: kabul edilen hiçbir program ve sahnede kapı erken açılamaz', (key) => {
    let judged = 0, accepted = 0;
    const want = R.TASKS[key].wants;
    for (const slots of scenes()) {
      const count = (k: string) => slots.filter((x) => x === k).length, stars = count('star') + count('high');
      if (!stars || (!want.free && (count('crate') < want.crates || stars < want.stars))) continue;
      for (const tap of TAPS) for (const star of STARS(want.pling ? [b('sound_pling')] : [])) {
        const r = R.judgeBuild(key, full(key, { hat_tap: tap, hat_star: star }), { hero: want.hero || 'turp', goal: 'stars', slots });
        judged++;
        if (r.err) continue;
        accepted++;
        const a = opens(tap, false), c = opens(star, true);
        const safe = a.open !== 'her' && (c.open !== 'her' || (stars === 1 && c.removed));
        expect(safe, `${JSON.stringify(slots)} ${JSON.stringify(tap)} ${JSON.stringify(star)}`).toBe(true);
      }
    }
    console.log(key, `${judged} sahne-program yargılandı, ${accepted} kabul`);
    expect(accepted).toBeGreaterThan(0);
  }, 600000);
  it('incelemecinin yolu: erken dokunuş kapıyı açıyorsa sipariş geri döner ve o oynayış gösterilir', () => {
    const prog = { hat_tap: [b('jump'), OPEN], hat_star: [b('score'), b('remove_star'), b('sound_pling')] }, build = { hero: 'sock', goal: 'stars', slots: ['star', 'star', 'crate', null] };
    const r = R.judgeBuild('kur2', full('kur2', prog), build);
    expect(r.err).toBe('E_KUR_ERKEN');
    let early = false;
    R.customerPlay('kur2', full('kur2', prog), (s: any) => { if (s.door.open && s.stars.some((x: any) => !x.gone)) early = true; }, r.plan, build);
    expect(early).toBe(true);
  });
});

describe('istek, tek oynayışta değil bütün oynayışlarda aranır (yargıdan bağımsız kaba kuvvet)', () => {
  // Her satır bir özellik. Denetim yargının aramasını kullanmaz: dokunuş dizilerini tek tek oynatır.
  const RULES: Record<string, (s: any, x: any, w: any) => boolean> = {
    E_KUR_HEP: (s) => !s.tapped && s.acts.some((a: any) => a.ev === 'jump'), // yalnız dokununca zıplar
    E_KUR_ZIPLA: (s) => s.tapped && s.stood && !s.acts.some((a: any) => a.ev === 'jump'), // yerdeyken her dokunuş zıplatır
    E_KUR_KALDI: (s) => s.acts.some((a: any) => a.ev === 'touch' && !s.stars[a.star].gone), // değilen yıldız kaybolur
    E_KUR_BOSPUAN: (s, x) => s.score > x.gone && !s.acts.some((a: any) => a.ev === 'touch'), // puan yıldızsız artmaz
    E_KUR_COKPUAN: (s, x) => s.score > x.gone && s.acts.some((a: any) => a.ev === 'touch'), // yıldız bir puandan fazla vermez
    E_KUR_PUAN: (s, x) => s.score < x.gone, // her yıldız puan verir
    E_KUR_ERKEN: (s, x) => !s.scene.open && s.door.open && x.gone < s.stars.length, // kapı yıldızlar bitmeden açılmaz
    E_KUR_KAPI: (s, x) => !s.scene.open && !s.door.open && s.stars.length > 0 && x.gone === s.stars.length, // hepsi alınınca açılır
  };
  const violations = (key: string, prog: any, build: any, plan: any, w: any) => {
    const found = new Set<string>(); let won = false, jumps = 0;
    const end = R.customerPlay(key, prog, (s: any) => {
      const x = { gone: s.stars.filter((y: any) => y.gone).length };
      if (s.acts.some((a: any) => a.ev === 'jump' && a.hat === 'hat_tap')) jumps++;
      for (const [code, rule] of Object.entries(RULES)) if (rule(s, x, w)) found.add(code);
    }, plan, build);
    won = end.end === 'win';
    return { found, won, jumps, all: end.stars.every((y: any) => y.gone) };
  };
  const NORMAL = { hat_tap: [b('jump')], hat_star: [b('score'), b('remove_star')] };
  const shut = (key: string, extra: any = {}) => full(key, { hat_tap: NORMAL.hat_tap, hat_star: [...NORMAL.hat_star, b('if_all', [b('open_door')])], ...extra });
  const scenes = (step: number) => Array.from({ length: 256 }, (_, n) => [0, 1, 2, 3].map((i) => [null, 'crate', 'star', 'high'][(n >> (2 * i)) & 3])).filter((_, n) => n % step === 0);
  const count = (sl: any[], k: string) => sl.filter((x) => x === k).length;
  const applies = (w: any, sl: any[]) => (w.free ? count(sl, 'star') + count(sl, 'high') >= Math.max(w.minStars || 0, 1) && count(sl, 'high') >= (w.minHigh || 0) : count(sl, 'crate') >= w.crates && count(sl, 'star') + count(sl, 'high') >= w.stars + (w.high || 0) && count(sl, 'high') >= (w.high || 0));
  const MUTANTS: Record<string, [any[], any[]]> = {
    'dokununca puan': [[b('jump'), b('score')], [b('remove_star')]],
    'dokununca da puan': [[b('jump'), b('score')], [b('score'), b('remove_star')]],
    'iki kez puan': [[b('jump')], [b('score'), b('score'), b('remove_star')]],
    'yıldız kalkmıyor': [[b('jump')], [b('score')]],
    'puan yok': [[b('jump')], [b('remove_star')]],
    'yıldızda zıplıyor': [[b('jump')], [b('score'), b('remove_star'), b('jump')]],
    'yıldız bitince puan': [[b('jump'), b('if_all', [b('score')])], [b('score'), b('remove_star')]],
    'zıplama koşulda': [[b('if_all', [b('jump')])], [b('score'), b('remove_star')]],
  };
  const BUILD = () => [...ORDER, ...[1, 2, 3, 4, 5, 6, 7, 8].flatMap((n) => [`kur+${n}`, `hal+${n}`])].filter((k: string) => R.T(k).type === 'build');
  it('bozuk programların hepsi her siparişte geri döner; gösterilen oynayışta gerçekten o kural bozulur', () => {
    let refused = 0;
    for (const key of BUILD()) {
      const w = R.T(key).wants;
      for (const sl of scenes(3)) {
        if (!applies(w, sl)) continue;
        for (const goal of w.free ? ['door', 'stars'] : [w.goal]) for (const [name, [tap, star]] of Object.entries(MUTANTS)) {
          if (name === 'zıplama koşulda' && !count(sl, 'crate')) continue;
          const prog = full(key, { hat_tap: tap, hat_star: [...star, ...(w.pling ? [b('sound_pling')] : []), ...(goal === 'stars' ? [b('if_all', [b('open_door')])] : [])] });
          const build = { hero: w.hero || 'turp', goal, slots: sl }, r = R.judgeBuild(key, prog, build);
          expect(r.err, `${key} ${name} ${JSON.stringify(sl)} ${goal}`).not.toBeNull();
          if (r.err in RULES) expect(violations(key, prog, build, r.plan, w).found, `${key} ${name} ${r.err}`).toContain(r.err);
          refused++;
        }
      }
    }
    expect(refused).toBeGreaterThan(2000);
  }, 600000);
  it('kabul edilen oyunda hiçbir dokunuş dizisi kural bozmaz; en az zıplama kaba kuvvetle aynıdır', () => {
    let accepted = 0, checked = 0;
    for (const key of ['kur', 'kur3', 'kur4', 'hal+2', 'hal+3', 'hal+4', 'hal+5', 'hal+6']) {
      const w = R.T(key).wants, goal = w.goal || 'door';
      for (const sl of scenes(1)) {
        if (!applies(w, sl) || (w.minJumps !== undefined && count(sl, 'crate') < 1)) continue;
        const prog = goal === 'stars' ? shut(key) : full(key, NORMAL), build = { hero: w.hero || 'turp', goal, slots: sl };
        const r = R.judgeBuild(key, prog, build);
        if (r.err) continue;
        accepted++;
        if (accepted % 7) continue;
        checked++;
        // dokunmadan, tek dokunuşla ve iki dokunuşla her an; ayrıca art arda çok dokunuş
        const plans: any[] = [{ n: [] }];
        for (let i = 0; i < 170; i++) { plans.push({ n: [i] }); for (let j = i + 1; j < 170; j += 2) plans.push({ n: [i, j] }); }
        for (const every of [1, 3, 9, 20]) plans.push({ every });
        let least = 99, withAll = 99;
        for (const plan of plans) {
          const v = violations(key, prog, build, plan, w);
          expect([...v.found], `${key} ${JSON.stringify(sl)} ${JSON.stringify(plan)}`).toEqual([]);
          if (v.won && plan.n) { least = Math.min(least, plan.n.length); if (v.all) withAll = Math.min(withAll, plan.n.length); }
        }
        if (w.minJumps !== undefined) expect(least, `${key} ${JSON.stringify(sl)} en az`).toBeGreaterThanOrEqual(w.minJumps);
        if (w.maxJumps !== undefined) expect(withAll, `${key} ${JSON.stringify(sl)} en çok`).toBeLessThanOrEqual(w.maxJumps);
      }
    }
    console.log(`kaba kuvvet: ${accepted} kabul, ${checked} sahne denetlendi`);
    expect(checked).toBeGreaterThan(5);
  }, 900000);
  it('incelemecinin yolları: dokununca puan ve “en az üç” diyene iki zıplamalık oyun geri döner', () => {
    const score = { hat_tap: [b('jump'), b('score')], hat_star: [b('remove_star')] };
    expect(R.judgeBuild('kur', full('kur', score), { hero: 'turp', goal: 'door', slots: ['star', 'crate', null, null] }).err).toBe('E_KUR_BOSPUAN');
    const r = R.judgeBuild('kur3', full('kur3', NORMAL), { hero: 'turp', goal: 'door', slots: ['high', 'crate', 'crate', null] });
    expect(r.err).toBe('E_KUR_KOLAY'); expect(r.n).toBeLessThan(3);
  });
});

describe('yardım, hata ve ustalık', () => {
  it('önce hata kendi oynayışında yakalanır, onarım kendin denenmeden teslim edilmez', () => {
    const S = L(0);
    expect(ids(S)).not.toContain('add-jump');
    run(S); act(S, 'sel-hat_tap'); act(S, 'add-jump');
    expect(ids(S)).not.toContain('teslim');
    run(S); expect(ids(S)).toContain('teslim');
    act(S, 'add-sound_boing'); expect(ids(S), 'değişince yeniden denenir').not.toContain('teslim');
  });
  it('baştan oynayınca hata yeniden yakalanır', () => {
    const S = fresh(); for (let i = 0; i < 600 && !S.done; i++) act(S, R.nextGood(S));
    const T = JSON.parse(JSON.stringify(S)); R.restart(T);
    expect([T.done, R.keyOf(T), T.found]).toEqual([false, 'zipla', false]);
    expect(ids(T)).not.toContain('add-jump');
  });
  it('yardımla çözülen becerinin hemen ardından tek başına çözülecek benzeri gelir', () => {
    const S = L(4); run(S);
    for (const [n, id] of ['add-jump', 'add-jump'].entries()) { act(S, id); run(S); expect(act(S, 'teslim')[0].payload.correct).toBe(false); expect(S.help).toBe(n === 1); }
    for (let i = 0; i < 30 && S.stage === 'work'; i++) act(S, R.nextGood(S));
    expect(S.queue).toEqual(['uzay', 'uzay2', 'kapi', 'kapi2']); // planlı benzeri zaten sırada
    act(S, 'next'); run(S); act(S, 'hint'); solve(S); run(S); act(S, 'teslim');
    expect(S.queue).toEqual(['uzay', 'uzay2', 'uzay+1', 'kapi', 'kapi2']);
    act(S, 'next'); expect([R.keyOf(S), S.help, S.hint]).toEqual(['uzay+1', false, 0]);
    expect(R.T('uzay+1').scene.crates).not.toEqual(R.TASKS.uzay.scene.crates);
  });
  it('ipucuyla çözülen bağımsız sayılmaz; bağımsız bölümde tek ipucu', () => {
    const S = L(4); run(S); act(S, 'hint'); expect(ids(S)).not.toContain('hint');
    solve(S); run(S); expect(act(S, 'teslim')[0].payload.hintLevel).toBe(1);
    expect(S.tally.independent).toBe(0);
  });
  it('yardım ve ipucu cümleleri hazır cevabı söylemez', () => {
    const blocks = R.KINDS.filter((k: string) => k !== 'repeat').map((k: string) => tr[`block.${k}`]).concat(R.HATS.map((h: string) => tr[`block.${h}`].replace(/^\S+ /, '')));
    for (const [k, v] of Object.entries(tr as Record<string, string>)) if (/^(help|hint|coach)\./.test(k)) for (const name of blocks) expect(v.toLocaleLowerCase('tr'), `${k}: ${name}`).not.toMatch(new RegExp(`${name.toLocaleLowerCase('tr')}(?![a-zçğıöşü])`));
  });
  it('her hata kodunun açıklaması, manifestte seviyesi ve her görevin metni var', () => {
    const codes = Object.keys(R.ERROR_TO_LEVEL);
    for (const c of codes) expect(tr[`err.${c}`], c).toBeTruthy();
    expect(manifest.errorToLevel).toEqual(R.ERROR_TO_LEVEL);
    expect([...new Set(manifest.levels.flatMap((l: any) => l.errorCodes))].sort()).toEqual(codes.sort());
    for (const k of ORDER) { const t = R.T(k); for (const p of [...(t.type === 'review' ? [] : [`task.${k}.ask`]), ...(t.type === 'train' ? [] : [`ok.${k}`]), `hint.${t.skill}.1`, `hint.${t.skill}.2`, `help.${t.skill}`]) expect(tr[p], p).toBeTruthy(); }
    for (const k of [...R.KINDS, ...R.HATS]) expect(tr[`block.${k}`], k).toBeTruthy();
  });
  it('kullanılan görseller yerinde; Blockly lisansı ve kaynak notu oyunun içinde', () => {
    for (const n of ['bg-rifki', 'bg-nevin', 'bg-pitir', 'studio', 'run1', 'run2', 'jump', 'fall', 'f1', 'f2', 'f3', 'f4', 'sock', 'sockjump', 'star', 'door', 'dooropen', 'plank', 'rifki', 'nevin', 'pitir', 'rifki-no', 'nevin-no', 'pitir-no'])
      expect(existsSync(join(dir, 'game/assets', `${n}.webp`)), n).toBe(true);
    expect(readFileSync(join(dir, 'game/vendor/LICENSE-Apache-2.0.txt'), 'utf8')).toMatch(/Apache License/);
    expect(readFileSync(join(dir, 'game/vendor/NOTICE.txt'), 'utf8')).toMatch(/5d2ff6f39207f7ed31e3d11ba1de277c85efe4c2/);
  });
});

// ------------------------------------------------------------ tahmin botları
describe('tahmin', () => {
  /** Rastgele program: her başlığa rastgele bloklar, toplam en çok 4. */
  const randomProg = (key: string, rand: () => number) => {
    const t = R.T(key); const prog: any = Object.fromEntries(t.hats.map((h: string) => [h, []]));
    const pick = (a: any[]) => a[Math.floor(rand() * a.length)];
    const n = 1 + Math.floor(rand() * 4); const lists: any[][] = t.hats.map((h: string) => prog[h]);
    for (let i = 0; i < n; i++) { const k = pick(t.palette); const node = R.BOXES.includes(k) ? b(k, [], k === 'repeat' ? pick(R.TIMES) : undefined) : b(k); pick(lists).push(node); if (node.body) lists.push(node.body); }
    return prog;
  };
  it('rastgele blok dizmek bir görevi ender geçer', () => {
    const rates: Record<string, number> = {};
    for (const key of ORDER.filter((k: string) => R.T(k).type === 'code')) {
      const t = tools(7); let ok = 0; const N = 1000;
      for (let i = 0; i < N; i++) if (!R.judgeCode(key, randomProg(key, t.rand)).err) ok++;
      rates[key] = +(ok / N).toFixed(3);
    }
    let trim = 0, n = 0; for (let a = 0; a < 10; a++) for (let z = a + 1; z <= 10; z++) if (a || z !== 10) { n++; if (!R.judgeTrim(a, z)) trim++; }
    rates.ses = +(trim / n).toFixed(3);
    // kendi oyunu: rastgele seçim ve rastgele bloklar
    for (const key of ['kur', 'kur2', 'kur3']) {
      const t = tools(9); let good = 0; const N = 1000, pick = (a: any[]) => a[Math.floor(t.rand() * a.length)];
      for (let i = 0; i < N; i++) if (!R.judgeBuild(key, randomProg(key, t.rand), { hero: pick(['turp', 'sock']), goal: pick(['door', 'stars']), slots: [0, 1, 2, 3].map(() => pick(['crate', 'star', 'high', null])) }).err) good++;
      rates[key] = +(good / N).toFixed(3);
    }
    console.log('rastgele teslimin geçme oranı', rates);
    console.log('altı teslim içinde geçme', Object.fromEntries(Object.entries(rates).map(([k, v]) => [k, +(1 - (1 - v) ** 6).toFixed(3)])));
    for (const [k, v] of Object.entries(rates)) expect(v, k).toBeLessThan(0.3);
  }, 300000);
  it('rastgele dokunan bot bölümleri bitiremez', () => {
    let mastered = 0, finished = 0; const N = 200;
    for (let g = 0; g < N; g++) {
      const t = tools(g + 1), S = L(2);
      for (let i = 0; i < 400 && S.stage !== 'end'; i++) { const a = R.actions(S).filter((x: any) => !x.idle); if (!a.length) break; R.apply(S, t.pick(a)); S.events = []; }
      if (S.stage === 'end') finished++;
      if (S.mastered['G06-07-12-L03'] && S.tally.independent === S.tally.total) mastered++;
    }
    console.log(`rastgele bot: ${N} denemede ${finished} bitirme, ${mastered} ustalık`);
    expect(mastered / N).toBeLessThan(0.05);
  }, 30000);
});

// ------------------------------------------------------------ kaba kuvvet: bağımsız hakem
// Hakem, rules.js'in istenen program listesine bakmaz; yalnız ekranda olanı (olaylar ve durum) izler
// ve müşterinin cümlesini kendi başına sınar.
const HATS_OF = (key: string): string[] => R.T(key).hats;
function* lists(key: string, budget: number): Generator<[any[], number]> {
  yield [[], 0];
  if (budget <= 0) return;
  for (const k of R.T(key).palette) {
    const box = R.BOXES.includes(k), times = k === 'repeat' ? R.TIMES : [undefined];
    for (const n of times) for (const [body, used] of box ? lists(key, budget - 1) : [[[], 0] as [any[], number]]) {
      const node = box ? b(k, body, n) : b(k);
      for (const [rest, more] of lists(key, budget - 1 - used)) yield [[node, ...rest], 1 + used + more];
    }
  }
}
function* programs(key: string, budget: number, hats = HATS_OF(key)): Generator<any> {
  if (!hats.length) { yield {}; return; }
  for (const [list, used] of lists(key, budget)) for (const rest of programs(key, budget - used, hats.slice(1))) yield { [hats[0]!]: list, ...rest };
}
const rnd = tools(11);
const PLANS: any[] = [{}, { every: 1 }, { every: 13 }, ...Array.from({ length: 4 }, () => ({ n: Array.from({ length: 14 }, () => 1 + Math.floor(rnd.rand() * 180)) }))];
/** Tek oynayış müşterinin dileğine uyuyor mu. good: doğru oynayış (bölümün sonuna varılmalı). */
function obeys(key: string, prog: any, plan: any, good: boolean): boolean {
  const task = R.T(key), scene = task.scene, skill = task.skill, sim = R.makeSim(key, prog), tap = R.tapper(plan);
  let ok = true, gone = 0, dir = 1, flips = 0, full3 = 0, squashed = 0, pushed = 0;
  while (ok && !sim.end) {
    const stood = !!sim.hero?.ground, t = tap(sim), first = sim.n === 0;
    R.stepSim(sim, t);
    const ev: string[] = sim.events, jumps = ev.filter((e) => e === 'jump' || e === 'sockjump').length;
    const sounds = ev.filter((e) => e.startsWith('sound_')), h = sim.hero;
    const now = sim.stars.filter((s: any) => s.gone).length, took = now - gone; gone = now;
    if (h && h.dir < 0) ok = false;
    if (h && sim.stars.some((s: any) => !s.gone && Math.abs(s.x - h.x) < 34 && Math.abs(s.y - (h.y - 33)) < 52)) ok = false; // değilen yıldız kaybolur
    if (sim.stars.length && sim.score !== gone) ok = false; // puan = alınan yıldız
    if (skill === 'ezme') {
      ok &&= (!jumps || !!t || ev.includes('stomp') || ev.includes('push')) && (!sounds.length || ev.includes(task.deco === 'hat_bump' ? 'bump' : 'stomp')) && (!ev.includes('push') || sim.hero!.vy >= 0); // kendiliğinden zıplamaz, ses çıkarmaz
      for (const [touch, did] of [['stomp', 'squash'], ['bump', 'push']] as const) ok &&= ev.includes(touch) === ev.includes(did);
      squashed += ev.filter((e) => e === 'squash').length; pushed += ev.filter((e) => e === 'push').length;
    }
    if (skill === 'zipla') ok &&= (t ? (!stood || jumps > 0) && (stood || jumps > 0) : !jumps && !sounds.length);
    if (skill === 'uzay') ok &&= t && stood ? jumps > 0 : !jumps;
    if (key === 'yildiz') ok &&= (t ? jumps > 0 : !jumps) && (!sounds.length || took > 0);
    if (key === 'koro') ok &&= !jumps && sounds.length === took && sounds.every((s) => s === 'sound_pling');
    if (skill === 'ilkyildiz') ok &&= !jumps && sounds.join() === (took && gone === task.plingAt ? 'sound_pling' : '');
    if (skill === 'kopru') ok &&= !jumps && sim.planks === scene.gap.w / 60 && (!sounds.length || first);
    if (skill === 'corap') {
      const k = sim.sock, turned = k.dir !== dir; dir = k.dir;
      const atWall = k.x > scene.sock.max - 15 || k.x < scene.sock.min + 15;
      if (turned) flips++;
      ok &&= !jumps && !k.out && (!turned || first || atWall) && (!sounds.length || (turned && !first));
    }
    if (skill === 'kapi') {
      const at = task.doorAt;
      if (sim.score >= at) full3++;
      ok &&= !sounds.length && (!sim.door.open || sim.score >= at) && (sim.door.openedAt === null || sim.door.openedAt === at) && !(full3 > 1 && !sim.door.open) && sim.score <= 3;
    }
  }
  if (!ok) return false;
  if (skill === 'corap') return flips >= 2 && flips <= 10;
  return !good || sim.end === 'win';
}
const wishful = (key: string, prog: any) => obeys(key, prog, R.T(key).plans[0], true) && R.T(key).plans.concat(PLANS).every((p: any) => obeys(key, prog, p, false));

/** Gösterilen oynayışta hata cümlesinin gerçekten olup olmadığı (yalnız ekrandan). */
function claims(key: string, prog: any, plan: number) {
  const task = R.T(key), sim = R.makeSim(key, prog), tap = R.tapper(task.plans[plan]);
  const c = { autoJump: 0, startJump: false, noJump: false, airJump: false, left: false, noise: false, autoPlank: false, tapPlank: false, jump: false, boing: false, flips: 0, plingAt: [] as number[], plingNoStar: false, sim, sideSquash: false, topPush: false, stomps: 0, bumps: 0, squash: 0, push: 0 };
  let dir = 1;
  while (!sim.end) {
    const stood = !!sim.hero?.ground, t = tap(sim), start = sim.n === 0;
    const before = { planks: sim.planks, n: sim.touched.length };
    R.stepSim(sim, t);
    const ev: string[] = sim.events, jumped = ev.includes('jump') || ev.includes('sockjump'), sounds = ev.filter((e) => e.startsWith('sound_'));
    if (jumped) c.jump = true;
    if (jumped && !t) c.autoJump++;
    if (jumped && start) c.startJump = true;
    if (t && stood && !jumped) c.noJump = true;
    if (t && !stood && jumped) c.airJump = true;
    if (sim.hero?.dir < 0) c.left = true;
    if (sounds.length) c.noise = true;
    if (sim.planks > before.planks && !start) { c.autoPlank = true; if (t) c.tapPlank = true; }
    for (const e of sounds) { if (e === 'sound_boing') c.boing = true; if (e === 'sound_pling') { const star = sim.touched[before.n] ?? -1; if (star < 0) c.plingNoStar = true; c.plingAt.push(star); } }
    if (sim.sock && sim.sock.dir !== dir) { dir = sim.sock.dir; c.flips++; }
    for (const [w, k] of [['stomp', 'stomps'], ['bump', 'bumps'], ['squash', 'squash'], ['push', 'push']] as const) if (ev.includes(w)) c[k]++;
    if (ev.includes('squash') && ev.includes('bump')) c.sideSquash = true;
    if (ev.includes('push') && ev.includes('stomp')) c.topPush = true;
  }
  return c;
}
type C = ReturnType<typeof claims>;
const need = (key: string) => R.T(key).scene.gap.w / 60;
const stays = (c: C) => c.sim.touched.some((i: number) => !c.sim.stars[i].gone);
const SAYS: Record<string, (c: C, key: string, prog: any) => boolean> = {
  E_BOS: (_c, _k, prog) => Object.values(prog).every((l: any) => !l.length),
  E_DONDU: (c) => c.left, E_HEP: (c, key) => (R.T(key).skill === 'ezme' ? c.squash + c.push > 0 || c.autoJump > 1 : R.T(key).scene.gap ? c.autoPlank : c.autoJump > 1), E_TEPKISIZ: (c) => c.noJump, E_UZAY: (c) => c.airJump,
  E_OLAY: (c, key) => (['zipla', 'uzay'].includes(R.T(key).skill) ? c.startJump : R.T(key).scene.gap ? c.tapPlank : c.sim.score > 0),
  E_GURULTU: (c) => c.noise, E_FAZLA: (c) => c.jump, E_SAYAC: (c) => stays(c) && c.sim.score > c.sim.touched.length, E_FAZLAPUAN: (c) => c.sim.score > c.sim.touched.length, E_PUANSIZ: (c) => c.sim.score < c.sim.touched.length, E_KAYBOLMADI: stays,
  E_DONMUYOR: (c) => c.sim.sock.out, E_TITRE: (c) => c.flips > 6, E_TAHTASIZ: (c) => c.sim.planks === 0, E_KISA: (c, key) => c.sim.planks < need(key) && c.sim.end === 'fell', E_YARIM: (c, key) => c.sim.planks < need(key) && c.sim.end !== 'fell', E_UZUN: (c, key) => c.sim.planks > need(key),
  E_ERKEN: (c, key) => c.sim.door.openedAt < R.T(key).doorAt, E_GEC: (c, key) => c.sim.door.openedAt > R.T(key).doorAt, E_KAPALI: (c) => !c.sim.door.open, E_SESSIZ: (c) => c.plingAt.length === 0, E_KORO: (c) => c.plingNoStar, E_COKSES: (c) => c.plingAt.length > 1,
  E_YANLISYILDIZ: (c, key) => c.plingAt.length === 1 && c.plingAt[0] !== c.sim.touched[R.T(key).plingAt - 1], E_YANLISSES: (c) => c.boing, E_EKSIKSES: (c) => c.sim.touched.some((i: number) => !c.plingAt.includes(i)),
  E_YANDAN_EZDI: (c) => c.sideSquash, E_USTTEN_ITTI: (c) => c.topPush, E_EZILMEDI: (c) => c.stomps > 0 && !c.squash, E_ICINDEN: (c) => c.bumps > 0 && !c.push, E_FARKLI: () => true,
};

describe('kaba kuvvet: bütün küçük programlar', () => {
  const KEYS = [...Object.keys(R.TASKS).filter((k) => R.TASKS[k].type === 'code' && !R.TASKS[k].events), 'kopru+1', 'kapi+2', 'ilkyildiz+2'];
  // Köprü görevlerinde seçenek çok: 3 blok; ötekilerde 4 blok.
  const size = (key: string) => (R.T(key).scene.gap ? 3 : R.T(key).skill === 'ezme' ? 5 : 4);
  it.each(KEYS)('%s: kabul edilen her program dileği yerine getirir, her doğru program kabul edilir, her hata cümlesi doğru', (key) => {
    let accepted = 0, total = 0; const wrong: string[] = [], seenCode: Record<string, number> = {};
    for (const prog of programs(key, size(key))) {
      total++;
      const r = R.judgeCode(key, prog), err = r.err, wish = wishful(key, prog);
      if (!err) accepted++;
      if (!err !== wish && wrong.length < 5) wrong.push(`yargı ${err} dilek ${wish} ${JSON.stringify(prog)}`);
      // her kodun ilk 150 örneğinde cümle denetlenir
      if (err && (seenCode[err] = (seenCode[err] || 0) + 1) <= 150 && !SAYS[err]!(claims(key, prog, r.plan), key, prog) && wrong.length < 5) wrong.push(`cümle tutmuyor ${err} ${JSON.stringify(prog)}`);
    }
    expect(wrong).toEqual([]);
    console.log(key, `≤${size(key)} blok: ${total} program, ${accepted} doğru`);
  }, 120000);
});

// ---------------------------------------------------------------- yeni üç iş türü: bağımsız kaba kuvvet ve bozulmuş yargılar
const li = (no: string) => R.LEVELS.findIndex((l: any) => l.id.endsWith(no));
/** Bir oyunun her adımda görülen/duyulan davranışı (kural dosyasındaki karşılaştırmayı kullanmaz). */
const behave = (key: string, prog: any, taps: number[]) => {
  const sim = R.makeSim(key, prog), out: string[] = [];
  while (!sim.end) { R.stepSim(sim, taps.includes(sim.n)); out.push(`${Math.round(sim.hero.x)},${Math.round(sim.hero.y)},${sim.score},${sim.stars.map((x: any) => +x.gone).join('')},${sim.acts.filter((a: any) => a.ev !== 'touch').map((a: any) => a.ev).sort().join('+')}`); }
  return out.join(';');
};
/** n adet bloğu verilen yuvalara dağıtmanın bütün yolları (yuva içinde sıra önemsiz). */
function* multisets(slots: number, cap: number, at = 0): Generator<number[]> {
  if (at === slots) { yield []; return; }
  for (let n = 0; n <= cap; n++) for (const rest of multisets(slots, cap - n, at + 1)) yield [n, ...rest];
}
describe('kendi bloğun', () => {
  const PLANS = [[30, 55], [3, 9], []];
  it('blok hakkı içindeki her program tek tek oynatılır: yargı yalnız isteneni yapanları kabul eder, hepsi tarifi kullanır', () => {
    for (const key of ['dans1', 'dans3', 'dans4', 'dans5', 'dans6']) {
      const t = R.T(key), hats: string[] = t.hats;
      const slots = hats.flatMap((h) => t.palette.filter((k: string) => !(h === 'hat_fn' && k === 'call')).map((k: string) => [h, k]));
      const want = Object.fromEntries(hats.map((h) => [h, (t.want[h] || []).map((k: string) => b(k))]));
      const ref = PLANS.map((p) => behave(key, want, p));
      let good = 0, withoutFn = 0, all = 0; const wrong: string[] = [];
      for (const counts of multisets(slots.length, t.cap)) {
        const prog: any = Object.fromEntries(hats.map((h) => [h, []]));
        counts.forEach((n, i) => { for (let j = 0; j < n; j++) prog[slots[i][0]].push(b(slots[i][1])); });
        const real = PLANS.every((p, i) => behave(key, prog, p) === ref[i]);
        all++;
        if (real) { good++; if (!prog.hat_fn.length) withoutFn++; }
        if (real !== (R.judgeDance(key, prog).err === null)) wrong.push(JSON.stringify(prog));
      }
      expect(wrong.slice(0, 3), key).toEqual([]);
      // dans5: ortak tarif yer harcar, yalnız doğrudan yazan geçer; ötekilerde tarif şart
      expect(good, key).toBeGreaterThan(0); expect(withoutFn, `${key}: tarif şartı`).toBe(key === 'dans5' ? good : 0);
      expect(good / all, key).toBeLessThan(0.01);
    }
  }, 600000);
  it('boş, eksik ve fazla dans ayrı ayrı söylenir; tarifin içinden tarif çağrılamaz', () => {
    const S = fresh(); R.jumpTo(S, li('L09'));
    expect(ids(S)).not.toContain('teslim'); run(S);
    act(S, 'add-jump'); expect(S.prog.hat_fn).toHaveLength(1);
    expect(ids(S)).not.toContain('add-call');
    const code = (p: any) => R.judgeDance('dans1', full('dans1', p)).err;
    const two = [b('jump'), b('sound_pling')];
    expect([code({}), code({ hat_fn: [b('jump')], hat_start: [b('call')], hat_tap: [b('call')], hat_flag: [b('call')] }), code({ hat_fn: two, hat_start: [b('call'), b('call')], hat_tap: [b('call')], hat_flag: [b('call')] })]).toEqual(['E_DANS_SESSIZ', 'E_DANS_EKSIK', 'E_DANS_FAZLA']);
  });
});
describe('Robi’nin önerisi', () => {
  const KEYS = ['oneri1', 'oneri2', 'oneri3', 'oneri4', ...[1, 2, 3, 4, 5, 6].map((n) => `oneri+${n}`)];
  type Row = { hat: string; k: string; cond: string | null };
  const HATS3 = ['hat_start', 'hat_tap', 'hat_star'], CONDS4 = [null, 'if_ground', 'if_air', 'if_score3'];
  // testin kendi yorumlayıcısı: bir olay, yerde/havada ve eldeki puanla ne yapar
  const does = (rows: Row[]) => HATS3.map((h) => [true, false].map((g) => [0, 1, 2, 3].map((n0) => {
    let n = n0; const out: string[] = [];
    for (const r of rows.filter((x) => x.hat === h)) {
      if ((r.cond === 'if_ground' && !g) || (r.cond === 'if_air' && g) || (r.cond === 'if_score3' && n !== 3)) continue;
      if (r.k === 'score') n++;
      out.push(r.k === 'score' ? `score${n - n0}` : r.k);
    }
    return [...new Set(out)].sort().join('+');
  }).join('|')).join('/')).join(' ; ');
  /** Bir satırın alabileceği bütün haller: silinmiş ya da 3 olay × 4 koşul. */
  function* edits(lines: Row[], i = 0, acc: Row[] = []): Generator<Row[]> {
    if (i === lines.length) { yield acc; return; }
    yield* edits(lines, i + 1, acc);
    for (const hat of HATS3) for (const cond of CONDS4) yield* edits(lines, i + 1, [...acc, { hat, k: lines[i]!.k, cond }]);
  }
  const perms = (l: Row[]): Row[][] => (l.length < 2 ? [l] : l.flatMap((x, i) => perms([...l.slice(0, i), ...l.slice(i + 1)]).map((p) => [x, ...p])));
  it('bütün düzeltmeler ve sıralar: yargı bağımsız yorumlayıcıyla aynı', () => {
    for (const key of ['oneri1', 'oneri2', 'oneri+2']) {
      const t = R.T(key), ref = does(t.want); let good = 0, total = 0; const wrong: string[] = [];
      const check = (rows: Row[]) => {
        total++; const real = does(rows) === ref && !rows.some((r) => r.k.startsWith('ask_'));
        if (real) good++;
        if (real !== (R.judgeReview(key, rows).err === null)) wrong.push(JSON.stringify(rows));
      };
      for (const e of edits(t.lines)) check(e);
      for (const p of perms(t.want as Row[])) check(p);
      for (const p of perms(t.lines as Row[])) check(p);
      expect(wrong.slice(0, 3), key).toEqual([]);
      expect(good, key).toBeGreaterThan(0); expect(good / total, key).toBeLessThan(0.02);
    }
  }, 600000);
  it('her iş: Robi’nin hali yanlış, yol doğruya götürür, teslimde oyun yargıyla aynı satırlardan kurulur', () => {
    for (const key of KEYS) {
      const t = R.T(key);
      expect(R.judgeReview(key, t.lines).err, key).not.toBeNull();
      expect(R.judgeReview(key, t.want).err, key).toBeNull();
      expect(does(t.lines), key).not.toBe(does(t.want));
      // alınan yıldız kalkmazsa puan her karede yeniden artar: her istek kaldırmayı da söyler
      for (const k of ['score', 'remove_star']) expect((t.want as Row[]).some((r) => r.k === k), `${key} ${k}`).toBe(true);
    }
  });
  it('yanlış yerindeki satırlar doğru görünse de yalnız oynayınca ayrışır: sıra oyunun davranışını değiştirir', () => {
    const t = R.T('oneri1'), sorted = (rows: Row[]) => rows.map((r) => `${r.hat}:${r.k}:${r.cond}`).sort();
    expect(sorted(t.lines)).toEqual(sorted(t.want));
    const tap = [47, 101]; // iki kutuyu aşan dokunuşlar
    expect(behave('oneri1', R.assemble('oneri1', t.lines), tap)).not.toBe(behave('oneri1', R.assemble('oneri1', t.want), tap));
  });
  it('her müşteri cümlesi yargının baktığı isteğin tamamını söyler', () => {
    const tr = JSON.parse(readFileSync(join(dir, 'game/i18n/tr.json'), 'utf8'));
    const src = readFileSync(join(dir, 'game/main.js'), 'utf8');
    const order: string[] = JSON.parse(src.match(/const WISHES = (\[[^\]]*\])/)![1]!.replace(/'/g, '"'));
    // cümle → kural: testin kendi tablosu
    const MEANS: [RegExp, string][] = [[/başlayınca boing/, 'start_sound_boing'], [/yalnız yerdeyken zıplasın/, 'tap_jump_ground'], [/puan 1 artsın/, 'star_score'], [/yıldız kaybolsun/, 'star_remove_star'],
      [/alınınca pling/, 'star_sound_pling'], [/Puan 3 olduğu anda kapı/, 'star_open_door_score3'], [/takma adla/, 'star_save_nick']];
    for (const k of order) { const hits = MEANS.filter(([re]) => re.test(tr[`wish.${k}`])); expect(hits.map((h) => h[1]), k).toEqual([k]); }
    for (const key of [...KEYS, 'oneri+7', 'oneri+12']) {
      const want = (R.T(key).want as Row[]).map((r) => `${r.hat.slice(4)}_${r.k}${r.cond ? `_${r.cond.slice(3)}` : ''}`);
      expect(want.filter((w) => !order.includes(w)), `${key}: cümlesi olmayan istek`).toEqual([]);
    }
    expect(src).toContain('task.want.some((l) => wishKey(l) === w)');
    expect(tr['wish.tail']).toMatch(/Başka hiçbir şey/);
  });
  it('kişisel bilgi isteyen satır kalırsa hata bunu söyler; değiştirmeden teslim edilemez', () => {
    for (const key of KEYS) if (R.T(key).lines.some((l: Row) => l.k.startsWith('ask_'))) expect(R.judgeReview(key, R.T(key).lines).err, key).toBe('E_ONERI_BILGI');
    const S = fresh(); R.jumpTo(S, li('L10')); run(S);
    expect(ids(S)).toContain('satir-0'); expect(ids(S)).not.toContain('teslim');
    act(S, 'satir-1'); act(S, 'yukari'); act(S, 'asagi'); run(S);
    expect(ids(S)).not.toContain('teslim');
  });
  it('bozulmuş yargı yakalanır: sırayı ya da koşulu saymayan yargı yanlış oyunu geçirir', () => {
    const bag = (rows: Row[]) => rows.map((r) => `${r.hat}:${r.k}`).sort().join();
    for (const key of ['oneri1', 'oneri+4']) { const t = R.T(key); expect(bag(t.lines), key).toBe(bag(t.want)); expect(R.judgeReview(key, t.lines).err, key).not.toBeNull(); }
  });
});
describe('tanıyıcı', () => {
  // testin kendi tablosu: biçim, sap, renk (kural dosyasındaki tablo ve sınıflayıcı kullanılmaz)
  const F: Record<string, string> = { elmaK: 'rlk', elmaY: 'rly', elmaS: 'rls', domates: 'rck', topK: 'rnk', armutY: 'ply', armutS: 'pls', topY: 'rny', domatesY: 'rcy', domatesS: 'rcs', armutK: 'plk', topS: 'rns' };
  const SEEN = Object.keys(F).slice(0, 8), UNSEEN = Object.keys(F).slice(8);
  const WANT: Record<string, string[]> = {
    armut: ['armutY', 'armutS', 'armutK'], meyve: ['elmaK', 'elmaY', 'elmaS', 'domates', 'armutY', 'armutS', 'domatesY', 'domatesS', 'armutK'], kirmizi: ['elmaK', 'domates', 'topK', 'armutK'], top: ['topK', 'topY', 'topS'],
  };
  const all = () => { let out: Record<string, string>[] = [{}]; for (const id of SEEN) out = out.flatMap((a) => [a, { ...a, [id]: 'evet' }, { ...a, [id]: 'hayir' }]).filter((a) => Object.keys(a).length <= 4); return out; };
  const takes = (a: Record<string, string>, x: string, width = 3) => {
    const sim = Object.keys(a).map((k) => [a[k], [...F[k]!].slice(0, width).filter((c, i) => c === F[x]![i]).length] as const);
    const max = Math.max(0, ...sim.map((s) => s[1])), near = sim.filter((s) => s[1] === max);
    return near.length > 0 && near.every((s) => s[0] === 'evet');
  };
  const KEYS = ['tani1', 'tani2', 'tani3', 'tani4', ...[1, 2, 3, 4, 5, 6].map((n) => `tani+${n}`)];
  it('bütün albümler; görülen ve ilk kez gelen bütün ürünler: yargı bağımsız hesapla aynı', () => {
    const albums = all(); expect(albums.length).toBe(1697);
    for (const key of KEYS) {
      const t = R.T(key), want = WANT[t.target]!; let good = 0, blind = 0; const wrong: string[] = [];
      for (const a of albums) {
        const real = Object.keys(F).every((x) => takes(a, x) === want.includes(x));
        if (real) good++;
        if (real !== (R.judgeTrain(key, a).err === null)) wrong.push(JSON.stringify(a));
        // bozulmuş makine: yalnız biçime ve sapa bakan (renksiz) sınıflayıcı başka sonuç verir
        if (real !== Object.keys(F).every((x) => takes(a, x, 2) === want.includes(x))) blind++;
      }
      expect(wrong.slice(0, 3), key).toEqual([]);
      expect(good, key).toBeGreaterThan(1); expect(good / albums.length, key).toBeLessThan(0.1); expect(blind, key).toBeGreaterThan(0);
      expect(R.judgeTrain(key, t.start).err, `${key}: hazır albüm zaten doğru`).not.toBeNull();
      expect(R.judgeTrain(key, t.to).err, key).toBeNull();
    }
  }, 600000);
  it('ilk kez gelen ürünler albüme konamaz', () => {
    const S = fresh(); R.jumpTo(S, li('L11')); run(S);
    for (const id of UNSEEN) expect(ids(S)).not.toContain(`ornek-${id}`);
    act(S, 'ornek-elmaY'); act(S, 'ornek-elmaS');
    expect(ids(S)).not.toContain('ornek-domates'); expect(ids(S)).toContain('ornek-elmaK');
  });
  it('övgü yalnız verilen albümün olgularını söyler: tek renkli sepet örneğine “renkler” denmez', () => {
    expect(R.praiseFacts({ elmaY: 'evet', armutY: 'hayir', topY: 'hayir' })).toEqual({ yes: ['elmaY'], no: ['armutY', 'topY'], colours: 1 });
    expect(R.praiseFacts({ armutY: 'evet', elmaK: 'evet' }).colours).toBe(2);
    const tr = JSON.parse(readFileSync(join(dir, 'game/i18n/tr.json'), 'utf8'));
    expect(Object.keys(tr).filter((k) => k.startsWith('ok.tani'))).toEqual([]);
    expect(tr['ui.albumHelp']).toMatch(/dışarıda kalır/);
  });
});
describe('canlı kayıtlar (sürüm 5 ve 6)', () => {
  it('bitirilmiş stüdyo yeni bölümlerle, yarım kalan iş olduğu yerde açılır', () => {
    for (const v of [5, 6]) for (const [no, done] of [['L08', false], ['L04', false], ['L05', true]] as const) {
      const S = fresh(); R.jumpTo(S, li(no));
      const old = { ...JSON.parse(JSON.stringify(S)), v, done };
      R.migrate(old);
      expect([old.v, R.LEVELS[old.li].id.slice(-3), old.done, R.usable(old)]).toEqual([7, done ? 'L09' : no, false, true]);
    }
  });
  it('sürüm 6: damgalı öneri işi baştan yüklenir, dörtlü dans bölümüne yeni işler eklenir', () => {
    const S = fresh(); R.jumpTo(S, li('L10'));
    const o = { ...JSON.parse(JSON.stringify(S)), v: 6, stamps: ['al', null, null] }; delete o.edit;
    R.migrate(o); expect([R.usable(o), o.edit.length > 0, o.stamps]).toEqual([true, true, undefined]);
    R.jumpTo(S, li('L09'));
    const d = { ...JSON.parse(JSON.stringify(S)), v: 6, queue: ['dans1', 'dans2', 'dans3', 'dans4'], ti: 2 };
    R.migrate(d); expect(d.queue).toEqual(['dans1', 'dans2', 'dans3', 'dans4', 'dans5', 'dans6']);
  });
});
