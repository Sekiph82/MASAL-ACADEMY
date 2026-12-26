# Görsel kaynak kaydı (G06-07-01)

Araç: codex-imagegen (ChatGPT oturumlu Codex CLI), 2026-12-26, sira.sh codex kuyruğunda teker teker. İstemler `art/imagegen-1…9.json`, ham çıktılar `art/drafts/`, kesim ve eflatun zemin temizliği `art/cut.py`, dosya özetleri `game/assets/manifest.json`. İstemlerde kişisel veri, gerçek kişi, marka yok; karakterler özgün.

Üç işte (cast1.png, bg-school.png, bg-garden.png) sarmalayıcı `result.png` dosyasını Windows izin hatası yüzünden okuyamadı; görseller aracın kendi çıktı klasöründen (`~/.codex/generated_images/`) zaman sırasına ve görsel denetime göre elle kopyalandı.

PC Builder (github.com/Wissemm697/pc-builder, MIT) yalnız web üzerinde okundu; ondan kod, model, görsel ya da metin alınmadı. Parça modelleri `game/view3d.js` içinde kodla çizilir. Three.js r187 (MIT) depodaki G06-01-17 paketinden kopyalandı. Sesler oyunda WebAudio ile üretilir.
