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
  ova2: (w) => { const a = m(w, 'ova2'); return a.m < 300 && a.slope < 4 && Math.max(...a.ring) - Math.min(...a.ring) < 11 && Math.min(...a.ring) > 1; },
  plato2: (w) => { const a = m(w, 'plato2'); return a.m > 900 && a.slope < 6 && Math.min(...a.ring) < a.h - 8; },
  vadi2: (w) => { const [x, z] = land.WORLDS[w].sites.vadi2, a = m(w, 'vadi2'); return a.wet < 20 && a.slope < 13 && land.height(w, x - 95, z) > a.h + 15 && land.height(w, x + 95, z) > a.h + 15; },
  yamac: (w) => { const a = m(w, 'yamac'); return a.slope > 18 && a.m > 300 && a.m < 1500; },
  dag: (w) => { const a = m(w, 'dag'); return a.m > 2000 && a.slope > 15; },
};

describe('Coğrafya Kâşifi: arazi', () => {
  for (const w of [0, 1]) for (const s of Object.keys(land.WORLDS[w].sites)) it(`bölge ${w}: ${s} ölçüsü tanımına uyar`, () => { expect(FACTS[s](w), JSON.stringify(m(w, s))).toBe(true); });
  // İnceleme bulgusu 1: koy kesitinde deniz yoktu, vadi gibi görünüyordu.
  for (const w of [0, 1]) it(`bölge ${w}: koy kesiti denizi ve iki yandaki karayı gösterir; vadi kesiti kurudur`, () => {
    const p: number[] = land.profile(w, 'koy', 81), wet = p.map((h) => h < 0), share = wet.filter(Boolean).length / p.length;
    expect(share).toBeGreaterThan(0.2); expect(share).toBeLessThan(0.7); expect(wet[40]).toBe(true);
    const a = wet.indexOf(true), b = wet.lastIndexOf(true); expect(Math.max(...p.slice(0, a))).toBeGreaterThan(2); expect(Math.max(...p.slice(b + 1))).toBeGreaterThan(2); expect(wet.slice(a, b + 1).every(Boolean)).toBe(true);
    for (const v of Object.keys(land.WORLDS[w].sites).filter((s) => land.formOf(s) === 'vadi')) { const q: number[] = land.profile(w, v, 81); expect(q.filter((h) => h < 0)).toHaveLength(0); expect(Math.min(q[0], q[80])).toBeGreaterThan(q[40] + 15); }
  });
  // İnceleme bulgusu 2: ışığın ölçüsü kuşun altından okunuyordu. Göstergedeki sözcük, kuralın eğim bilgisiyle çelişmemeli.
  for (const w of [0, 1]) it(`bölge ${w}: göstergenin ışık için yazdığı eğim ve yükselti kurallarla uyuşur`, () => { for (const s of Object.keys(land.WORLDS[w].sites)) { const f = R.FORMS[land.formOf(s)], a = m(w, s), word = land.slopeWord(a.slope); if (f.egim === 'dik') expect(word, s).toBe('steep'); else expect(word, s).not.toBe('steep'); if (f.yuk === 'alcak') expect(a.m, s).toBeLessThan(300); if (f.yuk === 'yuksek') expect(a.m, s).toBeGreaterThan(900); } });
  it('akarsular denize doğru alçalır', () => { for (const W of land.WORLDS) for (const r of W.rivers) for (let i = 1; i < r.line.length; i++) expect(r.line[i][2]).toBeLessThanOrEqual(r.line[i - 1][2] + 1e-9); });
  it('pişirilmiş arazi dosyası işlevle aynı', () => { for (const w of [0, 1]) { const b = readFileSync(join(dir, `game/assets/land/world-${w}.bin`)), u = new Uint16Array(b.buffer.slice(b.byteOffset, b.byteOffset + 401 * 401 * 2)); for (let k = 0; k < 160801; k += 1597) expect(Math.abs(u[k] / 200 - 40 - land.height(w, (k % 401) * 3 - 600, Math.floor(k / 401) * 3 - 600))).toBeLessThan(0.01); } });
});

describe('Coğrafya Kâşifi: kurallar', () => {
  // Beklenen cevaplar oyun kodundan bağımsız elle yazıldı.
  const KEY: Record<string, string> = { yol: 'vadi', suru: 'plato', bugday: 'plato', sehir: 'ova', demiryolu: 'ova', pirinc: 'delta', bahce: 'delta', kasaba: 'delta', balikci: 'koy', liman: 'koy', bag: 'yamac', zeytin: 'yamac', cay: 'yamac', findik: 'yamac', kayak: 'dag', dagevi: 'dag' };
  it('her isteğe yalnız bir yer uyar ve o yer coğrafyaya göre doğrudur', () => { for (const q of R.TASKS) expect(R.SITES[q.w].filter((s: string) => R.mismatch(q, s) === null), q.id).toEqual([KEY[q.build]]); });
  it('her yanlış için neden metni, her doğru için açıklama vardır; istek yerin adını söylemez', () => {
    for (const q of R.TASKS) { expect(tr['task.' + q.id]).toBeTruthy(); expect(tr['ok.' + q.build]).toBeTruthy(); expect(tr['real.' + q.build], 'Türkiye örneği ' + q.build).toBeTruthy(); expect(tr['task.' + q.id]).not.toMatch(/vadi|plato|\bova|delta|\bkoy(?!ul)|yamaç|yamac/i);
      for (const s of R.SITES[q.w]) { const a = R.mismatch(q, s); if (a) { expect(tr[`site.${s}.${a}`], `${s}.${a}`).toBeTruthy(); expect(tr[`need.${q.build}.${a}`], `${q.build}.${a}`).toBeTruthy(); } } }
    for (const s of R.SITES[0]) for (const i of [1, 2]) expect(tr[`hint.${s}.${i}`]).toBeTruthy();
  });
  it('doğru oynanış biter ve bağımsız bölümlerde ustalık verir', () => { for (const seed of [1, 7, 42, 99]) { const S = fresh(seed); let n = 0; while (!S.done && n++ < 1000) expect(act(S, good(S))).toBe(true); expect(R.status(S)).toBe('won'); expect(Object.keys(S.mastered).sort()).toEqual([3, 4, 7, 8, 9, 10, 11, 12, 14, 15].map((n) => ID + '-L' + String(n).padStart(2, '0'))); } });
  it('bağımsız ovayı ve platoyu her oynanışta ölçer; o yerler daha önce açılmamıştır', () => {
    for (let seed = 1; seed <= 30; seed++) { const S = fresh(seed), seen = new Set<string>(), forms = new Set<string>(); let n = 0;
      while (S.li < 4 && n++ < 200) { const indep = S.li >= 2; if (S.step === 'fly' && S.at && indep) { const key = S.w + S.at; expect(seen.has(key), key).toBe(false); forms.add(R.cur(S).site); } if (S.step === 'fly' && S.at) seen.add(S.w + S.at); act(S, good(S)); }
      expect(forms.has('ova')).toBe(true); expect(forms.has('plato')).toBe(true); }
  });
  it('yanlıştan sonraki ek ölçüm hiç açılmamış, sırada olmayan bir yeri sorar', () => {
    for (let seed = 1; seed <= 40; seed++) for (const li of [2, 3]) { const S = fresh(seed); S.unlocked = 3; R.jumpTo(S, li); act(S, 'start'); let extra = 0;
      for (let k = 0; k < 2; k++) { const before = S.q.length, wrong = S.sites.findIndex((s: string) => R.mismatch(R.cur(S), s)); act(S, 'fly-' + (wrong + 1)); act(S, 'confirm-land'); expect(S.err).toBeTruthy();
        if (S.q.length > before) { extra++; const q = R.TASKS.find((x: any) => x.id === S.q.at(-1)), place = S.sites.find((p: string) => R.formOf(p) === q.site); expect(S.built.map((b: any) => b.site)).not.toContain(place); }
        act(S, 'next'); act(S, good(S)); act(S, good(S)); act(S, 'next'); }
      expect(extra).toBe(2); const sites = S.q.map((id: string) => R.TASKS.find((x: any) => x.id === id).site); expect(new Set(sites).size).toBe(sites.length); }
  });
  it('son ekrandan yeniden başlanır; çekirdek bitmiş oyunda eylem vermez', () => { const S = fresh(4); while (!S.done) act(S, good(S)); expect(R.actions(S)).toEqual([]); R.restart(S); expect(R.status(S)).toBe('playing'); expect([S.li, S.step, S.built.length]).toEqual([0, 'intro', 0]); expect(Object.keys(S.mastered)).toHaveLength(10); expect(act(S, 'start')).toBe(true); });
  it('serbest uçuş isteği vardır; ışık yalnız üstünden geçince yanar', () => { const S = fresh(2); while (S.li < 1 || S.qi < 1 || S.step !== 'fly') act(S, good(S)); expect(R.isFree(S)).toBe(true); expect(S.lit).toEqual([]); act(S, 'fly-1'); expect(S.lit).toEqual([S.sites[0]]); });
  it('yanlış iniş farklı bir istekle yeniden ölçülür, ipucu bağımsız başarı sayılmaz', () => {
    const S = fresh(3); S.unlocked = 2; R.jumpTo(S, 2); act(S, 'start'); const first = S.q[0], wrong = S.sites.findIndex((s: string) => R.mismatch(R.cur(S), s)); act(S, 'fly-' + (wrong + 1)); act(S, 'confirm-land');
    expect(S.err).toBeTruthy(); expect(S.q).toHaveLength(5); expect(S.q).toContain(first); expect(new Set(S.q).size).toBe(5); expect(S.built).toHaveLength(0);
    act(S, 'next'); while (S.li === 2) { if (S.step === 'fly' && S.qi > 0 && S.hint === 0) act(S, 'hint'); act(S, good(S)); } expect(S.completed[ID + '-L03']).toBe(true); expect(S.mastered[ID + '-L03']).toBeUndefined();
  });
  it('rastgele dokunma ustalık vermez, hiçbir durum kilitlenmez', () => {
    let both = 0, any = 0, stuck = 0; const N = 300;
    for (let seed = 1; seed <= N; seed++) { const S = fresh(seed), r = tools(seed * 31); for (let n = 0; n < 1500 && !S.done; n++) { const a = R.actions(S).filter((x: any) => !x.idle || x.id === 'arrive' || x.id.startsWith('draw-')); if (!a.some((x: any) => R.goodActions(S).has(x.id))) stuck++; R.apply(S, r.pick(a)); } const k = Object.keys(S.mastered).length; if (k) any++; if (k === 2) both++; }
    expect(stuck).toBe(0); expect(any / N).toBeLessThan(0.15); expect(both / N).toBeLessThan(0.02);
  }, 1200000);
  it('olaylar manifestle uyumlu', () => { const S = fresh(5), r = tools(5), codes = new Set<string>(); for (let n = 0; n < 600 && !S.done; n++) { R.apply(S, r.pick(R.actions(S))); for (const e of S.events) if (e.type === 'attempt') { const l = manifest.levels.find((x: any) => x.levelId === e.payload.levelId); if (e.payload.errorCode) { codes.add(e.payload.errorCode); expect(l.errorCodes).toContain(e.payload.errorCode); } } } expect(codes.size).toBeGreaterThan(1); });
  it('varlık manifestindeki dosyalar vardır ve özetleri tutar', () => { const a = JSON.parse(readFileSync(join(dir, 'game/assets/manifest.json'), 'utf8')).assets; for (const x of a) { const p = join(dir, 'game/assets', x.path); expect(existsSync(p), x.path).toBe(true); if (x.sha256) expect(createHash('sha256').update(readFileSync(p)).digest('hex'), x.path).toBe(x.sha256); } expect(existsSync(join(dir, 'game/LICENSE-aerie.txt'))).toBe(true); });
});

