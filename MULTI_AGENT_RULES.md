# ERA Academy — Tek geliştirici kuralları

Claude Code tüm 150 aday oyunun ve ortak platformun tek geliştiricisidir. `GAME_OWNERSHIP.json` oyun ID, isim, dal ve klasör eşlemesinin kaynağıdır.

## 1. Çalışma alanı
`main` ortak platform ve doğrulanmış entegrasyon dalıdır. Her oyun yalnız kendi isimli dalında geliştirilir. Ortak dosya değişiklikleri main üzerinden oyun dallarına normal merge ile aktarılır; force push yasaktır.

## 2. Sahiplik
Her oyun için oyun klasörü, özel testler ve kanıtlar korunur. Oyun ID'leri değişmez. Aynı isimli iki Takım Menajeri oyunu konu ekiyle ayrılır.

## 3. Görev yönetimi
`tasks.md` ortak milestone kaynağı; `tasks-claude.md` 150 oyun görevinin ayrıntı kaynağıdır. Durumlar ve kanıtlar korunur. Her oyunda 200 özgün görev hedefi, göreve özel araç adımları, akademik değerlendirme ve telafi eşlemesi gereklidir.

## 4. Entegrasyon
Her oyun dalında yerel testler, akademik doğrulama ve GAME_CONTRACT kabul kapıları uygulanır. Doğrulanmamış iş tamamlandı gösterilmez. Önce mevcut dal içerikleri korunur; sonra main ile normal merge yapılır.

## 5. Güvenlik ve kalite
CLAUDE.md, AGENTS.md, GAME_CONTRACT.md, MEB kapsamı, çocuk güvenliği, yerel test ve ücretli API / GitHub Actions yasağı bağlayıcıdır. Eski dalları silmeden önce benzersiz commit ve dosyaları koru. Geçiş tamamlanana kadar eski dal adlarına yeni iş gönderme.
