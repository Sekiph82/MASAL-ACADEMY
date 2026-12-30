<script setup lang="ts">
import { hexDistance, hexKey, hexToWorld, worldToHex } from '~/utils/hex'
import { PALETTE_CVD, PALETTE_DEFAULT } from '~/utils/palette'
import { HOME, OUTER_RADIUS, POIS, POI_BY_ID, WORLD_RADIUS, useWorldData } from '~/utils/world'
import { tileSource } from '~/utils/resources'
import { useQueen } from '~/stores/queen'
import { useGame } from '~/stores/game'
import { useHive } from '~/stores/hive'
import { useSettings } from '~/stores/settings'

const game = useGame()
const settings = useSettings()
const world = useWorldData()

const canvas = ref<HTMLCanvasElement>()
const size = computed(() => (settings.largeMinimap ? 260 : 156))

// Large map shows the whole island (and the land beyond the mist, once it lifts); small map
// is a local view around the bee.
const queen = useQueen()
const hive = useHive()
const showRouteTargets = ref(false)
const fullExtent = computed(() => ((queen.mistLifted ? OUTER_RADIUS : WORLD_RADIUS) + 1) * 1.5)
const LOCAL_EXTENT = 7 * 1.5
const view = computed(() => {
  const extent = settings.largeMinimap ? fullExtent.value : LOCAL_EXTENT
  const c = settings.largeMinimap ? { x: 0, z: 0 } : hexToWorld(game.pos)
  return { extent, cx: c.x, cz: c.z, scale: size.value / 2 / extent }
})

const summary = computed(() => {
  void game.revealTick
  void hive.rev
  const open = world.tiles.filter(t => t.walkable && (!t.beyond || queen.mistLifted))
  const walkable = open.length
  const seen = open.filter(t => game.discovered.has(t.key)).length
  const found = world.pois.filter(p => game.discovered.has(hexKey(p.hex))).length
  const nectarTargets = nectarPatchTargets.value.length
  const routeHint = nectarTargets ? ` Kısa rota için ${nectarTargets} farklı yakın çiçeklik işaretlendi.` : ''
  const targetHint = activePoiTarget.value ? ` Etkin görev hedefi: ${POI_BY_ID[activePoiTarget.value.id].name}; haritada çift halkayla işaretli.` : ''
  return `Harita. Çayırın yüzde ${Math.round((seen / walkable) * 100)} kadarı keşfedildi. ${POIS.length} yerden ${found} tanesi bulundu, ${game.visitedPois.length} tanesi ziyaret edildi.${routeHint}${targetHint}`
})

/** While the first short route is one patch short, mark only revealed, usable, distinct nearby sources. */
const nectarPatchTargets = computed(() => {
  void game.revealTick
  void hive.rev
  if (queen.current.id !== 'sweet-start' || queen.planRoute !== 'near' || queen.selectedRouteProgress !== 1) return []
  return world.tiles.filter((tile) => {
    if (!tile.walkable || tile.terrain !== 'meadow' || tile.beyond || !game.discovered.has(tile.key)) return false
    if (hexDistance(tile, HOME) > 3 || queen.planRoutePatchBaseline.includes(tile.key) || queen.planPatches.includes(tile.key)) return false
    return hive.tileAmount(tile) > 0 && tileSource(tile)?.resource === 'nectar'
  })
})

// A current visit request gets one unmistakable destination marker, separate from the
// ordinary POI stars. Requests that explicitly reveal a place use the same target.
const activePoiTarget = computed(() => {
  const request = queen.current
  const visit = request.goals.find(goal => goal.kind === 'visit')
  const id = visit?.kind === 'visit'
    ? visit.poi
    : request.reveal && request.reveal !== 'golden'
      ? request.reveal
      : null
  if (!id || game.visitedPois.includes(id)) return null
  const place = world.pois.find(p => p.id === id)
  return place && game.discovered.has(hexKey(place.hex)) ? place : null
})