// ---- 5.–12. bölümler: cevaplar oyun kurallarından bağımsız olarak araziden denetlenir
const JOBS: any[] = R.JOBS, PAD = (n: number) => ID + '-L' + String(n).padStart(2, '0');
const XY = (w: number, p: string): number[] => land.at(w, p);
const spot = (w: number, p: string) => land.measure(w, ...XY(w, p));
// İki yer arasındaki düz çizginin en dik parçası (derece)
function steep(w: number, a: string, b: string) {
  const [ax, az] = XY(w, a), [bx, bz] = XY(w, b), d = Math.hypot(bx - ax, bz - az), n = Math.ceil(d / 6);
  const h = Array.from({ length: n + 1 }, (_, i) => Math.max(0, land.height(w, ax + (bx - ax) * i / n, az + (bz - az) * i / n)));
  let g = 0; for (let k = 0; k + 4 <= n; k++) g = Math.max(g, Math.abs(h[k + 4] - h[k]) / (4 * d / n));
  return Math.atan(g) * 180 / Math.PI;
}
const sea = (w: number, p: string, r: number) => { const [x, z] = XY(w, p); return [0, 1, 2, 3, 4, 5, 6, 7].some((k) => land.height(w, x + r * Math.cos(k * Math.PI / 4), z + r * Math.sin(k * Math.PI / 4)) < 0); };
const EVIDENCE: Record<string, (w: number, p: string) => boolean> = {
  duz: (w, p) => spot(w, p).slope < 7, akarsu: (w, p) => spot(w, p).wet < 40, kar: (w, p) => spot(w, p).m > 2000, dik: (w, p) => spot(w, p).slope > 18,
  deniz: (w, p) => sea(w, p, 90), korunak: (_w, p) => p === 'koy', yuksek: (w, p) => spot(w, p).m > 900, serin: (w, p) => spot(w, p).m > 900,
  agiz: (w, p) => sea(w, p, 100) && spot(w, p).wet < 40, karsiz: (w, p) => spot(w, p).m < 1500, gecit: (w, p) => steepSides(w, p), taskin: (w, p) => spot(w, p).m < 80 && spot(w, p).wet < 40,
};
const steepSides = (w: number, p: string) => { const [x, z] = XY(w, p), h = land.height(w, x, z); return land.height(w, x - 95, z) > h + 15 && land.height(w, x + 95, z) > h + 15; };

