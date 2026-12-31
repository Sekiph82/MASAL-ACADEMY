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
const BUILDS = R.JOBS.filter((q: any) => q.events);
const job = (id: string) => R.JOBS.find((q: any) => q.id === id);
const sim = (id: string, parts: object) => R.simulate(job(id), { ...R.solutions(job(id))[0], ...parts });
const ids = (S: any): string[] => R.actions(S).map((a: any) => a.id);
const act = (S: any, id: string) => { expect(ids(S), `${R.job(S).id} ${S.step}: ${id}`).toContain(id); R.apply(S, { id }); return S.events; };

describe('doğruluk tablosu', () => {
  it('her işin tek doğru kurulumu var ve beklenen parçalardan oluşuyor', () => {
    const want: Record<string, string> = {
      T1: 'nem,pompa', T2: 'kisa,mesaj', T3: 'bileklik,hareket,yz', T4: 'kamera,yz,hoparlor',
      T5: 'mesafe,kural,pilb,ag', T6: 'gozluk,kamera,ar', T7: 'tasma,konum,gunes,ag,bulut', T9: 'mesafe,kural,lamba',
      S1: 'isik,lamba', S2: 'ses,lamba', S3: 'isi,mesaj', C1: 'ag,mesaj', C2: 'kisa,mesaj', C3: 'ag,mesaj',
      D1: 'kamera,yz,mesaj', D2: 'mesafe,kural,lamba', D3: 'ses,yz,mesaj', A1: 'mesafe,lamba', A2: 'nem,hoparlor', A3: 'mesafe,ekran',
      P1: 'mesafe,gunes', P2: 'isi,priz', P3: 'mesafe,pilb',
      S4: 'ses,mesaj', C4: 'kisa,mesaj', D4: 'nem,kural,hoparlor', A4: 'mesafe,hoparlor', P4: 'isi,gunes',
    };
    for (const q of BUILDS.filter((x: any) => !x.level)) expect(R.solutions(q).map((b: any) => q.open.map((k: string) => b[k]).join(',')), q.id).toEqual([want[q.id]]);
  });
  it('L02 ve L03: her işin kurulumu beklenen; yalnız tartışmalı işte iki kurulum da çalışır', () => {
    const want: Record<string, string[]> = {
      A20: ['isi,mesaj'], A2a: ['mesafe,mesaj'], A2b: ['isik,mesaj'], A2y: ['nem,mesaj'], B20: ['mesafe,mesaj'], B2a: ['isi,mesaj'], B2b: ['ses,mesaj'], B2y: ['nem,mesaj'],
      C20: ['kisa,lamba'], C2a: ['kisa,hoparlor'], C2b: ['ag,pompa'], C2y: ['ag,lamba'], D20: ['nem,pompa'], D2a: ['mesafe,lamba'], D2b: ['mesafe,hoparlor'], D2y: ['hareket,hoparlor'],
      E20: ['mesafe,kural,mesaj'], E2a: ['mesafe,kural,mesaj'], E2b: ['mesafe,kural,mesaj'], E2y: ['mesafe,kural,mesaj'], F20: ['isi,lamba'], F2a: ['mesafe,ekran'], F2y: ['nem,hoparlor'],
      G30: ['isi,kural,mesaj'], G3a: ['mesafe,kural,lamba'], G3b: ['isi,kural,hoparlor'], G3y: ['isi,kural,lamba'],
      H30: ['kamera,yz,mesaj'], H3a: ['ses,yz,mesaj'], H3b: ['kamera,yz,mesaj'], H3y: ['ses,yz,mesaj'], I30: ['yz,mesaj'], I3a: ['yz,mesaj'], I3b: ['yz,mesaj'], I3y: ['yz,mesaj'],
      J30: ['kural,lamba'], J3a: ['yz,hoparlor'], J3b: ['kural,lamba'], J3y: ['yz,hoparlor'], K30: ['ses,yz,mesaj'], K3a: ['isi,kural,mesaj'], K3b: ['ses,yz,mesaj'], K3y: ['isik,kural,mesaj'],
      M20: ['isi,bulut'], M2a: ['ses,kart'], M2y: ['hareket,bulut'], N20: ['hoparlor,lamba', 'lamba,hoparlor'], N2a: ['lamba,mesaj', 'mesaj,lamba'], N2y: ['hoparlor,mesaj', 'mesaj,hoparlor'],
    };
    const jobs = BUILDS.filter((x: any) => x.level);
    expect(jobs.map((q: any) => q.id).sort()).toEqual(Object.keys(want).sort());
    for (const q of jobs) expect(R.solutions(q).map((b: any) => q.open.map((k: string) => b[k]).join(',')).sort(), q.id).toEqual(want[q.id]);
    // İki sıra yalnız iki çıktılı işte: hangi parça 1. ya da 2. yuvada, fark etmez.
    for (const q of jobs) if (want[q.id]!.length > 1) expect(q.users, q.id).toBeTruthy();
  });
  it('geçen her kurulumun doğru bir nedeni var: neden sorulan işte tek kurulum geçer', () => {
    for (const q of R.JOBS.filter((x: any) => x.argue || x.stalls)) expect(R.solutions(q), q.id).toHaveLength(1);
  });
  it('metindeki koşulu deneme de sınar', () => {
    // C20: internet ara sıra kesiliyor. G30: pil on gün yetmeli. F20: salonun öbür ucundan küçük ekran seçilmiyor.
    expect(sim('C20', { baglanti: 'ag' })).toMatchObject({ ok: false, err: 'E_BAG' });
    expect(job('C20').events.some((e: any) => e.cut && e.want)).toBe(true);
    expect(sim('G30', { beyin: 'yz' })).toMatchObject({ ok: false, err: 'E_PIL' });
    expect(sim('F20', { cikti: 'ekran' })).toMatchObject({ ok: false, err: 'E_CIKTI' });
    expect(tr['F20.E_CIKTI.ekran']).toContain('seçilmiyor');
    expect(sim('M2a', { hafiza: 'bulut' })).toMatchObject({ ok: false, err: 'E_HAFIZA' });
    expect(sim('M20', { hafiza: 'kart' })).toMatchObject({ ok: false, err: 'E_HAFIZA' });
    expect(sim('N20', { cikti: 'hoparlor', cikti2: 'hoparlor' })).toMatchObject({ ok: false, err: 'E_CIKTI' });
    // Duş buharı nemdir: nem sözü geçen işte buhar "ıslaklık değil" diye sunulmaz.
    expect(Object.entries(tr).filter(([k, v]) => k.startsWith('A2y.') && /buhar/i.test(v as string))).toEqual([]);
  });
  it('neden uzunluğu doğruyu ele vermez: kısa, orta ve uzun olduğu soru sayısı birbirine yakın', () => {
    const sets = R.JOBS.flatMap((q: any) => {
      const list: string[][] = q.two ? [['n.ok', 'n.x1', 'n.x2']] : [];
      if (q.stalls) for (const a of q.area) list.push([a, 'x1', 'x2']);
      else if (q.argue) list.push(['ok', 'x1', 'x2']);
      return list.map((keys) => keys.map((k) => (tr[`why.${q.id}.${k}`] as string).length));
    });
    const count = { long: 0, middle: 0, short: 0 };
    for (const [ok, a, b] of sets) count[ok! >= Math.max(a!, b!) ? 'long' : ok! <= Math.min(a!, b!) ? 'short' : 'middle']++;
    expect(sets.length).toBeGreaterThanOrEqual(24);
    for (const n of Object.values(count)) { expect(n).toBeGreaterThanOrEqual(Math.floor(sets.length * 0.3)); expect(n).toBeLessThanOrEqual(Math.ceil(sets.length * 0.37)); }
  });
  it('ayırma işlerinde hiçbir sözcük tek başına cevabı ayırmaz; başlıklar da söylemez', () => {
    // Bir sözcük iki ya da daha çok kartta geçiyorsa bu kartların hepsi aynı tarafta olamaz.
    const words = (x: string) => new Set(x.toLocaleLowerCase('tr').split(/[^a-zçğıöşü0-9]+/).filter(Boolean));
    const leaks = (cards: { text: string; sides: string[] }[]) => {
      const seen = new Map<string, string[][]>();
      for (const c of cards) for (const w of words(c.text)) seen.set(w, [...(seen.get(w) || []), c.sides]);
      return [...seen].filter(([, l]) => l.length > 1 && l[0]!.some((k) => l.every((sides) => sides.includes(k)))).map(([w]) => w);
    };
    const binary = R.JOBS.filter((q: any) => q.items);
    expect(binary.length).toBe(6);
    const of = (q: any) => q.items.map((x: any) => ({ text: tr[`${q.id}.x.${x.id}`], sides: [String(x.yes)] }));
    for (const q of binary) expect(leaks(of(q)), q.id).toEqual([]);
    for (const kind of ['smart', 'predict']) expect(leaks(binary.filter((q: any) => q.kind === kind).flatMap(of)), kind).toEqual([]);
    for (const round of ['area', 'kind']) for (const key of ['x', 'x2']) {
      expect(leaks(R.cards(round).map((c: any) => ({ text: tr[`${key}.${c.id}`], sides: c[round] }))), `${round} ${key}`).toEqual([]);
    }
  });
  it('pil boyu yazıda, resimde ve denetimde aynı', () => {
    const size: Record<string, string> = { 'küçük pil': 'pilk', 'büyük pil': 'pilb' };
    for (const q of BUILDS) {
      for (const [word, m] of Object.entries(size)) {
        const facts = [`${q.id}.need`, `${q.id}.f1`].map((k) => (tr[k] || '').toLocaleLowerCase('tr'));
        if (q.fixed.guc && facts.some((x) => x.includes(word))) expect(q.fixed.guc, q.id).toBe(m);
      }
      for (const b of R.combos(q)) {
        const res = R.simulate(q, b);
        if (res.err !== 'E_PIL') continue;
        const { key, long, general } = R.reasonKey(q, b, res);
        const shown = String(tr[long] || tr[key] || tr[general]).toLocaleLowerCase('tr');
        for (const [word, m] of Object.entries(size)) if (shown.includes(word)) expect(b.guc, `${q.id} ${shown}`).toBe(m);
      }
    }
  });
  it('iki müşteri: hazır cihaz birine aynen uyar, öbürüne uymaz; tek parça değişince uyar', () => {
    const jobs = BUILDS.filter((x: any) => x.two);
    expect(jobs.length).toBe(8);
    for (const q of jobs) {
      const given = { ...q.fixed, ...q.given };
      expect(R.simulate({ ...q, events: q.two.events, sense: q.two.sense }, given).ok, q.id).toBe(true);
      expect(R.simulate(q, given).ok, q.id).toBe(false);
      expect(R.solutions(q), q.id).toHaveLength(1);
      for (const x of ['ok', 'x1', 'x2']) expect(tr[`why.${q.id}.n.${x}`], `${q.id} ${x}`).toBeTruthy();
    }
  });
  it('puan sınırlı işte pahalı parça ya sınırı aşar ya işi görmez', () => {
    for (const q of BUILDS.filter((x: any) => x.budget)) {
      const sol = R.solutions(q)[0];
      expect(R.spent(q, sol), q.id).toBeLessThanOrEqual(q.budget);
      expect(R.simulate(q, { ...sol, algilayici: 'kamera', beyin: 'yz' }).err, q.id).toBe(q.private ? 'E_GIZLI' : 'E_BUTCE');
    }
  });
  it.each([
    ['T1', { algilayici: 'isi' }, 'E_ALGI'], ['T1', { algilayici: 'isik' }, 'E_ALGI'], ['T1', { cikti: 'hoparlor' }, 'E_CIKTI'],
    ['T2', { baglanti: 'yok' }, 'E_BAG'], ['T2', { baglanti: 'ag' }, 'E_BAG'], ['T6', { govde: 'baslik', cikti: 'hoparlor' }, 'E_VR'], ['T2', { cikti: 'lamba' }, 'E_CIKTI'],
    ['T3', { beyin: 'kural' }, 'E_KARAR'], ['T3', { govde: 'kutu' }, 'E_YER'], ['T3', { algilayici: 'kamera' }, 'E_GIZLI'], ['T3', { algilayici: 'ses' }, 'E_ALGI'], ['T3', { algilayici: 'ses', beyin: 'kural' }, 'E_KARAR'],
    ['T4', { beyin: 'kural' }, 'E_KARAR'], ['T4', { algilayici: 'mesafe' }, 'E_ALGI'], ['T4', { algilayici: 'isik' }, 'E_ALGI'], ['T4', { cikti: 'ekran' }, 'E_CIKTI'], ['T4', { cikti: 'lamba' }, 'E_CIKTI'],
    ['T5', { beyin: 'yz' }, 'E_PIL'], ['T5', { guc: 'pilk' }, 'E_PIL'], ['T5', { guc: 'gunes' }, 'E_PIL'], ['T5', { guc: 'priz' }, 'E_PRIZ'], ['T5', { baglanti: 'kisa' }, 'E_MENZIL'], ['T5', { algilayici: 'kamera' }, 'E_GIZLI'], ['T5', { algilayici: 'isi' }, 'E_ALGI'],
    ['T6', { govde: 'baslik', cikti: 'vr' }, 'E_VR'], ['T6', { cikti: 'vr' }, 'E_MERCEK'], ['T6', { govde: 'kutu' }, 'E_MERCEK'], ['T6', { govde: 'kutu', cikti: 'hoparlor' }, 'E_YER'], ['T6', { algilayici: 'hareket' }, 'E_ALGI'], ['T6', { cikti: 'hoparlor' }, 'E_CIKTI'],
    ['T7', { govde: 'kutu' }, 'E_YER'], ['T7', { algilayici: 'mesafe' }, 'E_ALGI'], ['T7', { algilayici: 'hareket' }, 'E_ALGI'], ['T7', { guc: 'pilk' }, 'E_PIL'], ['T7', { guc: 'pilb' }, 'E_PIL'], ['T7', { guc: 'priz' }, 'E_PRIZ'], ['T7', { baglanti: 'kisa' }, 'E_MENZIL'], ['T7', { hafiza: 'kart' }, 'E_HAFIZA'], ['T7', { hafiza: 'hyok' }, 'E_HAFIZA'], ['T9', { algilayici: 'ses' }, 'E_ALGI'], ['T9', { algilayici: 'isik' }, 'E_ALGI'],
  ] as [string, object, string][])('%s %o → %s', (id, parts, code) => expect(sim(id, parts).err).toBe(code));
  it('yapay zekâ ve güneş her yerde doğru değil', () => {
    expect(sim('T5', { beyin: 'yz' }).ok).toBe(false);
    expect(sim('T5', { guc: 'gunes' }).ok).toBe(false);
    expect(sim('T7', { guc: 'gunes' }).ok).toBe(true);
  });
  // Kurallardan bağımsız yazılmış tek cihaz modeli: her iş, her parça birleşimi, her olay.
  const DRAIN = (b: any) => 1 + (b.beyin === 'yz' ? 2 : 0) + (b.baglanti === 'ag' ? 1 : 0) + (b.algilayici === 'kamera' ? 2 : 0) + (b.algilayici === 'konum' ? 1 : 0);
  const CAP = (q: any, b: any) => ({ pilk: 6, pilb: 30, gunes: q.sun ? 9999 : 4, priz: q.socket ? 9999 : 0 } as any)[b.guc];
  const NET = (q: any, b: any, ev?: any) => b.baglanti === 'ag' && !q.noweb && !ev?.cut;
  const OUT = (b: any) => [b.cikti, b.cikti2].filter(Boolean);
  it('her olayın cümlesi, resmi ve hükmü aynı cihaz modeline uyar', () => {
    let seen = 0;
    for (const q of BUILDS) for (const b of R.combos(q)) {
      const res = R.simulate(q, b);
      expect(res.ok).toBe(!res.fit && res.events.every((e: any) => e.r === 'right' || e.r === 'quiet'));
      for (const e of res.events) {
        seen++;
        const ev = q.events.find((x: any) => x.id === e.id), where = `${q.id} ${JSON.stringify(b)} ${e.id} ${e.r}`;
        const P = R.picture(q, b, e), key = R.lineKey(q, b, e), text = tr[key];
        expect(text, `${where} ${key}`).toBeTruthy();
        const powered = ev.day * DRAIN(b) <= CAP(q, b);
        expect(e.r === 'dead', where).toBe(!powered);
        expect(P.dead, where).toBe(!powered);
        expect(!!e.code, where).toBe(e.r !== 'right' && e.r !== 'quiet');
        const reaches = (!OUT(b).includes('mesaj') && !q.remote) || NET(q, b, ev) || (b.baglanti === 'kisa' && !q.far);
        expect(P.message === 'got', where).toBe(OUT(b).includes('mesaj') && e.id !== 'vet' && powered && reaches && (e.r === 'right' || e.r === 'false'));
        if (e.id === 'vet') {
          const route = powered && b.govde === 'tasma' && b.algilayici === 'konum' && b.hafiza === 'bulut' && NET(q, b);
          expect(e.r === 'right', where).toBe(route);
          expect(P.route, where).toBe(route);
          expect(key === 'r.vetok', where).toBe(route);
          expect(P.does, where).toBeNull();
          continue;
        }
        expect(P.route).toBe(false);
        expect(e.r === 'covered', where).toBe(powered && b.govde === 'baslik');
        expect(!!P.covered, where).toBe(e.r === 'covered');
        if (P.does) { expect(powered && b.govde !== 'baslik', where).toBe(true); expect(P.does).toBe(b.cikti); expect(e.r === 'away' || e.r === 'missed' || e.r === 'quiet').toBe(false); }
        if (text.includes('{did}')) expect(P.does, where).toBe(b.cikti);
        if (e.r === 'right') { expect(ev.want, where).toBe(true); expect(reaches && (q.keeps ? q.keeps.includes(b.hafiza) && (b.hafiza !== 'bulut' || NET(q, b, ev)) : q.users ? q.users.every((u: string[]) => OUT(b).some((o) => u.includes(o))) : q.reach[b.cikti]), where).toBeTruthy(); expect(b.govde === 'kutu' && ev.away, where).toBeFalsy(); }
        if (e.r === 'quiet') expect(ev.want, where).toBe(false);
      }
    }
    expect(seen).toBeGreaterThan(1000);
  });
  it('bütün parçaların adı ve açıklaması var', () => {
    for (const m of Object.values(R.MODULES).flat() as string[]) { expect(tr[`m.${m}`], m).toBeTruthy(); expect(tr[`d.${m}`], m).toBeTruthy(); }
  });
});

