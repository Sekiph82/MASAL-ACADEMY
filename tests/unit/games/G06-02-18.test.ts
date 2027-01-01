import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
// Sürüş testleri binlerce adım oynar; yüklü makinede 5 sn yetmez.
vi.setConfig({ testTimeout: 60_000 });
import { gamesDir } from '../helpers/game-rules';

const dir = join(gamesDir, 'G06-02-18', 'game');
function load() {
  const win: any = {};
  for (const f of ['dunya.js', 'surus.js', 'isler.js', 'rules.js']) new Function('window', readFileSync(join(dir, f), 'utf8'))(win);
  new Function('window', 'location', 'crypto', 'document', readFileSync(join(dir, 'ga-kernel.js'), 'utf8'))(win, { pathname: '/' }, globalThis.crypto, {});
  return win as { DUNYA: any; SURUS: any; ISLER: any; GAME_RULES: any; GAKernel: any };
}
const { DUNYA, SURUS, ISLER, GAME_RULES: R, GAKernel } = load();
const fresh = (seed = 1) => { const H = GAKernel(R); H.api.reset(seed); return H; };
const events = (H: any, type?: string) => H.S.events.splice(0).filter((e: any) => !type || e.type === type);
/** Sığınağa kadar (ya da verilen ekrana kadar) doğru oyuncu. */
const until = (H: any, screen: string, max = 3000) => { for (let i = 0; i < max && H.S.screen !== screen; i++) H.api.step(R.bot(H.S)); expect(H.S.screen).toBe(screen); };
const setGap = (H: any, cm: number) => { while (H.S.gap < cm) H.api.step('aralik-arti'); while (H.S.gap > cm) H.api.step('aralik-eksi'); };
const atShelter = (no = 1, seed = 1) => { const H = fresh(seed); H.S.done = R.LEVELS.map((_: any, i: number) => i < no - 1); H.api.step(`level-${no}`); until(H, 'shelter'); events(H); return H; };
const predict = (H: any) => { if (H.S.step === 'tahmin') H.api.step(`tahmin-${R.job(H.S).predict}`); while (H.S.step === 'deney') H.api.step(R.seen(H.S) ? 'anladim' : 'isit'); };
/** Sığınakta doğru cevabı eylemlerle kurar (varsa "neden" sorusunu da yanıtlar). */
const buildRight = (H: any) => { predict(H); for (let i = 0; i < 90 && H.S.screen === 'shelter'; i++) H.api.step(R.solve(H.S)); };
const build = (H: any, cm: number) => { predict(H); setGap(H, cm); H.api.step('yola-cik'); if (H.S.step === 'sor') H.api.step(R.solve(H.S)); };
/** Sürüş bitene kadar (düşüş ya da karşıya geçiş). */
const rideOut = (H: any) => { for (let i = 0; i < 1500 && H.S.screen === 'ride'; i++) H.api.step(R.bot(H.S)); return H.S.screen; };
const NOS = Array.from({ length: 20 }, (_, i) => i + 1);
/** Yardımlı seviyeler (8. seviye sınavdır). */
const TAUGHT = NOS.filter((n) => n !== 8 && n <= 14);
const manifest = JSON.parse(readFileSync(join(gamesDir, 'G06-02-18', 'masal.json'), 'utf8'));
const texts = JSON.parse(readFileSync(join(dir, 'i18n', 'tr.json'), 'utf8'));

