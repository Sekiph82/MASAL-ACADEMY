# Faktör Fabrikası (G06-01-01) — GDD (masal-fun-design)

Bağlı içerik (sabit, GDD yeniden tasarlamaz): `content/v9/math/factor-factory/SPEC.md` + `tasks.json` (17 seviye, 100 özgün görev + 15 boş MEB yuvası) + `LEVELS.md`. Kazanım MAT.6.1.1 (çarpan yönü, a–f). GPT prototipinden yalnız fikir alındı (`GPT_PROTOTYPE_AUDIT.md`). Durum: tasarım; sahip/öğretmen incelemesi ayrı kaydedilir.

## 1. Fantezi ve rol
Sen **Faktör Fabrikası'nın çırak mühendisi** olarak gelen sandık siparişlerini **tam dolu dikdörtgen paletlere** çeviriyorsun, çünkü fabrika yalnız boşluksuz, artıksız paletleri sevk edebilir. Usta Nehir yöntemini gösterir; robotlar Pırıl ve Tork çalışır ama bazen yanılır — onların arızasını sen bulursun. Her doğru palet, fabrikanın **Çarpan Duvarı**na bir çift (a × b) olarak asılır: duvar senin keşif defterindir.

## 2. Çekirdek döngü (≈30 sn)
gözle (sipariş: N sandık, istasyon makinesi) → karar (kaç satır? hangi kutu boyu? hangi raf?) → eylem (tuş takımı/çip/raf dokunuşu = `data-ga-action`) → görünür sonuç (pres sütunu doldurur; artan sandıklar banttan **kalan kovasına** düşer; çift duvara asılır, gökkuşağı yayı eşini bağlar) → anlamlı geri bildirim (hata kodunun nedeni, fabrikada ne olduğu, onarım seviyesi).

## 3. Orta döngü (5–15 dk)
Bir içerik seviyesi = bir vardiya: **Öğren** (model → rehberli → azalan yardım → Arıza Masası) + **Ustalık** (bağımsız + transfer). Vardiya başında "Ustalık sınaması" ile doğrudan bağımsız göreve atlanabilir (DEEP_LEARNING: ön test ile atlama); yardımsız ikisi de doğruysa seviye geçilir. Kayıt her adımda (çevrimdışı, cihazda).

## 4. Uzun döngü
Çarpan Duvarı büyür (her sayının çiftleri, gökkuşağı yayları); fabrika bölgeleri açılır (Pres Hattı → Defter Duvarı → Varsayım Panosu → Çevre Tezgâhı); vaka vardiyaları (Açılış Haftası, Büyük Fuar) ve sınav. Ödül yalnız öğrenmeyle: jeton, seri, rastgele ödül, satın alma, süre **yok**.

## 5. Etkileşim türleri (tasks.json kanonik türleri → dokunma/3D)
| İçerik türü | Dokunmatik eylem | 3D karşılık |
|---|---|---|
| `palet` | satır/sütun sayısı tuş takımı → "Presle" | sandıklar satır × sütun ızgarada belirir, artanlar kovaya düşer |
| `kalan` | kutu boyu düğmeleri (her biri bantta denenir) → kalansızları seç | bant sandıkları gruplar, kalan kovada sayılır |
| `liste` | tuş takımıyla sayı ekle/çıkar → "Deftere kaydet" | Çarpan Duvarı'nda çiviler dolar, eşler yayla bağlanır |
| `sayi`, `sayim` | tuş takımı | ilgili makine göstergesi |
| `secim`, `coklu_secim` | tabela düğmeleri | — (2D panel; okunabilirlik önce) |
| `siniflama` | her öğe için raf düğmesi | Varsayım Panosu rafları |
| `eslestirme` | sol öğe sırayla, sağ eş seçilir | — |
| `varsayim` | Her zaman / Bazen / Hiçbir zaman rafı + karşı örnek/destek sandıkları seç | kart rafa konur; seçilen siparişler yeşil/mercan yanar |
| `onerme` | çip dizgisi (ekle/sil) → "Plakaya bas" | plaka basılır |
| `cevre` | çift düğmesi (yalnız çarpan çiftleri) + çevre tuş takımı | depo alanı a × b, çit uzunluğu kodla |
| `plan` | aday kutu boyu çipleri (1…≤36 ve cevaplar) → teslim | uygun boylar yeşil |
| `tanilama` | Pırıl / Tork kartı | iki robotun defteri; hatalı olan mercan yanar |
| `siralama` | öğelere sırayla dokun | — |
| `yazma` | metin alanı (yalnız cihazda) → kaydet | — |
Etkileşim alanı en az üç tür ister (GAME_QUALITY): palet presi, kalan bandı, çarpan defteri, varsayım rafları, önerme çipleri, çevre tezgâhı.

