import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
// Uçuş testleri binlerce adım oynar; yüklü makinede 5 sn yetmez.
vi.setConfig({ testTimeout: 60_000 });
import { gamesDir } from '../helpers/game-rules';

const base = join(gamesDir, 'G06-05-08');
const dir = join(base, 'game');
function load() {
  const win: any = {};
  for (const f of ['harita-veri.js', 'arazi-veri.js', 'geo.js', 'ucus.js', 'rules.js']) new Function('window', readFileSync(join(dir, f), 'utf8'))(win);
  new Function('window', 'location', 'crypto', 'document', readFileSync(join(dir, 'ga-kernel.js'), 'utf8'))(win, { pathname: '/' }, globalThis.crypto, {});
  return win as { HARITA: any; GEO: any; UCUS: any; GAME_RULES: any; GAKernel: any };
}
const { HARITA, GEO: G, UCUS: U, GAME_RULES: R, GAKernel } = load();
const manifest = JSON.parse(readFileSync(join(base, 'masal.json'), 'utf8'));
const texts = JSON.parse(readFileSync(join(dir, 'i18n', 'tr.json'), 'utf8'));
const fresh = (seed = 1) => { const H = GAKernel(R); H.api.reset(seed); return H; };
const events = (H: any, type?: string) => H.S.events.splice(0).filter((e: any) => !type || e.type === type);
const atMap = (seed = 1) => { const H = fresh(seed); H.api.step('basla'); H.api.step('anladim'); events(H); return H; };
const chooseAt = (H: any, lon: number, lat: number) => { H.S.lon = lon; H.S.lat = lat; H.api.step('atla'); return events(H, 'attempt')[0].payload; };
const playOut = (H: any, max = 3000) => { for (let i = 0; i < max && ['kapi', 'ucus', 'beyaz'].includes(H.S.screen); i++) H.api.step(R.bot(H.S)); };

// Kurallardan bağımsız bilinen noktalar: [boylam, enlem].
const CITIES = {
  turkey: { Ankara: [32.85, 39.93], İstanbul: [28.98, 41.01], İzmir: [27.14, 38.42], Van: [43.38, 38.49], Antakya: [36.16, 36.2], Edirne: [26.56, 41.68], Sinop: [35.15, 42.02], Antalya: [30.7, 36.89] },
  continent: {
    avrupa: [[2.35, 48.86], [-3.7, 40.4], [13.4, 52.5], [12.5, 41.9], [24, 61], [49, 58]],
    asya: [[39.8, 21.4], [35.5, 33.9], [45, 12.9], [77.2, 28.6], [116.4, 39.9], [139.7, 35.7], [106.8, -6.2], [46.7, 24.7], [82, 55], [100, 14]],
    afrika: [[3.4, 6.5], [18.4, -33.8], [36.8, -1.3], [-7.6, 33.6], [47.5, -18.9], [13, 27], [38.7, 9], [45.3, 2.1], [39.3, -6.8], [37.2, 19.6], [31.2, 30]],
    'kuzey-amerika': [[-99.1, 19.4], [-74, 40.75], [-114, 51], [-42, 72], [-84.5, 10]],
    'guney-amerika': [[-43.2, -22.9], [-74.1, 4.6], [-70.6, -33.4], [-58.4, -34.6]],
    okyanusya: [[149, -35], [147, -6], [175, -38], [116, -32]],
    antarktika: [[0, -80], [120, -75]],
  } as Record<string, number[][]>,
  sea: { atlas: [[-30, 30], [-20, -25], [-60, 25]], buyuk: [[-150, 0], [160, 30], [-100, -20]], hint: [[80, -20], [65, 10]], arktik: [[0, 80], [-150, 78]], karadeniz: [[34, 43]], akdeniz: [[18, 35], [5, 39]] } as Record<string, number[][]>,
};

