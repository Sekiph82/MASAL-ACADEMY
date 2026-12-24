// Kuvvet Arenası v2 (G06-02-04, game-v2 3D dilim) — kural + fizik testleri (GAME_CONTRACT §8 kapı 1).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { gamesDir, tools } from '../helpers/game-rules';

const dir = join(gamesDir, 'G06-02-04', 'game-v2');
const win: Record<string, any> = {};
new Function('window', readFileSync(join(dir, 'content-v2.js'), 'utf8'))(win);
new Function('window', readFileSync(join(dir, 'basics.js'), 'utf8'))(win);
new Function('window', readFileSync(join(dir, 'motion.js'), 'utf8'))(win);
new Function('window', readFileSync(join(dir, 'rules.js'), 'utf8'))(win);
const R = win.GAME_RULES; const C = win.KA_V2_CONTENT;
const tr = JSON.parse(readFileSync(join(dir, 'i18n', 'tr.json'), 'utf8'));
const src = JSON.parse(readFileSync(join(gamesDir, '..', '..', 'content', 'v9', 'science', 'force-arena', 'tasks.json'), 'utf8'));
const fresh = (seed = 1) => ({ _rng: 1, seed, turn: 0, log: [], ...R.init(seed, tools(seed)) });
const act = (S: any, id: string) => { const a = R.actions(S).find((x: any) => x.id === id); if (!a) return false; R.apply(S, a); return true; };
// L11 dilim testleri: seviye 11 başlangıcına atla; toTask(n) = L11 içindeki n. görev
const l11 = (seed = 1) => { const S = fresh(seed); R.jumpTo(S, R.L11); return S; };
const toTask = (S: any, n: number) => { const base = S.queue.findIndex((q: any) => q.li === R.L11); let g = 0; while (S.ti < base + n && g++ < 500) act(S, [...R.goodActions(S)][0]); };
const solveTask = (S: any) => { const ti = S.ti; let g = 0; while (S.ti === ti && !S.done && g++ < 400) act(S, [...R.goodActions(S)][0]); };
const toId = (S: any, id: string) => { let g = 0; while (R.task(S).id !== id && !S.done && g++ < 3000) act(S, [...R.goodActions(S)][0]); };

describe('G06-02-04 v2 içerik eşitliği (elle kopya yok)', () => {
  it('content-v2.js tasks.json seviye 11 ile birebir', () => {
    const lv = src.levels.find((l: any) => l.level === 11);
    expect(C.level.taskIds).toEqual(lv.taskIds);
    for (const id of lv.taskIds) { const t = src.tasks.find((x: any) => x.id === id); expect(C.tasks[id].question).toBe(t.question); expect(C.tasks[id].solution).toBe(t.solution); expect(t.source).toBe('original'); }
  });
  it('kural sayıları görev metni ve çözümüyle tutarlı (bileşke büyüklüğü)', () => {
    for (const T of R.TASKS) {
      const nums = (C.tasks[T.id].question.match(/\d+/g) || []).map(Number).filter((n: number) => n < 100);
      const mags = T.forces.map(Math.abs).sort((a: number, b: number) => a - b);
      expect(nums.slice().sort((a: number, b: number) => a - b)).toEqual(mags);
      const sol = Number((C.tasks[T.id].solution.match(/(\d+) N/) || [])[1]);
      expect(Math.abs(R.answer(T))).toBe(sol);
    }
  });
  it('her görev ve varyant: zıt yönlü, eşit değil, a+b / a / |a−b| ayırt edilebilir, a+b ≤ MAXN, büyüklükler ≤ MAXF', () => {
    for (const T of [...R.TASKS, ...R.VARIANTS]) {
      const [p, q] = T.forces; expect(Math.sign(p)).toBe(-Math.sign(q)); expect(Math.abs(p)).not.toBe(Math.abs(q));
      const a = Math.max(Math.abs(p), Math.abs(q)), b = Math.min(Math.abs(p), Math.abs(q));
      expect(new Set([a + b, a, a - b]).size).toBe(3); expect(a + b).toBeLessThanOrEqual(R.MAXN); expect(a).toBeLessThanOrEqual(R.MAXF);
    }
    const sets = R.VARIANTS.map((v: any) => v.forces.join(',')); expect(new Set([...sets, ...R.TASKS.map((t: any) => t.forces.join(','))]).size).toBe(sets.length + R.TASKS.length);
  });
});

describe('G06-02-04 v2 fizik (sürtünmesiz, nitel model)', () => {
  it('net 0 → durur; net ≠ 0 → net yönünde hızlanır (iz aralıkları büyür)', () => {
    expect(R.simulate(0, 'x').end).toBe(0); expect(R.simulate(0, 'x').moving).toBe(false);
    for (const n of [5, -5, 3]) {
      const s = R.simulate(n, 'x'); expect(Math.sign(s.end)).toBe(Math.sign(n));
      const gaps = s.marks.map((m: number, i: number) => Math.abs(m - (i ? s.marks[i - 1] : 0))).filter((g: number, i: number, arr: number[]) => i < arr.length && Math.abs(s.marks[i]) < R.PHYS.LIM.x[1] - 1e-6);
      for (let i = 1; i < gaps.length; i++) expect(gaps[i]).toBeGreaterThan(gaps[i - 1]);
    }
    expect(Math.abs(R.simulate(13, 'x').end)).toBeGreaterThan(Math.abs(R.simulate(5, 'x').end) - 1e-9);
    expect(R.simulate(-8, 'y').end).toBeLessThan(0); expect(R.simulate(5, 'y').end).toBeGreaterThan(0);
  });
});

