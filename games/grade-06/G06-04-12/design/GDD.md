# Monster Challenge — tasarım v0.1 (2026-12-24)

**Durum:** oynanabilir sürüm, `in_development`. Öğretmen incelemesi, gerçek SM-X810 ve öğrenci denemesi yapılmadı.

## Kaynak fikir
Oyun sahibinin verdiği ekran görüntüsünün düzeni ve oynanışı istendi: solda çoktan seçmeli soru kartı, sağda beş sıralı bahçe, altta bitki kartları, güneş, son dalga. Kalpler sahibin 2026-12-24 isteğiyle kaldırıldı. Düzen ve oynanış korundu. Ad, karakter, düşman, arka plan, ses ve metin bu proje için üretildi; Plants vs. Zombies'e ait hiçbir varlık yok.

## Rol
Çamurcuklar kirli ayaklarıyla temiz eve girmek istiyor. Öğrenci İngilizcesiyle bahçeyi korur.

- Bitkiler: Nar Topçusu (100, ateş eder), Işık Lalesi (50, güneş üretir), Kabak Bekçi (50, yolu kapatır).
- Çamurcuklar: Mimi 40 cm, Bobo 65 cm, Gogo 95 cm, Lulu 120 cm. Kartlarda bu boylar gerçek oranda çizilir.

## Döngü
Soruyu oku → A/B/C seç. Doğruysa +50 güneş ve bütün narlar ateş eder; yanlışsa narlar bekler, çamurcuklar bir adım atar ve neden açıklanır → istersen bitki dik → sonraki soru. Son üç soru son dalgadır; ardından sürü otomatik oynar.

Süre baskısı yok: bahçe yalnız cevapla ilerler. Kapıya varan çamurcuk sıranın başına döner; nar dikilmeyen sıra temizlenmez ve bölüm sonunda söylenir. Bölüm geçişi yalnız cevaplara bağlıdır.

Üç cevap hareketi: A/B/C kartı; **bahçede doğru canavara dokunma** (Tap the heaviest one); **kelime taşlarıyla cümle kurma** (bir taş fazla).

## Öğretim
| Bölüm | Aşama | Konu |
|---|---|---|
| 1 | model | -er than |
| 2 | guided | the -est, yazım |
| 3 | guided | more/most, better/best, worse/worst |
| 4 | partial | has/have got, whose, eşya ve kişilik sözcükleri |
| 5 | independent | karma |
| 6 | transfer | zincir çıkarım, bozuk cümle, sahibi belirsiz eşya |
| 7 | exam | düz ekran; ipucu, bahçe ve doğru/yanlış bilgisi yok |

- Yanlış sorunun yerine aynı beceriden farklı bir soru eklenir (en çok 3; sınavda yok).
- Sonraki bölüm: ilk denemede ≥%80 veya üçüncü tur. Ustalık yıldızı: ipucusuz ve hatasız.
- Hata kodu → bölüm eşlemesi `masal.json` içinde.

## Bilinen açıklar
- `ga validate` world: soru kartı ekranın üçte birini kaplar ve cevaplar karttadır. Referans düzenin gereği.
- MEB sorusu yok; sorular özgündür.
- Soru havuzu şablonludur; elle yazılmış 150+ görev hedefi karşılanmadı.
