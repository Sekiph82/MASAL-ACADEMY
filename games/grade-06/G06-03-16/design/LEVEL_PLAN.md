# Seviye planı — 20 ayrı iş + 5 ip bölümü (hepsi oynanabilir)

Level = çocuğun yaptığı ya da karar verdiği şeyin farklı olduğu iş. Aynı işin başka kelimeyle sorulan örnekleri **tekrar** sayılır, level değildir. Yeniden kurulan altı işte (2, 4, 6, 8, 12, 18): önce makinenin sayılmayan örneği, sonra yardımlı örnek, sonra yalnız iki yeni kelime. Diğer on dört işte henüz 1 rehberli + 1 yardımsız örnek var (iş 3, 18, 19 hariç iki sonraki partide). Yardımsız hatasız çözüm gelmedikçe aynı işten yeni kelime arka arkaya gelir, atlama yoktur. MEB sorusu yeri: her vardiyanın sonu (ortak durak; bu oyunda henüz soru yok).

Kapsam: program kodları 2026-2027 Türkçe programı Ek 1 s.199. “Eklerin sırası”, “aileye yabancı” ve “iki ek” işleri bu kazanımların uygulamasıdır; ayrı kazanım değildir. Program dışı (zenginleştirme) iş yoktur.

## Vardiya 1 — Ana Atölye

### 1. Kök ve ek
- Çıktı: DYS.DO.6.1
- Oyundaki eylem: harf bağını keser
- Rehberli örnek: gözlük
- Tekrarlar: sütçü; dişçi; tuzluk; kapıcı; simitçi; atçı
- Yanlış kodu: E_KOK_PARCALANDI, E_EK_PARCALANDI (her yanlışta nedeni yazar)
- İpucu 1: Kelimenin içinde anlamca bağlı olduğu en küçük kelime hangisi?
- Görsel/ses: vardiya mekânı, kasa/harf bloğu, kesme, çarpma, doğru ve tekrar-dene sesleri

### 2. Dilekten kelime
- Çıktı: DYS.DO.6.3
- Oyundaki eylem: dileği okur, eki salınımdan kelimenin doğru yanına takar ve yeni kelimeyi kendisi kurar
- Makine örneği: tuzlu
- Rehberli örnek: evsiz
- Tekrarlar: sütçü; gözlük; kitaplık; susuz; boyacı; tuzsuz
- Yanlış kodu: E_ANLAM, E_UYUM, E_SIRA (her yanlışta nedeni ve makinede o eylemin kendi anlamı görünür)
- İpucu 1: Dilek neyi istiyor: olanı mı, olmayanı mı, kişiyi mi? Ek kelimenin sonuna mı gelir?
- Görsel/ses: vardiya mekânı, kasa/harf bloğu, kesme, çarpma, doğru ve tekrar-dene sesleri

### 3. Ek var mı?
- Çıktı: DYS.DO.6.1
- Oyundaki eylem: makinenin kesiğini yargılar (“Doğru kesmiş” ya da “Yapıştır”); sonra bağı keser ya da iki ipi (ek yok)
- Rehberli örnek: balık
- Tekrarlar: balıkçı; pastacı; kazak; masal; pasta
- Yanlış kodu: E_BOLUNMEZ, E_EK_VAR (her yanlışta nedeni yazar)
- İpucu 1: Ayırdığın parçanın bu kelimeyle anlam bağı var mı?
- Görsel/ses: vardiya mekânı, kasa/harf bloğu, kesme, çarpma, doğru ve tekrar-dene sesleri

### 4. Kökü bulana kadar sök
- Çıktı: DYS.DO.6.1
- Oyundaki eylem: ekleri sondan birer birer söker, kök kaldığında “Kök bu” der
- Makine örneği: simit|çi
- Rehberli örnek: göz|lük|çü
- Tekrarlar: süt|çü|ler; kitap|lık; tuz|luk|lar; masal; balık|çı|lar; kazak; yol|cu|lar
- Yanlış kodu: E_KOK_PARCALANDI, E_EK_PARCALANDI, E_EK_VAR (her yanlışta nedeni ve makinede o eylemin kendi anlamı görünür)
- İpucu 1: En sona en son hangi ek eklenmiş?
- Görsel/ses: vardiya mekânı, kasa/harf bloğu, kesme, çarpma, doğru ve tekrar-dene sesleri