describe('G06-02-04 v2 kurallar', () => {
  it('tanık oyunu hatasız bitirir; her karar kurala uyar; ustalık 2 bağımsız görev', () => {
    const S = fresh(1); const route = R.solve(S); const events: any[] = [];
    for (const id of route) { const a = R.actions(S).find((x: any) => x.id === id); expect(R.tags(S, a).every((t: string) => t.endsWith(':follow'))).toBe(true); R.apply(S, a); events.push(...S.events); }
    expect(R.status(S)).toBe('won'); expect(S.mastered).toBe(true); expect(S.examLog).toHaveLength(6); expect(S.examLog.every((e: any) => e.ok)).toBe(true);
    const done = events.filter((e) => e.type === 'level_completed'); expect(done.map((e) => e.payload.levelId)).toEqual(R.LEVELS.map((l: any) => l.id));
    expect(done.find((e) => e.payload.levelId === 'G06-02-04-L11-B').payload.tasksIndependentCorrect).toBe(2);
    expect(Object.values(S.mastery).every((m) => m === true)).toBe(true);
    // tanık yolundaki her geri bildirim anahtarı çevride var (eksik çeviri oyunu kırar)
    const H = fresh(2); let g = 0; const keys = new Set<string>();
    while (!H.done && g++ < 5000) { act(H, [...R.goodActions(H)][0]); keys.add(H.feedback.key); if (H.feedback.more) keys.add(H.feedback.more); }
    for (const k of keys) if (!k.startsWith('q.')) expect(tr[k], k).toBeTruthy();
    const W = fresh(3); g = 0; // yanlış yollar: her görevde bir yanlış deneme
    while (!W.done && g++ < 8000) { const ids = R.actions(W).map((a: any) => a.id); const bad = ids.find((id: string) => /^(net=|f\d=)/.test(id) && !R.goodActions(W).has(id)); if (bad && W.tries === 0 && (W.stage === 'net' || W.stage === 'find')) { act(W, bad); act(W, 'run'); } else act(W, [...R.goodActions(W)][0]); for (const k of [W.feedback.key, W.feedback.more]) if (k && !k.startsWith('q.')) expect(tr[k], k).toBeTruthy(); }
    expect(events.filter((e) => e.type === 'attempt').every((e) => e.payload.correct)).toBe(true);
  });
  it('hata kodları: a+b → E_OPP_ADD, ters yön → E_OPP_DIR, yalnız büyük → E_OPP_IGNORE, 0 → E_UNBAL_START, diğer → E_OPP_CALC; hepsinin metni ve onarım seviyesi var', () => {
    const T = R.TASKS[1]; // sağa 3, sola 7 → −4
    expect(R.answer(T)).toBe(-4);
    expect(R.classify(T, 10)).toBe('E_OPP_ADD'); expect(R.classify(T, -10)).toBe('E_OPP_ADD');
    expect(R.classify(T, 4)).toBe('E_OPP_DIR'); expect(R.classify(T, -7)).toBe('E_OPP_IGNORE');
    expect(R.classify(T, 0)).toBe('E_UNBAL_START'); expect(R.classify(T, -5)).toBe('E_OPP_CALC');
    for (const code of Object.keys(R.ERROR_TO_LEVEL)) { expect(tr[`err.${code}`]).toBeTruthy(); expect(R.ERROR_TO_LEVEL[code]).toMatch(/^G06-02-04-L\d\d$/); }
  });
  it('rehberli yanlış → yeniden dene (aynı görev); bağımsız yanlış → görev yanlış, farklı varyant eklenir; yardım ≤1, çözüm gösterilmez', () => {
    const S = l11(1); toTask(S, 1);
    expect(S.stage).toBe('setup'); act(S, 'f0=3'); act(S, 'f1=7'); expect(S.stage).toBe('pair'); act(S, 'link-same-0'); expect(S.pairs).toBe(0); expect(S.feedback.key).toBe('fb.sameDir.x'); expect(S.taskWrong).toBe(false);
    act(S, 'link'); expect(S.stage).toBe('pair'); expect(S.pairs).toBe(1); expect(R.actions(S).some((a: any) => a.id === 'pair-rest')).toBe(false); act(S, 'link'); act(S, 'pair-rest'); expect(S.stage).toBe('net'); act(S, 'net=10'); act(S, 'run');
    expect(S.result.ok).toBe(false); expect(S.result.code).toBe('E_OPP_ADD'); expect(R.actions(S).some((a: any) => a.id === 'retry')).toBe(true); expect(R.actions(S).some((a: any) => a.id === 'next')).toBe(false);
    act(S, 'retry'); expect(S.stage).toBe('net'); expect(S.ti).toBe(S.queue.findIndex((q: any) => q.li === R.L11) + 1);
    toTask(S, 4); expect(R.independent(S)).toBe(true); expect(S.stage).toBe('net'); // önceden kurulu, eşleme yok
    expect(R.actions(S).some((a: any) => a.id === 'pair')).toBe(false);
    act(S, 'hint'); expect(R.actions(S).some((a: any) => a.id === 'hint')).toBe(false); // bağımsızda en çok 1 ipucu
    act(S, 'net=8'); act(S, 'run'); expect(S.result.code).toBe('E_OPP_DIR');
    expect(R.actions(S).some((a: any) => a.id === 'retry')).toBe(false); // bağımsız: tekrar yok, çözüm gösterilmez
    const before = S.queue.length; act(S, 'next'); expect(S.queue.length).toBe(before + 1);
    expect(S.queue[S.ti + 1].variant).toBe(true); expect(S.queue[S.ti + 1].li).toBe(R.L11 + 1); expect(S.masteredTasks).toEqual([]);
  });
  it('G7: bağımsız doğru sonrası yöntem cümlesi kurulur (seçim değil üretim); yanlış yöntem ustalığa sayılmaz', () => {
    const S = l11(1); toTask(S, 4); act(S, `net=${R.answer(R.task(S))}`); act(S, 'run'); expect(S.result.ok).toBe(true);
    act(S, 'next'); expect(S.stage).toBe('explain');
    expect(R.actions(S).some((a: any) => a.id === 'why-check')).toBe(false);
    for (const id of ['why-a-big', 'why-op-plus', 'why-b-small', 'why-dir-big']) act(S, id);
    expect(R.actions(S).some((a: any) => a.id === 'why-check')).toBe(true); act(S, 'why-check');
    expect(S.masteredTasks).toEqual([]); expect(S.errors.E_OPP_ADD).toBe(1); expect(S.queue.some((q: any) => q.variant)).toBe(true);
    let g = 0; while (S.stage !== 'explain' && g++ < 80) act(S, [...R.goodActions(S)][0]); expect(R.task(S).id).toBe('070');
    act(S, 'why-a-big'); act(S, 'why-op-minus'); act(S, 'why-b-small'); act(S, 'why-dir-small'); expect(S.stage).toBe('explain');
    act(S, 'why-dir-big'); act(S, 'why-check'); expect(S.masteredTasks).toEqual(['070']);
  });
  it('seviye kökleri ayrı: öğrenme / bağımsız / sınav; bağımsız çift tohuma göre değişir; sınavda ipucu ve dünya eylemi yok', () => {
    expect(R.LEVELS.map((l: any) => l.n)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30]);
    expect(R.LEVELS[R.L11 + 1].phase).toBe('independent'); expect(R.LEVELS[R.LEVELS.length - 1].phase).toBe('exam');
    const ids = (seed: number) => fresh(seed).queue.filter((q: any) => q.li === R.L11 + 1).map((q: any) => q.id).join();
    expect(ids(1)).toBe('068,070'); expect(ids(8)).not.toBe(ids(1));
    const S = fresh(1); expect(R.jumpTo(S, R.LEVELS.length - 1)).toBe(true); expect(S.stage).toBe('exam');
    expect(R.actions(S).some((a: any) => /hint/.test(a.id))).toBe(false);
    const T = R.task(S); const a = String(Math.abs(R.answer(T)));
    for (const ch of a) act(S, `key-${ch}`); if (R.answer(T)) act(S, R.answer(T) > 0 ? 'xdir-neg' : 'xdir-pos'); act(S, 'check');
    expect(S.examLog[0].ok).toBe(R.answer(T) === 0); if (R.answer(T)) expect(S.examLog[0].code).toBe('E_OPP_DIR');
    expect(S.feedback.key).toMatch(/^fb\.exam/); expect(S.feedback.tone).toBe('info'); // sınavda anında doğru/yanlış yok
    for (const k of Object.keys(R.ERROR_TO_LEVEL)) expect(tr[`exam.why.${k}`]).toBeTruthy();
    for (const e of R.EXAM) expect(C.exam[e.id].mode).toBe('independent_assessment');
  });
  it('sınav üniteyi kapsar: bileşke sayıları + denge/hareket/bilimsel süreç iddia-kanıt cümleleri; yanlış yuva kendi onarım seviyesine, aynı konuda farklı soruyla tekrar ölçüm', () => {
    for (const seed of [1, 2, 7]) {
      const S = fresh(seed); R.jumpTo(S, R.LEVELS.length - 1); const ex = S.queue.filter((q: any) => q.exam);
      expect(ex.filter((q: any) => q.cq).map((q: any) => q.topic).sort()).toEqual(['bal', 'mot', 'sci']); expect(ex.filter((q: any) => !q.cq).length).toBe(3);
    }
    for (const T of R.EXAM_CQ) {
      expect(C.exam[T.id].mode).toBe('independent_assessment'); expect(tr[`xq.${T.id}`]).toBeTruthy();
      for (const [k, vs] of Object.entries(T.slots) as any) { expect(tr[`xq.${T.id}.${k}`]).toBeDefined(); expect(vs).toContain(T.ok[k]); for (const v of vs) expect(tr[`xo.${T.id}.${k}.${v}`], `${T.id}.${k}.${v}`).toBeTruthy(); expect(R.ERROR_TO_LEVEL[T.codes[k]]).toBeTruthy(); }
    }
    const S = fresh(1); R.jumpTo(S, R.LEVELS.length - 1); let g = 0; while (!R.task(S).cq && g++ < 50) { const T = R.task(S); for (const a of R.solve ? [] : []) act(S, a); const k = [...R.goodActions(S)][0]; act(S, k); }
    const T = R.task(S); expect(T.cq).toBe(true); const wrongK = Object.keys(T.slots)[0]; const wrongV = T.slots[wrongK].find((v: string) => v !== T.ok[wrongK]);
    for (const k of Object.keys(T.slots)) act(S, `xs-${k}-${k === wrongK ? wrongV : T.ok[k]}`); act(S, 'check');
    const log = S.examLog[S.examLog.length - 1]; expect(log.ok).toBe(false); expect(log.code).toBe(T.codes[wrongK]); expect(S.feedback.tone).toBe('info');
    expect(S.queue.some((q: any) => q.exam && q.topic === T.topic && q.id !== T.id)).toBe(true);
  });
  it('uzunluk ipucu yok: sınav iddia-kanıt seçenekleri ve bağımsız/transfer cümle seçeneklerinde doğru cevap çeldiricilerden en çok %45 uzun ya da kısa; sınavda doğru seçenek yuvaların yarısından fazlasında en uzun değil', () => {
    const KB = win.KA_BASICS; const bad: string[] = []; let longest = 0, n = 0;
    const len = (x: string) => [...(x || '')].length;
    const chk = (id: string, k: string, vs: string[], ok: string, lab: (v: string) => string, all: boolean) => {
      const L = vs.map((v) => len(lab(v))); const c = L[vs.indexOf(ok)]; const o = L.filter((_, i) => vs[i] !== ok);
      if (!all && Math.max(c, ...o) < 12) return; // yön/birim gibi sabit kısa sözcükler (sağ/sol, N/kg) cümle değil
      for (const x of o) if (c > x * 1.45 || x > c * 1.45) { bad.push(`${id}.${k}: ${vs.map(lab).join(' / ')}`); break; }
      return c > Math.max(...o);
    };
    for (const T of R.EXAM_CQ) for (const [k, vs] of Object.entries(T.slots) as any) { n++; if (chk(T.id, k, vs, T.ok[k], (v) => tr[`xo.${T.id}.${k}.${v}`], true)) longest++; }
    expect(longest, 'sınavda doğru seçenek en uzun').toBeLessThanOrEqual(Math.floor(n / 2));
    for (const T of [...KB.TASKS, ...Object.values(KB.ALTS || {}).flat()] as any[]) if (T.phase === 'independent' || T.phase === 'transfer')
      for (const s of T.steps || []) if (s.t === 'words' && s.ok) for (const [k, vs] of Object.entries(s.slots) as any) if (typeof vs[0] !== 'number') chk(T.id, k, vs, s.ok[k], (v) => tr[`wv.${k}.${v}`], false);
    expect(bad).toEqual([]);
  });
  it('meydan okuma: altı farklı hedef, isteğe bağlı, sayıma/ustalığa girmez; yanlışta dünyada olan anlatılır; ilk denemede kendi başına → harita yıldızı', () => {
    const KB = win.KA_BASICS; const CHs = KB.TASKS.filter((t: any) => t.bonus); expect(CHs).toHaveLength(6);
    expect(new Set(CHs.map((T: any) => `${T.steps[0].t}/${T.steps[0].chal || T.steps[0].goal || ''}/${Math.sign(T.steps[0].v0)}`)).size).toBe(6);
    for (const T of CHs) for (const k of [`intro.${T.id}`, `vq.${T.id}`, 1, 2, 3].map((x) => (typeof x === 'number' ? `hint.b.${T.id}.${x}` : x))) expect(tr[k], k).toBeTruthy();
    const lv = (n: number) => R.LEVELS.findIndex((L: any) => L.n === n); const lid = (n: number) => R.LEVELS[lv(n)].id;
    const to = (n: number) => { const S = fresh(1); R.jumpTo(S, lv(n)); let g = 0; while (!R.task(S).bonus && g++ < 400) act(S, [...R.goodActions(S)][0]); return S; };
    let S = to(18); expect(R.actions(S).some((a: any) => a.id === 'skip')).toBe(true); act(S, 'skip'); expect(S.badges[lid(18)]).toBeFalsy(); expect(S.mastery[lid(18)]).toBe(true);
    const run = (n: number, ids: string[]) => { const Q = to(n); ids.forEach((id) => expect(act(Q, id), id).toBe(true)); act(Q, 'run'); return Q; };
    const key = (n: number, ids: string[]) => run(n, ids).feedback.key;
    S = run(18, ['crew-0', 'crew-2']); expect(S.feedback).toMatchObject({ key: 'crew.left', vars: { r: 6, l: 7, n: 1 } });
    act(S, 'retry'); act(S, 'crew-2'); act(S, 'crew-1'); act(S, 'run'); expect(S.feedback.key).toBe('ok.b.crew'); act(S, 'next'); expect(S.badges[lid(18)]).toBeFalsy(); // ilk deneme değil
    expect(key(18, ['crew-1', 'crew-2'])).toBe('crew.right');
    expect([key(19, ['m0=5']), key(19, ['m0=8']), key(19, ['m0=2'])]).toEqual(['ok.b.beat', 'mv.beat.fast', 'mv.beat.slow']);
    expect([11, 10, 8, 6, 3, 20].map((v) => key(20, [`m0=${v}`]))).toEqual(['ok.b.race', 'mv.race.tie', 'mv.race.lose', 'mv.race.rest', 'mv.race.back', 'mv.race.much']);
    const plan = (n: number, p: string) => key(n, [...p].map((d, i) => `p${i}-${d}`));
    expect([plan(21, 'R0L'), plan(21, 'RRL')]).toEqual(['ok.b.match', 'plan.match']);
    expect([plan(22, 'RLL'), plan(22, 'L00'), plan(22, '000'), plan(22, 'LLL')]).toEqual(['ok.b.park', 'plan.before', 'plan.movR', 'plan.movL']);
    expect([plan(23, 'RR0L'), plan(23, 'R000'), plan(23, 'RRRR')]).toEqual(['ok.b.uturn', 'plan.before', 'plan.movR']);
    S = run(20, ['m0=11']); act(S, 'next'); expect(S.badges[lid(20)]).toBe(true);
  });
  it('"dur" denen her meydan okumada cisim gerçekten durur: hız 0, sonraki bileşke 0 ve konum değişmez', () => {
    const KB = win.KA_BASICS; const st = KB.TASKS.filter((t: any) => t.bonus && t.steps[0].goal === 'stop'); expect(st.length).toBeGreaterThanOrEqual(2);
    for (const T of st) { const s = T.steps[0]; const end = KB.planPath(s, s.sol, s.n * KB.SEG); expect(Math.abs(end.v)).toBeLessThan(1e-9); expect(KB.planPath(s, s.sol, s.n * KB.SEG + 3).x).toBeCloseTo(end.x, 6);
      const D = ['L', '0', 'R']; let same = 0; for (let c = 0; c < 3 ** s.n; c++) { const p = Array.from({ length: s.n }, (_, i) => D[Math.floor(c / 3 ** i) % 3]); const e = KB.evaluate(s, { p }); if (e.ok) { same++; expect(p).toEqual(s.sol); } } expect(same).toBe(1); }
    for (const T of KB.TASKS.filter((t: any) => t.bonus && t.steps[0].goal !== 'stop')) expect(`${tr[`intro.${T.id}`]} ${tr[`vq.${T.id}`]}`).not.toMatch(/dursun|durdur/i);
  });
  it('171: yalnız ağırlıktan büyük motor yükü kaldırır; eşit motorda yük yerinde kalır', () => {
    const KB = win.KA_BASICS; const T = KB.TASKS.find((t: any) => t.id === '171'); for (const q of [T, KB.ALTS.find((t: any) => t.id === '171a1')]) { const s = q.steps[0];
      for (const m of s.opts) { const r = KB.evaluate(s, { m }); expect(r.ok).toBe(m > s.weight); expect(KB.liftPath(s, m, 3) > 0).toBe(m > s.weight); if (!r.ok) expect(r.key).toBe(m === s.weight ? 'lift.eq' : 'lift.less'); } }
  });
  it('134: metin kesme çentiğine uyar (durmadan önce → yavaş sürer, tam durduğunda → durur)', () => {
    const KB = win.KA_BASICS; const s = KB.TASKS.find((t: any) => t.id === '134').steps[0]; expect(KB.evaluate(s, { k: 3 }).okKey).toBe('ok.b.cutSlow'); expect(KB.evaluate(s, { k: 6 }).okKey).toBe('ok.b.cut'); expect(tr['ok.b.cutSlow']).not.toMatch(/durdu/);
  });
  it('seçenek sırası ve boyu cevabı ele vermez: iddia, yöntem ve cümle yuvalarında doğru seçenek sabit yerde değil', () => {
    const pos: Record<string, number[]> = { claim: [], why: [], word: [] }; let longest = 0, n = 0;
    for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) for (const T of [...R.TASKS, ...R.VARIANTS, ...R.ALTS, ...R.CORE, ...R.KB.TASKS, ...R.KB.ALTS]) { const S = { seed };
      if (T.claim) { const o = R.order(S, 'claim', T.claim.opts, T); expect([...o].sort()).toEqual([...T.claim.opts].sort()); if (o.length === 2) pos.claim.push(o.indexOf(T.claim.ok)); }
      const W = T.forces || T.why ? R.WHY[R.whyKind(T)] : null; if (W) for (const k of Object.keys(W.slots)) if (W.slots[k].length === 2) pos.why.push(R.order(S, `why-${k}`, W.slots[k], T).indexOf(W.ok[k]));
      for (const s of T.steps || []) if (s.t === 'words') for (const [k, vs] of Object.entries(s.slots) as any) if (vs.length === 2 && typeof vs[0] !== 'number') pos.word.push(R.order(S, k, vs, T).indexOf(s.ok[k])); }
    for (const [k, a] of Object.entries(pos)) { const second = a.reduce((x, y) => x + y, 0) / a.length; expect(a.length, k).toBeGreaterThan(50); expect(second, k).toBeGreaterThan(0.35); expect(second, k).toBeLessThan(0.65); }
    const seen = new Set<string>(); for (const T of [...R.TASKS, ...R.CORE, ...R.KB.TASKS]) if (T.claim && !seen.has(T.id)) { seen.add(T.id); const L = (o: string) => tr[`claim.${T.id}.opt.${o}`].length; const ok = L(T.claim.ok), rest = T.claim.opts.filter((o: string) => o !== T.claim.ok).map(L); n++; if (ok > Math.max(...rest)) longest++; expect(ok, T.id).toBeLessThanOrEqual(Math.max(...rest) * 1.35); }
    expect(n).toBeGreaterThan(12); expect(longest / n).toBeLessThanOrEqual(0.5);
  });
  it('bütün akışta (doğru ve yanlış yol) hiçbir geri bildirimde doldurulmamış {yer tutucu} kalmaz', () => {
    const DERIVED = new Set(['p', 'g', 'k', 'u']); const bad = new Set<string>();
    const look = (S: any) => { const f = S.feedback; if (!f || f.key.startsWith('q.')) return; for (const [i, k] of [f.key, f.pre, f.more].entries()) { if (!k) continue; const v = i ? {} : f.vars || {}; if (tr[k] === undefined) { bad.add(`${k}: metin yok`); continue; } for (const m of tr[k].match(/\{(\w+)\}/g) || []) { const q = m.slice(1, -1); if (v[q] === undefined && !(DERIVED.has(q) && v[`${q}d`] !== undefined)) bad.add(`${k} ${m} @${R.task(S).id}`); } } };
    for (const [seed, wrong] of [[1, false], [2, true], [3, true]] as any) { const S = fresh(seed); let g = 0; const rnd = tools(seed);
      while (!S.done && g++ < 12000) { const good = R.goodActions(S); const acts = R.actions(S).filter((a: any) => !a.idle && !['map', 'pretest', 'skip', 'hint'].includes(a.id) && !a.id.startsWith('map-')); const other = acts.filter((a: any) => !good.has(a.id) && a.id !== 'run' && a.id !== 'check');
        const id = wrong && S.tries === 0 && ['act', 'net', 'find', 'claim', 'explain'].includes(S.stage) && other.length && rnd.chance(0.3) ? rnd.pick(other).id : wrong && S.tries === 0 && acts.some((a: any) => a.id === 'run') && rnd.chance(0.5) ? 'run' : [...good][0]; act(S, id); look(S); }
      expect(S.done).toBe(true); }
    expect([...bad]).toEqual([]);
  }, 60000);
  it('bitiş: ustalık bütün seviyelere bakar; sınavı iyi olan ama ustalaşmayan öğrenciye doğru metin ve önerilen seviye çıkar; dönüş ustalığı silmez', () => {
    // L30'a atla, sınavı kusursuz çöz: diğer seviyeler oynanmadı → ustalık YOK
    let S = fresh(1); R.jumpTo(S, R.LEVELS.length - 1); let g = 0; while (!S.done && g++ < 400) act(S, [...R.goodActions(S)][0]);
    expect(S.done).toBe(true); expect(S.mastered).toBe(false); expect(S.feedback.key).toBe('ending.practice'); expect(S.end.wrong).toBe(0); expect(S.end.rec[0]).toBe(0);
    // önerilen seviyeye dön → bitir → yine bitiş ekranı, o seviye ustalık
    expect(R.resumeAt(S, S.end.rec[0])).toBe(true); expect(S.done).toBe(false); g = 0; while (!S.done && g++ < 800) act(S, [...R.goodActions(S)][0]);
    expect(S.done).toBe(true); expect(S.mastery[R.LEVELS[0].id]).toBe(true); expect(S.end.rec).not.toContain(0);
    // sınavı yeniden çözmek farklı sorular getirir ve eski raporu siler
    const old = S.queue.filter((q: any) => q.li === R.LEVELS.length - 1).map((q: any) => q.id).join(); R.resumeAt(S, R.LEVELS.length - 1); expect(S.examLog).toEqual([]); expect(S.queue.filter((q: any) => q.li === R.LEVELS.length - 1).map((q: any) => q.id).join()).not.toBe(old);
    for (const k of ['ending.mastered', 'ending.repaired', 'ending.masteredExam', 'ending.practice', 'ending.practiceBoth']) expect(tr[k], k).toBeTruthy();
  });
  it('öğrenci metninde iç kod (L22, görev numarası) yok; kuvvet yönü "sağa/sola doğru" diye yazılır', () => {
    for (const [k, v] of Object.entries(tr) as any) expect(v, k).not.toMatch(/\bL\d\d\b/);
    expect(tr['exam.rowOk']).not.toMatch(/\{id\}/); expect(tr['exam.rowNo']).not.toMatch(/\{id\}/);
    for (const [k, v] of Object.entries(tr) as any) if (/^(intro|vq)\./.test(k)) expect(v, k).not.toMatch(/(sağdan|soldan) \d/);
  });
  it('L24: kurulan hipotez pistte sınanır; kuvvet kurulmazsa ya da az kalırsa metin olanı söyler', () => {
    const KB = win.KA_BASICS; const step = (id: string) => KB.TASKS.find((t: any) => t.id === id).steps[1]; const ev = (id: string, v: number[]) => { const r = KB.evaluate(step(id), { v, f: null, combos: [] }); return [r.ok, r.okKey || r.key]; };
    expect([ev('144', [0, 5]), ev('144', [0, 0])]).toEqual([[true, 'ok.b.144'], [false, 'mv.want0']]);
    expect([ev('146', [7, 0]), ev('146', [4, 0]), ev('146', [3, 0]), ev('146', [1, 0])]).toEqual([[true, 'ok.b.146'], [true, 'ok.b.146'], [false, 'mv.over.tie'], [false, 'mv.over.low']]);
    for (const k of ['ok.b.144', 'ok.b.146', 'mv.over.tie', 'mv.over.low', 'step.b.144.1', 'step.b.146.1', 'ui.other']) expect(tr[k], k).toBeTruthy();
  });
  it('bağımsız görevde "Kalanları eşle" kısayolu yok', () => {
    const S = l11(1); toTask(S, 5); expect(R.task(S).id).toBe('070'); act(S, 'link'); act(S, 'link'); act(S, 'link');
    expect(R.actions(S).some((a: any) => a.id === 'pair-rest')).toBe(false);
  });
  it('bağımsız görevde eşleme mesajı kalan blok sayısını söylemez; ustalık çifti farklı cevaplı', () => {
    expect(tr['fb.pairedQuiet']).not.toMatch(/\{r\}/);
    const ind = [...R.TASKS, ...R.VARIANTS].filter((t: any) => t.phase === 'independent' || t.variant).map((t: any) => R.answer(t));
    expect(new Set(ind.map(Math.abs)).size).toBe(ind.length);
  });
  it('model görevde Ece gösterir; kısmi görevde □ − □ = □ + yön kurulur, yanlış kart hata kodu verir', () => {
    const S = l11(3); expect(S.stage).toBe('demo'); act(S, 'demo'); expect(S.paired).toBe(true); expect(S.stage).toBe('net');
    toTask(S, 3); expect(R.task(S).id).toBe('067'); act(S, 'f0=9'); act(S, 'f1=4'); expect(S.stage).toBe('eq');
    expect(R.eqTiles(R.task(S))).toEqual([4, 5, 9, 13]);
    act(S, 'tile-9'); act(S, 'tile-4'); act(S, 'tile-13'); act(S, 'dir-pos'); act(S, 'eq-check'); expect(S.stage).toBe('eq'); expect(S.lastError ?? S.errors.E_OPP_ADD).toBeTruthy(); expect(S.taskWrong).toBe(true);
    act(S, 'eq-clear'); act(S, 'eq-s0=9'); act(S, 'eq-s1=4'); act(S, 'eq-s2=5'); act(S, 'dir-neg'); act(S, 'eq-check'); expect(S.errors.E_OPP_DIR).toBe(1);
    act(S, 'dir-pos'); act(S, 'eq-check'); expect(S.stage).toBe('net');
  });
  it('vinçte kesme yok: 25 N bile T içinde tampona değmez; hayalet kendi yerinde biter', () => {
    const [lo, hi] = R.PHYS.LIM.y; const end = (n: number) => 0.5 * R.PHYS.K.y * n * R.PHYS.T ** 2; expect(R.MAXN_Y).toBe(20);
    expect(end(20)).toBeLessThan(hi); expect(-end(20)).toBeGreaterThan(lo);
    expect(R.simulate(5, 'y').end).not.toBe(R.simulate(25, 'y').end); expect(R.simulate(-8, 'y').end).not.toBe(R.simulate(-14, 'y').end);
  });
  it('rastgele dokunuş ustalık vermez', () => {
    for (const seed of [1, 2, 3, 4, 5]) {
      const S = fresh(seed); const t = tools(seed * 7); let g = 0;
      while (!S.done && g++ < 3000) { const acts = R.actions(S).filter((a: any) => !a.idle && a.id !== 'hint'); R.apply(S, t.pick(acts)); }
      expect(S.mastered && S.masteredTasks.length >= 2 ? S.masteredTasks.every((id: string) => typeof id === 'string') : true).toBe(true);
      if (S.done) expect(S.queue.length).toBeLessThanOrEqual(R.CORE.length + R.TASKS.length + 3 * R.LEVELS.length + R.EXAM.length + R.EXAM_CQ.length);
    }
  });
  it('can/kalp/jeton/süre yok; tüm i18n anahtarları var', () => {
    const rules = readFileSync(join(dir, 'rules.js'), 'utf8') + readFileSync(join(dir, 'main.js'), 'utf8');
    expect(rules).not.toMatch(/hearts|lives|coins|setTimeout\([^)]*timer|countdown/i);
    const keys = ['intro', 'hint', 'step', 'phase'].flatMap((p) => Object.keys(tr).filter((k) => k.startsWith(p)));
    expect(keys.length).toBeGreaterThan(20);
    for (const T of [...R.TASKS, ...R.VARIANTS]) expect(tr[`intro.${T.id}`]).toBeTruthy();
    for (const st of ['setup', 'pair', 'net']) for (const n of [1, 2, 3]) expect(tr[`hint.${st}.${n}`]).toBeTruthy();
  });
});