/** Kurallardan bağımsız fizik: ısınan büyür (+), soğuyan küçülür (−). */
const sizes = (option: number) => { const part = option % 2, sign = option < 2 ? 1 : -1; return part ? [0, sign] : [sign, 0]; };
const loosens = (o: number) => { const [outer, inner] = sizes(o); return outer - inner > 0; };
/** 0 topu ısıt, 1 halkayı ısıt, 2 topu soğut, 3 halkayı soğut → delik ile top arasındaki pay nasıl değişir. */
const room = (o: number) => { const [ball, ring] = sizes(o); return ring - ball; };
const truth: Record<string, (c: any, v: number) => boolean> = {
  kopru: (c, v) => v === c.dT * 0.1,
  // Parça güneş kadar uzar; uzaması boşluğunu aşan ek yeri sıkışır.
  ray: (c, v) => c.sun[v] - c.gap[v] > 0,
  // Dıştakini ısıtmak (0) ya da içtekini soğutmak (3) gevşetir.
  kavanoz: (c, v) => ISLER.digits(v, 5, 2).every((o: number) => o < 4 && loosens(o) && (c.only === undefined || (o < 2 ? 0 : 1) === c.only)),
  halka: (c, v) => ISLER.digits(v, 5, 2).every((o: number, i: number) => o < 4 && (c.want[i] ? room(o) > 0 : room(o) < 0)),
  // Isındıktan sonra 196 L güvenlik çizgisinde; 200 L'lik kapalı bidonda üstte hava payı kalır.
  bidon: (c, v) => 176 + 2 * v + (2 * c.dT) / 10 === 196,
  // Balon: ısınan taş büyütür, soğuk taş küçültür; sonunda delik boyunda (1) olmalı.
  balon: (c, v) => v + ({ hot: 1, cold: -1, same: 0 } as any)[c.env] === 1,
  // 100 °C soğumada 1 m'lik parçanın kısalması (mm): alüminyum 2,3 · bakır 1,7 · çelik 1,2 · cam 0,9.
  kablo: (c, v) => {
    const mm: any = { alu: 2.3, bakir: 1.7, celik: 1.2, cam: 0.9 }, order = ISLER.digits(v, 4, 3).map((d: number) => mm[c.set[d - 1]]);
    return order.every((x: number, i: number) => x !== undefined && (i === 0 || (c.dir === 'artan' ? x > order[i - 1] : x < order[i - 1])));
  },
  levha: (c, v) => v * 10 === c.dT,
  // 80 m çelik 10 °C'de 1 cm; yarı boy yarısı, iki kat boy iki katı uzar. Üç kiriş ayrı yuvaya.
  kiris: (c, v) => { const d = ISLER.digits(v, 5, 3); return new Set(d).size === 3 && d.every((k: number, i: number) => k < 4 && c.gaps[k] * 800 === [40, 80, 160][i] * c.dT); },
  // Sıkacak ya da saracak parça ısıtılır, içine girecek parça soğutulur, tam ölçülü olana dokunulmaz.
  percin: (c, v) => ISLER.digits(v, 4, 2).every((k: number, i: number) => k === ({ percin: 0, cember: 0, pim: 1, takoz: 2 } as any)[c.parts[i]]),
  mandal: (c, v) => { const [a, b, n] = ISLER.digits(v, 4, 3), mm = [2, 1, 0]; return a < 3 && b < 3 && n > 0 && mm[a] * n === c.need[0] && mm[b] * n === c.need[1]; },
  boru: (c, v) => { const d = ISLER.digits(v, 3, 8); return [0, 4].every((o, r) => d.slice(o, o + 4).reduce((a: number, p: number) => a + [0, 1, 3][p], 0) * 10 === c.dT[r]); },
  // 0 °C 2. çizgi, 50 °C 12. çizgi: aradaki her derece eşit yükseltir.
  termo: (c, v) => v === 2 + (c.T * (12 - 2)) / 50,
  // Her ray kendi boyu kadar uzar (80 m, 10 °C: 1 cm); uçlar o kadar ileri çizilir.
  derz: (c, v) => ISLER.digits(v, 16, 2).every((x: number, i: number) => (x - 4) * 800 === c.len[i] * c.dT),
  // Genleşmeye yer bırakmayan yerlerin hepsi onarılır, sağlam yere dokunulmaz.
  onar: (c, v) => ISLER.digits(v, 2, 6).every((x: number, i: number) => !!x === c.bad.includes(i)),
  // Dıştaki ısıtılır (büyür) ya da içteki soğutulur (küçülür); gereken saniye kadar.
  mesale: (c, v) => ISLER.digits(v, 13, 2).every((o: number, i: number) => { if (!o) return false; const x = o - 1, outer = x < 6, torch = Math.floor(x / 3) % 2 === 0, it = c.items[i]; return outer === torch && (it.only === undefined || it.only === (torch ? 0 : 1)) && (x % 3) + 1 === it.need; }),
  // Aralık öğlenki uzama kadardır: azı sıkışır, fazlası gece levhayı aşar.
  tek: (c, v) => ISLER.digits(v, 12, 2).every((g: number, i: number) => g * 10 >= (i + 1) * c.up && g * 10 + (i + 1) * c.down <= (i + 1) * (c.up + c.down)),
  // Kanıt kartları: savunmadaki maddede aynı yöndeki değişimi gösterenler.
  kanit: (c, v) => {
    const proof: any = { derz: ['uzun', 'rayYaz'], bidon: ['benzinGunes', 'suSise'], balon: ['balonBuz', 'siseBalon'], tel: ['telKis', 'demirBuz'], termo: ['suSise', 'benzinGunes'], kapak: ['kapakSu', 'rayYaz'] };
    const picked = ISLER.digits(v, 2, 6).flatMap((x: number, i: number) => (x ? [c.cards[i]] : []));
    return picked.length === 2 && picked.every((p: string) => proof[c.claim].includes(p));
  },
  // Isınan uzar (1), soğuyan kısalır (2), sıcaklığı değişmeyen aynı kalır (3).
  son: (c, v) => ISLER.digits(v, 4, 4).every((d: number, i: number) => d === (c.parts[i].t === 1 ? 1 : c.parts[i].t === -1 ? 2 : 3)),
  liman: (c, v) => { const [cover, fill, air] = ISLER.digits(v, 32, 3); return cover * 10 === c.t[0] && 176 + 2 * fill - (2 * c.t[1]) / 10 === 186 && 70 + air - c.t[2] / 10 === 90 && 176 + 2 * fill <= 196; },
};
const values = (job: any): number[] => {
  if (job.type === 'mark') return Array.from({ length: job.max - job.min + 1 }, (_, i) => job.min + i);
  if (job.type === 'pick') return [0, 1, 2];
  if (job.type === 'order') return [1, 2, 3].flatMap((a) => [1, 2, 3].flatMap((b) => [1, 2, 3].map((c) => ISLER.pack([a, b, c], 4)))).filter((v) => new Set(ISLER.digits(v, 4, 3)).size === 3);
  if (job.type === 'sec') return Array.from({ length: 25 }, (_, i) => i);
  if (['nokta', 'esle', 'istasyon', 'ocak', 'boru', 'ciz', 'onar', 'mesale', 'tek', 'kanit', 'son'].includes(job.type)) return Array.from({ length: job.max + 1 }, (_, i) => i);
  const [a, b, c] = job.limits.map(([lo, hi]: number[]) => Array.from({ length: hi - lo + 1 }, (_, i) => lo + i));
  return a.flatMap((x: number) => b.flatMap((y: number) => c.map((z: number) => ISLER.pack([x, y, z], 32))));
};

