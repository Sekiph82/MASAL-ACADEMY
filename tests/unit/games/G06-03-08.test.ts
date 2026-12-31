import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { gamesDir, loadRules } from '../helpers/game-rules';

const dir = join(gamesDir, 'G06-03-08');

describe('G06-03-08 bulunan hataların geri dönmemesi', () => {
  const R = loadRules('G06-03-08');

  it('teslim bekleyen sıradaki göreve yanıt verilebilir (oyun ilk görevde kilitlenmez)', () => {
    expect(R.isTaskOpen(1, 0, true)).toBe(true);
    expect(R.isTaskOpen(2, 0, true)).toBe(false);
    expect(R.isTaskOpen(1, 0, false)).toBe(false);
    const store = readFileSync(join(dir, 'hivebound', 'app', 'stores', 'queen.ts'), 'utf8');
    expect(store).not.toMatch(/task\.levelIndex > this\.done/);
  });

  it('game/index.html adresi klasör adresine çevrilir (oyun içi 404 olmaz)', () => {
    const run = (pathname: string) => {
      const calls: string[] = [];
      const win = { location: { pathname, search: '?a=1', hash: '' }, history: { state: null, replaceState: (_s: unknown, _t: string, url: string) => calls.push(url) } };
      new Function('window', readFileSync(join(dir, 'game', 'main.js'), 'utf8'))(win);
      return calls;
    };
    expect(run('/games/G06-03-08/game/index.html')).toEqual(['/games/G06-03-08/game/?a=1']);
    expect(run('/games/G06-03-08/game/')).toEqual([]);
    expect(readFileSync(join(dir, 'game', 'index.html'), 'utf8')).toContain('/games/G06-03-08/game/main.js');
  });

  it('yalnız Türkçe cihaz sesi kullanılır; yoksa metin gösterilir', () => {
    expect(R.turkishVoice([{ lang: 'en-US' }, { lang: 'tr-TR' }])).toEqual({ lang: 'tr-TR' });
    expect(R.turkishVoice([{ lang: 'en-US' }])).toBeNull();
    const panel = readFileSync(join(dir, 'hivebound', 'app', 'components', 'ui', 'LearningTaskAssessment.vue'), 'utf8');
    expect(panel).not.toContain('ölçülmedi');
  });
});

describe('G06-03-08 ilk planlama görevi', () => {
  const R = loadRules('G06-03-08');
  const level = R.LEVELS[0];
  const tr = JSON.parse(readFileSync(join(dir, 'hivebound', 'public', 'i18n', 'tr.json'), 'utf8'));

  /** Kısa planların hepsi (en çok 6 durak). */
  function plans(variant: any): string[][] {
    const stops = [...variant.flowers.map((f: any) => f.id), 'hive'];
    const all: string[][] = [];
    const grow = (plan: string[]) => {
      if (plan.length) all.push(plan);
      if (plan.length === 6) return;
      for (const s of stops) if (s !== plan.at(-1)) grow([...plan, s]);
    };
    grow([]);
    return all;
  }

  it('paketteki kurallar kaynakla aynıdır', () => {
    for (const f of ['rules.js', 'main.js']) expect(readFileSync(join(dir, 'game', f), 'utf8')).toBe(readFileSync(join(dir, 'hivebound', 'public', f), 'utf8'));
  });

  it.each(level.variants.map((v: any, i: number) => [i + 1, v]))('tür %i: denenen plan yetmez, başka bir plan yeter', (_i, v: any) => {
    const tried = R.simulate(v, v.tried);
    expect(tried.error).toBe('E_DROPS_SHORT');
    expect(tried.delivered).toBeLessThan(v.need);
    const good = plans(v).filter((p) => !R.simulate(v, p).error);
    // Birden çok çözüm vardır (sıra serbest); hiçbiri uzaktaki ayçiçeğine uğramaz, hepsi iki seferdir.
    expect(good.length).toBeGreaterThanOrEqual(4);
    for (const p of good) {
      expect(p).not.toContain('aycicegi');
      expect(R.simulate(v, p).trips).toBe(2);
    }
  });

  it('türler arasında doğru yol ve yerler değişir', () => {
    const solutions = level.variants.map((v: any) => plans(v).filter((p) => !R.simulate(v, p).error).map((p) => p.join()).sort().join('|'));
    expect(new Set(solutions).size).toBe(level.variants.length);
    const spots = level.variants.map((v: any) => v.flowers.map((f: any) => `${f.q},${f.r}`).join(';'));
    expect(new Set(spots).size).toBe(level.variants.length);
    for (const v of level.variants) for (const f of v.flowers) expect(f.drops).toBeGreaterThan(0);
  });

  it('her uçuş hatası kendi kodunu verir', () => {
    const v = level.variants[0];
    expect(R.simulate(v, ['papatya', 'gelincik', 'hive', 'yonca', 'hive']).error).toBe('E_SUN_LATE');
    expect(R.simulate(v, ['papatya', 'yonca']).error).toBe('E_NOT_HOME');
    expect(R.simulate(v, ['papatya', 'hive']).error).toBe('E_DROPS_SHORT');
    expect(R.simulate(v, ['papatya', 'yonca', 'papatya', 'hive']).error).toBe('E_DROPS_SHORT');
    const full = { ...v, cap: 2 };
    expect(R.simulate(full, ['papatya', 'yonca', 'hive']).error).toBe('E_POUCH_WASTE');
    for (const code of Object.keys(R.FLIGHT_FEEDBACK)) expect(R.ERROR_TO_LEVEL[code]).toBe(level.id);
  });

  it('her soruda tek doğru vardır, doğrunun yeri değişir ve uzunluk onu ele vermez', () => {
    for (const list of [R.DIAGNOSE, R.EVALUATE, ...R.SENTENCE]) {
      expect(list.filter((o: any) => o.ok)).toHaveLength(1);
      expect(new Set([0, 1, 2].map((n) => R.shuffled(list, n).findIndex((o: any) => o.ok))).size).toBe(3);
      for (const o of list) if (!o.ok) expect(tr[o.feedback]).toBeTruthy();
    }
    for (const list of [R.DIAGNOSE, R.EVALUATE]) {
      const lengths = list.map((o: any) => tr[o.text].length);
      expect(Math.max(...lengths) - Math.min(...lengths)).toBeLessThanOrEqual(8);
    }
  });

  it('bütün metin anahtarları vardır ve ekranda geliştirici sözü yoktur', () => {
    const used = [level.title, ...level.variants.map((v: any) => v.story), ...Object.values(R.FLIGHT_FEEDBACK), ...[R.DIAGNOSE, R.EVALUATE, ...R.SENTENCE].flat().flatMap((o: any) => [o.text, o.feedback])];
    for (const f of ['components/ui/PlannerPanel.vue', 'components/ui/PlannerLabels.vue']) {
      const src = readFileSync(join(dir, 'hivebound', 'app', f), 'utf8');
      used.push(...[...src.matchAll(/'((?:ui|why|fb|explain)\.[a-z0-9.]+[a-z0-9])'/g)].map((m) => m[1]));
    }
    for (const v of level.variants) used.push(...v.flowers.map((f: any) => `name.${f.id}`));
    expect(used.filter((k: any) => k && !(k in tr))).toEqual([]);
    expect(Object.values(tr).join(' ')).not.toMatch(/T\.[ODKY]\.|ölçülmedi|Hivebound|öz değerlendirme|resmî|kredi|aday/);
  });
});
