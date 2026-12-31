# Görsel ve ses kaynağı (G06-06-07)
- Görseller: yerel Codex ImageGen (ChatGPT oturumu), tek tek; `imagegen-1.json` (betik `mk.py`) ve `imagegen-2.json`, 2026-12-31. İstemlerde kişisel veri yok; referans görsel kullanılmadı. 5-20. level ve harita görselleri `imagegen-3.json` (betik `mk3.py`). Kesim: `cut.py`, `cut3.py`.
- Özgün karakterler: mahalle gönüllüsü çocuk, Rafet Dede, Nermin Abla, Deniz, kedi yavrusu ve annesi. Hiçbir oyunun ya da çizgi filmin karakteri, adı ya da çizimi alınmadı.
- Peygamber, kutsal kişi, melek çizilmedi.
- kucak/çağır/bekle/zil simgeleri ve büyüteç: oyunun kendi SVG'si.
- Sesler: `tools/skills/masal-sfx` ile sentez (`recipes.json`, çekirdek kümeden 9 ses; altyazılar oyuna özgü). İnsan dinleme incelemesi yapılmadı.
- Yazı tipi: Game-Anything flat-vector paketinin `display` yazı tipi (OFL, `game/assets/fonts/OFL.txt`).

## 3B sürüm (31 Aralık)
Ada, ev, ağaç, eşya, karakter geometrileri ve dokuları kodla yapılır (`game/world.js`, `game/kid.js`; kid.js G06-10-01'deki kendi çalışmamızın kopyasıdır, bıyık, etek ve taşıma pozu eklendi). Three.js `game/assets/three` (MIT, G06-02-13 kopyası). Oyun yerleşim düzeni: THIRD_PARTY/boulder-cove-LICENSE.
