import type { Attempt, Band, OutcomeAnalysis, Question } from './model';

/** ASSESSMENT.md başlangıç eşikleri. */
export const THRESHOLDS = { advance: 90, reinforce: 80, related: 60, guided: 40, mastery: 80, minEvidence: 3 } as const;

export function bandFor(score: number): Band {
  if (score >= THRESHOLDS.advance) return 'advance';
  if (score >= THRESHOLDS.reinforce) return 'reinforce';
  if (score >= THRESHOLDS.related) return 'related_levels';
  if (score >= THRESHOLDS.guided) return 'guided_repeat';
  return 'prerequisite_check';
}

const pct = (ok: number, n: number) => (n === 0 ? null : Math.round((ok / n) * 1000) / 10);

/**
 * Çıktı bazlı analiz. Kurallar:
 * - Yardımlı performans bağımsız başarı sayılmaz (ayrı raporlanır).
 * - Çok çıktılı ve alt puan anahtarı olmayan soru o çıktılar için kesin kanıt sayılmaz.
 * - < 3 bağımsız ölçüm → 'yetersiz kanıt'; bant verilmez.
 * - Ustalık: yeni (görülmemiş) görevlerde yardımsız ≥ %80 ve en az 3 ölçüm.
 */
export function analyzeOutcomes(attempts: Attempt[], questions: Map<string, Question>): OutcomeAnalysis[] {
  const byOutcome = new Map<string, Attempt[]>();
  for (const a of attempts) {
    const q = questions.get(a.questionId);
    const multiNoSub = a.outcomeIds.length > 1 && !(q?.subscoreOutcomeIds && q.subscoreOutcomeIds.length > 0);
    const ids = multiNoSub ? [] : q?.subscoreOutcomeIds ?? a.outcomeIds;
    for (const o of ids) {
      const list = byOutcome.get(o) ?? [];
      list.push(a);
      byOutcome.set(o, list);
    }
    // Alt puansız çok çıktılı soru: yalnız bekleyen/ek bilgi olarak kaydedilir.
    if (multiNoSub) {
      for (const o of a.outcomeIds) if (!byOutcome.has(o)) byOutcome.set(o, []);
    }
  }
  const out: OutcomeAnalysis[] = [];
  for (const [outcomeId, list] of byOutcome) {
    const scored = list.filter((a) => a.correct !== null);
    const indep = scored.filter((a) => a.helpLevel === 0);
    const aided = scored.filter((a) => a.helpLevel > 0);
    const novelIndep = indep.filter((a) => a.novel);
    const independentScore = pct(indep.filter((a) => a.correct).length, indep.length);
    const novelScore = pct(novelIndep.filter((a) => a.correct).length, novelIndep.length);
    const insufficient = indep.length < THRESHOLDS.minEvidence;
    const errors = new Map<string, number>();
    for (const a of list) for (const c of a.errorCodes) errors.set(c, (errors.get(c) ?? 0) + 1);
    out.push({
      outcomeId,
      independentEvidence: indep.length,
      independentScore,
      aidedScore: pct(aided.filter((a) => a.correct).length, aided.length),
      band: insufficient || independentScore === null ? null : bandFor(independentScore),
      insufficientEvidence: insufficient,
      mastered: !insufficient && novelIndep.length >= THRESHOLDS.minEvidence && (novelScore ?? 0) >= THRESHOLDS.mastery,
      topErrors: [...errors.entries()].map(([code, count]) => ({ code, count })).sort((x, y) => y.count - x.count || x.code.localeCompare(y.code)),
      pendingHumanReview: list.filter((a) => a.correct === null).length,
    });
  }
  return out.sort((a, b) => a.outcomeId.localeCompare(b.outcomeId));
}

/** Genel puan yüksek olsa bile zayıf çıktıyı bulmak için toplam puanı ayrıca hesaplar. */
export function overallIndependentScore(analyses: OutcomeAnalysis[]): number | null {
  const s = analyses.filter((a) => a.independentScore !== null);
  if (s.length === 0) return null;
  return Math.round((s.reduce((t, a) => t + (a.independentScore ?? 0), 0) / s.length) * 10) / 10;
}
