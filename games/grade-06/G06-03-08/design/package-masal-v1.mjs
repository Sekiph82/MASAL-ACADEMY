import { readFileSync, writeFileSync } from 'node:fs'
const bank = JSON.parse(readFileSync(new URL('./learning-tasks-180.json', import.meta.url), 'utf8'))
const lock = JSON.parse(readFileSync(new URL('../../../../vendor/game-anything.lock.json', import.meta.url), 'utf8'))
const items = bank.items
if (items.length !== 180 || new Set(items.map((item) => item.id)).size !== 180) {
  throw new Error(`180 unique task IDs required; got ${items.length}`)
}

const errors = new Map()
const levels = items.map((task) => {
  const levelId = `G06-03-08-L${String(task.levelIndex).padStart(3, '0')}`
  const errorCodes = [...new Set((task.choiceOptions ?? []).filter((option) => option.id !== task.correctOptionId).map((option) => option.errorCode).filter(Boolean))]
  for (const code of errorCodes) if (!errors.has(code)) errors.set(code, levelId)
  return {
    levelId,
    title: task.title,
    phase: 'guided',
    outcomeIds: [],
    errorCodes,
  }
})

const manifest = {
  id: 'G06-03-08',
  subjectId: 'TUR',
  title: 'Görev Planlayıcısı',
  topic: 'Amaç-sonuç ilişkileri ve planlama',
  entry: 'games/G06-03-08/game/index.html',
  status: 'in_development',
  outcomeIds: [],
  curriculumStatus: 'unverified',
  curriculumNote: '180 özgün görev bankası T.O.6.26, T.D.6.24 ve T.Y.6.16 aday kodlarıyla hazırlanmıştır. Mevcut ortak outcome kataloğunda T.O.6.26/T.D.6.24 yoktur ve T.Y.6.16 açıklaması kodla uyuşmamaktadır. Bu nedenle Academy sonuçlarına resmi outcome ID eklenmedi; müfredat sahibi eşlemesi bekleniyor. Yazılı yanıtlar MASAL v1 ikili attempt alanına gönderilmez.',
  levels,
  errorToLevel: Object.fromEntries(errors),
  upstream: {
    commit: lock.commit,
    components: ['Game-Anything contract and metadata reference', 'Hivebound Nuxt/TresJS game engine is retained; no GA kernel reuse is claimed'],
    customCodeRationale: 'The upstream Hivebound game is a Nuxt/TresJS exploration and colony game, not a Game-Anything plain rules engine. Its mechanics remain intact. This MASAL v1 package exposes the existing guided task answers; full Game-Anything runtime validation is not claimed.',
  },
  assetLicenses: ['MIT (Hivebound source; individual art provenance is recorded in the game asset manifest)'],
}

const ga = {
  id: 'g06-03-08',
  title: 'Görev Planlayıcısı',
  tagline: 'Amaç-sonuç ilişkileri ve planlama',
  knowledgeGoal: 'Var olan Hivebound görevleri sırasında metindeki sorunu ve amacı ilişkilendir; uygun planı seç ve yazılı çözümünü kısa yanıtla ifade et.',
  genre: 'keşif ve koloni kurma',
  minutes: 20,
  entry: 'game/index.html',
  viewport: { width: 1400, height: 876 },
  version: '1.0.0',
  i18n: { locales: ['tr'], default: 'tr', dir: 'game/i18n' },
  onboarding: { firstAction: 'move' },
  engine: 'custom-nuxt-tresjs',
  domain: '6. sınıf Türkçe — amaç-sonuç ilişkileri ve planlama',
  platforms: ['tablet'],
  orientation: 'landscape',
  claims: { knowledge: true, agents: false },
  ux: { loss: 'none', numericMeters: true, turnLimits: false, consequences: 'reaction' },
  customEngineNote: 'Catalog packaging uses the MASAL v1 bridge. The upstream Game-Anything plain engine/API and ga validate acceptance have not been claimed for this Nuxt/TresJS game.',
}

writeFileSync(new URL('../masal.json', import.meta.url), `${JSON.stringify(manifest, null, 2)}\n`)
writeFileSync(new URL('../ga.json', import.meta.url), `${JSON.stringify(ga, null, 2)}\n`)
console.log(`wrote masal.json and ga.json: ${levels.length} task levels; ${errors.size} mapped distractor error codes; official outcome IDs left empty pending curriculum reconciliation`)
