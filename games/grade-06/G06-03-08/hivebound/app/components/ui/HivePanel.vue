<script setup lang="ts">
import { nextTick, ref, watch } from 'vue'
import { type CellStatus, HIVE_DOOR, QUEEN_CELL, useHive } from '~/stores/hive'
import { useQueen } from '~/stores/queen'
import type { PickerOption } from './UiPicker.vue'
import { MAX_WORKERS, useColony, workCell } from '~/stores/colony'
import { SPECIES } from '~/utils/species'
import { useGame } from '~/stores/game'
import { ALL_RESOURCES, type Amounts, BUILDINGS, RESOURCE_INFO, TRAY_CAP, UNLOCK_CELL_COST, formatAmounts } from '~/utils/resources'
import { transferAnswerOptions, transferPrompt } from '~/utils/fresh-transfer'

/*
 * The hive's compact card: the store, and whatever cell the bee is looking at. Bigger pages
 * open on demand instead: B builds, C shows the colony, U the upgrades.
 */
const hive = useHive()
const game = useGame()
const colony = useColony()
const queen = useQueen()
const freshTransferScenario = computed(() => queen.freshTransferScenario)
const freshTransferRetryScenario = computed(() => queen.freshTransferRetryScenario)
const freshTransferNearOptions = computed(() => transferAnswerOptions(freshTransferScenario.value, 'near'))
const freshTransferFarOptions = computed(() => transferAnswerOptions(freshTransferScenario.value, 'far'))
const freshTransferRetryNearOptions = computed(() => transferAnswerOptions(freshTransferRetryScenario.value, 'near'))
const freshTransferRetryFarOptions = computed(() => transferAnswerOptions(freshTransferRetryScenario.value, 'far'))

const queenLines = computed(() => {
  void hive.rev
  void colony.rev
  void game.visitedPois.length
  void queen.done
  return queen.lines()
})
const queenReady = computed(() => queenLines.value.every(l => l.done))
const boardsTransferPrompt = ref<HTMLElement | null>(null)
watch(() => queen.transferPassed, async (passed) => {
  if (!passed) return
  await nextTick()
  boardsTransferPrompt.value?.focus()
})
const planEvidence = computed(() => {
  if (!queen.current.askForPlan) return ''
  if (queen.planRoute === 'near') return `Seçiminden sonra kısa yolda ${queen.selectedRouteProgress}/2 farklı yakın çiçeklikten topladın.`
  if (queen.planRoute === 'sunflower') return `Seçiminden sonra ayçiçeği yolunda ${queen.selectedRouteProgress}/6 damla topladın.`
  return 'Bir toplama yolu seç; sonra o yola ait nektarı toplayıp gözlemle.'
})

/** Bees that could be sent to the selected building (anyone not already there). */
function freeBees(key: string) {
  return colony.bees.filter(b => workCell(b.job) !== key)
}
function helperOptions(key: string): PickerOption[] {
  return freeBees(key).map(b => ({
    value: String(b.id),
    label: b.name,
    note: SPECIES[b.species].name,
    swatch: { fill: SPECIES[b.species].look.colors.body, border: SPECIES[b.species].look.colors.stripe },
  }))
}

// Tick a clock so countdowns and progress bars move.
const now = ref(Date.now())
let timer: ReturnType<typeof setInterval> | undefined
onMounted(() => (timer = setInterval(() => (now.value = Date.now()), 500)))
onBeforeUnmount(() => clearInterval(timer))

/* ---------------- selection ---------------- */
const sel = computed(() => {
  const key = hive.selected
  if (!key || key === HIVE_DOOR) return null
  void hive.rev
  return {
    key,
    status: hive.status(key, now.value),
    building: hive.cells[key]?.building,
    output: hive.cells[key]?.output ?? 0,
  }
})
const selBuilding = computed(() => (sel.value?.building ? BUILDINGS[sel.value.building] : null))

function statusText(st: CellStatus, output = 0): string {
  const tray = output > 0 ? `, ${output} ürün toplanmayı bekliyor` : ''
  switch (st.kind) {
    case 'queen': return 'minderinde dinleniyor'
    case 'locked': return 'balmumuyla mühürlü'
    case 'empty': return 'yapı kurmaya hazır'
    case 'storage': return 'fazladan ürün saklıyor'
    case 'working': return st.remaining > 0 ? `çalışıyor, ${st.remaining} sn kaldı${tray}` : `işini bitirmek üzere${tray}`
    case 'waiting': return `${formatAmounts(st.missing) || 'boş yer'} bekliyor${tray}`
    case 'full': return output ? `tepsi dolu, ${output} ürün toplanmayı bekliyor` : 'tepsi dolu, devam etmek için ürünleri topla'
    case 'paused': return `duraklatıldı${tray}`
  }
}

