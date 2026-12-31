// @vitest-environment jsdom
import 'fake-indexeddb/auto';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { openStore } from './storage';
// @ts-expect-error — düz JS modülü (public/giris), tip bildirimi yok
import { syncNow } from '../public/giris/bulut.js';

const SID = 'sync-test';
afterEach(() => { vi.unstubAllGlobals(); localStorage.clear(); sessionStorage.clear(); });

describe('öğrenci eşitlemesi', () => {
  it('uzun oyundan sonra bekleyen çok kayıt sunucu sınırını aşmadan, eksiksiz gider', async () => {
    const db = await openStore(`masal-academy-${SID}`);
    const L = (await db.profile()).learnerId, N = 1100;
    for (let i = 0; i < N; i++) {
      await db.addAttempt({ attemptId: `x${i}`, learnerId: L, questionId: 'q', familyId: 'f', outcomeIds: [], context: 'game', phase: 'guided', correct: true, errorCodes: [], helpLevel: 0, novel: false, durationMs: 0, testVersion: null, at: '2027-01-01T00:00:00Z' });
    }
    localStorage.setItem('era.session', SID);
    sessionStorage.setItem('era.cloud.tok.student', 't');
    const got = new Set<string>();
    vi.stubGlobal('fetch', async (_: string, o: { body: string }) => {
      const { push } = JSON.parse(o.body) as { push: { k: string }[] };
      const ok = push.length <= 500; // apps/server MAX_PUSH
      if (ok) push.forEach((p) => got.add(p.k));
      return { status: ok ? 200 : 400, json: async () => (ok ? { ok: true, pull: [], more: false, now: 1 } : { ok: false, why: 'too-many' }) };
    });
    await syncNow('student');
    expect([...got].filter((k) => k.startsWith('a:'))).toHaveLength(N);
    expect(await db.outbox()).toEqual([]);
  });
});