## Vardiya 2 — Boya Atölyesi

### 5. Yeni kelime mi?
- Çıktı: DYS.DO.6.2
- Oyundaki eylem: banttaki her kelimeyi “Yeni kelime” ya da “Aynı şey” rafına yollar
- Rehberli örnek: gözlük, gözlükçü
- Tekrarlar: yolcu; kitapçı, kitaplık, kitapçık; sütçü, sütlü
- Yanlış kodu: E_YAPIM_CEKIM (her yanlışta nedeni yazar)
- İpucu 1: Bu kelime artık başka bir varlığı ya da kişiyi mi anlatıyor?
- Görsel/ses: vardiya mekânı, kasa/harf bloğu, kesme, çarpma, doğru ve tekrar-dene sesleri

### 6. İki makine
- Çıktı: DYS.DO.6.2
- Oyundaki eylem: her eki “yeni şey yapan” ya da “sayısını/yerini değiştiren” makineye takar; resim değişir
- Makine örneği: sütçüler
- Rehberli örnek: kitapçılar
- Tekrarlar: gözlükler; tuzlukta; boyacılar; kitaplıkta; simitçiler; balıkçıdan
- Yanlış kodu: E_YAPIM_CEKIM, E_UYUM (her yanlışta nedeni ve makinede o eylemin kendi anlamı görünür)
- İpucu 1: Bu ek takılınca başka bir şey mi oluyor, aynı şeyin sayısı ya da yeri mi değişiyor?
- Görsel/ses: vardiya mekânı, kasa/harf bloğu, kesme, çarpma, doğru ve tekrar-dene sesleri

### 7. Eklerin sırası
- Çıktı: DYS.DO.6.2
- Oyundaki eylem: ek kasalarını doğru sırayla indirir
- Rehberli örnek: kitaplıklar
- Tekrarlar: simitçiler; tuzluklar; boyacılar
- Yanlış kodu: E_SIRA, E_UYUM (her yanlışta nedeni yazar)
- İpucu 1: Önce ne oluştu, sonra kaç tane oldu?
- Görsel/ses: vardiya mekânı, kasa/harf bloğu, kesme, çarpma, doğru ve tekrar-dene sesleri

### 8. Yanlış tabela
- Çıktı: DYS.DO.6.3
- Oyundaki eylem: dükkân tabelasındaki yanlış eki söker, doğrusunu asar
- Makine örneği: boyacı
- Rehberli örnek: sütçü
- Tekrarlar: kitapçı; tuzcu; demirci; balıkçı; balcı; ayakkabıcı
- Yanlış kodu: E_ANLAM, E_UYUM, E_BENZESME (her yanlışta nedeni ve makinede o eylemin kendi anlamı görünür)
- İpucu 1: Dükkânda ne satılıyor; tabelada kim yazmalı?
- Görsel/ses: vardiya mekânı, kasa/harf bloğu, kesme, çarpma, doğru ve tekrar-dene sesleri


## Vardiya 3 — Depo

### 9. Cümlede anlam
- Çıktı: DYS.DO.6.3
- Oyundaki eylem: cümlede sözü edileni resimden bulur
- Rehberli örnek: kitaplık
- Tekrarlar: tuzluk; gözlükçü; kulaklık
- Yanlış kodu: E_ANLAM (her yanlışta nedeni yazar)
- İpucu 1: Cümledeki iş kime ya da neye yapılabilir?
- Görsel/ses: vardiya mekânı, kasa/harf bloğu, kesme, çarpma, doğru ve tekrar-dene sesleri

### 10. Eke uygun kök
- Çıktı: DYS.DO.6.3
- Oyundaki eylem: bekleyen eke uygun kökü seçer
- Rehberli örnek: demirci
- Tekrarlar: oduncu; balcı; gemici
- Yanlış kodu: E_ANLAM (her yanlışta nedeni yazar)
- İpucu 1: Bu kişi en çok neyle uğraşır?
- Görsel/ses: vardiya mekânı, kasa/harf bloğu, kesme, çarpma, doğru ve tekrar-dene sesleri

