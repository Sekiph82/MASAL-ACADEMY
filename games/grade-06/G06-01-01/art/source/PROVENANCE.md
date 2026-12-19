# PROVENANCE — G06-01-01 Faktör Fabrikası görselleri (2026-12-19)

- Araç: `codex-imagegen` (yerel Claude Code oturumu → yerel Codex CLI, ChatGPT oturumu, built-in `$imagegen`). Ücretli API, başka sağlayıcı, prosedürel yedek yok. `run.py doctor`: `AUTH OK; live generation untested`.
- Sahip izni: sahip isteği 2026-12-19 ("gerekli görselleri codex-imagegen ile üret"); MASAL-ACADEMY `profiles.json` izin listesinde.
- Manifest: `art/drafts/imagegen-20261219.json` (7 iş; referans görsel yok; prompt'larda kişi/öğrenci verisi yok; her prompt'ta "no text/numbers/logos/real people/UI/scales"). Yeniden çalıştırma manifestleri `-b/-c/-d` yalnız kalan işleri içerir (aynı prompt).
- Taslaklar: `art/drafts/imagegen-20261219/*.png` — 7/7 gerçek üretim.
- Çalıştırma kaydı (dürüst not): `run.py` 4 işi kendi kaydetti (`backdrop-factory`, `floor-factory`, `crate-wood`, `cover` → `DRAFT`). 3 alfa (saydam) işinde (`card-usta-nehir`, `card-piril`, `card-tork`) Codex görseli üretti, ancak koşucu `result.png`'yi okurken `BLOCKED: [Errno 13] Permission denied: '...\\Temp\\tmp…\\result.png'` verdi ve işi `BLOCKED_RECONCILE` yaptı (Pizza'daki aynı Windows geçici dizin sorunu). Bu 3 iş, koşucunun yerel günlüğünde (`~/.codex-imagegen/<anahtar>.log`) adı geçen gerçek Codex çıktısından (`~/.codex/generated_images/.../exec-*.png`) taslak klasörüne kopyalanarak ve SQLite kaydı `DRAFT` + sha256 ile güncellenerek elle uzlaştırıldı. Hiçbir görsel yeniden çizilmedi/değiştirilmedi; alfa kanalı gerçek (min 0).
- Kesme: `art/cut/cut.py` (yalnız kırpma, ölçekleme, kart kenarındaki yarı saydam parıltı halesinin alfa eşiğiyle silinmesi) → `game/assets/ff3d/*.webp`; kayıt `art/cut/cut-manifest.json` (taslak ve çıktı sha256).
- Oyunda kullanılan: backdrop-factory, floor-factory, crate-wood, card-usta-nehir, card-piril, card-tork. Oyunda kullanılmayan: `cover.png` (katalog kapağı adayı; kabuk entegrasyonu ayrı iş).
- Doğruluk görsele bırakılmaz: sandık sayısı, palet ızgarası, kalan, çarpan çiftleri, çit uzunlukları ve bütün yazılar kodla (Three.js/DOM) çizilir. Arka plandaki raflar bulanık; sayılabilir sandık dizisi yok (ekran görüntüsüyle denetlendi).
- Lisans kaydı: `LicenseRef-OpenAI-Output`. Üretici aracın kullanım şartlarının çocuk eğitim ürünü için hukuki teyidi **açık konu** (sahip/hukuk).
- Durum: TASLAK — sahip onayı bekliyor.
