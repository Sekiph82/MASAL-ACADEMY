import { defineStore } from 'pinia'
import { useQueen } from './queen'
import { emitTaskEvent, requestMasalSave } from '~/utils/masal-bridge'
import { getKernel } from '~/utils/kernel'

/*
 * A reactive picture of the rules engine (public/rules.js). Every button in the task card
 * and on the map sends one engine action; the screen is drawn from the state that comes back.
 */

const SAVE_KEY = 'hivebound:planner:v2'
let wired = false

export const usePlanner = defineStore('planner', {
  state: () => ({
    S: null as GameState | null,
    legal: [] as string[],
    /** The finished card is closed and the player is back in the hive world. */
    closed: false,
    /** Looking round the hive world between tasks. */
    roam: false,
    lastAction: '',
  }),

  getters: {
    active: s => !s.closed && !s.roam,
    level: s => window.GAME_RULES.level(s.S!),
    task: s => window.GAME_RULES.taskDef(s.S!),
    variant: s => window.GAME_RULES.variant(s.S!),
    step: s => window.GAME_RULES.step(s.S!),
    stage: s => s.S!.stage,
    /** Which of the twenty tasks this is. */
    number(s): number {
      return window.GAME_RULES.LEVELS.slice(0, s.S!.li).reduce((n, l) => n + l.tasks.length, 0) + s.S!.ti + 1
    },
    total: () => window.GAME_RULES.LEVELS.reduce((n, l) => n + l.tasks.length, 0),
  },

  actions: {
    sync() {
      const K = getKernel()
      this.S = K.api.snapshot()
      this.legal = K.api.legalActions().map(a => a.id)
    },
    load() {
      const K = getKernel()
      if (!wired) {
        wired = true
        K.on((event) => {
          this.sync()
          if (event !== 'step') return
          for (const e of this.S!.events) emitTaskEvent(e.type, e.payload)
          if (this.S!.done) this.unlockWorld()
          this.save()
        })
      }
      try {
        const d = JSON.parse(localStorage.getItem(SAVE_KEY) ?? 'null')
        if (d && d.v === 2 && window.GAME_RULES.LEVELS[d.state.li]) {
          // A flight cut short by closing the game starts again from the step before it.
          if (d.state.stage === 'replay') d.state.stage = 'story'
          if (d.state.stage === 'flying' || d.state.stage === 'running') d.state.stage = 'step'
          this.closed = d.closed === true
          K.api.restore(d.state)
        }
      }
      catch { /* start fresh */ }
      this.sync()
      // The first hive request is the planning task itself; free play starts after it.
      this.unlockWorld()
    },
    act(id: string) {
      this.lastAction = id
      getKernel().api.step(id)
    },
    save() {
      try {
        localStorage.setItem(SAVE_KEY, JSON.stringify({ v: 2, closed: this.closed, state: getKernel().api.snapshot() }))
      }
      catch { /* ignore */ }
      requestMasalSave()
    },
    /** The first hive request is done: free play goes on from the one after it. */
    unlockWorld() {
      const queen = useQueen()
      queen.done = Math.max(queen.done, 1)
      queen.save()
    },
    close() {
      this.closed = true
      this.save()
    },
    reset() {
      try {
        localStorage.removeItem(SAVE_KEY)
      }
      catch { /* ignore */ }
      this.closed = false
      this.lastAction = ''
      const K = getKernel()
      K.api.reset(K.S.seed + 1)
      this.sync()
    },
  },
})
