import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Kazanım kimliği başka bir kazanımı gösterirse öğrenci kaydı yanlış yere yazılır.
// Oyunun kendi dosyasında yazan resmî kod ile kimliğin gösterdiği resmî kod örtüşmelidir.
const dir = 'curriculum/grade-06/outcomes';
const codes = new Map<string, string>();
const walk = (o: unknown): void => {
  if (Array.isArray(o)) o.forEach(walk);
  else if (o && typeof o === 'object') {
    const r = o as Record<string, unknown>;
    if (typeof r.outcome_id === 'string' && typeof r.official_code === 'string') codes.set(r.outcome_id, r.official_code.replace(/\.$/, ''));
    Object.values(r).forEach(walk);
  }
};
for (const f of readdirSync(dir).filter((x) => x.endsWith('.json'))) walk(JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')));

const root = 'games/grade-06';
describe('oyunların kazanım kimlikleri', () => {
  for (const id of readdirSync(root).filter((d) => existsSync(`${root}/${d}/masal.json`))) {
    it(id, () => {
      const text = readFileSync(`${root}/${id}/masal.json`, 'utf8');
      const ids: string[] = JSON.parse(text).outcomeIds;
      expect(ids.length).toBeGreaterThan(0);
      for (const o of ids) expect(codes.has(o), o).toBe(true);
      const written = [...new Set(text.match(/\b(?:MAT|FB|SB)\.6\.\d+\.\d+/g) ?? [])];
      if (written.length) expect(ids.some((o) => written.includes(codes.get(o)!)), `${ids} / ${written}`).toBe(true);
    });
  }
});
