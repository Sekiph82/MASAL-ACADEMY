# Seviye planı — 20 ayrı iş (hepsi oynanabilir)

Level = çocuğun yaptığı ya da karar verdiği şeyin farklı olduğu iş. Aynı işin başka kelimeyle sorulan örnekleri **tekrar** sayılır, level değildir. Her işte: 1 rehberli örnek + 1 yardımsız örnek (iş 3, 18, 19'da iki); yardımsız hatasız çözüm gelmedikçe aynı işten yeni örnek arka arkaya gelir, atlama yoktur. MEB sorusu yeri: her vardiyanın sonu (ortak durak; bu oyunda henüz soru yok).

Kapsam: program kodları 2026-2027 Türkçe programı Ek 1 s.199. “Eklerin sırası”, “aileye yabancı” ve “iki ek” işleri bu kazanımların uygulamasıdır; ayrı kazanım değildir. Program dışı (zenginleştirme) iş yoktur.

## Vardiya 1 — Ana Atölye

### 1. Kök ve ek
- Çıktı: DYS.DO.6.1
- Oyundaki eylem: harf bağını keser
- Rehberli örnek: gözlük → göz | lük
- Tekrarlar: sütçü → süt | çü; dişçi → diş | çi; tuzluk → tuz | luk
- Yanlış kodu: E_KOK_PARCALANDI, E_EK_PARCALANDI (her yanlışta nedeni yazar)
- İpucu 1: Kelimenin içinde anlamca bağlı olduğu en küçük kelime hangisi?
- Görsel/ses: vardiya mekânı, kasa/harf bloğu, kesme, çarpma, doğru ve tekrar-dene sesleri

### 2. Anlamı veren ek
- Çıktı: DYS.DO.6.3, 6.5
- Oyundaki eylem: anlamı veren ek kasasını indirir
- Rehberli örnek: simitçi
- Tekrarlar: kulaklık; boyacı; tuzsuz
- Yanlış kodu: E_ANLAM, E_UYUM (her yanlışta nedeni yazar)
- İpucu 1: Siparişte kişi mi, eşya mı, “olmayan” mı isteniyor? Son ünlüye de bak.
- Görsel/ses: vardiya mekânı, kasa/harf bloğu, kesme, çarpma, doğru ve tekrar-dene sesleri

### 3. Ek var mı?
- Çıktı: DYS.DO.6.1
- Oyundaki eylem: ya bağı keser ya iki ipi (ek yok)
- Rehberli örnek: balık → balık
- Tekrarlar: balıkçı → balık | çı; pastacı → pasta | cı; kazak → kazak; masal → masal; pasta → pasta
- Yanlış kodu: E_BOLUNMEZ, E_EK_VAR (her yanlışta nedeni yazar)
- İpucu 1: Ayırdığın parçanın bu kelimeyle anlam bağı var mı?
- Görsel/ses: vardiya mekânı, kasa/harf bloğu, kesme, çarpma, doğru ve tekrar-dene sesleri

### 4. İki ek
- Çıktı: DYS.DO.6.1
- Oyundaki eylem: iki ayrı bağı keser (kaç ek olduğunu kendi bulur)
- Rehberli örnek: gözlükçü → göz | lük | çü
- Tekrarlar: kitapçılar → kitap | çı | lar; sütçüler → süt | çü | ler; tuzluklar → tuz | luk | lar
- Yanlış kodu: E_KOK_PARCALANDI, E_EK_PARCALANDI (her yanlışta nedeni yazar)
- İpucu 1: Önce kökü bul, sonra ona sırayla neler eklendiğini söyle.
- Görsel/ses: vardiya mekânı, kasa/harf bloğu, kesme, çarpma, doğru ve tekrar-dene sesleri

## Vardiya 2 — Boya Atölyesi

### 5. Yeni kelime mi?
- Çıktı: DYS.DO.6.2
- Oyundaki eylem: yeni kelime olanları seçip gönderir
- Rehberli örnek: gözlük, gözlükçü
- Tekrarlar: yolcu; kitapçı, kitaplık, kitapçık; sütçü, sütlü
- Yanlış kodu: E_YAPIM_CEKIM (her yanlışta nedeni yazar)
- İpucu 1: Bu kelime artık başka bir varlığı ya da kişiyi mi anlatıyor?
- Görsel/ses: vardiya mekânı, kasa/harf bloğu, kesme, çarpma, doğru ve tekrar-dene sesleri

### 6. Yalnız çekim eki
- Çıktı: DYS.DO.6.2
- Oyundaki eylem: yalnız çekim ekinin bağını keser
- Rehberli örnek: kitaplıklar → kitaplık | lar
- Tekrarlar: gözlükçüler → gözlükçü | ler; tuzlukta → tuzluk | ta; oduncular → oduncu | lar
- Yanlış kodu: E_YAPIM_CEKIM (her yanlışta nedeni yazar)
- İpucu 1: Hangi ek kopunca yine aynı eşya ya da aynı meslek kalır?
- Görsel/ses: vardiya mekânı, kasa/harf bloğu, kesme, çarpma, doğru ve tekrar-dene sesleri

### 7. Eklerin sırası
- Çıktı: DYS.DO.6.2
- Oyundaki eylem: ek kasalarını doğru sırayla indirir
- Rehberli örnek: kitaplıklar
- Tekrarlar: simitçiler; tuzluklar; boyacılar
- Yanlış kodu: E_SIRA, E_UYUM (her yanlışta nedeni yazar)
- İpucu 1: Önce ne oluştu, sonra kaç tane oldu?
- Görsel/ses: vardiya mekânı, kasa/harf bloğu, kesme, çarpma, doğru ve tekrar-dene sesleri

### 8. Bozuk sipariş
- Çıktı: DYS.DO.6.3
- Oyundaki eylem: yanlış eki koparır, doğrusunu takar
- Rehberli örnek: sütlü → sütçü
- Tekrarlar: tuzlu → tuzsuz; boyalı → boyacı; kitaplık → kitapçı
- Yanlış kodu: E_ANLAM, E_UYUM, E_BENZESME (her yanlışta nedeni yazar)
- İpucu 1: Müşterinin istediği kişi mi, eşya mı, yokluk mu?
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
- Tekrarlar: oduncu; balcı; saatçi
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

### 12. Aileye yabancı
- Çıktı: DYS.DO.6.1
- Oyundaki eylem: aileden olmayan kelimeyi indirir
- Rehberli örnek: balık yabancıydı
- Tekrarlar: pasta yabancıydı; masal yabancıydı; kazak yabancıydı
- Yanlış kodu: E_AKRABA (her yanlışta nedeni yazar)
- İpucu 1: Bu kelimenin anlamı kökün anlamıyla bağlı mı?
- Görsel/ses: vardiya mekânı, kasa/harf bloğu, kesme, çarpma, doğru ve tekrar-dene sesleri

## Vardiya 4 — Çatı

### 13. Ünlü nitelikleri
- Çıktı: DYS.DO.6.5
- Oyundaki eylem: ünlüleri niteliğine göre seçer
- Rehberli örnek: a o
- Tekrarlar: ö i e; u ö; ı ü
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
- Oyundaki eylem: ünsüzleri sert/yumuşak ayırır
- Rehberli örnek: k t ş
- Tekrarlar: b z; p h; d n r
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

### 18. Yumuşayan harf
- Çıktı: DYS.DO.6.6, KY.6.2
- Oyundaki eylem: değişen harfe dokunur, yenisini takar; ya da “değişmez” der
- Rehberli örnek: kitap+ı → kitabı
- Tekrarlar: ağaç+ı → ağacı; kanat+ı → kanadı; çorap+ı → çorabı; top+u → topu
- Yanlış kodu: E_YUMUSAMA (her yanlışta nedeni yazar)
- İpucu 1: Kelimeyi ekle birlikte sesli söyle; hangi ses başka çıkıyor?
- Görsel/ses: vardiya mekânı, kasa/harf bloğu, kesme, çarpma, doğru ve tekrar-dene sesleri

### 19. Düşen ses
- Çıktı: DYS.DO.6.6, KY.6.2
- Oyundaki eylem: düşen harfi koparır; ya da “düşmez” der
- Rehberli örnek: burun+u → burnu
- Tekrarlar: ağız+ı → ağzı; alın+ı → alnı; boyun+u → boynu; oyun+u → oyunu
- Yanlış kodu: E_UNLU_DUSMESI (her yanlışta nedeni yazar)
- İpucu 1: Ekli hâlini sesli söyle; hangi ünlü duyulmuyor?
- Görsel/ses: vardiya mekânı, kasa/harf bloğu, kesme, çarpma, doğru ve tekrar-dene sesleri

### 20. Sert ses kardeşliği
- Çıktı: DYS.DO.6.6, KY.6.2
- Oyundaki eylem: sertliğe ve uyuma göre ek kasasını seçer
- Rehberli örnek: dolapta
- Tekrarlar: sokaktan; kitapçık; simitte
- Yanlış kodu: E_BENZESME, E_UYUM (her yanlışta nedeni yazar)
- İpucu 1: Kökün son sesi sert mi? Son ünlüsü kalın mı?
- Görsel/ses: vardiya mekânı, kasa/harf bloğu, kesme, çarpma, doğru ve tekrar-dene sesleri

Tekrar kuralı: işin son örneği yardımsız ve hatasız değilse aynı işten yeni örnek gelir; iş içinde herhangi bir yanlış olduysa sonuncu doğru olsa bile bir yeni örnek daha gelir.
