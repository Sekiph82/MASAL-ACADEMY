/*
 * Hivebound service worker: lets the game install to a home screen and open offline.
 *
 * - App shell ('/', manifest, icons) is precached on install.
 * - The build step injects the exact hashed Nuxt assets so the first offline launch works even
 *   though the worker registers after the initial page load. They're cache-first after install.
 * - Pages are network-first, so a new deploy shows up right away; offline falls back to the
 *   cached '/'.
 * Only same-origin GETs are ever cached. Bump VERSION to drop every old cache on activate.
 */
const VERSION = 'v4'
const CACHE = `hivebound-${VERSION}`
// Replaced for production builds by scripts/inject-sw-assets.mjs.
const APP_BASE = "/games/G06-03-08/game/"
// Filled into the production copy by scripts/inject-sw-assets.mjs after Nuxt emits its hashed
// chunks. The source copy stays valid for local development and is never registered there.
const BUILD_ASSETS = ["/games/G06-03-08/game/_nuxt/B12SaFEB.js","/games/G06-03-08/game/_nuxt/BDNMzG2s.js","/games/G06-03-08/game/_nuxt/CizjWpx5.js","/games/G06-03-08/game/_nuxt/D0R-8BA2.js","/games/G06-03-08/game/_nuxt/D1PZSU6r.js","/games/G06-03-08/game/_nuxt/DsbcQ5uf.js","/games/G06-03-08/game/_nuxt/builds/latest.json","/games/G06-03-08/game/_nuxt/builds/meta/d26375a0-14f5-4631-975f-548b17d9309d.json","/games/G06-03-08/game/_nuxt/entry.xvR0LMqm.css","/games/G06-03-08/game/_nuxt/error-404.Bb87HomL.css","/games/G06-03-08/game/_nuxt/error-500.Bwd7zAaE.css","/games/G06-03-08/game/_nuxt/jT2CaGPv.js","/games/G06-03-08/game/_nuxt/pages.CXDRr2oR.css"]
const SHELL = [
  APP_BASE,
  `${APP_BASE}manifest.webmanifest`,
  `${APP_BASE}icon.svg`,
  `${APP_BASE}icons/icon-192.png`,
  `${APP_BASE}icons/icon-512.png`,
  `${APP_BASE}icons/icon-maskable-512.png`,
  `${APP_BASE}icons/apple-touch-icon.png`,
]

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      // Skip the HTTP cache so the shell matches the build this worker came with.
      .then(cache => cache.addAll([...SHELL, ...BUILD_ASSETS].map(url => new Request(url, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('hivebound-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

/** Browsers refuse redirected responses for navigations, so store a clean copy. */
async function clean(res) {
  if (!res.redirected) return res
  return new Response(await res.blob(), { status: res.status, statusText: res.statusText, headers: res.headers })
}

async function cacheFirst(req) {
  const hit = await caches.match(req)
  if (hit) return hit
  const res = await fetch(req)
  if (res.ok) {
    const cache = await caches.open(CACHE)
    cache.put(req, res.clone())
  }
  return res
}

async function networkFirst(req, fallbackUrl, storeAs) {
  try {
    const res = await fetch(req)
    if (res.ok && res.type === 'basic') {
      const cache = await caches.open(CACHE)
      cache.put(storeAs || req, (await clean(res.clone())))
    }
    return res
  }
  catch (err) {
    const hit = (await caches.match(storeAs || req)) || (fallbackUrl && (await caches.match(fallbackUrl)))
    if (hit) return hit
    throw err
  }
}

self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  // Fonts and anything else off-site go straight to the network, untouched.
  if (url.origin !== self.location.origin) return

  const isPage = req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html')
  if (isPage) {
    // The game is one page: keep the latest copy of its base path as offline fallback.
    const storeAs = url.pathname === APP_BASE.slice(0, -1) || url.pathname === APP_BASE ? APP_BASE : undefined
    event.respondWith(networkFirst(req, APP_BASE, storeAs))
    return
  }
  const nuxtBase = `${APP_BASE}_nuxt/`
  // Nuxt's build manifest is how it notices a new deploy: never pin it.
  if (url.pathname.startsWith(`${nuxtBase}builds/`)) {
    event.respondWith(networkFirst(req))
    return
  }
  if (url.pathname.startsWith(nuxtBase)) {
    event.respondWith(cacheFirst(req))
    return
  }
  // Everything else (icons, manifest…): fresh when online, cached copy when not.
  event.respondWith(networkFirst(req))
})
