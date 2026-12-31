// Dünya Müziği (G06-09-07) — kural, konu ve müzik verisi testleri. Ses çalmaz: music.js yalnız veri olarak okunur.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { gamesDir, loadRules, tools } from '../helpers/game-rules';

const ID = 'G06-09-07', dir = join(gamesDir, ID), R = loadRules(ID);
const read = (...p: string[]) => readFileSync(join(dir, ...p), 'utf8');
const tr = JSON.parse(read('game', 'i18n', 'tr.json')), manifest = JSON.parse(read('masal.json'));
const music = (() => { const win: any = {}; new Function('window', read('game', 'music.js'))(win); return win.MEYDAN_MUSIC; })();
const fresh = (seed = 1): any => ({ _rng: 1, seed, turn: 0, log: [], ...R.init(seed, tools(seed)) });
const SEEDS = Array.from({ length: 60 }, (_, i) => i + 1);
const ids = (S: any): string[] => R.actions(S).map((a: any) => a.id);
const act = (S: any, id: string) => { expect(ids(S), `${S.li + 1} ${S.step}: ${id}`).toContain(id); R.apply(S, { id }); return S.events; };
const good = (S: any): string => [...R.goodActions(S)][0] as string;
const kinds: string[] = R.LEVELS.map((l: any) => l.kind);
/** kind görevinin oyna adımına doğru yoldan gel. */
const at = (kind: string, seed = 1) => {
  const S = fresh(seed), li = kinds.indexOf(kind);
  let n = 0;
  while (!(S.li === li && S.step === 'play') && n++ < 3000) R.apply(S, { id: good(S) });
  expect(S.li).toBe(li);
  return S;
};
const attempt = (events: any[]) => events.find((e) => e.type === 'attempt')?.payload;
const solveTask = (S: any) => { let n = 0; while (S.step === 'play' && n++ < 200) act(S, good(S)); return S; };

describe('görevler', () => {
  it('20 görev, 20 ayrı eylem; 1–17 program kazanımı, 18–20 zenginleştirme', () => {
    expect(R.LEVELS).toHaveLength(20);
    expect(new Set(kinds).size).toBe(20);
    expect(R.LEVELS.filter((l: any) => l.enrichment).map((l: any) => l.kind)).toEqual(['donustur', 'caz', 'yanki']);
  });
  it('doğru yol her tohumda baştan sona biter, hiçbir görev yinelenmez ve atlanmaz', () => {
    for (const seed of SEEDS) {
      const S = fresh(seed);
      for (const id of R.solve(S)) act(S, id);
      expect(R.status(S)).toBe('won');
      expect(S.records).toHaveLength(20);
      expect(S.records.every((r: any) => r.clean && r.repeats === 0)).toBe(true);
    }
  }, 60000);
  it('yinelenen örnek ve yeni oyun başka bir düzen verir', () => {
    const changes: Record<string, Set<string>> = {};
    for (const seed of SEEDS) for (const kind of kinds) (changes[kind] ??= new Set()).add(JSON.stringify(R.TASKS[kind].make((tools(seed * 31 + 5) as any).rand ?? Math.random, 0)));
    for (const kind of kinds) expect(changes[kind]!.size, kind).toBeGreaterThan(2);
  });
  it('1. görevde gelenler, sayıları ve hiçbirine ait olmayan çalgı değişir', () => {
    const w = SEEDS.map((s) => fresh(s).w.order as string[]);
    expect(new Set(w.map((o) => o.length)).size).toBeGreaterThan(2);
    for (const o of w) expect(o.some((id) => !R.HOME[id])).toBe(true);
    expect(new Set(w.map((o) => [...o].sort().join())).size).toBeGreaterThan(30);
  });
});

