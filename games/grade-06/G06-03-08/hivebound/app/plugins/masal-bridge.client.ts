type HostInit = { locale?: string; muted?: boolean; savedSnapshot?: unknown; startLevelId?: string | null; profile?: { nickname?: string } }
type Bridge = {
  emit: (type: string, payload: Record<string, unknown>) => boolean
  on: (type: string, handler: (payload: Record<string, unknown>) => void) => void
}

const PREFIX = 'hivebound:'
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

function progress(): { completed: number; total: number } {
  const total = window.GAME_RULES.LEVELS.length
  try {
    const parsed = JSON.parse(localStorage.getItem('hivebound:planner:v1') ?? '{}') as { level?: number, closed?: boolean }
    return { completed: parsed.closed ? total : Math.min(total, parsed.level ?? 0), total }
  }
  catch { return { completed: 0, total } }
}

export default defineNuxtPlugin(() => {
  const ready = useState<boolean>('masal-host-ready', () => false)
  const muted = useState<boolean>('masal-host-muted', () => false)
  // Shown on screen only: never saved, logged or sent back.
  const nickname = useState<string>('masal-nickname', () => '')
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

  window.__GA__ = {
    snapshot: () => ({ version: SAVE_VERSION, entries: entries() }),
    restore,
    phase: () => window.GAME_RULES.LEVELS[Math.min(window.GAME_RULES.LEVELS.length - 1, progress().completed)]!.id,
    progress,
  }
})

