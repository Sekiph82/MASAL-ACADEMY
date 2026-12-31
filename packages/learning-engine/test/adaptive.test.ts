import { describe, expect, it } from 'vitest';
import {
  buildGraph, learnerState, placement, plan, toEvidence, validateSkills, REPAIR_AFTER,
  type Attempt, type SkillDef, type TaskRef,
} from '../src';

const DAY = 86_400_000, T0 = Date.parse('2027-01-04T09:00:00Z');
const sk = (id: string, pre: string[] = [], o: Partial<SkillDef> = {}): SkillDef =>
  ({ skillId: id, outcomeId: `O-${id}`, subject: 'MAT', title: id, prerequisites: pre, micro: false, verified: true, ...o });
const SKILLS = [sk('A'), sk('B', ['A']), sk('C', ['B']), sk('D', ['C']), sk('F', [], { subject: 'FEN' })];
const task = (skillId: string, phase: string, n: number, gameId = 'G1'): TaskRef =>
  ({ gameId, levelId: `L-${skillId}-${phase}`, skillId, familyId: `${skillId}-${phase}-${n}`, phase, available: true });
const TASKS = SKILLS.flatMap((s) => ['guided', 'independent'].flatMap((p) => [1, 2].map((n) => task(s.skillId, p, n))));
const G = buildGraph(SKILLS, TASKS);

let n = 0;
const at = (skill: string, o: Partial<Attempt> & { day?: number } = {}): Attempt => {
  n++;
  const { day = 0, ...r } = o;
  return {
    attemptId: `a${String(n).padStart(4, '0')}`, learnerId: 'L', questionId: `q${n}:s`, familyId: `lv:s`, outcomeIds: [`O-${skill}`], correct: true,
    errorCodes: [], helpLevel: 0, durationMs: 0, novel: true, phase: 'independent', context: 'game', testVersion: null,
    at: new Date(T0 + day * DAY + n * 1000).toISOString(), gameId: 'G1', levelId: 'lv', stepId: 's', taskInstanceId: `t${n}`, variantFamilyId: `f${n}`, skillIds: [skill], ...r,
  };
};
const state = (l: Attempt[]) => { const ev = toEvidence(l, 'L'); return { ev, st: learnerState(ev, G, 'L') }; };
const next = (l: Attempt[], day = 0, o = {}) => { const { ev, st } = state(l); return plan(st, G, ev, { now: T0 + day * DAY + 1e7, limit: 9, ...o }); };

describe('beceri haritası', () => {
  it('döngüyü, kayıp önkoşulu, başka dersi ve bilinmeyen çıktıyı yakalar', () => {
    expect(validateSkills(SKILLS, TASKS)).toEqual([]);
    expect(validateSkills([sk('X', ['Y']), sk('Y', ['X'])], []).join()).toContain('döngüsü');
    expect(validateSkills([sk('X', ['yok'])], []).join()).toContain('bilinmeyen önkoşul');
    expect(validateSkills([sk('X'), sk('Y', ['X'], { subject: 'FEN' })], []).join()).toContain('başka dersin');
    expect(validateSkills([sk('X')], [], new Set(['O-Z'])).join()).toContain('bilinmeyen çıktı');
    expect(validateSkills([sk('X')], [task('Z', 'guided', 1)]).join()).toContain('bilinmeyen beceri');
  });
});