describe('G06-02-18 sürüş', () => {
  const run = (course: string, opts: any = {}, input?: (w: any) => any, seconds = 120) => {
    const w = SURUS.make(course, opts); const ev: string[] = [];
    for (let i = 0; i < 60 * seconds && !w.crash && !w.end; i++) { SURUS.tick(w, input ? input(w) : SURUS.pilot(w)); ev.push(...w.ev.splice(0).map((e: any) => e.k)); }
    return { w, ev };
  };
  it('aynı girdi aynı inişi verir', () => {
    expect(JSON.stringify(run('serbest').w)).toBe(JSON.stringify(run('serbest').w));
  });
  it('yardımcı 1 km serbest inişi bitirip gemiye konar', () => {
    const { w, ev } = run('serbest');
    expect(w.crash).toBe(null); expect(ev).toContain('ship'); expect(w.s).toBeGreaterThan(1004);
    for (const k of ['jump', 'land', 'grind', 'boom']) if (k !== 'jump') expect(ev).toContain(k);
  });
  it('duran (eğri çizip yavaşlayan) sürücüyü kül yakalar ve iki saniyede bitirir', () => {
    const { w, ev } = run('ders', {}, (w) => ({ x: DUNYA.lavaAt(DUNYA.COURSES.ders, w.x, w.s) ? 0 : Math.sin(w.t * 9) }), 60);
    expect(w.crash).not.toBe(null);
    const still = run('ders', { v: 3.2, gap: 6 }, () => ({ x: 1 }), 10);
    expect(still.ev).toContain('ashIn'); expect(still.w.crash).toBe('kul'); expect(ev.length).toBeGreaterThan(0);
  });
  it('lavda üç saniye tahtayı yakar', () => {
    const C = DUNYA.COURSES.ders, l = C.lava[0];
    const w = SURUS.make('ders', { s: l[0] + 4, v: 6, gap: 200 });
    let t = 0;
    for (; t < 600 && !w.crash; t++) { w.x = DUNYA.lavaX(C, l, w.s); w.v = 6; SURUS.tick(w, {}); }
    expect(w.crash).toBe('yandi'); expect(t / 60).toBeGreaterThan(2); expect(t / 60).toBeLessThan(3.2);
  });
  it('yarım kalan dönüş ve çok sert iniş düşürür', () => {
    const land = (patch: any) => { const w = SURUS.make('ders', { s: 20, gap: 300 }); Object.assign(w, { air: true, airT: 0.5, y: w.y + 0.01, ...patch }); for (let i = 0; i < 90 && w.air && !w.crash; i++) SURUS.tick(w, {}); return w.crash; };
    expect(land({ vy: -30 })).toBe('sert');
    expect(land({ vy: -9, spin: 3.14 })).toBe('donus');
    expect(land({ vy: -7 })).toBe(null);
  });
  it('köprü: doğru aralık taşır; dar aralık büker, geniş aralık takar', () => {
    const cross = (why: string | null) => run('ders', { s: 206, v: 19, gap: 60, bridge: { ok: !why, under: why === 'bukuldu', why } }, undefined, 20).w;
    expect(cross(null).crash).toBe(null); expect(cross(null).s).toBeGreaterThan(DUNYA.COURSES.ders.bridge.b);
    expect(cross('bukuldu').crash).toBe('bukuldu'); expect(cross('aralik').crash).toBe('aralik');
  });
  it('her yamaçta yardımcı sığınağa ve sona varır', () => {
    for (const id of ['ray', 'tunel', 'yarik', 'ucurum', 'yan', 'kablo', 'liman']) {
      const C = DUNYA.COURSES[id];
      const first = SURUS.make(id);
      for (let i = 0; i < 3600 && !first.crash && first.s < C.shelter; i++) SURUS.tick(first, SURUS.pilot(first));
      expect([id, first.crash]).toEqual([id, null]);
      const { w } = run(id, { s: C.shelter + 1, v: 19, gap: 34, bridge: C.bridge ? { ok: true } : null }, undefined, 40);
      expect([id, w.crash]).toEqual([id, null]); expect(w.s).toBeGreaterThanOrEqual(C.len);
    }
  });
  it('yeni tehlikeler: yarık zıplanmazsa, kiriş eğilinmezse, yan kül terk edilmezse bitirir', () => {
    const go = (id: string, s: number, input: any, x?: number) => { const w = SURUS.make(id, { s, v: 16, gap: 300 }); if (x !== undefined) w.x = x; for (let i = 0; i < 400 && !w.crash; i++) { if (x !== undefined) w.x = DUNYA.centre(DUNYA.COURSES[id], w.s) + x; SURUS.tick(w, input); } return w.crash; };
    expect(go('yarik', 60, {})).toBe('yarik');
    expect(go('tunel', 90, {})).toBe('tavan');
    expect(go('yan', 80, {}, 8)).toBe('kul');
  });
});

