type Bridge = {
  emit: (type: string, payload: Record<string, unknown>) => boolean
  on: (type: string, handler: (payload: Record<string, unknown>) => void) => void
}

declare global {
  interface Window {
    MasalBridge?: Bridge
  }
}

/** Learning events come from the rules engine as they are (GAME_CONTRACT.md §5). */
export function emitTaskEvent(type: string, payload: Record<string, unknown>): void {
  // The store's state is reactive (proxied); postMessage cannot copy a proxy, so send plain data.
  if (import.meta.client) window.MasalBridge?.emit(type, JSON.parse(JSON.stringify(payload)))
}

export function requestMasalSave(): void {
  if (import.meta.client) window.dispatchEvent(new Event('masal-save-request'))
}
