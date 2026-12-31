# Teknik mimari (öneri, pilotla doğrulanacak)
React/TypeScript PWA, Phaser veya uygun Canvas/SVG; Game-Anything upstream adaptörü. IndexedDB, service worker, isteğe bağlı oyun paketi indirme. Cloudflare Pages/Workers/D1 ücretsiz kota içinde ve onay sonrası; yerel kullanım bulutsuz çalışır. Vitest/Playwright yerel. Cihaz TTS desteği test edilir, sesli özellik için metin alternatifi zorunlu.
Monorepo: apps/academy, apps/parent-dashboard, packages/game-sdk, learning-engine, assessment, ui, sync; curriculum/grade-06; games/grade-06; assets; tests; reports; vendor/game-anything.
SDK sözleşmesi: manifest, init(context), start(level), pause/resume, dispose; olaylar level_started, tutorial_completed, attempt, hint_used, level_completed. Oyun iframe veya izole modül; origin ve mesaj şeması doğrula; oyun doğrudan öğrenci kimliğine erişmez. Sürüm uyumu ve migration testleri.
Veri: Subject, Outcome, Source, Game, Level, Question, Attempt, Mastery, Recommendation, ReviewSchedule. UUID/takma kimlik, şema sürümü, zaman damgası. Offline outbox idempotent sync; tekrar gönderim çift kayıt yaratmaz. Çakışmada deneme olayları korunur, türetilmiş ustalık yeniden hesaplanır.
Güvenlik: ebeveyn/öğrenci rolleri, sunucu tarafı yetki, erişim kontrolü, rate limit, TLS, veri dışa aktarım/silme, log redaksiyonu. Yerel PIN tek başına sunucu güvenliği değildir. Mikrofon isteğe bağlı, ses saklama yok varsayılan. Kişisel bilgi public repoya yok. Çevrimdışı Android depolama tahliyesi için uyarı ve yeniden indirme.


## Bağlayıcı güncelleme v3
Android tablet-only ve Game-Anything maksimum yeniden kullanım P0 gereksinimleridir. `docs/TABLET_FIRST.md` ve `docs/GAME_ANYTHING.md` dosyalarını oku ve uygula. Önceki motor/ekran önerileri bu standartlara tabidir. Her oyun Android tablet dokunmatik kabulü ve upstream yeniden kullanım kanıtı içermeli; öğreticilik ve MEB değerlendirme kuralları aynen korunur.

## Android kapsam kararı (P0)
Öğrenci oyunları yalnızca Android tablet için geliştirilir ve kabul edilir. Windows yalnızca geliştirme ortamıdır; ebeveyn paneli tarayıcıdan erişilebilir. Android Chrome üzerinden kurulabilir PWA önceliklidir; APK/Capacitor yalnızca ihtiyaç doğrulanırsa ve onay alınırsa değerlendirilir. Google Play zorunlu değildir. Diğer platformlar için ayrı build, adaptör veya test görevi oluşturma. Game-Anything bileşenlerini gerçek upstream incelemesiyle mümkün olan en geniş ölçüde yeniden kullan; pedagojik ve lisans koşulları korunur.

## Zorunlu hedef cihaz profili
Samsung Galaxy Tab S9+ (SM-X810): `docs/DEVICE_PROFILE.md` bağlayıcıdır. Mevcut Android sürümü ve gerçek cihaz performansı doğrulanmadan cihaz kabulü tamamlanmış sayılmaz.

## v5 — Premium oyun kalitesi (P0)
`docs/GAME_QUALITY.md` ve `docs/GAME_CONTENT_PLAN.md` bağlayıcıdır. Her oyun öğretici, eğlenceli, anlamlı etkileşimli ve görsel/işitsel olarak tamamlanmış olmalı. G6 kapısı her oyun için zorunlu; iki pilot G6 doğrulanmadan seri yayına geçme. Game-Anything maksimum doğrulanmış yeniden kullanım, MEB test ve eksik kazanım döngüsü, Android SM-X810 hedefi korunur. Kaliteyi üretim hızına veya oyun sayısına feda etme.


## v6 — Akademik transfer zorunluluğu (P0)
`docs/ACADEMIC_TRANSFER.md`, `docs/GAME_CONTENT_PLAN.md`, `docs/game-plans/` ve pilot `docs/PIZZA_GDD.md` bağlayıcıdır. Öğrenci yalnız oyun hareketiyle değil, yöntemi açıklayarak ve yeni sınav görevinde bağımsız çözerek öğrenmeyi gösterir. Yardımlar aşamalı azalır; gerçek MEB soruları ayrı kaynak/hak doğrulamasına tabidir. 150 aday kesin müfredat değildir. Her oyunda özgün oyun döngüsü, kritik işlem adımları, yeni bağlam transferi, hata→seviye eşlemesi ve ayrı bağımsız değerlendirme kanıtı zorunlu. G7 akademik transfer kapısı geçilmeden done/yayın yok. Gerçek öğrenci doğrulaması yoksa bunu raporla; ajan testini öğrenci öğrenmesi diye sunma.

## 2026-12-31 — Ortak adaptif öğrenme (sahip kararı, P0)
`docs/ADAPTIVE_LEARNING.md` bağlayıcıdır. Wildblocks MIT kaynaklı adaptif seçim yöntemlerini mevcut `packages/learning-engine` üzerinde genelleştir; ikinci öğrenme motoru kurma. Oyunların özgün mekanikleri, müfredat/RS kapsamı, G6/G7, mevcut akademik tekrar takvimi ve çocuk güvenliği korunur. 150 oyun için ortak adaptör hedefi; önce çapraz oyun pilotları, sonra aşamalı yaygınlaştırma. Claude ortak platform sorumlusudur; `tasks-claude.md` ADAPT-01…06 görevlerini ana tasks.md ile eşleştirir. Henüz kod veya test tamamlanmış değildir.