describe('G06-05-08 harita verisi ve konum bilgisi', () => {
  it('veri Natural Earth 5.1.2; yalnız kıyı ve Türkiye sınırı var', () => {
    expect(HARITA.source).toBe('Natural Earth 5.1.2');
    expect(Object.keys(HARITA).sort()).toEqual(['near', 'nearBox', 'source', 'turkey', 'world']);
    const all = HARITA.turkey.flat();
    const lons = all.filter((_: number, i: number) => i % 2 === 0), lats = all.filter((_: number, i: number) => i % 2 === 1);
    // Türkiye'nin uç noktaları: yaklaşık 26°-45° doğu, 36°-42° kuzey.
    expect(Math.min(...lons)).toBeGreaterThanOrEqual(2560); expect(Math.max(...lons)).toBeLessThanOrEqual(4490);
    expect(Math.min(...lats)).toBeGreaterThanOrEqual(3570); expect(Math.max(...lats)).toBeLessThanOrEqual(4220);
  });
  it('Türkiye şehirleri (Hatay ve Trakya dâhil) Türkiye sayılır', () => {
    for (const [name, [lon, lat]] of Object.entries(CITIES.turkey)) { expect(G.turkeyDist(lon, lat), name).toBeLessThan(0.15); expect(G.judge(lon, lat).ok, name).toBe(true); }
  });
  it('uzak noktalar Türkiye sayılmaz', () => {
    for (const [lon, lat] of [[23.7, 38], [37.6, 55.75], [31.2, 30], [51.4, 35.7], [23.3, 42.7], [33.4, 34.9]]) expect(G.judge(lon, lat).ok, `${lon},${lat}`).toBe(false);
  });
  it('kıtalar', () => {
    for (const [name, list] of Object.entries(CITIES.continent)) for (const [lon, lat] of list) expect(G.continentOf(lon, lat), `${lon},${lat}`).toBe(name);
  });
  it('okyanuslar ve denizler kara sayılmaz, adı doğru', () => {
    for (const [name, list] of Object.entries(CITIES.sea)) for (const [lon, lat] of list) { expect(G.isLand(lon, lat), `${lon},${lat}`).toBe(false); expect(G.seaOf(lon, lat), `${lon},${lat}`).toBe(name); }
  });
  it('yön: noktadan Türkiye hangi tarafta', () => {
    expect(G.dirToTurkey(-40, 39)).toBe('dogu'); expect(G.dirToTurkey(100, 40)).toBe('bati');
    expect(G.dirToTurkey(35, 10)).toBe('kuzey'); expect(G.dirToTurkey(35, 65)).toBe('guney');
    expect(G.dirToTurkey(3, 10)).toBe('kuzeydogu');
  });
});

describe('G06-05-08 atlayış yeri seçimi', () => {
  it('küre hiçbir tohumda ve denemede Türkiye’ye dönük açılmaz', () => {
    for (const [lon, lat] of R.STARTS) expect(G.turkeyDist(lon, lat)).toBeGreaterThan(30);
  });
  it('üç yanlış türü doğru hata koduyla bildirilir ve paketsiz atlayış olur', () => {
    for (const [lon, lat, code] of [[-30, 30, 'E_OKYANUS'], [-58, -20, 'E_BASKA_KITA'], [46.7, 24.7, 'E_YAKIN']] as const) {
      const H = atMap(); const a = chooseAt(H, lon, lat);
      expect(a.correct).toBe(false); expect(a.errorCode).toBe(code); expect(manifest.errorToLevel[code]).toBe(R.LEVELS[0].id);
      H.api.step('kapidan'); expect(H.S.w.mode).toBe('bos'); playOut(H);
      expect(H.S.screen).toBe('ders'); expect(H.S.done).toBe(false);
      H.api.step('devam'); expect(H.S.screen).toBe('harita'); expect(H.S.hint).toBe(true);
    }
  });
  it('yanlıştan sonra tarif değişir ve doğru cevap yardımlı sayılır', () => {
    const H = atMap(); chooseAt(H, -30, 30); H.api.step('kapidan'); playOut(H); H.api.step('devam');
    expect(R.clue(H.S)).toBe(1);
    const a = chooseAt(H, 35, 39); expect(a.correct).toBe(true); expect(a.hintLevel).toBe(1); expect(H.S.alone).toBe(0);
    for (let i = 0; i < 3; i++) expect(texts).toHaveProperty([`task.clue.${i}`]);
  });
  it('tarif, örnek ve düğmeler ülkenin adını söylemez', () => {
    for (const k of ['task.clue.0', 'task.clue.1', 'task.clue.2', 'task.hinted', 'task.title', 'demo.clue', 'demo.how']) expect(texts[k], k).not.toMatch(/Türkiye|ülkemiz/i);
  });
  it('rastgele bir noktaya atlayan nadiren doğru yeri bulur', () => {
    let seed = 11; const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
    let hit = 0; for (let i = 0; i < 1500; i++) if (G.judge(rnd() * 360 - 180, rnd() * 150 - 75).ok) hit += 1;
    expect(hit / 1500).toBeLessThan(0.02);
  });
  it('küreyi çevirip (yalnız düğmelerle) Türkiye’ye varılır', () => {
    for (const seed of [1, 2, 3, 4, 5, 6]) {
      const H = atMap(seed);
      for (let i = 0; i < 40 && H.S.screen === 'harita'; i++) H.api.step(R.bot(H.S));
      expect(events(H, 'attempt')[0].payload.correct, `tohum ${seed}`).toBe(true);
    }
  });
});