### 11. Müşteri siparişi
- Çıktı: DYS.DO.6.3
- Oyundaki eylem: tariften kökü ve eki sırayla indirir
- Rehberli örnek: dişçi
- Tekrarlar: tuzluk; balıkçı; ayakkabıcı
- Yanlış kodu: E_SIRA, E_ANLAM (her yanlışta nedeni yazar)
- İpucu 1: Müşteri neyle uğraşan birini ya da neye yarayan bir şeyi anlatıyor?
- Görsel/ses: vardiya mekânı, kasa/harf bloğu, kesme, çarpma, doğru ve tekrar-dene sesleri

### 12. Aileyi topla
- Çıktı: DYS.DO.6.1
- Oyundaki eylem: aynı kökten gelen kelimelerin iplerini çeker, “Gönder” ile aileyi toplar
- Makine örneği: karlı · kardan
- Rehberli örnek: ballı · balcı
- Tekrarlar: kazlar · kazdan; tuzsuz · tuzluk · tuzlu; susuz · sulu · sucu; paslı · paslar; masada · masalar; atlı · atçı
- Yanlış kodu: E_AKRABA (her yanlışta nedeni ve makinede o eylemin kendi anlamı görünür)
- İpucu 1: Bu kelimenin anlamı kökle bağlı mı, yalnız harfleri mi benziyor?
- Görsel/ses: vardiya mekânı, kasa/harf bloğu, kesme, çarpma, doğru ve tekrar-dene sesleri


## Vardiya 4 — Çatı

### 13. Ünlü nitelikleri
- Çıktı: DYS.DO.6.5
- Oyundaki eylem: ünlüleri niteliğine göre seçer
- Rehberli örnek: a · o
- Tekrarlar: ö · i · e; u · ö; ı · ü
- Yanlış kodu: E_UNLU_NITELIK (her yanlışta nedeni yazar)
- İpucu 1: Sesi söyle: dil geride mi, dudaklar yuvarlak mı, ağız çok mu açık?
- Görsel/ses: vardiya mekânı, kasa/harf bloğu, kesme, çarpma, doğru ve tekrar-dene sesleri

### 14. Uyumu bozan
- Çıktı: DYS.DO.6.5
- Oyundaki eylem: uyumu bozuk kelimeyi bulur
- Rehberli örnek: sokaklar
- Tekrarlar: evde; defterler; dolapta
- Yanlış kodu: E_UYUM (her yanlışta nedeni yazar)
- İpucu 1: Her kelimede kökün son ünlüsüyle ekin ünlüsünü yan yana söyle.
- Görsel/ses: vardiya mekânı, kasa/harf bloğu, kesme, çarpma, doğru ve tekrar-dene sesleri

### 15. Sert ve yumuşak
- Çıktı: DYS.DO.6.5
- Oyundaki eylem: kelimedeki istenen ünsüzlere damga vurur, sonra “Gönder”
- Rehberli örnek: kitapçı (sert)
- Tekrarlar: gözlükçü (yumuşak); balıkçı (sert); demirci (yumuşak)
- Yanlış kodu: E_UNSUZ_NITELIK (her yanlışta nedeni yazar)
- İpucu 1: Ses, FıSTıKÇı ŞaHaP’ın içinde var mı?
- Görsel/ses: vardiya mekânı, kasa/harf bloğu, kesme, çarpma, doğru ve tekrar-dene sesleri

### 16. Pekiştirme
- Çıktı: DYS.DO.6.6, KY.6.2
- Oyundaki eylem: kelimenin önüne pekiştirme harfini takar
- Rehberli örnek: masmavi
- Tekrarlar: kıpkırmızı; bembeyaz; tertemiz; yemyeşil
- Yanlış kodu: E_PEKISTIRME (her yanlışta nedeni yazar)
- İpucu 1: Dört seçeneği sesli dene; dilde kullanılanı seç.
- Görsel/ses: vardiya mekânı, kasa/harf bloğu, kesme, çarpma, doğru ve tekrar-dene sesleri


## Vardiya 5 — Gece Vardiyası

### 17. Araya giren harf
- Çıktı: DYS.DO.6.6, KY.6.2
- Oyundaki eylem: iki ünlünün arasına harf takar
- Rehberli örnek: arabaya
- Tekrarlar: ikişer; odası; halının
- Yanlış kodu: E_KAYNASTIRMA (her yanlışta nedeni yazar)
- İpucu 1: Cümlede nasıl söylüyorsun? Ağzını dinle.
- Görsel/ses: vardiya mekânı, kasa/harf bloğu, kesme, çarpma, doğru ve tekrar-dene sesleri

