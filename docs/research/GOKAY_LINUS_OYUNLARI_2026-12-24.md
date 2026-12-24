# Gokay Aydogan ve Linus'un oyunları: bizde ne işe yarar?

Tarih: 2026-12-24. Yöntem hep aynı: oynanış kalır; kahraman, dünya ve ad bizim olur; bilgi oyunun ana hareketini değiştirir. Oyunun üstüne soru kutusu konmaz.

## Kısa sonuç

| Oyun | Ne? | Bizdeki oyun | Durum |
|---|---|---|---|
| Pip & Pigment (Linus) | Boya dünyasında koşu | **Renk Laboratuvarı** (G06-02-14) | Yapılıyor |
| Aerie (Gokay) | Kuş olup uçma | **Coğrafya Kâşifi** (G06-05-10) | Başka ajan yapacak |
| Hanamori (Gokay) | Aksiyonlu kule savunması | **Elektrik Dedektifi** (G06-02-22) | Başka ajan yapacak |
| Liquid Bloom (Linus) | Boya döküp çiçek uyandırma | **Yaşam Bahçesi** (G06-02-09) | Başka ajan yapacak |
| Rage Room (Linus) | Kırma ve kesme fiziği | **Şekil Atölyesi** (G06-01-16) | Öneri |
| The Boy Who Spoke to the Shadows (Linus) | Gece korku oyunu | **Karanlık Şehir** (G06-02-20) | Öneri, yalnız çocuklara uygun parçalar |
| Kinetic Atlas (Gokay) | 50 etkileşimli fizik deneyi | Fikir kaynağı: 02-06, 02-12, 02-18 | Yalnız inceleme |
| OpenAI Math Explained (Gokay) | Üniversite matematiği videoları | Uyan oyun yok | Yalnız inceleme |

Aerie, Hanamori ve Liquid Bloom eşleşmelerinde vazgeçmeyi gerektiren bir sorun görmedim.

## Lisans

Kaynak: [UPSTREAM_GAMES.md](../licenses/UPSTREAM_GAMES.md). Altı zip, yazarların proje sahibine gönderdiği paketlerdir. Altısında da MIT lisansı var ve yazarın **kendi ürettiği** model, doku, görsel ve sesleri kapsıyor.

- **Kullanılamaz:** fal adı ve logosu, Suno müziği, ElevenLabs, Seedance, Kling, FLUX ve MiniMax ile üretilmiş kayıtlar, CC BY-SA şömine videosu, başkasına ait olduğu yazılan her şey.
- **Kendi lisansıyla kullanılır:** Quaternius ve Poly Haven (CC0), three.js (MIT), Rapier (Apache-2.0), yazı tipleri.
- **Kinetic Atlas ve OpenAI Math:** lisans gelmedi. Kod ve görsel alınmaz.
- Bu bir teknik okumadır, hukuki görüş değildir.

## Ölçümler

Yayındaki sayfalar, 1400×876, dokunmatik taklidi, Intel Iris Xe. **Bu, aynı anda başka işler yapan bir bilgisayardır; tablet değildir.** SM-X810'da hiçbir oyun denenmedi. Koşu hızı yalnız Pip'te ölçüldü; ötekiler açılış ekranıdır, oyun içi daha yavaş olabilir. Yükleme süresi ağa bağlıdır.

| Oyun | Yükleme | Kare hızı | En yavaş %5 | Paket boyu | Dokunma |
|---|---|---|---|---|---|
| Pip & Pigment | 2,2 sn | açılış 60, koşu 55 | 33 ms | yaklaşık 1,1 MB | Var |
| Pip, 1280×560 | 4,3 sn | açılış 58, koşu 41 | 50 ms | aynı | Var |
| Liquid Bloom | 28 sn | 46 | 33 ms | zip içeriği 4 MB | Var |
| Rage Room | 2,7 sn (oyun verisi hariç) | 60 | 17 ms | oyun verisi yaklaşık 125 MB | Var |
| Aerie | 26 sn | 44 | 67 ms | 8 MB | Var |
| Hanamori | 48 sn | 60 | 17 ms | 107 MB (tanıtım videosu dahil) | Var |
| Kinetic Atlas | 1,3 sn | 60 | 17 ms | 4 MB | Sürükleme var |
| OpenAI Math | 2,2 sn | 60 | 17 ms | açılışta 3,1 MB | Video listesi |
| The Boy… | ölçülmedi | | | kod 3 MB, model paketi zipte yok | README fare ve klavye istiyor |

## Oyun oyun

### Pip & Pigment → Renk Laboratuvarı (FB.6.4.4–6.4.6)
Koşucu, renkli yolda üç şerit arasında gider. Bizde yol karanlık geçitlerle kesilir. Öğrenci gelecek ışığın rengini öğrenir ve o ışıkta hangi taşın görüneceğini önceden seçer. Yeşil taş kırmızı ışığı soğurur, siyah görünür ve basamak olmaz. Boya silahı fenere dönüşür. Düşünürken süre akmaz. **Risk:** gölgelendiriciler ağırdır; hafif görüntü seçeneği gerekir.

### Aerie → Coğrafya Kâşifi (SB.6.2.2)
Yedi bölgede kuş uçuşu. Yeryüzü şekillerini yukarıdan tanımak ana harekete doğal olarak uyar: ipuçlarına uyan ovayı, platoyu ya da deltayı bulup oraya konmak. **Risk:** ölçülen en düzensiz kare hızı bunda.