function missingText(cost: Amounts) {
  const m = hive.missing(cost)
  return Object.keys(m).length ? `Biraz daha gerekli: ${formatAmounts(m)}` : ''
}

const costList = (a: Amounts) => ALL_RESOURCES.filter(r => a[r]).map(r => ({ r, n: a[r]!, ok: hive.stock[r] >= a[r]! }))
</script>

<template>
  <section class="hive-panel panel" aria-labelledby="hive-title">
    <header class="head">
      <h2 id="hive-title">
        Vızır Vızır Merkez Kovan
      </h2>
    </header>

    <!-- Store -->
    <div class="store">
      <h3 class="label">
        Depo <span class="cap">her üründen en çok {{ hive.storageCap }}</span>
      </h3>
      <ul class="stock">
        <li v-for="r in ALL_RESOURCES" :key="r" :class="{ zero: !hive.stock[r] }">
          <ResourceIcon :name="r" />
          <span class="n">{{ hive.stock[r] }}</span>
          <span class="sr-only">{{ RESOURCE_INFO[r].name }}</span>
        </li>
      </ul>
    </div>

    <div class="body">
      <div v-if="hive.selected === HIVE_DOOR" class="detail" aria-live="polite">
        <h3>Kovan kapısı</h3>
        <p class="blurb">
          Çayıra açılan yol.
        </p>
        <button class="chip-btn primary" @click="game.leaveHive()">
          <span class="kbd hide-touch" aria-hidden="true">F</span> Kovandan çık
        </button>
      </div>
      <div v-else-if="sel" class="detail" aria-live="polite">
        <!-- Queen -->
        <template v-if="sel.key === QUEEN_CELL">
          <h3>Özlem Hoca <span class="level">Kovan seviyesi {{ queen.hiveLevel }}</span></h3>
          <p class="request-title">
            ♛ {{ queen.current.title }}
          </p>
          <p class="blurb">
            “{{ queen.current.ask }}”
          </p>
          <PlanChooser v-if="queen.current.askForPlan" />
          <ul class="q-lines">
            <li v-for="l in queenLines" :key="l.label" :class="{ done: l.done }">
              <ResourceIcon v-if="l.resource" :name="l.resource" />
              <span>{{ l.done ? '✓' : '·' }} {{ l.label }}</span>
              <span v-if="l.need > 1" class="n">{{ l.have }}/{{ l.need }}</span>
            </li>
          </ul>
          <button class="chip-btn primary" :disabled="!queenReady" @click="queen.talk()">
            <span class="kbd hide-touch" aria-hidden="true">F</span> {{ queenReady ? (queen.current.askForPlan ? 'Planını anlat' : 'Görevi Özlem Hoca’ya anlat') : 'İstenenleri tamamla' }}
          </button>
          <form v-if="queen.showPlan" class="plan-note" @submit.prevent="queen.submitPlan()">
            <template v-if="!queen.transferPassed || queen.transferBoardsPassed">
            <p class="plan-evidence">Oyunda gözlemlediğin: {{ planEvidence }}</p>
            <label for="solution-plan">Hangi rotayı tamamladın?
              <select id="solution-plan" v-model="queen.planDraft" @change="queen.invalidatePlanExplanation()">
                <option value="" disabled>Bir rota seç</option>
                <option value="near">İki farklı yakın çiçeklik</option>
                <option value="sunflower">Ayçiçeğinden altı damla</option>
              </select>
            </label>
            <label for="solution-reason">Bu rota altı damla hedefine nasıl ulaştı?
              <select id="solution-reason" v-model="queen.planReason" @change="queen.invalidatePlanExplanation()">
                <option value="" disabled>Bir açıklama seç</option>
                <option value="route-counter">Rotanın kendi sayacı altı damlayı gösterdi.</option>
                <option value="distance">En kısa uçuş her zaman altı damla getirir.</option>
                <option value="combine">Farklı rotalardaki damlaları birleştirebilirim.</option>
              </select>
            </label>
            <fieldset class="transfer-check">
              <legend>Planını kanıtla kontrol et</legend>
              <label for="plan-evidence-choice">Seçtiğin rotada hangi oyun kanıtı var?
                <select id="plan-evidence-choice" v-model="queen.planEvidenceChoice" @change="queen.invalidatePlanExplanation()">
                  <option value="" disabled>Bir kanıt seç</option>
                  <option value="near-patches">İki farklı yakın çiçekliğin rota sayacı</option>
                  <option value="sunflower-six">Ayçiçeğinden topladığım nektar sayacı</option>
                  <option value="any-six">Toplam nektar; hangi rotayı seçtiğim önemli değil</option>
                </select>
              </label>
              <label for="plan-link-choice">Bu kanıt hedefle nasıl bağlantılı?
                <select id="plan-link-choice" v-model="queen.planLinkChoice" @change="queen.invalidatePlanExplanation()">
                  <option value="" disabled>Bir bağlantı seç</option>
                  <option value="six-goal">Seçtiğim rotanın sayacı altı damla hedefini karşıladığını gösterir.</option>
                  <option value="distance">Daha kısa uçuş her zaman daha çok nektar getirir.</option>
                  <option value="anything">Farklı rotalardaki sayıları birbirine ekleyebilirim.</option>
                </select>
              </label>
              <button class="chip-btn" type="button" @click="queen.checkPlanExplanation()">Plan kanıtımı kontrol et</button>
              <p v-if="queen.planCheckFeedback" class="transfer-feedback" aria-live="polite">{{ queen.planCheckFeedback }}</p>
            </fieldset>
            </template>
            <fieldset class="transfer-check">
              <legend>{{ queen.transferPassed ? 'İlk aktarım tamamlandı' : 'Yeni bir durumda dene' }}</legend>
              <template v-if="!queen.transferPassed">
              <p>Sınıf panosu için 5 karta ihtiyacın var. Her yakın kutuda 2 kart, tek uzak kutuda 5 kart var. Hedefe ulaşmak için kaç kutuya gitmen gerekir?</p>
              <label for="transfer-near">Yakın kutu ziyaret sayısı
                <select id="transfer-near" v-model="queen.transferNearBoxes" @change="queen.invalidateTransfer()"><option value="" disabled>Bir sayı seç</option><option value="2">2 ziyaret</option><option value="3">3 ziyaret</option><option value="4">4 ziyaret</option></select>
              </label>
              <label for="transfer-far">Uzak kutu ziyaret sayısı
                <select id="transfer-far" v-model="queen.transferFarBoxes" @change="queen.invalidateTransfer()"><option value="" disabled>Bir sayı seç</option><option value="1">1 ziyaret</option><option value="2">2 ziyaret</option><option value="3">3 ziyaret</option></select>
              </label>
              <label for="transfer-choice">Daha az kutu ziyareti gerektiren plan
                <select id="transfer-choice" v-model="queen.transferChoice" @change="queen.invalidateTransfer()">
                  <option value="" disabled>Bir plan seç</option>
                  <option value="near">Yakın kutular</option>
                  <option value="far">Uzak kutu</option>
                </select>
              </label>
              <label for="transfer-why">Bu plan neden daha az ziyaret gerektiriyor?
                <select id="transfer-why" v-model="queen.transferWhy" @change="queen.invalidateTransfer()">
                  <option value="" disabled>Bir gerekçe seç</option>
                  <option value="capacity">Uzak kutu, hedef olan 5 kartı tek seferde taşır.</option>
                  <option value="near">Yakın kutular eve daha yakındır.</option>
                  <option value="two-enough">İki yakın kutu 5 karta yeter.</option>
                </select>
              </label>
              <button class="chip-btn" type="button" @click="queen.checkTransfer()">Hesabımı kontrol et</button>
              <p class="note transfer-next-step" aria-live="polite">
                İlk planı kontrol edince iki hedefli yeni durum açılır.
              </p>
              <p v-if="queen.transferFeedback" class="transfer-feedback" aria-live="polite">{{ queen.transferFeedback }}</p>
              </template>
              <p v-else class="note" aria-live="polite">İlk plan tamamlandı. Önceki yanıt ve geri bildirim kapalı; iki hedefli yeni durumda kendi planını kur.</p>
            </fieldset>
            <fieldset v-if="queen.transferPassed" class="transfer-check">
              <legend>İki hedef için yeni bir plan kur</legend>
              <p ref="boardsTransferPrompt" tabindex="-1" aria-live="polite">Yeni durum: Şimdi iki panonun da 4 karta ihtiyacı var. Küçük kutu 2, tek büyük kutu 5 kart taşıyabilir; büyük kutu yalnız bir kez kullanılabilir ve bir panoya bırakılır. Yalnız küçük kutu planında toplam kaç ziyaret gerekir? Bir büyük kutuyu kullanırsan diğer pano için kaç küçük kutu ziyareti gerekir?</p>
              <label for="boards-small-trips">Yalnız küçük kutularla toplam ziyaret
                <select id="boards-small-trips" v-model="queen.transferBoardsSmallTrips" @change="queen.invalidateBoardsTransfer()"><option value="" disabled>Bir sayı seç</option><option value="2">2 ziyaret</option><option value="3">3 ziyaret</option><option value="4">4 ziyaret</option><option value="5">5 ziyaret</option></select>
              </label>
              <label for="boards-mixed-small-trips">Bir büyük kutudan sonra küçük kutu ziyaretleri
                <select id="boards-mixed-small-trips" v-model="queen.transferBoardsMixedSmallTrips" @change="queen.invalidateBoardsTransfer()"><option value="" disabled>Bir sayı seç</option><option value="1">1 ziyaret</option><option value="2">2 ziyaret</option><option value="3">3 ziyaret</option></select>
              </label>
              <label for="boards-choice">Daha az toplam ziyaretli plan
                <select id="boards-choice" v-model="queen.transferBoardsChoice" @change="queen.invalidateBoardsTransfer()">
                  <option value="" disabled>Bir plan seç</option>
                  <option value="small">Yalnız küçük kutular</option>
                  <option value="mixed">Bir büyük kutu ve küçük kutular</option>
                </select>
              </label>
              <label for="boards-why">Bu plan neden daha az ziyaret gerektiriyor?
                <select id="boards-why" v-model="queen.transferBoardsWhy" @change="queen.invalidateBoardsTransfer()">
                  <option value="" disabled>Bir gerekçe seç</option>
                  <option value="mixed-capacity">Büyük kutu bir panoya gereken 4 kartı tek ziyarette götürür.</option>
                  <option value="one-board">İki pano aynı yerde olduğu için tek kutu yeter.</option>
                  <option value="small-near">Küçük kutular daha yakın.</option>
                </select>
              </label>
              <button class="chip-btn" type="button" @click="queen.checkBoardsTransfer()">İki planı karşılaştır</button>
              <p v-if="queen.transferBoardsFeedback" class="transfer-feedback" aria-live="polite">{{ queen.transferBoardsFeedback }}</p>
              <label v-if="queen.transferBoardsPassed" for="boards-reason">İki hedefli planda ziyaret sayısı neden azalıyor?
                <select id="boards-reason" v-model="queen.transferBoardsReason" @change="queen.invalidateBoardsReview()"><option value="" disabled>Bir açıklama seç</option><option value="one-large">Büyük kutu bir panoya gereken 4 kartı tek ziyarette taşır; öteki pano için iki küçük ziyaret gerekir.</option><option value="same-place">İki pano aynı yerde olduğu için tek kutu ikisine de yeter.</option><option value="near-small">Küçük kutular daha yakında olduğu için ziyaret sayısı azalır.</option></select>
              </label>
              <button v-if="queen.transferBoardsPassed" class="chip-btn" type="button" @click="queen.checkBoardsReason()">Açıklamamı kontrol et</button>
              <p v-if="queen.transferBoardsReasonFeedback" class="transfer-feedback" aria-live="polite">{{ queen.transferBoardsReasonFeedback }}</p>
            </fieldset>
            <fieldset v-if="queen.transferBoardsReasonPassed" class="transfer-check fresh-transfer">
              <legend>Başka bir bağlamda ilk planını seç</legend>
              <p>{{ transferPrompt(freshTransferScenario) }}</p>
              <label for="fresh-transfer-near">Yakındaki iki istasyonu sonuçlarıyla eşleştir
                <select id="fresh-transfer-near" v-model="queen.freshTransferNearMatch" @change="queen.invalidateFreshTransfer()">
                  <option value="" disabled>Bir sonuç seç</option>
                  <option v-for="option in freshTransferNearOptions" :key="option.value" :value="option.value">{{ option.label }}</option>
                </select>
              </label>
              <label for="fresh-transfer-far">Uzak istasyonu sonuçlarıyla eşleştir
                <select id="fresh-transfer-far" v-model="queen.freshTransferFarMatch" @change="queen.invalidateFreshTransfer()">
                  <option value="" disabled>Bir sonuç seç</option>
                  <option v-for="option in freshTransferFarOptions" :key="option.value" :value="option.value">{{ option.label }}</option>
                </select>
              </label>
              <label for="fresh-transfer-plan">En kısa yeterli plan
                <select id="fresh-transfer-plan" v-model="queen.freshTransferPlan" @change="queen.invalidateFreshTransfer()">
                  <option value="" disabled>Bir plan seç</option>
                  <option value="near">İki yakın istasyonu kullan</option>
                  <option value="far">Uzak istasyona git</option>
                  <option value="single-near">Yalnız bir yakın istasyona git</option>
                </select>
              </label>
              <label for="fresh-transfer-reason">İlk önce hangi ölçütü kontrol edersin?
                <select id="fresh-transfer-reason" v-model="queen.freshTransferReason" @change="queen.invalidateFreshTransfer()">
                  <option value="" disabled>İlk ölçütü seç</option>
                  <option value="capacity">Plan ihtiyacı karşılıyor mu?</option>
                  <option value="round-trip">Toplam gidiş-dönüş adımı kaç?</option>
                  <option value="largest">Hangi istasyonda daha çok ürün var?</option>
                </select>
              </label>
              <label for="fresh-transfer-second-reason">Sonra hangi ölçütü karşılaştırırsın?
                <select id="fresh-transfer-second-reason" v-model="queen.freshTransferSecondReason" @change="queen.invalidateFreshTransfer()">
                  <option value="" disabled>Sonraki ölçütü seç</option>
                  <option value="capacity">Plan ihtiyacı karşılıyor mu?</option>
                  <option value="round-trip">Toplam gidiş-dönüş adımı kaç?</option>
                  <option value="largest">Hangi istasyonda daha çok ürün var?</option>
                </select>
              </label>
              <button class="chip-btn" type="button" @click="queen.checkFreshTransfer()">Eşleştirmemi ve planımı kontrol et</button>
              <p v-if="queen.freshTransferFeedback" class="transfer-feedback" aria-live="polite">{{ queen.freshTransferFeedback }}</p>
              <p class="note">Bu ilk yanıt, önceki rehberli çalışmalardan ayrı kaydedilir. Sonraki denemeler öğrenme/onarım kanıtıdır; tek başına ustalık göstermez. Bu özgün oyun kontrolü MEB sorusu değildir.</p>
              <section v-if="queen.reflectionEvidence.freshTransfer.firstCorrect === false" class="transfer-repair" aria-labelledby="fresh-transfer-repair-title">
                <h4 id="fresh-transfer-repair-title">Çözümü incele</h4>
                <p>Yakın istasyonlar {{ freshTransferScenario.nearA }} + {{ freshTransferScenario.nearB }} = {{ freshTransferScenario.nearA + freshTransferScenario.nearB }} {{ freshTransferScenario.item }} sağlar. Gidiş-dönüş toplamı ({{ freshTransferScenario.nearADistance }} + {{ freshTransferScenario.nearBDistance }}) × 2 = {{ (freshTransferScenario.nearADistance + freshTransferScenario.nearBDistance) * 2 }} adımdır. Uzak istasyonun gidiş-dönüşü {{ freshTransferScenario.farDistance }} × 2 = {{ freshTransferScenario.farDistance * 2 }} adımdır; tek yakın istasyonun kapasitesi tüm ihtiyacı karşılamayabilir.</p>
                <button v-if="!queen.freshTransferRetryPassed" class="chip-btn" type="button" @click="queen.startFreshTransferRetry()">Çözümlü örneği inceledim; yeni durumu dene</button>
              </section>
              <fieldset v-if="queen.freshTransferRetryStarted" class="transfer-check fresh-transfer-retry">
                <legend>Farklı bir durumda onarımı dene</legend>
                <p>{{ transferPrompt(freshTransferRetryScenario) }}</p>
                <label for="fresh-transfer-retry-near">Yakındaki iki istasyonu sonuçlarıyla eşleştir
                  <select id="fresh-transfer-retry-near" v-model="queen.freshTransferRetryNearMatch" @change="queen.freshTransferRetryPassed = false; queen.freshTransferRetryFeedback = ''">
                    <option value="" disabled>Bir sonuç seç</option>
                    <option v-for="option in freshTransferRetryNearOptions" :key="option.value" :value="option.value">{{ option.label }}</option>
                  </select>
                </label>
                <label for="fresh-transfer-retry-far">Uzak istasyonu sonuçlarıyla eşleştir
                  <select id="fresh-transfer-retry-far" v-model="queen.freshTransferRetryFarMatch" @change="queen.freshTransferRetryPassed = false; queen.freshTransferRetryFeedback = ''">
                    <option value="" disabled>Bir sonuç seç</option>
                    <option v-for="option in freshTransferRetryFarOptions" :key="option.value" :value="option.value">{{ option.label }}</option>
                  </select>
                </label>
                <label for="fresh-transfer-retry-plan">En kısa yeterli plan
                  <select id="fresh-transfer-retry-plan" v-model="queen.freshTransferRetryPlan" @change="queen.freshTransferRetryPassed = false; queen.freshTransferRetryFeedback = ''">
                    <option value="" disabled>Bir plan seç</option>
                    <option value="near">İki yakın istasyonu kullan</option>
                    <option value="far">Uzak istasyona git</option>
                    <option value="single-near">Yalnız bir yakın istasyona git</option>
                  </select>
                </label>
                <label for="fresh-transfer-retry-reason">İlk önce hangi ölçütü kontrol edersin?
                  <select id="fresh-transfer-retry-reason" v-model="queen.freshTransferRetryReason" @change="queen.freshTransferRetryPassed = false; queen.freshTransferRetryFeedback = ''">
                    <option value="" disabled>İlk ölçütü seç</option>
                    <option value="capacity">Plan ihtiyacı karşılıyor mu?</option>
                    <option value="round-trip">Toplam gidiş-dönüş adımı kaç?</option>
                    <option value="largest">Hangi istasyonda daha çok ürün var?</option>
                  </select>
                </label>
                <label for="fresh-transfer-retry-second-reason">Sonra hangi ölçütü karşılaştırırsın?
                  <select id="fresh-transfer-retry-second-reason" v-model="queen.freshTransferRetrySecondReason" @change="queen.freshTransferRetryPassed = false; queen.freshTransferRetryFeedback = ''">
                    <option value="" disabled>Sonraki ölçütü seç</option>
                    <option value="capacity">Plan ihtiyacı karşılıyor mu?</option>
                    <option value="round-trip">Toplam gidiş-dönüş adımı kaç?</option>
                    <option value="largest">Hangi istasyonda daha çok ürün var?</option>
                  </select>
                </label>
                <button class="chip-btn" type="button" @click="queen.checkFreshTransferRetry()">Eşleştirmemi ve planımı kontrol et</button>
                <p v-if="queen.freshTransferRetryFeedback" class="transfer-feedback" aria-live="polite">{{ queen.freshTransferRetryFeedback }}</p>
              </fieldset>
              <p v-if="queen.reflectionEvidence.freshTransfer.firstCorrect === false && !queen.freshTransferRetryPassed" class="note">Yanıtı Günlük’e kaydetmek için önce çözümlü onarımı inceleyip yeni durum sorusunu doğru çöz.</p>
              <p v-else-if="queen.freshTransferRetryPassed" class="note">Yeni durum doğru çözüldü. İlk yanıt ve onarım sonrası kontrol Günlük’te ayrı raporlanır.</p>
            </fieldset>
            <p class="note">Yanlış bir açıklama seçersen nedenini görüp yeniden deneyebilirsin. Doğru yanıt, ilgili koşulu yeniden kontrol ettikten sonra açılır.</p>
            <button class="chip-btn primary" type="submit" :disabled="!queen.planDraft || !queen.planReason || !queen.planCheckPassed || !queen.transferPassed || !queen.transferBoardsPassed || !queen.transferBoardsReasonPassed || !queen.freshTransferComplete">Yanıtlarımı Günlük’e kaydet</button>
            <button class="chip-btn" type="button" @click="queen.showPlan = false">Biraz daha düşün</button>
          </form>
        </template>

        <!-- Sealed -->
        <template v-else-if="sel.status.kind === 'locked'">
          <h3>Mühürlü petek gözü</h3>
          <p class="blurb">
            Eski peteğin üstü balmumuyla kapalı. Yeni bir yapı kurmak için mührü aç.
          </p>
          <p v-if="!hive.canUnlock(sel.key)" class="note">
            Önce yanındaki bir petek gözünü aç.
          </p>
          <template v-else>
            <p class="costs">
              <span v-for="c in costList(UNLOCK_CELL_COST)" :key="c.r" class="cost" :class="{ short: !c.ok }"><ResourceIcon :name="c.r" />{{ c.n }}<span class="sr-only"> {{ RESOURCE_INFO[c.r].name }}</span></span>
            </p>
            <button class="chip-btn primary" :disabled="!hive.has(UNLOCK_CELL_COST)" @click="hive.unlock(sel.key)">
              <span class="kbd hide-touch" aria-hidden="true">F</span> Mührü aç
            </button>
            <p v-if="!hive.has(UNLOCK_CELL_COST)" class="note">
              {{ missingText(UNLOCK_CELL_COST) }}. Balmumu, Balmumu Atölyesi’nde üretilir.
            </p>
          </template>
        </template>

        <!-- Empty: point at the build menu -->
        <template v-else-if="sel.status.kind === 'empty'">
          <h3>Boş petek gözü</h3>
          <p class="blurb">
            Buraya yeni bir yapı kurabilirsin.
          </p>
          <button class="chip-btn primary" @click="game.buildMenuOpen = true">
            <span class="kbd hide-touch" aria-hidden="true">B</span> Yapı seç…
          </button>
        </template>

        <!-- A building -->
        <template v-else-if="selBuilding">
          <h3>{{ selBuilding.name }}</h3>
          <p class="blurb">
            {{ selBuilding.blurb }}
          </p>
          <template v-if="selBuilding.recipe">
            <p class="recipe">
              <template v-for="c in costList(selBuilding.recipe.in)" :key="c.r">
                <ResourceIcon :name="c.r" />{{ c.n }}
              </template>
              <span aria-hidden="true">→</span><span class="sr-only">üretir</span>
              <template v-for="(n, r) in selBuilding.recipe.out" :key="r">
                <ResourceIcon :name="r" />{{ n }}
              </template>
              <span class="secs">· her üretim {{ Math.round(((void now, hive.batchMs(sel.key)) / 1000)) }} sn</span>
            </p>
            <div class="helpers" role="group" :aria-label="`${selBuilding.name} yardımcıları`">
              <span class="label">Yardımcılar {{ colony.workersAt(sel.key).length }}/{{ MAX_WORKERS }}</span>
              <span v-for="b in colony.workersAt(sel.key)" :key="b.id" class="helper">
                <span class="swatch" :style="{ background: SPECIES[b.species].look.colors.body, borderColor: SPECIES[b.species].look.colors.stripe }" aria-hidden="true" />
                {{ b.name }}
                <button class="unassign" :aria-label="`${b.name} adlı arıyı dinlenmeye gönder`" @click="colony.setJob(b.id, null)">×</button>
              </span>
              <UiPicker
                v-if="colony.workersAt(sel.key).length < MAX_WORKERS && freeBees(sel.key).length"
                class="assign"
                :options="helperOptions(sel.key)"
                :model-value="null"
                placeholder="+ Yardımcı arı ekle"
                :label="`${selBuilding.name} yapısına yardımcı arı ekle`"
                @update:model-value="id => colony.setJob(Number(id), `cell:${sel!.key}`)"
              />
              <span v-else-if="!colony.bees.length" class="note">Burada çalışması için bir yabani arıyla arkadaş ol.</span>
            </div>
            <p v-if="colony.workersAt(sel.key).length" class="note">
              Yardımcı arılar üretimi hızlandırır ve ürünleri depoya taşır.
            </p>
            <p class="status">
              {{ statusText(sel.status, 0).replace(/^./, m => m.toUpperCase()) }}.
            </p>
            <div v-if="sel.status.kind === 'working'" class="progress" aria-hidden="true">
              <span :style="{ width: `${sel.status.progress * 100}%` }" />
            </div>
            <div class="tray">
              <span>Tepsi: <strong>{{ sel.output }}</strong> / {{ TRAY_CAP }}</span>
              <span class="tray-actions">
                <button class="chip-btn" :aria-pressed="!!hive.cells[sel.key]?.paused" @click="hive.togglePause(sel.key)">
                  {{ hive.cells[sel.key]?.paused ? 'Devam et' : 'Duraklat' }}
                </button>
                <button class="chip-btn primary" :disabled="!sel.output" @click="hive.collect(sel.key)">
                  <span class="kbd hide-touch" aria-hidden="true">F</span> Ürünleri topla
                </button>
              </span>
            </div>
          </template>
          <p v-else-if="selBuilding.housing" class="status">
            {{ selBuilding.housing }} yardımcı arı için yuva. Kolonide {{ colony.capacity }} yataktan {{ colony.bees.length }} tanesi dolu.
          </p>
          <p v-else class="status">
            Her üründen depoya {{ selBuilding.storage }} birim daha sığdırır.
          </p>
        </template>
      </div>
    </div>

  </section>