### 18. Ses kapısı
- Çıktı: DYS.DO.6.6
- Oyundaki eylem: kapıyı çevirip harfin neye döneceğini seçer, kökü kapıdan geçirir
- Makine örneği: kitabı
- Rehberli örnek: ağacı
- Tekrarlar: kanadı; topu; köpeği; çorabı; sepeti; çocuğu; sütü
- Yanlış kodu: E_YUMUSAMA (her yanlışta nedeni ve makinede o eylemin kendi anlamı görünür)
- İpucu 1: Ek ünlüyle başlayınca kökün son harfi nasıl söylenir?
- Görsel/ses: vardiya mekânı, kasa/harf bloğu, kesme, çarpma, doğru ve tekrar-dene sesleri

### 19. Düşen ses
- Çıktı: DYS.DO.6.6, KY.6.2
- Oyundaki eylem: düşen harfi koparır; ya da “düşmez” der
- Rehberli örnek: burnu
- Tekrarlar: ağzı; alnı; boynu; oyunu; kavunu; sabunu
- Yanlış kodu: E_UNLU_DUSMESI (her yanlışta nedeni yazar)
- İpucu 1: Ekli hâlini sesli söyle; hangi ünlü duyulmuyor?
- Görsel/ses: vardiya mekânı, kasa/harf bloğu, kesme, çarpma, doğru ve tekrar-dene sesleri

### 20. Sert ses kardeşliği
- Çıktı: DYS.DO.6.6, KY.6.2
- Oyundaki eylem: sertliğe ve uyuma göre ek kasasını seçer
- Rehberli örnek: dolapta
- Tekrarlar: sokaktan; kitapçık; simitte; evde; yoldan; gülcü
- Yanlış kodu: E_BENZESME, E_UYUM (her yanlışta nedeni yazar)
- İpucu 1: Kökün son sesi sert mi? Son ünlüsü kalın mı?
- Görsel/ses: vardiya mekânı, kasa/harf bloğu, kesme, çarpma, doğru ve tekrar-dene sesleri

Tekrar kuralı: işin son örneği yardımsız ve hatasız değilse aynı işten yeni örnek gelir; iş içinde herhangi bir yanlış olduysa sonuncu doğru olsa bile bir yeni örnek daha gelir.

## Vardiya 6 — İp Atölyesi (sahip eklemesi, 21–25)

Kasalar gerçek salınımlı iplerde asılıdır. Çocuk **hangi kasanın, hangi sırayla** gideceğine karar verir; kasayı ipini parmağıyla keserek Yutak'a uçurur. Her bölümde üç kasa ve en az bir yanlış ek vardır. Yanlış kasa geri püskürtülür ve nedeni yazar. Zamanlama kaçırması hata sayılmaz.

**Tek kasa kuralı:** tek kaydırmada ya da aynı anda iki kasa boşta kalırsa Yutak ağzını kapatır, “Tek kasa seç” tabelası çıkar, hiçbiri sayılmaz (ne doğru ne dil hatası) ve bölüm hemen yeniden kurulur. İpucu 2 yanlış bir kasayı soluklaştırır; soluk kasanın ipi kesilmez.

| İş | Düzenek | Karar | Ustalık için | Rastgele geçme (testle) | Çıktı |
|---|---|---|---|---|---|
| 21 | tek ipli salınım | istenen anlamı veren yapım eki | art arda 3 temiz teslim | %5’in altında | DYS.DO.6.3 |
| 22 | iki ip | önce kök, sonra ek | 2 temiz iş | %5’in altında | DYS.DO.6.1, 6.2 |
| 23 | baloncuk | yapım eki, sonra çekim eki (üçüncü kasa yanlış anlam) | 2 temiz iş | %5’in altında | DYS.DO.6.2 |
| 24 | hava körüğü | iki ek sırayla, ünlü uyumuyla (üçüncü kasa uyumsuz) | 2 temiz iş | %5’in altında | DYS.DO.6.3, 6.5 |
| 25 | otomatik ip + baloncuk + körük | iki ek, sırayla | 2 temiz iş | %5’in altında | DYS.DO.6.1, 6.2 |

Yanlışlı işte ustalık için bir temiz örnek daha gerekir. 21. işte altı ayrı kelime, 22–25. işlerde dörder ayrı kelime vardır; kelime biterse iş ustalık vermeden kapanır.
