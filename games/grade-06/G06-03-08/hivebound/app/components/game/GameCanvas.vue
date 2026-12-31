<script setup lang="ts">
import { ACESFilmicToneMapping, PCFShadowMap } from 'three'

// A device that draws without a graphics chip gets a lighter picture (no shadows, fewer
// pixels), so taps still answer. The tablet's GPU keeps the full picture.
function softwareGl() {
  const gl = document.createElement('canvas').getContext('webgl2')
  const info = gl?.getExtension('WEBGL_debug_renderer_info')
  const name = info ? String(gl!.getParameter(info.UNMASKED_RENDERER_WEBGL)) : ''
  gl?.getExtension('WEBGL_lose_context')?.loseContext()
  return /swiftshader|llvmpipe|software/i.test(name)
}
const light = softwareGl()

// Without a graphics chip each frame is drawn by the processor; drawing without a pause left
// no time for taps. There the picture is redrawn a few times a second instead.
let timer: ReturnType<typeof setInterval> | undefined
function ready(context: { renderer: { advance: () => void } }) {
  if (light) timer = setInterval(() => context.renderer.advance(), 200)
}
onBeforeUnmount(() => clearInterval(timer))
</script>

<template>
  <div class="canvas-wrap" aria-hidden="true">
    <TresCanvas
      alpha
      :render-mode="light ? 'manual' : 'always'"
      @ready="ready"
      :clear-alpha="0"
      :shadows="!light"
      :shadow-map-type="PCFShadowMap"
      :tone-mapping="ACESFilmicToneMapping"
      :tone-mapping-exposure="1.05"
      :dpr="light ? 0.35 : [1, 2]"
      power-preference="high-performance"
      :antialias="!light"
    >
      <GameScene />
    </TresCanvas>
  </div>
</template>

<style scoped>
.canvas-wrap {
  position: fixed;
  inset: 0;
}
</style>
