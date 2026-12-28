# ERA Academy — İki ajan, oyun başına tek sahip

Claude 140 oyunun ve ortak platformun; Codex 10 oyunun sahibidir. `GAME_OWNERSHIP.json` oyun ID, isim, dal ve klasör eşlemesinin kaynağıdır.

## 1. Çalışma alanı
`main` ortak platform ve doğrulanmış entegrasyon dalıdır. Her oyun yalnız kendi isimli dalında geliştirilir. Ortak dosya değişiklikleri main üzerinden oyun dallarına normal merge ile aktarılır; force push yasaktır.

## 2. Sahiplik
Her oyun için oyun klasörü, özel testler ve kanıtlar korunur. Oyun ID'leri değişmez. Aynı isimli iki Takım Menajeri oyunu konu ekiyle ayrılır.

## 3. Görev yönetimi
`tasks.md` ortak milestone kaynağı; `tasks-claude.md` 140 Claude oyununun, `tasks-codex.md` 10 Codex oyununun ayrıntı kaynağıdır. Durumlar ve kanıtlar korunur. Güncel görev hedefi, göreve özel araç adımları, akademik değerlendirme ve telafi eşlemesi gereklidir.

## 4. Entegrasyon
Her oyun dalında yerel testler, akademik doğrulama ve GAME_CONTRACT kabul kapıları uygulanır. Doğrulanmamış iş tamamlandı gösterilmez. Önce mevcut dal içerikleri korunur; sonra main ile normal merge yapılır.

## 5. Güvenlik ve kalite
CLAUDE.md, AGENTS.md, GAME_CONTRACT.md, MEB kapsamı, çocuk güvenliği, yerel test ve ücretli API / GitHub Actions yasağı bağlayıcıdır. Eski dalları silmeden önce benzersiz commit ve dosyaları koru. Geçiş tamamlanana kadar eski dal adlarına yeni iş gönderme.

## 2026-12-28 — Ortak ERA grafik standardı (P0)
Her yeni veya yenilenen oyunda `docs/ERA_GAME_GRAPHICS.md` ve kanonik `packages/game-sdk/game/era-graphics.js` zorunludur (Claude ve Codex). Lisanslı kaynak oyunu ve mevcut render motorunu mümkün olan en geniş ölçüde koru; uygun teknikleri kit üzerinden uygula, 2D/DOM oyunlarını 3D'ye zorlamadan profil/ölçüm adaptasyonunu kullan. Gerçekçi olmayan veya öğretimi bozan efektleri kapat ve N/A gerekçesini kaydet. Aynı sahnenin önce/sonra kanıtı, cihaz performansı ve regresyon testi zorunlu. Codex yalnız sahip tarafından atanmış oyunlarda ayrıca `$game-design`, `$game-art-direction`, `$game-playtest` üç skill'ini zorunlu kullanır; Claude için bunlar şart değildir. Oyun ataması `GAME_OWNERSHIP.json` ile yönetilir; onaylı 10 oyun Codex'e atanmıştır.

## 2026-12-28 — Onaylı görev paylaşımı (P0)
Güncel sahiplik: GAME_OWNERSHIP.json, Claude 140 / Codex 10; ortak platform ve main entegrasyonu Claude. Eski codex/games ve 75/75 kayıtları tarihîdir, yürütülmez. Her oyun mevcut isimli dalında; başlamadan güncel main'i normal merge ile al, force push/reset yok. Codex tasks-codex.md, Claude tasks-claude.md ve tasks.md. Claude Codex oyunlarının GM görevlerini başlatmaz; yalnız ortak müfredat ve entegrasyon desteği verir.

Sahip kararı 2026-12-28: Codex'e atanan 10 oyunun HER BİRİ 150–180 gerçekten farklı oynanabilir özgün level/görev + ayrı 20 gerçek MEB sorusu (170–200 öğe/oyun) hedefler. Bölüm başlıkları, tekrarlar ve yalnız sayıları değişen görevler özgün level değildir. 20 MEB sorusu level sayısına dahil değildir. Resmî kaynak, kazanım ve kullanım hakkı doğrulanır; eksikse BLOCKED, uydurma MEB yok. Eski 165+15/180 planı bu on oyun için geçersizdir.
