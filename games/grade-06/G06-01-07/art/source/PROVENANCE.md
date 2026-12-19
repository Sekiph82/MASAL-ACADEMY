# PROVENANCE — G06-01-07 Pizza İmparatorluğu 3D görselleri (2026-12-19)

- Araç: `codex-imagegen` (yerel Claude Code oturumu → yerel Codex CLI, ChatGPT oturumu, built-in `$imagegen`). Ücretli API, başka sağlayıcı, prosedürel yedek yok. `run.py doctor`: `AUTH OK`.
- Sahip izni: sahip talimatı 2026-12-19 ("codex imagegen skill ini kullanarak oyunlar icin gerekli olan gorselleri urettirmeyi unutma"); MASAL-ACADEMY `profiles.json` izin listesinde.
- Manifest: `art/drafts/imagegen-3d-20261219.json` (6 iş, referans yok, prompt'ta kişi/öğrenci verisi yok; her prompt'ta "no text/numbers/logos/real people/UI/scales").
- Taslaklar: `art/drafts/imagegen-3d-20261219/*.png` (6/6 gerçek üretim).
- Çalıştırma kaydı (dürüst not): `run.py` 6 işin 2'sini kendi kaydetti (`pizza-round.png`, `card-customers.png` → `DRAFT`). 4 işte (`pizza-tray`, `tex-wood`, `tex-tile`, `backdrop-kitchen`) Codex görseli üretti ve `result.png`'ye kopyaladı, ancak koşucu dosyayı okurken `[Errno 13] Permission denied` verdi (Windows geçici dizin kilidi) ve işi `BLOCKED_RECONCILE` yaptı. Bu 4 iş, koşucunun yerel günlüğünde (`~/.codex-imagegen/<anahtar>.log`) adı geçen gerçek Codex çıktısından (`~/.codex/generated_images/.../exec-*.png`) taslak klasörüne kopyalanarak ve SQLite kaydı `DRAFT` + sha256 ile güncellenerek elle uzlaştırıldı. Hiçbir görsel yeniden çizilmedi/üretilmedi.
- Kesme: `art/cut/cut.py` (yalnız kırpma, ölçekleme, daire dışı dolgu, krom anahtar) → `game/assets/pizza3d/*.webp`; kayıt `art/cut/cut-manifest.json` (kaynak ve çıktı sha256).
- Oyunda kullanılan: pizza-round, pizza-tray, tex-wood, backdrop-kitchen, card-customers. Kullanılmayan taslak: `tex-tile.png` (arka plan panosu duvarı zaten içerir; ikileme olmasın diye alınmadı).
- Lisans kaydı: `LicenseRef-OpenAI-Output` (OpenAI Kullanım Koşulları; çıktı hakları kullanıcıda). Üretici aracın kullanım şartlarının çocuk eğitim ürünü için hukuki teyidi **açık konu** (sahip/hukuk).
- Durum: TASLAK — oyunda ekran görüntüsü + yakınlaştırma ile denetlendi (`reports/evidence/shots/G06-01-07-3d/`); sahip onayı bekliyor.
