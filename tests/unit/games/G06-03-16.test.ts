// Kelime Fabrikası (G06-03-16) — kural, içerik, benzetim, tekrar ve kayıt testleri.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { gamesDir, loadRules, root, tools } from '../helpers/game-rules';

const ID = 'G06-03-16', dir = join(gamesDir, ID), R = loadRules(ID);
const load = (f: string, w: any = {}) => { new Function('window', readFileSync(join(dir, 'game', f), 'utf8'))(w); return w; };
const C = load('content.js').KF_CONTENT, SIM = load('sim.js').KF_SIM;
const table = readFileSync(join(root, 'content', 'v9', 'turkish', 'word-factory', 'WORDS.md'), 'utf8');
const fresh = (seed = 1): any => R.init(seed, tools(seed));
const ids = (S: any): string[] => R.actions(S).map((a: any) => a.id);
const act = (S: any, id: string) => { expect(ids(S), `${S.queue[S.i].key}: ${id}`).toContain(id); R.apply(S, { id }); return S.events as any[]; };
const good = (S: any) => { for (const id of [...R.goodActions(S)] as string[]) act(S, id); };
const finish = (S: any) => { let n = 0; while (!S.done && n++ < 400) good(S); };
const goTo = (S: any, key: string) => { let n = 0; while (S.queue[S.i].key !== key && !S.done && n++ < 100) good(S); expect(S.queue[S.i].key).toBe(key); };
const wrongCut = (S: any) => { const it = R.item(S); for (let k = 1; k < [...it.word].length; k++) if (!it.cuts.includes(k)) return `cut-${k}`; return ''; };

describe('içerik doğruluğu', () => {
  it('her kelime tabloda; kök + ek kelimeyi verir; büyük ünlü uyumu doğru', () => {
    const back = 'aıou', front = 'eiöü';
    for (const it of Object.values<any>(C.ITEMS)) {
      expect(table, it.word).toContain(`| ${it.word} |`);
      if (it.kind === 'word') { expect(it.word.startsWith(it.root)).toBe(true); expect(it.cuts).toEqual(it.root === it.word ? [] : [[...it.root].length]); }
      else {
        const last = [...it.root].filter((c: string) => (back + front).includes(c)).at(-1)!;
        const v = [...it.answer].find((c) => (back + front).includes(c))!;
        expect(back.includes(v), it.word).toBe(back.includes(last));
        expect(it.options.filter((o: any) => !o.err).map((o: any) => o.s)).toEqual([it.answer]);
        expect(new Set(it.options.map((o: any) => o.s)).size).toBe(3);
        for (const o of it.options) if (o.err) { expect(R.CODES).toContain(o.err); expect(o.say).toBeTruthy(); }
      }
    }
  });
  it('tuzak parça açıklaması olan kesim gerçek sınır değildir', () => {
    for (const it of Object.values<any>(C.ITEMS)) for (const k of Object.keys(it.traps || {})) { expect(it.cuts).not.toContain(Number(k)); expect(Number(k)).toBeLessThan([...it.word].length); }
  });
});

describe('akış', () => {
  it('doğru yol vardiyayı bitirir: 4 beceri, her biri rehberli iş + tekrar', () => {
    for (const seed of [1, 2, 3, 9, 25]) {
      const S = fresh(seed); const keys: string[] = []; const events: any[] = [];
      let n = 0; while (!S.done && n++ < 200) { if (S.stage === 'work' && keys.at(-1) !== S.queue[S.i].key) keys.push(S.queue[S.i].key); for (const id of [...R.goodActions(S)] as string[]) events.push(...act(S, id)); }
      expect(S.done).toBe(true);
      expect(S.queue.map((q: any) => q.skill)).toEqual([0, 0, 1, 1, 2, 2, 2, 3, 3]);
      expect(new Set(keys).size).toBe(keys.length);
      const done = events.find((e) => e.type === 'level_completed').payload;
      expect(done).toMatchObject({ tasksTotal: 9, tasksCorrect: 9, tasksIndependentCorrect: 5 });
      expect(S.mastered).toEqual({ 0: true, 1: true, 2: true, 3: true });
    }
  });
  it('bölünen ve bölünmeyen kelime becerisinde tekrarlar ikisini de içerir', () => {
    for (let seed = 1; seed < 40; seed++) {
      const items = fresh(seed).queue.filter((q: any) => q.skill === 2).slice(1).map((q: any) => C.ITEMS[q.key].cuts.length > 0);
      expect(items.sort()).toEqual([false, true]);
    }
  });
  it('yardımlı ya da yanlışlı son işten sonra aynı becerinin yeni kelimesi hemen gelir', () => {
    const S = fresh(); goTo(S, S.queue[1].key); act(S, 'hint'); const before = S.queue.length, k = S.queue[1].key;
    good(S);
    expect(S.queue.length).toBe(before + 1);
    expect(S.queue[2].skill).toBe(0); expect(S.queue[2].key).not.toBe(k);
  });
  it('sürekli yanlışta havuz biter ama aynı kelime art arda sorulmaz', () => {
    const S = fresh(); let n = 0;
    while (S.queue[S.i].skill === 0 && n++ < 8) { if (S.stage === 'work') { act(S, wrongCut(S)); good(S); } if (S.stage === 'solved') act(S, 'next'); }
    const keys = S.queue.filter((q: any) => q.skill === 0).map((q: any) => q.key);
    expect(keys.length).toBeGreaterThan(6);
    keys.forEach((k: string, i: number) => expect(k).not.toBe(keys[i - 1]));
    expect(S.mastered[0]).toBeUndefined();
  });
  it('atlama yok: çözmeden sıradaki iş açılmaz', () => { expect(ids(fresh())).not.toContain('next'); });
});