describe('G06-05-08 atlayış', () => {
  const fly = (input: (w: any) => any, mode = 'paket', side = 'dogu') => { const w = U.make(mode, side); for (let i = 0; i < 60 * 150 && !w.dead && !w.banked; i++) U.tick(w, input(w)); return w; };
  it('doğru oyuncu fırtınada doğru yöne döner, paketi 420-525 m arasında yakalar, açar, çayıra iner, uçağa asılır', () => {
    let caughtY = 0, caughtT = 0;
    const w = fly((x) => { if (x.got && !caughtY) { caughtY = x.y; caughtT = x.t; } return U.pilot(x); });
    expect(w.dead).toBeNull(); expect(w.banked).toBe(true); expect(w.got).toBe(true);
    expect(w.dirOk).toBe(true); expect(caughtY).toBeGreaterThan(420); expect(caughtY).toBeLessThanOrEqual(525); expect(caughtT).toBeGreaterThan(10);
    expect(w.openH).toBeGreaterThan(120); expect(w.openH).toBeLessThan(200);
    expect(w.t).toBeGreaterThan(33); expect(w.t).toBeLessThan(60);
  });
  it('dalıcı araziden geçemez: yamaca yöneldiği her yolda yerin üstünde kalır ya da o adımda çarpar', () => {
    let crashes = 0, deepest = 0;
    for (const x0 of [-420, -260, -150, 150, 260, 420]) for (const z0 of [200, 900, 1900, 2600, 3200]) for (const dive of [false, true]) {
      const w = U.make('paket'); w.got = true; w.x = U.centre(z0) + x0; w.z = z0; w.y = U.ground(w.x, w.z) + 140;
      for (let i = 0; i < 2000 && !w.dead; i++) {
        U.tick(w, { dive, left: x0 > 0, right: x0 < 0 });
        if (!w.dead) expect(w.y).toBeGreaterThan(U.ground(w.x, w.z) + 3);
      }
      if (w.dead && w.dead !== 'kopru') { crashes++; deepest = Math.max(deepest, U.ground(w.x, w.z) - w.y); }
    }
    expect(crashes).toBeGreaterThan(50); // her yol yere varır ve orada biter
    expect(deepest).toBeLessThan(6);
  });
  it('hiç dokunmayan paketi yakalayamaz: gerilim gerçek', () => { const w = fly(() => ({})); expect(w.got).toBe(false); expect(w.dead).not.toBeNull(); });
  it('yön iki tarafta da sayar: ters yöne dönen ve bekleyen paketi kaybeder', () => {
    for (const side of ['dogu', 'bati']) {
      const right = fly(U.pilot, 'paket', side); expect(right.dead, side).toBeNull(); expect(right.got).toBe(true);
      const idle = fly(() => ({}), 'paket', side); expect(idle.dead).toBe(`yon_${side}`); expect(idle.got).toBe(false);
      const wrong = fly((x) => (x.dirT >= 0 && x.dirOk === null ? { left: side === 'dogu', right: side === 'bati' } : U.pilot(x)), 'paket', side);
      expect(wrong.dead).toBe(`yon_${side}`); expect(wrong.dirOk).toBe(false);
      expect(texts).toHaveProperty([`dead.yon_${side}`]); expect(texts).toHaveProperty([`cue.wind.${side}`]);
      // Söylenen yön ekranda taraf adıyla verilmez; çocuk pusuladan çıkarır.
      expect(texts[`cue.wind.${side}`]).not.toMatch(/SAĞ|SOL/);
    }
    expect(U.packX(400, 1000, 0, -1)).toBeLessThan(U.centre(1000)); expect(U.packX(400, 1000, 0, 1)).toBeGreaterThan(U.centre(1000));
  });
  it('yön cevabı bir kez kaydedilir; yanlış yön bağımsız başarıyı düşürür, tekrar yön değişir', () => {
    const H = atMap(); chooseAt(H, 35, 39); H.api.step('kapidan');
    const first = H.S.w.side;
    for (let i = 0; i < 400 && H.S.screen === 'ucus'; i++) H.api.step('bekle');
    expect(H.S.screen).toBe('beyaz');
    const a = events(H, 'attempt'); expect(a).toHaveLength(1);
    expect(a[0].payload).toMatchObject({ stepId: 'yon', correct: false, errorCode: 'E_YON' });
    H.api.step('yeniden'); expect(H.S.w.side).not.toBe(first);
    playOut(H); expect(H.S.screen).toBe('kazandi');
    const done = events(H);
    expect(done.filter((e: any) => e.type === 'attempt')).toHaveLength(1);
    expect(done.find((e: any) => e.type === 'level_completed').payload.tasksIndependentCorrect).toBe(0);
  });
  it('paraşütü açmayan ve çok geç açan yere çakılır', () => {
    const noOpen = fly((x) => ({ ...U.pilot(x), open: false, dive: x.got ? true : U.pilot(x).dive }));
    expect(noOpen.dead).not.toBeNull();
    const late = fly((x) => { const a = U.pilot(x); if (x.got) return { left: a.left, right: a.right, open: U.height(x) < 30, dive: U.height(x) > 60 }; return a; });
    expect(late.dead).not.toBeNull();
  });
  it('alçakta açan daha küçük (daha iyi) sayı alır', () => {
    const open = (h: number) => fly((x) => { const a = U.pilot(x); return x.got ? { ...a, dive: U.height(x) > h + 60, open: U.height(x) < h } : a; });
    const high = open(400), low = open(90);
    expect(low.dead).toBeNull(); expect(high.dead).toBeNull(); expect(low.openH).toBeLessThan(high.openH);
  });
  it('alçak uçuş hızlandırır', () => {
    const speedAt = (y: number) => { const w = U.make('paket'); w.got = true; w.x = U.centre(0); w.y = y; for (let i = 0; i < 40; i++) { w.y = y; U.tick(w, {}); } return w.vz; };
    expect(speedAt(30)).toBeGreaterThan(speedAt(900) + 5);
  });
  it('kuzeye uçarken sağ doğudur: sağa yatınca x azalır, paket ve çayır doğu (Asya) yakasındadır', () => {
    const w = U.make('paket'); for (let i = 0; i < 60; i++) U.tick(w, { right: true });
    expect(w.x).toBeLessThan(U.centre(w.z));
    
    expect(U.meadow().x).toBeLessThan(U.centre(U.MEADOW.z));
  });
  it('çarpınca beyaz ekran, tek eylemle kapıdan yeni deneme; soru yeniden sorulmaz', () => {
    const H = atMap(); chooseAt(H, 35, 39); H.api.step('kapidan');
    for (let i = 0; i < 900 && H.S.screen === 'ucus'; i++) H.api.step(R.bot(H.S) === 'ac' ? 'dal' : R.bot(H.S));
    expect(H.S.screen).toBe('beyaz');
    H.api.step('yeniden'); expect(H.S.screen).toBe('ucus'); expect(H.S.w.t).toBe(0); expect(H.S.tries).toBe(1);
    expect(events(H, 'attempt').filter((e: any) => e.payload.stepId === 'konum')).toHaveLength(0);
  });
  it('doğru yer + iniş seviyeyi bitirir; uçuş becerisi deneme sayılmaz', () => {
    const H = atMap(); chooseAt(H, 35, 39); playOut(H);
    expect(H.S.screen).toBe('kazandi'); expect(H.S.best).toBe(H.S.height);
    const ev = events(H);
    expect(ev.filter((e: any) => e.type === 'attempt').map((e: any) => [e.payload.stepId, e.payload.correct])).toEqual([['yon', true]]);
    expect(ev.find((e: any) => e.type === 'level_completed').payload).toMatchObject({ tasksTotal: 1, tasksCorrect: 1, tasksIndependentCorrect: 1 });
    H.api.step('bitir'); expect(H.api.status()).toBe('won');
  });
});

