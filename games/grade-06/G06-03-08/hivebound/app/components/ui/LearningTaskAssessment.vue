<script setup lang="ts">
import { LEARNING_TASKS, type LearningTask } from '~/utils/learning-tasks'
import { useQueen } from '~/stores/queen'
import { useGame } from '~/stores/game'

const queen = useQueen()
const game = useGame()
const available = computed(() => LEARNING_TASKS.filter(task => window.GAME_RULES.isTaskOpen(task.levelIndex, queen.done, queen.learningTaskGatePending)))
const answered = computed(() => available.value.filter(task => !!queen.learningTaskResults[task.id]).length)
const heard = ref<Record<string, boolean>>({})
const speechMessage = ref<Record<string, string>>({})

/** No Turkish voice or no sound: the child is never locked, the text is shown instead. */
function showText(task: LearningTask) {
  speechMessage.value[task.id] = 'Bu cihazda Türkçe ses çalınamıyor. Metni buradan okuyabilirsin.'
}

async function speak(task: LearningTask) {
  if (!import.meta.client || !('speechSynthesis' in window)) return showText(task)
  let voices = window.speechSynthesis.getVoices()
  if (!voices.length) {
    await new Promise<void>((resolve) => {
      const timer = window.setTimeout(() => { window.speechSynthesis.removeEventListener('voiceschanged', onVoices); resolve() }, 1200)
      const onVoices = () => { window.clearTimeout(timer); window.speechSynthesis.removeEventListener('voiceschanged', onVoices); resolve() }
      window.speechSynthesis.addEventListener('voiceschanged', onVoices, { once: true })
    })
    voices = window.speechSynthesis.getVoices()
  }
  const turkishVoice = window.GAME_RULES.turkishVoice(voices)
  if (!turkishVoice) return showText(task)
  window.speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(task.audioText ?? task.storyText)
  utterance.lang = 'tr-TR'
  utterance.voice = turkishVoice as SpeechSynthesisVoice
  // Some devices list a voice and then stay silent: show the text if nothing starts.
  const silent = window.setTimeout(() => { if (!heard.value[task.id]) showText(task) }, 3000)
  utterance.onstart = () => { window.clearTimeout(silent); heard.value[task.id] = true }
  utterance.onerror = () => { window.clearTimeout(silent); showText(task) }
  window.speechSynthesis.speak(utterance)
}

function choose(task: LearningTask, optionId: string) {
  queen.learningTaskSelections[task.id] = optionId
}

function checkChoice(task: LearningTask) {
  if (queen.submitLearningChoice(task.id) && queen.learningTaskGatePending && task.levelIndex === queen.done + 1) {
    game.journalOpen = false
    queen.handIn()
  }
}

function setRubric(taskId: string, index: number, checked: boolean) {
  const current = [...(queen.learningTaskRubricDrafts[taskId] ?? [false, false, false])]
  current[index] = checked
  queen.learningTaskRubricDrafts[taskId] = current
  if (queen.learningTaskResults[taskId]?.writingResponse) queen.saveLearningWritingRubric(taskId)
}

function resultLabel(task: LearningTask) {
  const result = queen.learningTaskResults[task.id]
  if (!result) return 'Yanıt bekliyor'
  if (task.outcomeId === 'T.Y.6.16') return 'Yazılı yanıt kaydedildi · öz değerlendirme'
  if (result.correct && result.firstCorrect) return 'İlk yanıtta doğru'
  if (result.correct) return 'Geri bildirimden sonra düzeltildi'
  return 'Yanlış yanıt · yeniden deneyebilirsin'
}

function setDraft(taskId: string, value: string) {
  queen.learningTaskDrafts[taskId] = value.slice(0, 500)
}

function submitWriting(task: LearningTask) {
  const checks = queen.learningTaskRubricDrafts[task.id] ?? []
  if (!checks.slice(0, 3).every(Boolean)) return
  if (queen.saveLearningWriting(task.id) && queen.learningTaskGatePending && task.levelIndex === queen.done + 1) {
    game.journalOpen = false
    queen.handIn()
  }
}

function writingReady(taskId: string) {
  return (queen.learningTaskDrafts[taskId] ?? '').trim().length >= 15 && (queen.learningTaskRubricDrafts[taskId] ?? []).slice(0, 3).every(Boolean)
}
</script>

