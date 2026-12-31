/* The one rules engine of the game: the screen, the save and window.__GA__ all use it. */
let kernel: GameKernel | null = null

export function getKernel(): GameKernel {
  if (!kernel) {
    kernel = window.GAKernel(window.GAME_RULES)
    const seed = Number(new URLSearchParams(window.location.search).get('seed'))
    kernel.api.reset(seed || 1 + Math.floor(Math.random() * 100000))
  }
  return kernel
}
