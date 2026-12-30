<script setup lang="ts">
import { useGame } from '~/stores/game'
import { useHive } from '~/stores/hive'
import { useColony } from '~/stores/colony'
import { useSettings } from '~/stores/settings'
import { RESOURCE_INFO, tileSource } from '~/utils/resources'
import { useWorldData } from '~/utils/world'
import { minutesUntilChange, timeOfDay } from '~/utils/daylight'

const game = useGame()
const hive = useHive()
const settings = useSettings()
const compact = useCompactScreen()
const world = useWorldData()

const inHive = computed(() => game.scene === 'hive')
const place = computed(() => (inHive.value ? 'Kovan' : game.describeTile(game.pos)))

// What can be gathered on this tile (refreshed on a slow clock so regrowth shows up).
const now = ref(Date.now())
let clock: ReturnType<typeof setInterval> | undefined
onMounted(() => (clock = setInterval(() => (now.value = Date.now()), 1000)))
onBeforeUnmount(() => clearInterval(clock))
const here = computed(() => {
  if (inHive.value || game.queue.length) return null
  const tile = world.byKey.get(`${game.pos.q},${game.pos.r}`)
  const src = tileSource(tile)
  if (!tile || !src) return null
  void hive.rev
  void hive.pouchTotal
  const left = hive.tileAmount(tile, now.value)
  return { resource: src.resource, left, max: src.max, regrow: left < src.max ? hive.tileRegrowIn(tile, now.value) : 0 }
})

const tod = computed(() => (void now.value, timeOfDay()))
const todTitle = computed(() => (void now.value, tod.value === 'night' ? `Yaklaşık ${minutesUntilChange()} dakika sonra sabah` : `Yaklaşık ${minutesUntilChange()} dakika sonra gece`))

const colony = useColony()
/** The Build button: same rule as B, it needs an empty cell. */
function openBuild() {
  const key = hive.selected
  if (key && hive.status(key).kind === 'empty') game.buildMenuOpen = true
  else game.toast('Önce boş bir petek gözü seç.')
}

function lookAround() {
  game.announce(game.describeHere())
  game.toast(game.describeHere())
}
</script>

