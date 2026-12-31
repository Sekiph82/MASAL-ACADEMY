import { describe, expect, it } from 'vitest';
import worker from '../../apps/server/src/index';

type Row = { owner: string; k: string; v: string; updated: number };
/** Bellekte D1 taklidi: yalnız eşitlemenin okuma yolu. */
const env = (rows: Row[], subject: string) => ({
  DB: { prepare: (sql: string) => ({ bind: (...a: unknown[]) => ({
    first: async () => (sql.includes('FROM sessions') ? { class_id: 'c', role: 'student', subject, expires: Date.now() + 1e6 } : null),
    all: async () => ({ results: rows.filter((r) => r.updated > Number(a.at(-1))).sort((x, y) => x.updated - y.updated).slice(0, 2000) }),
    run: async () => ({}),
  }) }) },
});

describe('sunucu eşitlemesi', () => {
  it('sayfa sınırı aynı anda yazılmış grubun ortasına gelse de hiçbir kayıt atlanmaz', async () => {
    const id = 'a'.repeat(32);
    const rows = Array.from({ length: 4700 }, (_, i) => ({ owner: id, k: `a:${i}`, v: '{}', updated: 1000 + Math.floor(i / 300) }));
    const got = new Set<string>();
    let since = 0, more = true, turns = 0;
    while (more && turns++ < 20) {
      const r = await worker.fetch(new Request('https://x.test/api/sync', { method: 'POST', headers: { authorization: `Bearer ${'0'.repeat(64)}`, 'content-type': 'application/json' }, body: JSON.stringify({ push: [], since }) }), env(rows, id) as never);
      const d = (await r.json()) as { ok: boolean; pull: { k: string }[]; now: number; more: boolean };
      expect(d.ok).toBe(true);
      d.pull.forEach((p) => got.add(p.k));
      since = d.now; more = d.more;
    }
    expect(got.size).toBe(rows.length);
  });
});
