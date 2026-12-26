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
const solve = (S: any) => { for (const id of R.task(S).sol) if (id !== `sel-${S.sel}`) act(S, id); };
const fix = (S: any) => { if (!S.found) run(S); solve(S); run(S); return act(S, 'teslim'); };
const L = (li: number, ti = 0) => { const S = fresh(); R.jumpTo(S, li); for (let i = 0; i < ti; i++) { fix(S); act(S, 'next'); } return S; };
const b = (k: string, body?: any[], n?: number) => ({ k, ...(n ? { n } : {}), ...(body ? { body } : {}) });
const full = (key: string, prog: any) => Object.fromEntries(R.T(key).hats.map((h: string) => [h, prog[h] || []]));
const judge = (key: string, prog: any) => { const t = R.T(key); return R.judgeCode(key, Object.fromEntries(t.hats.map((h: string) => [h, prog[h] || []]))).err; };

const DIFFERENT = ['zipla', 'yildiz', 'corap', 'kopru', 'ilkyildiz', 'ses', 'film', 'uzay', 'kapi', 'kur', 'ezme'];
const ORDER = R.LEVELS.flatMap((l: any) => l.tasks);
describe('akış', () => {
  it('doğru yol yirmi dört işi sırayla bitirir: 11 farklı, 13 tekrar, atlama yok', () => {
    const S = fresh(), events: any[] = [], keys: string[] = [];
    for (let i = 0; i < 600 && !S.done; i++) {
      const id = R.nextGood(S);
      expect(R.tags(S, { id }).every((x: string) => x.endsWith(':follow'))).toBe(true);
      if (id === 'teslim') keys.push(R.keyOf(S));
      events.push(...act(S, id));
    }
    expect(keys).toEqual(ORDER);
    expect([keys.length, new Set(keys.map((k) => R.T(k).skill)).size]).toEqual([24, 11]);
    expect(keys.filter((k) => DIFFERENT.includes(k))).toHaveLength(11);
    // her tekrar kendi becerisinin hemen ardından gelir
    for (const l of R.LEVELS) { const skills = l.tasks.map((k: string) => R.T(k).skill); expect(skills).toEqual([...skills].sort((a, c) => skills.indexOf(a) - skills.indexOf(c))); }
    expect(R.status(S)).toBe('won');
    expect(events.filter((e) => e.type === 'level_completed').map((e) => [e.payload.tasksTotal, e.payload.tasksIndependentCorrect])).toEqual([[10, 10], [4, 4], [4, 4], [3, 3], [3, 3]]);
    expect(R.structureWitness({ seed: 1 }).fill).toBe(true);
  });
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
  it('eski kayıt (sürüm 2) aynı işte açılır; bitmiş stüdyo yeni bölüme geçer', () => {
    const old = (li: number, ti: number, more: any = {}) => ({ li, ti, visit: {}, prog: {}, solved: {}, events: [], mastered: {}, finished: {}, stage: 'work', found: true, tally: { total: 0, correct: 0, independent: 0 }, ...more });
    const a = R.migrate(old(0, 2)); expect([R.keyOf(a), a.queue.length]).toEqual(['corap', 10]);
    expect(R.keyOf(R.migrate(old(1, 1)))).toBe('film');
    expect(R.keyOf(R.migrate(old(2, 1)))).toBe('kapi');
    const d = R.migrate(old(2, 1, { done: true })); expect([d.done, d.li, R.keyOf(d)]).toEqual([false, 3, 'kur']);
    expect(R.actions(d).map((x: any) => x.id)).toContain('hero-turp');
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
    expect(v([null, 'star', null, null])).toBe('E_KUR_ENGEL');
    expect(v(['crate', 'star', null, null], { hat_star: rules.hat_star })).toBe('E_KUR_ZIPLA');
    expect(v(['crate', 'star', null, null], { hat_tap: tap })).toBe('E_KUR_PUAN');
    expect(v(['crate', 'star', null, null], rules, { hero: 'sock' })).toBe('E_KUR_KAHRAMAN');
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
    const S = L(2); run(S);
    for (const [n, id] of ['add-jump', 'add-jump'].entries()) { act(S, id); run(S); expect(act(S, 'teslim')[0].payload.correct).toBe(false); expect(S.help).toBe(n === 1); }
    for (let i = 0; i < 30 && S.stage === 'work'; i++) act(S, R.nextGood(S));
    expect(S.queue).toEqual(['uzay', 'uzay2', 'kapi', 'kapi2']); // planlı benzeri zaten sırada
    act(S, 'next'); run(S); act(S, 'hint'); solve(S); run(S); act(S, 'teslim');
    expect(S.queue).toEqual(['uzay', 'uzay2', 'uzay+1', 'kapi', 'kapi2']);
    act(S, 'next'); expect([R.keyOf(S), S.help, S.hint]).toEqual(['uzay+1', false, 0]);
    expect(R.T('uzay+1').scene.crates).not.toEqual(R.TASKS.uzay.scene.crates);
  });
  it('ipucuyla çözülen bağımsız sayılmaz; bağımsız bölümde tek ipucu', () => {
    const S = L(2); run(S); act(S, 'hint'); expect(ids(S)).not.toContain('hint');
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
    for (const k of ORDER) { const t = R.T(k); for (const p of [`task.${k}.ask`, `ok.${k}`, `hint.${t.skill}.1`, `hint.${t.skill}.2`, `help.${t.skill}`]) expect(tr[p], p).toBeTruthy(); }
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
  const KEYS = [...Object.keys(R.TASKS).filter((k) => R.TASKS[k].type === 'code'), 'kopru+1', 'kapi+2', 'ilkyildiz+2'];
  // Köprü görevlerinde seçenek çok: 3 blok; ötekilerde 4 blok.
  const size = (key: string) => (R.T(key).scene.gap ? 3 : 4);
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
