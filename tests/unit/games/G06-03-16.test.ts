// Kelime Fabrikası (G06-03-16) — kural, içerik, benzetim, tekrar, tahminle geçilemezlik ve kayıt testleri.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { gamesDir, loadRules, tools } from '../helpers/game-rules';

const ID = 'G06-03-16', dir = join(gamesDir, ID), R = loadRules(ID);
const load = (f: string, w: any = {}) => { new Function('window', readFileSync(join(dir, 'game', f), 'utf8'))(w); return w; };
const C = load('content.js').KF_CONTENT, SIM = load('sim.js').KF_SIM;
const source = readFileSync(join(dir, 'design', 'KAYNAK.md'), 'utf8');
const items = Object.values<any>(C.ITEMS);
const fresh = (seed = 1): any => R.init(seed, tools(seed));
const ids = (S: any): string[] => R.actions(S).map((a: any) => a.id);
const act = (S: any, id: string) => { expect(ids(S), `${S.queue[S.i].key}: ${id}`).toContain(id); R.apply(S, { id }); return S.events as any[]; };
const step = (S: any) => act(S, [...R.goodActions(S)][0] as string);
const finish = (S: any, sink: any[] = []) => { let n = 0; while (!S.done && n++ < 900) sink.push(...step(S)); return S; };
const goTo = (S: any, key: string) => { let n = 0; while (!(S.queue[S.i].key === key && S.stage === 'work') && !S.done && n++ < 900) step(S); expect(S.queue[S.i].key).toBe(key); return S; };
const slotOf = (S: any, s: string) => `drop-${S.order.indexOf((R.cratesAt(S) as any[]).findIndex((c) => c.s === s))}`;
const codes = (ev: any[]) => ev.filter((e) => e.type === 'attempt').map((e) => e.payload.errorCode);
const BACK = 'aıou', VOWELS = 'aeıioöuü';
const lastVowel = (s: string) => [...s].filter((c) => VOWELS.includes(c)).at(-1)!;

describe('içerik', () => {
  it('20 ayrı iş, 5 vardiya; her işte rehberli örnek ve farklı kelimeli tekrar var', () => {
    expect(C.TASKS).toHaveLength(20);
    expect(R.LEVELS).toHaveLength(20);
    for (let n = 1; n <= 5; n++) expect(C.TASKS.filter((t: any) => t.shift === n)).toHaveLength(4);
    const used: string[] = [];
    for (const t of C.TASKS) { expect(t.pool.length).toBeGreaterThanOrEqual(3); expect(t.pool).not.toContain(t.first); for (const k of [t.first, ...t.pool, ...(t.demo ? [t.demo] : [])]) { expect(C.ITEMS[k], k).toBeTruthy(); used.push(k); } }
    expect(new Set(used).size).toBe(used.length);
    expect(used.length).toBe(items.length);
  });
  it('her kelime ve her kasa yazısı kaynak dosyasında geçer', () => {
    for (const it of items) for (const w of [it.word, it.root, it.row, ...(it.kind === 'letter' || it.kind === 'gate' || it.kind === 'twin' || it.kind === 'wish' ? [it.made] : (it.crates || []).filter((c: any) => [...c.s].length > 3).map((c: any) => c.s))])
      if (w) expect(source, `${it.id}: ${w}`).toContain(`| ${w} |`);
  });
  it('kök + ek kelimeyi verir; kesim yerleri kelimenin içinde', () => {
    for (const it of items.filter((x) => x.kind === 'word' || x.kind === 'repair')) {
      expect(it.word.startsWith(it.root), it.id).toBe(true);
      for (const k of it.cuts) expect(k).toBeLessThan([...it.word].length);
      for (const k of Object.keys(it.traps)) expect(it.cuts).not.toContain(Number(k));
    }
  });
  it('yumuşama ve düşme: değişen harften yeni kelime gerçekten çıkar', () => {
    for (const it of items.filter((x) => x.kind === 'letter')) {
      const r = [...it.root];
      if (it.change >= 0) r.splice(it.change, 1, ...(it.to ? [it.to] : []));
      expect(r.join('') + it.suffix, it.id).toBe(it.made);
    }
  });
  it('pekiştirme, kaynaştırma ve sıra işleri doğru kelimeyi kurar; ünlü uyumu tutar', () => {
    for (const it of items.filter((x) => x.kind === 'crates')) {
      const ok = it.crates.filter((c: any) => c.ok).sort((a: any, b: any) => a.n - b.n).map((c: any) => c.s).join('');
      if (it.head) expect(it.head + ok + it.row).toBe(it.made);
      if (it.tail && it.row && !it.head) expect(it.row + ok + it.tail).toBe(it.made);
      if (it.mode === 'seq') expect(it.row + ok).toBe(it.made);
    }
    for (const it of items.filter((x) => x.kind === 'wish')) { const a = it.crates.find((c: any) => c.ok).s, k = it.id; expect(BACK.includes(lastVowel(a)), k).toBe(BACK.includes(lastVowel(it.row))); }
  });
  it('yanlış her kasanın nedeni ve kayıtlı kodu var; aynı kasa yazısı iki kez yok', () => {
    for (const it of items) {
      const list = it.kind === 'letter' ? [] : it.kind === 'twin' ? [] : it.crates || [];
      expect(new Set(list.map((c: any) => c.s)).size).toBe(list.length);
      for (const c of list) if (!c.ok) { expect(R.CODES, it.id).toContain(c.err); expect(c.say, it.id).toBeTruthy(); }
    }
  });
});

