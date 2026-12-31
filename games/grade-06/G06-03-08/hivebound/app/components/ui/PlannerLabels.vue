<script setup lang="ts">
import { t } from '~/utils/t'
import { HELPERS } from '~/game/taskProps'
import { usePlanner } from '~/stores/planner'
import { useGame } from '~/stores/game'

/* Name tags over the task's places; GameScene keeps each over its tile. Tapping one is a plan move. */
const planner = usePlanner()
const game = useGame()

const sites = computed(() => {
  const v = planner.variant
  const route = v.need !== undefined
  const list = window.GAME_RULES.sitesOf(v, planner.step).map(s => ({ id: s.id, name: s.name, drops: s.drops ?? 0, steps: route ? window.GAME_RULES.distance({ q: 0, r: 0 }, s) : 0 }))
  if (route) list.push({ id: 'hive', name: t('ui.hive'), drops: 0, steps: 0 })
  return list
})
const show = computed(() => planner.active && game.scene === 'world' && !planner.S!.done)
const move = (id: string) => `site-${id}`
const tappable = (id: string) => planner.legal.includes(move(id))
/** What the tag says about the current plan: its place in the order, chosen, or who does the job. */
function mark(id: string) {
  const S = planner.S!
  const step = planner.step
  if (S.act && (S.stage === 'running' || S.stage === 'replay' || S.stage === 'failed')) {
    const e = S.act.list.slice(0, S.act.i + 1).find(x => x.at === id || x.moves?.some(m => m.at === id))
    return e ? (e.ok ? '✓' : '✗') : ''
  }
  if (S.stage !== 'step' || !step) return ''
  const m = step.mode
  if (m === 'move') return S.assign[id] ? `→ ${sites.value.find(x => x.id === S.assign[id])?.name ?? ''}` : ''
  if (m === 'method') return t(S.plan.includes(id) ? 'ui.careful' : 'ui.quick')
  if (m === 'count') return S.plan.length ? t('ui.trips', { n: S.plan.length }) : ''
  if (m === 'who' || m === 'swap') return step.helpers!.find(h => h.id === S.assign[id])?.name ?? ''
  if (m === 'moments' || m === 'look' || m === 'predict' || m === 'route' || m === 'stop' || m === 'duel' || m === 'tell') return ''
  const i = S.plan.indexOf(id)
  if (m === 'later') return i < 0 ? t('ui.later') : t('ui.now')
  if (m === 'flag') return i < 0 ? '' : t('ui.closed')
  if (m === 'try' && i < 0) return S.tested.includes(id) ? '…' : ''
  if (i < 0) return ''
  return m === 'seq' || m === 'front' ? String(i + 1) : '✓'
}
/** The bee at work says what is happening, over its own head. */
const speech = computed(() => {
  const S = planner.S!
  if (!S.act || !(S.stage === 'running' || S.stage === 'replay' || S.stage === 'failed' || S.stage === 'step')) return null
  const e = S.act.list[S.act.i]
  if (!e) return null
  const name = planner.variant.helper
  const bee = e.moves?.find(m => m.at === e.at)?.bee ?? Object.keys(HELPERS).find(id => HELPERS[id]!.name === name) ?? 'tombik'
  return { bee, name: HELPERS[bee]!.name, color: HELPERS[bee]!.color, text: e.text, bad: !e.ok }
})
</script>

<template>
  <div v-show="show" class="sites" data-ga-art-stage>
    <div v-for="s in sites" :key="`${planner.task.key}-${s.id}`" class="anchor" :data-site="s.id">
      <button
        class="site"
        :class="{ tappable: tappable(s.id), hive: s.id === 'hive', picked: planner.step?.mode === 'method' ? planner.S!.plan.includes(s.id) : mark(s.id) || planner.S!.job === s.id }"
        :data-ga-action="tappable(s.id) ? move(s.id) : undefined"
        :aria-disabled="!tappable(s.id)"
        @click="tappable(s.id) && planner.act(move(s.id))"
      >
        <strong>{{ s.name }}</strong>
        <template v-if="s.drops">
          <span class="drops" :aria-label="t('ui.drops', { n: s.drops })"><i v-for="n in s.drops" :key="n" aria-hidden="true" /></span>
          <span class="far">{{ t('ui.fromhive', { n: s.steps }) }}</span>
        </template>
        <span v-if="mark(s.id)" class="mark">{{ mark(s.id) }}</span>
      </button>
    </div>
    <div v-if="speech" :key="`${speech.bee}-${speech.text}`" class="say" :class="{ bad: speech.bad }" :data-say="speech.bee">
      <strong :style="{ background: speech.color }">{{ speech.name }}</strong>
      <span>{{ speech.text }}</span>
    </div>
  </div>
</template>

<style scoped>
.sites {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 4;
}
.anchor {
  position: absolute;
  left: 0;
  top: 0;
  width: 0;
  height: 0;
}
.say {
  position: absolute;
  left: 0;
  top: 0;
  z-index: 2;
  max-width: 330px;
  padding: 8px 14px 10px;
  border-radius: 18px;
  border: 3px solid var(--line);
  background: #fff;
  box-shadow: var(--shadow);
  font-size: 1.15rem;
  font-weight: 700;
  line-height: 1.25;
}
.say.bad {
  border-color: #d6452f;
}
.say strong {
  display: inline-block;
  margin-right: 8px;
  padding: 0 8px;
  border-radius: 8px;
  color: #241407;
  font-weight: 800;
}
.site {
  position: absolute;
  left: 0;
  top: 0;
  transform: translate(-50%, 6px);
  display: grid;
  justify-items: center;
  align-content: center;
  gap: 2px;
  min-width: 112px;
  min-height: 58px;
  width: max-content;
  max-width: 190px;
  padding: 6px 12px;
  border-radius: 16px;
  border: 2px solid rgba(240, 220, 192, 0.95);
  background: var(--panel-bg);
  box-shadow: var(--shadow);
  font-size: 1.15rem;
  line-height: 1.15;
  pointer-events: auto;
}
.anchor[data-side='left'] .site {
  transform: translate(-100%, -50%);
}
.anchor[data-side='right'] .site {
  transform: translate(0, -50%);
}
.anchor[data-side='over'] .site {
  transform: translate(-50%, -100%);
}
.site.tappable {
  border-color: var(--honey-deep);
  border-width: 3px;
}
.site.tappable:active,
.site.picked {
  background: var(--honey);
}
.drops {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 3px;
  max-width: 100px;
}
.drops i {
  width: 12px;
  height: 12px;
  border-radius: 50% 0 50% 50%;
  transform: rotate(-45deg);
  background: #f4608a;
}
.far {
  font-size: 1.15rem;
  font-weight: 600;
}
.mark {
  min-width: 30px;
  padding: 0 8px;
  border-radius: 10px;
  background: #fff;
  font-weight: 800;
}
@media (max-height: 650px) {
  .far {
    font-size: 1.07rem !important;
  }
  .site {
    min-width: 96px;
    min-height: 52px;
    max-width: 150px;
    padding: 3px 8px;
    font-size: 1.07rem;
  }
  .far {
    font-size: 1.15rem;
  }
}
</style>
