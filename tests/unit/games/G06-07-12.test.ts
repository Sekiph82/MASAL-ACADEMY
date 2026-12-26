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
const run = (S: any) => { act(S, 'play'); act(S, 'seen'); };
/** Hatayı yakala, çözümü uygula, kendin dene, teslim et. */
const fix = (S: any) => { run(S); for (const id of R.SOLUTION[R.keyOf(S)]) act(S, id); run(S); return act(S, 'teslim'); };
const L = (li: number, ti = 0, visit = 0) => { const S = fresh(); S.visit[li] = visit; R.jumpTo(S, li); for (let i = 0; i < ti; i++) { fix(S); act(S, 'next'); } return S; };
const b = (k: string, body?: any[], n?: number) => ({ k, ...(n ? { n } : {}), ...(body ? { body } : {}) });
const judge = (key: string, prog: any) => { const t = R.TASKS[key]; return R.judgeCode(key, Object.fromEntries(t.hats.map((h: string) => [h, prog[h] || []]))).err; };

describe('akış', () => {
  it('doğru yol dokuz görevi bitirir ve bağımsız bölümde ustalık verir', () => {
    const S = fresh(), events: any[] = [], keys: string[] = [];
    for (let i = 0; i < 200 && !S.done; i++) {
      const id = R.nextGood(S);
      expect(R.tags(S, { id }).every((x: string) => x.endsWith(':follow'))).toBe(true);
      if (id === 'teslim') keys.push(R.keyOf(S));
      events.push(...act(S, id));
    }
    expect(keys).toEqual(['zipla', 'yildiz', 'corap', 'kopru', 'ilkyildiz', 'ses', 'film', 'uzay', 'kapi']);
    expect(R.status(S)).toBe('won');
    expect(events.filter((e) => e.type === 'level_completed').map((e) => [e.payload.tasksTotal, e.payload.tasksIndependentCorrect])).toEqual([[5, 5], [2, 2], [2, 2]]);
    expect(S.mastered['G06-07-12-L03']).toBe(true);
    expect(R.structureWitness({ seed: 1 }).fill).toBe(true);
  });
  it('her çözüm kendi görevinde geçer (yedek görevler dahil)', () => {
    for (const [li, ti, visit] of [[2, 0, 1], [2, 1, 1]]) {
      const S = L(li, ti, visit);
      expect(fix(S)[0].payload.correct).toBe(true);
    }
  });
  it('kayıt geri yüklenince aynı durum', () => {
    const S = L(0, 1); run(S); act(S, 'add-score');
    const T = JSON.parse(JSON.stringify(S));
    expect(R.actions(T)).toEqual(R.actions(S));
  });
});

