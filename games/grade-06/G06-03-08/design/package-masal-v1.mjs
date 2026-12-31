import { readFileSync, writeFileSync } from 'node:fs'
const lock = JSON.parse(readFileSync(new URL('../../../../vendor/game-anything.lock.json', import.meta.url), 'utf8'))
const win = {}
new Function('window', readFileSync(new URL('../hivebound/public/rules.js', import.meta.url), 'utf8'))(win)
const R = win.GAME_RULES
const tr = JSON.parse(readFileSync(new URL('../hivebound/public/i18n/tr.json', import.meta.url), 'utf8'))

const levels = R.LEVELS.map((level) => ({
  levelId: level.id,
  title: tr[level.title],
  phase: 'guided',
  outcomeIds: level.outcomeIds,
  errorCodes: Object.keys(R.ERROR_TO_LEVEL).filter((code) => R.ERROR_TO_LEVEL[code] === level.id),
}))

const manifest = {
  id: 'G06-03-08',
  subjectId: 'TUR',
  title: 'Görev Planlayıcısı',
  topic: 'Metindeki probleme alternatif çözüm üretme',
  entry: 'games/G06-03-08/game/index.html',
  status: 'in_development',
  outcomeIds: [...new Set(levels.flatMap((l) => l.outcomeIds))],
  curriculumStatus: 'partially_verified',
  curriculumNote: 'Kodlar resmî program PDF\u0027sindeki numaralandırmaya göredir: T.O.6.24 (G6-TR-71) ve T.Y.6.17 (G6-TR-89). TYMM web tema sayfaları eski numaraları gösterir. Öğretmen incelemesi yapılmadı.',
  levels,
  errorToLevel: R.ERROR_TO_LEVEL,
  upstream: {
    commit: lock.commit,
    components: ['Game-Anything contract and metadata reference', 'Hivebound Nuxt/TresJS game engine (MIT, zernonia) is retained; no GA kernel reuse is claimed'],
    customCodeRationale: 'Hivebound is a Nuxt/TresJS 3D exploration game, not a Game-Anything plain rules engine. Its world and flight are kept; the planning tasks and their pure rules (public/rules.js) are new.',
  },
  assetLicenses: ['MIT'],
}

const ga = {
  id: 'g06-03-08',
  title: 'Görev Planlayıcısı',
  tagline: 'Sorunu bul, kendi planını uçur',
  knowledgeGoal: 'Metindeki sorunu ve denenmiş çözümü incele; alternatif bir plan kur, gerekçesini bağlantı ifadeleriyle söyle, uçur ve karşılaştır.',
  genre: 'keşif ve koloni kurma',
  minutes: 20,
  entry: 'game/index.html',
  viewport: { width: 1400, height: 876 },
  version: '1.0.0',
  i18n: { locales: ['tr'], default: 'tr', dir: 'game/i18n' },
  onboarding: { firstAction: 'move' },
  engine: 'custom-nuxt-tresjs',
  domain: '6. sınıf Türkçe — probleme alternatif çözüm üretme',
  platforms: ['tablet'],
  orientation: 'landscape',
  claims: { knowledge: true, agents: false },
  ux: { loss: 'none', numericMeters: true, turnLimits: false, consequences: 'reaction' },
  customEngineNote: 'Catalog packaging uses the MASAL v1 bridge. The upstream Game-Anything plain engine/API and ga validate acceptance have not been claimed for this Nuxt/TresJS game.',
}

writeFileSync(new URL('../masal.json', import.meta.url), `${JSON.stringify(manifest, null, 2)}\n`)
writeFileSync(new URL('../ga.json', import.meta.url), `${JSON.stringify(ga, null, 2)}\n`)
console.log(`wrote masal.json and ga.json: ${levels.length} level(s)`)
