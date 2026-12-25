# Görsel kaynakları (2026-12-24)

Bütün resimler bu oyun için Codex ImageGen (ChatGPT oturumu, ücretli API yok) ile üretildi. İstemler: `art/imagegen-1.json`, `art/imagegen-2.json`, `art/imagegen-3.json`. Ham çıktılar: `art/drafts/`. Kesim: `art/cut.py` → `game/assets/img/*.webp`; sha256 değerleri `game/assets/manifest.json` içinde.

- worm.png: Kıtır (6 yüz, gövde, kuyruk) · blots.png: Damla, Leke, Kıvrık, Pıtır (uyanık ve şaşkın) · props.png: fener, hokka, masa, mum, yıldız, eğrelti
- friend.png: Baykuş (ipucu veren ve lekeleri kovan arkadaş; worm.png yalnız boyama üslubu için başvuru)
- dostlar.png: zıt anlam fenerinde sözcük taşıyan dört dost: Sayfa, Işıltı, Turna, Tüy (ikişer kanat duruşu, `art/imagegen-4.json`, 2026-12-25; friend.png ve props.png yalnız boyama üslubu için başvuru). `*-kuru.webp`: blots.png'nin şaşkın yüzleri, cut.py'de griye çevrildi
- books.png, floor.png, hall.png: raf kitapları, halı, salon · cover.png: kapak (worm.png ve blots.png başvuru verildi)

Phaser "Pacman" örneğinden hiçbir resim, ses, yazı tipi, atlas veya harita alınmadı. Sesler `game/ses.js` içinde WebAudio ile üretilir; ezgi özgündür.
