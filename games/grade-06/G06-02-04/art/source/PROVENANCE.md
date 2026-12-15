# Kuvvet Arenası görsel kaynakları

- `master_v1.png`: ana tanıtım görseli. Sağlayan: proje sahibi, 2026-12-15, sohbet eki ve Downloads dosyası `e08703c2-a39c-4d43-ac2e-acc6815a0d1a.png`.
- `sheet_v1.png`: oyun sprite sheet'i. Sağlayan: proje sahibi, 2026-12-15, sohbet eki ve Downloads dosyası `924118c1-322f-4792-a0df-587c9119e9d2.png`.
- Proje sahibi bu görsellerin oyunda kullanılmasını sohbette açıkça istedi ("bu gorselleri kullanarak uret oyunu").
- Görsellerin yapay zekâ ile üretildiği kabul edilir; üretici araç ve kullanım şartları sahip tarafından ayrıca kayda geçirilmelidir (açık konu).
- `../drafts/` içindeki `boat` ve `sled` görselleri codex-imagegen (yerel Codex CLI, ChatGPT oturumu) ile üretildi; taslaktır.
- Sheet'ten kesilen 38 parça: `game/assets/imported/<ad>-<hash>/sprite.png`, `ga assets import --source-kind owner-authorized` ile kaynak manifestine (sha256, pivot) işlendi. Arka plan `game/assets/backgrounds/arena.webp` (sheet kırpımı) ve `cover.webp` (master küçültmesi) manifestte elle kayıtlı. Kesme: elle kutular + kenardan taşma doldurma ile arka plan silme.