<template>
  <article class="outcome-card task-assessment">
    <h4>Görev Planlayıcısı — görev bazında Türkçe değerlendirme</h4>
    <p v-if="queen.learningTaskGatePending" class="task-gate" role="status">Bu isteği teslim etmeden önce ona bağlı Türkçe görevini tamamla. Oyun içindeki toplama, kurma, ziyaret ve koloni hedefleri aynen korunur.</p>
    <p>Her satır, teslim ettiğin aynı adlı Hivebound isteğine bağlıdır. Şıklı yanıtlar ilk deneme ve düzeltmeyi kaydeder. Kısa yazılı yanıt bu cihazda kalır; burada gösterilen ölçütler öz değerlendirmedir, öğretmen puanı veya resmî ustalık kararı değildir. Bunlar özgün oyun görevleridir, MEB sorusu değildir.</p>
    <details class="worked-model">
      <summary>Bir çözüm planını nasıl kurarım?</summary>
      <ol>
        <li>Metindeki amacı bul: “Kovana bal getirmek için…”</li>
        <li>Yapılacak bütün işleri ve miktarları belirle.</li>
        <li>Eksik koşulu olan planı ele; kalan planın amaca nasıl ulaştığını açıkla.</li>
      </ol>
      <p>“Balı kovana getirmek için, önce üç balı depodan alıp Özlem Hoca’ya teslim ederim.” cümlesinde “için” amaç bildirir; teslim koşulu çözüm planında yer alır.</p>
    </details>
    <p class="task-progress"><strong>{{ answered }} / {{ available.length }}</strong> görev yanıtlandı · {{ queen.done }} / 180 Hivebound isteği teslim edildi</p>
    <div v-if="!available.length" class="task-empty">Bir Hivebound isteğini tamamladıktan sonra o göreve ait Türkçe değerlendirmesi burada açılır.</div>
    <details v-for="task in available" :key="task.id" class="task-row">
      <summary>
        <span class="task-number">{{ task.levelIndex }}.</span>
        <span class="task-heading">{{ task.title }}</span>
        <span class="task-outcome">{{ task.outcomeId }}</span>
        <span class="task-state" :class="{ done: queen.learningTaskResults[task.id]?.correct || !!queen.learningTaskResults[task.id]?.writingResponse }">{{ resultLabel(task) }}</span>
      </summary>
      <div class="task-body">
        <p class="task-focus">{{ task.assessmentCriterion }}</p>
        <template v-if="task.responseMode === 'choice-reading'">
          <blockquote>{{ task.inputText }}</blockquote>
          <fieldset>
            <legend>{{ task.prompt }}</legend>
            <label v-for="option in task.choiceOptions" :key="option.id">
              <input type="radio" :name="`learn-${task.id}`" :value="option.id" :disabled="queen.learningTaskResults[task.id]?.correct" :checked="queen.learningTaskSelections[task.id] === option.id" @change="choose(task, option.id)">
              {{ option.text }}
            </label>
          </fieldset>
          <button class="task-submit" type="button" :disabled="!queen.learningTaskSelections[task.id] || queen.learningTaskResults[task.id]?.correct" @click="checkChoice(task)">Yanıtı kontrol et</button>
          <p v-if="queen.learningTaskFeedback[task.id]" class="task-feedback" aria-live="polite">{{ queen.learningTaskFeedback[task.id] }}</p>
        </template>
        <template v-else-if="task.responseMode === 'choice-listening'">
          <button class="task-submit listen" type="button" @click="speak(task)">🔊 Görev metnini dinle / yeniden dinle</button>
          <template v-if="speechMessage[task.id]">
            <p class="task-feedback" aria-live="polite">{{ speechMessage[task.id] }}</p>
            <blockquote>{{ task.audioText ?? task.storyText }}</blockquote>
          </template>
          <p v-else-if="heard[task.id]" class="task-focus" aria-live="polite">Metin sesli okundu. Seçenekleri dinlediklerine göre işaretle; istersen tekrar dinle.</p>
          <fieldset v-if="heard[task.id] || speechMessage[task.id] || queen.learningTaskResults[task.id]">
            <legend>{{ task.prompt }}</legend>
            <label v-for="option in task.choiceOptions" :key="option.id">
              <input type="radio" :name="`learn-${task.id}`" :value="option.id" :disabled="queen.learningTaskResults[task.id]?.correct" :checked="queen.learningTaskSelections[task.id] === option.id" @change="choose(task, option.id)">
              {{ option.text }}
            </label>
          </fieldset>
          <button v-if="heard[task.id] || speechMessage[task.id] || queen.learningTaskResults[task.id]" class="task-submit" type="button" :disabled="!queen.learningTaskSelections[task.id] || queen.learningTaskResults[task.id]?.correct" @click="checkChoice(task)">Yanıtı kontrol et</button>
          <p v-if="queen.learningTaskFeedback[task.id]" class="task-feedback" aria-live="polite">{{ queen.learningTaskFeedback[task.id] }}</p>
        </template>
        <template v-else>
          <blockquote>{{ task.storyText }}</blockquote>
          <label class="writing-label" :for="`written-${task.id}`">{{ task.writingPrompt }}</label>
          <textarea :id="`written-${task.id}`" :value="queen.learningTaskDrafts[task.id] ?? queen.learningTaskResults[task.id]?.writingResponse ?? ''" maxlength="500" rows="3" @input="setDraft(task.id, ($event.target as HTMLTextAreaElement).value)"></textarea>
          <button class="task-submit" type="button" :disabled="!writingReady(task.id)" @click="submitWriting(task)">Kısa yanıtı kaydet</button>
          <p v-if="queen.learningTaskFeedback[task.id]" class="task-feedback">{{ queen.learningTaskFeedback[task.id] }}</p>
          <fieldset class="writing-rubric">
            <legend>Kendi yanıtını gözden geçir</legend>
            <label v-for="(criterion, index) in task.writingRubric" :key="criterion">
              <input type="checkbox" :checked="queen.learningTaskRubricDrafts[task.id]?.[index] ?? queen.learningTaskResults[task.id]?.writingRubricChecks?.[index] ?? false" :disabled="!!queen.learningTaskResults[task.id]?.writingResponse" @change="setRubric(task.id, index, ($event.target as HTMLInputElement).checked)">
              {{ criterion }}
            </label>
          </fieldset>
          <p v-if="!queen.learningTaskResults[task.id]?.writingResponse" class="task-focus">Yanıtı kaydetmek için üç ölçütü de karşılaştır. Bu öz değerlendirme öğretmen puanının yerine geçmez.</p>
          <details v-if="queen.learningTaskResults[task.id]?.writingResponse" class="saved-writing"><summary>Kaydedilmiş yanıtı göster</summary><p>{{ queen.learningTaskResults[task.id]?.writingResponse }}</p></details>
          <details v-if="queen.learningTaskResults[task.id]?.writingResponse" class="saved-writing"><summary>Örnek çözüm planını karşılaştır</summary><p>{{ task.sampleAnswer }}</p></details>
        </template>
      </div>
    </details>
  </article>