describe('Coğrafya Kâşifi: işler (5.–12. bölüm)', () => {
  it('on farklı iş, 74 ayrı görev; hiçbir ikisi aynı kurulum ve cevaba sahip değil', () => {
    expect(new Set(JOBS.map((j) => j.job)).size).toBe(10); expect(JOBS.length).toBeGreaterThanOrEqual(74);
    expect(new Set(JOBS.map((j) => j.id)).size).toBe(JOBS.length);
    const key = JOBS.map((j) => JSON.stringify([j.job, j.w, [...j.pins].sort(), j.put, j.on, j.seq, j.ends, j.build])); expect(new Set(key).size).toBe(JOBS.length);
    for (const j of JOBS) { expect(j.pins.length, j.id).toBeLessThanOrEqual(7); for (const p of j.pins) expect(XY(j.w, p), j.id + ' ' + p).toBeTruthy(); }
    // yeni noktalar birbirine dokunma alanı kadar uzak (haritada üst üste binmez)
    for (const j of JOBS) for (const a of j.pins) for (const b of j.pins) if (a < b) expect(Math.hypot(XY(j.w, a)[0] - XY(j.w, b)[0], XY(j.w, a)[1] - XY(j.w, b)[1]), `${j.id} ${a} ${b}`).toBeGreaterThan(48);
  });
  it('yol: izinli parçalar araziye göre hafif eğimlidir, öbür bütün ikililer diktir; düz çizgi yetmez', () => {
    for (const j of JOBS.filter((x) => x.job === 'rota')) {
      for (let i = 0; i < j.pins.length; i++) for (let k = i + 1; k < j.pins.length; k++) { const a = j.pins[i], b = j.pins[k], g = steep(j.w, a, b); expect(g < 20, `${j.id} ${a}-${b} ${g.toFixed(0)}`).toBe(R.edge(j, a, b)); }
      expect(R.edge(j, ...j.ends), j.id + ' doğrudan yol').toBe(false);
    }
  });
  it('yanlış harita ve nüfus: kartın yeri arazinin ölçüsüne uyar', () => {
    for (const j of JOBS.filter((x) => x.job === 'onar')) { for (const [tok, [p, ...more]] of Object.entries<string[]>(j.put)) { expect(more).toHaveLength(0); expect(land.formOf(tok.slice(2))).toBe(land.formOf(p)); } expect(Object.entries<string[]>(j.put).some(([tok, [p]]) => j.start[tok] !== p), j.id).toBe(true); }
    for (const j of JOBS.filter((x) => x.job === 'nufus')) for (const [tok, places] of Object.entries<string[]>(j.put)) for (const p of places) { const a = spot(j.w, p);
      if (/buyuk|yogun|okul|goc/.test(tok)) { expect(a.m, `${j.id} ${p}`).toBeLessThan(300); expect(a.slope).toBeLessThan(7); }
      if (/seyrek|kucuk|saglik/.test(tok)) expect(a.m > 900 || a.slope > 18, `${j.id} ${p}`).toBe(true); }
  });
  it('akarsu: sıradaki yerler suyun yönünde alçalır (balık görevi tersinedir)', () => {
    for (const j of JOBS.filter((x) => x.job === 'akarsu' && x.seq.length > 1)) { const h = j.seq.map((p: string) => spot(j.w, p).h); const down = j.id === 'a2' ? [...h].reverse() : h; for (let i = 1; i < down.length; i++) expect(down[i], j.id).toBeLessThan(down[i - 1]); }
    const one = (id: string) => JOBS.find((j) => j.id === id);
    expect(one('a5').pins.map((p: string) => spot(0, p).slope).every((v: number, _i: number, all: number[]) => v <= spot(0, one('a5').seq[0]).slope && all.length)).toBe(true);
    expect(sea(0, one('a4').seq[0], 100)).toBe(true); expect(steepSides(1, one('a7').seq[0])).toBe(true);
  });
  it('kanıt kartları: cevaptaki her kanıt o yerde gerçekten doğrudur', () => {
    for (const j of JOBS.filter((x) => x.job === 'koyk')) { const [site] = j.put.yer; for (const e of j.on) expect(EVIDENCE[e.slice(2)](j.w, site), `${j.id} ${e}`).toBe(true); expect(j.tok.length).toBeGreaterThan(j.on.length + 2); }
  });
  it('uyum ve etki: araç ve etki yeri araziye uyar', () => {
    const is: Record<string, (w: number, p: string) => boolean> = { 't.taraca': (w, p) => spot(w, p).slope > 18, 't.sedde': (w, p) => spot(w, p).m < 80 && spot(w, p).wet < 40, 't.kopru': (w, p) => spot(w, p).wet < 15, 't.tunel': (w, p) => spot(w, p).slope > 18, 't.dalgakiran': (w, p) => sea(w, p, 110) && p !== 'koy', 't.teleferik': (w, p) => spot(w, p).m > 2000, 'x.heyelan': (w, p) => spot(w, p).slope > 18, 'x.camur': (w, p) => spot(w, p).m < 300, 'x.yaz': (w, p) => spot(w, p).m > 900 && spot(w, p).slope < 7, 'x.fabrika': (w, p) => spot(w, p).m > 900 };
    for (const j of JOBS.filter((x) => x.job === 'uyum' || x.job === 'etki')) for (const [tok, places] of Object.entries<string[]>(j.put)) if (is[tok]) for (const p of places) expect(is[tok](j.w, p), `${j.id} ${tok} ${p}`).toBe(true);
    for (const j of JOBS.filter((x) => x.put?.['x.gol'])) { const dam = spot(j.w, j.site).h; expect(spot(j.w, j.put['x.gol'][0]).h, j.id).toBeGreaterThan(dam); expect(spot(j.w, j.put['x.azalan'][0]).h).toBeLessThan(dam); }
  });
  it('defter: her sayfada tam bir cümle yanlıştır ve doğruluğu yalnız ölçüyle belirlenir', () => {
    const truth = (w: number, [k, a, b, v]: string[]) => { const m = spot(w, a!); switch (k) { case 'higher': return m.m > spot(w, b!).m; case 'diff': return Math.abs(m.m - spot(w, b!).m) > Number(v); case 'over': return m.m > Number(b); case 'flat': return m.slope < 7; case 'steep': return m.slope > 18; case 'coast': return sea(w, a!, 100); case 'wet': return m.wet < 30; default: throw new Error(k); } };
    for (const j of JOBS.filter((x) => x.job === 'defter')) { expect(j.tok).toHaveLength(4); for (const c of j.tok) { const cl = j.claims[c]; for (const p of R.claimPins(cl)) expect(j.pins, j.id).toContain(p); expect(truth(j.w, cl), `${j.id} ${c} ${cl.join(' ')}`).toBe(!j.on.includes(c));
      // sınırda kalan ölçüm yok: farklar gözle okunacak kadar büyük
      if (cl[0] === 'higher') expect(Math.abs(spot(j.w, cl[1]).m - spot(j.w, cl[2]).m), j.id + c).toBeGreaterThanOrEqual(30); } }
  });
  it('defter kanıtı: üç ölçünün üçü de cümleyi yalanlar, biri gerçektir ve gerçeğin sırası belli değildir', () => {
    for (const j of JOBS.filter((x) => x.job === 'defter')) for (const c of Object.values<string[]>(j.claims)) {
      const of = (p: string) => ({ m: Math.max(0, Math.round(spot(j.w, p).h * 2) * 10), s: land.slopeWord(spot(j.w, p).slope) }), real = R.claimPins(c).map((p: string) => of(p).m), v = Number(c[0] === 'diff' ? c[3] : c[2]);
      for (let evr = 0; evr < 3; evr++) for (let evi = 0; evi < 3; evi++) { const set = R.evidence(c, of, evi, evr), m = set.map((o: any) => o.map((x: any) => x.m));
        expect(new Set(m.map(String)).size, j.id + c).toBe(3);
        for (const o of m) { expect(Math.min(...o)).toBeGreaterThanOrEqual(0); if (c[0] === 'higher') expect(o[0]).toBeLessThanOrEqual(o[1]); if (c[0] === 'diff') expect(Math.abs(o[0] - o[1])).toBeLessThanOrEqual(v); if (c[0] === 'over') expect(o[0]).toBeLessThanOrEqual(v); }
        for (const o of set) for (const x of o) { if (c[0] === 'flat') expect(x.s).not.toBe('flat'); if (c[0] === 'steep') expect(x.s).not.toBe('steep'); }
        // cümle yanlışsa gerçek ölçü seçeneklerden biridir ve doğru düğmededir
        const lie = j.claims[j.on[0]] === c; if (lie) expect(m[evi].slice().sort(), j.id).toEqual(real.slice().sort()); }
    }
  });
  it('görülen her metin vardır; yer adları numaraya çevrilir', () => {
    const need = (k: string, pins: string[]) => { expect(tr[k], k).toBeTruthy(); for (const v of tr[k].match(/\{(\w+)\}/g) ?? []) if (!['{n}', '{m}', '{s}', '{a}', '{b}', '{v}', '{name}'].includes(v)) expect(pins, k + v).toContain(v.slice(1, -1)); };
    for (const j of JOBS) { const k = 'j.' + j.id; need(k + '.ask', j.pins); need('j.how.' + j.job, j.pins); need('j.hint.' + j.job, j.pins);
      if (j.job === 'defter') { for (const c of j.tok) need('j.claim.' + j.claims[c][0], []); for (const x of ['m', 'sea.yes', 'sea.no', 'river.yes', 'river.no', 'true', 'false', 'first']) need('j.claim.' + x, []); continue; }
      if (j.job !== 'bulut') need(k + '.ok', j.pins); // bulut bölümünde doğru cevabın cümlesi modelden kurulur
      if (j.job === 'bulut') { for (const tok of j.tok) need('j.tok.' + tok, j.pins); continue; } // yanlışın nedeni yerin durumundan seçilir (14. bölüm testleri)
      if (j.job === 'rota' || j.job === 'akarsu' || j.job === 'kervan') need(k + '.no', j.pins);
      for (const tok of j.tok) { need('j.tok.' + tok, j.pins);
        if (j.job === 'koyk') { if (!j.on.includes(tok)) need(`${k}.no.${tok}`, j.pins); }
        else need(`${k}.no.${j.job === 'onar' ? 'f.' + land.formOf(tok.slice(2)) : tok}`, j.pins); } }
    for (let n = 5; n <= 14; n++) for (const k of [`level.${n}`, `intro.${n}.title`, `intro.${n}.text`]) need(k, []);
  });
  it('her işte çözüm yolu tek seferde doğrulanır; yanlış denetim nedenini ve yerini söyler, yerine başka görev gelir', () => {
    for (let li = 4; li < R.LEVELS.length; li++) { const S = fresh(11); S.unlocked = li; R.jumpTo(S, li); let n = 0; while (S.li === li && !S.done && n++ < 400) { expect(act(S, good(S))).toBe(true); for (const e of S.events) if (e.type === 'attempt') expect(e.payload.correct, e.payload.taskId).toBe(true); } expect(S.completed[R.LEVELS[li].id]).toBe(true); }
    const S = fresh(3); S.unlocked = 9; R.jumpTo(S, 9); act(S, 'start'); const first = S.q[0]; act(S, 'tok-' + (S.toks.indexOf('yer') + 1)); const bad = S.sites.findIndex((p: string) => !R.cur(S).put.yer.includes(p)); act(S, 'fly-' + (bad + 1)); act(S, 'arrive'); act(S, 'put'); act(S, 'check'); expect(S.step).toBe('landed'); expect(S.why.kind).toBe('put'); expect(S.sites).toContain(S.landed); act(S, 'next'); expect(S.step).toBe('fly');
    // yanlıştan sonra başka görev gelir: aynı soru ezbere denenemez
    expect(S.q[0]).not.toBe(first); expect(S.dropped).toEqual([first]); expect(S.seen).toEqual([]);
    // yedeği olmayan bölümde yerler yeniden numaralanır ve yeniden ölçmek gerekir
    const G = fresh(3); G.unlocked = 5; R.jumpTo(G, 5); act(G, 'start'); const sites = G.sites.join(); act(G, 'check'); act(G, 'next'); expect(G.seen).toEqual([]); expect(G.ans.put).toEqual(R.cur(G).start || {}); expect(G.sites.join()).not.toBe(sites);
  });
  it('ölçmek ve kart koymak için uçup varmak gerekir', () => {
    const S = fresh(4); S.unlocked = 5; R.jumpTo(S, 5); act(S, 'start'); act(S, 'tok-1'); act(S, 'fly-1');
    expect(R.arrived(S)).toBe(false); expect(act(S, 'put')).toBe(false); expect(act(S, 'arrive')).toBe(true); expect(R.arrived(S)).toBe(true); expect(act(S, 'put')).toBe(true);
    const D = fresh(4); D.unlocked = 6; R.jumpTo(D, 6); act(D, 'start'); const d = R.cur(D); act(D, 'tok-' + (D.toks.indexOf(d.on[0]) + 1));
    expect(R.actions(D).some((x: any) => x.id === 'check'), 'ölçmeden damga denetlenmez').toBe(false);
  });
  it('her işte oynanmış örnek vardır: puanlanmaz, bölümün görevlerine dokunmaz', () => {
    for (let li = 4; li < R.LEVELS.length; li++) { const S = fresh(9); S.unlocked = li; R.jumpTo(S, li); const q = [...S.q], stats = { ...S.stats }; expect(act(S, 'demo')).toBe(true); const demo = R.cur(S); expect(demo.job).toBe(R.LEVELS[li].job); expect(R.JOBS.map((j: any) => j.id)).not.toContain(demo.id);
      let n = 0, put = 0; while (S.demo && n++ < 80) { expect(act(S, good(S))).toBe(true); put += S.events.filter((e: any) => e.type === 'attempt').length; }
      expect([S.demo, S.step, S.q, put, S.stats, S.built.length], R.LEVELS[li].id).toEqual([false, 'intro', q, 0, stats, 0]); }
  });
  it('yolun izinli parçaları araziyi izler: yumuşak eğimli ve çoğunlukla karada', () => {
    for (const j of JOBS.filter((x) => x.job === 'rota')) for (const e of j.ok as string[]) { const [a, b] = e.split('-'), p = land.route(j.w, a!, b!); expect(Math.max(...p.map((x: any) => x.steep)), `${j.id} ${e}`).toBeLessThan(20); expect(p.filter((x: any) => x.water).length / p.length, `${j.id} ${e} su`).toBeLessThan(0.25); }
  });
  it('yol en az iki ara durak ister', () => {
    for (const j of JOBS.filter((x) => x.job === 'rota')) { for (const p of j.pins) expect(R.edge(j, j.ends[0], p) && R.edge(j, p, j.ends[1]), `${j.id} ${p}`).toBe(false); }
  });
  it('yol, çizilen hattır: düz gidiş dik yerde kalır, izinli duraklardan dolaşan hat geçer, «Yolu döşe» yalnız hat B’ye varınca çıkar', () => {
    for (const j of JOBS.filter((x) => x.job === 'rota')) {
      expect(R.flaw(j.w, j.ends.map((p: string) => XY(j.w, p).map(Math.round)), j.build), j.id).not.toBeNull();
      for (const e of j.ok as string[]) expect(R.flaw(j.w, e.split('-').map((p) => XY(j.w, p).map(Math.round)), j.build), j.id + ' ' + e).toBeNull();
    }
    const S = fresh(4); S.unlocked = 4; R.jumpTo(S, 4); act(S, 'start'); const q = R.cur(S), can = () => R.actions(S).some((x: any) => x.id === 'check');
    expect(can()).toBe(false); expect(S.ans.track).toHaveLength(1);
    // parmakla: A’dan B’ye düz çizgi elle uçulur
    const [a, b] = q.ends.map((p: string) => XY(q.w, p)), n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 20);
    for (let i = 1; i < n; i++) R.lay(S, a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n);
    expect(S.ans.track.length).toBeGreaterThan(3); expect(S.ans.track.at(-1), 'B’ye yaklaşan çizgi B’ye bağlanır').toEqual(b.map(Math.round)); expect(R.lay(S, b[0] + 30, b[1]), 'varmış hat uzatılmaz').toBe(false);
    expect(can()).toBe(true); act(S, 'check'); expect([S.why.kind, S.err, S.why.code]).toEqual(['line', 'E_SLOPE', 'E_SLOPE']);
    const U = fresh(4); U.unlocked = 4; R.jumpTo(U, 4); act(U, 'start'); const [x0, z0] = U.ans.track[0]; for (let i = 1; i <= 8; i++) R.lay(U, x0 + i * 20, z0); const n0 = U.ans.track.length;
    act(U, 'back'); expect(U.ans.track.length, '“Son parçayı sil”').toBeLessThan(n0); expect(U.ans.track.length).toBeGreaterThan(0);
    for (let i = 1; i <= 8; i++) R.lay(U, x0 + i * 20, z0); R.lay(U, x0 + 40, z0); expect(U.ans.track.length, 'geri sürüklemek siler').toBeLessThan(5);
    const T = fresh(4); T.unlocked = 4; R.jumpTo(T, 4); act(T, 'start'); act(T, 'draw-' + (T.sites.indexOf(R.cur(T).ends[1]) + 1)); act(T, 'undo'); expect([T.ans.track.length, T.at]).toEqual([1, null]);
    let k = 0; while (T.step === 'fly' && k++ < 40) act(T, good(T)); expect([T.step, T.err]).toEqual(['landed', null]);
  });
  it('su: akarsu ve delta kolu deniz sayılmaz (köprü), açık deniz sayılır', () => {
    let bridges = 0;
    for (const [w, world] of land.WORLDS.entries()) for (const r of world.rivers) for (const [x, z] of r.line) {
      if (!land.inRiver(w, x, z) || land.isSea(w, x, z)) continue; const pts = land.line(w, [[x - 30, z], [x + 30, z]]); if (pts.some((p: any) => p.bridge)) { bridges++; expect(pts.filter((p: any) => p.bridge).every((p: any) => !p.sea)).toBe(true); }
    }
    expect(bridges).toBeGreaterThan(0);
  });
  it('sayıya dokunmak (uçmak) yol çizmez; yoldayken denetlenmez', () => {
    for (const j of JOBS.filter((x) => x.job === 'rota' || x.job === 'kervan')) {
      const li = R.LEVELS.findIndex((l: any) => l.job === j.job), pins: string[] = j.pins, mids = pins.filter((p) => !j.ends.includes(p));
      for (const seq of [[], ...mids.map((a) => [a]), ...mids.flatMap((a) => mids.filter((b) => b !== a).map((b) => [a, b]))]) {
        const S = fresh(4); S.unlocked = li; R.jumpTo(S, li); act(S, 'start'); S.q = [S.q[0], j.id]; S.qi = 0; S.step = 'landed'; S.err = null; R.apply(S, { id: 'next' });
        const go = (p: string) => { act(S, 'fly-' + (S.sites.indexOf(p) + 1)); act(S, 'arrive'); };
        if (j.job === 'kervan') { go(j.ends[0]); act(S, 'load'); }
        for (const p of [...seq, j.ends[1]]) go(p);
        expect(R.cur(S).id).toBe(j.id); expect(S.ans.track, j.id + ' ' + seq).toHaveLength(1); expect(R.actions(S).some((x: any) => x.id === 'check'), j.id).toBe(false);
      }
    }
    const S = fresh(4); S.unlocked = 4; R.jumpTo(S, 4); act(S, 'start');
    act(S, 'fly-1'); expect(R.actions(S).some((x: any) => x.id.startsWith('draw-')), 'uçarken parça çekilmez').toBe(false);
  });
  it('kısa dokunuşlarla (art arda düz parçalar) hat kurulur; dik yeri kesen parça yine kalır', () => {
    for (const j of JOBS.filter((x) => x.job === 'rota')) {
      const P = (p: string) => XY(j.w, p).map(Math.round), taps = (stops: string[]) => { const S: any = { done: false, demo: false, step: 'fly', q: [j.id], qi: 0, at: null, ans: { track: [P(j.ends[0])] } };
        for (const p of stops) { const [tx, tz] = P(p); for (let k = 0; k < 30; k++) { const [x, z] = S.ans.track.at(-1), d = Math.hypot(tx - x, tz - z); if (d < 2) break; const s = Math.min(1, 80 / d), n = Math.ceil(Math.min(d, 80) / 12); const hx = x + (tx - x) * s, hz = z + (tz - z) * s; for (let i = 1; i <= n; i++) R.lay(S, x + (hx - x) * i / n, z + (hz - z) * i / n); if (Math.hypot(S.ans.track.at(-1)[0] - x, S.ans.track.at(-1)[1] - z) < 1) break; } } return S; };
      const direct = taps([j.ends[1]]); expect(R.reached(direct, j) && !R.flaw(j.w, direct.ans.track, j.build), j.id).toBe(false);
    }
  });
  it('kervan: yük doğru yerden alınır, yol çizilen hattır; yanlış yer ya da düz gidiş geçmez', () => {
    const P = (w: number, p: string) => XY(w, p).map(Math.round);
    for (const j of JOBS.filter((x) => x.job === 'kervan')) { expect(R.flaw(j.w, j.ends.map((p: string) => P(j.w, p)), j.build), j.id + ' düz hat').not.toBeNull(); expect(j.ends.map((p: string) => j.pins.includes(p))).toEqual([true, true]); }
    const li = R.LEVELS.findIndex((l: any) => l.job === 'kervan'), S = fresh(5); S.unlocked = li; R.jumpTo(S, li); act(S, 'start');
    const q = R.cur(S), n = (p: string) => 'fly-' + (S.sites.indexOf(p) + 1), has = (id: string) => R.actions(S).some((x: any) => x.id === id);
    const wrong = S.sites.find((p: string) => !q.ends.includes(p)); act(S, n(wrong)); expect(has('load')).toBe(false); act(S, 'arrive'); expect(has('check')).toBe(false);
    act(S, 'load'); expect([S.step, S.why.kind, S.err], 'yanlış kaynak yükleyince söylenir').toEqual(['landed', 'source', 'E_ADAPT']);
    act(S, 'next'); expect([R.cur(S).id, S.ans.load, S.ans.track.length], 'ilk yanlışta görev kalır').toEqual([q.id, null, 0]);
    act(S, n(wrong)); act(S, 'arrive'); act(S, 'load'); act(S, 'next'); expect(R.cur(S).id, 'ikinci yanlışta görev değişir').not.toBe(q.id);
    const T = fresh(5); T.unlocked = li; R.jumpTo(T, li); let k = 0; act(T, 'start'); while (T.step === 'fly' && k++ < 40) act(T, good(T)); expect([T.step, T.err]).toEqual(['landed', null]); expect(T.built.at(-1).data.length).toBeGreaterThan(2);
  });
  it('eski kayıt: 12. bölümde oyunu bitiren için kervan açılır', () => {
    const S = fresh(2); let n = 0; while (!(S.li === 11 && S.step === 'landed' && S.qi === S.q.length - 1) && n++ < 1000) act(S, good(S));
    S.step = 'end'; S.done = true; S.unlocked = 11; expect(R.upgrade(S)).toBe(true); expect([S.li, S.step, S.done, S.unlocked]).toEqual([12, 'intro', false, 12]);
  });
  it('defter: cümle tek başına yetmez, ölçülen kanıt da seçilir; yanlış kanıt yeni sayfa getirir ve az önceki görev hemen dönmez', () => {
    const S = fresh(6); S.unlocked = 6; R.jumpTo(S, 6); act(S, 'start'); const q = R.cur(S), seen: string[] = [];
    for (const p of R.claimPins(q.claims[q.on[0]])) { act(S, 'fly-' + (S.sites.indexOf(p) + 1)); act(S, 'arrive'); }
    act(S, 'tok-' + (S.toks.indexOf(q.on[0]) + 1)); expect(R.actions(S).some((x: any) => x.id === 'check')).toBe(false);
    act(S, 'tok-' + (S.toks.indexOf('m' + ((S.evi + 1) % 3 + 1)) + 1)); act(S, 'check'); expect(S.why.kind).toBe('evidence'); expect(S.err).toBe('E_EVIDENCE');
    for (let n = 0; n < 14; n++) { const before = S.q[S.qi]; if (S.step === 'landed') act(S, 'next'); expect(S.q[S.qi], 'tur ' + n).not.toBe(before); seen.push(S.q[S.qi]); const t = R.cur(S); for (const p of R.claimPins(t.claims[t.tok.find((c: string) => !t.on.includes(c))])) { act(S, 'fly-' + (S.sites.indexOf(p) + 1)); act(S, 'arrive'); }
      const wrong = t.tok.find((c: string) => !t.on.includes(c)); for (const p of R.claimPins(t.claims[wrong])) { act(S, 'fly-' + (S.sites.indexOf(p) + 1)); act(S, 'arrive'); } act(S, 'tok-' + (S.toks.indexOf(wrong) + 1)); act(S, 'tok-' + (S.toks.indexOf('m1') + 1)); expect(act(S, 'check')).toBe(true); }
  });
  it('tam kaydı yüklemek durumu değiştirmez (kılavuz uçuşu dahil)', () => {
    let r = 7; const rnd = () => (r = (r * 1103515245 + 12345) % 2147483648) / 2147483648;
    for (let li = 0; li < R.LEVELS.length; li++) { const S = fresh(9); S.unlocked = li; R.jumpTo(S, li);
      for (let n = 0; n < 300 && S.li === li && !S.done; n++) { const copy = JSON.parse(JSON.stringify(S)); R.upgrade(copy); expect(copy, R.LEVELS[li].id + ' ' + n + ' ' + S.step).toMatchObject(JSON.parse(JSON.stringify(S)));
        const all = R.actions(S); act(S, rnd() < 0.6 ? good(S) : all[Math.floor(rnd() * all.length)].id); } }
  });
  it('eksik alanlı kayıtlar her adımda yüklenip bölüm bitirilebilir', () => {
    const drop = ['seen', 'there', 'rot', 'dropped', 'demo', 'evi', 'lit', 'found', 'at', 'clean'];
    for (let li = 4; li < R.LEVELS.length; li++) for (const cut of [1, 3, 6]) { const S = fresh(8); S.unlocked = li; R.jumpTo(S, li); for (let n = 0; n < cut; n++) act(S, good(S));
      const old = JSON.parse(JSON.stringify(S)); for (const k of drop) delete old[k]; R.upgrade(old);
      let n = 0; while (old.li === li && !old.done && n++ < 500) expect(act(old, good(old)), R.LEVELS[li].id + ' ' + cut).toBe(true); expect(old.completed[R.LEVELS[li].id]).toBe(true); }
  });
  it('rastgele dokunan ustalık kazanamaz', () => {
    let won = 0, tries = 0;
    for (let li = 4; li < R.LEVELS.length; li++) for (let seed = 1; seed <= 40; seed++) { const S = fresh(seed), r = tools(seed * 17 + li); S.unlocked = li; R.jumpTo(S, li); act(S, 'start'); tries++;
      for (let k = 0; k < 6000 && S.li === li && !S.done; k++) { const a = R.actions(S).filter((x: any) => (!x.idle || x.id === 'arrive' || x.id.startsWith('draw-')) && x.id !== 'hint'); expect(a.some((x: any) => R.goodActions(S).has(x.id)) || R.goodActions(S).has('undo'), `${R.LEVELS[li].id} kilit`).toBe(true); R.apply(S, r.pick(a)); }
      if (S.mastered[R.LEVELS[li].id]) won++; }
    expect(won / tries).toBeLessThan(0.02);
  }, 900000);
  it('eski kayıt: 4 bölümlük oyunu bitiren oyuncu 5. bölümden sürer, yaptıkları durur', () => {
    const old: any = { v: 1, salt: 9, li: 3, plays: {}, mastered: { [PAD(3)]: true }, completed: { [PAD(1)]: true, [PAD(2)]: true, [PAD(3)]: true, [PAD(4)]: true }, stars: { [PAD(4)]: 3 }, unlocked: 3, built: [{ w: 0, site: 'vadi', build: 'yol' }], lit: [], found: ['vadi'], events: [], stats: { land: 11, wrong: 0 }, q: ['t-vadi1'], qi: 0, sites: ['vadi'], step: 'end', done: true, w: 1, hint: 0, wrongs: 0 };
    expect(R.upgrade(old)).toBe(true); expect([old.li, old.step, old.done, old.unlocked]).toEqual([4, 'intro', false, 4]); expect(old.built).toHaveLength(1); expect(old.stars[PAD(4)]).toBe(3); expect(act(old, 'start')).toBe(true);
    const mid: any = fresh(2); expect(R.upgrade(mid)).toBe(false); expect(mid.li).toBe(0);
  });
});

