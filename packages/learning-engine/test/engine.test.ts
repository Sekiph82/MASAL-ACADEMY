import { describe, expect, it } from 'vitest';
import {
  analyzeOutcomes,
  bandFor,
  isDue,
  overallIndependentScore,
  parseRational,
  pickRetestQuestions,
  postpone,
  recommend,
  recordReview,
  scoreResponse,
  startReview,
  type Attempt,
  type Question,
} from '../src';

const q = (over: Partial<Question> = {}): Question => ({
  questionId: 'Q1', familyId: 'F1', sourceType: 'original', rightsStatus: 'permitted', sourceUrl: null,
  outcomeIds: ['O1'], subscoreOutcomeIds: null, kind: 'fraction', prompt: '3/4 + 1/6 = ?', options: [],
  answer: '11/12', acceptedEquivalents: [], requireSimplest: true, rubric: null, criticalSteps: [],
  explanation: 'Ortak payda 12.', verified: true, ...over,
});
let n = 0;
const at = (over: Partial<Attempt> = {}): Attempt => ({
  attemptId: `A${n++}`, learnerId: 'learner-uuid', questionId: 'Q1', familyId: 'F1', outcomeIds: ['O1'],
  context: 'test', phase: 'independent', correct: true, errorCodes: [], helpLevel: 0, novel: true,
  durationMs: 1000, testVersion: 'v1', at: '2026-12-14T10:00:00Z', ...over,
});

describe('puanlama', () => {
  it('kesir, tam sayılı kesir ve virgüllü ondalığı ayrıştırır', () => {
    expect(parseRational('3/4')).toEqual({ n: 3, d: 4 });
    expect(parseRational('1 1/2')).toEqual({ n: 3, d: 2 });
    expect(parseRational('0,75')).toEqual({ n: 75, d: 100 });
    expect(parseRational('3/0')).toBeNull();
    expect(parseRational('abc')).toBeNull();
  });
  it('eşdeğer ama sadeleşmemiş cevabı doğru sayar ve E_REDUCE işaretler', () => {
    expect(scoreResponse(q(), '22/24')).toMatchObject({ correct: true, errorCodes: ['E_REDUCE'] });
    expect(scoreResponse(q(), '11/12')).toMatchObject({ correct: true, errorCodes: [] });
  });
  it('payda toplama hatasını yanlış sayar', () => {
    expect(scoreResponse(q(), '4/10').correct).toBe(false);
  });
  it('biçimsiz yanıta E_FORMAT verir, açık uçluyu insan incelemesine gönderir', () => {
    expect(scoreResponse(q(), 'on bir').errorCodes).toEqual(['E_FORMAT']);
    expect(scoreResponse(q({ kind: 'open_ended', answer: null }), 'çünkü…').correct).toBeNull();
  });
  it('sıralama sorusunu tam eşleşmeyle puanlar', () => {
    const o = q({ kind: 'ordering', answer: ['a', 'b', 'c'] });
    expect(scoreResponse(o, ['a', 'b', 'c']).correct).toBe(true);
    expect(scoreResponse(o, ['b', 'a', 'c']).correct).toBe(false);
  });
});

describe('eşikler', () => {
  it('ASSESSMENT.md bantları', () => {
    expect([95, 85, 70, 50, 20].map(bandFor)).toEqual(['advance', 'reinforce', 'related_levels', 'guided_repeat', 'prerequisite_check']);
    expect(bandFor(90)).toBe('advance');
    expect(bandFor(89.9)).toBe('reinforce');
  });
});

