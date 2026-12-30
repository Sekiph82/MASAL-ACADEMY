/** public/rules.js (plain script) */
interface GameRules {
  isTaskOpen: (levelIndex: number, done: number, gatePending: boolean) => boolean
  turkishVoice: <T extends { lang: string }>(voices: T[]) => T | null
}
interface Window {
  GAME_RULES: GameRules
}