describe('kanıt', () => {
  it('aynı görevin çok adımı ve çok dokunuşu tek kanıttır', () => {
    const l = [1, 2, 3, 4].map((i) => at('A', { taskInstanceId: 't', variantFamilyId: 'f', stepId: `s${i}` }));
    expect(state(l).ev).toHaveLength(1);
    expect(state(l).st.skills.get('A')!.mastered).toBe(false);
  });
  it('eşitleme tekrarı ve sıra değişikliği sonucu değiştirmez', () => {
    const l = [at('A'), at('A', { correct: false, errorCodes: ['E_X'] }), at('A'), at('B')];
    expect(state([...l].reverse().concat(l))).toEqual(state(l));
  });
  it('yenilik gönderilen işaretten değil geçmişten gelir', () => {
    const l = [1, 2, 3, 4].map(() => at('A', { variantFamilyId: 'ayni', novel: true }));
    expect(state(l).ev.map((e) => e.novel)).toEqual([true, false, false, false]);
    expect(state(l).st.skills.get('A')!.mastered).toBe(false);
  });
  it('ailesi bildirilmeyen görev ayrı oturumda yeniden çözülünce yeni sayılmaz', () => {
    const l = [1, 2, 3].map(() => at('A', { variantFamilyId: undefined, questionId: 'ayni:s' }));
    expect(state(l).ev.map((e) => e.novel)).toEqual([true, false, false]);
  });
  it('her beceri yalnız kendi adımından etkilenir', () => {
    const t = { taskInstanceId: 'x', variantFamilyId: 'x' };
    const { ev } = state([at('A', { ...t, stepId: 'a', correct: false, errorCodes: ['E_A'] }), at('B', { ...t, stepId: 'b' })]);
    expect(ev.find((e) => e.skillId === 'A')!.clean).toBe(false);
    expect(ev.find((e) => e.skillId === 'B')!.clean).toBe(true);
  });
  it('alt puanı olmayan çok çıktılı görev kesin kanıt olmaz', () => {
    const { ev, st } = state([at('A', { skillIds: undefined, outcomeIds: ['O-A', 'O-B'] })]);
    expect(ev[0]!.skillId).toBeNull();
    expect(st.skills.get('A')!.seen).toBe(0);
  });
  it('hareket hatası öğrenme kaydı değildir; insan incelemesi doğru ya da yanlış sayılmaz', () => {
    expect(state([at('A', { correct: false, errorCodes: ['E_FALL'], academic: false })]).ev).toEqual([]);
    const k = state([at('A', { correct: null })]).st.skills.get('A')!;
    expect([k.pendingHumanReview, k.seen, k.estimate]).toEqual([1, 0, 0]);
  });
  it('başka öğrencinin kaydı karışmaz', () => {
    expect(state([at('A', { learnerId: 'M' })]).ev).toEqual([]);
  });
});

describe('ustalık', () => {
  it('üç farklı yeni görev bağımsız doğru: öğrenildi; iki tane yetmez', () => {
    expect(state([at('A'), at('A')]).st.skills.get('A')!.status).toBe('insufficient');
    expect(state([at('A'), at('A'), at('A')]).st.skills.get('A')!).toMatchObject({ mastered: true, status: 'independent', confidence: 'verified' });
  });
  it('yardımlı ve rehberli başarı ustalık vermez, tahmin de tek başına güçlü olmaz', () => {
    const k = state(Array.from({ length: 12 }, (_, i) => at('A', i % 2 ? { phase: 'guided' } : { helpLevel: 1 }))).st.skills.get('A')!;
    expect(k.mastered).toBe(false);
    expect(k.estimate).toBeLessThan(0.8);
  });
  it('deneye deneye bulunan doğru bağımsız başarı sayılmaz', () => {
    const l = [1, 2, 3].flatMap((i) => { const t = { taskInstanceId: `r${i}`, variantFamilyId: `r${i}` }; return [at('A', { ...t, correct: false, errorCodes: ['E_X'] }), at('A', t)]; });
    expect(state(l).st.skills.get('A')!).toMatchObject({ independentScore: 0, mastered: false });
  });
  it('eski kayıtla gelen ustalık ayrı işaretlenir', () => {
    const l = [1, 2, 3].map((i) => at('A', { taskInstanceId: undefined, variantFamilyId: undefined, questionId: `e${i}:s`, familyId: `lv${i}:s`, levelId: undefined }));
    expect(state(l).st.skills.get('A')!).toMatchObject({ mastered: true, confidence: 'legacy' });
  });
  it('cevap süresi hiçbir kararı değiştirmez', () => {
    const l = [at('A'), at('A'), at('A', { correct: false, errorCodes: ['E_X'] })];
    expect(state(l.map((a) => ({ ...a, durationMs: 90_000 })))).toEqual(state(l));
  });
});

