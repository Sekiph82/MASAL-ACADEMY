import { defineStore } from 'pinia'
import { track } from '~/utils/analytics'
import { hexDistance, hexKey } from '~/utils/hex'
import { isGoldenSpot } from '~/utils/golden'
import { KEEPSAKES } from '~/utils/keepsakes'
import { type Goal, type RequestDef, requestAt, CHAPTER_ONE, STORY } from '~/utils/requests'
import { SPECIES } from '~/utils/species'
import { boardTransferFeedback, routeTransferFeedback } from '~/utils/transfer-feedback'
import { FRESH_TRANSFER_SCENARIOS, transferExpectedPlan, transferResultKeys } from '~/utils/fresh-transfer'
import { ALL_RESOURCES, type Amounts, BUILDINGS, RESOURCE_INFO, formatAmounts } from '~/utils/resources'
import { HOME, POI_BY_ID, useWorldData } from '~/utils/world'
import { useColony } from './colony'
import { useGame } from './game'
import { useHive } from './hive'
import { LEARNING_TASK_BY_ID } from '~/utils/learning-tasks'
import { emitGameCompleted, emitTaskAttempt, emitTaskCompleted, emitTaskStarted, requestMasalSave } from '~/utils/masal-bridge'

/*
 * The Queen's requests: one at a time, handed in at the Queen with F. Deliveries are taken
 * from the store; other goals (build, befriend, visit) just need to be true.
 */

const SAVE_KEY = 'hivebound:queen:v1'
/** The store can't grow past this much extra room from the Queen's thanks. */
const MAX_BONUS_STORAGE = 160
/** The short route stays in the home meadow; the sunflower is revealed beyond this radius. */
const SHORT_ROUTE_RADIUS = 3

export interface LearningTaskResult {
  attempts: number
  firstCorrect: boolean | null
  correct: boolean
  selectedOptionId?: string
  errorCode?: string
  writingResponse?: string
  writingRubricChecks?: boolean[]
}
function readLearningTaskResults(value: unknown): Record<string, LearningTaskResult> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {}
  const clean: Record<string, LearningTaskResult> = {}
  for (const [id, raw] of Object.entries(value as Record<string, unknown>)) {
    if (!LEARNING_TASK_BY_ID.has(id) || !raw || typeof raw !== 'object') continue
    const row = raw as Record<string, unknown>
    const attempts = Number.isSafeInteger(row.attempts) && (row.attempts as number) > 0 ? row.attempts as number : 0
    if (!attempts) continue
    clean[id] = {
      attempts,
      firstCorrect: typeof row.firstCorrect === 'boolean' ? row.firstCorrect : null,
      correct: row.correct === true,
      ...(typeof row.selectedOptionId === 'string' && /^[A-C]$/.test(row.selectedOptionId) ? { selectedOptionId: row.selectedOptionId } : {}),
      ...(typeof row.errorCode === 'string' && /^E_[A-Z0-9_]{1,40}$/.test(row.errorCode) ? { errorCode: row.errorCode } : {}),
      ...(typeof row.writingResponse === 'string' ? { writingResponse: row.writingResponse.slice(0, 500) } : {}),
      ...(Array.isArray(row.writingRubricChecks) ? { writingRubricChecks: row.writingRubricChecks.slice(0, 3).map(v => v === true) } : {}),
    }
  }
  return clean
}

export interface GoalLine {
  label: string
  have: number
  need: number
  done: boolean
  /** A resource icon to show, for deliveries. */
  resource?: keyof typeof RESOURCE_INFO
}

type ReflectionCheckId = 'routeEvidence' | 'boxTransfer' | 'boardsTransfer' | 'boardsReason' | 'freshTransfer' | 'freshTransferMatches' | 'freshTransferPlanCheck' | 'freshTransferMethod' | 'freshTransferRetry' | 'freshTransferRetryMatches' | 'freshTransferRetryPlanCheck' | 'freshTransferRetryMethod'
interface ReflectionCheckEvidence {
  attempts: number
  correctAttempts: number
  firstCorrect: boolean | null
}
type HabitatCheckId = 'inquiryQuestion' | 'gameObservation' | 'sourceInference' | 'sourceCheck' | 'sourceCompare' | 'evidenceLimit' | 'newContextTransfer' | 'transferEvidence' | 'transferInference' | 'transferRetest'
type HabitatCheckEvidence = Record<HabitatCheckId, ReflectionCheckEvidence>
function emptyHabitatCheckEvidence(): HabitatCheckEvidence {
  return {
    inquiryQuestion: { attempts: 0, correctAttempts: 0, firstCorrect: null },
    gameObservation: { attempts: 0, correctAttempts: 0, firstCorrect: null },
    sourceInference: { attempts: 0, correctAttempts: 0, firstCorrect: null },
    sourceCheck: { attempts: 0, correctAttempts: 0, firstCorrect: null },
    sourceCompare: { attempts: 0, correctAttempts: 0, firstCorrect: null },
    evidenceLimit: { attempts: 0, correctAttempts: 0, firstCorrect: null },
    newContextTransfer: { attempts: 0, correctAttempts: 0, firstCorrect: null },
    transferEvidence: { attempts: 0, correctAttempts: 0, firstCorrect: null },
    transferInference: { attempts: 0, correctAttempts: 0, firstCorrect: null },
    transferRetest: { attempts: 0, correctAttempts: 0, firstCorrect: null },
  }
}
function readHabitatCheckEvidence(value: unknown): HabitatCheckEvidence {
  const clean = emptyHabitatCheckEvidence()
  if (!value || typeof value !== 'object') return clean
  for (const key of Object.keys(clean) as HabitatCheckId[]) {
    const row = (value as Record<string, unknown>)[key]
    if (!row || typeof row !== 'object') continue
    const item = row as Record<string, unknown>
    const attempts = Number.isSafeInteger(item.attempts) && (item.attempts as number) >= 0 ? item.attempts as number : 0
    const correctAttempts = Number.isSafeInteger(item.correctAttempts) && (item.correctAttempts as number) >= 0 ? Math.min(item.correctAttempts as number, attempts) : 0
    clean[key] = { attempts, correctAttempts, firstCorrect: attempts > 0 && typeof item.firstCorrect === 'boolean' ? item.firstCorrect : null }
  }
  return clean
}
type ReflectionEvidence = Record<ReflectionCheckId, ReflectionCheckEvidence>

function emptyReflectionEvidence(): ReflectionEvidence {
  return {
    routeEvidence: { attempts: 0, correctAttempts: 0, firstCorrect: null },
    boxTransfer: { attempts: 0, correctAttempts: 0, firstCorrect: null },
    boardsTransfer: { attempts: 0, correctAttempts: 0, firstCorrect: null },
    boardsReason: { attempts: 0, correctAttempts: 0, firstCorrect: null },
    freshTransfer: { attempts: 0, correctAttempts: 0, firstCorrect: null },
    freshTransferMatches: { attempts: 0, correctAttempts: 0, firstCorrect: null },
    freshTransferPlanCheck: { attempts: 0, correctAttempts: 0, firstCorrect: null },
    freshTransferMethod: { attempts: 0, correctAttempts: 0, firstCorrect: null },
    freshTransferRetry: { attempts: 0, correctAttempts: 0, firstCorrect: null },
    freshTransferRetryMatches: { attempts: 0, correctAttempts: 0, firstCorrect: null },
    freshTransferRetryPlanCheck: { attempts: 0, correctAttempts: 0, firstCorrect: null },
    freshTransferRetryMethod: { attempts: 0, correctAttempts: 0, firstCorrect: null },
  }
}

function readReflectionEvidence(value: unknown): ReflectionEvidence {
  const clean = emptyReflectionEvidence()
  if (!value || typeof value !== 'object') return clean
  for (const key of Object.keys(clean) as ReflectionCheckId[]) {
    const item = (value as Record<string, unknown>)[key]
    if (!item || typeof item !== 'object') continue
    const row = item as Record<string, unknown>
    const attempts = Number.isSafeInteger(row.attempts) && (row.attempts as number) >= 0 ? row.attempts as number : 0
    const correctAttempts = Number.isSafeInteger(row.correctAttempts) && (row.correctAttempts as number) >= 0 ? Math.min(row.correctAttempts as number, attempts) : 0
    clean[key] = {
      attempts,
      correctAttempts,
      firstCorrect: attempts > 0 && typeof row.firstCorrect === 'boolean' ? row.firstCorrect : null,
    }
  }
  return clean
}