describe('yanlışlar', () => {
  it('her görevde yanlış sonucun nedeni yazılıdır, hata kodu göreve eşlenir, ardından yardımsız yeni örnek gelir', () => {
    for (const kind of kinds) {
      let seen = 0;
      for (let seed = 1; seed <= 40 && !seen; seed++) {
        const S = at(kind, seed), rand = tools(seed + 900);
        for (let i = 0; i < 300 && !seen; i++) {
          const list = ids(S).filter((x) => !['listen', 'demo'].includes(x));
          if (list.includes('go') && R.TASKS[kind].check(S.w)) {
            const a = attempt(act(S, 'go')); seen = 1;
            expect(a.correct).toBe(false);
            expect(R.ERROR_TO_LEVEL[a.errorCode], a.errorCode).toBe(R.LEVELS[S.li].id);
            expect(manifest.levels[S.li].errorCodes).toContain(a.errorCode);
            expect(tr['no.' + S.why.key], `${kind} no.${S.why.key}`).toBeTruthy();
            act(S, 'fix'); solveTask(S);
            expect(S.why).toBeNull();
            const li = S.li; act(S, 'next');
            expect(S.li, `${kind}: atlanmaz`).toBe(li); expect(S.n).toBe(1); expect(S.step).toBe('play');
            solveTask(S); act(S, 'next');
            expect(S.records[li]).toMatchObject({ clean: false, repeats: 1 });
            break;
          }
          const rest = list.filter((x) => x !== 'go' && x !== 'undo');
          const pick = rest.length ? rest : list;
          if (!pick.length) break;
          act(S, pick[rand.int(0, pick.length - 1)] as string);
          if (S.step !== 'play') break;
        }
      }
      expect(seen, `${kind}: yanlış yol bulunamadı`).toBe(1);
    }
  }, 60000);
  it('oynarken örneğe dönmek yardım sayılır ve görev başka örnekle yinelenir', () => {
    const S = at('davet', 3);
    expect(act(S, 'demo').some((e: any) => e.type === 'hint_used')).toBe(true);
    solveTask(S); act(S, 'next');
    expect(S.li).toBe(kinds.indexOf('davet')); expect(S.n).toBe(1);
  });
  it('rastgele dokunmak görev geçirmez (ilk denemede doğru oranı düşük)', () => {
    for (const kind of kinds) {
      const T = R.TASKS[kind];
      let ok = 0;
      for (let i = 0; i < 300; i++) {
        let x = i * 7919 + 13;
        const rnd = () => (x = (x * 48271) % 2147483647) / 2147483647;
        const w = T.make(rnd, 0);
        for (let k = 0; k < 150; k++) {
          const acts = T.acts(w);
          if (!acts.length || (T.ready(w) && rnd() < 0.15)) break;
          T.apply(w, acts[Math.floor(rnd() * acts.length)]);
        }
        if (T.ready(w) && !T.check(w)) ok++;
      }
      expect(ok / 300, kind).toBeLessThan(0.3);
    }
  }, 60000);
});

describe('konu', () => {
  it('takımlar program s.79 listeleriyle uyumlu', () => {
    expect([...R.ENS.tasavvuf].sort()).toEqual(['bendir', 'kudum', 'ney', 'rebap']);
    expect(R.ENS.mehter).toEqual(expect.arrayContaining(['kos', 'nakkare', 'zurna', 'davul', 'zil', 'kudum']));
    expect(R.homes('ney').sort()).toEqual(['sanat', 'tasavvuf']);
    expect(R.decided(['davul'])).toEqual(['mehter', 'halk', 'bando']);
    expect(R.decided(['davul', 'baglama'])).toEqual(['halk']);
  });
  it('dört kapıda kanıt görülmeden karar verilemez', () => {
    const S = at('kapi', 2), c = S.w.cases[0];
    act(S, 'gate-' + c.door);
    act(S, good(S)); while (S.w.i < 2) act(S, good(S));
    act(S, 'go');
    expect(S.why.code).toBe('E_KAPI_KANIT');
  });
});

