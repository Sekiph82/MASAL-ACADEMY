// scripts/precheck-game.mjs kural denetimlerini (1–4, 11) iki küçük kurgusal oyunla sınar:
// biri incelemelerde görülen kusurları taşır (kilitli bağımlı alan, 8/8≠1/1, ✓ hatadan bağımsız, aynı yeniden ölçüm,
// sınavda ipucu), diğeri düzeltilmiş hâlidir. Upstream kernel (ga-kernel.js) salt okunur kullanılır.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
// @ts-expect-error — düz JS modülü
import { logicSuite } from '../../scripts/precheck/inpage.mjs';

const root = join(__dirname, '..', '..');
type S = Record<string, any>;

function makeRules(defective: boolean) {
  const LEVELS = [
    { id: 'X-L01', phase: 'guided' },
    { id: 'X-L02', phase: 'independent' },
    { id: 'X-L03', phase: 'exam' },
  ];
  const FIELDS = ['n', 'rnum', 'rden'];
  const level = (S: S) => LEVELS[S.li];
  const task = (S: S) => S.tasks[S.ti];
  const step = () => ({ kind: 'field' });
  const emit = (S: S, ev: any) => S.events.push(ev);
  const want = (S: S, f: string) => { const k = task(S).k; return f === 'n' ? k : f === 'rnum' && defective ? 2 * Number(S.values.n) : 2 * k; };
  function resetTask(S: S) { S.values = {}; S.ok = {}; S.focus = null; S.taskWrong = false; }
  function startLevel(S: S, li: number) {
    S.li = li; S.ti = 0; const id = LEVELS[li].id;
    S.round[id] = (S.round[id] || 0) + 1;
    const tag = defective ? '' : `-s${S.seed % 5}-r${S.round[id]}`;
    S.tasks = [1, 2].map((t) => ({ id: `${id}${tag}-T${t}`, k: 2 + t }));
    S.run = { total: 0, correct: 0, independent: 0 };
    resetTask(S);
    emit(S, { type: 'level_started', payload: { levelId: id, phase: LEVELS[li].phase } });
  }
  function attempt(S: S, f: string, correct: boolean, v: string) {
    if (!correct) S.taskWrong = true;
    emit(S, { type: 'attempt', payload: { levelId: level(S).id, taskId: task(S).id, stepId: f, correct, errorCode: correct ? null : 'E_X', hintLevel: 0, response: v } });
  }
  function accept(S: S, f: string, v: number) {
    if (f === 'n') return v === task(S).k;
    if (f === 'rden') return defective ? v === 2 * task(S).k : v > 0;
    if (defective) return v === 2 * Number(S.values.n); // bağımlı: yanlış n'ye göre de kabul eder
    return v > 0 && v === Number(S.values.rden); // eşdeğer: rnum/rden = 1 bütün
  }
  function finishTask(S: S) {
    S.run.total++; if (!S.taskWrong) { S.run.correct++; S.run.independent++; }
    emit(S, { type: 'served', payload: null });
    if (S.ti + 1 < S.tasks.length) { S.ti++; resetTask(S); return; }
    const lv = level(S); const clean = S.run.independent === S.run.total;
    S.completed[lv.id] = defective ? true : { mastered: clean };
    emit(S, { type: 'level_completed', payload: { levelId: lv.id, phase: lv.phase, tasksTotal: S.run.total, tasksCorrect: S.run.correct, tasksIndependentCorrect: S.run.independent } });
    if (S.li + 1 < LEVELS.length) { S.unlocked = Math.max(S.unlocked, S.li + 1); startLevel(S, S.li + 1); } else S.done = true;
  }
  function goodActions(S: S) {
    const good = new Set<string>(); if (S.done) return good;
    const ready = (f: string) => String(S.values[f] ?? '') === String(want(S, f));
    const open = FIELDS.filter((f) => !S.ok[f]);
    if (S.focus && open.includes(S.focus) && !ready(S.focus)) {
      const v = String(S.values[S.focus] ?? ''); const w = String(want(S, S.focus));
      good.add(w.startsWith(v) ? `key-${w[v.length]}` : 'key-del');
      return good;
    }
    const next = open.find((f) => !ready(f));
    good.add(next ? `focus-${next}` : 'check');
    return good;
  }
  const R: any = {
    LEVELS,
    init(seed: number) { const S: S = { seed, li: 0, unlocked: 0, completed: {}, round: {}, events: [], done: false }; startLevel(S, 0); return S; },
    actions(S: S) {
      const acts: any[] = [];
      for (const f of FIELDS) if (!S.ok[f] && S.focus !== f) acts.push({ id: `focus-${f}`, type: 'focus' });
      if (S.focus) { for (let d = 0; d <= 9; d++) acts.push({ id: `key-${d}`, type: 'key' }); acts.push({ id: 'key-del', type: 'key' }); }
      acts.push({ id: 'check', type: 'check' });
      if (defective || level(S).phase !== 'exam') acts.push({ id: 'hint', type: 'hint' });
      acts.push({ id: 'listen', idle: true });
      return acts;
    },
    apply(S: S, a: { id: string }) {
      const id = a.id;
      if (id.startsWith('focus-')) { S.focus = id.slice(6); return; }
      if (id.startsWith('key-')) { const c = String(S.values[S.focus] ?? ''); S.values[S.focus] = id === 'key-del' ? c.slice(0, -1) : (c + id.slice(4)).slice(0, 3); return; }
      if (id !== 'check') return;
      let wrong = false;
      for (const f of FIELDS) {
        if (S.ok[f]) continue;
        const v = Number(S.values[f]); if (!Number.isFinite(v) || S.values[f] === undefined) { wrong = true; break; }
        const ok = accept(S, f, v); attempt(S, f, ok, String(S.values[f]));
        if (ok) S.ok[f] = true; else { wrong = true; S.focus = f; if (!defective) break; }
      }
      if (!wrong && FIELDS.every((f) => S.ok[f])) finishTask(S);
    },
    status: (S: S) => (S.done ? 'won' : 'playing'),
    phase: (S: S) => level(S).id,
    progress: () => 0,
    tags(S: S, a: { id: string; type?: string }) { const k = a.type || a.id.split('-')[0]; return ['focus', 'key', 'check'].includes(k) ? [`K1:${goodActions(S).has(a.id) ? 'follow' : 'violate'}`] : []; },
    goodActions,
    jumpTo(S: S, li: number) { if (li > S.unlocked) return false; S.done = false; startLevel(S, li); return true; },
    level, task, step,
  };
  return R;
}

