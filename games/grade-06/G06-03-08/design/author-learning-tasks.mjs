import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const source = path.join(here, 'learning-tasks-180.json')
const runtime = path.join(here, '..', 'hivebound', 'app', 'data', 'learning-tasks.json')
const bank = JSON.parse(fs.readFileSync(source, 'utf8'))

function goalText(goal) {
  const d = goal.description
  if (goal.kind === 'bring') return d.replace(/^kendin toplayıp kovana getirmen gereken /, '').replaceAll(' ve ', ' + ') + ' topla ve kovana getir'
  if (goal.kind === 'deliver') return d.replace(/^depodaki /, '').replace(/ ürünü Özlem Hoca'ya teslim etmen$/, ' ürününü Özlem Hoca’ya teslim et').replace(/ ürünleri Özlem Hoca'ya teslim etmen$/, ' ürünlerini Özlem Hoca’ya teslim et').replaceAll(' ve ', ' + ')
  if (goal.kind === 'build') return d.replace(/ kurman$/, ' kur')
  if (goal.kind === 'visit') return d.replace(/ noktasını ziyaret etmen$/, ' noktasına git')
  if (goal.kind === 'friends') return d.replace(/ yeni arıyla arkadaş olup onları kovana getirmen$/, ' yeni arıyla arkadaş ol ve kovana getir')
  if (goal.kind === 'species') return d.replace(/^(\d+) (.+) arısını bulup kovana katman$/, '$1 $2 bulup kovana kat')
  return d
}

function wrongPlans(item, correctParts) {
  const g = item.goalChecks
  if (g.length > 1) {
    const omitLast = correctParts.slice(0, -1)
    const omitFirst = correctParts.slice(1)
    return [
      { text: omitLast.join('; '), kind: 'partial', feedback: `Eksik plan: “${goalText(g.at(-1))}” koşulunu da yapmalısın.` },
      { text: omitFirst.join('; '), kind: 'partial', feedback: `Eksik plan: “${goalText(g[0])}” koşulunu da yapmalısın.` },
    ]
  }
  const goal = g[0]
  const good = correctParts[0]
  if (goal.kind === 'bring') {
    const amount = Number(goal.description.match(/(\d+)/)?.[1] ?? 1)
    const resource = goal.description.replace(/^kendin toplayıp kovana getirmen gereken /, '').replace(/^\d+\s*/, '')
    return [
      { text: `${amount} ${resource} topla, kovana dönme`, kind: 'wrong-action', feedback: 'Kaynağı toplamak yetmez; metindeki hedef için kovana da getirmelisin.' },
      { text: `${amount > 1 ? amount - 1 : amount + 1} ${resource} topla ve kovana getir`, kind: 'amount-or-target', feedback: `Miktar hedefle uyuşmuyor: metin ${amount} ${resource} istiyor.` },
    ]
  }
  if (goal.kind === 'deliver') {
    return [
      { text: 'İstenen ürünleri üret, Özlem Hoca’ya teslim etme', kind: 'wrong-action', feedback: 'Metindeki amaç teslim etmeyi de içeriyor; ürünü yalnız üretmek yetmez.' },
      { text: 'Özlem Hoca’ya başka bir ürünü teslim et', kind: 'wrong-action', feedback: 'Hedef ürünü kontrol et: yalnız metinde istenen ürünler koşulu tamamlar.' },
    ]
  }
  if (goal.kind === 'build') return [
    { text: 'Malzemeleri topla ama yapıyı kurma', kind: 'wrong-action', feedback: 'Metin yapının kurulmasını istiyor; malzeme toplamak tek başına yetmez.' },
    { text: 'Başka bir yapı kur', kind: 'amount-or-target', feedback: 'İstenen yapının adını metinden bul ve onu kur.' },
  ]
  if (goal.kind === 'visit') return [
    { text: 'Hedefi haritada gör ama oraya gitme', kind: 'wrong-action', feedback: 'Haritada görmek ziyaret etmek değildir; hedef bölgeye gitmelisin.' },
    { text: 'Başka bir bölgeye git', kind: 'amount-or-target', feedback: 'Hedef bölgeyi metindeki yer adıyla karşılaştır.' },
  ]
  if (goal.kind === 'friends' || goal.kind === 'species') return [
    { text: 'Arıları bul ama arkadaşlık kurup kovana katma', kind: 'wrong-action', feedback: 'Bulmak tek başına yetmez; metin arkadaşlık kurup kovana katmanı istiyor.' },
    { text: 'İstenen sayıdan bir eksik arıyı kovana kat', kind: 'amount-or-target', feedback: 'Sayı koşulunu yeniden say; bütün istenen arılar kovana katılmalı.' },
  ]
  return [{ text: `${good} koşulunun yalnız bir bölümünü yap`, kind: 'partial', feedback: 'Metindeki hedefin bütün koşullarını tamamla.' }, { text: 'Farklı bir görev yap', kind: 'wrong-action', feedback: 'Planı metindeki hedefle karşılaştır.' }]
}

