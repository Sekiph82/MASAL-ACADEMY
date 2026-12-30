// Spor Hakemi (G06-10-01) — kural, konu ve kayıt testleri.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { gamesDir, loadRules, tools } from '../helpers/game-rules';

const dir = join(gamesDir, 'G06-10-01'), R = loadRules('G06-10-01');
const tr = JSON.parse(readFileSync(join(dir, 'game', 'i18n', 'tr.json'), 'utf8'));
const manifest = JSON.parse(readFileSync(join(dir, 'masal.json'), 'utf8'));
const SEEDS = Array.from({ length: 60 }, (_, i) => i + 1);
const fresh = (seed = 1): any => ({ _rng: 1, seed, turn: 0, log: [], ...R.init(seed, tools(seed)) });
const ids = (S: any): string[] => R.actions(S).map((a: any) => a.id);
const act = (S: any, id: string) => { expect(ids(S), `${R.task(S)} ${S.step}: ${id}`).toContain(id); R.apply(S, { id }); return S.events; };
const good = (S: any): string => [...R.goodActions(S)][0] as string;
const until = (seed: number, pred: (S: any) => boolean) => { const S = fresh(seed); for (let i = 0; i < 300 && !pred(S); i++) act(S, good(S)); expect(pred(S)).toBe(true); return S; };
const attempt = (ev: any[]) => ev.find((e) => e.type === 'attempt')?.payload;
const ticks = (S: any, n: number) => { for (let i = 0; i < n; i++) act(S, 'tick'); };

describe('akış', () => {
  it('her tohumda doğru yol dört görevi ipucusuz bitirir; atlama eylemi yok', () => {
    for (const seed of SEEDS) {
      const S = fresh(seed);
      for (const id of R.solve(S)) { expect(id).not.toMatch(/skip|gec/); act(S, id); }
      expect(R.status(S)).toBe('won');
      expect(S.records.map((r: any) => r.id)).toEqual(['T1', 'T2', 'T3', 'T4']);
      expect(S.records.every((r: any) => r.clean)).toBe(true);
    }
  });
  it('belirlenimci; tohum yerleri, yönü, sırayı ve görüş noktalarını değiştirir', () => {
    expect(fresh(9)).toEqual(fresh(9));
    const uniq = (f: (s: any) => unknown) => new Set(SEEDS.map((s) => JSON.stringify(f(fresh(s))))).size;
    expect(uniq((s) => s.place)).toBeGreaterThan(3);
    expect(uniq((s) => s.clips[0].foul)).toBe(2);
    expect(uniq((s) => s.clips.map((c: any) => c.team))).toBe(4);
    expect(uniq((s) => Object.keys(s.clips[0].views).find((v) => s.clips[0].views[v] === 'near'))).toBe(3);
    expect(uniq((s) => s.ball)).toBe(4);
    expect(uniq((s) => s.verbOrder)).toBeGreaterThan(3);
  });
  it('her maçta bir çelme ve bir temiz pozisyon vardır', () => {
    for (const seed of SEEDS) expect(fresh(seed).clips.map((c: any) => c.foul).sort()).toEqual([false, true]);
  });
  it('kayıt: her adımda kopyalanan durum aynı yoldan sürer', () => {
    const S = fresh(5);
    for (const id of R.solve(S)) {
      const copy = JSON.parse(JSON.stringify(S));
      act(S, id); R.apply(copy, { id });
      expect(copy).toEqual(JSON.parse(JSON.stringify(S)));
    }
  });
});

describe('saha turu', () => {
  const at = (seed: number, item: string) => { const S = until(seed, (s) => s.step === 'walk'); act(S, `go-${item}`); return S; };
  it.each([['su', 'keep', 'E_RISK_KALDI'], ['su', 'move', 'E_ONLEM_TURU'], ['canta', 'fix', 'E_ONLEM_TURU'], ['kale', 'keep', 'E_RISK_KALDI'], ['huni', 'move', 'E_GEREKSIZ_KALDIRMA'], ['bank', 'fix', 'E_GEREKSIZ_KALDIRMA']])('%s + %s → %s, yeniden denenir, temiz sayılmaz', (item, verb, code) => {
    const S = at(2, item);
    expect(attempt(act(S, `do-${verb}`)).errorCode).toBe(code);
    expect(S.step).toBe('explain'); act(S, 'retry'); expect(S.step).toBe('judge');
    while (!S.records.length) act(S, good(S));
    expect(S.records[0].clean).toBe(false);
  });
  it('hepsini kaldırmak da hiçbirine dokunmamak da geçmez', () => {
    const needs = R.ITEMS.map((i: any) => i.need);
    expect(new Set(needs).size).toBe(3);
    expect(needs.filter((n: string) => n === 'keep').length).toBe(2);
  });
});

describe('düdük anı', () => {
  const clip = (seed: number) => until(seed, (s) => s.ti === 1 && s.step === 'clip');
  it('erken, gereksiz, zamanında, geç ve hiç', () => {
    const e = clip(1).ball.enter;
    const cases: [number, string | null][] = [[2, 'E_GEREKSIZ_DURDURMA'], [e - 1, 'E_ERKEN'], [e, null], [e + 2, null], [e + 3, 'E_GEC']];
    for (const [m, code] of cases) { const S = clip(1); ticks(S, m); expect(attempt(act(S, 'whistle')).errorCode).toBe(code); }
    const S = clip(1); ticks(S, R.LAST); expect(attempt(act(S, 'letgo')).errorCode).toBe('E_GORMEDI');
  });
  it('geri sarmak cezasızdır', () => { const S = clip(3); ticks(S, 6); act(S, 'rewind'); expect(S.moment).toBe(0); expect(S.dirty).toBe(false); });
});

