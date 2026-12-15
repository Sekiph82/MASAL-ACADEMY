# Kuvvet Arenası v9 — görev motoru tasarımı

Kaynak (bağlayıcı): `content/v9/science/force-arena/tasks.json` (proje sahibi, `kuvvet-arenasi` dalı, e39fa68).
31 seviye, 200 görev (180 `interactive_learning`, 20 `independent_assessment`). Görev metni (`question`)
ve çözüm açıklaması (`solution`) oyunda **birebir** gösterilir; `game/content-v9.js` bu dosyadan
üretilir (`tools/sync-content.mjs`), birim testi iki kopyanın aynı olduğunu doğrular.

## Görev = adım dizisi
Her görevin etkileşimi `game/task-spec.js` içinde görev kimliğiyle tanımlıdır. Adım türleri
(hepsi ayrık eylem; dokunma hedefi ≥ 48 px; süre baskısı yok):

| tür | eylemler | kullanım |
|---|---|---|
| run | `run` | deneyi başlat/izle (sahne fiziği `outcome`) |
| pick | `opt-i` | tek seçim |
| multi | `opt-i` (aç/kapat) + `check` | çok seçim |
| num | `key-0..9`, `key-del`, `check` | sayı yaz |
| ruler | `tip-pK/mK/0` + `check` | ölçekli ok çiz (yatay ±12 / düşey ±5 kare) |
| set | `inc-i`, `dec-i` + `check` | bir robotun kuvvetini ayarla |
| dirs | `flip-i` + `check` | robot yönlerini seç |
| combo | `inc-i/dec-i/flip-i/on-i` + `check` | hedef bileşkeye farklı kombinasyonlar |
| point | `pt-i` | uygulama noktası seç |
| sort | `item-i` sonra `bin-j` | sınıflandırma |
| order | `item-i` sırayla + `check` | aşama sıralama |
| build | `slot-i` (seçenek döndür) + `check` | cümle kurma (hipotez, soru, sonuç) |
| stage | `phase-<sağ/sol/0>` + `run` | çok aşamalı net kuvvet kontrolü |

Açık uçlu görevler (hipotez, rapor, V diyagramı, poster) çevrimdışı ve ücretsiz kalmak için
**cümle kurucu / sınıflandırma** ile yapılır; bilimsel rubriğin ölçütleri (sınanabilir, değişken içerir,
gözleme dayanır) seçenek bloklarına gömülüdür. Bu, tasks.json `notes` alanındaki "rubriğe göre
değerlendir" ilkesinin yapay zekâsız uyarlamasıdır ve öğretmen onayına açıktır.

## Aşamalar
- Seviye 1–29: ilk görev **model** (hayalet çözüm, 3 ipucu), diğerleri **rehberli** (3 ipucu).
- Seviye 30–31 (`independent_assessment`): **bağımsız sınav**; ipucu ve hayalet yok, ayrı kayıt.
  Yanlış cevapta `misconception` + `repair` gösterilir, `reviewLevels` önerilir; tekrar ölçüm
  aynı yapıda farklı sayılarla (özgün varyant, MEB sorusu değil) yapılır.

## Görseller
Proje sahibinin verdiği master görsel ve sprite sheet (`art/source/`), `ga assets import`
ile `owner-authorized` kaynak kaydıyla `game/assets/imported/` altına alındı. Kuvvet okları,
cetvel ve ızgara fizik ölçeği doğru kalsın diye kodla çizilir (1 kare = görevdeki ölçek).
