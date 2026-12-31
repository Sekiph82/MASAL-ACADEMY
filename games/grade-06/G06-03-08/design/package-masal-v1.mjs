import { readFileSync, writeFileSync } from 'node:fs'
const lock = JSON.parse(readFileSync(new URL('../../../../vendor/game-anything.lock.json', import.meta.url), 'utf8'))
const win = {}
for (const file of ['tasks.js', 'rules.js']) new Function('window', readFileSync(new URL(`../hivebound/public/${file}`, import.meta.url), 'utf8'))(win)
const R = win.GAME_RULES

const levels = R.LEVELS.map((level) => ({
  levelId: level.id,
  title: level.tasks.map((key) => R.task(key).title).join(' · '),
  phase: level.phase,
  outcomeIds: level.outcomeIds,
  errorCodes: level.codes,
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
  curriculumNote: 'Kodlar resmî program PDF\u0027sindeki numaralandırmaya göredir. T.O.6.24 (G6-TR-71): probleme çözüm üretilen görevler. T.O.6.6 (G6-TR-53): duyurudaki yerleri uygulama ve bağlantı sözü seçimi. T.O.6.8 (G6-TR-55): olayın nedenini metinden çıkarma. T.O.6.10 (G6-TR-57): eski ve yeni notu karşılaştırma. T.Y.6.17 kanıtı sayılmaz. TYMM web tema sayfaları eski numaraları gösterir. Öğretmen incelemesi yapılmadı. Dinleme görevlerinde (duyuru, konuşma, acil mesaj) henüz ses kaydı yok; metin gösterilir ve T.D.6.22 (G6-TR-22) kanıtı sayılmaz.',
  levels,
  errorToLevel: R.ERROR_TO_LEVEL,
  rulesDeps: ['tasks.js'],
  upstream: {
    commit: lock.commit,
    components: ['Game-Anything kernel (ga-kernel.js), contract and metadata', 'Hivebound Nuxt/TresJS game world (MIT, zernonia; licence text in game/licenses/hivebound-MIT.txt)'],
    customCodeRationale: 'The 3D world and flight are the upstream Nuxt/TresJS game; the twenty planning tasks and their pure rules (public/tasks.js, public/rules.js) are new and run on the Game-Anything kernel.',
  },
  assetLicenses: ['MIT'],
  assetSources: [{ name: 'Hivebound (3D world, bees, flight)', author: 'zernonia', license: 'MIT', licenseFile: 'game/licenses/hivebound-MIT.txt' }],
}

const ga = {
  id: 'g06-03-08',
  title: 'Görev Planlayıcısı',
  tagline: 'Sorunu bul, kendi planını uçur',
  knowledgeGoal: 'Metindeki sorunu ve koşulları oku; denenmiş planı incele, haritada yeni bir plan kur, çalıştır ve sonucu gör. Bir görevde sırayı bağlantı sözleriyle anlat.',
  genre: 'keşif ve koloni kurma',
  minutes: 35,
  entry: 'game/index.html',
  viewport: { width: 1400, height: 876 },
  version: '2.0.0',
  i18n: { locales: ['tr'], default: 'tr', dir: 'game/i18n' },
  onboarding: { firstAction: 'watch' },
  engine: 'custom-nuxt-tresjs',
  domain: '6. sınıf Türkçe — probleme alternatif çözüm üretme',
  platforms: ['tablet'],
  orientation: 'landscape',
  claims: { knowledge: true, agents: false },
  ux: { loss: 'none', numericMeters: true, turnLimits: false, consequences: 'reaction' },
  customEngineNote: 'Nuxt/TresJS view over the Game-Anything kernel; MASAL v1 bridge.',
}

writeFileSync(new URL('../masal.json', import.meta.url), `${JSON.stringify(manifest, null, 2)}\n`)
writeFileSync(new URL('../ga.json', import.meta.url), `${JSON.stringify(ga, null, 2)}\n`)
console.log(`wrote masal.json and ga.json: ${levels.length} level(s)`)
