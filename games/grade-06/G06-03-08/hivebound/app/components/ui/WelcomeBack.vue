<script setup lang="ts">
import { ALL_RESOURCES, RESOURCE_INFO } from '~/utils/resources'

/* "While you were away…": what the helpers and buildings made since the last visit. */
const { summary, dismiss } = useWelcomeBack()

const awayText = computed(() => {
  const ms = summary.value?.awayMs ?? 0
  const mins = Math.round(ms / 60000)
  if (mins < 60) return `${mins} dakika`
  const h = Math.floor(mins / 60)
  const m = mins % 60
  const hours = `${h} saat`
  return m ? `${hours} ${m} dakika` : hours
})
const gains = computed(() => ALL_RESOURCES.filter(r => summary.value?.gains[r]).map(r => ({ r, n: summary.value!.gains[r]! })))
const helpersText = computed(() => {
  const h = summary.value?.helpers ?? []
  if (!h.length) return ''
  if (h.length === 1) return `${h[0]} çalışmaya devam etti.`
  if (h.length <= 3) return `${h.slice(0, -1).join(', ')} ve ${h.at(-1)} çalışmaya devam etti.`
  return `${h.slice(0, 2).join(', ')} ve ${h.length - 2} arı daha çalışmaya devam etti.`
})
</script>

<template>
  <UiDialog :open="!!summary" title="Yeniden hoş geldin!" @close="dismiss">
    <template v-if="summary">
      <p class="lead">
        {{ awayText }} boyunca uzaktaydın. Sen yokken:
      </p>
      <ul class="gains">
        <li v-for="g in gains" :key="g.r">
          <ResourceIcon :name="g.r" />
          <strong>+{{ g.n }}</strong> {{ RESOURCE_INFO[g.r].name }}
        </li>
      </ul>
      <p v-if="helpersText" class="note">
        {{ helpersText }}
      </p>
      <p v-if="summary.capped" class="note">
        8 saat sonra herkes biraz kestirmek için durdu.
      </p>
      <button class="chip-btn primary ok" autofocus @click="dismiss">
        Harika!
      </button>
    </template>
  </UiDialog>
</template>

<style scoped>
.lead {
  margin: 0 0 10px;
}
.gains {
  list-style: none;
  margin: 0 0 10px;
  padding: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.gains li {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 999px;
  background: var(--paper-2);
  border: 2px solid var(--line);
}
.gains :deep(.res-icon) {
  width: 22px;
  height: 22px;
}
.note {
  margin: 0 0 8px;
  color: var(--ink-soft);
}
.ok {
  margin-top: 6px;
}
</style>