function draw() {
  const c = canvas.value
  if (!c) return
  const dpr = Math.min(2, window.devicePixelRatio || 1)
  const px = size.value
  // Check both sides: a fresh canvas is 300x150, so a 150px map at 2x would otherwise keep a 150px-tall buffer.
  if (c.width !== px * dpr || c.height !== px * dpr) {
    c.width = px * dpr
    c.height = px * dpr
  }
  const ctx = c.getContext('2d')!
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.clearRect(0, 0, px, px)
  const { scale } = view.value
  // Screen position of world origin.
  const cx = px / 2 - view.value.cx * scale
  const cy = px / 2 - view.value.cz * scale
  ctx.save()
  ctx.beginPath()
  ctx.roundRect(0, 0, px, px, 14)
  ctx.clip()
  ctx.fillStyle = settings.highContrast ? '#ffffff' : 'rgba(207,232,255,0.45)'
  ctx.fillRect(0, 0, px, px)
  const pal = settings.colorVisionFriendly ? PALETTE_CVD : PALETTE_DEFAULT
  const r = scale * 0.98

  const hexPath = (x: number, y: number, rad: number) => {
    ctx.beginPath()
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i
      const hx = x + Math.cos(a) * rad
      const hy = y + Math.sin(a) * rad
      if (i === 0) ctx.moveTo(hx, hy)
      else ctx.lineTo(hx, hy)
    }
    ctx.closePath()
  }

  // Island silhouette so the unexplored area still reads as "there's more".
  for (const t of world.tiles) {
    // The land beyond the mist isn't even hinted at until the mist lifts.
    if (t.beyond && !queen.mistLifted) continue
    const { x, z } = hexToWorld(t)
    hexPath(cx + x * scale, cy + z * scale, r)
    if (game.discovered.has(t.key)) {
      ctx.fillStyle = pal.terrain[t.terrain]
    }
    else {
      ctx.fillStyle = t.terrain === 'edge' ? 'rgba(255,255,255,0.55)' : 'rgba(214,205,226,0.55)'
    }
    ctx.fill()
  }

  // Route.
  if (game.queue.length) {
    ctx.strokeStyle = settings.highContrast ? '#000' : 'rgba(255,255,255,0.95)'
    ctx.lineWidth = 2
    ctx.setLineDash([3, 3])
    ctx.beginPath()
    const p0 = hexToWorld(game.pos)
    ctx.moveTo(cx + p0.x * scale, cy + p0.z * scale)
    for (const h of game.queue) {
      const p = hexToWorld(h)
      ctx.lineTo(cx + p.x * scale, cy + p.z * scale)
    }
    ctx.stroke()
    ctx.setLineDash([])
  }

  // Points of interest.
  for (const p of world.pois) {
    if (!game.discovered.has(hexKey(p.hex))) continue
    const { x, z } = hexToWorld(p.hex)
    const visited = game.visitedPois.includes(p.id)
    const sx = cx + x * scale
    const sy = cy + z * scale
    // Star shape: shape + colour, not colour alone.
    ctx.beginPath()
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5
      const rad = i % 2 === 0 ? scale * 1.25 : scale * 0.55
      ctx.lineTo(sx + Math.cos(a) * rad, sy + Math.sin(a) * rad)
    }
    ctx.closePath()
    ctx.fillStyle = visited ? '#fff3dc' : '#ffb627'
    ctx.strokeStyle = '#5b3a24'
    ctx.lineWidth = 1.4
    ctx.fill()
    ctx.stroke()

    if (activePoiTarget.value?.id === p.id) {
      // Contrasting double ring and four short ticks make the active destination distinct
      // from the ordinary discovery stars at both minimap sizes.
      const targetRadius = Math.max(7, scale * 1.85)
      ctx.beginPath()
      ctx.arc(sx, sy, targetRadius, 0, Math.PI * 2)
      ctx.strokeStyle = '#ffffff'
      ctx.lineWidth = 4
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(sx, sy, targetRadius, 0, Math.PI * 2)
      ctx.strokeStyle = '#b43122'
      ctx.lineWidth = 2
      ctx.stroke()
      for (let i = 0; i < 4; i++) {
        const a = i * Math.PI / 2
        ctx.beginPath()
        ctx.moveTo(sx + Math.cos(a) * (targetRadius + 1), sy + Math.sin(a) * (targetRadius + 1))
        ctx.lineTo(sx + Math.cos(a) * (targetRadius + 4), sy + Math.sin(a) * (targetRadius + 4))
        ctx.strokeStyle = '#5b3a24'
        ctx.lineWidth = 1.5
        ctx.stroke()
      }
    }
  }

  // Distinct nectar sources for the active first short-route objective. The flower mark has
  // both a shape and an outline, so players can tell a valid patch from terrain color alone.
  if (queen.current.id === 'sweet-start' && queen.planRoute === 'near' && queen.selectedRouteProgress === 1) {
    for (const tile of nectarPatchTargets.value) {
      const { x, z } = hexToWorld(tile)
      const sx = cx + x * scale
      const sy = cy + z * scale
      const rad = Math.max(3.5, scale * 0.58)
      ctx.beginPath()
      ctx.arc(sx, sy, rad, 0, Math.PI * 2)
      ctx.fillStyle = '#fff8e7'
      ctx.strokeStyle = '#9a4c00'
      ctx.lineWidth = 1.6
      ctx.fill()
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(sx, sy, Math.max(1.2, rad * 0.28), 0, Math.PI * 2)
      ctx.fillStyle = '#e88b00'
      ctx.fill()
    }
  }

  // Home hive.
  ctx.fillStyle = '#f2c46b'
  ctx.strokeStyle = '#5b3a24'
  ctx.lineWidth = 1.5
  hexPath(cx, cy, scale * 1.2)
  ctx.fill()
  ctx.stroke()

  // The bee.
  const b = hexToWorld(game.pos)
  const bx = cx + b.x * scale
  const by = cy + b.z * scale
  ctx.beginPath()
  ctx.arc(bx, by, Math.max(4.5, scale * 1.1), 0, Math.PI * 2)
  ctx.fillStyle = '#ffd24d'
  ctx.fill()
  ctx.lineWidth = 2.5
  ctx.strokeStyle = '#3a2618'
  ctx.stroke()
  ctx.restore()
}

