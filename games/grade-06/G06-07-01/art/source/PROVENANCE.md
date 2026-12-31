# Görsel kaynak kaydı (G06-07-01)

Araç: codex-imagegen (ChatGPT oturumlu Codex CLI), 2026-12-26, sira.sh codex kuyruğunda teker teker. İstemler `art/imagegen-1…9.json`, ham çıktılar `art/drafts/`, kesim ve eflatun zemin temizliği `art/cut.py`, dosya özetleri `game/assets/manifest.json`. İstemlerde kişisel veri, gerçek kişi, marka yok; karakterler özgün.

Altı işte (cast1.png, bg-school.png, bg-garden.png, devcards.png, bg-fair.png, emblems.png) sarmalayıcı `result.png` dosyasını Windows izin hatası yüzünden okuyamadı; görseller aracın kendi çıktı klasöründen (`~/.codex/generated_images/`) zaman sırasına ve görsel denetime göre elle kopyalandı.

PC Builder (github.com/Wissemm697/pc-builder, MIT) yalnız web üzerinde okundu; ondan kod, model, görsel ya da metin alınmadı. Parça modelleri `game/view3d.js` içinde kodla çizilir. Three.js r187 (MIT) depodaki G06-01-17 paketinden kopyalandı. Sesler oyunda WebAudio ile üretilir.

2026-12-27: `imagegen-14.json` (altı boyalı fuar standı, stalls.png) ve `imagegen-15.json` (gece koridoru, bg-corridor.png). Aynı kurallar: kişisel veri, marka, yazı yok.

2026-12-27 (boyalı eşyalar): `imagegen-16.json` (yalaklar, posta kutuları, kovan; props1.png), `imagegen-17.json` (beşik, çamaşır makinesi, kapılar, duvar rafı, çatılı kutu; props2.png), `imagegen-19.json` (sera, direk, kaide; props3.png). Biçem başvurusu olarak yalnız bu oyunun kendi üretimi `cast2.png` verildi. Lisans: LicenseRef-Codex-ImageGen (`masal.json`, `game/assets/manifest.json`). props3 için ilk deneme zaman sınırında yarıda kesildi, çıktısı kullanılmadı; istem kenar payı cümlesiyle yeniden yazıldı.

2026-12-30 (kalan düz eşyalar ve L02–L03): `imagegen-22.json` (ağıl kapısı, kümes, su birikintisi, merdiven, radyo, televizyon, kitap, çamaşır ipi, rüzgâr, su deposu; props4.png), `imagegen-21.json` (elma sandıkları, yaprak, karga, ambulans, araç, yaban domuzu, vazo, taş yol; props5.png). `imagegen-20.json` denemesi resmi dosyaya yazamadı (araç hatası); aynı istem `imagegen-22.json` ile yeniden çalıştırıldı. `prop-tank-empty.webp`, az sulu depo resminden `art/cut.py` ile türetildi. Biçem başvurusu yalnız bu oyunun kendi üretimi (`cast2.png`, `props1.png`). Lisans: LicenseRef-Codex-ImageGen.

2026-12-31: `imagegen-23.json` (akvaryum, fırın, kiler dolabı, bisiklet, vitrin, pencere; props6.png). Aynı kurallar; lisans LicenseRef-Codex-ImageGen.