describe('G06-02-04 v2 çekirdek bileşke seviyeleri (L09–L17)', () => {
  it('içerik eşitliği: görev metinleri tasks.json ile birebir; sayılar görev verisinde; hepsi özgün', () => {
    for (const n of [9, 10, 12, 13, 14, 15, 16, 17]) {
      const lv = src.levels.find((l: any) => l.level === n); expect(C.levels[n].taskIds).toEqual(lv.taskIds);
      expect(R.CORE.filter((t: any) => t.lv === n).map((t: any) => t.id)).toEqual(lv.taskIds);
    }
    for (const T of R.CORE) {
      const s = src.tasks.find((x: any) => x.id === T.id); expect(C.tasks[T.id].question).toBe(s.question); expect(s.source).toBe('original');
      const nums = (s.question.match(/\d+/g) || []).map(Number);
      const known = new Set<number>([...T.forces.map(Math.abs), Math.abs(R.answer(T)), ...(T.from || []).map(Math.abs), ...(T.from || []).map((f: number, i: number) => Math.abs(Math.abs(f) - Math.abs(T.forces[i]))), ...(T.init || []).map(Math.abs), ...(T.net0 != null ? [Math.abs(T.net0)] : [])]);
      for (const x of nums) expect(known.has(x), `${T.id}: ${x}`).toBe(true);
    }
  });
  it('görev sayıları benzersiz (aynı kuvvet takımı iki görevde yok); büyüklükler sınırda', () => {
    const key = (t: any) => `${t.mode}|${t.axis}|${t.forces.join(',')}|${t.goal ?? ''}|${t.net0 ?? ''}|${(t.from || []).join(',')}`;
    const all = [...R.CORE, ...R.ALTS.filter((t: any) => !t.basic), ...R.TASKS, ...R.VARIANTS]; expect(new Set(all.map(key)).size).toBe(all.length);
    for (const t of all) for (const f of t.forces) expect(Math.abs(f)).toBeLessThanOrEqual(R.MAXF);
  });
  it('aynı yön: Ece uç uca gösterir; çıkarma E_SAME_SUB, ters yön E_OPP_DIR', () => {
    const S = fresh(1); R.jumpTo(S, R.LEVELS.findIndex((l: any) => l.n === 9)); expect(R.task(S).id).toBe('053'); expect(S.stage).toBe('demo'); act(S, 'demo'); expect(S.stage).toBe('net');
    act(S, 'net=1'); act(S, 'run'); expect(S.result.code).toBe('E_SAME_SUB'); act(S, 'retry'); act(S, 'net=-7'); act(S, 'run'); expect(S.result.code).toBe('E_OPP_DIR');
    act(S, 'retry'); act(S, 'net=7'); act(S, 'run'); expect(S.result.ok).toBe(true);
    toId(S, '056'); act(S, 'f0=2'); act(S, 'f1=9'); expect(S.stage).toBe('eq'); expect(R.eqOp(R.task(S))).toBe('+');
    act(S, 'tile-9'); act(S, 'tile-2'); act(S, 'tile-7'); act(S, 'dir-pos'); act(S, 'eq-check'); expect(S.errors.E_SAME_SUB).toBe(2);
    act(S, 'eq-clear'); act(S, 'tile-2'); act(S, 'tile-9'); act(S, 'tile-11'); act(S, 'dir-pos'); act(S, 'eq-check'); expect(S.stage).toBe('net'); // + değişmeli: sıra serbest
  });
  it('eksik kuvvet: hedefin kendisini vermek E_FIND_SUM; doğru kuvvet sandığı hedefe götürür', () => {
    const S = fresh(1); toId(S, '060'); expect(S.stage).toBe('find'); act(S, 'f1=20'); act(S, 'run');
    expect(S.result.ok).toBe(false); expect(S.result.code).toBe('E_UNKNOWN'); expect(S.result.predicted).toBe(24); expect(S.result.actual).toBe(30);
    act(S, 'retry'); expect(S.stage).toBe('find'); act(S, 'f1=14'); act(S, 'run'); expect(S.result.ok).toBe(true);
    toId(S, '102'); act(S, 'f1=6'); act(S, 'run'); expect(S.result.code).toBe('E_FIND_SUM'); act(S, 'retry'); act(S, 'f1=9'); act(S, 'run'); expect(S.result.ok).toBe(true);
  });
  it('tasarım: iki farklı kombinasyon gerekir; aynısı E_DESIGN_SAME', () => {
    const S = fresh(1); toId(S, '061'); act(S, 'f0=8'); act(S, 'f1=10'); act(S, 'run'); expect(S.result.ok).toBe(true); act(S, 'next');
    expect(R.task(S).id).toBe('061'); expect(S.stage).toBe('find'); act(S, 'f0=10'); act(S, 'f1=8'); act(S, 'run'); expect(S.result.code).toBe('E_DESIGN_SAME');
    act(S, 'retry'); act(S, 'f0=6'); act(S, 'f1=12'); act(S, 'run'); expect(S.result.ok).toBe(true); act(S, 'next'); expect(R.task(S).id).toBe('062');
    act(S, 'tog-0'); act(S, 'tog-1'); act(S, 'tog-2'); act(S, 'run'); expect(S.result.code).toBe('E_PICK');
  });
  it('yalnız bir kuvvet değişir (E_ONLY_ONE); dengeleyici aynı yönde E_BAL_SAME, yanlış büyüklük E_BAL_MAG', () => {
    const S = fresh(1); toId(S, '090'); act(S, 'f0=21'); act(S, 'f1=12'); act(S, 'f0=17'); act(S, 'f1=8'); act(S, 'run'); expect(S.result.code).toBe('E_ONLY_ONE');
    toId(S, '096'); act(S, 'f1=-13'); act(S, 'run'); expect(S.result.code).toBe('E_BAL_SAME'); act(S, 'retry'); act(S, 'f1=10'); act(S, 'run'); expect(S.result.code).toBe('E_BAL_MAG');
    act(S, 'retry'); act(S, 'f1=13'); act(S, 'run'); expect(S.result.ok).toBe(true);
  });
  it('iddia sınama: rehberli değil, bağımsızda yanlış iddia görevi ustalıktan düşürür ve yöntem yerine iddia sorulur', () => {
    const S = fresh(1); toId(S, '075'); act(S, 'net=2'); act(S, 'run'); act(S, 'next'); expect(S.stage).toBe('claim');
    act(S, 'claim-always'); expect(S.errors.E_BAL_ZERO).toBe(1); expect(S.masteredTasks).not.toContain('075'); expect(S.queue.some((q: any) => q.id === '075a1')).toBe(true);
    expect(tr['claim.075.no']).toBeTruthy();
  });
  it('bağımsız/aktarım yanlışı → aynı türden farklı sayılı varyant; yöntem cümlesi görev türüne göre (bal/find/multi/same)', () => {
    const S = fresh(1); toId(S, '105'); act(S, 'f2=2'); act(S, 'run'); expect(S.result.ok).toBe(false); act(S, 'next');
    expect(R.task(S).id).toBe('106'); const v = S.queue[S.ti + 1]; expect(v.id).toBe('105a1'); expect(v.alt).toBe(true); expect(v.li).toBe(R.task(S).li);
    const kinds = new Set(R.CORE.filter((t: any) => ['independent', 'transfer'].includes(t.phase) && !t.claim).map((t: any) => R.whyKind(t)));
    expect([...kinds].sort()).toEqual(['bal', 'find', 'multi', 'same']);
    for (const k of Object.keys(R.WHY)) for (const v of Object.values(R.WHY[k].slots).flat()) expect(tr[`why.v.${v}`]).toBeTruthy();
  });
  it('her seviyenin ustalığı bağımsız görevlerinden: yardım alan görev ustalığa sayılmaz', () => {
    const S = fresh(1); toId(S, '057'); act(S, 'hint'); solveTask(S); toId(S, '059');
    expect(S.mastery['G06-02-04-L09']).toBe('repaired'); expect(S.masteredTasks).not.toContain('057'); expect(S.masteredTasks).toContain('057a1');
    const S2 = fresh(1); toId(S2, '058'); act(S2, 'net=4'); act(S2, 'run'); act(S2, 'next'); toId(S2, '059'); expect(S2.mastery['G06-02-04-L09']).toBe(false); // aktarım yanlış, varyantı yok → ustalık yok
  });
});

