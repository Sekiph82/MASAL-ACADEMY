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
const until = (seed: number, pred: (S: any) => boolean) => { const S = fresh(seed); for (let i = 0; i < 900 && !pred(S); i++) act(S, good(S)); expect(pred(S)).toBe(true); return S; };
const attempt = (ev: any[]) => ev.find((e) => e.type === 'attempt')?.payload;
const ticks = (S: any, n: number) => { for (let i = 0; i < n; i++) act(S, 'tick'); };

describe('akış', () => {
  it('her tohumda doğru yol yirmi görevi ilk seferde bitirir; atlama eylemi yok', () => {
    for (const seed of SEEDS) {
      const S = fresh(seed);
      for (const id of R.solve(S)) { expect(id).not.toMatch(/skip|gec/); act(S, id); }
      expect(R.status(S)).toBe('won');
      expect(S.records.map((r: any) => r.id)).toEqual(Array.from({ length: 20 }, (_, i) => `T${i + 1}`));
      expect(S.records.every((r: any) => r.clean && r.rounds === 1)).toBe(true);
    }
  });
  it('her yeni tur ve her yeni maç başka senaryo getirir', () => {
    for (let base = 0; base < 40; base++) for (let ti = 0; ti < 20; ti++) for (let round = 0; round < 4; round++) {
      const a = R.scenario(base, ti, round), b = R.scenario(base, ti, round + 1);
      expect(JSON.stringify(a)).not.toBe(JSON.stringify(b));
      if (ti === 0) expect([...a.items].sort()).not.toEqual([...b.items].sort());
      if (ti === 1) expect(a.object).not.toBe(b.object);
      if (ti === 2) expect(a.clips[0].foul).not.toBe(b.clips[0].foul);
      if (ti === 3) { expect(a.hurt).not.toBe(b.hurt); expect(a.leg).not.toBe(b.leg); expect(a.spot).not.toBe(b.spot); }
    }
  });
  it('yardımlı ya da hatalı görev aynı başlıkta yeni senaryoyla yinelenir, yardım azalır', () => {
    const S = fresh(2);
    act(S, 'start');
    const first = JSON.stringify(S.sc);
    act(S, 'hint'); act(S, 'hint'); expect(ids(S)).not.toContain('hint');
    while (S.step !== 'result') act(S, good(S));
    act(S, 'next');
    expect([S.ti, S.round, S.records.length]).toEqual([0, 1, 0]);
    expect(JSON.stringify(S.sc)).not.toBe(first);
    act(S, 'hint'); expect(ids(S)).not.toContain('hint');
    while (S.ti === 0) act(S, good(S));
    expect([S.ti, S.round]).toEqual([1, 0]);
    expect(S.records[0]).toMatchObject({ id: 'T1', clean: false });
  });
  it('yedi seviye sırayla açılır ve kapanır', () => {
    const S = fresh(3), seen: string[] = [];
    for (const id of R.solve(S)) for (const e of act(S, id)) if (e.type.startsWith('level_')) seen.push(`${e.type.slice(6)}:${e.payload.levelId.slice(-3)}`);
    expect(seen).toEqual([1, 2, 3, 4, 5, 6, 7].flatMap((n) => [`started:L0${n}`, `completed:L0${n}`]));
  });
  it('belirlenimci', () => { expect(fresh(9)).toEqual(fresh(9)); });
  it('her maçta bir çelme ve bir temiz pozisyon vardır', () => {
    for (const seed of SEEDS) expect(R.scenario(seed, 2, 0).clips.map((c: any) => c.foul).sort()).toEqual([false, true]);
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
  it('her yanlış eylem kendi koduyla açıklanır, yeniden denenir', () => {
    for (let seed = 1; seed <= 12; seed++) {
      const S = until(seed, (s) => s.step === 'walk');
      for (const item of [...S.sc.items]) {
        act(S, `go-${item}`);
        for (const verb of R.VERBS.filter((v: string) => v !== R.NEED[item])) {
          const code = R.NEED[item] === 'keep' ? 'E_GEREKSIZ_KALDIRMA' : verb === 'keep' ? 'E_RISK_KALDI' : 'E_ONLEM_TURU';
          expect(attempt(act(S, `do-${verb}`)).errorCode).toBe(code);
          act(S, 'retry');
        }
        act(S, `do-${R.NEED[item]}`);
      }
      expect(S.step).toBe('kickoff');
    }
  });
  it('her turda iki kaldırılacak, iki giderilecek, iki yerinde kalacak eşya vardır', () => {
    for (const seed of SEEDS) expect(R.scenario(seed, 0, 0).items.map((i: string) => R.NEED[i]).sort()).toEqual(['fix', 'fix', 'keep', 'keep', 'move', 'move']);
  });
});

describe('düdük anı', () => {
  const clip = (seed: number) => until(seed, (s) => s.ti === 1 && s.step === 'clip');
  it('erken, gereksiz, zamanında, geç ve hiç', () => {
    const e = clip(1).sc.enter;
    const cases: [number, string | null][] = [[2, 'E_GEREKSIZ_DURDURMA'], [e - 1, 'E_ERKEN'], [e, null], [e + 2, null], [e + 3, 'E_GEC']];
    for (const [m, code] of cases) { const S = clip(1); ticks(S, m); expect(attempt(act(S, 'whistle')).errorCode).toBe(code); }
    const S = clip(1); ticks(S, R.LAST); expect(attempt(act(S, 'letgo')).errorCode).toBe('E_GORMEDI');
  });
  it('geri sarmak cezasızdır', () => { const S = clip(3); ticks(S, 6); act(S, 'rewind'); expect(S.moment).toBe(0); expect(S.dirty).toBe(false); });
});

describe('pozisyon', () => {
  const at = (seed: number, foul: boolean, kind = 'near') => {
    const S = until(seed, (s) => s.ti === 2 && s.step === 'spot' && s.sc.clips[s.ci].foul === foul);
    const c = S.sc.clips[S.ci]; act(S, `view-${Object.keys(c.views).find((v) => c.views[v] === kind)}`);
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
  const use = (S: any, a: string) => { const k = Object.keys(R.OBJECTS).find((o) => R.OBJECTS[o].includes(a)); if (S.focus !== k) act(S, `obj-${k}`); return act(S, `aid-${a}`); };
  it('her nesnede 3-4 seçenek vardır', () => { for (const list of Object.values(R.OBJECTS) as string[][]) { expect(list.length).toBeGreaterThanOrEqual(3); expect(list.length).toBeLessThanOrEqual(4); } });
  it('her yanlış uygulama kendi koduyla açıklanır ve bakımı ilerletmez', () => {
    for (const [a, code] of Object.entries(R.HARM)) { const S = care(); expect(attempt(use(S, a)).errorCode, a).toBe(code); expect(S.aid).toEqual([]); expect(tr[`err.${code}.${a}`], a).toBeTruthy(); }
  });
  it('önce oyun durur, sonra sorulur; soğuk, sarma ve yükseltme her sırada olur', () => {
    const S = care();
    expect(attempt(use(S, 'ask')).errorCode).toBe('E_SIRA'); use(S, 'whistle');
    expect(attempt(use(S, 'cold')).errorCode).toBe('E_SIRA'); use(S, 'ask');
    for (const a of ['raise', 'wrap', 'cold', 'space', 'teacher']) expect(attempt(use(S, a)).correct).toBe(true);
    expect(S.step).toBe('result'); expect(S.ok).toBe(false);
  });
});

describe('metin ve paket', () => {
  it('her hata kodu manifestte; her eylemin ve nesnenin Türkçe metni var', () => {
    expect([...new Set(manifest.levels.flatMap((l: any) => l.errorCodes))].sort()).toEqual([...R.CODES].sort());
    for (const i of R.ITEMS) for (const p of ['item', 'T1.item', 'ok.T1', 'no.T1']) expect(tr[`${p}.${i.id}`], `${p}.${i.id}`).toBeTruthy();
    for (const a of R.AID) { expect(tr[`aid.${a}`], a).toBeTruthy(); if (R.CARE[a]) expect(tr[`ok.T4.${a}`], a).toBeTruthy(); }
    for (const k of Object.keys(R.OBJECTS)) expect(tr[`obj.${k}`], k).toBeTruthy();
    for (const t of R.TASKS.slice(0, 4)) { expect(tr[`again.${t}`]).toBeTruthy(); for (const n of [1, 2]) expect(tr[`hint.${t}.${n}`]).toBeTruthy(); }
    for (const t of R.TASKS) for (const k of ['ui.level', 'goal', 'end.t']) expect(tr[`${k}.${t}`], `${k}.${t}`).toBeTruthy();
  });
  it('doğru bakım eylemi her nesnede en uzun etiket diye seçilemez', () => {
    const longest = Object.values(R.OBJECTS as Record<string, string[]>).filter((list) => list.some((a) => R.CARE[a])).map((list) => [...list].sort((x, y) => tr[`aid.${y}`].length - tr[`aid.${x}`].length)[0] as string);
    expect(longest.filter((a) => R.CARE[a]).length / longest.length).toBeLessThanOrEqual(0.5);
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

describe('T05–T20', () => {
  const GEN = R.TASKS.slice(4) as string[];
  const fill = (key: string) => expect(tr[key], key).toBeTruthy();
  it('her olası dokunuşun metni var; yanlış dokunuş görevi bitirmez ve kod taşır', () => {
    for (let seed = 1; seed <= 24; seed++) {
      const S = fresh(seed);
      for (let n = 0; n < 900 && !R.status(S).startsWith('won'); n++) {
        if (S.step === 'gen') for (const a of R.actions(S)) {
          if (a.idle) continue;
          const C = JSON.parse(JSON.stringify(S)); R.apply(C, { id: a.id });
          if (C.msg) fill(C.msg.key);
          if (a.id.startsWith('opt-')) fill(`opt.${a.id.slice(4).split('.').pop()}`);
          if (a.id.startsWith('pick-')) fill(S.sc.things.find((t: any) => t.id === a.id.slice(5)).label);
          const at = attempt(C.events);
          if (at && !at.correct) { expect(R.CODES).toContain(at.errorCode); expect(C.ti).toBe(S.ti); expect(C.si).toBe(S.si); expect(C.dirty).toBe(true); }
        }
        act(S, good(S));
        if (S.msg) fill(S.msg.key);
      }
      expect(R.status(S)).toBe('won');
    }
  });
  it('yardım azalır: kısmi görevde tek ipucu, bağımsız ve yeni durumda yok', () => {
    for (const [i, t] of GEN.entries()) {
      const S = until(3, (s) => R.task(s) === t && s.step === 'gen');
      expect(ids(S).includes('hint'), t).toBe(i < 4);
    }
  });
  it('yanlıştan sonra görev aynı başlıkta yeni durumla yinelenir', () => {
    for (const t of GEN) {
      const S = until(2, (s) => R.task(s) === t && s.step === 'gen');
      const before = JSON.stringify(S.sc);
      S.dirty = true;
      while (S.step !== 'result') act(S, good(S));
      act(S, 'next');
      expect([R.task(S), S.round], t).toEqual([t, 1]);
      expect(JSON.stringify(S.sc), t).not.toBe(before);
    }
  });
  it('doğru seçenek yarıdan fazla soruda en uzun etiket değil', () => {
    const seen = new Map<string, boolean>();
    for (let seed = 1; seed <= 40; seed++) for (let ti = 4; ti < 20; ti++) for (const q of R.scenario(seed, ti, 0).steps) {
      if (q.type !== 'menu') continue;
      const right = new Set(q.need.flatMap((n: any) => n.any));
      for (const [k, list] of Object.entries(q.choices) as [string, string[]][]) {
        const L = (c: string) => tr[`opt.${c.split('.').pop()}`].length;
        for (const c of list.filter((x) => right.has(x))) if (list.length > 1) seen.set(`${ti}:${k}:${c.split('.').pop()}`, list.every((o) => o === c || L(c) > L(o)));
      }
    }
    expect([...seen.values()].filter(Boolean).length / seen.size).toBeLessThanOrEqual(0.5);
  });
});
