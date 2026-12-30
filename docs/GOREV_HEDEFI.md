# Yayındaki oyunlar: görev hedefi ve büyütme sırası

Sahip kararı (2026-12-25): yayındaki her oyun anlaşılan boyuta çıkar (150–200 farklı görev, 21 ve üstü bölüm) ve MEB soruları alır (oyun başına 20 hedef).

Sayım 2026-12-25: "ayrı görev" 60 tohumda çözüm yolunda görülen görev kimlikleridir. "Bir oyunda" tek baştan sona oyundaki sayıdır. Kimlik sayısı yüksek olsa da yalnız sayısı değişen görevler çeşit sayılmaz; o yüzden asıl eksik "farklı iş" sütunudur.

| Sıra | Oyun | Bölüm | Bir oyunda | Ayrı görev | Durum |
|---|---|---|---|---|---|
| 1 | G06-03-03 Kelime Eşleştirme | 5 → 21 | 16 | 40 cümle → 165 | 21 salon, 240 görev + 20 MEB; c485d03 yayında (80); hedef tamam (2026-12-25) |
| 2 | G06-02-22 Elektrik Dedektifi | 10 | 57 | 314 (çoğu üretilmiş) | inceleniyor, 11 bölüm daha gerekir |
| 3 | G06-02-17 Batıyor mu? | 7 | 13 | 21 | b6e1fa0 yayında (80): 22 bölüm, 135 özgün görev, 20 MEB; plan 152 farklı + 28 tekrar = 180 (2026-12-27) |
| 4 | G06-02-01 Uzay Kaptanı | 7 | 10 | 28 | 12 bölüm, 89 özgün görev; hedef 130 özgün + 20 MEB; 935a9fc yayında (80) (2026-12-27) |
| 5 | G06-02-09 Yaşam Bahçesi | 5 | 13 | 20 | az görev |
| **SIRADAKİ** | G06-05-10 Coğrafya Kâşifi | 13 | 100 | ölçülmedi | yayında 13 bölüm, 10 MEB (91e52ac: fe1924e + uçuş düzeltmesi, 77/100, 2026-12-27); hedef ~22 bölüm, 165 + 15-20 MEB; sırada iklim bölümü (20–24 görev, plan design/LEVEL_PLAN.md) |
| 7 | G06-01-09 Süpermarket | 4 | 13 | 77 (üretilmiş) | az bölüm |
| 8 | G06-01-13 Kristal Madeni | 5 | 13 | 96 (üretilmiş) | az bölüm |
| 9 | G06-02-13 Aynalar Sarayı | 9 | 27 | 105 | yarı yolda |
| 10 | G06-04-12 Monster Challenge | 7 | 66 | 2479 (üretilmiş) | bölüm az |
| 11 | G06-01-07 Pizza İmparatorluğu | 16 | ölçülmedi | ölçülmedi | bölüm eklenecek |
| 12 | G06-01-01 Faktör Fabrikası | 28 | ölçülmedi | planda 115 | görev eksik |
| 13 | G06-01-17 Şehir Mimarı | 41 | ölçülmedi | 165 | yayında f6cd0c1; 82,5/100 (bc87690, sonraki düzeltmeler yeniden puanlanmadı); 165 özgün + 15 MEB (2026-12-26) |
| 14 | G06-02-04 Kuvvet Arenası | 31 | 200 | 200 | sayı tamam; 2026-12-18 denetiminde 99 görev sahnesiyle uyumsuzdu, düzeltildiği doğrulanacak |

Yayında olmayanlar (G06-01-22, G06-02-14, G06-02-23, G06-03-04) aynı kurala tabidir. G06-01-22 Takım Menajeri: 10 bölüm, 42 özgün görev, MEB yok; 64/100 (fbe59cf), 5. bölüm tek dilim olarak yeniden yapılıyor (2026-12-25).

## Önce bütün oyunlar: 20 level kuralı (sahip kararı, 2026-12-31)
Bir oyunda oynanabilir level sayısı 20 olunca o oyunda durulur. Planlanan diğer bütün leveller ayrıntılı yazılıp oyunun kendi dalına kaydedilir ve sıradaki oyuna geçilir. Bütün oyunlar yapıldıktan sonra kalan leveller geliştirilir.
- Level = 180 hedefindeki birim: birbirinden farklı, oynanabilir özgün görev. Tekrarlar ve MEB soruları 20'ye sayılmaz. (Sahip "level" sözünü 180/200 hedefi için de kullanıyor; başka türlü derse bu satır değişir.)
- Plan her level için şunları içerir: öğrenme çıktısı kodu, oyundaki eylem, somut örnek görev, doğru cevap ya da ölçüt, yanlış nedeni ve hata kodu, tekrarların nasıl değişeceği, gereken görsel/ses, MEB sorusu yeri.
- 20'yi geçmiş oyunlar: yalnız başlamış düzeltme bitirilir, yayınlanır, plan yazılır, geçilir.
- Kalite kapısı değişmez: 75 puan, her alan en az 3, önemli hata yok. 180 hedefi de kalkmaz, sona ertelenir.
- Codex'in on oyunu kendi kuralıyla yürür.

