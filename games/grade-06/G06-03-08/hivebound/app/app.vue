<script setup lang="ts">
const hostReady = useState<boolean>('masal-host-ready', () => false)
</script>

<template>
  <NuxtPage v-if="hostReady" />
  <main v-else class="masal-loading" role="status" aria-live="polite">Oyun kaydı hazırlanıyor…</main>
</template>
