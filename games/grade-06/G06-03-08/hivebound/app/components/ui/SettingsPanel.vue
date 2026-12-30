<script setup lang="ts">
import { useGame } from '~/stores/game'
import { type FlightSpeed, type TextScale, useSettings } from '~/stores/settings'
import { useColony } from '~/stores/colony'
import { useHive } from '~/stores/hive'
import { useQueen } from '~/stores/queen'
import { exportSave, importSave, parseSave, saveFileName } from '~/utils/saveTransfer'

const game = useGame()
const settings = useSettings()
// The minimap isn't shown on phones, so its switch would do nothing there.
const compact = useCompactScreen()
const pct = (v: number) => (v <= 0 ? 'Kapalı' : `%${Math.round(v * 100)}`)

type BoolKey = 'reducedMotion' | 'highContrast' | 'colorVisionFriendly' | 'narration' | 'showMinimap' | 'showPad' | 'showHints' | 'easyBefriend' | 'dayNight'
const toggles: { key: BoolKey, label: string, hint: string }[] = [
  { key: 'reducedMotion', label: 'Hareketi azalt', hint: 'Kamera yavaşlar; zıplama ve anlık belirme kapanır.' },
  { key: 'highContrast', label: 'Yüksek karşıtlık', hint: 'Panellerde daha belirgin yazı ve kenarlıklar.' },
  { key: 'colorVisionFriendly', label: 'Renk dostu palet', hint: 'Arazi türleri yalnızca renkle değil, parlaklıkla da ayrılır.' },
  { key: 'narration', label: 'Ekran okuyucu anlatımı', hint: 'Uçtuğun yeri ve yakındaki öğeleri anlatır; çevreyi anlat düğmesini ekler.' },
  { key: 'showMinimap', label: 'Küçük haritayı göster', hint: '' },
  { key: 'showPad', label: 'Ekran yön tuşlarını göster', hint: 'Altı büyük altıgen yön düğmesi.' },
  { key: 'easyBefriend', label: 'Arkadaşlık dansını kolaylaştır', hint: 'İşaret yavaşlar, yakalama alanı genişler.' },
  { key: 'dayNight', label: 'Gece ve gündüz', hint: 'Bir gece-gündüz döngüsü 24 dakikada tamamlanır. Kapatırsan hep gündüz olur.' },
  { key: 'showHints', label: 'İpuçlarını göster', hint: '' },
]
const shownToggles = computed(() => (compact.value ? toggles.filter(t => t.key !== 'showMinimap') : toggles))
const textSizes: { v: TextScale, label: string }[] = [
  { v: 1, label: 'Normal' },
  { v: 1.2, label: 'Büyük' },
  { v: 1.4, label: 'Çok büyük' },
]
const speeds: { v: FlightSpeed, label: string }[] = [
  { v: 'relaxed', label: 'Sakin' },
  { v: 'normal', label: 'Normal' },
  { v: 'brisk', label: 'Hızlı' },
]

const confirmReset = ref(false)
function reset() {
  if (!confirmReset.value) {
    confirmReset.value = true
    setTimeout(() => (confirmReset.value = false), 4000)
    return
  }
  confirmReset.value = false
  game.resetProgress()
  game.settingsOpen = false
}

// --- Your save: export / import ---
const hive = useHive()
const colony = useColony()
const queen = useQueen()
const saveStatus = ref('')
const saveError = ref(false)
/** Shown when the clipboard is off-limits, so the code can be selected by hand. */
const fallbackCode = ref('')
const copied = ref(false)
const loadOpen = ref(false)
const pasted = ref('')
const confirmLoad = ref(false)
let copiedTimer: ReturnType<typeof setTimeout> | undefined
const keepBtn = ref<HTMLButtonElement>()

function say(msg: string, error = false) {
  saveStatus.value = msg
  saveError.value = error
}

/** Export what's in play right now, not just what was last written to storage. */
function freshCode() {
  game.save()
  hive.save()
  colony.save()
  queen.save()
  settings.save()
  return exportSave()
}