</template>

<style scoped>
.task-assessment { margin-block: 1rem; }
.task-progress { font-size: 1.05rem; }
.worked-model { background: #eff5ff; color: #172554; padding: .75rem; border-radius: .65rem; margin: .7rem 0; }
.worked-model summary { cursor: pointer; font-weight: 700; }
.task-empty { border: 1px dashed #9aa7c4; border-radius: .7rem; padding: .8rem; }
.task-row { background: white; color: #172554; border-radius: .75rem; margin: .55rem 0; overflow: clip; }
.task-row summary { cursor: pointer; display: grid; grid-template-columns: auto minmax(10rem, 1fr) auto auto; align-items: center; gap: .5rem; padding: .75rem; font-weight: 700; }
.task-number, .task-outcome { color: #53668e; white-space: nowrap; }
.task-heading { min-width: 0; }
.task-state { color: #7a541b; font-size: .9rem; font-weight: 600; }
.task-state.done { color: #137a34; }
.task-body { padding: .2rem .85rem 1rem; }
.task-body blockquote { margin: .5rem 0; padding: .7rem; border-left: .25rem solid #829edc; background: #f5f7ff; border-radius: .35rem; }
.task-body fieldset { border: 1px solid #cbd5e1; border-radius: .55rem; padding: .7rem; margin: .7rem 0; }
.task-body legend { font-weight: 700; }
.task-body fieldset label { display: flex; align-items: flex-start; gap: .55rem; padding: .42rem .15rem; line-height: 1.35; }
.task-body input[type='radio'], .task-body input[type='checkbox'] { width: 1.15rem; height: 1.15rem; flex: 0 0 auto; margin-top: .08rem; accent-color: #2452c5; }
.task-focus { color: #53668e; }
.task-submit { border: 0; border-radius: 999px; padding: .65rem 1rem; background: #2452c5; color: white; font: inherit; font-weight: 700; cursor: pointer; }
.task-submit:disabled { opacity: .55; cursor: not-allowed; }
.task-feedback { padding: .65rem; border-radius: .5rem; background: #eef5ff; }
.writing-label { display: block; font-weight: 700; margin: .7rem 0 .35rem; }
.task-body textarea { display: block; width: 100%; max-width: 100%; box-sizing: border-box; resize: vertical; border: 1px solid #7d8baa; border-radius: .5rem; padding: .7rem; font: inherit; line-height: 1.4; }
.writing-rubric label { display: flex; }
.saved-writing { padding: .6rem; }
@media (max-width: 760px) { .task-row summary { grid-template-columns: auto minmax(0, 1fr); } .task-state, .task-outcome { grid-column: 2; } }
</style>
