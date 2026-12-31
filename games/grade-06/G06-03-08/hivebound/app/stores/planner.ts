import { defineStore } from 'pinia'
import { useQueen } from './queen'
import { emitPlanAttempt, emitPlanCompleted, emitPlanStarted, requestMasalSave } from '~/utils/masal-bridge'

/*
 * The planning task in progress: read, watch the tried plan, find its weak point, lay out
 * your own on the map, give the reason, fly it, compare. The rules are in public/rules.js.
 */

const SAVE_KEY = 'hivebound:planner:v1'

export type PlanPhase = 'story' | 'replay' | 'replayed' | 'diagnose' | 'plan' | 'sentence' | 'flying' | 'failed' | 'compare' | 'done'

const PHASES: PlanPhase[] = ['story', 'replay', 'replayed', 'diagnose', 'plan', 'sentence', 'flying', 'failed', 'compare', 'done']

export const usePlanner = defineStore('planner', {
  state: () => ({
    /** Levels finished; the next one is LEVELS[level]. */
    level: 0,
    /** Which variant of the level is being played (counts up, never repeats in place). */
    round: 0,
    /** A mistake in this round: a similar task follows until one is solved alone. */
    helped: false,
    solved: 0,
    solvedAlone: 0,
    checks: 0,
    phase: 'story' as PlanPhase,
    plan: [] as string[],
    links: ['', ''] as string[],
    feedback: '',
    ownWords: '',
    /** Live counters while a bee is flying. */
    flight: { sun: 0, pouch: 0, delivered: 0 },
    started: false,
    /** The finished card is closed and the player is back in the hive world. */
    closed: false,
  }),

  getters: {
    levelDef(s): PlanLevel | undefined {
      return window.GAME_RULES.LEVELS[Math.min(s.level, window.GAME_RULES.LEVELS.length - 1)]
    },
    variant(): PlanVariant {
      const variants = this.levelDef!.variants
      return variants[this.round % variants.length]!
    },
    active(s): boolean {
      return !s.closed
    },
    tried(): PlanResult {
      return window.GAME_RULES.simulate(this.variant, this.variant.tried)
    },
    result(): PlanResult {
      return window.GAME_RULES.simulate(this.variant, this.plan)
    },
    diagnoseOptions(s): PlanOption[] {
      return window.GAME_RULES.shuffled(window.GAME_RULES.DIAGNOSE, s.round)
    },
    evaluateOptions(s): PlanOption[] {
      return window.GAME_RULES.shuffled(window.GAME_RULES.EVALUATE, s.round + 2)
    },
    sentenceOptions(s): PlanOption[][] {
      return window.GAME_RULES.SENTENCE.map((list, i) => window.GAME_RULES.shuffled(list, s.round + i * 2 + 1))
    },
  },

  actions: {
    load() {
      try {
        const d = JSON.parse(localStorage.getItem(SAVE_KEY) ?? 'null')
        if (!d || d.v !== 1) return
        this.level = d.level ?? 0
        this.round = d.round ?? 0
        this.helped = d.helped === true
        this.solved = d.solved ?? 0
        this.solvedAlone = d.solvedAlone ?? 0
        this.checks = d.checks ?? 0
        this.closed = d.closed === true
        this.ownWords = String(d.ownWords ?? '').slice(0, 300)
        const flowers = new Set([...this.variant.flowers.map(f => f.id), 'hive'])
        this.plan = Array.isArray(d.plan) ? d.plan.filter((x: string) => flowers.has(x)) : []
        // A flight cut short by closing the game starts again from the step before it.
        const phase: PlanPhase = PHASES.includes(d.phase) ? d.phase : 'story'
        this.phase = phase === 'replay' ? 'story' : phase === 'flying' ? 'plan' : phase
        this.started = d.started === true
      }
      catch { /* start fresh */ }
    },
    save() {
      try {
        const { level, round, helped, solved, solvedAlone, checks, phase, plan, closed, ownWords, started } = this
        localStorage.setItem(SAVE_KEY, JSON.stringify({ v: 1, level, round, helped, solved, solvedAlone, checks, phase, plan, closed, ownWords, started }))
      }
      catch { /* ignore */ }
      requestMasalSave()
    },
    reset() {
      try {
        localStorage.removeItem(SAVE_KEY)
      }
      catch { /* ignore */ }
      this.$reset()
    },
    go(phase: PlanPhase) {
      this.phase = phase
      this.feedback = ''
      this.save()
    },
    /** One checked action: recorded, and a mistake marks the round as helped. */
    check(stepId: string, response: string, ok: boolean, errorCode: string) {
      this.checks++
      emitPlanAttempt(this.levelDef!.id, `${this.levelDef!.id}:r${this.round}`, stepId, ok, ok ? null : errorCode, this.helped ? 1 : 0, response)
      if (!ok) this.helped = true
    },
    watch() {
      if (!this.started) {
        this.started = true
        emitPlanStarted(this.levelDef!.id)
      }
      this.flight = { sun: 0, pouch: 0, delivered: 0 }
      this.go('replay')
    },
    diagnose(id: string) {
      const option = window.GAME_RULES.DIAGNOSE.find(o => o.id === id)!
      this.check('problem', id, !!option.ok, 'E_PROBLEM_MISREAD')
      if (option.ok) this.go('plan')
      else {
        this.feedback = option.feedback!
        this.save()
      }
    },
    addStop(stop: string) {
      if (this.phase !== 'plan' || this.plan.length >= 8) return
      if (this.plan[this.plan.length - 1] === stop || (!this.plan.length && stop === 'hive')) return
      this.plan.push(stop)
      this.save()
    },
    undo() {
      this.plan.pop()
      this.save()
    },
    clearPlan() {
      this.plan = []
      this.save()
    },
    toSentence() {
      if (!this.plan.some(s => s !== 'hive')) return
      this.links = ['', '']
      this.go('sentence')
    },
    setLink(slot: number, id: string) {
      this.links[slot] = id
      this.feedback = ''
    },
    fly() {
      const picked = this.links.map((id, i) => window.GAME_RULES.SENTENCE[i]!.find(o => o.id === id))
      if (picked.some(o => !o)) return
      const wrong = picked.find(o => !o!.ok)
      this.check('reason', this.links.join('+'), !wrong, 'E_LINK_WORD')
      if (wrong) {
        this.feedback = wrong.feedback!
        this.save()
        return
      }
      this.flight = { sun: 0, pouch: 0, delivered: 0 }
      this.go('flying')
    },
    reachStop(step: PlanStep) {
      this.flight = { sun: step.sun, pouch: step.pouch, delivered: step.delivered }
    },
    flightEnded() {
      if (this.phase === 'replay') return this.go('replayed')
      if (this.phase !== 'flying') return
      const result = this.result
      this.check('plan', this.plan.join('>'), !result.error, result.error ?? '')
      if (result.error) {
        this.go('failed')
        this.feedback = window.GAME_RULES.FLIGHT_FEEDBACK[result.error]!
      }
      else this.go('compare')
    },
    evaluate(id: string) {
      const option = window.GAME_RULES.EVALUATE.find(o => o.id === id)!
      this.check('evaluate', id, !!option.ok, 'E_PLAN_EVALUATION')
      if (!option.ok) {
        this.feedback = option.feedback!
        this.save()
        return
      }
      this.solved++
      if (!this.helped) this.solvedAlone++
      if (!this.helped) emitPlanCompleted(this.levelDef!.id, this.solved, this.solved, this.solvedAlone)
      this.go('done')
    },
    /** After the finished card: a similar task if this one needed help, otherwise the next level. */
    proceed() {
      if (this.helped) {
        this.round++
        this.helped = false
      }
      else if (this.level + 1 < window.GAME_RULES.LEVELS.length) {
        this.level++
        this.round = 0
        this.solved = 0
        this.solvedAlone = 0
        this.started = false
      }
      else {
        // The first hive request is this task: free play goes on from the one after it.
        const queen = useQueen()
        queen.done = Math.max(queen.done, this.level + 1)
        queen.save()
        this.closed = true
        this.save()
        return
      }
      this.plan = []
      this.ownWords = ''
      this.go('story')
    },
  },
})
