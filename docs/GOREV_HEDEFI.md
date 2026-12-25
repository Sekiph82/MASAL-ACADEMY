# Yayındaki oyunlar: görev hedefi ve büyütme sırası

Sahip kararı (2026-12-25): yayındaki her oyun anlaşılan boyuta çıkar (150–200 farklı görev, 21 ve üstü bölüm) ve MEB soruları alır (oyun başına 20 hedef).

Sayım 2026-12-25: "ayrı görev" 60 tohumda çözüm yolunda görülen görev kimlikleridir. "Bir oyunda" tek baştan sona oyundaki sayıdır. Kimlik sayısı yüksek olsa da yalnız sayısı değişen görevler çeşit sayılmaz; o yüzden asıl eksik "farklı iş" sütunudur.

| Sıra | Oyun | Bölüm | Bir oyunda | Ayrı görev | Durum |
|---|---|---|---|---|---|
| 1 | G06-03-03 Kelime Eşleştirme | 5 → 21 | 16 | 40 cümle → 165 | 21 salon, 240 görev + 20 MEB; c485d03 yayında (80); hedef tamam (2026-12-25) |
| 2 | G06-02-22 Elektrik Dedektifi | 10 | 57 | 314 (çoğu üretilmiş) | inceleniyor, 11 bölüm daha gerekir |
| 3 | G06-02-17 Batıyor mu? | 7 | 13 | 19 | yayında 7 bölümlük sürüm (b9e2968); ana dalda 19 bölüm, 110 özgün görev, 20 MEB; hedef ~22 bölüm, 165 özgün; 76/100 (abcb9c1), 69cb54b incelemede (2026-12-25) |
| 4 | G06-02-01 Uzay Kaptanı | 7 | 10 | 28 | 11 bölüm; hedef 130 özgün + 20 MEB; 96f337a yayında (80) (2026-12-25) |
| 5 | G06-02-09 Yaşam Bahçesi | 5 | 13 | 20 | az görev |
| **SIRADAKİ** | G06-05-10 Coğrafya Kâşifi | 4 | 29 | ölçülmedi | yayında 4 bölümlük sürüm (8b315e7); ana dalda 12 bölüm, 92 özgün görev, 10 MEB; hedef ~22 bölüm, 165 + 15-20 MEB; 74/100 (9f91c4e), düzeltme ve 14. bölüm dilimi sürüyor (2026-12-25) |
| 7 | G06-01-09 Süpermarket | 4 | 13 | 77 (üretilmiş) | az bölüm |
| 8 | G06-01-13 Kristal Madeni | 5 | 13 | 96 (üretilmiş) | az bölüm |
| 9 | G06-02-13 Aynalar Sarayı | 9 | 27 | 105 | yarı yolda |
| 10 | G06-04-12 Monster Challenge | 7 | 66 | 2479 (üretilmiş) | bölüm az |
| 11 | G06-01-07 Pizza İmparatorluğu | 16 | ölçülmedi | ölçülmedi | bölüm eklenecek |
| 12 | G06-01-01 Faktör Fabrikası | 28 | ölçülmedi | planda 115 | görev eksik |
| 13 | G06-01-17 Şehir Mimarı | 33 | ölçülmedi | planda 132 | yayında 74d7c20 (80,5); ana dalda 165 özgün görev + 15 MEB, 75/100 (934f6f4), iki kritik hata düzeltiliyor (2026-12-25) |
| 14 | G06-02-04 Kuvvet Arenası | 31 | 200 | 200 | sayı tamam; 2026-12-18 denetiminde 99 görev sahnesiyle uyumsuzdu, düzeltildiği doğrulanacak |

Yayında olmayanlar (G06-01-22, G06-02-14, G06-02-23, G06-03-04) aynı kurala tabidir. G06-01-22 Takım Menajeri: 10 bölüm, 42 özgün görev, MEB yok; 64/100 (fbe59cf), 5. bölüm tek dilim olarak yeniden yapılıyor (2026-12-25).

## Her oyun için yol
1. 21 ve üstü bölümlük plan: her bölümde farklı bir iş, resmî öğrenme çıktısı içinde. Çıktı dışı içerik zorunlu kapsama girmez.
2. İlk dilim ve erken inceleme, sonra içerik. Görülmeyen görev önce gelir; bitiş açıkça söylenir; bilen çocuk atlayabilir.
3. MEB masası: sınıf hesabıyla `giris/meb-eslesme.json`; `docs/MEB_KAYNAKLAR.json` kaynaklı sorular da kesilmiş görselle aynı sayfada (yalnız sınıf girişiyle).
4. Testler, dokunarak oynama, ekranlara bakma, bağımsız inceleme (80), sahip onayı, yayın.

Aynı anda en çok dört ajan; bir oyunun dosyalarına tek ajan yazar.
