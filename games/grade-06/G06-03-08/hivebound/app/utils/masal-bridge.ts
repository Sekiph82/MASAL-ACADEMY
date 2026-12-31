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

type Payload = Record<string, unknown>
const emit = (type: string, payload: Payload) => {
  if (import.meta.client) window.MasalBridge?.emit(type, payload)
}

export function emitPlanStarted(levelId: string): void {
  emit('level_started', { levelId, phase: 'guided' })
}

export function emitPlanAttempt(levelId: string, taskId: string, stepId: string, correct: boolean, errorCode: string | null, hintLevel: number, response: string): void {
  emit('attempt', { levelId, taskId, stepId, correct, errorCode, hintLevel, response })
}

export function emitPlanCompleted(levelId: string, tasksTotal: number, tasksCorrect: number, tasksIndependentCorrect: number): void {
  emit('level_completed', { levelId, phase: 'guided', tasksTotal, tasksCorrect, tasksIndependentCorrect })
}

export function requestMasalSave(): void {
  if (import.meta.client) window.dispatchEvent(new Event('masal-save-request'))
}
