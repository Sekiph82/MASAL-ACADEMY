# Ortak görev kaynağı işaretçisi — Codex ledger

- İsteyen: Codex, mevcut `gorev-planlayicisi` devamı.
- Sorumlu dosya: ortak `tasks.md` (GAME_CONTRACT.md §2 uyarınca oyun sahibi bu dosyayı değiştiremez).
- İstenen karar/değişiklik: `tasks.md` içindeki Codex görev kaynağı referansını silinen `tasks-codex.md` yerine kullanıcı tarafından istenen tek ayrıntılı izleme listesi `codex.tasks.md` olarak güncelleyin. Bu dosya her oturum başında ve context compaction sonrasında okunur; ilk açık görevi yönetir. Oyun sırası/sahipliği korunmalı.
- Mevcut kanıt: yerel `gorev-planlayicisi` worktree’sinde `tasks-codex.md` silinmiş (`Test-Path False`); GitHub `gorev-planlayicisi` branch’inde `tasks-codex.md` içeriği 404. `codex.tasks.md` aynı branch’te mevcut, yerel içerikle birebir eşleşmesi doğrulandı.
- Güvenlik sınırı: Codex ortak `tasks.md` dosyasını doğrudan değiştirmedi; `tasks-claude.md` veya başka oyunların görev sırasına dokunulmadı. Sahip kararı/ortak dosya güncellemesi beklenirken bu oyun için Codex ledger’ı tek çalışma kaynağı olarak kullanılıyor.
