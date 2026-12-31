<script setup lang="ts">
import { t } from '~/utils/t'
import { usePlanner } from '~/stores/planner'
import { useGame } from '~/stores/game'

/* Name tags over the task's places; GameScene keeps each over its tile. Tapping one is a plan move. */
const planner = usePlanner()
const game = useGame()

const sites = computed(() => {
  const v = planner.variant
  const route = v.need !== undefined
  const list = v.sites.map(s => ({ id: s.id, name: s.name, drops: s.drops ?? 0, steps: route ? window.GAME_RULES.distance({ q: 0, r: 0 }, s) : 0 }))
  // Away from flight tasks the hive keeps the message: tapping it brings the text back.
  list.push({ id: 'hive', name: t(route ? 'ui.hive' : 'ui.reread'), drops: 0, steps: 0 })
  return list
})
const show = computed(() => planner.active && game.scene === 'world' && !planner.S!.done)
const move = (id: string) => (id === 'hive' && planner.variant.need === undefined ? 'reread' : `site-${id}`)
const tappable = (id: string) => planner.legal.includes(move(id))
/** What the tag says about the current plan: its place in the order, chosen, or who does the job. */
function mark(id: string) {
  const S = planner.S!
  const step = planner.step
  if (S.act && (S.stage === 'running' || S.stage === 'replay' || S.stage === 'failed')) {
    const e = S.act.list.slice(0, S.act.i + 1).find(x => x.at === id || x.moves?.some(m => m.at === id))
    return e ? (e.ok ? '✓' : '✗') : ''
  }
  if (S.stage !== 'step' || step?.t !== 'build') return ''
  if (step.mode === 'who') return step.helpers!.find(h => h.id === S.assign[id])?.name ?? ''
  const i = S.plan.indexOf(id)
  if (i < 0 || step.mode === 'route') return ''
  return step.mode === 'seq' ? String(i + 1) : '✓'
}
</script>

<template>
  <div v-show="show" class="sites" data-ga-art-stage>
    <div v-for="s in sites" :key="`${planner.task.key}-${s.id}`" class="anchor" :data-site="s.id">
      <button
        class="site"
        :class="{ tappable: tappable(s.id), hive: s.id === 'hive', picked: mark(s.id) || planner.S!.job === s.id }"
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
