# Faktör Fabrikası — ART_BRIEF (masal-art-bible)

Girdi: `content/v9/math/factor-factory/SPEC.md` §3, `design/GDD.md`. Ortak `docs/art/ART_BIBLE.md` henüz yok (platform işi); bu brief skill'in ORTAK prompt kalıbını ve MAT aksanını kullanır. GPT prototipinin gömülü görselleri kullanılmaz (kaynak/lisans belirsiz, denetim §4).

## Dünya
Tek atölye salonu, dört bölge (3D sahnede kamera kayar, sahne değişmez):
1. **Pres Hattı** — Palet Presi + Kalan Bandı + kalan kovası (L1–L2, L11).
2. **Defter Duvarı** — Çarpan Duvarı (çiftlerin asıldığı çiviler, gökkuşağı yaylar kodla) (L3–L4, L12).
3. **Varsayım Panosu / Önerme Plakası / Yöntem Masası** (L6–L9, L13).
4. **Çevre Tezgâhı** — dikdörtgen depo alanı ve çit (L10).
Oyuncu rolü: çırak mühendis (görünmez, birinci şahıs kamera). Karakter kartları: Usta Nehir (usta mühendis), Pırıl (yuvarlak turkuaz robot), Tork (sağlam turuncu robot).

## Aksan paleti (MAT)
lacivert #13293d · turkuaz #1f7a8c · kehribar #f2a541 · ahşap #c8894b · krem #f4ecd8 · doğru yeşil #3fa34d · uyarı mercan #e4572e. Doğru/yanlış yalnız renkle verilmez (ikon + ses + metin).

## Varlıklar (codex-imagegen)
| ad | tür | kullanım |
|---|---|---|
| backdrop-factory.png | sky/backdrop 2:1 | sahne arka duvarı |
| floor-factory.png | tex-tile | zemin |
| crate-wood.png | tex-tile | sandık yüzü dokusu (3D kutular) |
| card-usta-nehir.png | prop-icon (alfa) | model aşaması kartı |
| card-piril.png, card-tork.png | prop-icon (alfa) | Arıza Masası |
| cover.png | cover 16:10 | katalog |

## Doğruluk görsele bırakılmaz
Palet ızgarası, sandık sayısı, satır/sütun, kalan, çarpan çiftleri, gökkuşağı yayları, çit uzunlukları, sayılar ve bütün metin **kodla** çizilir (Three.js + DOM). Görsellerde yazı, rakam, ölçek, ok yok. Görseldeki sabit sandık dizileri sayılabilir olmamalı (arka planda bulanık/uzak).

## Riskler
- Arka plandaki raflarda sayılabilen sandık dizileri yanlış çarpan düşündürebilir → arka plan yumuşak ve uzak.
- Robot kartları "çocukça" görünmemeli (11–12 yaş).