let raf = 0
const schedule = () => {
  cancelAnimationFrame(raf)
  raf = requestAnimationFrame(draw)
}
watch(
  () => [game.revealTick, game.pos, game.queue.length, game.visitedPois.length, settings.colorVisionFriendly, settings.highContrast, size.value, queen.mistLifted, queen.done, queen.current.id, queen.planRoute, queen.selectedRouteProgress, hive.rev],
  schedule,
)
onMounted(schedule)
onBeforeUnmount(() => cancelAnimationFrame(raf))

function onClick(ev: MouseEvent) {
  const c = canvas.value!
  const rect = c.getBoundingClientRect()
  const { scale, cx, cz } = view.value
  const x = cx + (ev.clientX - rect.left - rect.width / 2) / scale
  const z = cz + (ev.clientY - rect.top - rect.height / 2) / scale
  const h = worldToHex(x, z)
  if (world.byKey.has(hexKey(h))) game.travelTo(h)
}

function travelToRouteTarget(tile: (typeof nectarPatchTargets.value)[number]) {
  game.travelTo(tile)
  showRouteTargets.value = false
}

const nextPlace = computed(() => {
  void game.revealTick
  const p = world.pois.find(p => game.discovered.has(hexKey(p.hex)) && !game.visitedPois.includes(p.id))
  return p ? POI_BY_ID[p.id].name : null
})
</script>

<template>
  <section class="minimap panel" :class="{ large: settings.largeMinimap }" aria-label="Küçük harita">
    <canvas
      ref="canvas"
      :style="{ width: `${size}px`, height: `${size}px` }"
      role="img"
      :aria-label="summary"
      title="Uçmak istediğin yere dokun"
      @click="onClick"
    />
    <p v-if="nectarPatchTargets.length && queen.current.id === 'sweet-start' && queen.planRoute === 'near' && queen.selectedRouteProgress === 1" class="nectar-legend" aria-live="polite">
      <span aria-hidden="true">●</span> İşaretli çiçeklikten nektar topla
    </p>
    <div v-if="activePoiTarget" class="goal-target" aria-live="polite">
      <p><span aria-hidden="true">◎</span> Hedef: {{ POI_BY_ID[activePoiTarget.id].name }}</p>
      <button v-if="!settings.largeMinimap" type="button" @click="settings.largeMinimap = true">Hedefi geniş haritada göster</button>
    </div>
    <button
      v-if="nectarPatchTargets.length && queen.current.id === 'sweet-start' && queen.planRoute === 'near' && queen.selectedRouteProgress === 1"
      class="route-patch-toggle"
      type="button"
      :aria-expanded="showRouteTargets"
      aria-controls="route-patch-targets"
      @click="showRouteTargets = !showRouteTargets"
    >
      {{ showRouteTargets ? 'Çiçeklik hedeflerini kapat' : `Çiçeklik hedeflerini göster (${nectarPatchTargets.length})` }}
    </button>
    <ul
      v-if="nectarPatchTargets.length && queen.current.id === 'sweet-start' && queen.planRoute === 'near' && queen.selectedRouteProgress === 1"
      class="route-patch-access"
      id="route-patch-targets"
      aria-label="Kısa rota için uygun yakın çiçeklikler"
      :class="{ open: showRouteTargets }"
    >
      <li v-for="(tile, index) in nectarPatchTargets" :key="tile.key">
        <button
          type="button"
          :aria-label="`${index + 1}. uygun yakın çiçeklik; ${hive.tileAmount(tile)} nektar var. Uçmak için etkinleştir.`"
          @click="travelToRouteTarget(tile)"
        >
          {{ index + 1 }}. Yakın çiçeklik · {{ hive.tileAmount(tile) }} nektar
        </button>
      </li>
    </ul>
    <div class="row">
      <span class="label">
        <span aria-hidden="true">★</span>
        {{ game.visitedPois.length }}/{{ POIS.length }}
        <span class="sr-only">yer ziyaret edildi</span>
      </span>
      <button
        class="mini-btn"
        :aria-label="settings.largeMinimap ? 'Haritayı küçült' : 'Haritayı büyüt'"
        :aria-pressed="settings.largeMinimap"
        @click="settings.largeMinimap = !settings.largeMinimap"
      >
        <UiIcon :name="settings.largeMinimap ? 'shrink' : 'expand'" />
        <span class="kbd hide-touch" aria-hidden="true">M</span>
      </button>
    </div>
    <p v-if="nextPlace && settings.largeMinimap" class="hint">
        Henüz gidilmedi: {{ nextPlace }}
    </p>
  </section>