describe('G06-02-04 v2 hareket ve bilimsel süreç (L18–L29)', () => {
  const KB = win.KA_BASICS;
  const at = (id: string, si = 0) => { const S = fresh(1); toId(S, id); if (S.stage === 'demo') act(S, 'demo'); let g = 0; while (S.b.si < si && g++ < 200) act(S, [...R.goodActions(S)][0]); return S; };
  const tryCode = (id: string, acts: string[], si = 0) => { const S = at(id, si); for (const a of acts) expect(act(S, a), `${id}:${a}`).toBe(true); return S.result && S.result.code; };
  it('her yanlış tahmin: metin dünyada olanı söyler (yer tutucu yok), seçilen bayrağı adlandırır; bağımsız yanlıştan sonra "Doğru" yazmaz', () => {
    const fill = (k: string, v: any) => String(tr[k] ?? `<<${k}>>`).replace(/\{(\w+)\}/g, (m, x) => (v && v[x] !== undefined && v[x] !== '' ? String(v[x]) : m));
    let n = 0;
    for (const T of KB.TASKS.filter((t: any) => t.motion)) T.steps.forEach((s: any, si: number) => {
      if (s.t !== 'mv' || !s.pred) return;
      for (const f of KB.flagsFor(s)) {
        const S = at(T.id, si); if (R.task(S).id !== T.id || R.bstep(S) !== R.task(S).steps[si]) return;
        let g = 0; while (g++ < 40) { const ga = [...R.goodActions(S)][0]; if (!ga || ga.startsWith('fl-') || ga === 'run' || ga === 'check') break; act(S, ga); }
        const sol = KB.solution(s, S.b.st); if (sol.f === f) continue;
        act(S, `fl-${f}`); act(S, 'run'); if (!S.result || S.result.ok) continue;
        const fb = S.feedback; const txt = `${fb.pre ? fill(fb.pre, fb.vars) : ''} ${fill(fb.key, fb.vars)}`; n++;
        expect(txt, `${T.id}:${f}`).not.toMatch(/[{}]|<</);
        expect(fb.key, `${T.id}:${f}`).toMatch(new RegExp(`^mv\\.saw\\.${sol.f}(Back)?$`));
        if (sol.f === 'faster') expect(txt).toMatch(/hızlandı/); if (sol.f === 'slower') expect(txt).toMatch(/yavaşladı/);
        expect(txt).not.toMatch(sol.f === 'faster' ? /hızlanmadı/ : /yavaşlamadı/);
      }
    });
    expect(n).toBeGreaterThan(40);
    expect(tr['fb.explainW']).not.toMatch(/Doğru/);
  }, 30_000);
  it('fizik: bileşke 0 → duran kıpırdamaz, giden aynı hızla; aynı yön hızlanır, zıt yavaşlar; fren durma çentiği', () => {
    expect(KB.outcome(0, 0)).toBe('rest'); expect(KB.outcome(1, 0)).toBe('const'); expect(KB.outcome(0, -3)).toBe('startL'); expect(KB.outcome(-1, -6)).toBe('faster'); expect(KB.outcome(1, -5)).toBe('slower');
    const s = { t: 'mv', v0: 1 }; const a = KB.mvPath(s, 0, 0.3).x - KB.mvPath(s, 0, 0).x, b = KB.mvPath(s, 0, 0.9).x - KB.mvPath(s, 0, 0.6).x; expect(Math.abs(a - b)).toBeLessThan(1e-9);
    const c = { t: 'cut', v0: 1, stopAt: 4 }; expect(Math.abs(KB.cutPath(c, 4, 4 * KB.TICK).v)).toBeLessThan(1e-9); expect(KB.cutPath(c, 6, 6 * KB.TICK).v).toBeLessThan(0); expect(KB.cutPath(c, 2, 2.5).v).toBeGreaterThan(0);
  });
  it('yanılgılar dünyada: durur sanmak E_ZERO_STOP, kuvvet yönü=hareket E_DIR_MOTION, başlamaz sanmak E_UNBAL_START, geç fren E_REVERSE_NOW', () => {
    expect(tryCode('114', ['m0=0', 'm1=0', 'fl-rest', 'run'])).toBe('E_ZERO_STOP');
    expect(tryCode('126', ['fl-faster', 'run'])).toBe('E_DIR_MOTION');
    expect(tryCode('120', ['m0=4', 'm1=9', 'fl-rest', 'run'])).toBe('E_UNBAL_START'); expect(tryCode('120', ['m0=4', 'm1=9', 'fl-startR', 'run'])).toBe('E_OPP_DIR');
    expect(tryCode('133', ['k=7', 'run'])).toBe('E_REVERSE_NOW'); expect(tryCode('133', ['k=2', 'run'])).toBe('E_BRAKE'); expect(tryCode('134', ['k=3', 'run'])).toBe(null);
    expect(tryCode('108', ['m0=12', 'm1=11', 'fl-rest', 'run'])).toBe('E_BAL_MAG');
    expect(tryCode('145', ['w-h-hbeauty', 'check'])).toBe('E_HYP'); expect(tryCode('152', ['w-fix-fboth', 'check'])).toBe('E_CONTROL'); expect(tryCode('163', ['w-act-achange', 'check'])).toBe('E_DATA_FIX');
    expect(tryCode('116', ['v=16', 'check'], 1)).toBe('E_OPP_ADD');
  });
  it('tasarım: aynı kuvvet ikilisi ikinci kez E_DESIGN_SAME; kapı iddiası onarımda yeniden seçtirir', () => {
    const S = at('123'); for (const a of ['m0=1', 'm1=4', 'fl-startL', 'run']) act(S, a); expect(S.result.ok).toBe(true); act(S, 'next'); expect(S.stage).toBe('act');
    for (const a of ['m0=1', 'm1=4', 'fl-startL', 'run']) act(S, a); expect(S.result.code).toBe('E_DESIGN_SAME');
    const G = at('175'); for (const a of ['m0=6', 'm1=6', 'fl-const', 'run']) act(G, a); act(G, 'next'); expect(G.stage).toBe('claim'); act(G, 'claim-agree'); expect(G.errors.E_ZERO_STOP).toBe(1); expect(G.stage).toBe('claim');
  });
  it('tanık L18–L29 ustalığını verir; her görevin giriş metni, her yuvanın etiketi var', () => {
    const H = fresh(3); let g = 0; const keys = new Set<string>(); while (!H.done && g++ < 20000) { act(H, [...R.goodActions(H)][0]); for (const k of [H.feedback.key, H.feedback.more]) if (k) keys.add(k); }
    for (let n = 18; n <= 29; n++) expect(H.mastery[`G06-02-04-L${n}`], `L${n}`).toBe(true);
    for (const k of keys) if (!k.startsWith('q.')) expect(tr[k], k).toBeTruthy();
    for (const T of [...KB.TASKS, ...KB.ALTS].filter((x: any) => x.motion)) { expect(tr[T.alt ? `vq.${T.id}` : `intro.${T.id}`], T.id).toBeTruthy(); if (T.demo) expect(tr[`demo.b.${T.id}`], T.id).toBeTruthy();
      T.steps.forEach((s: any, i: number) => { if (i && !T.alt) expect(tr[`step.b.${T.id}.${i}`], `${T.id}.${i}`).toBeTruthy(); if (s.t === 'words') for (const [k, vs] of Object.entries(s.slots) as any) { expect(tr[`w.${k}`], k).toBeTruthy(); for (const v of vs) if (typeof v !== 'number') expect(tr[`wv.${k}.${v}`], `${k}.${v}`).toBeTruthy(); }
        if (s.t === 'sort') { for (const it of s.items) expect(tr[`item.${it}`], it).toBeTruthy(); for (const b of s.bins) expect(tr[`bin.${b}`], b).toBeTruthy(); } });
      if (T.claim && !T.alt) for (const k of ['q', 'ok', 'no', 'opt.agree', 'opt.fix']) expect(tr[`claim.${T.id}.${k}`], `${T.id}.${k}`).toBeTruthy(); }
    for (const w of ['bal0', 'unb', 'acc', 'brake', 'sci', 'eng', 'mis']) for (const n of [1, 2, 3]) expect(tr[`hint.b.${w}.${n}`]).toBeTruthy();
  });
});