describe('G06-05-08 kayıt', () => {
  const round = (H: any) => R.migrate(JSON.parse(JSON.stringify(H.api.snapshot())));
  it('küre ekranı aynen döner', () => {
    const H = atMap(); H.api.step('don-sag'); H.api.step('ipucu');
    const S = round(H); for (const k of ['screen', 'lon', 'lat', 'hint', 'tries']) expect(S[k]).toEqual(H.S[k]);
  });
  it('yarım atlayış kapıdan, ders ekranı dersten, bitiş bitişten sürer', () => {
    const H = atMap(); chooseAt(H, 35, 39); H.api.step('kapidan'); H.api.step('dal');
    let S = round(H); expect(S.screen).toBe('kapi'); expect(S.w).toBeNull(); expect(S.pick).toEqual({ lon: 35, lat: 39 });
    playOut(H); S = round(H); expect(S.screen).toBe('kazandi'); expect(S.best).toBe(H.S.best);
    const W = atMap(); chooseAt(W, -30, 30); W.api.step('kapidan'); playOut(W); expect(round(W).screen).toBe('ders');
  });
  it('bozuk kayıt reddedilir ya da sınırlanır', () => {
    expect(R.migrate(null)).toBeNull(); expect(R.migrate({ v: 99 })).toBeNull();
    const S = R.migrate({ v: 2, screen: 'ucus', pick: { lon: 'x' }, tries: -3, right: 9, lon: 1e9, best: 'a' });
    expect(S.screen).toBe('title'); expect(S.tries).toBe(0); expect(S.right).toBe(0); expect(S.best).toBe(0); expect(Math.abs(S.lon)).toBeLessThanOrEqual(180);
  });
});

