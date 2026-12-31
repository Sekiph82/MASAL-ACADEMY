# Seviye planı — ilk 20 farklı oynanabilir görev
Kural (2026-12-31): 20 oynanabilir farklı görevde durulur; kalanı KALAN_LEVELLER.md'ye yazılır. **Şu an yapılmış: 20 (T01–T20).** Plan KALAN_LEVELLER.md'de sürer.
Sütunlar: eylem · doğru ölçüt · hata kodu. "BES.6.5.1" = G, "BES.6.1.3" = İ.

| No | Bölüm | Çıktı | Görev ve eylem | Doğru ölçüt | Yanlış → kod |
|---|---|---|---|---|---|
| T01 ✔ | 1 Açılış maçı | G | Saha turu: altı şey için taşı/gider/bırak | 4 tehlike giderilir, 2 güvenli kalır | E_RISK_KALDI, E_GEREKSIZ_KALDIRMA, E_ONLEM_TURU |
| T02 ✔ | 1 | G | Yan sahadan gelen cisimler: iki an, biri olaysız; an her turda değişir | Yola giren cisimde düdük; olaysızsa oyun sürer | E_GEREKSIZ_DURDURMA, E_ERKEN, E_GEC, E_GORMEDI |
| T03 ✔ | 1 | G (IFAB zenginleştirme) | İki pozisyon: yer seç, düdük, işaret | Net görüş; çelme → serbest vuruş, temiz → devam | E_GORUS, E_FAUL_KACTI, E_FAUL_YOK, E_YON |
| T04 ✔ | 1 | İ | Burkulan bilek: sahadakilere dokunarak yönet | Durdur, alan aç, sor, yetişkin; oynatma → soğuk → bandaj → kalp hizasında yukarıda | E_SIRA, E_HAREKET, E_SICAK, E_DOGRUDAN_BUZ, E_YALNIZ |
| T05 ✔ | 2 Yağmur sonrası | G | Üç bölgeyi yokla, kaygan olanı işaretle; alanı küçült / ertele | Kaygan bölge oyun dışı | E_HAVA |
| T06 ✔ | 2 | G | Isınma: maç öncesi istasyonu sırala (koşu, eklem, esnetme) | Hafiften ağıra | E_ISINMA |
| T07 ✔ | 2 | G | Oyuncu sırası: bağcık, saat, takı, tekmelik denetimi; kim hazır değil | Riskli eşya çıkarılır/bağlanır | E_EKIPMAN |
| T08 ✔ | 2 | İ | Sıyrık: ilk yardım yapan arkadaşı adım adım denetle (“Doğru” / “Dur!”); bazen hiç yanlış yok | Yanlış adım durdurulur, doğru adım sürer | E_SIRA, E_KIRLI, E_YALNIZ |
| T09 ✔ | 3 Hentbol | G | Kale ve file denetimi: devrilme, kopuk file, sivri çengel | Sabitle / kapat / kullanma | E_ONLEM_TURU |
| T10 ✔ | 3 | G | Hentbol: gören yeri seç, iki pozisyonda itmeyi yakala; biri temassız | Karşı takımdan itme durdurulur | E_GORUS, E_ERKEN, E_GEC, E_GORMEDI, E_GEREKSIZ_DURDURMA |
| T11 ✔ | 3 | G | Omuz omuza adil mücadele mi, tutma mı (klip karşılaştır) | İki klipte doğru ayrım | E_FAUL_YOK, E_FAUL_KACTI |
| T12 ✔ | 3 | İ | Parmak incinmesi: kartları YAPILIR / YAPILMAZ diye ayır | Destek, yüzük, yumuşak sargı, sağlık kuruluşu | E_HAREKET, E_SICAK, E_SIRA |
| T13 ✔ | 4 Frizbi | G | Sahayı kur: konileri duvar, direk ve yoldan güvenli uzaklığa diz | Her kenarda boşluk | E_SINIR |
| T14 ✔ | 4 | G | Görüntü yarı yolda donar: iki oyuncu nerede buluşacak (ya da buluşmayacak)? | Doğru nokta / çarpışmazlar | E_ERKEN, E_GORMEDI |
| T15 ✔ | 4 | İ | Baş çarpması: seslen, 112 tuşla, söylenecek kartları seç | Kaldırma yok; 1-1-2; kim-ne-kaç-durum-yer | E_HAREKET, E_YALNIZ |
| T16 ✔ | 4 | G | Sıcak gün: önce kime; yardımı kur | Uykuya meyilde 112; bulantıda içecek yok; serin yer, yatır | E_MOLA, E_YALNIZ, E_SIRA |
| T17 ✔ | 5 Turnuva finali | G | Küçük çocuk: iki an (biri çizgi dışında kalır), sonra güvenli yolu sırayla seç | Sahaya girerse durdur; dışarıdan götür | E_ERKEN, E_GEC, E_GORMEDI, E_GEREKSIZ_DURDURMA, E_SINIR |
| T18 ✔ | 5 | G | Alay ve kişisel sınır: sakin cümle kur, yetişkine anlat | Gördüğünü söyle → dinle → isteği söyle | E_SINIR_KISI, E_SIRA, E_YALNIZ |
| T19 ✔ | 5 | İ | Kol kırığı şüphesi: her kişiye bir iş ver, sonra kolu koru | Oynatma, 112, gözetim, örtme, yer açma | E_HAREKET, E_YALNIZ |
| T20 ✔ | 5 | G+İ | Değişeni bul (ilk denetimle karşılaştır), sonra başlat ya da ertele | Bozulan varsa ertele; yoksa başlat | E_RISK_KALDI, E_GEREKSIZ_DURDURMA, E_ERKEN |

**Yardımın azalışı:** Bölüm 1 rehberli (2 ipucu) → 2-3 kısmi (1 ipucu) → 4 bağımsız (ipucusuz, yanlıştan sonra açıklama) → 5 yeni bağlam (transfer).
**Tekrar:** her görev, ustalaşana dek yalnız kendi bölümünde art arda, yeni yer/yön/kişiyle tekrarlanır (yapıldı).
**MEB sorusu:** her bölüm sonunda ortak MEB durağı (köprü `level_completed` ile); soru kaynağı ve hakkı ayrıca doğrulanır.