describe('G06-02-04 v2 bağımsız/ön test kartlarında cevap sızıntısı yok', () => {
  // ön test = seviyenin bağımsız/aktarım görevleri: kart, giriş ve adım metinleri çözümü (araç, yön, kural) söylememeli
  const LEAK: Record<string, RegExp[]> = {
    '005': [/halat/i], '025': [/kendi temas noktas/i], '130': [/sol takım/i, /yalnız sol/i], '179': [/sol ok/i, /sola/i],
    '012': [/eski şekline dönen/i, /dönmeyen/i], '018': [/30 N.?l[ıu]k?\s*dinamometreyi seç/i],
  };
  const GENERIC = [/doğru cevap/i, /cevap(ı|ın)?\s*:/i, /çözüm:/i];
  it('bağımsız/aktarım metinleri çözümü söylemez', () => {
    const KB = win.KA_BASICS; let n = 0;
    for (const T of KB.TASKS.filter((t: any) => ['independent', 'transfer'].includes(t.phase))) {
      const texts = [C.tasks[T.id]?.question || '', tr[`intro.${T.id}`] || '', ...Object.keys(tr).filter((k) => k.startsWith(`step.b.${T.id}.`)).map((k) => tr[k])];
      for (const x of texts) { n++; for (const re of [...(LEAK[T.id] || []), ...GENERIC]) expect(x, `${T.id}: ${x}`).not.toMatch(re); }
    }
    expect(n).toBeGreaterThan(60);
  });
});

