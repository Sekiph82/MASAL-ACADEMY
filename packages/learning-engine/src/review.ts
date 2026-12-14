/** ASSESSMENT.md aralıklı tekrar: 1, 3, 7, 14, 30 gün. */
export const INTERVAL_DAYS = [1, 3, 7, 14, 30] as const;
const DAY = 86_400_000;

export interface ReviewItem {
  learnerId: string;
  outcomeId: string;
  /** INTERVAL_DAYS içindeki sıradaki adım; 5 = kalıcılık tamam. */
  step: number;
  dueAt: string;
  consecutiveFailures: number;
  /** Kalıcılık ayrı işaretlenir (30 günlük tekrar başarıyla geçti). */
  retained: boolean;
  /** İki başarısız tekrar sonrası alternatif anlatım + ebeveyn önerisi + oyun kalite incelemesi. */
  escalated: boolean;
  /** Öğrenci erteleyebilir; cezalandırıcı dil yok. */
  postponedCount: number;
}

export function startReview(learnerId: string, outcomeId: string, masteredAt: Date): ReviewItem {
  return {
    learnerId,
    outcomeId,
    step: 0,
    dueAt: new Date(masteredAt.getTime() + INTERVAL_DAYS[0] * DAY).toISOString(),
    consecutiveFailures: 0,
    retained: false,
    escalated: false,
    postponedCount: 0,
  };
}

export function isDue(item: ReviewItem, now: Date): boolean {
  return !item.retained && new Date(item.dueAt).getTime() <= now.getTime();
}

/**
 * Tekrar sonucu: başarılıysa bir sonraki aralık; başarısızsa aynı outcome'a seviye dönüşü
 * (çağıran yeni sorularla yönlendirir) ve 1 gün sonra yeniden. İki ardışık başarısızlık → escalated.
 */
export function recordReview(item: ReviewItem, passed: boolean, at: Date): ReviewItem {
  if (passed) {
    const step = item.step + 1;
    if (step >= INTERVAL_DAYS.length) return { ...item, step, retained: true, consecutiveFailures: 0 };
    return { ...item, step, consecutiveFailures: 0, dueAt: new Date(at.getTime() + INTERVAL_DAYS[step]! * DAY).toISOString() };
  }
  const consecutiveFailures = item.consecutiveFailures + 1;
  return {
    ...item,
    step: Math.max(0, item.step - 1),
    consecutiveFailures,
    escalated: item.escalated || consecutiveFailures >= 2,
    dueAt: new Date(at.getTime() + INTERVAL_DAYS[0] * DAY).toISOString(),
  };
}

export function postpone(item: ReviewItem, days: number): ReviewItem {
  const d = Math.min(Math.max(1, Math.floor(days)), 7);
  return { ...item, postponedCount: item.postponedCount + 1, dueAt: new Date(new Date(item.dueAt).getTime() + d * DAY).toISOString() };
}
