<script setup lang="ts">
import { t } from '~/utils/t'
import { usePlanner } from '~/stores/planner'
import { useGame } from '~/stores/game'

/* Name tags over the task's flowers and the hive; GameScene keeps each over its tile. */
const planner = usePlanner()
const game = useGame()

const sites = computed(() => [
  ...planner.variant.flowers.map(f => ({ id: f.id, name: t(`name.${f.id}`), drops: f.drops, steps: window.GAME_RULES.distance({ q: 0, r: 0 }, f) })),
  { id: 'hive', name: t('ui.hive'), drops: 0, steps: 0 },
])
const show = computed(() => planner.active && game.scene === 'world')
</script>

<template>
  <div v-show="show" class="sites">
    <div v-for="s in sites" :key="s.id" class="anchor" :data-site="s.id">
      <button class="site" :class="{ tappable: planner.phase === 'plan', hive: s.id === 'hive' }" :aria-disabled="planner.phase !== 'plan'" @click="planner.addStop(s.id)">
        <strong>{{ s.name }}</strong>
        <template v-if="s.id !== 'hive'">
          <span class="drops" :aria-label="t('ui.drops', { n: s.drops })"><i v-for="n in s.drops" :key="n" aria-hidden="true" /></span>
          <span class="far">{{ t('ui.fromhive', { n: s.steps }) }}</span>
        </template>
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
  gap: 2px;
  min-width: 96px;
  min-height: 52px;
  padding: 5px 12px 6px;
  border-radius: 16px;
  border: 2px solid rgba(240, 220, 192, 0.95);
  background: var(--panel-bg);
  box-shadow: var(--shadow);
  white-space: nowrap;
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
.site.hive {
  align-content: center;
}
.site.tappable {
  border-color: var(--honey-deep);
}
.site.tappable:active {
  background: var(--honey);
}
.drops {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 3px;
  max-width: 70px;
}
.drops i {
  width: 11px;
  height: 11px;
  border-radius: 50% 0 50% 50%;
  transform: rotate(-45deg);
  background: #f4608a;
}
.far {
  font-size: 0.78rem;
  color: var(--ink-soft);
}
@media (max-height: 650px) {
  .site {
    min-width: 84px;
    padding: 3px 8px 4px;
    font-size: 0.88rem;
  }
}
</style>