describe('davranış: bloklar oyunda ne yapıyorsa o', () => {
  const tap = [b('jump')], rep = (n: number) => [b('repeat', [b('plank')], n)];
  it('müşteri gerekmediğinde de dokunur: dokunuşta kalan fazlalık kabul edilmez', () => {
    expect(judge('kopru', { hat_start: rep(4), hat_tap: [b('plank')] })).toBe('E_OLAY');
    expect(judge('gecKopru', { hat_start: rep(3), hat_tap: rep(2) })).toBe('E_OLAY');
    expect(judge('koro', { hat_tap: [b('score')], hat_star: [b('score'), b('remove_star'), b('sound_pling')] })).toBe('E_OLAY');
  });
  it('doğru yazımların hepsi kabul edilir', () => {
    expect(judge('zipla', { hat_tap: [b('jump'), b('sound_boing')] })).toBeNull();
    for (const star of [[b('score'), b('remove_star')], [b('remove_star'), b('score')]]) expect(judge('yildiz', { hat_tap: tap, hat_star: star })).toBeNull();
    expect(judge('corap', { hat_start: [b('turn')], hat_wall: [b('turn')] })).toBeNull();
    expect(judge('kopru', { hat_start: [b('plank'), b('plank'), b('repeat', [b('plank')], 2)] })).toBeNull();
    expect(judge('kapi', { hat_star: [b('score'), b('remove_star')], hat_always: [b('if_score3', [b('open_door')])] })).toBeNull();
  });
  it('hata metni koşul yokken koşuldan söz etmez', () => {
    expect(judge('uzay', {})).toBe('E_BOS');
    expect(judge('uzay', { hat_start: [b('if_ground', tap)] })).toBe('E_OLAY');
    expect(judge('uzay', { hat_tap: tap })).toBe('E_UZAY');
    for (const [k, v] of Object.entries(tr as Record<string, string>)) if (k.startsWith('err.') && !/^err\.E_(ERKEN)/.test(k)) expect(v, k).not.toMatch(/Koşul/);
  });
  it('koşulla ilk buluşma: pling yalnız ilk yıldızda', () => {
    expect(judge('ilkyildiz', { hat_star: [b('score'), b('remove_star'), b('if_score1', [b('sound_pling')])] })).toBeNull();
    expect(judge('ilkyildiz', R.TASKS.ilkyildiz.start)).toBe('E_COKSES');
    expect(judge('ilkyildiz', { hat_star: [b('if_score1', [b('sound_pling')]), b('score'), b('remove_star')] })).toBe('E_YANLISYILDIZ');
  });
  it('ses makası ve film şeridi', () => {
    expect(R.judgeTrim(3, 6)).toBeNull(); expect(R.judgeTrim(3, 7)).toBeNull();
    expect(R.judgeTrim(0, 10)).toBe('E_SES_GEC'); expect(R.judgeTrim(4, 6)).toBe('E_SES_KESIK'); expect(R.judgeTrim(3, 5)).toBe('E_SES_KESIK'); expect(R.judgeTrim(3, 8)).toBe('E_SES_FAZLA');
    const c = R.TASKS.ses.clip; expect(c.slice(3, 6)).toEqual(['boing', 'boing', 'boing']); expect(c.slice(0, 3)).toEqual(['sus', 'sus', 'sus']); expect(c[7]).toBe('oksuruk');
    expect(R.judgeFilm(['f1', 'f2', 'f3', 'f4'])).toBeNull(); expect(R.judgeFilm(['f1', 'f2', 'f4'])).toBe('E_FILM_EKSIK');
    expect(R.judgeFilm(['f1', 'keci', 'f2', 'f3', 'f4'])).toBe('E_FILM_YABANCI'); expect(R.judgeFilm(['f2', 'f1', 'f3', 'f4'])).toBe('E_FILM_SIRA');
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
  it('teslim edilmiş sipariş tekrarında bu adımlar istenmez; stüdyo baştan açılabilir', () => {
    const S = fresh(); for (let i = 0; i < 200 && !S.done; i++) act(S, R.nextGood(S));
    const T = JSON.parse(JSON.stringify(S)); R.restart(T);
    expect([T.done, R.keyOf(T), T.found]).toEqual([false, 'zipla', true]);
    act(T, 'sel-hat_tap'); act(T, 'add-jump'); expect(ids(T)).toContain('teslim');
  });
  it('iki başarısız teslimden sonra yardım açılır ve o sipariş ustalık sayılmaz; yeniden ölçüm farklı görevle', () => {
    const S = L(2); run(S);
    for (const [n, id] of ['add-jump', 'add-jump'].entries()) { act(S, id); run(S); expect(act(S, 'teslim')[0].payload.correct).toBe(false); expect(S.help).toBe(n === 1); }
    for (let i = 0; i < 30 && S.stage === 'work'; i++) act(S, R.nextGood(S));
    act(S, 'next'); for (let i = 0; i < 30 && S.stage === 'work'; i++) act(S, R.nextGood(S));
    const done = act(S, 'next').find((x) => x.type === 'level_completed').payload;
    expect(done.tasksIndependentCorrect).toBe(1);
    expect(S.mastered['G06-07-12-L03']).toBeUndefined();
    act(S, 'retry');
    expect(R.keyOf(S)).toBe('koro');
  });
  it('ipucuyla çözülen bağımsız sayılmaz; bağımsız bölümde tek ipucu', () => {
    const S = L(2); run(S); act(S, 'hint'); expect(ids(S)).not.toContain('hint');
    for (const id of R.SOLUTION[R.keyOf(S)]) act(S, id);
    run(S); expect(act(S, 'teslim')[0].payload.hintLevel).toBe(1);
    expect(S.tally.independent).toBe(0);
  });
  it('her hata kodunun açıklaması, manifestte seviyesi ve her görevin metni var', () => {
    const codes = Object.keys(R.ERROR_TO_LEVEL);
    for (const c of codes) expect(tr[`err.${c}`], c).toBeTruthy();
    expect(manifest.errorToLevel).toEqual(R.ERROR_TO_LEVEL);
    expect([...new Set(manifest.levels.flatMap((l: any) => l.errorCodes))].sort()).toEqual(codes.sort());
    for (const k of Object.keys(R.TASKS)) for (const p of ['ask']) expect(tr[`task.${k}.${p}`], `${k}.${p}`).toBeTruthy();
    for (const k of Object.keys(R.TASKS)) for (const p of [`ok.${k}`, `hint.${k}.1`, `help.${k}`]) expect(tr[p], p).toBeTruthy();
    for (const k of R.KINDS) expect(tr[`block.${k}`], k).toBeTruthy();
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
    const t = R.TASKS[key]; const prog: any = Object.fromEntries(t.hats.map((h: string) => [h, []]));
    const pick = (a: any[]) => a[Math.floor(rand() * a.length)];
    const n = 1 + Math.floor(rand() * 4); const lists: any[][] = t.hats.map((h: string) => prog[h]);
    for (let i = 0; i < n; i++) { const k = pick(t.palette); const node = R.BOXES.includes(k) ? b(k, [], k === 'repeat' ? pick(R.TIMES) : undefined) : b(k); pick(lists).push(node); if (node.body) lists.push(node.body); }
    return prog;
  };
  it('rastgele blok dizmek bir görevi ender geçer', () => {
    const rates: Record<string, number> = {};
    for (const key of ['zipla', 'yildiz', 'corap', 'kopru', 'ilkyildiz', 'uzay', 'kapi', 'koro', 'gecKopru']) {
      const t = tools(7); let ok = 0; const N = 1000;
      for (let i = 0; i < N; i++) if (!R.judgeCode(key, randomProg(key, t.rand)).err) ok++;
      rates[key] = +(ok / N).toFixed(3);
    }
    let trim = 0, n = 0; for (let a = 0; a < 10; a++) for (let z = a + 1; z <= 10; z++) if (a || z !== 10) { n++; if (!R.judgeTrim(a, z)) trim++; }
    rates.ses = +(trim / n).toFixed(3);
    console.log('rastgele teslimin geçme oranı', rates);
    for (const [k, v] of Object.entries(rates)) expect(v, k).toBeLessThan(0.3);
  }, 30000);
  it('rastgele dokunan bot bağımsız bölümde ustalık alamaz', () => {
    let mastered = 0, finished = 0; const N = 200;
    for (let g = 0; g < N; g++) {
      const t = tools(g + 1), S = L(2);
      for (let i = 0; i < 400 && S.stage !== 'end'; i++) { const a = R.actions(S).filter((x: any) => !x.idle && x.id !== 'retry'); if (!a.length) break; R.apply(S, t.pick(a)); S.events = []; }
      if (S.stage === 'end') finished++;
      if (S.mastered['G06-07-12-L03']) mastered++;
    }
    console.log(`rastgele bot: ${N} denemede ${finished} bitirme, ${mastered} ustalık`);
    expect(mastered / N).toBeLessThan(0.05);
  }, 30000);
});

// ------------------------------------------------------------ kaba kuvvet: bağımsız hakem
// Hakem, rules.js'in istenen program listesine bakmaz; yalnız ekranda olanı (olaylar ve durum) izler
// ve müşterinin cümlesini kendi başına sınar.
const HATS_OF = (key: string): string[] => R.TASKS[key].hats;
function* lists(key: string, budget: number): Generator<[any[], number]> {
  yield [[], 0];
  if (budget <= 0) return;
  for (const k of R.TASKS[key].palette) {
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
  const scene = R.TASKS[key].scene, sim = R.makeSim(key, prog), tap = R.tapper(plan);
  let ok = true, gone = 0, dir = 1, flips = 0, full3 = 0;
  while (ok && !sim.end) {
    const stood = !!sim.hero?.ground, t = tap(sim), first = sim.n === 0;
    R.stepSim(sim, t);
    const ev: string[] = sim.events, jumps = ev.filter((e) => e === 'jump' || e === 'sockjump').length;
    const sounds = ev.filter((e) => e.startsWith('sound_')), h = sim.hero;
    const now = sim.stars.filter((s: any) => s.gone).length, took = now - gone; gone = now;
    if (h && h.dir < 0) ok = false;
    if (h && sim.stars.some((s: any) => !s.gone && Math.abs(s.x - h.x) < 34 && Math.abs(s.y - (h.y - 33)) < 52)) ok = false; // değilen yıldız kaybolur
    if (sim.stars.length && sim.score !== gone) ok = false; // puan = alınan yıldız
    if (key === 'zipla') ok &&= (t ? (!stood || jumps > 0) && (stood || jumps > 0) : !jumps && !sounds.length);
    if (key === 'uzay') ok &&= t && stood ? jumps > 0 : !jumps;
    if (key === 'yildiz') ok &&= (t ? jumps > 0 : !jumps) && (!sounds.length || took > 0);
    if (key === 'koro') ok &&= !jumps && sounds.length === took && sounds.every((s) => s === 'sound_pling');
    if (key === 'ilkyildiz') ok &&= !jumps && sounds.join() === (took && gone === 1 ? 'sound_pling' : '');
    if (key === 'kopru' || key === 'gecKopru') ok &&= !jumps && sim.planks === scene.gap.w / 60 && (!sounds.length || first);
    if (key === 'corap') {
      const k = sim.sock, turned = k.dir !== dir; dir = k.dir;
      const atWall = k.x > scene.sock.max - 15 || k.x < scene.sock.min + 15;
      if (turned) flips++;
      ok &&= !jumps && !k.out && (!turned || first || atWall) && (!sounds.length || (turned && !first));
    }
    if (key === 'kapi') {
      if (sim.score >= 3) full3++;
      ok &&= !sounds.length && (!sim.door.open || sim.score === 3) && !(full3 > 1 && !sim.door.open) && sim.score <= 3;
    }
  }
  if (!ok) return false;
  if (key === 'corap') return flips >= 2 && flips <= 6;
  return !good || sim.end === 'win';
}
const wishful = (key: string, prog: any) => obeys(key, prog, R.TASKS[key].plans[0], true) && PLANS.every((p) => obeys(key, prog, p, false));

/** Her hata kodunun cümlesinin ekranda gerçekten olup olmadığı (yine yalnız ekrandan). */
function claims(key: string, prog: any) {
  const scene = R.TASKS[key].scene;
  const c = { autoJump: false, startJump: false, noJump: false, airJump: false, left: false, noise: false, recount: false, twice: false, short: false, stays: false, early: false, shut: true, pling: 0, plingNoStar: false, boing: false, out: false, flips: 0, planks: -1, autoPlank: false, tapPlank: false, jump: false, plingTwice: false, plingLater: false, missing: false };
  for (const [p, plan] of R.TASKS[key].plans.entries()) {
    const sim = R.makeSim(key, prog), tap = R.tapper(plan);
    let gone = 0, dir = 1, flips = 0; const plingAt: number[] = [], first: number[] = [];
    while (!sim.end) {
      const stood = !!sim.hero?.ground, t = tap(sim), start = sim.n === 0;
      const before = { planks: sim.planks, score: sim.score, star: sim.stars.map((s: any) => s.gone), n: sim.touched.length };
      R.stepSim(sim, t);
      const ev: string[] = sim.events, jumped = ev.includes('jump') || ev.includes('sockjump'), sounds = ev.filter((e) => e.startsWith('sound_'));
      const newTouch = sim.touched.slice(before.n);
      if (jumped) c.jump = true;
      if (jumped && !t) c.autoJump = true;
      if (jumped && start) c.startJump = true;
      if (t && stood && !jumped) c.noJump = true;
      if (t && !stood && jumped) c.airJump = true;
      if (sim.hero?.dir < 0) c.left = true;
      if (sounds.length) c.noise = true;
      if (sim.planks > before.planks && !start) { c.autoPlank = true; if (t) c.tapPlank = true; }
      const now = sim.stars.filter((s: any) => s.gone).length; gone = now;
      const on = sim.hero ? sim.stars.map((s: any, i: number) => (!s.gone && Math.abs(s.x - sim.hero.x) < 34 ? i : -1)).filter((i: number) => i >= 0) : [];
      for (const e of sounds) { if (e === 'sound_boing') c.boing = true; if (e === 'sound_pling') { c.pling++; const star = newTouch[0] ?? on[0] ?? -1; if (star < 0) c.plingNoStar = true; plingAt.push(star); } }
      if (sim.sock && sim.sock.dir !== dir) { dir = sim.sock.dir; flips++; }
      first.length = 0; first.push(...sim.touched);
    }
    c.flips = Math.max(c.flips, flips); if (sim.sock?.out) c.out = true;
    if (p === 1) c.planks = sim.planks;
    if (sim.stars.length) {
      if (sim.touched.some((i: number) => !sim.stars[i].gone)) { c.stays = true; if (sim.score > sim.touched.length) c.recount = true; }
      else if (sim.score > gone) c.twice = true;
      if (sim.score < sim.touched.length) c.short = true;
      if (plingAt.some((i, n) => i >= 0 && plingAt.indexOf(i) !== n) || (key === 'ilkyildiz' && plingAt.length > 1)) c.plingTwice = true;
      if (plingAt.length === 1 && plingAt[0] !== first[0]) c.plingLater = true;
      if (sim.touched.some((i: number) => !plingAt.includes(i))) c.missing = true;
    }
    if (sim.door && !scene.open) { if (sim.door.openedAt !== null && sim.door.openedAt < 3) c.early = true; if (sim.door.open) c.shut = false; }
  }
  return c;
}
const need = (key: string) => R.TASKS[key].scene.gap.w / 60;
const SAYS: Record<string, (c: ReturnType<typeof claims>, key: string, prog: any) => boolean> = {
  E_BOS: (_c, _k, prog) => Object.values(prog).every((l: any) => !l.length),
  E_DONDU: (c) => c.left, E_HEP: (c, key) => (R.TASKS[key].scene.gap ? c.autoPlank : c.autoJump), E_TEPKISIZ: (c) => c.noJump, E_UZAY: (c) => c.airJump,
  E_OLAY: (c, key) => (key === 'zipla' || key === 'uzay' ? c.startJump : R.TASKS[key].scene.gap ? c.tapPlank : true),
  E_GURULTU: (c) => c.noise, E_FAZLA: (c) => c.jump, E_SAYAC: (c) => c.recount, E_FAZLAPUAN: (c) => c.twice, E_PUANSIZ: (c) => c.short, E_KAYBOLMADI: (c) => c.stays,
  E_DONMUYOR: (c) => c.out, E_TITRE: (c) => c.flips > 6, E_TAHTASIZ: (c) => c.planks === 0, E_KISA: (c, key) => c.planks > 0 && c.planks < need(key), E_UZUN: (c, key) => c.planks > need(key),
  E_ERKEN: (c) => c.early, E_KAPALI: (c) => c.shut, E_SESSIZ: (c) => c.pling === 0, E_KORO: (c) => c.plingNoStar, E_COKSES: (c) => c.plingTwice,
  E_YANLISYILDIZ: (c) => c.plingLater, E_YANLISSES: (c) => c.boing, E_EKSIKSES: (c) => c.missing, E_FARKLI: () => true,
};

describe('kaba kuvvet: bütün küçük programlar', () => {
  const KEYS = Object.keys(R.TASKS).filter((k) => R.TASKS[k].type === 'code');
  // Köprü görevlerinde seçenek çok: 3 blok; ötekilerde 4 blok.
  const size = (key: string) => (R.TASKS[key].scene.gap ? 3 : 4);
  it.each(KEYS)('%s: kabul edilen her program dileği yerine getirir, her doğru program kabul edilir, her hata cümlesi doğru', (key) => {
    let accepted = 0, total = 0; const wrong: string[] = [], seenCode: Record<string, number> = {};
    for (const prog of programs(key, size(key))) {
      total++;
      const err = R.judgeCode(key, prog).err, wish = wishful(key, prog);
      if (!err) accepted++;
      if (!err !== wish && wrong.length < 5) wrong.push(`yargı ${err} dilek ${wish} ${JSON.stringify(prog)}`);
      // her kodun ilk 150 örneğinde cümle denetlenir
      if (err && (seenCode[err] = (seenCode[err] || 0) + 1) <= 150 && !SAYS[err]!(claims(key, prog), key, prog) && wrong.length < 5) wrong.push(`cümle tutmuyor ${err} ${JSON.stringify(prog)}`);
    }
    expect(wrong).toEqual([]);
    console.log(key, `≤${size(key)} blok: ${total} program, ${accepted} doğru`);
  }, 120000);
});
