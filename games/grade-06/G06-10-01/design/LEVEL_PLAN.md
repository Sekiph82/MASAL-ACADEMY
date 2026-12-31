# Seviye planı — ilk 20 farklı oynanabilir görev
Kural (2026-12-31): 20 oynanabilir farklı görevde durulur; kalanı KALAN_LEVELLER.md'ye yazılır. **Şu an yapılmış: 20 (T01–T20).** Plan KALAN_LEVELLER.md'de sürer.
Sütunlar: eylem · doğru ölçüt · hata kodu. "BES.6.5.1" = G, "BES.6.1.3" = İ.

| No | Bölüm | Çıktı | Görev ve eylem | Doğru ölçüt | Yanlış → kod |
|---|---|---|---|---|---|
| T01 ✔ | 1 Açılış maçı | G | Saha turu: altı şey için taşı/gider/bırak | 4 tehlike giderilir, 2 güvenli kalır | E_RISK_KALDI, E_GEREKSIZ_KALDIRMA, E_ONLEM_TURU |
| T02 ✔ | 1 | G | Yan sahadan gelen iki top: düdük anı | Yalnız yola giren top, girdiği an | E_GEREKSIZ_DURDURMA, E_ERKEN, E_GEC, E_GORMEDI |
| T03 ✔ | 1 | G (IFAB zenginleştirme) | İki pozisyon: yer seç, düdük, işaret | Net görüş; çelme → serbest vuruş, temiz → devam | E_GORUS, E_FAUL_KACTI, E_FAUL_YOK, E_YON |
| T04 ✔ | 1 | İ | Burkulan bilek: eylem sırası | Durdur, alan aç, sor, yetişkin, soğuk, sar, yükselt | E_SIRA, E_HAREKET, E_SICAK, E_DOGRUDAN_BUZ, E_YALNIZ |
| T05 ✔ | 2 Yağmur sonrası | G | Üç bölgeyi yokla, kaygan olanı işaretle; alanı küçült / ertele | Kaygan bölge oyun dışı | E_HAVA |
| T06 ✔ | 2 | G | Isınma: maç öncesi istasyonu sırala (koşu, eklem, esnetme) | Hafiften ağıra | E_ISINMA |
| T07 ✔ | 2 | G | Oyuncu sırası: bağcık, saat, takı, tekmelik denetimi; kim hazır değil | Riskli eşya çıkarılır/bağlanır | E_EKIPMAN |
| T08 ✔ | 2 | İ | Dizde sıyrık: temizle, baskı, bandaj (temiz malzemeyle) | Programdaki sıra | E_SIRA, E_KIRLI |
| T09 ✔ | 3 Hentbol | G | Kale ve file denetimi: devrilme, kopuk file, sivri çengel | Sabitle / kapat / kullanma | E_ONLEM_TURU |
| T10 ✔ | 3 | G | Arkadan itme: kör noktadan görünmez, yer değiştir | Görüp durdurma | E_GORUS, E_FAUL_KACTI |
| T11 ✔ | 3 | G | Omuz omuza adil mücadele mi, tutma mı (klip karşılaştır) | İki klipte doğru ayrım | E_FAUL_YOK, E_FAUL_KACTI |
| T12 ✔ | 3 | İ | Parmak incinmesi: oyundan al, soğuk, hareket ettirme | Ovalama ve çekme yok | E_HAREKET, E_SICAK |
| T13 ✔ | 4 Frizbi | G | Sahayı kur: konileri duvar, direk ve yoldan güvenli uzaklığa diz | Her kenarda boşluk | E_SINIR |
| T14 ✔ | 4 | G | İki oyuncu göğe bakarak koşuyor: çarpışmadan önce uyar | Doğru an ve doğru kişiye | E_ERKEN, E_GEC |
| T15 ✔ | 4 | İ | Başını çarpan oyuncu: kıpırdatma, öğretmen, 112, gözle | Oyuna döndürme yok | E_HAREKET, E_YALNIZ |
| T16 ✔ | 4 | G | Sıcak gün: kimin mola ve suya ihtiyacı var | Belirtilere göre mola | E_MOLA |
| T17 ✔ | 5 Turnuva finali | G | Küçük çocuk sahaya giriyor: durdur, öğretmenin yanına götür | Önce durdurma | E_GORMEDI |
| T18 ✔ | 5 | G | Alay ve kişisel sınır: oyunu durdurup konuş, kuralı seç | Saygılı ve net karar | E_SINIR_KISI |
| T19 ✔ | 5 | İ | Kol kırığı şüphesi: hareketsiz, 112, gözetimsiz bırakma | Oynatmadan bekleme | E_HAREKET, E_YALNIZ |
| T20 ✔ | 5 | G+İ | Yeniden başlatma kontrolü: saha, oyuncu, ekipman, görevli | Dört koşul sağlanınca düdük | E_ERKEN |

**Yardımın azalışı:** Bölüm 1 rehberli (2 ipucu) → 2-3 kısmi (1 ipucu) → 4 bağımsız (ipucusuz, yanlıştan sonra açıklama) → 5 yeni bağlam (transfer).
**Tekrar:** her görev, ustalaşana dek yalnız kendi bölümünde art arda, yeni yer/yön/kişiyle tekrarlanır (yapıldı).
**MEB sorusu:** her bölüm sonunda ortak MEB durağı (köprü `level_completed` ile); soru kaynağı ve hakkı ayrıca doğrulanır.
