import { describe, expect, it } from 'vitest';
import type { MasalManifest } from '@masal/game-sdk';
import { toAttempt } from './attempts';

const game = {
  id: 'G06-01-07',
  outcomeIds: ['G6-MAT-7'],
  levels: [
    { levelId: 'G06-01-07-L02', title: 'x', phase: 'guided', outcomeIds: ['G6-MAT-7'], errorCodes: [] },
    { levelId: 'G06-01-07-L16', title: 'y', phase: 'independent', outcomeIds: ['G6-MAT-4', 'G6-MAT-7'], errorCodes: ['E_DEN_SUM'] },
  ],
} as unknown as MasalManifest;

describe('toAttempt', () => {
  it('bağımsız seviye denemesi yeni görev sayılır, seviye kazanımlarını taşır', () => {
    const a = toAttempt(game, 'uuid-1', { levelId: 'G06-01-07-L16', taskId: 'T1', stepId: 'rden', correct: false, errorCode: 'E_DEN_SUM', hintLevel: 0, response: '10' }, { attemptId: 'a1', at: '2026-12-14T00:00:00Z' });
    expect(a).toMatchObject({ learnerId: 'uuid-1', novel: true, phase: 'independent', errorCodes: ['E_DEN_SUM'], outcomeIds: ['G6-MAT-4', 'G6-MAT-7'], context: 'game', questionId: 'T1:rden' });
  });
  it('rehberli seviye bağımsız kanıt değildir; doğru denemede hata kodu yok', () => {
    const a = toAttempt(game, 'u', { levelId: 'G06-01-07-L02', taskId: 'T2', stepId: 'num', correct: true, errorCode: null, hintLevel: 2, response: '3' }, { attemptId: 'a2', at: 'now' });
    expect(a.novel).toBe(false);
    expect(a.errorCodes).toEqual([]);
    expect(a.helpLevel).toBe(2);
  });
});
