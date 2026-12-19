---
name: masal-playtest
description: MASAL Academy oyununu tablet görünümlerinde otomatik oynar ve ölçer - her seviyeyi structureWitness/cevap anahtarıyla bitirir, yanlış yolları dener, 3D dokunma hedeflerini, FPS'yi, yükleme süresini, çevrimdışı devamı ve WebGL yedeğini kontrol eder, ekran görüntüsü ve kısa video kanıtı üretir. Oyun kurulduktan veya değiştirildikten sonra kullan.
---

# masal-playtest (TASLAK v0.2 — ScrubBots v0.1'den, MASAL oturumunda gözden geçirildi 2026-12-19)

Bağlayıcı: `GAME_CONTRACT.md` §5–8, `docs/TABLET_FIRST.md`, `docs/DEVICE_PROFILE.md`, `docs/QA.md`.
Araçlar: `playwright.config.ts` (tablet profilleri, `sm-x810-chrome-ui` 1280×560 dahil), `scripts/verify-games.mjs`, `window.__GA__` (iframe içinde).

## Koşular
1. **Sözleşme:** `npx vitest run` ve `node scripts/verify-games.mjs <ID>`.
2. **Altın yol:** her seviye `__GA__.structureWitness()` rotası DOM eylemleriyle oynanır → tüm seviyeler biter; köprü olayları (`ready`, `level_started`, `attempt`, `level_completed`, `save`) şema ve sayı tutarlı.
3. **Hata yolları:** her `E_…` en az bir kez → doğru açıklama + `errorToLevel`.
4. **Rastgele oyuncu:** tohumlu rastgele dokunuş → ustalık verilmemeli.
5. **3D dokunma:** her eylemin 3D vekili → DOM eylemiyle aynı sonuç; vekiller ≥48 CSS px, örtüşmez; iki yön, 768–1280 px.
6. **Yedek:** WebGL kapalı / bağlam kaybı → `fallback2d` ile oyun biter.
7. **Çevrimdışı + kayıt:** ağ kesik açılış; `pause` → `save` → yeniden aç → `restore`.
8. **Görsel denetim:** her bölge ve adım türü için ekran görüntüsü + yakınlaştırma; koddan çizilen öğe gömülü görsel öğeyi ikilemiyor, etiketler panel/ok altında kalmıyor, kamera ekibi kesmiyor (Kuvvet Arenası dersleri).
9. **Performans (gösterge):** başsız Chromium kare süresi, draw call, üçgen, doku belleği, paket boyutu, ilk etkileşim → masal-3d-kit bütçesi. **FPS kabulü değildir.**
10. **Gerçek cihaz (SM-X810):** sahip izniyle; yoksa `blocked`, diğerleri sürer.

## Kanıt
- `reports/evidence/shots/<ID>/`: ekran görüntüleri, temas sayfası, 30–60 sn altın yol videosu.
- `reports/evidence/<ID>.md`: komutlar, gerçek çıktı, bütçe tablosu, açık sorunlar.
- Başarısız koşu → masal-game-builder; test atlanmaz, gevşetilmez.

## Yapmaz
Emülasyonu cihaz kabulü, ajan oyununu öğrenci öğrenmesi diye sunmaz. Canlı sitede şifre/PIN girmez. Yalnız kendi başlattığı süreçleri durdurur.
