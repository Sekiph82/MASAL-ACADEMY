import { describe, expect, it } from 'vitest';
// @ts-expect-error düz tarayıcı modülü
import { taskRows } from '../../apps/academy/public/giris/sonuc.js';

const a = (lv: string, task: string, step: string, correct: boolean, x = {}) => ({ familyId: `${lv}:${step}`, questionId: `${task}:${step}`, correct, errorCodes: correct ? [] : ['E_X'], outcomeIds: ['O1'], helpLevel: 0, ...x });
describe('görev görev sonuçlar', () => {
  it('aynı görevin adımları tek satır; görev sırası bölüm içinde; en yeni başta', () => {
    const r = taskRows([a('L6', 'UK-61A', 'claim-model', true), a('L6', 'UK-61A', 'proof-model', true), a('L6', 'UK-62A', 'proof-model', true), a('L7', 'UK-71A', 'proof-model', true)]);
    expect(r.map((x: any) => [x.levelId, x.n, x.right, x.steps, x.state])).toEqual([['L7', 1, 1, 1, 'first'], ['L6', 2, 1, 1, 'first'], ['L6', 1, 2, 2, 'first']]);
  });
  it('düzeltilen ve yanlış kalan görev ayrılır; ilk denemede doğru sayılmaz', () => {
    const [w, f] = taskRows([a('L1', 'A', 's', false), a('L1', 'A', 's', true, { helpLevel: 2 }), a('L1', 'B', 's', true), a('L1', 'B', 't', false)]);
    expect([f.state, f.tries, f.help, f.errors]).toEqual(['fixed', 2, 2, ['E_X']]); expect([w.state, w.right, w.steps]).toEqual(['wrong', 1, 2]);
  });
  it('görev ya da adım adında iki nokta varsa da doğru ayrılır; satırda ham kod yok', () => {
    const r = taskRows([a('L1', 'A:1', 's:x', true), a('L1', 'A:1', 'y', true)]);
    expect(r).toHaveLength(1); expect(JSON.stringify(r)).not.toContain('A:1');
  });
});
