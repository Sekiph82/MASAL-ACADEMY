# Işık Dedektifi (G06-02-12)

Sahip: claude. Ders: Fen Bilimleri, FB.6.4.2 (1.-6. izler). Kaynak: Solstice Crypt (MIT), `game/LICENSE-SolsticeCrypt.txt`.
Durum: yapımda; 20 izin 6'sı oynanır. Öğretmen, öğrenci ve SM-X810 denemesi yapılmadı.

- Birim: `npx vitest run tests/unit/games.test.ts tests/unit/games/G06-02-12.test.ts`
- Game-Anything: `node scripts/verify-games.mjs G06-02-12`
- Elle: `?seed=N` düzen sırası, `?mute` sessiz.
- Kareler: `bash <sira.sh> browser node qa/shoot.cjs` (oyun klasöründen; 1400×876 ve 1280×560, `qa/shots/`, kaynak kareleri `qa/shots/kaynak/`).
- İz 2-6 kareleri ve taşma denetimi: `bash <sira.sh> browser node qa/shoot-levels.cjs <klasör> 1400|1280 [2,3,…]`.
- Kabuk taklidi (olaylar, selam, kayıt): `node qa/host.cjs`.
- Taşınan / değiştirilen: `design/GDD.md` tablosu.