describe('akış', () => {
  it('doğru yol 20 işi sırayla bitirir; her işte en az rehberli + yardımsız örnek', () => {
    for (const seed of [1, 2, 3, 9, 25]) {
      const events: any[] = []; const S = finish(fresh(seed), events);
      expect(S.done).toBe(true);
      expect(Object.keys(S.mastered)).toHaveLength(20);
      const done = events.filter((e) => e.type === 'level_completed').map((e) => e.payload);
      expect(done.map((p) => p.levelId)).toEqual(R.LEVELS.map((l: any) => l.id));
      for (const p of done) { expect(p.tasksTotal).toBeGreaterThanOrEqual(2); expect(p.tasksIndependentCorrect).toBeGreaterThanOrEqual(p.tasksTotal - 1); }
      expect(events.filter((e) => e.type === 'level_started')).toHaveLength(19);
    }
  });
  it('yardımlı ya da yanlışlı son örnekten sonra aynı işin başka örneği hemen gelir', () => {
    const S = fresh(); goTo(S, S.queue[1].key); act(S, 'hint'); const before = S.queue.length;
    while (S.stage === 'work') step(S);
    expect(S.queue.length).toBe(before);
    goTo(S, S.queue[2].key); act(S, 'hint'); while (S.stage === 'work') step(S);
    expect(S.queue.length).toBe(before + 1);
    expect(S.queue[3].t).toBe(0); expect(S.queue.slice(0, 3).map((e: any) => e.key)).not.toContain(S.queue[3].key);
  });
  it('atlama yok: çözmeden sıradaki iş açılmaz', () => { expect(ids(fresh())).not.toContain('next'); });
  it('vardiya sonunda yapılan bütün kelimeler listelenir ve ayrı ekran gelir', () => {
    const S = fresh(); let n = 0; while (S.stage !== 'shift' && n++ < 200) step(S);
    expect(S.stage).toBe('shift'); expect(S.made.length).toBeGreaterThanOrEqual(8);
    act(S, 'next'); expect(S.made).toEqual([]); expect(R.task(S).shift).toBe(2);
  });
  it('kör yol (hep ilk ya da hep son eylem) hiçbir işte ustalık kazandırmaz', () => {
    for (const pick of [(a: any[]) => a[0], (a: any[]) => a.at(-1)]) for (const seed of [1, 4, 7, 11]) {
      const S = fresh(seed); let n = 0;
      while (!S.done && n++ < 300) { const a = R.actions(S).filter((x: any) => !['look', 'hint', 'hang', 'retie'].includes(x.id.split('-')[0])); R.apply(S, pick(a)); }
      expect(Object.keys(S.mastered)).toHaveLength(0);
    }
  });
  it('doğru kasanın yeri tohuma göre değişir ve doğru yazı hep en uzun değildir', () => {
    const pos = new Set<number>();
    for (let seed = 1; seed < 60; seed++) pos.add(goTo(fresh(seed), 'wevsiz').order.indexOf(0));
    expect([...pos].sort()).toEqual([0, 1, 2]);
    const one = items.filter((it) => (it.kind === 'crates' && it.mode === 'one') || it.kind === 'wish' || it.kind === 'repair');
    const longest = one.filter((it) => { const ok = [...it.crates.find((c: any) => c.ok).s].length; return it.crates.every((c: any) => c.ok || [...c.s].length < ok); });
    expect(longest.length / one.length).toBeLessThan(0.4);
  });
  it('aynı yer alışkanlığı: kesim yeri, ek başlangıcı ve ses kapısı değişir; değişmeyen kelimeler var', () => {
    const pool = (id: string) => { const t = C.TASKS.find((x: any) => x.id === id); return [t.first, ...t.pool].map((k: string) => C.ITEMS[k]); };
    expect(new Set(pool('kes').map((it: any) => it.cuts[0])).size).toBeGreaterThanOrEqual(3);
    expect(new Set(pool('benzes').map((it: any) => it.crates.find((c: any) => c.ok).s[0])).size).toBeGreaterThanOrEqual(3);
    expect(new Set(pool('yumusa').map((it: any) => R.gateOf(it))).size).toBe(5);
    expect(pool('dusme').filter((it: any) => it.change < 0).length).toBeGreaterThanOrEqual(3);
    expect(new Set(pool('iki').map((it: any) => it.parts.length)).size).toBe(3);
  });
});

