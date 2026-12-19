# Kuvvet Arenası görsel kaynakları

- `master_v1.png`: ana tanıtım görseli. Sağlayan: proje sahibi, 2026-12-15, sohbet eki ve Downloads dosyası `e08703c2-a39c-4d43-ac2e-acc6815a0d1a.png`.
- `sheet_v1.png`: oyun sprite sheet'i. Sağlayan: proje sahibi, 2026-12-15, sohbet eki ve Downloads dosyası `924118c1-322f-4792-a0df-587c9119e9d2.png`.
- Proje sahibi bu görsellerin oyunda kullanılmasını sohbette açıkça istedi ("bu gorselleri kullanarak uret oyunu").
- Görsellerin yapay zekâ ile üretildiği kabul edilir; üretici araç ve kullanım şartları sahip tarafından ayrıca kayda geçirilmelidir (açık konu).
- `../drafts/` içindeki `boat` ve `sled` görselleri codex-imagegen (yerel Codex CLI, ChatGPT oturumu) ile üretildi; taslaktır.
- Sheet'ten kesilen 38 parça: `game/assets/imported/<ad>-<hash>/sprite.png`, `ga assets import --source-kind owner-authorized` ile kaynak manifestine (sha256, pivot) işlendi. Arka plan `game/assets/backgrounds/arena.webp` (sheet kırpımı) ve `cover.webp` (master küçültmesi) manifestte elle kayıtlı. Kesme: elle kutular + kenardan taşma doldurma ile arka plan silme.

## 3D görünüm pilotu — codex-imagegen (2026-12-19)
- Araç: codex-imagegen skill V4.1 (`scripts/run.py`, yerel Codex CLI, ChatGPT oturumu; doctor: AUTH OK). Ücretli API / başka sağlayıcı yok.
  Sahip talimatı (2026-12-19, ana oturum üzerinden): 3D Kuvvet Arenası için gerekli görseller codex-imagegen ile üretilsin.
- Manifest: `art/drafts/imagegen-3d-20261219.json` (9 iş: 3 fon panoraması, 3 zemin, 1 pist, 2 sandık yüzü). Referanslar: onaylı ERA arka planları/sandık görselleri.
- Sonuç (1. çalıştırma): 3 DRAFT — `backdrop-arena.png` (sha256 fae648d8…), `backdrop-lab.png` (369654fb…), `backdrop-depot.png` (0d4a7b7d…), 1774×887 RGB.
  4. işte `BLOCKED: [Errno 13] Permission denied: ...\Temp\tmp…\result.png`; kalan 6 iş üretilmedi. 2. çalıştırma: `BLOCKED: Another generation active; rerun later`
  (o anda başka bir codex süreci çalışıyordu; kilit bayat değil, elle silinmedi).
- İçe alma: 3 fon WebP'ye çevrildi → `game/assets/era3d/backdrop-{arena,lab,depot}.webp` (manifestte sha256). Görselde metin/rakam/logo/kişi yok (temas sayfası ve oyun içi ekran görüntüsü ile denetlendi).
  Taslak statüsü: sahip görsel onayı bekleniyor. Üretici aracın kullanım şartları kaydı açık konu (yukarıdaki gibi).
- 3. çalıştırma (aynı manifest): 3 CACHED, sonra `BLOCKED: Unreconciled or modified prior job 9c5ccef171de; inspect local log/DB; no automatic retry`
  (`floor-arena` işi 1. çalıştırmadaki izin hatasıyla `BLOCKED_RECONCILE`; skill kuralı gereği otomatik yeniden deneme yok, DB elle değiştirilmedi).
- 4. çalıştırma (`art/drafts/imagegen-3d-20261219b.json`, kalan işler): `floor-lab` işi 60 sn kabuk zaman aşımıyla yarıda kesildi (ajan hatası; Codex log'unda
  `ERROR codex_core::tools::router: error=code-mode host closed its stdout`) → DB'de `RUNNING` kaldı, uzlaştırma bekliyor.
- 5. çalıştırma (b manifest, 4 iş: floor-depot, track-plate, crate-wood-face, crate-hazard-face): ilk işte yine
  `BLOCKED: [Errno 13] Permission denied: 'C:\\Users\\sekip\\AppData\\Local\\Temp\\tmprmzsh4po\\result.png'`. Aynı engel tekrar etti → kaydedildi, diğer işe geçildi.
  Toplam: 9 işten 3 üretildi (fonlar, oyunda), 6 üretilmedi. Zemin/pist/sandık yüzleri kodla çizilen dokularla kalır (yer tutucu değil, son hal olarak kodlu doku).
