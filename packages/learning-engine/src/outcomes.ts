import { toEvidence } from './evidence';
import { learnerState } from './learner';
import type { Attempt } from './model';
import { buildGraph } from './skills';

/** Eski kayıt: kabuk oynanış kimliği yazmaya başlamadan önceki deneme. */
const isOld = (a: Pick<Attempt, 'taskInstanceId'>) => !a.taskInstanceId;

/**
 * 2026-12-31 öncesi ekran kuralı, olduğu gibi: iki ipucusuz bağımsız doğru ve son bağımsız deneme doğru.
 * Yalnız eski kayıtlara uygulanır; çocukların o gün kazandığı işaretler silinmesin diye durur (sahip kararı 2026-12-31).
 */
function oldRule(attempts: Attempt[]): Set<string> {
  const by = new Map<string, { n: number; last: boolean }>();
  for (const a of attempts.filter((x) => x.novel).sort((x, y) => Date.parse(x.at) - Date.parse(y.at))) {
    const good = a.correct === true && !a.helpLevel;
    for (const o of a.outcomeIds) {
      const e = by.get(o) ?? { n: 0, last: false };
      by.set(o, { n: e.n + (good ? 1 : 0), last: good });
    }
  }
  return new Set([...by].filter(([, e]) => e.n >= 2 && e.last).map(([o]) => o));
}

/**
 * Bir öğrencinin öğrendiği resmî çıktılar. Bütün ekranlar bunu kullanır.
 * 'current': ortak motorun kuralı (yeni görevlerde en az 3 bağımsız kanıt ve ≥ %80).
 * 'old': yalnız eski kayıtla kazanılmış işaret; yeni kuralla da kazanılınca 'current' olur.
 */
export function learnedOutcomes(attempts: readonly Attempt[]): Map<string, 'current' | 'old'> {
  const out = new Map<string, 'current' | 'old'>();
  for (const o of oldRule(attempts.filter(isOld))) out.set(o, 'old');
  // Kayıtlar tek öğrencinindir; çıktı düzeyinde bakılır, alt beceriler kendi çıktısına yazılır.
  const list = attempts.filter((a) => !isOld(a)).map((a) => ({ ...a, learnerId: 'self', skillIds: undefined }));
  const ids = [...new Set(list.flatMap((a) => a.outcomeIds))];
  const graph = buildGraph(ids.map((id) => ({ skillId: id, outcomeId: id, subject: '-', title: id, prerequisites: [], micro: false, verified: false })));
  for (const k of learnerState(toEvidence(list, 'self'), graph, 'self').skills.values()) if (k.mastered) out.set(k.skillId, 'current');
  return out;
}
