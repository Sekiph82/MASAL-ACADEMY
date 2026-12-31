<script setup lang="ts">
import { hexKey } from '~/utils/hex'
import { KEEPSAKES, KEEPSAKE_LIST, type KeepsakeSlot } from '~/utils/keepsakes'
import { POIS, POI_BY_ID, useWorldData } from '~/utils/world'
import { STORY } from '~/utils/requests'
import { useGame } from '~/stores/game'
import { useQueen } from '~/stores/queen'
import { useColony } from '~/stores/colony'

const game = useGame()
const queen = useQueen()
const colony = useColony()
const world = useWorldData()
const tab = ref<'entries' | 'places' | 'keepsakes'>('entries')
const selectedId = ref<string | null>(null)

const entries = computed(() => [...game.journal].reverse())
const selected = computed(() => game.journal.find(e => e.id === selectedId.value) ?? entries.value[0])
const firstMissionDone = computed(() => queen.done > 0)
const firstReflectionRecorded = computed(() => !!queen.planNotes['sweet-start'])
const storyProgress = computed(() => Math.min(STORY.length, queen.done))
const habitatRequestIndex = STORY.findIndex(request => request.id === 'three-habitats')
const habitatAssessmentAvailable = computed(() => habitatRequestIndex >= 0 && queen.done >= habitatRequestIndex)
const habitatFriendsFound = computed(() => {
  void colony.rev
  return (['bumble', 'dew', 'carpenter'] as const).filter(species => colony.bees.some(bee => bee.species === species)).length
})
const habitatQuestionPassed = computed(() => queen.habitatCheckEvidence.inquiryQuestion.correctAttempts > 0)
const habitatFieldworkReady = computed(() => habitatQuestionPassed.value && (queen.done > habitatRequestIndex || habitatFriendsFound.value === 3))
const habitatTransferComplete = computed(() => queen.habitatCheckEvidence.transferInference.correctAttempts > 0 || queen.habitatCheckEvidence.transferRetest.correctAttempts > 0)
function habitatCheckPassed(id: 'inquiryQuestion' | 'gameObservation' | 'sourceInference' | 'sourceCheck' | 'sourceCompare' | 'evidenceLimit' | 'newContextTransfer' | 'transferEvidence' | 'transferInference' | 'transferRetest') {
  return queen.habitatCheckEvidence[id].correctAttempts > 0
}
const currentRequestLines = computed(() => queen.lines())
const currentRequestIsStory = computed(() => queen.done < STORY.length)
const nectarProgress = computed(() => {
  if (firstMissionDone.value) return '6/6 teslim edildi'
  const line = queen.lines().find(item => item.label.toLocaleLowerCase('tr-TR').includes('nektar kovana getir'))
  return line ? `${line.have}/${line.need}` : 'Henüz başlamadı'
})
function reflectionCheckSummary(id: 'routeEvidence' | 'boxTransfer' | 'boardsTransfer' | 'boardsReason' | 'freshTransfer' | 'freshTransferMatches' | 'freshTransferPlanCheck' | 'freshTransferMethod' | 'freshTransferRetry' | 'freshTransferRetryMatches' | 'freshTransferRetryPlanCheck' | 'freshTransferRetryMethod') {
  const item = queen.reflectionEvidence[id]
  if (!item || item.attempts === 0) {
    return firstReflectionRecorded.value ? 'Bu eski kayıtta kontrol denemesi ayrıntısı saklanmamış.' : 'Henüz ölçülmedi.'
  }
  if (item.firstCorrect === true) return `İlk kontrolde doğru (${item.attempts} kontrol). Bu tek başına bağımsız başarı veya ustalık kanıtı değildir.`
  if (item.correctAttempts > 0) return `İlk kontrol yanlıştı; ${item.correctAttempts} sonraki kontrolde doğru yanıt kaydedildi (${item.attempts} kontrol).`
  return `İlk kontrol yanlıştı; doğru yanıt kaydı yok (${item.attempts} kontrol).`
}
function habitatCheckSummary(id: 'inquiryQuestion' | 'gameObservation' | 'sourceInference' | 'sourceCheck' | 'sourceCompare' | 'evidenceLimit' | 'newContextTransfer' | 'transferEvidence' | 'transferInference' | 'transferRetest') {
  const item = queen.habitatCheckEvidence[id]
  if (item.firstCorrect === null || item.attempts === 0) return 'Henüz ölçülmedi.'
  if (item.firstCorrect) return `İlk yanıtta doğru (${item.attempts} kontrol). Bu oyun içi kontrol resmî kazanım veya ustalık kanıtı değildir.`
  if (item.correctAttempts > 0) return `İlk yanıt yanlıştı; geri bildirimden sonra düzeltildi (${item.attempts} kontrol).`
  return `İlk yanıt yanlıştı; henüz doğru yanıt kaydı yok (${item.attempts} kontrol).`
}

