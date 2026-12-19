# ART_BRIEF — Kuvvet Arenası (G06-02-04) 3D görünüm pilotu

Durum: TASLAK (2026-12-19). `docs/art/ART_BIBLE.md` henüz yok (ortak dosya; sahip onayı bekliyor) → ortak kurallar
`tools/skills/masal-art-bible/references/PROMPT_TEMPLATES.md` ORTAK + NEGATİF kalıplarından alındı. Sahip kararı 2026-12-19:
mevcut 2D görünüm onaylı DEĞİL (eski görünüm, yalnız teknik yedek); 3D ana görünümdür; gerekli görseller codex-imagegen ile üretilir.

## Dünya
- Bölgeler: ERA Kuvvet Arenası (mor/mavi neon stadyum), Fen laboratuvarı, Depo. Oyuncu rolü: arenada robot ekibine kuvvet deneyi yaptıran öğrenci.
- 3D sahne: uzak fon (panorama paneli) + gerçek 3D zemin + pist + low-poly sandıklar/aksesuar; robot ve öğrenci kartları onaylı ERA sprite'larıdır.
- Aksan paleti (FEN, ERA): mor #3b1fa0 / #5b21d6, gece mavisi #1b0d55, neon camgöbeği #46b4ff, altın #ffd43b, turuncu #e8890c.

## Varlık listesi (bu tur)
| Ad | Tür | Kullanım |
|---|---|---|
| backdrop-arena / -lab / -depot | panorama 2:1, alfa yok | 3D uzak fon (zemin 3D'de; görselin alt kısmı zemin çizgisinde kesilir) |
| floor-arena / -lab / -depot | tex-tile, döşenebilir | 3D sahne zemini |
| track-plate | tex-tile, döşenebilir | 3D pist üst yüzeyi |
| crate-wood-face / crate-hazard-face | tex-tile | low-poly sandık yüz paneli |

## Konuya özgü riskler
- Ölçek, ok, cetvel, kadran değeri, kuvvet değeri ASLA görselde değil (kodla, 2D bindirmede).
- Pankart/ekranlarda harf, rakam, logo yok (ERA logoları yalnız onaylı 31-brand dosyalarından).
- Fon görselinde robot/öğrenci figürü yok (kartlarla ikileme olmasın); fon zemininde şerit/ok yok (3D pist ile çakışmasın).