const run = (defective: boolean) => { (window as any).GAME_RULES = makeRules(defective); return logicSuite({ seed: 1 }); };

describe('precheck logicSuite', () => {
  beforeAll(() => {
    // upstream kernel IIFE'si window.GAKernel tanımlar
    window.eval(readFileSync(join(root, 'games', 'grade-06', 'G06-01-07', 'game', 'ga-kernel.js'), 'utf8'));
  });

  it('kusurlu oyunda incelemelerdeki ret nedenlerini yakalar', () => {
    const L = run(true);
    expect(L.error).toBeUndefined();
    expect(L.finished).toBe('won');
    // 1: hatalı çözüm hatasız çözümle aynı işaretleniyor
    const m = L.mastery.find((x: any) => x.level === 'X-L02');
    expect(m.injected).toBeTruthy();
    expect(m.lvErr).toBe(m.lvClean);
    // 2: onarım sonrası aynı görevler
    expect(L.remeasure.find((x: any) => x.level === 'X-L02').sameAgain).toBe(true);
    // 3: n yanlışken ona bağlı rnum kabul edilip kilitlendi
    expect(L.locked.some((x: any) => x.wrongField === 'n' && x.lockedField === 'rnum')).toBe(true);
    // 4: 2k/2k kabul, 1/1 reddedildi
    expect(L.equiv.some((x: any) => x.whole && x.reduced === '1/1' && !x.accepted)).toBe(true);
    // 11: sınavda ipucu eylemi yasal
    expect(L.exam[0].hintLegal).toContain('hint');
  });

  it('düzeltilmiş oyunda aynı denetimler geçer', () => {
    const L = run(false);
    expect(L.finished).toBe('won');
    const m = L.mastery.find((x: any) => x.level === 'X-L02');
    expect(m.lvErr).not.toBe(m.lvClean);
    const rm = L.remeasure.find((x: any) => x.level === 'X-L02');
    expect(rm.sameAgain).toBe(false);
    expect(rm.seedVaries).toBe(true);
    expect(L.locked).toEqual([]);
    expect(L.lockedProbe.probes).toBeGreaterThan(0);
    expect(L.equiv.length).toBeGreaterThan(0);
    expect(L.equiv.every((x: any) => x.accepted)).toBe(true);
    expect(L.exam[0].hintLegal).toEqual([]);
  });
});