export const useQueen = defineStore('queen', {
  state: () => ({
    /** How many requests have been handed in. */
    done: 0,
    /** Requests whose map reveal has already happened. */
    revealed: [] as string[],
    /** What you've flown home yourself since the current request started ('bring' goals). */
    brought: {} as Amounts,
    /** Distinct nearby, non-sunflower nectar patches gathered for the short route. */
    planPatches: [] as string[],
    /** Learner's route choice for the first request. The chosen route must match play evidence. */
    planRoute: null as null | 'near' | 'sunflower',
    /** Evidence for the selected route starts at the moment that route is chosen. */
    planRoutePatchBaseline: [] as string[],
    planRouteSunflowerBaseline: 0,
    /** Nectar personally gathered from the one high-yield sunflower for the first request's long route. */
    planSunflowerNectar: 0,
    /** Whether the learner has seen the first flower patch run out during this request. */
    planPatchRanOut: false,
    /** Little wishes done before chapter two existed (older saves), still counted in the level. */
    extraLevels: 0,
    /** The end-of-story thank-you has been shown (saved, so it only ever appears once). */
    thanked: false,
    /** UI: the thank-you card is open. Not saved. */
    showThanks: false,
    /** Selected route and explanation choices for the current request. */
    planDraft: '',
    /** Learner's separate explanation of why the observed plan worked. */
    planReason: '',
    /** Structured claim-evidence-link check for the route the learner actually completed. */
    planEvidenceChoice: '' as string,
    planLinkChoice: '' as string,
    planCheckFeedback: '',
    planCheckPassed: false,
    /** Learner-owned checklist for reviewing the written plan; never treated as a score. */
    planReviewItems: [] as string[],
    /** New-context transfer responses for the existing first-request reflection. */
    transferNearBoxes: '' as string,
    transferFarBoxes: '' as string,
    transferChoice: '' as string,
    transferWhy: '' as string,
    transferReason: '',
    /** Self-review of the first new-context explanation; reset whenever its text changes. */
    transferReviewItems: [] as string[],
    transferFeedback: '',
    /** Failed checks in this reflection only; never persisted as progress or mastery. */
    transferAttempts: 0,
    transferPassed: false,
    /** Distinct transfer: distribute four cards to each of two boards with one large box available. */
    transferBoardsSmallTrips: '' as string,
    transferBoardsMixedSmallTrips: '' as string,
    transferBoardsChoice: '' as string,
    transferBoardsWhy: '' as string,
    transferBoardsReason: '',
    transferBoardsReasonFeedback: '',
    transferBoardsReasonPassed: false,
    /** Self-review of the two-destination explanation; reset whenever its text changes. */
    transferBoardsReviewItems: [] as string[],
    transferBoardsFeedback: '',
    transferBoardsAttempts: 0,
    transferBoardsPassed: false,
    /** New, no-hint transfer check in an unfamiliar setting; only aggregate evidence is persisted. */
    freshTransferPlan: '' as string,
    freshTransferNearMatch: '' as string,
    freshTransferFarMatch: '' as string,
    freshTransferReason: '' as string,
    freshTransferSecondReason: '' as string,
    freshTransferFeedback: '',
    freshTransferPassed: false,
    /** Only exposed after an incorrect first response; the worked repair precedes this new item. */
    freshTransferRetryStarted: false,
    freshTransferRetryPlan: '' as string,
    freshTransferRetryNearMatch: '' as string,
    freshTransferRetryFarMatch: '' as string,
    freshTransferRetryReason: '' as string,
    freshTransferRetrySecondReason: '' as string,
    freshTransferRetryFeedback: '',
    freshTransferRetryPassed: false,
    /** Scenario variants rotate by anonymous check count; the retry always uses another context. */
    freshTransferScenarioIndex: 0,
    freshTransferRetryScenarioIndex: 1,
    /** Anonymous counts for completed checks; no response text or learner identity is stored. */
    reflectionEvidence: emptyReflectionEvidence() as ReflectionEvidence,
    /** Original, game-world observation checks; not MEB items or official mastery evidence. */
    habitatCheckEvidence: emptyHabitatCheckEvidence() as HabitatCheckEvidence,
    /** Per-story academic response records; writing stays in this device's local save only. */
    learningTaskResults: {} as Record<string, LearningTaskResult>,
    learningTaskDrafts: {} as Record<string, string>,
    learningTaskSelections: {} as Record<string, string>,
    learningTaskFeedback: {} as Record<string, string>,
    learningTaskRubricDrafts: {} as Record<string, boolean[]>,
    /** Set when the player tries to hand in a ready story request before its Turkish check. */
    learningTaskGatePending: false,
    habitatInquiryQuestionChoice: '',
    habitatInquiryQuestionFeedback: '',
    habitatObservationChoice: '',
    habitatSourceChoice: '',
    habitatSourceCheckChoice: '',
    habitatSourceCompareChoice: '',
    habitatEvidenceLimitChoice: '',
    habitatTransferChoice: '',
    habitatTransferEvidenceChoice: '',
    habitatTransferInferenceChoice: '',
    habitatTransferRetestChoice: '',
    habitatObservationFeedback: '',
    habitatSourceFeedback: '',
    habitatSourceCheckFeedback: '',
    habitatSourceCompareFeedback: '',
    habitatEvidenceLimitFeedback: '',
    habitatTransferFeedback: '',
    habitatTransferEvidenceFeedback: '',
    habitatTransferInferenceFeedback: '',
    habitatTransferRetestFeedback: '',
    planNotes: {} as Record<string, string>,
    showPlan: false,
  }),

  getters: {
    current(s): RequestDef {
      return requestAt(s.done)
    },
    /** 1 + requests completed: a gentle measure of how far the hive has come. */
    hiveLevel(s) {
      return s.done + s.extraLevels + 1
    },
    inChapterOne(s) {
      return s.done < CHAPTER_ONE.length
    },
    /** The feast (end of chapter one) lifts the mist: the land beyond opens up. */
    mistLifted(s) {
      return s.done >= CHAPTER_ONE.length
    },
    /** Completion must survive reload from anonymous saved evidence, not transient UI flags. */
    freshTransferComplete(s) {
      return s.reflectionEvidence.freshTransfer.firstCorrect === false
        ? s.reflectionEvidence.freshTransferRetry.correctAttempts > 0 && s.reflectionEvidence.freshTransferRetryMethod.correctAttempts > 0
        : s.reflectionEvidence.freshTransfer.correctAttempts > 0 && s.reflectionEvidence.freshTransferMethod.correctAttempts > 0
    },
    freshTransferScenario(s) {
      return FRESH_TRANSFER_SCENARIOS[s.freshTransferScenarioIndex % FRESH_TRANSFER_SCENARIOS.length]!
    },
    freshTransferRetryScenario(s) {
      return FRESH_TRANSFER_SCENARIOS[s.freshTransferRetryScenarioIndex % FRESH_TRANSFER_SCENARIOS.length]!
    },
    /** Both chapters handed in: only little wishes remain. */
    storyDone(s) {
      return s.done >= STORY.length
    },
    selectedRouteProgress(s) {
      if (s.planRoute === 'near') return Math.min(2, s.planPatches.filter(key => !s.planRoutePatchBaseline.includes(key)).length)
      if (s.planRoute === 'sunflower') return Math.min(6, Math.max(0, s.planSunflowerNectar - s.planRouteSunflowerBaseline))
      return 0
    },
  },

  actions: {
    load() {
      try {
        const raw = localStorage.getItem(SAVE_KEY)
        if (raw) {
          const d = JSON.parse(raw) as { v?: number, done?: number, revealed?: string[], brought?: Amounts, extraLevels?: number, thanked?: boolean, planNotes?: Record<string, string>, planPatches?: string[], planRoute?: 'near' | 'sunflower' | null, planRoutePatchBaseline?: string[], planRouteSunflowerBaseline?: number, planSunflowerNectar?: number, planPatchRanOut?: boolean, reflectionEvidence?: unknown, habitatCheckEvidence?: unknown, learningTaskResults?: unknown }
          this.thanked = d.thanked ?? false
          this.done = d.done ?? 0
          this.revealed = d.revealed ?? []
          this.brought = d.brought ?? {}
          this.extraLevels = d.extraLevels ?? 0
          this.planNotes = d.planNotes ?? {}
          this.reflectionEvidence = readReflectionEvidence(d.reflectionEvidence)
          this.habitatCheckEvidence = readHabitatCheckEvidence(d.habitatCheckEvidence)
          this.learningTaskResults = readLearningTaskResults(d.learningTaskResults)
          this.freshTransferPassed = this.reflectionEvidence.freshTransfer.correctAttempts > 0
          this.freshTransferRetryPassed = this.reflectionEvidence.freshTransferRetry.correctAttempts > 0
          this.planPatches = (d.planPatches ?? []).filter((key) => {
            const tile = useWorldData().byKey.get(key)
            return !!tile && tile.poi !== 'sunflower' && hexDistance(tile, HOME) <= SHORT_ROUTE_RADIUS
          })
          this.planSunflowerNectar = d.planSunflowerNectar ?? 0
          this.planRoute = d.planRoute === 'near' || d.planRoute === 'sunflower' ? d.planRoute : null
          // Older saves lack a choice timestamp. Treat their existing harvest as pre-choice
          // evidence so selecting a route cannot retroactively complete its strategy.
          this.planRoutePatchBaseline = (d.planRoutePatchBaseline ?? (this.planRoute ? this.planPatches : [])).filter(key => this.planPatches.includes(key))
          this.planRouteSunflowerBaseline = d.planRouteSunflowerBaseline ?? (this.planRoute ? this.planSunflowerNectar : 0)
          this.planPatchRanOut = d.planPatchRanOut ?? false
          // Saves from before chapter two: anyone already on little wishes goes back to start
          // chapter two, keeping the wishes they did as hive levels.
          if (!d.v && this.done > CHAPTER_ONE.length) {
            this.extraLevels += this.done - CHAPTER_ONE.length
            this.done = CHAPTER_ONE.length
            this.brought = {}
          }
        }
      }
      catch { /* start fresh */ }
      // Finished the story before the thank-you existed: show it once now.
      if (this.storyDone && !this.thanked) this.finishStory()
      this.startCurrent()
    },
    save() {
      try {
        localStorage.setItem(SAVE_KEY, JSON.stringify({ v: 6, done: this.done, revealed: this.revealed, brought: this.brought, extraLevels: this.extraLevels, thanked: this.thanked, planNotes: this.planNotes, planPatches: this.planPatches, planRoute: this.planRoute, planRoutePatchBaseline: this.planRoutePatchBaseline, planRouteSunflowerBaseline: this.planRouteSunflowerBaseline, planSunflowerNectar: this.planSunflowerNectar, planPatchRanOut: this.planPatchRanOut, reflectionEvidence: this.reflectionEvidence, habitatCheckEvidence: this.habitatCheckEvidence, learningTaskResults: this.learningTaskResults }))
      }
      catch { /* ignore */ }
      requestMasalSave()
    },
    reset() {
      try {
        localStorage.removeItem(SAVE_KEY)
      }
      catch { /* ignore */ }
      this.done = 0
      this.revealed = []
      this.brought = {}
      this.extraLevels = 0
      this.thanked = false
      this.showThanks = false
      this.planDraft = ''
      this.planReason = ''
      this.transferNearBoxes = ''
      this.transferFarBoxes = ''
      this.habitatCheckEvidence = emptyHabitatCheckEvidence()
      this.learningTaskResults = {}
      this.learningTaskDrafts = {}
      this.learningTaskSelections = {}
      this.learningTaskFeedback = {}
      this.learningTaskRubricDrafts = {}
      this.learningTaskGatePending = false
      this.habitatInquiryQuestionChoice = ''
      this.habitatInquiryQuestionFeedback = ''
      this.habitatObservationChoice = ''
      this.habitatSourceChoice = ''
      this.habitatSourceCheckChoice = ''
      this.habitatSourceCompareChoice = ''
      this.habitatEvidenceLimitChoice = ''
      this.habitatTransferChoice = ''
      this.habitatTransferEvidenceChoice = ''
      this.habitatTransferInferenceChoice = ''
      this.habitatTransferRetestChoice = ''
      this.habitatObservationFeedback = ''
      this.habitatSourceFeedback = ''
      this.habitatSourceCheckFeedback = ''
      this.habitatSourceCompareFeedback = ''
      this.habitatEvidenceLimitFeedback = ''
      this.habitatTransferFeedback = ''
      this.habitatTransferEvidenceFeedback = ''
      this.habitatTransferInferenceFeedback = ''
      this.habitatTransferRetestFeedback = ''
      this.transferChoice = ''
      this.transferWhy = ''
      this.transferReason = ''
      this.transferFeedback = ''
      this.transferAttempts = 0
      this.transferPassed = false
      this.transferBoardsSmallTrips = ''
      this.transferBoardsMixedSmallTrips = ''
      this.transferBoardsChoice = ''
      this.transferBoardsWhy = ''
      this.transferBoardsReason = ''
      this.transferBoardsReasonFeedback = ''
      this.transferBoardsReasonPassed = false
      this.transferBoardsFeedback = ''
      this.transferBoardsAttempts = 0
      this.transferBoardsPassed = false
      this.freshTransferPlan = ''
      this.freshTransferNearMatch = ''
      this.freshTransferFarMatch = ''
      this.freshTransferReason = ''
      this.freshTransferSecondReason = ''
      this.freshTransferFeedback = ''
      this.freshTransferPassed = false
      this.freshTransferRetryStarted = false
      this.freshTransferRetryPlan = ''
      this.freshTransferRetryNearMatch = ''
      this.freshTransferRetryFarMatch = ''
      this.freshTransferRetryReason = ''
      this.freshTransferRetrySecondReason = ''
      this.freshTransferRetryFeedback = ''
      this.freshTransferRetryPassed = false
      this.freshTransferScenarioIndex = 0
      this.freshTransferRetryScenarioIndex = 1
      this.reflectionEvidence = emptyReflectionEvidence()
      this.planNotes = {}
      this.planPatches = []
      this.planRoute = null
      this.planRoutePatchBaseline = []
      this.planRouteSunflowerBaseline = 0
      this.planSunflowerNectar = 0
      this.planPatchRanOut = false
      this.showPlan = false
      this.startCurrent()
    },

    /** Progress on each goal of the current request. Reads live store / colony / map state. */
    lines(): GoalLine[] {
      const out: GoalLine[] = []
      for (const g of this.current.goals) out.push(...this.goalLines(g))
      if (this.current.askForPlan) {
        const routeProgress = this.selectedRouteProgress
        const routeNeed = this.planRoute === 'near' ? 2 : 6
        const routeName = this.planRoute === 'near' ? 'Kısa yol' : this.planRoute === 'sunflower' ? 'Ayçiçeği yolu' : 'Toplama yolunu seç'
        const routeMeasure = this.planRoute === 'near' ? 'farklı yakın çiçeklikler' : 'ayçiçeği nektarı'
        out.push({
          label: this.planRoute ? `${routeName}: ${routeMeasure}` : routeName,
          have: routeProgress,
          need: this.planRoute ? routeNeed : 1,
          done: this.planRoute !== null && routeProgress >= routeNeed,
        })
      }
      return out
    },

    goalLines(g: Goal): GoalLine[] {
      const hive = useHive()
      switch (g.kind) {
        case 'bring':
          return ALL_RESOURCES.filter(r => g.amounts[r]).map((r) => {
            const need = g.amounts[r]!
            const have = Math.min(need, this.brought[r] ?? 0)
            return { label: `${RESOURCE_INFO[r].name[0]!.toLocaleUpperCase('tr-TR')}${RESOURCE_INFO[r].name.slice(1)} kovana getir`, have, need, done: have >= need, resource: r }
          })
        case 'deliver':
          return ALL_RESOURCES.filter(r => g.amounts[r]).map((r) => {
            const need = g.amounts[r]!
            const have = Math.min(need, hive.stock[r])
            return { label: RESOURCE_INFO[r].name, have, need, done: have >= need, resource: r }
          })
        case 'build': {
          const have = Object.values(hive.cells).some(c => c.building === g.building) ? 1 : 0
          return [{ label: `${BUILDINGS[g.building].name} kur`, have, need: 1, done: have >= 1 }]
        }
        case 'species': {
          const have = Math.min(g.count, useColony().bees.filter(b => b.species === g.species).length)
          const name = SPECIES[g.species].name
          return [{ label: g.count === 1 ? `${name} ile arkadaş ol` : `${g.count} ${name} ile arkadaş ol`, have, need: g.count, done: have >= g.count }]
        }
        case 'friends': {
          const have = Math.min(g.count, useColony().bees.length)
          return [{ label: g.count === 1 ? 'Bir yabani arıyla arkadaş ol' : `${g.count} arıyla arkadaş ol`, have, need: g.count, done: have >= g.count }]
        }
        case 'visit': {
          const have = useGame().visitedPois.includes(g.poi) ? 1 : 0
          return [{ label: `${POI_BY_ID[g.poi].name} bölgesini ziyaret et`, have, need: 1, done: have >= 1 }]
        }
      }
    },

    ready() {
      return this.lines().every(l => l.done)
    },

    /** Start route evidence from this choice; earlier gathering never counts retroactively. */
    choosePlanRoute(route: 'near' | 'sunflower') {
      if (!this.current.askForPlan) return false
      if (this.planRoute === route) return true
      const switched = this.planRoute !== null
      this.planRoute = route
      this.planRoutePatchBaseline = [...this.planPatches]
      this.planRouteSunflowerBaseline = this.planSunflowerNectar
      this.save()
      const prompt = route === 'near'
        ? 'Kısa yolu seçtin: bu seçimden sonra iki farklı yakın çiçeklikten nektar topla.'
        : 'Ayçiçeği yolunu seçtin: bu seçimden sonra uzak çiçeklikten altı damla nektar topla.'
      const message = switched ? `${prompt} Kesen nektar kaybolmadı; yeni yolun sayacı şimdi başlıyor.` : prompt
      useGame().announce(`Özlem Hoca: “${message} İstersen uçuş sırasında planını değiştirebilirsin.”`)
      useGame().toast(message)
      return true
    },

    /** Counts resources you've just unloaded at the hive, for 'bring' goals. */
    noteBrought(moved: Amounts) {
      if (!this.current.goals.some(g => g.kind === 'bring')) return
      for (const r of ALL_RESOURCES) if (moved[r]) this.brought[r] = (this.brought[r] ?? 0) + moved[r]!
      this.save()
    },

    notePlanPatch(resource: keyof typeof RESOURCE_INFO, tileKey: string, isSunflower = false) {
      if (!this.current.askForPlan || resource !== 'nectar') return
      if (isSunflower) this.planSunflowerNectar++
      else {
        const tile = useWorldData().byKey.get(tileKey)
        if (tile && hexDistance(tile, HOME) <= SHORT_ROUTE_RADIUS && !this.planPatches.includes(tileKey)) this.planPatches.push(tileKey)
      }
      this.save()
    },

    /** One-time feedback when a gathered flower patch is actually empty. */
    explainPlanPatchRanOut(tileKey: string) {
      if (!this.current.askForPlan || this.planPatchRanOut || !this.planPatches.includes(tileKey)) return false
      this.planPatchRanOut = true
      this.save()
      return true
    },

    /** F at the Queen: hand in if everything's ready, otherwise hear what's still needed. */
    talk() {
      const game = useGame()
      if (this.ready()) {
        if (this.current.askForPlan) {
          // Older saves may contain free-text notes; do not put that text back into a choice field.
          this.planDraft = ''
          this.planReason = ''
          this.planEvidenceChoice = ''
          this.planLinkChoice = ''
          this.planCheckFeedback = ''
          this.planCheckPassed = false
          this.planReviewItems = []
          this.transferNearBoxes = ''
          this.transferFarBoxes = ''
          this.transferChoice = ''
          this.transferWhy = ''
          this.transferReason = ''
          this.transferFeedback = ''
          this.transferAttempts = 0
          this.transferPassed = false
          this.transferReviewItems = []
          this.transferBoardsSmallTrips = ''
          this.transferBoardsMixedSmallTrips = ''
          this.transferBoardsChoice = ''
          this.transferBoardsWhy = ''
          this.transferBoardsReason = ''
          this.transferBoardsReasonFeedback = ''
          this.transferBoardsReasonPassed = false
          this.transferBoardsFeedback = ''
          this.transferBoardsAttempts = 0
          this.transferBoardsPassed = false
          this.transferBoardsReviewItems = []
          this.freshTransferScenarioIndex = this.reflectionEvidence.freshTransfer.attempts % FRESH_TRANSFER_SCENARIOS.length
          this.freshTransferRetryScenarioIndex = (this.freshTransferScenarioIndex + 1) % FRESH_TRANSFER_SCENARIOS.length
          this.freshTransferPlan = ''
          this.freshTransferNearMatch = ''
          this.freshTransferFarMatch = ''
          this.freshTransferFeedback = ''
          this.freshTransferPassed = false
          this.freshTransferRetryStarted = false
          this.freshTransferRetryPlan = ''
          this.freshTransferRetryNearMatch = ''
          this.freshTransferRetryFarMatch = ''
          this.freshTransferRetryFeedback = ''
          this.freshTransferRetryPassed = false
          this.showPlan = true
          const evidence = this.planRoute === 'near'
            ? `Rota seçtikten sonra kısa yolda ${this.selectedRouteProgress} farklı çiçeklik kullandın.`
            : `Ayçiçeği yolunu seçtikten sonra ${this.selectedRouteProgress} damla topladın.`
          game.announce(`Özlem Hoca: “${evidence} Arı Günlüğü’nde seçtiğin yolu destekleyen oyun kanıtını ve karar gerekçesini seçeneklerden işaretle.”`)
          return false
        }
        return this.handIn()
      }
      const missing = this.lines().filter(l => !l.done).map(l => {
        if (!l.resource) return l.label.toLocaleLowerCase('tr-TR')
        const amount = l.need - l.have
        const item = RESOURCE_INFO[l.resource].name.toLocaleLowerCase('tr-TR')
        return `${amount} ${item}${amount === 1 ? '' : ' daha'}`
      })
      game.announce(`Özlem Hoca: “${this.current.ask}” Henüz gerekenler: ${missing.join(', ')}.`)
      game.toast(`Daha gereken var: ${missing.join(', ')}`)
      return false
    },

    submitPlan() {
      if (!this.current.askForPlan || !this.planDraft || !this.planReason || !this.planCheckPassed || !this.transferPassed || !this.transferBoardsPassed || !this.transferBoardsReasonPassed || !this.freshTransferComplete) return false
      this.planNotes[this.current.id] = `Seçilen rota: ${this.planDraft === 'near' ? 'iki farklı yakın çiçeklik' : 'ayçiçeği'}; açıklama: ${this.planReason === 'route-counter' ? 'rotanın kendi sayacı altı damla hedefini gösterdi' : this.planReason}.\nOyun kanıtı: ${this.planEvidenceChoice === 'near-patches' ? 'iki farklı yakın çiçeklik sayacı' : 'ayçiçeğinden gelen nektar sayacı'}; hedef bağlantısı: ${this.planLinkChoice === 'six-goal' ? 'altı damla teslim hedefi' : this.planLinkChoice}.\nYeni bağlam 1 — yakın kutu ziyareti: ${this.transferNearBoxes}; uzak kutu ziyareti: ${this.transferFarBoxes}; seçilen plan: ${this.transferChoice === 'far' ? 'uzak kutu' : 'yakın kutular'}; kapasite açıklaması: ${this.transferWhy === 'capacity' ? 'uzak kutu tek seferde 5 kart taşır' : this.transferWhy}.\nYeni bağlam 2 — yalnız küçük kutular: ${this.transferBoardsSmallTrips} ziyaret; büyük kutu sonrası küçük kutular: ${this.transferBoardsMixedSmallTrips} ziyaret; seçilen plan: ${this.transferBoardsChoice === 'mixed' ? 'bir büyük ve küçük kutular' : 'yalnız küçük kutular'}; gerekçe: ${this.transferBoardsReason === 'one-large' ? 'büyük kutu bir panoya gereken 4 kartı tek ziyarette taşır, öteki pano için iki küçük ziyaret gerekir' : this.transferBoardsReason}.`
      this.showPlan = false
      this.save()
      return this.handIn()
    },

    /** Validate the learner's claim with route evidence and its link to the six-nectar goal. */
    checkPlanExplanation() {
      const expectedEvidence = this.planRoute === 'near' ? 'near-patches' : this.planRoute === 'sunflower' ? 'sunflower-six' : ''
      const expectedProgress = this.planRoute === 'near' ? 2 : this.planRoute === 'sunflower' ? 6 : Number.POSITIVE_INFINITY
      if (!expectedEvidence || this.selectedRouteProgress < expectedProgress) {
        this.planCheckPassed = false
        this.planCheckFeedback = 'Önce seçtiğin rotayı tamamla; sonra oyun sayacındaki kanıtı hedefle karşılaştır.'
        return false
      }
      this.planCheckPassed = this.planDraft === this.planRoute && this.planReason === 'route-counter' && this.planEvidenceChoice === expectedEvidence && this.planLinkChoice === 'six-goal'
      this.recordReflectionCheck('routeEvidence', this.planCheckPassed)
      this.planCheckFeedback = this.planCheckPassed
        ? 'Doğru: seçtiğin rotanın kendi sayacı altı damla hedefini karşıladığını gösteriyor.'
        : this.planDraft !== this.planRoute
          ? 'Seçtiğin rota, oyunda tamamladığın rotayla aynı olmalı.'
          : this.planEvidenceChoice !== expectedEvidence
          ? this.planRoute === 'near'
            ? 'Kısa rotada kanıt, ayçiçeği değil; iki farklı yakın çiçeklik sayacıdır.'
            : 'Ayçiçeği rotasında kanıt, yakın çiçeklik sayısı değil; ayçiçeğinden gelen nektar sayacıdır.'
          : this.planLinkChoice !== 'six-goal'
            ? 'Kanıtı hedefle ilişkilendir: seçtiğin yolun sayacı altı damla teslim hedefine ulaşıp ulaşmadığını gösterir.'
            : 'Rotanın kendi sayacını kullanarak altı damla hedefinin tamamlandığını açıkla.'
      return this.planCheckPassed
    },

    /** Check a new-context transfer before accepting the explanation. */
    checkTransfer() {
      const near = Number(this.transferNearBoxes)
      const far = Number(this.transferFarBoxes)
      if (!Number.isInteger(near) || !Number.isInteger(far) || this.transferNearBoxes === '' || this.transferFarBoxes === '') {
        this.transferFeedback = 'Yakın ve uzak kutu için bir ziyaret sayısı seç.'
        this.transferPassed = false
        return false
      }
      this.transferPassed = near === 3 && far === 1 && this.transferChoice === 'far' && this.transferWhy === 'capacity'
      this.recordReflectionCheck('boxTransfer', this.transferPassed)
      if (!this.transferPassed) this.transferAttempts++
      this.transferFeedback = this.transferPassed
        ? 'Doğru: yakın kutular 2’şer kart taşır ve 5 karta ulaşmak için 3 ziyaret gerekir. Uzak kutu 5 kartı tek ziyarette taşır.'
        : routeTransferFeedback(
            near !== 3 && far !== 1 ? 'both-counts' : near !== 3 ? 'near-count' : far !== 1 ? 'far-count' : this.transferChoice !== 'far' ? 'choice' : 'reason',
            this.transferAttempts,
          )
      return this.transferPassed
    },

    invalidateTransfer() {
      const wasPassed = this.transferPassed
      this.transferPassed = false
      this.transferFeedback = ''
      this.transferReviewItems = []
      // The second context is a later, less-scaffolded step. If the learner changes the
      // first answer after passing it, discard the later attempt so stale work cannot unlock it.
      if (wasPassed) {
        this.transferBoardsSmallTrips = ''
        this.transferBoardsMixedSmallTrips = ''
        this.transferBoardsChoice = ''
        this.transferBoardsWhy = ''
        this.transferBoardsReason = ''
        this.transferBoardsReasonFeedback = ''
        this.transferBoardsReasonPassed = false
        this.transferBoardsFeedback = ''
        this.transferBoardsAttempts = 0
        this.transferBoardsPassed = false
        this.transferBoardsReviewItems = []
      }
    },

    /** Check a different planning structure: distribute equal loads across two destinations with one limited large box. */
    checkBoardsTransfer() {
      const small = Number(this.transferBoardsSmallTrips)
      const mixedSmall = Number(this.transferBoardsMixedSmallTrips)
      if (!Number.isInteger(small) || !Number.isInteger(mixedSmall) || this.transferBoardsSmallTrips === '' || this.transferBoardsMixedSmallTrips === '') {
        this.transferBoardsFeedback = 'İki plan için de küçük kutu ziyaret sayısı seç.'
        this.transferBoardsPassed = false
        return false
      }
      this.transferBoardsPassed = small === 4 && mixedSmall === 2 && this.transferBoardsChoice === 'mixed' && this.transferBoardsWhy === 'mixed-capacity'
      this.recordReflectionCheck('boardsTransfer', this.transferBoardsPassed)
      if (!this.transferBoardsPassed) this.transferBoardsAttempts++
      this.transferBoardsFeedback = this.transferBoardsPassed
        ? 'Doğru: yalnız küçük kutularla her pano için iki ziyaret gerekir; tek büyük kutu bir panoya 4 kart götürür, öteki pano için iki küçük kutu ziyareti kalır. Toplam 3 ziyaret, 4’ten azdır.'
        : boardTransferFeedback(
            small !== 4 ? 'small-count' : mixedSmall !== 2 ? 'mixed-count' : this.transferBoardsChoice !== 'mixed' ? 'choice' : 'reason',
            this.transferBoardsAttempts,
          )
      return this.transferBoardsPassed
    },

    invalidateBoardsTransfer() {
      this.transferBoardsPassed = false
      this.transferBoardsFeedback = ''
      this.transferBoardsReason = ''
      this.transferBoardsReasonFeedback = ''
      this.transferBoardsReasonPassed = false
      this.transferBoardsReviewItems = []
    },

    checkBoardsReason() {
      this.transferBoardsReasonPassed = this.transferBoardsReason === 'one-large'
      this.recordReflectionCheck('boardsReason', this.transferBoardsReasonPassed)
      this.transferBoardsReasonFeedback = this.transferBoardsReasonPassed
        ? 'Doğru: büyük kutu bir panonun 4 kartını tek ziyarette götürür; diğer pano için iki küçük kutu ziyareti gerekir.'
        : 'Büyük kutunun kapasitesini ve yalnız bir panoya gidebildiğini birlikte düşün.'
      return this.transferBoardsReasonPassed
    },

    /** Check a no-hint, original new-context route problem after the guided practice. */
    checkFreshTransfer() {
      if (!this.freshTransferPlan || !this.freshTransferNearMatch || !this.freshTransferFarMatch || !this.freshTransferReason || !this.freshTransferSecondReason) {
        this.freshTransferPassed = false
        this.freshTransferFeedback = 'İki istasyonu sonuçlarıyla eşleştir, en kısa yeterli planı ve karar yöntemini seç.'
        return false
      }
      const scenario = this.freshTransferScenario
      const keys = transferResultKeys(scenario)
      const expectedPlan = transferExpectedPlan(scenario)
      const methodCorrect = this.freshTransferReason === 'capacity' && this.freshTransferSecondReason === 'round-trip'
      this.freshTransferPassed = this.freshTransferPlan === expectedPlan
        && this.freshTransferNearMatch === keys.near
        && this.freshTransferFarMatch === keys.far
        && methodCorrect
      const matchesCorrect = this.freshTransferNearMatch === keys.near && this.freshTransferFarMatch === keys.far
      const planCorrect = this.freshTransferPlan === expectedPlan
      this.recordReflectionCheck('freshTransferMethod', methodCorrect)
      this.recordReflectionCheck('freshTransfer', this.freshTransferPassed)
      this.recordReflectionCheck('freshTransferMatches', matchesCorrect)
      this.recordReflectionCheck('freshTransferPlanCheck', planCorrect)
      this.freshTransferFeedback = this.freshTransferPassed
        ? this.transferFeedbackForScenario(scenario, expectedPlan)
        : !matchesCorrect
          ? `Her istasyon için toplam kapasiteyi ve gidiş-dönüş adımlarını ayrı hesapla. Yakınlar: ${scenario.nearA} + ${scenario.nearB} = ${scenario.nearA + scenario.nearB} ${scenario.item}; (${scenario.nearADistance} + ${scenario.nearBDistance}) × 2 = ${(scenario.nearADistance + scenario.nearBDistance) * 2} adım. Uzak: ${scenario.far} ${scenario.item}; ${scenario.farDistance} × 2 = ${scenario.farDistance * 2} adım.`
          : !planCorrect
            ? this.transferPlanFeedback(scenario, expectedPlan, this.freshTransferPlan)
            : 'Karar gerekçesi eksik: önce her planın ihtiyacı karşılayıp karşılamadığını, sonra toplam gidiş-dönüş adımlarını karşılaştır.'
      return this.freshTransferPassed
    },

    invalidateFreshTransfer() {
      this.freshTransferPassed = false
      this.freshTransferFeedback = ''
      if (!this.freshTransferRetryPassed) {
        this.freshTransferRetryStarted = false
        this.freshTransferRetryPlan = ''
        this.freshTransferRetryNearMatch = ''
        this.freshTransferRetryFarMatch = ''
        this.freshTransferRetryReason = ''
        this.freshTransferRetrySecondReason = ''
        this.freshTransferRetryFeedback = ''
      }
    },

    startFreshTransferRetry() {
      this.freshTransferRetryStarted = true
      this.freshTransferRetryScenarioIndex = (this.freshTransferScenarioIndex + 1) % FRESH_TRANSFER_SCENARIOS.length
      this.freshTransferRetryPlan = ''
      this.freshTransferRetryNearMatch = ''
      this.freshTransferRetryFarMatch = ''
      this.freshTransferRetryReason = ''
      this.freshTransferRetrySecondReason = ''
      this.freshTransferRetryFeedback = ''
      this.freshTransferRetryPassed = false
    },

    checkFreshTransferRetry() {
      if (!this.freshTransferRetryPlan || !this.freshTransferRetryNearMatch || !this.freshTransferRetryFarMatch || !this.freshTransferRetryReason || !this.freshTransferRetrySecondReason) {
        this.freshTransferRetryPassed = false
        this.freshTransferRetryFeedback = 'İki istasyonu sonuçlarıyla eşleştir, en kısa yeterli planı ve karar yöntemini seç.'
        return false
      }
      const scenario = this.freshTransferRetryScenario
      const keys = transferResultKeys(scenario)
      const expectedPlan = transferExpectedPlan(scenario)
      const methodCorrect = this.freshTransferRetryReason === 'capacity' && this.freshTransferRetrySecondReason === 'round-trip'
      this.freshTransferRetryPassed = this.freshTransferRetryPlan === expectedPlan
        && this.freshTransferRetryNearMatch === keys.near
        && this.freshTransferRetryFarMatch === keys.far
        && methodCorrect
      const matchesCorrect = this.freshTransferRetryNearMatch === keys.near && this.freshTransferRetryFarMatch === keys.far
      const planCorrect = this.freshTransferRetryPlan === expectedPlan
      this.recordReflectionCheck('freshTransferRetryMethod', methodCorrect)
      this.recordReflectionCheck('freshTransferRetry', this.freshTransferRetryPassed)
      this.recordReflectionCheck('freshTransferRetryMatches', matchesCorrect)
      this.recordReflectionCheck('freshTransferRetryPlanCheck', planCorrect)
      this.freshTransferRetryFeedback = this.freshTransferRetryPassed
        ? this.transferFeedbackForScenario(scenario, expectedPlan)
        : !matchesCorrect
          ? `Her istasyon için toplam kapasiteyi ve gidiş-dönüş adımlarını ayrı hesapla. Yakınlar: ${scenario.nearA} + ${scenario.nearB} = ${scenario.nearA + scenario.nearB} ${scenario.item}; (${scenario.nearADistance} + ${scenario.nearBDistance}) × 2 = ${(scenario.nearADistance + scenario.nearBDistance) * 2} adım. Uzak: ${scenario.far} ${scenario.item}; ${scenario.farDistance} × 2 = ${scenario.farDistance * 2} adım.`
          : !planCorrect
            ? this.transferPlanFeedback(scenario, expectedPlan, this.freshTransferRetryPlan)
            : 'Karar gerekçesi eksik: önce her planın ihtiyacı karşılayıp karşılamadığını, sonra toplam gidiş-dönüş adımlarını karşılaştır.'
      return this.freshTransferRetryPassed
    },

    transferFeedbackForScenario(scenario: typeof FRESH_TRANSFER_SCENARIOS[number], expectedPlan: 'near' | 'far') {
      const nearCount = scenario.nearA + scenario.nearB
      const nearSteps = (scenario.nearADistance + scenario.nearBDistance) * 2
      const farSteps = scenario.farDistance * 2
      return expectedPlan === 'near'
        ? `Doğru: yakındaki istasyonlar toplam ${nearCount} ${scenario.item} sağlar; iki turun toplamı ${nearSteps} adımdır. Uzak istasyon ${scenario.far} ${scenario.item} sağlar ve gidiş-dönüş ${farSteps} adımdır. Yakın plan ihtiyacı karşılar ve daha kısadır.`
        : `Doğru: uzak istasyon ${scenario.far} ${scenario.item} sağlar ve gidiş-dönüş ${farSteps} adımdır. Yakın istasyonlar toplam ${nearCount} ${scenario.item} sağlar ve iki turun toplamı ${nearSteps} adımdır. Uzak plan ihtiyacı karşılayan en kısa plandır.`
    },

    transferPlanFeedback(scenario: typeof FRESH_TRANSFER_SCENARIOS[number], expectedPlan: 'near' | 'far', chosenPlan: string) {
      const nearCount = scenario.nearA + scenario.nearB
      const nearSteps = (scenario.nearADistance + scenario.nearBDistance) * 2
      const farSteps = scenario.farDistance * 2
      if (chosenPlan === 'single-near') return `Tek yakın istasyon ${scenario.nearA} ${scenario.item} taşır; ${scenario.need} ihtiyacını karşılamaz. İki yakın istasyonun toplamını kontrol et.`
      if (expectedPlan === 'near') return `Yakın istasyonlar ${nearCount} ${scenario.item} sağlar ve toplam ${nearSteps} adım sürer. Uzak rota ${farSteps} adımdır; iki planın toplamını karşılaştır.`
      return `Yakın istasyonlar ${nearCount} ${scenario.item} sağlar${nearCount < scenario.need ? `; ${scenario.need} ihtiyacı için yetmez` : ''}. Uzak plan ${farSteps} adımdır, yakın plan ${nearSteps} adımdır; yeterli kapasite ve toplam yolu birlikte karşılaştır.`
    },

    recordReflectionCheck(id: ReflectionCheckId, correct: boolean) {
      const evidence = this.reflectionEvidence[id]
      evidence.attempts++
      if (evidence.firstCorrect === null) evidence.firstCorrect = correct
      if (correct) evidence.correctAttempts++
      this.save()
    },

    /** Check original Hivebound observations while explicitly bounding what the fictional model proves. */
    checkHabitatInquiryQuestion() {
      const evidence = this.habitatCheckEvidence.inquiryQuestion
      if (evidence.firstCorrect === true) return true
      const correct = this.habitatInquiryQuestionChoice === 'pollinator-variety-importance'
      evidence.attempts++
      if (evidence.firstCorrect === null) evidence.firstCorrect = correct
      if (correct) evidence.correctAttempts++
      this.habitatInquiryQuestionFeedback = correct
        ? 'İyi araştırma sorusu: Oyundaki keşfin ardından güvenilir gerçek yaşam kaynaklarıyla bu soruyu araştırabilirsin.'
        : 'Araştırma sorusu, canlı çeşitliliği ile bitki yaşamı arasındaki gerçek ilişkiyi sorgulamalı; oyun çizimleri bunu tek başına yanıtlamaz.'
      this.save()
      return correct
    },

    /** Check original Hivebound observations while explicitly bounding what the fictional model proves. */
    checkHabitatObservation() {
      const evidence = this.habitatCheckEvidence.gameObservation
      if (evidence.firstCorrect === true) return true
      const correct = this.habitatObservationChoice === 'three-game-habitats'
      evidence.attempts++
      if (evidence.firstCorrect === null) evidence.firstCorrect = correct
      if (correct) evidence.correctAttempts++
      this.habitatObservationFeedback = correct
        ? 'Doğru gözlem: Bu oyun üç farklı arı türünü üç farklı oyun alanında gösteriyor.'
        : 'Tür ile oyun alanını birlikte karşılaştır. Bu tablo, oyunun çizdiği modeli anlatır.'
      this.save()
      return correct
    },

    /** Check a source-backed inference without presenting it as a real MEB item. */
    checkHabitatSourceInference() {
      const evidence = this.habitatCheckEvidence.sourceInference
      if (evidence.firstCorrect === true) return true
      const correct = this.habitatSourceChoice === 'pollinators-support-plants'
      evidence.attempts++
      if (evidence.firstCorrect === null) evidence.firstCorrect = correct
      if (correct) evidence.correctAttempts++
      this.habitatSourceFeedback = correct
        ? 'Kaynağa uygun çıkarım: farklı tozlaştırıcıların korunması çiçekli bitkilerin çoğalmasını ve biyoçeşitliliği destekleyebilir.'
        : this.habitatSourceChoice === 'only-honeybees'
          ? 'Kaynak, bal arılarının dışında da bombusları, soliter arıları ve başka tozlaştırıcıları sayıyor.'
          : 'Kaynak gerçek tozlaştırıcı çeşitliliğinden söz ediyor; oyundaki uydurma arı eşleşmeleri bu bilgiyi kanıtlamaz.'
      this.save()
      return correct
    },

    checkHabitatSourceMethod() {
      const evidence = this.habitatCheckEvidence.sourceCheck
      if (evidence.firstCorrect === true) return true
      const correct = this.habitatSourceCheckChoice === 'compare-source'
      evidence.attempts++
      if (evidence.firstCorrect === null) evidence.firstCorrect = correct
      if (correct) evidence.correctAttempts++
      this.habitatSourceCheckFeedback = correct
        ? 'Doğrulama yolu doğru: İddiayı başka bir güvenilir kaynakla veya uygun alan gözlemiyle karşılaştırmalısın.'
        : this.habitatSourceCheckChoice === 'trust-game'
          ? 'Oyun çizimi gerçek türler hakkında kaynak değildir; ayrı ve güvenilir kanıt gerekir.'
          : 'Bir cümleyi tekrar etmek iddianın doğruluğunu sınamaz; bağımsız kanıtla karşılaştır.'
      this.save()
      return correct
    },

    checkHabitatEvidenceLimit() {
      const evidence = this.habitatCheckEvidence.evidenceLimit
      if (evidence.firstCorrect === true) return true
      const correct = this.habitatEvidenceLimitChoice === 'needs-real-sources'
      evidence.attempts++
      if (evidence.firstCorrect === null) evidence.firstCorrect = correct
      if (correct) evidence.correctAttempts++
      this.habitatEvidenceLimitFeedback = correct
        ? 'Evet. Hayalî oyun modeli tek başına gerçek doğal yaşam hakkında kanıt değildir; bunun için güvenilir gerçek yaşam bilgileri gerekir.'
        : 'Oyundaki arı ve alanlar kurgu. Gerçek doğal yaşamla ilgili çıkarım için güvenilir gerçek yaşam bilgisi gerekir.'
      this.save()
      return correct
    },

    /** Apply the sourced pollinator-diversity idea to a new garden record without giving a mastery label. */
    checkHabitatNewContextTransfer() {
      const evidence = this.habitatCheckEvidence.newContextTransfer
      if (evidence.firstCorrect === true) return true
      const correct = this.habitatTransferChoice === 'garden-a'
      evidence.attempts++
      if (evidence.firstCorrect === null) evidence.firstCorrect = correct
      if (correct) evidence.correctAttempts++
      this.habitatTransferFeedback = correct
        ? 'A bahçesinin kaydında üç tozlaştırıcı grubu var. Bir grup yokken kayıtta başka gruplar da kalıyor; çeşitlilik, tozlaşmanın sürmesi için olası bir güvence olabilir. Bu küçük kayıt tek başına meyve verimini kanıtlamaz.'
        : this.habitatTransferChoice === 'garden-b'
          ? 'B bahçesinde yalnızca bir grup kaydedilmiş. O grup yoksa kayıtta başka bir tozlaştırıcı grubu görünmüyor; A bahçesinin verisini yeniden karşılaştır.'
          : 'İki kayıt aynı değil: A’da üç, B’de bir tozlaştırıcı grubu var. Önce çeşit sayısını karşılaştır; bu kayıt verim sonucunu tek başına kanıtlamaz.'
      this.save()
      return correct
    },

    checkHabitatTransferEvidence() {
      const evidence = this.habitatCheckEvidence.transferEvidence
      if (evidence.correctAttempts > 0) return true
      const correct = this.habitatTransferEvidenceChoice === 'garden-a'
      evidence.attempts++
      if (evidence.firstCorrect === null) evidence.firstCorrect = correct
      if (correct) evidence.correctAttempts++
      this.habitatTransferEvidenceFeedback = correct
        ? 'Kanıt doğru seçildi: A bahçesinin defterinde üç farklı grup, B bahçesinde bir grup kayıtlı. Şimdi bu sayının neyi desteklediğini seç.'
        : this.habitatTransferEvidenceChoice === 'garden-b'
          ? 'B defterinde yalnız bir grup var. Birden fazla grubun kaydedildiğini doğrudan gösteren satır A bahçesidir.'
          : 'Kayıtlar aynı değil: A’da üç, B’de bir grup yazıyor. Birden fazla grubu gösteren satırı seç.'
      this.save()
      return correct
    },

    checkHabitatTransferInference() {
      const evidence = this.habitatCheckEvidence.transferInference
      if (evidence.attempts > 0) return false
      const correct = this.habitatTransferInferenceChoice === 'possible-buffer'
      evidence.attempts++
      evidence.firstCorrect = correct
      if (correct) evidence.correctAttempts++
      this.habitatTransferInferenceFeedback = correct
        ? 'Çıkarım ölçülü: kayıt, bir grup görünmediğinde A’da başka grupların da kayıtlı olduğunu destekliyor; tek başına meyve verimini kanıtlamıyor.'
        : this.habitatTransferInferenceChoice === 'guaranteed-yield'
          ? 'Kayıt yalnızca hangi grupların gözlendiğini gösterir. Meyve veriminin kesin olduğunu kanıtlamaz; kanıtın söylediği sınırda kal.'
          : 'A kaydında üç grup var; birinin görülmemesi diğer iki grubun kayıtta bulunduğunu silmez. B kaydı yalnız bir grup gösteriyor.'
      this.save()
      return correct
    },

    checkHabitatTransferRetest() {
      const evidence = this.habitatCheckEvidence.transferRetest
      if (evidence.correctAttempts > 0) return true
      const correct = this.habitatTransferRetestChoice === 'garden-c'
      evidence.attempts++
      if (evidence.firstCorrect === null) evidence.firstCorrect = correct
      if (correct) evidence.correctAttempts++
      this.habitatTransferRetestFeedback = correct
        ? 'Yeni veriye aktarım doğru: C kaydında dört grup var; bir grup görülmese bile başka gruplar kayıtlı. Bu kayıt yine meyve verimini tek başına kanıtlamaz.'
        : this.habitatTransferRetestChoice === 'garden-d'
          ? 'D kaydında tek grup var. Bir grup gözlenmediğinde başka bir grubun kaldığını gösterecek veri C kaydında.'
          : 'Gözlem sayısı olası çeşitliliği gösterir; tek başına kesin ürün sonucu vermez. C ve D kayıtlarındaki grup sayılarını karşılaştır.'
      this.save()
      return correct
    },

      checkHabitatSourceComparison() {
        const evidence = this.habitatCheckEvidence.sourceCompare
        if (evidence.firstCorrect === true) return true
        const correct = this.habitatSourceCompareChoice === 'multiple-pollinators'
        evidence.attempts++
        if (evidence.firstCorrect === null) evidence.firstCorrect = correct
        if (correct) evidence.correctAttempts++
        this.habitatSourceCompareFeedback = correct
          ? 'İki kaynak da bal arılarının yanında başka tozlaştırıcıları anıyor. Bu ortak bilgi iddiayı destekler; oyundaki hayalî arıların gerçek habitatını kanıtlamaz.'
          : this.habitatSourceCompareChoice === 'honeybees-only'
            ? 'Bu sonuç kaynaklarla uyuşmuyor: ikisi de bal arıları dışında tozlaştırıcılardan söz ediyor.'
            : 'FAO kaynağı çiçekli bitkiler ile tozlaştırıcıların ilişkisini anlatıyor; bu, bütün bitkilerin aynı şekilde tozlaştığını söylemez.'
        this.save()
        return correct
      },

    invalidatePlanExplanation() {
      this.planCheckPassed = false
      this.planCheckFeedback = ''
      this.planReviewItems = []
    },

    invalidateTransferReview() {
      this.transferReviewItems = []
    },

    invalidateBoardsReview() {
      this.transferBoardsReasonPassed = false
      this.freshTransferPlan = ''
      this.freshTransferNearMatch = ''
      this.freshTransferFarMatch = ''
      this.freshTransferFeedback = ''
      this.freshTransferPassed = false
      this.freshTransferRetryStarted = false
      this.freshTransferRetryPlan = ''
      this.freshTransferRetryNearMatch = ''
      this.freshTransferRetryFarMatch = ''
      this.freshTransferRetryFeedback = ''
      this.freshTransferRetryPassed = false
      this.transferBoardsReasonFeedback = ''
      this.transferBoardsReviewItems = []
    },

    submitLearningChoice(taskId: string) {
      const task = LEARNING_TASK_BY_ID.get(taskId)
      const selectedId = this.learningTaskSelections[taskId]
      if (!task || !window.GAME_RULES.isTaskOpen(task.levelIndex, this.done, this.learningTaskGatePending) || !task.choiceOptions || !selectedId) return false
      const option = task.choiceOptions.find(item => item.id === selectedId)
      if (!option) return false
      const prior = this.learningTaskResults[taskId]
      if (prior?.correct) return false
      const correct = option.id === task.correctOptionId
      this.learningTaskResults[taskId] = {
        attempts: (prior?.attempts ?? 0) + 1,
        firstCorrect: prior ? prior.firstCorrect : correct,
        correct,
        selectedOptionId: option.id,
        ...(correct ? {} : { errorCode: option.errorCode ?? 'E_PLAN_MISMATCH' }),
      }
      this.learningTaskFeedback[taskId] = correct ? task.answerRationale : option.feedback
      emitTaskAttempt(task, option.id, correct, correct ? undefined : option.errorCode)
      this.save()
      return correct
    },

    saveLearningWriting(taskId: string) {
      const task = LEARNING_TASK_BY_ID.get(taskId)
      const response = (this.learningTaskDrafts[taskId] ?? '').trim().slice(0, 500)
      if (!task || task.outcomeId !== 'T.Y.6.16' || !window.GAME_RULES.isTaskOpen(task.levelIndex, this.done, this.learningTaskGatePending) || response.length < 15) return false
      this.learningTaskResults[taskId] = {
        attempts: (this.learningTaskResults[taskId]?.attempts ?? 0) + 1,
        firstCorrect: null,
        correct: false,
        writingResponse: response,
        writingRubricChecks: (this.learningTaskRubricDrafts[taskId] ?? []).slice(0, 3).map(Boolean),
      }
      this.learningTaskFeedback[taskId] = 'Kısa yanıtın bu cihazda saklandı. Üç ölçütü kendi yanıtına göre işaretle; bu öz değerlendirme resmî puan değildir.'
      this.save()
      return true
    },

    saveLearningWritingRubric(taskId: string) {
      const result = this.learningTaskResults[taskId]
      if (!result?.writingResponse) return false
      result.writingRubricChecks = (this.learningTaskRubricDrafts[taskId] ?? []).slice(0, 3).map(Boolean)
      this.save()
      return true
    },

    handIn() {
      if (!this.ready()) return false
      const hive = useHive()
      const game = useGame()
      const req = this.current
      const learningTask = LEARNING_TASK_BY_ID.get(req.id)
      const learningResult = this.learningTaskResults[req.id]
      const learningComplete = learningTask?.outcomeId === 'T.Y.6.16'
        ? !!learningResult?.writingResponse && (learningResult.writingRubricChecks?.length ?? 0) === 3 && learningResult.writingRubricChecks?.every(Boolean)
        : !!learningResult?.correct
      if (!learningComplete) {
        this.learningTaskGatePending = true
        game.journalOpen = true
        return false
      }
      this.learningTaskGatePending = false
      const delivered: Amounts = {}
      for (const g of req.goals) if (g.kind === 'deliver') for (const r of ALL_RESOURCES) delivered[r] = (delivered[r] ?? 0) + (g.amounts[r] ?? 0)
      hive.pay(delivered)
      const r = req.reward
      const gifts: string[] = []
      if (r.storage) {
        const add = Math.max(0, Math.min(r.storage, MAX_BONUS_STORAGE - hive.bonusStorage))
        hive.bonusStorage += add
        if (add) gifts.push(`depoda ${add} birim daha yer`)
      }
      if (r.gift) {
        for (const res of ALL_RESOURCES) if (r.gift[res]) hive.addStock(res, r.gift[res]!)
        gifts.push(formatAmounts(r.gift))
      }
      if (r.keepsake) {
        game.giveKeepsake(r.keepsake)
        gifts.push(KEEPSAKES[r.keepsake].name)
      }
      const learnerPlan = this.planNotes[req.id]
      if (learnerPlan) game.addJournal({ id: `plan:${req.id}`, title: 'Benim çözüm planım', body: learnerPlan, icon: 'hive', subject: 'hive' }, false)
      const chapter = this.done < STORY.length
      if (chapter) {
        game.addJournal({ id: `queen:${req.id}`, title: req.title, body: `Özlem Hoca şöyle dedi: “${req.thanks}”`, icon: 'hive', subject: 'hive' }, false)
      }
      this.done++
      if (learningTask?.responseMode !== 'short-writing' && learningResult?.correct) emitTaskCompleted(learningTask!)
      this.planDraft = ''
      this.planReason = ''
      this.planEvidenceChoice = ''
      this.planLinkChoice = ''
      this.planCheckFeedback = ''
      this.planCheckPassed = false
      this.planReviewItems = []
      this.transferNearBoxes = ''
      this.transferFarBoxes = ''
      this.transferChoice = ''
      this.transferWhy = ''
      this.transferReason = ''
      this.transferFeedback = ''
      this.transferAttempts = 0
      this.transferPassed = false
      this.transferReviewItems = []
      this.transferBoardsSmallTrips = ''
      this.transferBoardsMixedSmallTrips = ''
      this.transferBoardsChoice = ''
      this.transferBoardsWhy = ''
      this.transferBoardsReason = ''
      this.transferBoardsReasonFeedback = ''
      this.transferBoardsReasonPassed = false
      this.transferBoardsFeedback = ''
      this.transferBoardsAttempts = 0
      this.transferBoardsPassed = false
      this.transferBoardsReviewItems = []
      this.planReviewItems = []
      this.transferReviewItems = []
      this.transferBoardsReviewItems = []
      this.planPatches = []
      this.planRoute = null
      this.planRoutePatchBaseline = []
      this.planRouteSunflowerBaseline = 0
      this.planSunflowerNectar = 0
      this.planPatchRanOut = false
      this.brought = {}
      track('request_completed', { request: req.id, number: this.done, story: chapter, day: game.day })
      if (this.done === CHAPTER_ONE.length) {
        this.liftMist()
        track('mist_lifted', { day: game.day })
      }
      if (this.done === STORY.length) {
        this.finishStory()
        track('story_finished', { day: game.day, steps: game.steps })
        emitGameCompleted()
      }
      game.toast(`Özlem Hoca çok sevindi!${gifts.length ? ` ${gifts.join(', ')} kazandın.` : ''}`)
      game.announce(`Özlem Hoca: “${req.thanks}”${gifts.length ? ` Kazandıkların: ${gifts.join(', ')}.` : ''}`)
      this.startCurrent()
      hive.changed()
      this.save()
      return true
    },

    /** The last story request is in: a thank-you card, and a closing page in the journal. */
    finishStory() {
      this.thanked = true
      this.showThanks = true
      useGame().addJournal({
        id: 'the-end',
        title: 'Şimdilik bu kadar',
        body: 'Çayırlar, mor tepeler, Kehribar Korusu ve kocaman bir aile… Özlem Hoca, vaktim oldukça küçük isteklerinin süreceğini söylüyor. Hep vaktim olacak gibi. Benimle uçtuğun için teşekkürler!',
        icon: 'hive',
        subject: 'hive',
      }, false)
      this.save()
    },

    /** End of chapter one: the mist ring thins and the land beyond opens. */
    liftMist() {
      const game = useGame()
      game.addJournal({
        id: 'mist-lifts',
        title: 'Sis perdesi aralanıyor',
        body: 'Bu sabah çayırın ucundaki sis ince bir perde gibiydi. Ötesinde mor tepeler, turuncu ağaçlar ve başka arıların hafif vızıltısı vardı. Özlem Hoca, keşfetmeye hazır olduğunu söylüyor.',
        icon: 'poi',
        subject: 'mist',
      })
      game.toast('Sis açıldı! Ötesinde keşfedilmeyi bekleyen yeni yerler var.')
      game.announce('Çayırın ucundaki sis açıldı. Artık ötesindeki yeni topraklara uçabilirsin.')
    },

    /** Marks the new request's place (or the nearest golden pollen) on the map, once. */
    startCurrent() {
      const req = this.current
      const learningTask = LEARNING_TASK_BY_ID.get(req.id)
      if (learningTask) emitTaskStarted(learningTask)
      if (req.id !== 'sweet-start') this.planRoute = null
      if (!req.reveal) return
      const alreadyMarked = this.revealed.includes(req.id)
      const game = useGame()
      const world = useWorldData()
      let spot: { q: number, r: number } | undefined
      if (req.reveal === 'golden') {
        let best = Infinity
        for (const t of world.tiles) {
          if (!isGoldenSpot(t)) continue
          const d = hexDistance(t, HOME)
          if (d < best) {
            best = d
            spot = t
          }
        }
      }
      else {
        spot = world.pois.find(p => p.id === req.reveal)?.hex
      }
      if (!alreadyMarked) {
        this.revealed.push(req.id)
        this.save()
      }
      if (spot && !game.discovered.has(hexKey(spot))) game.reveal(spot, true)
    },
  },
})
