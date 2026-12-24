# Görsel ve ses kaynağı

- Bütün resimler bu oyun için yerel Codex ImageGen ile (sahibin ChatGPT oturumu) üretildi. İstemler `art/manifests.py`, iş listeleri `art/imagegen-*.json`. İstemlerde kişisel veri yok.
- Hayal ikizleri (`*_dus`) kendi gerçek resimlerinin düzenlenmiş hâlidir; başka kaynaktan resim kullanılmadı.
- Çalıştırıcı çoğu işte resmi ürettikten sonra Codex'in geçici `result.png` kopyasını okuyamadı (`BLOCKED: [Errno 13] Permission denied`). Bu durumda `art/generate.py` aynı işin özgün çıktısını `~/.codex/generated_images/<iş>/` klasöründen aldı. Çalıştırıcının iş kaydında bu işler BLOCKED görünür.
- `art/cut.py` düz magenta zemini saydamlaştırır, WebP yazar ve her dosyanın özetini `game/assets/manifest.json` içine koyar.
- `sahnelik.png` (altı yanlış kart nesnesi) `nesneler.png` içindeki aynı nesnelerin daha büyük yeniden çizimidir; küçük olanlar kullanılmaz.
- Sesler `audio/recipes.json` tariflerinden masal-sfx ile üretildi. Müzik dört özgün cümleden (`audio/music.json`) `audio/make_music.py` ile birleştirildi; insan kulağıyla dinlenmedi.
- Yazı tipi: Atkinson Hyperlegible Next (OFL-1.1), ortak iskeletten.
- Özgün PNG taslakları (`art/drafts/`, toplam yaklaşık 70 MB) yalnız yerelde durur, depoya konmadı. Oyundaki WebP dosyaları ve taslak özetleri manifestte.
