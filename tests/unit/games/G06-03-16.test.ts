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
    for (const t of C.TASKS) { expect(t.pool.length).toBeGreaterThanOrEqual(3); expect(t.pool).not.toContain(t.first); for (const k of [t.first, ...t.pool]) { expect(C.ITEMS[k], k).toBeTruthy(); used.push(k); } }
    expect(new Set(used).size).toBe(used.length);
    expect(used.length).toBe(items.length);
  });
  it('her kelime ve her kasa yazısı kaynak dosyasında geçer', () => {
    for (const it of items) for (const w of [it.word, it.root, it.row, ...(it.kind === 'letter' ? [it.made] : (it.crates || []).filter((c: any) => [...c.s].length > 3).map((c: any) => c.s))])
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
    for (const k of ['simitci', 'kulaklik', 'boyaci', 'tuzsuz']) { const it = C.ITEMS[k], a = it.crates.find((c: any) => c.ok).s; expect(BACK.includes(lastVowel(a)), k).toBe(BACK.includes(lastVowel(it.row))); }
  });
  it('yanlış her kasanın nedeni ve kayıtlı kodu var; aynı kasa yazısı iki kez yok', () => {
    for (const it of items) {
      const list = it.kind === 'letter' ? [] : it.crates || [];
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
      for (const p of done) { expect(p.tasksTotal).toBeGreaterThanOrEqual(2); expect(p.tasksIndependentCorrect).toBeGreaterThanOrEqual(1); }
      expect(events.filter((e) => e.type === 'level_started')).toHaveLength(19);
    }
  });
  it('yardımlı ya da yanlışlı son örnekten sonra aynı işin başka örneği hemen gelir', () => {
    const S = fresh(); goTo(S, S.queue[1].key); act(S, 'hint'); const before = S.queue.length;
    while (S.stage === 'work') step(S);
    expect(S.queue.length).toBe(before + 1);
    expect(S.queue[2].t).toBe(0); expect(S.queue[2].key).not.toBe(S.queue[1].key);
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
    for (let seed = 1; seed < 40; seed++) pos.add(goTo(fresh(seed), 'simitci').order.indexOf(0));
    expect([...pos].sort()).toEqual([0, 1, 2]);
    const one = items.filter((it) => it.kind === 'crates' && it.mode === 'one');
    const longest = one.filter((it) => { const ok = [...it.crates.find((c: any) => c.ok).s].length; return it.crates.every((c: any) => c.ok || [...c.s].length < ok); });
    expect(longest.length / one.length).toBeLessThan(0.4);
  });
});

describe('hata kodları', () => {
  it('kök / ek parçalandı, ek var, bölünmez, çekim eki', () => {
    const S = fresh(); expect(codes(act(S, 'cut-2'))).toEqual(['E_KOK_PARCALANDI']); expect(S.stage).toBe('work');
    expect(codes(act(S, 'cut-4'))).toEqual(['E_EK_PARCALANDI']);
    act(S, 'rope-L'); expect(codes(act(S, 'rope-R'))).toEqual(['E_EK_VAR']); expect(S.ropes).toEqual([true, true]);
    goTo(S, 'balik'); expect(codes(act(S, 'cut-3'))).toEqual(['E_BOLUNMEZ']); expect(S.fb.pic).toBe('bal');
    goTo(S, 'kitapliklar'); expect(codes(act(S, 'cut-5'))).toEqual(['E_YAPIM_CEKIM']);
  });
  it('yanlış kasa: anlam ve uyum', () => {
    const S = goTo(fresh(), 'simitci');
    expect(codes(act(S, slotOf(S, 'çı')))).toEqual(['E_UYUM']);
    expect(codes(act(S, slotOf(S, 'lik')))).toEqual(['E_ANLAM']);
    expect(codes(act(S, slotOf(S, 'çi')))).toEqual([null]);
  });
  it('seç ve gönder: eksik ve fazla seçim açıklanır, seçim geri alınabilir', () => {
    const S = goTo(fresh(), 'ailegoz');
    act(S, slotOf(S, 'gözlük')); expect(codes(act(S, 'send'))).toEqual(['E_YAPIM_CEKIM']); expect(S.sel).toEqual([]);
    act(S, slotOf(S, 'gözler')); const hung = ids(S).find((x) => x.startsWith('hang-'))!; act(S, hung); expect(S.sel).toEqual([]); expect(ids(S)).not.toContain('send');
  });
  it('sıra yanlışsa E_SIRA; kök istenen siparişte ek önce giremez', () => {
    const S = goTo(fresh(), 'srkitap'); expect(codes(act(S, slotOf(S, 'lar')))).toEqual(['E_SIRA']); expect(S.stage).toBe('work');
    goTo(S, 'mudisci'); expect(codes(act(S, slotOf(S, 'çi')))).toEqual(['E_SIRA']);
  });
  it('onarım iki adım: önce yanlış eki kopar, sonra kasa', () => {
    const S = goTo(fresh(), 'onsut'); expect(ids(S).some((x) => x.startsWith('drop-'))).toBe(false); expect(ids(S)).not.toContain('rope-L');
    act(S, 'cut-3'); expect(S.step).toBe(1); expect(codes(act(S, slotOf(S, 'cü')))).toEqual(['E_BENZESME']); act(S, slotOf(S, 'çü')); expect(S.stage).toBe('solved');
  });
  it('yumuşama ve düşme: yanlış harf, değişmez düğmesi', () => {
    const S = goTo(fresh(), 'ymkitap'); expect(codes(act(S, 'keep'))).toEqual(['E_YUMUSAMA']); expect(codes(act(S, 'pick-0'))).toEqual(['E_YUMUSAMA']);
    act(S, 'pick-4'); expect(codes(act(S, slotOf(S, 'd')))).toEqual(['E_YUMUSAMA']); act(S, slotOf(S, 'b')); expect(S.stage).toBe('solved');
    goTo(S, 'dsburun'); expect(codes(act(S, 'keep'))).toEqual(['E_UNLU_DUSMESI']); act(S, 'pick-3'); expect(S.stage).toBe('solved');
  });
  it('her hata kodu bir seviyeye döner', () => { for (const c of R.CODES) expect(R.ERROR_TO_LEVEL[c]).toMatch(/^G06-03-16-L\d\d$/); });
});

describe('kayıt', () => {
  it('yarıda alınan kayıt aynı yerden sürer ve aynı kuyruğu üretir', () => {
    for (const key of ['balik', 'ailegoz', 'srtuz', 'ymagac']) {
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