</template>

<style scoped>
.hive-panel {
  position: absolute;
  top: max(14px, env(safe-area-inset-top));
  right: max(14px, env(safe-area-inset-right));
  width: min(340px, calc(100vw - 28px));
  max-height: calc(100vh - 28px - 76px);
  display: flex;
  flex-direction: column;
  padding: 14px 16px;
  overflow: hidden;
}
.head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
h2 {
  margin: 0;
  font-size: 1.3rem;
}
h3 {
  margin: 0 0 4px;
  font-size: 1.05rem;
}
.label {
  margin: 12px 0 6px;
  font-size: 0.8rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--honey-deep);
}
.cap {
  text-transform: none;
  letter-spacing: 0;
  color: var(--ink-soft);
  font-weight: 500;
}
.stock {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 6px 10px;
  font-weight: 700;
}
.stock li {
  display: flex;
  align-items: center;
  gap: 4px;
}
.stock li.zero {
  opacity: 0.45;
}
.body {
  overflow-y: auto;
  flex: 1;
  margin: 0 -6px;
  padding: 0 6px 6px;
}
/* On short screens the card scrolls: fade its bottom edge while there's more below, so buttons
   under the fold don't look cut off. Scroll-driven, so it clears once you reach the end. */
@property --more {
  syntax: '<length>';
  inherits: false;
  initial-value: 0px;
}
@supports (animation-timeline: scroll()) {
  .body {
    mask-image: linear-gradient(to bottom, #000 calc(100% - var(--more)), transparent);
    animation: more-below linear both;
    animation-timeline: scroll(self);
  }
}
@keyframes more-below {
  from {
    --more: 28px;
  }
  95% {
    --more: 28px;
  }
  to {
    --more: 0px;
  }
}
.level {
  margin-left: 6px;
  font-size: 0.75rem;
  font-weight: 700;
  color: var(--honey-deep);
}
.request-title {
  margin: 4px 0 2px;
  font-weight: 700;
}
.q-lines {
  list-style: none;
  margin: 6px 0 10px;
  padding: 0;
  display: grid;
  gap: 3px;
  font-size: 0.9rem;
}
.q-lines li {
  display: flex;
  align-items: center;
  gap: 6px;
  color: var(--ink-soft);
}
.q-lines li.done {
  color: #3f8f35;
}
.q-lines .n {
  margin-left: auto;
}
.helpers {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  margin: 6px 0;
}
.helpers .label {
  font-weight: 700;
  font-size: 0.85rem;
  margin: 0;
}
.helper {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 2px 2px 2px 8px;
  border-radius: 999px;
  background: var(--paper-2);
  border: 2px solid var(--line);
  font-weight: 700;
  font-size: 0.85rem;
}
.helper .swatch {
  width: 14px;
  height: 13px;
  flex: none;
  border: 2px solid;
  border-radius: 4px;
}
.unassign {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: 0;
  background: none;
  font-size: 1.1rem;
  line-height: 1;
  color: var(--ink-soft);
}
.helpers .assign {
  flex-basis: 100%;
}
.detail {
  border-top: 2px dashed var(--line);
  padding-top: 10px;
}
.blurb {
  margin: 0 0 8px;
  color: var(--ink-soft);
  line-height: 1.45;
}
.plan-note {
  display: grid;
  gap: 8px;
  margin-top: 10px;
}
.plan-evidence {
  margin: 0;
  padding: 10px 12px;
  border-radius: 12px;
  background: var(--paper-2);
  color: var(--ink);
  font-weight: 600;
  line-height: 1.4;
}
.reflection-check {
  display: grid;
  gap: 4px;
  min-width: 0;
  margin: 0;
  padding: 8px 10px;
  border: 2px solid var(--line);
  border-radius: 10px;
  background: var(--paper-2);
  color: var(--ink);
  line-height: 1.4;
}
.reflection-check legend {
  padding: 0 4px;
  font-weight: 700;
}
.reflection-item {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 48px;
  font-weight: 600;
}
.reflection-item input[type='checkbox'] {
  width: 24px;
  height: 24px;
  flex: none;
  accent-color: var(--honey-deep);
}
.transfer-check {
  display: grid;
  gap: 8px;
  min-width: 0;
  margin: 0;
  padding: 10px;
  border: 2px solid var(--line);
  border-radius: 12px;
}
.transfer-check legend {
  padding: 0 4px;
  font-weight: 700;
}
.transfer-check > p {
  margin: 0;
  line-height: 1.4;
  overflow-wrap: anywhere;
}
.transfer-check > label {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 5px;
  min-width: 0;
  font-weight: 700;
  overflow-wrap: anywhere;
}
.transfer-check select {
  display: block;
  width: 100%;
  min-width: 0;
  min-height: 48px;
  max-width: 100%;
  box-sizing: border-box;
  padding: 6px 8px;
  border: 2px solid var(--line);
  border-radius: 10px;
  background: var(--paper);
  color: var(--ink);
  font: inherit;
}
.transfer-feedback {
  padding: 8px 10px;
  border-radius: 10px;
  background: var(--paper-2);
  color: var(--ink);
}
.plan-note label {
  min-width: 0;
  font-size: 1rem;
  font-weight: 700;
  line-height: 1.4;
  overflow-wrap: anywhere;
}
.note {
  margin: 6px 0 0;
  font-size: 0.9rem;
  color: var(--ink-soft);
}
.status {
  margin: 6px 0;
  font-weight: 600;
}
.recipe,
.costs {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px 6px;
  margin: 4px 0 8px;
  font-weight: 700;
}
.secs {
  color: var(--ink-soft);
  font-weight: 500;
}
.cost {
  display: inline-flex;
  align-items: center;
  gap: 2px;
}
.cost.short {
  color: #c2412d;
}
.chip-btn.primary {
  min-height: 48px;
  box-shadow: none;
}
.chip-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.progress {
  height: 10px;
  border-radius: 99px;
  background: var(--paper-2);
  border: 1px solid var(--line);
  overflow: hidden;
}
.progress span {
  display: block;
  height: 100%;
  background: linear-gradient(90deg, #ffcf4d, var(--honey));
  transition: width 500ms linear;
}
.tray-actions {
  display: flex;
  gap: 6px;
}
.tray {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 10px;
}

@media (max-width: 640px) {
  .hive-panel {
    top: auto;
    left: max(10px, env(safe-area-inset-left));
    right: max(10px, env(safe-area-inset-right));
    width: auto;
    /* Sits above the action buttons. */
    bottom: max(78px, calc(env(safe-area-inset-bottom) + 70px));
    max-height: 42vh;
    padding: 12px 14px;
  }
}
</style>
