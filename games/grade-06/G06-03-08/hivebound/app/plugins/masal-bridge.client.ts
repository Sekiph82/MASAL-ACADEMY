type HostInit = { locale?: string; muted?: boolean; savedSnapshot?: unknown; startLevelId?: string | null }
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
  try {
    const parsed = JSON.parse(localStorage.getItem('hivebound:queen:v1') ?? '{"done":0}') as { done?: number }
    const completed = Number.isSafeInteger(parsed.done) ? Math.max(0, Math.min(180, parsed.done as number)) : 0
    return { completed, total: 180 }
  }
  catch { return { completed: 0, total: 180 } }
}

export default defineNuxtPlugin(() => {
  const ready = useState<boolean>('masal-host-ready', () => false)
  const muted = useState<boolean>('masal-host-muted', () => false)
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
    if (!restored) console.warn('[masal] kayıt biçimi tanınmadı; temiz oyun kaydıyla devam ediliyor')
    ready.value = true
    save()
  })
  bridge.on('set_muted', (payload) => { muted.value = (payload as { muted?: unknown }).muted === true })
  bridge.on('pause', () => { save() })
  bridge.on('resume', () => undefined)
  window.addEventListener('masal-save-request', save)
  window.addEventListener('pagehide', save)
  bridge.emit('ready', { gaVersion: 1, levelIds: Array.from({ length: 180 }, (_, i) => `G06-03-08-L${String(i + 1).padStart(3, '0')}`) })

  window.__GA__ = {
    snapshot: () => ({ version: SAVE_VERSION, entries: entries() }),
    restore,
    phase: () => `G06-03-08-L${String(Math.min(180, progress().completed + 1)).padStart(3, '0')}`,
    progress,
  }
})