describe('G06-02-18 seviyeler', () => {
  it('doğru oyuncu bütün seviyeleri bitirir; her birinde yardımsız geçiş vardır', () => {
    const H = fresh(); const all: any[] = [];
    for (let i = 0; i < 60000 && H.api.status() === 'playing'; i++) { H.api.step(R.bot(H.S)); all.push(...events(H)); }
    expect(H.api.status()).toBe('won');
    const done = all.filter((e) => e.type === 'level_completed');
    expect(done.map((e) => e.payload.levelId)).toEqual(R.LEVELS.map((l: any) => l.id));
    for (const e of done) expect(e.payload.tasksIndependentCorrect).toBeGreaterThanOrEqual(1);
    expect(all.filter((e) => e.type === 'attempt').every((e) => e.payload.correct)).toBe(true);
  });
  it('her cevabın doğruluğu bağımsız fizikle aynıdır; hata kodları işin kodlarıdır', () => {
    for (const job of ISLER.JOBS) for (const c of job.conds) {
      const right = values(job).filter((v) => job.judge(c, v) === null);
      // İki parçalı işlerde her parça için iki doğru yol vardır (ısıtmak ya da soğutmak); öbür işlerde tek cevap.
      if (job.type === 'boru') expect(right.length).toBeGreaterThan(0); else expect([job.id, right.length]).toEqual([job.id, job.type === 'sec' ? (c.only === undefined ? 4 : 1) : job.type === 'mesale' ? c.items.reduce((a: number, x: any) => a * (x.only === undefined ? 2 : 1), 1) : 1]); expect(right).toContain(job.right(c));
      for (const v of values(job)) expect([job.id, v, truth[job.id](c, v)]).toEqual([job.id, v, job.judge(c, v) === null]);
      for (const v of values(job)) { const code = job.judge(c, v); if (code) expect(job.errors).toContain(code); }
    }
  });
  it('yanlış cevabın nedeni doğrudur: az olana dar, çok olana geniş kodu', () => {
    const job = (id: string) => ISLER.JOBS.find((j: any) => j.id === id);
    for (const [id, under, over] of [['kopru', 'E_ARALIK_DAR', 'E_ARALIK_GENIS'], ['bidon', 'E_SIVI_EKSIK', 'E_SIVI_TASTI']]) {
      const j = job(id); for (const c of j.conds) { const r = j.right(c); expect(r).toBeGreaterThan(j.min); expect(r).toBeLessThan(j.max); expect(j.judge(c, r - 1)).toBe(under); expect(j.judge(c, r + 1)).toBe(over); }
    }
    // Balon: seçilen balon sonunda delikten küçükse sızdırır, büyükse sığmaz.
    const bal = job('balon');
    for (const c of bal.conds) for (const v of [0, 1, 2]) {
      const end = v + ({ hot: 1, cold: -1, same: 0 } as any)[c.env];
      expect(bal.judge(c, v)).toBe(end === 1 ? null : end < 1 ? 'E_AZ_SIS' : 'E_COK_SIS');
    }
    // Ray: güneşler aynıysa belirleyen boşluk, boşluklar aynıysa güneştir.
    const ray = job('ray');
    for (const c of ray.conds) for (const v of [0, 1, 2]) if (v !== ray.right(c)) expect(ray.judge(c, v)).toBe(new Set(c.sun).size === 1 ? 'E_DERZ_BOSLUK' : 'E_DERZ_SICAKLIK');
    const wire = job('kablo');
    for (const c of wire.conds) { const r = ISLER.digits(wire.right(c), 4, 3); expect(wire.judge(c, ISLER.pack([...r].reverse(), 4))).toBe('E_TEL_SIRA_TERS'); expect(wire.judge(c, ISLER.pack([r[1], r[0], r[2]], 4))).toBe('E_TEL_SIRA'); }
    const pair = job('kavanoz');
    expect(pair.judge({ swap: 0 }, ISLER.pack([1, 0], 5))).toBe('E_ICI_ISITTI');
    expect(pair.judge({ swap: 0 }, ISLER.pack([2, 0], 5))).toBe('E_DISI_SOGUTTU');
    const ring = job('halka'), d = { want: [1, 0] };
    expect(ring.judge(d, ISLER.pack([0, 0], 5))).toBe('E_TOP_BUYUDU');
    expect(ring.judge(d, ISLER.pack([3, 0], 5))).toBe('E_HALKA_DARALDI');
    expect(ring.judge(d, ISLER.pack([1, 1], 5))).toBe('E_HALKA_DARALDI');
    expect(ring.judge(d, ISLER.pack([1, 2], 5))).toBe('E_TOP_BUYUDU');
  });
  it('yanlış kurulum da yola çıkar: sonucu her işte iniş gösterir', () => {
    for (const no of NOS) {
      const H = atShelter(no); predict(H);
      const job = R.job(H.S), c = R.cond(H.S);
      H.S.gap = values(job).find((v) => job.ready(v) && job.judge(c, v) !== null)!; H.S.set = 7; H.S.tried = 3; H.api.step('yola-cik');
      if (H.S.step === 'sor') H.api.step(`sor-${[...Array(job.ask.n).keys()].find((i) => R.askText(H.S, i) === R.askRight(H.S))}`);
      expect([job.id, H.S.screen]).toEqual([job.id, 'ride']);
      expect([job.id, rideOut(H)]).toEqual([job.id, 'crash']); expect(texts[`why.${H.S.why}`] ?? texts[`why.${H.S.why}.which`]).toBeTruthy(); H.api.step('devam');
      expect([job.id, H.S.screen]).toEqual([job.id, 'shelter']); expect([job.id, JSON.stringify(R.cond(H.S)) !== JSON.stringify(c)]).toEqual([job.id, true]); expect([job.id, R.help(H.S) > 0]).toEqual([job.id, job.phase !== 'exam']); expect(H.S.done[no - 1]).toBe(false);
    }
  });
  it('her turda "neden" sorusu sorulur; yanlış yanıt tur saydırmaz', () => {
    for (const no of NOS.filter((n) => R.LEVELS[n - 1] && ISLER.JOBS[n - 1].ask)) {
      const H = atShelter(no); predict(H); for (let i = 0; i < 90 && H.S.step !== 'sor'; i++) H.api.step(R.solve(H.S));
      expect([no, H.S.step]).toEqual([no, 'sor']);
      const n = R.job(H.S).ask.n, wrong = [...Array(n).keys()].find((i) => R.askText(H.S, i) !== R.askRight(H.S))!;
      H.api.step(`sor-${wrong}`);
      expect([H.S.screen, H.S.step, H.S.round]).toEqual(['shelter', 'yanlis', 0]); expect([no, H.S.wrong, !!texts[`why.${H.S.wrong}`]]).toEqual([no, H.S.wrong, true]);
      expect(R.LEVELS[no - 1].errors).toContain(H.S.wrong);
      const job = R.job(H.S);
      for (let form = 0; form < (job.ask.variants || 1); form++) { const f = job.ask.variants ? form : ''; expect(texts[`job.${job.id}.ask${f}`]).toBeTruthy(); for (let i = 0; i < n; i++) expect(texts[`job.${job.id}.sor${job.ask.keys ? '' : f}${i}`]).toBeTruthy(); }
    }
  });
  it('liman: yalnız yanında durulan nesne ayarlanır ve denenir', () => {
    const H = atShelter(8);
    const ids = () => H.api.legalActions().map((a: any) => a.id);
    expect(ids()).toEqual(expect.arrayContaining(['uc-0-arti', 'git-1', 'git-2', 'dene']));
    expect(ids().some((i: string) => /^uc-[12]/.test(i))).toBe(false);
    H.api.step('dene'); expect(ids()).not.toContain('dene'); H.api.step('git-2');
    expect(ids()).toEqual(expect.arrayContaining(['uc-2-arti', 'git-0', 'dene']));
  });
  it('üç turda yardım azalır: 2, 1, 0; 8. seviye baştan yardımsız ve gözlemsiz', () => {
    for (const no of TAUGHT) {
      const H = atShelter(no); expect(H.S.step).toBe('tahmin'); const helps: number[] = [];
      const rounds = R.job(H.S).twice ? 4 : 3;
      for (let round = 0; round < rounds; round++) { helps.push(R.help(H.S)); buildRight(H); expect(rideOut(H)).toBe(round < rounds - 1 ? 'passed' : 'done'); if (round < rounds - 1) { H.api.step('devam'); expect(H.S.step).toBe('ayar'); } }
      expect([no, helps]).toEqual([no, rounds === 4 ? [2, 1, 0, 0] : [2, 1, 0]]);
    }
    const H = atShelter(8); expect(R.help(H.S)).toBe(0); expect(H.S.step).toBe('ayar'); buildRight(H); expect(rideOut(H)).toBe('passed'); expect(H.S.done[7]).toBe(false);
    H.api.step('devam'); expect(R.help(H.S)).toBe(0); buildRight(H); expect(rideOut(H)).toBe('done');
  });
  it('yapışan kapak her turda başka araçla açılır: doğru cevap değişir', () => {
    const job = ISLER.JOBS.find((j: any) => j.id === 'kavanoz');
    expect(job.right(job.conds[1])).not.toBe(job.right(job.conds[2]));
    for (const c of job.conds) if (c.only !== undefined) for (const d of ISLER.digits(job.right(c), 5, 2)) expect(d >> 1).toBe(c.only);
  });
  it('seviye yeniden açılınca başka koşullu görevle başlar; numarayla atlama doğru seviyeye gider', () => {
    const H = atShelter(4); const first = R.cond(H.S); H.api.step('geri'); H.api.step('level-4'); until(H, 'shelter');
    expect(R.cond(H.S)).not.toEqual(first);
    const H2 = fresh(); R.jumpTo(H2.S, 5); expect(H2.S.li).toBe(5);
  });
  it('rastgele seçimle tur geçmek 1/12\'den, ustalık %2\'den seyrektir', () => {
    for (const job of ISLER.JOBS) {
      const c = job.conds[0], allowed = (v: number) => c.only === undefined || ISLER.digits(v, 5, 2).every((o: number) => o >> 1 === c.only);
      const open = values(job).filter((v) => job.ready(v) && allowed(v)), right = open.filter((v) => job.judge(c, v) === null);
      const round = right.length / open.length / (job.ask?.n || 1);
      expect([job.id, round <= 1 / 12]).toEqual([job.id, true]);
      expect([job.id, round ** (job.phase === 'exam' ? 2 : 3) < 0.02]).toEqual([job.id, true]);
    }
  });
});

