# Devre Mühendisi: kalan leveller (2026-12-31)

Kural: `docs/GOREV_HEDEFI.md` "Önce bütün oyunlar". Oyun 20 farklı görevde durur; aşağısı plandır, yazılmadı.
Kodlar: **62** = FB.6.6.2 (`G6-FEN-31`: boy, dik kesit alanı, cins), **63** = FB.6.6.3 (`G6-FEN-32`: ayarlanabilir direnç). Formül, Ohm Yasası, hesap yok.

## Sayım (hedef 180)

| Kalem | Sayı |
|---|---|
| Oyundaki farklı görev: vardiya 7, kapalı kutu 3, loş cadde 3, müzik büfesi 4, ölçüm defteri 3 | 20 |
| Kalan farklı görev (8–20. bölümler) | 37 |
| Tekrar (aynı düşünme, yeni durum; yalnız kendi bölümünde, art arda) | 98 |
| Usta sınavı (oyunda) | 3 |
| MEB sorusu (listede; bağlanmadı) | 22 |
| **Toplam** | **180** |

Her yeni bölüm: 1. iş gösterimli, 2. hatırlatmalı, sonrası yardımsız. Atlama yok. Yanlışta önce neden, sonra benzeri.

## Yapılan bölümlerin kalan tekrarları (33)

| Bölüm | Tekrar | Nasıl değişir |
|---|---|---|
| 1 Boy ve kalınlık (T1, T2, T5) | 5 | oda/eşya, başlangıç teli, istenen yön, sabit kıskacın yeri |
| 2 Cins ve adil yarış (T3, T4) | 5 | raftaki makaralar, istenen parlaklık basamağı, yuva sırası |
| 3 Reosta ucu ve sıralama (T6–T8) | 4 | takılı uç, sürgü yönü, sıralama takımı |
| 4 Kapalı kutu | 5 | saklı özellik, cevabın yeri, yanıltıcı makaralar |
| 5 Loş cadde | 5 | suçlunun yeri ve nedeni (boy, kalınlık, cins), yedekler |
| 6 Müzik büfesi | 4 | cihaz (lamba, radyo), sağa artsın/azalsın, aralık |
| 7 Ölçüm defteri | 5 | sorulan özellik, sayılar, cevabın yeri, yanlış kaydın yeri |

İlk üç bölüm henüz tek vardiyadır; tekrarlarla birlikte üçe ayrılır, tekrar kuralı onlara da uygulanır.

## Kalan 13 bölüm

Sütunlar: eylem · örnek · doğru cevap/ölçüt · hata kodu (neden) · tekrar değişimi · görsel ve ses.
Her bölümde ses: kablo/yerleştirme tıkı, doğruda üç notalı çıkış, yanlışta iki notalı iniş (oyundaki tonlar); ayrıca yazılanlar.

### 8. Sütun grafiği (62) — 3 farklı, 5 tekrar
1. Grafikten teli bul · "En sönük ışığı veren tel hangisi?" dört sütun · en kısa sütunun makarası · `E_GRAFIK` (yüksek sütunu çok direnç sanmak: sütun ışığı gösterir).
2. Grafikten değişkeni bul · üç sütun yanında üç tel; "Bu grafikte ne değiştirilmiş?" · boy · `E_DEGISKEN` (sabit kalan özelliği seçmek).
3. Grafiği devreyle eşle · üç lamba, iki grafik · lambaların sırasını veren grafik · `E_ESLE` (sırayı ters okumak).
- Tekrar: özellik (boy/kalınlık/cins), soru yönü (en parlak/en sönük/ortanca), sütun sırası.
- Görsel: defter sayfası, renkli sütunlar. Ses: sütun yükselirken kalem hışırtısı.

### 9. Grafiği sen çiz (62) — 3 farklı, 5 tekrar
1. Ölç ve yerleştir · üç teli sırayla tak, her ışığı kendi sütununa sürükle · sütun yüksekliği lambayla aynı · `E_SUTUN` (başka telin sütununa koymak).
2. Sırayı önce tahmin et · boş sütunları sürükleyip diz, sonra dene · tahmin sırası = ölçüm sırası · `E_TAHMIN` (uzun teli parlak sanmak); yanlışta ölçüp düzeltir.
3. Eksik sütunu tamamla · dört telden üçü çizili; dördüncünün boyunu seç · komşu iki sütunun arasında doğru basamak · `E_ARA` (sıranın dışına koymak).
- Tekrar: tel takımı, sürüklenen sütun sayısı, eksik sütunun yeri.
- Görsel: kareli kâğıt, sürüklenen sütun. Ses: kareye oturma tıkı.

