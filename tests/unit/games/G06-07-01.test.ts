// Bilgisayar Toplama (G06-07-01) — hangi kurulum ne yapar, her iş çözülür mü, tahmin eden botlar, eski kayıt.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { gamesDir, loadRules, tools } from '../helpers/game-rules';

const ID = 'G06-07-01', dir = join(gamesDir, ID), R = loadRules(ID);
const fresh = (seed = 1): any => ({ _rng: 1, seed, turn: 0, log: [], ...R.init(seed, tools(seed)) });
const manifest = JSON.parse(readFileSync(join(dir, 'masal.json'), 'utf8'));
const tr = JSON.parse(readFileSync(join(dir, 'game', 'i18n', 'tr.json'), 'utf8'));
const SEEDS = Array.from({ length: 60 }, (_, i) => i + 1);
const BUILDS = R.JOBS.filter((q: any) => q.kind !== 'fair');
const job = (id: string) => R.JOBS.find((q: any) => q.id === id);
const sim = (id: string, parts: object) => R.simulate(job(id), { ...R.solutions(job(id))[0], ...parts });
const ids = (S: any): string[] => R.actions(S).map((a: any) => a.id);
const act = (S: any, id: string) => { expect(ids(S), `${R.job(S).id} ${S.step}: ${id}`).toContain(id); R.apply(S, { id }); return S.events; };

describe('doğruluk tablosu', () => {
  it('her işin tek doğru kurulumu var ve beklenen parçalardan oluşuyor', () => {
    const want: Record<string, string> = {
      T1: 'nem,pompa', T2: 'ag,mesaj', T3: 'bileklik,hareket,yz', T4: 'kamera,yz,hoparlor',
      T5: 'mesafe,kural,pilb,ag', T6: 'gozluk,kamera,ar', T7: 'tasma,konum,gunes,ag,bulut',
    };
    for (const q of BUILDS) expect(R.solutions(q).map((b: any) => q.open.map((k: string) => b[k]).join(',')), q.id).toEqual([want[q.id]]);
  });
  it.each([
    ['T1', { algilayici: 'isi' }, 'E_ALGI'], ['T1', { algilayici: 'isik' }, 'E_ALGI'], ['T1', { cikti: 'hoparlor' }, 'E_CIKTI'],
    ['T2', { baglanti: 'yok' }, 'E_BAG'], ['T2', { baglanti: 'kisa' }, 'E_MENZIL'], ['T2', { cikti: 'lamba' }, 'E_CIKTI'],
    ['T3', { beyin: 'kural' }, 'E_KARAR'], ['T3', { govde: 'kutu' }, 'E_YER'], ['T3', { algilayici: 'kamera' }, 'E_GIZLI'], ['T3', { algilayici: 'ses' }, 'E_ALGI'], ['T3', { algilayici: 'ses', beyin: 'kural' }, 'E_KARAR'],
    ['T4', { beyin: 'kural' }, 'E_KARAR'], ['T4', { algilayici: 'mesafe' }, 'E_ALGI'], ['T4', { algilayici: 'isik' }, 'E_ALGI'], ['T4', { cikti: 'ekran' }, 'E_CIKTI'], ['T4', { cikti: 'lamba' }, 'E_CIKTI'],
    ['T5', { beyin: 'yz' }, 'E_PIL'], ['T5', { guc: 'pilk' }, 'E_PIL'], ['T5', { guc: 'gunes' }, 'E_PIL'], ['T5', { guc: 'priz' }, 'E_PRIZ'], ['T5', { baglanti: 'kisa' }, 'E_MENZIL'], ['T5', { algilayici: 'kamera' }, 'E_GIZLI'], ['T5', { algilayici: 'isi' }, 'E_ALGI'],
    ['T6', { govde: 'baslik', cikti: 'vr' }, 'E_VR'], ['T6', { cikti: 'vr' }, 'E_MERCEK'], ['T6', { govde: 'kutu' }, 'E_MERCEK'], ['T6', { govde: 'kutu', cikti: 'hoparlor' }, 'E_YER'], ['T6', { algilayici: 'hareket' }, 'E_ALGI'], ['T6', { cikti: 'hoparlor' }, 'E_CIKTI'],
    ['T7', { govde: 'kutu' }, 'E_YER'], ['T7', { algilayici: 'mesafe' }, 'E_ALGI'], ['T7', { algilayici: 'hareket' }, 'E_ALGI'], ['T7', { guc: 'pilk' }, 'E_PIL'], ['T7', { guc: 'pilb' }, 'E_PIL'], ['T7', { guc: 'priz' }, 'E_PRIZ'], ['T7', { baglanti: 'kisa' }, 'E_MENZIL'], ['T7', { hafiza: 'kart' }, 'E_HAFIZA'], ['T7', { hafiza: 'hyok' }, 'E_HAFIZA'],
  ] as [string, object, string][])('%s %o → %s', (id, parts, code) => expect(sim(id, parts).err).toBe(code));
  it('yapay zekâ ve güneş her yerde doğru değil', () => {
    expect(sim('T5', { beyin: 'yz' }).ok).toBe(false);
    expect(sim('T5', { guc: 'gunes' }).ok).toBe(false);
    expect(sim('T7', { guc: 'gunes' }).ok).toBe(true);
  });
  it('yerine ulaşmayan hiçbir şey "ulaştı" sayılmaz (sahne telefona mesaj düşürmez)', () => {
    for (const q of BUILDS) for (const b of R.combos(q)) for (const e of R.simulate(q, b).events) {
      if (b.cikti === 'mesaj' && b.baglanti !== 'ag' && !(b.baglanti === 'kisa' && !q.far)) expect(e.arrived, `${q.id} ${JSON.stringify(b)} ${e.id}`).toBe(false);
      if (['missed', 'quiet', 'dead', 'away', 'vague', 'nolink', 'range', 'unheard'].includes(e.r)) expect(e.arrived).toBe(false);
    }
  });
  it('her kurulumda her sonuç için Türkçe metin var', () => {
    for (const q of BUILDS) {
      expect(tr[`${q.id}.ok`], q.id).toBeTruthy();
      for (const e of q.events) expect(tr[`${q.id}.ev.${e.id}`], `${q.id}.${e.id}`).toBeTruthy();
      for (const b of R.combos(q)) {
        const res = R.simulate(q, b);
        for (const e of res.events) { expect(tr[`r.${e.r}`], e.r).toBeTruthy(); }
        if (res.ok) continue;
        const slot = ({ E_ALGI: 'algilayici', E_KARAR: 'algilayici', E_CIKTI: 'cikti', E_YER: 'algilayici', E_PIL: 'guc', E_HAFIZA: 'hafiza', E_MERCEK: 'cikti' } as any)[res.err];
        const key = `${q.id}.${res.err}`;
        expect(tr[`${key}.${b[slot]}`] ?? tr[key], `${key} ${JSON.stringify(b)}`).toBeTruthy();
      }
    }
  });
  it('bütün parçaların adı ve açıklaması var', () => {
    for (const m of Object.values(R.MODULES).flat() as string[]) { expect(tr[`m.${m}`], m).toBeTruthy(); expect(tr[`d.${m}`], m).toBeTruthy(); }
  });
});

