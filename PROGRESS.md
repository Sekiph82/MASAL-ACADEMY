# PROGRESS

Aktif GOAL: GOAL.md (AKTİF, iki ajan). Son güncelleme: 2026-12-15.

Sahiplik (2026-12-28): 140 Claude + 10 Codex (GAME_OWNERSHIP.json). Kapsam: 78 IN, 45 PARTIAL, 24 OUT, 3 N/A.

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
Güncel sahiplik: GAME_OWNERSHIP.json, Claude 140 / Codex 10; ortak platform ve main entegrasyonu Claude. Eski codex/games ve 75/75 kayıtları tarihîdir, yürütülmez. Her oyun mevcut isimli dalında; başlamadan güncel main'i normal merge ile al, force push/reset yok. Codex tasks-codex.md, Claude tasks-claude.md ve tasks.md. Claude Codex oyunlarının GM görevlerini başlatmaz; yalnız ortak müfredat ve entegrasyon desteği verir.

Sahip kararı 2026-12-28: Codex'e atanan 10 oyunun HER BİRİ 150–180 gerçekten farklı oynanabilir özgün level/görev + ayrı 20 gerçek MEB sorusu (170–200 öğe/oyun) hedefler. Bölüm başlıkları, tekrarlar ve yalnız sayıları değişen görevler özgün level değildir. 20 MEB sorusu level sayısına dahil değildir. Resmî kaynak, kazanım ve kullanım hakkı doğrulanır; eksikse BLOCKED, uydurma MEB yok. Eski 165+15/180 planı bu on oyun için geçersizdir.