### 10. Deneyi tasarla (62) — 3 farklı, 5 tekrar
1. Makaraları seç · "Kalınlığın etkisini göster" · yalnız kalınlığı farklı iki-üç makara · `E_ADIL` (iki özelliği birden değiştirmek).
2. Sabitleri işaretle · değişen / aynı kalan / gözlenen kartlarını yerlerine koy · cins değişen; boy, kalınlık, pil aynı; parlaklık gözlenen · `E_ROL` (gözleneni değiştirilen sanmak).
3. Soruyu seç · kurulmuş düzenek verilir; "Bu düzenek hangi soruyu yanıtlar?" · boy sorusu · `E_SORU` (sabit tutulan özelliği sorulan sanmak).
- Tekrar: incelenen özellik, raftaki tuzaklar, kart sırası.
- Görsel: deney tahtası, üç etiket. Ses: kart bırakma.

### 11. Kedinin karıştırdığı deney (62) — 3 farklı, 5 tekrar
1. Bozan teli değiştir · üç tezgâhtan birinde boy farklı · onu aynı boyla değiştir · `E_KARISIK` (bozanı değil doğru teli değiştirmek).
2. Sonucu geçersiz say · kedi pili de ekledi; "Hangi yarış sayılmaz?" · pil sayısı farklı olan · `E_PIL` (parlaklığı yalnız tele bağlamak).
3. İki karışıklığı bul · boy ve cins birlikte karışmış · iki değiştirme · `E_EKSIK` (birini düzeltip durmak).
- Tekrar: karışan özellik, tezgâh sayısı, karışıklığın yeri.
- Görsel: kedi pati izi, devrilmiş makara (yeni). Ses: kısa miyav.

### 12. Tost makinesi (62) — 2 farklı, 5 tekrar · öğretmen onayı gerekir
1. İki teli yerine koy · kablo ve ısıtıcı yuvaları · kablo: bakır kalın (direnç küçük); ısıtıcı: nikel-krom ince · `E_TERS_TEL` (kablo için dirençli tel seçmek).
2. Seçimin nedenini seç · "Isıtıcıda neden nikel-krom?" · akımı daha çok zorlar · `E_NEDEN` (en iyi iletken olduğu için sanmak).
- Akım–ısı anlatılmaz (program dışı); öğretmen onaylamazsa bölüm "uzatma kablosu seçimi" olur.
- Tekrar: araç (tost, saç kurutma, ütü), raftaki teller.
- Görsel: kapağı açık araç çizimleri; pille model, priz uyarısı. Ses: tost zıplaması.

### 13. Biten makara (62) — 3 farklı, 5 tekrar
1. Kalınlıkla telafi · istenen nikel-krom 4 birim bitti; 8 birim var · daha kalın nikel-krom · `E_TELAFI` (yalnız boya bakmak).
2. Boyla telafi · kalın tel bitti; incesi var · boyu kısalt · `E_YON` (uzatmak).
3. Cinsle telafi · bakır bitti; demir var · daha kısa ya da daha kalın demir · `E_CINS` (aynı ölçüde demiri takmak).
- Tekrar: biten özellik, örnek lambanın parlaklığı, raftakiler.
- Görsel: boş makara, örnek lamba. Ses: boş makara dönüşü.

### 14. Bilinemez mi? (62) — 2 farklı, 6 tekrar
1. Karar ver · "uzun-kalın" ile "kısa-ince" hangisi parlak? · "Bakarak bilinemez, denemek gerekir" · `E_KESTIRME` (tek özelliğe bakıp karar vermek).
2. Karışık kartlar · dört çiftten hangileri bakarak bilinir? · bütün farkları aynı yönde olan çiftler · `E_YONLER` (ters etkileri fark etmemek).
- Tekrar: karşıt özellik çifti, bilinir/bilinemez oranı yarı yarıya.
- Görsel: iki kollu terazi (yeni). Ses: terazi tıkı.

### 15. Evdeki düğmeler (63) — 3 farklı, 4 tekrar
1. Reostalı aracı bul · dimmer lamba, radyo ses düğmesi, aç-kapa anahtarı, zil · ilk ikisi · `E_ANAHTAR` (aç-kapayı ayar sanmak).
2. İçini eşle · düğme döndükçe devredeki tel uzar/kısalır; hangi konum en kısık? · en uzun tel · `E_KONUM` (uzun teli en açık sanmak).
3. İhtiyaca göre seç · "gece lambası yavaş yavaş kısılsın" · reosta; anahtar değil · `E_IHTIYAC`.
- Tekrar: araç, istenen etki, düğme yönü.
- Görsel: beş ev aracı (yeni). Ses: düğme çevirme, radyo hışırtısı.

