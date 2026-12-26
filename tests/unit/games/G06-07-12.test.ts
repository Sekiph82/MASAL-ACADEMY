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
const L = (li: number, ti = 0, visit = 0) => { const S = fresh(); S.visit[li] = visit; R.jumpTo(S, li); for (let i = 0; i < ti; i++) { for (const id of R.SOLUTION[R.keyOf(S)]) act(S, id); act(S, 'teslim'); act(S, 'next'); } return S; };
const b = (k: string, body?: any[], n?: number) => ({ k, ...(n ? { n } : {}), ...(body ? { body } : {}) });
const judge = (key: string, prog: any) => { const t = R.TASKS[key]; return R.judgeCode(key, Object.fromEntries(t.hats.map((h: string) => [h, prog[h] || []]))).err; };

describe('akış', () => {
  it('doğru yol sekiz görevi bitirir ve bağımsız bölümde ustalık verir', () => {
    const S = fresh(), events: any[] = [], keys: string[] = [];
    for (let i = 0; i < 100 && !S.done; i++) {
      const id = R.nextGood(S);
      expect(R.tags(S, { id }).every((x: string) => x.endsWith(':follow'))).toBe(true);
      if (id === 'teslim') keys.push(R.keyOf(S));
      events.push(...act(S, id));
    }
    expect(keys).toEqual(['zipla', 'yildiz', 'corap', 'kopru', 'ses', 'film', 'uzay', 'kapi']);
    expect(R.status(S)).toBe('won');
    expect(events.filter((e) => e.type === 'level_completed').map((e) => [e.payload.tasksTotal, e.payload.tasksIndependentCorrect])).toEqual([[4, 4], [2, 2], [2, 2]]);
    expect(S.mastered['G06-07-12-L03']).toBe(true);
    expect(R.structureWitness({ seed: 1 }).fill).toBe(true);
  });
  it('her çözüm kendi görevinde geçer (yedek görevler dahil)', () => {
    for (const [li, ti, visit] of [[2, 0, 1], [2, 1, 1]]) {
      const S = L(li, ti, visit);
      for (const id of R.SOLUTION[R.keyOf(S)]) act(S, id);
      expect(act(S, 'teslim')[0].payload.correct).toBe(true);
    }
  });
  it('kayıt geri yüklenince aynı durum', () => {
    const S = L(0, 1); act(S, 'add-score');
    const T = JSON.parse(JSON.stringify(S));
    expect(R.actions(T)).toEqual(R.actions(S));
  });
});

