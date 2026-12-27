# Görsel kaynak kaydı

Araç: codex-imagegen (ChatGPT oturumlu Codex CLI), 2026-12-26. İstemler: `art/imagegen-1.json` (dört sahne), `art/imagegen-2.json` (karakterler, tezgâh). Ham çıktılar `art/drafts/`; kesim ve yeşil zemin temizliği `art/cut.py`. Dosya özetleri `game/assets/manifest.json` içindedir. İlk karakter denemesi araç hatasıyla yarım kaldı (zemin saydam değildi); o görsel kullanılmadı.

PhET'ten ya da başka bir oyundan görsel, ses veya kod alınmadı (bkz. `design/KAYNAK.md`). Sesler oyunda WebAudio ile üretilir.

2026-12-26, ikinci tur: anne ve bebek pozları (`cast3.png`, istem `art/imagegen-3.json`, başvuru `ref-baby.png`) ve akşam sokağı (`street.png`, istem `art/imagegen-4.json`). Araç iki işte de görseli üretti, fakat sarmalayıcı `result.png` dosyasını Windows izin hatası yüzünden okuyamadı; dosyalar aracın kendi çıktı klasöründen (`~/.codex/generated_images/`) elle kopyalandı.

2026-12-27: Karanlık Şehir sokağı. Gece görünümü `town2-night.png` (istem `art/imagegen-5.json` ile ilk taslak, `imagegen-7.json` ile alçak yapılara çevrildi), ışıklı görünümü aynı görsel başvuru verilerek `town2-lit.png` (`imagegen-8.json`). `town-night.png` ve `town-lit.png` (`imagegen-6.json`) ilk taslaktır; oyunda kullanılmadı, depoya da eklenmedi. Sarmalayıcı yine `result.png` izin hatası verdi; dosyalar aracın çıktı klasöründen kopyalandı. Görsellerde yazı, rakam ve kişi yoktur.

2026-12-27, üçüncü tur: ikinci sokak (antikacı, üç direk, müzik büfesi). Gece görünümü `street2-night.png` (istem `art/imagegen-9.json`, başvuru `town2-night.png`), ışıklı görünümü aynı görselden `street2-lit.png` (`imagegen-10.json`). Araç çıktıları yine kendi klasöründen kopyalandı. Görsellerde yazı, rakam ve kişi yoktur.