describe('akış', () => {
  const L01 = ['T1', 'S1', 'S2', 'T2', 'C1', 'C2', 'T3', 'D1', 'D2', 'T4', 'A1', 'A2', 'T5', 'P1', 'P2', 'T6', 'T7', 'T9', 'T8'];
  const L02 = ['A20', 'A2a', 'A2b', 'B20', 'B2a', 'B2b', 'C20', 'C2a', 'C2b', 'D20', 'D2a', 'D2b', 'E20', 'E2a', 'E2b', 'F20', 'F2a'];
  const L03 = ['G30', 'G3a', 'G3b', 'H30', 'H3a', 'H3b', 'I30', 'I3a', 'I3b', 'J30', 'J3a', 'J3b', 'K30', 'K3a', 'K3b'];
  const L04 = ['M20', 'M2a', 'N20', 'N2a', 'O20', 'O2a', 'P20', 'P2a'];
  const ORDER = [...L01, ...L02, ...L03, ...L04];
  it('her tohumda doğru yol 59 işi (24 farklı, 35 tekrar) sırayla bitirir; yedekler gelmez, üç bölüm sırayla kapanır', () => {
    for (const seed of SEEDS) {
      const S = fresh(seed);
      const events: any[] = [];
      for (const id of R.solve(S)) { expect(R.tags(S, { id }).every((x: string) => x.endsWith(':follow'))).toBe(true); events.push(...act(S, id)); }
      expect(R.status(S)).toBe('won');
      expect(S.records.map((r: any) => r.id)).toEqual(ORDER);
      expect(S.records.every((r: any) => r.clean)).toBe(true);
      const done = events.filter((e) => e.type === 'level_completed').map((e) => [e.payload.levelId.slice(-3), e.payload.tasksTotal]);
      expect(done).toEqual([['L01', 19], ['L02', 17], ['L03', 15], ['L04', 8]]);
      expect(events.filter((e) => e.type === 'level_started').map((e) => e.payload.levelId.slice(-3))).toEqual(['L02', 'L03', 'L04']);
    }
  }, 60000);
  it('tekrarlar asıl işin hemen ardından, aynı beceriyle ve azalan yardımla gelir; doğru parça komşudan farklıdır', () => {
    const planned = R.PLANNED.map((q: any) => q.id);
    expect(planned).toEqual(ORDER);
    for (const base of ['T1', 'T2', 'T3', 'T4', 'T5']) {
      const chain = R.JOBS.filter((q: any) => q.rep === base);
      expect(chain.map((q: any) => q.phase)).toEqual(['independent', 'transfer', 'transfer', 'independent']);
      expect(chain.map((q: any) => q.extra || 0)).toEqual([0, 0, 1, 2]);
      expect(new Set(chain.map((q: any) => q.skill)).size).toBe(1);
      expect(planned.indexOf(chain[0].id)).toBe(planned.indexOf(base) + 1);
      const sol = [job(base), ...chain].map((q: any) => R.solutions(q)[0]);
      // Ardışık iki görevin doğru parçaları aynı değil.
      sol.slice(0, 3).reduce((a: any, b: any) => { expect(Object.entries(b).join()).not.toBe(Object.entries(a).join()); return b; });
    }
  });
  it('L02 ve L03 zincirleri: yeni iş, hemen ardından tekrarları, sonda yalnız gerekirse gelen yedek', () => {
    for (const letter of 'ABCDEFGHIJKMNOP') {
      const chain = R.JOBS.filter((q: any) => q.level && q.id[0] === letter);
      const [head, ...reps] = chain;
      expect(head.rep, head.id).toBeUndefined();
      expect(reps.map((q: any) => q.extra || 0), letter).toEqual('FMNOP'.includes(letter) ? [0, 2] : [0, 0, 2]);
      expect(reps.every((q: any) => q.rep === head.id && q.skill === head.skill), letter).toBe(true);
      expect(new Set(chain.map((q: any) => tr[`${q.id}.need`])).size, letter).toBe(chain.length);
    }
  });
  it('son tekrar yardımsız çözülmezse yedek benzer görev gelir; atlama eylemi yoktur', () => {
    const S = fresh(5);
    while (R.job(S).id !== 'S2') act(S, [...R.goodActions(S)][0] as string);
    expect(ids(S).some((x) => /skip|atla|next/.test(x))).toBe(false);
    const sol = R.solutions(job('S2'))[0];
    act(S, 'put-isik'); act(S, 'bay-cikti'); act(S, 'put-' + sol.cikti); act(S, 'test'); act(S, 'fix');
    while (R.job(S).id === 'S2') act(S, [...R.goodActions(S)][0] as string);
    expect(R.job(S).id).toBe('S3');
    while (R.job(S).id === 'S3') act(S, [...R.goodActions(S)][0] as string);
    // Yedek yardımsız çözüldü: ikinci yedek gelmez.
    expect(R.job(S).id).toBe('T2');
  });
  it('yedek de yardımlıysa beceri anlatılır ve bir benzer iş daha gelir; zincir en çok beş iştir', () => {
    const S = fresh(5);
    const miss = (id: string) => {
      const sol = R.solutions(job(id))[0], bad = job(id).tray.algilayici.find((m: string) => m !== sol.algilayici);
      for (const k of job(id).open) { act(S, 'bay-' + k); act(S, 'put-' + (k === 'algilayici' ? bad : sol[k])); }
      act(S, 'test'); act(S, 'fix');
      while (R.job(S).id === id) act(S, [...R.goodActions(S)][0] as string);
    };
    while (R.job(S).id !== 'S2') act(S, [...R.goodActions(S)][0] as string);
    miss('S2');
    miss('S3');
    expect(R.job(S).id).toBe('S4');
    expect(S.step).toBe('lesson');
    expect(ids(S).filter((x) => x !== 'listen')).toEqual(['learn']);
    expect(R.upgrade(JSON.parse(JSON.stringify(S))).step).toBe('lesson');
    act(S, 'learn');
    miss('S4');
    expect(R.job(S).id).toBe('T2');
    expect(S.records.filter((r: any) => ['T1', 'S1', 'S2', 'S3', 'S4'].includes(r.id))).toHaveLength(5);
    for (const skill of new Set(R.JOBS.filter((q: any) => q.rep).map((q: any) => q.skill))) for (const k of ['p', 'e']) expect(tr[`ui.lesson.${skill}.${k}`], `${skill}.${k}`).toBeTruthy();
  });
  it('bir oturumda en çok on iş: sonra durak; sürdürünce kaldığı yerden', () => {
    const S = fresh(8);
    while (S.step !== 'rest') act(S, [...R.goodActions(S)][0] as string);
    expect(S.records).toHaveLength(10);
    expect(ids(S).filter((x) => x !== 'listen')).toEqual(['resume']);
    const saved = R.upgrade(JSON.parse(JSON.stringify(S)));
    expect(saved.step).toBe('build');
    act(S, 'resume');
    expect(R.job(S).id).toBe('A1');
    let at = 10;
    while (!S.done) { if (S.step === 'rest') { expect(S.records.length - at).toBe(10); at = S.records.length; } act(S, [...R.goodActions(S)][0] as string); }
    expect(at).toBe(50);
    // Farklı görev: yeni beceri getiren asıl işler; tekrar ve yedek sayılmaz.
    expect(R.PLANNED.filter((q: any) => !q.rep)).toHaveLength(24);
  });
  it('stantlar iki ya da üç tane; ulaşım yalnız doğru olabildiği işte; her nedenin metni var ve doğru neden tek başına en uzun değil', () => {
    for (const q of BUILDS.filter((x: any) => x.stalls)) {
      expect(q.stalls.length).toBeLessThanOrEqual(3);
      expect(q.stalls.length).toBeGreaterThanOrEqual(2);
      for (const a of q.area) expect(q.stalls, q.id).toContain(a);
      if (q.stalls.includes('ulasim')) expect(q.area, q.id).toContain('ulasim');
      for (const a of q.area) expect(tr[`why.${q.id}.${a}`], q.id).toBeTruthy();
      for (const x of ['x1', 'x2']) expect(tr[`why.${q.id}.${x}`], q.id).toBeTruthy();
    }
    const longest = BUILDS.filter((x: any) => x.stalls).filter((q: any) => tr[`why.${q.id}.${q.area[0]}`].length > Math.max(tr[`why.${q.id}.x1`].length, tr[`why.${q.id}.x2`].length));
    expect(longest.length).toBeLessThanOrEqual(6);
    // Tartışmalı işte de doğru neden her seferinde en uzun olmaz.
    const argue = BUILDS.filter((x: any) => x.argue);
    expect(argue.filter((q: any) => tr[`why.${q.id}.ok`].length > Math.max(tr[`why.${q.id}.x1`].length, tr[`why.${q.id}.x2`].length)).length).toBeLessThan(argue.length);
  });
  it('yanlış neden standa yerleştirmez ve işi yardımsız saymaz', () => {
    const S = fresh(4);
    while (S.step !== 'why') act(S, [...R.goodActions(S)][0] as string);
    act(S, 'why-x2');
    expect(S.step).toBe('why');
    act(S, 'why-ok');
    expect(S.records.at(-1).clean).toBe(false);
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
    const at = (id: string, tries: number) => ({ ti: R.JOBS.findIndex((q: any) => q.id === id), tries, hint: 0 });
    expect(R.hintable(at('T1', 0))).toBe(true);
    expect(R.hintable(at('T4', 0))).toBe(false);
    expect(R.hintable(at('T4', 2))).toBe(true);
    expect(R.hintable(at('T7', 9))).toBe(false);
    expect(R.hintable(at('S2', 9))).toBe(false);
    for (const q of BUILDS.filter((x: any) => x.phase !== 'transfer')) expect(tr[`${q.id}.hint`], q.id).toBeTruthy();
  });
  it('yanlış alana götürülen cihaz standa konmaz; yanlış verilen buluş ziyaretçiyi geçirmez', () => {
    const S = fresh(4);
    while (S.step !== 'shelf') act(S, [...R.goodActions(S)][0] as string);
    expect(ids(S)).not.toContain('area-ulasim');
    const ev = act(S, 'area-eglence');
    expect(ev.find((e: any) => e.type === 'attempt').payload).toMatchObject({ correct: false, errorCode: 'E_ALAN' });
    expect(S.step).toBe('shelf');
    act(S, 'area-uretim'); act(S, 'why-ok'); act(S, 'next');
    while (R.job(S).id !== 'T8') act(S, [...R.goodActions(S)][0] as string);
    while (S.step === 'sort') act(S, [...R.goodActions(S)][0] as string);
    const ok = [...R.goodActions(S)] as string[], bad = ids(S).find((x) => x.startsWith('give-') && !ok.includes(x))!;
    act(S, bad);
    expect(S.visit).toBe(0);
    expect(tr[`T8.no.${S.last.v}`]).toBeTruthy();
  });
});

