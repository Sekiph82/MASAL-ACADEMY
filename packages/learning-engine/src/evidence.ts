import type { Attempt } from './model';

/** Yeni bir görev üretilen ve çözümün gösterilmediği aşamalar. */
export const INDEPENDENT_PHASES: ReadonlySet<string> = new Set(['independent', 'transfer', 'exam', 'assessment']);

/**
 * Bir görevin bir beceri için verdiği tek kanıt. Oyunlar bir görevin her adımını ve her denemesini ayrı kaydeder;
 * aynı becerinin çok adımı ya da çok dokunuşu çok kanıt sayılmaz. Adımlar ayrı beceri taşıyorsa her beceri
 * yalnız kendi adımlarıyla değerlendirilir: ortak paydada yapılan yanlış, toplama becerisine yazılmaz.
 */
export interface Evidence {
  evidenceId: string;
  learnerId: string;
  gameId: string;
  levelId: string;
  taskKey: string;
  /** Beceri; eşleme yoksa tek çıktının kimliği. Birden çok çıktısı olup alt puanı olmayan görevde null: kesin kanıt değildir. */
  skillId: string | null;
  outcomeIds: string[];
  /** Görev ailesi. Oyun aileyi bildirmemişse seviye + görev kimliğidir ve kanıt 'legacy' kalır. */
  familyId: string;
  phase: string;
  context: Attempt['context'];
  /** Sonunda doğru mu? null: insan incelemesi bekliyor. */
  correct: boolean | null;
  /** İlk denemede, yardımsız ve bütün adımlarda doğru. */
  clean: boolean;
  help: number;
  tries: number;
  errorCodes: string[];
  /** Öğrenci bu görev ailesini bağımsız aşamada ilk kez mi görüyor? Geçmişten hesaplanır. */
  novel: boolean;
  /** 'legacy': görev kimliği eski köprüden türetildi, kesin ustalık için kullanılmaz. */
  confidence: 'verified' | 'legacy';
  at: number;
}

const cut = (s: string, step: string) => (step && s.endsWith(`:${step}`) ? s.slice(0, -step.length - 1) : s);

/**
 * Ham denemeleri görev başına tek kanıta indirir. Saf ve tekrarlanabilir: aynı kayıtlar hangi sırayla ve kaç kez
 * gelirse gelsin sonuç aynıdır (eşitleme tekrarları attemptId ile elenir).
 * Akademik olmayan başarısızlık (düşme, parkur hatası; academic: false) hiç kanıt üretmez.
 */
export function toEvidence(attempts: readonly Attempt[], learnerId: string): Evidence[] {
  const unique = new Map<string, Attempt>();
  for (const a of attempts) if (a.learnerId === learnerId && a.academic !== false) unique.set(a.attemptId, a);
  const list = [...unique.values()].sort((x, y) => x.at.localeCompare(y.at) || x.attemptId.localeCompare(y.attemptId));

  const groups = new Map<string, Attempt[]>();
  for (const a of list) {
    const step = a.stepId ?? a.familyId.slice(a.familyId.indexOf(':') + 1);
    const task = a.taskInstanceId ?? cut(a.questionId, step);
    const level = a.levelId ?? a.familyId.split(':')[0]!;
    const key = `${a.gameId ?? ''}|${level}|${task}`;
    (groups.get(key) ?? groups.set(key, []).get(key)!).push(a);
  }

  const parts: [string, string | null, Attempt[]][] = [];
  for (const [key, g] of groups) {
    const ids = [...new Set(g.flatMap((a) => a.skillIds ?? []))];
    if (ids.length) for (const id of ids) parts.push([key, id, g.filter((a) => a.skillIds?.includes(id))]);
    else {
      const outcomes = [...new Set(g.flatMap((a) => a.outcomeIds))];
      parts.push([key, outcomes.length === 1 ? outcomes[0]! : null, g]);
    }
  }

  const out: Evidence[] = [];
  for (const [key, skillId, g] of parts) {
    const first = g[0]!, last = g.at(-1)!;
    const steps = new Map<string, Attempt[]>();
    for (const a of g) {
      const id = a.stepId ?? a.questionId;
      (steps.get(id) ?? steps.set(id, []).get(id)!).push(a);
    }
    const ends = [...steps.values()].map((s) => s.at(-1)!.correct);
    const correct = ends.includes(null) ? null : ends.every(Boolean);
    const help = Math.max(...g.map((a) => a.helpLevel));
    const verified = !!(first.taskInstanceId && first.variantFamilyId);
    out.push({
      evidenceId: `${key}|${skillId ?? '?'}`,
      learnerId,
      gameId: first.gameId ?? '',
      levelId: first.levelId ?? first.familyId.split(':')[0]!,
      taskKey: key,
      skillId,
      outcomeIds: [...new Set(g.flatMap((a) => a.outcomeIds))],
      familyId: first.variantFamilyId ?? `${key.split('|')[1]}|${cut(first.questionId, first.stepId ?? '')}`,
      phase: first.phase,
      context: first.context,
      correct,
      clean: correct === true && help === 0 && g.every((a) => a.correct !== false),
      help,
      tries: Math.max(...[...steps.values()].map((s) => s.length)),
      errorCodes: [...new Set(g.flatMap((a) => a.errorCodes))],
      novel: false,
      confidence: verified ? 'verified' : 'legacy',
      at: Date.parse(last.at),
    });
  }
  out.sort((x, y) => x.at - y.at || x.evidenceId.localeCompare(y.evidenceId));
  // Yenilik: aile bağımsız aşamada ilk kez. Örnek ve rehberli çalışma aileyi tanıtır, bağımsız kanıtı tüketmez;
  // ama aynı aile bağımsız aşamada ikinci kez gelirse artık yeni değildir.
  const seen = new Set<string>();
  for (const e of out) {
    if (!INDEPENDENT_PHASES.has(e.phase)) continue;
    const fam = `${e.skillId}|${e.gameId}|${e.familyId}`;
    e.novel = !seen.has(fam);
    seen.add(fam);
  }
  return out;
}
