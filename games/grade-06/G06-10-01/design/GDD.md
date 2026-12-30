# Spor Hakemi (G06-10-01) — oyun tasarımı

## 1. Fantezi ve rol
"Sen okul sahasının hakemisin. Maçın güvenli geçmesi ve düşen arkadaşının doğru yardım alması senin düdüğüne bağlı."
Oyuncular özgün karakterler (Deniz, Mert, Ece, Can, Ali, Sude), sağlık masasında tekerlekli sandalyedeki Ada, öğretmen. Gerçek kulüp, oyuncu ya da logo yok.

## 2. Üç fikir ve seçim
| Fikir | Artısı | Eksisi | Karar |
|---|---|---|---|
| A. Hakemin gözü (tam birinci kişi, Arbitro XI gibi) | Güçlü "oradayım" duygusu | Hakem karakteri görünmez; yerde eşya seçmek ve ilk yardım eylemi zor okunur; baş dönmesi | Elendi |
| B. **Canlı saha hakemi** (hakemin omzunun arkasından, saha üç boyutlu) | Yer seçmek gerçekten görüşü değiştirir; saha, düdük, işaret, yardım hep dünyadaki eylem | 3D sahne ve kurgu emeği | **Seçildi** |
| C. Maç tekrar odası (monitörden karar) | Kolay yapılır | Video izleyip şık seçmek olur; oyun değil test | Elendi |

Codex'in Basketbol Koçu (şut) ve Takım Menajeri (istatistik) ile örtüşmez: burada atış da tablo da yok.

## 3. Çekirdek döngü (30 sn)
Sahaya bak → tehlikeyi ya da ihlali gör (gerekirse yer değiştir, yeniden izle) → düdük, işaret ya da eylem → dünyada sonuç → neden açıklaması.

## 4. Bölüm 1 "Açılış maçı" (yapıldı)
| Görev | Eylem | Baskısız kanıt |
|---|---|---|
| T1 Saha turu | Altı şeyin yanına git; kenara taşı, kurula/sağlamlaştır ya da bırak; sonra başlama düdüğü | 4 tehlike + 2 güvenli şey; "hepsini kaldır" yanlış |
| T2 Yan sahadan gelen top | Klibi oynat, an an ilerlet; tehlike başladığında düdük | İlk top dışarıdan geçer (durdurma), ikincisi yola girer (durdur) |
| T3 İki pozisyon | İzleme noktası seç, düdük çal ya da çalma, işaretini göster | Biri çelme biri temiz top alma (sıra tohumla); kapalı ve uzak noktadan verilen karar sayılmaz |
| T4 Deniz düştü | Düdük → alan aç → sor → öğretmen → soğuk → sar → yükselt | Altı yanlış uygulama ve yanlış sıra ayrı açıklanır |

## 5. Etkileşim ve dokunmatik
Sahadaki yüzen düğmeler (eşya, izleme noktası), alt paneldeki büyük eylem düğmeleri, sahayı sürükleyerek bakış çevirme. Süre sayacı yok; klip istenince durur, geri sarılır, yavaşlar.

## 6. Aşama ve yardım
Bölüm 1 rehberlidir (`guided`): iki kademe ipucu. İpuçlu ya da yeniden denenen görev "kendi başına" sayılmaz. Sonraki bölümlerde yardım azalır (bkz. LEVEL_PLAN.md).

## 7. Hata → dünya
Yanlışta önce neden söylenir, sonra aynı durum yeniden kurulur: su/çanta yerinde durur, klip baştan alınır, Deniz oturmaya devam eder. Kayıp ya da ceza yok.

## 8. Ses ve sanat
Üretilmiş (codex-imagegen): okul arka planı, çim ve taş dokusu, kapak. 3D: Kenney CC0 karakter ve şehir parçaları; yelekler, kale, bank, eşyalar kodla. Ses (masal-sfx sentezi): düdük, adım, doğru, yeniden dene, bölüm sonu, avlu ortamı.

## 9. Kaynak ve doğruluk
- BES.6.5.1: güvenli ortam, risk tanıma ve önlem (2025 programı s.54-55: zemin, ekipman kontrolü; kurallara uyma).
- BES.6.1.3: temel ilk yardım (s.36-38: burkulmada hareket ettirmeme, soğuk uygulama, sarma, yükseltme; kanamada temizleme, baskı, bandaj).
- MEB İlk Yardım sunusu "Kırık, çıkık ve burkulmalarda ilk yardım" (ilkyardim.meb.gov.tr, 2025): soğuk en çok 20 dk, masaj ve sıcak yok, hareket ettirme yok, 112.
- IFAB Oyun Kuralları 2026/27 (theifab.com): Kural 5 (oyuna karışmayan fazla cisimde oyun sürebilir; ciddi sakatlıkta oyun durur), Kural 12 (çelme serbest vuruş). İşaretler ve ikinci top ayrıntısı **zenginleştirme**; ofsayt yok.
- Okul düzeyi kuralı olarak "arkadaş yerdeyse oyunu durdur" IFAB'dan daha temkinlidir.
- **Uzman/öğretmen onayı bekliyor.**

## 10. Yasaklar
Süre baskısı, kayıp, kan/yara görseli, sohbet, satın alma, kişisel veri yok. Takma ad yalnız ekranda.
