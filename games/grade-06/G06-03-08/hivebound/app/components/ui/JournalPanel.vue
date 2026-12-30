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
const tab = ref<'entries' | 'learning' | 'places' | 'keepsakes'>('entries')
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
    tab.value = queen.learningTaskGatePending ? 'learning' : 'entries'
  }
  else {
    game.markJournalRead()
  }
})

const SLOT_LABEL: Record<KeepsakeSlot, string> = { head: 'Baş', face: 'Yüz', neck: 'Boyun', side: 'Yan', back: 'Sırt', tail: 'Kuyruk' }
const keepsakes = computed(() => KEEPSAKE_LIST.map((id) => {
  const def = KEEPSAKES[id]
  const found = game.keepsakes.includes(id)
  const where = def.from === 'queen' ? 'Bir gün Özlem Hoca’dan gelecek.' : `${placeSeen(def.from) ? POI_BY_ID[def.from].name : 'Henüz bulamadığın bir yerde'} bekliyor.`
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
      <button role="tab" :aria-selected="tab === 'learning'" :class="{ on: tab === 'learning' }" @click="tab = 'learning'">
        Öğrenme raporu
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

    <section v-else-if="tab === 'learning'" class="learning-report" role="tabpanel" aria-labelledby="learning-title">
      <h3 id="learning-title">Görev Planı: ne öğrendim?</h3>
      <p class="hint">Bu rapor kaydedilmiş oyun ilerlemesini ve ölçülmüş kontrolleri ayırır. İpuçlu kontroller bağımsız sınav değildir. Yarım bırakılan görev tamamlandı sayılmaz.</p>
      <article class="outcome-card current-request-card">
        <h4>Oyun ilerlemesi</h4>
        <p><strong>Hikâye istekleri:</strong> {{ storyProgress }} / {{ STORY.length }} teslim edildi.</p>
        <p v-if="currentRequestIsStory"><strong>Şu anki istek:</strong> {{ queen.current.ask }}</p>
        <p v-else><strong>Ana hikâye:</strong> 180 hikâye isteğinin tamamı teslim edildi.</p>
        <ul v-if="currentRequestIsStory && currentRequestLines.length" class="current-goals">
          <li v-for="line in currentRequestLines" :key="line.label">
            {{ line.label }}: {{ line.have }}/{{ line.need }}{{ line.done ? ' — tamamlandı' : '' }}
          </li>
        </ul>
        <p v-if="currentRequestIsStory && queen.current.id === 'three-habitats'" class="status">
          Çayır, gölet ve ormanda karşılaştığın oyun arılarını gözlemliyorsun. Bu eylem ve sırayla açılan kaynak kontrolleri `FB.6.7.1` ile ilişkili kısmi oyun kanıtıdır; tam resmî kazanım puanı veya ustalık vermez.
        </p>
        <p v-else-if="currentRequestIsStory" class="status">Bu isteğe bağlı Türkçe değerlendirme, görevi teslim etmeye çalıştığında açılır. Henüz yanıtlanmadıysa oyun ilerlemesi tek başına öğrenme kanıtı sayılmaz.</p>
        <p v-else-if="!currentRequestIsStory" class="status">Ana hikâye ilerlemesi gösteriliyor; ek dilekler için resmî kazanım sonucu ölçülmüyor.</p>
      </article>
      <LearningTaskAssessment />
      <article v-if="habitatAssessmentAvailable" class="outcome-card habitat-check-card">
        <h4>Fen Bilimleri — FB.6.7.1 ile ilişkili oyun içi kontrol</h4>
        <p>İlk olarak bu keşifle yanıt arayacağın soruyu seç. Sonra adada gözlem yap, üç oyun arısını bul ve kaynaklardaki gerçek yaşam kanıtlarını karşılaştır. Her doğru basamaktan sonra sıradaki açılır.</p>
        <p class="status">Bu özgün çoktan seçmeli etkinlik MEB sorusu değildir. Seçilen araştırma sorusu, oyun gözlemi, kaynak çıkarımı, kaynak doğrulama ve kanıt sınırı adımlarını oyun günlüğünde ayrı izler. Kaynakları öğrenci kendisi bulup doğrulamıyor ve serbest bir rapor üretmiyor; bu nedenle `FB.6.7.1` için yalnızca kısmi oyun kanıtıdır. Resmî eşleme veya ustalık sonucu üretmez.</p>
        <aside class="habitat-worked-example" aria-label="Tozlaştırıcı kanıtı için örnek düşünme yolu">
          <strong>Örnek: iddiayı kaynakla sınama</strong>
          <ol>
            <li><strong>İddia:</strong> “Yalnızca bal arıları tozlaşmaya yardım eder.”</li>
            <li><strong>Kanıt:</strong> Bakanlık kaynağı bombusları, soliter arıları ve çiçek sineklerini de tozlaştırıcılar arasında sayıyor.</li>
            <li><strong>Çıkarım:</strong> İddia fazla geniş; kaynak birden fazla tozlaştırıcı grubu olduğunu gösteriyor. Bu bilgi, oyundaki hayalî türlerin gerçek yaşam alanını veya ürün miktarını kanıtlamaz.</li>
          </ol>
        </aside>
        <fieldset v-if="!habitatQuestionPassed" class="habitat-question">
          <legend>1. Farklı tozlaştırıcıların bitki yaşamındaki önemini araştırmak için hangi soru işe yarar?</legend>
          <label><input v-model="queen.habitatInquiryQuestionChoice" type="radio" name="habitat-inquiry-question" value="pollinator-variety-importance" :disabled="queen.habitatCheckEvidence.inquiryQuestion.correctAttempts > 0"> Farklı tozlaştırıcılar bitkilerin çoğalmasına nasıl katkı sağlar ve çeşitlilik neden önemlidir?</label>
          <label><input v-model="queen.habitatInquiryQuestionChoice" type="radio" name="habitat-inquiry-question" value="game-proves-real-habitat" :disabled="queen.habitatCheckEvidence.inquiryQuestion.correctAttempts > 0"> Oyundaki her arı gerçek yaşamda yalnızca çizildiği alanda mı yaşar?</label>
          <label><input v-model="queen.habitatInquiryQuestionChoice" type="radio" name="habitat-inquiry-question" value="honey-proves-diversity" :disabled="queen.habitatCheckEvidence.inquiryQuestion.correctAttempts > 0"> Kovandaki bal miktarı gerçek biyoçeşitliliğin tamamını kanıtlar mı?</label>
          <button class="habitat-submit" type="button" :disabled="!queen.habitatInquiryQuestionChoice || queen.habitatCheckEvidence.inquiryQuestion.correctAttempts > 0" @click="queen.checkHabitatInquiryQuestion()">Araştırma sorusunu kontrol et</button>
          <p v-if="queen.habitatInquiryQuestionFeedback" class="check-feedback" aria-live="polite">{{ queen.habitatInquiryQuestionFeedback }}</p>
        </fieldset>
        <p v-else class="status" aria-live="polite">Araştırma sorun seçildi. Önce üç hedef oyun arısını farklı alanlarda bul ve gözle: {{ habitatFriendsFound }}/3 arkadaş edinildi.</p>
        <fieldset v-if="habitatFieldworkReady && !habitatCheckPassed('gameObservation')" class="habitat-question">
          <legend>2. Görev sırasında farklı alanları dolaşıp gördüğün arılara göre hangi gözlem oyun haritasını açıklar?</legend>
          <label><input v-model="queen.habitatObservationChoice" type="radio" name="habitat-observation" value="three-game-habitats" :disabled="queen.habitatCheckEvidence.gameObservation.correctAttempts > 0"> Oyun, üç farklı arıyı üç farklı oyun alanında gösteriyor.</label>
          <label><input v-model="queen.habitatObservationChoice" type="radio" name="habitat-observation" value="same-habitat" :disabled="queen.habitatCheckEvidence.gameObservation.correctAttempts > 0"> Üç arı da yalnızca çayırda gösteriliyor.</label>
          <label><input v-model="queen.habitatObservationChoice" type="radio" name="habitat-observation" value="real-species" :disabled="queen.habitatCheckEvidence.gameObservation.correctAttempts > 0"> Oyundaki arılar, gerçek türlerin doğal yaşamını kanıtlıyor.</label>
          <button class="habitat-submit" type="button" :disabled="!queen.habitatObservationChoice || queen.habitatCheckEvidence.gameObservation.correctAttempts > 0" @click="queen.checkHabitatObservation()">Gözlemi kontrol et</button>
          <p v-if="queen.habitatObservationFeedback" class="check-feedback" aria-live="polite">{{ queen.habitatObservationFeedback }}</p>
        </fieldset>
        <details v-if="habitatFieldworkReady && habitatCheckPassed('gameObservation')" class="completed-habitat-step"><summary>2. Oyun içi gözlem — tamamlandı</summary><p>{{ queen.habitatObservationFeedback }}</p></details>
        <fieldset v-if="habitatFieldworkReady && habitatCheckPassed('gameObservation') && !habitatCheckPassed('sourceInference')" class="habitat-question">
          <legend>3. Güvenilir kaynakta okuduklarına dayanarak hangi çıkarım destekleniyor?</legend>
          <p class="source-note">Kaynak notu — T.C. Tarım ve Orman Bakanlığı, “Çiçekli Bitkilerde Tozlaştırma Yapan Böcekler İçin Koruma Eylem Planı Hazırlandı” (22.09.2023): tozlaşma çiçekli bitkilerin çoğalmasına katkı sağlar; bombuslar, soliter arılar, çiçek sinekleri ve başka canlılar da tozlaştırıcıdır. Bakanlık, tozlaştırıcı çeşitliliğinin izlenmesini ve korunmasını hedefliyor.</p>
          <label><input v-model="queen.habitatSourceChoice" type="radio" name="habitat-source-inference" value="pollinators-support-plants" :disabled="queen.habitatCheckEvidence.sourceInference.correctAttempts > 0"> Farklı tozlaştırıcıları korumak, çiçekli bitkilerin çoğalmasını ve biyoçeşitliliği destekleyebilir.</label>
          <label><input v-model="queen.habitatSourceChoice" type="radio" name="habitat-source-inference" value="only-honeybees" :disabled="queen.habitatCheckEvidence.sourceInference.correctAttempts > 0"> Yalnızca bal arıları tozlaşma yapar; başka tozlaştırıcı yoktur.</label>
          <label><input v-model="queen.habitatSourceChoice" type="radio" name="habitat-source-inference" value="game-proves-real" :disabled="queen.habitatCheckEvidence.sourceInference.correctAttempts > 0"> Oyundaki üç hayalî arı, gerçek türlerin habitatlarını kanıtlar.</label>
          <button class="habitat-submit" type="button" :disabled="!queen.habitatSourceChoice || queen.habitatCheckEvidence.sourceInference.firstCorrect === true" @click="queen.checkHabitatSourceInference()">Kaynak çıkarımını kontrol et</button>
          <p v-if="queen.habitatSourceFeedback" class="check-feedback" aria-live="polite">{{ queen.habitatSourceFeedback }}</p>
        </fieldset>
        <details v-if="habitatFieldworkReady && habitatCheckPassed('sourceInference')" class="completed-habitat-step"><summary>3. Kaynak destekli çıkarım — tamamlandı</summary><p>{{ queen.habitatSourceFeedback }}</p></details>
        <fieldset v-if="habitatFieldworkReady && habitatCheckPassed('sourceInference') && !habitatCheckPassed('sourceCheck')" class="habitat-question">
          <legend>4. Bakanlık kaynağındaki bir iddianın doğruluğunu sınamak için ne yaparsın?</legend>
          <label><input v-model="queen.habitatSourceCheckChoice" type="radio" name="habitat-source-check" value="compare-source" :disabled="queen.habitatCheckEvidence.sourceCheck.correctAttempts > 0"> İddiayı başka bir güvenilir kaynakla veya uygun bir alan gözlemiyle karşılaştırırım.</label>
          <label><input v-model="queen.habitatSourceCheckChoice" type="radio" name="habitat-source-check" value="trust-game" :disabled="queen.habitatCheckEvidence.sourceCheck.correctAttempts > 0"> Oyundaki arı çizimine bakıp iddianın doğru olduğunu kabul ederim.</label>
          <label><input v-model="queen.habitatSourceCheckChoice" type="radio" name="habitat-source-check" value="repeat-claim" :disabled="queen.habitatCheckEvidence.sourceCheck.correctAttempts > 0"> Cümleyi birkaç kez okuyup bağımsız kanıta bakmam.</label>
          <button class="habitat-submit" type="button" :disabled="!queen.habitatSourceCheckChoice || queen.habitatCheckEvidence.sourceCheck.firstCorrect === true" @click="queen.checkHabitatSourceMethod()">Doğrulama yolunu kontrol et</button>
          <p v-if="queen.habitatSourceCheckFeedback" class="check-feedback" aria-live="polite">{{ queen.habitatSourceCheckFeedback }}</p>
        </fieldset>
        <details v-if="habitatFieldworkReady && habitatCheckPassed('sourceCheck')" class="completed-habitat-step"><summary>4. Bilgi doğrulama yolu — tamamlandı</summary><p>{{ queen.habitatSourceCheckFeedback }}</p></details>
        <fieldset v-if="habitatFieldworkReady && habitatCheckPassed('sourceCheck') && !habitatCheckPassed('sourceCompare')" class="habitat-question">
          <legend>5. İki kaynakta ortak olan hangi bilgi, “tozlaştırıcılar yalnız bal arılarıdır” iddiasını sınar?</legend>
          <p class="source-note">Karşılaştır: T.C. Tarım ve Orman Bakanlığının “Çiçekli Bitkilerde Tozlaştırma Yapan Böcekler İçin Koruma Eylem Planı” duyurusu (22.09.2023) bombusları, soliter arıları ve çiçek sineklerini de anar. FAO (Birleşmiş Milletler Gıda ve Tarım Örgütü), “Global Action on Pollination Services” bilgi sayfası (30.12.2026 tarihinde kontrol edildi), arıların yanında kelebek, güve, sinek, yaban arısı, kınkanatlı ve bazı omurgalıları listeler.</p>
          <label><input v-model="queen.habitatSourceCompareChoice" type="radio" name="habitat-source-compare" value="multiple-pollinators" :disabled="queen.habitatCheckEvidence.sourceCompare.correctAttempts > 0"> İki kaynak da bal arılarının dışında tozlaştırıcılar bulunduğunu destekliyor.</label>
          <label><input v-model="queen.habitatSourceCompareChoice" type="radio" name="habitat-source-compare" value="honeybees-only" :disabled="queen.habitatCheckEvidence.sourceCompare.correctAttempts > 0"> İki kaynak da yalnız bal arılarının tozlaşma yaptığını söylüyor.</label>
          <label><input v-model="queen.habitatSourceCompareChoice" type="radio" name="habitat-source-compare" value="all-plants-same" :disabled="queen.habitatCheckEvidence.sourceCompare.correctAttempts > 0"> İki kaynak da bütün bitkilerin aynı biçimde tozlaştığını kanıtlıyor.</label>
          <button class="habitat-submit" type="button" :disabled="!queen.habitatSourceCompareChoice || queen.habitatCheckEvidence.sourceCompare.firstCorrect === true" @click="queen.checkHabitatSourceComparison()">Ortak kanıtı kontrol et</button>
          <p v-if="queen.habitatSourceCompareFeedback" class="check-feedback" aria-live="polite">{{ queen.habitatSourceCompareFeedback }}</p>
        </fieldset>
        <details v-if="habitatFieldworkReady && habitatCheckPassed('sourceCompare')" class="completed-habitat-step"><summary>5. İki kaynakta ortak kanıt — tamamlandı</summary><p>{{ queen.habitatSourceCompareFeedback }}</p></details>
        <fieldset v-if="habitatFieldworkReady && habitatCheckPassed('sourceCompare') && !habitatCheckPassed('evidenceLimit')" class="habitat-question">
          <legend>6. Bu oyun tablosu gerçek doğal yaşamın biyoçeşitliliği hakkında neyi kanıtlar?</legend>
          <label><input v-model="queen.habitatEvidenceLimitChoice" type="radio" name="habitat-evidence-limit" value="proves-importance" :disabled="queen.habitatCheckEvidence.evidenceLimit.correctAttempts > 0"> Gerçek yaşamda biyoçeşitliliğin önemini tek başına kanıtlar.</label>
          <label><input v-model="queen.habitatEvidenceLimitChoice" type="radio" name="habitat-evidence-limit" value="needs-real-sources" :disabled="queen.habitatCheckEvidence.evidenceLimit.correctAttempts > 0"> Kanıtlamaz; gerçek yaşamla ilgili çıkarım için güvenilir gerçek yaşam bilgisi gerekir.</label>
          <label><input v-model="queen.habitatEvidenceLimitChoice" type="radio" name="habitat-evidence-limit" value="proves-no-diversity" :disabled="queen.habitatCheckEvidence.evidenceLimit.correctAttempts > 0"> Gerçek arıların farklı yaşam alanlarında bulunmadığını kanıtlar.</label>
          <button class="habitat-submit" type="button" :disabled="!queen.habitatEvidenceLimitChoice || queen.habitatCheckEvidence.evidenceLimit.firstCorrect === true" @click="queen.checkHabitatEvidenceLimit()">Kanıt sınırını kontrol et</button>
          <p v-if="queen.habitatEvidenceLimitFeedback" class="check-feedback" aria-live="polite">{{ queen.habitatEvidenceLimitFeedback }}</p>
        </fieldset>
        <details v-if="habitatFieldworkReady && habitatCheckPassed('evidenceLimit')" class="completed-habitat-step"><summary>6. Gerçek yaşam için kanıt sınırı — tamamlandı</summary><p>{{ queen.habitatEvidenceLimitFeedback }}</p></details>
        <fieldset v-if="habitatFieldworkReady && habitatCheckPassed('evidenceLimit') && !habitatCheckPassed('transferEvidence')" class="habitat-question">
          <legend>7a. Kanıt seçimi — hangi gözlem defteri birden fazla tozlaştırıcı grubunun kaydedildiğini doğrudan gösteriyor?</legend>
          <table class="habitat-transfer-data">
            <caption>Gözlem kayıtları</caption>
            <thead><tr><th scope="col">Bahçe</th><th scope="col">Kaydedilen tozlaştırıcı grubu</th></tr></thead>
            <tbody>
              <tr><th scope="row">A bahçesi</th><td>3 farklı grup</td></tr>
              <tr><th scope="row">B bahçesi</th><td>1 grup</td></tr>
            </tbody>
          </table>
          <p>Ölçüt 1/2: Birden fazla grup için doğrudan veriyi seç.</p>
          <label><input v-model="queen.habitatTransferEvidenceChoice" type="radio" name="habitat-transfer-evidence" value="garden-a"> A bahçesi — 3 farklı grup</label>
          <label><input v-model="queen.habitatTransferEvidenceChoice" type="radio" name="habitat-transfer-evidence" value="garden-b"> B bahçesi — 1 grup</label>
          <label><input v-model="queen.habitatTransferEvidenceChoice" type="radio" name="habitat-transfer-evidence" value="same-evidence"> İki kayıt aynı sayıda grup gösteriyor</label>
          <button class="habitat-submit" type="button" :disabled="!queen.habitatTransferEvidenceChoice || habitatCheckPassed('transferEvidence')" @click="queen.checkHabitatTransferEvidence()">Kanıt seçimini kontrol et</button>
          <p v-if="queen.habitatTransferEvidenceFeedback" class="check-feedback" aria-live="polite">{{ queen.habitatTransferEvidenceFeedback }}</p>
        </fieldset>
        <details v-if="habitatFieldworkReady && habitatCheckPassed('transferEvidence')" class="completed-habitat-step"><summary>7a. Kanıt seçimi — tamamlandı</summary><p>{{ queen.habitatTransferEvidenceFeedback }}</p></details>
        <fieldset v-if="habitatFieldworkReady && habitatCheckPassed('transferEvidence') && queen.habitatCheckEvidence.transferInference.attempts === 0" class="habitat-question">
          <legend>7b. Çıkarım — A bahçesinde bir grup o gün görülmezse, kayıt neyi destekler?</legend>
          <table class="habitat-transfer-data">
            <caption>Gözlem kayıtları</caption>
            <thead><tr><th scope="col">Bahçe</th><th scope="col">Kaydedilen tozlaştırıcı grubu</th></tr></thead>
            <tbody><tr><th scope="row">A bahçesi</th><td>3 farklı grup</td></tr><tr><th scope="row">B bahçesi</th><td>1 grup</td></tr></tbody>
          </table>
          <p>Önceki kaynakları yeniden göstermeden, seçtiğin verinin desteklediği en dikkatli çıkarımı seç.</p>
          <label><input v-model="queen.habitatTransferInferenceChoice" type="radio" name="habitat-transfer-inference" value="possible-buffer"> A kaydındaki diğer gruplar, bir grup görülmediğinde başka tozlaştırıcıların da bulunabileceğini destekleyebilir; tek başına meyve verimini kanıtlamaz.</label>
          <label><input v-model="queen.habitatTransferInferenceChoice" type="radio" name="habitat-transfer-inference" value="guaranteed-yield"> Üç grubun kaydedilmesi, her koşulda kesin meyve verimi olacağını kanıtlar.</label>
          <label><input v-model="queen.habitatTransferInferenceChoice" type="radio" name="habitat-transfer-inference" value="no-pollinators"> Bir grup görülmezse diğer gruplar da kesinlikle yoktur.</label>
          <button class="habitat-submit" type="button" :disabled="!queen.habitatTransferInferenceChoice" @click="queen.checkHabitatTransferInference()">Çıkarımı kontrol et</button>
          <p v-if="queen.habitatTransferInferenceFeedback" class="check-feedback" aria-live="polite">{{ queen.habitatTransferInferenceFeedback }}</p>
        </fieldset>
        <aside v-if="habitatFieldworkReady && queen.habitatCheckEvidence.transferInference.firstCorrect === false && !habitatCheckPassed('transferRetest')" class="habitat-worked-example" aria-label="Çıkarım yanıtı için kısa düzeltme örneği">
          <p v-if="queen.habitatTransferInferenceFeedback" class="check-feedback" aria-live="polite">{{ queen.habitatTransferInferenceFeedback }}</p>
          <strong>Onarım örneği</strong>
          <p>A kaydında üç grup var. Bir grup görülmese bile iki grup daha kayıtlı kalır. Bu, başka tozlaştırıcıların bulunabileceği çıkarımını destekler; meyve verimini garanti etmez.</p>
          <p>Şimdi farklı bir bahçe kaydında bu yöntemi yeniden dene.</p>
        </aside>
        <fieldset v-if="habitatFieldworkReady && queen.habitatCheckEvidence.transferInference.firstCorrect === false && !habitatCheckPassed('transferRetest')" class="habitat-question">
          <legend>7c. Yeni kayıt — hangi gözlem, bir grup görünmediğinde başka grupların da bulunabileceği çıkarımını destekler?</legend>
          <table class="habitat-transfer-data">
            <caption>Okul bahçesi gözlemleri</caption>
            <thead><tr><th scope="col">Bölüm</th><th scope="col">Kaydedilen tozlaştırıcı grubu</th></tr></thead>
            <tbody><tr><th scope="row">C bölümü</th><td>4 farklı grup</td></tr><tr><th scope="row">D bölümü</th><td>1 grup</td></tr></tbody>
          </table>
          <label><input v-model="queen.habitatTransferRetestChoice" type="radio" name="habitat-transfer-retest" value="garden-c"> C bölümü; bir grup görülmese de başka gruplar kayıtlı kalabilir.</label>
          <label><input v-model="queen.habitatTransferRetestChoice" type="radio" name="habitat-transfer-retest" value="garden-d"> D bölümü; tek grup diğer grupların varlığını gösterir.</label>
          <label><input v-model="queen.habitatTransferRetestChoice" type="radio" name="habitat-transfer-retest" value="guaranteed-yield"> Her iki kayıt da kesin meyve verimini kanıtlar.</label>
          <button class="habitat-submit" type="button" :disabled="!queen.habitatTransferRetestChoice || habitatCheckPassed('transferRetest')" @click="queen.checkHabitatTransferRetest()">Yeni veride yeniden dene</button>
          <p v-if="queen.habitatTransferRetestFeedback" class="check-feedback" aria-live="polite">{{ queen.habitatTransferRetestFeedback }}</p>
        </fieldset>
        <details v-if="habitatFieldworkReady && habitatTransferComplete" class="completed-habitat-step"><summary>7. Yeni bahçe verisine çıkarım — tamamlandı</summary><p>İki ölçüt kontrol edildi: veride birden fazla grubu belirleme ve bu verinin desteklediği sınırlı çıkarımı seçme. Bu görev resmî kazanım puanı veya ustalık değildir.</p><p v-if="queen.habitatTransferInferenceFeedback">{{ queen.habitatTransferInferenceFeedback }}</p><p v-if="queen.habitatTransferRetestFeedback">{{ queen.habitatTransferRetestFeedback }}</p></details>
        <ul class="evidence-list habitat-evidence-list">
          <li :class="{ complete: queen.habitatCheckEvidence.inquiryQuestion.firstCorrect === true, attempted: queen.habitatCheckEvidence.inquiryQuestion.firstCorrect === false }"><strong>Araştırma sorusu seçimi</strong><span>{{ habitatCheckSummary('inquiryQuestion') }}</span></li>
          <li :class="{ complete: queen.habitatCheckEvidence.gameObservation.firstCorrect === true, attempted: queen.habitatCheckEvidence.gameObservation.firstCorrect === false }"><strong>Oyun içi tür/alan gözlemi</strong><span>{{ habitatCheckSummary('gameObservation') }}</span></li>
          <li :class="{ complete: queen.habitatCheckEvidence.sourceInference.firstCorrect === true, attempted: queen.habitatCheckEvidence.sourceInference.firstCorrect === false }"><strong>Kaynak destekli çıkarım</strong><span>{{ habitatCheckSummary('sourceInference') }}</span></li>
          <li :class="{ complete: queen.habitatCheckEvidence.sourceCheck.firstCorrect === true, attempted: queen.habitatCheckEvidence.sourceCheck.firstCorrect === false }"><strong>Bilgi doğrulama yolu seçimi</strong><span>{{ habitatCheckSummary('sourceCheck') }}</span></li>
          <li :class="{ complete: queen.habitatCheckEvidence.sourceCompare.firstCorrect === true, attempted: queen.habitatCheckEvidence.sourceCompare.firstCorrect === false }"><strong>İki kaynaktaki ortak kanıt</strong><span>{{ habitatCheckSummary('sourceCompare') }}</span></li>
          <li :class="{ complete: queen.habitatCheckEvidence.evidenceLimit.firstCorrect === true, attempted: queen.habitatCheckEvidence.evidenceLimit.firstCorrect === false }"><strong>Gerçek yaşam için kanıt sınırı</strong><span>{{ habitatCheckSummary('evidenceLimit') }}</span></li>
          <li :class="{ complete: queen.habitatCheckEvidence.transferEvidence.firstCorrect === true, attempted: queen.habitatCheckEvidence.transferEvidence.firstCorrect === false }"><strong>Veriden kanıt seçimi</strong><span>{{ habitatCheckSummary('transferEvidence') }}</span></li>
          <li :class="{ complete: queen.habitatCheckEvidence.transferInference.firstCorrect === true, attempted: queen.habitatCheckEvidence.transferInference.firstCorrect === false }"><strong>Veriye dayalı çıkarım</strong><span>{{ habitatCheckSummary('transferInference') }}</span></li>
          <li v-if="queen.habitatCheckEvidence.transferInference.firstCorrect === false" :class="{ complete: queen.habitatCheckEvidence.transferRetest.firstCorrect === true, attempted: queen.habitatCheckEvidence.transferRetest.firstCorrect === false }"><strong>Farklı veride onarım</strong><span>{{ habitatCheckSummary('transferRetest') }}</span></li>
        </ul>
      </article>
      <article class="outcome-card">
        <h4>İlk istek — aday beceri: metindeki probleme uygun çözümü eşleştirme</h4>
        <p>İhtiyaç bilgisini oku; verilen rota ve kaynak seçeneklerini oyun içindeki kanıtla karşılaştır; benzer yeni durumda yeterli ve daha kısa planı seç. Günlük, hangi eşleştirme ve plan seçimlerinin ilk denemede doğru olduğunu, hangilerinin geri bildirimden sonra düzeltildiğini ayrı gösterir.</p>
        <p>TYMM’nin 6. tema ölçme önerisinde bu çıktı için eşleştirme görevi yer alır. Buradaki oyun karşılığı, istasyon sonuçlarını kapasite ve gidiş-dönüş adımlarıyla eşleştirip yeterli planı seçmektir.</p>
        <p class="status">Bu çalışma MEB 2026–2027 Türkçe 6. sınıf <strong>T.O.6.26</strong> için yalnız adaydır; resmî oyun-kazanım eşlemesi onaylanmadı. Hikâyenin resmî 6. tema içerik çerçevesine uygunluğu da henüz doğrulanmadı. Oyun hazır seçenekler sunar; öğrenci çözümü serbestçe üretmez. Bu nedenle rapor, T.O.6.26 kazanımını tamamlandı/ustalık olarak göstermez. İlk geri bildirimsiz çoktan seçmeli yanıt da tek başına bağımsız sınav veya ustalık kanıtı değildir.</p>
      </article>
      <ol class="evidence-list">
        <li :class="{ complete: firstMissionDone }">
          <strong>İhtiyaç için altı damla toplama</strong>
          <span>{{ firstMissionDone ? 'İlk görev teslim edildi.' : `İlerleme: ${nectarProgress}.` }}</span>
        </li>
        <li :class="{ complete: queen.reflectionEvidence.routeEvidence.firstCorrect === true, attempted: queen.reflectionEvidence.routeEvidence.firstCorrect === false }">
          <strong>Planı oyun kanıtıyla ilişkilendirme</strong>
          <span>{{ reflectionCheckSummary('routeEvidence') }}</span>
        </li>
        <li :class="{ complete: queen.reflectionEvidence.boxTransfer.firstCorrect === true, attempted: queen.reflectionEvidence.boxTransfer.firstCorrect === false }">
          <strong>Yeni duruma aktarma: kutu kapasitesi</strong>
          <span>{{ reflectionCheckSummary('boxTransfer') }}</span>
        </li>
        <li :class="{ complete: queen.reflectionEvidence.boardsTransfer.firstCorrect === true, attempted: queen.reflectionEvidence.boardsTransfer.firstCorrect === false }">
          <strong>Yeni duruma aktarma: iki hedefli plan</strong>
          <span>{{ reflectionCheckSummary('boardsTransfer') }}</span>
        </li>
        <li :class="{ complete: queen.reflectionEvidence.boardsReason.firstCorrect === true, attempted: queen.reflectionEvidence.boardsReason.firstCorrect === false }">
          <strong>İki hedefli planın gerekçesi</strong>
          <span>{{ reflectionCheckSummary('boardsReason') }}</span>
        </li>
        <li :class="{ complete: queen.reflectionEvidence.freshTransfer.firstCorrect === true, attempted: queen.reflectionEvidence.freshTransfer.firstCorrect === false }">
          <strong>Yeni bağlam: ihtiyacı karşılayan en kısa plan — ilk yanıt</strong>
          <span>{{ reflectionCheckSummary('freshTransfer') }}</span>
        </li>
        <li :class="{ complete: queen.reflectionEvidence.freshTransferMatches.firstCorrect === true, attempted: queen.reflectionEvidence.freshTransferMatches.firstCorrect === false }">
          <strong>İstasyon sonuçlarını eşleştirme</strong>
          <span>{{ reflectionCheckSummary('freshTransferMatches') }}</span>
        </li>
        <li :class="{ complete: queen.reflectionEvidence.freshTransferPlanCheck.firstCorrect === true, attempted: queen.reflectionEvidence.freshTransferPlanCheck.firstCorrect === false }">
          <strong>İhtiyacı karşılayan en kısa planı seçme</strong>
          <span>{{ reflectionCheckSummary('freshTransferPlanCheck') }}</span>
        </li>
        <li :class="{ complete: queen.reflectionEvidence.freshTransferMethod.firstCorrect === true, attempted: queen.reflectionEvidence.freshTransferMethod.firstCorrect === false }">
          <strong>Kapasiteyi ve gidiş-dönüşü hangi sırayla karşılaştırdığı</strong>
          <span>{{ reflectionCheckSummary('freshTransferMethod') }}</span>
        </li>
        <li v-if="queen.reflectionEvidence.freshTransfer.firstCorrect === false" :class="{ complete: queen.reflectionEvidence.freshTransferRetry.firstCorrect === true, attempted: queen.reflectionEvidence.freshTransferRetry.firstCorrect === false }">
          <strong>Onarım sonrası farklı bağlam</strong>
          <span>{{ reflectionCheckSummary('freshTransferRetry') }}</span>
        </li>
        <li v-if="queen.reflectionEvidence.freshTransfer.firstCorrect === false" :class="{ complete: queen.reflectionEvidence.freshTransferRetryMatches.firstCorrect === true, attempted: queen.reflectionEvidence.freshTransferRetryMatches.firstCorrect === false }">
          <strong>Onarım sonrası istasyon sonuçlarını eşleştirme</strong>
          <span>{{ reflectionCheckSummary('freshTransferRetryMatches') }}</span>
        </li>
        <li v-if="queen.reflectionEvidence.freshTransfer.firstCorrect === false" :class="{ complete: queen.reflectionEvidence.freshTransferRetryPlanCheck.firstCorrect === true, attempted: queen.reflectionEvidence.freshTransferRetryPlanCheck.firstCorrect === false }">
          <strong>Onarım sonrası en kısa yeterli plan</strong>
          <span>{{ reflectionCheckSummary('freshTransferRetryPlanCheck') }}</span>
        </li>
        <li v-if="queen.reflectionEvidence.freshTransfer.firstCorrect === false" :class="{ complete: queen.reflectionEvidence.freshTransferRetryMethod.firstCorrect === true, attempted: queen.reflectionEvidence.freshTransferRetryMethod.firstCorrect === false }">
          <strong>Onarım sonrası karar yöntemi</strong>
          <span>{{ reflectionCheckSummary('freshTransferRetryMethod') }}</span>
        </li>
      </ol>
      <p class="not-measured"><strong>Şu anki sonuç:</strong> {{ firstMissionDone ? 'Bu ilk görev tamamlandı. Bu tek görev, oyunun tamamındaki Türkçe kazanımları göstermez.' : 'İlk görev tamamlanmadı; bağımsız başarı henüz gösterilmedi.' }}</p>
      <p class="not-measured"><strong>MEB değerlendirmesi:</strong> Bu oyunda MEB sorusu gösterilmiyor. Hakları doğrulanmış soru sayısı 0/20; özgün oyun görevi MEB sorusu yerine geçmez.</p>
    </section>

    <div v-else class="places" role="tabpanel">
      <ul>
        <li v-for="p in places" :key="p.id" :class="{ seen: p.seen, visited: p.visited }">
          <div class="thumb">
            <JournalArt v-if="p.seen" :subject="p.id" />
            <span v-else aria-hidden="true">?</span>
          </div>
          <div class="meta">
            <strong>{{ p.seen ? p.name : 'Henüz keşfedilmedi' }}</strong>
            <span>{{ p.visited ? 'Ziyaret edildi' : p.seen ? 'Görüldü, henüz gidilmedi' : 'Uzaklarda bir yerde…' }}</span>
          </div>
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

