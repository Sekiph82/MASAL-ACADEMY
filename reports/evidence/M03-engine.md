# M03 ölçme ve öğrenme motoru — kanıt (2026-12-14)

Paket: `packages/learning-engine` (bağımlılıksız TS). Komut: `npx vitest run` → 2 dosya, 31/31 PASS; `npm run typecheck` 0 hata.

| Görev | Kapsanan davranış | Test |
|---|---|---|
| M03-T02 test motoru (kısmi) | Soru türleri: çoktan seçmeli, sıralama/eşleştirme, sayısal, kesir (eşdeğer kabul, "1 1/2", "0,75"), açık uçlu → insan incelemesi; sadeleştirme ayrı (E_REDUCE); biçim hatası E_FORMAT | `puanlama` (5) |
| M03-T03 kazanım analizi | <3 bağımsız ölçüm → yetersiz kanıt; yardımlı ≠ bağımsız; alt puansız çok çıktılı soru kesin kanıt değil; yeni görevde yardımsız ≥80 ustalık; yüksek genel puan zayıf çıktıyı gizlemez | `kazanım analizi` (7), `eşikler` |
| M03-T04 öneri ve tekrar | Bant → advance/reinforce/replay_level/prerequisite/collect_evidence/human_review; hata kodu → öğretici seviye; yeniden testte görülmemiş soru + yeni aile önceliği; izinsiz MEB / doğrulanmamış soru hariç; 1-3-7-14-30 gün; iki başarısızlıkta yükseltme; erteleme | `öneri`, `yeniden test`, `aralıklı tekrar` |
| M03-T06 veri modeli | CriticalStep, RubricCriterion, HelpLevel 0–3, Question (kaynak türü + hak durumu), Attempt (takma kimlik, bağlam, yenilik) | tip denetimi |

Sınırlar: Test birleştirme (konu 10–20, ünite 20–30 vb.) doğrulanmış soru bankası gerektirir (M03-T01). G7 kanıtı pilot oyunla üretilecek. Ajan testleri öğrenci öğrenmesi kanıtı değildir.