/** Verilen kelimeyi tek siparişlik kuyrukta açar. */
function only(key: string, seed: number): any {
  const t = C.TASKS.findIndex((x: any) => [x.demo, x.first, ...x.pool].includes(key));
  const S = fresh(seed), it = C.ITEMS[key], n = (it.crates || []).length;
  const order = n ? Array.from({ length: n }, (_, i) => (i + seed) % n) : null;
  S.queue = [{ key, t, guided: false, demo: false, gate0: it.kind === 'gate' ? (R.gateOf(it) + 1) % 5 : 0, order }]; S.i = 0;
  expect(R.jumpTo(S, t)).toBe(true);
  return S;
}

describe('ipucu ve gizli cevap', () => {
  it('her kelime, biçim ve tohumda bütün ipuçlarına uymak hiç yanlış saymaz', () => {
    for (const it of items) for (const seed of [1, 2, 3, 4, 5]) {
      const S = only(it.id, seed); const events: any[] = []; let n = 0;
      while (S.stage === 'work' && n++ < 40) {
        while (ids(S).includes('hint')) events.push(...act(S, 'hint'));
        if (S.dim !== null) expect(R.cratesAt(S)[S.dim].ok, it.id).toBeFalsy();
        const lit = R.glowLen(S), view = R.view(S);
        if (lit && view.cuts.some((k: number) => !S.cuts.includes(k))) {
          expect(view.cuts, `${it.id}: parlayan yer`).toContain(lit);
          if (!S.cuts.includes(lit) && !(S.kind === 'repair' && S.step)) { if (ids(S).includes(`cut-${lit}`)) { events.push(...act(S, `cut-${lit}`)); events.push(...act(S, 'confirm')); continue; } }
        }
        events.push(...step(S));
      }
      expect(S.stage, it.id).toBe('solved');
      expect(codes(events).filter(Boolean), it.id).toEqual([]);
    }
  });
  it('istenen biçim cevaptan önce sipariş, ipucu, yönerge ya da vardiya sözünde yazmaz', () => {
    const low = (x: string) => x.toLocaleLowerCase('tr');
    for (const t of C.TASKS) for (const k of [t.demo, t.first, ...t.pool].filter(Boolean)) {
      const it = C.ITEMS[k];
      if (it.kind === 'word' || it.kind === 'peel' || it.family || it.mode === 'set') continue; // kelime ya da kasalar zaten verilen
      const texts = [it.order, t.tip, t.clue, C.SHIFTS[t.shift - 1].say].filter(Boolean).map(low);
      for (const w of String(it.made).split(' · ')) if ([...w].length > 2) for (const x of texts) expect(x.includes(low(w)), `${k}: ${w} / ${x}`).toBe(false);
    }
  });
  it('kaydırma ya da yanlışlıkla işaretleme yanlış sayılmaz: yalnız “Kes” sayar', () => {
    const S = fresh(); for (const id of ['cut-1', 'cut-2', 'cut-4', 'rope-L', 'rope-R']) expect(codes(act(S, id))).toEqual([]);
    expect(S.wrong).toBe(0); act(S, 'rope-L'); act(S, 'confirm'); act(S, 'rope-R'); expect(codes(act(S, 'confirm'))).toEqual(['E_EK_VAR']);
  });
});