function shuffle(items, seed) {
  const out = [...items]
  let x = seed * 2654435761 >>> 0
  for (let i = out.length - 1; i > 0; i--) {
    x = (x * 1664525 + 1013904223) >>> 0
    const j = x % (i + 1)
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

// Each of the 180 already-existing story missions gets one outcome-specific check.
// 60 reading, 60 listening, 60 short-writing; spoken-response claims are excluded.
let convertedSpeaking = 0
for (const item of bank.items) if (item.outcomeId === 'T.K.6.19') {
  item.outcomeId = convertedSpeaking < 15 ? 'T.O.6.26' : convertedSpeaking < 30 ? 'T.D.6.24' : 'T.Y.6.16'
  convertedSpeaking++
}
const outcomeSeen = { 'T.O.6.26': 0, 'T.D.6.24': 0, 'T.Y.6.16': 0 }
bank.items.forEach((item) => {
  const modeGroup = item.outcomeId === 'T.O.6.26' ? 'reading' : item.outcomeId === 'T.D.6.24' ? 'listening' : 'writing'
  outcomeSeen[item.outcomeId]++
  item.responseMode = modeGroup === 'writing' ? 'short-writing' : modeGroup === 'listening' ? 'choice-listening' : 'choice-reading'
  item.prompt = modeGroup === 'writing'
    ? `“${item.title}” isteği için 1–2 cümlelik çözüm planı yaz. Hedefi ve “... amacıyla / ... için” bağını açıkla.`
    : `“${item.title}” isteğinde Özlem Hoca’nın amacına ulaşması için metindeki bütün koşulları sağlayan plan hangisi?`
  item.assessmentCriterion = modeGroup === 'reading'
    ? 'Metindeki problemi, hedefi ve bütün koşulları okuyarak çözüm planını seçer.'
    : modeGroup === 'listening'
      ? 'Dinlediği problem, hedef ve bütün koşulları kullanarak çözüm planını seçer.'
      : 'Hedefi ve bütün koşulları karşılayan çözümü kısa yazıyla açıklar; amaç-sonuç bağını kurar.'
  item.contentTags = ['amaç-bildiren-dil', 'planlama-zaman-yönetimi']
  const correctParts = item.goalChecks.map(goalText)
  const right = { id: 'R', text: correctParts.join('; '), goalIds: item.goalChecks.map(g => g.id), feedback: `Doğru plan: ${correctParts.join('; ')}. Bu plan metindeki amacı ve tüm koşulları karşılıyor.`, kind: 'complete' }
  const wrong = wrongPlans(item, correctParts)
  const errorCodes = { partial: 'E_PARTIAL_GOAL', 'amount-or-target': 'E_WRONG_TARGET', 'wrong-action': 'E_WRONG_ACTION' }
  const options = shuffle([right, ...wrong.map((w, i) => ({ id: `W${i}`, text: w.text, goalIds: [], feedback: w.feedback, kind: w.kind, errorCode: errorCodes[w.kind] ?? 'E_PLAN_MISMATCH' }))], item.levelIndex + 17)
  options.forEach((o, i) => { o.id = ['A', 'B', 'C'][i] })
  item.choiceOptions = options
  item.correctOptionId = options.find(o => o.kind === 'complete').id
  item.answerRationale = right.feedback
  item.misconceptionFeedback = wrong
  if (modeGroup === 'reading') {
    item.inputText = item.storyText
    delete item.audioText
  }
  else if (modeGroup === 'listening') {
    item.audioText = item.storyText
    delete item.inputText
  }
  else {
    delete item.choiceOptions
    delete item.correctOptionId
    delete item.inputText
    delete item.audioText
    delete item.oralPrompt
    delete item.oralAnswerFrame
    delete item.oralRubric
    item.writingPrompt = item.prompt
    item.sampleAnswer = `${right.text}. Bu planı, ${item.title.toLocaleLowerCase('tr-TR')} hedefini gerçekleştirmek için seçiyorum; çünkü metindeki bütün koşulları karşılıyor.`
    item.writingRubric = ['Çözüm hedefi ve doğru eylemi içeriyor.', 'Metindeki bütün koşullar korunuyor.', '“... için / amacıyla” yapısıyla amacını açıklıyor.']
    item.writingRequiredPurposeMarkers = ['için', 'amacıyla', 'diye', 'üzere']
    item.writingRequiredGoalPhrases = correctParts
  }
})

const counts = Object.fromEntries(['T.O.6.26', 'T.D.6.24', 'T.Y.6.16'].map(id => [id, bank.items.filter(i => i.outcomeId === id).length]))
const validationErrors = []
for (const item of bank.items) {
  if (!item.title || !item.storyText || !item.prompt || !item.answerRationale) validationErrors.push(`${item.levelIndex}: required text missing`)
  if (item.responseMode === 'short-writing') {
    if (item.outcomeId !== 'T.Y.6.16' || !item.sampleAnswer || item.writingRubric?.length !== 3 || item.choiceOptions) validationErrors.push(`${item.levelIndex}: invalid written-response record`)
    continue
  }
  if (!['T.O.6.26', 'T.D.6.24'].includes(item.outcomeId) || item.choiceOptions?.length !== 3) validationErrors.push(`${item.levelIndex}: invalid choice outcome or option count`)
  if (new Set(item.choiceOptions.map(o => o.text)).size !== 3) validationErrors.push(`${item.levelIndex}: duplicate options`)
  const rightOptions = item.choiceOptions.filter(o => o.id === item.correctOptionId)
  if (rightOptions.length !== 1 || item.goalChecks.some(g => !rightOptions[0].goalIds.includes(g.id))) validationErrors.push(`${item.levelIndex}: answer key misses a goal check`)
  if (item.choiceOptions.some(o => o.id !== item.correctOptionId && !o.errorCode)) validationErrors.push(`${item.levelIndex}: wrong option has no error code`)
  if (item.responseMode === 'choice-reading' && !item.inputText) validationErrors.push(`${item.levelIndex}: reading text missing`)
  if (item.responseMode === 'choice-listening' && !item.audioText) validationErrors.push(`${item.levelIndex}: listening text missing`)
}
if (bank.items.length !== 180 || new Set(bank.items.map(i => i.id)).size !== 180 || Object.values(counts).some(n => n !== 60) || validationErrors.length) throw new Error(`content inventory invalid: ${JSON.stringify({ counts, validationErrors: validationErrors.slice(0, 20) })}`)
bank.outcomeSources = {
  'T.O.6.26': 'Metindeki probleme çözüm üretebilme',
  'T.D.6.24': 'Dinleme metnindeki probleme çözüm üretebilme',
  'T.Y.6.16': 'Problem çözümünü kısa yazılı yanıtla ifade etme',
}
bank.assessmentNote = 'Özgün oyun içi görevlerdir; MEB sorusu değildir. Yazılı yanıt rubrikli/öğretmen incelemelidir. Bu veri tek başına resmî kazanım ustalığı göstermez.'
const result = `${JSON.stringify(bank, null, 2)}\n`
fs.writeFileSync(source, result)
fs.mkdirSync(path.dirname(runtime), { recursive: true })
fs.writeFileSync(runtime, result)
const outcomeLabel = { 'T.O.6.26': 'Okuma — metindeki probleme çözüm', 'T.D.6.24': 'Dinleme — dinleme metnindeki probleme çözüm', 'T.Y.6.16': 'Yazma — çözümü kısa yazıyla ifade etme' }
const modeLabel = { 'choice-reading': 'Metin + çoktan seçmeli', 'choice-listening': 'Sesli metin + çoktan seçmeli', 'short-writing': '1–2 cümlelik kısa yazılı yanıt + öz değerlendirme rubriği' }
const mapping = [
  '# Görev Planlayıcısı — 180 Hivebound görevinin kazanım eşlemesi',
  '',
  'Kapsam: 6. sınıf Türkçe, amaç-sonuç ilişkileri ve planlama. Her kayıt mevcut Hivebound isteğine bağlıdır. 60 görev `T.O.6.26`, 60 görev `T.D.6.24`, 60 görev `T.Y.6.16` için özgün ölçme adımı taşır. `T.K.6.19` bu oyunun hedef kazanımı değildir.',
  '',
  'Tema 4 amaç bildiren yapılar ve Tema 6 planlama/zaman yönetimi görev içerik etiketidir; bunlar ayrıca kodlu çıktı olarak sunulmaz. Yazılı yanıtlar oyunda yerel öz değerlendirmeye tabidir; öğretmen incelemesi olmadan resmî puan/ustalık sayılmaz. Özgün görevler MEB sorusu değildir.',
  '',
  `Uygulama verisi: [learning-tasks.json](../hivebound/app/data/learning-tasks.json) · üretim aracı: [author-learning-tasks.mjs](author-learning-tasks.mjs)`,
  '',
  '| # | Görev ID | Başlık | Çıktı | Yanıt biçimi |',
  '|---:|---|---|---|---|',
  ...bank.items.map(i => `| ${i.levelIndex} | ${i.id} | ${i.title.replaceAll('|', '\\|')} | ${i.outcomeId} — ${outcomeLabel[i.outcomeId]} | ${modeLabel[i.responseMode]} |`),
  '',
]
fs.writeFileSync(path.join(here, 'CURRICULUM_MAPPING_180.md'), `${mapping.join('\n')}\n`)
const design = [
  '# Görev Planlayıcısı — 180 mevcut görevin özgün öğrenme ve değerlendirme tasarımı',
  '',
  '- Ders/konu: 6. sınıf Türkçe — amaç-sonuç ilişkileri ve planlama.',
  '- 180 kayıt mevcut Hivebound isteklerine ID ile bire bir bağlıdır; yeni, oyundan kopuk level değildir.',
  '- Dağılım: T.O.6.26 = 60; T.D.6.24 = 60; T.Y.6.16 = 60; T.K.6.19 bu oyuna atanmadı.',
  '- Okuma ve dinleme sorularında her görev için üç somut plan, tek doğru seçenek, görev koşullarından türetilen gerekçe ve iki ayrı yanlış-anlama geri bildirimi vardır.',
  '- Dinleme metni `speechSynthesis` ile yeniden dinlenebilir. Ses motoru yoksa dinleme ölçülmedi olarak kalır.',
  '- Yazma görevinde kısa yanıt cihazda tutulur ve öğrenciye öz değerlendirme ölçütleri gösterilir; bu işaretleme öğretmen puanı veya resmî ustalık değildir.',
  '- Amaç bildiren dil ve planlama/zaman yönetimi içerik odaklarıdır; MEB sorusu ya da ayrı kodlu çıktı diye etiketlenmez.',
  '- Tam görev verisi: [runtime learning-tasks.json](../hivebound/app/data/learning-tasks.json).',
  '',
  '## Görevlerin tamamı',
  '',
]
for (const i of bank.items) {
  design.push(`### ${i.levelIndex}. ${i.title} — \`${i.id}\``)
  design.push(`- Kazanım: ${i.outcomeId} · yanıt: ${modeLabel[i.responseMode]}`)
  design.push(`- Mevcut hikâye: ${i.storyText}`)
  design.push(`- Soru: ${i.prompt}`)
  if (i.choiceOptions) {
    for (const o of i.choiceOptions) design.push(`- ${o.id}${o.id === i.correctOptionId ? ' (doğru)' : ''}: ${o.text} — ${o.feedback}`)
    design.push(`- Doğru yanıt gerekçesi: ${i.answerRationale}`)
  }
  else {
    design.push(`- Yazılı yanıt örneği: ${i.sampleAnswer}`)
    design.push(`- Öz değerlendirme ölçütleri: ${i.writingRubric.join(' / ')}`)
  }
  design.push('')
}
fs.writeFileSync(path.join(here, 'LEVEL_DESIGN_180_TURKISH.md'), `${design.join('\n')}\n`)
console.log(JSON.stringify({ items: bank.items.length, counts, validationErrors: validationErrors.length, runtime }, null, 2))
