import { getKernel } from '~/utils/kernel'

type HostInit = { locale?: string; muted?: boolean; savedSnapshot?: unknown; startLevelId?: string | null; profile?: { nickname?: string } }
type Bridge = {
  emit: (type: string, payload: Record<string, unknown>) => boolean
  on: (type: string, handler: (payload: Record<string, unknown>) => void) => void
}

const PREFIX = 'hivebound:'

/** One right way through every task, for the automatic checks (not shown to the player). */
function witness(seed: number) {
  const K = window.GAKernel(window.GAME_RULES)
  K.api.reset(seed)
  const actions: string[] = []
  while (K.api.status() === 'playing' && actions.length < 2000) {
    const good = window.GAME_RULES.goodActions(K.S)
    const next = K.api.legalActions().find(a => good.has(a.id))
    if (!next) break
    K.api.step(next.id)
    actions.push(next.id)
  }
  return { version: 1, fill: [], routes: [{ seed, actions }] }
}
const SAVE_VERSION = 1

function entries(): Record<string, string> {
  const result: Record<string, string> = {}
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i)
    if (!key?.startsWith(PREFIX)) continue
    const value = localStorage.getItem(key)
    if (value !== null) result[key] = value
  }
  return result
}

function restore(value: unknown): boolean {
  const snapshot = value && typeof value === 'object' ? value as { version?: unknown; entries?: unknown } : null
  if (!snapshot || snapshot.version !== SAVE_VERSION || !snapshot.entries || typeof snapshot.entries !== 'object' || Array.isArray(snapshot.entries)) return false
  for (let i = localStorage.length - 1; i >= 0; i--) {
    const key = localStorage.key(i)
    if (key?.startsWith(PREFIX)) localStorage.removeItem(key)
  }
  for (const [key, item] of Object.entries(snapshot.entries as Record<string, unknown>)) {
    if (key.startsWith(PREFIX) && typeof item === 'string') localStorage.setItem(key, item)
  }
  return true
}

function clearGameSave(): void {
  for (let i = localStorage.length - 1; i >= 0; i--) {
    const key = localStorage.key(i)
    if (key?.startsWith(PREFIX)) localStorage.removeItem(key)
  }
}

export default defineNuxtPlugin(() => {
  const ready = useState<boolean>('masal-host-ready', () => false)
  const muted = useState<boolean>('masal-host-muted', () => false)
  // Shown on screen only: never saved, logged or sent back.
  const nickname = useState<string>('masal-nickname', () => '')
  // Game-Anything play interface: the same engine the screen uses (GAME_CONTRACT.md §6).
  const kernel = getKernel()
  kernel.api.structureWitness = () => witness(kernel.api.snapshot().seed)
  window.__GA__ = kernel.api
  if (window.parent === window) {
    ready.value = true
    return
  }

  const bridge = window.MasalBridge as Bridge | undefined
  if (!bridge) return

  const save = () => bridge.emit('save', { snapshot: { version: SAVE_VERSION, entries: entries() } })
  bridge.on('init', (payload) => {
    const init = payload as HostInit
    // Each Academy learner has an independent IndexedDB snapshot. Replace this game's
    // local keys before mounting Vue stores, so a prior learner's local save is never shown.
    const restored = init.savedSnapshot == null
      ? (clearGameSave(), true)
      : restore(init.savedSnapshot)
    if (!restored) clearGameSave()
    muted.value = init.muted === true
    nickname.value = String(init.profile?.nickname ?? '').trim().slice(0, 24)
    if (!restored) console.warn('[masal] kayıt biçimi tanınmadı; temiz oyun kaydıyla devam ediliyor')
    ready.value = true
    save()
  })
  bridge.on('set_muted', (payload) => { muted.value = (payload as { muted?: unknown }).muted === true })
  bridge.on('pause', () => { save() })
  bridge.on('resume', () => undefined)
  window.addEventListener('masal-save-request', save)
  window.addEventListener('pagehide', save)
  bridge.emit('ready', { gaVersion: 1, levelIds: window.GAME_RULES.LEVELS.map(level => level.id) })
})