describe('G06-02-18 öğretim', () => {
  it('sığınakta saat ve kül durur', () => {
    const H = atShelter();
    expect(H.S.w).toBe(null);
    const before = H.api.snapshot(); for (let i = 0; i < 40; i++) { H.api.step('bekle'); R.tik(H.S, {}); }
    expect(H.api.snapshot().w).toBe(null); expect(H.S.screen).toBe(before.screen);
  });
  it('hata kodları manifestle aynı ve her seviyede tahmin hatası ayrı kodlanır', () => {
    expect(manifest.levels.map((l: any) => l.errorCodes)).toEqual(R.LEVELS.map((l: any) => l.errors));
    expect(manifest.errorToLevel).toEqual(R.ERROR_TO_LEVEL);
    // Her hata kodu tek seviyeye aittir.
    expect(Object.keys(R.ERROR_TO_LEVEL)).toHaveLength(ISLER.JOBS.reduce((a: number, j: any) => a + j.errors.length, 0));
    for (const no of TAUGHT) {
      const H = atShelter(no); const miss = R.job(H.S).predict === 'uzar' ? 'kisalir' : 'uzar';
      H.api.step(`tahmin-${miss}`);
      expect(events(H, 'attempt').map((e: any) => e.payload.errorCode)).toEqual([R.LEVELS[no - 1].errors[0]]);
    }
  });
  it('üretilebilen her hata kodunun ve arızanın başlığı ve açıklaması vardır', () => {
    const codes = new Set<string>(), faults = new Set<string>();
    for (const job of ISLER.JOBS as any[]) {
      job.errors.forEach((e: string) => codes.add(e));
      if (job.ask) [job.ask.code].flat().forEach((e: string) => codes.add(e));
      for (const c of job.conds) for (const v of values(job)) {
        if (!job.ready(v)) continue;
        const code = job.judge(c, v);
        if (code === null) continue;
        codes.add(code); faults.add(job.fault(c, v));
        expect([job.id, code, job.errors.includes(code)]).toEqual([job.id, code, true]);
      }
    }
    for (const k of [...codes, ...faults]) expect([k, !!texts[`why.${k}`] || k === 'liman', !!texts[`why.${k}.title`]]).toEqual([k, true, true]);
  });
  it('kodda yazılı her metin anahtarı vardır ve işlerin giriş cümlesi ekrana basılır', () => {
    const main = readFileSync(join(dir, 'main.js'), 'utf8');
    for (const [, key] of main.matchAll(/\bt\('([A-Za-z0-9_.]+)'/g)) expect([key, !!texts[key]]).toEqual([key, true]);
    for (const [, key] of readFileSync(join(dir, 'index.html'), 'utf8').matchAll(/data-i18n(?:-label)?="([^"]+)"/g)) expect([key, !!texts[key]]).toEqual([key, true]);
    expect(main).toContain('`${k}.intro`');
    for (const job of ISLER.JOBS as any[]) {
      // Liman sınav ekranında üç iş listelenir; ayrı giriş cümlesi yoktur.
      if (job.type !== 'uc') expect([job.id, !!texts[`job.${job.id}.intro`]]).toEqual([job.id, true]);
      if (job.ask) {
        const forms = job.ask.variants || 1;
        for (let f = 0; f < forms; f++) {
          const form = job.ask.variants ? f : '';
          expect([job.id, f, !!texts[`job.${job.id}.ask${form}`]]).toEqual([job.id, f, true]);
          for (let i = 0; i < job.ask.n; i++) expect([job.id, f, i, !!texts[`job.${job.id}.sor${job.ask.keys ? '' : form}${i}`]]).toEqual([job.id, f, i, true]);
          if (job.ask.keys) expect([job.id, f, !!texts[`job.${job.id}.askWhy${f}`]]).toEqual([job.id, f, true]);
        }
      }
    }
  });
  it('alçak ve yüksek bayrak, az ve fazla süre, değişmeyen parça ayrı gerekçe alır', () => {
    const job = (id: string) => (ISLER.JOBS as any[]).find((j) => j.id === id);
    const termo = job('termo'), T = { T: 30 };
    expect([termo.judge(T, 5), termo.fault(T, 5)]).toEqual(['E_OLCEK_ALCAK', 'erken']);
    expect([termo.judge(T, 11), termo.fault(T, 11)]).toEqual(['E_OLCEK', 'kazan']);
    expect([termo.judge(T, 6), termo.fault(T, 6)]).toEqual(['E_OLCEK_KAYDI', 'erken']);
    const mesale = job('mesale'), c = { items: [{ kind: 'ring', need: 2 }, { kind: 'plug', need: 2 }] };
    const hold = (sec: number) => 1 + sec - 1;
    expect(mesale.judge(c, ISLER.pack([hold(1), hold(2)], 13))).toBe('E_SURE');
    expect(mesale.judge(c, ISLER.pack([hold(3), hold(2)], 13))).toBe('E_SURE_FAZLA');
    const son = job('son'), p = { parts: [['beam', 0], ['pipe', 1], ['drum', 1], ['balloon', 1]].map(([kind, t]) => ({ kind, t })) };
    expect(son.judge(p, ISLER.pack([1, 1, 1, 1], 4))).toBe('E_SON_AYNI');
  });
  it('şansla bulunabilen işlerde ustalık iki farklı yardımsız görev ister', () => {
    for (const no of [2, 6, 19]) {
      const H = atShelter(no); let alone = 0, cases = new Set<string>();
      for (let i = 0; i < 8 && !H.S.done[no - 1]; i++) {
        if (R.help(H.S) === 0) { alone++; cases.add(JSON.stringify(R.cond(H.S))); }
        buildRight(H); rideOut(H); if (!H.S.done[no - 1]) H.api.step('devam');
      }
      expect([no, H.S.done[no - 1], alone, cases.size]).toEqual([no, true, 2, 2]);
    }
  });
  it('her işin metinleri tamdır', () => {
    for (const job of ISLER.JOBS) {
      const keys = ['name', 'title', ...(job.id === 'halka' ? ['task10', 'task01', 'task11', 'task00'] : job.id === 'liman' ? ['at0', 'at1', 'at2'] : job.id === 'balon' ? ['task_hot', 'task_cold', 'task_same'] : job.id === 'kablo' ? ['task_azalan', 'task_artan'] : job.id === 'kanit' ? job.conds.map((c: any) => `task_${c.claim}`) : ['task']), ...(job.phase === 'exam' ? [] : ['hint']), 'help', 'go', 'goal', 'done', 'pass', 'passTitle'];
      if (job.observe) keys.push('intro', 'predict', 'opt.uzar', 'opt.kisalir', 'opt.ayni', 'test', 'heat', 'obs10', 'obs20');
      if (job.inRide) keys.push('ride');
      if (job.ask) keys.push(job.ask.variants ? 'ask0' : 'ask');
      for (const k of keys) expect([job.id, k, !!texts[`job.${job.id}.${k}`]]).toEqual([job.id, k, true]);
    }
  });
  it('yardımlı geçiş ustalık vermez: son tur hatalıysa bir tur daha gerekir', () => {
    const H = atShelter(); for (let i = 0; i < 2; i++) { buildRight(H); expect(rideOut(H)).toBe('passed'); H.api.step('devam'); }
    build(H, 1); expect(rideOut(H)).toBe('crash'); H.api.step('devam'); expect(R.help(H.S)).toBeGreaterThan(0);
    buildRight(H); expect(rideOut(H)).toBe('passed'); expect(H.S.done[0]).toBe(false);
    H.api.step('devam'); expect(R.help(H.S)).toBe(0); buildRight(H); expect(rideOut(H)).toBe('done'); expect(H.S.done[0]).toBe(true);
  });
  it('doğru kurulan yapıda üç düşüşten sonra ders sayılır', () => {
    const H = atShelter(); build(H, 3);
    for (let i = 0; i < 3; i++) { H.S.w.crash = 'kaya'; R.tik(H.S, {}); expect(H.S.screen).toBe('crash'); H.api.step('devam'); }
    expect(H.S.screen).toBe('passed'); expect(H.S.note).toBe('sayildi');
    expect(events(H, 'attempt').filter((e: any) => e.payload.stepId === 'kur')).toHaveLength(1);
  });
  it('serbest iniş yalnız seviye bitince açılır ve 10 dakikadır', () => {
    const H = fresh();
    expect(H.api.legalActions().map((a: any) => a.id)).not.toContain('serbest');
    for (let i = 0; i < 4000 && !H.S.done[0]; i++) H.api.step(R.bot(H.S));
    expect(H.S.free).toBe(600);
    H.api.step('serbest'); expect(H.S.screen).toBe('free'); H.api.step('egil'); expect(H.S.free).toBeLessThan(600);
  });
  it('süre bitince menü yeni 10 dakika vermez; bitiş ekranında level düğmeleri vardır', () => {
    const H = fresh(); for (let i = 0; i < 4000 && !H.S.done[0]; i++) H.api.step(R.bot(H.S));
    H.api.step('serbest'); H.S.free = 0.05; for (let i = 0; i < 20 && H.S.screen === 'free'; i++) H.api.step('bekle');
    expect(H.S.screen).toBe('freeOver');
    expect(H.api.legalActions().map((a: any) => a.id)).toEqual(['level-1', 'level-2', 'geri', 'bekle']);
    H.api.step('geri'); expect(H.api.legalActions().map((a: any) => a.id)).not.toContain('serbest');
  });
  it('seviyeler sırayla açılır', () => {
    expect(fresh().api.legalActions().map((a: any) => a.id)).not.toContain('level-2');
  });
});

describe('G06-02-18 kayıt', () => {
  const open = (snap: any) => { const H = fresh(1); const kept = R.migrate(snap); if (kept) H.api.restore(kept); return H; };
  const play = (H: any, n = 400) => { for (let i = 0; i < n && H.api.status() === 'playing'; i++) H.api.step(R.bot(H.S)); };
  it('kayıt her zaman menüden açılır; biten seviye, tur ve serbest süre korunur', () => {
    const H = fresh(7);
    for (let i = 0; i < 9000 && !(H.S.done[0] && H.S.li === 1 && H.S.round >= 1 && H.S.screen === 'shelter'); i++) H.api.step(R.bot(H.S));
    const snap = H.api.snapshot(), H2 = open(snap);
    expect(H2.S.screen).toBe('menu'); expect(H2.S.w).toBe(null); expect(H2.S.done).toEqual(snap.done); expect(H2.S.free).toBe(snap.free);
    H2.api.step('level-2'); expect(H2.S.round).toBe(snap.round); expect(H2.S.stats).toEqual(snap.stats);
    until(H2, 'shelter'); expect(H2.S.step).toBe('ayar');
    // Üç yeniden açılış üst üste hiçbir şey kaybettirmez.
    let H3 = H2; for (let i = 0; i < 3; i++) { H3 = open(H3.api.snapshot()); expect(H3.S.done).toEqual(snap.done); expect(H3.S.prog[1].round).toBe(snap.round); }
  });
  it('bozuk kayıt donmaz: her alan doğrulanır', () => {
    const H = fresh(3); for (let i = 0; i < 300; i++) H.api.step(R.bot(H.S));
    const good = H.api.snapshot();
    const broken: any[] = [{ screen: 'shelter', done: [] }, { done: [true] }, { ...good, li: 99 }, { ...good, screen: 'yok' }, { ...good, w: { c: 'yok' } }, { ...good, screen: 'passed', built: null }, { ...good, screen: 'ride', w: null }, { ...good, used: 'x', prog: { 0: { round: -4 } }, free: 'çok', best: -1, stats: null, q: NaN, gap: 1e9 }];
    for (const snap of broken) {
      const H2 = open(snap);
      expect(H2.S.screen).toBe('menu'); expect(H2.S.w).toBe(null); expect(Number.isFinite(H2.S.free)).toBe(true);
      expect(() => play(H2)).not.toThrow(); expect(H2.S.screen).not.toBe(undefined);
    }
    for (const bad of [null, 5, 'x', {}, { screen: 'menu' }]) expect(R.migrate(bad)).toBe(null);
  });
});

describe('G06-02-18 deney ve sürüş kolaylığı', () => {
  it('deneyin her adımı ekranda kalır; çocuk "gördüm" demeden kurmaya geçilmez', () => {
    for (const no of TAUGHT) {
      const H = atShelter(no); H.api.step(`tahmin-${R.job(H.S).predict}`);
      const seen: number[] = [];
      while (H.S.step === 'deney') { const id = H.api.legalActions()[0].id; H.api.step(id); if (id === 'isit') { expect(H.S.step).toBe('deney'); seen.push(H.S.sample); } }
      expect(seen).toEqual(R.job(H.S).observe);
    }
  });
  it('kontrol çocuğa geçtikten sonra ilk yarık ya da kiriş en az 4 saniye ileridedir', () => {
    for (const C of Object.values<any>(DUNYA.COURSES)) if (C.shelter) {
      const first = Math.min(...[...(C.low || []), ...(C.holes || []).map(([a]: number[]) => a)].filter((s: number) => s > C.shelter));
      if (Number.isFinite(first)) expect([C.id, (first - C.shelter - 1) / 19 >= 4]).toEqual([C.id, true]);
    }
  });
  it('üç düşüşten sonra sürüş kolaylaşır ama kül kalkmaz', () => {
    const H = atShelter(); H.api.step('geri'); H.S.coached = true; H.api.step('level-1');
    for (let i = 0; i < 3; i++) { H.S.w.crash = 'kaya'; R.tik(H.S, {}); H.api.step('devam'); }
    expect(H.S.w.ease).toBe(true); expect(H.S.w.s - H.S.w.ash).toBeGreaterThan(0);
    const w = H.S.w, gap = w.s - w.ash; for (let i = 0; i < 600 && !w.crash; i++) { w.v = 4; SURUS.tick(w, {}); }
    expect(w.s - w.ash).toBeLessThan(gap);
  });
});

describe('G06-02-18 ilk iniş alıştırması', () => {
  it('yön, zıplama ve eğilme tek tek yapılarak öğrenilir; engeller zararsızdır', () => {
    const H = fresh(); H.api.step('level-1');
    expect(H.S.w.coach).toEqual({ i: 0, at: 55, miss: 0 });
    // Hiçbir şey yapmayan çocuk düşmez: aynı engel yeniden gelir.
    for (let i = 0; i < 900 && !H.S.w.coach.miss; i++) R.tik(H.S, {});
    expect([H.S.screen, H.S.w.crash, H.S.w.coach.i]).toEqual(['ride', null, 0]); expect(H.S.w.coach.miss).toBeGreaterThan(0);
    for (let i = 0; i < 900 && H.S.w.coach?.i === 0; i++) R.tik(H.S, { x: H.S.w.x - DUNYA.centre(DUNYA.COURSES.okul, H.S.w.s) < 6 ? 0.5 : 0 });
    expect(H.S.w.coach.i).toBe(1);
    for (let i = 0; i < 900 && H.S.w.coach?.i === 1; i++) R.tik(H.S, { zipla: H.S.w.coach.at - H.S.w.s < H.S.w.v * 0.2 && !H.S.w.air });
    expect(H.S.w.coach.i).toBe(2);
    for (let i = 0; i < 900 && H.S.w.coach; i++) R.tik(H.S, { egil: true });
    expect(H.S.w.coach).toBe(null); expect([H.S.w.c, H.S.coached]).toEqual(['ders', true]);
    H.api.step('geri'); H.api.step('level-1'); expect(H.S.w.c).toBe('ders');
  });
});

describe('G06-02-18 seçme ve sıralama', () => {
  it('ray, balon ve tel işlerinde doğru cevap turdan tura değişir', () => {
    for (const id of ['ray', 'balon', 'kablo']) {
      const job = ISLER.JOBS.find((j: any) => j.id === id);
      const right = job.conds.map((c: any) => job.right(c));
      expect([id, job.conds.length, new Set(job.conds.map((c: any) => JSON.stringify(c))).size]).toEqual([id, 6, 6]);
      for (let i = 0; i < 6; i++) expect([id, i, right[i] !== right[(i + 1) % 6]]).toEqual([id, i, true]);
    }
  });
  it('tel sırası dokunarak kurulur ve silinip yeniden yapılır', () => {
    const H = atShelter(7); predict(H);
    const ids = () => H.api.legalActions().map((a: any) => a.id).filter((i: string) => /^(sira|sil)/.test(i));
    expect(ids()).toEqual(['sira-0', 'sira-1', 'sira-2']);
    H.api.step('sira-1'); expect(ids()).toEqual(['sira-0', 'sira-2', 'sil']);
    H.api.step('sil'); expect(H.S.gap).toBe(0); expect(ids()).toEqual(['sira-0', 'sira-1', 'sira-2']);
  });
});

describe('G06-02-18 ikinci adım, yönlendirme ve takılmama', () => {
  /** Kurup "neden / kaç" sorusuna gelir. */
  const toAsk = (no: number) => { const H = atShelter(no); predict(H); for (let i = 0; i < 90 && H.S.step !== 'sor'; i++) H.api.step(R.solve(H.S)); return H; };
  const answer = (H: any, right: boolean) => H.api.step(`sor-${[...Array(R.job(H.S).ask.n).keys()].find((i) => (R.askText(H.S, i) === R.askRight(H.S)) === right)}`);
  it('ray ve balonda ikinci adımın doğru cevabı koşula göre hesaplanır', () => {
    const ray = ISLER.JOBS.find((j: any) => j.id === 'ray'), balon = ISLER.JOBS.find((j: any) => j.id === 'balon');
    for (const c of ray.conds) {
      const over = c.sun.map((s: number, i: number) => s - c.gap[i]);
      expect(over.filter((x: number) => x > 0).length).toBe(1); // yalnız bir ek yeri sıkışır
      expect(ray.ask.right(c)).toBe(Math.max(0, c.sun[c.at] - c.gap[c.at]));
    }
    expect(new Set(ray.conds.map((c: any) => ray.ask.right(c))).size).toBeGreaterThan(1);
    // Sorulan ek yerine göre cevap 0, 1, 2 ya da 3 cm olabilir: her şık bir turda doğrudur.
    expect(new Set(ray.conds.map((c: any) => ray.ask.right(c)))).toEqual(new Set([0, 1, 2, 3]));
  });
  it('yazılı yeni durumlar: her seçenek bir durumda doğrudur, doğrunun yeri turdan tura değişir', () => {
    const jobs = ISLER.JOBS.filter((j: any) => j.ask?.keys);
    expect(jobs.map((j: any) => j.id)).toEqual(['kopru', 'kavanoz', 'halka', 'bidon', 'balon', 'kablo', 'levha', 'percin', 'mandal', 'termo']);
    for (const job of jobs) {
      expect(new Set(job.ask.keys).size).toBe(job.ask.n);
      const place = [...Array(2 * job.ask.variants).keys()].map((q) => (job.ask.keys[q % job.ask.variants] - (q % job.ask.n) + job.ask.n) % job.ask.n);
      expect(new Set(place).size).toBeGreaterThan(1);
      for (let f = 0; f < job.ask.variants; f++) { expect(texts[`job.${job.id}.ask${f}`]).toMatch(/^Yeni durum:/); expect(texts[`job.${job.id}.askWhy${f}`]).toBeTruthy(); }
    }
    // Cevaplar metinden bağımsız çözülür: ısınan büyür, soğuyan küçülür, değişmeyen aynı kalır.
    const heat = (q: string) => (/aynı (sıcaklık|serinlik)/.test(q) ? 0 : null);
    for (const job of jobs) for (let f = 0; f < job.ask.variants; f++) {
      const q = texts[`job.${job.id}.ask${f}`], right = texts[`job.${job.id}.sor${job.ask.keys[f]}`];
      expect([q, /[Aa]ynı|[Dd]eğişmez/.test(right)]).toEqual([q, heat(q) === 0]);
    }
  });
  it('tek dokunuş yetmez: seçimden sonra ikinci cevap doğru olmadan yola çıkılmaz; iki yanlıştan sonra küçük adım gelir', () => {
    for (const no of [2, 6]) {
      const H = toAsk(no);
      expect(H.S.screen).toBe('shelter');
      for (let n = 0; n < 2; n++) { for (let i = 0; i < 90 && H.S.step !== 'sor'; i++) H.api.step(R.solve(H.S)); answer(H, false); H.api.step('yeniden'); }
      expect([no, H.S.step, H.S.fails]).toEqual([no, 'rehber', 2]);
      const guide = R.job(H.S).guide, right = guide.right(R.guideCase(H.S));
      expect(H.api.legalActions().map((a: any) => a.id)).toEqual(expect.arrayContaining(Array.from({ length: guide.n }, (_, i) => `rehber-${i}`)));
      H.api.step(`rehber-${(right + 1) % guide.n}`); expect([H.S.step, H.S.miss]).toEqual(['rehber', true]);
      H.api.step(`rehber-${guide.right(R.guideCase(H.S))}`); expect(H.S.step).toBe('ayar');
      for (let i = 0; i < 90 && H.S.screen === 'shelter'; i++) H.api.step(R.solve(H.S));
      expect(H.S.screen).toBe('ride');
    }
  });
  it('rehber adımının her durumu için soru metni ve doğru şık vardır', () => {
    for (const id of ['ray', 'balon']) {
      const job = ISLER.JOBS.find((j: any) => j.id === id);
      for (const x of job.guide.cases) {
        expect(texts[x.env ? `job.${id}.guide_${x.env}` : `job.${id}.guide`]).toBeTruthy();
        expect(job.guide.right(x)).toBe(x.env ? ['hot', 'cold', 'same'].indexOf(x.env) : x.sun > x.gap ? 1 : 0);
        expect(texts[`job.${id}.guide${job.guide.right(x)}`]).toBeTruthy();
      }
    }
  });
  it('liman: üç işin üçü de ayarlanmadan limana inilmez; doğru değer başta dursa da ayar gerekir', () => {
    const H = atShelter(8);
    expect(H.api.legalActions().map((a: any) => a.id)).toContain('eksik');
    expect(H.api.legalActions().map((a: any) => a.id)).not.toContain('yola-cik');
    H.api.step('eksik'); expect([H.S.screen, H.S.miss]).toEqual(['shelter', true]);
    H.api.step('uc-0-arti'); expect(H.S.set).toBe(1); expect(R.ready(H.S)).toBe(false);
    for (let i = 0; i < 90 && H.S.screen === 'shelter' && H.S.step !== 'sor'; i++) H.api.step(R.solve(H.S));
    expect(H.S.set).toBe(7);
  });
  it('koç alıştırmada üçüncü denemede çocuğu engelden geçirir', () => {
    const H = fresh(); H.api.step('level-1');
    const names: string[] = [];
    for (let i = 0; i < 6000 && H.S.w.coach; i++) { R.tik(H.S, {}); names.push(...(H.S.w?.ev.splice(0) ?? []).map((e: any) => e.k)); }
    expect(H.S.w.coach).toBe(null); expect(H.S.coached).toBe(true); expect(names).toContain('coachCarry'); expect(names).not.toContain('coachOk');
  });
  it('sığınaktan önce beş kez düşen çocuk sığınağa götürülür; dört düşüşte götürülmez', () => {
    const H = atShelter(); H.api.step('geri'); H.S.coached = true; H.api.step('level-1');
    for (let i = 1; i <= 5; i++) { H.S.w.crash = 'kaya'; R.tik(H.S, {}); H.api.step('devam'); expect(H.S.screen).toBe(i < 5 ? 'ride' : 'shelter'); }
    expect(H.S.note).toBe('tasindi');
  });
});