## Tekrar kuralı (sahip kararı, 2026-12-26)
Konu 180 gerçekten farklı görevi taşımıyorsa sayı benzer görevlerle tamamlanabilir. Şartları:
- Tekrarlar aynı bölümün içinde art arda gelir ve öğrenci o bölümü öğrenene kadar sürer.
- Öğrenilen bölümün görevleri sonraki bölümlere serpiştirilmez. Öğrenci o bölüme yalnız kendisi isterse ya da değerlendirmede o konudan yanlış yaparsa döner.
- Tekrar, aynı sorunun kopyası değildir: aynı beceri, yeni sayı, nesne ya da durumla gelir. Doğru cevabın yeri ve biçimi de değişir.
- Yanlıştan sonra önce neden açıklanır, sonra benzeri gelir; yardım her benzer görevde azalır. Bölüm, yardımsız doğru çözümle öğrenilmiş sayılır.
- **Atlama kesinlikle yok** (sahip kararı, 2026-12-26): görevleri ve tekrarları her öğrenci çözer, konuyu baştan bilen de. Bu karar CLAUDE.md v8’deki "ustalık/ön test ile atlama" maddesinin önüne geçer.
- Raporlarda iki sayı ayrı yazılır: "farklı görev" ve "tekrar görevi". Örnek: Mini Oyun Stüdyosu 100 farklı + 80 tekrar.

### Atlaması kaldırılacak oyunlar (sırada, ajan yeri boşalınca)
- [ ] G06-01-17 Şehir Mimarı: "Biliyorum" düğmesi (öğretim ve atölye), "Açığım yok: atölyeyi atla", vakayı erken bitirme.
- [ ] G06-01-01 Faktör Fabrikası: öğrenme vardiyasını "Ustalık sınaması" ile geçme.
- [ ] G06-03-03 Kelime Eşleştirme: "Biliyorsan atla: ön deneme".
- [x] (b6e1fa0, yayında 2026-12-27) G06-02-17 Batıyor mu?: MEB sorusunu geçme düğmesi yalnız soru görseli açılamadığında kalır.

Eski kayıtlar bozulmamalı; atlanmış bölümler açık kalır ama tamamlanmamış sayılır. Animasyonu hızlı geçme görev atlamak değildir, kalabilir.

## Her oyun için yol
1. 21 ve üstü bölümlük plan: her bölümde farklı bir iş, resmî öğrenme çıktısı içinde. Çıktı dışı içerik zorunlu kapsama girmez.
2. İlk dilim ve erken inceleme, sonra içerik. Görülmeyen görev önce gelir; bitiş açıkça söylenir; atlama yoktur.
3. MEB masası: sınıf hesabıyla `giris/meb-eslesme.json`; `docs/MEB_KAYNAKLAR.json` kaynaklı sorular da kesilmiş görselle aynı sayfada (yalnız sınıf girişiyle).
4. Testler, dokunarak oynama, ekranlara bakma, bağımsız inceleme (75), sahip onayı, yayın.

Aynı anda en çok yedi ajan (2026-12-26 denemesi); bir oyunun dosyalarına tek ajan yazar.

## 2026-12-28 — Onaylı Codex üretim kapsamı
Güncel sahiplik `GAME_OWNERSHIP.json`: 140 Claude, 10 Codex; eski 75/75 tarihîdir. Codex yalnız `tasks-codex.md` sırasındaki oyunları geliştirir; Claude ortak platform ve kendi 140 oyununu yürütür. Codex'in her oyunu 150–180 gerçekten farklı özgün oynanabilir level/görev + ayrı 20 gerçek MEB sorusu hedefler. Eski 165+15 hedefi bu on oyun için geçersiz; soru kaynağı, uygunluk ve kullanım hakkı şart, eksik soru sayısı BLOCKED. `docs/CODEX_GAME_PRODUCTION.md`, `START_CODEX_PROMPT.md` ve `docs/ERA_GAME_GRAPHICS.md` bağlayıcıdır. Ortak grafik kit her iki ajan için; üç Futurepedia skill'i yalnız Codex oyunları için zorunludur.