describe('Coğrafya Kâşifi: yeniden oynayış', () => {
  it('bağımsız iş bölümü yeniden açılınca daha önce sorulmamış iki görev gelir', () => {
    for (let li = 6; li < R.LEVELS.length; li++) { const S = fresh(5); S.unlocked = li; R.jumpTo(S, li); const first = [...S.q]; R.jumpTo(S, li); expect(S.q.filter((id: string) => !first.includes(id)), R.LEVELS[li].id).toHaveLength(2); expect(S.q).toHaveLength(first.length); }
  });
});

describe('Coğrafya Kâşifi: Türkiye örnekleri', () => {
  it('örnek yalnız kendi görevine aittir: iş türüne bağlı ya da iki görevde ortak örnek yoktur', () => {
    const own = Object.keys(tr).filter((k) => /^j\..*real/.test(k));
    for (const k of own) expect(JOBS.some((j) => k === `j.${j.id}.real`), k).toBe(true);
    expect(new Set(own.map((k) => tr[k])).size).toBe(own.length);
    // görevin konusu örnekte geçer
    const must: Record<string, RegExp> = { r1: /Vadisi/, r5: /Ovası/, a4: /delta/, n2: /yoğun/, n7: /seyrek/, k4: /kayak/, k5: /fındık/, u4: /Tünel/, u7: /teleferik/, e1: /Baraj/, e4: /Tünel/, v1: /Bafra/, v2: /Amasya/, v3: /Sinop/, v4: /pamuk/, v7: /tahıl/, v8: /çeltik/, c1: /Toroslar/, c3: /Karadeniz/, c4: /kıyı/i, c7: /İç Anadolu/ };
    expect(own.map((k) => k.split('.')[1]).sort()).toEqual(Object.keys(must).sort());
    for (const [id, re] of Object.entries(must)) expect(tr[`j.${id}.real`], id).toMatch(re);
  });
});