describe('kayıt', () => {
  it('her adımdan alınan kayıt JSON olarak geri okunup biter', () => {
    const S = fresh(11);
    let n = 0;
    while (!S.done) {
      if (n++ % 9 === 0) { const copy = JSON.parse(JSON.stringify(S)); for (const id of R.solve(copy)) R.apply(copy, { id }); expect(copy.done).toBe(true); expect(copy.records).toHaveLength(20); }
      act(S, good(S));
    }
  }, 30000);
});

describe('müzik ve metin', () => {
  it('her görevde kullanılan her çalgının bir bölümü ve adı var', () => {
    for (const side of R.KINDS) for (const id of R.ENS[side]) {
      expect(music.part(id, side).length, `${side} ${id}`).toBeGreaterThan(0);
      expect(tr['name.' + id], id).toBeTruthy();
    }
  });
  it('her görevin başlığı, tanıtımı, amacı, doğrusu ve düğmesi yazılı; varlıklar tam', () => {
    for (const k of kinds) for (const p of ['title', 'learn', 'goal', 'ok', 'act.go']) expect(tr[`${p}.${k}`], `${p}.${k}`).toBeTruthy();
    for (const a of JSON.parse(read('game', 'assets', 'manifest.json')).assets) expect(existsSync(join(dir, 'game', 'assets', a.path)), a.path).toBe(true);
  });
});

describe('çalgı × tür tablosu: hiçbir görev ve metin ona aykırı değil', () => {
  const kindsOf = (id: string) => R.KINDS.filter((k: string) => R.TABLE[id][k]);
  const sources = read('design', 'KAYNAK.md');
  const lower = (x: string) => x.toLocaleLowerCase('tr');
  /** Metinde adı geçen çalgılar (ek almış biçimiyle de). */
  const named = (text: string) => Object.keys(R.TABLE).filter((id) => new RegExp(`(^|[^a-zçğıöşü])${lower(tr['name.' + id]).replace('kabak kemane', 'kabak')}`).test(lower(text).replace(/kabak kemane/g, 'kabak').replace(/klasik kemençe/g, '')));

  it('her eşleşmenin kaynağı var ve KAYNAK.md içinde açıklanmış; listeler tablodan türüyor', () => {
    for (const [id, row] of Object.entries(R.TABLE) as [string, Record<string, string>][]) {
      expect(tr['name.' + id], id).toBeTruthy();
      for (const [kind, src] of Object.entries(row)) for (const letter of src.split(' ')) expect(sources, `${id} ${kind} ${letter}`).toContain(`| ${letter} |`);
    }
    for (const k of R.KINDS) expect([...R.ENS[k]].sort()).toEqual(Object.keys(R.TABLE).filter((id) => R.TABLE[id][k]).sort());
  });
  it('tanıtım ve açıklama metinlerinde bir türe sayılan her çalgı tabloda o türde', () => {
    const claims: [string, string][] = [
      ['learn.yabanci', 'sanat'], ['demo.sanat1', 'sanat'], ['demo.sanat2', 'sanat'],
      ['no.E_DONUS_DAVUL.mehter', 'mehter'], ['no.E_DONUS_DAVUL.halk', 'halk'], ['no.E_DONUS_DAVUL.sanat', 'sanat'], ['no.E_DONUS_EZGI.mehter', 'mehter'], ['no.E_DONUS_EZGI.halk', 'halk'], ['no.E_DONUS_EZGI.sanat', 'sanat'],
    ];
    for (const [key, kind] of claims) for (const id of named(tr[key] ?? '')) expect(R.TABLE[id][kind], `${key}: ${id} → ${kind}`).toBeTruthy();
    for (const k of ['mehter', 'halk', 'sanat']) expect(named(tr['no.E_DONUS_DAVUL.' + k]).sort(), k).toEqual([...R.STYLE[k].drum].sort());
  });
  it('davul seçimi: tabloda o türde olan her vurmalı kabul edilir, olmayan reddedilir', () => {
    for (const k of ['mehter', 'halk', 'sanat']) for (const drum of R.DRUMS) {
      const w = { targets: [k, k], i: 1, drum: [drum, drum], lead: [R.STYLE[k].lead[0], R.STYLE[k].lead[0]] };
      expect(R.TASKS.donustur.check(w)?.code ?? null, `${drum} → ${k}`).toBe(R.TABLE[drum][k] ? null : 'E_DONUS_DAVUL');
    }
  });
  it('dört kapı ve yanıltan sahne: birden çok türe uyan ipucu karar verdirmez, yanlış metni bunu söyler', () => {
    for (const seed of SEEDS) {
      const w = R.TASKS.kapi.make((tools(seed) as any).rand ?? Math.random, 0);
      for (const c of w.cases) {
        const set = c.cards.slice(0, 1), doors = R.decided(set);
        expect(doors.length, set.join()).toBeGreaterThan(1);
        for (const pick of R.DOORS) {
          const probe = { cases: [{ ...c, pick }], i: 1 }, bad = R.TASKS.kapi.check(probe);
          expect(bad.code, `${set} ${pick}`).toBe(doors.includes(pick) ? 'E_KAPI_KANIT' : 'E_KAPI_YANLIS');
          expect(bad.vars.doors).toEqual(doors);
          if (!doors.includes(pick)) expect(tr['no.' + bad.key]).toContain('tek başına');
        }
      }
      for (const c of R.TASKS.kanit.make((tools(seed) as any).rand ?? Math.random, 0).cases) {
        expect(kindsOf(c.clue)).toContain(c.said);
        expect(kindsOf(c.clue)).toContain(c.to);
      }
    }
  });
  it('yanlış bilinen tarih ve ifadeler metinde yok', () => {
    const all = Object.values(tr).join(' ');
    expect(all).not.toContain('1937');
    expect(all).not.toContain('yan tutul');
  });
});