### Hanamori → Elektrik Dedektifi (FB.6.6.1)
Altı tapınağı 24 dalgada koruyan savunma oyunu. Kuleyi çalıştırmak için devreyi iletken parçayla tamamlamak, bilgiyi savunmanın kendisi yapar. **Risk:** dalgalar düşünme süresini sıkıştırmamalı.

### Liquid Bloom → Yaşam Bahçesi (FB.6.3.2, 6.3.3)
Boya dökerek çiçek uyandırma. Boya yerine su, sıcaklık ve hava; çiçek yerine çimlenen tohum gelir. **Risk:** açılış uzun; yapay zekâ servisleriyle üretilen sesler çıkarılmalı.

### Rage Room → Şekil Atölyesi (MAT.6.3.3, 6.3.4) — öneri
Kırmak hiçbir şey öğretmez; **kesmek** öğretebilir. Müfredat, köşegenleri birbirini ortalayan dörtgenleri araçla keşfetmeyi ve dörtgen açılarını istiyor.

- **Ana hareket:** öğrenci ahşap dörtgen levhayı köşegeninden keser, parçaları çevirip üst üste koyar. Köşegenler birbirini ortalıyorsa karşılıklı parçalar tam oturur; ortalamıyorsa taşar.
- **İkinci hareket:** dört köşeyi kesip bir noktada birleştirir; köşeler bir tam açıyı, 360 dereceyi, doldurur. Üçgende üç köşe doğru açı yapar.
- **Yanlış karar:** kesmeden önce hangi parçaların eş çıkacağını söyler. Yanılırsa taşan kenar nedenini gösterir.
- **Alınacak:** düzlemle kesme (`src/physics/breakup.js`), ahşap kesit görünümü (`src/materials/`), geri alma fikri.
- **Alınmayacak:** kırma, kavga, yangın, balta, motorlu testere, müzik ve 125 MB'lık oda.
- **Dürüst not:** uyum **orta**. Kesme hareketi konuya çok iyi oturuyor, ama fizik motorunun büyük bölümü gereksiz. Kesme kodu yüksek ayrıntılı oda modelleri için yazılmış; düz levhada baştan yazmak daha kolay çıkabilir. Yıkılma fiziğini öğretici biçimde kullanan iyi bir eşleşme bulamadım.

### The Boy Who Spoke to the Shadows → Karanlık Şehir (FB.6.6.2) — öneri
Artık kullanım izni var. Oyun, sert korku içeren bir kaçış oyunudur; olduğu gibi alınamaz. Kodunda işe yarayan parçalar:

| Parça | Dosya | Bizde |
|---|---|---|
| El feneri ve zayıflayan pil | `src/cell.js` | Fenerin parlaklığı kurulan devreye bağlanır |
| Lamba gölgeleri ve ışık alanı | `src/lamp-shadows.js`, `src/light-field.js` | Sokak lambalarının aydınlattığı yer |
| Tezgâhta iki parçayı birleştirme | `src/workbench.js` | Pil, tel ve ampulle devre kurma |
| Harita | `src/interface.js`, `src/atlas.js` | Aydınlanan mahalleler |
| Teyp ve radyo modelleri | `src/analog/` | Süs; ileride Radyo Dedektifi için de düşünülebilir |

- **Ana hareket:** elektrik kesilmiş sevimli bir kasaba. Öğrenci tezgâhta fenerini kurar ve parlaklığını önceden tahmin eder. Pil sayısı, telin uzunluğu, kalınlığı ve cinsi değişir. Her denemede yalnız **bir** değişkeni değiştirirse sonucu yorumlayabilir. Parlak fener uzaktaki tabelayı gösterir, zayıf fener göstermez.
- **Yanlış karar:** iki şeyi birden değiştirirse kasabalı sorar: "Hangisi parlattı?" Tek değişkenle yeniden dener.
- **Kesinlikle girmeyecek:** avcı, silah, tuzak, kovalanma, ani ses, ölüm, korkutucu notlar. Saklanma ve gürültü izleme de gerekmez; devre konusuna bir şey katmıyor.
- **Uyarı:** oyundaki pil zamanla rastgele titreyerek zayıflıyor; bu davranış devre bilgisini öğretmez, parlaklık hesabı baştan yazılmalı. Zipte modeller yok, yalnız kod var. Dokunmatik kontrol baştan yapılmalı.
- **Uyum:** fener ve tezgâh için iyi, geri kalan için zayıf. **Dikkat:** Elektrik Dedektifi iletken ve yalıtkanı işliyor; Karanlık Şehir yalnız parlaklığa odaklanmalı ki iki oyun birbirini tekrar etmesin.

### Kinetic Atlas (yalnız fikir)

| Deney | Bizdeki karşılığı |
|---|---|
| 01 Düzgün hareket | Yarış Mühendisi, FB.6.2.3 |
| 41 Yansıma kanunu | Işık Dedektifi, FB.6.4.2 |
| 35 Sıcaklık ve tanecik hareketi | Termal Mühendis, FB.6.5.1 (yalnız resim; formül seviye üstü) |
| 32 Kaldırma kuvveti | Yoğunluk çıktılarına yakın; formül seviye üstü. Batıyor mu? zaten yapılıyor |
| 34 Isının yayılması | Kısmen; seviye üstü |

Geri kalan 45 deney seviye üstüdür: ivme, atış, Newton'un ikinci yasası, sürtünme, tork, dalgalar, kondansatörler, kırılma, mercekler ve modern fizik gibi. En güzel fikri, her deneyin **önce tahmin istemesidir**.

### OpenAI Math Explained
372 üniversite düzeyi sonucun kısa videoları var. 6. sınıfa uyan konu yok. Yalnız "15 saniyede tek fikir" biçimi örnek alınabilir.