describe('pozisyon', () => {
  const at = (seed: number, foul: boolean, kind = 'near') => {
    const S = until(seed, (s) => s.ti === 2 && s.step === 'spot' && s.clips[s.ci].foul === foul);
    const c = S.clips[S.ci]; act(S, `view-${Object.keys(c.views).find((v) => c.views[v] === kind)}`);
    return { S, c };
  };
  it('kapalı ya da uzak noktadan verilen doğru karar da sayılmaz', () => {
    for (const kind of ['blocked', 'far']) { const { S, c } = at(4, true, kind); ticks(S, 7); act(S, 'whistle'); expect(attempt(act(S, `sig-${c.team}`)).errorCode).toBe('E_GORUS'); }
  });
  it('çelme: zamanında düdük ve doğru takım; yanlışlar ayrı kodlanır', () => {
    for (const seed of [1, 2, 3, 6]) {
      let { S, c } = at(seed, true); ticks(S, 7); act(S, 'whistle'); expect(attempt(act(S, `sig-${c.team}`)).correct).toBe(true);
      ({ S, c } = at(seed, true)); ticks(S, 7); act(S, 'whistle'); expect(attempt(act(S, `sig-${c.team === 'mavi' ? 'kirmizi' : 'mavi'}`)).errorCode).toBe('E_YON');
      ({ S, c } = at(seed, true)); ticks(S, 3); act(S, 'whistle'); expect(attempt(act(S, `sig-${c.team}`)).errorCode).toBe('E_ERKEN');
      ({ S } = at(seed, true)); ticks(S, R.LAST); expect(attempt(act(S, 'sig-devam')).errorCode).toBe('E_FAUL_KACTI');
    }
  });
  it('temiz top alma: devam doğru, düdük yanlış', () => {
    let { S } = at(2, false); ticks(S, R.LAST); expect(attempt(act(S, 'sig-devam')).correct).toBe(true);
    ({ S } = at(2, false)); ticks(S, 7); act(S, 'whistle'); expect(attempt(act(S, 'sig-mavi')).errorCode).toBe('E_FAUL_YOK');
  });
});

describe('ilk yardım', () => {
  const care = () => until(8, (s) => s.ti === 3 && s.step === 'care');
  it.each([['lift', 'E_HAREKET'], ['rub', 'E_SICAK'], ['hot', 'E_SICAK'], ['ice', 'E_DOGRUDAN_BUZ'], ['play', 'E_YALNIZ']])('%s → %s', (a, code) => { const S = care(); expect(attempt(act(S, `aid-${a}`)).errorCode).toBe(code); expect(S.aid).toEqual([]); });
  it('sıra: düdükten önce sorulmaz, sormadan soğuk konmaz, soğuktan önce sarılmaz', () => {
    const S = care();
    expect(attempt(act(S, 'aid-ask')).errorCode).toBe('E_SIRA'); act(S, 'aid-whistle');
    expect(attempt(act(S, 'aid-cold')).errorCode).toBe('E_SIRA'); act(S, 'aid-ask');
    expect(attempt(act(S, 'aid-wrap')).errorCode).toBe('E_SIRA');
    for (const a of ['teacher', 'space', 'cold', 'wrap', 'raise']) act(S, `aid-${a}`);
    expect(S.records.at(-1).clean).toBe(false);
  });
});

describe('metin ve paket', () => {
  it('her hata kodu manifestte ve açıklaması var; her eylemin Türkçe etiketi ve görev ipuçları var', () => {
    expect(manifest.levels[0].errorCodes.sort()).toEqual([...R.CODES].sort());
    for (const c of R.CODES.filter((x: string) => !['E_RISK_KALDI', 'E_GEREKSIZ_KALDIRMA', 'E_ONLEM_TURU', 'E_SIRA'].includes(x))) expect(Object.keys(tr).some((k) => k.startsWith(`err.${c}`)), c).toBe(true);
    for (const i of R.ITEMS) for (const p of ['item', 'go', 'T1.item', 'ok.T1', 'no.T1']) expect(tr[`${p}.${i.id}`], `${p}.${i.id}`).toBeTruthy();
    for (const a of R.AID) { expect(tr[`aid.${a}`]).toBeTruthy(); if (R.CARE[a]) expect(tr[`ok.T4.${a}`]).toBeTruthy(); else expect(tr[`err.${R.HARM[a]}.${a}`]).toBeTruthy(); }
    for (const a of R.aidNext({ aid: [] }).concat(Object.keys(R.CARE).filter((k) => R.CARE[k].length))) if (a !== 'whistle') expect(tr[`no.T4.${a}`]).toBeTruthy();
    for (const t of R.TASKS) for (const n of [1, 2]) expect(tr[`hint.${t}.${n}`]).toBeTruthy();
  });
  it('doğru bakım eylemi etiket uzunluğuyla seçilemez', () => {
    const len = (a: string) => tr[`aid.${a}`].length;
    expect(Math.max(...Object.keys(R.HARM).map(len))).toBeGreaterThanOrEqual(len('cold') - 8);
  });
  it('varlık manifestindeki her dosya var ve özeti tutuyor', async () => {
    const { createHash } = await import('node:crypto');
    const list = JSON.parse(readFileSync(join(dir, 'game', 'assets', 'manifest.json'), 'utf8')).assets;
    for (const a of list) {
      const p = join(dir, 'game', 'assets', a.path);
      expect(existsSync(p), a.path).toBe(true);
      expect(createHash('sha256').update(readFileSync(p)).digest('hex'), a.path).toBe(a.source.sha256);
    }
    for (const n of ['backdrop.webp', 'grass.webp', 'paving.webp', 'cover.webp', 'audio/whistle.ogg']) expect(list.map((a: any) => a.path)).toContain(n);
  });
});