describe('yanlış metinleri kaynağın söylediğinden fazlasını söylemez', () => {
  const wrong = Object.entries(tr).filter(([k]) => k.startsWith('no.')) as [string, string][];
  it('“olamaz, kurulamaz, yoktur” gibi kesin yokluk iddiası yok; “yok” denirse listeden söz edilir', () => {
    for (const [key, text] of wrong) {
      expect(text.toLocaleLowerCase('tr'), key).not.toMatch(/kurulamaz|imkânsız|asla|hiçbir|yoktur|olamaz|seçilemez|çalınmaz|bulunmaz/);
      if (/(^|[^a-zçğıöşü])yok([^a-zçğıöşü]|$)|yer almı?[az]/i.test(text)) expect(text, key).toContain('list');
    }
  });
  it('def ile rebap ya da bendir için yalnız görev listesinden söz edilir', () => {
    for (const other of ['rebap', 'bendir']) {
      const bad = R.TASKS.kanit.check({ cases: [{ clue: 'def', said: 'halk', to: 'sanat', cards: [], on: ['def', other] }], i: 1 });
      expect(bad.key).toBe('E_KANIT_KARISIK');
      expect(tr['no.' + bad.key]).toContain('bu görevin çalgı listesinde');
    }
  });
  it('radyo özetlerinin uzunluğu doğru olanı ele vermez', () => {
    const len = ['tam', 'yeni', 'eski'].map((k) => tr['sum.' + k].length);
    expect(Math.max(...len) - Math.min(...len)).toBeLessThanOrEqual(6);
  });
});

describe('kayıt taşıma', () => {
  it('yayın sürümünün her kaydı aynen açılır; görev yapısı değişirse yalnız o görev yeniden açılır', () => {
    const S = fresh(5);
    for (let n = 0; n < 400 && !S.done; n++) {
      const copy = R.migrate(JSON.parse(JSON.stringify(S)));
      expect([copy.li, copy.step, copy.w, copy.records]).toEqual([S.li, S.step, S.w, S.records]);
      act(S, good(S));
    }
    const T = at('bil', 4);
    for (const changed of [{ ...T, rev: 0.5 }, { ...T, w: { eski: 1 } }]) {
      const m = R.migrate(changed);
      expect([m.li, m.step, m.records]).toEqual([T.li, 'learn', T.records]);
      expect(Object.keys(m.w).sort()).toEqual(Object.keys(T.w).sort());
    }
    expect(R.migrate(null)).toBeNull();
    expect(R.migrate({ v: 2, w: {}, records: [], events: [] })).toBeNull();
  });
});