describe('fuar', () => {
  const atFair = (seed: number) => { const S = fresh(seed); while (R.job(S).id !== 'T8') act(S, [...R.goodActions(S)][0] as string); return S; };
  const place = (S: any, at: (x: any) => string) => { for (const x of R.cards(S.round)) { expect(ids(S)).not.toContain('open'); act(S, 'pick-' + x.id); act(S, 'stand-' + at(x)); } return act(S, 'open'); };
  it('önce beş kullanım alanı, sonra teknoloji türü; yanlış her kart nedeniyle tepsiye döner', () => {
    const S = atFair(5);
    expect(R.ROUNDS.area).toEqual(['saglik', 'egitim', 'uretim', 'eglence', 'iletisim']);
    const ev = place(S, () => 'saglik');
    expect(ev.find((e: any) => e.type === 'attempt').payload).toMatchObject({ stepId: 'sort-area', correct: false, errorCode: 'E_ALAN' });
    expect(S.back).toHaveLength(R.SAMPLES.filter((x: any) => !x.area.includes('saglik')).length);
    for (const x of S.back) expect(tr[`zn.${x.at}`]).toBeTruthy();
    expect(S.sort.saat).toBe('saglik');
    expect(R.validSave(JSON.parse(JSON.stringify(S)))).toBe(true);
    while (!S.done) act(S, [...R.goodActions(S)][0] as string);
    expect(S.records.find((r: any) => r.id === 'T8').clean).toBe(false);
  });
  it('iki alana ya da iki türe de giren örnek her iki standda kabul edilir', () => {
    for (const pick of [0, 1]) {
      const S = atFair(6);
      place(S, (x) => x.area[pick] ?? x.area[0]);
      expect(S.round).toBe('kind');
      place(S, (x) => x.kind[pick] ?? x.kind[0]);
      expect(S.step).toBe('build');
    }
  });
  it('her örneğin ve her standın metni var; her türün en az bir örneği var', () => {
    for (const x of R.SAMPLES) { expect(tr[`x.${x.id}`]).toBeTruthy(); expect(tr[`x2.${x.id}`]).toBeTruthy(); }
    for (const k of R.USES) { expect(tr[`z.${k}`]).toBeTruthy(); expect(R.SAMPLES.some((x: any) => x.area[0] === k)).toBe(true); }
    for (const k of R.KINDS) { expect(tr[`kn.${k}`]).toBeTruthy(); expect(R.SAMPLES.some((x: any) => x.kind?.[0] === k)).toBe(true); }
  });
  it('ziyaretçinin sözü ile doğru kartın yazısı ortak kelime taşımaz; kartta parça adı yok', () => {
    const stems = (text: string) => new Set((text.toLocaleLowerCase('tr').match(/\p{L}{4,}/gu) ?? []).map((w) => w.slice(0, 4)));
    const parts = (Object.values(R.MODULES).flat() as string[]).map((m) => tr[`m.${m}`].toLocaleLowerCase('tr')).filter((n) => n.length > 3);
    for (const d of R.DEVICES) for (const name of parts) expect(tr[`do.${d}`].toLocaleLowerCase('tr'), `${d} ${name}`).not.toContain(name);
    for (const v of job('T8').visitors) for (const d of v.ok) {
      const card = stems(`${tr[`${d}.name`]} ${tr[`do.${d}`]}`);
      expect([...stems(tr[`T8.v.${v.id}`])].filter((w) => card.has(w)), `${v.id} ${d}`).toEqual([]);
    }
  });
});