<template>
  <div class="hud" :class="{ 'sheet-open': !!game.hiveSheet }">
    <!-- Top-left: where am I -->
    <div class="left-col">
      <header class="where panel">
        <p class="title">
          Görev Planlayıcısı
        </p>
        <p class="place">{{ place }}</p>
        <p class="sub">
          Gün {{ game.day }} · {{ game.steps }} taş uçuldu
          <template v-if="settings.dayNight">
            · <span class="tod" :title="todTitle"><span aria-hidden="true">{{ tod === 'night' ? '☾' : '☀' }}</span> {{ tod === 'night' ? 'gece' : 'gündüz' }}</span>
          </template>
        </p>
        <p v-if="here" class="here">
          <ResourceIcon :name="here.resource" />
          <span>{{ RESOURCE_INFO[here.resource].name }} {{ here.left }}/{{ here.max }}</span>
          <span v-if="here.regrow" class="regrow">· {{ here.regrow }} sn sonra +1</span>
        </p>
      </header>
      <PouchMeter v-if="!inHive" />
      <QueenTracker v-if="!inHive" />
    </div>

    <!-- Top-right: minimap -->
    <!-- Phones leave the minimap out: too small to read there, and the journal's Places page covers it. -->
    <div v-if="!inHive && !compact" class="map-slot">
      <Minimap v-if="settings.showMinimap" />
    </div>

    <!-- Contextual action, floating over its tile -->
    <ActionPrompt />

    <!-- Inside the hive -->
    <HivePanel v-if="inHive && !game.transition" />

    <!-- Bottom-left: actions -->
    <nav class="actions" :class="{ 'in-hive': inHive }" aria-label="Oyun işlemleri">
      <button class="chip-btn" style="position: relative" :aria-label="game.unreadCount ? `Günlük, ${game.unreadCount} yeni not` : 'Günlük'" @click="game.journalOpen = true">
        <UiIcon name="journal" />
        <span>Günlük</span>
        <span class="kbd hide-touch" aria-hidden="true">J</span>
        <span v-if="game.unreadCount" class="badge" aria-hidden="true">{{ game.unreadCount }}</span>
      </button>
      <template v-if="!inHive">
        <!-- Look around is a narration tool, so it's shown with Screen reader narration on. -->
        <button v-if="settings.narration" class="chip-btn" aria-label="Çevreyi anlat" @click="lookAround">
          <UiIcon name="look" />
          <span>Anlat</span>
          <span class="kbd hide-touch" aria-hidden="true">L</span>
        </button>
        <button class="chip-btn" aria-label="Kovana dön" @click="game.flyHome()">
          <UiIcon name="home" />
          <span>Kovana dön</span>
          <span class="kbd hide-touch" aria-hidden="true">H</span>
        </button>
      </template>
      <template v-else>
        <button class="chip-btn" :class="{ on: game.buildMenuOpen }" aria-label="Seçili petek gözüne yapı kur" @click="game.buildMenuOpen ? (game.buildMenuOpen = false) : openBuild()">
          <UiIcon name="build" />
          <span>İnşa et</span>
          <span class="kbd hide-touch" aria-hidden="true">B</span>
        </button>
        <button class="chip-btn" :class="{ on: game.hiveSheet === 'colony' }" :aria-pressed="game.hiveSheet === 'colony'" :aria-label="`Koloni, ${colony.bees.length} yardımcı arı`" @click="game.hiveSheet = game.hiveSheet === 'colony' ? null : 'colony'">
          <UiIcon name="bee" />
          <span>Koloni</span>
          <span class="kbd hide-touch" aria-hidden="true">C</span>
        </button>
        <button class="chip-btn" :class="{ on: game.hiveSheet === 'upgrades' }" :aria-pressed="game.hiveSheet === 'upgrades'" aria-label="Geliştirmeler" @click="game.hiveSheet = game.hiveSheet === 'upgrades' ? null : 'upgrades'">
          <UiIcon name="upgrade" />
          <span>Geliştir</span>
          <span class="kbd hide-touch" aria-hidden="true">U</span>
        </button>
      </template>
      <button class="chip-btn" aria-label="Ayarlar" @click="game.settingsOpen = true">
        <UiIcon name="settings" />
      </button>
    </nav>

    <!-- Bottom-right: zoom + pad -->
    <div v-if="!inHive" class="right">
      <MovePad v-if="settings.showPad" />
      <div class="zoom" role="group" aria-label="Yakınlaştırma">
        <button class="chip-btn" aria-label="Yakınlaştır" @click="settings.setZoom(settings.zoom / 1.15)">
          <UiIcon name="plus" />
        </button>
        <button class="chip-btn" aria-label="Uzaklaştır" @click="settings.setZoom(settings.zoom * 1.15)">
          <UiIcon name="minus" />
        </button>
      </div>
    </div>

    <!-- First-run tip -->
    <Transition name="fade">
      <aside v-if="settings.showHints && game.steps < 3 && !inHive" class="tip panel" aria-label="İpucu">
        <p>
          <strong>Bir taşa dokun</strong>, arı o yöne uçsun<span class="hide-touch">; istersen
            <span class="kbd">Q</span><span class="kbd">W</span><span class="kbd">E</span>
            <span class="kbd">A</span><span class="kbd">S</span><span class="kbd">D</span></span>.
          Yeni yerleri bulmak için <span class="spark" aria-hidden="true">◆</span> parıltıları izle.
        </p>
        <button class="chip-btn small" @click="settings.showHints = false">
          Tamam
        </button>
      </aside>
    </Transition>

    <!-- Toasts (visual only; the announcer handles screen readers) -->
    <div class="toasts" aria-hidden="true">
      <TransitionGroup name="toast">
        <div v-for="t in game.toasts" :key="t.id" class="toast panel">
          {{ t.text }}
        </div>
      </TransitionGroup>
    </div>
  </div>
</template>