describe('Coğrafya Kâşifi: akarsu boyunca yol', () => {
  // İnceleme bulgusu: yol kıyıdan kıyıya zikzak yapıyor, nehir yatağından geçen çizgi sessizce kabul ediliyordu.
  const river = land.WORLDS[0].rivers[0].line, at = (i: number) => river[i] as number[];
  const state = (from: number[]) => ({ done: false, demo: false, step: 'fly', q: ['r1'], qi: 0, ans: { track: [from.map(Math.round)] } }) as any;
  const mid = Math.floor(river.length / 2), [ax, az] = at(mid), [bx, bz] = at(mid + 1), len = Math.hypot(bx - ax, bz - az), n = [-(bz - az) / len, (bx - ax) / len], side = (p: number[]) => { const c = land.reach(0, p[0], p[1]); return Math.sign((p[0] - c.cx) * c.nx + (p[1] - c.cz) * c.nz); };
  it('suyun içine çizilen nokta geldiği kıyıya alınır ve söylenir', () => {
    const c = land.reach(0, ax, az), S = state([ax + n[0] * (c.wide + 30), az + n[1] * (c.wide + 30)]);
    expect(R.lay(S, ax, az)).toBe(true); const p = S.ans.track.at(-1), d = land.reach(0, p[0], p[1]);
    expect(d.d).toBeGreaterThan(d.wide); expect(S.wet).toBe(true); expect(side(p)).toBe(side(S.ans.track[0]));
  });
  it('karşı kıyıya tek, dik bir köprüyle geçilir', () => {
    const c = land.reach(0, ax, az), S = state([ax + n[0] * (c.wide + 8), az + n[1] * (c.wide + 8)]);
    expect(R.lay(S, ax - n[0] * (c.wide + 20), az - n[1] * (c.wide + 20))).toBe(true);
    const sides = S.ans.track.map(side); expect(sides.filter((s: number, i: number) => i && s !== sides[i - 1])).toHaveLength(1);
  });
  it('suyun üstündeki başlangıca dokununca hat oraya kadar silinir', () => {
    const c = land.reach(0, ax, az), S = state([ax, az]); for (const d of [20, 34, 48]) R.lay(S, ax + n[0] * (c.wide + d), az + n[1] * (c.wide + d));
    expect(S.ans.track.length).toBeGreaterThan(2); expect(R.lay(S, ax, az)).toBe(true); expect(S.ans.track).toHaveLength(1);
  });
  const lineSetup = (id: string, seed = 2) => {
    const job = JOBS.find((j) => j.id === id), li = R.LEVELS.findIndex((l: any) => l.job === job.job), S = fresh(seed); S.unlocked = li; R.jumpTo(S, li); S.q = [S.q[0], id]; S.qi = 0; S.step = 'landed'; S.err = null; R.apply(S, { id: 'next' });
    act(S, 'start'); if (job.job === 'kervan') { act(S, 'fly-' + (S.sites.indexOf(job.ends[0]) + 1)); act(S, 'arrive'); act(S, 'load'); }
    return { S, job };
  };
  it('onarım: ilk yanlışta görev ve hattın kusursuz bölümü kalır, onarılan görev ustalık saymaz; ikinci yanlışta görev değişir', () => {
    for (const id of ['r1', 'r2', 'r3', 'r4', 'r5', 'v1', 'v4', 'v5', 'v7', 'v8']) {
      const { S, job } = lineSetup(id), B = () => 'draw-' + (S.sites.indexOf(job.ends[1]) + 1);
      act(S, B()); act(S, 'check'); expect(S.err, id).toBeTruthy(); const full = S.ans.track.length;
      act(S, 'next'); expect([R.cur(S).id, S.step], id).toEqual([id, 'fly']);
      expect(S.fixed, id + ' ileti kalan parçaya uyar').toBe(S.ans.track.length < 5 ? 'bas' : true);
      expect(S.ans.track.length, id).toBeLessThan(full); expect(R.flaw(job.w, S.ans.track, job.build), id).toBeNull(); if (job.job === 'kervan') expect(S.ans.load).toBe(job.ends[0]);
      let k = 0; const copy = JSON.parse(JSON.stringify(S)); while (copy.step === 'fly' && k++ < 60) act(copy, good(copy)); expect([copy.step, copy.err], id + ' onarılabilir').toEqual(['landed', null]); expect(copy.clean, 'onarılan görev temiz sayılmaz').not.toContain(id);
      act(S, B()); act(S, 'check'); if (S.err) { act(S, 'next'); expect(R.cur(S).id, id).not.toBe(id); }
    }
  });
  it('yarım çizilmiş hatlı kayıt yeniden yüklenince hat ve görev korunur', () => {
    for (const id of ['r3', 'v1', 'v4', 'v7', 'v8']) {
      const { S, job } = lineSetup(id), [x, z] = S.ans.track[0], [bx, bz] = XY(job.w, job.ends[1]);
      for (let i = 1; i <= 4; i++) R.lay(S, x + (bx - x) * i / 20, z + (bz - z) * i / 20);
      expect(S.ans.track.length, id).toBeGreaterThan(1);
      const saved = JSON.parse(JSON.stringify(S)); delete saved.miss; delete saved.fixed; R.upgrade(saved);
      expect([R.cur(saved).id, saved.step, saved.miss, saved.ans.track], id).toEqual([id, 'fly', 0, S.ans.track]);
      let k = 0; act(saved, 'undo'); while (saved.step === 'fly' && k++ < 60) act(saved, good(saved)); expect([saved.step, saved.err], id).toEqual(['landed', null]);
    }
  });
  it('metindeki her yön sözü araziye ve kuzeyi yukarıda haritaya uyar', () => {
    const DIR = /(batı|doğu|güney|kuzey)/i, job = (id: string) => JOBS.find((j) => j.id === id);
    // denizin bir yerden hangi yönde daha yakın olduğu (kuzey = -z)
    const coast = (w: number, p: string) => { const [x, z] = XY(w, p); for (let d = 10; d <= 500; d += 10) { if (land.isSea(w, x, z - d)) return 'kuzey'; if (land.isSea(w, x, z + d)) return 'güney'; } return ''; };
    const x = (w: number, p: string) => XY(w, p)[0], z = (w: number, p: string) => XY(w, p)[1];
    const northWorld = () => { for (const p of ['delta', 'koy']) expect(coast(1, p)).toBe('kuzey'); for (const p of ['delta', 'koy']) expect(coast(0, p)).toBe('güney'); };
    const north = (id: string) => () => { expect(job(id).w, id).toBe(1); northWorld(); };
    const westOfSouthCoast = (id: string) => () => { const j = job(id), p = j.ends[1]; expect(coast(j.w, p)).toBe('güney'); for (const o of j.pins) expect(x(j.w, p), id + o).toBeLessThanOrEqual(x(j.w, o)); };
    const CHECK: Record<string, () => void> = {
      'level.4': northWorld, 'intro.4.title': northWorld,
      'task.t-dag1': () => { expect(R.TASKS_BY['t-dag1'].w).toBe(1); northWorld(); },
      'j.r2.ask': () => expect(z(0, 'kuzey')).toBeLessThan(z(0, 'kiyi2') - 200),
      'j.r4.ask': () => { expect(coast(1, 'bati')).toBe('kuzey'); expect(x(1, 'bati')).toBeLessThan(x(1, 'ic') - 100); },
      'j.r5.ask': () => expect(x(1, 'bati')).toBeLessThan(x(1, 'koy') - 100),
      'j.o5.ask': north('o5'), 'j.o5.ok': north('o5'), 'j.o6.ask': north('o6'), 'j.d6.ask': north('d6'), 'j.d7.ask': north('d7'), 'j.n5.ask': north('n5'), 'j.n7.ask': north('n7'), 'j.k6.ask': north('k6'),
      'j.u8.ask': () => { north('u8')(); expect(x(1, 'bdag')).toBeLessThan(x(1, 'delta') - 100); },
      'j.e7.ask': north('e7'),
      'j.e7.ok': () => { const river = land.WORLDS[1].rivers[0].line; expect(river[0][1], 'akarsu güneyden gelir').toBeGreaterThan(river.at(-1)[1]); expect(z(1, 'ic')).toBeGreaterThan(z(1, 'vadi')); },
      'j.e8.ask': () => expect(z(0, 'kuzey')).toBeLessThan(z(0, 'ova') - 200),
      'j.v7.ask': westOfSouthCoast('v7'), 'j.v8.ask': westOfSouthCoast('v8'),
      'j.d9.ask': () => expect(z(0, 'kuzey')).toBeLessThan(z(0, 'gecit') - 200),
    };
    const said = Object.keys(tr).filter((k) => DIR.test(tr[k]));
    expect(said.sort(), 'yön sözü geçen her metnin bir denetimi vardır').toEqual(Object.keys(CHECK).sort());
    for (const k of said) CHECK[k]!();
    // yönün kendisi de sınanır: cümle değişirse denetim yenilenmelidir
    const WORDS: Record<string, string> = { 'j.r4.ask': 'Kuzey kıyısının batı ucundan', 'j.v7.ask': 'Güney kıyısının batısındaki', 'j.v8.ask': 'Güney kıyısının batısındaki', 'j.r2.ask': 'kuzeydeki köye', 'j.r5.ask': 'Batı ucundan', 'j.u8.ask': 'batıdaki dağ köyü', 'j.e7.ok': 'Güneyden gelen' };
    for (const [k, w] of Object.entries(WORDS)) expect(tr[k], k).toContain(w);
    for (const k of said.filter((q) => !(q in WORDS))) expect(tr[k], k).not.toMatch(/batı|doğu|güney/i);
  });
});