describe('onarım işi', () => {
  const atRepair = () => { const S = fresh(3); while (R.job(S).id !== 'T9') act(S, [...R.goodActions(S)][0] as string); return S; };
  it('bozuk cihazın belirtisiyle başlar ve yalnız bir parça değişir', () => {
    const S = atRepair();
    expect(S.step).toBe('result');
    expect(S.res.err).toBe('E_ALGI');
    act(S, 'fix');
    act(S, 'bay-cikti'); act(S, 'put-mesaj');
    act(S, 'bay-algilayici'); act(S, 'put-mesafe');
    expect(S.build).toMatchObject({ algilayici: 'mesafe', beyin: 'kural', cikti: 'lamba' });
    act(S, 'test');
    expect(S.res.ok).toBe(true);
  });
  it('suçsuz parçayı değiştirmek belirtiyi sürdürür', () => {
    const q = job('T9');
    for (const parts of [{ beyin: 'yz' }, { cikti: 'hoparlor' }, { cikti: 'mesaj' }]) expect(R.simulate(q, { ...q.fixed, ...q.given, ...parts }).err).toBe('E_ALGI');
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
      // İki müşterili işte önce kişi (2 seçenek) ve neden (3 seçenek) bilinmeli.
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
    expect(pass / total).toBeLessThan(0.2);
  });
  it('en yeni görünen parçayı seçmek işlerin çoğunu daha sade parçaya kaptırır', () => {
    const newest = ['yz', 'ag', 'gunes', 'bulut', 'kamera', 'ar'];
    const wins = BUILDS.filter((q: any) => { const sol = R.solutions(q)[0]; const open = q.open.filter((k: string) => q.tray[k].some((m: string) => newest.includes(m))); return open.length && open.every((k: string) => newest.includes(sol[k])); }).map((q: any) => q.id);
    expect(wins.filter((id: string) => !job(id).level)).toEqual(['C1', 'C3', 'D1', 'D3', 'T4', 'P1', 'P4', 'T6', 'T7']);
    expect(wins.length / BUILDS.length).toBeLessThan(0.3);
  });
  it('rastgele eylem seçen bot yardımsız ustalık kazanamaz', () => {
    for (const seed of SEEDS.slice(0, 20)) {
      const S = fresh(seed);
      let x = seed * 7919;
      for (let i = 0; i < 1200 && !S.done; i++) {
        const list = ids(S).filter((a) => a !== 'listen');
        x = (Math.imul(x, 48271) + 11) >>> 0;
        R.apply(S, { id: list[(x >>> 9) % list.length] });
      }
      const open = S.records.filter((r: any) => r.phase !== 'guided');
      expect(open.filter((r: any) => r.clean).length / Math.max(1, open.length), `tohum ${seed}`).toBeLessThanOrEqual(.35);
    }
  });
});