describe('sıradaki görev', () => {
  const miss = (s: string, f = 'A-guided-1') => at(s, { correct: false, errorCodes: ['E_X'], variantFamilyId: f });
  it('yanlış, üç görev sonra başka örnekle geri gelir', () => {
    const l = [miss('A')];
    expect(next(l).some((x) => x.why === 'repair')).toBe(false);
    for (let i = 0; i < REPAIR_AFTER; i++) l.push(at('A', { phase: 'guided', variantFamilyId: 'A-guided-1' }));
    const r = next(l).find((x) => x.why === 'repair')!;
    expect(r.skillId).toBe('A');
    expect(r.familyId).not.toBe('A-guided-1');
  });
  it('takılınca dinlenir ve önkoşula dönülür', () => {
    const l = [1, 2, 3, 4].map((i) => miss('B', `b${i}`));
    expect(next(l)[0]).toMatchObject({ why: 'prerequisite', skillId: 'A' });
  });
  it('iki ardışık yanlıştan sonra önce başarabileceği görev gelir', () => {
    expect(next([at('A'), at('A'), at('A'), miss('B', 'x'), miss('B', 'y')])[0]).toMatchObject({ why: 'easy', skillId: 'A' });
  });
  it('kalıcılık tekrarı zamanı gelince önerilir, önce değil', () => {
    const l = [at('A'), at('A'), at('A')];
    expect(next(l, 0).some((x) => x.why === 'review')).toBe(false);
    expect(next(l, 1.1).find((x) => x.why === 'review')).toMatchObject({ skillId: 'A', support: 0 });
  });
  it('uzun aradan sonra ısınma gelir ve kapatılabilir', () => {
    const l = [at('A'), at('A'), at('A')];
    expect(next(l, 6)[0]!.why).toBe('warmup');
    expect(next(l, 6, { warmup: false })[0]!.why).toBe('review');
    expect(next(l, 6).filter((x) => x.skillId === 'A')).toHaveLength(1);
  });
  it('iki başarısız tekrar: başka oyun ve insan uyarısı', () => {
    const g = buildGraph(SKILLS, [...TASKS, task('A', 'guided', 9, 'G2')]);
    const l = [at('A'), at('A'), at('A'), at('A', { day: 1.1, correct: false, errorCodes: ['E_X'] }), at('A', { day: 2.3, correct: false, errorCodes: ['E_X'] }), at('A', { day: 2.4, phase: 'guided' }), at('A', { day: 2.4, phase: 'guided' }), at('A', { day: 2.4, phase: 'guided' })];
    const ev = toEvidence(l, 'L'), st = learnerState(ev, g, 'L');
    expect(st.skills.get('A')!.review!.escalated).toBe(true);
    const s = plan(st, g, ev, { now: T0 + 3.6 * DAY, warmup: false, limit: 9 }).find((x) => x.skillId === 'A')!;
    expect(s).toMatchObject({ gameId: 'G2', askHuman: true });
  });
  it('yalnız önkoşulu sağlam yeni beceri açılır; dersler karışmaz; kapalı görev önerilmez', () => {
    expect(next([]).map((x) => x.skillId)).toEqual(['A', 'F']);
    expect(next([], 0, { subject: 'FEN' }).map((x) => x.skillId)).toEqual(['F']);
    const g = buildGraph(SKILLS, TASKS.map((t) => ({ ...t, available: false })));
    expect(plan(learnerState([], g, 'L'), g, [], { now: T0 })).toEqual([]);
  });
  it('mikro beceri yarım gün sonra döner', () => {
    const g = buildGraph([sk('A', [], { micro: true })], TASKS.filter((t) => t.skillId === 'A'));
    const st = learnerState(toEvidence([at('A')], 'L'), g, 'L');
    expect(st.skills.get('A')!.microDue! - st.lastAt!).toBe(DAY / 2);
  });
});

describe('seviye keşfi', () => {
  const run = (level: number) => {
    const l: Attempt[] = [];
    for (;;) {
      const p = placement(toEvidence(l, 'L'), G, 'L', 'MAT', new Set(['A', 'B', 'C', 'D']));
      if (!p.next) return { asked: l.length, p, l };
      const ok = 'ABCD'.indexOf(p.next) < level;
      l.push(at(p.next, { phase: 'diagnostic', correct: ok, errorCodes: ok ? [] : ['E_X'] }));
    }
  };
  it('doğru yeri az soruyla bulur', () => {
    for (let lv = 0; lv <= 4; lv++) {
      const r = run(lv);
      expect(r.asked).toBeLessThanOrEqual(3);
      expect(r.p.start).toEqual(lv < 4 ? ['ABCD'[lv]] : []);
    }
  });
  it('keşfin sonucu görev seçimini belirler: bilinen atlanır, tahmin sınanır, eksik yerden başlanır', () => {
    const s = next(run(2).l, 0, { subject: 'MAT' });
    expect(s.find((x) => x.why === 'diagnose')).toMatchObject({ skillId: 'B', support: 0 });
    expect(s.some((x) => x.skillId === 'A')).toBe(false);
    expect(s.some((x) => x.skillId === 'D')).toBe(false);
  });
  it('tahmin ustalık değildir', () => {
    expect([...state(run(4).l).st.skills.values()].some((k) => k.mastered)).toBe(false);
  });
});
