import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { startReview, type Attempt } from '@masal/learning-engine';
import { openStore } from './storage';

let dbn = 0;
const fresh = () => openStore(`test-${dbn++}`);
const attempt = (id: string, learnerId: string): Attempt => ({
  attemptId: id, learnerId, questionId: 'Q1', familyId: 'F1', outcomeIds: ['O1', 'O2'], context: 'game',
  phase: 'guided', correct: false, errorCodes: ['E_LCM'], helpLevel: 1, novel: true, durationMs: 900,
  testVersion: null, at: '2026-12-14T10:00:00Z',
});

describe('çevrimdışı kayıt', () => {
  it('takma kimlik üretir ve kalıcı tutar; kişisel alan yok', async () => {
    const s = await fresh();
    const p1 = await s.profile();
    const p2 = await s.profile();
    expect(p1.learnerId).toMatch(/^[0-9a-f-]{36}$/);
    expect(p2.learnerId).toBe(p1.learnerId);
    expect(Object.keys(p1).sort()).toEqual(['createdAt', 'key', 'learnerId', 'muted', 'schemaVersion']);
  });

  it('denemeyi idempotent kaydeder (tekrar gönderim çift kayıt yaratmaz)', async () => {
    const s = await fresh();
    const { learnerId } = await s.profile();
    expect(await s.addAttempt(attempt('A1', learnerId))).toBe(true);
    expect(await s.addAttempt(attempt('A1', learnerId))).toBe(false);
    expect(await s.attemptsFor(learnerId)).toHaveLength(1);
    expect(await s.outbox()).toHaveLength(1);
  });

  it('oyun kaydını kapatıp yeniden açınca geri yükler (yeniden başlatma)', async () => {
    const name = `test-reopen-${dbn++}`;
    const s1 = await openStore(name);
    await s1.saveGame('G06-01-07', { level: 'L04', ga: { seed: 7, turn: 3 } });
    s1.close();
    const s2 = await openStore(name);
    expect(await s2.loadGame('G06-01-07')).toEqual({ level: 'L04', ga: { seed: 7, turn: 3 } });
    expect(await s2.loadGame('yok')).toBeNull();
  });

  it('zamanı gelen tekrarları listeler', async () => {
    const s = await fresh();
    await s.putReview(startReview('L', 'O1', new Date('2026-12-01T00:00:00Z')));
    await s.putReview(startReview('L', 'O2', new Date('2026-12-30T00:00:00Z')));
    const due = await s.dueReviews('2026-12-14T00:00:00.000Z');
    expect(due.map((r) => r.outcomeId)).toEqual(['O1']);
  });

  it('dışa aktarır ve tüm veriyi siler', async () => {
    const s = await fresh();
    const { learnerId } = await s.profile();
    await s.addAttempt(attempt('A9', learnerId));
    expect((await s.exportAll()).attempts).toHaveLength(1);
    await s.wipe();
    const e = await s.exportAll();
    expect(e.profile).toBeUndefined();
    expect(e.attempts).toHaveLength(0);
    expect(await s.outbox()).toHaveLength(0);
  });
});
