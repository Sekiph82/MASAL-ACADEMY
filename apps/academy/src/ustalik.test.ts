// @vitest-environment node
import { describe, expect, it } from 'vitest';
// @ts-expect-error — düz JS modülü, tip bildirimi yok
import { masteredSet, only, brief, MASTERY_MIN } from '../public/giris/ustalik.js';
// @ts-expect-error — düz JS betiği, tip bildirimi yok
import { bundle, current } from '../../../scripts/build-learning-engine.mjs';

let n = 0;
const rec = (o: Record<string, unknown> = {}) => {
  n++;
  return { attemptId: `a${n}`, learnerId: 'L', questionId: `t${n}:s`, familyId: 'L1:s', outcomeIds: ['K1'], context: 'game', phase: 'independent', correct: true, errorCodes: [], helpLevel: 0, novel: true, durationMs: 0, testVersion: null, at: new Date(Date.UTC(2027, 0, 4, 9, 0, n)).toISOString(), ...o };
};
const yeni = (o: Record<string, unknown> = {}) => rec({ gameId: 'G', levelId: 'L1', stepId: 's', taskInstanceId: `i${n}`, ...o });
const wrong = { correct: false, errorCodes: ['E_X'] };
const run = (...l: unknown[]) => masteredSet(l.map(brief)) as Set<string> & { old: Set<string> };

describe('kazanım ustalığı (bütün ekranlarda tek kural)', () => {
  it('yeni kayıtta üç farklı bağımsız doğru gerekir, iki yetmez', () => {
    expect(MASTERY_MIN).toBe(3);
    expect(run(yeni(), yeni()).has('K1')).toBe(false);
    const s = run(yeni(), yeni(), yeni());
    expect([s.has('K1'), s.old.has('K1')]).toEqual([true, false]);
  });
  it('aynı görevi yeniden çözmek, ipucu ya da ikinci denemede bulmak yetmez', () => {
    expect(run(yeni({ questionId: 'x:s' }), yeni({ questionId: 'x:s' }), yeni({ questionId: 'x:s' })).size).toBe(0);
    expect(run(yeni({ helpLevel: 1 }), yeni({ helpLevel: 1 }), yeni({ helpLevel: 1 })).size).toBe(0);
    const twice = (i: string) => [yeni({ taskInstanceId: i, questionId: `${i}:s`, ...wrong }), yeni({ taskInstanceId: i, questionId: `${i}:s` })];
    expect(run(...twice('a'), ...twice('b'), ...twice('c')).size).toBe(0);
  });
  it('eski işaret "eski kayıt" olarak kalır, yeni yanlış onu silmez', () => {
    const s = run(rec(), rec(), yeni(wrong));
    expect([s.has('K1'), s.old.has('K1')]).toEqual([true, true]);
  });
  it('eski kural yalnız eski kayda uygulanır ve eskisi gibi işler', () => {
    expect(run(rec()).size).toBe(0);
    expect(run(rec(), rec(), rec(wrong)).size).toBe(0);
    expect(run(rec(), yeni()).size).toBe(0);
  });
  it('yeni kuralla da kazanılınca "eski kayıt" notu kalkar', () => {
    const s = run(rec(), rec(), yeni(), yeni(), yeni());
    expect([s.has('K1'), s.old.size]).toEqual([true, 0]);
  });
  it('süzgeç notu korur; ekranın düzelttiği kazanım kodu kullanılır', () => {
    const l = [rec(), rec()].map((r) => brief(r) as object).map((b) => ({ ...b, oc: ['K2'] }));
    const s = only(masteredSet(l), (o: string) => o === 'K2');
    expect([[...s], [...s.old]]).toEqual([['K2'], ['K2']]);
    expect(only(s, () => false).old.size).toBe(0);
  });
  it('sayfaların kullandığı motor kopyası günceldir (node scripts/build-learning-engine.mjs)', async () => {
    expect(current()).toBe(await bundle());
  });
});