watch(() => game.journalOpen, (open) => {
  if (open) {
    selectedId.value = entries.value.find(e => e.unread)?.id ?? entries.value[0]?.id ?? null
    tab.value = 'entries'
  }
  else {
    game.markJournalRead()
  }
})

const SLOT_LABEL: Record<KeepsakeSlot, string> = { head: 'Baş', face: 'Yüz', neck: 'Boyun', side: 'Yan', back: 'Sırt', tail: 'Kuyruk' }
const keepsakes = computed(() => KEEPSAKE_LIST.map((id) => {
  const def = KEEPSAKES[id]
  const found = game.keepsakes.includes(id)
  const where = def.from === 'queen' ? 'Bir gün Kraliçe Arı’dan gelecek.' : `${placeSeen(def.from) ? POI_BY_ID[def.from].name : 'Henüz bulamadığın bir yerde'} bekliyor.`
  return { id, def, found, worn: game.wearing[def.slot] === id, where }
}))
function placeSeen(id: keyof typeof POI_BY_ID) {
  void game.revealTick
  const loc = world.pois.find(x => x.id === id)
  return !!loc && game.discovered.has(hexKey(loc.hex))
}

const places = computed(() => {
  void game.revealTick
  return POIS.map((p) => {
    const loc = world.pois.find(x => x.id === p.id)
    const seen = !!loc && game.discovered.has(hexKey(loc.hex))
    return { ...p, seen, visited: game.visitedPois.includes(p.id) }
  })
})
</script>

<template>
  <UiDialog :open="game.journalOpen" title="Arı Günlüğüm" wide @close="game.journalOpen = false">
    <div class="tabs" role="tablist" aria-label="Günlük bölümleri">
      <button role="tab" :aria-selected="tab === 'entries'" :class="{ on: tab === 'entries' }" @click="tab = 'entries'">
        Notlar <span class="count">{{ game.journal.length }}</span>
      </button>
      <button role="tab" :aria-selected="tab === 'places'" :class="{ on: tab === 'places' }" @click="tab = 'places'">
        Yerler <span class="count">{{ game.visitedPois.length }}/{{ POIS.length }}</span>
      </button>
      <button role="tab" :aria-selected="tab === 'keepsakes'" :class="{ on: tab === 'keepsakes' }" @click="tab = 'keepsakes'">
        Hatıralar <span class="count">{{ game.keepsakes.length }}/{{ KEEPSAKE_LIST.length }}</span>
      </button>
    </div>

    <div v-if="tab === 'entries'" class="book" role="tabpanel">
      <nav class="index" aria-label="Günlük notları">
        <ul>
          <li v-for="e in entries" :key="e.id">
            <button :class="{ on: selected?.id === e.id }" :aria-current="selected?.id === e.id ? 'true' : undefined" @click="selectedId = e.id">
              <span class="dot" :class="{ unread: e.unread }" aria-hidden="true" />
              <span class="t">{{ e.title }}</span>
              <span v-if="e.unread" class="sr-only">(yeni)</span>
            </button>
          </li>
        </ul>
      </nav>
      <article v-if="selected" class="page" aria-live="polite">
        <div class="art-wrap">
          <JournalArt :subject="selected.subject" />
        </div>
        <p class="day">
          {{ selected.day }}. gün
        </p>
        <h3>{{ selected.title }}</h3>
        <p class="text">
          {{ selected.body }}
        </p>
      </article>
    </div>

    <div v-else-if="tab === 'keepsakes'" class="keepsakes" role="tabpanel">
      <p class="hint">
        Adada bulduğun takılar. Baş, yüz, boyun, yan, sırt ve kuyruk için birer tane takabilirsin.
      </p>
      <ul>
        <li v-for="k in keepsakes" :key="k.id" :class="{ found: k.found, worn: k.worn }">
          <div class="meta">
            <strong>{{ k.found ? k.def.name : '???' }}</strong>
            <span class="slot">{{ SLOT_LABEL[k.def.slot] }}</span>
            <span>{{ k.found ? k.def.blurb : k.where }}</span>
          </div>
          <button
            v-if="k.found"
            class="chip-btn"
            :class="{ primary: !k.worn }"
            :aria-pressed="k.worn"
            @click="game.toggleWear(k.id)"
          >
            {{ k.worn ? 'Çıkar' : 'Tak' }}
          </button>
        </li>
      </ul>
    </div>

  </UiDialog>
