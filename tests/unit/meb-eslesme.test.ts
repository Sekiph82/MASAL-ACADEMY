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

// Başka MEB kaynaklarından sorular: görsel yerel/MEB-kaynak/sorular/EK altında (depoda değil), burada yalnız numara, sayfa ve cevap.
type Linked = { source: string; title: string; url: string; section: string; questions: { no: number; page: number; answer: string; topic: string; repair: string; keySource: string; teacherCheck?: boolean }[] };
const links: Record<string, Linked[]> = JSON.parse(readFileSync(join(root, 'apps/academy/public/giris/meb-baglanti.json'), 'utf8'));
const catalog = new Map<string, { url: string; pages: number; key: string }>(
  JSON.parse(readFileSync(join(root, 'docs/MEB_KAYNAKLAR.json'), 'utf8')).sources.map((s: { id: string }) => [s.id, s]));

describe.each(Object.entries(links))('meb-baglanti %s', (game, blocks) => {
  it('kaynak katalogda, adres ve bölüm geçerli', () => {
    for (const b of blocks) {
      expect(catalog.get(b.source)?.url, b.source).toBe(b.url);
      expect(b.url).toMatch(/^https:\/\/(cdn\.eba\.gov\.tr|odsgm\.meb\.gov\.tr)\/.+\.pdf$/);
      expect(b.title).toBeTruthy();
      expect(b.section).toMatch(/^(TUR|MAT|FEN|SOS)$/);
    }
  });
  it('soru alanları geçerli, tekrar yok, tekrar seviyesi var', () => {
    const known = levels(game), seen: string[] = [];
    for (const b of blocks) for (const q of b.questions) {
      seen.push(`${b.source}:${b.section}:${q.no}`);
      expect(Object.keys(q).every((k) => ['no', 'page', 'answer', 'topic', 'repair', 'keySource', 'teacherCheck'].includes(k))).toBe(true);
      expect(q.no).toBeGreaterThan(0);
      expect(q.page).toBeGreaterThan(0);
      expect(q.page).toBeLessThanOrEqual(catalog.get(b.source)!.pages);
      expect(q.answer).toMatch(/^[A-D]$/);
      expect(q.topic.length).toBeLessThan(40);
      expect(known).toContain(q.repair);
      expect(q.keySource).toBe(catalog.get(b.source)!.key === 'official' ? 'official' : 'solved');
      expect(q.teacherCheck === true).toBe(q.keySource === 'solved');
    }
    expect(new Set(seen).size).toBe(seen.length);
  });
});

describe('MEB bölümü sayfa içinde açılır', () => {
  it('dış bağlantı yok; adres yalnız kaynak kaydında', () => {
    const src = readFileSync(join(root, 'apps/academy/public/giris/meb.js'), 'utf8');
    expect(src).not.toMatch(/MEB sayfasında aç|_blank|\.pdf|#page=/);
  });
  it.skipIf(!existsSync(join(root, 'yerel/MEB-kaynak/sorular/EK')))('her sorunun kesilmiş görseli var', () => {
    for (const b of Object.values(links).flat()) for (const q of b.questions)
      expect(existsSync(join(root, `yerel/MEB-kaynak/sorular/EK/${b.source}/${b.section}-${String(q.no).padStart(2, '0')}.webp`)), `${b.source} ${b.section} ${q.no}`).toBe(true);
  });
});