</template>

<style scoped>
.minimap {
  position: relative;
  padding: 10px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  transition: width var(--dur) var(--ease);
}
canvas {
  display: block;
  cursor: crosshair;
  border-radius: 14px;
}
.row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-weight: 600;
  font-size: 0.9rem;
}
.nectar-legend {
  margin: 0;
  padding: 3px 5px;
  border-radius: 8px;
  background: var(--paper-2);
  color: var(--ink);
  font-size: 0.75rem;
  font-weight: 650;
  line-height: 1.25;
}
.goal-target {
  display: grid;
  gap: 4px;
  min-width: 0;
  padding: 5px 7px;
  border: 1px solid #b43122;
  border-radius: 9px;
  background: var(--paper-2);
  color: var(--ink);
  font-size: 0.75rem;
  line-height: 1.25;
}
.goal-target p {
  margin: 0;
  overflow-wrap: anywhere;
}
.goal-target p span {
  color: #b43122;
  font-weight: 900;
}
.goal-target button {
  min-height: 48px;
  padding: 5px 7px;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: var(--paper);
  color: var(--ink);
  font: inherit;
  font-weight: 700;
  text-align: left;
}
.goal-target button:focus-visible {
  outline: 3px solid #1c5f9e;
  outline-offset: 2px;
}
.nectar-legend span {
  color: #e88b00;
  text-shadow: 0 0 0.5px #5b3a24;
}
.route-patch-toggle {
  min-height: 48px;
  padding: 6px 9px;
  border: 1px solid var(--line);
  border-radius: 9px;
  background: var(--paper);
  color: var(--ink);
  font: inherit;
  font-size: 0.75rem;
  font-weight: 650;
  text-align: left;
}
.route-patch-toggle:focus-visible {
  outline: 3px solid #1c5f9e;
  outline-offset: 2px;
}
.route-patch-access {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
  list-style: none;
}
.route-patch-access:focus-within {
  position: absolute;
  z-index: 1000;
  top: calc(100% + 8px);
  right: 0;
  width: min(300px, calc(100vw - 52px));
  height: auto;
  max-height: min(45vh, 320px);
  padding: 10px;
  margin: 0;
  overflow-y: auto;
  clip: auto;
  white-space: normal;
  border: 2px solid var(--honey-deep);
  border-radius: 14px;
  background: var(--paper-2);
  box-shadow: 0 8px 24px rgba(45, 27, 15, 0.28);
}
.route-patch-access.open {
  position: absolute;
  z-index: 1000;
  top: calc(100% + 8px);
  right: 0;
  width: min(300px, calc(100vw - 52px));
  height: auto;
  max-height: min(45vh, 320px);
  padding: 10px;
  margin: 0;
  overflow-y: auto;
  clip: auto;
  white-space: normal;
  border: 2px solid var(--honey-deep);
  border-radius: 14px;
  background: var(--paper-2);
  box-shadow: 0 8px 24px rgba(45, 27, 15, 0.28);
}
.route-patch-access li + li {
  margin-top: 6px;
}
.route-patch-access button {
  width: 100%;
  min-height: 48px;
  padding: 8px 10px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--paper);
  color: var(--ink);
  font: inherit;
  text-align: left;
  white-space: normal;
}
.route-patch-access button:focus-visible {
  outline: 3px solid #1c5f9e;
  outline-offset: 2px;
}
.label {
  padding-left: 4px;
}
.label [aria-hidden] {
  color: var(--honey-deep);
}
.mini-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 48px;
  min-width: 48px;
  justify-content: center;
  padding: 0 8px;
  border: none;
  background: var(--paper-2);
  border-radius: 12px;
}
.mini-btn svg {
  width: 18px;
  height: 18px;
}
.hint {
  margin: 0;
  font-size: 0.85rem;
  color: var(--ink-soft);
  max-width: 260px;
}
</style>
