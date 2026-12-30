import type { LearningTask } from './learning-tasks'

export type MasalPhase = 'guided'
type Bridge = {
  emit: (type: string, payload: Record<string, unknown>) => boolean
  on: (type: string, handler: (payload: Record<string, unknown>) => void) => void
}

declare global {
  interface Window {
    MasalBridge?: Bridge
    __GA__?: {
      snapshot: () => unknown
      restore: (snapshot: unknown) => boolean
      phase: () => string
      progress: () => { completed: number; total: number }
    }
  }
}

export function taskLevelId(task: LearningTask): string {
  return `G06-03-08-L${String(task.levelIndex).padStart(3, '0')}`
}

export function emitTaskStarted(task: LearningTask): void {
  if (import.meta.client) window.MasalBridge?.emit('level_started', { levelId: taskLevelId(task), phase: 'guided' })
}

export function emitTaskAttempt(task: LearningTask, selectedOptionId: string, correct: boolean, errorCode?: string): void {
  if (!import.meta.client) return
  window.MasalBridge?.emit('attempt', {
    levelId: taskLevelId(task),
    taskId: task.id,
    stepId: 'solution',
    correct,
    errorCode: correct ? null : errorCode ?? 'E_PLAN_MISMATCH',
    hintLevel: 1,
    response: selectedOptionId,
  })
}

export function emitTaskCompleted(task: LearningTask): void {
  if (!import.meta.client) return
  window.MasalBridge?.emit('level_completed', {
    levelId: taskLevelId(task),
    phase: 'guided',
    tasksTotal: 1,
    tasksCorrect: 1,
    tasksIndependentCorrect: 0,
  })
}

export function requestMasalSave(): void {
  if (import.meta.client) window.dispatchEvent(new Event('masal-save-request'))
}

export function emitGameCompleted(): void {
  if (import.meta.client) window.MasalBridge?.emit('game_completed', { levelsCompleted: 180, levelsTotal: 180 })
}