describe('akış', () => {
  it('her tohumda doğru yol sekiz işi bitirir ve yardımsız sayılır', () => {
    for (const seed of SEEDS) {
      const S = fresh(seed);
      const events: any[] = [];
      for (const id of R.solve(S)) { expect(R.tags(S, { id }).every((x: string) => x.endsWith(':follow'))).toBe(true); events.push(...act(S, id)); }
      expect(R.status(S)).toBe('won');
      expect(S.records.map((r: any) => r.id)).toEqual(['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8']);
      expect(S.records.every((r: any) => r.clean)).toBe(true);
      expect(events.filter((e) => e.type === 'level_completed')).toHaveLength(1);
    }
  });
  it('doğru parça tepside hep aynı yerde durmaz; raf ve ziyaretçi sırası da değişir', () => {
    for (const q of BUILDS) for (const slot of q.open) {
      const right = R.solutions(q)[0][slot];
      const places = new Set(SEEDS.map((seed) => R.tray({ seed, ti: R.JOBS.indexOf(q) }, slot).indexOf(right)));
      expect(places.size, `${q.id}.${slot}`).toBeGreaterThan(1);
    }
    expect(new Set(SEEDS.map((seed) => R.shelf({ seed }).join())).size).toBeGreaterThan(20);
    expect(new Set(SEEDS.map((seed) => R.visitors({ seed })[0].id)).size).toBe(5);
  });
  it('başarısız denemeden sonra aynı kurulumla yeniden denenemez', () => {
    const S = fresh(2);
    act(S, 'start'); act(S, 'put-isi'); act(S, 'put-pompa'); act(S, 'test'); act(S, 'fix');
    expect(ids(S)).not.toContain('test');
    act(S, 'bay-algilayici'); act(S, 'put-nem');
    expect(ids(S)).toContain('test');
  });
  it('ipucu: rehberli işte hep, bağımsız işte iki yanlıştan sonra, transferde hiç', () => {
    const at = (ti: number, tries: number) => ({ ti, tries, hint: 0 });
    expect(R.hintable(at(0, 0))).toBe(true);
    expect(R.hintable(at(3, 0))).toBe(false);
    expect(R.hintable(at(3, 2))).toBe(true);
    expect(R.hintable(at(6, 9))).toBe(false);
  });
  it('yanlış alana götürülen cihaz standa konmaz; yanlış verilen buluş ziyaretçiyi geçirmez', () => {
    const S = fresh(4);
    while (S.step !== 'shelf') act(S, [...R.goodActions(S)][0] as string);
    const ev = act(S, 'area-eglence');
    expect(ev.find((e: any) => e.type === 'attempt').payload).toMatchObject({ correct: false, errorCode: 'E_ALAN' });
    expect(S.step).toBe('shelf');
    act(S, 'area-uretim'); act(S, 'next');
    while (R.job(S).id !== 'T8') act(S, [...R.goodActions(S)][0] as string);
    const ok = [...R.goodActions(S)] as string[], bad = ids(S).find((x) => x.startsWith('give-') && !ok.includes(x))!;
    act(S, bad);
    expect(S.visit).toBe(0);
    expect(tr[`T8.no.${S.last.v}`]).toBeTruthy();
  });
});

