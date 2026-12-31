# Baş Editör (G06-03-17) — Oyun tasarımı

Durum: 20 iş oynanabilir (liste LEVEL_PLAN.md). Görünüm: 2.5D (boyalı sanat + DOM dizgi kalıbı). Kazanım: T.Y.6.18 yazım.

## Fantezi
"Sen okul gazetesinin baş editörüsün; gazete bu gece basılacak." Yanında dizgici porsuk **Kurşun** vardır (özgün karakter).

## Üç fikir
| Fikir | Özet | Karar |
|---|---|---|
| A. **Dizgi kalıbı** | Cümle metal harflerle dizilir. Harflerin arasını açar ya da kapatırsın; büyük harf kolunu kaldırır, kesme damgasını basarsın. Baskı koluna basınca gazete çıkar; yanlış yazım fotoğrafı yazının gerçekte anlattığı şeye çevirir. | **Seçildi** |
| B. Kesme bandı | Kelimeler banttan akar, doğru yerden bıçakla kesilir (BlockNinja gibi). | Reddedildi: nişan ve zaman baskısı; ıskalamak yazım hatası gibi görünür. |
| C. Kırmızı kalem | Basılı sayfada hatayı işaretlersin. | Reddedildi: test dekoru olur; 03-18 ile aynı eylem. |

A'nın gerekçesi: ayrı/bitişik kararı elle yapılan bir boşluktur; büyük harf ve kesme de aynı tezgâhta birer el hareketidir. Sonuç görünür ve güldürür: "Kedide uyudu" derken "Kedi de uyudu" basarsan fotoğraf uyuyan kedi ile köpeğe döner.
Kelime Fabrikası (kök-ek bağını ipte keser) ve Kelime Eşleştirme (kart eşler) ile farkı: burada anlam önceden verilmiştir (fotoğraf), çocuk o anlamı **yazıya döker**; ip, sallanan parça ya da eşleştirme yoktur.

## Döngü (30 sn)
Fotoğrafa bak → kalıpta araya dokun (ya da parmağını aşağı çek) → Baskıya ver → merdane geçer, altyazı basılır → doğruysa BASILDI; yanlışsa fotoğraf okurun anladığı şeye döner, Kurşun nedenini söyler → Dizgiye dön.

## Tahmine karşı
- Kalıp bitişik de ayrı da gelir; gelişi cevabı ele vermez. Planlı üç tekrarın ikisi yanlış, biri doğru gelir.
- Aynı harfler iki doğru cümle kurar; hangisinin doğru olduğunu yalnız fotoğraf belirler.
- Her harf arası aynı görünür ve dokunulabilir.
- Sayfa, son iki altyazı yardımsız ve ilk baskıda doğru olunca kapanır. Hep "Baskıya ver" ya da hep "da'dan önceye dokun" sayfayı bitiremez (birim testi).

## Yirmi iş, yirmi eylem
Her iş kendi sahnesi ve el hareketiyle gelir (kalıp kesme, harf çarkı, prova işareti, kaynak rayı, muhabir seçimi, kadranlı telefon, daktilo, kural panosu, tabela boyama, kasaba turu, pazar oluğu, plaka dövme, ip bağlama, kitap sırtı, takvim silindiri, harf yuvası, zımba, sürgü, geri dönen prova, son okuma). Ortak olan: **Baskıya ver → gazetede görünür sonuç**; her iş sonunda okunabilen bir sayfa, en sonda yirmi sayfalık gazete.

## Yardım azalışı
1. Her işin ilk örneği rehberli: doğru yer parlar, Kurşun yöntem sorusunu sorar.
2. Sonraki örnekler yardımsız. İpucu 1: yöntem sorusu; İpucu 2 (yalnız bir yanlış baskıdan sonra): doğrunun nedeni.
3. Son işler yardımsız ve ilk baskıda doğru olana dek aynı işin yeni örneği gelir. Atlama yoktur.

## Tahmine karşı
- Açılış dizilişi karışık, bazen zaten doğru; seçmeli işlerde hiçbir şey seçili gelmez, seçenek sırası karışır.
- 1. işte iki figürlü fotoğrafta yer eki, tek figürlüde bağlaç doğru olabilir (nottaki önceki haber belirler).
- Hep ayır, hep birleştir, hiç dokunmadan bas: ilerletmez (birim testi).

## Hata → dünya
| Kod | Dünyada | Açıklama |
|---|---|---|
| E_DA_AYRI | fotoğraf "… da/de …" anlamına döner | yer bildiriyor, bitişik |
| E_DA_BITISIK | fotoğraf "…da/…de" (yerde) anlamına döner | "dahi" bağlacı, ayrı |
| E_SINIR | DİZGİ HATASI damgası, bölünen yazı basılır | yalnız gereken yeri değiştir |
| öteki kodlar | yanlış yazı o işin sonuç sahnesinde görünür (devrilen harfler, sallanan tabela, gülen kasaba, dolanan sincap…), okurun sözü üstte | işin kuralı, en çok 20 kelime |

