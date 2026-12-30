// https://nuxt.com/docs/api/configuration/nuxt-config
const runtimeProcess = (globalThis as typeof globalThis & {
  process?: { env?: Record<string, string | undefined> }
}).process
const appBaseURL = runtimeProcess?.env?.NUXT_APP_BASE_URL || '/'
const outputDir = runtimeProcess?.env?.MASAL_OUTPUT_DIR || '.output'

export default defineNuxtConfig({
  compatibilityDate: '2026-09-01',
  devtools: { enabled: false },
  modules: ['@tresjs/nuxt', '@pinia/nuxt'],
  css: ['~/assets/css/main.css'],
  // Components are named by file name only (ui/Minimap.vue → <Minimap>).
  components: [{ path: '~/components', pathPrefix: false }],
  app: {
    baseURL: appBaseURL,
    head: {
      title: 'Görev Planlayıcısı · Amaç Rotası',
      htmlAttrs: { lang: 'tr', 'data-masal-game': 'G06-03-08', 'data-ga-flow': 'off' },
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover, user-scalable=no' },
        { name: 'description', content: 'Arı dünyasında hedefi plana dönüştür; yaptığın eylemin sonucunu gözlemle.' },
        // Warm honey (--honey), matching the manifest so the installed app's title bar agrees.
        { name: 'theme-color', content: '#ffb627' },
        { name: 'apple-mobile-web-app-title', content: 'Görev Planlayıcısı' },
        // Link previews when the game is shared.
        { property: 'og:type', content: 'website' },
        { property: 'og:title', content: 'Hivebound' },
        { property: 'og:description', content: 'A cozy bee exploration game. Hop hex to hex, befriend wild bees, grow your hive, and fill your journal.' },
        { property: 'og:url', content: 'https://hivebound.zernonia.workers.dev/' },
        { property: 'og:image', content: 'https://hivebound.zernonia.workers.dev/icons/icon-512.png' },
        { name: 'twitter:card', content: 'summary' },
      ],
      link: [
        // Installable + offline: manifest here, service worker from plugins/sw.client.ts.
        { rel: 'manifest', href: `${appBaseURL}manifest.webmanifest` },
        { rel: 'icon', type: 'image/svg+xml', href: `${appBaseURL}icon.svg` },
        { rel: 'apple-touch-icon', href: `${appBaseURL}icons/apple-touch-icon.png` },
      ],
      // main.js and rules.js must run before the app's module scripts, so they are not deferred.
      script: [
        { src: `${appBaseURL}main.js` },
        { src: `${appBaseURL}rules.js` },
        { src: `${appBaseURL}masal-bridge.js`, defer: true },
      ],
    },
  },
  // The game itself is client-only (WebGL). Marketing / Beedex pages can be SSR'd later.
  routeRules: {
    '/': { ssr: false },
  },
  // Always emit a plain static site, even inside Cloudflare's CI (which would otherwise
  // auto-select the cloudflare-module preset and override wrangler.jsonc).
  nitro: { preset: 'static', output: { dir: outputDir } },
  tres: { devtools: true },
  typescript: { strict: true },
})
