import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// Android tablet Chrome için kurulabilir, çevrimdışı çalışan PWA. Ücretli servis yok.
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'auto',
      includeAssets: ['icons/*.svg', 'brand/*.webp'],
      manifest: {
        name: 'ERA Academy',
        short_name: 'ERA Academy',
        description: '6. sınıf için oyunla öğren, sına, eksiğini tamamla.',
        lang: 'tr',
        dir: 'ltr',
        start_url: 'giris/index.html',
        scope: '.',
        display: 'standalone',
        orientation: 'landscape',
        background_color: '#0f1830',
        theme_color: '#0f1830',
        icons: [
          { src: 'icons/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
          { src: 'icons/icon-maskable.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Oyun paketleri dahil tüm yerel dosyalar önbelleğe alınır; üçüncü taraf istek yok.
        globPatterns: ['**/*.{js,css,html,svg,png,webp,json,ogg,mp3,woff2}'],
        // Oyun listesi ve giriş sayfaları önce ağdan gelir, internet yoksa saklanan kopya açılır; yoksa öğrenci eski listeyi görüyordu.
        globIgnores: ['catalog.json', 'giris/**/*.{html,js,css,json}'],
        runtimeCaching: [{ urlPattern: /\/(catalog\.json|giris\/[^?]*\.(html|js|css|json)|giris\/)(\?.*)?$/, handler: 'NetworkFirst', options: { cacheName: 'era-guncel', networkTimeoutSeconds: 5, matchOptions: { ignoreSearch: true } } }],
        maximumFileSizeToCacheInBytes: 8 * 1024 * 1024,
        navigateFallbackDenylist: [/^\/games\//, /^\/giris(\/|$)/],
        // ?oyun=… gibi parametreli giriş sayfaları önbellekte kendi dosyasıyla eşleşsin; yoksa index.html'e düşüp oyunu yeniden açıyordu (Geri döngüsü).
        ignoreURLParametersMatching: [/.*/],
      },
    }),
  ],
  build: { target: 'es2022', sourcemap: true },
  server: { port: 5173 },
});