### 16. Tiyatro ışığı (63) — 3 farklı, 5 tekrar
1. Sargıyı seç · "tam karanlığa yakın insin" · nikel-krom sargı · `E_ARALIK` (bakır sargı: aralık küçük).
2. Ucu seç · sürgü sağa gidince gün batsın · sol uç ve sürgü · `E_TERS` (sağ uç: ışık artar).
3. Başlangıç ve bitiş · istenen iki parlaklığa sürgüyü iki konuma koy · iki doğru delik · `E_KONUM`.
- Tekrar: sahne (gün doğumu, ay, fener), yön, iki parlaklık.
- Görsel: sahne perdesi (var), üç dekor. Ses: sahne gongu.

### 17. Kısılmayan lamba (63) — 3 farklı, 5 tekrar
1. İki uca bağlanmış · sürgü oynuyor, ışık değişmiyor · kabloyu bir uçtan sürgüye taşı · `E_SLIDE` (sürgü devrede değil).
2. Ters çalışıyor · sağa çekince parlıyor, istenen tersi · öteki uca tak · `E_TERS`.
3. Kopuk yol · lamba hiç yanmıyor · boşta kalan bağlantıyı bul · `E_KOPUK` (parçayı sağlam sanmak).
- Tekrar: arızanın yeri, sargı, sürgünün başlangıcı.
- Görsel: açık düğme kutusu. Ses: cızırtı, onarım tıkı.

### 18. Festival (62, 63) — 3 farklı, 5 tekrar
1. Paylaştır · üç stant, üç makara, her biri başka parlaklık ister · her standa bir makara · `E_PAYLAS` (birine uyanı ötekine vermek).
2. Sıralı ışık · soldan sağa gittikçe sönen beş ampul · direnci azdan çoğa diz · `E_SIRA`.
3. Bir stant ayarlı olsun · hangisine reosta gerekir? · ışığı gün boyu değişecek olan · `E_IHTIYAC`.
- Tekrar: istekler, raftakiler, stant sayısı.
- Görsel: festival meydanı gece/aydınlık (yeni). Ses: uzak bando.

### 19. Neden? (62) — 3 farklı, 5 tekrar
1. Gerekçe seç · iki direk, biri loş · "teli daha uzun olduğu için" · `E_GEREKCE` (görünen ama sabit özelliği neden göstermek).
2. Yanlış cümleyi düzelt · "Kalın tel direnci artırır" · "azaltır" · `E_KAVRAM`.
3. Kanıtı seç · verilen iddiayı hangi iki deney destekler? · yalnız o özelliği farklı çift · `E_KANIT`.
- Tekrar: özellik, iddianın doğru/yanlışlığı, seçenek sırası.
- Görsel: iki direk (var), konuşma balonları. Ses: balon sesi.

### 20. Usta vardiyası (62, 63; değerlendirme) — 3 farklı, 5 tekrar
1. Üç özelliği birlikte seç, yeni bağlam (köprü ışıkları) · `E_COMBO`.
2. Reostayı kur ve aralığı seç, yardımsız · `E_SLIDE` / `E_ARALIK`.
3. Adil deney tasarla ve sonucu söyle · `E_ADIL`.
- İpucu, defter ve dünya dekoru kapalı; her hata kendi bölümüne gönderir.
- Görsel: gece köprüsü (yeni). Ses: yalnız sonuç tonu.

## MEB soruları (22; metin ve görsel depoya girmez)

Fen 6, ODSGM beceri temelli `6_fen_7` — soru/sayfa/cevap: 9/5/D, 10/6/D, 12/7/B, 13/8/C, 14/8/C, 15/9/A, 16/10/D, 17/11/A, 18/11/A.
Kavrama testi 31 (cevaplar benim çözümüm, onay bekler): 1/1/C, 2/1/B, 4/1/B, 5/1/B, 6/1/A, 7/2/C, 8/2/A, 10/2/D, 12/2/A.
Kavrama testi 32 (aynı koşul): 1/1/D, 4/1/D, 5/2/B, 7/2/D.
Yeri: her bölümün sonunda 1–2 soru; 8–9. bölümler grafik/tablo sorularını, 10–11. bölümler deney sorularını, 1, 4, 5. bölümler boy–kalınlık–cins sorularını alır. Kalanı usta vardiyasından önce. Reosta (63) sorusu bulunamadı. Bağlamadan önce kullanım hakkı ve öğretmen bakışı gerekir (31/8, 7/10).