describe('yeni görevler (5, 13, 15, 17): sonucu çocuğun yaptığı belirler', () => {
  const make = (kind: string, seed: number) => R.TASKS[kind].make((tools(seed) as any).rand ?? Math.random, 0);
  it('meşk: isteğe uyan her denge kabul edilir, uymayan neden söylenir', () => {
    const w = { wishes: ['ezgi', 'ikili'], i: 0, lv: [[3, 2, 1, 1], [3, 3, 1, 0]] };
    expect(R.TASKS.bil.check(w)).toBeNull();
    expect(R.TASKS.bil.check({ ...w, lv: [[2, 3, 1, 1], w.lv[1]] }).key).toBe('E_TASAVVUF_DENGE.ezgi');
    expect(R.TASKS.bil.check({ ...w, lv: [[3, 2, 1, 0], w.lv[1]] }).key).toBe('E_TASAVVUF_CALGI.acik');
  });
  it('meydan: horon en hızlı, ağır zeybek en yavaşsa kabul edilir', () => {
    for (let h = 1; h <= 5; h++) for (let z = 1; z <= 5; z++) for (let m = 1; m <= 5; m++) {
      expect(!R.TASKS.esle.check({ v: { horon: h, zeybek: z, mehter: m } })).toBe(h > m && m > z);
    }
  });
  it('kayıt: her şeritte iki ezgi birer kez, dörder parça; yalnız istenen aralık kabul edilir', () => {
    for (const seed of SEEDS) for (const t of make('yuru', seed).tapes) {
      expect(t.seg).toHaveLength(12);
      for (const kind of ['uzun', 'kirik']) {
        const a = t.seg.indexOf(kind);
        expect(t.seg.slice(a, a + 4)).toEqual([kind, kind, kind, kind]);
        expect(t.seg.filter((x: string) => x === kind)).toHaveLength(4);
      }
    }
  });
  it('ikinci ses: üçlü ve beşliden kurulan her ses kabul edilir; aynı nota, bitişik ve tek tür aralık reddedilir', () => {
    const base = { mel: [4, 5, 6, 7, 4, 7], sum: 'tam' };
    const check = (low: number[]) => R.TASKS.radyo.check({ ...base, low })?.key ?? null;
    expect(check([2, 1, 4, 3, 2, 0])).toBeNull();
    expect(check([0, 3, 2, 5, 0, 0])).toBeNull();
    expect(check([4, 1, 4, 3, 2, 0])).toBe('E_SES_ARALIK.ayni');
    expect(check([3, 1, 4, 3, 2, 0])).toBe('E_SES_ARALIK.bitisik');
    expect(check([2, 3, 4, 5, 2, 0])).toBe('E_SES_CESIT.besli');
    expect(check([2, 1, 4, 3, 2, 3])).toBe('E_SES_SON');
  });
});

describe('0868b7d ile alınan kayıtlar', () => {
  const { saves } = JSON.parse(read('qa', 'saves-0868b7d.json'));
  const REBUILT = ['golge', 'davet', 'bil', 'esle', 'yuru', 'radyo'];
  it('hepsi açılır, biten görevler korunur ve oyun sonuna kadar oynanır', () => {
    expect(saves.length).toBeGreaterThan(50);
    for (const { tag, state } of saves) {
      const m = R.migrate(state);
      expect(m, tag).not.toBeNull();
      expect([m.li, m.records, m.done], tag).toEqual([state.li, state.records, state.done]);
      if (!m.done && REBUILT.includes(m.kind)) expect(m.step, tag).toBe('learn');
      else expect([m.step, m.w], tag).toEqual([state.step, state.w]);
      for (const id of R.solve(m)) R.apply(m, { id });
      expect(m.done, tag).toBe(true);
      expect(m.records, tag).toHaveLength(20);
    }
  }, 60000);
});