async function copySave() {
  const code = freshCode()
  try {
    await navigator.clipboard.writeText(code)
    fallbackCode.value = ''
    copied.value = true
    say('Kayıt kodu kopyalandı. Güvenli bir yere sakla!')
    clearTimeout(copiedTimer)
    copiedTimer = setTimeout(() => (copied.value = false), 2000)
  }
  catch {
    fallbackCode.value = code
    say('Tarayıcı panoya kopyalamaya izin vermedi. Aşağıdaki kodu seçip kopyalayabilirsin.')
  }
}

function downloadSave() {
  const blob = new Blob([freshCode()], { type: 'text/plain' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = saveFileName()
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
  say('Kayıt dosyası indirildi.')
}

function toggleLoad() {
  loadOpen.value = !loadOpen.value
  confirmLoad.value = false
  if (!loadOpen.value) pasted.value = ''
  say('')
}

async function pickFile(ev: Event) {
  const input = ev.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return
  try {
    pasted.value = (await file.text()).trim()
    askLoad()
  }
  catch {
    say('Bu dosya okunamadı. Başka bir dosya seçmeyi dene.', true)
  }
}

/** Step one: check the code, then ask before replacing anything. */
function askLoad() {
  const check = parseSave(pasted.value)
  if (!check.ok) {
    confirmLoad.value = false
    say(check.error, true)
    return
  }
  confirmLoad.value = true
  say('')
  // The load button gives way to the confirm pair; land on the safe choice.
  nextTick(() => keepBtn.value?.focus())
}

/** Step two: write it in and reload so every store starts from the loaded save. */
function doLoad() {
  const result = importSave(pasted.value)
  if (!result.ok) {
    confirmLoad.value = false
    say(result.error, true)
    return
  }
  say('Kayıt yüklendi! Kovanda kaldığın yere dönülüyor…')
  location.reload()
}

watch(() => game.settingsOpen, (open) => {
  if (open) return
  // Start fresh next time Settings opens.
  loadOpen.value = false
  confirmLoad.value = false
  pasted.value = ''
  fallbackCode.value = ''
  say('')
})
watch(pasted, () => {
  if (confirmLoad.value) confirmLoad.value = false
})
onBeforeUnmount(() => clearTimeout(copiedTimer))
</script>

<template>
  <UiDialog :open="game.settingsOpen" title="Ayarlar" @close="game.settingsOpen = false">
    <section aria-labelledby="s-access">
      <h3 id="s-access">
        Görünüm ve erişilebilirlik
      </h3>
      <ul class="toggles">
        <li v-for="t in shownToggles" :key="t.key">
          <button
            role="switch"
            :aria-checked="settings[t.key]"
            class="switch-row"
            @click="settings[t.key] = !settings[t.key]"
          >
            <span class="txt">
              <span class="label">{{ t.label }}</span>
              <span v-if="t.hint" class="hint">{{ t.hint }}</span>
            </span>
            <span class="switch" :class="{ on: settings[t.key] }" aria-hidden="true"><span /></span>
          </button>
        </li>
      </ul>

      <fieldset class="seg">
        <legend>Yazı boyutu</legend>
        <div class="seg-row">
          <label v-for="s in textSizes" :key="s.v" :class="{ on: settings.textScale === s.v }">
            <input v-model="settings.textScale" type="radio" name="textScale" :value="s.v" class="sr-only">
            {{ s.label }}
          </label>
        </div>
      </fieldset>

      <fieldset class="seg">
        <legend>Uçuş hızı</legend>
        <div class="seg-row">
          <label v-for="s in speeds" :key="s.v" :class="{ on: settings.flightSpeed === s.v }">
            <input v-model="settings.flightSpeed" type="radio" name="flightSpeed" :value="s.v" class="sr-only">
            {{ s.label }}
          </label>
        </div>
      </fieldset>
    </section>

    <section aria-labelledby="s-sound">
      <h3 id="s-sound">
        Ses
      </h3>
      <div class="slider">
        <label for="vol-music">Müzik</label>
        <input id="vol-music" v-model.number="settings.musicVolume" type="range" :style="{ '--fill': `${settings.musicVolume * 100}%` }" min="0" max="1" step="0.05" :aria-valuetext="pct(settings.musicVolume)">
        <span class="val" aria-hidden="true">{{ pct(settings.musicVolume) }}</span>
      </div>
      <div class="slider">
        <label for="vol-sfx">Ses efektleri</label>
        <input id="vol-sfx" v-model.number="settings.sfxVolume" type="range" :style="{ '--fill': `${settings.sfxVolume * 100}%` }" min="0" max="1" step="0.05" :aria-valuetext="pct(settings.sfxVolume)">
        <span class="val" aria-hidden="true">{{ pct(settings.sfxVolume) }}</span>
      </div>
    </section>

    <section aria-labelledby="s-keys" class="keys">
      <h3 id="s-keys">
        Kontroller
      </h3>
      <dl>
        <div><dt>Uç</dt><dd>Bir taşa dokun · <span class="kbd">Q</span><span class="kbd">W</span><span class="kbd">E</span> <span class="kbd">A</span><span class="kbd">S</span><span class="kbd">D</span> · yön tuşları</dd></div>
        <div><dt>Çevreyi anlat</dt><dd><span class="kbd">L</span></dd></div>
        <div><dt>Günlük</dt><dd><span class="kbd">J</span></dd></div>
        <div><dt>Kovana dön</dt><dd><span class="kbd">H</span></dd></div>
        <div><dt>İşlem (kovana gir, topla…)</dt><dd><span class="kbd">F</span></dd></div>
        <div><dt>Boş petek gözüne yapı kur</dt><dd><span class="kbd">B</span></dd></div>
        <div><dt>Koloni / Geliştirmeler</dt><dd><span class="kbd">C</span> <span class="kbd">U</span></dd></div>
        <div><dt>Harita boyutu</dt><dd><span class="kbd">M</span></dd></div>
        <div><dt>Yakınlaştır</dt><dd><span class="kbd">+</span> <span class="kbd">−</span> · kaydır · iki parmakla sıkıştır</dd></div>
        <div><dt>Dur</dt><dd><span class="kbd">Space</span></dd></div>
        <div><dt>Ayarlar</dt><dd><span class="kbd">Esc</span></dd></div>
      </dl>
    </section>

    <section aria-labelledby="s-save" class="save">
      <h3 id="s-save">
        Kaydın
      </h3>
      <p class="save-intro">
        Yolculuğun bu tarayıcıda saklanır. Bir kopya alıp başka cihaza taşıyabilirsin.
      </p>
      <div class="save-row">
        <button class="save-btn" @click="copySave">
          {{ copied ? 'Kopyalandı!' : 'Kayıt kodunu kopyala' }}
        </button>
        <button class="save-btn" @click="downloadSave">
          Kayıt dosyasını indir
        </button>
        <button class="save-btn" :aria-expanded="loadOpen" aria-controls="save-load" @click="toggleLoad">
          Kayıt yükle
        </button>
      </div>

      <div v-if="fallbackCode" class="save-field">
        <label for="save-code-out">Kayıt kodun</label>
        <textarea
          id="save-code-out"
          :value="fallbackCode"
          readonly
          rows="3"
          spellcheck="false"
          @focus="($event.target as HTMLTextAreaElement).select()"
        />
      </div>

      <div v-if="loadOpen" id="save-load" class="save-field">
        <label for="save-code-in">Kayıt kodunu yapıştır</label>
        <textarea
          id="save-code-in"
          v-model="pasted"
          rows="3"
          spellcheck="false"
          autocomplete="off"
          autocapitalize="off"
          placeholder="HIVEBOUND1:…"
        />
        <div class="save-row">
          <label class="save-btn file-btn">
            <input type="file" accept=".txt,text/plain" class="sr-only" @change="pickFile">
            Kayıt dosyası seç
          </label>
          <button v-if="!confirmLoad" class="save-btn primary" :disabled="!pasted.trim()" @click="askLoad">
            Bu kaydı yükle
          </button>
        </div>
        <div v-if="confirmLoad" class="confirm" role="group" aria-labelledby="save-confirm-q">
          <p id="save-confirm-q">
            Bu işlem mevcut oyununun yerine geçer. Devam edilsin mi?
          </p>
          <div class="save-row">
            <button class="save-btn danger-btn" @click="doLoad">
              Evet, mevcut oyunun yerine geçsin
            </button>
            <button ref="keepBtn" class="save-btn" @click="confirmLoad = false">
              Mevcut oyunum kalsın
            </button>
          </div>
        </div>
      </div>

      <p class="save-status" :class="{ error: saveError }" role="status" aria-live="polite">
        {{ saveStatus }}
      </p>
    </section>

    <section class="danger">
      <button class="reset" :class="{ armed: confirmReset }" @click="reset">
        {{ confirmReset ? 'Yolculuğunu silmek için yeniden dokun' : 'Yeni yolculuğa başla' }}
      </button>
    </section>
  </UiDialog>
</template>

<style scoped>
h3 {
  font-size: 1.05rem;
  margin: 12px 0 8px;
}
.toggles {
  list-style: none;
  padding: 0;
  margin: 0 0 8px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.switch-row {
  width: 100%;
  min-height: 52px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 8px 12px;
  border: none;
  border-radius: 14px;
  background: transparent;
  text-align: left;
}
.switch-row:hover {
  background: var(--paper-2);
}
.txt {
  display: flex;
  flex-direction: column;
}
.label {
  font-weight: 600;
}
.hint {
  font-size: 0.85rem;
  color: var(--ink-soft);
}
.switch {
  width: 52px;
  height: 30px;
  border-radius: 999px;
  background: #e5d8c6;
  border: 2px solid var(--line);
  position: relative;
  flex: none;
  transition: background var(--dur);
}
.switch span {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
  transition: transform var(--dur) var(--ease);
}
.switch.on {
  background: var(--honey);
  border-color: var(--honey-deep);
}
.switch.on span {
  transform: translateX(22px);
}
.seg {
  border: none;
  padding: 0;
  margin: 10px 12px;
}
.seg legend {
  font-weight: 600;
  margin-bottom: 6px;
  padding: 0;
}
.seg-row {
  display: flex;
  gap: 6px;
  background: var(--paper-2);
  padding: 4px;
  border-radius: 999px;
}
.seg-row label {
  flex: 1;
  min-height: 48px;
  display: grid;
  place-items: center;
  border-radius: 999px;
  cursor: pointer;
  font-weight: 600;
}
.seg-row label.on {
  background: #fff;
  box-shadow: 0 2px 6px rgba(120, 80, 40, 0.18);
}
.seg-row label:has(input:focus-visible) {
  box-shadow: var(--focus);
}
.keys dl {
  margin: 0 12px;
  display: grid;
  gap: 6px;
}
.keys dl div {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  font-size: 0.92rem;
}
.keys dt {
  font-weight: 600;
}
.keys dd {
  margin: 0;
  text-align: right;
  color: var(--ink-soft);
}
.kbd {
  margin-left: 2px;
}
.save-intro {
  margin: 0 12px 10px;
  font-size: 0.92rem;
  color: var(--ink-soft);
}
.save-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 0 12px;
}
.save-btn {
  flex: 1 1 auto;
  min-height: 48px;
  white-space: nowrap;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 6px 14px;
  border-radius: 14px;
  border: 2px solid var(--line);
  border-bottom-width: 4px;
  background: var(--paper-2);
  font-weight: 600;
  text-align: center;
  cursor: pointer;
  transition: transform var(--dur) var(--ease), background var(--dur);
}
.save-btn:hover {
  background: #fff;
}
.save-btn:active {
  transform: translateY(1px) scale(0.98);
}
.save-btn:disabled {
  opacity: 0.55;
  cursor: default;
  transform: none;
}
.save-btn.primary {
  background: var(--honey);
  border-color: var(--honey-deep);
}
.save-btn.danger-btn {
  background: #ffe3e0;
  border-color: #e7a3a3;
  color: #a4453f;
}
/* The native file control stays hidden; its label is the button. */
.file-btn:has(input:focus-visible) {
  box-shadow: var(--focus);
}
.save-field {
  margin: 12px 0 0;
}
.save-field > label {
  display: block;
  margin: 0 12px 6px;
  font-weight: 600;
}
.save-field textarea {
  display: block;
  width: calc(100% - 24px);
  margin: 0 12px 8px;
  padding: 10px 12px;
  border-radius: 14px;
  border: 2px solid var(--line);
  background: #fff;
  color: var(--ink);
  font: 0.85rem/1.4 ui-monospace, 'SF Mono', Menlo, monospace;
  resize: vertical;
  word-break: break-all;
  user-select: text;
}
.save-field textarea:focus-visible {
  border-color: var(--honey-deep);
  box-shadow: var(--focus) !important;
}
.confirm {
  margin: 4px 12px 0;
  padding: 10px 0;
  border-radius: 16px;
  background: #fff1e0;
  border: 2px solid #f3c9a0;
}
.confirm p {
  margin: 0 12px 8px;
  font-weight: 600;
}
.save-status {
  min-height: 1.4em;
  margin: 8px 12px 0;
  font-size: 0.92rem;
  font-weight: 600;
}
.save-status.error {
  color: #a4453f;
}
.danger {
  margin-top: 18px;
  padding: 0 12px;
}
.reset {
  width: 100%;
  min-height: 48px;
  border-radius: 14px;
  border: 2px dashed #e7a3a3;
  background: transparent;
  color: #a4453f;
  font-weight: 600;
}
.reset.armed {
  background: #ffe3e0;
  border-style: solid;
}
.slider {
  display: grid;
  grid-template-columns: 8.5em 1fr 3em;
  align-items: center;
  gap: 10px;
  min-height: 48px;
  font-weight: 600;
}
.slider input[type='range'] {
  width: 100%;
  height: 32px;
  margin: 0;
  background: transparent;
  appearance: none;
  -webkit-appearance: none;
  cursor: pointer;
  /* Filled part of the track, set from the value inline. */
  --fill: 50%;
}
.slider input[type='range']::-webkit-slider-runnable-track {
  height: 12px;
  border-radius: 99px;
  border: 2px solid var(--line);
  background: linear-gradient(90deg, var(--honey) var(--fill), var(--paper-2) var(--fill));
}
.slider input[type='range']::-moz-range-track {
  height: 12px;
  border-radius: 99px;
  border: 2px solid var(--line);
  background: linear-gradient(90deg, var(--honey) var(--fill), var(--paper-2) var(--fill));
}
.slider input[type='range']::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 26px;
  height: 26px;
  margin-top: -9px;
  border-radius: 50%;
  border: 3px solid var(--ink);
  background: #fffaf0;
  box-shadow: 0 2px 0 rgba(91, 58, 36, 0.25);
}
.slider input[type='range']::-moz-range-thumb {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  border: 3px solid var(--ink);
  background: #fffaf0;
}
.slider input[type='range']:focus-visible {
  outline: 3px solid var(--honey-deep);
  outline-offset: 2px;
  border-radius: 99px;
}
.slider .val {
  text-align: right;
  color: var(--ink-soft);
  font-weight: 500;
}
/* Fingers need a taller hit area and a bigger knob than a mouse does. */
@media (pointer: coarse) {
  .slider input[type='range'] {
    height: 48px;
  }
  .slider input[type='range']::-webkit-slider-thumb {
    width: 32px;
    height: 32px;
    margin-top: -12px;
  }
  .slider input[type='range']::-moz-range-thumb {
    width: 26px;
    height: 26px;
  }
}
</style>
