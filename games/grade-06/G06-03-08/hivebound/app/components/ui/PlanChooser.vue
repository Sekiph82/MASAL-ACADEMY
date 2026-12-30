<script setup lang="ts">
import { useQueen } from '~/stores/queen'

const queen = useQueen()
</script>

<template>
  <fieldset class="plan-chooser">
    <legend>Toplama yolunu seç</legend>
    <ol v-if="!queen.planRoute" class="worked-example" aria-label="Rota planlama örneği">
      <li><strong>İhtiyaç:</strong> 6 damla.</li>
      <li><strong>Yeterlilik:</strong> Yakın: 3 + 3 = 6; ayçiçeği: doluyken en çok 8. İkisi de yeterli.</li>
      <li><strong>Karar:</strong> Haritada uçuş yollarını karşılaştır; yeterli planların kısasını seç.</li>
    </ol>
    <div class="choices">
      <button
        type="button"
        :aria-pressed="queen.planRoute === 'near'"
        :class="{ chosen: queen.planRoute === 'near' }"
        @click="queen.choosePlanRoute('near')"
      >
        <strong>Kısa uçuş</strong>
        <span>İki ayrı yakın çiçeklik</span>
      </button>
      <button
        type="button"
        :aria-pressed="queen.planRoute === 'sunflower'"
        :class="{ chosen: queen.planRoute === 'sunflower' }"
        @click="queen.choosePlanRoute('sunflower')"
      >
        <strong>Ayçiçeğine uç</strong>
        <span>Tek uzak, bol nektarlı çiçeklik</span>
      </button>
    </div>
    <p v-if="queen.planRoute" class="choice-note" aria-live="polite">
      {{ queen.planRoute === 'near'
        ? 'Kısa yolu planladın. Bu seçimden sonra topladığın farklı yakın çiçeklikler sayılır.'
        : 'Ayçiçeği yolunu planladın. Bu seçimden sonra topladığın ayçiçeği nektarı sayılır.' }}
      Planını değiştirebilirsin; kesendeki nektar kalır, yeni yolun sayacı seçimden sonra başlar.
    </p>
  </fieldset>
</template>

<style scoped>
.plan-chooser {
  min-width: 0;
  margin: 8px 0;
  padding: 8px;
  border: 2px solid var(--line);
  border-radius: 12px;
}
legend {
  padding: 0 4px;
  font-weight: 700;
  color: var(--ink);
}
.choices {
  display: grid;
  gap: 6px;
}
.worked-example {
  display: grid;
  gap: 6px;
  margin: 0 0 8px;
  padding: 8px 10px 8px 28px;
  border-radius: 10px;
  background: var(--paper-2);
  color: var(--ink);
  line-height: 1.4;
}
.worked-example li::marker {
  color: var(--honey-deep);
  font-weight: 700;
}
.choices button {
  display: grid;
  gap: 2px;
  min-height: 48px;
  padding: 6px 8px;
  border: 2px solid var(--line);
  border-radius: 10px;
  background: var(--paper);
  text-align: left;
}
.choices button.chosen {
  border-color: var(--honey-deep);
  background: var(--paper-2);
  box-shadow: inset 4px 0 var(--honey);
}
.choices button:focus-visible {
  outline: 3px solid var(--honey-deep);
  outline-offset: 2px;
}
.choices span,
.choice-note {
  color: var(--ink-soft);
  line-height: 1.35;
}
.choice-note {
  margin: 6px 0 0;
}
</style>
