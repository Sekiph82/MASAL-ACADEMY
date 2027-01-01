# Işık Dedektifi · tasarım

## Fikir
Fenerli Koy'un ışıkları söndü. Elde yalnız deniz fenerinin lambası ve pirinç aynalar var. Dedektif Lodos, fener bekçisi Rüstem Reis ve kedi Kömür karanlıkta kalan yerlere ışık taşır. Karanlık yer önce görünmez; ışık varınca ortaya çıkar.

## Kaynak
Solstice Crypt (MIT, commit 5dc806889f2696a10481a7e5df3b5d346d89a713). Oyun hissi korunur: ızgaralı tahta, dokununca dönen aynalar, lambadan hedefe uzanan parlak ışın, kendi bulmacanı kurma (Creative Lab, sonraki adım).

| Kaynakta | Bizde |
|---|---|
| BFS ışın izleyici (`updateBeams`), ziyaret kümesi, 500 parça sınırı | `game/optics.js` içine taşındı |
| Ayna yalnız "/" veya "\\", 90° döner | Her açıda durur; 15° adımla döner; yansıma r = d − 2(d·n)n |
| Alıcı, duvar, verici, karo listesiyle seviye | Hedef, sandık, fener lambası; aynı düzen |
| Canlı ışın: çevirdikçe görünür | Lamba sönük; önce tahmin, sonra tek yakış |
| Ortam müziği ve sentez sesler | Aynı kurgu, yeni tınılar ve dalga sesi (`audio.js`) |
| Terminal görünümü, Turing/bayram metinleri | Gece kasabası, kendi hikâyemiz |
| Prizma, renk süzgeci, ışınlanma kapısı, süreli kayma | Çıkarıldı (fizik dışı ya da başka oyunun konusu; süre baskısı yok) |
| Paylaşım kodu | Sonraki adımda da yok: bulmaca yalnız cihazda kalır, ad yazılmaz |

## Döngü
Bak (lamba sönük, ışığın yalnız ilk aynaya kadar yolu kesikli) → çiz ya da kur → feneri yak → ışık ilerler, her aynada tınlar, açı yayları çıkar, karanlık yer görünür → tutmadıysa neden sorulur → aynı beceri yeni bir düzende gelir.

## 2.-6. izler

Her iz ayrı bir liman yeri ve ayrı bir eylemdir (`BECERI.md`): tersten çizim, ayna kurma, yanlış tebeşiri silme, notu çevirme, ortak ayna. Her izde bir yardımlı, bir yardımsız düzen vardır. Yanlış yakışta gerçek ışık ve çocuğun çizgisi yan yana kalır; çocuk işaretli aynanın normalini kendisi çizmeden geçemez. Yanan ışığın geçtiği yerler aydınlık kalır.

## 1. iz (oynanabilir dilim)
1. **Örnek:** feneri yak, normali ve iki açıyı gör, aynayı çevirip üç ölçümü deftere yaz.
2. **Yardımlı:** normal ve gelme açısı yazılı, açıölçer açık; yansıyan ışını parmakla çiz.
3. **Kendi başına:** önce normali çiz (açıölçer ona oturur), sonra yansıyan ışını çiz.
4. **Yeni durum:** duvarın arkasındaki kedilere iki aynayla ışık ulaştır; her aynanın normali görünür, ışın görünmez.

Yanlışta: neden sorusu → yardımlı yeni düzen → yardımsız bir düzen daha. Atlama yok. Süre yok.

## Parmak hatası
Aynanın dibindeki kısa dokunuş çizgi çizmez. Çizgi 5° adıma oturur, ışın için ±5°, normal için ±10° kabul edilir. Yakmadan önce istendiği kadar yeniden çizilir; ↺ ↻ ile ince ayar yapılır.

## Görünüm
Tam tepeden: eğik bakış açıları bozar ve öğrenci açıyı ekranda ölçer. Derinlik boyalı kasaba, gölgeler, karanlık örtüsü ve ışığın açtığı sıcak boşluklarla verilir. Işın üst üste ışıma katmanları ve içinde toz zerreleri.

ERA grafik: `configureCanvas2D` ve `summarizeFrameTimes` kullanıldı. Ağ tabanlı 3D teknikleri (normal haritası, gölge haritası, ACES, yansıma, sis, hareket bulanıklığı) N/A: oyun 2B tuval; renk ve açı doğruluğu için ton eşleme yok.

## Sonraki izler
`LEVEL_PLAN.md`. Yaratıcı laboratuvar 20. izdir.