describe('hata kodları', () => {
  const codes = (ev: any[]) => ev.filter((e) => e.type === 'attempt').map((e) => e.payload.errorCode);
  it('kök / ek parçalandı, ek var, bölünmez', () => {
    const S = fresh(); expect(codes(act(S, 'cut-2'))).toEqual(['E_KOK_PARCALANDI']); expect(S.stage).toBe('work');
    expect(codes(act(S, 'cut-4'))).toEqual(['E_EK_PARCALANDI']);
    act(S, 'rope-L'); expect(codes(act(S, 'rope-R'))).toEqual(['E_EK_VAR']); expect(S.ropes).toEqual([true, true]);
    goTo(S, 'balik'); expect(codes(act(S, 'cut-3'))).toEqual(['E_BOLUNMEZ']); expect(S.fb.pic).toBe('bal');
    act(S, 'rope-L'); act(S, 'retie'); act(S, 'rope-R'); act(S, 'rope-L'); expect(S.stage).toBe('solved');
  });
  it('yanlış kasa: anlam ve uyum', () => {
    const S = fresh(); goTo(S, 'simitci');
    const it = R.item(S), slot = (s: string) => S.order.indexOf(it.options.findIndex((o: any) => o.s === s));
    expect(codes(act(S, `drop-${slot('çı')}`))).toEqual(['E_UYUM']);
    expect(codes(act(S, `drop-${slot('lik')}`))).toEqual(['E_ANLAM']);
    expect(S.fb.vars.made).toBe('simitlik');
    expect(codes(act(S, `drop-${slot('çi')}`))).toEqual([null]);
  });
  it('doğru kasanın yeri tohuma göre değişir', () => {
    const pos = new Set<number>();
    for (let seed = 1; seed < 30; seed++) { const q = fresh(seed).queue.find((x: any) => x.key === 'simitci'); pos.add(q.order.indexOf(0)); }
    expect([...pos].sort()).toEqual([0, 1, 2]);
  });
});

describe('kayıt', () => {
  it('yarıda alınan kayıt aynı yerden sürer ve aynı kuyruğu üretir', () => {
    const S = fresh(5); goTo(S, 'balik'); good(S); good(S); act(S, 'rope-L');
    const T = JSON.parse(JSON.stringify(S));
    expect(ids(T)).toEqual(ids(S)); expect(T.ropes).toEqual([false, true]);
    act(S, 'hint'); act(T, 'hint'); finish(S); finish(T);
    expect(T.queue).toEqual(S.queue); expect(T.done).toBe(true);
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
    const gap = () => SIM.dist(w.pts[2], w.pts[3]);
    SIM.cut(w, 3); for (let i = 0; i < 240; i++) SIM.step(w);
    expect(gap()).toBeGreaterThan(130);
    for (const r of w.ropes) expect(SIM.dist({ x: r.ax, y: r.ay }, w.pts[r.p])).toBeLessThanOrEqual(r.len + 1);
    SIM.cutRope(w, 0); SIM.cutRope(w, 1); for (let i = 0; i < 240; i++) SIM.step(w, 560);
    for (const p of w.pts) expect(p.y).toBeCloseTo(560, 0);
  });
});

describe('tek ip', () => {
  it('tek ip kesikken bağ kesilmez, ip geri bağlanabilir', () => {
    const S = fresh(); act(S, 'rope-L');
    expect(ids(S).filter((id) => id.startsWith('cut-'))).toEqual([]);
    expect([...R.goodActions(S)]).toEqual(['retie']);
    act(S, 'retie'); expect(ids(S)).toContain('cut-3');
  });
});
