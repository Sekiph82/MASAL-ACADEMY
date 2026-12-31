export {}

declare global {
  interface PlanSite { id: string, name: string, look: string, q: number, r: number, drops?: number, cost?: number, gain?: number }
  interface PlanStepDef {
    t: 'pick' | 'build'
    q?: string
    options?: string[][]
    link?: [string, string]
    mode?: 'seq' | 'set' | 'who' | 'route' | 'stop'
    from?: 'tried'
    ask?: string
    note?: string
    helpers?: { id: string, name: string }[]
    code: string
  }
  interface PlanVariant {
    text: string
    helper: string
    night?: boolean
    need?: number
    cap?: number
    budget?: number
    sites: PlanSite[]
    tried: string[]
    steps: PlanStepDef[]
  }
  interface PlanEvent { at: string, ok: boolean, text: string, fx?: 'spill' | 'tumble' | 'wilt' | 'shake', why?: string, moves?: { bee: string, at: string }[] }
  interface PlanTask { key: string, title: string, listen?: boolean, variants: PlanVariant[] }
  interface PlanLevel { id: string, n: number, phase: string, tasks: string[], outcomeIds: string[], listening: boolean, codes: string[] }
  interface FlightStop { stop: string, sun: number, pouch: number, delivered: number }
  interface FlightResult { steps: FlightStop[], sun: number, pouch: number, delivered: number, trips: number, late: boolean, error: string | null }
  interface PlanFeedback { key?: string, text?: string, tone: 'ok' | 'info' | 'warn' }
  interface GameState {
    seed: number
    li: number
    ti: number
    si: number
    attempt: number
    served: number
    stage: 'story' | 'replay' | 'step' | 'flying' | 'running' | 'failed' | 'done'
    act?: { list: PlanEvent[], i: number } | null
    heading?: number
    done: boolean
    wrong: boolean
    hint: boolean
    plan: string[]
    assign: Record<string, string>
    job: string | null
    flight: FlightResult | null
    flown?: string[]
    stars: string[]
    feedback: PlanFeedback | null
    events: { type: string, payload: Record<string, unknown> }[]
  }
  interface GameAction { id: string, type: string, idle?: boolean }
  interface GameRules {
    LEVELS: PlanLevel[]
    ERROR_TO_LEVEL: Record<string, string>
    distance: (a: { q: number, r: number }, b: { q: number, r: number }) => number
    legs: (variant: PlanVariant, plan: string[]) => number[]
    simulate: (variant: PlanVariant, plan: string[]) => FlightResult
    level: (s: GameState) => PlanLevel
    taskDef: (s: GameState) => PlanTask
    variant: (s: GameState) => PlanVariant
    step: (s: GameState) => PlanStepDef
    order: (s: GameState) => number[]
    hinted: (s: GameState) => boolean
    task: (key: string) => PlanTask
    goodActions: (s: GameState) => Set<string>
  }
  interface GameKernel {
    S: GameState
    on: (f: (event: string) => void) => void
    api: {
      version: number
      reset: (seed: number) => void
      snapshot: () => GameState
      restore: (s: GameState) => void
      step: (id: string) => boolean
      status: () => 'playing' | 'won'
      progress: () => number
      phase: () => string
      legalActions: () => GameAction[]
      structureWitness?: () => unknown
    }
  }
  interface Window {
    GAME_RULES: GameRules
    GAKernel: (rules: GameRules) => GameKernel
    __GA__: GameKernel['api']
  }
}