</template>

<style scoped>
.tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 14px;
}
.tabs button {
  min-height: 48px;
  padding: 0 16px;
  border-radius: 999px;
  border: 2px solid var(--line);
  background: var(--paper);
  font-weight: 600;
}
.tabs button.on {
  background: var(--honey);
  border-color: var(--honey-deep);
  color: #3a2618;
}
.keepsakes .hint {
  margin: 0 0 10px;
  color: var(--ink-soft);
}
.learning-report {
  display: grid;
  gap: 12px;
  max-width: 780px;
}
.habitat-question {
  min-width: 0;
  margin: 12px 0;
  padding: 10px;
  border: 1px solid var(--line);
  border-radius: 12px;
}
.habitat-worked-example { margin: 10px 0 14px; padding: 10px 12px; border: var(--panel-border); border-radius: 10px; background: var(--panel-bg); }
.habitat-worked-example ol { margin: 6px 0 0; padding-left: 22px; }
.habitat-worked-example li { margin: 5px 0; }
.completed-habitat-step { margin: 6px 0; border: 1px solid rgba(90, 60, 30, 0.28); border-radius: 8px; background: var(--panel-bg); }
.completed-habitat-step summary { min-height: 48px; display: flex; align-items: center; padding: 6px 10px; font-weight: 700; cursor: pointer; }
.completed-habitat-step > p { margin: 0; padding: 0 10px 10px; }
.habitat-question legend { padding: 0 4px; font-weight: 700; }
.habitat-question label { display: flex; align-items: center; gap: 10px; min-height: 48px; padding: 6px 8px; border-radius: 8px; }
.habitat-question label:has(input:checked) { background: color-mix(in srgb, var(--accent) 14%, transparent); }
.habitat-question input { width: 22px; height: 22px; flex: 0 0 22px; }
.habitat-transfer-data { width: 100%; border-collapse: collapse; margin: 8px 0; }
.habitat-transfer-data caption { text-align: left; font-weight: 700; padding: 4px 0; }
.habitat-transfer-data th, .habitat-transfer-data td { border: 1px solid color-mix(in srgb, var(--ink) 22%, transparent); padding: 6px 8px; text-align: left; }
.habitat-transfer-data th { font-weight: 700; }
.habitat-submit { min-height: 48px; margin-top: 6px; padding: 8px 14px; }
.check-feedback { margin: 8px 0 0; font-weight: 700; }
.habitat-evidence-list { margin-top: 8px; }
.learning-report h3,
.learning-report h4,
.learning-report p {
  margin: 0;
}
.learning-report .hint,
.learning-report .status,
.learning-report .not-measured {
  color: var(--ink-soft);
  line-height: 1.5;
}
.outcome-card,
.learning-report .not-measured {
  padding: 14px 16px;
  border: 2px solid var(--line);
  border-radius: 16px;
  background: var(--paper);
}
.outcome-card {
  display: grid;
  gap: 8px;
}
.current-goals {
  margin: 0;
  padding-left: 22px;
  display: grid;
  gap: 4px;
  color: var(--ink-soft);
  line-height: 1.45;
}
.evidence-list {
  display: grid;
  gap: 8px;
  margin: 0;
  padding-left: 26px;
}
.evidence-list li {
  padding: 10px 12px;
  border: 2px dashed var(--line);
  border-radius: 14px;
  background: var(--paper);
}
.evidence-list li.complete {
  border-style: solid;
  border-color: color-mix(in srgb, #4e8a45 48%, var(--line));
}
.evidence-list li.attempted {
  border-style: solid;
  border-color: color-mix(in srgb, #c77c18 48%, var(--line));
}
.evidence-list strong,
.evidence-list span {
  display: block;
}
.evidence-list span {
  margin-top: 3px;
  color: var(--ink-soft);
  line-height: 1.45;
}
.keepsakes ul {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 10px;
}
.keepsakes li {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 16px;
  border: 2px dashed var(--line);
  background: var(--paper);
}
.keepsakes li.found {
  border-style: solid;
}
.keepsakes li.worn {
  border-color: var(--honey-deep);
  background: color-mix(in srgb, var(--honey) 25%, var(--paper));
}
.keepsakes .meta {
  flex: 1;
  display: grid;
  gap: 2px;
  font-size: 0.9rem;
}
.keepsakes .slot {
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--honey-deep);
}
.count {
  opacity: 0.7;
  margin-left: 4px;
}
.book {
  display: grid;
  grid-template-columns: minmax(180px, 240px) minmax(0, 1fr);
  gap: 18px;
  min-height: 360px;
}
/* Grid items default to min-width: auto, which lets the scrolling index push the page wider than the dialog. */
.book > * {
  min-width: 0;
}
.index ul {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.index button {
  width: 100%;
  min-height: 48px;
  display: flex;
  align-items: center;
  gap: 10px;
  text-align: left;
  padding: 6px 12px;
  border: none;
  border-radius: 12px;
  background: transparent;
  font-weight: 500;
}
.index button:hover {
  background: var(--paper-2);
}
.index button.on {
  background: var(--paper-2);
  font-weight: 700;
}
.dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--line);
  flex: none;
}
.dot.unread {
  background: #ff7a8a;
}
.page {
  background:
    repeating-linear-gradient(180deg, transparent 0 31px, rgba(200, 170, 130, 0.25) 31px 32px),
    #fffdf6;
  border-radius: 18px;
  border: 2px solid var(--line);
  padding: 18px 22px 22px;
  font-family: var(--font-hand);
  box-shadow: inset 6px 0 0 rgba(255, 182, 39, 0.35);
}
.art-wrap {
  max-width: 220px;
  margin: 0 auto 6px;
}
.day {
  margin: 0;
  color: var(--ink-soft);
  font-size: 1.05rem;
}
h3 {
  margin: 2px 0 8px;
  font-size: 1.7rem;
  font-weight: 400;
}
.text {
  margin: 0;
  font-size: 1.3rem;
  line-height: 32px;
}
.places ul {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 12px;
}
.places li {
  display: flex;
  gap: 10px;
  align-items: center;
  padding: 10px;
  border-radius: 16px;
  border: 2px dashed var(--line);
}
.places li.seen {
  border-style: solid;
  background: #fffdf6;
}
.places li.visited {
  border-color: var(--honey);
}
.thumb {
  width: 64px;
  height: 52px;
  flex: none;
  display: grid;
  place-items: center;
  font-size: 1.6rem;
  font-weight: 700;
  color: var(--ink-soft);
}
.meta {
  display: flex;
  flex-direction: column;
  font-size: 0.95rem;
}
.meta span {
  color: var(--ink-soft);
  font-size: 0.85rem;
}
@media (max-width: 640px) {
  .book {
    grid-template-columns: minmax(0, 1fr);
    min-height: 0;
  }
  .page {
    padding: 14px 16px 18px;
  }
  .art-wrap {
    max-width: 160px;
  }
  .index ul {
    flex-direction: row;
    overflow-x: auto;
    padding-bottom: 4px;
  }
  .index button {
    white-space: nowrap;
  }
}
</style>

