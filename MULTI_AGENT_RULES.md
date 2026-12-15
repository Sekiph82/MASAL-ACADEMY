# MASAL Academy — Çoklu Ajan Kuralları (v1, 2026-12-15)

İki ajan aynı depoda paralel çalışır: **Claude Code** (koordinatör + platform + 75 oyun) ve **Codex** (75 oyun).
Bu kurallar `CLAUDE.md`, `AGENTS.md` ve `GAME_CONTRACT.md` ile birlikte bağlayıcıdır.

## 1. Çalışma alanları (git worktree)

| Ajan | Klasör | Branch | Yazabildiği |
|---|---|---|---|
| Claude | `C:\Users\sekip\Desktop\MASAL-ACADEMY` | `claude/development` | Ortak dosyalar (GAME_CONTRACT §2) + Claude oyunları |
| Codex | `C:\Users\sekip\Desktop\MASAL-ACADEMY-CODEX` | `codex/games` | Yalnız Codex oyunları + `tasks-codex.md` + `reports/evidence/<ID>.md` + `reports/requests/` |

- `main` entegrasyon dalıdır; yalnız Claude, doğrulanmış işleri `main`'e birleştirir.
- Codex, ortak sözleşme güncellemelerini almak için `main`'i `codex/games`'e **merge** eder (rebase/force yok).
- Yasak: `git push --force`, `git reset --hard`, başka ajanın branch'ine push, başka ajanın worktree'sinde dosya
  değiştirme, `git clean`, başka ajanın commit'ini geri alma. Destructive işlem yalnız kullanıcı yazılı izniyle.
- Kurulum (her worktree'de bir kez): `npm ci`, `bash scripts/fetch-upstream.sh` (vendor/game-anything gitignored),
  `npx playwright install chromium`.

## 2. Sahiplik

- Tek kaynak `GAME_OWNERSHIP.json` (oyun ID bazında; ad tekrar edebilir: Takım Menajeri G06-01-22 ve G06-10-04).
- Ajan yalnız sahibi olduğu `games/grade-06/<ID>/`, `tests/unit/games/<ID>.test.ts`, `tests/e2e/games/<ID>.spec.ts`,
  `reports/evidence/<ID>.md` dosyalarını yazar.
- Sahiplik değişikliği yalnız Claude tarafından `GAME_OWNERSHIP.json`'da kayıtla yapılır.
- G06-01-07 (Pizza İmparatorluğu) Codex'e aittir. Birim 1–4 ortak altyapı pilotu olarak Claude tarafından yazıldı
  ve `main`'dedir; Codex bu koddan devam eder ve onu referans alır.

## 3. Görev yönetimi

- `tasks.md` ana görev listesidir; **yalnız Claude yazar**.
- `tasks-claude.md` (Claude yazar) ve `tasks-codex.md` (Codex kendi branch'inde günceller; Claude ilk sürümü oluşturdu).
- Görev alanları: `owner, game_id, dependencies, acceptance, status, evidence`.
- Durumlar: `todo, in_progress, testing, done, blocked, owner approval`. `done` yalnız GAME_CONTRACT §8 kanıtıyla.
- Claude `codex/games` dalındaki `tasks-codex.md` ve `reports/evidence/` dosyalarını okur, teslimatı kendi worktree'sinde
  test eder (`git fetch` + geçici birleştirme dalı), kabul edilenleri `main`'e birleştirir ve `tasks.md`'ye işler.

## 4. Teslim ve entegrasyon akışı

1. Codex oyunu `codex/games`'de geliştirir, GAME_CONTRACT §8 kapılarını yerelde çalıştırır, kanıtı yazar, commit + push eder,
   `tasks-codex.md`'de durumu `testing` yapar.
2. Claude `origin/codex/games`'i çeker, yalnız Codex sahipli yolların değiştiğini doğrular (ortak dosya değişikliği
   varsa reddedilir ve `reports/reviews/` notuyla bildirilir), testleri kendi ortamında tekrar çalıştırır.
3. Geçerse Claude `main`'e birleştirir, `tasks.md`'ye `done` + kanıt yazar. Kalmazsa `reports/reviews/<ID>-<tarih>.md`
   dosyasına bulguları yazar ve `main`/`codex/games` üzerinden Codex'e iletir (Claude Codex dalına doğrudan yazmaz;
   inceleme notu `main`'e konur, Codex merge ile alır).

## 5. Ortak API ve sürümleme

- Ortak API: `packages/game-sdk` (protokol v1, manifest), `masal-bridge.js`, `apps/academy` entegrasyonu, `GAME_CONTRACT.md`.
- Geriye uyumsuz değişiklik yasak; gerekiyorsa yeni sürüm (v2) + geçiş planı + en az bir sürüm boyunca çift destek.
- Codex'in ortak dosya ihtiyacı: `reports/requests/<tarih>-codex-<konu>.md` dosyası (codex/games'de); Claude değerlendirir.

## 6. Güvenlik ve sınırlar (her iki ajan)

GitHub Actions yok; testler yerel. Ücretli API/servis yok. Öğrenci kişisel verisi, anahtar, şifre commit edilmez.
Yetkisiz kopyalama ve erişim engeli aşma yok. Özgün soru "MEB sorusu" diye etiketlenmez. Gerçek cihaz/öğrenci testi
yapılmadan ilgili görev `done` olmaz. Kota/oturum kesintisinde ajan kendi `CHECKPOINT` notunu bırakır
(Claude: `CHECKPOINT.md`; Codex: `tasks-codex.md` başındaki "Checkpoint" bölümü).