describe('kayıt', () => {
  it('ortadaki kayıt geri yüklenip aynı yoldan biter', () => {
    const S = fresh(9);
    for (let i = 0; i < 37; i++) act(S, [...R.goodActions(S)][0] as string);
    const back = JSON.parse(JSON.stringify(S));
    expect(R.validSave(back)).toBe(true);
    expect(R.solve(back)).toEqual(R.solve(S));
  });
  it('eski ya da bozuk kayıt reddedilir', () => {
    const good = fresh(3);
    expect(R.validSave(good)).toBe(true);
    for (const bad of [null, {}, { v: 0 }, { ...good, v: 2 }, { ...good, ti: 99 }, { ...good, jid: 'T2' }, { ...good, build: { algilayici: 'pompa' } }, { ...good, step: 'eski' }, { v: 1, level: 3, parts: ['ram'] }, { ...good, step: 'result', res: null }]) {
      expect(R.validSave(bad), JSON.stringify(bad)?.slice(0, 60)).toBe(false);
    }
  });
});

describe('eski sürüm kaydı', () => {
  const OLD = ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
  const rec = (ids: string[]) => ids.map((id) => ({ id, phase: 'guided', clean: true }));
  const base = { v: 1, seed: 3, records: [], events: [], done: false, hint: 0, tries: 0, dirty: false, res: null, last: null, visit: 0, visitTries: 0 };
  it('a54e0ef: bitmiş oyun yeni bölümle açılır; eski işler biter kalır', () => {
    const s = R.upgrade({ ...base, ti: 7, step: 'done', done: true, records: rec([...OLD, 'T8']), sort: {}, build: {}, bay: null });
    // Eski sürümde olmayan tekrarlar önce gelir.
    expect(s).toMatchObject({ done: false, jid: 'S1', step: 'build' });
    expect(s.records).toHaveLength(8);
    R.solve(s);
  });
  it('a54e0ef: fuarda kalan kayıt korunur, eksik tekrarlar sırayla gelir', () => {
    const s = R.upgrade({ ...base, ti: 7, step: 'sort', records: rec(OLD), sort: { saat: 'yz' }, back: [], opens: 0, pick: null, build: {}, bay: null });
    expect(s).toMatchObject({ jid: 'S1', step: 'build' });
    expect(s.records).toHaveLength(7);
    R.solve(s);
  });
  it('2fb1428: turlu fuar dizilimi saklanır ve fuara gelince geri açılır', () => {
    const s = R.upgrade({ ...base, ti: 8, step: 'sort', round: 'kind', records: rec([...OLD, 'T9']), sort: { saat: 'giyilebilir' }, back: [], opens: 1, pick: null, build: {}, bay: null });
    expect(s.jid).toBe('S1');
    while (R.job(s).id !== 'T8') R.apply(s, { id: [...R.goodActions(s)][0] });
    if (s.step === 'rest') R.apply(s, { id: 'resume' });
    expect(s).toMatchObject({ step: 'sort', round: 'kind', sort: { saat: 'giyilebilir' } });
  });
  it('işin ortasındaki kayıt: ilk eksik iş açılır; sırası gelen iş aynen sürer', () => {
    const mid = R.upgrade({ ...base, ti: 4, step: 'build', records: rec(['T1', 'T2', 'T3', 'T4']), build: { govde: 'kutu', cikti: 'mesaj' }, bay: 'algilayici' });
    expect(mid.jid).toBe('S1');
    const first = R.upgrade({ ...base, ti: 0, step: 'build', records: [], build: { govde: 'kutu', beyin: 'kural', guc: 'pilb', baglanti: 'yok', algilayici: 'isi' }, bay: 'cikti' });
    expect(first).toMatchObject({ jid: 'T1', build: { algilayici: 'isi' } });
  });
});

