import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { gamesDir, root } from './helpers/game-rules';

// Oyun → MEB sorusu eşlemesi: yalnız kimlik, sayfa, cevap harfi. Soru metni ve görsel depoda olmaz.
type Unit = { ders: string; unite: number; title: string; pdf: string; ids: string[]; repair: Record<string, string>; at: Record<string, { no: number; page: number; answer: string }> };
const map: Record<string, Unit[]> = JSON.parse(readFileSync(join(root, 'apps/academy/public/giris/meb-eslesme.json'), 'utf8'));
const levels = (g: string): string[] => JSON.parse(readFileSync(join(gamesDir, g, 'masal.json'), 'utf8')).levels.map((l: { levelId: string }) => l.levelId);
const indexFile = join(root, 'yerel/MEB-kaynak/sorular/index.json');

describe.each(Object.entries(map))('meb-eslesme %s', (game, units) => {
  const ids = units.flatMap((u) => u.ids);
  it('kimlik biçimi, ünite ve tekrar yok', () => {
    for (const u of units) for (const id of u.ids) expect(id).toMatch(new RegExp(`^${u.ders}-${u.unite}-\\d{2}$`));
    expect(new Set(ids).size).toBe(ids.length);
  });
  it('her sorunun tekrar seviyesi ve MEB bağlantı bilgisi geçerli', () => {
    const known = levels(game);
    for (const u of units) {
      expect(u.pdf).toMatch(/^https:\/\/cdn\.eba\.gov\.tr\/.+\.pdf$/);
      expect(Object.keys(u.repair).sort()).toEqual([...u.ids].sort());
      expect(Object.keys(u.at).sort()).toEqual([...u.ids].sort());
      for (const lid of Object.values(u.repair)) expect(known).toContain(lid);
      for (const a of Object.values(u.at)) { expect(a.page).toBeGreaterThan(0); expect(a.answer).toMatch(/^[A-D]$/); }
    }
  });
});

// Yerel soru dizini depoda yok (sahibin bilgisayarında); yoksa bu bölüm "skipped" görünür.
describe.skipIf(!existsSync(indexFile))('meb-eslesme ↔ yerel soru dizini', () => {
  it('her kimlik dizinde var; sayfa, numara ve cevap harfi aynı', () => {
    const by = new Map(JSON.parse(readFileSync(indexFile, 'utf8')).questions.map((q: { id: string }) => [q.id, q]));
    for (const units of Object.values(map)) for (const u of units) for (const id of u.ids) {
      const q = by.get(id) as { no: number; page: number; answer: string } | undefined;
      expect(q, id).toBeTruthy();
      expect(u.at[id]).toEqual({ no: q!.no, page: q!.page, answer: q!.answer });
    }
  });
});