describe('davranış: bloklar oyunda ne yapıyorsa o', () => {
  it('zıplama: olayın yeri sonucu değiştirir', () => {
    expect(judge('zipla', { hat_tap: [b('jump')] })).toBeNull();
    expect(judge('zipla', { hat_tap: [b('jump'), b('sound_boing')] }), 'fazladan ses de kabul').toBeNull();
    expect(judge('zipla', {})).toBe('E_BOS');
    expect(judge('zipla', { hat_start: [b('jump')] })).toBe('E_OLAY');
    expect(judge('zipla', { hat_always: [b('jump')] })).toBe('E_HEP');
    expect(judge('zipla', { hat_tap: [b('turn')] })).toBe('E_EYLEM');
  });
  it('yıldız: iki eylem birlikte, sıra serbest', () => {
    const tap = [b('jump')];
    for (const star of [[b('score'), b('remove_star')], [b('remove_star'), b('score')]]) expect(judge('yildiz', { hat_tap: tap, hat_star: star })).toBeNull();
    expect(judge('yildiz', { hat_tap: tap, hat_star: [b('score')] })).toBe('E_SAYAC');
    expect(judge('yildiz', { hat_tap: tap, hat_star: [b('remove_star')] })).toBe('E_PUANSIZ');
    expect(judge('yildiz', { hat_tap: [b('jump'), b('score')], hat_star: [b('remove_star')] })).toBe('E_OLAY');
  });
  it('çorap ve köprü', () => {
    expect(judge('corap', { hat_wall: [b('turn')] })).toBeNull();
    expect(judge('corap', { hat_always: [b('turn')] })).not.toBeNull();
    expect(judge('corap', {})).toBe('E_BOS');
    expect(judge('kopru', { hat_start: [b('repeat', [b('plank')], 4)] })).toBeNull();
    expect(judge('kopru', { hat_start: [b('plank'), b('plank'), b('repeat', [b('plank')], 2)] }), 'aynı davranış, başka yazım').toBeNull();
    expect(judge('kopru', { hat_start: [b('repeat', [b('plank')], 3)] })).toBe('E_KISA');
    expect(judge('kopru', { hat_start: [b('repeat', [b('plank')], 5)] })).toBe('E_UZUN');
    expect(judge('kopru', { hat_tap: [b('repeat', [b('plank')], 4)] })).toBe('E_OLAY');
  });
  it('koşul: yerdeyse zıpla; üçüncü yıldızda kapı, sıra önemli', () => {
    expect(judge('uzay', { hat_tap: [b('if_ground', [b('jump')])] })).toBeNull();
    expect(judge('uzay', { hat_tap: [b('jump')] })).toBe('E_UZAY');
    expect(judge('uzay', { hat_tap: [b('if_air', [b('jump')])] })).toBe('E_KOSUL');
    const star = (x: any[]) => judge('kapi', { hat_star: x });
    expect(star([b('score'), b('remove_star'), b('if_score3', [b('open_door')])])).toBeNull();
    expect(star([b('if_score3', [b('open_door')]), b('score'), b('remove_star')])).toBe('E_KAPALI');
    expect(star([b('score'), b('remove_star'), b('open_door')])).toBe('E_ERKEN');
    expect(star([b('score'), b('remove_star'), b('if_score1', [b('open_door')])])).toBe('E_ERKEN');
    expect(star([b('score'), b('remove_star')])).toBe('E_KAPALI');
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
  it('yanlış teslimden sonra değişiklik olmadan yeniden teslim edilemez; ilk seferde olmayan bağımsız sayılmaz', () => {
    const S = L(2);
    expect(ids(S), 'dokunulmamış oyun teslim edilemez').not.toContain('teslim');
    act(S, 'add-sound_boing');
    const e = act(S, 'teslim')[0].payload; expect([e.correct, e.errorCode]).toEqual([false, 'E_UZAY']);
    expect(ids(S)).not.toContain('teslim');
    for (let i = 0; i < 20 && S.stage === 'work'; i++) act(S, R.nextGood(S));
    act(S, 'next'); for (let i = 0; i < 20 && S.stage === 'work'; i++) act(S, R.nextGood(S));
    const done = act(S, 'next').find((x) => x.type === 'level_completed').payload;
    expect(done.tasksIndependentCorrect).toBe(1);
    expect(S.mastered['G06-07-12-L03']).toBeUndefined();
    act(S, 'retry');
    expect(R.keyOf(S), 'yeniden ölçüm farklı görevle').toBe('koro');
  });
  it('ipucuyla çözülen bağımsız sayılmaz; bağımsız bölümde tek ipucu', () => {
    const S = L(2); act(S, 'hint'); expect(ids(S)).not.toContain('hint');
    for (const id of R.SOLUTION.uzay) act(S, id);
    expect(act(S, 'teslim')[0].payload.hintLevel).toBe(1);
    expect(S.tally.independent).toBe(0);
  });
  it('her hata kodunun açıklaması, manifestte seviyesi ve her görevin metni var', () => {
    const codes = Object.keys(R.ERROR_TO_LEVEL);
    for (const c of codes) expect(tr[`err.${c}`], c).toBeTruthy();
    expect(manifest.errorToLevel).toEqual(R.ERROR_TO_LEVEL);
    expect([...new Set(manifest.levels.flatMap((l: any) => l.errorCodes))].sort()).toEqual(codes.sort());
    for (const k of Object.keys(R.TASKS)) for (const p of ['ask']) expect(tr[`task.${k}.${p}`], `${k}.${p}`).toBeTruthy();
    for (const k of Object.keys(R.TASKS)) { expect(tr[`ok.${k}`], k).toBeTruthy(); expect(tr[`hint.${k}.1`], k).toBeTruthy(); }
    for (const k of R.KINDS) expect(tr[`block.${k}`], k).toBeTruthy();
  });
  it('kullanılan görseller yerinde; Blockly lisansı ve kaynak notu oyunun içinde', () => {
    for (const n of ['world', 'studio', 'run1', 'run2', 'jump', 'fall', 'f1', 'f2', 'f3', 'f4', 'sock', 'sockjump', 'star', 'door', 'dooropen', 'plank', 'rifki', 'nevin', 'pitir', 'rifki-no', 'nevin-no', 'pitir-no'])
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
    for (const key of ['zipla', 'yildiz', 'corap', 'kopru', 'uzay', 'kapi', 'koro', 'gecKopru']) {
      const t = tools(7); let ok = 0; const N = 2000;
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
