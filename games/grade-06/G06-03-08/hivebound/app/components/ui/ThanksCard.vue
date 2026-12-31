<script setup lang="ts">
import { useColony } from '~/stores/colony'
import { useGame } from '~/stores/game'
import { useQueen } from '~/stores/queen'
import { KEEPSAKE_LIST } from '~/utils/keepsakes'
import { POIS } from '~/utils/world'

/*
 * "Thank you for playing": shown once, when the last story request is handed in. A few
 * numbers from the journey, a note from the maker, and the little wishes carry on after.
 */
const queen = useQueen()
const game = useGame()
const colony = useColony()

const stats = computed(() => [
  { n: game.day, label: 'gün' },
  { n: game.steps, label: 'uçulan taş' },
  { n: colony.bees.length, label: 'arı dost' },
  { n: `${game.visitedPois.length}/${POIS.length}`, label: 'bölge' },
  { n: `${game.keepsakes.length}/${KEEPSAKE_LIST.length}`, label: 'hatıra' },
  { n: queen.hiveLevel, label: 'kovan seviyesi' },
])

function close() {
  queen.showThanks = false
}
</script>

<template>
  <UiDialog :open="queen.showThanks" title="Birlikte uçtuğumuz için teşekkürler!" @close="close">
    <div class="thanks">
      <img class="art" :src="'icon.svg'" alt="" width="140" height="140">
      <p class="queen">
        “Yüz yaz boyunca hiçbir arı senin kadar uzağa uçmadı. Koca bir çayırı yuvamıza taşıdın. Kovanımız bunu uzun uzun vızıldayarak anlatacak.”
        <span class="who">Kraliçe Arı</span>
      </p>
      <ul class="stats" aria-label="Uçuş yolculuğun">
        <li v-for="s in stats" :key="s.label">
          <strong>{{ s.n }}</strong>
          <span>{{ s.label }}</span>
        </li>
      </ul>
      <p class="note">
        Şimdilik hikâyemiz burada dinleniyor. Kovanımızı keşfettiğin için teşekkürler; daha keşfedilecek pek çok şey var.
      </p>
      <p class="note soft">
        Kovan yaşamaya devam ediyor: Kraliçe Arı’nın yeni dilekleri, yardımcı arıların işleri, keşfedilecek bölgeler ve bulunacak hatıralar seni bekliyor.
      </p>
      <button class="chip-btn primary ok" autofocus @click="close">
        Uçmaya devam et
      </button>
    </div>
  </UiDialog>
</template>

<style scoped>
.thanks {
  display: grid;
  gap: 12px;
}
.art {
  display: block;
  width: 140px;
  height: 140px;
  margin: -4px auto 0;
}
.queen {
  margin: 0;
  font-family: var(--font-hand, inherit);
  font-size: 1.1rem;
  line-height: 1.45;
  text-align: center;
}
.who {
  display: block;
  margin-top: 4px;
  font-size: 0.85rem;
  font-weight: 700;
  color: var(--honey-deep);
}
.stats {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}
.stats li {
  display: grid;
  justify-items: center;
  gap: 2px;
  padding: 8px 4px;
  border-radius: 14px;
  background: var(--paper-2);
  border: 2px solid var(--line);
}
.stats strong {
  font-size: 1.25rem;
}
.stats span {
  font-size: 0.8rem;
  color: var(--ink-soft);
}
.note {
  margin: 0;
  line-height: 1.5;
}
.note.soft {
  color: var(--ink-soft);
  font-size: 0.92rem;
}
.ok {
  justify-self: center;
  min-width: 160px;
}
</style>
