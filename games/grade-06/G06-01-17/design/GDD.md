# Şehir Mimarı (G06-01-17) — GDD (dikey dilim, TASLAK 2026-12-19)

Durum: deneme dilimi (gerçek CC0 3D model testi). Sahip/öğretmen incelemesi yapılmadı. **2026-12-19 güncelleme:** tam seviye planı
`content/v9/math/city-architect/` (SPEC.md, LEVEL_LISTESI.md; 20 seviye, 117 özgün + 15 MEB yuvası) yazıldı ve dünyayı genişletti —
bkz. §10. §0–§9 dilimi anlatır; kapsam kararı §10'da güncellenmiştir (6.4.1 ve 6.4.2 b–c artık bu oyunda). Kod bu görevde değişmedi.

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
6 görev, 5–8 dk. Her biten parsel arka sokağa gerçek bir Kenney evi olarak eklenir; kız mimar ve işçi (Kenney Mini Characters) sevinir.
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
3D: Kenney City Kit Suburban + Roads (CC0) ve Kenney Mini Characters 2.0 (CC0). Ölçü ızgarası (kareler,
kenar etiketleri) kodla ve bakıştan bağımsız çizilir (doğruluk öğesi); modeller yalnız dekor/ödül. Görsellerde metin yok.

## 9. Yasaklar
Süre baskısı, kayıp durumu, seçenek listesi, sohbet, satın alma, kişisel veri yok. Kayıt yalnız cihazda (köprü `save`).

## 10. Tam plan uzantısı (2026-12-19, sahip onayı bekliyor — `content/v9/math/city-architect/SPEC.md`)
**Kapsam (yeniden doğrulandı, s. 95–100):** MAT.6.4.1 a–c (alan birimleri; dönüşüm yalnız m²–km² ve m²–dm²–cm²–mm², s. 99),
MAT.6.4.2 a–c (dikdörtgen → paralelkenar → üçgen bağıntısı), MAT.6.4.3 a–h (10 bileşen; dilim yalnız a, c, d, e, f kullanıyordu).
Çevre, çember, dam²/hm²/ha, uzunluk dönüşümü, şekil sınıflama, açı, para kapsam dışı (SPEC §3 çakışma tablosu).

**Dünya:** kasaba üç mahalleye büyür — Çınar (L1–L6: dikdörtgen, ters parsel, L/U, havuz), Rıhtım (L7–L12: birim karoları,
birim merdiveni, eğik parsel, üçgen parsel, paralel yollar), Meydan (L13–L19: iki yol, kaplama siparişi, yöntem atlası,
genelleme kulesi, festival, onarım, sınav). Her vaka (L6, L12, L17) mahallenin "açılış günü"dür; biten mahalle haritada ışıklanır.

**Karakterler:** Baş Mimar **Ayla** (model aşamasında gösterir), ekip **Sarı Kask** ve **Mavi Kask** (tanılama aşamasında iki fiş;
biri hatalı, öğrenci denetler). Kişisel veri yok; adlar kurgusal.

**Yeni etkileşimler (her biri dünyada eylem):** `karo` (1 birimlik çerçeveye küçük birim karoları dizmek), `donusum` (Birim
Merdiveni'nde kartı basamak basamak taşımak), `kaydir` (Kaydırma Kızağı: paralelkenarın ucunu kesip karşıya kaydırmak),
`ikiz` (İkiz Üçgen Vinci: üçgenin kopyasını çevirip paralelkenar kurmak), `stake` (yükseklik kazığı — tabana dik/eğik),
`crate` (Kaplama Deposu: kutu/rulo sayısı, yukarı yuvarlama), `genelleme` (Genelleme Kulesi lambaları: her zaman/bazen/hiçbir zaman,
karşı örnek seçimi), `tanilama` (Denetim Masası), `siniflama` (Yöntem Atlası sayfaları), `yazma` (Mimar Defteri, yalnız cihazda).
Transfer görevleri **Proje Masası** maketinde (sınıf, tarla, sera, müze, stadyum…); L19 sınavı sade ekran, oyun dekoru yok.

**Yeni hata → dünya:** E_UNIT_LENGTH (karolar yalnız bir sırayı doldurur), E_UNIT_DIRECTION/E_UNIT_MIX (kart yanlış basamakta
kırmızı / terasa birkaç karo yığılır), E_SLANT_SIDE (kazık eğik kenara yaslanır, dikdörtgen parselden taşar), E_NO_HALF (ikiz
üçgenin hayaleti de yeşerir), E_HEIGHT_PAIR (kazık karşı yolu aşar), E_ROUND_DOWN (son köşe çıplak kalır), E_ONE_WAY (iki sayaç
farklı durur), E_STRATEGY_SCOPE (atlas sayfası parselden taşar), E_ONE_EXAMPLE (kule lambası söner), E_INVERSE, E_EXTRA_DATA,
E_UNIT_NAME, E_OVERLAP, E_ESTIMATE. Tam tablo ve onarım seviyeleri: SPEC §5. Pilotun 8 kodu korunur (onarım: L1, L4, L5).

**Pilot dilim eşlemesi:** dilim L01 → plan 001 (aynı 8×5); L02 → 002 (9×6); L03 L-parsel → L4 (019); L04 havuzlu park → L5 (025,
12×9 havuz 4×3 korunur); L05 şantiye → L6 VAKA 1 (sabit ölçüler + gerekçe adımı).

## Tur 5 eki (2026-12-24)

- **İşlemi kurma (`islem`):** gerekçe kartlarının çoğu yerine öğrenci parselin ölçülerine dokunup işlemi kurar (8 × 5, 63 ÷ 9, 8 × 3 ÷ 2).
  Eşdeğer sıra ve tekrarlı toplama kabul edilir; rastlantıyla tutan işlem (2 + 2) kabul edilmez.
- **Elle ölçme:** tahmin bayrağı, kesim şeridi, yükseklik ipi, eksik kenar, iki kenarı uzatma (`uzat`) ve ikiz üçgeni çevirme sürüklenir;
  her tutamağın yanında ok düğmeleri vardır (sürükleyemeyen öğrenci için).
- **Kasaba:** seviye bitince öğrenci üç binadan birini seçip arsaya koyar; bahçe, ölçtüğü parselin biçimindedir. "Harita" ile her an görülür.
- **Ses:** iki kanallı müzik (bas + ezgi), efekt ve müzik ayrı ayarlanır.
- **Süsleme (isteğe bağlı):** parsel açılınca öğrenci beş süsten birini seçip parseldeki noktalara koyar; aynı süs kasabadaki bahçede de durur.
  Puan, süre ve zorunluluk yok; doğrudan devam edilebilir.
- **Büyüyen kasaba:** 6×6 arsa, orta cadde; Rıhtım vakası bitince deniz ve iskele, Meydan vakası bitince havuzlu meydan açılır.
- **Daha az kart:** 36 görevde gerekçe kartının yerini işlem kurma, birim basamağı ya da ara sayı adımı aldı. Sınav dışında kalan 8 gerekçe kartı
  kavram genellemesi sorar (062, 073, 090, 091, 093, 094, 098, 105); bunlar işlemle ölçülemez.
- **Aranan kenar gizli kalır:** kenar sürükleme adımı bitene kadar parselde "? m" yazar.
- **Alet kemeri:** işlem işaretleri ve süsler defterde değil, sahnede parselin önünde durur; defterde yalnız kurulan işlem, silme ve onay kalır.
