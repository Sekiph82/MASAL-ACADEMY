# Yarış Mühendisi (G06-02-06): Sunwind'den kendi oyunumuza

Tarih: 31 Aralık 2026. Durum: plan; yapımı başlamadı.
Kaynak fikir: [Sunwind](https://sunwind-cycling-h7k9.tokengremlin.chatgpt.site) (aynı oyunun başka sürümü: [Sunward](https://opengame.io/g/kmya55wykd)).
Kazanım: FB.6.2.3 "Sürat ile hız kavramlarını karşılaştırır" (s. 116).

## 1. Eski planda değişen

Eski seviye taslağı neredeyse yalnız "yol bölü zaman" hesabıydı. Kazanım ise **sürat ile hızın farkını** istiyor: sürat ne kadar çabuk gittiğini, hız buna ek olarak hangi yöne gittiğini söyler. Sunwind'in çatallı yolu bunun için çok uygun: iki yol aynı yerde başlayıp aynı yerde bitebilir.

Yapıma başlarken resmî programda yol ile yer değiştirmenin ve birimlerin sınırı yeniden okunur; aşan seviye "zenginleştirme" diye işaretlenir.

## 2. Sunwind nasıl çalışıyor?

Kodu sayfasında okunabiliyor, ama lisansı yok. Yöntemi öğrendik; kod, model, resim ve ses kopyalanmaz.

| Parça | Sunwind'de | Bizde |
|---|---|---|
| Sürüş | Metre ve saniyeyle hesap; pedal, sürtünme, yokuş ve fren birlikte. En çok yaklaşık 14 m/s | Kendi sürüş hesabımız. "Ölçüm turu"nda hız göstergesi sabit tutulabilir, böylece hesap ile gidilen yol tutar |
| Yol | Ana yol ile ondan ayrılıp dönen ikinci yol | Seviyeye göre döşenen kendi yollarımız; uzunlukları tam sayı metre |
| Direksiyon | Sağ/sol düğmesi; bırakınca bisiklet yolu kendisi izler | Aynı rahatlık; büyük dokunmatik düğmeler |
| Gösterge | Hız göstergesi (km/sa), km sayacı, dönen küçük harita | m/s göstergesi, metre sayacı, kronometre; haritada yol çizgisi ve başlangıçtan bitişe ok |
| Doğa | Binlerce ayçiçeği, çim, göl yansıması, rüzgâr, hayvanlar, uzakta şato | Aynı ferah his: ayçiçeği, yel değirmeni, göl, köy. Çizimler bizim |
| Bisikletçi | İskeletli model, pedal ve gidonla uyumlu hareket | Kendi karakterimiz: kasklı, 12 yaşlarında bir çocuk; kız ya da erkek seçilir |

## 3. Oyun

**Sen, Ayçiçeği Vadisi'nin bisikletli yol mühendisisin.** Köyler arasında yeni bisiklet yolları açılıyor. Yolu sür, ölç, haritaya işle; değirmene, göle ve istasyona doğru bilgiyle ulaş.

**Bir turun akışı:** haritaya bak → tahmin et → sür → kronometre ve metre sayacını oku → haritada göster → sonucu vadide gör (köprü iner, değirmen döner, tren kalkar).

- Yarış ve süre baskısı yok. Kronometre yalnız ölçer; tur istendiği kadar yinelenir.
- Cevap düğmeyle seçilmez: ibreyi doğru sürate getirir, oku haritada çizer, doğru yola sapar, paketi doğru yere bırakır.
- Her seviye sonunda vadide serbest sürüş var.

## 4. İlk 20 seviye

| # | Seviye | Çocuk ne yapar? | Örnek ve doğru sonuç | En olası yanlış |
|---:|---|---|---|---|
| 1 | İlk tur | Sürmeyi ve metre sayacını öğrenir | 100 m sonra bayrakta durur | Sayacı okumadan durma |
| 2 | İki bayrak | Kronometreyi iki bayrak arasında çalıştırır | 60 m, ölçülen süre | Süreyi yolun başından sayma |
| 3 | Aynı yol | Aynı 60 m'yi iki kez sürer, çabuk olanı bulur | 10 s, 15 s'den daha süratli | Süresi çok olanı süratli sanma |
| 4 | Aynı süre | 10 s'de alınan iki yolu karşılaştırır | 50 m, 30 m'den daha süratli | Yalnız varış yerine bakma |
| 5 | Sürati bul | Ölçümünden ibreyi ayarlar | 120 m, 20 s → 6 m/s | Zamanı yola bölme |
| 6 | Sabit pedal | İbreyi 5 m/s'de tutar, varış süresini önceden söyler | 100 m → 20 s | Toplama yapma |
| 7 | Köprü saati | Köprünün ineceği ana göre sürat seçer | 90 m, 18 s → 5 m/s | En süratliyi en iyi sanma |
| 8 | Kıvrımlı yol | Haritada gidilen yolu ve kuş uçuşu oku çizer | Yol 120 m, yer değiştirme 80 m | İkisini aynı sanma |
| 9 | Ok ustası | Başlangıçtan bitişe oku doğru yönde çizer | 80 m doğu | Oku ters çizme |
| 10 | Git ve dön | Değirmene gidip başladığı yere döner | 60 + 60 = 120 m yol, 0 m yer değiştirme | Yer değiştirmeyi 120 sanma |
| 11 | İki gösterge | Aynı turun süratini ve hızını bulur | 120 m yol, 60 m doğu, 20 s → sürat 6 m/s, hız 3 m/s doğu | Hızı da yoldan bulma |
| 12 | Karşıdan gelen | İki bisikletin göstergesini ve yönünü karşılaştırır | İkisi 5 m/s, biri doğu biri batı → sürat aynı, hız farklı | "Hızları da aynı" deme |
| 13 | Çatal | Aynı iki yer arasındaki iki yolu 30 s'de sürer | 150 m ve 120 m yol, 90 m kuzey → sürat 5 ve 4 m/s, hız ikisinde 3 m/s kuzey | Uzun yolda hızı da büyük sanma |
| 14 | Telsizden hız | "Kuzeye 4 m/s, 15 s" bilgisiyle paketi bırakır | 60 m kuzey | Yönü atlama |
| 15 | Eksik bilgi | Yalnız sürat verilince yerin bulunamayacağını görür, eksik olanı ister | 4 m/s, 15 s → 60 m'lik çemberin her yeri olabilir; yön gerekir | Rastgele bir yön seçme |
| 16 | Yol defteri | Üç turun ölçümlerini deftere yerleştirir | Yol, süre, yer değiştirme, yön | Sütunları karıştırma |
| 17 | Hatalı defter | Arkadaşının hızını düzeltir ve yeniden sürüp kanıtlar | "120 m / 20 s = 6 m/s hız" → bu sürattir | Yalnız sayıyı değiştirme |
| 18 | Yol tasarla | İstenen sürat ve hıza uygun yolu döşer | 20 s'de sürat 6, hız 3 m/s kuzey → yol 120 m, bitiş 60 m kuzeyde | Düz yol döşeme |
| 19 | Başka yolcular | Yürüyen, tekne ve tren için yardımsız karar verir | Yeni sayılar, yeni harita | Bisiklet örneğini ezberleme |
| 20 | Büyük tur | Üç duraklı turunu kendisi planlar, sürer, raporlar | Bütün ölçümler kendi turundan | Tek bir durağı ölçme |

Kalan seviyeler (180 hedefi) yapım dalında `design/KALAN_LEVELLER.md` içinde yazılır.

## 5. Görüntü ve hız

Sunwind'in ağır olmasının nedenleri kodunda görünüyor: iç içe altı arazi katmanı, her karede yeniden çizilen göl yansıması, geniş gölge ve parlama katmanları, yaklaşık 1 km çapında bitki örtüsü.

Laptopta 1400×876 ekranda, başka işler de çalışırken ölçüldü (oyunun kaydedilmiş sayfasından): yüksek ayarda saniyede 10–11, otomatikte 12, en düşükte 15 kare. Yani en düşük ayarı bile bizim için yeterli değil; sahneyi kendimiz, baştan hafif kurmalıyız.

Bizim yöntem:
- Seviye başına 300–500 m'lik, elle düzenlenmiş kısa parkurlar; sonsuz dünya yok.
- Uzak dağlar ve gökyüzü çizilmiş katmanlar; ayçiçekleri yakında 3D, uzakta tek parça.
- Göl için sahte yansıma, tek gölge ışığı, tablette düşük ayarla başlama.
- Hedef: laptopta karelerin %95'i 25 ms altında; ardından gerçek tablette ölçüm.

## 6. Yapım sırası

1. Küçük parça: 150 m ayçiçeği yolu, bisikletçi, gösterge, seviye 1, 5 ve 13. Görüntü sahibine gösterilir, hız ölçülür.
2. 20 seviye, vadide serbest sürüş, ses, kayıt, testler.
3. Bağımsız inceleme (en az 75), yayın.

İlgili oyun: Trafik Kontrolü (02-07) aynı kazanımı işliyor. O oyunda araçların birbirine göre yönü ve sürati, burada çocuğun kendi yolculuğu ölçülür.