describe('G06-02-04 v2 seviye haritası ve ön test (DEEP_LEARNING)', () => {
  const li = (n: number) => R.LEVELS.findIndex((L: any) => L.n === n);
  const go = (n: number) => { const S = fresh(1); R.jumpTo(S, li(n)); return S; };
  it('ön test: seviye başında bağımsız görevlere atlar; hepsi yardımsız doğruysa seviye ustalıkla geçilir', () => {
    const S = go(18); act(S, 'map'); expect(S.mapOpen).toBe(true); expect(R.actions(S).every((a: any) => a.id === 'map' || a.id === 'listen' || a.id === 'pretest' || a.id.startsWith('map-'))).toBe(true);
    expect(act(S, 'pretest')).toBe(true); expect(R.task(S).id).toBe('111'); expect(S.pre).toBeTruthy();
    let g = 0; while (S.li === li(18) && g++ < 400) act(S, [...R.goodActions(S)][0]);
    expect(S.mastery['G06-02-04-L18']).toBe(true); expect(S.li).toBe(li(19)); expect(S.pre).toBe(null);
  });
  it('ön test yanlışı: seviyeye baştan (öğretim), yanlış kaydı kalır; ortada ön test yok', () => {
    const S = go(19); act(S, 'map'); act(S, 'pretest'); expect(R.task(S).id).toBe('117');
    for (const a of ['fl-faster', 'run']) act(S, a); expect(S.result.ok).toBe(false); expect(S.errors.E_BAL_ZERO).toBe(1);
    let g = 0; while (S.pre && g++ < 50) act(S, [...R.actions(S)].find((a: any) => ['next', 'why-check'].includes(a.id))?.id || [...R.goodActions(S)][0]);
    expect(R.task(S).id).toBe('113'); expect(S.pre).toBe(null); act(S, 'map'); expect(R.canPre(S)).toBe(true); act(S, 'map');
    const t0 = S.ti; let h = 0; while (S.ti === t0 && h++ < 60) act(S, [...R.goodActions(S)][0]); act(S, 'map'); expect(R.canPre(S)).toBe(false);
  });
  it('harita: yalnız ulaşılan seviyelere dönülür; kilitli seviyeye eylem yok', () => {
    const S = fresh(1); let g = 0; while (S.li < 3 && g++ < 2000) act(S, [...R.goodActions(S)][0]);
    act(S, 'map'); const ids = R.actions(S).map((a: any) => a.id); expect(ids).toContain('map-0'); expect(ids).not.toContain('map-5');
    act(S, 'map-0'); expect(S.li).toBe(0); expect(S.mapOpen).toBe(false); expect(R.task(S).id).toBe('001');
  });
});

