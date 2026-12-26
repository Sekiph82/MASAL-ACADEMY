# Görsel kaynağı (G06-01-22)

- Araç: codex-imagegen eklentisi (yerel ChatGPT oturumu). İstemler: `art/imagegen-1.json` (4 iş) ve `art/imagegen-2.json` (1 iş: rakip takım ve seyirciler). Kişisel veri gönderilmedi.
- Kaynak oyunun (Mint Hoops) hiçbir görseli, modeli ya da sesi kullanılmadı ve istemlere verilmedi.
- Bilinen Windows sorunu: `run.py` üretimden sonra geçici dosyada `Errno 13` verip işi `BLOCKED_RECONCILE` bıraktı. Üretilen PNG, Codex'in `generated_images` klasöründen taslak yoluna kopyalandı ve eklentinin yerel iş kaydı (yalnız bu oyunun satırları) `DRAFT` + sha256 olarak işaretlendi.
- Taslaklar `art/drafts/`, kesim `python art/cut.py` -> `game/assets/art/`. Taslaklar insan onayından geçmedi.

- `hall.png` sha256 a1febc09fb09fc8379fd33332f9ff785740b9008e653de1453b9266afc3cb6f8
- `players-a.png` sha256 d1486d2278e4325f5add4e2b6c31fa2395e1bdaf02996abbed465bfe976b0ffc
- `players-b.png` sha256 569cf88f65adea7a40e8d1b0ab2984d8abd47133f201d034bf8e01a96533a8ab
- `spiker.png` sha256 3d2507f9e2efecb6a854039a25ee933fbe39e3b1fb1b1ce8c93f347bc88aefcb
- `crowd.png` sha256 d23b4544346420ed79984c0d561180d1e27a3f70f3249cb909fa057b68172581

## L05 (ikinci tur)
- `art/imagegen-3.json` (koç, defter, top arabası) ve `art/imagegen-4.json` (dört oyuncunun sakat/dinlenen duruşu; referans players-a/b).
- İki işte de `run.py` üretimden sonra `Errno 13 Permission denied` verdi. İş yeniden çalıştırılmadı; üretilen PNG `~/.codex/generated_images` altındaki en yeni klasörden taslak yoluna kopyalandı. Eklentinin yerel iş kaydına dokunulmadı.
- Kesim: `python art/cut_l05.py` (cut.py'den sonra). Taslaklar insan onayından geçmedi.
- `coach.png` sha256 32da0f3c04921fd55fe2a4349adc0a5396b29d33e00a824c482c78166f7340f2
- `rest.png` sha256 f76dd661542131da2f0456438320cd5669ccf82fc054f0736606c741ffa1d01b

- `art/imagegen-5.json` (koçun sevinen ve şaşkın yüzü; referans drafts/coach.png). `run.py` yine `Errno 13` verdi; üretilen PNG `~/.codex/generated_images` altından `drafts/coach-faces.png` olarak kopyalandı. Kesim `python art/cut_l05.py`. İnsan onayından geçmedi.