describe('canlı kayıt (a164eee)', () => {
  it('ilk bölümü bitirmiş kayıt ikinci bölümden sürer; numaralar değişmez', () => {
    const S = fresh(7);
    while (R.job(S).id !== 'T8') act(S, [...R.goodActions(S)][0] as string);
    while (R.job(S).id === 'T8') act(S, [...R.goodActions(S)][0] as string);
    const live = { ...JSON.parse(JSON.stringify(S)), ti: R.JOBS.findIndex((q: any) => q.id === 'T8'), jid: 'T8', step: 'done', done: true, sort: {}, round: 'kind', back: [], visit: 5, build: {}, bay: null };
    live.records = live.records.filter((r: any) => !job(r.id).level);
    expect(live.records).toHaveLength(19);
    const s = R.upgrade(live);
    expect(s).toMatchObject({ done: false, jid: 'A20', step: 'build' });
    expect(R.validSave(s)).toBe(true);
    R.solve(s);
  });
});

describe('yeni kararlar', () => {
  const at = (id: string, seed = 3) => {
    const S = fresh(seed);
    while (R.job(S).id !== id || S.step === 'lesson' || S.step === 'intro') act(S, [...R.goodActions(S)][0] as string);
    return S;
  };
  it('önceden söyle: her durum için karar verilmeden denenmez; yanlış kartlar nedeniyle döner', () => {
    const S = at('O20'), q = R.job(S);
    expect(S.step).toBe('predict');
    for (const x of q.items.slice(0, 3)) act(S, `yes-${x.id}`);
    expect(ids(S)).not.toContain('check');
    act(S, `yes-${q.items[3].id}`);
    const wrong = q.items.filter((x: any) => !x.yes).map((x: any) => x.id);
    expect(act(S, 'check')[0]).toMatchObject({ type: 'attempt', payload: { errorCode: 'E_KAVRAM' } });
    // İlk yanlışta yalnız bir yanlış kart işaretlenir; hepsi ikinci yanlışta açılır.
    expect(S.back).toHaveLength(1);
    expect(wrong).toContain(S.back[0]);
    act(S, `yes-${S.back[0]}`); act(S, 'check');
    expect([...S.back].sort()).toEqual([...wrong].sort());
    for (const id of wrong) act(S, `no-${id}`);
    act(S, 'check');
    expect(S.records.at(-1)).toMatchObject({ id: 'O20', clean: false });
  });
  it('kartların sırası tohuma göre değişir', () => {
    const orders = new Set([1, 2, 3, 4, 5, 6, 7, 8].map((seed) => R.actions(at('P20', seed)).map((a: any) => a.id).filter((x: string) => x.startsWith('mark-')).join()));
    expect(orders.size).toBeGreaterThan(2);
  });
  it.each(['spot', 'shelf', 'why'])('0ba6d50 kaydı, yanlış stant işinin "%s" adımında: tahmin işi baştan açılır ve biter', (step) => {
    const S = at('O20');
    const old = { ...JSON.parse(JSON.stringify(S)), step, area: 'uretim', marks: undefined, back: undefined, bay: null };
    const s = R.upgrade(old);
    expect(s).toMatchObject({ jid: 'O20', step: 'predict' });
    for (const id of R.solve(s)) act(s, id);
    expect(R.status(s)).toBe('won');
  });
  it('akıllı mı: hepsini işaretlemek ya da birini atlamak geçmez, yanlış kartlar söylenir', () => {
    const S = at('P20'), q = R.job(S);
    expect(ids(S)).not.toContain('check');
    for (const x of q.items) act(S, `mark-${x.id}`);
    expect(act(S, 'check')[0]).toMatchObject({ payload: { errorCode: 'E_KAVRAM' } });
    const wrong = q.items.filter((x: any) => !x.yes).map((x: any) => x.id);
    expect(S.back).toHaveLength(1);
    expect(wrong).toContain(S.back[0]);
    act(S, `mark-${wrong[0]}`); act(S, `mark-${wrong[0]}`); act(S, 'check');
    expect([...S.back].sort()).toEqual([...wrong].sort());
    for (const id of wrong) act(S, `mark-${id}`);
    act(S, 'check');
    expect(S.records.at(-1)).toMatchObject({ id: 'P20', clean: false });
    for (const x of q.items) expect(tr[`P20.no.${x.id}`]).toBeTruthy();
  });
  it('iki kişi: her yuva kendi tepsisinden dolar', () => {
    const S = at('N20');
    act(S, 'bay-cikti2'); act(S, 'put-lamba');
    expect(S.build.cikti2).toBe('lamba'); expect(S.build.cikti).toBeUndefined();
    act(S, 'bay-cikti'); act(S, 'put-hoparlor');
    expect(R.validSave(S)).toBe(true);
    expect(R.simulate(R.job(S), S.build).ok).toBe(true);
  });
});

