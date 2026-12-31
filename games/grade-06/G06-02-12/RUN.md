# Işık Dedektifi (G06-02-12)

Sahip: claude. Ders: Fen Bilimleri, FB.6.4.2 ve FB.6.4.1 (20 iz). Kaynak: Solstice Crypt (MIT), `game/LICENSE-SolsticeCrypt.txt`.
Durum: yapımda; 20 iz oynanır. Öğretmen, öğrenci ve SM-X810 denemesi yapılmadı.

- Birim: `npx vitest run tests/unit/games.test.ts tests/unit/games/G06-02-12.test.ts`
- Game-Anything: `node scripts/verify-games.mjs G06-02-12`
- Elle: `?seed=N` düzen sırası, `?mute` sessiz.
- Kareler: `bash <sira.sh> browser node qa/shoot.cjs` (oyun klasöründen; 1400×876 ve 1280×560, `qa/shots/`, kaynak kareleri `qa/shots/kaynak/`).
- Düzen üretimi (her iz için en az 12 denetlenmiş düzen): `node design/make-layouts.cjs` → `game/layouts.js`.
- Bütün düzenlerde etiket çakışma denetimi: `bash <sira.sh> browser node qa/layouts-check.cjs 1400|1280 [ilk] [son]`.
- 20 izin dokunuşla oynanışı, kareler ve taşma denetimi: `bash <sira.sh> browser node qa/touch.cjs <klasör> 1400|1280 [ilk] [son]`.
- Kabuk taklidi (olaylar, selam, kayıt): `node qa/host.cjs`.
- Taşınan / değiştirilen: `design/GDD.md` tablosu.
