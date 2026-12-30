# PROGRESS

Aktif GOAL: GOAL.md (AKTİF, iki ajan). Son güncelleme: 2026-12-15.

Sahiplik (2026-12-28) tarihî anlık görüntüdür, 2026-12-31 kararıyla supersede edilmiştir. Güncel: Claude 150 / Codex 0 (GAME_OWNERSHIP.json). Kapsam sayıları değişmedi.

## Gerçek sayımlar (tahmin değil)
| Ölçü | Değer |
|---|---|
| Resmi öğrenme çıktısı kaydı | 454 (10 ders, `partially_verified`; insan doğrulaması yok) |
| Oyun adayı | 150 (78 kapsamda, 45 kısmi, 24 kapsam dışı, 3 müfredat dışı — reports/curriculum-conflicts.md) |
| Kodlanmış oyun | 1 kısmi: G06-01-07 Pizza (sahibi Claude), birim 1–4 / 13 (16 seviye; Claude pilotu) |
| G6/G7 geçen oyun | 0 |
| İzinli MEB sorusu | 0 · Özgün soru bankası: 0 |
| Otomatik testler | vitest 53/53 · Playwright 56/56 (8 tablet profili) · ga validate 7 PASS + 1 N/A |
| Gerçek cihaz (SM-X810) testi | 0 — cihaz erişimi yok |
| Gerçek öğrenci/öğretmen pilotu | 0 |

## Milestone durumu
- M01: T01, T02 done; T03 blocked (2026-2027 haftalık çizelge erişimi yok); T04 in_progress.
- M02: T01, T02, T04 done; T06 (gerçek cihaz) bekliyor.
- M03: T03, T04 done; T02 in_progress; T06 testing.
- M04: T01 in_progress (Pizza birim 1–4).

## Tamamlananlar
- M01-T01, M01-T02 (upstream 6f511d4), M02-T01 PWA kabuğu, M02-T02 SDK + gerçek oyun E2E, M02-T04 çevrimdışı kayıt/devam,
  M03-T03/T04 öğrenme motoru ve tekrar takvimi.

## Engeller
- Gerçek SM-X810 cihazı ve öğrenci pilotu: kullanıcı katılımı gerekir.
- 2026-2027 haftalık ders çizelgesi: resmi uç nokta erişim yetkisi istiyor.
- `ga verify` model-host incelemeleri: harici model çağrısı → owner approval.

## 2026-12-28 — Onaylı görev paylaşımı (P0)
Güncel sahiplik (2026-12-31): GAME_OWNERSHIP.json, Claude 150 / Codex 0; ortak platform ve main entegrasyonu Claude. Önceki Codex görevleri tasks-codex.md içinde arşivlenmiştir; geçerli görev kaynağı tasks.md ve tasks-claude.md dosyalarıdır. Her oyun kendi isimli dalında geliştirilir; biten ve denetlenen iş main'e normal merge ile alınır. Devir kanıtı reports/ownership-transfers/2026-12-31-codex-10-games-to-claude.md içindedir.

(Tarihî; 2026-12-31 devri ve 20 level kuralı önce gelir) Sahip kararı 2026-12-28: Codex'e atanan 10 oyunun HER BİRİ 150–180 gerçekten farklı oynanabilir özgün level/görev + ayrı 20 gerçek MEB sorusu (170–200 öğe/oyun) hedefler. Bölüm başlıkları, tekrarlar ve yalnız sayıları değişen görevler özgün level değildir. 20 MEB sorusu level sayısına dahil değildir. Resmî kaynak, kazanım ve kullanım hakkı doğrulanır; eksikse BLOCKED, uydurma MEB yok. Eski 165+15/180 planı bu on oyun için geçersizdir.
