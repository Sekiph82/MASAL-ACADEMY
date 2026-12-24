# Batıyor mu? • Kıyı laboratuvarı · GDD v2

G06-02-17 · 24 Aralık 2026 · 7 seviye, 19 özgün görev ve varyant

## 1. Fantezi ve amaç

Fırtına liman fenerini kırdı. Öğrenci, Ada ile iskeledeki laboratuvarda yeni fener şamandırasının parçalarını suda sınar. Her seviye denizdeki şamandıraya görünür bir parça ekler: kütük gövde ve çapa, kapsül ve kule, buz eteği, fener odası, güneş paneli, liman bayrağı, lamba. Sonda akşam olur, fener yanar, yelkenli yolunu bulur. Ardından raftaki her cisim tanka serbestçe bırakılabilir. Ölçüm, şamandıranın hangi parçasının nerede duracağını bilmek için gereklidir.

## 2. Çekirdek döngü

| Adım | Dünyada olan | Öğretim işi |
|---|---|---|
| İddia | Kıskaç cismi suyun üstünde tutar. Bayrak yüzey, orta veya dip çizgisine dikilir. Kütle, büyüklük ya da madde gerekçesi seçilir. Sayı görünmez. | Ön bilgiyi ortaya çıkarır. Yanlış iddia ceza getirmez. |
| Tart | Sağ kefeye pirinç ağırlıklar konur. Kol, farkla orantılı eğilir. | Kütle hazır verilmez. |
| Batır ve oku | Cisim ince çubukla taşırma kabına ya da kırmızı halkalı silindire tam batırılır. Çubuk her cisimde görünür, sonucu söylemez. Kamera silindire yaklaşır. | Taşan su veya son − ilk farkı. |
| Hesapla | Kütle ve hacim kesre yerleştirilir, bölünür. Gerekince birim seçilir. | Ters sıra ve yanlış birim nedeniyle geri döner. |
| Kanıtla | Bayrak ilk yerinde durur. Öğrenci korur ya da taşır, sonra kanıt kartını takar. Çelişen kart gerekçesiyle reddedilir. | İddia, kanıt, gerekçe. |
| Kıskacı aç | Cisim suyun ortasından bırakılır, yoğunluğuna göre yükselir, kalır ya da iner. İlk bayrak yanlışsa devrilir. | Gözlem iddiayı sınar. |
| Kayıt | Yoğunluk tablosuna satır, 1 cm³ küpünde 0,1 g noktaları. | Aynı madde, aynı yoğunluk. |

## 3. Seviyelerin farkı

1. **Kıyı deneyleri.** Tam döngü. Yarım kütük kısa bir sorudur: kütle ve hacim yarıya iner, yoğunluk değişmez. Ağır kütük yüzerken hafif misket batar.
2. **Kapsül ve silgi.** Ters problem. Hacim sabit, kum eklenir. Az kumda yükselir, çok kumda iner, 80 g olunca durur.
3. **Göl buzu.** Bardak dondurulur, buz kırmızı çizgiyi aşar. Göl yüzeyden donar, balıklar altta kalır. “Ya buz batsaydı?” düğmesi hayalî tersini gösterir.
4. **Tek başına.** Yeni örnekler. Ada yöntemi hatırlatmaz, ipucu ustalığı düşürür.
5. **Başka sular.** Düz çizim ve yeni bağlam. Sıvı da cisim gibi sınanır.
6. **Liman izni.** Sade sınav sayfası, dünya ve yardım yok.
7. **Kil taka.** Kil top batar. Kili eksiltmeden oyuk büyütülür. Boş gövde yüzer, lamba yükü gelince aynı gövde yetmez, öğrenci yeniden tasarlar.

## 4. Fizik modeli

İvme (batan pay ÷ yoğunluk − 1) ile orantılı, su direnci hıza bağlıdır. Kutu, küre, yatık silindir ve gövde için batan pay kendi hacim formülünden gelir. Yoğunluğu 0,8 olan cismin hacminin yüzde 80’i su altında durur. Eşit yoğunlukta net hareket yoktur. Su alan gövde önce durur, sonra dolup batar. Şamandıranın kütük gövdesi de yarısına kadar suya gömülür. Hareket öğretim ölçeğindedir, ölçüm aracı değildir.

## 5. Hata ve onarım

| Kod | Neden | Dönüş |
|---|---|---|
| E_READ | Çizgi yanlış okundu | L01 okuma |
| E_FINAL_READ | Son okuma cismin hacmi sanıldı | L01 fark yöntemi |
| E_DIVIDE_ORDER | Hacim kütleye bölündü | L01 |
| E_UNIT | g/cm³ yerine başka birim | L01 |
| E_CALC | Bölme hatası | L01 |
| E_MASS_ONLY, E_SIZE_ONLY | Yalnız kütle ya da hacim kanıt sayıldı | L01 |
| E_COMPARE | Suyla kıyas ters | L01 |
| E_PREDICT | Bayrak kendi kanıtıyla çelişiyor | L01 |
| E_TUNE | Kum kütlesi hacme eşit değil | L02 |
| E_SHAPE | Gövde yük için küçük | L07 |

Bağımsız ve transferde yanlış ya da ipuçlu örneğin yerine havuzdan farklı görev gelir. Ustalık yalnız aynı turda iki farklı, yardımsız ve hatasız çözümle yazılır.

## 6. Sanat ve ses

Turuncu ahşap, lacivert aletler, turkuaz su, alçak poligon bulut ve martılar. Kenney CC0 modelleri ile kodla modellenen terazi, silindir, kapsül, misket, silgi, buz ve gövdeler. Sesler masal-sfx tarifleriyle yerelde üretildi: su, dalga, tıkırtı, doğru, yeniden dene, seviye sonu ve kısa müzik. Müzik ayrı kapatılır. Ses kapalıyken önemli sesler kısa yazıyla görünür. Azaltılmış harekette son durum doğrudan gösterilir.

## 7. Sınırlar

Süre, can, para, seri, reklam, sohbet ve satın alma yok. Oyun ağ üzerinden veri göndermez. Kaldırma kuvveti adı ve hesabı yok. İzinli MEB sorusu, gecikmeli ölçüm, öğretmen, öğrenci ve gerçek SM-X810 denemesi açık.