<style scoped>
.hud {
  position: fixed;
  inset: 0;
  pointer-events: none;
  padding: max(14px, env(safe-area-inset-top)) max(14px, env(safe-area-inset-right)) max(14px, env(safe-area-inset-bottom)) max(14px, env(safe-area-inset-left));
}
.hud > * {
  pointer-events: auto;
}
.left-col {
  position: absolute;
  top: max(14px, env(safe-area-inset-top));
  left: max(14px, env(safe-area-inset-left));
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
  max-width: calc(100vw - 220px);
}
.where {
  padding: 10px 18px 12px;
}
.where p {
  margin: 0;
}
.title {
  font-size: 0.8rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--honey-deep);
}
.place {
  font-size: 1.35rem;
  font-weight: 700;
  line-height: 1.2;
}
.sub {
  font-size: 0.85rem;
  color: var(--ink-soft);
}
.here {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-top: 4px !important;
  font-weight: 700;
  font-size: 0.95rem;
}
.regrow {
  font-weight: 500;
  color: var(--ink-soft);
}
.map-slot {
  position: absolute;
  top: max(14px, env(safe-area-inset-top));
  right: max(14px, env(safe-area-inset-right));
}
.actions {
  position: absolute;
  left: max(14px, env(safe-area-inset-left));
  bottom: max(14px, env(safe-area-inset-bottom));
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  max-width: calc(100vw - 230px);
}
.actions .chip-btn.on {
  background: var(--honey);
  border-color: var(--honey-deep);
}
.right {
  position: absolute;
  right: max(14px, env(safe-area-inset-right));
  bottom: max(14px, env(safe-area-inset-bottom));
  display: flex;
  align-items: flex-end;
  gap: 10px;
}
.zoom {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.zoom .chip-btn {
  padding: 0;
  width: 48px;
}
.tip {
  position: absolute;
  left: 50%;
  top: max(92px, calc(env(safe-area-inset-top) + 80px));
  transform: translateX(-50%);
  width: min(440px, calc(100vw - 28px));
  padding: 14px 16px;
  display: flex;
  align-items: center;
  gap: 12px;
}
.tip p {
  margin: 0;
  line-height: 1.55;
}
.tip .kbd {
  margin: 0 1px;
}
.spark {
  color: var(--honey-deep);
}
.chip-btn.small {
  min-height: 48px;
  flex: none;
  box-shadow: none;
}
/* Toasts float at the top centre, above the hive card, sheets and the befriending dance
   (z 30-40), so nothing at the bottom of the screen can hide them; they never take taps. */
.toasts {
  position: fixed;
  z-index: 45;
  left: 50%;
  top: max(14px, env(safe-area-inset-top));
  transform: translateX(-50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  width: min(460px, calc(100vw - 28px));
  pointer-events: none;
}
.toast {
  max-width: 100%;
  padding: 10px 18px;
  font-weight: 600;
  text-align: center;
  line-height: 1.35;
  /* Two lines at most, so one note can't take over the screen (the announcer reads it all). */
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  overflow: hidden;
  box-shadow: 0 10px 28px rgba(74, 44, 28, 0.22);
}
.toast-enter-active,
.toast-leave-active,
.fade-enter-active,
.fade-leave-active {
  transition: all 300ms var(--ease);
}
.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateY(-12px) scale(0.96);
}
.toast-move {
  transition: transform 300ms var(--ease);
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

@media (max-width: 640px) {
  .where {
    padding: 8px 14px 10px;
  }
  .place {
    font-size: 1.1rem;
  }
  .actions .chip-btn span:not(.badge):not(.kbd):not(.sr-only) {
    display: none;
  }
  .actions .chip-btn {
    padding: 0;
    width: 52px;
    height: 52px;
  }
  .actions {
    max-width: none;
  }
  .right {
    bottom: max(80px, calc(env(safe-area-inset-bottom) + 72px));
  }
  .left-col {
    max-width: calc(100vw - 28px);
  }
  .tip {
    top: auto;
    bottom: max(290px, calc(env(safe-area-inset-bottom) + 280px));
  }
  .toasts {
    width: calc(100vw - 28px);
  }
  .toast {
    padding: 8px 14px;
    font-size: 0.92rem;
  }
}
/* Short landscape screens: keep the stacked left-side cards scrollable above the action bar. */
@media (max-height: 650px) and (min-width: 641px) {
  /* With big text the cards on the left can outgrow the screen: keep them clear of the buttons. */
  .left-col {
    max-height: calc(100dvh - max(14px, env(safe-area-inset-top)) - max(14px, env(safe-area-inset-bottom)) - 64px);
    overflow-y: auto;
    overscroll-behavior: contain;
    scrollbar-width: none;
  }
  .actions .chip-btn span:not(.badge):not(.kbd):not(.sr-only) {
    display: none;
  }
  .actions .chip-btn {
    padding: 0;
    width: 52px;
    height: 52px;
  }
  .tip {
    top: auto;
    bottom: max(14px, env(safe-area-inset-bottom));
    width: min(360px, calc(100vw - 480px));
    padding: 10px 12px;
    font-size: 0.9rem;
  }
  .tip p {
    line-height: 1.4;
  }
}
/* Colony / Upgrades open: on a small screen they'd land on top of the hive card, so it steps aside. */
@media (max-width: 900px), (max-height: 500px) {
  .sheet-open :deep(.hive-panel) {
    display: none;
  }
}
</style>
