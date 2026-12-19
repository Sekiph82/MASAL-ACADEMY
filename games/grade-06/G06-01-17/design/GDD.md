# Şehir Mimarı (G06-01-17) — GDD (dikey dilim, TASLAK 2026-12-19)

Durum: deneme dilimi (gerçek CC0 3D model testi). Sahip/öğretmen incelemesi yapılmadı. Seviye planı (`content/v9/...`) henüz yok;
`docs/level-plans/GAME_LEVELS.json` aday listesinden yalnız 6 görevlik özgün dilim çıkarıldı.

## 0. Kapsam doğrulaması (TYMM 2026, Ortaokul Matematik 5-8, sha256 `75f52f93…9155734`)
- **MAT.6.4.3 (G6-MAT-18), s. 96:** "Geometrik şekillerin alanları ile modellenen gerçek yaşam durumlarına yönelik problem
  çözebilme" — a) bileşenleri belirler, c) temsile dönüştürür, d) tahmin/strateji, e) uygular, f) çözümü kontrol eder ve çözüme
  ulaştırmayan stratejiyi değiştirir. **Dilimin ana çıktısı.**
- **MAT.6.4.2 (G6-MAT-17), s. 96, yalnız (a):** "Dikdörtgenin alan bağıntısını gözden geçirir." Paralelkenar/üçgen (b, c) bu dilimde YOK.
- s. 98 Temel Kabuller: dikdörtgen alan bağıntısı ön bilgi kabul edilir → L01–L02 "gözden geçirme/köprü" seviyesidir, yeni konu değildir.
- Kapsam dışı (ayrı oyunlara): MAT.6.4.1 birim dönüşümü (s. 96), çember (6.4.4–6.4.6).

## 1. Fantezi ve rol
Sen kasabanın genç **şehir mimarısın**. Belediye boş parselleri sana veriyor; her parsel 1 m × 1 m karelere bölünmüş.
Çim, beton ve bina siparişi alan kadar verilir: alanı doğru hesaplarsan parsel döşenir, üstüne bina kurulur ve kasaba büyür.

## 2. Çekirdek döngü (≈30 sn)
Parseli gör (kenar uzunlukları dünyada yazılı) → yöntem kararı (sıra döşe / parseli kes / havuzu çıkar) → **dünyada eylem**
(sıraya dokun, kesme çizgisine dokun) → sipariş defterine sayı (m²) → doğruysa o bölge çimle dolar, yanlışsa dünya hatayı
gösterir (çit dizilir, çim yola taşar, çim havuzu örter) → düzelt.

## 3. Orta / uzun döngü
6 görev, 5–8 dk. Her biten parsel arka sokağa gerçek bir Kenney evi olarak eklenir; vatandaş (KayKit Traveler) sevinir.
Ödül yalnız doğru çözümle; seri, süre, puan tablosu, satın alma yok.

## 4. Seviyeler (dilim)
| Seviye | Aşama (§4) | Birim | Görev | Yardım | Dünyadaki eylem |
|---|---|---|---|---|---|
| L01 Çim döşe | model | 1 | 8×5 park (katalog örneği) | ≤3, çalışılmış | `lay-row` ×5 sıra, sonra 40 m² sipariş |
| L02 Bahçe | guided | 1 | yeni dikdörtgen | ≤3 | sipariş (alan) |
| L03 L-parsel | guided | 2 | L biçimli parsel | ≤3 | `cut-*` kesme çizgisi seç → parça 1, parça 2, toplam |
| L04 Havuzlu park | guided | 3 | büyük dikdörtgen − havuz | ≤3 | bütün, havuz, çim siparişi |
| L05 Şantiye | independent | 4 | 1 L-parsel + 1 havuzlu park (görülmemiş) | ≤1, çözüm yok | kes + yalnız toplam / yalnız çim |
Bağımsız sınav (düz ekran) ve transfer bu dilimde yok — `blocked: seviye planı`.

## 5. Etkileşim türleri
1. **Döşeme** (L01): sıra şeridine dokun → 1 sıra çim (8 kare) iner; sayaç "5 sıra × 8 kare".
2. **Kesme** (L03, L05): parsel üzerindeki 4 kesik çizgiden birine dokun; yalnız iki dikdörtgen üreten kesim kabul edilir.
3. **Sipariş** (tüm seviyeler): sipariş defterindeki tuş takımıyla m² yaz → doğru bölge çimle dolar (cevap = dünyada döşeme).

## 6. Hata → dünya → onarım
| Kod | Dünyada | Açıklama | Onarım |
|---|---|---|---|
| E_PERIMETER | parsel kenarına çit dizilir | "Bu sayı kenar boyunca çit; çevre. Alan içini kaplayan kareler." | L01 |
| E_ADD_SIDES | tek sıra + tek sütun yanar | "En + boy yalnız bir sıra ve bir sütun. Sıra sayısı kadar sıra var." | L01 |
| E_CALC | parsel sarı yanıp söner | "Çarpımı yeniden yap: sıra × sıradaki kare." | L02 |
| E_BAD_CUT | çizgi kırmızı; parça L kalır | "Bu kesim parçayı dikdörtgen yapmıyor." | L03 |
| E_BOUNDING_BOX | çim yoldaki eksik köşeye taşar | "Eksik köşeyi de saydın; orası yol." | L03 |
| E_PIECE_ONLY | diğer parça boş kalır | "Yalnız bir parçayı sipariş ettin; iki parçayı topla." | L03 |
| E_HOLE_IGNORED | çim havuzun üstünü örter | "Havuzun üstü çim olmaz: havuz alanını çıkar." | L04 |
| E_HOLE_ADDED | çim havuz dışına taşar | "Havuzu ekledin; çıkarman gerekiyordu." | L04 |

## 7. Sürpriz / juice
Sıra inince karelerin zıplayarak yerleşmesi, doğru siparişte çimin bölgeye yayılması, yeni evin sokağa düşüp oturması,
vatandaşın "Cheer" animasyonu. `prefers-reduced-motion` → anlık yerleşim. Ses: WebAudio sentez (dosya yok), `#mute`.

## 8. Sanat
3D: Kenney City Kit Suburban + Roads (CC0) ve upstream Game-Anything'in KayKit Traveler'ı (CC0). Ölçü ızgarası (kareler,
kenar etiketleri) kodla ve bakıştan bağımsız çizilir (doğruluk öğesi); modeller yalnız dekor/ödül. Görsellerde metin yok.

## 9. Yasaklar
Süre baskısı, kayıp durumu, seçenek listesi, sohbet, satın alma, kişisel veri yok. Kayıt yalnız cihazda (köprü `save`).