describe('hata kodları ve yeni eylemler', () => {
  const chop = (S: any, k: number | string) => { act(S, typeof k === 'number' ? `cut-${k}` : k); return act(S, 'confirm'); };
  it('kök / ek parçalandı, ek var, bölünmez', () => {
    const S = only('gozluk', 1); expect(codes(chop(S, 2))).toEqual(['E_KOK_PARCALANDI']); expect(codes(chop(S, 4))).toEqual(['E_EK_PARCALANDI']);
    act(S, 'rope-L'); act(S, 'confirm'); expect(codes(chop(S, 'rope-R'))).toEqual(['E_EK_VAR']);
    const B = only('balik', 1); expect(codes(chop(B, 3))).toEqual(['E_BOLUNMEZ']); expect(B.fb.pic).toBe('bal');
  });
  it('dilek: başa takmak ve başka anlam veren ek açıklanır', () => {
    const S = only('wevsiz', 1); const slot = (x: string) => slotOf(S, x).replace('drop', 'take');
    act(S, slot('siz')); expect(codes(act(S, 'side-L'))).toEqual(['E_SIRA']);
    act(S, slot('li')); expect(codes(act(S, 'side-R'))).toEqual(['E_ANLAM']); expect(S.fb.screen).toContain('evli');
    act(S, slot('siz')); expect(codes(act(S, 'side-R'))).toEqual([null]); expect(S.stage).toBe('solved');
  });
  it('sökme: yalnız sondan; erken “Kök bu” ve kökü bölmek açıklanır', () => {
    const S = only('pgozlukcu', 1); expect(codes(act(S, 'root'))).toEqual(['E_EK_VAR']);
    expect(codes(chop(S, 3))).toEqual(['E_EK_PARCALANDI']); expect(codes(chop(S, 2))).toEqual(['E_KOK_PARCALANDI']);
    chop(S, 6); expect(R.view(S).word).toBe('gözlük'); chop(S, 3); expect(R.view(S).word).toBe('göz'); expect(codes(act(S, 'root'))).toEqual([null]);
  });
  it('iki makine: yanlış makine ve uyumsuz ek; iki ek de yerine gidince biter', () => {
    const S = only('tkitap', 1); const take = (x: string) => act(S, slotOf(S, x).replace('drop', 'take'));
    take('lar'); expect(codes(act(S, 'feed-a'))).toEqual(['E_YAPIM_CEKIM']);
    take('ler'); expect(codes(act(S, 'feed-b'))).toEqual(['E_UYUM']);
    take('lar'); act(S, 'feed-b'); take('çı'); act(S, 'feed-a'); expect(S.stage).toBe('solved');
  });
  it('tabela: yanlış parçayı sök, doğrusunu as', () => {
    const S = only('onsut', 1); expect(ids(S).some((x) => x.startsWith('drop-'))).toBe(false); chop(S, 3); expect(S.step).toBe(1);
    expect(codes(act(S, slotOf(S, 'süz')))).toEqual(['E_ANLAM']); act(S, slotOf(S, 'çü')); expect(S.stage).toBe('solved');
  });
  it('aile: yabancı kelime kendi anlamını söyler', () => {
    const S = only('fambal', 1); for (const w of ['ballı', 'balcı', 'balık']) act(S, slotOf(S, w));
    expect(codes(act(S, 'send'))).toEqual(['E_AKRABA']); expect(S.fb.screen).toContain('balık');
  });
  it('ses kapısı: yanlış ayar çıkan sesi gösterir, doğru ayar kelimeyi kurar', () => {
    const S = only('gkitap', 1); expect(codes(act(S, 'run'))).toEqual(['E_YUMUSAMA']); expect(S.fb.screen).toBeTruthy();
    let n = 0; while (S.gate !== R.gateOf(C.ITEMS.gkitap) && n++ < 6) act(S, 'turn');
    expect(R.gated(C.ITEMS.gkitap, S.gate)).toBe('kitabı'); act(S, 'run'); expect(S.stage).toBe('solved');
  });
  it('makinenin örneği sayılmaz', () => {
    const S = fresh(); goTo(S, 'wtuzlu'); const before = S.total.total; expect(ids(S)).toEqual(['show', 'look']); act(S, 'show'); expect(S.stage).toBe('solved'); expect(S.total.total).toBe(before);
  });
  it('yanlıştan sonra gelen tekrar daha önce görülmemiş kelimedir', () => {
    const S = fresh(); goTo(S, 'wevsiz'); act(S, slotOf(S, 'siz').replace('drop', 'take')); act(S, 'side-L');
    const seen = new Set<string>(); let n = 0; while (R.task(S).id === 'kur' && n++ < 80) { if (S.stage === 'work') seen.add(S.queue[S.i].key); step(S); }
    const keys = S.queue.filter((e: any) => C.TASKS[e.t].id === 'kur').map((e: any) => e.key);
    expect(new Set(keys).size).toBe(keys.length); expect(keys.length).toBeGreaterThanOrEqual(5);
  });
  it('yumuşama ve düşme harfi: yanlış harf, değişmez düğmesi', () => {
    const S = only('dsburun', 1); expect(codes(act(S, 'keep'))).toEqual(['E_UNLU_DUSMESI']); act(S, 'pick-3'); expect(S.stage).toBe('solved');
  });
  it('her hata kodu bir seviyeye döner', () => { for (const c of R.CODES) expect(R.ERROR_TO_LEVEL[c]).toMatch(/^G06-03-16-L\d\d$/); });
});