describe('yayımlanmış sürüm kaydı (69647f2)', () => {
  const finished = () => {
    const S = fresh(9);
    while (R.job(S).id !== 'M20') act(S, [...R.goodActions(S)][0] as string);
    const records = S.records.slice();
    expect(records).toHaveLength(51);
    return { S, save: { ...JSON.parse(JSON.stringify(S)), ti: R.JOBS.findIndex((q: any) => q.id === 'K3b'), jid: 'K3b', step: 'done', done: true, records, news: undefined } };
  };
  it('bitirmiş oyuncu yeni müşterilerden sürer ve bu ekranda söylenir', () => {
    const s = R.upgrade(finished().save);
    expect(s).toMatchObject({ done: false, jid: 'M20', news: true });
    expect(tr['ui.news']).toContain('yeni müşteriler');
    for (const id of R.solve(s)) act(s, id);
    expect(R.status(s)).toBe('won');
  });
  it.each([
    ['C20', { algilayici: 'mesafe', cikti: 'lamba', baglanti: 'ag' }],
    ['G30', { algilayici: 'isi', beyin: 'yz', cikti: 'mesaj' }],
  ])('%s: eskiden geçen kurulumla neden sorusunda kalan kayıt denemeye döner ve biter', (id, parts) => {
    const S = fresh(9);
    while (R.job(S).id !== id || S.step === 'lesson') act(S, [...R.goodActions(S)][0] as string);
    const old = { ...JSON.parse(JSON.stringify(S)), step: 'why', area: 'ok', build: { ...S.build, ...parts }, bay: R.job(S).open[0] };
    const s = R.upgrade(old);
    expect(s).toMatchObject({ jid: id, step: 'result' });
    expect(s.res.ok).toBe(false);
    for (const a of R.solve(s)) act(s, a);
    expect(R.status(s)).toBe('won');
  });
});