describe('kazanım analizi', () => {
  const bank = new Map([['Q1', q()]]);
  it('az veride yetersiz kanıt der, bant vermez', () => {
    const [a] = analyzeOutcomes([at(), at()], bank);
    expect(a).toMatchObject({ insufficientEvidence: true, band: null, mastered: false });
  });
  it('yardımlı doğruları bağımsız başarı saymaz', () => {
    const list = [at({ helpLevel: 2 }), at({ helpLevel: 3 }), at({ helpLevel: 1 }), at({ correct: false, errorCodes: ['E_LCM'] })];
    const [a] = analyzeOutcomes(list, bank);
    expect(a!.independentEvidence).toBe(1);
    expect(a!.aidedScore).toBe(100);
    expect(a!.insufficientEvidence).toBe(true);
  });
  it('ustalık için görülmemiş görevde yardımsız ≥80 ister', () => {
    const seen = Array.from({ length: 5 }, () => at({ novel: false }));
    expect(analyzeOutcomes(seen, bank)[0]!.mastered).toBe(false);
    const fresh = Array.from({ length: 5 }, (_, i) => at({ correct: i < 4, errorCodes: i < 4 ? [] : ['E_LCM'] }));
    expect(analyzeOutcomes(fresh, bank)[0]).toMatchObject({ independentScore: 80, mastered: true, band: 'reinforce' });
  });
  it('alt puansız çok çıktılı soruyu kesin kanıt saymaz', () => {
    const qb = new Map([['QM', q({ questionId: 'QM', outcomeIds: ['O1', 'O2'] })]]);
    const list = Array.from({ length: 4 }, () => at({ questionId: 'QM', outcomeIds: ['O1', 'O2'], correct: false, errorCodes: ['E_X'] }));
    const res = analyzeOutcomes(list, qb);
    expect(res.every((r) => r.insufficientEvidence && r.independentEvidence === 0)).toBe(true);
  });
  it('yüksek genel puan zayıf çıktıyı gizlemez', () => {
    const bank2 = new Map([['Q1', q()], ['Q2', q({ questionId: 'Q2', outcomeIds: ['O2'] })]]);
    const list = [
      ...Array.from({ length: 10 }, () => at()),
      ...Array.from({ length: 4 }, (_, i) => at({ questionId: 'Q2', outcomeIds: ['O2'], correct: i === 0, errorCodes: i === 0 ? [] : ['E_DEN_SUM'] })),
    ];
    const res = analyzeOutcomes(list, bank2);
    expect(overallIndependentScore(res)).toBeGreaterThan(60);
    const recs = recommend(res, { errorToLevel: { E_DEN_SUM: 'L03' }, outcomeToLevels: { O2: ['L03', 'L04'] }, prerequisites: { O2: ['O0'] } });
    expect(recs).toContainEqual({ kind: 'prerequisite', outcomeId: 'O2', prerequisiteIds: ['O0'], reason: 'Ön koşul kontrolü (%25)' });
    expect(recs.find((r) => r.outcomeId === 'O1')?.kind).toBe('advance');
  });
  it('hata kodunu öğretici seviyeye yönlendirir', () => {
    const list = Array.from({ length: 5 }, (_, i) => at({ correct: i < 3, errorCodes: i < 3 ? [] : ['E_LCM'] }));
    const recs = recommend(analyzeOutcomes(list, bank), { errorToLevel: { E_LCM: 'L04' }, outcomeToLevels: { O1: ['L02'] }, prerequisites: {} });
    expect(recs[0]).toMatchObject({ kind: 'replay_level', levelId: 'L04', errorCode: 'E_LCM' });
  });
  it('açık uçlu bekleyen yanıtı insan incelemesine yönlendirir', () => {
    const recs = recommend(analyzeOutcomes([at({ correct: null })], bank), { errorToLevel: {}, outcomeToLevels: {}, prerequisites: {} });
    expect(recs.map((r) => r.kind)).toEqual(['human_review', 'collect_evidence']);
  });
});

describe('yeniden test soru seçimi', () => {
  const bank = [
    q({ questionId: 'Q1', familyId: 'F1' }),
    q({ questionId: 'Q2', familyId: 'F1' }),
    q({ questionId: 'Q3', familyId: 'F2' }),
    q({ questionId: 'Q4', familyId: 'F3', sourceType: 'official_meb', rightsStatus: 'unverified' }),
    q({ questionId: 'Q5', familyId: 'F4', verified: false }),
    q({ questionId: 'Q6', familyId: 'F5', sourceType: 'official_meb', rightsStatus: 'permitted' }),
  ];
  it('görülen soruyu, izinsiz MEB sorusunu ve doğrulanmamış soruyu seçmez; yeni aileleri önce alır', () => {
    const picked = pickRetestQuestions('O1', bank, [at({ questionId: 'Q1', familyId: 'F1' })], 3).map((x) => x.questionId);
    expect(picked).toEqual(['Q3', 'Q6', 'Q2']);
  });
});

describe('aralıklı tekrar', () => {
  const t0 = new Date('2026-12-14T00:00:00Z');
  it('1,3,7,14,30 gün aralıklarıyla ilerler ve kalıcılığı ayrı işaretler', () => {
    let r = startReview('l', 'O1', t0);
    expect(r.dueAt).toBe('2026-12-15T00:00:00.000Z');
    expect(isDue(r, new Date('2026-12-14T12:00:00Z'))).toBe(false);
    const days: number[] = [];
    let now = new Date(r.dueAt);
    for (let i = 0; i < 5; i++) {
      r = recordReview(r, true, now);
      if (!r.retained) {
        days.push((new Date(r.dueAt).getTime() - now.getTime()) / 86_400_000);
        now = new Date(r.dueAt);
      }
    }
    expect(days).toEqual([3, 7, 14, 30]);
    expect(r.retained).toBe(true);
  });
  it('iki ardışık başarısızlıkta yükseltir (alternatif anlatım), başarıda sayaç sıfırlanır', () => {
    let r = startReview('l', 'O1', t0);
    r = recordReview(r, false, t0);
    expect(r.escalated).toBe(false);
    r = recordReview(r, true, t0);
    r = recordReview(r, false, t0);
    expect(r.escalated).toBe(false);
    r = recordReview(r, false, t0);
    expect(r.escalated).toBe(true);
  });
  it('erteleme 1-7 gün arasıyla sınırlıdır', () => {
    const r = postpone(startReview('l', 'O1', t0), 30);
    expect(r.dueAt).toBe('2026-12-22T00:00:00.000Z');
    expect(r.postponedCount).toBe(1);
  });
});