describe('kayıt', () => {
  it('yarıda alınan kayıt aynı yerden sürer ve aynı kuyruğu üretir', () => {
    for (const key of ['balik', 'wsutcu', 'pgozlukcu', 'tgoz', 'onkitap', 'famkaz', 'gkanat']) {
      const S = fresh(5); let n = 0; while (S.queue[S.i].key !== key && !S.done && n++ < 900) step(S);
      if (S.done) continue;
      step(S);
      const T = JSON.parse(JSON.stringify(S));
      expect(ids(T)).toEqual(ids(S));
      if (ids(S).includes('hint')) { act(S, 'hint'); act(T, 'hint'); }
      finish(S); finish(T);
      expect(T.queue).toEqual(S.queue); expect(T.done).toBe(true);
    }
  });
});

describe('ip benzetimi', () => {
  const make = () => SIM.settle(SIM.makeWord({ n: 6, pitch: 100, cx: 600, railY: 118, ropeLen: 190 }));
  it('belirlenimci: aynı adımlar aynı sonuç', () => {
    const a = make(), b = make(); SIM.cut(a, 3); SIM.cut(b, 3);
    for (let i = 0; i < 300; i++) { SIM.step(a); SIM.step(b); }
    expect(a.pts).toEqual(b.pts);
  });
  it('kesilen parçalar ayrılır ve kendi ipinde asılı kalır; iki ip kesilince düşer', () => {
    const w = make(); expect(SIM.speed(w)).toBeLessThan(0.05);
    SIM.cut(w, 3); for (let i = 0; i < 240; i++) SIM.step(w);
    expect(SIM.dist(w.pts[2], w.pts[3])).toBeGreaterThan(101);
    SIM.cutRope(w, 0); SIM.cutRope(w, 1); const y = w.pts[0].y; for (let i = 0; i < 120; i++) SIM.step(w, 700);
    expect(w.pts[0].y).toBeGreaterThan(y + 50);
  });
});

describe('G06-03-16 sipariş metni', () => {
  it('eke uygun kök işinde istenen kök siparişte yazmaz', () => {
    const w: any = {};
    new Function('window', readFileSync('games/grade-06/G06-03-16/game/content.js', 'utf8'))(w);
    for (const [key, it_] of Object.entries<any>(w.KF_CONTENT.ITEMS)) {
      if (!key.startsWith('kk')) continue;
      const root = it_.crates.find((c: any) => c.ok).s;
      expect(it_.order.toLocaleLowerCase('tr'), key).not.toContain(root);
    }
  });
});