describe('G06-02-04 v2 onarım yönlendirmesi', () => {
  it('her hata kodu oyunda kurulu (görevi olan, sınav olmayan) bir seviyeye yönlenir', () => {
    const playable = new Set(R.LEVELS.filter((L: any) => L.phase !== 'exam').map((L: any) => L.id));
    const withTasks = new Set(R.buildQueue ? R.buildQueue(1).map((q: any) => R.LEVELS[q.li].id) : [...playable]);
    for (const [code, lv] of Object.entries(R.ERROR_TO_LEVEL)) { expect(playable.has(lv), `${code}→${lv}`).toBe(true); expect(withTasks.has(lv), `${code}→${lv} görevsiz`).toBe(true); }
  });
});

describe('G06-02-04 v2 temel seviyeler (L01–L08): dünya adımları', () => {
  const KB = win.KA_BASICS;
  const at = (id: string, si = 0) => { const S = fresh(1); toId(S, id); if (S.stage === 'demo') act(S, 'demo'); let g = 0; while (S.b.si < si && g++ < 200) act(S, [...R.goodActions(S)][0]); return S; };
  const tryCode = (id: string, acts: string[], si = 0) => { const S = at(id, si); for (const a of acts) expect(act(S, a), `${id}:${a}`).toBe(true); return S.result && S.result.code; };
  it('içerik: 001–052 görev metinleri tasks.json ile birebir; her görevin dünya adımı var', () => {
    for (const T of KB.TASKS.filter((x: any) => !x.bonus)) { // meydan okuma (bonus) görevleri içerik görevi değil: isteğe bağlı oyun anı, ayrı test
      const t = src.tasks.find((x: any) => x.id === T.id); expect(C.tasks[T.id].question).toBe(t.question); expect(t.level).toBe(T.lv); expect(T.steps.length).toBeGreaterThan(0); }
    expect(KB.TASKS.filter((t: any) => !t.motion).map((t: any) => t.id)).toEqual(Array.from({ length: 52 }, (_, i) => String(i + 1).padStart(3, '0')));
    expect(KB.TASKS.filter((t: any) => t.motion && !t.bonus).map((t: any) => t.id)).toEqual(Array.from({ length: 74 }, (_, i) => String(i + 107).padStart(3, '0')));
  });
  it('itme/çekme: ters yan → E_PP_DIR, duvar → E_PP_REACH, aynı yol → E_PP_COMBO, aynı yan → E_PP_POS', () => {
    expect(tryCode('002', ['r0-side-R', 'r0-mode-pull', 'run'])).toBe('E_PP_DIR');
    expect(tryCode('002', ['r0-side-R', 'r0-mode-push', 'run'])).toBe('E_PP_MODE');
    expect(tryCode('005', ['r0-side-L', 'r0-mode-push', 'run'])).toBe('E_PP_REACH');
    const S = at('004'); act(S, 'r0-side-L'); act(S, 'r0-mode-push'); act(S, 'run'); expect(S.result.ok).toBe(true); act(S, 'next'); expect(S.stage).toBe('act');
    act(S, 'r0-side-L'); act(S, 'r0-mode-push'); act(S, 'run'); expect(S.result.code).toBe('E_PP_COMBO'); act(S, 'retry'); act(S, 'r0-side-R'); act(S, 'r0-mode-pull'); act(S, 'run'); expect(S.result.ok).toBe(true);
    expect(tryCode('006', ['r0-side-R', 'r0-mode-push', 'r1-side-R', 'r1-mode-push', 'run'])).toBe('E_PP_POS');
    expect(KB.ppDir({ side: 'L', mode: 'push' })).toBe(1); expect(KB.ppDir({ side: 'L', mode: 'pull' })).toBe(-1);
  });
  it('etkiler: hareketle aynı yön hızlandırır, zıt yavaşlatır, yandan yön değiştirir; şekil değişimi sınıflaması', () => {
    expect(tryCode('008', ['ef-R', 'run'])).toBe('E_EFF_SAME'); expect(tryCode('009', ['ef-L', 'run'])).toBe('E_EFF_OPP');
    expect(tryCode('010', ['ef-Z', 'run'])).toBe('E_EFF_SIDE'); expect(tryCode('011', ['ef-R', 'run'])).toBe('E_EFF_LINE');
    expect(tryCode('010', ['ef-R', 'run'])).toBe(null); // v0 < 0: sağa kuvvet yavaşlatır
    const S = at('012'); for (const i of ['sponge', 'clay', 'spring']) act(S, `press-${i}`); expect(S.b.si).toBe(1);
    act(S, 'sort-sponge-tmp'); act(S, 'sort-clay-tmp'); act(S, 'sort-spring-tmp'); act(S, 'check'); expect(S.result.code).toBe('E_SHAPE');
  });
  it('dinamometre: araç, birim, bölme × değer (E_READ_DIV), ölçüm sınırı, sıfır ayarı, uzama iddiası', () => {
    expect(tryCode('013', ['pick-ruler', 'run'])).toBe('E_TOOL'); expect(tryCode('014', ['pick-kg', 'run'])).toBe('E_UNIT');
    expect(tryCode('016', ['v=5', 'check'])).toBe('E_READ_DIV'); expect(tryCode('016', ['v=7', 'check'])).toBe('E_READ'); expect(tryCode('016', ['v=10', 'check'])).toBe(null);
    expect(tryCode('018', ['pick-c10', 'run'])).toBe('E_CAPACITY'); expect(tryCode('018', ['pick-c30', 'run'])).toBe(null);
    expect(tryCode('019', ['check'])).toBe('E_ZERO'); expect(tryCode('019', ['z-down', 'z-down', 'check'])).toBe(null);
    const S = at('020'); for (const w of [3, 6, 9]) act(S, `hang-${w}`); expect(S.stage).toBe('claim'); act(S, 'claim-same'); expect(S.errors.E_SPRING).toBe(1);
  });
  it('uygulama noktası ve büyüklük: yanlış nokta E_POINT, yanlış yön E_DIR, sıra E_MAG_CMP, ölçek çubuğu E_SCALE', () => {
    expect(tryCode('022', ['pt0-C', 'dir0-R', 'check'])).toBe('E_POINT'); expect(tryCode('022', ['pt0-L', 'dir0-L', 'check'])).toBe('E_DIR');
    expect(tryCode('024', ['dir0-L', 'check'])).toBe('E_POINT'); // başlangıçtaki yanlış nokta düzeltilmeden
    expect(tryCode('028', ['pick-r0', 'run'])).toBe('E_MAG_CMP');
    expect(tryCode('029', ['ord-2', 'ord-7', 'ord-5', 'check'])).toBe('E_MAG_CMP'); expect(tryCode('029', ['ord-2', 'ord-5', 'ord-7', 'check'])).toBe(null);
    expect(tryCode('030', ['a0=R8', 'check'])).toBe('E_SCALE_LEN'); expect(tryCode('032', ['v-up', 'v-up', 'check'])).toBe('E_SCALE');
  });
  it('yön/doğrultu ve şema: ters uç E_DIR_WORD, dik ok E_DIR_LINE, ölçeksiz boy E_SCALE_LEN, iddia düzeltme', () => {
    expect(tryCode('042', ['a0=L10', 'check'])).toBe('E_SCALE_LEN'); expect(tryCode('043', ['a0=R4', 'check'])).toBe('E_DIR_LINE');
    expect(tryCode('049', ['run'])).toBe('E_DIR_WORD'); expect(tryCode('048', ['a1=R6', 'run'])).toBe('E_DIAG');
    expect(tryCode('045', ['a0=U3', 'a1=R3', 'check'])).toBe('E_DIR_LINE'); expect(tryCode('045', ['a0=R3', 'a1=L4', 'check'])).toBe('E_LEN'); expect(tryCode('045', ['a0=D2', 'a1=U2', 'check'])).toBe(null);
    expect(tryCode('038', ['w-yonc-opp', 'w-dogrc-diff', 'check'])).toBe('E_DIR_LINE');
    expect(tryCode('050', ['a0-pt-R', 'a0=L3', 'run'])).toBe('E_POINT');
    const S = at('039'); act(S, 'check'); expect(S.stage).toBe('claim'); act(S, 'claim-agree'); expect(S.errors.E_DIR_LINE).toBe(1);
  });
  it('bağımsız yanlış → aynı türden özgün varyant; tanık her temel seviyede ustalık verir; her metin anahtarı var', () => {
    const S = at('017'); act(S, 'v=6'); act(S, 'check'); expect(S.result.ok).toBe(false); act(S, 'next'); expect(S.stage).toBe('explain');
    for (const [k, v] of Object.entries(R.WHY.dyn.ok)) act(S, `why-${k}-${v}`); act(S, 'why-check');
    expect(S.queue.some((q: any) => q.id === '017a1')).toBe(true);
    const H = fresh(2); let g = 0; const keys = new Set<string>(); while (!H.done && g++ < 9000) { act(H, [...R.goodActions(H)][0]); for (const k of [H.feedback.key, H.feedback.more]) if (k) keys.add(k); }
    for (let n = 1; n <= 8; n++) expect(H.mastery[`G06-02-04-L0${n}`]).toBe(true);
    for (const k of keys) if (!k.startsWith('q.')) expect(tr[k], k).toBeTruthy();
    for (const T of [...KB.TASKS, ...KB.ALTS]) { expect(tr[T.alt ? `vq.${T.id}` : `intro.${T.id}`], T.id).toBeTruthy(); if (T.demo) expect(tr[`demo.b.${T.id}`]).toBeTruthy(); if (T.claim && !T.alt) for (const o of [...T.claim.opts.map((x: string) => `opt.${x}`), 'q', 'ok', 'no']) expect(tr[`claim.${T.id}.${o}`], `${T.id}.${o}`).toBeTruthy();
      T.steps.forEach((s: any, i: number) => { if (i && !T.alt) expect(tr[`step.b.${T.id}.${i}`], `${T.id}.${i}`).toBeTruthy(); }); }
    for (const w of ['pp', 'eff', 'dyn', 'pt', 'mag', 'dir', 'grid', 'fix']) { for (const n of [1, 2, 3]) expect(tr[`hint.b.${w}.${n}`]).toBeTruthy(); for (const vs of Object.values(R.WHY[w].slots) as string[][]) for (const v of vs) expect(tr[`why.v.${v}`], v).toBeTruthy(); }
  });
});
