// Coğrafya Kâşifi (G06-05-10): yer şekli bilgisi oyunun etiketlerinden değil, arazinin ölçülen yükseltisinden sınanır.
import { existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { gamesDir, loadRules, tools } from '../helpers/game-rules';

const ID = 'G06-05-10', dir = join(gamesDir, ID);
const R = loadRules(ID);
const land: any = (() => { const w: any = {}; new Function('window', readFileSync(join(dir, 'game', 'land.js'), 'utf8'))(w); return w.GAME_LAND; })();
const manifest = JSON.parse(readFileSync(join(dir, 'masal.json'), 'utf8'));
const tr = JSON.parse(readFileSync(join(dir, 'game', 'i18n', 'tr.json'), 'utf8'));
const fresh = (seed = 1): any => ({ ...R.init(seed, tools(seed)) });
const act = (S: any, id: string) => { const a = R.actions(S).find((x: any) => x.id === id); if (!a) return false; R.apply(S, a); return true; };
const good = (S: any) => [...R.goodActions(S)][0] as string;
const m = (w: number, s: string) => land.measure(w, ...land.WORLDS[w].sites[s]);

// Coğrafya tanımları: sınayan taraf kendi ölçütünü yazar (metre ve derece).
const FACTS: Record<string, (w: number) => boolean> = {
  ova: (w) => { const a = m(w, 'ova'); return a.m < 300 && a.slope < 4 && Math.max(...a.ring) - Math.min(...a.ring) < 10; },
  plato: (w) => { const a = m(w, 'plato'); return a.m > 900 && a.slope < 6 && Math.min(...a.ring) < a.h - 8; }, // yüksek, düz, akarsuyla yarılmış
  vadi: (w) => { const [x, z] = land.WORLDS[w].sites.vadi, a = m(w, 'vadi'); return a.wet < 20 && a.slope < 13 && land.height(w, x - 95, z) > a.h + 15 && land.height(w, x + 95, z) > a.h + 15; },
  delta: (w) => { const [x, z] = land.WORLDS[w].sites.delta, a = m(w, 'delta'), sea = land.WORLDS[w].seaSide; return a.m < 80 && a.slope < 3 && a.wet < 40 && land.height(w, x, z + sea * 110) < 0 && land.height(w, x, z) > 0 && land.height(w, x - 170, z) < 0.6; /* kıyı burada çıkıntı yapar */ },
  koy: (w) => { const [x, z] = land.WORLDS[w].sites.koy, sea = land.WORLDS[w].seaSide, a = m(w, 'koy'); let ok = false; for (let d = 20; d < 110; d += 5) if (land.height(w, x, z + sea * d) < 0 && land.height(w, x - 62, z + sea * d) > 0 && land.height(w, x + 62, z + sea * d) > 0) ok = true; return ok && a.m < 80 && a.wet > 60; },
  yamac: (w) => { const a = m(w, 'yamac'); return a.slope > 18 && a.m > 300 && a.m < 1500; },
  dag: (w) => { const a = m(w, 'dag'); return a.m > 2000 && a.slope > 15; },
};

describe('Coğrafya Kâşifi: arazi', () => {
  for (const w of [0, 1]) for (const s of R.SITES[w]) it(`bölge ${w}: ${s} ölçüsü tanımına uyar`, () => { expect(FACTS[s](w), JSON.stringify(m(w, s))).toBe(true); });
  it('akarsular denize doğru alçalır', () => { for (const W of land.WORLDS) for (const r of W.rivers) for (let i = 1; i < r.line.length; i++) expect(r.line[i][2]).toBeLessThanOrEqual(r.line[i - 1][2] + 1e-9); });
  it('pişirilmiş arazi dosyası işlevle aynı', () => { for (const w of [0, 1]) { const b = readFileSync(join(dir, `game/assets/land/world-${w}.bin`)), u = new Uint16Array(b.buffer.slice(b.byteOffset, b.byteOffset + 401 * 401 * 2)); for (let k = 0; k < 160801; k += 1597) expect(Math.abs(u[k] / 200 - 40 - land.height(w, (k % 401) * 3 - 600, Math.floor(k / 401) * 3 - 600))).toBeLessThan(0.01); } });
});

describe('Coğrafya Kâşifi: kurallar', () => {
  // Beklenen cevaplar oyun kodundan bağımsız elle yazıldı.
  const KEY: Record<string, string> = { yol: 'vadi', suru: 'plato', bugday: 'plato', sehir: 'ova', demiryolu: 'ova', pirinc: 'delta', bahce: 'delta', kasaba: 'delta', balikci: 'koy', liman: 'koy', bag: 'yamac', zeytin: 'yamac', cay: 'yamac', findik: 'yamac', kayak: 'dag', dagevi: 'dag' };
  it('her isteğe yalnız bir yer uyar ve o yer coğrafyaya göre doğrudur', () => { for (const q of R.TASKS) expect(R.SITES[q.w].filter((s: string) => R.mismatch(q, s) === null), q.id).toEqual([KEY[q.build]]); });
  it('her yanlış için neden metni, her doğru için açıklama vardır; istek yerin adını söylemez', () => {
    for (const q of R.TASKS) { expect(tr['task.' + q.id]).toBeTruthy(); expect(tr['ok.' + q.build]).toBeTruthy(); expect(tr['task.' + q.id]).not.toMatch(/vadi|plato|\bova|delta|\bkoy(?!ul)|yamaç|yamac/i);
      for (const s of R.SITES[q.w]) { const a = R.mismatch(q, s); if (a) { expect(tr[`site.${s}.${a}`], `${s}.${a}`).toBeTruthy(); expect(tr[`need.${q.build}.${a}`], `${q.build}.${a}`).toBeTruthy(); } } }
    for (const s of R.SITES[0]) for (const i of [1, 2]) expect(tr[`hint.${s}.${i}`]).toBeTruthy();
  });
  it('doğru oynanış biter ve bağımsız bölümlerde ustalık verir', () => { for (const seed of [1, 7, 42, 99]) { const S = fresh(seed); let n = 0; while (!S.done && n++ < 100) expect(act(S, good(S))).toBe(true); expect(R.status(S)).toBe('won'); expect(S.mastered).toEqual({ [ID + '-L03']: true, [ID + '-L04']: true }); } });
  it('yanlış iniş farklı bir istekle yeniden ölçülür, ipucu bağımsız başarı sayılmaz', () => {
    const S = fresh(3); S.unlocked = 2; R.jumpTo(S, 2); act(S, 'start'); const first = S.q[0], wrong = S.sites.findIndex((s: string) => R.mismatch(R.cur(S), s)); act(S, 'fly-' + (wrong + 1)); act(S, 'confirm-land');
    expect(S.err).toBeTruthy(); expect(S.q).toHaveLength(4); expect(S.q).toContain(first); expect(new Set(S.q).size).toBe(4); expect(S.built).toHaveLength(0);
    act(S, 'next'); while (S.li === 2) { if (S.step === 'fly' && S.qi > 0 && S.hint === 0) act(S, 'hint'); act(S, good(S)); } expect(S.completed[ID + '-L03']).toBe(true); expect(S.mastered[ID + '-L03']).toBeUndefined();
  });
  it('rastgele dokunma ustalık vermez, hiçbir durum kilitlenmez', () => {
    let both = 0, any = 0, stuck = 0; const N = 300;
    for (let seed = 1; seed <= N; seed++) { const S = fresh(seed), r = tools(seed * 31); for (let n = 0; n < 1500 && !S.done; n++) { const a = R.actions(S).filter((x: any) => !x.idle); if (!a.some((x: any) => R.goodActions(S).has(x.id))) stuck++; R.apply(S, r.pick(a)); } const k = Object.keys(S.mastered).length; if (k) any++; if (k === 2) both++; }
    expect(stuck).toBe(0); expect(any / N).toBeLessThan(0.15); expect(both / N).toBeLessThan(0.02);
  }, 60000);
  it('olaylar manifestle uyumlu', () => { const S = fresh(5), r = tools(5), codes = new Set<string>(); for (let n = 0; n < 600 && !S.done; n++) { R.apply(S, r.pick(R.actions(S))); for (const e of S.events) if (e.type === 'attempt') { const l = manifest.levels.find((x: any) => x.levelId === e.payload.levelId); if (e.payload.errorCode) { codes.add(e.payload.errorCode); expect(l.errorCodes).toContain(e.payload.errorCode); } } } expect(codes.size).toBeGreaterThan(1); });
  it('varlık manifestindeki dosyalar vardır ve özetleri tutar', () => { const a = JSON.parse(readFileSync(join(dir, 'game/assets/manifest.json'), 'utf8')).assets; for (const x of a) { const p = join(dir, 'game/assets', x.path); expect(existsSync(p), x.path).toBe(true); if (x.sha256) expect(createHash('sha256').update(readFileSync(p)).digest('hex'), x.path).toBe(x.sha256); } expect(existsSync(join(dir, 'game/LICENSE-aerie.txt'))).toBe(true); });
});
