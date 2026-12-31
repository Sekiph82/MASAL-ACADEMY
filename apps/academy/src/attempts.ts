import type { AttemptPayload, MasalManifest } from '@masal/game-sdk';
import type { Attempt, HelpLevel } from '@masal/learning-engine';

/** Bağımsız kanıt sayılan aşamalar: görev öğrenciye yeni üretilmiştir ve çözüm gösterilmez. */
const NOVEL_PHASES = new Set(['independent', 'transfer', 'exam', 'assessment']);

/**
 * Oyunun SDK `attempt` olayını öğrenme motorunun deneme kaydına çevirir. Kimlik yalnız takma
 * learnerId'dir; oyun öğrenci kimliğini hiç görmez, kimliği kabuk ekler.
 */
export function toAttempt(
  game: MasalManifest,
  learnerId: string,
  p: AttemptPayload,
  opts: { attemptId: string; at: string; durationMs?: number; taskInstanceId?: string },
): Attempt {
  const level = game.levels.find((l) => l.levelId === p.levelId);
  const phase = level?.phase ?? 'guided';
  return {
    attemptId: opts.attemptId,
    learnerId,
    questionId: `${p.taskId}:${p.stepId}`,
    familyId: `${p.levelId}:${p.stepId}`,
    outcomeIds: level?.outcomeIds ?? game.outcomeIds,
    context: 'game',
    phase,
    correct: p.correct,
    errorCodes: p.errorCode ? [p.errorCode] : [],
    helpLevel: Math.min(3, Math.max(0, p.hintLevel)) as HelpLevel,
    novel: NOVEL_PHASES.has(phase),
    durationMs: opts.durationMs ?? 0,
    testVersion: null,
    at: opts.at,
    // Ortak öğrenme motoru için: hangi oyun, hangi oynanış. Görev ailesi ve alt beceri yalnız oyun bildirince yazılır.
    gameId: game.id,
    levelId: p.levelId,
    stepId: p.stepId,
    ...(opts.taskInstanceId ? { taskInstanceId: opts.taskInstanceId } : {}),
  };
}