describe('G06-05-08 sözleşme', () => {
  it('yapı tanığı oyunu bitirir', () => {
    const w = R.structureWitness();
    const H = GAKernel(R); H.api.reset(w.routes[0].seed);
    for (const a of w.routes[0].actions) H.api.step(a);
    expect(H.api.status()).toBe('won');
  });
  it('manifestteki hata kodları ve bütün metin anahtarları var', () => {
    expect(R.ERROR_TO_LEVEL).toEqual(manifest.errorToLevel);
    for (const f of ['main.js', 'index.html', 'kure.js']) {
      const src = readFileSync(join(dir, f), 'utf8');
      for (const [, key] of src.matchAll(/['"]((?:ui|cue|demo|task|door|lesson|done|pack)\.[A-Za-z0-9.]+)['"]/g)) if (!key.endsWith('.')) expect(texts, key).toHaveProperty([key]);
    }
    for (const k of ['yamac', 'deniz', 'kopru', 'paketsiz', 'gec', 'yon_dogu', 'yon_bati']) expect(texts).toHaveProperty([`dead.${k}`]);
    for (const k of ['avrupa', 'asya', 'afrika', 'kuzey-amerika', 'guney-amerika', 'okyanusya', 'antarktika']) { expect(texts).toHaveProperty([`place.${k}`]); expect(texts).toHaveProperty([`globe.${k}`]); }
    for (const k of ['atlas', 'buyuk', 'hint', 'arktik', 'guney', 'karadeniz', 'akdeniz', 'hazar']) expect(texts).toHaveProperty([`place.${k}`]);
    for (const k of ['dogu', 'bati', 'kuzey', 'guney', 'kuzeydogu', 'kuzeybati', 'guneydogu', 'guneybati']) expect(texts).toHaveProperty([`dir.${k}`]);
  });
});