## Sonuç sahneleri
Anlam gerçekten değişiyorsa o anlam çizilir ve “Okur bunu anladı” etiketiyle gösterilir (kitabın içinde alışveriş, ikiye bölünen gemi, kaçan kale, gözlüklü ev; 13. işte öteki resim). Anlam değişmiyorsa matbaada ya da kasabada bir aksilik gösterilir; anlam farkı iddia edilmez.

## Bir baskıda birkaç karar
2, 3, 4, 5, 9, 11, 13 ve 16. işlerde bir baskı iki ya da üç satırdan oluşur; 10. işte iki tabela yanlıştır.

## Aşama
İlk haber `guided`, sonrakiler yardımı azalan uygulama. Sonraki sayfalarda `independent` ve `transfer`. MEB durağı ortak köprüyle sayfa sonlarında.

## Sanat ve ses
Codex ImageGen: gece matbaası, Kurşun (4 poz), 8 haber resmi, baskı makinesi, merdane. Harfler ve damgalar kodla. Sesler `masal-sfx`: ayırma, birleştirme, baskı, doğru, tekrar dene, ipucu, sayfa sonu.

## ERA grafik standardı
Tuval katmanı `ERA.configureCanvas2D` ve kare süresi ölçümü. 3B teknikler N/A: sahne DOM + 2B; harfler CSS ışık-gölge.

## Yasaklar
Süre, can, puan yarışı, sohbet, reklam, silah/bomba yok. Takma ad yalnız ekranda (ilk ve son).

## Dış kaynak
BlockNinja (github.com/ishaanSh06/BlockNinja, commit a3d523bac6f41302a635b2e01f757e73f460fc71, depo lisansı BSD-3-Clause) incelendi. Depo kendini "Fruit Ninja klonu" diye tanıtıyor ve kodda `__menja__` anahtarı var: kod büyük olasılıkla başka bir yazarın "Menja" çalışmasından türemiş, bu yüzden depodaki lisans beyanı kaynağı tek başına kanıtlamıyor. **Kod, görsel ve ses alınmadı**; yalnız "parmakla çekip kesme, iz ve kıvılcım" fikri kullanıldı, kendimiz yazdık (`game/main.js`).

## Kesme işleri (sahip kararı 2026-12-31)
Beş iş meyve kesme oyunlarının kuralıyla oynanır: cümle şeritleri aşağıdan havaya atılır, tepede kısa süre durur, parmak savrulunca kesildiği yerden ikiye bölünür, mürekkep saçılır. Yalnız kural ve his alındı; kod, görsel, ses, ad yeni yapıldı (BlockNinja kodu kullanılmadı).
- Kesilmesi gereken: yanlış bitişik yazı. Kesik, doğru yere bir parmak eni (30 birim) yakınsa oraya oturur; değilse şerit bölünür, sonra yeniden gelir.
- Kesilmemesi gereken: doğru yazı (bombanın yerinde). Kesilirse mürekkep lekesi ve nedeni çıkar; can, süre, puan kaybı yoktur, o dalga temiz sayılmaz.
- Kaçan şerit yanlış sayılmaz, yeniden havalanır. Süre ve hız ödülü yoktur. “Yavaş akış” düğmesi uçuşu %65 hıza indirir (azaltılmış hareket ayarında açık gelir).
- İlk dalga rehberli (makas çizgisi ve parmak), sonra iki dalga arka arkaya yardımsız temiz olana dek sürer.
- Aynı savurmada iki yanlış yazı kesilince “İkisi birden!” çıkar.
- Sıra: 2, 6, 11, 20 ve 24. işler (da/de, ki, mi, aynı söz, karışık). “Şey” yazımı T.Y.6.18 6. sınıf notundaki kapsamda sayılmadığı için eklenmedi.
- Uçuş, kesik ve dalga kuralları `game/kesme.js` ile `game/rules.js` içinde belirlenimcidir; görünüm `game/kesme-view.js`.

## Sayım (2026-12-31 incelemesi)
25 iş oynanır; **23 farklı görev** sayılır: 24. ve 25. sıradaki iş sayımı içinde da/de, ki, mi kesme eylemi öncekilerle aynıdır (yineleme). Hedef 20 farklı görevin üstündedir.
- Şeritler 7,8 saniyelik turlarda atılır; havada üçe kadar şerit olur, yazılar üst üste binmez. Kesik sayılması için parmak kâğıdın bir kenarından girip öbüründen çıkar; şerit boyunca yatay savurma kesmez.
- Son okumada yardım üç adımdır: kaç satır yanlış, konusu, hangi satır ve nedeni. Sözler sayfanın o anki hâlinden üretilir (`rules.message`).
- Eski (sürüm 3) kayıtta atlanmış kesme işleri, süren iş bittikten sonra sırayla açılır. Bozuk kayıt yok sayılır, oyun baştan başlar.

