# ART_BRIEF — <GAME_ID> <Başlık> (TASLAK ŞABLON)

- Ders / aksan paleti: <MAT|FEN|TUR|…> / <hex listesi>
- Seviye planı kaynağı: content/v9/<ders>/<oyun>/SPEC.md (çekirdek döngü, araçlar)
- Oyuncunun rolü ve dünya: <1–2 cümle>
- Bölgeler (2–4): <ad — hangi seviyeler — ruh hali>
- Ortak karakterler: <maskot/öğrenciler, hangi pozlar>
- Kodla çizilecek doğruluk öğeleri: <ok, cetvel, grafik, harita…>
- Konuya özgü görsel riskler: <yanlış kavramı pekiştirebilecek görsel>

## Varlık listesi
| ad | tür | adet | boyut | alfa | kullanım yeri | referans |
|---|---|---|---|---|---|---|
| cover | cover | 1 | 1600×1000 | yok | katalog | maskot sayfası |
| sky-<bölge> | sky | 1/bölge | 2048×1024 | yok | <bölge> | cover |
| tex-<malzeme> | tex-tile | … | 1024² | yok | zemin/duvar | cover |
| card-<karakter> | card-sheet | … | 4×3 | var | 2.5D kart | maskot sayfası |
| prop-<nesne> | prop-icon | … | 512² | var | etkileşim nesnesi | cover |

## Doku bütçesi tahmini
<toplam MB (GPU, sıkıştırmasız) — masal-3d-kit bütçesiyle karşılaştır>