describe('tahmin eden botlar', () => {
  // Bot: her yuvaya bir parça takar, dener; yanlışsa düzeltmeye döner. İlk denemede geçme oranı düşük olmalı.
  const firstTry = (pick: (tray: string[], n: number) => string) => {
    let pass = 0, total = 0, n = 7;
    for (const seed of SEEDS) for (const q of BUILDS) {
      const S = { seed, ti: R.JOBS.indexOf(q) };
      const b: any = { ...q.fixed };
      for (const slot of q.open) b[slot] = pick(R.tray(S, slot), (n = (Math.imul(n, 48271) + slot.length + seed) >>> 0));
      total++; if (R.simulate(q, b).ok) pass++;
    }
    return pass / total;
  };
  it('hep ilk parça, hep son parça ve rastgele seçim nadiren geçer', () => {
    for (const [name, pick] of [['ilk', (t: string[]) => t[0]!], ['son', (t: string[]) => t[t.length - 1]!], ['rastgele', (t: string[], n: number) => t[(n >>> 8) % t.length]!]] as const) {
      expect(firstTry(pick), name).toBeLessThan(0.12);
    }
  });
  it('hep en güçlü parçaları takan (yapay zekâ, internet, güneş, büyük pil, bulut) işleri geçemez', () => {
    const strong = ['yz', 'ag', 'gunes', 'bulut', 'kamera'];
    let pass = 0, total = 0;
    for (const seed of SEEDS) for (const q of BUILDS) {
      const S = { seed, ti: R.JOBS.indexOf(q) };
      const b = Object.fromEntries(q.open.map((k: string) => { const t = R.tray(S, k); return [k, t.find((m: string) => strong.includes(m)) ?? t[0]]; }));
      total++; if (R.simulate(q, { ...q.fixed, ...b }).ok) pass++;
    }
    expect(pass / total).toBeLessThan(0.2); // yedi işte ortalama birden az/yaklaşık bir iş
  });
  it('rastgele eylem seçen bot yardımsız ustalık kazanamaz', () => {
    for (const seed of SEEDS.slice(0, 20)) {
      const S = fresh(seed);
      let x = seed * 7919;
      for (let i = 0; i < 400 && !S.done; i++) {
        const list = ids(S).filter((a) => a !== 'listen');
        x = (Math.imul(x, 48271) + 11) >>> 0;
        R.apply(S, { id: list[(x >>> 9) % list.length] });
      }
      expect(S.records.filter((r: any) => r.clean && r.phase !== 'guided').length, `tohum ${seed}`).toBeLessThanOrEqual(1);
    }
  });
});

describe('kayıt', () => {
  it('ortadaki kayıt geri yüklenip aynı yoldan biter', () => {
    const S = fresh(9);
    for (let i = 0; i < 17; i++) act(S, [...R.goodActions(S)][0] as string);
    const back = JSON.parse(JSON.stringify(S));
    expect(R.validSave(back)).toBe(true);
    expect(R.solve(back)).toEqual(R.solve(S));
  });
  it('eski ya da bozuk kayıt reddedilir', () => {
    const good = fresh(3);
    expect(R.validSave(good)).toBe(true);
    for (const bad of [null, {}, { v: 0 }, { ...good, v: 2 }, { ...good, ti: 99 }, { ...good, build: { algilayici: 'pompa' } }, { ...good, step: 'eski' }, { v: 1, level: 3, parts: ['ram'] }, { ...good, step: 'result', res: null }]) {
      expect(R.validSave(bad), JSON.stringify(bad)?.slice(0, 60)).toBe(false);
    }
  });
});

describe('paket', () => {
  it('manifest hata kodları kurallarla aynı; yardımsız ve transfer işleri var', () => {
    expect(manifest.levels[0].errorCodes).toEqual(R.CODES);
    expect(R.JOBS.map((q: any) => q.phase)).toEqual(['guided', 'guided', 'guided', 'independent', 'independent', 'independent', 'transfer', 'transfer']);
    expect(new Set(BUILDS.map((q: any) => q.scene)).size).toBeGreaterThanOrEqual(3);
  });
  it('varlık manifestindeki her dosya var', () => {
    const list = JSON.parse(readFileSync(join(dir, 'game', 'assets', 'manifest.json'), 'utf8')).assets;
    for (const a of list) expect(existsSync(join(dir, 'game', 'assets', a.path)), a.path).toBe(true);
  });
});