## 6. Aşama eşlemesi (içerik → GAME_CONTRACT §4)
| İçerik | Oyun seviyesi | PHASES | hintLevel | Açık araç |
|---|---|---|---|---|
| model, guided | L·a "Öğren" | `guided` (Ln-a) | ≤3 | hepsi, çalışılmış adım |
| guided_faded, diagnostic | L·a "Öğren" | aynı seviye | ≤3 (istenirse) | hepsi |
| independent, transfer | L·b "Ustalık" | `independent` / L9b,L13b dahil | 0 | çözüm gösterilmez |
| case (L5, L14) | vaka | `advanced` | 0 | — |
| repair (L15) | onarım | `partial` | ≤3 (istenirse) | — |
| exam (L16) | sınav | `exam` | 0 | yalnız sade sayfa |
| meb_slot (L17) | gösterilmez | — | — | — |
L1 içerik seviyesinin model görevi oyunun ilk görevidir (`discover` yerine model: ilk 60 sn'de pres oynanır).

## 7. Hata → dünya geri bildirimi (hepsi onarım seviyesine bağlı; cezasız)
| Kod | Dünyada | Neden açıklaması | Onarım |
|---|---|---|---|
| E_ROW_COL | palet 90° döner, aynı çiviye oturur | çevirmek çarpanı değiştirmez | L1 Öğren |
| E_REMAINDER | artan sandıklar kovaya düşer, kova sayısı görünür | kalan varsa çarpan değil | L2 |
| E_FACTOR_MULTIPLE | sayı köprünün "kat" kıyısına kayar | çarpan sayıdan büyük olamaz | L2 |
| E_NOT_FACTOR | çivi kırmızı yanar, sandık sığmaz | kalan bırakan sayı | L2 |
| E_MISSING_PAIR / E_STOP_EARLY / E_ONE_SELF / E_DOUBLE_ROOT | duvarda boş çivi/yarım yay/çift çivi | sistematik arama ve durma kuralı | L3 |
| E_INVERSE | ters sipariş makinesi yanlış dişliyi döndürür | eksik çarpan bölmeyle bulunur | L4 |
| E_ONE_EXAMPLE / E_SOMETIMES / E_BIGGER_MORE | kart rafından kayar, karşı örnek sandığı yanar | birkaç örnek kanıt değildir | L6 |
| E_COUNTEREX | seçilen sandık kartın koşulunun dışında | karşı örnek koşulu sağlayıp sonucu bozar | L7 |
| E_PROPOSITION / E_SYMBOL | plaka basılmaz, eksik/yanlış çip parlar | önerme doğrulanabilir ve koşullu olmalı | L8 |
| E_PERIMETER | çit makarası fazla açılır | alan aynı, çevre farklı | L10 |
| E_CONSTRAINT | siparişin koşul etiketi kırmızı | koşul atlanmaz | L11 |
| E_ODD_COUNT | tek raf iki kez sayılır | a × a çifti bir kez | L12 |
| E_METHOD_SCOPE | yöntem kartı uymayan kilide oturmaz | yöntemin dayandığı özellik | L13 |
Yanlış seçenek tekrar seçilemez (düğme kapanır); görev "yardımsız doğru" sayılmaz; seviye sonunda bağımsız görevde hata varsa onarım seviyesine git düğmesi.

## 8. Sürpriz/keşif anları
- 24'ün paletleri duvarda "gökkuşağı" oluşturur; 36'da ortadaki 6 × 6 **tek kalan raf** olarak parlar (L12'ye köprü).
- 1 × N paleti fabrika boyunca uzanan tek sıra olur (komik ama doğru); çevre tezgâhında aynı alanın en uzun çiti.
- Robot Tork aceleci, Pırıl titiz; ama ikisi de bazen haklı (hatalı robot sabit değil).

## 9. Juice
Doğru presleme: sandıklar sırayla iner (tween), duvara çift asılır, kısa kehribar parıltı + "tık-tık-çan". Kalan: sandık banttan kovaya kayar + alçak "tok". Plaka basma: pres sesi. Reduced-motion: anında yerleşim, parıltı yok. Ses: WebAudio sentez (dosya yok, lisans yok) ve `#mute`.

## 10. Ses ve sanat ihtiyacı
ART_BRIEF: arka duvar, zemin ve sandık dokusu, üç karakter kartı, kapak (codex-imagegen). Sandık, palet, pres, bant, kova, duvar, çivi, yay, çit **kodla** low-poly (Three.js r187). Ses kapatma zorunlu; altyazı = geri bildirim satırı (`role=status`).

## 11. Transfer ve sınav
Transfer görevleri fabrika dışı bağlam (koro, fidan, albüm, karo, okul bahçesi…): 3D sahne yerine sade bağlam kartı; araçlar aynı (tuş takımı/çip). Sınav (L16) **düz sayfa**: 3D gizli, dekor yok, ipucu yok.

## 12. Yasaklar
Süre baskısı, kayıp durumu (`ux.loss: none`), jeton/seri, açık sohbet, satın alma, reklam, kişisel veri; yazma ürünleri yalnız cihazda (snapshot), köprü `attempt.response` alanına yazı gönderilmez. Ağ isteği yok (Three.js paket içinde).
