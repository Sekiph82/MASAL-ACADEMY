/** public/rules.js (plain script) */
interface PlanFlower { id: string, look: 'daisy' | 'clover' | 'poppy' | 'sunflower', q: number, r: number, drops: number }
interface PlanVariant { story: string, helper: string, helperOf: string, need: number, cap: number, budget: number, flowers: PlanFlower[], tried: string[] }
interface PlanLevel { id: string, title: string, outcomeIds: string[], variants: PlanVariant[] }
interface PlanOption { id: string, text: string, ok?: boolean, feedback?: string }
interface PlanStep { stop: string, sun: number, pouch: number, delivered: number }
interface PlanResult { steps: PlanStep[], sun: number, pouch: number, delivered: number, trips: number, late: boolean, error: string | null }
interface GameRules {
  LEVELS: PlanLevel[]
  ERROR_TO_LEVEL: Record<string, string>
  FLIGHT_FEEDBACK: Record<string, string>
  DIAGNOSE: PlanOption[]
  EVALUATE: PlanOption[]
  SENTENCE: PlanOption[][]
  isTaskOpen: (levelIndex: number, done: number, gatePending: boolean) => boolean
  turkishVoice: <T extends { lang: string }>(voices: T[]) => T | null
  distance: (a: { q: number, r: number }, b: { q: number, r: number }) => number
  legs: (variant: PlanVariant, plan: string[]) => number[]
  simulate: (variant: PlanVariant, plan: string[]) => PlanResult
  shuffled: <T>(list: T[], n: number) => T[]
}
interface Window {
  GAME_RULES: GameRules
}
