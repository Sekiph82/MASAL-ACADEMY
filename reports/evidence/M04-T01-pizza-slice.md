# M04-T01 Pizza İmparatorluğu — dikey dilim (birim 1–4, L01–L16)

Tarih: 2026-12-14. Ortam: Windows 11 geliştirme makinesi, Chromium headless shell v1255 (Playwright 1.65.1), Node yerel.
**Gerçek SM-X810 cihaz testi ve gerçek öğrenci testi YAPILMADI.** Aşağıdaki her şey otomatik/ajan testidir; öğrenci öğrenmesi kanıtı değildir.

## Kapsam

- Paket: `games/grade-06/G06-01-07/` (Game-Anything `plain` motoru, `ga init` ile üretildi, upstream `6f511d4`).
- 16 seviye: 4 birim × (model 3, rehberli 3, tanısal 3, bağımsız 5 görev). Birimler: kesir kavramı (eş parça),
  denk kesir/sadeleştirme, eş paydalı toplama, farklı paydalı toplama (EKOK, genişletme, sonucu en sade yazma).
- Kalan (bu görevde YOK): birim 5–13, transfer ve sınav seviyeleri, ayrı MEB değerlendirmesi, G6 premium kalite incelemesi, G7.

## Bu oturumda düzeltilen gerçek hatalar (testlerin yakaladığı)

| Hata | Etki | Düzeltme |
|---|---|---|
| Birim 4 EKOK 18/20/24 olabiliyordu; bıçak sırasında yok | Görev çözülemezdi (oyun kilitlenir) | L ≤ 12 ve bıçakta var; 9 bıçağı eklendi; tek tarafı genişletme çiftleri (1/2+1/4) eklendi |
| L16 bağımsız: sadeleşebilen toplam E_REDUCE yanlış sayılıyordu ama sadeleştirme alanı yoktu | Öğrenci kaçınamayacağı bir hatayla cezalanırdı | Bağımsız defterde "en sade sonuç" pay/payda alanları; yanlışta E_REDUCE + açıklama |
| Manifestte L01/L03 hata kodları eksikti (E_NUM_COUNT, E_DEN_COUNT) | Hata→seviye raporu eksik kalırdı | Manifest güncellendi; rastgele oyun testi her kodu denetliyor |
| GA "restart" paketi sayfayı çökertti | Senkron tam DOM çizimi her yoklama adımında | Çizim mikro-görevde birleştirildi; karar eylemleri K1/K2 follow/violate etiketli |
| GA akış katmanı (İngilizce "Start" modalı) oyunu kilitliyordu | Dokunma çalışmıyordu; dil Türkçe değil | `data-ga-flow="off"`: başlat/duraklat MASAL kabuğunda; oyun süre baskısı içermez |

## Komutlar ve sonuçlar

| Komut | Sonuç |
|---|---|
| `npx vitest run` | 53/53 PASS (6 dosya): SDK, öğrenme motoru, depolama, deneme dönüştürücü, oyun kuralları |
| `npm run typecheck` | 0 hata |
| `npm run build` | OK; SW önbelleği oyun dosyalarını içerir (32 giriş) |
| `npx playwright test` | 56/56 PASS (8 tablet profili × 7 test; her birim/adım türünde eylem hedefleri ekranda ve örtülmemiş) |
| `node scripts/verify-games.mjs` (`ga validate`) | 7 PASS (launch, render, input, restart, readability, onboarding, world); determinism NOT_APPLICABLE (birim testiyle doğrulandı) |

Oyun birim testleri (`tests/unit/games.test.ts` ortak + `tests/unit/games/G06-01-07.test.ts`): manifest geçerliliği; ga.json tr/tablet/yatay; hata→seviye eşlemesi
manifestle aynı; i18n anahtarları ve ulaşılabilir her ipucu anahtarı (1–3) mevcut; tohum determinizmi; birim içinde tekrar eden
görev yok; birim 4 matematik doğruluğu (EKOK, genişletme, toplam ≤ 1, en sade hâl); doğru çözümle 16 seviye bitiyor, olaylar
tutarlı; doğrulama tanığı (`solve`) kazanıyor ve her adımı kurala uyuyor; yanlış rakam/bıçak/seçenek ihlal etiketli;
L14 E_DEN_SUM ve E_LCM; L16 E_SCALE_NUM; yardımlı tamamlama bağımsız sayılmıyor; rastgele oyunla ustalık yok.

Kabuk E2E (`tests/e2e/games/G06-01-07.spec.ts`): oyun iframe'de açılır; dokunmayla ilk eylem; deneme kayıtları takma UUID ile IndexedDB'ye
yazılır; oyun durumu öğrenci kimliğini içermez; görünür eylem hedefleri ≥48 CSS px; oyun içi kayıt → çevrimdışı yeniden yükleme
→ aynı tur sayısından devam.

## Bilinen sınırlar

- Ölçümler emülasyondur (Chromium, `isMobile`, DPR 2). Gerçek SM-X810 (M02-T06/M04-T04) bekliyor.
- `determinism` GA paketi `claims.agents=false` nedeniyle NOT_APPLICABLE; determinizm birim testiyle doğrulandı.
- Müfredat eşlemesi `partially_verified`: kesir kavramı/denklik 5. sınıf önkoşulu; 6. sınıf kapsamı MAT.6.1.7 ve MAT.6.1.4.