Lamba ve ayna kolları dünyanın üstünde durur (lambaya dokun = yak; aynaya dokun = çevir).

## İz 7-20 (2026-12-31)
Vaka kuralları `game/cases.js` içinde; her vaka tek bir iş ister (liste: BECERI.md). Yardımsız tur sayıları değil durumu değiştirir. Yanlışta sıradaki deneme öbür durumla ve yardımla gelir. Kayıt sürümü 3.

## Tek dosya (2027-01-01)
Fener karardı; biri aynaları oynattı. Her izde yapılan fizik işi kanıt panosuna bir ipucu yazar, liman haritasında o yer yanık kalır. Şüpheliler (Çırak, Camcı, Saatçi, Balıkçı) ışığın yolu ve yüzeyin türüyle elenir. 10. izde dönüş: aynalar saklamak için değil onarmak için oynatılmış. 20. izden sonra suçlu ve en güçlü kanıt seçilir, iki yardımsız kâğıt çizimi yapılır; son: çırak aynayı kazayla kırmış, yerine pürüzlü levha koymuş.
Karakterler olaya katılır: kedi Kömür doğru cevapta ışığın vardığı yere koşar, Lodos ışığın vardığı yeri gösterir ve yanlışta başını sallar.
Yeni işler: 3. iz pencere ve gelme açısı tahmini; 14. iz kırık-leke eşleme; 20. iz kur, kaydet, çöz, yeniden aç.

## Sahneler (2027-01-01, ikinci tur)
Liman haritası (boyalı, 20 yer): çözülen yer ışık alır, parlak ışın sıradaki yere yürür. Mantar pano: dört şüpheli portresi, büyük yeni ipucu, küçük eskiler. 6, 11 ve 18. izde şüpheliyi çocuk eler: çizili gelen ışın ve normalden yansıyan ışının gideceği yeri seçer. Karar: suçlu, sonra onu gösteren üç ipucu. Kapanış: bütün liman aydınlık, fenerde çocuğun son aynasının açısı; "Haritaya dön" ile tek yer yeniden oynanır. 15. izde Reis kürek çeker, 10. izde kedi yedek aynayı iter.
Görseller: art/job-harbourmap.json, job-suspects.json, job-clues.json (Codex ImageGen).

## Dava (2027-01-01, üçüncü tur)
Açılış üç resim: fenerin aynası kırıldı, yerine pürüzlü levha takıldı, anahtar dört kişide; her biri yer ve ışık üstüne bir söz söyledi. 6, 11, 18. izde ve en sonda çocuk o izin limandaki aynasından yansıyan ışını çizer (5° kesinlik, harf yok, kişinin yeri önceden belli) ve sözün ışığa uyup uymadığını söyler. Saatçi, Balıkçı, Camcı'nın sözü uyar; Çırağın 'tavan arasında ışık yoktu' sözü uymaz. Sonra altı kanıt kartından üçü iğnelenir (yanlış kart nedeniyle birlikte kalır), Çırak kazayı anlatır, Lodos ve Reis teşekkür eder. Dosyaya üç çizim: düz, eğik, pürüzlü yüzey (üç paralel ışın, üç normal); 45° gelme yok; neden yanlışsa yalnız neden yinelenir. Kayıt sürümü 7. (Önceki 'Sahneler' bölümündeki şüpheli ve karar akışının yerine geçer.)

## Dava (2027-01-01, dördüncü tur)
- Olay: saat dokuzda fener son kez parladı, o anda aynası kırıldı; kıran o sırada fenerdeydi. Dört kişi nerede olduğunu ve parıltıyı görüp görmediğini söyler. Üç söz ışığa uyar, Çırağınki uymaz.
- Seçim: suçlu hep Çırak (kapanış onun anlatımıdır); sınama sırası kayda göre karışır (6, 11, 18. izler ve dosya sonu), uymayan sözün yeri ve evet/hayır dizisi değişir.
- Söz sınaması: aynanın çevresinde birbirinin aynısı duraklar; kişinin durağı ancak ışın gönderilince açılır. Durağın ortasına nişan almak tam açı vermez. Her yanlışta aynı yerin başka aynası: lamba, eğim, yön değişir.
- Dosya sonu: önce kişi, sonra üç kart. Sınavda yanlış neden yeni çizim getirir.
- “Fener” yalnız deniz feneridir; elde tutulan “el lambası / lamba”.
- Eski kayıt (6, 7): açılış bir kez gösterilir, aynı yerden sürer (sürüm 8).