describe('Coğrafya Kâşifi: bulut deneyi (14. bölüm)', () => {
  const jobs = JOBS.filter((j) => j.job === 'bulut'), LI = R.LEVELS.findIndex((l: any) => l.id === ID + '-L15');
  // Sınayanın kendi ölçütü (oyunun modelinden bağımsız): rüzgârın geldiği yönde 4 birimde bir arazi okunur.
  const DIR = (j: any): [number, number] => (j.wind === 'bati' ? [1, 0] : j.wind === 'dogu' ? [-1, 0] : [0, -land.WORLDS[j.w].seaSide]);
  const look = (j: any, p: string) => { const [x, z] = XY(j.w, p), [dx, dz] = DIR(j); const n = Math.round((x * dx + z * dz + 560) / 4); // rüzgârın alana girdiği kenardan
    const h: number[] = []; for (let k = n; k >= 0; k--) h.push(Math.max(0, land.height(j.w, x - dx * k * 4, z - dz * k * 4)));
    const here = h.at(-1)!; return { ridge: Math.max(...h) - here, climb: here - Math.min(...h.slice(-19)) }; };
  const wetCard = 'u.bahce', dryCard = (j: any) => j.tok.find((t: string) => t !== wetCard) as string;
  const demo = R.demoOf('bulut');
  it('10 ayrı görev sona eklenir, her açılışta 8’i sorulur ve hepsine sıra gelir; eski bölümlerin sırası değişmez', () => {
    expect(jobs).toHaveLength(10); expect(LI).toBe(R.LEVELS.length - 1); expect(LI).toBe(13); expect(R.LEVELS[12].id).toBe(ID + '-L14');
    expect(new Set(jobs.map((j) => [...j.pins].sort().join() + j.w)).size).toBe(10); expect(new Set(jobs.map((j) => j.put[wetCard][0] + j.w)).size).toBe(10); expect(new Set(jobs.map((j) => j.put[dryCard(j)][0] + j.w)).size).toBe(10);
    expect(new Set(jobs.map((j) => j.w + j.wind)).size).toBeGreaterThanOrEqual(3); // ekin yetişen yükseklikte yalnız üç rüzgâr düzeni yağışlı yer veriyor
    const S = fresh(1); S.unlocked = LI; const asked = new Set<string>(); for (let k = 0; k < 3; k++) { R.jumpTo(S, LI); expect(S.q).toHaveLength(8); S.q.forEach((id: string) => asked.add(id)); } expect([...asked].sort()).toEqual(jobs.map((j) => j.id).sort());
  });
  it('kendinden belirgin yüksek bir sırtın ardındaki hiçbir yer yağışlı değildir (bütün yerler, bütün rüzgârlar)', () => {
    let lee = 0;
    for (const w of [0, 1]) for (const p of Object.keys({ ...land.WORLDS[w].sites, ...land.WORLDS[w].points })) for (const wind of ['deniz', 'bati', 'dogu']) {
      if (look({ w, wind }, p).ridge < 10) continue; lee++; const [x, z] = XY(w, p); expect(land.rain(w, x, z, wind), `${w} ${p} ${wind}`).toBeLessThanOrEqual(0.09); } // 10 birim = 200 m
    expect(lee).toBeGreaterThan(40);
  });
  it('her görevde tek bahçe yeri ve tek kuru düzlük vardır', () => {
    for (const j of [...jobs, demo]) { const rain = (p: string) => { const [x, z] = XY(j.w, p); return land.rain(j.w, x, z, j.wind); };
      expect(j.pins.filter((p: string) => rain(p) >= 0.22), j.id).toEqual(j.put[wetCard]); expect(j.pins.filter((p: string) => rain(p) <= 0.09 && spot(j.w, p).slope <= 5), j.id).toEqual(j.put[dryCard(j)]);
      const g = look(j, j.put[wetCard][0]); expect(g.ridge, j.id).toBeLessThan(10); expect(g.climb, j.id).toBeGreaterThanOrEqual(10); }
  });
  it('her cümle yerin durumundan kurulur: söylediği şey arazide doğrudur', () => {
    const seen = new Set<string>();
    for (const j of [...jobs, demo]) for (const p of j.pins) for (const tok of j.tok) {
      const v = R.told(j, tok, p), f = R.facts(j, p), o = look(j, p), tag = `${j.id} ${p} ${tok} ${v.key}`, k = v.key.slice('j.bulut.'.length); seen.add(k);
      expect([v.climb, v.ridge, v.left], tag).toEqual([f.climb, f.ridge, f.left]); expect(tr[v.key], tag).toBeTruthy();
      expect(k.startsWith('ok.'), tag).toBe(j.put[tok].includes(p));
      if (k === 'no.behind' || k === 'ok.lee') expect(o.ridge, tag).toBeGreaterThanOrEqual(7);
      if (k === 'ok.spent') expect(o.ridge, tag).toBeLessThan(10);
      if (k === 'no.flat') expect(o.climb, tag).toBeLessThan(7);
      if (k === 'ok.garden' || k === 'no.wet') expect(o.climb, tag).toBeGreaterThanOrEqual(4);
      if (k === 'no.slope') expect(spot(j.w, p).slope, tag).toBeGreaterThan(5);
      if (k === 'no.spent') expect(f.left, tag).toBeLessThan(50);
    }
    for (const k of ['ok.garden', 'ok.lee', 'ok.spent', 'no.behind', 'no.flat', 'no.wet', 'no.slope']) expect(seen, k).toContain(k);
    for (const k of ['j.bulut.climate', 'j.need.u.harman', 'j.need.u.kanal']) expect(tr[k], k).toBeTruthy();
    expect(tr['level.14']).toMatch(/^Ek konu/); expect(tr['intro.14.text']).toMatch(/iklim/);
  });
  it('sonuç kartının kesiti cümleyle aynı şeyi gösterir: sırt, yerin yeri ve yüksekliği (10 görev × 2 sahne)', () => {
    let scenes = 0;
    for (const j of jobs) for (const tok of j.tok) { const place = j.put[tok][0], f = R.facts(j, place), p = land.cardProfile(j.w, place, j.wind), tag = `${j.id} ${tok}`, m = (v: number) => v * 20; scenes++;
      // rüzgâr yönünde çizilen en yüksek nokta, cümledeki "daha yüksek sırt" kadardır
      expect(Math.abs(m(Math.max(...p.h.slice(0, p.at + 1)) - p.h[p.at]) - f.ridge), tag).toBeLessThanOrEqual(Math.max(10, f.ridge * 0.03));
      // işaretli nokta yerin kendisidir
      const { path, here } = land.cloud(j.w, ...XY(j.w, place), j.wind), [x, z] = XY(j.w, place); expect(Math.hypot(path[here].x - x, path[here].z - z), tag).toBeLessThanOrEqual(3); expect(p.h[p.at], tag).toBe(path[here].h);
      expect(Math.abs(p.h[p.at] - Math.max(0, land.height(j.w, x, z))) * 20, tag).toBeLessThanOrEqual(60);
    }
    expect(scenes).toBe(20);
  });
  it('bulutu izlemeden kullanılan kestirme kurallar en çok 3 görev çözer (6 görev gerekir)', () => {
    const sea = (j: any, p: string) => { const [x, z] = XY(j.w, p), s = land.WORLDS[j.w].seaSide; let d = 0; while (land.height(j.w, x, z + s * d) > 0) d += 6; return d; };
    const h = (j: any, p: string) => spot(j.w, p).h, X = (j: any, p: string) => XY(j.w, p)[0], Z = (j: any, p: string) => XY(j.w, p)[1], up = (j: any, p: string) => -(X(j, p) * DIR(j)[0] + Z(j, p) * DIR(j)[1]);
    const best = (j: any, pins: string[], f: (j: any, p: string) => number) => [...pins].sort((a, b) => f(j, b) - f(j, a))[0]!;
    const high = (j: any) => { const q = j.pins.filter((p: string) => land.height(j.w, ...XY(j.w, p)) > 10); return q.length ? q : j.pins; };
    const G: Record<string, (j: any) => string> = { denizeYakinYuksek: (j) => best(j, high(j), (a, p) => -sea(a, p)), ruzgaraYakinYuksek: (j) => best(j, high(j), up), enYuksek: (j) => best(j, j.pins, h), ikinciYuksek: (j) => [...j.pins].sort((a: string, b: string) => h(j, b) - h(j, a))[1]!,
      enAlcak: (j) => best(j, j.pins, (a, p) => -h(a, p)), denizeYakin: (j) => best(j, j.pins, (a, p) => -sea(a, p)), denizdenUzak: (j) => best(j, j.pins, sea), enDik: (j) => best(j, j.pins, (a, p) => spot(a.w, p).slope),
      sol: (j) => best(j, j.pins, (a, p) => -X(a, p)), sag: (j) => best(j, j.pins, X), ust: (j) => best(j, j.pins, (a, p) => -Z(a, p)), alt: (j) => best(j, j.pins, Z) };
    const flat = (j: any) => { const q = j.pins.filter((p: string) => spot(j.w, p).slope <= 5); return q.length ? q : j.pins; };
    const F: Record<string, (j: any) => string> = { denizdenBakincaDaginArdi: (j) => best(j, flat(j), (a, p) => look({ w: a.w, wind: 'deniz' }, p).ridge), denizdenUzak: (j) => best(j, flat(j), sea), denizeYakin: (j) => best(j, flat(j), (a, p) => -sea(a, p)), enAlcak: (j) => best(j, flat(j), (a, p) => -h(a, p)),
      enYuksek: (j) => best(j, flat(j), h), sol: (j) => best(j, flat(j), (a, p) => -X(a, p)), sag: (j) => best(j, flat(j), X), ust: (j) => best(j, flat(j), (a, p) => -Z(a, p)), alt: (j) => best(j, flat(j), Z), enDuz: (j) => best(j, flat(j), (a, p) => -spot(a.w, p).slope) };
    let worst = 0;
    for (const [a, g] of Object.entries(G)) for (const [b, f] of Object.entries(F)) { const won = jobs.filter((j) => j.put[wetCard][0] === g(j) && j.put[dryCard(j)][0] === f(j)).length; worst = Math.max(worst, won); expect(won, `${a}+${b}`).toBeLessThanOrEqual(3); }
    console.log(`kestirme kural çiftleri: ${Object.keys(G).length * Object.keys(F).length}, en çok çözülen görev: ${worst}/8; bahçe kuralı tek başına en çok ${Math.max(...Object.values(G).map((g) => jobs.filter((j) => j.put[wetCard][0] === g(j)).length))}/8`);
  });
  it('rastgele yerleştiren ya da hep aynı numaraları seçen oyuncu ustalık alamaz', () => {
    let mastered = 0;
    for (let seed = 1; seed <= 200; seed++) { const S = fresh(seed); S.unlocked = LI; R.jumpTo(S, LI); act(S, 'start'); let r = seed, n = 0; const roll = (k: number) => (r = (r * 48271) % 2147483647) % k;
      while (S.li === LI && !S.done && n++ < 600) { if (S.step !== 'fly') { act(S, 'next'); continue; }
        if (R.guessing(S, R.cur(S))) act(S, 'guess-' + (roll(3) + 1));
        const first = seed <= 100 ? roll(5) : seed % 5, second = seed <= 100 ? (first + 1 + roll(4)) % 5 : (seed + 2) % 5;
        for (const [k, i] of [[wetCard, first], [dryCard(R.cur(S)), second]] as [string, number][]) { act(S, 'tok-' + (S.toks.indexOf(k) + 1)); act(S, 'fly-' + (i + 1)); act(S, 'arrive'); act(S, 'put'); }
        expect(act(S, 'check')).toBe(true); }
      if (S.mastered[ID + '-L15']) mastered++; }
    expect(mastered).toBeLessThanOrEqual(1);
  });
  it('her iş bulutu izleyerek başlar: harflerden birine dokunmadan kart konamaz, uçulamaz', () => {
    const S = fresh(5); S.unlocked = LI; R.jumpTo(S, LI); act(S, 'start');
    for (let n = 0; n < 8 && S.li === LI && !S.done; n++) {
      expect(R.actions(S).map((a: any) => a.id).filter((id: string) => id !== 'listen' && id !== 'hint'), S.q[S.qi]).toEqual(['guess-1', 'guess-2', 'guess-3']); expect(act(S, 'fly-1')).toBe(false); expect(act(S, 'cloud')).toBe(false);
      act(S, 'guess-2'); expect(S.ans.cloud).toBe(R.probe(R.cur(S)).pin); expect(S.events).toEqual([]); expect(act(S, 'cloud')).toBe(false); while (S.step === 'fly') act(S, good(S)); act(S, 'next'); }
  });
  it('önerilen her yerde ekin yetişir: kar yok, yamaç dik değil, su değil', () => {
    for (const j of [...jobs, demo]) for (const p of j.pins) { const m = spot(j.w, p), h = land.height(j.w, ...XY(j.w, p)); // 1 birim = 20 m; kar 100 birimden yukarıda görünür
      expect(h, `${j.id} ${p} yükselti`).toBeGreaterThan(0.8); expect(h, `${j.id} ${p} yükselti`).toBeLessThanOrEqual(70); expect(m.slope, `${j.id} ${p} eğim`).toBeLessThanOrEqual(20); }
  });
  it('«dik olmayan en yüksek bahçe, rüzgârın en ilerisindeki düz yer» alışkanlığı en çok 3 görev çözer', () => {
    const down = (j: any, p: string) => { const [x, z] = XY(j.w, p); return x * DIR(j)[0] + z * DIR(j)[1]; };
    const top = (j: any, list: string[], f: (p: string) => number) => [...list].sort((a, b) => f(b) - f(a))[0];
    const won = jobs.filter((j) => j.put[wetCard][0] === top(j, j.pins.filter((p: string) => spot(j.w, p).slope < 17), (p) => spot(j.w, p).h) && j.put[dryCard(j)][0] === top(j, j.pins.filter((p: string) => spot(j.w, p).slope <= 5), (p) => down(j, p))).length;
    console.log(`en yüksek bahçe + rüzgârın en ilerisindeki düz yer: ${won}/10`); expect(won).toBeLessThanOrEqual(3);
  });
  it('yanlışta yerin kendi durumu için metin vardır, hata kodu L15’e bağlanır', () => {
    for (const k of ['some', 'behind', 'flat', 'spent', 'wet', 'mid', 'slope']) expect(tr['j.bulut.no.' + k], k).toBeTruthy();
    for (const k of ['j.cloud', 'j.bulut.head', 'j.bulut.watch', 'j.demo.cloud', 'j.demo.bulut']) expect(tr[k], k).toBeTruthy();
    expect(R.ERROR_TO_LEVEL.E_CLIMATE).toBe(ID + '-L15'); expect(manifest.errorToLevel.E_CLIMATE).toBe(ID + '-L15');
    expect(jobs.filter((j) => tr[`j.${j.id}.real`]).map((j) => j.id)).toEqual(['c1', 'c3', 'c4', 'c7']);
  });
  it('13 bölümlük sürümde oyunu bitiren kayıt yeni bölüme geçer; eski yapılar kalır', () => {
    const S = fresh(2); S.unlocked = LI; while (!S.done) act(S, good(S)); const built = S.built.length;
    const old = JSON.parse(JSON.stringify(S)); old.li = 12; old.unlocked = 12; delete old.ans.cloud; old.completed[ID + '-L15'] = undefined;
    expect(R.upgrade(old)).toBe(true); expect([old.li, old.step, old.done, old.unlocked]).toEqual([LI, 'intro', false, 13]); expect(old.built.length).toBeGreaterThanOrEqual(Math.min(built, 6));
  });
  it('her görevin rehberli adımı: cevabı göstermeyen bir yolda en çok yağacak yer seçilir, sonra bulut izlenir', () => {
    for (const j of jobs) { const p = R.probe(j); expect(p, j.id).toBeTruthy(); expect(Object.values(j.put).flat()).not.toContain(p.pin);
      for (const a of Object.values<string[]>(j.put).flat()) expect(Math.abs((XY(j.w, p.pin)[0] - XY(j.w, a)[0]) * DIR(j)[1] - (XY(j.w, p.pin)[1] - XY(j.w, a)[1]) * DIR(j)[0]), j.id).toBeGreaterThan(60);
      const [sea, climb, behind] = p.spots.map(([x, z]: number[]) => land.rain(j.w, x, z, j.wind)); expect(climb - Math.max(sea, behind), j.id).toBeGreaterThanOrEqual(0.12); }
    const S = fresh(8); S.unlocked = LI; R.jumpTo(S, LI); act(S, 'start');
    expect(R.actions(S).map((a: any) => a.id).filter((id: string) => id !== 'listen' && id !== 'hint')).toEqual(['guess-1', 'guess-2', 'guess-3']);
    const right = good(S); expect(right).toMatch(/^guess-/); expect(act(S, right)).toBe(true); expect([S.ans.guess, S.ans.cloud, S.events]).toEqual([1, R.probe(R.cur(S)).pin, []]); expect(act(S, 'cloud')).toBe(false);
    while (S.step === 'fly') act(S, good(S)); expect(S.clean.length).toBe(1); /* tahmin puanlanmaz; kart koyma öteki görevler gibi sayılır */ act(S, 'next'); expect(R.guessing(S, R.cur(S))).toBe(true);
    const orders = new Set(Array.from({ length: 30 }, (_, i) => R.guessOrder(fresh(i + 1)).indexOf(1))); expect(orders.size).toBe(3);
  });
});
