import type { Attempt, OutcomeAnalysis, Question } from './model';

export interface GameLevelIndex {
  /** Hata kodu → öğretici seviye (oyun manifesti errorToLevel). */
  errorToLevel: Record<string, string>;
  /** Çıktı → seviyeler (öğretim sırasıyla). */
  outcomeToLevels: Record<string, string[]>;
  /** Çıktı → önkoşul çıktıları. */
  prerequisites: Record<string, string[]>;
}

export type Recommendation =
  | { kind: 'advance'; outcomeId: string; reason: string }
  | { kind: 'reinforce'; outcomeId: string; levelId: string | null; reason: string }
  | { kind: 'replay_level'; outcomeId: string; levelId: string; errorCode: string | null; reason: string }
  | { kind: 'prerequisite'; outcomeId: string; prerequisiteIds: string[]; reason: string }
  | { kind: 'collect_evidence'; outcomeId: string; reason: string }
  | { kind: 'human_review'; outcomeId: string; reason: string };

/**
 * ACADEMIC_TRANSFER.md §10: hata kodu → çıktı → öğretici seviye → yeni görev → yeni test.
 * Genel puan yüksek olsa da zayıf çıktı yönlendirilir.
 */
export function recommend(analyses: OutcomeAnalysis[], idx: GameLevelIndex): Recommendation[] {
  const recs: Recommendation[] = [];
  for (const a of analyses) {
    if (a.pendingHumanReview > 0) {
      recs.push({ kind: 'human_review', outcomeId: a.outcomeId, reason: `${a.pendingHumanReview} açık uçlu yanıt inceleme bekliyor` });
    }
    if (a.insufficientEvidence || a.band === null) {
      recs.push({ kind: 'collect_evidence', outcomeId: a.outcomeId, reason: `Yetersiz kanıt: ${a.independentEvidence} bağımsız ölçüm (en az 3)` });
      continue;
    }
    const mappedError = a.topErrors.find((e) => e.code in idx.errorToLevel);
    const firstLevel = idx.outcomeToLevels[a.outcomeId]?.[0] ?? null;
    switch (a.band) {
      case 'advance':
        recs.push({ kind: 'advance', outcomeId: a.outcomeId, reason: `Bağımsız puan %${a.independentScore}` });
        break;
      case 'reinforce':
        recs.push({
          kind: 'reinforce',
          outcomeId: a.outcomeId,
          levelId: mappedError ? idx.errorToLevel[mappedError.code]! : firstLevel,
          reason: `Kısa pekiştirme (%${a.independentScore})`,
        });
        break;
      case 'related_levels':
      case 'guided_repeat': {
        const levelId = mappedError ? idx.errorToLevel[mappedError.code]! : firstLevel;
        if (levelId) {
          recs.push({
            kind: 'replay_level',
            outcomeId: a.outcomeId,
            levelId,
            errorCode: mappedError?.code ?? null,
            reason: a.band === 'guided_repeat' ? 'Rehberli tekrar' : 'İlgili seviyeler',
          });
        } else {
          recs.push({ kind: 'collect_evidence', outcomeId: a.outcomeId, reason: 'Çıktıya bağlı seviye tanımlı değil' });
        }
        break;
      }
      case 'prerequisite_check':
        recs.push({
          kind: 'prerequisite',
          outcomeId: a.outcomeId,
          prerequisiteIds: idx.prerequisites[a.outcomeId] ?? [],
          reason: `Ön koşul kontrolü (%${a.independentScore})`,
        });
        break;
    }
  }
  return recs;
}

/**
 * Yeniden test için soru seçer: daha önce görülen soru ve (mümkünse) ailelerden kaçınır,
 * yalnız doğrulanmış ve hakkı uygun soruları kullanır. Resmi MEB sorusu yalnız izinliyse.
 */
export function pickRetestQuestions(
  outcomeId: string,
  bank: Question[],
  history: Attempt[],
  count: number,
): Question[] {
  const seenQ = new Set(history.map((a) => a.questionId));
  const seenF = new Set(history.map((a) => a.familyId));
  const usable = bank.filter(
    (q) =>
      q.verified &&
      q.outcomeIds.includes(outcomeId) &&
      !seenQ.has(q.questionId) &&
      (q.sourceType === 'original' || q.rightsStatus === 'permitted'),
  );
  const fresh = usable.filter((q) => !seenF.has(q.familyId));
  const pool = [...fresh, ...usable.filter((q) => seenF.has(q.familyId))];
  const picked: Question[] = [];
  const usedFamilies = new Set<string>();
  for (const q of pool) {
    if (picked.length >= count) break;
    if (usedFamilies.has(q.familyId)) continue;
    usedFamilies.add(q.familyId);
    picked.push(q);
  }
  for (const q of pool) {
    if (picked.length >= count) break;
    if (!picked.includes(q)) picked.push(q);
  }
  return picked;
}
