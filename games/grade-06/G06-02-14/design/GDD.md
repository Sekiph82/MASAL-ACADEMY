# Renk Laboratuvarı (G06-02-14) — kısa oyun tasarımı

Kaynak oyun: Pip & Pigment (Linus, MIT, commit e1e594f). Koşu, boya dünyası, hareket ve ses kalır. Kahraman, hikâye, ad ve ana karar bizimdir.

## Dünya ve kahraman
Renk Vadisi'nde gündüz her yer boya gibi parlar. Yol, güneş almayan **Karanlık Geçitler**le kesilir. **Pırıl**, beyaz tüylü, yeşil pelerinli genç bir cırboğadır; fener taşır. Vadinin öbür ucundaki ışık şenliğine gidiyor. Silah, düşman, can ve ceza yok.

## Ana hareket
Koş → geçitte dur → ışığı düşünerek yolu kur → feneri yak → sonucu gör.

**Tek kural:** Bir yüzeyi, bize geri gönderdiği ışıkla görürüz. Gelen ışığı tümüyle soğuran yüzey siyah görünür. Karanlıkta görünmeyen taşa Pırıl basmaz.

Taşlar önce gün ışığında görünür. Öğrenciye hangi ışığın kalacağı söylenir ve o ışıkta görünecek taşları önceden seçer. Fener yanınca bütün sahne aynı kuralla boyanır: ekrandaki renk = yüzeyin yansıttığı × gelen ışık.

## Geçit türleri
| Tür | Öğrencinin yaptığı | Çıktı |
|---|---|---|
| Taş yolu | Verilen ışıkta görünecek taşı her sıradan seçer | FB.6.4.6 |
| Fener seçimi | Yoldaki bütün taşları gösterecek ışığı bulur | FB.6.4.6 |
| Taş ustası | Bir taşın hangi ışığı yansıtıp hangisini soğuracağını kurar | FB.6.4.4, 6.4.6 |
| Prizma köprüsü | Bütün kalasları yakan ışığı bulur; tek renkli fenerde hangisinin yanacağını bilir | FB.6.4.5 |
| Buz | Hangi örtünün altındaki buzun en çok eriyeceğini bilir | FB.6.4.4 |
| Baykuş (transfer) | Pırıl'ı bu ışıkta karanlığa karıştıracak pelerini seçer | FB.6.4.6 |
| Tabela (transfer) | Yanlış oku görünmez yapan ışığı seçer | FB.6.4.6 |

Baykuş korkutucu değildir: gördüğü herkese çok uzun masallar anlatır, Pırıl ise şenliğe geç kalmak istemez.

## Akış (yaklaşık 6–8 dakika, 14 geçit)
1. **Işık geri dönerse görünür** (örnek): beyaz ve kırmızı ışıkta taş yolu, adım adım anlatım.
2. **Fenerin sırları** (rehberli): yeşil ışık, taş ustası, fener, prizma, buz. Üç ipucu.
3. **Işık yanmadan bil** (bağımsız): mavi ışıkta dört sıra, siyah ya da beyaz taş, karışık yol, kalaslar. Tek ipucu.
4. **Yeni durumlar** (transfer): tabela, baykuş, renkli ışıkta buz.

Bağımsız bölümde yanlış yapılan geçit, farklı verili yeni bir geçitle yeniden gelir. İpucuyla ya da ikinci denemede geçilen geçit bağımsız sayılmaz.

## Yanlış karar
Pırıl taşın önünde durur, düşmez. Işık yolu çizimle gösterilir: "Yeşil taş kırmızı ışığı soğurdu. Geriye ışık dönmedi, taş siyah göründü." Öğrenci geri dönüp yeniden seçer.

## Bilimsel sınırlar
- Taşların boyası tek rengi yansıtacak biçimde idealleştirildi. Oyun bunu söyler: gerçek boyalar biraz başka ışık da yansıtır.
- Boya karıştırmak ile ışık karıştırmak ayrı şeylerdir; oyunda boya karıştırılmaz.
- Sarı, camgöbeği ve eflatun yalnız taş ustasındaki yanlış sonucu göstermek için geçer, sorulmaz.
- Buz geçidinde örtüler aynı kumaş, aynı kalınlık ve aynı ışıktadır; yalnız renkleri farklıdır.

## Rahatlık
Süre yok. Koşu bölümünde toplanan ışık tohumları yalnız süstür, kaçırılınca bir şey olmaz. Renk adları yazılıdır; oyun yalnız renge bakarak oynanmak zorunda değildir. Ses kapatma, az hareket ve hafif görüntü seçeneği var. WebGL yoksa aynı kurallar sade iki boyutlu görünümde oynanır.
