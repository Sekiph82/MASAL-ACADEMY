# Güneş Kasabası — oyun tasarımı (G06-02-20, FB.6.4.7)

## Fantezi ve rol
Sen kasabanın **güneş ustasısın**. Yakıt pahalandı; kasabalılar akşam sıcak su, gece ışık, ateşsiz çorba istiyor.
Düzeneği seçip yerine koyuyorsun, güneşi yürütüyorsun ve akşam kimin penceresinin yandığını görüyorsun.

## Çekirdek döngü (yaklaşık 1 dakika)
İhtiyacı dinle → saati kaydırıp gölgeye bak → düzenek + yer (gerekirse akü, panel yönü) → "Güneşi yürüt" →
güneş döner, gölgeler yürür, akşam olur → kişi sevinir ya da komik bir sonuçla karşılaşır → neden açıklanır → değiştir ya da sıradaki.
Cevap dünyadaki eylemdir; soru–şık yalnız "gerekçemi söyle" damgasında vardır.

## Kavram yanılgıları ve dünya tepkisi
| Kod | Yanılgı | Görünen sonuç |
|---|---|---|
| E_PANEL_SU | Panel suyu ısıtır | leğende buz |
| E_SU_PANEL | Kolektör elektrik verir | lamba/vantilatör durur |
| E_CIHAZ | Her düzenek her işi yapar | çiğ çorba, soğuk su |
| E_GOLGE | Gölge önemsiz | yerdeki gölge düzeneğin üstünde, iş yarım |
| E_SAAT | Güneş alan her yer olur | ihtiyaç saatinde yer gölgede |
| E_GECE | Panel gece de üretir | karanlık bahçe |
| E_ULASIM / E_YOL / E_ONARIM | En güneşli yer her zaman iyi | merdiven, araba yolu, onarımdaki çatı |
| E_BOSA | Daha çok parça daha iyi | iş görür ama "akü boşa, 2 altın" (yanlış değil, israf) |
| E_YON | Güney her zaman en iyi | ağaç sabahı ya da öğleden sonrayı kapatınca güney yetmez |
| E_FIKIR / E_GEREKCE | Güzel fikir sorgulanmaz; doğru karar yeter | neden yanlış olduğu anlatılır, ustalık sayılmaz |

## Gölge = kural
Yerdeki her gölge `rules.js` içindeki `shadeMap` ile boyanır; o da sonuç hesabının sorduğu `lit()` işlevidir.
Ekran kartının kendi gölgesi kapalıdır. Birim testi her iş, düzen, yer ve saat için resmi kuralla karşılaştırır.

## Aşamalar (L01)
model (izle) → guided (banyo, gece okuması; ipucu açık) → independent (çorba, derslik; ipucu iki yanlıştan sonra)
→ transfer (iki yeni fikir, yayla). Yardımsız ve yanlışsız çözülemeyen iş **hemen ardından**, yeniden dağıtılmış
avluyla gelir; öğrenilene kadar sürer. İki yanlışlı turdan sonra bir tur birlikte kurulur (üç adımlık yol kartı), sonra
yine tek başına. Oturum en çok 10 iş, sonra mola. Atlama yok.

## L02 ve L03
**Onarım ustası:** kurulu düzen çalışmıyor. Güneşi yürüt, ölçüm fişini oku (güneş süresi, topladığı pay, yön, akü), nedeni
damgala, altı işlemden yalnız gerekeni yap. Yanlış neden ya da gereksiz işlem ustalık vermez; iş yeni avluyla yinelenir.
**Bulutlu günler:** gün sabah, öğle, ikindi parçalarına bölünür; iş kartı bir parçaya konur. Üretim açık 4, az bulutlu 2,
kapalı 1 birim; fazlası aküye dolar, dolu aküde boşa gider; akşam lambalar aküden yanar. Bir iş yalnız bugün hiç
sığmıyorsa yarına kalır. Geçerli her plan kabul edilir (yargı hesaptan gelir).

## Tahmine karşı
3 düzenek × 3 yer × akü (yaylada × 3 yön). Her düzende tek doğru kurulum var; doğru yer önce eşit olasılıkla çekilir,
engeller ona göre dizilir. **Yer yanlışsa avlu kapanır**: neden açıklanır, ağaçlar ve güneşli yer yeniden dağıtılır;
aynı avluda sıradaki yer denenemez. Yaylada panelin yönü her düzende sonucu değiştirir. Doğru yer on seferde altı kez ağaçlıdır: arkadaki (kuzeydeki) ağaç gölge yapmaz;
ağaçsız yer de ambarın gölgesinde kalabilir. "Ağaçsız yeri seç" kestirmesi tutmaz. Yeni doğru yer öncekinden
bağımsız çekilir (öncekini dışlamak "aynı yere yine dokun" alışkanlığını ödüllendirirdi).

## Uzun döngü
Bitiş sahnesi: yardım edilen beş ev akşam ışıklı, su buharlı, herkes el sallıyor. Sonraki bölümlerde yeni düzenekler (sera, kurutucu,
güneşli sulama, aynalı kule) kasabaya eklenir. Zorlayıcı seri, rastgele ödül, süre yok.

## Juice ve erişilebilirlik
Seçilen kart yükselip parlar; yer halkası nabız atar; gün akarken saat ve güneş yayı; akşam pencereler, buhar, buz, sevinç/titreme.
Hareket azaltma açıksa gün anında biter. "Akşama sar" düğmesi bekletmez. Ses kapatılır; "Dinle" metni okur. Dokunma ≥48 px.
3D açılmazsa aynı oyun kuşbakışı planda oynanır: gölge, düzenek, kişi ve sonuç çizilir.
