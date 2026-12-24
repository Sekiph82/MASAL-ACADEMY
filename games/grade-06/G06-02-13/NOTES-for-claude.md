# İnceleme için notlar · G06-02-13 · tur 2

24 Aralık 2026. Yalnız oyun klasörü, içerik klasörü ve oyunun birim testi değişti. Ortak dosyalar, tasks.md ve reports/status.md güncellenmedi. Push ve dağıtım yok.

- Önerilen görev durumu **in_progress**. Bağımsız tur 2 incelemesi, öğretmen incelemesi, öğrenci denemesi ve SM-X810 kabulü bekliyor.
- Optiğin tek kaynağı `game/optics.js`. Sahne ve 2D yedek aynı `figure()` listesini çizer.
- Yeni bulmaca yazarken `sol` alanı 5° katı açılardan oluşmalı ve `budget` kadar sekme vermeli. Birim testi iki aynalılarda tek sekmelik kestirmeyi reddeder.
- İki ve üç aynalı yollar zenginleştirmedir, müfredat maddesi değildir.
- Işık bahçesi `R.garden(seed, önceki)` ile üretilir, çekirdek adımlarının dışındadır ve kayda yazmaz. Yalnız oyun bitince açılır.
- `qa/report.py` kaldırıldı. Eski akışın raporunu üretiyordu.
- Kapsam dışı kalanlar: izinli MEB değerlendirmesi, ön testle atlama, 150–200 görevlik havuz.
