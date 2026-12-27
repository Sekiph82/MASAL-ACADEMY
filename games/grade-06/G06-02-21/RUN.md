# Devre Mühendisi (G06-02-21)

Çıktılar: FB.6.6.2 (G6-FEN-31), FB.6.6.3 (G6-FEN-32). Durum: tek oynanabilir bölüm (beş hatırlatma işi, sekiz iş, üç durumlu usta sınavı). Tasarım: `design/GDD.md`, bölüm listesi: `design/BOLUM_PLANI.md`, kaynak oyun: `design/KAYNAK.md`.

- `game/rules.js`: saf kurallar ve direnç modeli.
- `game/main.js`: oda, lamba, tezgâh, sürükleme, ses, kayıt, MASAL köprüsü.
- `game/lab.js`: ikinci sokağın üç bölümü (kapalı kutu, loş cadde, müzik büfesi). Kayıt biçimi v3; canlı sürümün (v2) kaydı açılır.

Doğrulama (kök dizinden):

- `npx vitest run tests/unit/games.test.ts tests/unit/games/G06-02-21.test.ts`
- `node games/grade-06/G06-02-21/qa/bots.mjs`: tahmin botları
- `node games/grade-06/G06-02-21/qa/shots.mjs`: gerçek dokunuşla baştan sona, ekran ve yerleşim denetimi (`qa/shots`)
- `node games/grade-06/G06-02-21/qa/light.mjs`: oda, lamba ve oyuncu ışığının piksel ölçümü (bütün cins, kalınlık, boylar)
- `node games/grade-06/G06-02-21/qa/circuit.mjs`: her işte ve her durumda ekrandaki akım, yanan lamba ve kapalı şalter birbirini tutuyor mu; odadaki kablo oyuncunun üstünden geçiyor mu
- `npm run precheck -- G06-02-21`, `node scripts/verify-games.mjs G06-02-21`

- Oturumlar (2026-12-27): bölüm (5), sekiz iş ve sınav arasında kayıtlı durak ekranı. Eski kayıtlar: `node games/grade-06/G06-02-21/qa/saves.mjs`.