describe('metin anahtarları', () => {
  // Oyun eksik anahtarda hata atar. Her iş ve her benzeri için ekranın isteyeceği anahtarlar burada toplanır.
  it('her işin adı, sahibi, isteği, ipucu, olayları, nedenleri ve stant yazıları var', () => {
    const miss = new Set<string>();
    const need = (...keys: string[]) => keys.forEach((k) => { if (!(k in tr)) miss.add(k); });
    for (const q of R.JOBS) {
      if (q.extra === 2) need(`ui.lesson.${q.skill}.p`, `ui.lesson.${q.skill}.e`);
      if (q.kind === 'fair') continue;
      need(`${q.id}.name`, `${q.id}.who`, `${q.id}.need`);
      if (q.items) {
        need(`ui.${q.kind}.hint`, `ui.${q.kind}.check`, `ui.${q.kind}.ask`, 'ui.smart.first', 'ui.smart.back');
        for (const x of q.items) need(`${q.id}.x.${x.id}`, `${q.id}.no.${x.id}`);
        continue;
      }
      need(`${q.id}.ok`);
      if (q.phase === 'guided' || q.phase === 'independent') need(`${q.id}.hint`);
      for (const e of q.events) need(`${q.id}.ev.${e.id}`);
      for (const k of q.open) { need(`slot.${k}`); for (const m of q.tray[k]) need(`m.${m}`, `d.${m}`); }
      for (const b of R.combos(q)) {
        const res = R.simulate(q, b);
        for (const e of res.events) {
          need(R.lineKey(q, b, e));
          if (b.cikti) need(`did.${b.cikti}`);
          if (R.picture(q, b, e).message === 'got') need(`msg.${q.id}`);
        }
        if (res.ok) continue;
        const { key, long, general } = R.reasonKey(q, b, res);
        if (!(long in tr) && !(key in tr)) need(general);
      }
      if (q.stalls) {
        need(`${q.id}.area`, `${q.id}.concept`, `why.${q.id}.x1`, `why.${q.id}.x2`);
        for (const a of q.stalls) need(`area.${a}`);
        for (const a of q.area) need(`why.${q.id}.${a}`);
      }
      if (q.argue) need(`why.${q.id}.ok`, `why.${q.id}.x1`, `why.${q.id}.x2`);
      if (q.two) {
        need(`${q.id}.a.who`, `${q.id}.a.need`, `${q.id}.a.fact`);
        for (const e of q.two.events) need(`${q.id}a.ev.${e.id}`);
        for (const x of ['ok', 'x1', 'x2']) need(`why.${q.id}.n.${x}`);
      }
    }
    // Fuar: raftaki buluşlar, ziyaretçiler ve iki ayırma turu.
    for (const d of R.DEVICES) need(`${d}.name`, `do.${d}`);
    need('T9.name');
    for (const c of R.SAMPLES) need(`x.${c.id}`, `x2.${c.id}`);
    for (const a of R.ROUNDS.area) need(`z.${a}`, `zn.${a}`);
    for (const k of R.ROUNDS.kind) need(`k.${k}`, `kn.${k}`, `kd.${k}`);
    expect([...miss]).toEqual([]);
  });
});

describe('paket', () => {
  it('manifest hata kodları kurallarla aynı; yardımsız ve transfer işleri var', () => {
    expect([...new Set(manifest.levels.flatMap((l: any) => l.errorCodes))].sort()).toEqual([...R.CODES].sort());
    expect(manifest.levels.map((l: any) => l.levelId)).toEqual(R.LEVELS.map((l: any) => l.id));
    expect(manifest.errorToLevel).toEqual(R.ERROR_TO_LEVEL);
    expect(R.JOBS.filter((q: any) => !q.rep && !q.level).map((q: any) => q.phase)).toEqual(['guided', 'guided', 'guided', 'independent', 'independent', 'independent', 'transfer', 'transfer', 'transfer']);
    expect(new Set(BUILDS.map((q: any) => q.scene)).size).toBeGreaterThanOrEqual(3);
  });
  it('varlık manifestindeki her dosya var', () => {
    const list = JSON.parse(readFileSync(join(dir, 'game', 'assets', 'manifest.json'), 'utf8')).assets;
    for (const a of list) expect(existsSync(join(dir, 'game', 'assets', a.path)), a.path).toBe(true);
  });
});