describe('mehter yürüyüşü ve mani', () => {
  const vowels = (id: string) => (tr['mani.' + id].match(/[aeıioöuüâîû]/gi) || []).length;
  it('mani parçalarının hece sayısı metindekiyle aynı; her dizenin doğru bir çözümü var', () => {
    for (const th of Object.values(R.MANI) as any[]) {
      expect(th.given.reduce((n: number, id: string) => n + vowels(id), 0)).toBe(7);
      th.lines.forEach((l: any, k: number) => {
        for (const [id, syl] of [...l.a, ...l.b]) expect(vowels(id), id).toBe(syl);
        const ok = l.a.flatMap((a: any) => l.b.filter((b: any) => a[1] + b[1] === 7 && !!b[2] === (k !== 1)));
        expect(ok.length, `dize ${k + 2}`).toBeGreaterThan(0);
      });
    }
  });
  it('mani: eksik hece ve yanlış uyak ayrı ayrı söylenir', () => {
    const w = (lines: any[]) => ({ theme: 'bahce', lines: lines.map(([a, b]) => ({ a, b })), i: 0 });
    const right = [['dalustunde', 'kusucar'], ['arilarda', 'vizgelir'], ['aksamyeli', 'missacar']];
    expect(R.TASKS.davet.check(w(right))).toBeNull();
    expect(R.TASKS.davet.check(w([['dalda', 'kusucar'], right[1], right[2]])).code).toBe('E_MANI_HECE');
    expect(R.TASKS.davet.check(w([['dalustunde', 'kusoter'], right[1], right[2]])).key).toBe('E_MANI_UYAK.eksik');
    expect(R.TASKS.davet.check(w([right[0], ['arilarda', 'missacar'], right[2]])).key).toBe('E_MANI_UYAK.fazla');
  });
  it('mehter yürüyüşü: adım sayısı, selam sırası ve adımı vuran çalgı denetlenir', () => {
    const walk = R.walkOf(2);
    expect(walk).toEqual(['adim', 'adim', 'adim', 'sag', 'adim', 'adim', 'adim', 'sol']);
    const check = (over: any) => R.TASKS.golge.check({ groups: 2, walk, drum: 'davul', ...over })?.code ?? null;
    expect(check({})).toBeNull();
    expect(check({ walk: ['adim', 'adim', 'sag', ...walk.slice(3)] })).toBe('E_YURUYUS_ADIM');
    expect(check({ walk: [...walk.slice(0, 7), 'sag'] })).toBe('E_YURUYUS_SELAM');
    for (const d of R.WALK_DRUMS) expect(check({ drum: d })).toBe(R.TABLE[d].mehter ? null : 'E_YURUYUS_CALGI');
  });
});

describe('de5e8ba ile alınan kayıtlar', () => {
  const { saves } = JSON.parse(read('qa', 'saves-de5e8ba.json'));
  it('hepsi açılır, biten görevler korunur ve oyun sonuna kadar oynanır', () => {
    expect(saves.length).toBeGreaterThan(50);
    for (const { tag, state } of saves) {
      const m = R.migrate(state);
      expect(m, tag).not.toBeNull();
      expect([m.li, m.records, m.done], tag).toEqual([state.li, state.records, state.done]);
      if (!m.done && ['golge', 'davet'].includes(m.kind)) expect(m.step, tag).toBe('learn');
      else expect([m.step, m.w], tag).toEqual([state.step, state.w]);
      for (const id of R.solve(m)) R.apply(m, { id });
      expect(m.done, tag).toBe(true);
      expect(m.records, tag).toHaveLength(20);
    }
  }, 60000);
});
