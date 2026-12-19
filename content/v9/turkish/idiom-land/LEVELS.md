# Deyimler Ülkesi (G06-03-04) — Level listesi

6. sınıf Türkçe: yazısında (T.Y.6.16) ve konuşmasında (T.K.6.21) açık ve örtük ifadeleri kullanma — örtük ileti unsurunu (benzetme, kişileştirme, konuşturma, abartma, karşıtlık, deyim, mecaz) seçip bağlama uygun yerleştirme ve örtük iletiyi açık ifade etme. Kaynak: [MEB Ortaokul Türkçe Öğretim Programı](https://tymm.meb.gov.tr/assets/pdf/ortaokul-turkce-dersi_20260902_111157_977.pdf). 15 seviye, 101 görev (86 özgün + 15 MEB yuvası), 67 özgün metin. Kurallar, çakışma tablosu ve biçim: [SPEC.md](SPEC.md).

| L | Seviye | Tema | Kodlar | Görev |
|---:|---|---|---|---:|
| 1 | Harfi’nin Ekranı: Örtük İletiyi Açık Söyle | 5 Bilim ve Teknoloji | T.Y.6.16 | 6 |
| 2 | Benzetme Modülü: İki Şeyi Ortak Yönle Bağla | 5 Bilim ve Teknoloji | T.Y.6.16 | 6 |
| 3 | Canlanan Makineler: Kişileştirme ve Konuşturma | 5 Bilim ve Teknoloji | T.Y.6.16 | 6 |
| 4 | Abartma ve Karşıtlık Modülleri | 5 Bilim ve Teknoloji | T.Y.6.16 | 6 |
| 5 | Deyim Kesesi ve Mecaz Modülü | 5 Bilim ve Teknoloji | T.Y.6.16 | 6 |
| 6 | Bağlam Kadranı: Açık mı, Örtük mü? | 5 Bilim ve Teknoloji | T.Y.6.16 | 6 |
| 7 | VAKA 1 — Robot Fuarı Afişleri | 5 Bilim ve Teknoloji | T.Y.6.16 | 5 |
| 8 | Buluş Defteri: Paragrafta Açık ve Örtük | 5 Bilim ve Teknoloji | T.Y.6.16 | 6 |
| 9 | Fuar Standı: Harfi’ye Sesli Açıkla | 5 Bilim ve Teknoloji | T.K.6.21 | 6 |
| 10 | Fuar Standı: Konuşmanda Örtük İleti | 5 Bilim ve Teknoloji | T.K.6.21 | 6 |
| 11 | Söz Mühendisliği: Yaz ve Söyle | 5 Bilim ve Teknoloji | T.K.6.21, T.Y.6.16 | 6 |
| 12 | VAKA 2 — Yapay Zekâ Günü Sunumu | 5 Bilim ve Teknoloji | T.K.6.21, T.Y.6.16 | 5 |
| 13 | Onarım Atölyesi: Harfi ile Kıvılcım’ın Devreleri | 5 (tekrar) | T.K.6.21, T.Y.6.16 | 6 |
| 14 | Bağımsız Akademik Sınav | sınav | T.K.6.21, T.Y.6.16 | 10 |
| 15 | MEB Değerlendirme Yuvaları | değerlendirme | — | 15 |

## 1 · Harfi’nin Ekranı: Örtük İletiyi Açık Söyle

Tema: 5 Bilim ve Teknoloji · Kodlar: T.Y.6.16

### 001 · Model (Ilgın gösterir) · Bir deyimle verilen örtük sevinci Harfi'ye açık bir cümleyle anlatma

- **Metin:** D001 — diyalog: “Fesleğen Saksısındaki İlk Damla”
- **Görev:** Ilgın Hanım sesli düşünüyor: “Ece ‘hepimizin etekleri zil çaldı’ dedi. Harfi bunu harfiyen okudu, ekranına ziller düştü. Ben önce iletiyi sorarım: Kim, ne zaman, ne hissetti? Takım, robot ilk damlayı bırakınca çok sevindi, yerinde duramadı. Kese kartı da bunu söylüyor. Şimdi bunu zilsiz, açıkça söylemeliyim.” Ilgın Hanım'ın bulduğu iletiyi taşıyan açık cümlenin söz balonunu Harfi'nin ekranına gönder.
- **Araç:** harfi_ekrani · **Adımlar:** Ilgın Hanım'ın sesli düşünmesini izle. → Harfi'nin ekranındaki harfiyen resme bak. → İletiyi taşıyan söz balonunu Harfi'nin ekranına gönder.
- **Devre:** Ece'nin sözü Harfi'nin ekranına düşer düşmez eteklerde çalan küçük ziller belirir ve Harfi şaşırır. Öğrenci asıl iletiyi taşıyan açık cümleyi seçince ekran, ilk damlada sevinçten yerinde duramayan takıma döner ve lamba yeşil yanar. Zilleri yeniden getiren ya da ilk damlayı unutan cümle takılınca ekran bulanır, lamba yanmaz.
- **Çözüm:** Doğru açık cümle: 'Robot ilk damlayı toprağa bırakınca takımdaki herkes çok sevindi, yerinde duramadı.' Deyimin Kese anlamı (çok sevindiği için yerinde duramamak (eski ve seyrek kullanımda: çok telaşlanmak)) iletiye açıkça yazıldı; ilk damla ve sevinç korundu, deyim tekrar edilmedi. o2 harfiyen okuma, o3 deyimi tekrar, o4 iletinin bir öğesini (ilk damla) kaybetme.
- **Kanıt:** cümle [3] (0 = başlık; 100+ = ikinci metin) — “hepimizin etekleri zil çaldı”
- **Etkileşim (secim) — cevap anahtarı:**
  - _dünyada:_ `send` → `harfi_ekrani` — Harfi'nin göğsündeki ekrana söz balonu gönderilir ya da cümle yazılır; ileti açık ve tamsa harfiyen resim 0,6 sn'de gerçek sahneye çözülür, öğe ışıkları (kim/ne/nasıl) yanar, test lambası yeşil yanar. Yanlışta: Harfi harfiyen resmi büyütür ve başını kaşır; örtük parça kaldığı için Harfi'nin ekranına yine harfiyen resim düşer; öğe ışıklarından biri sönük kalır, resim yarım döner.
  - ✔ Robot ilk damlayı toprağa bırakınca takımdaki herkes çok sevindi, yerinde duramadı.
  - ✘ Robot ilk damlayı bırakınca takımın eteklerindeki ziller çalmaya başladı. — `E_LITERAL`: Bu cümle sözü harfiyen okuyor; ortada gerçek zil yok, takımın sevinci kayboldu.
  - ✘ Robot ilk damlayı bırakınca hepimizin etekleri zil çaldı, yani çok sevindik. — `E_STILLFIG`: Deyim açıklamada aynen duruyor; Harfi'nin ekranına yine ziller düşer.
  - ✘ Takım, saksı robotunu ilk kez kendi kendine çalışırken görünce sevindi. — `E_KERNEL`: Sevincin nedeni olan ilk damla kayboldu; ileti eksik kaldı.
  - ⚡ **Devre:**
    - bağlam: Harfi · konuşma balonu · amaç: takımın sevincini Harfi'ye anlatmak → **açık** _(Harfi her sözü harfiyen anlar; ona söylenen her şey açık olmalıdır.)_
    - çekirdek ileti: “Robot ilk damlayı bırakınca takım çok sevindi.” · korunacak: ilk damla | çok sevin
    - örtük kaynak (cümle 3): “hepimizin etekleri zil çaldı” = deyim (deyim: “etekleri zil çalmak”, anlam: “çok sevindiği için yerinde duramamak (eski ve seyrek kullanımda: çok telaşlanmak)”)
    - ürün (açık): “Robot ilk damlayı toprağa bırakınca takımdaki herkes çok sevindi, yerinde duramadı.”
    - başlangıçlar: Robot ilk damlayı bırakınca takım …
    - Devrede: Açık cümle takılınca ekrandaki ziller silinir, yerine sevinçle zıplayan takım belirir; lamba yeşil yanar.
    - ✘ ürün: “Robot ilk damlayı bırakınca takımın eteklerinde ziller çaldı.” — `E_LITERAL`: Ziller gerçek sanıldı; takımın çok sevindiği bilgisi cümlede yok.
  - _Gösterilen:_ Harfi'nin ekranı: eteklerde çalan küçük ziller
  - _Gösterilen:_ Kese kartı: etekleri zil çalmak — çok sevindiği için yerinde duramamak (eski ve seyrek kullanımda: çok telaşlanmak)
  - _Gösterilen:_ Açık ifade kartı: İletinin kendisini doğrudan söyle; örtük parçayı tekrar etme.
- **Yanlışta:** E_LITERAL → L1: Sözü Harfi gibi harfiyen okudun; asıl ileti kayboldu. Sözün resmini değil, anlatmak istediği şeyi yaz.; E_STILLFIG → L1: Açıklarken örtük parçayı tekrar ettin; Harfi'nin ekranına yine harfiyen resim düşer. İletinin kendisini yaz.; E_KERNEL → L1: Açık cümlende iletinin bir öğesi değişti ya da eksildi; kim, ne ve nasıl öğelerinin hepsini koru.
- **Kazanım:** T.Y.6.16.b · yardım: full

### 002 · Rehberli · Benzetmeyle verilen örtük bir bilgiyi parçalarına ayırıp Harfi'nin raporuna açık yazma

- **Metin:** D001 — diyalog: “Fesleğen Saksısındaki İlk Damla”
- **Görev:** Deniz'in sözü Harfi'nin ekranına düştü: robot kolunun yanında yürüyen bir kaplumbağa beliriyor. Adımlar sırayla açılıyor. Önce sözdeki parçaları ayır: hangisi iletide kalır, hangisi yalnız Harfi'nin ekranındaki resimdir? Sonra Harfi'nin raporuna iletiyi açık bir cümleyle yaz. Yazın yalnız bu cihazda kalır; istersen silebilirsin.
- **Araç:** harfi_ekrani · **Adımlar:** Deniz'in sözündeki parçaları iki göze ayır. → İletiyi Harfi'nin raporuna açık bir cümleyle yaz.
- **Devre:** Deniz'in sözü ekrana düşer düşmez Harfi robot kolunun yanında ağır ağır yürüyen bir kaplumbağa çizer. Öğrenci önce sözdeki parçaları iki göze ayırır: iletide kalanlar ekranda yeşil, kaplumbağa kırmızı yanar. Açık cümlede kaplumbağa kalırsa ekran yine kaplumbağa çizer; 'yavaş' düşerse kol ekranda donar, çünkü Harfi kolun nasıl uzandığını öğrenemez.
- **Çözüm:** Parçalar: 'Robotun kolu' ve 'yavaş uzanıyor' iletide kalır, 'kaplumbağa' çıkar. Örnek açık cümle: 'Robotun kolu saksıya doğru çok yavaş uzanıyor; ekip onu hızlandırmak istiyor.' Kolun kendisi ve yavaşlığı korundu; benzeyen kaplumbağa cümlede yok.
- **Kanıt:** cümle [5] (0 = başlık; 100+ = ikinci metin) — “Robotun kolu ise kaplumbağa gibi yavaş uzanıyor”
- **Etkileşim (adimli) — cevap anahtarı:**
  - Adım 1 · siniflama
    - _dünyada:_ `carry` → `tabela` — Avatar her sözü taşıyıp ilgili mahalle tabelasının dibine bırakır; doğru tabelada söz tabelaya yapışıp ışır. Yanlışta: örtük parça kaldığı için Harfi'nin ekranına yine harfiyen resim düşer; öğe ışıklarından biri sönük kalır, resim yarım döner.
    - **İletide kalır** ← Robotun kolu; yavaş uzanıyor
    - **Açık cümleden çıkar (Harfi'nin ekranındaki resim)** ← kaplumbağa
    - ✘ kaplumbağa → İletide kalır — `E_STILLFIG`: Kaplumbağa iletide kalırsa Harfi'nin ekranına yine kaplumbağa çizilir.
    - ✘ yavaş uzanıyor → Açık cümleden çıkar (Harfi'nin ekranındaki resim) — `E_KERNEL`: Yavaşlık iletinin kendisidir; çıkarırsan Harfi kolun nasıl uzandığını öğrenemez.
  - Adım 2 (Açık İfade) · yazma
    - _dünyada:_ `type` → `harfi_ekrani` — Harfi'nin göğsündeki ekrana söz balonu gönderilir ya da cümle yazılır; ileti açık ve tamsa harfiyen resim 0,6 sn'de gerçek sahneye çözülür, öğe ışıkları (kim/ne/nasıl) yanar, test lambası yeşil yanar. Yanlışta: örtük parça kaldığı için Harfi'nin ekranına yine harfiyen resim düşer.
    - **Alanlar:** Harfi'nin raporuna açık cümle:
    - **Örnek cevap:** Robotun kolu saksıya doğru çok yavaş uzanıyor; ekip onu hızlandırmak istiyor.
    - ✘ kaplumbağa — `E_STILLFIG`: Cümlede benzeyen hâlâ duruyor; açıklama örtük parçayı taşımamalı.
  - ⚡ **Devre:**
    - bağlam: Harfi · rapor · amaç: robot kolunun hızını Harfi'ye bildirmek → **açık** _(Rapor bilgi verir ve okuyan Harfi her şeyi harfiyen anlar; cümle açık olmalı.)_
    - çekirdek ileti: “Robotun kolu çok yavaş uzanıyor.” · korunacak: Robotun kolu | yavaş
    - örtük kaynak (cümle 5): “Robotun kolu ise kaplumbağa gibi yavaş uzanıyor” = benzetme (benzetilen: “Robotun kolu”, benzeyen: “kaplumbağa”, ortak yön: “çok yavaş hareket etmesi”, edat: “gibi”)
    - ürün (açık): “Robotun kolu saksıya doğru çok yavaş uzanıyor; ekip onu hızlandırmak istiyor.”
    - başlangıçlar: Robotun kolu … uzanıyor.
    - Devrede: Parçalar doğru gözlere girince kaplumbağa ekrandan silinir; açık cümle takılınca ekranda saksıya ağır ağır uzanan kol belirir.
    - ✘ ürün: “Robotun kolu bir kaplumbağa kadar yavaş uzanıyor.” — `E_STILLFIG`: Kaplumbağa açık cümlede kaldı; ekran yine kaplumbağa çizer.
    - ✘ ürün: “Robotun kolunun yanında bir kaplumbağa yürüyor.” — `E_LITERAL`: Söz harfiyen okundu; kolun yavaş uzandığı bilgisi kayboldu.
- **Rubrik (otomatik puan yok; öğretmen/ebeveyn onayı):** İleti: robot kolu ve kolun yavaşlığı cümlede korunmuş.; Açık: kaplumbağa ya da başka örtük parça cümlede kalmamış.; Bağlam: rapor Harfi için olduğundan cümle doğrudan söylenmiş.
- **Yanlışta:** E_STILLFIG → L1: Açıklarken örtük parçayı tekrar ettin; Harfi'nin ekranına yine harfiyen resim düşer. İletinin kendisini yaz.; E_LITERAL → L1: Sözü Harfi gibi harfiyen okudun; asıl ileti kayboldu. Sözün resmini değil, anlatmak istediği şeyi yaz.; E_KERNEL → L1: Açık cümlende iletinin bir öğesi değişti ya da eksildi; kim, ne ve nasıl öğelerinin hepsini koru.
- **Kazanım:** T.Y.6.16.b · yardım: full

### 003 · Azalan yardım · Kişileştirmeyle verilen örtük bir bilgiyi korunacak öğeleri seçerek açık yazma

- **Metin:** D002 — buluş defteri: “Kuş Yemliği Kamerası”
- **Görev:** Mert'in buluş defterindeki 3. cümle Harfi'nin ekranına düştü: kamera yatağından kalkıp esniyor. Harfi şaşkın. Önce Harfi Gözlüğü ile iletide korunacak öğelere dokun, sonra cümlenin iletisini Harfi'ye açık bir cümleyle yaz. İpucunu yalnız istersen açabilirsin. Yazın yalnız bu cihazda kalır; istersen silebilirsin.
- **Araç:** harfi_ekrani · **Adımlar:** Harfi Gözlüğü ile iletide korunacak öğelere dokun. → Harfi'ye açık cümleyi yaz.
- **Devre:** Mert'in cümlesi ekrana düşer düşmez Harfi yorganından kalkıp esneyen bir kamera çizer ve 'Kamera nasıl uyur?' diye sorar. Öğrenci korunacak öğeleri seçince bu öğeler ekranda yeşil çerçeve alır. Açık cümlede 'uyanıp' kalırsa kamera yine yatağından kalkar; 'çalışmaya başlama' bilgisi düşerse ekran boş bir yemlik gösterir ve lamba yanmaz.
- **Çözüm:** Korunacak öğeler: her sabah, kameranın gün doğmadan çalışmaya başlaması. Örnek açık cümle: 'Kameramız her sabah güneş doğmadan çalışmaya başlıyor ve kuş gelince çekime hazır oluyor.' 'Uyanmak' insana özgü davranışı yerine kameranın gerçekte yaptığı iş (çalışmaya başlamak) yazıldı.
- **Kanıt:** cümle [3] (0 = başlık; 100+ = ikinci metin) — “Kameramız her sabah güneşten önce uyanıp kuşları bekliyor”
- **Etkileşim (adimli) — cevap anahtarı:**
  - Adım 1 · coklu_secim
    - _dünyada:_ `tap` → `harfi_gozlugu` — Harfi Gözlüğü açıkken öğrenci sahnedeki parçalara dokunur; dokunulan parça parlar ve kendi açıklamasını söyler. Yanlışta: Harfi harfiyen resmi büyütür ve başını kaşır; örtük parça kaldığı için Harfi'nin ekranına yine harfiyen resim düşer.
    - ✔ her sabah
    - ✔ kameranın gün doğmadan çalışmaya başlaması
    - ✘ kameranın gerçekten uykudan kalkması — `E_LITERAL`: Kamera uyumaz; 'uyanmak' burada çalışmaya başlamayı anlatıyor.
    - ✘ 'uyanıp' sözcüğünün kendisi — `E_STILLFIG`: Bu sözcük açık cümleye taşınırsa Harfi yine uyuyan bir kamera çizer.
  - Adım 2 (Açık İfade) · yazma
    - _dünyada:_ `type` → `harfi_ekrani` — Harfi'nin göğsündeki ekrana söz balonu gönderilir ya da cümle yazılır; ileti açık ve tamsa harfiyen resim 0,6 sn'de gerçek sahneye çözülür, öğe ışıkları (kim/ne/nasıl) yanar, test lambası yeşil yanar. Yanlışta: örtük parça kaldığı için Harfi'nin ekranına yine harfiyen resim düşer.
    - **Alanlar:** Harfi'ye açık cümle:
    - **Örnek cevap:** Kameramız her sabah güneş doğmadan çalışmaya başlıyor ve kuş gelince çekime hazır oluyor.
    - ✘ uyan — `E_STILLFIG`: Uyanma sözü kaldıkça cümle kamerayı hâlâ insan gibi anlatıyor.
  - ⚡ **Devre:**
    - bağlam: Harfi · konuşma balonu · amaç: kameranın ne zaman çalıştığını Harfi'ye açıklamak → **açık** _(Harfi uyanmayı gerçek bir uyku sanıyor; ona her şey açık söylenmeli.)_
    - çekirdek ileti: “Kameramız her sabah gün doğmadan çalışmaya başlıyor.” · korunacak: Kamera | her sabah | çalışmaya
    - örtük kaynak (cümle 3): “Kameramız her sabah güneşten önce uyanıp kuşları bekliyor” = kişileştirme (varlık: “Kameramız”, insana özgü: “güneşten önce uyanıp”)
    - ürün (açık): “Kameramız her sabah güneş doğmadan çalışmaya başlıyor ve kuş gelince çekime hazır oluyor.”
    - başlangıçlar: Kameramız her sabah … çalışmaya başlıyor.
    - Devrede: Açık cümle takılınca ekrandaki yatak silinir; gün doğmadan ışığı yanan ve yemliğe dönen kamera belirir.
    - ✘ ürün: “Kameramız her sabah güneşten önce uyanıp kalkıyor.” — `E_STILLFIG`: 'Güneşten önce uyanıp' açık cümlede kaldı; kamera yine uyuyan biri gibi görünür.
    - ✘ ürün: “Kameramız her sabah uykusundan uyanıp gözlerini açıyor.” — `E_LITERAL`: Kamera gerçekten uyuyormuş gibi okundu; çalışmaya başlama bilgisi yok.
- **Rubrik (otomatik puan yok; öğretmen/ebeveyn onayı):** İleti: kamera, her sabah ve çalışmaya başlama bilgisi korunmuş.; Açık: 'uyanmak' gibi insana özgü bir davranış cümlede kalmamış.; Bağlam: Harfi için cümle doğrudan ve harfiyen doğru söylenmiş.
- **Yanlışta:** E_STILLFIG → L1: Açıklarken örtük parçayı tekrar ettin; Harfi'nin ekranına yine harfiyen resim düşer. İletinin kendisini yaz.; E_LITERAL → L1: Sözü Harfi gibi harfiyen okudun; asıl ileti kayboldu. Sözün resmini değil, anlatmak istediği şeyi yaz.
- **Kazanım:** T.Y.6.16.b · yardım: on_request

### 004 · Hatalı devre · Abartıyı gerçek bir sayı sanan açıklamayı bulup iletiyi açık yazma

- **Metin:** D002 — buluş defteri: “Kuş Yemliği Kamerası”
- **Görev:** Harfi ve Kıvılcım, Zeynep'in 4. cümlesini açık söylemek için iki devre kurdu. Biri hatalı. Test lambasıyla hangisinin hatalı olduğunu ve nedenini bul, sonra iletiyi kendi açık cümlenle yaz. İpucunu yalnız istersen açabilirsin. Yazın yalnız bu cihazda kalır; istersen silebilirsin.
- **Araç:** harfi_ekrani · **Adımlar:** İki devreyi karşılaştır. → Test lambasıyla hatalı devreyi ve nedenini bul. → İletiyi kendi açık cümlenle yaz.
- **Devre:** Zeynep'in cümlesi ekrana düşer düşmez Harfi fotoğrafların yanına bir sayaç koyar ve bine kadar sayar. İki devre yan yana durur: Harfi'nin devresinde sayaç bin gösterir, lamba kırmızı yanar, çünkü ekip gerçekten bin kez saymadı. Kıvılcım'ın devresinde sayaç silinir, ekranda fotoğraflara dönüp dönüp bakan ekip belirir. Öğrenci hatalı devreyi ve nedenini seçip kendi açık cümlesini takınca lamba yeşil yanar.
- **Çözüm:** Hatalı devre Harfi'nin: 'bin kez' gerçek bir sayım değil, çok kez bakıldığını büyüterek anlatıyor. Örnek açık cümle: 'Ekip ilk hafta çektiği fotoğraflara defalarca, hiç sıkılmadan baktı.' İlk hafta, fotoğraflar ve çok kez bakma bilgisi korundu.
- **Kanıt:** cümle [4] (0 = başlık; 100+ = ikinci metin) — “İlk hafta çektiğimiz fotoğraflara bin kez baktık”
- **Etkileşim (adimli) — cevap anahtarı:**
  - Adım 1 · secim
    - _dünyada:_ `test` → `test_lambasi` — Öğrenci test lambasını Harfi'nin ya da Kıvılcım'ın devresine tutar; hatalı devrede lamba kırmızı yanıp bozuk yuvayı gösterir, sağlam devrede yeşil yanar. Yanlışta: öğe ışıklarından biri sönük kalır, resim yarım döner; örtük parça kaldığı için Harfi'nin ekranına yine harfiyen resim düşer.
    - ✔ Harfi'nin devresi hatalı: 'bin kez' sözünü gerçek bir sayı sandı; ekip fotoğraflara çok kez baktığını anlatıyor.
    - ✘ Kıvılcım'ın devresi hatalı: 'defalarca' sözcüğü iletiyi değiştiriyor, çünkü Zeynep cümlesinde bin sayısını açıkça vermiş ve o sayı korunmalıydı. — `E_KERNEL`: Kaynaktaki sayı gerçek bir sayım değil; 'defalarca' iletiyi doğru veriyor.
    - ✘ Harfi'nin devresi doğru, çünkü açık cümle kaynaktaki sözcükleri koruyor. — `E_STILLFIG`: Kaynaktaki sözcükleri korumak açıklama değildir; 'bin kez' cümlede örtük olarak kaldı.
    - _Gösterilen — Harfi:_ Kaynak: bin kez baktık Açık cümle: Ekip ilk hafta çektiği fotoğraflara tam bin kez baktı. Harfi: 'Bin kez saydım, doğru!'
    - _Gösterilen — Kıvılcım:_ Kaynak: bin kez baktık Açık cümle: Ekip ilk hafta çektiği fotoğraflara defalarca baktı.
  - Adım 2 (Açık İfade) · yazma
    - _dünyada:_ `type` → `harfi_ekrani` — Harfi'nin göğsündeki ekrana söz balonu gönderilir ya da cümle yazılır; ileti açık ve tamsa harfiyen resim 0,6 sn'de gerçek sahneye çözülür, öğe ışıkları (kim/ne/nasıl) yanar, test lambası yeşil yanar. Yanlışta: örtük parça kaldığı için Harfi'nin ekranına yine harfiyen resim düşer.
    - **Alanlar:** Düzeltilmiş açık cümle:
    - **Örnek cevap:** Ekip ilk hafta çektiği fotoğraflara defalarca, hiç sıkılmadan baktı.
    - ✘ bin kez — `E_STILLFIG`: Abartılı sayı cümlede kaldıkça Harfi yine bine kadar sayar.
  - ⚡ **Devre:**
    - bağlam: Harfi · konuşma balonu · amaç: ekibin fotoğraflara ne kadar ilgi gösterdiğini anlatmak → **açık** _(Harfi sayıları her zaman gerçek ölçüm sanar; ona yalnız açık bilgi verilmeli.)_
    - çekirdek ileti: “Ekip ilk hafta çektiği fotoğraflara defalarca baktı.” · korunacak: ilk hafta | fotoğraf | defalarca
    - örtük kaynak (cümle 4): “İlk hafta çektiğimiz fotoğraflara bin kez baktık” = abartma (abartı: “bin kez baktık”, gerçekte: “fotoğraflara defalarca baktık”)
    - ürün (açık): “Ekip ilk hafta çektiği fotoğraflara defalarca, hiç sıkılmadan baktı.”
    - Devrede: Hatalı devre ayrılınca sayaç ekrandan silinir; fotoğraflara dönüp dönüp bakan ekip belirir.
    - ✘ ürün: “Ekip ilk hafta çektiği fotoğraflara tam bin kez baktı.” — `E_LITERAL`: Abartı gerçek bir sayım sanıldı; 'defalarca' iletisi kayboldu.
- **Rubrik (otomatik puan yok; öğretmen/ebeveyn onayı):** İleti: ilk hafta, fotoğraflar ve çok kez bakma bilgisi korunmuş.; Açık: 'bin kez' gibi büyütülmüş bir sayı cümlede kalmamış.; Bağlam: Harfi sayıları gerçek sandığı için cümle doğrudan söylenmiş.
- **Yanlışta:** E_LITERAL → L1: Sözü Harfi gibi harfiyen okudun; asıl ileti kayboldu. Sözün resmini değil, anlatmak istediği şeyi yaz.; E_KERNEL → L1: Açık cümlende iletinin bir öğesi değişti ya da eksildi; kim, ne ve nasıl öğelerinin hepsini koru.; E_STILLFIG → L1: Açıklarken örtük parçayı tekrar ettin; Harfi'nin ekranına yine harfiyen resim düşer. İletinin kendisini yaz.
- **Kazanım:** T.Y.6.16.b · yardım: on_request

### 005 · Bağımsız · Konuşturmayla verilen örtük bir iletiyi yardım almadan Harfi'ye açık yazma

- **Metin:** D003 — haber: “Çatıdaki Rüzgâr Ölçer Döndü”
- **Görev:** Okul bülteninde rüzgâr ölçerle ilgili bir haber var. Harfi 4. cümleyi okuyunca ekranında konuşan bir rüzgâr ölçer beliriyor ve Harfi uçurtma hazırlamaya koşuyor. Sude'nin anlatmak istediği asıl iletiyi Harfi'ye açık bir cümleyle yaz. Yazın yalnız bu cihazda kalır; istersen silebilirsin.
- **Araç:** harfi_ekrani · **Adımlar:** Haberdeki 4. cümleyi oku. → İletiyi Harfi'ye açık bir cümleyle yaz.
- **Devre:** Sude'nin cümlesi ekrana düşer düşmez Harfi çatıda bağıran bir rüzgâr ölçer çizer ve uçurtma aramaya koşar. Öğrencinin açık cümlesi takılınca ekran yalnız iki şey bekler: dönen kanatlar ve rüzgârın çok güçlü olduğu bilgisi. Rüzgâr ölçerin sözü cümlede kalırsa ekran yine konuşan ölçer çizer; rüzgârın gücü düşerse ekranda hareketsiz bir çatı kalır.
- **Çözüm:** Örnek açık cümle: 'Dün öğleden sonra rüzgâr ölçerin kanatları hızla döndü; bu, rüzgârın çok güçlü estiğini gösteriyordu.' Ölçerin sözü yerine sözün taşıdığı bilgi (rüzgâr çok güçlü) yazıldı. Eşdeğer cümleleri yetişkin kabul eder.
- **Kanıt:** cümle [3, 4] (0 = başlık; 100+ = ikinci metin) — “Rüzgâr ölçer sanki”
- **Etkileşim (yazma) — cevap anahtarı:**
  - _dünyada:_ `type` → `harfi_ekrani` — Harfi'nin göğsündeki ekrana söz balonu gönderilir ya da cümle yazılır; ileti açık ve tamsa harfiyen resim 0,6 sn'de gerçek sahneye çözülür, öğe ışıkları (kim/ne/nasıl) yanar, test lambası yeşil yanar. Yanlışta: örtük parça kaldığı için Harfi'nin ekranına yine harfiyen resim düşer.
  - **Alanlar:** Harfi'ye açık cümle:
  - **Örnek cevap:** Dün öğleden sonra rüzgâr ölçerin kanatları hızla döndü; bu, rüzgârın çok güçlü estiğini gösteriyordu.
  - ✘ diye seslen — `E_STILLFIG`: Rüzgâr ölçerin sesleniş sözü açık cümlede kaldı.
  - ⚡ **Devre:**
    - bağlam: Harfi · konuşma balonu · amaç: rüzgârın durumunu Harfi'ye doğru anlatmak → **açık** _(Harfi konuşan bir ölçer sanıyor; ona yalnız açık bilgi verilmeli.)_
    - çekirdek ileti: “Dün öğleden sonra rüzgâr ölçerin kanatları hızla döndü ve rüzgârın çok güçlü olduğunu gösterdi.” · korunacak: rüzgâr ölçer | rüzgârın çok güçlü
    - örtük kaynak (cümle 4): “Rüzgâr ölçer sanki “Bugün rüzgâr çok güçlü, uçurtmaları hazırlayın!” diye sesleniyordu” = konuşturma (varlık: “Rüzgâr ölçer”, söz: “Bugün rüzgâr çok güçlü, uçurtmaları hazırlayın!”)
    - ürün (açık): “Dün öğleden sonra rüzgâr ölçerin kanatları hızla döndü; bu, rüzgârın çok güçlü estiğini gösteriyordu.”
    - Devrede: Açık cümle takılınca konuşan ölçer silinir; ekranda hızla dönen kanatlar ve güçlü rüzgâr okları belirir.
    - ✘ ürün: “Rüzgâr ölçer “Bugün rüzgâr çok güçlü, uçurtmaları hazırlayın!” diye bağırdı.” — `E_STILLFIG`: Ölçerin tırnak içindeki sözü açık cümlede aynen kaldı.
    - ✘ ürün: “Rüzgâr ölçer dün öğleden sonra konuşmaya başladı ve uçurtmaları hazırlattı.” — `E_LITERAL`: Ölçer gerçekten konuşmuş sanıldı; rüzgârın gücü bilgisi kayboldu.
- **Rubrik (otomatik puan yok; öğretmen/ebeveyn onayı):** İleti: rüzgâr ölçer ve rüzgârın çok güçlü olduğu bilgisi korunmuş.; Açık: ölçerin tırnak içindeki sözü ya da konuşma davranışı cümlede kalmamış.; Bağlam: Harfi için bilgi doğrudan söylenmiş.
- **Yanlışta:** E_STILLFIG → L1: Açıklarken örtük parçayı tekrar ettin; Harfi'nin ekranına yine harfiyen resim düşer. İletinin kendisini yaz.; E_LITERAL → L1: Sözü Harfi gibi harfiyen okudun; asıl ileti kayboldu. Sözün resmini değil, anlatmak istediği şeyi yaz.
- **Kazanım:** T.Y.6.16.b · yardım: none

### 006 · Transfer · Günlükteki deyimli bir cümlenin iletisini jüri raporuna açık yazma

- **Metin:** D004 — günlük: “Kedi Mama Makinesinin Kapağı”
- **Görev:** Fuar jürisi, takımların çalışmasını anlatan kısa bir rapor istiyor. Rapor jürinin önünde bilgi olarak okunacak. Nehir'in günlüğündeki 4. cümlenin iletisini rapora açık bir cümleyle yaz. Yazın yalnız bu cihazda kalır; istersen silebilirsin.
- **Araç:** harfi_ekrani · **Adımlar:** Günlüğün 4. cümlesini oku. → İletiyi jüri raporuna açık bir cümleyle yaz.
- **Devre:** Bu kez ekranın karşısında Harfi değil, jüri masası var. Nehir'in cümlesi rapor sayfasına düşer düşmez kâğıt üstünde, yorulup duran iki kafa resmi belirir; jüri üyeleri kaşlarını kaldırır. Öğrencinin açık cümlesi takılınca resim silinir ve rapor satırı 'kapak sorunu üzerine uzun süre düşünüldü' bilgisiyle dolar. Deyim cümlede kalırsa rapor satırı kırmızı yanar.
- **Çözüm:** Örnek rapor cümlesi: 'Arda ile Nehir bütün hafta kapak sorununu uzun uzun düşündü ve sonunda kapağa küçük bir mandal ekledi.' 'Kafa yormak' deyiminin Kese anlamı (bir konu üzerinde uzun uzun düşünmek) açık yazıldı; kimin, ne zaman, ne üzerinde düşündüğü korundu.
- **Kanıt:** cümle [4] (0 = başlık; 100+ = ikinci metin) — “bütün hafta bu kapak için kafa yorduk”
- **Etkileşim (yazma) — cevap anahtarı:**
  - _dünyada:_ `type` → `meydan_panosu` — Cümle Fuar Meydanı'nın panosuna asılır ya da yazılır; söz panoda canlanır, ziyaretçiler durup bakar ve mahalleye renk dalgası yayılır. Yanlışta: örtük parça kaldığı için Harfi'nin ekranına yine harfiyen resim düşer.
  - **Alanlar:** Jüri raporuna açık cümle:
  - **Örnek cevap:** Arda ile Nehir bütün hafta kapak sorununu uzun uzun düşündü ve sonunda kapağa küçük bir mandal ekledi.
  - ✘ kafa yor — `E_STILLFIG`: Deyim rapor cümlesinde aynen kaldı.
  - ⚡ **Devre:**
    - bağlam: fuar jürisi · rapor · amaç: takımın çalışmasını jüriye bildirmek → **açık** _(Rapor jüriye bilgi verir; bilgi her zaman açık ve doğrudan yazılır.)_
    - çekirdek ileti: “Arda ile Nehir bütün hafta kapak sorununu uzun uzun düşündü.” · korunacak: Arda ile Nehir | bütün hafta | kapak sorunu | uzun uzun düşün
    - örtük kaynak (cümle 4): “bütün hafta bu kapak için kafa yorduk” = deyim (deyim: “kafa yormak”, anlam: “bir konu üzerinde uzun uzun düşünmek”)
    - ürün (açık): “Arda ile Nehir bütün hafta kapak sorununu uzun uzun düşündü ve sonunda kapağa küçük bir mandal ekledi.”
    - Devrede: Açık cümle takılınca yorgun kafa resmi silinir; rapor satırında kapak çizimi ve 'uzun uzun düşünüldü' notu belirir.
    - ✘ ürün: “Arda ile Nehir bütün hafta kapak için kafa yordu.” — `E_STILLFIG`: Deyim rapora taşındı; jüri için açık bilgi verilmedi.
    - ✘ ürün: “Arda ile Nehir bütün hafta kafalarını kapağın üstüne koyup yordu.” — `E_LITERAL`: Deyim harfiyen okundu; kapak sorunu üzerine düşünme bilgisi kayboldu.
- **Rubrik (otomatik puan yok; öğretmen/ebeveyn onayı):** İleti: Arda ile Nehir'in bütün hafta kapak sorununu düşündüğü korunmuş.; Açık: deyim ya da harfiyen bir resim cümlede kalmamış.; Bağlam: jüri raporu bilgi verdiği için cümle doğrudan yazılmış.
- **Yanlışta:** E_STILLFIG → L1: Açıklarken örtük parçayı tekrar ettin; Harfi'nin ekranına yine harfiyen resim düşer. İletinin kendisini yaz.; E_LITERAL → L1: Sözü Harfi gibi harfiyen okudun; asıl ileti kayboldu. Sözün resmini değil, anlatmak istediği şeyi yaz.
- **Kazanım:** T.Y.6.16.b · yardım: none


## 2 · Benzetme Modülü: İki Şeyi Ortak Yönle Bağla

Tema: 5 Bilim ve Teknoloji · Kodlar: T.Y.6.16

### 007 · Model (Ilgın gösterir) · Açık bir iletiyi benzetme modülüyle afiş için örtük ifadeye çevirme

- **Metin:** D005 — diyalog: “Kelebek Kanatlı Vantilatör”
- **Görev:** Söz sanatlarını okuduğun metinde bulmayı İki Anlamlı Dünya'da çalışırsın; burada onları kendi yazında kullanırsın. Ilgın Hanım sesli düşünüyor: “İletim belli: Vantilatörün kanatları çok sessiz dönüyor. Afiş ziyaretçinin aklında kalmalı, o yüzden benzetme modülünü takıyorum. Benzetilen yuvasında kanatlar var. Benzeyen için sessizliğiyle bilinen bir şey arıyorum: Kelebek kanatları uçarken hiç ses çıkarmaz. Ortak yön: ses çıkarmadan hareket etmek.” Benzeyen yuvasına Ilgın Hanım'ın uzattığı parçayı tak, sonra afiş cümlesini meydan panosuna as.
- **Araç:** devre_tezgahi · **Adımlar:** Ilgın Hanım'ın sesli düşünmesini izle. → Benzeyen yuvasına parçayı tak. → Afiş cümlesini meydan panosuna as.
- **Devre:** Benzetme modülü tezgâha konur; benzetilen yuvasında vantilatörün kanatları hazırdır. Benzeyen yuvasına kelebek kanatları takılınca ortak yön ışığı 'ses çıkarmadan hareket' diye yanar ve afişte kanatların yanında süzülen kelebekler belirir. Gök gürültüsü takılınca afişten gürültü yükselir, lamba kırmızı yanar; yuva boş kalırsa devre kıvılcım çıkarmaz.
- **Çözüm:** Benzeyen: kelebek kanatları; ortak yön: ses çıkarmadan hareket etmek. Afiş cümlesi: 'Vantilatörün kanatları kelebek kanatları gibi sessiz dönüyor.' Benzetilen ve benzeyen üründe, sessizlik iletisi korundu; ölçüm sonucu afişin altında açık kalır.
- **Kanıt:** cümle [1] (0 = başlık; 100+ = ikinci metin) — “neredeyse hiç ses çıkarmıyor”
- **Etkileşim (adimli) — cevap anahtarı:**
  - Adım 1 (Unsur) · secim
    - _dünyada:_ `plug` → `devre_tezgahi` — Parçalar Devre Tezgâhı'nın yuvalarına takılır ya da yazılır; yuvalar dolunca devre kıvılcım çıkarır ve lamba yanar. Yanlışta: canlanan sahne başka bir olayı gösterir; tezgâhta boş yuva kalır, devre kıvılcım çıkarmaz.
    - ✔ Benzeyen: kelebek kanatları (ortak yön: ses çıkarmadan hareket etmek)
    - ✘ Benzeyen: gök gürültüsü (ortak yön: uzaklardan bile duyulan güçlü bir ses çıkarmak) — `E_DRIFT`: Gök gürültüsü çok ses çıkarır; ileti sessizlikti, bu benzeyen iletiyi tersine çevirir.
    - ✘ Benzeyen yuvası boş: kanatlar gibi sessiz dönüyor — `E_PARTS`: Benzeyen yuvası boş kalınca iki şey birbirine bağlanmaz, benzetme kurulmaz.
  - Adım 2 (Örtük İfade) · secim
    - _dünyada:_ `hang` → `meydan_panosu` — Cümle Fuar Meydanı'nın panosuna asılır ya da yazılır; söz panoda canlanır, ziyaretçiler durup bakar ve mahalleye renk dalgası yayılır. Yanlışta: ziyaretçiler panoya bakıp geçer, sahne renklenmez; canlanan sahne başka bir olayı gösterir.
    - ✔ Vantilatörün kanatları kelebek kanatları gibi sessiz dönüyor.
    - ✘ Vantilatörün kanatları çok sessiz dönüyor. — `E_FLAT`: Bu, çekirdek iletinin kendisi; afişte örtük bir ifade kullanılmadı.
    - ✘ Vantilatörün kanatları kelebek kanatları gibi rengârenk görünüyor. — `E_DRIFT`: Ortak yön renge kaydı; ileti kanatların sessizliğiydi.
  - ⚡ **Devre:**
    - bağlam: fuar ziyaretçileri · afiş · amaç: vantilatörün sessizliğini akılda kalıcı anlatmak → **örtük** _(Afiş ziyaretçinin dikkatini çekmeli; ölçüm sonucu afişin altında ayrıca açık yazılır.)_
    - çekirdek ileti: “Vantilatörün kanatları çok sessiz dönüyor.” · korunacak: Vantilatörün kanatları | sessiz
    - kullanılan unsur: benzetme (benzetilen: “Vantilatörün kanatları”, benzeyen: “kelebek kanatları”, ortak yön: “ses çıkarmadan hareket etmesi”, edat: “gibi”)
    - ürün (örtük): “Vantilatörün kanatları kelebek kanatları gibi sessiz dönüyor.”
    - başlangıçlar: Vantilatörün kanatları … gibi sessiz dönüyor.
    - Devrede: Üç yuva dolunca lamba yanar; afişte vantilatörün çevresinde sessizce süzülen kelebekler belirir.
    - ✘ benzetme parçası benzeyen unutulur — `E_PARTS`: Benzeyen yuvası boş kalırsa kanatlar hiçbir şeye benzetilmez.
- **Yanlışta:** E_PARTS → L2: Modülün bir yuvası boş kaldı; unsurun bütün parçaları yerinde olmadan devre kıvılcım çıkarmaz.; E_DRIFT → L2: Örtük ifaden iletiyi kaydırdı; okuyan başka bir şey anlar. Süs eklerken iletinin kendisini koru.; E_FLAT → L2: Cümlen hâlâ düz; bu bağlam örtük bir ifade istiyordu. Rafta açık olan bir modülü seçip kullan.
- **Kazanım:** T.Y.6.16.a, T.Y.6.16.b · yardım: full

### 008 · Rehberli · Benzetmenin yuvalarını eşleştirip tanıtım yazısı için örtük cümle yazma

- **Metin:** D005 — diyalog: “Kelebek Kanatlı Vantilatör”
- **Görev:** Kerem'in kumanda için söylediği iletiyi tanıtım yazısında örtük söylemek istiyoruz. Adımlar sırayla açılıyor. Önce kartları benzetme modülünün yuvalarına yerleştir; bir kart hiçbir yuvaya girmez. Sonra cümleni yaz. Yazın yalnız bu cihazda kalır; istersen silebilirsin.
- **Araç:** devre_tezgahi · **Adımlar:** Kartları benzetme yuvalarına yerleştir. → Tanıtım yazısı için örtük cümleni yaz.
- **Devre:** Tezgâhta üç yuva vardır: benzetilen, benzeyen, ortak yön. Kartlar doğru yuvalara girince yuvalar sırayla yeşil yanar ve tanıtım yazısında kumandanın yanında havada süzülen bir tüy belirir. Taş benzeyen yuvasına girerse kumanda ekranda yere çöker, çünkü ileti ağırlığa kayar; aynı kart iki yuvaya konursa devre kıvılcım çıkarmaz.
- **Çözüm:** Benzetilen: uzaktan kumanda; benzeyen: tüy; ortak yön: çok hafif olması; taş kartı yuvaya girmez. Örnek cümle: 'Vantilatörün uzaktan kumandası tüy kadar hafif.' Hafiflik iletisi korundu, benzetilen ve benzeyen üründe.
- **Kanıt:** cümle [4] (0 = başlık; 100+ = ikinci metin) — “Uzaktan kumandası da çok hafif”
- **Etkileşim (adimli) — cevap anahtarı:**
  - Adım 1 (Unsur) · eslestirme
    - _dünyada:_ `connect` → `kopru_ayagi` — Benzetme Köprüsü'nde benzetilen bir ayağa, benzeyen öbür ayağa konur, ortak yön köprü tahtası olur; köprü kurulunca Harfi karşıya yürür. Yanlışta: canlanan sahne başka bir olayı gösterir; tezgâhta boş yuva kalır, devre kıvılcım çıkarmaz.
    - **Benzetilen** ← uzaktan kumanda
    - **Benzeyen** ← tüy
    - **Ortak yön** ← çok hafif olması
    - _hiçbir yuvaya girmez:_ taş
    - ✘ taş → Benzeyen — `E_DRIFT`: Taş ağırlığıyla bilinir; kumandayı taşa benzetmek onun ağır olduğunu anlatır.
    - ✘ uzaktan kumanda → Benzeyen — `E_PARTS`: Kumanda benzeyen yuvasına konursa kendine benzetilir; asıl benzeyen yuvası boş kalır.
  - Adım 2 (Örtük İfade) · yazma
    - _dünyada:_ `type` → `meydan_panosu` — Cümle Fuar Meydanı'nın panosuna asılır ya da yazılır; söz panoda canlanır, ziyaretçiler durup bakar ve mahalleye renk dalgası yayılır. Yanlışta: ziyaretçiler panoya bakıp geçer, sahne renklenmez.
    - **Alanlar:** Tanıtım yazısı için cümlen:
    - **Örnek cevap:** Vantilatörün uzaktan kumandası tüy kadar hafif.
    - ✘ çok hafif — `E_FLAT`: 'Çok hafif' düz bir söyleyiş; benzeyen cümleye girmedi.
  - ⚡ **Devre:**
    - bağlam: fuar ziyaretçileri · tanıtım yazısı · amaç: kumandanın hafifliğini ilgi çekici biçimde anlatmak → **örtük** _(Tanıtım yazısı merak uyandırmalı; kumandanın teknik bilgisi standda açık verilir.)_
    - çekirdek ileti: “Vantilatörün uzaktan kumandası çok hafif.” · korunacak: uzaktan kumanda | hafif
    - kullanılan unsur: benzetme (benzetilen: “uzaktan kumanda”, benzeyen: “tüy”, ortak yön: “çok hafif olması”, edat: “kadar”)
    - ürün (örtük): “Vantilatörün uzaktan kumandası tüy kadar hafif.”
    - başlangıçlar: Vantilatörün uzaktan kumandası … kadar hafif.
    - Devrede: Yuvalar dolunca lamba yanar; tanıtım yazısında kumandanın yanında havada süzülen bir tüy belirir.
    - ✘ benzetme parçası benzeyen unutulur — `E_PARTS`: Benzeyen yuvası boş kalırsa kumanda hiçbir şeye benzetilmez.
    - ✘ ürün: “Vantilatörün uzaktan kumandası taş kadar ağır.” — `E_DRIFT`: Taş ağırlığı anlatır; kumandanın hafifliği kayboldu.
- **Rubrik (otomatik puan yok; öğretmen/ebeveyn onayı):** Unsur: benzetilen (kumanda), benzeyen ve ortak yön cümlede kurulmuş.; İleti: kumandanın hafifliği korunmuş, başka bir özelliğe kaymamış.; Bağlam: tanıtım yazısına uygun, merak uyandıran örtük bir ifade kullanılmış.
- **Yanlışta:** E_PARTS → L2: Modülün bir yuvası boş kaldı; unsurun bütün parçaları yerinde olmadan devre kıvılcım çıkarmaz.; E_DRIFT → L2: Örtük ifaden iletiyi kaydırdı; okuyan başka bir şey anlar. Süs eklerken iletinin kendisini koru.; E_FLAT → L2: Cümlen hâlâ düz; bu bağlam örtük bir ifade istiyordu. Rafta açık olan bir modülü seçip kullan.
- **Kazanım:** T.Y.6.16.a, T.Y.6.16.b · yardım: full

### 009 · Azalan yardım · İletinin öne çıkan özelliğine uyan benzetmeyi seçip afiş cümlesi yazma

- **Metin:** D006 — tanıtım yazısı: “Merdiven Tırmanan Taşıyıcı”
- **Görev:** Mavi Takım afiş için şu iletiyi örtük söylemek istiyor: Taşıyıcı kendinden ağır kutuları kolayca taşıyor. Önce Modül Rafı'ndan iletiye uyan benzetme modülünü al, tezgâha tak, sonra afiş cümleni yaz. İpucu yalnız istersen açılır. Yazın yalnız bu cihazda kalır; istersen silebilirsin.
- **Araç:** modul_rafi · **Adımlar:** Modül Rafı'ndan iletiye uyan benzetme modülünü al, tezgâha tak. → Afiş cümleni yaz.
- **Devre:** Benzetme modülü rafından indirilir; benzetilen yuvasında taşıyıcı durur. Karınca ve 'kendinden ağır yükü kolayca taşımak' yuvalara oturunca afişte sırtında kocaman bir yaprak taşıyan karıncayla yan yana yürüyen taşıyıcı belirir. Kelebek takılırsa taşıyıcı afişte uçmaya kalkar ve kolileri düşürür; ortak yön yuvası boş kalırsa devre kıvılcım çıkarmaz.
- **Çözüm:** Benzetme: taşıyıcı — karınca, ortak yön: kendinden ağır yükü kolayca taşımak. Örnek afiş cümlesi: 'Taşıyıcımız, karınca gibi kendinden ağır kutuları sırtlanıp taşıyor.' Taşıyıcı ve ağır kutular korundu.
- **Kanıt:** cümle [3] (0 = başlık; 100+ = ikinci metin) — “kendi gövdesinden ağır kutuları hiç zorlanmadan sırtında taşıyor”
- **Etkileşim (adimli) — cevap anahtarı:**
  - Adım 1 (Unsur) · secim
    - _dünyada:_ `mount` → `modul_rafi` — Öğrenci Modül Rafı'ndan bir modül alıp Devre Tezgâhı'na takar; modül iletiye uyarsa sahne o unsurla canlanır. Yanlışta: canlanan sahne başka bir olayı gösterir; tezgâhta boş yuva kalır, devre kıvılcım çıkarmaz.
    - ✔ Benzetme: taşıyıcı — karınca (ortak yön: kendinden ağır yükü kolayca taşımak)
    - ✘ Benzetme: taşıyıcı — kelebek (ortak yön: rüzgârda hafifçe süzülmek) — `E_DRIFT`: Kelebek yük taşımaz; ileti taşıyıcının gücüydü, benzetme hafifliğe kaydı.
    - ✘ Benzetme: taşıyıcı — karınca (ortak yön yuvası boş) — `E_PARTS`: Ortak yön boş kalınca okur taşıyıcının karıncaya hangi yönden benzediğini bilemez.
  - Adım 2 (Örtük İfade) · yazma
    - _dünyada:_ `type` → `meydan_panosu` — Cümle Fuar Meydanı'nın panosuna asılır ya da yazılır; söz panoda canlanır, ziyaretçiler durup bakar ve mahalleye renk dalgası yayılır. Yanlışta: canlanan sahne başka bir olayı gösterir.
    - **Alanlar:** Afiş cümlen:
    - **Örnek cevap:** Taşıyıcımız, karınca gibi kendinden ağır kutuları sırtlanıp taşıyor.
    - ✘ kelebek — `E_DRIFT`: Kelebek benzetmesi iletiyi hafifliğe kaydırır.
  - ⚡ **Devre:**
    - bağlam: fuar ziyaretçileri · afiş · amaç: taşıyıcının gücünü akılda kalıcı göstermek → **örtük** _(Afiş ziyaretçinin ilgisini çekmeli; taşıma bilgisi standdaki kartta açık yazılır.)_
    - çekirdek ileti: “Taşıyıcı kendinden ağır kutuları kolayca taşıyor.” · korunacak: Taşıyıcı | ağır kutu
    - kullanılan unsur: benzetme (benzetilen: “Taşıyıcı”, benzeyen: “karınca”, ortak yön: “kendinden ağır yükü kolayca taşıması”, edat: “gibi”)
    - ürün (örtük): “Taşıyıcımız, karınca gibi kendinden ağır kutuları sırtlanıp taşıyor.”
    - başlangıçlar: Taşıyıcımız, … gibi …
    - Devrede: Yuvalar dolunca lamba yanar; afişte yükünü taşıyan karıncanın yanında koli taşıyan taşıyıcı belirir.
    - ✘ benzetme parçası ortak yön unutulur — `E_PARTS`: Ortak yön yuvası boş kalırsa taşıyıcının karıncaya hangi yönden benzediği kurulmaz.
    - ✘ ürün: “Taşıyıcımız kendinden ağır kutuları kolayca taşıyor.” — `E_FLAT`: Cümlede benzeyen yok; afiş düz kaldı.
- **Rubrik (otomatik puan yok; öğretmen/ebeveyn onayı):** Unsur: benzetilen (taşıyıcı), benzeyen ve ortak yön cümlede kurulmuş.; İleti: taşıyıcının ağır kutuları kolayca taşıdığı korunmuş.; Bağlam: afişe uygun, dikkat çeken örtük bir ifade kullanılmış.
- **Yanlışta:** E_PARTS → L2: Modülün bir yuvası boş kaldı; unsurun bütün parçaları yerinde olmadan devre kıvılcım çıkarmaz.; E_FLAT → L2: Cümlen hâlâ düz; bu bağlam örtük bir ifade istiyordu. Rafta açık olan bir modülü seçip kullan.; E_DRIFT → L2: Örtük ifaden iletiyi kaydırdı; okuyan başka bir şey anlar. Süs eklerken iletinin kendisini koru.
- **Kazanım:** T.Y.6.16.a, T.Y.6.16.b · yardım: on_request

### 010 · Hatalı devre · Afişte modül takılmadan bırakılan düz cümleyi bulup benzetmeyle düzeltme

- **Metin:** D006 — tanıtım yazısı: “Merdiven Tırmanan Taşıyıcı”
- **Görev:** Harfi ile Kıvılcım, 'Taşıyıcı basamakları dengesini kaybetmeden çıkıyor.' iletisi için birer afiş devresi kurdu. Biri hatalı. Test lambasıyla hatalı devreyi ve nedenini bul, sonra afiş için kendi örtük cümleni yaz. İpucu yalnız istersen açılır. Yazın yalnız bu cihazda kalır; istersen silebilirsin.
- **Araç:** modul_rafi · **Adımlar:** İki devreyi karşılaştır. → Test lambasıyla hatalı devreyi ve nedenini bul. → Afiş için kendi örtük cümleni yaz.
- **Devre:** İki devre tezgâhta yan yana durur. Harfi'nin devresinde modül yuvası boştur; afişe düz cümle düşer ve ziyaretçiler afişin önünden bakmadan geçer. Kıvılcım'ın devresinde benzetme modülü takılıdır; afişte basamaklara sağlam basarak tırmanan bir dağ keçisi ile taşıyıcı yan yana belirir. Öğrenci hatalı devreyi ve nedenini seçip kendi cümlesini takınca lamba yeşil yanar.
- **Çözüm:** Hatalı devre Harfi'nin: afiş örtük ifade istiyordu, Harfi iletiyi düz bıraktı. Örnek afiş cümlesi: 'Taşıyıcı, dağ keçisi gibi basamaklara sağlam basarak tırmanıyor.' (Başka uygun benzeyenleri yetişkin kabul eder; ortak yön denge olmalı.)
- **Kanıt:** cümle [4] (0 = başlık; 100+ = ikinci metin) — “dengesini kaybetmeden çıkıyor”
- **Etkileşim (adimli) — cevap anahtarı:**
  - Adım 1 (Unsur) · secim
    - _dünyada:_ `test` → `test_lambasi` — Öğrenci test lambasını Harfi'nin ya da Kıvılcım'ın devresine tutar; hatalı devrede lamba kırmızı yanıp bozuk yuvayı gösterir, sağlam devrede yeşil yanar. Yanlışta: canlanan sahne başka bir olayı gösterir; tezgâhta boş yuva kalır, devre kıvılcım çıkarmaz.
    - ✔ Harfi'nin devresi hatalı: afiş için modül takmadı, iletiyi düz bıraktı.
    - ✘ Kıvılcım'ın devresi hatalı: taşıyıcı bir hayvan olmadığı için dağ keçisi iletiyi değiştiriyor. — `E_DRIFT`: Benzetmede iki şey zaten farklıdır; ortak yön olan denge iletiyi koruyor.
    - ✘ Kıvılcım'ın devresi hatalı: benzetmenin ortak yön yuvası boş. — `E_PARTS`: Kıvılcım'ın ortak yön yuvası 'sarp yerlerde dengesini korumak' diye dolu; yuva boş değil.
    - _Gösterilen — Harfi:_ Unsur: modül takılmadı Ürün: Taşıyıcı basamakları dengesini kaybetmeden çıkıyor.
    - _Gösterilen — Kıvılcım:_ Unsur: benzetme — taşıyıcı / dağ keçisi / sarp yerlerde dengesini korumak Ürün: Taşıyıcı, dağ keçisi gibi basamaklara sağlam basarak tırmanıyor.
  - Adım 2 (Örtük İfade) · yazma
    - _dünyada:_ `type` → `meydan_panosu` — Cümle Fuar Meydanı'nın panosuna asılır ya da yazılır; söz panoda canlanır, ziyaretçiler durup bakar ve mahalleye renk dalgası yayılır. Yanlışta: ziyaretçiler panoya bakıp geçer, sahne renklenmez.
    - **Alanlar:** Afiş için kendi cümlen:
    - **Örnek cevap:** Taşıyıcı, dağ keçisi gibi basamaklara sağlam basarak tırmanıyor.
    - ✘ dengesini kaybetmeden çıkıyor — `E_FLAT`: Çekirdek ileti aynen yazıldı; benzetme kurulmadı.
  - ⚡ **Devre:**
    - bağlam: fuar ziyaretçileri · afiş · amaç: taşıyıcının dengesini ilgi çekici anlatmak → **örtük** _(Afiş göz alıcı olmalı; deneme sonucu tanıtım yazısında ayrıca açık anlatılır.)_
    - çekirdek ileti: “Taşıyıcı basamakları dengesini kaybetmeden çıkıyor.” · korunacak: Taşıyıcı | basamak
    - kullanılan unsur: benzetme (benzetilen: “Taşıyıcı”, benzeyen: “dağ keçisi”, ortak yön: “sarp yerlerde dengesini korumak”, edat: “gibi”)
    - ürün (örtük): “Taşıyıcı, dağ keçisi gibi basamaklara sağlam basarak tırmanıyor.”
    - Devrede: Hatalı devre ayrılınca afişte dağ keçisiyle yan yana tırmanan taşıyıcı belirir; lamba yeşil yanar.
    - ✘ ürün: “Taşıyıcı basamakları dengesini kaybetmeden çıkıyor.” — `E_FLAT`: Afişe çekirdek ileti olduğu gibi kondu; örtük ifade yok.
- **Rubrik (otomatik puan yok; öğretmen/ebeveyn onayı):** Unsur: benzetilen, benzeyen ve ortak yön (denge) kurulmuş.; İleti: taşıyıcının basamakları dengeli çıktığı korunmuş.; Bağlam: afiş için örtük bir ifade seçilmiş.
- **Yanlışta:** E_FLAT → L2: Cümlen hâlâ düz; bu bağlam örtük bir ifade istiyordu. Rafta açık olan bir modülü seçip kullan.; E_DRIFT → L2: Örtük ifaden iletiyi kaydırdı; okuyan başka bir şey anlar. Süs eklerken iletinin kendisini koru.; E_PARTS → L2: Modülün bir yuvası boş kaldı; unsurun bütün parçaları yerinde olmadan devre kıvılcım çıkarmaz.
- **Kazanım:** T.Y.6.16.a, T.Y.6.16.b · yardım: on_request

### 011 · Bağımsız · Açık bir iletiyi kendi kurduğu benzetmeyle slogana çevirme

- **Metin:** D007 — blog yazısı: “Elma Bahçesinin Yeni Yardımcısı”
- **Görev:** Yeşil Takım fuar için kısa bir slogan istiyor. İleti: Meyve toplayıcı robot dallara çok çevik tırmanıyor. Bu iletiyi kendi kuracağın bir benzetmeyle örtük söyle: önce benzetmenin parçalarını yaz, sonra sloganı yaz. Yazın yalnız bu cihazda kalır; istersen silebilirsin.
- **Araç:** devre_tezgahi · **Adımlar:** Benzetmenin parçalarını yaz. → Sloganını yaz.
- **Devre:** Benzetme modülü tezgâhta boş yuvalarla bekler. Öğrenci yazdığı parçaları yuvalara takınca slogan panosunda robotun yanına benzeyeni çizilir. Benzeyen dallarda çevikliğiyle bilinen bir şeyse pano robotla birlikte dal dal tırmanır ve lamba yanar; yavaşlığıyla bilinen bir şey gelirse robot panoda dala yapışıp kalır. Benzeyen yuvası boşsa devre kıvılcım çıkarmaz.
- **Çözüm:** Örnek: benzetilen meyve toplayıcı robot, benzeyen sincap, ortak yön dallarda çevik hareket etmek. Slogan: 'Meyve toplayıcı robot, sincap gibi dallara tırmanıp en uçtaki elmayı kapıyor!' Robot, dallar ve tırmanma korundu. Başka uygun benzeyenleri (ör. çevik bir maymun) yetişkin kabul eder.
- **Kanıt:** cümle [3] (0 = başlık; 100+ = ikinci metin) — “Robot dal dal çok çevik tırmanıyor”
- **Etkileşim (adimli) — cevap anahtarı:**
  - Adım 1 (Unsur) · yazma
    - _dünyada:_ `type` → `devre_tezgahi` — Parçalar Devre Tezgâhı'nın yuvalarına takılır ya da yazılır; yuvalar dolunca devre kıvılcım çıkarır ve lamba yanar. Yanlışta: canlanan sahne başka bir olayı gösterir.
    - **Alanlar:** Benzetilen: | Benzeyen: | Ortak yön:
    - **Örnek cevap:** Benzetilen: meyve toplayıcı robot; benzeyen: sincap; ortak yön: dallarda çevik hareket etmek
    - ✘ kaplumbağa|salyangoz — `E_DRIFT`: Yavaşlığıyla bilinen bir benzeyen iletiyi tersine çevirir; robot çevikti.
  - Adım 2 (Örtük İfade) · yazma
    - _dünyada:_ `type` → `meydan_panosu` — Cümle Fuar Meydanı'nın panosuna asılır ya da yazılır; söz panoda canlanır, ziyaretçiler durup bakar ve mahalleye renk dalgası yayılır.
    - **Alanlar:** Sloganın:
    - **Örnek cevap:** Meyve toplayıcı robot, sincap gibi dallara tırmanıp en uçtaki elmayı kapıyor!
  - ⚡ **Devre:**
    - bağlam: fuar ziyaretçileri · slogan · amaç: robotun çevikliğini kısa ve akılda kalıcı söylemek → **örtük** _(Slogan kısa ve çarpıcı olmalı; robotun nasıl çalıştığı blogda açıkça anlatılıyor.)_
    - çekirdek ileti: “Meyve toplayıcı robot dallara çok çevik tırmanıyor.” · korunacak: robot | dallara | tırman
    - kullanılan unsur: benzetme (benzetilen: “Meyve toplayıcı robot”, benzeyen: “sincap”, ortak yön: “dallarda çevik hareket etmesi”, edat: “gibi”)
    - ürün (örtük): “Meyve toplayıcı robot, sincap gibi dallara tırmanıp en uçtaki elmayı kapıyor!”
    - Devrede: Yuvalar dolunca slogan panosunda sincapla yarışırcasına dal dal tırmanan robot belirir.
    - ✘ benzetme parçası benzeyen unutulur — `E_PARTS`: Benzeyen yazılmazsa robot hiçbir şeye benzetilmez.
    - ✘ ürün: “Meyve toplayıcı robot dallara çok çevik tırmanıyor.” — `E_FLAT`: Slogan çekirdek iletinin aynısı; örtük ifade kurulmadı.
    - ✘ ürün: “Meyve toplayıcı robot sincap gibi fındık topluyor.” — `E_DRIFT`: Slogan tırmanmayı bırakıp fındığa kaydı; dallara tırmanma iletisi kayboldu.
- **Rubrik (otomatik puan yok; öğretmen/ebeveyn onayı):** Unsur: benzetilen, benzeyen ve ortak yön yazılmış ve sloganda kullanılmış.; İleti: robotun dallara çevik tırmandığı korunmuş.; Bağlam: slogan kısa, dikkat çekici ve örtük.
- **Yanlışta:** E_PARTS → L2: Modülün bir yuvası boş kaldı; unsurun bütün parçaları yerinde olmadan devre kıvılcım çıkarmaz.; E_FLAT → L2: Cümlen hâlâ düz; bu bağlam örtük bir ifade istiyordu. Rafta açık olan bir modülü seçip kullan.; E_DRIFT → L2: Örtük ifaden iletiyi kaydırdı; okuyan başka bir şey anlar. Süs eklerken iletinin kendisini koru.
- **Kazanım:** T.Y.6.16.a, T.Y.6.16.b · yardım: none

### 012 · Transfer · Mektuptaki açık bir bilgiyi benzetmeyle küçüklere davetiyeye taşıma

- **Metin:** D008 — mektup: “Kar Tatilinde Doğan Buluş”
- **Görev:** Turuncu Takım, beşinci sınıfları standa çağıran bir davetiye hazırlıyor. Mektuptaki 3. cümlenin iletisini davetiyede örtük söylemek istiyorlar. Önce Modül Rafı'ndan iletiye uyan benzetme modülünü al, tezgâha tak, sonra davetiye cümleni yaz. Yazın yalnız bu cihazda kalır; istersen silebilirsin.
- **Araç:** modul_rafi · **Adımlar:** Modül Rafı'ndan iletiye uyan benzetme modülünü al, tezgâha tak. → Davetiye cümleni yaz.
- **Devre:** Davetiye kartı tezgâhın ortasında boş bekler. Öğrenci dört benzetme kartından birini modül yuvasına takınca kartta aracın yanına benzeyeni çizilir. Penguen takılınca araç kartın üstünde karda kayarak süzülür ve lamba yanar; kartopu takılınca araç kartta yuvarlanıp büyümeye başlar, ileti kayar. Modülsüz kart takılırsa davetiye düz kalır ve lamba sönük kalır.
- **Çözüm:** Benzetme: paletli araç — penguen, ortak yön: karın üstünde kayarak ilerlemek. Örnek davetiye cümlesi: 'Paletli araç, karın üstünde penguen gibi kayarak standımızda sizi bekliyor!' Araç, kar ve kayarak ilerleme korundu.
- **Kanıt:** cümle [3] (0 = başlık; 100+ = ikinci metin) — “Paletli araç karın üstünde batmadan, kayarak ilerliyor”
- **Etkileşim (adimli) — cevap anahtarı:**
  - Adım 1 (Unsur) · secim
    - _dünyada:_ `mount` → `modul_rafi` — Öğrenci Modül Rafı'ndan bir modül alıp Devre Tezgâhı'na takar; modül iletiye uyarsa sahne o unsurla canlanır. Yanlışta: canlanan sahne başka bir olayı gösterir; tezgâhta boş yuva kalır, devre kıvılcım çıkarmaz; ziyaretçiler panoya bakıp geçer, sahne renklenmez.
    - ✔ Benzetme: paletli araç — penguen (ortak yön: karın üstünde kayarak ilerlemek)
    - ✘ Benzetme: paletli araç — kartopu (ortak yön: yuvarlandıkça büyümek) — `E_DRIFT`: Kartopu yuvarlanıp büyür; araç kayıyor, büyümüyor. İleti kayar.
    - ✘ Benzetme: paletli araç — penguen (ortak yön yuvası boş) — `E_PARTS`: Ortak yön yazılmazsa küçükler aracın pengueni hangi yönden andırdığını bilemez.
    - ✘ Modül takma: paletli araç karın üstünde kayarak ilerliyor. — `E_FLAT`: Modül takılmazsa davetiye düz kalır; küçüklerin merakını uyandırmaz.
  - Adım 2 (Örtük İfade) · yazma
    - _dünyada:_ `type` → `meydan_panosu` — Cümle Fuar Meydanı'nın panosuna asılır ya da yazılır; söz panoda canlanır, ziyaretçiler durup bakar ve mahalleye renk dalgası yayılır.
    - **Alanlar:** Davetiye cümlen:
    - **Örnek cevap:** Paletli araç, karın üstünde penguen gibi kayarak standımızda sizi bekliyor!
  - ⚡ **Devre:**
    - bağlam: beşinci sınıf öğrencileri · davetiye · amaç: küçükleri standa merakla çağırmak → **örtük** _(Davetiye merak uyandırmalı; aracın deneme bilgisi standda ayrıca açık anlatılır.)_
    - çekirdek ileti: “Paletli araç karın üstünde batmadan kayarak ilerliyor.” · korunacak: Paletli araç | karın üstünde | kay
    - kullanılan unsur: benzetme (benzetilen: “Paletli araç”, benzeyen: “penguen”, ortak yön: “karın üstünde kayarak ilerlemesi”, edat: “gibi”)
    - ürün (örtük): “Paletli araç, karın üstünde penguen gibi kayarak standımızda sizi bekliyor!”
    - Devrede: Kart takılınca davetiyede karın üstünde penguenle yan yana kayan araç belirir; lamba yanar.
    - ✘ ürün: “Paletli araç karın üstünde batmadan kayarak ilerliyor.” — `E_FLAT`: Davetiyeye çekirdek ileti aynen yazıldı; örtük ifade yok.
    - ✘ benzetme parçası benzeyen “kartopu” yapılır — `E_DRIFT`: Kartopu yuvarlanıp büyür; araç büyümüyor, kayıyor.
- **Rubrik (otomatik puan yok; öğretmen/ebeveyn onayı):** Unsur: benzetilen (araç), benzeyen ve ortak yön davetiyede kurulmuş.; İleti: aracın karın üstünde kayarak ilerlediği korunmuş.; Bağlam: davetiye küçükleri merakla çağıran örtük bir ifade taşıyor.
- **Yanlışta:** E_FLAT → L2: Cümlen hâlâ düz; bu bağlam örtük bir ifade istiyordu. Rafta açık olan bir modülü seçip kullan.; E_DRIFT → L2: Örtük ifaden iletiyi kaydırdı; okuyan başka bir şey anlar. Süs eklerken iletinin kendisini koru.; E_PARTS → L2: Modülün bir yuvası boş kaldı; unsurun bütün parçaları yerinde olmadan devre kıvılcım çıkarmaz.
- **Kazanım:** T.Y.6.16.a, T.Y.6.16.b · yardım: none


## 3 · Canlanan Makineler: Kişileştirme ve Konuşturma

Tema: 5 Bilim ve Teknoloji · Kodlar: T.Y.6.16

### 013 · Model (Ilgın gösterir) · Açık bir iletiyi kişileştirmeyle tanıtım yazısı için örtük ifadeye çevirme

- **Metin:** D009 — buluş defteri: “Kayıp Anahtar Bulucu”
- **Görev:** Ilgın Hanım sesli düşünüyor: “İletim şu: Anahtar bulucu kaybolan anahtarı bulana kadar aramayı sürdürüyor. Tanıtım yazısında bunu sıcak bir dille söylemek için kişileştirme modülünü takıyorum. Varlık insan olmayan bir şey olmalı: anahtar bulucu. Ona insana özgü bir davranış vereceğim. Bulana kadar vazgeçmemek, inatçı bir insanın davranışıdır: hiç pes etmemek.” Davranış yuvasına Ilgın Hanım'ın uzattığı kartı tak, sonra tanıtım cümlesini meydan panosuna as.
- **Araç:** devre_tezgahi · **Adımlar:** Ilgın Hanım'ın sesli düşünmesini izle. → Davranış yuvasına kartı tak. → Tanıtım cümlesini meydan panosuna as.
- **Devre:** Kişileştirme modülünün iki yuvası vardır: varlık ve insana özgü davranış. Varlık yuvasında anahtar bulucu hazırdır. 'Hiç pes etmemek' yuvaya takılınca tanıtım yazısında bulucunun ekranına kararlı bir yüz çizilir ve lamba yanar. Varlık yuvasına Ozan konursa modül kıvılcım çıkarır, çünkü Ozan zaten bir insandır; davranış yuvası boş kalırsa yazı düz kalır.
- **Çözüm:** Kişileştirme: varlık anahtar bulucu, insana özgü davranış hiç pes etmemek. Tanıtım cümlesi: 'Anahtar bulucumuz kaybolan anahtarı bulana kadar hiç pes etmez.' Cihaz ve kaybolan anahtar korundu.
- **Kanıt:** cümle [3] (0 = başlık; 100+ = ikinci metin) — “kaybolan anahtarı bulana kadar aramayı sürdürüyor”
- **Etkileşim (adimli) — cevap anahtarı:**
  - Adım 1 (Unsur) · secim
    - _dünyada:_ `plug` → `devre_tezgahi` — Parçalar Devre Tezgâhı'nın yuvalarına takılır ya da yazılır; yuvalar dolunca devre kıvılcım çıkarır ve lamba yanar. Yanlışta: zaten insan olan karakter Canlı Bahçe'de hiç değişmez; tezgâhta boş yuva kalır, devre kıvılcım çıkarmaz.
    - ✔ İnsana özgü davranış: hiç pes etmemek
    - ✘ Varlık: Ozan (anahtarı kanepenin arasında arayan çocuk) — `E_HUMAN`: Ozan bir insandır; insanın davranışını ona vermek kişileştirme değildir.
    - ✘ Davranış yuvası boş: bulucu anahtarı arıyor — `E_PARTS`: Bulucuya insana özgü hiçbir davranış verilmedi; yuva boş kaldı.
  - Adım 2 (Örtük İfade) · secim
    - _dünyada:_ `hang` → `meydan_panosu` — Cümle Fuar Meydanı'nın panosuna asılır ya da yazılır; söz panoda canlanır, ziyaretçiler durup bakar ve mahalleye renk dalgası yayılır. Yanlışta: zaten insan olan karakter Canlı Bahçe'de hiç değişmez; ziyaretçiler panoya bakıp geçer, sahne renklenmez.
    - ✔ Anahtar bulucumuz kaybolan anahtarı bulana kadar hiç pes etmez.
    - ✘ Ozan kaybolan anahtarı bulana kadar hiç pes etmez. — `E_HUMAN`: Pes etmemek zaten insanın davranışı; cümle cihazdan insana kaydı.
    - ✘ Anahtar bulucu kaybolan anahtarı bulana kadar aramayı sürdürüyor. — `E_FLAT`: Bu, çekirdek iletinin kendisi; cihaza insana özgü bir davranış verilmedi.
  - ⚡ **Devre:**
    - bağlam: fuar ziyaretçileri · tanıtım yazısı · amaç: cihazın kararlılığını sıcak bir dille anlatmak → **örtük** _(Tanıtım yazısı ziyaretçiye cihazı sevdirmeli; nasıl çalıştığı buluş defterinde açık yazılı.)_
    - çekirdek ileti: “Anahtar bulucu kaybolan anahtarı bulana kadar aramayı sürdürüyor.” · korunacak: Anahtar bulucu | kaybolan anahtar
    - kullanılan unsur: kişileştirme (varlık: “Anahtar bulucu”, insana özgü: “hiç pes etmez”)
    - ürün (örtük): “Anahtar bulucumuz kaybolan anahtarı bulana kadar hiç pes etmez.”
    - başlangıçlar: Anahtar bulucumuz kaybolan anahtarı bulana kadar …
    - Devrede: İki yuva dolunca lamba yanar; tanıtım yazısında kararlı yüzlü bulucu kanepenin altına eğilir.
    - ✘ kişileştirme parçası varlık “Ozan” yapılır — `E_HUMAN`: Ozan zaten insandır; ona insana özgü davranış vermek kişileştirme olmaz.
- **Yanlışta:** E_HUMAN → L3: Kişileştirmede insana özgü bir davranış insan olmayan bir varlığa verilir; bir insanı kişileştiremezsin.; E_PARTS → L2: Modülün bir yuvası boş kaldı; unsurun bütün parçaları yerinde olmadan devre kıvılcım çıkarmaz.; E_FLAT → L2: Cümlen hâlâ düz; bu bağlam örtük bir ifade istiyordu. Rafta açık olan bir modülü seçip kullan.
- **Kazanım:** T.Y.6.16.a, T.Y.6.16.b · yardım: full

### 014 · Rehberli · Konuşturma modülünün varlık ve söz yuvalarını doldurup konuşma balonu yazma

- **Metin:** D009 — buluş defteri: “Kayıp Anahtar Bulucu”
- **Görev:** Anahtar yakındayken bulucunun verdiği uyarıyı fuardaki konuşma balonunda örtük söylemek istiyoruz. Adımlar sırayla açılıyor. Önce kartları konuşturma modülünün yuvalarına yerleştir; iki kart hiçbir yuvaya girmez. Sonra balon cümleni yaz. Yazın yalnız bu cihazda kalır; istersen silebilirsin.
- **Araç:** devre_tezgahi · **Adımlar:** Kartları konuşturma yuvalarına yerleştir. → Konuşma balonu cümleni yaz.
- **Devre:** Konuşturma modülünün iki yuvası vardır: varlık ve söz. Söz yuvası tırnak biçimindedir; içine yalnız bir söz girer. Bulucu varlık yuvasına, tırnaklı söz söz yuvasına oturunca konuşma balonu bulucunun üstünde açılır. 'Kısa kısa öter' kartı söz yuvasına konursa balon boş kalır, çünkü bu bir davranıştır; Defne varlık yuvasına konursa modül kıvılcım çıkarır.
- **Çözüm:** Varlık: bulucu; söz: “Yaklaştın, aradığın tam burada!” Örnek cümle: 'Anahtar yakındayken bulucu “Yaklaştın, aradığın tam burada!” diye sesleniyor.' Bulucu ve anahtarın yakında olduğu bilgisi korundu; söz tırnak içinde.
- **Kanıt:** cümle [4] (0 = başlık; 100+ = ikinci metin) — “Anahtar yakındayken bulucu kısa kısa sesli uyarı veriyor”
- **Etkileşim (adimli) — cevap anahtarı:**
  - Adım 1 (Unsur) · eslestirme
    - _dünyada:_ `plug` → `devre_tezgahi` — Parçalar Devre Tezgâhı'nın yuvalarına takılır ya da yazılır; yuvalar dolunca devre kıvılcım çıkarır ve lamba yanar. Yanlışta: zaten insan olan karakter Canlı Bahçe'de hiç değişmez; nesne davranır ama konuşma balonu boş kalır.
    - **Varlık (insan dışı)** ← bulucu
    - **Söz (tırnak içinde)** ← “Yaklaştın, aradığın tam burada!”
    - _hiçbir yuvaya girmez:_ kısa kısa öter; Defne
    - ✘ Defne → Varlık (insan dışı) — `E_HUMAN`: Defne bir insandır; insanın konuşması konuşturma sayılmaz.
    - ✘ kısa kısa öter → Söz (tırnak içinde) — `E_SPEAK`: Ötmek bir davranıştır, söz değildir; söz yuvasına tırnak içinde bir söz girer.
  - Adım 2 (Örtük İfade) · yazma
    - _dünyada:_ `type` → `meydan_panosu` — Cümle Fuar Meydanı'nın panosuna asılır ya da yazılır; söz panoda canlanır, ziyaretçiler durup bakar ve mahalleye renk dalgası yayılır. Yanlışta: nesne davranır ama konuşma balonu boş kalır.
    - **Alanlar:** Konuşma balonu cümlen:
    - **Örnek cevap:** Anahtar yakındayken bulucu “Yaklaştın, aradığın tam burada!” diye sesleniyor.
    - ✘ ötüyor — `E_SPEAK`: Cümlede söz yok, yalnız bir ses davranışı var.
  - ⚡ **Devre:**
    - bağlam: fuar ziyaretçileri · konuşma balonu · amaç: cihazın uyarısını eğlenceli biçimde göstermek → **örtük** _(Konuşma balonu standa neşe katmalı; uyarının nasıl çalıştığı defterde açık yazılı.)_
    - çekirdek ileti: “Anahtar yakındayken bulucu kısa sesli uyarı veriyor.” · korunacak: bulucu | yakında
    - kullanılan unsur: konuşturma (varlık: “bulucu”, söz: “Yaklaştın, aradığın tam burada!”)
    - ürün (örtük): “Anahtar yakındayken bulucu “Yaklaştın, aradığın tam burada!” diye sesleniyor.”
    - başlangıçlar: Anahtar yakındayken bulucu “…” diye sesleniyor.
    - Devrede: İki yuva dolunca bulucunun üstünde konuşma balonu açılır; lamba yanar.
    - ✘ ürün: “Anahtar yakındayken bulucu sevinçle kısa kısa ötüyor.” — `E_SPEAK`: Bulucu yalnız bir davranış yapıyor; tırnak içinde bir söz söylemiyor.
    - ✘ konuşturma parçası söz unutulur — `E_PARTS`: Söz yuvası boş kalırsa konuşma balonu açılmaz.
- **Rubrik (otomatik puan yok; öğretmen/ebeveyn onayı):** Unsur: varlık insan dışı (bulucu) ve tırnak içinde bir sözü var.; İleti: anahtar yakındayken bulucunun uyardığı korunmuş.; Bağlam: konuşma balonuna uygun, eğlenceli örtük bir ifade.
- **Yanlışta:** E_SPEAK → L3: Konuşturmada varlık bir söz söyler; sözü tırnak içinde vermeden yalnız bir davranış yazarsan konuşturma olmaz.; E_PARTS → L2: Modülün bir yuvası boş kaldı; unsurun bütün parçaları yerinde olmadan devre kıvılcım çıkarmaz.; E_HUMAN → L3: Kişileştirmede insana özgü bir davranış insan olmayan bir varlığa verilir; bir insanı kişileştiremezsin.
- **Kazanım:** T.Y.6.16.a, T.Y.6.16.b · yardım: full

### 015 · Azalan yardım · İletiye uyan konuşturma kartını seçip pencereye söz vererek afiş cümlesi yazma

- **Metin:** D010 — röportaj: “Yağmuru Fark Eden Pencere”
- **Görev:** Pencere takımı afişte şu iletiyi örtük söylemek istiyor: Pencere ilk yağmur damlasında kendiliğinden kapanıyor. Önce Modül Rafı'ndan iletiye uyan konuşturma modülünü al, tezgâha tak, sonra afiş cümleni yaz. İpucu yalnız istersen açılır. Yazın yalnız bu cihazda kalır; istersen silebilirsin.
- **Araç:** modul_rafi · **Adımlar:** Modül Rafı'ndan iletiye uyan konuşturma modülünü al, tezgâha tak. → Afiş cümleni yaz.
- **Devre:** Konuşturma modülü rafından iner; varlık yuvasında pencere durur. Tırnaklı söz söz yuvasına oturunca afişte pencerenin çerçevesinden bir konuşma balonu çıkar ve pencere kapanır. 'Telaşla kapanır' kartı takılırsa balon açılmaz, çünkü pencere bir şey söylemez; Baran varlık yuvasına konursa modül kıvılcım çıkarır.
- **Çözüm:** Konuşturma: varlık pencere, söz “Yağmur geldi, sıraları ıslatmam!” Örnek afiş cümlesi: 'İlk damla düşünce pencere “Yağmur geldi, sıraları ıslatmam!” deyip kapanıveriyor.' Pencere, yağmur ve kapanma korundu.
- **Kanıt:** cümle [2, 3] (0 = başlık; 100+ = ikinci metin) — “pencereyi kendiliğinden kapatıyor”
- **Etkileşim (adimli) — cevap anahtarı:**
  - Adım 1 (Unsur) · secim
    - _dünyada:_ `mount` → `modul_rafi` — Öğrenci Modül Rafı'ndan bir modül alıp Devre Tezgâhı'na takar; modül iletiye uyarsa sahne o unsurla canlanır. Yanlışta: nesne davranır ama konuşma balonu boş kalır; zaten insan olan karakter Canlı Bahçe'de hiç değişmez.
    - ✔ Konuşturma: pencere — “Yağmur geldi, sıraları ıslatmam!”
    - ✘ Konuşturma: pencere — ilk damlayı görünce telaşla ve gürültüyle hemen kapanır — `E_SPEAK`: Telaşla kapanmak bir davranıştır; pencereye tırnak içinde bir söz verilmedi.
    - ✘ Konuşturma: Baran — “Yağmur geldi, pencereyi kapatıyorum!” — `E_HUMAN`: Baran bir insandır; bir insanın konuşması konuşturma değildir.
  - Adım 2 (Örtük İfade) · yazma
    - _dünyada:_ `type` → `meydan_panosu` — Cümle Fuar Meydanı'nın panosuna asılır ya da yazılır; söz panoda canlanır, ziyaretçiler durup bakar ve mahalleye renk dalgası yayılır. Yanlışta: nesne davranır ama konuşma balonu boş kalır.
    - **Alanlar:** Afiş cümlen:
    - **Örnek cevap:** İlk damla düşünce pencere “Yağmur geldi, sıraları ıslatmam!” deyip kapanıveriyor.
    - ✘ telaşla kapan — `E_SPEAK`: Pencerenin davranışı yazıldı ama sözü yazılmadı.
  - ⚡ **Devre:**
    - bağlam: fuar ziyaretçileri · afiş · amaç: pencerenin yağmuru fark ettiğini canlı göstermek → **örtük** _(Afiş ilgi çekmeli; algılayıcının nasıl çalıştığı röportajda açıkça anlatılıyor.)_
    - çekirdek ileti: “Pencere ilk yağmur damlasında kendiliğinden kapanıyor.” · korunacak: Pencere | yağmur | kapan
    - kullanılan unsur: konuşturma (varlık: “pencere”, söz: “Yağmur geldi, sıraları ıslatmam!”)
    - ürün (örtük): “İlk damla düşünce pencere “Yağmur geldi, sıraları ıslatmam!” deyip kapanıveriyor.”
    - başlangıçlar: İlk damla düşünce pencere “…” deyip kapanıveriyor.
    - Devrede: Kart takılınca afişte pencereden konuşma balonu çıkar, pencere kapanır ve damlalar camda kalır.
    - ✘ ürün: “İlk damla düşünce pencere telaşla kapanıyor.” — `E_SPEAK`: Pencere yalnız telaşla kapanıyor; ağzından tırnak içinde bir söz çıkmıyor.
    - ✘ konuşturma parçası varlık “Baran” yapılır — `E_HUMAN`: Baran bir insandır; varlık yuvası insan dışı bir şey ister.
- **Rubrik (otomatik puan yok; öğretmen/ebeveyn onayı):** Unsur: insan dışı varlık (pencere) tırnak içinde bir söz söylüyor.; İleti: pencerenin yağmur başlayınca kapandığı korunmuş.; Bağlam: afiş için dikkat çeken örtük bir ifade kullanılmış.
- **Yanlışta:** E_SPEAK → L3: Konuşturmada varlık bir söz söyler; sözü tırnak içinde vermeden yalnız bir davranış yazarsan konuşturma olmaz.; E_HUMAN → L3: Kişileştirmede insana özgü bir davranış insan olmayan bir varlığa verilir; bir insanı kişileştiremezsin.
- **Kazanım:** T.Y.6.16.a, T.Y.6.16.b · yardım: on_request

### 016 · Hatalı devre · Kişileştirmede insanı varlık yuvasına koyan devreyi bulup düzeltme

- **Metin:** D010 — röportaj: “Yağmuru Fark Eden Pencere”
- **Görev:** Harfi ile Kıvılcım, Asya'nın 5. cümledeki iletisi için birer slogan devresi kurdu. Biri hatalı. Test lambasıyla hatalı devreyi ve nedenini bul, sonra slogan için kendi kişileştirmeli cümleni yaz. İpucu yalnız istersen açılır. Yazın yalnız bu cihazda kalır; istersen silebilirsin.
- **Araç:** devre_tezgahi · **Adımlar:** İki devreyi karşılaştır. → Test lambasıyla hatalı devreyi ve nedenini bul. → Kendi slogan cümleni yaz.
- **Devre:** İki kişileştirme devresi tezgâhta durur. Kıvılcım'ın devresinde varlık yuvasında Asya vardır; modül kıvılcım çıkarır, çünkü 'nazlanmadan' davranışı zaten bir insana aittir ve pencere cümleden kaybolur. Harfi'nin devresinde pencere varlık yuvasındadır; slogan panosunda sert rüzgârda nazlanmadan kapanan bir pencere belirir. Öğrenci hatalı devreyi ve nedenini seçip kendi cümlesini takınca lamba yeşil yanar.
- **Çözüm:** Hatalı devre Kıvılcım'ın: varlık yuvasında bir insan (Asya) var; kişileştirme insan olmayan bir varlığa insana özgü davranış verir. Örnek slogan: 'Sert rüzgâr esince pencere hiç nazlanmadan kapanıyor.' Başka insana özgü davranışları (ör. 'üşenmeden') yetişkin kabul eder.
- **Kanıt:** cümle [5] (0 = başlık; 100+ = ikinci metin) — “Rüzgâr çok sert eserse pencere yine kendiliğinden kapanıyor”
- **Etkileşim (adimli) — cevap anahtarı:**
  - Adım 1 (Unsur) · secim
    - _dünyada:_ `test` → `test_lambasi` — Öğrenci test lambasını Harfi'nin ya da Kıvılcım'ın devresine tutar; hatalı devrede lamba kırmızı yanıp bozuk yuvayı gösterir, sağlam devrede yeşil yanar. Yanlışta: nesne davranır ama konuşma balonu boş kalır; canlanan sahne başka bir olayı gösterir.
    - ✔ Kıvılcım'ın devresi hatalı: varlık yuvasına bir insanı, Asya'yı koydu.
    - ✘ Harfi'nin devresi hatalı: pencere sloganda tırnak içinde hiçbir şey söylemiyor, bu yüzden insana benzemiyor. — `E_SPEAK`: Bu bir kişileştirme devresi; varlığın söz söylemesi gerekmez, insana özgü davranış yeter.
    - ✘ Harfi'nin devresi hatalı: 'hiç nazlanmadan' sözü iletiyi değiştiriyor. — `E_DRIFT`: 'Hiç nazlanmadan' pencerenin hemen kapandığını anlatır; ileti korunuyor.
    - _Gösterilen — Kıvılcım:_ Unsur: kişileştirme — varlık: Asya, insana özgü davranış: hiç nazlanmadan Ürün: Sert rüzgâr esince Asya hiç nazlanmadan pencereyi kapatıyor.
    - _Gösterilen — Harfi:_ Unsur: kişileştirme — varlık: pencere, insana özgü davranış: hiç nazlanmadan Ürün: Sert rüzgâr esince pencere hiç nazlanmadan kapanıyor.
  - Adım 2 (Örtük İfade) · yazma
    - _dünyada:_ `type` → `meydan_panosu` — Cümle Fuar Meydanı'nın panosuna asılır ya da yazılır; söz panoda canlanır, ziyaretçiler durup bakar ve mahalleye renk dalgası yayılır. Yanlışta: zaten insan olan karakter Canlı Bahçe'de hiç değişmez.
    - **Alanlar:** Slogan için kendi cümlen:
    - **Örnek cevap:** Sert rüzgâr esince pencere hiç nazlanmadan kapanıyor.
    - ✘ Asya — `E_HUMAN`: Varlık yine bir insan seçildi.
  - ⚡ **Devre:**
    - bağlam: fuar ziyaretçileri · slogan · amaç: pencerenin rüzgârda da kapandığını kısa söylemek → **örtük** _(Slogan kısa ve canlı olmalı; rüzgâr ayarının bilgisi röportajda açık yazılı.)_
    - çekirdek ileti: “Pencere sert rüzgârda da kendiliğinden kapanıyor.” · korunacak: Pencere | rüzgâr | kapan
    - kullanılan unsur: kişileştirme (varlık: “pencere”, insana özgü: “hiç nazlanmadan”)
    - ürün (örtük): “Sert rüzgâr esince pencere hiç nazlanmadan kapanıyor.”
    - Devrede: Hatalı devre ayrılınca slogan panosunda rüzgârda hiç nazlanmadan kapanan pencere belirir.
    - ✘ kişileştirme parçası varlık “Asya” yapılır — `E_HUMAN`: Asya bir insandır; nazlanmamak onun için kişileştirme olmaz.
    - ✘ ürün: “Sert rüzgâr esince pencere kapanıyor.” — `E_FLAT`: Pencereye insana özgü hiçbir davranış verilmedi; slogan düz.
- **Rubrik (otomatik puan yok; öğretmen/ebeveyn onayı):** Unsur: varlık insan dışı (pencere) ve ona insana özgü bir davranış verilmiş.; İleti: sert rüzgârda pencerenin kapandığı korunmuş.; Bağlam: slogana uygun, kısa ve örtük bir ifade.
- **Yanlışta:** E_HUMAN → L3: Kişileştirmede insana özgü bir davranış insan olmayan bir varlığa verilir; bir insanı kişileştiremezsin.; E_FLAT → L2: Cümlen hâlâ düz; bu bağlam örtük bir ifade istiyordu. Rafta açık olan bir modülü seçip kullan.; E_SPEAK → L3: Konuşturmada varlık bir söz söyler; sözü tırnak içinde vermeden yalnız bir davranış yazarsan konuşturma olmaz.; E_DRIFT → L2: Örtük ifaden iletiyi kaydırdı; okuyan başka bir şey anlar. Süs eklerken iletinin kendisini koru.
- **Kazanım:** T.Y.6.16.a, T.Y.6.16.b · yardım: on_request

### 017 · Bağımsız · Açık bir iletiyi kişileştirmeyle afişe yardımsız çevirme

- **Metin:** D011 — tanıtım yazısı: “Kırışıksız Katlama Makinesi”
- **Görev:** Mor Takım fuar afişinde şu iletiyi örtük söylemek istiyor: Katlama makinesi gömlekleri kırışıksız katlıyor. Modül Rafı'ndan iletiye uyan kişileştirme modülünü al, tezgâha tak, sonra afiş cümleni yaz. Yazın yalnız bu cihazda kalır; istersen silebilirsin.
- **Araç:** modul_rafi · **Adımlar:** Modül Rafı'ndan iletiye uyan kişileştirme modülünü al, tezgâha tak. → Afiş cümleni yaz.
- **Devre:** Kişileştirme modülü tezgâhta iki boş yuvayla durur. Öğrencinin seçtiği kart yuvalara oturunca afişte makinenin tablasında kırışıklığı görünce kaşlarını çatan sevimli bir yüz belirir ve lamba yanar. Varlık yuvasına öğrenciler konursa modül kıvılcım çıkarır; davranış yuvası boşsa yüz çizilmez; buruşturmayı seven bir makine takılırsa afişteki gömlekler buruşur ve ileti kayar.
- **Çözüm:** Kişileştirme: varlık katlama makinesi, insana özgü davranış kırışıklığa tahammül etmemek. Örnek afiş cümlesi: 'Katlama makinesi kırışıklığa hiç tahammül etmiyor; her gömleği dümdüz katlıyor.' Makine, kırışıklık ve katlama korundu.
- **Kanıt:** cümle [4] (0 = başlık; 100+ = ikinci metin) — “kumaştaki kırışıkları bir silindirle düzeltiyor”
- **Etkileşim (adimli) — cevap anahtarı:**
  - Adım 1 (Unsur) · secim
    - _dünyada:_ `mount` → `modul_rafi` — Öğrenci Modül Rafı'ndan bir modül alıp Devre Tezgâhı'na takar; modül iletiye uyarsa sahne o unsurla canlanır. Yanlışta: zaten insan olan karakter Canlı Bahçe'de hiç değişmez; tezgâhta boş yuva kalır, devre kıvılcım çıkarmaz; canlanan sahne başka bir olayı gösterir.
    - ✔ Kişileştirme: katlama makinesi — kırışıklığa hiç tahammül etmemek
    - ✘ Kişileştirme: Mor Takım'ın öğrencileri — kırışıklığa hiç tahammül etmemek — `E_HUMAN`: Öğrenciler zaten insandır; tahammül etmemek onlar için kişileştirme olmaz.
    - ✘ Kişileştirme: katlama makinesi — (davranış yuvası boş) — `E_PARTS`: Davranış yuvası boş kalınca makineye insana özgü hiçbir şey verilmez.
    - ✘ Kişileştirme: katlama makinesi — gömlekleri buruşturmaya bayılmak — `E_DRIFT`: Buruşturmayı seven bir makine iletiyi tersine çevirir; makine kırışıkları düzeltiyor.
  - Adım 2 (Örtük İfade) · yazma
    - _dünyada:_ `type` → `meydan_panosu` — Cümle Fuar Meydanı'nın panosuna asılır ya da yazılır; söz panoda canlanır, ziyaretçiler durup bakar ve mahalleye renk dalgası yayılır.
    - **Alanlar:** Afiş cümlen:
    - **Örnek cevap:** Katlama makinesi kırışıklığa hiç tahammül etmiyor; her gömleği dümdüz katlıyor.
  - ⚡ **Devre:**
    - bağlam: fuar ziyaretçileri · afiş · amaç: makinenin titizliğini sevimli biçimde anlatmak → **örtük** _(Afiş ziyaretçiyi gülümsetmeli; makinenin nasıl katladığı tanıtım yazısında açık yazılı.)_
    - çekirdek ileti: “Katlama makinesi gömlekleri kırışıksız katlıyor.” · korunacak: Katlama makinesi | kırışık | katlıyor
    - kullanılan unsur: kişileştirme (varlık: “Katlama makinesi”, insana özgü: “hiç tahammül etmiyor”)
    - ürün (örtük): “Katlama makinesi kırışıklığa hiç tahammül etmiyor; her gömleği dümdüz katlıyor.”
    - Devrede: Yuvalar dolunca afişte kırışıklığa kaşlarını çatan makine ve dümdüz katlanmış gömlek belirir.
    - ✘ kişileştirme parçası varlık “Mor Takım'ın öğrencileri” yapılır — `E_HUMAN`: Öğrenciler insandır; tahammül etmemek onlar için kişileştirme olmaz.
    - ✘ ürün: “Katlama makinesi gömlekleri kırışıksız katlıyor.” — `E_FLAT`: Afişe çekirdek ileti aynen yazıldı; makineye insana özgü bir davranış verilmedi.
- **Rubrik (otomatik puan yok; öğretmen/ebeveyn onayı):** Unsur: insan dışı varlığa (makine) insana özgü bir davranış verilmiş.; İleti: makinenin gömlekleri kırışıksız katladığı korunmuş.; Bağlam: afişe uygun, sevimli ve örtük bir ifade kullanılmış.
- **Yanlışta:** E_HUMAN → L3: Kişileştirmede insana özgü bir davranış insan olmayan bir varlığa verilir; bir insanı kişileştiremezsin.; E_FLAT → L2: Cümlen hâlâ düz; bu bağlam örtük bir ifade istiyordu. Rafta açık olan bir modülü seçip kullan.; E_PARTS → L2: Modülün bir yuvası boş kaldı; unsurun bütün parçaları yerinde olmadan devre kıvılcım çıkarmaz.; E_DRIFT → L2: Örtük ifaden iletiyi kaydırdı; okuyan başka bir şey anlar. Süs eklerken iletinin kendisini koru.
- **Kazanım:** T.Y.6.16.a, T.Y.6.16.b · yardım: none

### 018 · Transfer · Duyurudaki açık bir bilgiyi konuşturmayla okul sloganına taşıma

- **Metin:** D012 — duyuru: “Bahçede Yeni Bir Kutu Var”
- **Görev:** Çevre kulübü, duyurudaki bilgiyi okulun her yerine asılacak kısa bir slogana dönüştürmek istiyor. İleti 3. cümlede. Bu iletiyi çöp kutusunu konuşturarak örtük söyle: önce konuşturmanın parçalarını yaz, sonra sloganı yaz. Yazın yalnız bu cihazda kalır; istersen silebilirsin.
- **Araç:** devre_tezgahi · **Adımlar:** Konuşturmanın parçalarını yaz. → Sloganını yaz.
- **Devre:** Slogan panosunda çöp kutusunun resmi durur, ağzı kapalıdır. Öğrencinin yazdığı varlık ve tırnaklı söz modüle takılınca kutunun ağzı açılır ve sözü panoda bir balon olarak belirir; kâğıt bir bölmeye, plastik öbür bölmeye uçar. Söz yerine yalnız bir davranış yazılırsa balon boş kalır; söz 'her şeyi atın' derse panoya yemek artıkları da uçar ve ileti kayar.
- **Çözüm:** Konuşturma: varlık akıllı çöp kutusu, söz “Kâğıt bir bölmeye, plastik öbür bölmeye; karıştırmadan ayırırım!” Örnek slogan bu sözle kurulur. Çöp kutusu, kâğıt-plastik ve ayırma iletisi korundu; yemek artığı bilgisi duyuruda açık kalır.
- **Kanıt:** cümle [3] (0 = başlık; 100+ = ikinci metin) — “Akıllı çöp kutusu kâğıt ve plastik atıkları ayrı bölmelere ayırıyor”
- **Etkileşim (adimli) — cevap anahtarı:**
  - Adım 1 (Unsur) · yazma
    - _dünyada:_ `type` → `devre_tezgahi` — Parçalar Devre Tezgâhı'nın yuvalarına takılır ya da yazılır; yuvalar dolunca devre kıvılcım çıkarır ve lamba yanar. Yanlışta: zaten insan olan karakter Canlı Bahçe'de hiç değişmez.
    - **Alanlar:** Konuşan varlık: | Söz (tırnak içinde):
    - **Örnek cevap:** Varlık: akıllı çöp kutusu; söz: “Kâğıt bir bölmeye, plastik öbür bölmeye; karıştırmadan ayırırım!”
    - ✘ başkan|öğrenci — `E_HUMAN`: Konuşan varlık olarak bir insan yazıldı.
  - Adım 2 (Örtük İfade) · yazma
    - _dünyada:_ `type` → `meydan_panosu` — Cümle Fuar Meydanı'nın panosuna asılır ya da yazılır; söz panoda canlanır, ziyaretçiler durup bakar ve mahalleye renk dalgası yayılır.
    - **Alanlar:** Sloganın:
    - **Örnek cevap:** Akıllı çöp kutusu “Kâğıt bir bölmeye, plastik öbür bölmeye; karıştırmadan ayırırım!” diyor.
  - ⚡ **Devre:**
    - bağlam: okulun bütün öğrencileri · slogan · amaç: çöp kutusunu herkese sevimli biçimde tanıtmak → **örtük** _(Slogan akılda kalmalı; hangi atığın nereye atılacağı duyuruda açıkça yazılı.)_
    - çekirdek ileti: “Akıllı çöp kutusu kâğıt ve plastik atıkları ayrı bölmelere ayırıyor.” · korunacak: Akıllı çöp kutusu | plastik | ayır
    - kullanılan unsur: konuşturma (varlık: “Akıllı çöp kutusu”, söz: “Kâğıt bir bölmeye, plastik öbür bölmeye; karıştırmadan ayırırım!”)
    - ürün (örtük): “Akıllı çöp kutusu “Kâğıt bir bölmeye, plastik öbür bölmeye; karıştırmadan ayırırım!” diyor.”
    - Devrede: Parçalar takılınca kutunun ağzı açılır, balonda sözü belirir; kâğıt ve plastik ayrı bölmelere uçar.
    - ✘ ürün: “Akıllı çöp kutusu kâğıt ve plastik atıkları ayırırken mutlulukla parlıyor.” — `E_SPEAK`: Kutu yalnız parlıyor; tırnak içinde bir söz söylemiyor.
    - ✘ konuşturma parçası varlık “Çevre kulübü başkanı” yapılır — `E_HUMAN`: Kulüp başkanı bir insandır; konuşan varlık insan dışı olmalı.
    - ✘ ürün: “Akıllı çöp kutusu “Bana her şeyi atabilirsiniz!” diyor.” — `E_DRIFT`: Söz iletiyi kaydırdı; kâğıt ve plastiği ayırma bilgisi kayboldu, üstelik duyuruyla çelişiyor.
- **Rubrik (otomatik puan yok; öğretmen/ebeveyn onayı):** Unsur: insan dışı varlık (çöp kutusu) tırnak içinde bir söz söylüyor.; İleti: kâğıt ve plastiğin ayrı bölmelere ayrıldığı korunmuş.; Bağlam: slogan kısa, akılda kalıcı ve örtük.
- **Yanlışta:** E_SPEAK → L3: Konuşturmada varlık bir söz söyler; sözü tırnak içinde vermeden yalnız bir davranış yazarsan konuşturma olmaz.; E_HUMAN → L3: Kişileştirmede insana özgü bir davranış insan olmayan bir varlığa verilir; bir insanı kişileştiremezsin.; E_DRIFT → L2: Örtük ifaden iletiyi kaydırdı; okuyan başka bir şey anlar. Süs eklerken iletinin kendisini koru.
- **Kazanım:** T.Y.6.16.a, T.Y.6.16.b · yardım: none


## 4 · Abartma ve Karşıtlık Modülleri

Tema: 5 Bilim ve Teknoloji · Kodlar: T.Y.6.16

### 019 · Model (Ilgın gösterir) · Açık bir iletiyi ölçümü bükmeden abartmayla afiş için örtük ifadeye çevirme

- **Metin:** D013 — haber: “Fuarın En Kalabalık Standı”
- **Görev:** Ilgın Hanım sesli düşünüyor: “İletim şu: Baloncuk robotunun standına çok fazla ziyaretçi geldi. Ertesi günün afişinde bu coşkuyu büyüterek söylemek için abartma modülünü takıyorum. Ama dikkat: Ölçülen baloncuk sayısına dokunmam; o afişin altında olduğu gibi kalır. Abartıyı kalabalıkta yaparım: Sanki bütün şehir standa akın etti.” Abartı yuvasına Ilgın Hanım'ın uzattığı kartı tak, sonra afiş cümlesini meydan panosuna as.
- **Araç:** devre_tezgahi · **Adımlar:** Ilgın Hanım'ın sesli düşünmesini izle. → Abartı yuvasına kartı tak. → Afiş cümlesini meydan panosuna as.
- **Devre:** Abartma modülünün iki yuvası vardır: abartı ve gerçekte olan. Gerçekte olan yuvasında 'standa çok fazla ziyaretçi geldi' hazırdır. Abartı yuvasına 'bütün şehir akın etti' takılınca afişte standın önüne bütün bir şehrin minik insanları dökülür ve lamba yanar. Ölçümdeki sayıyı büyüten bir kart takılırsa modül ısınır ve 'ölçüm bükülmez' uyarısı çıkar.
- **Çözüm:** Abartı: bütün şehir akın etti; gerçekte olan: standa çok fazla ziyaretçi geldi. Afiş cümlesi: 'Baloncuk robotunun standına bütün şehir akın etti!' Kalabalık büyütüldü, ölçülen baloncuk sayısına dokunulmadı.
- **Kanıt:** cümle [1, 5] (0 = başlık; 100+ = ikinci metin) — “Gün boyu standın önünden ziyaretçi eksik olmadı”
- **Etkileşim (adimli) — cevap anahtarı:**
  - Adım 1 (Unsur) · secim
    - _dünyada:_ `plug` → `devre_tezgahi` — Parçalar Devre Tezgâhı'nın yuvalarına takılır ya da yazılır; yuvalar dolunca devre kıvılcım çıkarır ve lamba yanar. Yanlışta: ölçüm panosu titreşir, kırmızı uyarı yanar; tezgâhta boş yuva kalır, devre kıvılcım çıkarmaz.
    - ✔ Abartı: bütün şehir akın etti (gerçekte: standa çok fazla ziyaretçi geldi)
    - ✘ Abartı: robot bir dakikada tam bin baloncuk üfledi (gerçekte: robot bir dakikada otuz baloncuk üfledi) — `E_FACTBEND`: Bu kart ölçülen baloncuk sayısını büyütüyor; ölçüm abartılmaz, olduğu gibi açık yazılır.
    - ✘ Abartı yuvası boş: standa ziyaretçi geldi — `E_PARTS`: Abartı yuvası boş kalınca cümlede büyütülmüş bir görüntü yok; devre çalışmaz.
  - Adım 2 (Örtük İfade) · secim
    - _dünyada:_ `hang` → `meydan_panosu` — Cümle Fuar Meydanı'nın panosuna asılır ya da yazılır; söz panoda canlanır, ziyaretçiler durup bakar ve mahalleye renk dalgası yayılır. Yanlışta: ölçüm panosu titreşir, kırmızı uyarı yanar; ziyaretçiler panoya bakıp geçer, sahne renklenmez.
    - ✔ Baloncuk robotunun standına bütün şehir akın etti!
    - ✘ Baloncuk robotu bir dakikada bin baloncuk üfledi! — `E_FACTBEND`: Ölçülen sayı otuzdu; uydurma bir sayı yazmak bilgiyi büker.
    - ✘ Baloncuk robotunun standına gün boyu çok fazla ziyaretçi geldi. — `E_FLAT`: Bu, çekirdek iletinin kendisi; afişte coşkuyu taşıyan bir abartı yok.
  - ⚡ **Devre:**
    - bağlam: ertesi gün gelecek ziyaretçiler · afiş · amaç: standın ne kadar ilgi gördüğünü coşkuyla anlatmak → **örtük** _(Afiş coşkuyu taşır; ölçümdeki baloncuk sayısı afişin altında açıkça kalır.)_
    - çekirdek ileti: “Baloncuk robotunun standına çok fazla ziyaretçi geldi.” · korunacak: Baloncuk robotu | stand
    - kullanılan unsur: abartma (abartı: “bütün şehir akın etti”, gerçekte: “standa çok fazla ziyaretçi geldi”)
    - ürün (örtük): “Baloncuk robotunun standına bütün şehir akın etti!”
    - başlangıçlar: Baloncuk robotunun standına … !
    - Devrede: İki yuva dolunca lamba yanar; afişte standın önüne kocaman bir kalabalık dökülür.
    - ✘ ürün: “Baloncuk robotu bir dakikada tam yüz baloncuk üfledi!” — `E_FACTBEND`: Ölçümdeki sayı büyütüldü; ölçüm bilgisi bükülmez.
- **Yanlışta:** E_FACTBEND → L4: Ölçüm ve sayı bilgisi abartılmaz, örtük yazılmaz; büyütmeyi görüntüde yap, ölçümü olduğu gibi bırak.; E_PARTS → L2: Modülün bir yuvası boş kaldı; unsurun bütün parçaları yerinde olmadan devre kıvılcım çıkarmaz.; E_FLAT → L2: Cümlen hâlâ düz; bu bağlam örtük bir ifade istiyordu. Rafta açık olan bir modülü seçip kullan.
- **Kazanım:** T.Y.6.16.a, T.Y.6.16.b · yardım: full

### 020 · Rehberli · Karşıtlık modülünün iki kutbunu yerleştirip tanıtım cümlesi yazma

- **Metin:** D013 — haber: “Fuarın En Kalabalık Standı”
- **Görev:** Robotun şaşırtıcı yanını tanıtım yazısında öne çıkarmak istiyoruz. İleti: Baloncuk robotu küçük olduğu hâlde çok büyük baloncuklar üflüyor. Adımlar sırayla açılıyor. Önce kartları karşıtlık modülünün iki kutbuna yerleştir; iki kart kutup olamaz. Sonra cümleni yaz. Yazın yalnız bu cihazda kalır; istersen silebilirsin.
- **Araç:** devre_tezgahi · **Adımlar:** Kartları karşıtlık kutuplarına yerleştir. → Tanıtım cümleni yaz.
- **Devre:** Karşıtlık modülünün iki kutbu vardır; kutuplar karşıt kavramlar olunca aralarındaki ibre iki uca açılır. 'Minicik gövde' ve 'dev baloncuklar' kutuplara oturunca ibre tam açılır, tanıtım yazısında küçük robotun üstünde kocaman baloncuklar yükselir. 'Ama' kutba konursa ibre kıpırdamaz, çünkü o bir kavram değildir; sabun karışımı kutba konursa ibre yarıda kalır.
- **Çözüm:** Kutup 1: minicik gövde; kutup 2: dev baloncuklar ('ama' ve sabun karışımı kutup olamaz). Örnek cümle: 'Baloncuk robotunun minicik gövdesinden dev baloncuklar yükseliyor.' Robot ve baloncuklar korundu.
- **Kanıt:** cümle [2, 3] (0 = başlık; 100+ = ikinci metin) — “baloncukların bazıları bir sınıf masasından büyük oluyor”
- **Etkileşim (adimli) — cevap anahtarı:**
  - Adım 1 (Unsur) · eslestirme
    - _dünyada:_ `place` → `sokak_ucu` — Gece-Gündüz Sokağı'nın iki ucuna kutuplar konur; karşıtsa bir uç gece, öbürü gündüz olur ve sokak aydınlanır. Yanlışta: sokağın iki ucu aynı renkte kalır.
    - **Kutup 1** ← minicik gövde
    - **Kutup 2** ← dev baloncuklar
    - _hiçbir yuvaya girmez:_ ama; sabun karışımı
    - ✘ ama → Kutup 2 — `E_OPPOSE`: 'Ama' bir kavram değildir; kutba karşıt bir görüntü konmalı.
    - ✘ sabun karışımı → Kutup 2 — `E_OPPOSE`: Sabun karışımı minicik gövdenin karşıtı değildir; iki kutup birbirine karşıt olmalı.
  - Adım 2 (Örtük İfade) · yazma
    - _dünyada:_ `type` → `meydan_panosu` — Cümle Fuar Meydanı'nın panosuna asılır ya da yazılır; söz panoda canlanır, ziyaretçiler durup bakar ve mahalleye renk dalgası yayılır. Yanlışta: ziyaretçiler panoya bakıp geçer, sahne renklenmez.
    - **Alanlar:** Tanıtım cümlen:
    - **Örnek cevap:** Baloncuk robotunun minicik gövdesinden dev baloncuklar yükseliyor.
    - ✘ küçük olduğu hâlde — `E_FLAT`: Cümle çekirdek iletiyi düz söylüyor; karşıt görüntüler kurulmadı.
  - ⚡ **Devre:**
    - bağlam: fuar ziyaretçileri · tanıtım yazısı · amaç: robotun şaşırtıcı yanını öne çıkarmak → **örtük** _(Tanıtım yazısı şaşırtmalı; robotun ölçüleri haberde açıkça verilmiş.)_
    - çekirdek ileti: “Baloncuk robotu küçük olduğu hâlde çok büyük baloncuklar üflüyor.” · korunacak: Baloncuk robotu | baloncuklar
    - kullanılan unsur: karşıtlık (kutup 1: “minicik gövde”, kutup 2: “dev baloncuklar”)
    - ürün (örtük): “Baloncuk robotunun minicik gövdesinden dev baloncuklar yükseliyor.”
    - başlangıçlar: Baloncuk robotunun minicik …, dev … .
    - Devrede: İki kutup dolunca ibre iki uca açılır; tanıtım yazısında küçük robotun üstünde dev baloncuklar yükselir.
    - ✘ karşıtlık parçası kutup 2 “ama” yapılır — `E_OPPOSE`: 'Ama' iki düşünceyi bağlar ama kendisi bir kavram değildir; kutup olamaz.
    - ✘ ürün: “Baloncuk robotu küçük olduğu hâlde çok büyük baloncuklar üflüyor.” — `E_FLAT`: Çekirdek ileti aynen yazıldı; iki karşıt görüntü yan yana konmadı.
- **Rubrik (otomatik puan yok; öğretmen/ebeveyn onayı):** Unsur: birbirine karşıt iki kutup (minicik gövde, dev baloncuklar) cümlede.; İleti: küçük robotun büyük baloncuklar üflediği korunmuş.; Bağlam: tanıtım yazısına uygun, şaşırtan örtük bir ifade.
- **Yanlışta:** E_OPPOSE → L4: Karşıtlıkta birbirine karşıt iki kavram ya da görüntü yan yana gelir; 'ama' gibi bir bağlayıcı ya da karşıt olmayan bir sözcük kutup olamaz.; E_FLAT → L2: Cümlen hâlâ düz; bu bağlam örtük bir ifade istiyordu. Rafta açık olan bir modülü seçip kullan.
- **Kazanım:** T.Y.6.16.a, T.Y.6.16.b · yardım: full

### 021 · Azalan yardım · Ölçümü bükmeden abartmayla afiş cümlesi yazma

- **Metin:** D014 — buluş defteri: “Kurmalı Robot Kurbağa”
- **Görev:** Tuna ile Melis afiş için şu iletiyi örtük söylemek istiyor: Robot kurbağa sıçrayınca çok yükseğe çıkıyor. Önce Modül Rafı'ndan iletiye uyan abartma modülünü al, tezgâha tak, sonra afiş cümleni yaz. Ölçüm notuna dokunma. İpucu yalnız istersen açılır. Yazın yalnız bu cihazda kalır; istersen silebilirsin.
- **Araç:** modul_rafi · **Adımlar:** Modül Rafı'ndan iletiye uyan abartma modülünü al, tezgâha tak. → Afiş cümleni yaz.
- **Devre:** Abartma modülü rafından iner; gerçekte olan yuvasında 'çok yükseğe çıkıyor' durur. 'Gökyüzüne değiyor' kartı takılınca afişte kurbağa bulutların arasına sıçrar ve lamba yanar. 'Tam iki metre yükseliyor' kartı takılırsa modül ısınır, çünkü ölçüm notundaki otuz santimetre bükülmüş olur; abartı yuvası boşsa kurbağa afişte yerinden kıpırdamaz.
- **Çözüm:** Abartma: gökyüzüne değiyor; gerçekte olan: çok yükseğe çıkıyor. Örnek afiş cümlesi: 'Robot kurbağamız sıçrayınca gökyüzüne değiyor!' Kurbağa ve sıçrayış korundu; otuz santimetrelik ölçüm afişin altında açık kalır.
- **Kanıt:** cümle [3, 4] (0 = başlık; 100+ = ikinci metin) — “Yay boşalınca kurbağa havaya sıçrıyor”
- **Etkileşim (adimli) — cevap anahtarı:**
  - Adım 1 (Unsur) · secim
    - _dünyada:_ `mount` → `modul_rafi` — Öğrenci Modül Rafı'ndan bir modül alıp Devre Tezgâhı'na takar; modül iletiye uyarsa sahne o unsurla canlanır. Yanlışta: ölçüm panosu titreşir, kırmızı uyarı yanar; canlanan sahne başka bir olayı gösterir.
    - ✔ Abartma: gökyüzüne değiyor (gerçekte: çok yükseğe çıkıyor)
    - ✘ Abartma: tam iki metre yükseliyor (gerçekte: otuz santimetre yükseliyor) — `E_FACTBEND`: Ölçüm notunda otuz santimetre yazıyor; ölçümü büyütmek bilgiyi büker.
    - ✘ Abartma: bütün gün havada kalıp bir türlü yere inmiyor (gerçekte: havada biraz kalıyor) — `E_DRIFT`: Kurbağa sıçrayıp hemen iniyor; ileti yükseklikti, bu abartı süreye kaydı.
  - Adım 2 (Örtük İfade) · yazma
    - _dünyada:_ `type` → `meydan_panosu` — Cümle Fuar Meydanı'nın panosuna asılır ya da yazılır; söz panoda canlanır, ziyaretçiler durup bakar ve mahalleye renk dalgası yayılır. Yanlışta: ölçüm panosu titreşir, kırmızı uyarı yanar.
    - **Alanlar:** Afiş cümlen:
    - **Örnek cevap:** Robot kurbağamız sıçrayınca gökyüzüne değiyor!
    - ✘ metre|santim — `E_FACTBEND`: Abartılı cümleye ölçü birimi girdi; ölçüm ayrı ve açık yazılır.
  - ⚡ **Devre:**
    - bağlam: fuar ziyaretçileri · afiş · amaç: kurbağanın sıçrayışını coşkuyla anlatmak → **örtük** _(Afiş coşku taşımalı; otuz santimetrelik ölçüm afişin altında açıkça yazılır.)_
    - çekirdek ileti: “Robot kurbağa sıçrayınca çok yükseğe çıkıyor.” · korunacak: Robot kurbağa | sıçra
    - kullanılan unsur: abartma (abartı: “gökyüzüne değiyor”, gerçekte: “çok yükseğe çıkıyor”)
    - ürün (örtük): “Robot kurbağamız sıçrayınca gökyüzüne değiyor!”
    - başlangıçlar: Robot kurbağamız sıçrayınca … !
    - Devrede: Kart takılınca afişte kurbağa bulutların arasına sıçrar; altındaki ölçüm satırı olduğu gibi kalır.
    - ✘ ürün: “Robot kurbağamız sıçrayınca tam iki metre yükseliyor!” — `E_FACTBEND`: Ölçüm otuz santimetreydi; afişte ölçü büyütüldü.
    - ✘ abartma parçası abartı unutulur — `E_PARTS`: Abartı yuvası boş kalırsa büyütülmüş bir görüntü kurulmaz.
- **Rubrik (otomatik puan yok; öğretmen/ebeveyn onayı):** Unsur: abartı yükseklik görüntüsünde kurulmuş, ölçü birimi içermiyor.; İleti: kurbağanın sıçrayınca yükseğe çıktığı korunmuş.; Bağlam: afiş için coşkulu bir örtük ifade; ölçüm ayrıca açık kalıyor.
- **Yanlışta:** E_FACTBEND → L4: Ölçüm ve sayı bilgisi abartılmaz, örtük yazılmaz; büyütmeyi görüntüde yap, ölçümü olduğu gibi bırak.; E_PARTS → L2: Modülün bir yuvası boş kaldı; unsurun bütün parçaları yerinde olmadan devre kıvılcım çıkarmaz.; E_DRIFT → L2: Örtük ifaden iletiyi kaydırdı; okuyan başka bir şey anlar. Süs eklerken iletinin kendisini koru.
- **Kazanım:** T.Y.6.16.a, T.Y.6.16.b · yardım: on_request

### 022 · Hatalı devre · Karşıtlıkta kutup yerine bağlayıcı sözcük koyan devreyi bulup düzeltme

- **Metin:** D014 — buluş defteri: “Kurmalı Robot Kurbağa”
- **Görev:** Harfi ile Kıvılcım, Melis'in 5. cümledeki gözlemi için birer slogan devresi kurdu. Biri hatalı. Test lambasıyla hatalı devreyi ve nedenini bul, sonra karşıtlıkla kendi sloganını yaz. İpucu yalnız istersen açılır. Yazın yalnız bu cihazda kalır; istersen silebilirsin.
- **Araç:** devre_tezgahi · **Adımlar:** İki devreyi karşılaştır. → Test lambasıyla hatalı devreyi ve nedenini bul. → Karşıtlıkla kendi sloganını yaz.
- **Devre:** İki karşıtlık devresi yan yana durur. Kıvılcım'ın devresinde ikinci kutupta 'ama' vardır; ibre kıpırdamaz ve slogan yarım kalır: 'havada sessiz ama yerde.' Harfi'nin devresinde iki kutup sessizlik ve gümbürtüdür; ibre iki uca açılır, slogan panosunda havada sessizce süzülen ve yere gürültüyle inen kurbağa belirir. Öğrenci hatalı devreyi ve nedenini seçip kendi sloganını takınca lamba yeşil yanar.
- **Çözüm:** Hatalı devre Kıvılcım'ın: 'ama' bir kutup olamaz, sessizliğin karşıtı (gümbürtü) eksik. Örnek slogan: 'Robot kurbağa: havada sessizlik, yerde gümbürtü!' (Karşıt kutupları farklı sözcüklerle kuran sloganları yetişkin kabul eder.)
- **Kanıt:** cümle [5] (0 = başlık; 100+ = ikinci metin) — “Havadayken hiç ses çıkarmıyor”
- **Etkileşim (adimli) — cevap anahtarı:**
  - Adım 1 (Unsur) · secim
    - _dünyada:_ `test` → `test_lambasi` — Öğrenci test lambasını Harfi'nin ya da Kıvılcım'ın devresine tutar; hatalı devrede lamba kırmızı yanıp bozuk yuvayı gösterir, sağlam devrede yeşil yanar. Yanlışta: ölçüm panosu titreşir, kırmızı uyarı yanar; sokağın iki ucu aynı renkte kalır.
    - ✔ Kıvılcım'ın devresi hatalı: ikinci kutba 'ama' sözcüğünü koydu, gümbürtü yok.
    - ✘ Harfi'nin devresi hatalı: 'gümbürtü' sözcüğü kurbağanın çıkardığı sesin ölçümünü olduğundan büyük gösteriyor. — `E_FACTBEND`: Metinde sesin ölçümü yok; gümbürtü 5. cümledeki gümbür gümbür sesi anlatır, ölçüm bükülmüyor.
    - ✘ Harfi'nin devresi hatalı: 'havada' ile 'yerde' birbirinin karşıtı değil, ikisi de bir yer bildiriyor. — `E_OPPOSE`: Havada sessizlik ile yerde gümbürtü iki karşıt görüntüdür; Harfi'nin kutupları yerinde.
    - _Gösterilen — Kıvılcım:_ Unsur: karşıtlık — kutup 1: havada sessizlik, kutup 2: ama Ürün: Robot kurbağa havada sessiz ama yerde.
    - _Gösterilen — Harfi:_ Unsur: karşıtlık — kutup 1: havada sessizlik, kutup 2: yerde gümbürtü Ürün: Robot kurbağa: havada sessizlik, yerde gümbürtü!
  - Adım 2 (Örtük İfade) · yazma
    - _dünyada:_ `type` → `meydan_panosu` — Cümle Fuar Meydanı'nın panosuna asılır ya da yazılır; söz panoda canlanır, ziyaretçiler durup bakar ve mahalleye renk dalgası yayılır. Yanlışta: sokağın iki ucu aynı renkte kalır.
    - **Alanlar:** Karşıtlıkla kendi sloganın:
    - **Örnek cevap:** Robot kurbağa: havada sessizlik, yerde gümbürtü!
    - ✘ sessiz ama yerde — `E_OPPOSE`: İkinci kutup yine eksik; 'ama'dan sonra karşıt görüntü gelmedi.
  - ⚡ **Devre:**
    - bağlam: fuar ziyaretçileri · slogan · amaç: kurbağanın iki farklı hâlini kısa söylemek → **örtük** _(Slogan kısa ve çarpıcı olmalı; keçe çözümü buluş defterinde açık anlatılıyor.)_
    - çekirdek ileti: “Robot kurbağa havadayken ses çıkarmıyor, yere inerken çok ses çıkarıyor.” · korunacak: Robot kurbağa
    - kullanılan unsur: karşıtlık (kutup 1: “havada sessizlik”, kutup 2: “yerde gümbürtü”)
    - ürün (örtük): “Robot kurbağa: havada sessizlik, yerde gümbürtü!”
    - Devrede: Hatalı devre ayrılınca ibre iki uca açılır; panoda sessizce süzülüp gürültüyle inen kurbağa belirir.
    - ✘ karşıtlık parçası kutup 2 “ama” yapılır — `E_OPPOSE`: Kutup yerine 'ama' kondu; sessizliğin karşıtı olan görüntü yok.
    - ✘ ürün: “Robot kurbağa havadayken ses çıkarmıyor, yere inerken çok ses çıkarıyor.” — `E_FLAT`: Sloganda çekirdek ileti olduğu gibi duruyor; iki kısa karşıt görüntü kurulmadı.
- **Rubrik (otomatik puan yok; öğretmen/ebeveyn onayı):** Unsur: iki karşıt kutup (sessizlik, gümbürtü) sloganda yer alıyor.; İleti: kurbağanın havada sessiz, inişte gürültülü olduğu korunmuş.; Bağlam: slogana uygun, kısa bir örtük ifade.
- **Yanlışta:** E_OPPOSE → L4: Karşıtlıkta birbirine karşıt iki kavram ya da görüntü yan yana gelir; 'ama' gibi bir bağlayıcı ya da karşıt olmayan bir sözcük kutup olamaz.; E_FLAT → L2: Cümlen hâlâ düz; bu bağlam örtük bir ifade istiyordu. Rafta açık olan bir modülü seçip kullan.; E_FACTBEND → L4: Ölçüm ve sayı bilgisi abartılmaz, örtük yazılmaz; büyütmeyi görüntüde yap, ölçümü olduğu gibi bırak.
- **Kazanım:** T.Y.6.16.a, T.Y.6.16.b · yardım: on_request

### 023 · Bağımsız · Ölçülmüş bir bilgiyi bükmeden abartmayla afiş cümlesi yazma

- **Metin:** D015 — haber: “Balsa Planör Rampası Denendi”
- **Görev:** Sarı Takım fuar afişinde şu iletiyi örtük söylemek istiyor: Planör rampası planörleri çok uzağa gönderiyor. Modül Rafı'ndan iletiye uyan abartma modülünü al, tezgâha tak, sonra afiş cümleni yaz. Ölçülen uzaklık afişin altında ayrıca yazılacak. Yazın yalnız bu cihazda kalır; istersen silebilirsin.
- **Araç:** modul_rafi · **Adımlar:** Modül Rafı'ndan iletiye uyan abartma modülünü al, tezgâha tak. → Afiş cümleni yaz.
- **Devre:** Abartma modülü tezgâhta boş yuvalarla bekler. Öğrencinin seçtiği kart takılınca afişte balsa planör rampadan çıkıp kartın gösterdiği yere uçar. Okyanusun ötesine giden planör afişte dünyayı dolaşır ve lamba yanar; ölçülen uzaklığı büyüten kart takılırsa modül ısınır, afişin altındaki ölçüm satırı kırmızıya döner. Abartı yuvası boşsa planör rampada kalır.
- **Çözüm:** Abartma: okyanusun ötesine göndermek; gerçekte olan: çok uzağa göndermek. Örnek afiş cümlesi: 'Sarı Takım'ın rampası balsa planörleri okyanusun ötesine gönderiyor!' Rampa ve planörler korundu; on iki metrelik ölçüm afişin altında açık kalır.
- **Kanıt:** cümle [3] (0 = başlık; 100+ = ikinci metin) — “en iyi planör on iki metre uzağa gitti”
- **Etkileşim (adimli) — cevap anahtarı:**
  - Adım 1 (Unsur) · secim
    - _dünyada:_ `mount` → `modul_rafi` — Öğrenci Modül Rafı'ndan bir modül alıp Devre Tezgâhı'na takar; modül iletiye uyarsa sahne o unsurla canlanır. Yanlışta: ölçüm panosu titreşir, kırmızı uyarı yanar; canlanan sahne başka bir olayı gösterir; tezgâhta boş yuva kalır, devre kıvılcım çıkarmaz.
    - ✔ Abartma: planörleri okyanusun ötesine göndermek (gerçekte: çok uzağa göndermek)
    - ✘ Abartma: planörleri tam yüz metre uzağa göndermek (gerçekte: on iki metre uzağa göndermek) — `E_FACTBEND`: Denemede ölçülen uzaklık on iki metre; ölçülen uzaklığı büyütmek bilgiyi büker.
    - ✘ Abartma: planörleri sonsuza kadar havada tutmak (gerçekte: planörler bir süre havada kalıyor) — `E_DRIFT`: İleti uzaklıktı; bu abartı uçuşun süresine kaydı.
    - ✘ Abartma: (abartı yuvası boş) planörleri gönderiyor — `E_PARTS`: Abartı yuvası boş kalınca büyütülmüş bir görüntü olmaz; afiş düz kalır.
  - Adım 2 (Örtük İfade) · yazma
    - _dünyada:_ `type` → `meydan_panosu` — Cümle Fuar Meydanı'nın panosuna asılır ya da yazılır; söz panoda canlanır, ziyaretçiler durup bakar ve mahalleye renk dalgası yayılır.
    - **Alanlar:** Afiş cümlen:
    - **Örnek cevap:** Sarı Takım'ın rampası balsa planörleri okyanusun ötesine gönderiyor!
  - ⚡ **Devre:**
    - bağlam: fuar ziyaretçileri · afiş · amaç: rampanın planörleri uzağa gönderdiğini coşkuyla söylemek → **örtük** _(Afiş ilgi çekmeli; on iki metrelik ölçüm afişin altında açıkça yazılır.)_
    - çekirdek ileti: “Planör rampası planörleri çok uzağa gönderiyor.” · korunacak: rampa | planörleri
    - kullanılan unsur: abartma (abartı: “okyanusun ötesine gönderiyor”, gerçekte: “planörleri çok uzağa gönderiyor”)
    - ürün (örtük): “Sarı Takım'ın rampası balsa planörleri okyanusun ötesine gönderiyor!”
    - Devrede: Kart takılınca afişteki planör dünyanın çevresini dolaşır; ölçüm satırı olduğu gibi kalır.
    - ✘ ürün: “Sarı Takım'ın rampası balsa planörleri tam yüz metre uzağa gönderiyor!” — `E_FACTBEND`: Ölçülen uzaklık on iki metreydi; afişte ölçü büyütüldü.
    - ✘ ürün: “Sarı Takım'ın rampası balsa planörleri çok uzağa gönderiyor.” — `E_FLAT`: Cümlede büyütülmüş bir görüntü yok; afiş düz kaldı.
- **Rubrik (otomatik puan yok; öğretmen/ebeveyn onayı):** Unsur: uzaklık bir görüntüyle büyütülmüş, ölçü birimi kullanılmamış.; İleti: rampanın planörleri uzağa gönderdiği korunmuş.; Bağlam: afiş için coşkulu bir örtük ifade; ölçüm ayrıca açık.
- **Yanlışta:** E_FACTBEND → L4: Ölçüm ve sayı bilgisi abartılmaz, örtük yazılmaz; büyütmeyi görüntüde yap, ölçümü olduğu gibi bırak.; E_FLAT → L2: Cümlen hâlâ düz; bu bağlam örtük bir ifade istiyordu. Rafta açık olan bir modülü seçip kullan.; E_DRIFT → L2: Örtük ifaden iletiyi kaydırdı; okuyan başka bir şey anlar. Süs eklerken iletinin kendisini koru.; E_PARTS → L2: Modülün bir yuvası boş kaldı; unsurun bütün parçaları yerinde olmadan devre kıvılcım çıkarmaz.
- **Kazanım:** T.Y.6.16.a, T.Y.6.16.b · yardım: none

### 024 · Transfer · Diyalogdaki bir gözlemi karşıtlıkla tanıtım yazısına taşıma

- **Metin:** D016 — diyalog: “Masadaki İnce Kollu Vinç”
- **Görev:** Efe ile Sude, vinç maketini tanıtan kısa bir yazı hazırlıyor. İleti: Vinç maketinin kolu çok ince olduğu hâlde ağır yükleri kaldırıyor. Bu iletiyi karşıtlıkla örtük söyle: önce Modül Rafı'ndan iletiye uyan kutup modülünü al, tezgâha tak, sonra tanıtım cümleni yaz. Yazın yalnız bu cihazda kalır; istersen silebilirsin.
- **Araç:** modul_rafi · **Adımlar:** Modül Rafı'ndan iletiye uyan karşıtlık modülünü al, tezgâha tak. → Tanıtım cümleni yaz.
- **Devre:** Tanıtım yazısı tezgâhın ortasında boş durur; altında karşıtlık modülünün ibresi vardır. Öğrencinin seçtiği kutuplar takılınca ibre açılır: 'ipince bir kol' ile 'kocaman yükler' karşı karşıya gelince ibre tam açılır ve yazıda ince kolun ucunda kocaman bir yük yükselir. 'Ama' ya da 'uzun bir kol' takılırsa ibre kıpırdamaz; uydurma ölçü takılırsa modül ısınır.
- **Çözüm:** Karşıtlık: ipince bir kol — kocaman yükler. Örnek tanıtım cümlesi: 'Vinç maketimizde ipince bir kol, kocaman yükleri havaya kaldırıyor!' Vinç maketi, yük ve kaldırma korundu; makaralarla ilgili bilgi standda açık anlatılır.
- **Kanıt:** cümle [1] (0 = başlık; 100+ = ikinci metin) — “şu demir ağırlığı kaldırıyor”
- **Etkileşim (adimli) — cevap anahtarı:**
  - Adım 1 (Unsur) · secim
    - _dünyada:_ `mount` → `modul_rafi` — Öğrenci Modül Rafı'ndan bir modül alıp Devre Tezgâhı'na takar; modül iletiye uyarsa sahne o unsurla canlanır. Yanlışta: sokağın iki ucu aynı renkte kalır; ölçüm panosu titreşir, kırmızı uyarı yanar.
    - ✔ Karşıtlık: ipince bir kol — kocaman yükler
    - ✘ Karşıtlık: ipince bir kol — ama — `E_OPPOSE`: 'Ama' ikinci bir görüntü getirmez; kolun karşısına karşıt bir kavram konmalı.
    - ✘ Karşıtlık: ipince bir kol — yukarıya doğru uzanan uzun bir kol — `E_OPPOSE`: İnce ve uzun birbirinin karşıtı değildir; ikisi aynı kolu anlatır.
    - ✘ Karşıtlık: on gramlık kol — yüz kiloluk yük — `E_FACTBEND`: Metinde böyle bir ölçüm yok; sayı uydurmak ölçüm bilgisini büker.
  - Adım 2 (Örtük İfade) · yazma
    - _dünyada:_ `type` → `meydan_panosu` — Cümle Fuar Meydanı'nın panosuna asılır ya da yazılır; söz panoda canlanır, ziyaretçiler durup bakar ve mahalleye renk dalgası yayılır.
    - **Alanlar:** Tanıtım cümlen:
    - **Örnek cevap:** Vinç maketimizde ipince bir kol, kocaman yükleri havaya kaldırıyor!
  - ⚡ **Devre:**
    - bağlam: fuar ziyaretçileri · tanıtım yazısı · amaç: vinç maketinin şaşırtıcı gücünü öne çıkarmak → **örtük** _(Tanıtım yazısı merak uyandırmalı; makaraların nasıl çalıştığı standda açık anlatılır.)_
    - çekirdek ileti: “Vinç maketinin kolu çok ince olduğu hâlde ağır yükleri kaldırıyor.” · korunacak: Vinç maket | yük | kaldırıyor
    - kullanılan unsur: karşıtlık (kutup 1: “ipince bir kol”, kutup 2: “kocaman yükler”)
    - ürün (örtük): “Vinç maketimizde ipince bir kol, kocaman yükleri havaya kaldırıyor!”
    - Devrede: Kutuplar takılınca ibre tam açılır; yazıda ince kolun ucunda kocaman bir yük yükselir.
    - ✘ karşıtlık parçası kutup 2 “uzun bir kol” yapılır — `E_OPPOSE`: İnce ve uzun karşıt değildir; ikisi de aynı kolu anlatır.
    - ✘ ürün: “Vinç maketinin kolu çok ince olduğu hâlde ağır yükleri kaldırıyor.” — `E_FLAT`: Tanıtım yazısına çekirdek ileti aynen kondu; karşıt görüntüler kurulmadı.
- **Rubrik (otomatik puan yok; öğretmen/ebeveyn onayı):** Unsur: birbirine karşıt iki kutup (ince kol, kocaman yük) kurulmuş.; İleti: ince kolun ağır yükü kaldırdığı korunmuş.; Bağlam: tanıtım yazısına uygun, merak uyandıran örtük bir ifade.
- **Yanlışta:** E_OPPOSE → L4: Karşıtlıkta birbirine karşıt iki kavram ya da görüntü yan yana gelir; 'ama' gibi bir bağlayıcı ya da karşıt olmayan bir sözcük kutup olamaz.; E_FLAT → L2: Cümlen hâlâ düz; bu bağlam örtük bir ifade istiyordu. Rafta açık olan bir modülü seçip kullan.; E_FACTBEND → L4: Ölçüm ve sayı bilgisi abartılmaz, örtük yazılmaz; büyütmeyi görüntüde yap, ölçümü olduğu gibi bırak.
- **Kazanım:** T.Y.6.16.a, T.Y.6.16.b · yardım: none


## 5 · Deyim Kesesi ve Mecaz Modülü

Tema: 5 Bilim ve Teknoloji · Kodlar: T.Y.6.16

### 025 · Model (Ilgın gösterir) · İletiye anlamı uyan deyimi Kese kartından seçip kalıbını bozmadan kullanma

- **Metin:** D017 — tanıtım yazısı: “Daktilo ile Dokunmatik Tahta Yan Yana”
- **Görev:** Atasözlerini konuşmanda kullanmayı Bilgelik Hazinesi'nde çalışırsın; burada deyimleri kendi yazında kullanırsın. Ilgın Hanım sesli düşünüyor: “İletim şu: Dokunmatik yazı tahtası gelince eski daktilo eski önemini yitirdi. Kesedeki kartların arkasını okuyorum. ‘Pabucu dama atılmak’ kartında ‘yeni çıkan bir şey yüzünden eski önemini yitirmek’ yazıyor; iletime tam uyuyor. Kalıbı da bozmayacağım: pabucu, dama, atıldı.” Ilgın Hanım'ın uzattığı kartı deyim yuvasına tak, sonra tanıtım cümlesini Kalıp Kilidi'ne oturt.
- **Araç:** deyim_kesesi · **Adımlar:** Ilgın Hanım'ın sesli düşünmesini izle. → Kese kartını deyim yuvasına tak. → Tanıtım cümlesini Kalıp Kilidi'ne oturt.
- **Devre:** Deyim Kesesi açılır; kartların arkasında anlamları yazılıdır. 'Pabucu dama atılmak' kartı deyim yuvasına oturunca tanıtım yazısında eski daktilonun yanında yeni tahta parlar, daktilo usulca rafa çekilir ve lamba yanar. 'Çığır açmak' kartı takılırsa yazı yeni tahtayı alkışlar ama daktilonun önemini yitirdiği ileti kaybolur; kalıbı bozulmuş kart yuvaya oturmaz.
- **Çözüm:** Kese kartı: pabucu dama atılmak — yeni çıkan bir şey yüzünden eski önemini yitirmek. Tanıtım cümlesi: 'Dokunmatik yazı tahtası gelince eski daktilonun pabucu dama atıldı.' Deyimin anlamı iletiye uyuyor, kalıbı bozulmadı; daktilo ve yeni tahta korundu.
- **Kanıt:** cümle [4] (0 = başlık; 100+ = ikinci metin) — “eski daktilo eski önemini yitirmiş”
- **Etkileşim (adimli) — cevap anahtarı:**
  - Adım 1 (Unsur) · secim
    - _dünyada:_ `give` → `kese_karti` — Öğrenci Deyim Çarşısı'ndan bir Kese kartını sahnedeki karaktere verir; kart takılınca deyim Harfi Gözlüğü'nde canlanır (kese.json literal), gözlük kapanınca gerçek durum görünür (real). Yanlışta: Kese kartı yanlış resmi canlandırır, karakter itiraz eder.
    - ✔ Kese kartı: pabucu dama atılmak — yeni çıkan bir şey yüzünden eski önemini yitirmek
    - ✘ Kese kartı: çığır açmak — bir alanda yeni bir yol, yeni bir dönem başlatmak — `E_MISUSE`: Bu kart yeni bir dönem başlatanı anlatır; ileti eski daktilonun önemini yitirmesi.
    - ✘ Kese kartı: iz bırakmak — unutulmayacak bir etki yapmak — `E_MISUSE`: Bu kart unutulmayan bir etkiyi anlatır; ileti tam tersine daktilonun önemsenmemesi.
  - Adım 2 (Örtük İfade) · secim
    - _dünyada:_ `lock` → `kalip_kilidi` — Söz taşları Kalıp Kilidi'ne dizilir; kalıp ve anlam doğruysa kilit tık diye oturur, söz sahnede canlanır. Yanlışta: Kalıp Kilidi oturmaz, kelime taşı geri düşer; ziyaretçiler panoya bakıp geçer, sahne renklenmez.
    - ✔ Dokunmatik yazı tahtası gelince eski daktilonun pabucu dama atıldı.
    - ✘ Dokunmatik yazı tahtası gelince eski daktilonun ayakkabısı da çatının üstüne atıldı. — `E_FORM`: Deyimin sözcükleri değiştirildi; kalıp bozulunca deyim olmaz.
    - ✘ Dokunmatik yazı tahtası gelince eski daktilo eski önemini yitirdi. — `E_FLAT`: Bu, çekirdek iletinin kendisi; tanıtım yazısında örtük ifade kullanılmadı.
  - ⚡ **Devre:**
    - bağlam: stant ziyaretçileri · tanıtım yazısı · amaç: eski makinenin hikâyesini renkli anlatmak → **örtük** _(Tanıtım yazısı ziyaretçiyi düşündürmeli; makinelerin teknik bilgisi stant kartında açık.)_
    - çekirdek ileti: “Dokunmatik yazı tahtası gelince eski daktilo eski önemini yitirdi.” · korunacak: eski daktilo | Dokunmatik yazı tahtası
    - kullanılan unsur: deyim (deyim: “pabucu dama atılmak”, anlam: “yeni çıkan bir şey yüzünden eski önemini yitirmek”)
    - ürün (örtük): “Dokunmatik yazı tahtası gelince eski daktilonun pabucu dama atıldı.”
    - başlangıçlar: Dokunmatik yazı tahtası gelince eski daktilonun … .
    - Devrede: Kart yuvaya oturunca lamba yanar; yazıda yeni tahta parlar, eski daktilo usulca rafa çekilir.
    - ✘ ürün: “Dokunmatik yazı tahtası gelince eski daktilonun pabucu çatıya atıldı.” — `E_FORM`: 'Dama' yerine 'çatıya' yazıldı; deyimin kalıbı bozuldu.
- **Yanlışta:** E_FORM → L5: Deyimin kalıbı bozuldu; deyimdeki sözcükler değiştirilmez, yalnız ekleri cümleye uyar.; E_MISUSE → L5: Bu deyimin Kese kartındaki anlamı iletine uymuyor; kartın arkasındaki anlamı oku ve iletine uyan kartı seç.; E_FLAT → L2: Cümlen hâlâ düz; bu bağlam örtük bir ifade istiyordu. Rafta açık olan bir modülü seçip kullan.
- **Kazanım:** T.Y.6.16.a, T.Y.6.16.b · yardım: full

### 026 · Rehberli · Mecaz modülünün yuvalarını doldurup bir sözcüğü mecaz anlamıyla kullanarak afiş cümlesi yazma

- **Metin:** D017 — tanıtım yazısı: “Daktilo ile Dokunmatik Tahta Yan Yana”
- **Görev:** Mert, daktilonun tıkırtısıyla ilgili iletiyi afişte bir sözcüğü mecaz anlamıyla kullanarak söylemek istiyor. İleti: Daktilonun tıkırtısı ziyaretçilerin hoşuna gidiyor. Adımlar sırayla açılıyor. Önce kartları mecaz modülünün yuvalarına yerleştir; bir kart hiçbir yuvaya girmez. Sonra afiş cümleni yaz. Yazın yalnız bu cihazda kalır; istersen silebilirsin.
- **Araç:** devre_tezgahi · **Adımlar:** Kartları mecaz yuvalarına yerleştir. → Afiş cümleni yaz.
- **Devre:** Mecaz modülünün üç yuvası vardır: sözcük, gerçek anlamı, bu cümledeki anlamı. 'Tatlı' sözcük yuvasına, 'şeker tadında olan' gerçek anlam yuvasına, 'hoşa giden, sevimli olan' bu cümledeki anlam yuvasına oturunca afişte daktilonun tuşlarından küçük notalar uçuşur ve ziyaretçiler gülümser. Gerçek anlam yanlış yuvaya konursa afişte daktilonun tuşları şekere döner; 'gürültülü' sözcüğü takılırsa ziyaretçiler afişte kulaklarını kapatır.
- **Çözüm:** Sözcük: tatlı; gerçek anlamı: şeker tadında olan; bu cümledeki anlamı: hoşa giden, sevimli olan. Örnek afiş cümlesi: 'Daktilonun tatlı tıkırtısı ziyaretçileri gülümsetiyor.' Daktilo, tıkırtı ve ziyaretçiler korundu.
- **Kanıt:** cümle [5] (0 = başlık; 100+ = ikinci metin) — “ziyaretçiler daktilonun tıkırtısını çok hoş buluyor”
- **Etkileşim (adimli) — cevap anahtarı:**
  - Adım 1 (Unsur) · eslestirme
    - _dünyada:_ `plug` → `devre_tezgahi` — Parçalar Devre Tezgâhı'nın yuvalarına takılır ya da yazılır; yuvalar dolunca devre kıvılcım çıkarır ve lamba yanar. Yanlışta: canlanan sahne başka bir olayı gösterir; Harfi harfiyen resmi büyütür ve başını kaşır.
    - **Sözcük** ← tatlı
    - **Gerçek anlamı** ← şeker tadında olan
    - **Bu cümledeki anlamı** ← hoşa giden, sevimli olan
    - _hiçbir yuvaya girmez:_ gürültülü
    - ✘ gürültülü → Sözcük — `E_DRIFT`: 'Gürültülü' sesi rahatsız edici gösterir; ileti tıkırtının hoşa gitmesi.
    - ✘ şeker tadında olan → Bu cümledeki anlamı — `E_LITERAL`: Şeker tadı sözcüğün gerçek anlamıdır; tıkırtının tadı olmaz, cümlede başka bir anlam taşır.
  - Adım 2 (Örtük İfade) · yazma
    - _dünyada:_ `type` → `meydan_panosu` — Cümle Fuar Meydanı'nın panosuna asılır ya da yazılır; söz panoda canlanır, ziyaretçiler durup bakar ve mahalleye renk dalgası yayılır. Yanlışta: ziyaretçiler panoya bakıp geçer, sahne renklenmez.
    - **Alanlar:** Afiş cümlen:
    - **Örnek cevap:** Daktilonun tatlı tıkırtısı ziyaretçileri gülümsetiyor.
    - ✘ hoşuna gidiyor — `E_FLAT`: Çekirdek ileti düz yazıldı; mecaz sözcük kullanılmadı.
  - ⚡ **Devre:**
    - bağlam: fuar ziyaretçileri · afiş · amaç: daktilonun sesini sevimli biçimde tanıtmak → **örtük** _(Afiş duygu taşımalı; daktilonun nasıl çalıştığı stant kartında açıkça yazılı.)_
    - çekirdek ileti: “Daktilonun tıkırtısı ziyaretçilerin hoşuna gidiyor.” · korunacak: Daktilonun | tıkırtı | ziyaretçi
    - kullanılan unsur: mecaz (sözcük: “tatlı”, gerçek anlam: “şeker tadında olan”, mecaz anlam: “hoşa giden, sevimli olan”)
    - ürün (örtük): “Daktilonun tatlı tıkırtısı ziyaretçileri gülümsetiyor.”
    - başlangıçlar: Daktilonun … tıkırtısı ziyaretçileri …
    - Devrede: Üç yuva dolunca lamba yanar; afişte tuşlardan notalar uçuşur, ziyaretçiler gülümser.
    - ✘ ürün: “Daktilonun tıkırtısı ziyaretçilerin hoşuna gidiyor.” — `E_FLAT`: Cümlede mecaz anlamla kullanılmış bir sözcük yok; afiş düz kaldı.
    - ✘ ürün: “Daktilonun gürültülü sesi herkesi kaçırıyor.” — `E_DRIFT`: Ses rahatsız edici gösterildi; tıkırtının hoşa gittiği ileti tersine döndü.
- **Rubrik (otomatik puan yok; öğretmen/ebeveyn onayı):** Unsur: bir sözcük (tatlı) cümlede gerçek anlamı dışında, hoşa giden anlamıyla kullanılmış.; İleti: tıkırtının ziyaretçilerin hoşuna gittiği korunmuş.; Bağlam: afişe uygun, duygu taşıyan örtük bir ifade.
- **Yanlışta:** E_FLAT → L2: Cümlen hâlâ düz; bu bağlam örtük bir ifade istiyordu. Rafta açık olan bir modülü seçip kullan.; E_DRIFT → L2: Örtük ifaden iletiyi kaydırdı; okuyan başka bir şey anlar. Süs eklerken iletinin kendisini koru.; E_LITERAL → L1: Sözü Harfi gibi harfiyen okudun; asıl ileti kayboldu. Sözün resmini değil, anlatmak istediği şeyi yaz.
- **Kazanım:** T.Y.6.16.a, T.Y.6.16.b · yardım: full

### 027 · Azalan yardım · Emeği anlatan iletiye uyan Kese kartını seçip deyimi kalıbıyla kullanma

- **Metin:** D018 — buluş defteri: “Kapaklardan Su Değirmeni”
- **Görev:** Okul gazetesi Kırmızı Takım için şu iletiyi canlı bir dille yazmak istiyor: Kırmızı Takım değirmeni yapmak için çok emek harcadı. Önce iletiye anlamı uyan Kese kartını karaktere ver, sonra gazete cümleni yaz. İpucu yalnız istersen açılır. Yazın yalnız bu cihazda kalır; istersen silebilirsin.
- **Araç:** deyim_kesesi · **Adımlar:** İletiye anlamı uyan Kese kartını karaktere ver. → Gazete cümleni yaz.
- **Devre:** Deyim Kesesi açılır. 'Ter dökmek' kartı yuvaya oturunca gazete sayfasında değirmen başında alnı terlemiş bir takım çizimi belirir ve lamba yanar. 'İpe un sermek' kartı takılırsa çizimde takım işten kaçıp bahaneler sıralar; ileti ters döner. 'Ter akıttı' gibi kalıbı bozulmuş bir söz yuvaya oturmaz, deyim yuvası kıvılcım çıkarır.
- **Çözüm:** Kese kartı: ter dökmek — bir iş için çok emek harcamak. Örnek gazete cümlesi: 'Kırmızı Takım değirmeni yapmak için günlerce ter döktü.' Deyim kalıbıyla kullanıldı; takım ve değirmen korundu.
- **Kanıt:** cümle [4] (0 = başlık; 100+ = ikinci metin) — “çok emek harcadı”
- **Etkileşim (adimli) — cevap anahtarı:**
  - Adım 1 (Unsur) · secim
    - _dünyada:_ `give` → `kese_karti` — Öğrenci Deyim Çarşısı'ndan bir Kese kartını sahnedeki karaktere verir; kart takılınca deyim Harfi Gözlüğü'nde canlanır (kese.json literal), gözlük kapanınca gerçek durum görünür (real). Yanlışta: Kese kartı yanlış resmi canlandırır, karakter itiraz eder.
    - ✔ Kese kartı: ter dökmek — bir iş için çok emek harcamak
    - ✘ Kese kartı: ipe un sermek — istemediği bir işi yapmamak için bahaneler bulmak — `E_MISUSE`: Bu kart işten kaçmayı anlatır; Kırmızı Takım ise işe çok emek verdi.
    - ✘ Kese kartı: havadan sudan konuşmak — önemsiz, gelişigüzel konulardan söz etmek — `E_MISUSE`: Bu kart boş konuşmayı anlatır; iletide konuşma değil emek var.
  - Adım 2 (Örtük İfade) · yazma
    - _dünyada:_ `type` → `meydan_panosu` — Cümle Fuar Meydanı'nın panosuna asılır ya da yazılır; söz panoda canlanır, ziyaretçiler durup bakar ve mahalleye renk dalgası yayılır. Yanlışta: Kalıp Kilidi oturmaz, kelime taşı geri düşer.
    - **Alanlar:** Gazete cümlen:
    - **Örnek cevap:** Kırmızı Takım değirmeni yapmak için günlerce ter döktü.
    - ✘ ter akıt|terler döktü — `E_FORM`: Deyimdeki sözcükler değişti; kalıp korunmadı.
  - ⚡ **Devre:**
    - bağlam: okul gazetesi okurları · haber · amaç: takımın emeğini canlı biçimde anlatmak → **örtük** _(Gazete yazısı emeği okura hissettirebilir; malzeme bilgisi yazının içinde açık verilir.)_
    - çekirdek ileti: “Kırmızı Takım değirmeni yapmak için çok emek harcadı.” · korunacak: Kırmızı Takım | değirmen
    - kullanılan unsur: deyim (deyim: “ter dökmek”, anlam: “bir iş için çok emek harcamak”)
    - ürün (örtük): “Kırmızı Takım değirmeni yapmak için günlerce ter döktü.”
    - başlangıçlar: Kırmızı Takım değirmeni yapmak için … .
    - Devrede: Kart yuvaya oturunca gazete sayfasında değirmen başında emek veren takım çizimi belirir.
    - ✘ unsur deyim (deyim: “ipe un sermek”, anlam: “istemediği bir işi yapmamak için bahaneler bulmak”) seçilir — `E_MISUSE`: Bu deyim işten kaçmak için bahane bulmayı anlatır; takım ise çok emek verdi.
    - ✘ ürün: “Kırmızı Takım değirmeni yapmak için günlerce ter akıttı.” — `E_FORM`: 'Dökmek' yerine 'akıtmak' yazıldı; deyimin kalıbı bozuldu.
- **Rubrik (otomatik puan yok; öğretmen/ebeveyn onayı):** Unsur: anlamı iletiye uyan Kese deyimi (ter dökmek) kalıbı bozulmadan kullanılmış.; İleti: Kırmızı Takım'ın değirmen için çok emek verdiği korunmuş.; Bağlam: gazete okuruna emeği hissettiren örtük bir ifade.
- **Yanlışta:** E_MISUSE → L5: Bu deyimin Kese kartındaki anlamı iletine uymuyor; kartın arkasındaki anlamı oku ve iletine uyan kartı seç.; E_FORM → L5: Deyimin kalıbı bozuldu; deyimdeki sözcükler değiştirilmez, yalnız ekleri cümleye uyar.
- **Kazanım:** T.Y.6.16.a, T.Y.6.16.b · yardım: on_request

### 028 · Hatalı devre · Anlamı iletiye uymayan deyimi seçen devreyi bulup mecazla düzeltme

- **Metin:** D018 — buluş defteri: “Kapaklardan Su Değirmeni”
- **Görev:** Harfi ile Kıvılcım, buluş defterinin son cümlesindeki iletiyi fuar kapanış duyurusunda örtük söylemek için birer devre kurdu. Biri hatalı. Test lambasıyla hatalı devreyi ve nedenini bul, sonra duyuru için kendi örtük cümleni yaz. İpucu yalnız istersen açılır. Yazın yalnız bu cihazda kalır; istersen silebilirsin.
- **Araç:** devre_tezgahi · **Adımlar:** İki devreyi karşılaştır. → Test lambasıyla hatalı devreyi ve nedenini bul. → Duyuru için kendi örtük cümleni yaz.
- **Devre:** İki devre yan yana durur. Kıvılcım'ın devresinde 'burnu havada olmak' kartı takılıdır; duyuru panosunda değirmen standı burnunu havaya dikip öteki standlara tepeden bakan bir karaktere döner, lamba kırmızı yanar. Harfi'nin devresinde mecaz modülü takılıdır: 'kalbi' sözcüğü, fuar haritasının ortasında atan bir ışık olarak belirir. Öğrenci hatalı devreyi ve nedenini seçip kendi cümlesini takınca lamba yeşil yanar.
- **Çözüm:** Hatalı devre Kıvılcım'ın: 'burnu havada olmak' kendini başkalarından üstün görmek demektir, ilgi görmek değil. Örnek duyuru cümlesi: 'Su değirmeni standı bu yıl fuarın kalbi oldu.' ('Kalbi' bir yerin en canlı, en önemli bölümü anlamıyla.) Başka uygun örtük ifadeleri yetişkin kabul eder.
- **Kanıt:** cümle [6] (0 = başlık; 100+ = ikinci metin) — “fuarın en çok ilgi gören yeri oldu”
- **Etkileşim (adimli) — cevap anahtarı:**
  - Adım 1 (Unsur) · secim
    - _dünyada:_ `test` → `test_lambasi` — Öğrenci test lambasını Harfi'nin ya da Kıvılcım'ın devresine tutar; hatalı devrede lamba kırmızı yanıp bozuk yuvayı gösterir, sağlam devrede yeşil yanar. Yanlışta: Harfi harfiyen resmi büyütür ve başını kaşır; Kalıp Kilidi oturmaz, kelime taşı geri düşer.
    - ✔ Kıvılcım'ın devresi hatalı: 'burnu havada olmak' üstünlük taslamaktır, ilgi görmek değil.
    - ✘ Harfi'nin devresi hatalı: bir standın gerçekten atan bir kalbi olmaz. — `E_LITERAL`: 'Kalbi' burada gerçek anlamıyla değil, bir yerin en canlı bölümü anlamıyla kullanıldı.
    - ✘ Kıvılcım'ın devresi hatalı: deyimin kalıbı bozulmuş, sözcüklerin yeri değişmiş. — `E_FORM`: Kıvılcım kalıbı doğru kullandı; sorun kalıpta değil, deyimin anlamında.
    - _Gösterilen — Kıvılcım:_ Unsur: deyim — burnu havada olmak Ürün: Su değirmeni standının burnu havada oldu.
    - _Gösterilen — Harfi:_ Unsur: mecaz — kalbi (gerçek anlamı: vücuda kan pompalayan organ; bu cümlede: bir yerin en canlı, en önemli bölümü) Ürün: Su değirmeni standı bu yıl fuarın kalbi oldu.
  - Adım 2 (Örtük İfade) · yazma
    - _dünyada:_ `type` → `meydan_panosu` — Cümle Fuar Meydanı'nın panosuna asılır ya da yazılır; söz panoda canlanır, ziyaretçiler durup bakar ve mahalleye renk dalgası yayılır. Yanlışta: Kese kartı yanlış resmi canlandırır, karakter itiraz eder.
    - **Alanlar:** Duyuru için kendi cümlen:
    - **Örnek cevap:** Su değirmeni standı bu yıl fuarın kalbi oldu.
    - ✘ burnu havada — `E_MISUSE`: Anlamı iletiye uymayan deyim yine kullanıldı.
  - ⚡ **Devre:**
    - bağlam: fuar ziyaretçileri · duyuru · amaç: değirmen standının gördüğü ilgiyi sıcak bir dille duyurmak → **örtük** _(Kapanış duyurusu fuarı sevgiyle anmalı; standların listesi ayrıca açık yazılır.)_
    - çekirdek ileti: “Su değirmeni standı fuarın en çok ilgi gören yeri oldu.” · korunacak: Su değirmeni standı | fuar
    - kullanılan unsur: mecaz (sözcük: “kalbi”, gerçek anlam: “vücuda kan pompalayan organ”, mecaz anlam: “bir yerin en canlı, en önemli bölümü”)
    - ürün (örtük): “Su değirmeni standı bu yıl fuarın kalbi oldu.”
    - Devrede: Hatalı devre ayrılınca fuar haritasının ortasında değirmen standı atan bir ışık gibi parlar.
    - ✘ unsur deyim (deyim: “burnu havada olmak”, anlam: “kendini başkalarından üstün görmek”) seçilir — `E_MISUSE`: Bu deyim kendini üstün görmeyi anlatır; ileti standın çok ilgi görmesi.
    - ✘ ürün: “Su değirmeni standı fuarın en çok ilgi gören yeri oldu.” — `E_FLAT`: Duyuruya çekirdek ileti aynen yazıldı; mecaz sözcük yok.
- **Rubrik (otomatik puan yok; öğretmen/ebeveyn onayı):** Unsur: iletiye uyan bir unsur (mecaz ya da anlamı uyan Kese deyimi) kullanılmış.; İleti: değirmen standının fuarda en çok ilgiyi gördüğü korunmuş.; Bağlam: kapanış duyurusuna uygun, sıcak bir örtük ifade.
- **Yanlışta:** E_MISUSE → L5: Bu deyimin Kese kartındaki anlamı iletine uymuyor; kartın arkasındaki anlamı oku ve iletine uyan kartı seç.; E_FLAT → L2: Cümlen hâlâ düz; bu bağlam örtük bir ifade istiyordu. Rafta açık olan bir modülü seçip kullan.; E_LITERAL → L1: Sözü Harfi gibi harfiyen okudun; asıl ileti kayboldu. Sözün resmini değil, anlatmak istediği şeyi yaz.; E_FORM → L5: Deyimin kalıbı bozuldu; deyimdeki sözcükler değiştirilmez, yalnız ekleri cümleye uyar.
- **Kazanım:** T.Y.6.16.a, T.Y.6.16.b · yardım: on_request

### 029 · Bağımsız · Birlikte çalışmayı anlatan iletiye uyan deyimi seçip afiş cümlesinde yardımsız kullanma

- **Metin:** D019 — hikâye: “Bahçenin Köşesindeki Böcek Oteli”
- **Görev:** Doğa ve bilim standı, böcek otelini tanıtan bir afiş hazırlıyor. İleti: Altıncı sınıflar böcek otelini birlikte, yardımlaşarak kurdu. İletiye anlamı uyan Kese kartını karaktere ver, sonra afiş cümleni deyimin kalıbını bozmadan yaz. Yazın yalnız bu cihazda kalır; istersen silebilirsin.
- **Araç:** deyim_kesesi · **Adımlar:** İletiye anlamı uyan Kese kartını karaktere ver. → Afiş cümleni yaz.
- **Devre:** Deyim Kesesi açılır; dört kart görünür. Öğrencinin seçtiği kart deyim yuvasına oturunca afişte çocuklar kartın anlattığını yapar: 'el ele vermek' kartında el ele tutuşup tuğla ve kozalak taşıyan bir sınıf belirir ve lamba yanar. 'Yerinde saymak' takılırsa afişteki otel hiç yükselmez; 'kulak asmamak' takılırsa çocuklar birbirini dinlemez. Kalıbı bozulmuş söz yuvaya oturmaz.
- **Çözüm:** Kese kartı: el ele vermek — bir işi birlikte, yardımlaşarak yapmak. Örnek afiş cümlesi: 'Altıncı sınıflar böcek otelini kurmak için el ele verdi.' Deyimin anlamı iletiye uyuyor, kalıbı bozulmadı; altıncı sınıflar ve böcek oteli korundu.
- **Kanıt:** cümle [4] (0 = başlık; 100+ = ikinci metin) — “birlikte, yardımlaşarak kurdu”
- **Etkileşim (adimli) — cevap anahtarı:**
  - Adım 1 (Unsur) · secim
    - _dünyada:_ `give` → `kese_karti` — Öğrenci Deyim Çarşısı'ndan bir Kese kartını sahnedeki karaktere verir; kart takılınca deyim Harfi Gözlüğü'nde canlanır (kese.json literal), gözlük kapanınca gerçek durum görünür (real). Yanlışta: Kese kartı yanlış resmi canlandırır, karakter itiraz eder; ziyaretçiler panoya bakıp geçer, sahne renklenmez.
    - ✔ Kese kartı: el ele vermek — bir işi birlikte, yardımlaşarak yapmak
    - ✘ Kese kartı: kulak asmamak — söyleneni önemsememek, dikkate almamak — `E_MISUSE`: Bu kart söyleneni önemsememeyi anlatır; iletide birlikte çalışma var.
    - ✘ Kese kartı: yerinde saymak — hiç ilerleme gösterememek — `E_MISUSE`: Bu kart ilerleyememeyi anlatır; oysa otel kısa sürede kuruldu.
    - ✘ Modül takma, düz yaz: Altıncı sınıflar böcek otelini birlikte ve yardımlaşarak kurdu. — `E_FLAT`: Modül takılmazsa afiş düz kalır; ileti doğru ama örtük ifade yok.
  - Adım 2 (Örtük İfade) · yazma
    - _dünyada:_ `type` → `meydan_panosu` — Cümle Fuar Meydanı'nın panosuna asılır ya da yazılır; söz panoda canlanır, ziyaretçiler durup bakar ve mahalleye renk dalgası yayılır.
    - **Alanlar:** Afiş cümlen:
    - **Örnek cevap:** Altıncı sınıflar böcek otelini kurmak için el ele verdi.
  - ⚡ **Devre:**
    - bağlam: fuar ziyaretçileri · afiş · amaç: otelin ortak emekle kurulduğunu sıcak bir dille anlatmak → **örtük** _(Afiş duyguyu ve birlikteliği taşımalı; otelin nasıl yapıldığı hikâyede açık anlatılıyor.)_
    - çekirdek ileti: “Altıncı sınıflar böcek otelini birlikte, yardımlaşarak kurdu.” · korunacak: Altıncı sınıflar | böcek otel
    - kullanılan unsur: deyim (deyim: “el ele vermek”, anlam: “bir işi birlikte, yardımlaşarak yapmak”)
    - ürün (örtük): “Altıncı sınıflar böcek otelini kurmak için el ele verdi.”
    - Devrede: Kart oturunca afişte el ele tutuşup otel kuran sınıf belirir; lamba yanar.
    - ✘ unsur deyim (deyim: “yerinde saymak”, anlam: “hiç ilerleme gösterememek”) seçilir — `E_MISUSE`: Bu deyim hiç ilerleyememeyi anlatır; oysa otel kuruldu.
    - ✘ ürün: “Altıncı sınıflar böcek otelini kurmak için ele el verdi.” — `E_FORM`: Sözcüklerin yeri değişti; deyimin kalıbı bozuldu.
- **Rubrik (otomatik puan yok; öğretmen/ebeveyn onayı):** Unsur: anlamı iletiye uyan Kese deyimi kalıbı bozulmadan kullanılmış.; İleti: altıncı sınıfların oteli birlikte kurduğu korunmuş.; Bağlam: afiş için sıcak ve örtük bir ifade.
- **Yanlışta:** E_MISUSE → L5: Bu deyimin Kese kartındaki anlamı iletine uymuyor; kartın arkasındaki anlamı oku ve iletine uyan kartı seç.; E_FORM → L5: Deyimin kalıbı bozuldu; deyimdeki sözcükler değiştirilmez, yalnız ekleri cümleye uyar.; E_FLAT → L2: Cümlen hâlâ düz; bu bağlam örtük bir ifade istiyordu. Rafta açık olan bir modülü seçip kullan.
- **Kazanım:** T.Y.6.16.a, T.Y.6.16.b · yardım: none

### 030 · Transfer · Diyalogdaki bir değerlendirmeyi mecaz bir sözcükle gazete başlığına taşıma

- **Metin:** D020 — diyalog: “Tekerleği Cetvel Olan Robot”
- **Görev:** Okul gazetesi, jürinin tohum robotu için söylediklerini bir haber başlığıyla duyuracak. İleti 4. cümlede: Jüri, tekerleği ölçü aracı olarak kullanma fikrini çok akıllıca buldu. Bu iletiyi bir sözcüğü mecaz anlamıyla kullanarak örtük söyle: önce sözcüğü ve iki anlamını yaz, sonra başlığı yaz. Yazın yalnız bu cihazda kalır; istersen silebilirsin.
- **Araç:** devre_tezgahi · **Adımlar:** Mecaz sözcüğü ve iki anlamını yaz. → Gazete başlığını yaz.
- **Devre:** Gazete sayfası tezgâhta başlıksız durur. Öğrencinin yazdığı sözcük, gerçek anlamı ve bu cümledeki anlamı mecaz modülüne takılınca başlık yerine oturur. 'Parlak' sözcüğü 'çok akıllıca' anlamıyla takılınca başlığın üstünde bir ampul yanar ve lamba yeşildir. Sözcük gerçek anlamıyla okunursa sayfada robotun tekerleği boyayla parlar ve fikir kaybolur; mecaz yuvası boşsa başlık düz kalır.
- **Çözüm:** Örnek: sözcük 'parlak'; gerçek anlamı ışığı çok yansıtan; başlıktaki anlamı çok akıllıca ve başarılı. Başlık: 'Jüri, tekerleği bir ölçü aracına çeviren parlak fikri alkışladı.' Jüri, tekerlek ve fikir korundu. Başka uygun mecaz sözcükleri yetişkin kabul eder.
- **Kanıt:** cümle [4] (0 = başlık; 100+ = ikinci metin) — “Tekerleği ölçü aracı olarak kullanmak çok akıllıca bir fikir”
- **Etkileşim (adimli) — cevap anahtarı:**
  - Adım 1 (Unsur) · yazma
    - _dünyada:_ `type` → `devre_tezgahi` — Parçalar Devre Tezgâhı'nın yuvalarına takılır ya da yazılır; yuvalar dolunca devre kıvılcım çıkarır ve lamba yanar. Yanlışta: Harfi harfiyen resmi büyütür ve başını kaşır.
    - **Alanlar:** Sözcük: | Gerçek anlamı: | Başlıktaki anlamı:
    - **Örnek cevap:** Sözcük: parlak; gerçek anlamı: ışığı çok yansıtan; başlıktaki anlamı: çok akıllıca ve başarılı
    - ✘ boya|cila — `E_LITERAL`: Sözcük gerçek anlamıyla (parlaklık) kullanıldı.
  - Adım 2 (Örtük İfade) · yazma
    - _dünyada:_ `type` → `meydan_panosu` — Cümle Fuar Meydanı'nın panosuna asılır ya da yazılır; söz panoda canlanır, ziyaretçiler durup bakar ve mahalleye renk dalgası yayılır.
    - **Alanlar:** Gazete başlığın:
    - **Örnek cevap:** Jüri, tekerleği bir ölçü aracına çeviren parlak fikri alkışladı.
  - ⚡ **Devre:**
    - bağlam: okul gazetesi okurları · haber · amaç: jürinin beğenisini canlı bir başlıkla duyurmak → **örtük** _(Gazete başlığı okuru çekmeli; robotun aralığı nasıl bulduğu haberin içinde açıkça anlatılır.)_
    - çekirdek ileti: “Jüri, tekerleği ölçü aracı olarak kullanma fikrini çok akıllıca buldu.” · korunacak: Jüri | tekerleği | fikri
    - kullanılan unsur: mecaz (sözcük: “parlak”, gerçek anlam: “ışığı çok yansıtan”, mecaz anlam: “çok akıllıca ve başarılı”)
    - ürün (örtük): “Jüri, tekerleği bir ölçü aracına çeviren parlak fikri alkışladı.”
    - Devrede: Yuvalar dolunca başlık yerine oturur; başlığın üstünde bir ampul yanar.
    - ✘ ürün: “Jüri, tekerleği bir ölçü aracına çeviren akıllıca fikri alkışladı.” — `E_FLAT`: Başlıkta mecaz anlamla kullanılmış bir sözcük yok; ileti düz söylendi.
    - ✘ ürün: “Jüri, tekerleğin parlak boyasını alkışladı.” — `E_LITERAL`: 'Parlak' gerçek anlamıyla boyaya bağlandı; fikir iletisi kayboldu.
- **Rubrik (otomatik puan yok; öğretmen/ebeveyn onayı):** Unsur: bir sözcük başlıkta gerçek anlamı dışında, akıllıca anlamıyla kullanılmış.; İleti: jürinin tekerlek fikrini çok beğendiği korunmuş.; Bağlam: gazete başlığına uygun, okuru çeken örtük bir ifade.
- **Yanlışta:** E_FLAT → L2: Cümlen hâlâ düz; bu bağlam örtük bir ifade istiyordu. Rafta açık olan bir modülü seçip kullan.; E_LITERAL → L1: Sözü Harfi gibi harfiyen okudun; asıl ileti kayboldu. Sözün resmini değil, anlatmak istediği şeyi yaz.
- **Kazanım:** T.Y.6.16.a, T.Y.6.16.b · yardım: none


## 6 · Bağlam Kadranı: Açık mı, Örtük mü?

Tema: 5 Bilim ve Teknoloji · Kodlar: T.Y.6.16

### 031 · Model (Ilgın gösterir) · Yönerge bağlamında açık ifadenin gerektiğine gerekçesiyle karar verme

- **Metin:** D100 — diyalog: “Kolye Dizen Robot İnci”
- **Görev:** Ilgın Hanım, İnci'yi ilk kez çalıştıracak altıncı sınıflar için bir yönerge kartı hazırlıyor; Kıvılcım ise karta süslü bir söz yazmak istiyor. Ilgın Hanım'ın sesli düşünmesini izle. Sonra Bağlam Kadranı'nı sen çevir ve karta girecek cümleyi meydan panosuna as.
- **Araç:** baglam_kadrani · **Adımlar:** Kartı kimin, ne için okuyacağını incele → Bağlam Kadranı'nı çevir ve gerekçe çarkını göbeğine tak → Karta girecek cümleyi meydan panosuna as
- **Devre:** Kadran “örtük”e çevrilirse devre ısınır: karttaki süslü sözü okuyan öğrenci makarayı takmayı atlar, Harfi'nin ekranında İnci boşluğa boncuk dizmeye çalışır. Kadran “açık”ta olunca iki adım (ip makarası, yeşil düğme) doğru sırayla cümlede durduğu için Test Lambası yanar.
- **Çözüm:** Kadran: açık. Yönerge her zaman açık yazılır, çünkü okur adımları harfiyen uygular. Kart: “Önce ip makarasını robotun koluna takın, sonra yeşil düğmeye basın.”
- **Kanıt:** cümle [5, 6] (0 = başlık; 100+ = ikinci metin) — “önce ip makarasını robotun koluna takmalarını”
- **Etkileşim (adimli) — cevap anahtarı:**
  - Adım 1 (Bağlam) · secim
    - _dünyada:_ `turn` → `baglam_kadrani` — Öğrenci Bağlam Kadranı'nı açık / örtük / ikisi konumuna çevirir ve gerekçe çarkını göbeğe takar; kadranın ucu sahnedeki okura dokunur, pano o kipe göre yeniden kurulur. Yanlışta: kadran ısınır, panodaki ziyaretçiler yanlış yöne yürür.
    - ✔ Açık: Kartı okuyan öğrenci adımları harfiyen uygulayacak; sıra ve düğme net yazılmalı.
    - ✘ Örtük: Altıncı sınıflar renkli sözleri daha çok sever, bu yüzden kart da eğlenceli ve süslü olmalı. — `E_CONTEXT`: Yönerge eğlendirmek için değil, adımı doğru yaptırmak için yazılır.
    - ✘ Açık: Kartta yer az olduğu için kısa ve düz yazmak gerekir. — `E_CONTEXT`: Karar doğru ama gerekçe yanlış; kip yer darlığına göre değil, okurun adımları uygulayacak olmasına göre seçilir.
  - Adım 2 (Açık İfade) · secim
    - _dünyada:_ `hang` → `meydan_panosu` — Cümle Fuar Meydanı'nın panosuna asılır ya da yazılır; söz panoda canlanır, ziyaretçiler durup bakar ve mahalleye renk dalgası yayılır. Yanlışta: kadran ısınır, panodaki ziyaretçiler yanlış yöne yürür; öğe ışıklarından biri sönük kalır, resim yarım döner.
    - ✔ Önce ip makarasını robotun koluna takın, sonra yeşil düğmeye basın.
    - ✘ İnci'nin sofrasını kurun, sonra yeşil düğmeyle onu tatlı uykusundan nazikçe uyandırın. — `E_CONTEXT`: Yönergede sofra ve uyku sözü adımı gizler; okur makarayı takması gerektiğini anlamaz.
    - ✘ Yeşil düğmeye basın ve İnci'nin boncukları dizmesini izleyin. — `E_KERNEL`: İp makarasını takma adımı düşmüş; ileti eksik kaldı ve robot boşlukta çalışır.
  - ⚡ **Devre:**
    - bağlam: robotu ilk kez çalıştıracak altıncı sınıf öğrencileri · yönerge · amaç: robotu doğru sırayla çalıştırmayı öğretmek → **açık** _(Yönergede adımlar harfiyen uygulanır; süslü bir söz adımı belirsizleştirir ve makara unutulabilir.)_
    - çekirdek ileti: “Önce ip makarasını robotun koluna takın, sonra yeşil düğmeye basın.” · korunacak: ip makarasını | yeşil düğmeye
    - ürün (açık): “Önce ip makarasını robotun koluna takın, sonra yeşil düğmeye basın.”
    - başlangıçlar: Önce …, sonra … basın.
    - Devrede: Kadran açığa dönünce kart Harfi'nin ekranına düşer; Harfi makarayı takıp düğmeye basar, İnci ilk boncuğu dizer ve lamba yanar.
    - ✘ ürün: “İnci'nin sofrasını kurun, sonra yeşil düğmeyle onu tatlı uykusundan nazikçe uyandırın.” — `E_CONTEXT`: Yönergede kişileştirme ve benzetme adımı gizler; makara unutulur.
  - _Gösterilen:_ Ilgın Hanım: Bu kartı okuyan öğrenci her sözü adım adım uygulayacak. Makarayı unutursa İnci boşlukta çalışır. Demek ki burada kadranı açığa çevirmeliyim; süs, adımı gizler.
- **Yanlışta:** E_CONTEXT → L6: Bu kart bir yönergedir; okuyan öğrenci adımları harfiyen uygulayacak. Kadran açıkta olmalı ve gerekçe okurun ihtiyacına dayanmalı.; E_KERNEL → L1: Kartta makara adımı kayboldu; açık cümle iletinin bütün öğelerini (makara ve düğme) taşımalı.
- **Kazanım:** T.Y.6.16.b · yardım: full

### 032 · Rehberli · Afiş bağlamında örtük ifadeye karar verip Kese deyimiyle titizliği anlatma

- **Metin:** D100 — diyalog: “Kolye Dizen Robot İnci”
- **Görev:** Duru, fuar afişinde İnci'nin boncukları ne kadar titiz dizdiğini anlatmak istiyor. Bağlam Kadranı'nı çevir, Deyim Kesesi'nden iletiye uyan kartı karaktere ver ve afiş cümlesini Kalıp Kilidi'ne oturt. Kese kartlarının arkasında anlamları yazılı.
- **Araç:** deyim_kesesi · **Adımlar:** Bağlam Kadranı'nı çevir → Deyim Kesesi'nden bir kartı karaktere ver → Afiş cümlesini Kalıp Kilidi'ne oturt
- **Devre:** Kadran örtüğe dönünce Deyim Kesesi açılır. Anlamı iletiye uyan kart yuvaya oturunca Harfi'nin ekranında İnci'nin boncuğu dikkatle incelediği resim belirir. “İpe un sermek” takılırsa ekranda işten kaçan bir robot görünür; kalıbı bozuk kart yuvaya hiç oturmaz.
- **Çözüm:** Kadran: örtük (afiş). Kart: kılı kırk yarmak (en küçük ayrıntıya kadar titiz davranmak). Afiş: “İnci, boncukları dizerken kılı kırk yarar.”
- **Kanıt:** cümle [2, 3] (0 = başlık; 100+ = ikinci metin) — “en küçük ayrıntıyı bile atlamadı”
- **Etkileşim (adimli) — cevap anahtarı:**
  - Adım 1 (Bağlam) · secim
    - _dünyada:_ `turn` → `baglam_kadrani` — Öğrenci Bağlam Kadranı'nı açık / örtük / ikisi konumuna çevirir ve gerekçe çarkını göbeğe takar; kadranın ucu sahnedeki okura dokunur, pano o kipe göre yeniden kurulur. Yanlışta: kadran ısınır, panodaki ziyaretçiler yanlış yöne yürür.
    - ✔ Örtük: Afiş ziyaretçinin dikkatini çekmeli; titizliği bir deyimle anlatmak akılda kalır.
    - ✘ Açık: Afişte her şey bir ölçüm sayfasındaki satırlar gibi düz ve sayılarla yazılmalı. — `E_CONTEXT`: Afiş yönerge ya da ölçüm sayfası değildir; ziyaretçinin dikkatini çekmek için örtük söz uygundur.
    - ✘ Örtük: Afişte ne yazdığı önemli değil, yeter ki renkli olsun. — `E_CONTEXT`: Karar doğru ama gerekçe yanlış; örtük sözde de ileti, yani İnci'nin titizliği korunmalıdır.
  - Adım 2 (Unsur) · secim
    - _dünyada:_ `give` → `kese_karti` — Öğrenci Deyim Çarşısı'ndan bir Kese kartını sahnedeki karaktere verir; kart takılınca deyim Harfi Gözlüğü'nde canlanır (kese.json literal), gözlük kapanınca gerçek durum görünür (real). Yanlışta: Kese kartı yanlış resmi canlandırır, karakter itiraz eder.
    - ✔ deyim: kılı kırk yarmak (en küçük ayrıntıya kadar titiz davranmak)
    - ✘ deyim: ipe un sermek (istemediği bir işi yapmamak için bahaneler bulmak) — `E_MISUSE`: Bu deyim işten kaçmak için bahane bulmaktır; İnci işten kaçmıyor.
    - ✘ deyim: bir çırpıda (hiç duraksamadan, çabucak) — `E_MISUSE`: Bu deyim çabukluğu anlatır; Duru'nun iletisi hız değil titizliktir.
  - Adım 3 (Örtük İfade) · secim
    - _dünyada:_ `lock` → `kalip_kilidi` — Söz taşları Kalıp Kilidi'ne dizilir; kalıp ve anlam doğruysa kilit tık diye oturur, söz sahnede canlanır. Yanlışta: Kalıp Kilidi oturmaz, kelime taşı geri düşer; ziyaretçiler panoya bakıp geçer, sahne renklenmez.
    - ✔ İnci, boncukları dizerken kılı kırk yarar.
    - ✘ İnci, boncukları dizerken kılı kırk böler. — `E_FORM`: Deyimin kalıbı bozulmuş; Kesede “kılı kırk yarmak” yazar, “böler” denmez.
    - ✘ İnci, boncukları ipe çok dikkatli ve özenli bir biçimde dizer. — `E_FLAT`: Cümle doğru ama düz kaldı; afiş için örtük ifade istenmişti.
  - ⚡ **Devre:**
    - bağlam: bilim fuarını gezen ziyaretçiler · afiş · amaç: İnci'nin titizliğini akılda kalıcı anlatmak → **örtük** _(Afiş kısa sürede dikkat çekmeli; titizliği bir resimle vermek ziyaretçinin aklında kalır.)_
    - çekirdek ileti: “İnci robotu boncukları çok titiz bir biçimde dizer.” · korunacak: İnci | boncuk
    - kullanılan unsur: deyim (deyim: “kılı kırk yarmak”, anlam: “en küçük ayrıntıya kadar titiz davranmak”)
    - ürün (örtük): “İnci, boncukları dizerken kılı kırk yarar.”
    - başlangıçlar: İnci, boncukları dizerken …
    - Devrede: Kart yuvaya oturunca afişte İnci'nin boncuğu dikkatle incelediği resim belirir; lamba yanar.
    - ✘ bağlam “açık” sanılır — `E_CONTEXT`: Afiş açık bir yönerge değildir; dikkat çekmesi gerekir.
    - ✘ unsur deyim (deyim: “ipe un sermek”, anlam: “istemediği bir işi yapmamak için bahaneler bulmak”) seçilir — `E_MISUSE`: Bahane bulmak titiz çalışmak demek değildir.
    - ✘ ürün: “İnci, boncukları dizerken kılı kırk böler.” — `E_FORM`: “Böler” sözcüğü deyimin kalıbını bozar.
- **Yanlışta:** E_CONTEXT → L6: Afişin okuru fuarı gezen ziyaretçidir; dikkat çekmek için örtük söz uygundur ve ileti yine korunur.; E_MISUSE → L5: Seçtiğin kartın anlamı titizlik değil; Kese kartının arkasındaki anlamı “İnci çok titiz” iletisiyle karşılaştır.; E_FORM → L5: “Kılı kırk yarmak” kalıbında sözcükler değişmez; “böler” deyince deyim bozulur.; E_FLAT → L2: Cümle iletiyi veriyor ama düz; afiş için Kese kartıyla örtük söylemen istenmişti.
- **Kazanım:** T.Y.6.16.a, T.Y.6.16.b · yardım: full

### 033 · Azalan yardım · Örtük bir sözü rapor bağlamında açık ifadeye çevirerek yazma

- **Metin:** D101 — buluş defteri: “Akıllı Sebilin Deneme Günleri”
- **Görev:** Nehir, akıllı sebilin denemesini perşembe günü fuar jürisine bir raporla bildirecek. Defterinde ise sebilin görevliye “göz kırptığını” yazmış. Bağlam Kadranı'nı çevir, sonra rapora girecek cümleyi kendin yaz. İpucu yalnız istersen açılır. Yazın yalnız bu cihazda kalır; istersen silebilirsin.
- **Araç:** baglam_kadrani · **Adımlar:** Bağlam Kadranı'nı çevir ve gerekçe çarkını göbeğine tak → Örtük sözü bul ve iletisini düşün → Rapor cümlesini açık yaz
- **Devre:** Rapor Harfi'nin ekranına düşer: “göz kırptı” sözü kalırsa ekranda göz kırpan bir sebil çizilir ve jüri sebilin gözü olduğunu sanar. Kadran açıkta, kırmızı ışık, görevli ve damacananın değiştirilmesi cümlede olunca ekran gerçek resme döner ve lamba yanar.
- **Çözüm:** Kadran: açık (rapor). Örnek: “Teneffüste damacana boşalınca sebil kırmızı yandı, görevli de bunu görüp damacanayı değiştirdi.” Eşdeğer cümleler kabul edilir; “göz kırptı” kalmamalı.
- **Kanıt:** cümle [3, 4] (0 = başlık; 100+ = ikinci metin) — “kırmızı ışığıyla görevliye göz kırptı”
- **Etkileşim (adimli) — cevap anahtarı:**
  - Adım 1 (Bağlam) · secim
    - _dünyada:_ `turn` → `baglam_kadrani` — Öğrenci Bağlam Kadranı'nı açık / örtük / ikisi konumuna çevirir ve gerekçe çarkını göbeğe takar; kadranın ucu sahnedeki okura dokunur, pano o kipe göre yeniden kurulur. Yanlışta: kadran ısınır, panodaki ziyaretçiler yanlış yöne yürür.
    - ✔ Açık: Rapor jüriye denemede gerçekten ne olduğunu bildirir; göz kırpma jüriyi yanıltır.
    - ✘ Örtük: Jüri de bir okurdur; göz kırpan sevimli sebil onu gülümsetir ve hatırlatır. — `E_CONTEXT`: Rapor her zaman açık yazılır; jüri sebilin ne yaptığını harfiyen öğrenmelidir.
    - ✘ Açık: Jüri üyeleri çocuk olmadığı için açık yazmak gerekir. — `E_CONTEXT`: Karar doğru ama gerekçe yanlış; raporun açık yazılmasının nedeni okurun yaşı değil, bilgiyi doğru bildirmesidir.
  - Adım 2 (Açık İfade) · yazma
    - _dünyada:_ `type` → `meydan_panosu` — Cümle Fuar Meydanı'nın panosuna asılır ya da yazılır; söz panoda canlanır, ziyaretçiler durup bakar ve mahalleye renk dalgası yayılır. Yanlışta: örtük parça kaldığı için Harfi'nin ekranına yine harfiyen resim düşer; öğe ışıklarından biri sönük kalır, resim yarım döner.
    - **Alanlar:** Rapora girecek açık cümlen:
    - **Örnek cevap:** Teneffüste damacana boşalınca sebil kırmızı yandı, görevli de bunu görüp damacanayı değiştirdi.
    - ✘ göz kırp — `E_STILLFIG`: Göz kırpma örtük parçadır; raporda kalmamalı.
    - ✘ ^Sebil çalıştı\.?$ — `E_KERNEL`: Kırmızı ışık ve görevlinin değiştirmesi kaybolmuş.
  - ⚡ **Devre:**
    - bağlam: fuar jürisi · rapor · amaç: sebilin denemede ne yaptığını bildirmek → **açık** _(Rapor jüriye denemede gerçekten olanı bildirir; sebilin göz kırpması jüriyi yanıltır.)_
    - çekirdek ileti: “Damacana boşalınca sebil kırmızı yandı ve görevli damacanayı değiştirdi.” · korunacak: kırmızı | görevli | değiştir
    - örtük kaynak (cümle 3): “Sebilim teneffüs boyunca nöbet tuttu, kırmızı ışığıyla görevliye göz kırptı” = kişileştirme (varlık: “Sebilim”, insana özgü: “göz kırptı”)
    - ürün (açık): “Teneffüste damacana boşalınca sebil kırmızı yandı, görevli de bunu görüp damacanayı değiştirdi.”
    - başlangıçlar: Damacana boşalınca sebil …
    - Devrede: Kırmızı ışık, görevli ve değiştirme cümlede olunca Harfi'nin ekranında görevli damacanayı değiştirir; lamba yanar.
    - ✘ bağlam “örtük” sanılır — `E_CONTEXT`: Rapor jüriye bilgi verir; örtük yazılmaz.
    - ✘ ürün: “Damacana boşalınca sebil görevliye göz kırptı ve görevli damacanayı değiştirdi.” — `E_STILLFIG`: Göz kırpma sözü raporda hâlâ duruyor.
    - ✘ ürün: “Sebilin üstünde küçük bir göz açılıp kapandı.” — `E_LITERAL`: Söz harfiyen okunmuş; kırmızı ışık ve görevli kaybolmuş.
- **Rubrik (otomatik puan yok; öğretmen/ebeveyn onayı):** İleti korunmuş: kırmızı ışık, görevli ve damacananın değiştirilmesi cümlede var.; Açık: “göz kırptı” gibi örtük parça kalmamış.; Bağlam: cümle jüriye denemede olanı doğrudan bildiriyor.
- **Yanlışta:** E_CONTEXT → L6: Raporun okuru jüridir ve denemede olanı doğru öğrenmelidir; kadran bu yüzden açıktır.; E_STILLFIG → L1: “Göz kırptı” sebili insan gibi anlatan örtük bir sözdür; raporda onun yerine sebilin gerçekten ne yaptığını yaz.; E_KERNEL → L1: Raporda kırmızı ışık, görevli ve damacananın değiştirilmesi bilgisi olmalı; “sebil çalıştı” iletiyi eksiltir.; E_LITERAL → L1: Sebilin gözü yok; söz harfiyen okununca kırmızı ışık ve görevli kaybolur.
- **Kazanım:** T.Y.6.16.b · yardım: on_request

### 034 · Hatalı devre · Afiş için kurulan iki devreden bağlama uymayanı bulup düzeltme

- **Metin:** D102 — haber: “Hışır Okul Yolunu Süpürdü”
- **Görev:** Harfi ile Kıvılcım, Hışır'ın standına asılacak afiş için birer devre kurdu; biri hatalı. Test lambasıyla hatalı devreyi ve nedenini bul, sonra kadranı doğru çevir, modülü tezgâha tak ve afiş cümlesini meydan panosuna as. İpucu yalnız istersen açılır.
- **Araç:** baglam_kadrani · **Adımlar:** İki devreyi karşılaştır → Test lambasıyla hatalı devreyi ve nedenini bul → Kadranı doğru çevir, modülü tezgâha tak ve afiş cümlesini meydan panosuna as
- **Devre:** Harfi kadranı açığa çevirdiği için afiş devresi ısınır ve ziyaretçi düz cümleyi görmeden geçer. Kıvılcım'ın devresinde kişileştirme modülünün iki yuvası (Hışır, yapraklarla inatlaşmak) doludur ve Hışır ile yol cümlede durur; lamba yalnız bu devrede yanar.
- **Çözüm:** Hatalı devre Harfi'nin: afiş için kadran açık, ürün düz. Doğrusu: kadran örtük; kişileştirme (Hışır – yapraklarla inatlaşmak); “Hışır, yapraklarla inatlaşıp okul yolunu öğrencilerden önce açtı.”
- **Kanıt:** cümle [3] (0 = başlık; 100+ = ikinci metin) — “giriş yolunun tamamını süpürdü”
- **Etkileşim (adimli) — cevap anahtarı:**
  - Adım 1 · secim
    - _dünyada:_ `test` → `test_lambasi` — Öğrenci test lambasını Harfi'nin ya da Kıvılcım'ın devresine tutar; hatalı devrede lamba kırmızı yanıp bozuk yuvayı gösterir, sağlam devrede yeşil yanar. Yanlışta: modül takılır ama iletiyle uyuşmaz, karakter tuhaf bir tepki verir; canlanan sahne başka bir olayı gösterir.
    - ✘ Kıvılcım'ın devresi hatalı: Hışır bir makine olduğu için ona insana özgü bir davranış verilemez. — `E_DEVICE`: Hışır insan değil; ona insana özgü inatlaşmayı vermek kişileştirmedir ve afişe uyar.
    - ✔ Harfi'nin devresi hatalı: afiş için kadranı açığa çevirmiş, ürünü de düz kalmış.
    - ✘ Kıvılcım'ın devresi hatalı: ileti kaymış, cümlede Hışır'ın yolu açtığı hiç anlaşılmıyor. — `E_DRIFT`: Kıvılcım'ın cümlesinde Hışır da yol da öğrencilerden önce açılması da duruyor; ileti kaymamış.
    - _Gösterilen — Harfi:_ Kadran: açık (her cümle düz olmalı) Modül: yok Afiş: Hışır sabah okul yolunu temizledi.
    - _Gösterilen — Kıvılcım:_ Kadran: örtük (afiş dikkat çekmeli) Modül: kişileştirme — Hışır / yapraklarla inatlaşıp Afiş: Hışır, yapraklarla inatlaşıp okul yolunu öğrencilerden önce açtı.
  - Adım 2 (Bağlam) · secim
    - _dünyada:_ `turn` → `baglam_kadrani` — Öğrenci Bağlam Kadranı'nı açık / örtük / ikisi konumuna çevirir ve gerekçe çarkını göbeğe takar; kadranın ucu sahnedeki okura dokunur, pano o kipe göre yeniden kurulur. Yanlışta: kadran ısınır, panodaki ziyaretçiler yanlış yöne yürür.
    - ✘ Açık: Afişteki her cümle bir rapor gibi düz olmalı. — `E_CONTEXT`: Afiş rapor değildir; dikkat çekmek için örtük söz bu bağlama uyar.
    - ✔ Örtük: Afiş, Hışır'ın sabahki başarısını ziyaretçinin aklında canlı bir resimle bırakmalı.
    - ✘ Örtük: Afişte iletinin doğru olması gerekmez, ziyaretçiyi güldüren güzel bir süs yeter. — `E_CONTEXT`: Karar doğru ama gerekçe yanlış; örtük ifadede de Hışır'ın yolu açtığı iletisi korunmalıdır.
  - Adım 3 (Unsur) · secim
    - _dünyada:_ `mount` → `modul_rafi` — Öğrenci Modül Rafı'ndan bir modül alıp Devre Tezgâhı'na takar; modül iletiye uyarsa sahne o unsurla canlanır. Yanlışta: zaten insan olan karakter Canlı Bahçe'de hiç değişmez; Kese kartı yanlış resmi canlandırır, karakter itiraz eder.
    - ✔ kişileştirme: Hışır – yapraklarla inatlaşmak
    - ✘ kişileştirme: kulüp üyeleri – yapraklarla inatlaşmak — `E_HUMAN`: Kulüp üyeleri insandır; insana insana özgü davranış vermek kişileştirme olmaz.
    - ✘ deyim: burnu havada olmak (kendini başkalarından üstün görmek) — `E_MISUSE`: Bu deyim kendini üstün görmek demektir; Hışır'ın yolu açması iletisine uymaz.
  - Adım 4 (Örtük İfade) · secim
    - _dünyada:_ `hang` → `meydan_panosu` — Cümle Fuar Meydanı'nın panosuna asılır ya da yazılır; söz panoda canlanır, ziyaretçiler durup bakar ve mahalleye renk dalgası yayılır. Yanlışta: ziyaretçiler panoya bakıp geçer, sahne renklenmez; canlanan sahne başka bir olayı gösterir.
    - ✘ Hışır sabah okul yolunu temizledi. — `E_FLAT`: Bu cümle düz; afiş için örtük ifade istenmişti.
    - ✘ Hışır, yapraklarla inatlaşıp bütün sonbaharı okulumuzdan çok uzaklara kovdu. — `E_DRIFT`: Hışır sonbaharı kovmadı, yalnız yolu açtı; ileti kaydı.
    - ✔ Hışır, yapraklarla inatlaşıp okul yolunu öğrencilerden önce açtı.
  - ⚡ **Devre:**
    - bağlam: fuar ziyaretçileri · afiş · amaç: Hışır'ın sabahki başarısını akılda kalıcı anlatmak → **örtük** _(Afiş ziyaretçinin dikkatini çekmeli; robotun yapraklarla uğraşması canlı bir resimle verilince akılda kalır.)_
    - çekirdek ileti: “Hışır okulun giriş yolunu öğrenciler gelmeden açtı.” · korunacak: Hışır | yol
    - kullanılan unsur: kişileştirme (varlık: “Hışır”, insana özgü: “yapraklarla inatlaşıp”)
    - ürün (örtük): “Hışır, yapraklarla inatlaşıp okul yolunu öğrencilerden önce açtı.”
    - başlangıçlar: Hışır, yapraklarla …
    - Devrede: İki yuva dolup kadran örtüğe dönünce afişte Hışır'ın yapraklarla itişen resmi belirir; lamba yanar.
    - ✘ bağlam “açık” sanılır — `E_CONTEXT`: Harfi'nin açık kadranı afişin amacına uymuyor.
    - ✘ ürün: “Hışır sabah okul yolunu temizledi.” — `E_FLAT`: Ürün düz kaldı; örtük parça yok.
    - ✘ ürün: “Hışır, yapraklarla inatlaşıp bütün sonbaharı okuldan kovdu.” — `E_DRIFT`: Yolun açılması iletisi kayboldu.
- **Yanlışta:** E_DEVICE → L2: Robot insan değildir; ona insana özgü bir davranış vermek tam da kişileştirmedir. Kıvılcım'ın modülü bu afişe uyuyor.; E_DRIFT → L2: Örtük cümlede iletinin aynı kalması gerekir; Hışır sonbaharı kovmadı, yolu açtı.; E_CONTEXT → L6: Afiş ziyaretçinin dikkatini çekmek için asılır; kadran örtükte olmalı ama ileti yine korunmalıdır.; E_HUMAN → L3: Kulüp üyeleri insan; kişileştirme insan dışı bir varlığa (Hışır'a) insana özgü davranış verir.; E_MISUSE → L5: “Burnu havada olmak” kendini üstün görmektir; Hışır'ın yolu açması iletisine uymaz.; E_FLAT → L2: Harfi'nin cümlesi doğru ama düz; afişte dikkat çeken örtük bir söz istenir.
- **Kazanım:** T.Y.6.16.a, T.Y.6.16.b · yardım: on_request

### 035 · Bağımsız · Ölçüm bilgisini içeren abartılı bir sözü ölçüm sayfası için açık yazma

- **Metin:** D103 — günlük: “Pencere Önünde Dans Eden Çiçek”
- **Görev:** Emir'in günlüğündeki gözlem fen sınıfının panosundaki ölçüm sayfasına geçecek. Önce Bağlam Kadranı'nı çevir, sonra sayfaya girecek cümleyi kendin yaz. Yazın yalnız bu cihazda kalır; istersen silebilirsin.
- **Araç:** baglam_kadrani · **Adımlar:** Bağlam Kadranı'nı çevir ve gerekçe çarkını göbeğine tak → Ölçüm sayfasına girecek cümleyi yaz
- **Devre:** Kadran örtükte kalırsa devre ısınır: panoyu okuyan öğrenci çiçeğin gerçekten tavana yapıştığını sanır. Abartı (“yerinden fırlayıp tavana yapışacak”) cümlede kalırsa Harfi'nin ekranında tavana yapışmış bir çiçek belirir. Öğleden sonra, sabah ve hız bilgisi açık yazılınca lamba yanar.
- **Çözüm:** Kadran: açık (ölçüm). Örnek: “Güneş öğleden sonra çok güçlüydü ve çiçek çok hızlı sallandı; sabah ise çiçek neredeyse hiç sallanmadı.” Eşdeğer cümleler kabul edilir; abartı kalmamalı.
- **Kanıt:** cümle [2, 4] (0 = başlık; 100+ = ikinci metin) — “yerinden fırlayıp tavana yapışacak sandım”
- **Etkileşim (adimli) — cevap anahtarı:**
  - Adım 1 (Bağlam) · secim
    - _dünyada:_ `turn` → `baglam_kadrani` — Öğrenci Bağlam Kadranı'nı açık / örtük / ikisi konumuna çevirir ve gerekçe çarkını göbeğe takar; kadranın ucu sahnedeki okura dokunur, pano o kipe göre yeniden kurulur. Yanlışta: kadran ısınır, panodaki ziyaretçiler yanlış yöne yürür.
    - ✘ Örtük: Panoyu okuyanlar tavana yapışan çiçeği daha kolay hatırlar, sayfa da renklenir. — `E_CONTEXT`: Ölçüm bilgisi hiçbir zaman örtük yazılmaz; tavana yapışan çiçek okuru yanıltır.
    - ✘ Açık: Günlükteki cümle çok uzun olduğu için kısaltmak gerekir. — `E_CONTEXT`: Karar doğru ama gerekçe yanlış; açık yazmanın nedeni uzunluk değil, ölçümün doğru bildirilmesidir.
    - ✔ Açık: Ölçüm bilgisi panoyu okuyan herkese olduğu gibi, doğrudan verilmeli.
  - Adım 2 (Açık İfade) · yazma
    - _dünyada:_ `type` → `meydan_panosu` — Cümle Fuar Meydanı'nın panosuna asılır ya da yazılır; söz panoda canlanır, ziyaretçiler durup bakar ve mahalleye renk dalgası yayılır. Yanlışta: örtük parça kaldığı için Harfi'nin ekranına yine harfiyen resim düşer; öğe ışıklarından biri sönük kalır, resim yarım döner.
    - **Alanlar:** Ölçüm sayfasına girecek açık cümlen:
    - **Örnek cevap:** Güneş öğleden sonra çok güçlüydü ve çiçek çok hızlı sallandı; sabah ise çiçek neredeyse hiç sallanmadı.
    - ✘ fırlayıp|yapışacak — `E_STILLFIG`: Abartı açık ölçüm cümlesinde kalmış.
    - ✘ bütün gün — `E_KERNEL`: Sabah ile öğleden sonra arasındaki fark kaybolmuş.
  - ⚡ **Devre:**
    - bağlam: fen sınıfının panosunu okuyan öğrenciler · ölçüm kaydı · amaç: güneşin gün içindeki etkisini doğru bildirmek → **açık** _(Ölçüm sayfası olanı doğrudan bildirir; tavana yapışan çiçek okuru yanıltır.)_
    - çekirdek ileti: “Çiçek öğleden sonra çok hızlı sallandı, sabah ise neredeyse hiç sallanmadı.” · korunacak: öğleden sonra | sabah | hızlı
    - örtük kaynak (cümle 2): “yerinden fırlayıp tavana yapışacak sandım” = abartma (abartı: “yerinden fırlayıp tavana yapışacak”, gerçekte: “çiçek çok hızlı sallandı”)
    - ürün (açık): “Güneş öğleden sonra çok güçlüydü ve çiçek çok hızlı sallandı; sabah ise çiçek neredeyse hiç sallanmadı.”
    - Devrede: Üç öğe cümlede olunca panoda sabah ve öğleden sonra yan yana çizilir; lamba yanar.
    - ✘ bağlam “örtük” sanılır — `E_CONTEXT`: Ölçüm sayfası örtük yazılmaz.
    - ✘ ürün: “Çiçek öğleden sonra yerinden fırlayıp tavana yapışacak kadar hızlı sallandı, sabah ise durdu.” — `E_STILLFIG`: Abartı açık cümlede kalmış.
    - ✘ ürün: “Çiçek bütün gün çok hızlı sallandı.” — `E_KERNEL`: Sabah ile öğleden sonra farkı kaybolmuş.
- **Rubrik (otomatik puan yok; öğretmen/ebeveyn onayı):** İleti korunmuş: öğleden sonra hızlı sallanma ve sabah neredeyse hiç sallanmama cümlede var.; Açık: “yerinden fırlayıp tavana yapışacak” abartısı kalmamış.; Bağlam: cümle panodaki ölçüm sayfasına uygun, olanı doğrudan bildiriyor.
- **Yanlışta:** E_CONTEXT → L6: Ölçüm bilgisi her zaman açık yazılır; gerekçe de bu olmalı, cümlenin uzunluğu değil.; E_STILLFIG → L1: Abartı ölçüm sayfasında kalırsa okur çiçeğin gerçekten fırladığını sanır; olanı doğrudan yaz.; E_KERNEL → L1: Ölçümün asıl bilgisi sabah ile öğleden sonra arasındaki farktır; bu fark cümlede kalmalı.
- **Kazanım:** T.Y.6.16.b · yardım: none

### 036 · Transfer · Duyurudaki bir iletiyi davetiye bağlamında Kese deyimiyle örtük yazma

- **Metin:** D104 — duyuru: “Gözcü ile Gökyüzü Gecesi”
- **Görev:** Gözlem kulübü ailelere bir davetiye gönderecek: kulüp, perşembe akşamki gözlem gecesinde aileleri büyük bir istekle bekliyor. Bağlamı belirle, kullanacağın unsuru yaz ve davetiye cümlesini kendin kur. Yazın yalnız bu cihazda kalır; istersen silebilirsin.
- **Araç:** baglam_kadrani · **Adımlar:** Bağlam Kadranı'nı çevir ve gerekçe çarkını göbeğine tak → Kullanacağın unsuru yaz → Davetiye cümlesini yaz
- **Devre:** Kadran örtüğe dönünce Kese açılır. “Dört gözle beklemek” kartı yuvaya oturunca davetiyede kapıda gülümseyen kulüp üyeleri belirir. “Göz atmak” takılırsa Harfi'nin ekranında ailelerin gökyüzüne bir an bakıp gittiği resim çıkar; “üç gözle” yazılırsa kart yuvaya oturmaz.
- **Çözüm:** Kadran: örtük (davetiye). Unsur: deyim — dört gözle beklemek. Örnek: “Gözcü ve kulübümüz, perşembe akşamki gözlem gecesinde sizi dört gözle bekliyor.” Perşembe akşamı ve gözlem gecesi korunmalı.
- **Kanıt:** cümle [5] (0 = başlık; 100+ = ikinci metin) — “aileleri ne kadar büyük bir istekle beklediği”
- **Etkileşim (adimli) — cevap anahtarı:**
  - Adım 1 (Bağlam) · secim
    - _dünyada:_ `turn` → `baglam_kadrani` — Öğrenci Bağlam Kadranı'nı açık / örtük / ikisi konumuna çevirir ve gerekçe çarkını göbeğe takar; kadranın ucu sahnedeki okura dokunur, pano o kipe göre yeniden kurulur. Yanlışta: kadran ısınır, panodaki ziyaretçiler yanlış yöne yürür.
    - ✘ Açık: Davetiye bir yönerge gibi yalnız gün ve yer bildirmeli. — `E_CONTEXT`: Davetiye yönerge değildir; ailelere duyulan isteği anlatmak için örtük söz uygundur.
    - ✔ Örtük: Davetiye ailelere kulübün sevincini ve isteğini sıcak bir sözle duyurmalı.
    - ✘ Örtük: Davetiyede gün ve yer yazmaya hiç gerek yok, ailelerin aklında kalan güzel bir söz yeter. — `E_CONTEXT`: Karar doğru ama gerekçe yanlış; örtük sözde de perşembe akşamı ve gözlem gecesi korunmalıdır.
  - Adım 2 (Unsur) · yazma
    - _dünyada:_ `type` → `devre_tezgahi` — Parçalar Devre Tezgâhı'nın yuvalarına takılır ya da yazılır; yuvalar dolunca devre kıvılcım çıkarır ve lamba yanar. Yanlışta: Kese kartı yanlış resmi canlandırır, karakter itiraz eder.
    - **Alanlar:** Kullanacağın unsur ve parçaları:
    - **Örnek cevap:** deyim: dört gözle beklemek (bir şeyi büyük bir istekle beklemek)
    - ✘ göz atmak — `E_MISUSE`: Göz atmak kısaca bakmaktır; istekle beklemek değildir.
  - Adım 3 (Örtük İfade) · yazma
    - _dünyada:_ `type` → `meydan_panosu` — Cümle Fuar Meydanı'nın panosuna asılır ya da yazılır; söz panoda canlanır, ziyaretçiler durup bakar ve mahalleye renk dalgası yayılır. Yanlışta: ziyaretçiler panoya bakıp geçer, sahne renklenmez; Kalıp Kilidi oturmaz, kelime taşı geri düşer.
    - **Alanlar:** Davetiye cümlen:
    - **Örnek cevap:** Gözcü ve kulübümüz, perşembe akşamki gözlem gecesinde sizi dört gözle bekliyor.
    - ✘ büyük bir istekle — `E_FLAT`: İleti düz yazılmış; örtük söz yok.
    - ✘ üç gözle|iki gözle — `E_FORM`: Deyimin kalıbı burada bozulmuş.
  - ⚡ **Devre:**
    - bağlam: kulüp üyelerinin aileleri · davetiye · amaç: aileleri gözlem gecesine sıcak bir sözle çağırmak → **örtük** _(Davetiye ailelere kulübün isteğini ve sevincini duyurur; örtük söz daveti sıcak kılar.)_
    - çekirdek ileti: “Kulüp, perşembe akşamki gözlem gecesinde aileleri büyük bir istekle bekliyor.” · korunacak: perşembe akşam | gözlem gecesi
    - kullanılan unsur: deyim (deyim: “dört gözle beklemek”, anlam: “bir şeyi büyük bir istekle beklemek”)
    - ürün (örtük): “Gözcü ve kulübümüz, perşembe akşamki gözlem gecesinde sizi dört gözle bekliyor.”
    - Devrede: Kart yuvaya oturunca davetiyede kapıda bekleyen gülümseyen kulüp üyeleri belirir; lamba yanar.
    - ✘ bağlam “açık” sanılır — `E_CONTEXT`: Davetiye yönerge değildir, sıcak bir söz ister.
    - ✘ unsur deyim (deyim: “göz atmak”, anlam: “bir şeye kısaca, hızlıca bakmak”) seçilir — `E_MISUSE`: Kısaca bakmak, istekle beklemek demek değildir.
    - ✘ ürün: “Sizi perşembe akşamki gözlem gecesinde üç gözle bekliyoruz.” — `E_FORM`: “Üç gözle” kalıbı bozar.
- **Rubrik (otomatik puan yok; öğretmen/ebeveyn onayı):** Unsur: Kesedeki “dört gözle beklemek” kalıbı bozulmadan, doğru anlamıyla kullanılmış.; İleti korunmuş: perşembe akşamı ve gözlem gecesi cümlede var.; Bağlam: cümle ailelere gönderilen bir davetiyeye uygun, sıcak bir çağrı.
- **Yanlışta:** E_CONTEXT → L6: Davetiye ailelere kulübün isteğini duyurur; kadran örtükte olmalı, gün ve yer de yine korunmalı.; E_MISUSE → L5: “Göz atmak” kısaca bakmaktır; davetiyedeki ileti ise büyük bir istekle beklemektir.; E_FLAT → L2: Davetiyeye ileti düz yazıldı; kulübün isteğini Kese kartıyla örtük söyle.; E_FORM → L5: Deyim “dört gözle beklemek” kalıbıyla kullanılır; sayı değişince deyim bozulur.
- **Kazanım:** T.Y.6.16.a, T.Y.6.16.b · yardım: none


## 7 · VAKA 1 — Robot Fuarı Afişleri

Tema: 5 Bilim ve Teknoloji · Kodlar: T.Y.6.16

### 037 · Vaka · Düz bir afiş cümlesini benzetmeyle örtük ifadeye çevirme

- **Metin:** D105 — afiş taslağı: “Kağıtçık'ın Katlama Gösterisi”
- **Görev:** Kağıtçık'ın gösterisi için asılacak afişe Harfi yalnız “Kağıtçık hızlı katlar.” yazmış. Bağlamı belirle, kullanacağın unsuru yaz ve afiş cümlesini kendin kur. Yazın yalnız bu cihazda kalır; istersen silebilirsin.
- **Araç:** devre_tezgahi · **Adımlar:** Bağlamı belirle → Unsuru ve parçalarını yaz → Afiş cümlesini yaz
- **Devre:** Benzetme modülü tezgâha konur. Benzeyen yuvası boş kalırsa devre kıvılcım çıkarmaz; Harfi'nin düz cümlesi takılırsa afiş soluk kalır ve ziyaretçi durmadan geçer. Benzetilen, benzeyen ve ortak yön dolunca afişte Kağıtçık'ın ellerinden kâğıt kuşlar uçuşur.
- **Çözüm:** Kadran: örtük (afiş). Unsur: benzetme (Kağıtçık – bir sihirbazın elleri – hızlı ve ustaca iş görmesi – gibi). Örnek: “Kağıtçık, kâğıtları bir sihirbazın elleri gibi hızla ve özenle katlıyor.” Eşdeğer benzetmeler kabul edilir.
- **Kanıt:** cümle [2, 3] (0 = başlık; 100+ = ikinci metin) — “ince ince ve çok hızlı katlıyor”
- **Etkileşim (adimli) — cevap anahtarı:**
  - Adım 1 (Bağlam) · secim
    - _dünyada:_ `turn` → `baglam_kadrani` — Öğrenci Bağlam Kadranı'nı açık / örtük / ikisi konumuna çevirir ve gerekçe çarkını göbeğe takar; kadranın ucu sahnedeki okura dokunur, pano o kipe göre yeniden kurulur. Yanlışta: kadran ısınır, panodaki ziyaretçiler yanlış yöne yürür.
    - ✔ Örtük: Afiş, Kağıtçık'ın hızını ve ustalığını gezenlerin aklında bir resimle bırakmalı.
    - ✘ Açık: Harfi'nin cümlesi doğru olduğu için afişte hiçbir sözcüğü değişmeden aynen kalmalı. — `E_CONTEXT`: Cümle doğru ama afiş için düz kalıyor; afişte dikkat çeken örtük söz uygundur.
    - ✘ Örtük: Afişte kâğıt sözcüğü geçmese de olur. — `E_CONTEXT`: Karar doğru ama gerekçe yanlış; örtük sözde de Kağıtçık'ın kâğıdı katlaması iletisi korunmalıdır.
  - Adım 2 (Unsur) · yazma
    - _dünyada:_ `type` → `devre_tezgahi` — Parçalar Devre Tezgâhı'nın yuvalarına takılır ya da yazılır; yuvalar dolunca devre kıvılcım çıkarır ve lamba yanar. Yanlışta: tezgâhta boş yuva kalır, devre kıvılcım çıkarmaz.
    - **Alanlar:** Kullanacağın unsur ve parçaları:
    - **Örnek cevap:** benzetme: Kağıtçık (benzetilen) – bir sihirbazın elleri (benzeyen) – hızlı ve ustaca iş görmesi (ortak yön) – gibi
    - ✘ ^benzetme$ — `E_PARTS`: Yalnız unsurun adı yazılmış; yuvalar boş.
  - Adım 3 (Örtük İfade) · yazma
    - _dünyada:_ `type` → `meydan_panosu` — Cümle Fuar Meydanı'nın panosuna asılır ya da yazılır; söz panoda canlanır, ziyaretçiler durup bakar ve mahalleye renk dalgası yayılır. Yanlışta: ziyaretçiler panoya bakıp geçer, sahne renklenmez.
    - **Alanlar:** Afiş cümlen:
    - **Örnek cevap:** Kağıtçık, kâğıtları bir sihirbazın elleri gibi hızla ve özenle katlıyor.
    - ✘ ^Kağıtçık hızlı katlar\.?$ — `E_FLAT`: Harfi'nin düz cümlesi aynen kalmış.
  - ⚡ **Devre:**
    - bağlam: fuarı gezen öğrenciler ve aileler · afiş · amaç: Kağıtçık'ın hızlı ve usta katlamasını akılda kalıcı anlatmak → **örtük** _(Afiş gezenlerin dikkatini çekmeli; düz cümle gözden kaçar, benzetme resim gibi kalır.)_
    - çekirdek ileti: “Kağıtçık kâğıtları çok hızlı ve özenle katlıyor.” · korunacak: Kağıtçık | kâğıt
    - kullanılan unsur: benzetme (benzetilen: “Kağıtçık”, benzeyen: “bir sihirbazın elleri”, ortak yön: “hızlı ve ustaca iş görmesi”, edat: “gibi”)
    - ürün (örtük): “Kağıtçık, kâğıtları bir sihirbazın elleri gibi hızla ve özenle katlıyor.”
    - Devrede: Üç yuva dolunca afişte Kağıtçık'ın ellerinden kâğıt kuşlar uçuşur; lamba yanar.
    - ✘ bağlam “açık” sanılır — `E_CONTEXT`: Afiş için açık kadran dikkat çekmez.
    - ✘ benzetme parçası benzeyen unutulur — `E_PARTS`: Benzeyen yuvası boşsa benzetme kurulmaz.
    - ✘ ürün: “Kağıtçık kâğıtları hızlı katlar.” — `E_FLAT`: Ürün düz; örtük parça yok.
- **Rubrik (otomatik puan yok; öğretmen/ebeveyn onayı):** Unsur: benzetmenin benzetilen, benzeyen ve ortak yön parçaları cümlede var.; İleti korunmuş: Kağıtçık'ın kâğıtları hızlı ve özenle katlaması cümlede.; Bağlam: cümle bir fuar afişine uygun, dikkat çekiyor.
- **Yanlışta:** E_CONTEXT → L6: Afiş gezenlerin dikkatini çekmeli; kadran örtükte olmalı ve Kağıtçık'ın kâğıdı katlaması korunmalı.; E_PARTS → L2: Benzetme üç yuvayla kurulur: benzetilen (Kağıtçık), benzeyen ve ortak yön; boş yuva bırakma.; E_FLAT → L2: Harfi'nin cümlesi doğru ama afiş için düz; bir benzetmeyle örtük söyle.
- **Kazanım:** T.Y.6.16.a, T.Y.6.16.b · yardım: none

### 038 · Vaka · Ekip sözündeki benzetmeyi bırakıp güvenlik notunu açık yazma

- **Metin:** D106 — diyalog: “Dans Pistinin Kenarında”
- **Görev:** Tango'nun pistinin yanına bir güvenlik notu asılacak. Önce bağlamı belirle, sonra ekibin sözündeki örtük ifadeyi bırakıp notu açık yaz. Yazın yalnız bu cihazda kalır; istersen silebilirsin.
- **Araç:** baglam_kadrani · **Adımlar:** Bağlamı belirle → Güvenlik notunu açık yaz
- **Devre:** Güvenlik notu Harfi'nin ekranına düşer. “Fırıldak” sözü kalırsa ekranda pistte dönen bir oyuncak belirir; Kıvılcım'ın “fırtına” sözü takılırsa devre ısınır, çünkü okur nerede durması gerektiğini öğrenemez. Kolların açıldığı ve sarı şeridin dışında durulacağı açık yazılınca lamba yanar.
- **Çözüm:** Kadran: açık (güvenlik notu). Örnek: “Tango dönerken kolları iki yana açılır; çarpmaması için sarı şeridin dışında durun.” Fırıldak ya da fırtına sözü kalmamalı.
- **Kanıt:** cümle [1, 2, 3] (0 = başlık; 100+ = ikinci metin) — “bir fırıldak gibi dönüyor”
- **Etkileşim (adimli) — cevap anahtarı:**
  - Adım 1 (Bağlam) · secim
    - _dünyada:_ `turn` → `baglam_kadrani` — Öğrenci Bağlam Kadranı'nı açık / örtük / ikisi konumuna çevirir ve gerekçe çarkını göbeğe takar; kadranın ucu sahnedeki okura dokunur, pano o kipe göre yeniden kurulur. Yanlışta: kadran ısınır, panodaki ziyaretçiler yanlış yöne yürür.
    - ✘ Örtük: “Tango fırtınası” sözü ziyaretçiyi daha çok etkiler ve pistten uzak tutar. — `E_CONTEXT`: Güvenlik notu her zaman açık yazılır; fırtına sözü nerede durulacağını söylemez.
    - ✔ Açık: Güvenlik notu, pistin yanındakilere nerede durmaları gerektiğini doğrudan söylemeli.
    - ✘ Açık: Not küçük bir kâğıda yazılacağı için süse yer yok. — `E_CONTEXT`: Karar doğru ama gerekçe yanlış; güvenlik notu kâğıt küçük olduğu için değil, uyarıyı doğru vermek için açık yazılır.
  - Adım 2 (Açık İfade) · yazma
    - _dünyada:_ `type` → `meydan_panosu` — Cümle Fuar Meydanı'nın panosuna asılır ya da yazılır; söz panoda canlanır, ziyaretçiler durup bakar ve mahalleye renk dalgası yayılır. Yanlışta: örtük parça kaldığı için Harfi'nin ekranına yine harfiyen resim düşer; kadran ısınır, panodaki ziyaretçiler yanlış yöne yürür.
    - **Alanlar:** Güvenlik notun:
    - **Örnek cevap:** Tango dönerken kolları iki yana açılır; çarpmaması için sarı şeridin dışında durun.
    - ✘ fırıldak — `E_STILLFIG`: Benzetme açık notta hâlâ kalmış.
    - ✘ fırtına|savurur — `E_CONTEXT`: Güvenlik notu örtük yazılmış.
  - ⚡ **Devre:**
    - bağlam: dans pistinin yanından geçen ziyaretçiler · güvenlik notu · amaç: ziyaretçilerin nerede durması gerektiğini bildirmek → **açık** _(Güvenlik notu uyarıyı doğrudan vermeli; örtük söz okuru nerede duracağı konusunda yanıltır.)_
    - çekirdek ileti: “Tango dönerken kolları iki yana açılır, sarı şeridin dışında durun.” · korunacak: Tango | kolları | şeridin dışında
    - örtük kaynak (cümle 1): “robotumuz Tango pistte bir fırıldak gibi dönüyor” = benzetme (benzetilen: “robotumuz Tango”, benzeyen: “bir fırıldak”, ortak yön: “hızlı hızlı dönmesi”, edat: “gibi”)
    - ürün (açık): “Tango dönerken kolları iki yana açılır; çarpmaması için sarı şeridin dışında durun.”
    - Devrede: Kollar ve sarı şerit cümlede olunca notun yanında şeridin dışında duran ziyaretçiler belirir; lamba yanar.
    - ✘ bağlam “örtük” sanılır — `E_CONTEXT`: Güvenlik notu örtük yazılmaz.
    - ✘ ürün: “Tango bir fırıldak gibi döner, kollarına dikkat edip sarı şeridin dışında durun.” — `E_STILLFIG`: Benzetme açık notta kalmış.
    - ✘ ürün: “Tango dönerken pistin çevresinde dikkatli olun.” — `E_KERNEL`: Kolların açıldığı ve sarı şerit kaybolmuş.
- **Rubrik (otomatik puan yok; öğretmen/ebeveyn onayı):** İleti korunmuş: Tango'nun kollarının açıldığı ve sarı şeridin dışında durulacağı yazılmış.; Açık: fırıldak benzetmesi ya da fırtına sözü kalmamış.; Bağlam: not pistin yanındakilere uyarıyı doğrudan veriyor.
- **Yanlışta:** E_CONTEXT → L6: Güvenlik notu her zaman açık yazılır; Kıvılcım'ın fırtına sözü kimseye nerede duracağını söylemez.; E_STILLFIG → L1: Fırıldak benzetmesi notta kalırsa okur uyarıyı değil resmi görür; robotun gerçekten ne yaptığını yaz.; E_KERNEL → L1: Notta kolların açıldığı ve sarı şeridin dışında durulacağı bilgisi olmalı; biri düşerse uyarı eksik kalır.
- **Kazanım:** T.Y.6.16.b · yardım: none

### 039 · Vaka · Afişteki deyimin iletisini Harfi için açık yazma

- **Metin:** D107 — afiş taslağı: “Çizgi Takipçileri Yarışı”
- **Görev:** Harfi yarış afişini okuyunca ekranında kulağını tutan bir el belirdi. Afişin ilk cümlesinin iletisini Harfi'ye açıkça yaz. Yazın yalnız bu cihazda kalır; istersen silebilirsin.
- **Araç:** harfi_ekrani · **Adımlar:** Afişteki örtük sözü bul → İletiyi Harfi'ye açık yaz
- **Devre:** Afişin ilk cümlesi Harfi'nin ekranına düşer: deyim harfiyen okununca kulağını tutan bir el belirir. Deyim cümlede kalırsa el yine görünür. Yarış ve “çok az kaldı” bilgisi açık yazılınca ekranda başlama çizgisinde bekleyen robotlar ve bir saat belirir; lamba yanar.
- **Çözüm:** Örnek: “Siyah çizgiyi izleyen robotların yarışının başlamasına çok az kaldı.” Kese kartı: eli kulağında olmak = olmasına çok az kalmış olmak. Deyim tekrar edilmemeli.
- **Kanıt:** cümle [1] (0 = başlık; 100+ = ikinci metin) — “Yarışının Eli Kulağında”
- **Etkileşim (yazma) — cevap anahtarı:**
  - _dünyada:_ `type` → `harfi_ekrani` — Harfi'nin göğsündeki ekrana söz balonu gönderilir ya da cümle yazılır; ileti açık ve tamsa harfiyen resim 0,6 sn'de gerçek sahneye çözülür, öğe ışıkları (kim/ne/nasıl) yanar, test lambası yeşil yanar. Yanlışta: örtük parça kaldığı için Harfi'nin ekranına yine harfiyen resim düşer; Harfi harfiyen resmi büyütür ve başını kaşır.
  - **Alanlar:** Harfi'ye yazacağın açık cümle:
  - **Örnek cevap:** Siyah çizgiyi izleyen robotların yarışının başlamasına çok az kaldı.
  - ✘ eli kulağında — `E_STILLFIG`: Deyim açık cümlede kalmış.
  - ✘ kulağını tutan — `E_LITERAL`: Deyim burada harfiyen okunmuş.
  - ⚡ **Devre:**
    - bağlam: Harfi · konuşma balonu · amaç: Harfi'ye afişin ilk cümlesinin ne demek olduğunu anlatmak → **açık** _(Harfi her sözü harfiyen anlar; deyimi duyunca el ve kulak görür, iletiyi kaçırır.)_
    - çekirdek ileti: “Çizgi izleyen robotların yarışının başlamasına çok az kaldı.” · korunacak: yarış | çok az kaldı
    - örtük kaynak (cümle 1): “Yarışının Eli Kulağında” = deyim (deyim: “eli kulağında olmak”, anlam: “olmasına çok az kalmış olmak”)
    - ürün (açık): “Siyah çizgiyi izleyen robotların yarışının başlamasına çok az kaldı.”
    - Devrede: Yarış ve zaman bilgisi cümlede olunca Harfi'nin ekranında başlama çizgisindeki robotlar ve bir saat belirir.
    - ✘ ürün: “Yarışın eli kulağında, yani yarış yakında.” — `E_STILLFIG`: Deyim açıklamada hâlâ duruyor.
    - ✘ ürün: “Afişte kulağını tutan bir el var.” — `E_LITERAL`: Deyim harfiyen okunmuş, ileti kaçmış.
- **Rubrik (otomatik puan yok; öğretmen/ebeveyn onayı):** İleti korunmuş: yarışın başlamasına çok az kaldığı söylenmiş.; Açık: “eli kulağında” deyimi ya da el/kulak resmi cümlede yok.; Bağlam: cümle her şeyi harfiyen anlayan Harfi'ye uygun.
- **Yanlışta:** E_STILLFIG → L1: Harfi deyimi yine harfiyen okur; açıklarken deyimin yerine iletinin kendisini (çok az kaldı) yaz.; E_LITERAL → L1: Afişte gerçekten bir el yok; Kese kartına bak: deyim bir şeyin olmasına çok az kaldığını söyler.
- **Kazanım:** T.Y.6.16.b · yardım: none

### 040 · Vaka · Küçüklük ile büyük işi karşıtlıkla afişe yazma

- **Metin:** D108 — fuar kartı: “Bulucu Kayıp Kitabın İzinde”
- **Görev:** Bulucu'nun afişinde robotun küçüklüğü ile yaptığı büyük iş bir arada anlatılacak. Bağlamı belirle, Modül Rafı'ndan uygun unsuru al, tezgâha tak ve afiş cümlesini kendin yaz. Yazın yalnız bu cihazda kalır; istersen silebilirsin.
- **Araç:** modul_rafi · **Adımlar:** Bağlamı belirle → Modül Rafı'ndan unsuru al, tezgâha tak → Afiş cümlesini yaz
- **Devre:** Karşıtlık modülünün iki kutbu dolunca afişte minicik bir robot dev raflar arasında belirir. Kutuplardan birine “ama” konursa yuva kıvılcım çıkarmaz; karşıt olmayan iki sözcük takılırsa resim belirmez. Harfi'nin düz cümlesi takılırsa afiş soluk kalır.
- **Çözüm:** Kadran: örtük (afiş). Unsur: karşıtlık (küçücük – koca kütüphane). Örnek: “Küçücük Bulucu, koca kütüphanede kaybolan her kitabı buluyor.” Eşdeğer karşıtlıklar kabul edilir.
- **Kanıt:** cümle [1, 2] (0 = başlık; 100+ = ikinci metin) — “kütüphanenin bütün raflarını tek tek dolaşabiliyor”
- **Etkileşim (adimli) — cevap anahtarı:**
  - Adım 1 (Bağlam) · secim
    - _dünyada:_ `turn` → `baglam_kadrani` — Öğrenci Bağlam Kadranı'nı açık / örtük / ikisi konumuna çevirir ve gerekçe çarkını göbeğe takar; kadranın ucu sahnedeki okura dokunur, pano o kipe göre yeniden kurulur. Yanlışta: kadran ısınır, panodaki ziyaretçiler yanlış yöne yürür.
    - ✘ Açık: Afiş bir kütüphane raporu gibi yazılmalı. — `E_CONTEXT`: Afiş rapor değildir; gezenlerin dikkatini çekmek için örtük söz uygundur.
    - ✘ Örtük: Afişte Bulucu'nun kitap bulduğunu söylemeye gerek yok, küçük ve sevimli olduğunu söylemek yeter. — `E_CONTEXT`: Karar doğru ama gerekçe yanlış; örtük sözde de Bulucu'nun kaybolan kitabı bulması korunmalıdır.
    - ✔ Örtük: Afiş, küçük robotun büyük işini gezenlere çarpıcı bir sözle göstermeli.
  - Adım 2 (Unsur) · secim
    - _dünyada:_ `mount` → `modul_rafi` — Öğrenci Modül Rafı'ndan bir modül alıp Devre Tezgâhı'na takar; modül iletiye uyarsa sahne o unsurla canlanır. Yanlışta: sokağın iki ucu aynı renkte kalır; Kese kartı yanlış resmi canlandırır, karakter itiraz eder; ölçüm panosu titreşir, kırmızı uyarı yanar.
    - ✘ karşıtlık: küçük – hızlı — `E_OPPOSE`: Küçük ile hızlı karşıt kavramlar değildir; karşıtlık için iki karşıt kutup gerekir.
    - ✔ karşıtlık: küçücük Bulucu – koca kütüphane
    - ✘ deyim: burnu havada olmak (kendini başkalarından üstün görmek) — `E_MISUSE`: Bu deyim kendini üstün görmek demektir; Bulucu'nun küçüklüğünü ve büyük işini anlatmaz.
    - ✘ abartma: Bulucu bir saniyede bin kitabı yerine koyar — `E_FACTBEND`: Robotun hızı bir ölçümdür; sayı ve süre abartılarak bükülmez.
  - Adım 3 (Örtük İfade) · yazma
    - _dünyada:_ `type` → `meydan_panosu` — Cümle Fuar Meydanı'nın panosuna asılır ya da yazılır; söz panoda canlanır, ziyaretçiler durup bakar ve mahalleye renk dalgası yayılır. Yanlışta: ziyaretçiler panoya bakıp geçer, sahne renklenmez.
    - **Alanlar:** Afiş cümlen:
    - **Örnek cevap:** Küçücük Bulucu, koca kütüphanede kaybolan her kitabı buluyor.
    - ✘ küçük bir robottur — `E_FLAT`: Cümle örtük olmadan düz kalmış.
  - ⚡ **Devre:**
    - bağlam: fuarı gezen öğrenciler · afiş · amaç: Bulucu'nun küçüklüğünü ve büyük işini birlikte anlatmak → **örtük** _(Afiş gezenlerin dikkatini çekmeli; küçük ile büyüğün yan yana durması akılda kalır.)_
    - çekirdek ileti: “Bulucu küçük bir robot ama kütüphanenin tamamını gezip kaybolan kitapları bulur.” · korunacak: Bulucu | kaybolan
    - kullanılan unsur: karşıtlık (kutup 1: “Küçücük”, kutup 2: “koca kütüphane”)
    - ürün (örtük): “Küçücük Bulucu, koca kütüphanede kaybolan her kitabı buluyor.”
    - Devrede: İki kutup dolunca afişte minicik Bulucu dev rafların arasında bir kitabı yerine taşır; lamba yanar.
    - ✘ bağlam “açık” sanılır — `E_CONTEXT`: Afiş için açık kadran dikkat çekmez.
    - ✘ karşıtlık parçası kutup 2 “ama” yapılır — `E_OPPOSE`: Ama bir bağlantı sözüdür, kutup olamaz.
    - ✘ ürün: “Bulucu küçük bir robottur ve kaybolan kitapları bulur.” — `E_FLAT`: Ürün düz; karşıtlık yok.
- **Rubrik (otomatik puan yok; öğretmen/ebeveyn onayı):** Unsur: karşıtlığın iki karşıt kutbu (küçük ve büyük) cümlede var.; İleti korunmuş: Bulucu'nun kaybolan kitabı bulduğu söylenmiş.; Bağlam: cümle fuar afişine uygun, dikkat çekiyor.
- **Yanlışta:** E_CONTEXT → L6: Afiş dikkat çekmeli; kadran örtükte olmalı ve Bulucu'nun kitap bulduğu iletisi korunmalı.; E_OPPOSE → L4: Karşıtlık iki karşıt kavramla kurulur: küçücük ile koca gibi. Küçük ile hızlı karşıt değildir; “ama” da kutup olamaz.; E_MISUSE → L5: “Burnu havada olmak” kendini üstün görmektir; Bulucu'nun küçüklüğü ve büyük işi bu anlamla anlatılmaz.; E_FACTBEND → L4: Robotun ne kadar hızlı çalıştığı bir ölçümdür; sayı uydurularak abartılmaz.; E_FLAT → L2: Cümle iletiyi veriyor ama düz; afiş için karşıtlıkla örtük söyle.
- **Kazanım:** T.Y.6.16.a, T.Y.6.16.b · yardım: none

### 041 · Vaka · Şaşkınlık ve hayranlık iletisini Kese deyimiyle afişe yazma

- **Metin:** D109 — haber: “Satranç Standında Şaşkın Yüzler”
- **Görev:** Fil'in standına asılacak afiş, izleyenlerin hamleler karşısında ne kadar şaşırıp hayran kaldığını anlatmalı. Bağlamı belirle, Deyim Kesesi'nden kullanacağın deyimi yaz ve afiş cümlesini kur. Yazın yalnız bu cihazda kalır; istersen silebilirsin.
- **Araç:** deyim_kesesi · **Adımlar:** Bağlamı belirle → Kese kartını yaz → Afiş cümlesini yaz
- **Devre:** Kese açılır. “Ağzı açık kalmak” kartı yuvaya oturunca afişte satranç tahtasına hayranlıkla bakan yüzler belirir. “Ağzından kaçırmak” takılırsa Harfi'nin ekranında sır söyleyen birinin resmi çıkar; “ağzı açık duruyor” yazılırsa kart kalıba uymadığı için yuvaya oturmaz.
- **Çözüm:** Kadran: örtük (afiş). Unsur: deyim — ağzı açık kalmak. Örnek: “Fil'in hamlelerini izleyenlerin ağzı açık kalıyor.”
- **Kanıt:** cümle [3] (0 = başlık; 100+ = ikinci metin) — “şaşkınlıkla bakakaldı”
- **Etkileşim (adimli) — cevap anahtarı:**
  - Adım 1 (Bağlam) · secim
    - _dünyada:_ `turn` → `baglam_kadrani` — Öğrenci Bağlam Kadranı'nı açık / örtük / ikisi konumuna çevirir ve gerekçe çarkını göbeğe takar; kadranın ucu sahnedeki okura dokunur, pano o kipe göre yeniden kurulur. Yanlışta: kadran ısınır, panodaki ziyaretçiler yanlış yöne yürür.
    - ✘ Açık: Afiş, yarışma sonuçlarını sırasıyla bildiren bir rapor gibi yazılmalı. — `E_CONTEXT`: Afiş rapor değildir; izleyenlerin hayranlığını canlı anlatmak için örtük söz uygundur.
    - ✔ Örtük: Afiş, izleyenlerin şaşkınlığını ve hayranlığını canlı bir sözle anlatmalı.
    - ✘ Örtük: Afişte Fil'in adı geçmese de olur, deyim yeter. — `E_CONTEXT`: Karar doğru ama gerekçe yanlış; örtük sözde de Fil'in hamleleri ve izleyenler korunmalıdır.
  - Adım 2 (Unsur) · yazma
    - _dünyada:_ `type` → `devre_tezgahi` — Parçalar Devre Tezgâhı'nın yuvalarına takılır ya da yazılır; yuvalar dolunca devre kıvılcım çıkarır ve lamba yanar. Yanlışta: Kese kartı yanlış resmi canlandırır, karakter itiraz eder.
    - **Alanlar:** Kese kartın:
    - **Örnek cevap:** deyim: ağzı açık kalmak (çok şaşırıp hayran kalmak)
    - ✘ ağzından kaçır — `E_MISUSE`: Bu deyim sır söylemektir, şaşırmak değil.
  - Adım 3 (Örtük İfade) · yazma
    - _dünyada:_ `type` → `meydan_panosu` — Cümle Fuar Meydanı'nın panosuna asılır ya da yazılır; söz panoda canlanır, ziyaretçiler durup bakar ve mahalleye renk dalgası yayılır. Yanlışta: Kalıp Kilidi oturmaz, kelime taşı geri düşer.
    - **Alanlar:** Afiş cümlen:
    - **Örnek cevap:** Fil'in hamlelerini izleyenlerin ağzı açık kalıyor.
    - ✘ ağzı açık duruyor|ağzı açılıyor — `E_FORM`: Deyimin kalıbı burada bozulmuş.
  - ⚡ **Devre:**
    - bağlam: fuarı gezen ziyaretçiler · afiş · amaç: izleyenlerin Fil'in hamlelerine hayranlığını anlatmak → **örtük** _(Afiş standın önünden geçenleri durdurmalı; hayranlığı canlı bir sözle vermek merak uyandırır.)_
    - çekirdek ileti: “Fil'in hamlelerini izleyenler çok şaşırıp hayran kalıyor.” · korunacak: Fil'in hamle | izleyen
    - kullanılan unsur: deyim (deyim: “ağzı açık kalmak”, anlam: “çok şaşırıp hayran kalmak”)
    - ürün (örtük): “Fil'in hamlelerini izleyenlerin ağzı açık kalıyor.”
    - Devrede: Kart yuvaya oturunca afişte satranç tahtasına hayranlıkla bakan yüzler belirir; lamba yanar.
    - ✘ bağlam “açık” sanılır — `E_CONTEXT`: Afiş için açık kadran hayranlığı canlandırmaz.
    - ✘ unsur deyim (deyim: “ağzından kaçırmak”, anlam: “söylememesi gereken bir şeyi istemeden söylemek”) seçilir — `E_MISUSE`: Sır söylemek, şaşırıp hayran kalmak değildir.
    - ✘ ürün: “Fil'in hamlelerini izleyenlerin ağzı açık duruyor.” — `E_FORM`: “Duruyor” sözcüğü deyimin kalıbını bozar.
- **Rubrik (otomatik puan yok; öğretmen/ebeveyn onayı):** Unsur: Kesedeki “ağzı açık kalmak” kalıbı bozulmadan, doğru anlamıyla kullanılmış.; İleti korunmuş: Fil'in hamleleri ve izleyenlerin hayranlığı cümlede.; Bağlam: cümle stant afişine uygun, merak uyandırıyor.
- **Yanlışta:** E_CONTEXT → L6: Afiş izleyenlerin hayranlığını canlı anlatmalı; kadran örtükte olmalı ve Fil'in hamleleri korunmalı.; E_MISUSE → L5: “Ağzından kaçırmak” söylenmemesi gereken bir şeyi söylemektir; ileti ise şaşırıp hayran kalmaktır.; E_FORM → L5: Deyim “ağzı açık kalmak” kalıbıyla kullanılır; “duruyor” deyince kalıp bozulur.
- **Kazanım:** T.Y.6.16.a, T.Y.6.16.b · yardım: none


## 8 · Buluş Defteri: Paragrafta Açık ve Örtük

Tema: 5 Bilim ve Teknoloji · Kodlar: T.Y.6.16

### 042 · Model (Ilgın gösterir) · Buluş defteri paragrafında açık kalacak bilgiyi ve örtük söylenecek yeri ayırma

- **Metin:** D110 — buluş defteri: “Defne'nin Kendiliğinden Dolan Kirpi Suluğu”
- **Görev:** Defne'nin defter sayfası fuarda ziyaretçilere gösterilecek. Ilgın Hanım sayfaya girecek kısa paragrafı sesli düşünerek kuruyor. Sen Bağlam Kadranı'nı çevir; sonra modülü tezgâha tak ve paragraf sayfasını Buluş Defteri'ne tak.
- **Araç:** devre_tezgahi · **Adımlar:** Ilgın Hanım'ın sesli düşünmesini izle → Bağlam Kadranı'nı çevir → Modülü raftan al, tezgâha tak → Paragraf sayfasını Buluş Defteri'ne tak
- **Devre:** Kadran üç konumludur. “Hem açık hem örtük”e dönünce Buluş Defteri iki yuvalı açılır: üstte açık kalması gereken çalışma adımı, altta örtük söz. Suluğun nasıl dolduğu örtüğe gömülürse defter sayfası bulanıklaşır ve Harfi'nin ekranında sihirli bir çeşme belirir; ikisi yerinde olunca lamba yanar.
- **Çözüm:** Kadran: hem açık hem örtük. Açık: “Suluğun kabı boşalınca hazneden yeni su iner.” Örtük (kişileştirme): “Kirpiler de her akşam suluğun önünde sabırla sırasını bekliyor.”
- **Kanıt:** cümle [2, 4] (0 = başlık; 100+ = ikinci metin) — “hazneden kaba yeni su iniyor”
- **Etkileşim (adimli) — cevap anahtarı:**
  - Adım 1 (Bağlam) · secim
    - _dünyada:_ `turn` → `baglam_kadrani` — Öğrenci Bağlam Kadranı'nı açık / örtük / ikisi konumuna çevirir ve gerekçe çarkını göbeğe takar; kadranın ucu sahnedeki okura dokunur, pano o kipe göre yeniden kurulur. Yanlışta: kadran ısınır, panodaki ziyaretçiler yanlış yöne yürür.
    - ✘ Örtük: Defter sayfası bir afiş gibi baştan sona süslenmeli. — `E_CONTEXT`: Ziyaretçi suluğun nasıl çalıştığını öğrenemez; çalışma adımı açık kalmalı.
    - ✘ Açık: Ziyaretçi yalnız suluğun nasıl çalıştığını merak eder, kirpilerin ve akşamların hiçbir önemi yoktur. — `E_CONTEXT`: Defter sayfası ziyaretçiye de gösterilecek; kirpilerin hâli örtük söylenince sayfa canlanır.
    - ✔ Hem açık hem örtük: Suluğun çalışma adımı açık kalmalı, kirpilerin hâli örtük söylenebilir.
  - Adım 2 (Unsur) · secim
    - _dünyada:_ `plug` → `devre_tezgahi` — Parçalar Devre Tezgâhı'nın yuvalarına takılır ya da yazılır; yuvalar dolunca devre kıvılcım çıkarır ve lamba yanar. Yanlışta: zaten insan olan karakter Canlı Bahçe'de hiç değişmez; Kese kartı yanlış resmi canlandırır, karakter itiraz eder.
    - ✔ kişileştirme: kirpiler – sırasını beklemek
    - ✘ kişileştirme: Defne – sırasını sabırla beklemek — `E_HUMAN`: Defne bir insandır; ona insana özgü davranış vermek kişileştirme olmaz.
    - ✘ deyim: kulak asmamak (söyleneni önemsememek, dikkate almamak) — `E_MISUSE`: Bu deyim söyleneni önemsememektir; kirpilerin suluğa gelmesi iletisine uymaz.
  - Adım 3 (Paragraf) · secim
    - _dünyada:_ `pin` → `bulus_defteri` — Paragraf Buluş Evi'ndeki Buluş Defteri'ne sayfa olarak takılır ya da yazılır; açık kalması gereken satırlar net görünür, örtük satır küçük bir canlanma çizer. Yanlışta: Buluş Defteri'nde ölçüm satırı sise gömülür; ziyaretçiler panoya bakıp geçer, sahne renklenmez.
    - ✘ Suluk, susamış kirpilere her akşam sihirli bir çeşme açar. Kirpiler de önünde sabırla sırasını bekliyor. — `E_OVERLOAD`: Hazneden su inmesi bilgisi sihirli çeşmenın içine gömülmüş; ziyaretçi suluğun nasıl çalıştığını öğrenemez.
    - ✔ Suluğun kabı boşalınca hazneden yeni su iner. Kirpiler de her akşam suluğun önünde sabırla sırasını bekliyor.
    - ✘ Suluğun kabı boşalınca hazneden yeni su iner. Her akşam suluğa pek çok kirpi gelir ve kaptaki suyu içer. — `E_FLAT`: İki cümle de düz kaldı; sayfayı canlandıracak örtük söz yok.
  - ⚡ **Devre:**
    - bağlam: fuarda buluş defterini okuyan ziyaretçiler · buluş defteri · amaç: suluğun nasıl çalıştığını anlatıp sayfayı canlandırmak → **hem açık hem örtük** _(Çalışma adımı açık kalmalı ki ziyaretçi buluşu anlasın; kirpilerin hâli örtük söylenince sayfa canlanır.)_
    - çekirdek ileti: “Suluk boşalınca haznesinden yeni su bırakır ve kirpiler her akşam suluğa gelir.” · korunacak: hazne | su
    - kullanılan unsur: kişileştirme (varlık: “Kirpiler”, insana özgü: “sırasını bekliyor”)
    - ürün (karma (paragraf)): “Suluğun kabı boşalınca hazneden yeni su iner. Kirpiler de her akşam suluğun önünde sabırla sırasını bekliyor.”
    - açık kalacak parçalar: Suluğun kabı boşalınca hazneden yeni su iner.
    - başlangıçlar: Suluğun kabı boşalınca … Kirpiler de …
    - Devrede: Üst yuvada açık adım, alt yuvada kişileştirme durunca sayfada hazneden inen su ve sıraya girmiş kirpiler belirir; lamba yanar.
    - ✘ ürün: “Suluk, susamış kirpilere her akşam sihirli bir çeşme açar. Kirpiler de önünde sabırla sırasını bekliyor.” — `E_OVERLOAD`: Hazneden su inmesi bilgisi örtük sözün içinde kaybolmuş.
  - _Gösterilen:_ Ilgın Hanım: Ziyaretçi suluğun nasıl çalıştığını öğrenmeli; bu adım açık kalır. Ama akşam gelen kirpiler sayfayı canlandırabilir; onları kişileştirerek anlatırım. Demek ki kadran “hem açık hem örtük”.
- **Yanlışta:** E_CONTEXT → L6: Bu sayfada hem öğrenilecek bir adım hem canlandırılacak bir an var; kadran “hem açık hem örtük” olmalı.; E_HUMAN → L3: Defne insandır; kişileştirme kirpiler gibi insan dışı bir varlığa insana özgü davranış verir.; E_MISUSE → L5: “Kulak asmamak” söyleneni önemsememektir; kirpilerin suluğa gelmesiyle ilgisi yok.; E_OVERLOAD → L8: Suluğun nasıl dolduğu açık kalmalıydı; sihirli çeşme sözü bu bilgiyi yuttu.; E_FLAT → L2: Paragraf doğru ama tamamen düz; ikinci yerde örtük bir söz istenmişti.
- **Kazanım:** T.Y.6.16.a, T.Y.6.16.b · yardım: full

### 043 · Rehberli · Çatının işini açık, Defne'nin sevincini Kese deyimiyle örtük yazan paragraf kurma

- **Metin:** D110 — buluş defteri: “Defne'nin Kendiliğinden Dolan Kirpi Suluğu”
- **Görev:** Defne aynı sayfaya suluğun çatısını da eklemek istiyor: çatı yaprakları nasıl uzak tutuyor ve Defne bunu görünce ne hissetti? Kadranı çevir, Kese kartını karaktere ver ve paragrafı başlangıçtan yararlanarak yaz. Yazın yalnız bu cihazda kalır; istersen silebilirsin.
- **Araç:** bulus_defteri · **Adımlar:** Bağlam Kadranı'nı çevir → Kese kartını karaktere ver → Paragrafı yaz
- **Devre:** Kadran “hem açık hem örtük”e dönünce Buluş Defteri açılır. Çatının yaprakları yana kaydırdığı açık yuvada durmazsa ziyaretçi suyun neden temiz kaldığını anlamaz. Kese kartı “ağzı kulaklarına varmak” yuvaya oturunca sayfada gülümseyen Defne belirir; anlamı uymayan kart takılırsa Harfi'nin ekranında kaygılı bir yüz çıkar.
- **Çözüm:** Kadran: hem açık hem örtük. Açık: “Suluğun eğik çatısı düşen yaprakları yana kaydırır, böylece su temiz kalır.” Örtük: “Rüzgârlı akşam suyu tertemiz gören Defne'nin ağzı kulaklarına vardı.”
- **Kanıt:** cümle [3, 5] (0 = başlık; 100+ = ikinci metin) — “düşen yapraklar yana kayıyor, su temiz kalıyor”
- **Etkileşim (adimli) — cevap anahtarı:**
  - Adım 1 (Bağlam) · secim
    - _dünyada:_ `turn` → `baglam_kadrani` — Öğrenci Bağlam Kadranı'nı açık / örtük / ikisi konumuna çevirir ve gerekçe çarkını göbeğe takar; kadranın ucu sahnedeki okura dokunur, pano o kipe göre yeniden kurulur. Yanlışta: kadran ısınır, panodaki ziyaretçiler yanlış yöne yürür.
    - ✔ Hem açık hem örtük: Çatının işi açık anlatılmalı, Defne'nin sevinci bir deyimle verilebilir.
    - ✘ Açık: Defter sayfasında duygu yazılmaz, yalnız bilgi olur. — `E_CONTEXT`: Bu sayfa ziyaretçiye gösterilecek; Defne'nin sevinci örtük söylenince sayfa canlanır.
    - ✘ Örtük: Çatının yaprakları nasıl uzak tuttuğu da bir benzetmeyle anlatılmalı ki sayfa baştan sona renkli olsun. — `E_CONTEXT`: Çatının işi buluşun çalışma bilgisidir; açık kalmazsa ziyaretçi buluşu anlamaz.
  - Adım 2 (Unsur) · secim
    - _dünyada:_ `give` → `kese_karti` — Öğrenci Deyim Çarşısı'ndan bir Kese kartını sahnedeki karaktere verir; kart takılınca deyim Harfi Gözlüğü'nde canlanır (kese.json literal), gözlük kapanınca gerçek durum görünür (real). Yanlışta: Kese kartı yanlış resmi canlandırır, karakter itiraz eder.
    - ✘ deyim: diken üstünde olmak (kaygıyla bekleyip rahat edememek) — `E_MISUSE`: Bu deyim kaygılanmaktır; Defne kaygılı değil, sevinçliydi.
    - ✔ deyim: ağzı kulaklarına varmak (çok sevinip geniş geniş gülümsemek)
    - ✘ deyim: sabrı taşmak (artık dayanamaz duruma gelmek) — `E_MISUSE`: Bu deyim dayanamaz olmaktır; temiz suyu gören Defne'nin sevinciyle uyuşmaz.
  - Adım 3 (Paragraf) · yazma
    - _dünyada:_ `write` → `bulus_defteri` — Paragraf Buluş Evi'ndeki Buluş Defteri'ne sayfa olarak takılır ya da yazılır; açık kalması gereken satırlar net görünür, örtük satır küçük bir canlanma çizer. Yanlışta: Kalıp Kilidi oturmaz, kelime taşı geri düşer; Buluş Defteri'nde ölçüm satırı sise gömülür.
    - **Alanlar:** Açık cümlen (çatı): | Örtük cümlen (Defne'nin sevinci):
    - **Örnek cevap:** Suluğun eğik çatısı düşen yaprakları yana kaydırır, böylece su temiz kalır. Rüzgârlı akşam suyu tertemiz gören Defne'nin ağzı kulaklarına vardı.
    - ✘ ağzı kulağına — `E_FORM`: Deyim Kesedeki kalıbından farklı yazılmış.
    - ✘ çatısı .*(şemsiye|kalkan) — `E_OVERLOAD`: Çatının işi örtük söze gömülmüş.
  - ⚡ **Devre:**
    - bağlam: fuarda buluş defterini okuyan ziyaretçiler · buluş defteri · amaç: çatının işini anlatıp Defne'nin sevincini göstermek → **hem açık hem örtük** _(Çatının yaprakları yana kaydırdığı açık kalmalı; Defne'nin sevinci bir deyimle sayfayı canlandırır.)_
    - çekirdek ileti: “Suluğun eğik çatısı düşen yaprakları yana kaydırır, su temiz kalır ve Defne buna çok sevinip gülümser.” · korunacak: çatı | temiz | Defne
    - kullanılan unsur: deyim (deyim: “ağzı kulaklarına varmak”, anlam: “çok sevinip geniş geniş gülümsemek”)
    - ürün (karma (paragraf)): “Suluğun eğik çatısı düşen yaprakları yana kaydırır, böylece su temiz kalır. Rüzgârlı akşam suyu tertemiz gören Defne'nin ağzı kulaklarına vardı.”
    - açık kalacak parçalar: Suluğun eğik çatısı düşen yaprakları yana kaydırır, böylece su temiz kalır.
    - başlangıçlar: Suluğun eğik çatısı …, böylece … Rüzgârlı akşam … Defne'nin …
    - Devrede: Açık yuvada çatı, Kese yuvasında deyim durunca sayfada yana kayan yapraklar ve gülümseyen Defne belirir; lamba yanar.
    - ✘ bağlam “örtük” sanılır — `E_CONTEXT`: Çatının işi de örtüğe kayarsa bilgi kaybolur.
    - ✘ unsur deyim (deyim: “diken üstünde olmak”, anlam: “kaygıyla bekleyip rahat edememek”) seçilir — `E_MISUSE`: Kaygılanmak, çok sevinmek demek değildir.
    - ✘ ürün: “Suluğun çatısı yapraklara kalkan olur. Rüzgârlı akşam Defne'nin ağzı kulaklarına vardı.” — `E_OVERLOAD`: Yaprakların yana kayması ve suyun temiz kalması kayboldu.
- **Rubrik (otomatik puan yok; öğretmen/ebeveyn onayı):** Açık: çatının yaprakları yana kaydırdığı ve suyun temiz kaldığı açık bir cümlede.; Örtük: Defne'nin sevinci Kesedeki deyimle, kalıbı bozulmadan verilmiş.; İleti korunmuş: çatı, temiz su ve Defne paragrafta var.; Bağlam: paragraf fuarda okunacak bir buluş defteri sayfasına uygun.
- **Yanlışta:** E_CONTEXT → L6: Bu sayfada hem çatının işi (açık) hem Defne'nin sevinci (örtük) var; kadran ikisini birden istiyor.; E_MISUSE → L5: Defne temiz suyu görünce çok sevindi; kartın anlamı sevinçli bir gülümseme olmalı.; E_FORM → L5: Deyim “ağzı kulaklarına varmak” kalıbıyla kullanılır; “kulağına” deyince kalıp bozulur.; E_OVERLOAD → L8: Çatının yaprakları yana kaydırdığı ve suyun temiz kaldığı açık kalmalıydı; kalkan sözü bu bilgiyi yuttu.
- **Kazanım:** T.Y.6.16.a, T.Y.6.16.b · yardım: full

### 044 · Azalan yardım · Pencere açma zamanını açık, kutunun uyarısını konuşturmayla veren paragraf yazma

- **Metin:** D111 — buluş defteri: “Esinti'nin Sarı Işığı”
- **Görev:** Esinti'yi sınıf arkadaşlarına bir tanıtım yazısıyla anlatacaksın: ışık sarıya dönünce ne zaman ve ne kadar süre pencere açılacağı açık kalmalı, kutunun uyarısı ise örtük bir sözle verilmeli. Kadranı çevir, modülü raftan al, tezgâha tak ve paragrafı yaz. İpucu yalnız istersen açılır. Yazın yalnız bu cihazda kalır; istersen silebilirsin.
- **Araç:** bulus_defteri · **Adımlar:** Bağlam Kadranı'nı çevir → Modülü raftan al, tezgâha tak → Paragrafı yaz
- **Devre:** Konuşturma modülünde iki yuva vardır: varlık ve tırnak içindeki söz. Söz yuvası boş kalırsa Esinti yalnız ışık yakar, konuşmaz. Pencerenin ne zaman ve kaç dakika açılacağı açık yuvada durmazsa Harfi'nin ekranında pencereler kendiliğinden açılır; ikisi yerinde olunca lamba yanar.
- **Çözüm:** Kadran: hem açık hem örtük. Açık: “Kutunun ışığı sarıya dönünce pencereyi beş dakika açın.” Örtük (konuşturma): “O anda Esinti bize “Haydi, sınıfa taze hava gelsin!” diye sesleniyor.” Eşdeğer konuşturmalar kabul edilir.
- **Kanıt:** cümle [3, 4] (0 = başlık; 100+ = ikinci metin) — “pencereyi beş dakika açtık”
- **Etkileşim (adimli) — cevap anahtarı:**
  - Adım 1 (Bağlam) · secim
    - _dünyada:_ `turn` → `baglam_kadrani` — Öğrenci Bağlam Kadranı'nı açık / örtük / ikisi konumuna çevirir ve gerekçe çarkını göbeğe takar; kadranın ucu sahnedeki okura dokunur, pano o kipe göre yeniden kurulur. Yanlışta: kadran ısınır, panodaki ziyaretçiler yanlış yöne yürür.
    - ✘ Örtük: Tanıtım yazısının tamamı kutunun ağzından, onun sözleriyle yazılmalı. — `E_CONTEXT`: Pencerenin ne zaman ve ne kadar açılacağı da örtüğe kaçar; arkadaşlar ne yapacağını bilemez.
    - ✔ Hem açık hem örtük: Pencereyi açma zamanı ve süresi açık, kutunun uyarısı örtük yazılmalı.
    - ✘ Açık: Sınıf arkadaşları kutuyu her gün gördüğü ve zaten iyi tanıdığı için hiçbir süse gerek yok. — `E_CONTEXT`: Tanıtım yazısı kutuyu sevdirmeli; uyarının örtük söylenmesi yazıyı akılda kalıcı yapar.
  - Adım 2 (Unsur) · secim
    - _dünyada:_ `mount` → `modul_rafi` — Öğrenci Modül Rafı'ndan bir modül alıp Devre Tezgâhı'na takar; modül iletiye uyarsa sahne o unsurla canlanır. Yanlışta: nesne davranır ama konuşma balonu boş kalır; ölçüm panosu titreşir, kırmızı uyarı yanar.
    - ✘ konuşturma: Esinti – sarıya dönen ışık (söz yok) — `E_SPEAK`: Konuşturmada varlığa söz verilir; ışığın renk değiştirmesi bir söz değildir.
    - ✘ abartma: Esinti sınıfın havasını yüzde yüz temizler — `E_FACTBEND`: Havanın temizliği bir ölçümdür; yüzdeyle abartılarak bükülmez.
    - ✔ konuşturma: Esinti – “Haydi, sınıfa taze hava gelsin!”
  - Adım 3 (Paragraf) · yazma
    - _dünyada:_ `write` → `bulus_defteri` — Paragraf Buluş Evi'ndeki Buluş Defteri'ne sayfa olarak takılır ya da yazılır; açık kalması gereken satırlar net görünür, örtük satır küçük bir canlanma çizer. Yanlışta: Buluş Defteri'nde ölçüm satırı sise gömülür; ölçüm panosu titreşir, kırmızı uyarı yanar.
    - **Alanlar:** Açık cümlen (ne zaman, ne kadar): | Örtük cümlen (kutunun uyarısı):
    - **Örnek cevap:** Kutunun ışığı sarıya dönünce pencereyi beş dakika açın. O anda Esinti bize “Haydi, sınıfa taze hava gelsin!” diye sesleniyor.
    - ✘ kendiliğinden açılır — `E_OVERLOAD`: Pencere açma bilgisi örtüğe gömülmüş.
    - ✘ yüzde|tertemiz yapar — `E_FACTBEND`: Havanın temizliği abartılarak bükülmüş.
  - ⚡ **Devre:**
    - bağlam: sınıf arkadaşları · tanıtım yazısı · amaç: kutunun ne yaptığını ve ne zaman pencere açılacağını anlatmak → **hem açık hem örtük** _(Pencereyi ne zaman ve ne kadar açacağımız açık yazılmalı; kutunun sevimli sözü yazıyı akılda kalıcı yapar.)_
    - çekirdek ileti: “Kutunun ışığı sarıya dönünce pencereyi beş dakika açmak gerekir.” · korunacak: sarı | pencere | beş dakika
    - kullanılan unsur: konuşturma (varlık: “Esinti”, söz: “Haydi, sınıfa taze hava gelsin!”)
    - ürün (karma (paragraf)): “Kutunun ışığı sarıya dönünce pencereyi beş dakika açın. O anda Esinti bize “Haydi, sınıfa taze hava gelsin!” diye sesleniyor.”
    - açık kalacak parçalar: Kutunun ışığı sarıya dönünce pencereyi beş dakika açın.
    - başlangıçlar: Kutunun ışığı sarıya dönünce … O anda Esinti “…” diye sesleniyor.
    - Devrede: Açık yuvada süre, konuşturma yuvasında söz durunca sayfada konuşan küçük bir kutu ve açık bir pencere belirir; lamba yanar.
    - ✘ bağlam “örtük” sanılır — `E_CONTEXT`: Süre bilgisi de örtüğe kaçar ve kaybolur.
    - ✘ konuşturma parçası söz unutulur — `E_SPEAK`: Söz yuvası boşsa Esinti konuşmaz.
    - ✘ ürün: “Esinti “Haydi, sınıfa taze hava gelsin!” diye seslenince pencereler kendiliğinden açılır.” — `E_OVERLOAD`: Sarı ışık ve beş dakika bilgisi kaybolmuş.
- **Rubrik (otomatik puan yok; öğretmen/ebeveyn onayı):** Açık: ışık sarıya dönünce pencerenin beş dakika açılacağı açık bir cümlede.; Örtük: kutunun uyarısı konuşturmayla, tırnak içinde bir sözle verilmiş.; İleti korunmuş: sarı ışık, pencere ve beş dakika paragrafta var.; Bağlam: paragraf sınıf arkadaşlarına yazılan bir tanıtım yazısına uygun.
- **Yanlışta:** E_CONTEXT → L6: Tanıtım yazısında hem uygulanacak bilgi (açık) hem sevimli bir uyarı (örtük) var; kadran ikisini birden istiyor.; E_SPEAK → L3: Esinti'nin konuşması için tırnak içinde bir söz gerekir; ışığın sararması söz değildir.; E_FACTBEND → L4: Havanın ne kadar temiz olduğu bir ölçümdür; “yüzde yüz” gibi sayılarla büyütülmez.; E_OVERLOAD → L8: Pencerenin ne zaman ve kaç dakika açılacağı açık kalmalıydı; kendiliğinden açılan pencere bu bilgiyi yuttu.
- **Kazanım:** T.Y.6.16.a, T.Y.6.16.b · yardım: on_request

### 045 · Hatalı devre · Sayıyı abartıya gömen paragrafı bulup açık bilgi ve abartmayla düzeltme

- **Metin:** D112 — haber: “Teneffüsün Top Avcısı Toparlak”
- **Görev:** Harfi ile Kıvılcım, Toparlak'ın buluş defteri sayfası için birer paragraf yazdı; biri hatalı. Test lambasıyla hatalı paragrafı ve nedenini bul. Sonra kadranı çevir, modülü raftan alıp tezgâha tak, doğru paragrafı kendin yaz. İpucu yalnız istersen açılır. Yazın yalnız bu cihazda kalır; istersen silebilirsin.
- **Araç:** bulus_defteri · **Adımlar:** İki paragrafı karşılaştır → Test lambasıyla hatalı paragrafı ve nedenini bul → Kadranı çevir, modülü raftan alıp tezgâha tak → Doğru paragrafı yaz
- **Devre:** İki defter sayfası tezgâha konur. Kıvılcım'ın sayfasında “on iki top” bilgisi açık yuvada yoktur; Harfi'nin ekranında bahçedeki bütün toplar bir anda uçuşur ve ölçüm kaybolur. Harfi'nin sayfasında sayı açık yuvada, abartı örtük yuvadadır; lamba yalnız orada yanar.
- **Çözüm:** Hatalı paragraf Kıvılcım'ın: on iki top bilgisi kaybolmuş. Doğrusu: kadran hem açık hem örtük; abartma; “Toparlak bir teneffüste on iki top topladı ve hepsini top kutusuna bıraktı. Toparlak'ın peşine düştüğü top dünyanın öbür ucuna kaçsa bile kurtulamaz.”
- **Kanıt:** cümle [2, 3] (0 = başlık; 100+ = ikinci metin) — “on iki topu bulup kapının yanındaki top kutusuna bıraktı”
- **Etkileşim (adimli) — cevap anahtarı:**
  - Adım 1 · secim
    - _dünyada:_ `test` → `test_lambasi` — Öğrenci test lambasını Harfi'nin ya da Kıvılcım'ın devresine tutar; hatalı devrede lamba kırmızı yanıp bozuk yuvayı gösterir, sağlam devrede yeşil yanar. Yanlışta: kadran ısınır, panodaki ziyaretçiler yanlış yöne yürür; modül takılır ama iletiyle uyuşmaz, karakter tuhaf bir tepki verir.
    - ✘ Harfi'nin paragrafı hatalı: bir paragrafta sayı ile abartı yan yana duramaz. — `E_CONTEXT`: Karma paragrafta ölçüm açık, abartı örtük olarak yan yana durabilir; Harfi'nin paragrafı tam bunu yapıyor.
    - ✔ Kıvılcım'ın paragrafı hatalı: on iki top bilgisi kaybolmuş, sayının yerine bütün toplar ve bir anda gelmiş.
    - ✘ Kıvılcım'ın paragrafı hatalı: abartma bir buluş defterinde ve fuar sayfasında hiçbir zaman kullanılmaz. — `E_DEVICE`: Abartma bu sayfaya uyar; sorun unsurda değil, açık kalması gereken sayının kaybolmasında.
    - _Gösterilen — Harfi:_ Kadran: hem açık hem örtük Açık parça: Toparlak bir teneffüste on iki top topladı ve hepsini top kutusuna bıraktı. Modül: abartma — dünyanın öbür ucuna kaçsa bile kurtulamaz Paragraf: Toparlak bir teneffüste on iki top topladı ve hepsini top kutusuna bıraktı. Toparlak'ın peşine düştüğü top dünyanın öbür ucuna kaçsa bile kurtulamaz.
    - _Gösterilen — Kıvılcım:_ Kadran: hem açık hem örtük Açık parça: yok Modül: abartma — dünyanın öbür ucuna kaçsa bile kurtulamaz Paragraf: Toparlak bahçedeki bütün topları bir anda topladı. Peşine düştüğü top dünyanın öbür ucuna kaçsa bile kurtulamaz.
  - Adım 2 (Bağlam) · secim
    - _dünyada:_ `turn` → `baglam_kadrani` — Öğrenci Bağlam Kadranı'nı açık / örtük / ikisi konumuna çevirir ve gerekçe çarkını göbeğe takar; kadranın ucu sahnedeki okura dokunur, pano o kipe göre yeniden kurulur. Yanlışta: ölçüm panosu titreşir, kırmızı uyarı yanar; kadran ısınır, panodaki ziyaretçiler yanlış yöne yürür.
    - ✘ Örtük: Buluş defterinde sayılar da abartılırsa sayfa daha eğlenceli olur. — `E_FACTBEND`: Top sayısı bir ölçümdür; örtük yazılırsa ya da büyütülürse okur yanılır.
    - ✔ Hem açık hem örtük: Top sayısı açık kalmalı, Toparlak'ın ustalığı abartıyla anlatılabilir.
    - ✘ Açık: Abartı yalan söylemektir, bu yüzden bir buluş defterinde ve tanıtımda hiç yer almamalı. — `E_CONTEXT`: Abartı yalan değil, okurun bildiği bir büyütmedir; yalnız ölçümün kendisi abartılmaz.
  - Adım 3 (Unsur) · secim
    - _dünyada:_ `mount` → `modul_rafi` — Öğrenci Modül Rafı'ndan bir modül alıp Devre Tezgâhı'na takar; modül iletiye uyarsa sahne o unsurla canlanır. Yanlışta: ölçüm panosu titreşir, kırmızı uyarı yanar; sokağın iki ucu aynı renkte kalır.
    - ✔ abartma: dünyanın öbür ucuna kaçsa bile kurtulamaz
    - ✘ abartma: Toparlak bir teneffüste bin top topladı — `E_FACTBEND`: Abartılan şey top sayısı, yani bir ölçüm; ölçüm bükülmez.
    - ✘ karşıtlık: top – top kutusu — `E_OPPOSE`: Top ile top kutusu karşıt kavramlar değildir; karşıtlık kurulmaz.
  - Adım 4 (Paragraf) · yazma
    - _dünyada:_ `write` → `bulus_defteri` — Paragraf Buluş Evi'ndeki Buluş Defteri'ne sayfa olarak takılır ya da yazılır; açık kalması gereken satırlar net görünür, örtük satır küçük bir canlanma çizer. Yanlışta: Buluş Defteri'nde ölçüm satırı sise gömülür.
    - **Alanlar:** Açık cümlen (top sayısı): | Örtük cümlen (abartma):
    - **Örnek cevap:** Toparlak bir teneffüste on iki top topladı ve hepsini top kutusuna bıraktı. Toparlak'ın peşine düştüğü top dünyanın öbür ucuna kaçsa bile kurtulamaz.
    - ✘ bütün topları bir anda — `E_OVERLOAD`: On iki top bilgisi örtüğe gömülmüş.
  - ⚡ **Devre:**
    - bağlam: fuarda buluş defterini okuyan ziyaretçiler · buluş defteri · amaç: top sayısını bildirip Toparlak'ın ustalığını göstermek → **hem açık hem örtük** _(Top sayısı bir ölçümdür ve açık kalmalı; robotun ustalığı abartıyla anlatılınca sayfa canlanır.)_
    - çekirdek ileti: “Toparlak bir teneffüste on iki top topladı ve top bulmakta çok başarılıdır.” · korunacak: Toparlak | on iki top
    - kullanılan unsur: abartma (abartı: “dünyanın öbür ucuna kaçsa bile kurtulamaz”, gerçekte: “Toparlak bahçedeki topları çok iyi bulur”)
    - ürün (karma (paragraf)): “Toparlak bir teneffüste on iki top topladı ve hepsini top kutusuna bıraktı. Toparlak'ın peşine düştüğü top dünyanın öbür ucuna kaçsa bile kurtulamaz.”
    - açık kalacak parçalar: Toparlak bir teneffüste on iki top topladı ve hepsini top kutusuna bıraktı.
    - başlangıçlar: Toparlak bir teneffüste … Toparlak'ın peşine düştüğü top …
    - Devrede: Açık yuvada sayı, abartma yuvasında abartı durunca sayfada on iki top ve dünyanın öbür ucuna kaçan bir top resmi belirir; lamba yanar.
    - ✘ bağlam “örtük” sanılır — `E_CONTEXT`: Top sayısı da örtüğe kaçar ve kaybolur.
    - ✘ ürün: “Toparlak bahçedeki bütün topları bir anda topladı. Peşine düştüğü top dünyanın öbür ucuna kaçsa bile kurtulamaz.” — `E_OVERLOAD`: On iki top bilgisi abartının içinde kaybolmuş.
    - ✘ ürün: “Toparlak bir teneffüste 500 top topladı ve hepsini top kutusuna bıraktı.” — `E_FACTBEND`: Ölçülen top sayısı büyütülerek bükülmüş.
- **Rubrik (otomatik puan yok; öğretmen/ebeveyn onayı):** Açık: on iki top bilgisi açık bir cümlede, sayı değiştirilmeden.; Örtük: Toparlak'ın ustalığı abartmayla verilmiş, abartı sayı içermiyor.; İleti korunmuş: Toparlak ve on iki top paragrafta var.; Bağlam: paragraf fuarda gösterilecek bir buluş defteri sayfasına uygun.
- **Yanlışta:** E_CONTEXT → L6: Bu sayfada sayı açık, ustalık örtük olarak yan yana durabilir; kadran “hem açık hem örtük” olmalı.; E_DEVICE → L2: Abartma buluş defterinde kullanılabilir; Kıvılcım'ın sorunu unsurda değil, sayının kaybolmasında.; E_FACTBEND → L4: Top sayısı ölçülen bir bilgidir; büyütülürse okur yanılır. Abartılacak olan sayı değil, robotun ustalığıdır.; E_OPPOSE → L4: Top ile top kutusu birbirinin karşıtı değildir; karşıtlık iki karşıt kavram ister.; E_OVERLOAD → L8: On iki top bilgisi açık kalmalıydı; “bütün toplar” ve “bir anda” sözleri ölçümü yuttu.
- **Kazanım:** T.Y.6.16.a, T.Y.6.16.b · yardım: on_request

### 046 · Bağımsız · Yem saatini açık, robotun koruyuculuğunu Kese deyimiyle veren duyuru paragrafı yazma

- **Metin:** D113 — tanıtım yazısı: “Akvaryumun Hafta Sonu Bekçisi”
- **Görev:** Nöbetçi öğrenciler için Minnoş'u anlatan bir duyuru yazacaksın. Bağlamı belirle, kullanacağın unsuru yaz ve kısa paragrafı kendin kur. Yazın yalnız bu cihazda kalır; istersen silebilirsin.
- **Araç:** bulus_defteri · **Adımlar:** Bağlamı belirle → Unsuru yaz → Paragrafı yaz
- **Devre:** Kadran “hem açık hem örtük”e dönünce defter iki yuvalı açılır. Yem saati açık yuvada durmazsa Harfi'nin ekranında saatsiz bir akvaryum belirir ve nöbetçiler ne zaman kontrol edeceğini bilemez. “Göz kulak olmak” kartı yuvaya oturunca akvaryumun başında bekleyen Minnoş belirir; lamba yanar.
- **Çözüm:** Kadran: hem açık hem örtük. Açık: “Minnoş her akşam saat altıda balıklara bir kaşık yem verir.” Örtük (deyim): “Okul boşalınca da hafta sonu boyunca akvaryuma o göz kulak olur.” Eşdeğer paragraflar kabul edilir.
- **Kanıt:** cümle [4] (0 = başlık; 100+ = ikinci metin) — “her akşam saat altıda balıklara bir kaşık yem veriyor”
- **Etkileşim (adimli) — cevap anahtarı:**
  - Adım 1 (Bağlam) · secim
    - _dünyada:_ `turn` → `baglam_kadrani` — Öğrenci Bağlam Kadranı'nı açık / örtük / ikisi konumuna çevirir ve gerekçe çarkını göbeğe takar; kadranın ucu sahnedeki okura dokunur, pano o kipe göre yeniden kurulur. Yanlışta: kadran ısınır, panodaki ziyaretçiler yanlış yöne yürür.
    - ✘ Örtük: Nöbetçiler duyuruyu daha çok okusun diye yem saati de bir benzetmeyle yazılmalı. — `E_CONTEXT`: Yem saati uygulanacak bir bilgidir; benzetmeye gömülürse nöbetçi saati öğrenemez.
    - ✘ Açık: Duyuruda duygu ve resim olmaz, yalnız saat yazılır. — `E_CONTEXT`: Bu duyuru Minnoş'u tanıtır da; robotun balıklara sahip çıkması örtük söylenebilir.
    - ✔ Hem açık hem örtük: Yem saati açık bildirilmeli, Minnoş'un balıkları koruması örtük söylenebilir.
  - Adım 2 (Unsur) · yazma
    - _dünyada:_ `type` → `devre_tezgahi` — Parçalar Devre Tezgâhı'nın yuvalarına takılır ya da yazılır; yuvalar dolunca devre kıvılcım çıkarır ve lamba yanar. Yanlışta: Kese kartı yanlış resmi canlandırır, karakter itiraz eder.
    - **Alanlar:** Kullanacağın unsur ve parçaları:
    - **Örnek cevap:** deyim: göz kulak olmak (birini ya da bir şeyi gözetip korumak)
    - ✘ kulak asma — `E_MISUSE`: Bu deyim önemsememektir, korumak değil.
  - Adım 3 (Paragraf) · yazma
    - _dünyada:_ `write` → `bulus_defteri` — Paragraf Buluş Evi'ndeki Buluş Defteri'ne sayfa olarak takılır ya da yazılır; açık kalması gereken satırlar net görünür, örtük satır küçük bir canlanma çizer. Yanlışta: Buluş Defteri'nde ölçüm satırı sise gömülür.
    - **Alanlar:** Duyuru paragrafın:
    - **Örnek cevap:** Minnoş her akşam saat altıda balıklara bir kaşık yem verir. Okul boşalınca da hafta sonu boyunca akvaryuma o göz kulak olur.
    - ✘ ^Minnoş balıklara göz kulak olur — `E_OVERLOAD`: Yem saati paragraftan düşmüş.
  - ⚡ **Devre:**
    - bağlam: akvaryum nöbetçisi öğrenciler · duyuru · amaç: Minnoş'un yem saatini bildirip robotu tanıtmak → **hem açık hem örtük** _(Nöbetçiler yem saatini doğru bilmeli; Minnoş'un balıklara sahip çıkması ise bir deyimle canlanır.)_
    - çekirdek ileti: “Robot Minnoş hafta sonu akvaryumu gözetir ve balıklara her akşam saat altıda yem verir.” · korunacak: Minnoş | saat altı | yem
    - kullanılan unsur: deyim (deyim: “göz kulak olmak”, anlam: “birini ya da bir şeyi gözetip korumak”)
    - ürün (karma (paragraf)): “Minnoş her akşam saat altıda balıklara bir kaşık yem verir. Okul boşalınca da hafta sonu boyunca akvaryuma o göz kulak olur.”
    - açık kalacak parçalar: Minnoş her akşam saat altıda balıklara bir kaşık yem verir.
    - Devrede: Açık yuvada saat, Kese yuvasında deyim durunca duyuruda bir saat ve akvaryumun başında bekleyen Minnoş belirir; lamba yanar.
    - ✘ bağlam “örtük” sanılır — `E_CONTEXT`: Yem saati de örtüğe kaçar ve kaybolur.
    - ✘ unsur deyim (deyim: “kulak asmamak”, anlam: “söyleneni önemsememek, dikkate almamak”) seçilir — `E_MISUSE`: Önemsememek, gözetip korumak demek değildir.
    - ✘ ürün: “Minnoş balıklara göz kulak olur, onları hiç aç bırakmaz.” — `E_OVERLOAD`: Yem saati açık bilgi olarak paragrafta yok.
- **Rubrik (otomatik puan yok; öğretmen/ebeveyn onayı):** Açık: yem saati (her akşam saat altı) açık bir cümlede.; Örtük: Minnoş'un akvaryumu koruması Kesedeki deyimle, doğru anlamıyla verilmiş.; İleti korunmuş: Minnoş, saat ve yem paragrafta var.; Bağlam: paragraf nöbetçi öğrencilere yazılan bir duyuruya uygun.
- **Yanlışta:** E_CONTEXT → L6: Bu duyuruda uygulanacak bir saat (açık) ve tanıtılacak bir robot (örtük) var; kadran ikisini birden istiyor.; E_MISUSE → L5: “Kulak asmamak” önemsememektir; Minnoş ise balıkları gözetip koruyor.; E_OVERLOAD → L8: Yem saati nöbetçilerin bilmesi gereken açık bilgidir; deyimin içinde kaybolmamalı.
- **Kazanım:** T.Y.6.16.a, T.Y.6.16.b · yardım: none

### 047 · Transfer · Blog yazısındaki projeyi gün ve yeri açık, eski duvar saatinin durumunu Kese deyimiyle veren mektup paragrafına aktarma

- **Metin:** D114 — blog yazısı: “Kulübümüzün Duvar Saati Projesi”
- **Görev:** Kulübün blog yazısını okudun. Şimdi kardeş okula bir davet mektubu yazacaksın: eski duvar saatinin dijital saatler çıkınca ilgisini yitirdiğini ve kulübün onu yeniden çalıştırdığını anlat, standın gününü ve yerini de bildir. Bağlamı belirle, unsuru yaz ve paragrafı kur. Yazın yalnız bu cihazda kalır; istersen silebilirsin.
- **Araç:** bulus_defteri · **Adımlar:** Bağlamı belirle → Unsuru yaz → Mektup paragrafını yaz
- **Devre:** Kadran “hem açık hem örtük”e dönünce mektup iki yuvalı açılır. Gün ve yer açık yuvada durmazsa Harfi'nin ekranında boş bir spor salonu belirir; kardeş okul ne zaman geleceğini bilemez. “Gözden düşmek” kartı yuvaya oturunca mektupta tozlu dolaptan çıkıp duvara asılan bir saat belirir; lamba yanar.
- **Çözüm:** Kadran: hem açık hem örtük. Örtük: “Dijital saatler çıkınca eski duvar saatimiz gözden düşmüştü, ama biz onu zile bağlayıp yeniden çalıştırdık.” Açık: “Duvar saatimizi cumartesi sabahı spor salonundaki fuarda görmeye bekleriz.”
- **Kanıt:** cümle [2, 5] (0 = başlık; 100+ = ikinci metin) — “cumartesi sabahı spor salonundaki fuarda”
- **Etkileşim (adimli) — cevap anahtarı:**
  - Adım 1 (Bağlam) · secim
    - _dünyada:_ `turn` → `baglam_kadrani` — Öğrenci Bağlam Kadranı'nı açık / örtük / ikisi konumuna çevirir ve gerekçe çarkını göbeğe takar; kadranın ucu sahnedeki okura dokunur, pano o kipe göre yeniden kurulur. Yanlışta: kadran ısınır, panodaki ziyaretçiler yanlış yöne yürür.
    - ✔ Hem açık hem örtük: Davetin günü ve yeri açık, duvar saatinin eski hâli bir deyimle anlatılabilir.
    - ✘ Örtük: Mektubun tamamı deyimlerle süslenirse kardeş okul daha çok merak eder ve mutlaka gelir. — `E_CONTEXT`: Gün ve yer de örtüğe gömülürse kardeş okul nereye, ne zaman geleceğini bilemez.
    - ✘ Açık: Kardeş okula yazılan mektup resmî bir rapordur. — `E_CONTEXT`: Davet mektubu rapor değildir; duvar saatinin hikâyesi örtük söylenince davet sıcaklaşır.
  - Adım 2 (Unsur) · yazma
    - _dünyada:_ `type` → `devre_tezgahi` — Parçalar Devre Tezgâhı'nın yuvalarına takılır ya da yazılır; yuvalar dolunca devre kıvılcım çıkarır ve lamba yanar. Yanlışta: Kese kartı yanlış resmi canlandırır, karakter itiraz eder.
    - **Alanlar:** Kullanacağın unsur ve parçaları:
    - **Örnek cevap:** deyim: gözden düşmek (eskiden gördüğü ilgiyi ve değeri yitirmek)
    - ✘ göze gir — `E_MISUSE`: Bu deyim beğeni kazanmaktır, ilgi yitirmek değil.
  - Adım 3 (Paragraf) · yazma
    - _dünyada:_ `write` → `bulus_defteri` — Paragraf Buluş Evi'ndeki Buluş Defteri'ne sayfa olarak takılır ya da yazılır; açık kalması gereken satırlar net görünür, örtük satır küçük bir canlanma çizer. Yanlışta: Buluş Defteri'nde ölçüm satırı sise gömülür; Kalıp Kilidi oturmaz, kelime taşı geri düşer.
    - **Alanlar:** Mektup paragrafın:
    - **Örnek cevap:** Dijital saatler çıkınca eski duvar saatimiz gözden düşmüştü, ama biz onu zile bağlayıp yeniden çalıştırdık. Duvar saatimizi cumartesi sabahı spor salonundaki fuarda görmeye bekleriz.
    - ✘ yeniden doğdu — `E_OVERLOAD`: Gün ve yer bilgisi örtük sözde kaybolmuş.
    - ✘ gözünden düş|gözden in — `E_FORM`: Deyimin kalıbı burada bozulmuş.
  - ⚡ **Devre:**
    - bağlam: kardeş okuldaki robot kulübü üyeleri · mektup · amaç: kardeş okulu duvar saati standına davet etmek → **hem açık hem örtük** _(Gün ve yer açık yazılmalı ki kardeş okul gelebilsin; duvar saatinin eski hâli bir deyimle anlatılınca davet sıcaklaşır.)_
    - çekirdek ileti: “Dijital saatler çıkınca duvar saati eski ilgisini yitirmişti, kulüp onu zile bağladı ve cumartesi sabahı spor salonunda gösterecek.” · korunacak: duvar saati | cumartesi sabahı | spor salonu
    - kullanılan unsur: deyim (deyim: “gözden düşmek”, anlam: “eskiden gördüğü ilgiyi ve değeri yitirmek”)
    - ürün (karma (paragraf)): “Dijital saatler çıkınca eski duvar saatimiz gözden düşmüştü, ama biz onu zile bağlayıp yeniden çalıştırdık. Duvar saatimizi cumartesi sabahı spor salonundaki fuarda görmeye bekleriz.”
    - açık kalacak parçalar: Duvar saatimizi cumartesi sabahı spor salonundaki fuarda görmeye bekleriz.
    - Devrede: Açık yuvada gün ve yer, Kese yuvasında deyim durunca mektupta bir takvim yaprağı ve zile bağlanan duvar saati belirir; lamba yanar.
    - ✘ bağlam “örtük” sanılır — `E_CONTEXT`: Gün ve yer de örtüğe kaçar ve kaybolur.
    - ✘ unsur deyim (deyim: “göze girmek”, anlam: “birinin beğenisini ve güvenini kazanmak”) seçilir — `E_MISUSE`: Beğeni kazanmak, ilgisini yitirmek demek değildir.
    - ✘ ürün: “Gözden düşen duvar saatimiz yeniden doğdu; onu görmek için fuarda bir an bile gecikmeyin!” — `E_OVERLOAD`: Cumartesi sabahı ve spor salonu bilgisi kaybolmuş.
- **Rubrik (otomatik puan yok; öğretmen/ebeveyn onayı):** Açık: davetin günü (cumartesi sabahı) ve yeri (spor salonu) açık bir cümlede.; Örtük: duvar saatinin eski ilgisini yitirmesi Kesedeki deyimle, kalıbı bozulmadan verilmiş.; İleti korunmuş: duvar saati, gün ve yer paragrafta var.; Bağlam: paragraf kardeş okula yazılan bir davet mektubuna uygun.
- **Yanlışta:** E_CONTEXT → L6: Davet mektubunda uygulanacak bilgi (gün, yer) açık, duvar saatinin hikâyesi örtük; kadran ikisini birden istiyor.; E_MISUSE → L5: “Göze girmek” beğeni kazanmaktır; duvar saati ise dijital saatler çıkınca ilgisini yitirmişti.; E_OVERLOAD → L8: Gün ve yer kardeş okulun gelebilmesi için açık kalmalı; “yeniden doğdu” sözü bu bilgiyi yuttu.; E_FORM → L5: Deyim “gözden düşmek” kalıbıyla kullanılır; sözcükleri değiştirme.
- **Kazanım:** T.Y.6.16.a, T.Y.6.16.b · yardım: none


## 9 · Fuar Standı: Harfi’ye Sesli Açıkla

Tema: 5 Bilim ve Teknoloji · Kodlar: T.K.6.21

### 048 · Model (Ilgın gösterir) · Bir deyimin iletisini Harfi'ye sözlü ve açık söyleme

- **Metin:** D115 — diyalog: “Fuar Kapısındaki Şenlik”
- **Görev:** Harfi, Doruk'un “Çocukların etekleri zil çaldı” sözünü duyunca ekranında zilli etekler belirdi. Ilgın Hanım bu sözü Harfi'ye nasıl açıklayacağını sesli düşünüyor. Sonra Harfi'ye söylenecek açık cümlenin balonunu sen Harfi'nin ekranına gönder.
- **Araç:** harfi_ekrani · **Adımlar:** Ilgın Hanım'ın sesli düşünmesini izle → Harfi'ye söylenecek açık cümlenin balonunu Harfi'nin ekranına gönder
- **Devre:** Doruk'un sözü Harfi'nin ekranına düşer ve zilli etekler belirir. Açıklamada deyim kalırsa etekler ekrandan gitmez; söz harfiyen söylenirse ekrana ziller dolar. Çocukların sevinip yerinde duramadığı açıkça söylenince ekranda konfetilerin peşinden koşan neşeli çocuklar belirir.
- **Çözüm:** Doğru: “Çocuklar konfetileri görünce çok sevindi, yerlerinde duramadılar.” Kese kartının anlamı söylenir, deyim tekrar edilmez.
- **Kanıt:** cümle [2] (0 = başlık; 100+ = ikinci metin) — “Çocukların etekleri zil çaldı”
- **Etkileşim (secim) — cevap anahtarı:**
  - _dünyada:_ `send` → `harfi_ekrani` — Harfi'nin göğsündeki ekrana söz balonu gönderilir ya da cümle yazılır; ileti açık ve tamsa harfiyen resim 0,6 sn'de gerçek sahneye çözülür, öğe ışıkları (kim/ne/nasıl) yanar, test lambası yeşil yanar. Yanlışta: örtük parça kaldığı için Harfi'nin ekranına yine harfiyen resim düşer; Harfi harfiyen resmi büyütür ve başını kaşır.
  - ✘ Çocukların etekleri zil çaldı, yani konfetileri görünce hepsi çok eğlendi. — `E_STILLFIG`: Deyim açıklamada yine geçiyor; Harfi zilli etekleri görmeye devam eder.
  - ✔ Çocuklar konfetileri görünce çok sevindi, yerlerinde duramadılar.
  - ✘ Çocukların eteklerinde küçük ziller vardı ve koşarken o ziller hep birlikte çalıyordu. — `E_LITERAL`: Deyim harfiyen anlatılmış; çocukların sevinci kaybolmuş.
  - ⚡ **Devre:**
    - bağlam: Harfi · fuar konuşması · amaç: Harfi'ye çocukların ne hissettiğini anlatmak → **açık** _(Harfi her sözü harfiyen anlar; örtük sözü duyunca yanlış bir resim görür ve iletiyi kaçırır.)_
    - çekirdek ileti: “Çocuklar konfetileri görünce çok sevinip yerlerinde duramadı.” · korunacak: Çocuk | sevin
    - örtük kaynak (cümle 2): “Çocukların etekleri zil çaldı” = deyim (deyim: “etekleri zil çalmak”, anlam: “çok sevindiği için yerinde duramamak (eski ve seyrek kullanımda: çok telaşlanmak)”)
    - ürün (açık): “Çocuklar konfetileri görünce çok sevindi, yerlerinde duramadılar.”
    - başlangıçlar: Çocuklar konfetileri görünce …
    - Devrede: Açık cümle söylenince Harfi'nin ekranında konfetilerin peşinden koşan neşeli çocuklar belirir; lamba yanar.
    - ✘ ürün: “Çocukların eteklerinde küçük ziller çalıyordu.” — `E_LITERAL`: Söz harfiyen okunmuş, sevinç iletisi kaybolmuş.
  - _Gösterilen:_ Ilgın Hanım: Kese kartına bakıyorum: etekleri zil çalmak, çok sevindiği için yerinde duramamak (eski ve seyrek kullanımda: çok telaşlanmak). Harfi'ye deyimi değil, bu anlamı söylemeliyim; çocuklar da konfetiler de cümlede kalmalı.
- **Yanlışta:** E_STILLFIG → L1: Deyimi açıklamanın içinde yeniden söylersen Harfi yine zilli etekleri görür; yalnız anlamı söyle.; E_LITERAL → L1: Çocukların eteğinde gerçekten zil yok; deyim çok sevinip yerinde duramamak demektir.
- **Kazanım:** T.K.6.21.b · yardım: full

### 049 · Rehberli · Deyimi harfiyen okuyan Harfi'nin yanlışını görüp iletiyi sesli ve açık söyleme

- **Metin:** D115 — diyalog: “Fuar Kapısındaki Şenlik”
- **Görev:** Konfeti haznesi boşalınca Doruk, Şenlik için “dut yemiş bülbüle döndü” dedi; Harfi'nin ekranında dut yiyen bir kuş belirdi. Harfi'nin resmi neden yanlış, test lambasıyla bul; sonra iletiyi Harfi'ye başlangıçtan yararlanarak sesli söyle. İstersen sözünü kaydedebilirsin; kayıt yalnız bu cihazda kalır, istersen silebilirsin. Mikrofon kullanmak istemezsen sesli söyle, Fuar Hocası dinlesin.
- **Araç:** fuar_standi · **Adımlar:** Harfi'nin ekranındaki resmin neden yanlış olduğunu test lambasıyla bul → İletiyi Harfi'ye sesli ve açık söyle
- **Devre:** Harfi'nin ekranında dut yiyen bir kuş belirir. Açıklamada “bülbül” kalırsa kuş ekrandan gitmez; konfeti haznesinin boşaldığı ya da Şenlik'in sustuğu söylenmezse ekran boş kalır. Üç öğe söylenince ekranda sessizce duran Şenlik ve boş konfeti haznesi belirir.
- **Çözüm:** Resim yanlış çünkü Harfi deyimi harfiyen okudu. Örnek söz: “Konfeti haznesi boşalınca Şenlik birden ezgi çalmayı bıraktı ve tamamen sustu.”
- **Kanıt:** cümle [3, 4] (0 = başlık; 100+ = ikinci metin) — “dut yemiş bülbüle döndü”
- **Etkileşim (adimli) — cevap anahtarı:**
  - Adım 1 · secim
    - _dünyada:_ `test` → `test_lambasi` — Öğrenci test lambasını Harfi'nin ya da Kıvılcım'ın devresine tutar; hatalı devrede lamba kırmızı yanıp bozuk yuvayı gösterir, sağlam devrede yeşil yanar. Yanlışta: Harfi harfiyen resmi büyütür ve başını kaşır; öğe ışıklarından biri sönük kalır, resim yarım döner.
    - ✘ Harfi'nin resmi doğru; Şenlik gerçekten bir bülbül gibi ötüyor ve dut yiyordu. — `E_LITERAL`: Robot dut yemez; Doruk deyimi kullandı, Harfi onu harfiyen okudu.
    - ✘ Harfi'nin resmi yanlış, çünkü konfeti haznesi aslında hiç boşalmamıştı ve robot çalışmayı sürdürdü. — `E_KERNEL`: Metne göre konfeti haznesi boşalmıştı; sorun Harfi'nin deyimi harfiyen anlamasıdır.
    - ✔ Harfi deyimi harfiyen okumuş; Doruk, robotun birden sustuğunu söylemek istiyor.
  - Adım 2 (Açık İfade) · kayit
    - _dünyada:_ `speak` → `fuar_mikrofonu` — Öğrenci Fuar Standı'ndaki mikrofona konuşur (kayıt yalnız cihazda); ziyaretçiler ve Harfi dinleyip tepki verir, yetişkin rubrikle onaylar. Yanlışta: örtük parça kaldığı için Harfi'nin ekranına yine harfiyen resim düşer.
    - _Sözlü ürün: yerel kayıt (isteğe bağlı) ya da yetişkin dinler; cihazda kalır._
    - **Alanlar:** Harfi'ye söyleyeceğin açık cümle:
    - **Örnek cevap:** Konfeti haznesi boşalınca Şenlik birden ezgi çalmayı bıraktı ve tamamen sustu.
    - ✘ bülbül — `E_STILLFIG`: Deyimin bir parçası açıklamada hâlâ kalmış.
  - ⚡ **Devre:**
    - bağlam: Harfi · fuar konuşması · amaç: Harfi'ye Şenlik'e ne olduğunu anlatmak → **açık** _(Harfi her sözü harfiyen anlar; örtük sözü duyunca yanlış bir resim görür ve iletiyi kaçırır.)_
    - çekirdek ileti: “Konfeti haznesi boşalınca Şenlik birden ezgi çalmayı bırakıp sustu.” · korunacak: hazne | Şenlik | sustu
    - örtük kaynak (cümle 4): “Şenlik birden dut yemiş bülbüle döndü” = deyim (deyim: “dut yemiş bülbüle dönmek”, anlam: “üzüntü, korku, şaşkınlık ya da utanç yüzünden birden susup hiç konuşmaz olmak”)
    - ürün (açık): “Konfeti haznesi boşalınca Şenlik birden ezgi çalmayı bıraktı ve tamamen sustu.”
    - başlangıçlar: Konfeti haznesi boşalınca Şenlik …
    - Devrede: Üç öğe söylenince Harfi'nin ekranında sessizce duran Şenlik ve boş konfeti haznesi belirir; lamba yanar.
    - ✘ ürün: “Konfeti haznesi boşalınca Şenlik dut yemiş bülbüle döndü, yani sustu.” — `E_STILLFIG`: Deyim açıklamanın içinde hâlâ duruyor.
    - ✘ ürün: “Şenlik öğlen dut yedi ve bir bülbüle dönüştü.” — `E_LITERAL`: Deyim harfiyen söylenmiş, susma iletisi kaybolmuş.
- **Rubrik (otomatik puan yok; öğretmen/ebeveyn onayı):** İleti korunmuş: konfeti haznesinin boşaldığı ve Şenlik'in birden sustuğu söylenmiş.; Açık: “dut yemiş bülbül” sözü açıklamada geçmiyor.; Bağlam: söz, her şeyi harfiyen anlayan Harfi'ye uygun.
- **Yanlışta:** E_LITERAL → L1: Şenlik dut yemedi, bülbüle de dönmedi; deyim birden susmak demektir.; E_KERNEL → L1: Metinde konfeti haznesi boşalmıştı; iletinin bu parçası değişmemeli.; E_STILLFIG → L1: Açıklarken “bülbül” dersen Harfi yine kuşu görür; deyimin yerine “sustu” de.
- **Kazanım:** T.K.6.21.b · yardım: full

### 050 · Azalan yardım · Benzetmeli bir sözün iletisini Harfi'ye sesli ve açık anlatma

- **Metin:** D116 — röportaj: “Pasta Süsleyen Kolun Ustası”
- **Görev:** Harfi, Arda'nın “ressam gibi” sözünü duyunca ekranında fırçalı bir adam gördü. Robot kolun kremayı nasıl sürdüğünü Harfi'ye açıkça, sesli anlat. İpucu yalnız istersen açılır. İstersen sözünü kaydedebilirsin; kayıt yalnız bu cihazda kalır, istersen silebilirsin. Mikrofon kullanmak istemezsen sesli söyle, Fuar Hocası dinlesin.
- **Araç:** fuar_standi · **Adımlar:** Benzetmenin iletisini düşün → Harfi'ye sesli ve açık anlat
- **Devre:** Harfi'nin ekranında fırçalı bir ressam belirir. Açıklamada “ressam” kalırsa ressam ekrandan gitmez; robot kol, krema ve pasta söylenmezse ekranda boş bir tabak görünür. Üçü ve kolun özeni söylenince ekranda kremayı düzgünce süren robot kol belirir.
- **Çözüm:** Örnek söz: “Robot kol, kremayı her pastanın üstüne çok özenli, düzgün ve güzel bir biçimde sürdü.” “Ressam” sözü kalmamalı.
- **Kanıt:** cümle [2] (0 = başlık; 100+ = ikinci metin) — “robot kol kremayı her pastanın üstüne bir ressam gibi sürdü”
- **Etkileşim (kayit) — cevap anahtarı:**
  - _dünyada:_ `speak` → `fuar_mikrofonu` — Öğrenci Fuar Standı'ndaki mikrofona konuşur (kayıt yalnız cihazda); ziyaretçiler ve Harfi dinleyip tepki verir, yetişkin rubrikle onaylar. Yanlışta: örtük parça kaldığı için Harfi'nin ekranına yine harfiyen resim düşer.
  - _Sözlü ürün: yerel kayıt (isteğe bağlı) ya da yetişkin dinler; cihazda kalır._
  - **Alanlar:** Harfi'ye söyleyeceğin açık söz:
  - **Örnek cevap:** Robot kol, kremayı her pastanın üstüne çok özenli, düzgün ve güzel bir biçimde sürdü.
  - ✘ ressam — `E_STILLFIG`: Benzeyen sözcük açıklamada hâlâ kalmış.
  - ⚡ **Devre:**
    - bağlam: Harfi · fuar konuşması · amaç: Harfi'ye robot kolun kremayı nasıl sürdüğünü anlatmak → **açık** _(Harfi her sözü harfiyen anlar; örtük sözü duyunca yanlış bir resim görür ve iletiyi kaçırır.)_
    - çekirdek ileti: “Robot kol kremayı her pastanın üstüne çok özenli ve düzgün sürdü.” · korunacak: Robot kol | krema | pasta
    - örtük kaynak (cümle 2): “robot kol kremayı her pastanın üstüne bir ressam gibi sürdü” = benzetme (benzetilen: “robot kol”, benzeyen: “bir ressam”, ortak yön: “işini özenle ve güzel yapması”, edat: “gibi”)
    - ürün (açık): “Robot kol, kremayı her pastanın üstüne çok özenli, düzgün ve güzel bir biçimde sürdü.”
    - başlangıçlar: Robot kol kremayı …
    - Devrede: Robot kol, krema ve pasta söylenince Harfi'nin ekranında kremayı düzgünce süren kol belirir; lamba yanar.
    - ✘ ürün: “Robot kol kremayı bir ressam gibi sürdü, yani güzel sürdü.” — `E_STILLFIG`: Benzetme açıklamanın içinde hâlâ duruyor.
    - ✘ ürün: “Standa fırçalı bir ressam geldi ve pastaları boyadı.” — `E_LITERAL`: Benzetme harfiyen anlaşılmış, robot kol kaybolmuş.
- **Rubrik (otomatik puan yok; öğretmen/ebeveyn onayı):** İleti korunmuş: robot kolun kremayı pastanın üstüne özenle sürdüğü söylenmiş.; Açık: “ressam gibi” benzetmesi sözde geçmiyor.; Bağlam: söz, Harfi'ye uygun ve harfiyen doğru.
- **Yanlışta:** E_STILLFIG → L1: Açıklarken “ressam” dersen Harfi yine fırçalı adamı görür; ressamla ortak yönü, yani özeni söyle.; E_LITERAL → L1: Standa ressam gelmedi; benzetme robot kolun kremayı ne kadar özenle sürdüğünü anlatır.
- **Kazanım:** T.K.6.21.b · yardım: on_request

### 051 · Hatalı devre · Mecazı açıklarken yineleyen sözü bulup iletiyi Harfi'ye açık söyleme

- **Metin:** D117 — günlük: “Labirentte Bir Fare Robot”
- **Görev:** Harfi, labirent yarışıyla ilgili “parladı” sözünü anlamadı. Kıvılcım ile Umut ona birer açıklama yaptı; biri hatalı. Test lambasıyla hatalı açıklamayı ve nedenini bul, sonra doğru açıklamayı Harfi'ye sesli söyle. İpucu yalnız istersen açılır. İstersen sözünü kaydedebilirsin; kayıt yalnız bu cihazda kalır, istersen silebilirsin. Mikrofon kullanmak istemezsen sesli söyle, Fuar Hocası dinlesin.
- **Araç:** fuar_standi · **Adımlar:** İki açıklamayı karşılaştır → Test lambasıyla hatalı açıklamayı ve nedenini bul → Doğru açıklamayı sesli söyle
- **Devre:** İki açıklama Harfi'nin ekranına düşer. Kıvılcım'ınkinde “parladı” kaldığı için ekranda ışık saçan bir fare robot belirir. Umut'unkinde yarış, başarı ve çıkış söylenmiştir; ekranda çıkışa ilk varan robot belirir ve lamba yanar.
- **Çözüm:** Hatalı açıklama Kıvılcım'ın: “parladı” sözü yinelenmiş. Doğru söz: “Fare robotumuz labirent yarışında çok başarılı oldu, çıkışı herkesten önce buldu.”
- **Kanıt:** cümle [2] (0 = başlık; 100+ = ikinci metin) — “yarışta parladı”
- **Etkileşim (adimli) — cevap anahtarı:**
  - Adım 1 · secim
    - _dünyada:_ `test` → `test_lambasi` — Öğrenci test lambasını Harfi'nin ya da Kıvılcım'ın devresine tutar; hatalı devrede lamba kırmızı yanıp bozuk yuvayı gösterir, sağlam devrede yeşil yanar. Yanlışta: Harfi harfiyen resmi büyütür ve başını kaşır; öğe ışıklarından biri sönük kalır, resim yarım döner.
    - ✔ Kıvılcım'ın açıklaması hatalı: “parladı” sözünü açıklarken yine kullanmış, ileti açılmamış.
    - ✘ Umut'un açıklaması hatalı: Harfi'ye robotun yarış sırasında gerçekten ışık saçtığı söylenmeli. — `E_LITERAL`: Robot ışık saçmadı; “parladı” burada çok başarılı olmak demek.
    - ✘ Umut'un açıklaması hatalı: çıkışı herkesten önce bulmak, yarışın sonucu ve başarıyla ilgili bir bilgi değildir. — `E_KERNEL`: Çıkışı ilk bulmak tam da başarının kendisidir; iletinin parçası olarak kalmalı.
    - _Gösterilen — Kıvılcım:_ Söz: Fare robot yarışta parladı, yani çok parlak bir yarış çıkardı.
    - _Gösterilen — Umut:_ Söz: Fare robotumuz labirent yarışında çok başarılı oldu, çıkışı herkesten önce buldu.
  - Adım 2 (Açık İfade) · kayit
    - _dünyada:_ `speak` → `fuar_mikrofonu` — Öğrenci Fuar Standı'ndaki mikrofona konuşur (kayıt yalnız cihazda); ziyaretçiler ve Harfi dinleyip tepki verir, yetişkin rubrikle onaylar. Yanlışta: örtük parça kaldığı için Harfi'nin ekranına yine harfiyen resim düşer.
    - _Sözlü ürün: yerel kayıt (isteğe bağlı) ya da yetişkin dinler; cihazda kalır._
    - **Alanlar:** Harfi'ye söyleyeceğin açık söz:
    - **Örnek cevap:** Fare robotumuz labirent yarışında çok başarılı oldu, çıkışı herkesten önce buldu.
    - ✘ parlad|parlak — `E_STILLFIG`: Mecaz sözcük açıklamada hâlâ kalmış.
  - ⚡ **Devre:**
    - bağlam: Harfi · fuar konuşması · amaç: Harfi'ye fare robotun yarışta ne yaptığını anlatmak → **açık** _(Harfi her sözü harfiyen anlar; örtük sözü duyunca yanlış bir resim görür ve iletiyi kaçırır.)_
    - çekirdek ileti: “Fare robotumuz labirent yarışında çok başarılı oldu ve çıkışı herkesten önce buldu.” · korunacak: Fare robot | çok başarılı | çıkış
    - örtük kaynak (cümle 2): “Bizim fare robotumuz yarışta parladı” = mecaz (sözcük: “parladı”, gerçek anlam: “ışık saçmak, ışıldamak”, mecaz anlam: “çok başarılı olmak, göze çarpmak”)
    - ürün (açık): “Fare robotumuz labirent yarışında çok başarılı oldu, çıkışı herkesten önce buldu.”
    - Devrede: Başarı ve çıkış söylenince Harfi'nin ekranında çıkışa ilk varan fare robot belirir; lamba yanar.
    - ✘ ürün: “Fare robot yarışta parladı, yani çok parlak bir yarış çıkardı.” — `E_STILLFIG`: Mecaz sözcük açıklamada yeniden kullanılmış.
    - ✘ ürün: “Fare robotun gövdesi yarışta ışık saçtı.” — `E_LITERAL`: Sözcük gerçek anlamıyla okunmuş, başarı kaybolmuş.
- **Rubrik (otomatik puan yok; öğretmen/ebeveyn onayı):** İleti korunmuş: fare robotun yarışta çok başarılı olduğu ve çıkışı ilk bulduğu söylenmiş.; Açık: “parladı” ya da “parlak” sözü açıklamada geçmiyor.; Bağlam: söz, her şeyi harfiyen anlayan Harfi'ye uygun.
- **Yanlışta:** E_LITERAL → L1: Robot ışık saçmadı; “parladı” sözü burada çok başarılı olmayı anlatıyor.; E_KERNEL → L1: Çıkışı herkesten önce bulmak iletinin parçasıdır; açıklamadan düşmemeli.; E_STILLFIG → L1: “Parladı” ya da “parlak” dersen Harfi yine ışık görür; başarıyı doğrudan söyle.
- **Kazanım:** T.K.6.21.b · yardım: on_request

### 052 · Bağımsız · Konuşturmalı bir afiş sözünün iletisini Harfi'ye sesli ve açık söyleme

- **Metin:** D118 — afiş taslağı: “Çatıdaki Dönen Panel”
- **Görev:** Harfi, panel afişinin ikinci cümlesini okuyunca ekranında konuşan bir panel belirdi. Panelin ne yaptığını Harfi'ye açıkça, sesli söyle. İstersen sözünü kaydedebilirsin; kayıt yalnız bu cihazda kalır, istersen silebilirsin. Mikrofon kullanmak istemezsen sesli söyle, Fuar Hocası dinlesin.
- **Araç:** fuar_standi · **Adımlar:** Afişteki örtük sözü bul → Harfi'ye sesli ve açık söyle
- **Devre:** Harfi'nin ekranında ağzı olan, konuşan bir panel belirir. Tırnak içindeki söz açıklamada kalırsa panel konuşmaya devam eder. Panelin gün boyunca güneşin olduğu yöne döndüğü söylenince ekranda güneşi izleyerek yavaşça dönen bir panel belirir; lamba yanar.
- **Çözüm:** Örnek söz: “Okul çatısındaki panel gün boyunca hep güneşin bulunduğu yöne doğru döner.” Panelin tırnaklı sözü tekrar edilmemeli.
- **Kanıt:** cümle [2] (0 = başlık; 100+ = ikinci metin) — “Güneş nereye giderse ben de yüzümü oraya çeviririm!”
- **Etkileşim (kayit) — cevap anahtarı:**
  - _dünyada:_ `speak` → `fuar_mikrofonu` — Öğrenci Fuar Standı'ndaki mikrofona konuşur (kayıt yalnız cihazda); ziyaretçiler ve Harfi dinleyip tepki verir, yetişkin rubrikle onaylar. Yanlışta: örtük parça kaldığı için Harfi'nin ekranına yine harfiyen resim düşer; Harfi harfiyen resmi büyütür ve başını kaşır.
  - _Sözlü ürün: yerel kayıt (isteğe bağlı) ya da yetişkin dinler; cihazda kalır._
  - **Alanlar:** Harfi'ye söyleyeceğin açık söz:
  - **Örnek cevap:** Okul çatısındaki panel gün boyunca hep güneşin bulunduğu yöne doğru döner.
  - ✘ yüzümü|giderse ben de — `E_STILLFIG`: Panelin tırnaklı sözü açıklamada kalmış.
  - ✘ ağzı var|konuşuyor — `E_LITERAL`: Konuşturma burada harfiyen anlaşılmış.
  - ⚡ **Devre:**
    - bağlam: Harfi · fuar konuşması · amaç: Harfi'ye panelin ne yaptığını anlatmak → **açık** _(Harfi her sözü harfiyen anlar; örtük sözü duyunca yanlış bir resim görür ve iletiyi kaçırır.)_
    - çekirdek ileti: “Panel gün boyunca güneşin bulunduğu yöne doğru döner.” · korunacak: panel | güneş | döner
    - örtük kaynak (cümle 2): “Panel ziyaretçilere sesleniyor: “Güneş nereye giderse ben de yüzümü oraya çeviririm!”” = konuşturma (varlık: “Panel”, söz: “Güneş nereye giderse ben de yüzümü oraya çeviririm!”)
    - ürün (açık): “Okul çatısındaki panel gün boyunca hep güneşin bulunduğu yöne doğru döner.”
    - Devrede: Panel, güneş ve dönme söylenince Harfi'nin ekranında güneşi izleyen panel belirir; lamba yanar.
    - ✘ ürün: “Panel “Güneş nereye giderse ben de yüzümü oraya çeviririm!” diyor.” — `E_STILLFIG`: Konuşturmanın sözü açıklamada aynen kalmış.
    - ✘ ürün: “Panelin bir ağzı var ve ziyaretçilerle konuşuyor.” — `E_LITERAL`: Konuşturma harfiyen okunmuş, dönme iletisi kaybolmuş.
- **Rubrik (otomatik puan yok; öğretmen/ebeveyn onayı):** İleti korunmuş: panelin gün boyunca güneşin olduğu yöne döndüğü söylenmiş.; Açık: panelin tırnaklı sözü ya da konuşan panel açıklamada geçmiyor.; Bağlam: söz, her şeyi harfiyen anlayan Harfi'ye uygun.
- **Yanlışta:** E_STILLFIG → L1: Panelin sözünü yeniden söylersen Harfi yine konuşan bir panel görür; panelin ne yaptığını söyle.; E_LITERAL → L1: Panelin ağzı yok; konuşturma panelin güneşe doğru dönmesini anlatıyor.
- **Kazanım:** T.K.6.21.b · yardım: none

### 053 · Transfer · Mektuptaki abartılı bir sözün iletisini Harfi'ye sesli ve açık anlatma

- **Metin:** D119 — mektup: “Elif'ten Kâğıt Uçaklı Mektup”
- **Görev:** Elif'in mektubundaki bir cümle Harfi'nin ekranında sallanan okul duvarları gösterdi. Robot ilk kez çalışınca sınıfta ne olduğunu Harfi'ye açıkça, sesli anlat. İstersen sözünü kaydedebilirsin; kayıt yalnız bu cihazda kalır, istersen silebilirsin. Mikrofon kullanmak istemezsen sesli söyle, Fuar Hocası dinlesin.
- **Araç:** fuar_standi · **Adımlar:** Mektuptaki abartıyı bul → Gerçekte olanı Harfi'ye sesli söyle
- **Devre:** Mektuptaki cümle Harfi'nin ekranına düşer ve sallanan okul duvarları belirir. Abartı açıklamada kalırsa duvarlar sallanmaya devam eder; robotun ilk kez çalıştığı söylenmezse ekranda nedensiz bir alkış görünür. İkisi söylenince ekranda robotunu ilk kez çalıştıran ve coşkuyla alkışlayan bir sınıf belirir.
- **Çözüm:** Örnek söz: “Robot ilk kez çalışınca sınıftaki herkes çok coşkuyla alkış tuttu.” Sallanan duvarlar tekrar edilmemeli.
- **Kanıt:** cümle [3] (0 = başlık; 100+ = ikinci metin) — “okulun duvarları sallandı”
- **Etkileşim (kayit) — cevap anahtarı:**
  - _dünyada:_ `speak` → `fuar_mikrofonu` — Öğrenci Fuar Standı'ndaki mikrofona konuşur (kayıt yalnız cihazda); ziyaretçiler ve Harfi dinleyip tepki verir, yetişkin rubrikle onaylar. Yanlışta: örtük parça kaldığı için Harfi'nin ekranına yine harfiyen resim düşer.
  - _Sözlü ürün: yerel kayıt (isteğe bağlı) ya da yetişkin dinler; cihazda kalır._
  - **Alanlar:** Harfi'ye söyleyeceğin açık söz:
  - **Örnek cevap:** Robot ilk kez çalışınca sınıftaki herkes çok coşkuyla alkış tuttu.
  - ✘ duvar — `E_STILLFIG`: Abartı açıklamada hâlâ kalmış.
  - ⚡ **Devre:**
    - bağlam: Harfi · fuar konuşması · amaç: Harfi'ye robot ilk kez çalışınca sınıfta ne olduğunu anlatmak → **açık** _(Harfi her sözü harfiyen anlar; örtük sözü duyunca yanlış bir resim görür ve iletiyi kaçırır.)_
    - çekirdek ileti: “Robot ilk kez çalışınca sınıftakiler çok coşkulu bir alkış tuttu.” · korunacak: ilk kez | alkış
    - örtük kaynak (cümle 3): “öyle bir alkış koptu ki okulun duvarları sallandı” = abartma (abartı: “okulun duvarları sallandı”, gerçekte: “sınıfta çok güçlü bir alkış koptu”)
    - ürün (açık): “Robot ilk kez çalışınca sınıftaki herkes çok coşkuyla alkış tuttu.”
    - Devrede: İlk çalışma ve alkış söylenince Harfi'nin ekranında coşkuyla alkışlayan bir sınıf belirir; lamba yanar.
    - ✘ ürün: “Robot çalışınca alkıştan okulun duvarları sallandı.” — `E_STILLFIG`: Abartı açık sözün içinde hâlâ duruyor.
    - ✘ ürün: “Okulun duvarları sallandı, çünkü bina çok eskiydi.” — `E_LITERAL`: Abartı harfiyen okunmuş, alkış iletisi kaybolmuş.
- **Rubrik (otomatik puan yok; öğretmen/ebeveyn onayı):** İleti korunmuş: robot ilk kez çalışınca sınıfın çok coşkuyla alkışladığı söylenmiş.; Açık: sallanan duvar abartısı açıklamada geçmiyor.; Bağlam: söz, her şeyi harfiyen anlayan Harfi'ye uygun.
- **Yanlışta:** E_STILLFIG → L1: Sallanan duvarları yeniden söylersen Harfi yine duvarları görür; gerçekte olanı, yani coşkulu alkışı söyle.; E_LITERAL → L1: Duvarlar gerçekten sallanmadı; abartı alkışın ne kadar güçlü olduğunu anlatıyor.
- **Kazanım:** T.K.6.21.b · yardım: none


## 10 · Fuar Standı: Konuşmanda Örtük İleti

Tema: 5 Bilim ve Teknoloji · Kodlar: T.K.6.21

### 054 · Model (Ilgın gösterir) · Stant konuşmasında çabukluk iletisini Kese deyimiyle örtük söyleme

- **Metin:** D120 — fuar kartı: “Yapboz Ustası Parça”
- **Görev:** Ilgın Hanım, standda Parça'yı ziyaretçilere sesli tanıtacak. Robotun büyük yapbozu çabucak bitirdiğini nasıl söyleyeceğini sesli düşünüyor. Sen kadranı çevir, Kese kartını karaktere ver ve söylenecek cümleyi Kalıp Kilidi'ne oturt.
- **Araç:** deyim_kesesi · **Adımlar:** Ilgın Hanım'ın sesli düşünmesini izle → Kadranı çevir → Kese kartını karaktere ver → Söylenecek cümleyi Kalıp Kilidi'ne oturt
- **Devre:** Kadran örtüğe dönünce Kese açılır. “Bir çırpıda” kartı yuvaya oturunca standın ekranında yapbozun bir anda tamamlandığı resim belirir. “Yerinde saymak” takılırsa ekranda hiç ilerlemeyen bir yapboz görünür; “iki çırpıda” yazılırsa kart kalıba uymadığı için yuvaya oturmaz.
- **Çözüm:** Kadran: örtük (stant konuşması). Kart: bir çırpıda. Söz: “Parça, kocaman yapbozu bir çırpıda tamamlıyor.”
- **Kanıt:** cümle [4] (0 = başlık; 100+ = ikinci metin) — “ara vermeden, çabucak bitirir”
- **Etkileşim (adimli) — cevap anahtarı:**
  - Adım 1 (Bağlam) · secim
    - _dünyada:_ `turn` → `baglam_kadrani` — Öğrenci Bağlam Kadranı'nı açık / örtük / ikisi konumuna çevirir ve gerekçe çarkını göbeğe takar; kadranın ucu sahnedeki okura dokunur, pano o kipe göre yeniden kurulur. Yanlışta: kadran ısınır, panodaki ziyaretçiler yanlış yöne yürür.
    - ✘ Açık: Ziyaretçiye konuşurken her söz bir yönerge gibi düz ve sıralı olmalı. — `E_CONTEXT`: Stant konuşması yönerge değildir; ziyaretçiyi yakalamak için örtük söz uygundur.
    - ✔ Örtük: Stant konuşması ziyaretçiyi yakalamalı; robotun çabukluğu bir deyimle akılda kalır.
    - ✘ Örtük: Ziyaretçi zaten robotu gözüyle görüyor, bu yüzden söylenen sözün doğru olması hiç gerekmez. — `E_CONTEXT`: Karar doğru ama gerekçe yanlış; örtük sözde de Parça'nın yapbozu çabucak bitirmesi korunmalıdır.
  - Adım 2 (Unsur) · secim
    - _dünyada:_ `give` → `kese_karti` — Öğrenci Deyim Çarşısı'ndan bir Kese kartını sahnedeki karaktere verir; kart takılınca deyim Harfi Gözlüğü'nde canlanır (kese.json literal), gözlük kapanınca gerçek durum görünür (real). Yanlışta: Kese kartı yanlış resmi canlandırır, karakter itiraz eder.
    - ✘ deyim: yerinde saymak (hiç ilerleme gösterememek) — `E_MISUSE`: Bu deyim hiç ilerleyememektir; Parça ise yapbozu çabucak bitiriyor.
    - ✘ deyim: kafa yormak (bir konu üzerinde uzun uzun düşünmek) — `E_MISUSE`: Bu deyim uzun uzun düşünmektir; iletideki çabuklukla uyuşmaz.
    - ✔ deyim: bir çırpıda (hiç duraksamadan, çabucak)
  - Adım 3 (Örtük İfade) · secim
    - _dünyada:_ `lock` → `kalip_kilidi` — Söz taşları Kalıp Kilidi'ne dizilir; kalıp ve anlam doğruysa kilit tık diye oturur, söz sahnede canlanır. Yanlışta: Kalıp Kilidi oturmaz, kelime taşı geri düşer; ziyaretçiler panoya bakıp geçer, sahne renklenmez.
    - ✔ Parça, kocaman yapbozu bir çırpıda tamamlıyor.
    - ✘ Parça, kocaman yapbozu iki çırpıda tamamlıyor. — `E_FORM`: Deyimin kalıbı bozulmuş; Kesede “bir çırpıda” yazar.
    - ✘ Parça, büyük yapbozu hiç ara vermeden ve çok çabuk bir biçimde tamamlıyor. — `E_FLAT`: Cümle doğru ama düz; ziyaretçiyi yakalayacak örtük söz yok.
  - ⚡ **Devre:**
    - bağlam: standı gezen ziyaretçiler · fuar konuşması · amaç: Parça'nın çabukluğunu akılda kalıcı anlatmak → **örtük** _(Stant konuşması ziyaretçiyi yakalamalı; çabukluğu bir deyimle söylemek akılda kalır.)_
    - çekirdek ileti: “Parça adlı robot büyük yapbozu hiç duraksamadan çabucak tamamlıyor.” · korunacak: Parça | yapboz
    - kullanılan unsur: deyim (deyim: “bir çırpıda”, anlam: “hiç duraksamadan, çabucak”)
    - ürün (örtük): “Parça, kocaman yapbozu bir çırpıda tamamlıyor.”
    - başlangıçlar: Parça, kocaman yapbozu …
    - Devrede: Kart yuvaya oturunca standın ekranında yapboz bir anda tamamlanır; lamba yanar.
    - ✘ ürün: “Parça, kocaman yapbozu iki çırpıda tamamlıyor.” — `E_FORM`: “İki çırpıda” deyimin kalıbını bozar.
  - _Gösterilen:_ Ilgın Hanım: Dinleyenler ziyaretçi; onları yakalamalıyım. İletim: Parça büyük yapbozu hiç duraksamadan, çabucak bitiriyor. Kesede bu anlamı taşıyan bir kart arıyorum.
- **Yanlışta:** E_CONTEXT → L6: Ziyaretçiye yapılan stant konuşması örtük olabilir; ama gerekçe iletinin korunmasını da içermeli.; E_MISUSE → L5: Seçtiğin kartın anlamı çabukluk değil; Kese kartının arkasını iletinle karşılaştır.; E_FORM → L5: Deyimin kalıbı “bir çırpıda”dır; sayı değişirse deyim bozulur.; E_FLAT → L2: Cümle iletiyi veriyor ama düz; Kese kartıyla örtük söyle.
- **Kazanım:** T.K.6.21.a, T.K.6.21.b · yardım: full

### 055 · Rehberli · Robot kolun hızını stant konuşmasında benzetmeyle sesli söyleme

- **Metin:** D120 — fuar kartı: “Yapboz Ustası Parça”
- **Görev:** Parça'nın kolu yapbozun üstünde durmadan, hızla gezinir. Bunu ziyaretçilere bir benzetmeyle sesli anlat: önce kadranı çevir, modülü raftan al, tezgâha tak, sonra başlangıçtan yararlanarak söyle. İstersen sözünü kaydedebilirsin; kayıt yalnız bu cihazda kalır, istersen silebilirsin. Mikrofon kullanmak istemezsen sesli söyle, Fuar Hocası dinlesin.
- **Araç:** fuar_standi · **Adımlar:** Kadranı çevir → Benzetme modülünü kur → Sözünü sesli söyle
- **Devre:** Benzetme modülü stant tezgâhına konur. Benzeyen yuvası boş kalırsa devre kıvılcım çıkarmaz; benzeyen yuvasına “bir kaplumbağa” konursa ekranda ağır ağır yürüyen bir kol belirir ve ileti kayar. Üç yuva dolunca ekranda yapbozun üstünde vızıldayarak gezinen bir kol belirir.
- **Çözüm:** Kadran: örtük. Benzetme: Parça'nın kolu – bir arı – hızlı ve durmadan gezinmesi – gibi. Söz: “Parça'nın kolu, yapbozun üstünde bir arı gibi dolaşıyor.” Eşdeğer benzetmeler kabul edilir.
- **Kanıt:** cümle [3] (0 = başlık; 100+ = ikinci metin) — “Kolu tahtanın üstünde hiç durmadan, hızla gezinir”
- **Etkileşim (adimli) — cevap anahtarı:**
  - Adım 1 (Bağlam) · secim
    - _dünyada:_ `turn` → `baglam_kadrani` — Öğrenci Bağlam Kadranı'nı açık / örtük / ikisi konumuna çevirir ve gerekçe çarkını göbeğe takar; kadranın ucu sahnedeki okura dokunur, pano o kipe göre yeniden kurulur. Yanlışta: kadran ısınır, panodaki ziyaretçiler yanlış yöne yürür.
    - ✔ Örtük: Ziyaretçi kolun hızını bir resimle görünce standı hatırlar.
    - ✘ Açık: Stant konuşması bir güvenlik notu gibi olmalı. — `E_CONTEXT`: Burada uyarı değil tanıtım var; ziyaretçiyi yakalamak için örtük söz uygundur.
    - ✘ Örtük: Benzetme olsun yeter; kolun yapbozun üstünde ne yaptığını söylemek gerekmez, ziyaretçi zaten görüyor. — `E_CONTEXT`: Karar doğru ama gerekçe yanlış; örtük sözde de kolun yapbozun üstünde hızla gezinmesi korunmalıdır.
  - Adım 2 (Unsur) · secim
    - _dünyada:_ `mount` → `modul_rafi` — Öğrenci Modül Rafı'ndan bir modül alıp Devre Tezgâhı'na takar; modül iletiye uyarsa sahne o unsurla canlanır. Yanlışta: tezgâhta boş yuva kalır, devre kıvılcım çıkarmaz; canlanan sahne başka bir olayı gösterir.
    - ✘ benzetme: Parça'nın kolu – (benzeyen yuvası boş) – hızlı gezinmesi — `E_PARTS`: Benzeyen yuvası boş kalmış; benzetme kurulamaz.
    - ✔ benzetme: Parça'nın kolu – bir arı – hızlı ve durmadan gezinmesi – gibi
    - ✘ benzetme: Parça'nın kolu – bir kaplumbağa – yavaş ve ağır ilerlemesi – gibi — `E_DRIFT`: Kaplumbağa yavaşlığı anlatır; kolun hızlı olduğu iletisi kayar.
  - Adım 3 (Örtük İfade) · kayit
    - _dünyada:_ `speak` → `fuar_mikrofonu` — Öğrenci Fuar Standı'ndaki mikrofona konuşur (kayıt yalnız cihazda); ziyaretçiler ve Harfi dinleyip tepki verir, yetişkin rubrikle onaylar. Yanlışta: canlanan sahne başka bir olayı gösterir.
    - _Sözlü ürün: yerel kayıt (isteğe bağlı) ya da yetişkin dinler; cihazda kalır._
    - **Alanlar:** Ziyaretçilere söyleyeceğin söz:
    - **Örnek cevap:** Parça'nın kolu, yapbozun üstünde bir arı gibi dolaşıyor.
    - ✘ kaplumbağa|salyangoz — `E_DRIFT`: Benzeyen yavaşlığı anlatıyor, ileti kaymış.
  - ⚡ **Devre:**
    - bağlam: standı gezen ziyaretçiler · fuar konuşması · amaç: robot kolun hızını akılda kalıcı anlatmak → **örtük** _(Ziyaretçi kolun hızını canlı bir resimle duyarsa standı daha iyi hatırlar.)_
    - çekirdek ileti: “Parça'nın kolu yapbozun üstünde hızla ve durmadan gezinir.” · korunacak: Parça | kol | yapboz
    - kullanılan unsur: benzetme (benzetilen: “Parça'nın kolu”, benzeyen: “bir arı”, ortak yön: “hızlı ve durmadan gezinmesi”, edat: “gibi”)
    - ürün (örtük): “Parça'nın kolu, yapbozun üstünde bir arı gibi dolaşıyor.”
    - başlangıçlar: Parça'nın kolu, yapbozun üstünde … gibi …
    - Devrede: Üç yuva dolunca standın ekranında yapbozun üstünde vızıldayarak gezinen bir kol belirir; lamba yanar.
    - ✘ bağlam “açık” sanılır — `E_CONTEXT`: Tanıtım konuşması için açık kadran ziyaretçiyi yakalamaz.
    - ✘ benzetme parçası benzeyen unutulur — `E_PARTS`: Benzeyen yuvası boşsa benzetme kurulmaz.
    - ✘ unsur benzetme (benzetilen: “Parça'nın kolu”, benzeyen: “bir kaplumbağa”, ortak yön: “yavaş ve ağır ilerlemesi”, edat: “gibi”) seçilir — `E_DRIFT`: Kaplumbağa yavaşlığı anlatır, ileti kayar.
- **Rubrik (otomatik puan yok; öğretmen/ebeveyn onayı):** Unsur: benzetmenin benzetilen (kol), benzeyen ve ortak yön (hız) parçaları sözde var.; İleti korunmuş: Parça'nın kolunun yapbozun üstünde hızla gezindiği korunmuş.; Bağlam: söz, ziyaretçilere yapılan stant konuşmasına uygun.
- **Yanlışta:** E_CONTEXT → L6: Bu bir tanıtım konuşması, güvenlik uyarısı değil; kadran örtükte olmalı ve kolun ne yaptığı korunmalı.; E_PARTS → L2: Benzeyen yuvası boş kalınca benzetme kurulmaz; kolu neye benzetiyorsan onu da söyle.; E_DRIFT → L2: Kaplumbağa yavaşlığı anlatır; ileti kolun hızlı olmasıydı, benzeyen bu yöne uymalı.
- **Kazanım:** T.K.6.21.a, T.K.6.21.b · yardım: full

### 056 · Azalan yardım · Lambanın ışığını kısmasını kişileştirmeyle stant konuşmasında söyleme

- **Metin:** D121 — fuar kartı: “Uykucu Gece Lambası”
- **Görev:** Gece lambanızı standa gelen ziyaretçilere sesli tanıtacaksın. Lambanın uyku saatinde ışığını yavaş yavaş kıstığını örtük bir sözle söyle: önce kadranı çevir, modülü raftan al, tezgâha tak. İpucu yalnız istersen açılır. İstersen sözünü kaydedebilirsin; kayıt yalnız bu cihazda kalır, istersen silebilirsin. Mikrofon kullanmak istemezsen sesli söyle, Fuar Hocası dinlesin.
- **Araç:** fuar_standi · **Adımlar:** Kadranı çevir → Modülü raftan al, tezgâha tak → Sözünü sesli söyle
- **Devre:** Kişileştirme modülünün iki yuvası vardır: insan dışı varlık ve insana özgü davranış. Varlık yuvasına bir insan konursa yuva kıvılcım çıkarmaz; insana özgü davranış yuvası boş kalırsa lamba yalnız söner. Lamba ve esneme yuvaya oturunca standın ekranında esneyerek ışığını kısan bir gece lambası belirir.
- **Çözüm:** Kadran: örtük. Kişileştirme: gece lambamız – esneyip. Söz: “Uyku saati gelince gece lambamız esneyip ışığını yavaş yavaş kısıyor.” Eşdeğer kişileştirmeler kabul edilir.
- **Kanıt:** cümle [1] (0 = başlık; 100+ = ikinci metin) — “ışığını kendiliğinden yavaş yavaş kısıyor”
- **Etkileşim (adimli) — cevap anahtarı:**
  - Adım 1 (Bağlam) · secim
    - _dünyada:_ `turn` → `baglam_kadrani` — Öğrenci Bağlam Kadranı'nı açık / örtük / ikisi konumuna çevirir ve gerekçe çarkını göbeğe takar; kadranın ucu sahnedeki okura dokunur, pano o kipe göre yeniden kurulur. Yanlışta: kadran ısınır, panodaki ziyaretçiler yanlış yöne yürür.
    - ✘ Açık: Lambayı tanıtmak, kutusundan çıkan bir kullanım yönergesini sırasıyla okumak demektir. — `E_CONTEXT`: Bu bir tanıtım konuşması; yönerge değil, ziyaretçinin aklında kalacak bir söz istenir.
    - ✘ Örtük: Lamba sözünü hiç söylemeden yalnız uykudan söz etmek yeter. — `E_CONTEXT`: Karar doğru ama gerekçe yanlış; örtük sözde de lamba ve ışığın kısılması korunmalıdır.
    - ✔ Örtük: Ziyaretçiye lambanın yumuşak geçişini sevimli bir resimle anlatmak akılda kalır.
  - Adım 2 (Unsur) · secim
    - _dünyada:_ `mount` → `modul_rafi` — Öğrenci Modül Rafı'ndan bir modül alıp Devre Tezgâhı'na takar; modül iletiye uyarsa sahne o unsurla canlanır. Yanlışta: zaten insan olan karakter Canlı Bahçe'de hiç değişmez; tezgâhta boş yuva kalır, devre kıvılcım çıkarmaz.
    - ✔ kişileştirme: gece lambamız – esneyip ışığını kısmak
    - ✘ kişileştirme: çocuk – esneyip yatağında yavaş yavaş uykuya dalmak — `E_HUMAN`: Çocuk zaten insandır; ona insana özgü esnemeyi vermek kişileştirme olmaz.
    - ✘ kişileştirme: oda – karanlık olmak — `E_PARTS`: Karanlık olmak insana özgü bir davranış değildir; insani yuva boş kalır.
  - Adım 3 (Örtük İfade) · kayit
    - _dünyada:_ `speak` → `fuar_mikrofonu` — Öğrenci Fuar Standı'ndaki mikrofona konuşur (kayıt yalnız cihazda); ziyaretçiler ve Harfi dinleyip tepki verir, yetişkin rubrikle onaylar. Yanlışta: ziyaretçiler panoya bakıp geçer, sahne renklenmez.
    - _Sözlü ürün: yerel kayıt (isteğe bağlı) ya da yetişkin dinler; cihazda kalır._
    - **Alanlar:** Ziyaretçilere söyleyeceğin söz:
    - **Örnek cevap:** Uyku saati gelince gece lambamız esneyip ışığını yavaş yavaş kısıyor.
    - ✘ ^Gece lambası uyku saati gelince ışığını yavaş yavaş kısar — `E_FLAT`: İleti düz söylenmiş, kişileştirme yok.
  - ⚡ **Devre:**
    - bağlam: standı gezen ziyaretçiler · fuar konuşması · amaç: lambanın yumuşak geçişini sevimli anlatmak → **örtük** _(Ziyaretçi lambanın yavaş yavaş kısılmasını sevimli bir resimle duyarsa ürünü daha iyi hatırlar.)_
    - çekirdek ileti: “Gece lambası uyku saati gelince ışığını yavaş yavaş kısar.” · korunacak: lamba | uyku saati | ışığını
    - kullanılan unsur: kişileştirme (varlık: “gece lambamız”, insana özgü: “esneyip”)
    - ürün (örtük): “Uyku saati gelince gece lambamız esneyip ışığını yavaş yavaş kısıyor.”
    - başlangıçlar: Uyku saati gelince gece lambamız …
    - Devrede: İki yuva dolunca standın ekranında esneyerek ışığını kısan bir gece lambası belirir; lamba yanar.
    - ✘ bağlam “açık” sanılır — `E_CONTEXT`: Tanıtım konuşması için açık kadran sevimli resmi kaybeder.
    - ✘ kişileştirme parçası insana özgü unutulur — `E_PARTS`: İnsana özgü davranış yuvası boş kalmış.
    - ✘ ürün: “Uyku saati gelince gece lambamız ışığını yavaş yavaş kısıyor.” — `E_FLAT`: Ürün düz kaldı, kişileştirme yok.
- **Rubrik (otomatik puan yok; öğretmen/ebeveyn onayı):** Unsur: kişileştirmenin varlığı (lamba) ve insana özgü davranışı sözde var.; İleti korunmuş: lambanın uyku saatinde ışığını yavaş yavaş kıstığı korunmuş.; Bağlam: söz, ziyaretçilere yapılan stant konuşmasına uygun.
- **Yanlışta:** E_CONTEXT → L6: Bu bir tanıtım konuşması; kadran örtükte olmalı ve lamba ile ışığın kısılması korunmalı.; E_HUMAN → L3: Çocuk zaten insan; kişileştirme lamba gibi insan dışı bir varlığa insana özgü bir davranış verir.; E_PARTS → L2: İnsana özgü davranış yuvası boş kaldı; “karanlık olmak” ya da yalnız ışığı kısmak insana özgü değildir.; E_FLAT → L2: Söz iletiyi veriyor ama düz; lambaya insana özgü bir davranış ver.
- **Kazanım:** T.K.6.21.a, T.K.6.21.b · yardım: on_request

### 057 · Hatalı devre · Ölçümü abartan stant sözünü bulup karşıtlıkla düzeltip sesli söyleme

- **Metin:** D122 — haber: “Karınca Robotlar Kutuları Taşıdı”
- **Görev:** Kulüp, karınca robotlarını tanıtırken ziyaretçilere söylenecek söz için iki öneri aldı: biri Kıvılcım'dan, biri Nil'den. Biri hatalı. Test lambasıyla hatalı öneriyi ve nedenini bul; sonra kadranı çevir, modülü raftan alıp tezgâha tak, doğru sözü sesli söyle. İpucu yalnız istersen açılır. İstersen sözünü kaydedebilirsin; kayıt yalnız bu cihazda kalır, istersen silebilirsin. Mikrofon kullanmak istemezsen sesli söyle, Fuar Hocası dinlesin.
- **Araç:** fuar_standi · **Adımlar:** İki öneriyi karşılaştır → Test lambasıyla hatalı öneriyi ve nedenini bul → Kadranı çevir, modülü raftan alıp tezgâha tak → Doğru sözü sesli söyle
- **Devre:** İki öneri stant tezgâhına konur. Kıvılcım'ınkinde sayıyla büyütülmüş bir yük vardır; Harfi'nin ekranında tek bir robotun dev bir kutuyu kaldırdığı yanlış resim belirir ve devre ısınır. Nil'inkinde karşıtlığın iki kutbu (minicik, koca kutular) doludur ve robotların birlikte çalıştığı korunur; lamba orada yanar.
- **Çözüm:** Hatalı öneri Kıvılcım'ın: ağırlık sayıyla büyütülmüş, robotların birlikte taşıdığı kaybolmuş. Doğrusu: kadran örtük; karşıtlık (minicik – koca kutular); “Karınca robotlarımız minicik ama koca kutuları birlikte taşıyor.”
- **Kanıt:** cümle [2, 3] (0 = başlık; 100+ = ikinci metin) — “kendilerinden çok daha büyük bir kutuyu”
- **Etkileşim (adimli) — cevap anahtarı:**
  - Adım 1 · secim
    - _dünyada:_ `test` → `test_lambasi` — Öğrenci test lambasını Harfi'nin ya da Kıvılcım'ın devresine tutar; hatalı devrede lamba kırmızı yanıp bozuk yuvayı gösterir, sağlam devrede yeşil yanar. Yanlışta: sokağın iki ucu aynı renkte kalır; kadran ısınır, panodaki ziyaretçiler yanlış yöne yürür.
    - ✘ Nil'in önerisi hatalı: minicik ile koca birbirinin karşıtı değildir. — `E_OPPOSE`: Minicik ile koca birbirinin karşıtı iki kavramdır; karşıtlık doğru kurulmuş.
    - ✘ Nil'in önerisi hatalı: bir fuar standında ziyaretçilere hiçbir zaman örtük söz söylenmez, her şey düz anlatılır. — `E_CONTEXT`: Stant konuşması ziyaretçiyi yakalamak için örtük olabilir; Nil'in kadranı doğru.
    - ✔ Kıvılcım'ın önerisi hatalı: yükü sayıyla büyütmüş, üstelik robotların kutuyu birlikte taşıdığı kaybolmuş.
    - _Gösterilen — Kıvılcım:_ Kadran: örtük Modül: abartma Söz: Karınca robotlarımız tek başına 500 kilogramlık kutuyu taşır!
    - _Gösterilen — Nil:_ Kadran: örtük Modül: karşıtlık — minicik / koca kutular Söz: Karınca robotlarımız minicik ama koca kutuları birlikte taşıyor.
  - Adım 2 (Bağlam) · secim
    - _dünyada:_ `turn` → `baglam_kadrani` — Öğrenci Bağlam Kadranı'nı açık / örtük / ikisi konumuna çevirir ve gerekçe çarkını göbeğe takar; kadranın ucu sahnedeki okura dokunur, pano o kipe göre yeniden kurulur. Yanlışta: kadran ısınır, panodaki ziyaretçiler yanlış yöne yürür; ölçüm panosu titreşir, kırmızı uyarı yanar.
    - ✔ Örtük: Ziyaretçi, küçük robotların büyük işini çarpıcı bir sözle daha iyi hatırlar.
    - ✘ Açık: Stant konuşması yalnız robotların boyunu ve ağırlığını sırasıyla sayan bir liste olmalı. — `E_CONTEXT`: Burada ölçüm bildirilmiyor, robotlar tanıtılıyor; örtük söz ziyaretçiyi yakalar.
    - ✘ Örtük: Ziyaretçiyi şaşırtmak için kutunun ağırlığı büyütülebilir. — `E_FACTBEND`: Kutunun ağırlığı bir ölçümdür; örtük konuşmada da ölçüm büyütülmez.
  - Adım 3 (Unsur) · secim
    - _dünyada:_ `mount` → `modul_rafi` — Öğrenci Modül Rafı'ndan bir modül alıp Devre Tezgâhı'na takar; modül iletiye uyarsa sahne o unsurla canlanır. Yanlışta: ölçüm panosu titreşir, kırmızı uyarı yanar; sokağın iki ucu aynı renkte kalır.
    - ✘ abartma: tek başına 500 kilogramlık kutuyu taşır — `E_FACTBEND`: Abartılan şey ağırlık, yani bir ölçüm; üstelik robotlar tek başına taşıyamıyor.
    - ✔ karşıtlık: minicik – koca kutular
    - ✘ karşıtlık: robotlar – birlikte — `E_OPPOSE`: Robotlar ile birlikte karşıt kavramlar değildir.
  - Adım 4 (Örtük İfade) · kayit
    - _dünyada:_ `speak` → `fuar_mikrofonu` — Öğrenci Fuar Standı'ndaki mikrofona konuşur (kayıt yalnız cihazda); ziyaretçiler ve Harfi dinleyip tepki verir, yetişkin rubrikle onaylar. Yanlışta: ölçüm panosu titreşir, kırmızı uyarı yanar.
    - _Sözlü ürün: yerel kayıt (isteğe bağlı) ya da yetişkin dinler; cihazda kalır._
    - **Alanlar:** Ziyaretçilere söyleyeceğin söz:
    - **Örnek cevap:** Karınca robotlarımız minicik ama koca kutuları birlikte taşıyor.
    - ✘ \d|kilo|tek başına — `E_FACTBEND`: Yük ya da güç sayıyla büyütülmüş.
  - ⚡ **Devre:**
    - bağlam: standı gezen ziyaretçiler · fuar konuşması · amaç: küçük robotların büyük işini akılda kalıcı anlatmak → **örtük** _(Küçük ile büyüğün yan yana durması ziyaretçinin aklında kalır; ölçüm ise büyütülmez.)_
    - çekirdek ileti: “Karınca robotlar küçük oldukları hâlde büyük kutuları birlikte taşır.” · korunacak: Karınca robot | kutu | birlikte
    - kullanılan unsur: karşıtlık (kutup 1: “minicik”, kutup 2: “koca kutular”)
    - ürün (örtük): “Karınca robotlarımız minicik ama koca kutuları birlikte taşıyor.”
    - başlangıçlar: Karınca robotlarımız … ama …
    - Devrede: İki kutup dolunca standın ekranında koca bir kutuyu birlikte taşıyan minicik robotlar belirir; lamba yanar.
    - ✘ bağlam “açık” sanılır — `E_CONTEXT`: Tanıtım konuşması için açık kadran ziyaretçiyi yakalamaz.
    - ✘ ürün: “Karınca robotlarımız tek başına 500 kilogramlık kutuyu taşır!” — `E_FACTBEND`: Ağırlık sayıyla büyütülerek bükülmüş.
    - ✘ karşıtlık parçası kutup 2 “ama” yapılır — `E_OPPOSE`: Ama bir bağlantı sözüdür, kutup olamaz.
- **Rubrik (otomatik puan yok; öğretmen/ebeveyn onayı):** Unsur: karşıtlığın iki karşıt kutbu (minicik ve koca) sözde var.; İleti korunmuş: robotların kutuyu birlikte taşıdığı korunmuş, ağırlık büyütülmemiş.; Bağlam: söz, ziyaretçilere yapılan stant konuşmasına uygun.
- **Yanlışta:** E_OPPOSE → L4: Minicik ile koca karşıt kavramlardır; robotlar ile birlikte ise karşıt değildir.; E_CONTEXT → L6: Stant konuşması robotları tanıtır, ölçüm listesi değildir; örtük söz bu bağlama uyar.; E_FACTBEND → L4: Kutunun ağırlığı ve robotların gücü ölçülen bilgilerdir; sayıyla büyütülürse ziyaretçi yanılır.
- **Kazanım:** T.K.6.21.a, T.K.6.21.b · yardım: on_request

### 058 · Bağımsız · Rehber robotun işini mecazla stant konuşmasında sesli söyleme

- **Metin:** D123 — diyalog: “Müzedeki Yol Gösterici”
- **Görev:** Müzedeki rehber robotu fuarda ziyaretçilere sesli tanıtacaksın. Robotun kaybolan ziyaretçilere yol bulduğunu örtük bir sözle söyle: önce bağlamı belirle ve kullanacağın unsuru Modül Rafı'ndan al. İstersen sözünü kaydedebilirsin; kayıt yalnız bu cihazda kalır, istersen silebilirsin. Mikrofon kullanmak istemezsen sesli söyle, Fuar Hocası dinlesin.
- **Araç:** fuar_standi · **Adımlar:** Bağlamı belirle → Unsuru Modül Rafı'ndan al, tezgâha tak → Sözünü sesli söyle
- **Devre:** Mecaz modülünde sözcük yuvası ile gerçek ve mecaz anlam yuvaları vardır. “Pusula” sözcüğü mecaz anlamıyla yuvaya oturunca standın ekranında kaybolan bir ailenin önünde yol gösteren robot belirir. Anlamı uymayan bir Kese kartı takılırsa ekranda ilgisiz bir resim çıkar; düz söz söylenirse ekran soluk kalır.
- **Çözüm:** Kadran: örtük. Mecaz: pusula (yön gösteren alet → yol gösteren). Söz: “Rehber robot, müzede kaybolan ziyaretçilerin pusulası oluyor.” Eşdeğer örtük sözler kabul edilir.
- **Kanıt:** cümle [2, 4] (0 = başlık; 100+ = ikinci metin) — “müzede kaybolan bir aileyi çıkış kapısına o götürmüş”
- **Etkileşim (adimli) — cevap anahtarı:**
  - Adım 1 (Bağlam) · secim
    - _dünyada:_ `turn` → `baglam_kadrani` — Öğrenci Bağlam Kadranı'nı açık / örtük / ikisi konumuna çevirir ve gerekçe çarkını göbeğe takar; kadranın ucu sahnedeki okura dokunur, pano o kipe göre yeniden kurulur. Yanlışta: kadran ısınır, panodaki ziyaretçiler yanlış yöne yürür.
    - ✘ Açık: Fuarda yapılan her konuşma bir yol tarifi gibi düz olmalı. — `E_CONTEXT`: Bu bir tanıtım konuşmasıdır, yol tarifi değil; örtük söz ziyaretçiyi yakalar.
    - ✔ Örtük: Tanıtım konuşması, robotun ne kadar yardımcı olduğunu akılda kalan bir sözle vermeli.
    - ✘ Örtük: Robotun müzede ne iş yaptığını söylemek gerekmez, ziyaretçilerin hoşuna gidecek güzel bir söz yeter. — `E_CONTEXT`: Karar doğru ama gerekçe yanlış; örtük sözde de robotun ziyaretçilere yol bulduğu korunmalıdır.
  - Adım 2 (Unsur) · secim
    - _dünyada:_ `mount` → `modul_rafi` — Öğrenci Modül Rafı'ndan bir modül alıp Devre Tezgâhı'na takar; modül iletiye uyarsa sahne o unsurla canlanır. Yanlışta: Kese kartı yanlış resmi canlandırır, karakter itiraz eder; zaten insan olan karakter Canlı Bahçe'de hiç değişmez; ölçüm panosu titreşir, kırmızı uyarı yanar.
    - ✘ deyim: gözden düşmek (eskiden gördüğü ilgiyi ve değeri yitirmek) — `E_MISUSE`: Bu deyim değer yitirmektir; robotun yol göstermesi iletisine uymaz.
    - ✘ kişileştirme: Can – ziyaretçilere sabırla yol göstermek — `E_HUMAN`: Can bir insandır; ona insana özgü davranış vermek kişileştirme olmaz.
    - ✔ mecaz: pusula (gerçek: yön gösteren alet; mecaz: yol gösteren, yön bulduran)
    - ✘ abartma: robot müzedeki herkesi tek bir saniyede salonuna götürür — `E_FACTBEND`: Süre bir ölçümdür; saniyeyle abartılarak bükülmez.
  - Adım 3 (Örtük İfade) · kayit
    - _dünyada:_ `speak` → `fuar_mikrofonu` — Öğrenci Fuar Standı'ndaki mikrofona konuşur (kayıt yalnız cihazda); ziyaretçiler ve Harfi dinleyip tepki verir, yetişkin rubrikle onaylar. Yanlışta: Kese kartı yanlış resmi canlandırır, karakter itiraz eder.
    - _Sözlü ürün: yerel kayıt (isteğe bağlı) ya da yetişkin dinler; cihazda kalır._
    - **Alanlar:** Ziyaretçilere söyleyeceğin söz:
    - **Örnek cevap:** Rehber robot, müzede kaybolan ziyaretçilerin pusulası oluyor.
    - ✘ gözden düş — `E_MISUSE`: Deyimin anlamı iletiye hiç uymuyor.
  - ⚡ **Devre:**
    - bağlam: standı gezen ziyaretçiler · fuar konuşması · amaç: rehber robotun ziyaretçilere yardımını anlatmak → **örtük** _(Tanıtım konuşması ziyaretçinin aklında kalmalı; robotu bir pusula gibi anlatmak bunu sağlar.)_
    - çekirdek ileti: “Rehber robot müzede kaybolan ziyaretçilere aradıkları salonu ve çıkışı bulduruyor.” · korunacak: Rehber robot | müze | ziyaretçi
    - kullanılan unsur: mecaz (sözcük: “pusulası”, gerçek anlam: “yön gösteren alet”, mecaz anlam: “yol gösteren, yön bulduran kimse ya da şey”)
    - ürün (örtük): “Rehber robot, müzede kaybolan ziyaretçilerin pusulası oluyor.”
    - Devrede: Sözcük mecaz anlamıyla yuvaya oturunca standın ekranında kaybolan bir aileye yol gösteren robot belirir; lamba yanar.
    - ✘ bağlam “açık” sanılır — `E_CONTEXT`: Tanıtım konuşması için açık kadran ziyaretçiyi yakalamaz.
    - ✘ unsur deyim (deyim: “gözden düşmek”, anlam: “eskiden gördüğü ilgiyi ve değeri yitirmek”) seçilir — `E_MISUSE`: Değer yitirmek, yol göstermek demek değildir.
    - ✘ ürün: “Rehber robot müzede kaybolan ziyaretçilere yol gösteriyor.” — `E_FLAT`: Ürün düz kaldı, mecaz sözcük yok.
- **Rubrik (otomatik puan yok; öğretmen/ebeveyn onayı):** Unsur: seçilen unsur (mecaz) sözde doğru kurulmuş; sözcük mecaz anlamıyla kullanılmış.; İleti korunmuş: rehber robotun müzede kaybolan ziyaretçilere yol bulduğu korunmuş.; Bağlam: söz, ziyaretçilere yapılan stant konuşmasına uygun.
- **Yanlışta:** E_CONTEXT → L6: Bu bir tanıtım konuşması; kadran örtükte olmalı ve robotun yol bulduğu korunmalı.; E_MISUSE → L5: “Gözden düşmek” değer yitirmektir; robot ise ziyaretçilere yol gösteriyor.; E_HUMAN → L3: Can insan; kişileştirme insan dışı bir varlığa insana özgü davranış verir.; E_FACTBEND → L4: Robotun ne kadar sürede götürdüğü bir ölçümdür; uydurulan sayıyla büyütülmez.; E_FLAT → L2: Söz iletiyi veriyor ama düz; robotun işini mecaz bir sözcükle örtük söyle.
- **Kazanım:** T.K.6.21.a, T.K.6.21.b · yardım: none

### 059 · Transfer · Günlükteki bilgiyi kapanış duyurusunda konuşturmayla sesli söyleme

- **Metin:** D124 — günlük: “Defterci'nin Anı Defteri Turu”
- **Görev:** Fuarın kapanışında ziyaretçilere kısa bir duyuru yapılacak: çıkıştaki anı defterini hatırlatman gerekiyor. Bağlamı belirle, unsuru yaz ve duyuruyu örtük bir sözle sesli söyle. İstersen sözünü kaydedebilirsin; kayıt yalnız bu cihazda kalır, istersen silebilirsin. Mikrofon kullanmak istemezsen sesli söyle, Fuar Hocası dinlesin.
- **Araç:** fuar_standi · **Adımlar:** Bağlamı belirle → Unsuru yaz → Duyuruyu sesli söyle
- **Devre:** Konuşturma modülünün iki yuvası vardır: varlık ve tırnak içindeki söz. Söz yuvası boş kalırsa defter yalnız orada durur, kimse ona bakmaz. Anı defteri ve sözü yuvaya oturunca salonun ekranında ziyaretçilere seslenen bir defter belirir; lamba yanar.
- **Çözüm:** Kadran: örtük. Konuşturma: anı defteri – “Eve dönmeden bana iki satır yazın, sayfalarım sizi bekliyor!” Söz: “Çıkıştaki anı defteri size sesleniyor: …” Eşdeğer konuşturmalar kabul edilir.
- **Kanıt:** cümle [3] (0 = başlık; 100+ = ikinci metin) — “çıkış kapısının yanındaki masaya bıraktı”
- **Etkileşim (adimli) — cevap anahtarı:**
  - Adım 1 (Bağlam) · secim
    - _dünyada:_ `turn` → `baglam_kadrani` — Öğrenci Bağlam Kadranı'nı açık / örtük / ikisi konumuna çevirir ve gerekçe çarkını göbeğe takar; kadranın ucu sahnedeki okura dokunur, pano o kipe göre yeniden kurulur. Yanlışta: kadran ısınır, panodaki ziyaretçiler yanlış yöne yürür.
    - ✘ Açık: Kapanışta yapılan her duyuru bir güvenlik notu gibi okunmalı. — `E_CONTEXT`: Bu duyuru bir uyarı değil, sevimli bir hatırlatmadır; örtük söz dikkat çeker.
    - ✔ Örtük: Kapanış duyurusu yorgun ziyaretçinin dikkatini sevimli bir sözle deftere çekmeli.
    - ✘ Örtük: Duyuruda defterin çıkışta olduğu söylenmese de olur, ziyaretçiler defteri kendileri arayıp bulur. — `E_CONTEXT`: Karar doğru ama gerekçe yanlış; örtük sözde de defterin çıkışta olduğu korunmalıdır.
  - Adım 2 (Unsur) · yazma
    - _dünyada:_ `type` → `devre_tezgahi` — Parçalar Devre Tezgâhı'nın yuvalarına takılır ya da yazılır; yuvalar dolunca devre kıvılcım çıkarır ve lamba yanar. Yanlışta: nesne davranır ama konuşma balonu boş kalır.
    - **Alanlar:** Kullanacağın unsur ve parçaları:
    - **Örnek cevap:** konuşturma: anı defteri (varlık) – “Eve dönmeden bana iki satır yazın, sayfalarım sizi bekliyor!” (söz)
    - ✘ ^konuşturma$ — `E_SPEAK`: Deftere verilecek söz yazılmamış.
  - Adım 3 (Örtük İfade) · kayit
    - _dünyada:_ `speak` → `fuar_mikrofonu` — Öğrenci Fuar Standı'ndaki mikrofona konuşur (kayıt yalnız cihazda); ziyaretçiler ve Harfi dinleyip tepki verir, yetişkin rubrikle onaylar. Yanlışta: ziyaretçiler panoya bakıp geçer, sahne renklenmez.
    - _Sözlü ürün: yerel kayıt (isteğe bağlı) ya da yetişkin dinler; cihazda kalır._
    - **Alanlar:** Duyurun:
    - **Örnek cevap:** Çıkıştaki anı defteri size sesleniyor: “Eve dönmeden bana iki satır yazın, sayfalarım sizi bekliyor!”
    - ✘ ^Çıkmadan önce — `E_FLAT`: Duyuru düz söylenmiş, konuşturma yok.
  - ⚡ **Devre:**
    - bağlam: fuardan ayrılan ziyaretçiler · duyuru · amaç: ziyaretçilere anı defterini hatırlatmak → **örtük** _(Kapanışta yorgun ziyaretçinin dikkatini çekmek için konuşan bir defter sevimli ve akılda kalıcıdır.)_
    - çekirdek ileti: “Fuardan çıkmadan önce çıkıştaki anı defterine fuarla ilgili birkaç söz yazın.” · korunacak: anı defteri | çıkış
    - kullanılan unsur: konuşturma (varlık: “anı defteri”, söz: “Eve dönmeden bana iki satır yazın, sayfalarım sizi bekliyor!”)
    - ürün (örtük): “Çıkıştaki anı defteri size sesleniyor: “Eve dönmeden bana iki satır yazın, sayfalarım sizi bekliyor!””
    - Devrede: Varlık ve söz yuvaya oturunca salonun ekranında ziyaretçilere seslenen bir defter belirir; lamba yanar.
    - ✘ bağlam “açık” sanılır — `E_CONTEXT`: Hatırlatma duyurusu için açık kadran dikkat çekmez.
    - ✘ konuşturma parçası söz unutulur — `E_SPEAK`: Söz yuvası boşsa defter konuşmaz.
    - ✘ ürün: “Çıkmadan önce çıkıştaki anı defterine birkaç söz yazın.” — `E_FLAT`: Ürün düz kaldı, konuşturma yok.
- **Rubrik (otomatik puan yok; öğretmen/ebeveyn onayı):** Unsur: konuşturmanın varlığı (defter) ve ona verilen söz duyuruda var.; İleti korunmuş: anı defterinin çıkışta olduğu ve ona birkaç söz yazılabileceği korunmuş.; Bağlam: söz, fuar kapanışında ziyaretçilere yapılan bir duyuruya uygun.
- **Yanlışta:** E_CONTEXT → L6: Kapanış duyurusu sevimli bir hatırlatmadır; kadran örtükte olmalı ve defterin çıkışta olduğu korunmalı.; E_SPEAK → L3: Konuşturmada deftere bir söz vermelisin; yalnız unsurun adı yetmez.; E_FLAT → L2: Duyuru iletiyi veriyor ama düz; defteri konuşturarak örtük söyle.
- **Kazanım:** T.K.6.21.a, T.K.6.21.b · yardım: none


## 11 · Söz Mühendisliği: Yaz ve Söyle

Tema: 5 Bilim ve Teknoloji · Kodlar: T.K.6.21, T.Y.6.16

### 060 · Model (Ilgın gösterir) · Aynı iletiyi yazılı afiş için benzetmeyle örtük ifadeye çevirme (Ilgın Hanım gösterir; aynı ileti sonra Harfi'ye sözlü açıklanacak)

- **Metin:** D200 — diyalog: “Boya Kalemlerini Dizen Robot Filiz”
- **Görev:** Ilgın Hanım, Filiz'in fuar afişi için devreyi kuruyor ve sesli düşünüyor: "Afiş ziyaretçinin dikkatini çekmeli; iletimiz Filiz'in kalemleri hiç yorulmadan dizmesi. Bunu bir benzetmeyle söyleyebilirim." Sen Modül Rafı'ndan uygun unsuru al, tezgâha tak, sonra afişe yazılacak cümleyi meydan panosuna as.
- **Araç:** devre_tezgahi · **Adımlar:** Fuar kartını oku. → Modül Rafı'ndan unsuru al, tezgâha tak. → Devre Tezgâhı'ndan çıkan afiş cümlesini meydan panosuna as. → Lambanın yanmasını izle.
- **Devre:** Benzetme modülü tezgâha konunca üç yuva açılır: benzetilen, benzeyen, ortak yön. Benzeyen yuvası boş kalırsa devre kıvılcım çıkarmaz; düz cümle takılırsa afiş soluk kalır; sayıyı abartan modül takılınca lamba kırmızı yanar. Doğru cümlede lamba yeşil yanar ve afişte Filiz'in çevresinde arı çizgileri belirir.
- **Çözüm:** Unsur: benzetme (benzetilen Filiz, benzeyen çalışkan bir arı, ortak yön hiç durmadan çalışması). Afiş cümlesi: "Filiz, çalışkan bir arı gibi sınıftaki her kalemi kendi rengine yerleştiriyor." İleti (Filiz, kalemler) korunur; sayı abartılmaz.
- **Kanıt:** cümle [1, 4] (0 = başlık; 100+ = ikinci metin) — “hiç yorulmadan çalıştığını”
- **Etkileşim (adimli) — cevap anahtarı:**
  - Adım 1 (Unsur) · secim
    - _dünyada:_ `plug` → `devre_tezgahi` — Parçalar Devre Tezgâhı'nın yuvalarına takılır ya da yazılır; yuvalar dolunca devre kıvılcım çıkarır ve lamba yanar. Yanlışta: ziyaretçiler panoya bakıp geçer, sahne renklenmez; ölçüm panosu titreşir, kırmızı uyarı yanar.
    - ✔ Benzetme: Filiz'i hiç durmadan çalışan bir arıya benzetmek
    - ✘ Düz cümle: 'Filiz kalemleri diziyor.' cümlesini afişe olduğu gibi yazmak — `E_FLAT`: Bu cümle düz; afiş ziyaretçinin dikkatini çekecek örtük bir ifade istiyor.
    - ✘ Abartma: 'Filiz bir saniyede bin kalem dizer.' diyerek sayıyı büyütmek — `E_FACTBEND`: Kalem sayısı bir ölçümdür; sayıyı abartmak bilgiyi bozar.
  - Adım 2 (Örtük İfade) · secim
    - _dünyada:_ `hang` → `meydan_panosu` — Cümle Fuar Meydanı'nın panosuna asılır ya da yazılır; söz panoda canlanır, ziyaretçiler durup bakar ve mahalleye renk dalgası yayılır. Yanlışta: canlanan sahne başka bir olayı gösterir; ziyaretçiler panoya bakıp geçer, sahne renklenmez.
    - ✔ Filiz, çalışkan bir arı gibi sınıftaki her kalemi kendi rengine yerleştiriyor.
    - ✘ Çalışkan bir arı gibi vızıldayan Filiz, sınıftaki çiçeklerden bal topluyor. — `E_DRIFT`: Filiz bal toplamıyor; kalemleri dizme iletisi kaybolmuş.
    - ✘ Filiz sınıftaki bütün kalemleri diziyor. — `E_FLAT`: Bu cümlede hiçbir örtük unsur yok; afişte dikkat çekmez.
  - ⚡ **Devre:**
    - bağlam: fuar ziyaretçileri · afiş · amaç: Filiz'in yorulmadan çalıştığını akılda kalıcı anlatmak → **örtük** _(Afiş ziyaretçinin dikkatini çekmeli; kalem sayıları stantta ayrıca açık yazılır.)_
    - çekirdek ileti: “Filiz hiç yorulmadan sınıftaki bütün kalemleri renklerine göre diziyor.” · korunacak: Filiz | kalem
    - kullanılan unsur: benzetme (benzetilen: “Filiz”, benzeyen: “çalışkan bir arı”, ortak yön: “hiç durmadan çalışması”, edat: “gibi”)
    - ürün (örtük): “Filiz, çalışkan bir arı gibi sınıftaki her kalemi kendi rengine yerleştiriyor.”
    - başlangıçlar: Filiz, … gibi …
    - Devrede: Üç yuva dolunca lamba yanar; afişte Filiz'in çevresinde vızıldayan arı çizgileri belirir.
    - ✘ benzetme parçası benzeyen unutulur — `E_PARTS`: Benzeyen yuvası boş kalırsa Filiz neye benzetildiği belli olmaz.
    - ✘ ürün: “Filiz sınıftaki bütün kalemleri diziyor.” — `E_FLAT`: Bu cümle düz; afiş örtük bir ifade istiyor.
- **Yanlışta:** E_PARTS → L2: Unsurun bir yuvası boş kaldı. Bütün parçalar (ör. benzetilen, benzeyen, ortak yön; varlık ve söz) birlikte olmalı.; E_FLAT → L2: Cümlen hâlâ düz. Burada bağlam örtük bir ifade istiyor; bir unsur seç ve bütün parçalarını kullan.; E_FACTBEND → L4: Ölçüm, sayı ve bilimsel bilgi abartılmaz; onlar her zaman açık ve doğru yazılır.; E_DRIFT → L2: Örtük ifaden iletiyi kaydırdı; okur başka bir şey anlıyor. Korunacak öğeler örtük cümlede de kalmalı.
- **Kazanım:** T.Y.6.16.a, T.Y.6.16.b · yardım: full

### 061 · Rehberli · Aynı iletiyi Harfi'ye sözlü ve açık anlatma: deyimli sözü açık söyleme

- **Metin:** D200 — diyalog: “Boya Kalemlerini Dizen Robot Filiz”
- **Görev:** Aynı iletiyi bu kez Harfi'ye sesli anlatacaksın. Harfi, Kerem'in 2. cümlesindeki sözü duyunca ekranına çırpılan bir halı çizdi. Önce Bağlam Kadranı'nı çevir, sonra Kerem'in sözünü Harfi'ye açık söyle. Kaydın yalnız bu cihazda kalır; istersen silebilirsin.
- **Araç:** fuar_standi · **Adımlar:** 2. cümleyi oku. → Bağlam Kadranı'nı çevir ve gerekçe çarkını göbeğine tak. → İletiyi Harfi'ye sesli ve açık söyle.
- **Devre:** Kerem'in sözü Harfi'nin ekranına harfiyen düşer: çırpılan bir halı belirir. Kadran örtük konumdaysa Harfi'nin ekranı ısınır. Sözünde deyim kalırsa halı silinmez; iletinin bir öğesi (Filiz, kutular, çabukluk) eksikse ekran yarım kalır. Açık ve tam söz söylenince halı silinir, yerine kutuları hızla dolaşan Filiz belirir.
- **Çözüm:** Kadran açık (dinleyen Harfi). Örnek söz: "Harfi, Filiz dün sabah sınıftaki kalem kutularını hiç duraksamadan, çabucak dolaştı." Filiz, kalem kutuları ve çabukluk korunur; "bir çırpıda" tekrar edilmez.
- **Kanıt:** cümle [2] (0 = başlık; 100+ = ikinci metin) — “öyle bir çırpıda dolaştı”
- **Etkileşim (adimli) — cevap anahtarı:**
  - Adım 1 (Bağlam) · secim
    - _dünyada:_ `turn` → `baglam_kadrani` — Öğrenci Bağlam Kadranı'nı açık / örtük / ikisi konumuna çevirir ve gerekçe çarkını göbeğe takar; kadranın ucu sahnedeki okura dokunur, pano o kipe göre yeniden kurulur. Yanlışta: kadran ısınır, panodaki ziyaretçiler yanlış yöne yürür.
    - ✔ Açık: Harfi her sözü harfiyen anlar; iletiyi ona doğrudan söylemeliyim.
    - ✘ Örtük: Harfi'yi güldürmek için sözüme başka bir deyim daha eklemeliyim. — `E_CONTEXT`: Harfi deyimleri harfiyen anlar; yeni bir deyim onu yine şaşırtır.
    - ✘ Açık: Çünkü fuar standında hiçbir dinleyiciye deyim söylenmez, bu kural herkes için geçerlidir. — `E_CONTEXT`: Karar doğru ama gerekçe yanlış; stantta ziyaretçilere örtük söz söylenebilir.
  - Adım 2 (Açık İfade) · kayit
    - _dünyada:_ `speak` → `fuar_mikrofonu` — Öğrenci Fuar Standı'ndaki mikrofona konuşur (kayıt yalnız cihazda); ziyaretçiler ve Harfi dinleyip tepki verir, yetişkin rubrikle onaylar. Yanlışta: örtük parça kaldığı için Harfi'nin ekranına yine harfiyen resim düşer; Harfi harfiyen resmi büyütür ve başını kaşır.
    - _Sözlü ürün: yerel kayıt (isteğe bağlı) ya da yetişkin dinler; cihazda kalır._
    - **Alanlar:** Harfi'ye söyleyeceğin açık cümle
    - **Örnek cevap:** Harfi, Filiz dün sabah sınıftaki kalem kutularını hiç duraksamadan, çabucak dolaştı.
    - ✘ çırpıda — `E_STILLFIG`: Deyim sözünde kaldı; Harfi yine halı çizer.
    - ✘ halı — `E_LITERAL`: Halı çırpmak iletinin parçası değil; harfiyen okuma.
  - ⚡ **Devre:**
    - bağlam: Harfi · fuar konuşması · amaç: Harfi'ye Kerem'in sözündeki iletiyi doğru anlatmak → **açık** _(Harfi her sözü harfiyen anlar; ona ileti doğrudan söylenmeli.)_
    - çekirdek ileti: “Filiz sabah kalem kutularını hiç duraksamadan, çabucak dolaştı.” · korunacak: Filiz | kutu | çabucak
    - örtük kaynak (cümle 2): “öyle bir çırpıda dolaştı” = deyim (deyim: “bir çırpıda”, anlam: “hiç duraksamadan, çabucak”)
    - ürün (açık): “Harfi, Filiz dün sabah sınıftaki kalem kutularını hiç duraksamadan, çabucak dolaştı.”
    - başlangıçlar: Harfi, Filiz dün sabah …
    - Devrede: Sözün kadrana uyarsa Harfi'nin ekranındaki halı silinir; yerine kutuları hızla dolaşan Filiz belirir.
    - ✘ ürün: “Filiz kutuları öyle bir çırpıda dolaştı.” — `E_STILLFIG`: Deyim sözde kaldı; Harfi yine halı çizer.
    - ✘ ürün: “Filiz dün sabah bir halıyı çırptı.” — `E_LITERAL`: Halı çırpmak Kerem'in iletisi değil; söz harfiyen okunmuş.
    - ✘ bağlam “örtük” sanılır — `E_CONTEXT`: Dinleyen Harfi; ona örtük söz söylenmez.
- **Rubrik (otomatik puan yok; öğretmen/ebeveyn onayı):** İletinin öğeleri (Filiz, kalem kutuları, çabucak dolaşma) sözünde var.; Sözün açık; deyim ya da örtük parça kalmadı.; Bağlama uygun: dinleyen Harfi olduğu için doğrudan söyledin.
- **Yanlışta:** E_STILLFIG → L1: Açıklarken örtük parçayı tekrar ettin. Deyimin ya da benzetmenin yerine iletinin kendisini yaz.; E_LITERAL → L1: Sözü harfiyen okudun; sözcüklerin resmine baktın. Asıl iletiyi bul: kim, ne yaptı, nasıl?; E_CONTEXT → L6: Bağlama uymayan bir karar verdin. Kim okuyacak ya da dinleyecek, nerede, ne amaçla? Yönerge, rapor ve ölçüm açık; afiş ve tanıtım örtük olabilir.
- **Kazanım:** T.K.6.21.b · yardım: full

### 062 · Azalan yardım · Stant konuşmasında iletiyi konuşturmayla örtük söyleme

- **Metin:** D201 — buluş defteri: “Kazı Havuzunda Tarayıcı Robot Pusula”
- **Görev:** Pusula'yı fuar standında ziyaretçilere tanıtacaksın. Konuşmanı kazı havuzundan çıkan eski bir taş kabın ağzından açmak istiyorsun. Bağlam Kadranı'nı çevir, Modül Rafı'ndan unsuru al, tezgâha tak ve stant sözünü sesli söyle. Kaydın yalnız bu cihazda kalır; istersen silebilirsin.
- **Araç:** fuar_standi · **Adımlar:** Buluş defterini oku. → Bağlam Kadranı'nı çevir. → Unsuru Modül Rafı'ndan al, tezgâha tak. → Stant sözünü sesli söyle.
- **Devre:** Konuşturma modülü tezgâha konunca iki yuva açılır: varlık ve söz. Söz yuvası boş kalırsa taş kabın üstündeki konuşma balonu boş kalır ve devre kıvılcım çıkarmaz. Anlamı iletiye uymayan Kese kartı takılınca ziyaretçi kartında yanlış resim belirir. Kadran açık konumdaysa stant ışığı söner. Doğru sözde balon dolar, lamba yanar.
- **Çözüm:** Kadran örtük (stant açılışı). Unsur: konuşturma (varlık eski taş kap, söz tırnak içinde). Örnek söz: "Kazı havuzundaki eski taş kap seslendi: “Pusula sayesinde ziyaretçiler taş aletleri artık dikkatle izliyor!”" Pusula, taş aletler ve ziyaretçiler korunur; sayı abartılmaz.
- **Kanıt:** cümle [1, 2] (0 = başlık; 100+ = ikinci metin) — “taş aleti ışıkla tarıyor”
- **Etkileşim (adimli) — cevap anahtarı:**
  - Adım 1 (Bağlam) · secim
    - _dünyada:_ `turn` → `baglam_kadrani` — Öğrenci Bağlam Kadranı'nı açık / örtük / ikisi konumuna çevirir ve gerekçe çarkını göbeğe takar; kadranın ucu sahnedeki okura dokunur, pano o kipe göre yeniden kurulur. Yanlışta: kadran ısınır, panodaki ziyaretçiler yanlış yöne yürür; ölçüm panosu titreşir, kırmızı uyarı yanar.
    - ✔ Örtük: Stant konuşmasının ilk cümlesi ziyaretçinin ilgisini çekmeli; ileti korunarak örtük söylenebilir.
    - ✘ Açık: Stantta yalnız ölçüm sonuçları okunur. — `E_CONTEXT`: Ölçümler raporda; stant sözü ziyaretçiyi karşılar ve örtük olabilir.
    - ✘ Örtük: Pusula'nın taradığı alet sayısını olduğundan çok daha büyük söyleyerek ziyaretçileri şaşırtmalıyım. — `E_FACTBEND`: Sayılar abartılmaz; örtüklük sayıyı bükerek değil bir unsurla kurulur.
  - Adım 2 (Unsur) · secim
    - _dünyada:_ `mount` → `modul_rafi` — Öğrenci Modül Rafı'ndan bir modül alıp Devre Tezgâhı'na takar; modül iletiye uyarsa sahne o unsurla canlanır. Yanlışta: Kese kartı yanlış resmi canlandırır, karakter itiraz eder; ziyaretçiler panoya bakıp geçer, sahne renklenmez.
    - ✔ Konuşturma: eski taş kaba tırnak içinde bir söz söylet.
    - ✘ Deyim: 'kulak asmamak' kartı (söyleneni önemsememek, dikkate almamak) — `E_MISUSE`: Ziyaretçiler Pusula'yı önemsiyor; bu kartın anlamı tam tersini söyler.
    - ✘ Düz cümle: 'Pusula taş aletleri tanıtıyor.' sözünü olduğu gibi söyle. — `E_FLAT`: Düz cümle taş kabı konuşturmaz; istenen örtük açılış yok.
  - Adım 3 (Örtük İfade) · kayit
    - _dünyada:_ `speak` → `fuar_mikrofonu` — Öğrenci Fuar Standı'ndaki mikrofona konuşur (kayıt yalnız cihazda); ziyaretçiler ve Harfi dinleyip tepki verir, yetişkin rubrikle onaylar. Yanlışta: ziyaretçiler panoya bakıp geçer, sahne renklenmez.
    - _Sözlü ürün: yerel kayıt (isteğe bağlı) ya da yetişkin dinler; cihazda kalır._
    - **Alanlar:** Stant sözün (taş kabın ağzından)
    - **Örnek cevap:** Kazı havuzundaki eski taş kap seslendi: “Pusula sayesinde ziyaretçiler taş aletleri artık dikkatle izliyor!”
    - ✘ Pusula taş aletleri tanıtıyor — `E_FLAT`: Söz düz kalmış; taş kap konuşmuyor.
  - ⚡ **Devre:**
    - bağlam: fuar ziyaretçileri · fuar konuşması · amaç: Pusula'nın taş aletleri ilgi çekici gösterdiğini tanıtmak → **örtük** _(Stant konuşmasının ilk cümlesi dinleyenin ilgisini çekmeli; sayılar raporda açık yazılacak.)_
    - çekirdek ileti: “Pusula taş aletleri ziyaretçilere ilgi çekici biçimde gösteriyor.” · korunacak: Pusula | taş alet | ziyaretçi
    - kullanılan unsur: konuşturma (varlık: “eski taş kap”, söz: “Pusula sayesinde ziyaretçiler taş aletleri artık dikkatle izliyor”)
    - ürün (örtük): “Kazı havuzundaki eski taş kap seslendi: “Pusula sayesinde ziyaretçiler taş aletleri artık dikkatle izliyor!””
    - başlangıçlar: Kazı havuzundaki … seslendi: “…”
    - Devrede: Varlık ve söz yuvaları dolunca taş kabın üstünde bir konuşma balonu açılır; söz tırnak içinde değilse balon boş kalır.
    - ✘ konuşturma parçası söz unutulur — `E_SPEAK`: Söz yuvası boşsa taş kap konuşmuyor; konuşturma kurulmaz.
    - ✘ ürün: “Pusula taş aletleri ziyaretçilere tanıtıyor.” — `E_FLAT`: Bu söz düz; stant açılışı örtük bir ifade istiyordu.
    - ✘ bağlam “açık” sanılır — `E_CONTEXT`: Stant açılışı ziyaretçiyi karşılar; örtük söz uygundur.
- **Rubrik (otomatik puan yok; öğretmen/ebeveyn onayı):** Unsur: taş kap tırnak içinde bir söz söylüyor (konuşturmanın iki parçası tam).; İleti korunmuş: Pusula, taş aletler ve ziyaretçiler sözünde var.; Bağlama uygun: stant açılışı için örtük; sayı ya da ölçü abartısı yok.
- **Yanlışta:** E_SPEAK → L3: Varlık yalnız bir şey yapıyor, konuşmuyor. Konuşturmada varlığın sözü tırnak içinde verilir.; E_FLAT → L2: Cümlen hâlâ düz. Burada bağlam örtük bir ifade istiyor; bir unsur seç ve bütün parçalarını kullan.; E_CONTEXT → L6: Bağlama uymayan bir karar verdin. Kim okuyacak ya da dinleyecek, nerede, ne amaçla? Yönerge, rapor ve ölçüm açık; afiş ve tanıtım örtük olabilir.; E_FACTBEND → L4: Ölçüm, sayı ve bilimsel bilgi abartılmaz; onlar her zaman açık ve doğru yazılır.; E_MISUSE → L5: Bu Kese kartının anlamı iletine uymuyor. Kartın arkasındaki anlamı oku ve iletinle karşılaştır.
- **Kazanım:** T.K.6.21.a, T.K.6.21.b · yardım: on_request

### 063 · Hatalı devre · Aynı iletinin yazılı raporda açık yazılması gerektiğini fark edip hatalı devreyi düzeltme

- **Metin:** D201 — buluş defteri: “Kazı Havuzunda Tarayıcı Robot Pusula”
- **Görev:** Harfi ve Kıvılcım, Pusula'nın deneme raporu için iki devre kurdu. Hangisinin hatalı olduğunu ve nedenini bul. Sonra kadranı doğru konuma çevir ve rapor cümlesini yaz. Yazın yalnız bu cihazda kalır; istersen silebilirsin.
- **Araç:** baglam_kadrani · **Adımlar:** İki devreyi karşılaştır. → Test lambasıyla hatalı devreyi ve nedenini bul. → Kadranı çevir. → Rapor cümlesini açık yaz.
- **Devre:** Harfi ile Kıvılcım aynı rapor için iki devre getirir. Kadran örtük konumdayken rapor cümlesi takılırsa kadran ısınır ve jüri kartında soru işaretleri belirir. Rapor cümlesinde bir öğe eksikse lamba yarım yanar. Açık ve tam rapor cümlesinde lamba yeşil yanar.
- **Çözüm:** Hatalı devre Kıvılcım'ınki: rapor jüriye bilgi verir, kadran açık olmalı. Rapor cümlesi: "Pusula, kazı havuzundan çıkan bütün taş aletleri taradı ve görüntülerini ekranda döndürdü." (Pusula, aletler, ekran korunur.)
- **Kanıt:** cümle [6] (0 = başlık; 100+ = ikinci metin) — “kaç aleti taradığını”
- **Etkileşim (adimli) — cevap anahtarı:**
  - Adım 1 · secim
    - _dünyada:_ `test` → `test_lambasi` — Öğrenci test lambasını Harfi'nin ya da Kıvılcım'ın devresine tutar; hatalı devrede lamba kırmızı yanıp bozuk yuvayı gösterir, sağlam devrede yeşil yanar. Yanlışta: kadran ısınır, panodaki ziyaretçiler yanlış yöne yürür; öğe ışıklarından biri sönük kalır, resim yarım döner.
    - ✔ Kıvılcım'ın devresi hatalı: rapor jüriye bilgi verir, kadran açık olmalıydı.
    - ✘ Harfi'nin devresi hatalı: raporda bir benzetme olmazsa jüri okurken sıkılır ve sonucu unutur. — `E_CONTEXT`: Raporun amacı bilgi vermek; benzetme jüriye yanlış resim verebilir.
    - ✘ Kıvılcım'ın devresi hatalı, çünkü cümlesinde Pusula'nın adı hiç geçmiyor. — `E_KERNEL`: Kıvılcım'ın cümlesinde Pusula geçiyor; asıl sorun bağlama uymayan örtük söz.
    - _Gösterilen — Harfi:_ Kadran: açık — rapor jüriye bilgi verir. Ürün: 'Pusula, kazı havuzundan çıkan bütün taş aletleri taradı ve görüntülerini ekranda döndürdü.'
    - _Gösterilen — Kıvılcım:_ Kadran: örtük — rapor da parıldasın. Ürün: 'Pusula kazı havuzunda rüzgâr gibi esti, hiçbir alette dili tutulmadı.'
  - Adım 2 (Bağlam) · secim
    - _dünyada:_ `turn` → `baglam_kadrani` — Öğrenci Bağlam Kadranı'nı açık / örtük / ikisi konumuna çevirir ve gerekçe çarkını göbeğe takar; kadranın ucu sahnedeki okura dokunur, pano o kipe göre yeniden kurulur. Yanlışta: kadran ısınır, panodaki ziyaretçiler yanlış yöne yürür.
    - ✔ Açık: Rapor jüriye denemede olanı doğrudan bildirir.
    - ✘ Örtük: Rapor fuarın en dikkat çekici yazısı olmalı ki jüri onu hatırlasın. — `E_CONTEXT`: Dikkat çekmek afişin işidir; raporun işi doğru bilgi vermek.
    - ✘ Açık: Çünkü Kıvılcım'ın cümlesi rapor sayfasına sığmayacak kadar uzun. — `E_CONTEXT`: Karar doğru ama gerekçe yanlış; sorun uzunluk değil, raporun bilgi vermesi.
  - Adım 3 (Açık İfade) · yazma
    - _dünyada:_ `type` → `meydan_panosu` — Cümle Fuar Meydanı'nın panosuna asılır ya da yazılır; söz panoda canlanır, ziyaretçiler durup bakar ve mahalleye renk dalgası yayılır. Yanlışta: örtük parça kaldığı için Harfi'nin ekranına yine harfiyen resim düşer.
    - **Alanlar:** Rapor cümlen
    - **Örnek cevap:** Pusula, kazı havuzundan çıkan bütün taş aletleri taradı ve görüntülerini ekranda döndürdü.
    - ✘ rüzgâr|dili tutul — `E_STILLFIG`: Örtük parça rapora taşınmış; açık yazılmalı.
  - ⚡ **Devre:**
    - bağlam: fuar jürisi · rapor · amaç: Pusula'nın denemede neler yaptığını doğru bildirmek → **açık** _(Rapor jüriye bilgi verir; olan her şey doğrudan ve doğru yazılmalı.)_
    - çekirdek ileti: “Pusula kazı havuzundan çıkan bütün aletleri taradı ve görüntülerini ekranda döndürdü.” · korunacak: Pusula | alet | ekran
    - ürün (açık): “Pusula, kazı havuzundan çıkan bütün taş aletleri taradı ve görüntülerini ekranda döndürdü.”
    - başlangıçlar: Pusula, … taradı ve …
    - Devrede: Kadran açık konumdayken rapor cümlesi takılınca lamba yeşil yanar; örtük konumda kadran ısınır.
    - ✘ bağlam “örtük” sanılır — `E_CONTEXT`: Rapor bilgi verir; örtük konum jüriyi yanıltır.
    - ✘ ürün: “Pusula kazı havuzunda rüzgâr gibi esti, hiçbir alette dili tutulmadı.” — `E_CONTEXT`: Bu cümle bir afişe uyar; raporda ne olduğu açık yazılmalı.
    - ✘ ürün: “Pusula kazı havuzundaki aletleri taradı.” — `E_KERNEL`: Görüntülerin ekranda döndürüldüğü bilgisi kaybolmuş.
- **Rubrik (otomatik puan yok; öğretmen/ebeveyn onayı):** İletinin öğeleri (Pusula, aletler, ekran) cümlende var.; Cümlen açık; benzetme ya da deyim yok.; Bağlama uygun: rapor jüriye bilgi verdiği için doğrudan yazdın.
- **Yanlışta:** E_CONTEXT → L6: Bağlama uymayan bir karar verdin. Kim okuyacak ya da dinleyecek, nerede, ne amaçla? Yönerge, rapor ve ölçüm açık; afiş ve tanıtım örtük olabilir.; E_KERNEL → L1: Cümlende iletinin bir öğesi eksik ya da değişmiş. Korunacak öğeleri (kim, ne, nasıl) tek tek denetle.; E_STILLFIG → L1: Açıklarken örtük parçayı tekrar ettin. Deyimin ya da benzetmenin yerine iletinin kendisini yaz.
- **Kazanım:** T.Y.6.16.b · yardım: on_request

### 064 · Bağımsız · Yeni bir buluşun iletisini tanıtım kartı için seçtiği unsurla yazılı örtük ifadeye çevirme (yardımsız)

- **Metin:** D202 — haber: “Her Sabah Gökyüzüne Yükselen Balon Uçuşçu”
- **Görev:** Kulüp, Uçuşçu için fuarda bir tanıtım kartı hazırlıyor. Kartta balonun her sabah aksatmadan bulutların arasına yükseldiği, ziyaretçinin aklında kalacak bir cümleyle anlatılacak. Bağlam Kadranı'nı çevir, kullanacağın unsuru ve parçalarını yaz, sonra kart cümleni yaz. Sayı ya da ölçü kullanma. Yazın yalnız bu cihazda kalır; istersen silebilirsin.
- **Araç:** devre_tezgahi · **Adımlar:** Haberi oku. → Bağlam Kadranı'nı çevir. → Unsuru ve parçalarını yaz. → Kart cümleni yaz.
- **Devre:** Kadran açık konumdaysa tanıtım kartı soluk kalır. Seçilen modülün bir yuvası boşsa (ör. konuşturmada söz) devre kıvılcım çıkarmaz. Ölçüyü abartan cümle takılınca lamba kırmızı yanar. İleti korunmuş ve unsur tamsa lamba yeşil yanar; kartta Uçuşçu ipinin ucunda süzülür.
- **Çözüm:** Kadran örtük (tanıtım kartı). Örnek: konuşturma — "Bulutlar yakındı: “Uçuşçu gelince bir sabah bile gizlenemiyoruz, her gün fotoğrafımız çekiliyor!”" Eşdeğer unsurlar (benzetme, kişileştirme, abartma…) parçaları tam ve ileti korunmuşsa yetişkin onaylar.
- **Kanıt:** cümle [2, 6] (0 = başlık; 100+ = ikinci metin) — “her sabah okul bahçesinden yükselip”
- **Etkileşim (adimli) — cevap anahtarı:**
  - Adım 1 (Bağlam) · secim
    - _dünyada:_ `turn` → `baglam_kadrani` — Öğrenci Bağlam Kadranı'nı açık / örtük / ikisi konumuna çevirir ve gerekçe çarkını göbeğe takar; kadranın ucu sahnedeki okura dokunur, pano o kipe göre yeniden kurulur. Yanlışta: kadran ısınır, panodaki ziyaretçiler yanlış yöne yürür; ölçüm panosu titreşir, kırmızı uyarı yanar.
    - ✔ Örtük: Tanıtım kartı ziyaretçinin dikkatini çekmeli; ileti korunarak örtük söylenebilir.
    - ✘ Açık: Tanıtım kartında örtük söze hiç yer yoktur. — `E_CONTEXT`: Tanıtım kartı bir yönerge değil; ilgiyi çekmek için örtük ifade uygundur.
    - ✘ Örtük: Balonun yüksekliğini gerçek olmayan büyük sayılarla anlatırsam kart ziyaretçinin daha çok ilgisini çeker. — `E_FACTBEND`: Sayıyı abartmak bilgiyi bozar; örtüklük bir unsurla kurulur.
  - Adım 2 (Unsur) · yazma
    - _dünyada:_ `type` → `devre_tezgahi` — Parçalar Devre Tezgâhı'nın yuvalarına takılır ya da yazılır; yuvalar dolunca devre kıvılcım çıkarır ve lamba yanar.
    - **Alanlar:** Unsur: | Parçaları:
    - **Örnek cevap:** Konuşturma — varlık: bulutlar; söz: “Uçuşçu gelince bir sabah bile gizlenemiyoruz!”
  - Adım 3 (Örtük İfade) · yazma
    - _dünyada:_ `type` → `meydan_panosu` — Cümle Fuar Meydanı'nın panosuna asılır ya da yazılır; söz panoda canlanır, ziyaretçiler durup bakar ve mahalleye renk dalgası yayılır. Yanlışta: ölçüm panosu titreşir, kırmızı uyarı yanar.
    - **Alanlar:** Kart cümlen
    - **Örnek cevap:** Bulutlar yakındı: “Uçuşçu gelince bir sabah bile gizlenemiyoruz, her gün fotoğrafımız çekiliyor!”
    - ✘ \d|saniye|dakika — `E_FACTBEND`: Kart cümlesine sayı ya da ölçü girmiş.
  - ⚡ **Devre:**
    - bağlam: fuar ziyaretçileri · tanıtım yazısı · amaç: Uçuşçu'nun her sabah aksatmadan bulutlara yükseldiğini akılda kalıcı anlatmak → **örtük** _(Tanıtım kartı ziyaretçinin ilgisini çekmeli; balonun teknik bilgisi ayrıca açık yazılabilir.)_
    - çekirdek ileti: “Uçuşçu her sabah aksatmadan bulutların arasına yükseliyor.” · korunacak: Uçuşçu | bulut
    - kullanılan unsur: konuşturma (varlık: “bulutlar”, söz: “Uçuşçu gelince bir sabah bile gizlenemiyoruz”)
    - ürün (örtük): “Bulutlar yakındı: “Uçuşçu gelince bir sabah bile gizlenemiyoruz, her gün fotoğrafımız çekiliyor!””
    - Devrede: Varlık ve söz yuvaları dolunca bulutların üstünde bir konuşma balonu açılır; kartta Uçuşçu ipinin ucunda süzülür.
    - ✘ ürün: “Uçuşçu her sabah bulutların arasına yükseliyor.” — `E_FLAT`: Kart cümlesi düz kalmış; örtük bir ifade yok.
    - ✘ konuşturma parçası söz unutulur — `E_SPEAK`: Bulutlar konuşmuyorsa konuşturma kurulmaz.
    - ✘ ürün: “Uçuşçu bir saniyede bin metre yükseliyor.” — `E_FACTBEND`: Balonun hızı bir ölçümdür; sayıyla abartılmaz.
- **Rubrik (otomatik puan yok; öğretmen/ebeveyn onayı):** Unsur: seçtiğin unsurun bütün parçaları cümlende var.; İleti korunmuş: Uçuşçu'nun her sabah bulutların arasına yükseldiği anlaşılıyor.; Bağlama uygun: tanıtım kartı için örtük; sayı ya da ölçü abartısı yok.
- **Yanlışta:** E_FLAT → L2: Cümlen hâlâ düz. Burada bağlam örtük bir ifade istiyor; bir unsur seç ve bütün parçalarını kullan.; E_SPEAK → L3: Varlık yalnız bir şey yapıyor, konuşmuyor. Konuşturmada varlığın sözü tırnak içinde verilir.; E_FACTBEND → L4: Ölçüm, sayı ve bilimsel bilgi abartılmaz; onlar her zaman açık ve doğru yazılır.; E_CONTEXT → L6: Bağlama uymayan bir karar verdin. Kim okuyacak ya da dinleyecek, nerede, ne amaçla? Yönerge, rapor ve ölçüm açık; afiş ve tanıtım örtük olabilir.
- **Kazanım:** T.Y.6.16.a, T.Y.6.16.b · yardım: none

### 065 · Transfer · Yeni bir metindeki benzetmeyi jüriye sözlü ve açık anlatma (yardımsız transfer)

- **Metin:** D203 — günlük: “Mercan'ın Deniz Dibindeki İlk Yolculuğu”
- **Görev:** Fuarda jüriye Mercan'ı sözlü tanıtacaksın. 2. cümledeki benzetme, aracın gerçekte nasıl hareket ettiğini jüriye doğrudan anlatmıyor. Bağlam Kadranı'nı çevir ve Mercan'ın nasıl ilerlediğini jüriye açık söyle. Kaydın yalnız bu cihazda kalır; istersen silebilirsin.
- **Araç:** fuar_standi · **Adımlar:** Günlüğü oku. → Bağlam Kadranı'nı çevir. → Jüriye açık sözünü söyle.
- **Devre:** Benzetme jüri kartına harfiyen düşer: deniz dibinde bir kaplumbağa belirir. Kadran örtük konumdaysa jüri kartı ısınır. Sözünde benzeyen kalırsa kaplumbağa silinmez; 'yavaş' bilgisi kaybolursa kart boş kalır. Açık ve tam söz söylenince yerine yavaşça ilerleyen Mercan ve incelediği taşlar belirir.
- **Çözüm:** Kadran açık (jüri bilgi istiyor). Örnek söz: "Mercan deniz dibinde çok yavaş ilerledi; ama yolundaki taşların altını tek tek inceledi." Mercan ve yavaşlık korunur; kaplumbağa tekrar edilmez.
- **Kanıt:** cümle [2] (0 = başlık; 100+ = ikinci metin) — “bir kaplumbağa gibi ağır ağır ilerledi”
- **Etkileşim (adimli) — cevap anahtarı:**
  - Adım 1 (Bağlam) · secim
    - _dünyada:_ `turn` → `baglam_kadrani` — Öğrenci Bağlam Kadranı'nı açık / örtük / ikisi konumuna çevirir ve gerekçe çarkını göbeğe takar; kadranın ucu sahnedeki okura dokunur, pano o kipe göre yeniden kurulur. Yanlışta: kadran ısınır, panodaki ziyaretçiler yanlış yöne yürür; Buluş Defteri'nde ölçüm satırı sise gömülür.
    - ✔ Açık: Jüri aracın gerçek hareketini öğrenmek istiyor; doğrudan söylemeliyim.
    - ✘ Örtük: Jüri de bir ziyaretçidir; benzetmeyi olduğu gibi söylersem aracı daha iyi hayal eder. — `E_CONTEXT`: Jüri bilgi istiyor; benzetme aracın gerçek hızını göstermez.
    - ✘ Hem açık hem örtük: Her cümleye yeni bir benzetme eklemeliyim. — `E_OVERLOAD`: Jürinin istediği bilgi benzetmelerin arasında kaybolur; burada açık söz yeter.
  - Adım 2 (Açık İfade) · kayit
    - _dünyada:_ `speak` → `fuar_mikrofonu` — Öğrenci Fuar Standı'ndaki mikrofona konuşur (kayıt yalnız cihazda); ziyaretçiler ve Harfi dinleyip tepki verir, yetişkin rubrikle onaylar. Yanlışta: örtük parça kaldığı için Harfi'nin ekranına yine harfiyen resim düşer.
    - _Sözlü ürün: yerel kayıt (isteğe bağlı) ya da yetişkin dinler; cihazda kalır._
    - **Alanlar:** Jüriye söyleyeceğin açık söz
    - **Örnek cevap:** Mercan deniz dibinde çok yavaş ilerledi; ama yolundaki taşların altını tek tek inceledi.
    - ✘ kaplumbağa — `E_STILLFIG`: Benzeyen sözünde kaldı; jüri yine kaplumbağa resmi görür.
  - ⚡ **Devre:**
    - bağlam: fuar jürisi · fuar konuşması · amaç: Mercan'ın nasıl hareket ettiğini jüriye doğru anlatmak → **açık** _(Jüri aracın gerçekte nasıl ilerlediğini öğrenmek istiyor; benzetme yanlış resim verebilir.)_
    - çekirdek ileti: “Mercan deniz dibinde çok yavaş ilerledi.” · korunacak: Mercan | yavaş
    - örtük kaynak (cümle 2): “Mercan, deniz dibinde bir kaplumbağa gibi ağır ağır ilerledi” = benzetme (benzetilen: “Mercan”, benzeyen: “bir kaplumbağa”, ortak yön: “çok yavaş hareket etmesi”, edat: “gibi”)
    - ürün (açık): “Mercan deniz dibinde çok yavaş ilerledi; ama yolundaki taşların altını tek tek inceledi.”
    - Devrede: Sözün açık olunca jüri kartındaki kaplumbağa silinir; yerine yavaşça ilerleyen Mercan ve incelediği taşlar belirir.
    - ✘ ürün: “Mercan deniz dibinde bir kaplumbağa gibi yavaş ilerledi.” — `E_STILLFIG`: Benzeyen sözde kaldı; jüri yine kaplumbağa resmi görür.
    - ✘ ürün: “Mercan deniz dibinde bir kaplumbağanın peşinden gitti.” — `E_LITERAL`: Benzetme harfiyen okunmuş; aracın yavaşlığı kaybolmuş.
    - ✘ bağlam “örtük” sanılır — `E_CONTEXT`: Jüri bilgi istiyor; örtük söz ona uymaz.
- **Rubrik (otomatik puan yok; öğretmen/ebeveyn onayı):** İletinin öğeleri (Mercan, çok yavaş ilerlemesi) sözünde var.; Sözün açık; benzetmenin parçası kalmadı.; Bağlama uygun: jüri bilgi istediği için doğrudan söyledin.
- **Yanlışta:** E_STILLFIG → L1: Açıklarken örtük parçayı tekrar ettin. Deyimin ya da benzetmenin yerine iletinin kendisini yaz.; E_LITERAL → L1: Sözü harfiyen okudun; sözcüklerin resmine baktın. Asıl iletiyi bul: kim, ne yaptı, nasıl?; E_CONTEXT → L6: Bağlama uymayan bir karar verdin. Kim okuyacak ya da dinleyecek, nerede, ne amaçla? Yönerge, rapor ve ölçüm açık; afiş ve tanıtım örtük olabilir.; E_OVERLOAD → L8: Paragrafta açık kalması gereken bilgi (adım, ölçüm, kural) örtük sözün içinde kayboldu. O bilgiyi ayrı, açık bir cümleyle yaz.
- **Kazanım:** T.K.6.21.b · yardım: none


## 12 · VAKA 2 — Yapay Zekâ Günü Sunumu

Tema: 5 Bilim ve Teknoloji · Kodlar: T.K.6.21, T.Y.6.16

### 066 · Vaka · Sunum slaydı için deyimli bir sözün iletisini Harfi'ye açık yazma (vaka)

- **Metin:** D210 — röportaj: “Mırıldanılan Ezgiyi Notaya Çeviren Robot”
- **Görev:** Yapay Zekâ Günü sunumunun slaytlarını Harfi hazırlıyor. Harfi, Elif'in 5. cümlesindeki sözü okuyunca slayda kulaklarına kadar uzanan bir ağız çizdi. Bağlam Kadranı'nı çevir ve sözün iletisini Harfi'ye açık bir cümleyle yaz. Yazın yalnız bu cihazda kalır; istersen silebilirsin.
- **Araç:** harfi_ekrani · **Adımlar:** Röportajı oku. → Bağlam Kadranı'nı çevir. → İletiyi Harfi'ye açık yaz.
- **Devre:** Elif'in sözü Harfi'nin ekranına harfiyen düşer: kulaklarına kadar uzanan bir ağız belirir. Kadran örtük konumdaysa ekran ısınır. Deyim cümlede kalırsa resim silinmez; sevinç ya da gülümseme kaybolursa ekran boş kalır. Açık ve tam cümlede yerine gülümseyen bir öğrenci belirir.
- **Çözüm:** Kadran açık (okuyan Harfi). Örnek: "Bir öğrenci, kendi uydurduğu ezgiyi ekranda nota olarak görünce çok sevindi ve geniş geniş gülümsedi." Öğrenci, notalar, sevinip gülümseme korunur.
- **Kanıt:** cümle [5] (0 = başlık; 100+ = ikinci metin) — “ağzı kulaklarına vardı”
- **Etkileşim (adimli) — cevap anahtarı:**
  - Adım 1 (Bağlam) · secim
    - _dünyada:_ `turn` → `baglam_kadrani` — Öğrenci Bağlam Kadranı'nı açık / örtük / ikisi konumuna çevirir ve gerekçe çarkını göbeğe takar; kadranın ucu sahnedeki okura dokunur, pano o kipe göre yeniden kurulur. Yanlışta: kadran ısınır, panodaki ziyaretçiler yanlış yöne yürür; örtük parça kaldığı için Harfi'nin ekranına yine harfiyen resim düşer.
    - ✔ Açık: Harfi her sözü harfiyen anlar; slayda anının iletisi doğrudan yazılmalı.
    - ✘ Örtük: Slayt eğlenceli olsun diye deyimi aynen bırakmalıyım. — `E_CONTEXT`: Slaydı hazırlayan Harfi; deyimi harfiyen çizer ve konuklar yanlış resim görür.
    - ✘ Hem açık hem örtük: Deyimi yazıp yanına sevinci anlatan uzun bir benzetme de eklemeliyim ki slayt renklensin. — `E_STILLFIG`: Harfi'ye yazılan her şey açıktır; örtük parçalar onu yine şaşırtır.
  - Adım 2 (Açık İfade) · yazma
    - _dünyada:_ `type` → `harfi_ekrani` — Harfi'nin göğsündeki ekrana söz balonu gönderilir ya da cümle yazılır; ileti açık ve tamsa harfiyen resim 0,6 sn'de gerçek sahneye çözülür, öğe ışıkları (kim/ne/nasıl) yanar, test lambası yeşil yanar. Yanlışta: örtük parça kaldığı için Harfi'nin ekranına yine harfiyen resim düşer.
    - **Alanlar:** Harfi'ye yazacağın açık cümle
    - **Örnek cevap:** Bir öğrenci, kendi uydurduğu ezgiyi ekranda nota olarak görünce çok sevindi ve geniş geniş gülümsedi.
    - ✘ kulaklarına var — `E_STILLFIG`: Deyim cümlende kaldı; Harfi yine yanlış resim çizer.
  - ⚡ **Devre:**
    - bağlam: Harfi · sunum notu · amaç: Elif'in anlattığı anı slayt için Harfi'ye doğru aktarmak → **açık** _(Harfi slaytları hazırlıyor ve her sözü harfiyen anlar; ona ileti açık yazılmalı.)_
    - çekirdek ileti: “Öğrenci ezgisini nota olarak görünce çok sevinip geniş geniş gülümsedi.” · korunacak: öğrenci | nota | gülümse
    - örtük kaynak (cümle 5): “ağzı kulaklarına vardı” = deyim (deyim: “ağzı kulaklarına varmak”, anlam: “çok sevinip geniş geniş gülümsemek”)
    - ürün (açık): “Bir öğrenci, kendi uydurduğu ezgiyi ekranda nota olarak görünce çok sevindi ve geniş geniş gülümsedi.”
    - Devrede: Açık cümle takılınca Harfi'nin ekranındaki kulaklara uzanan ağız silinir; yerine gülümseyen bir öğrenci belirir.
    - ✘ ürün: “Öğrencinin ağzı kulaklarına vardı ve gülümsedi.” — `E_STILLFIG`: Deyim cümlede kaldı; Harfi yine kulaklara uzanan ağzı çizer.
    - ✘ ürün: “Öğrencinin ağzı kulaklarına kadar uzadı.” — `E_LITERAL`: Deyim harfiyen okunmuş; sevinip gülümseme kaybolmuş.
- **Rubrik (otomatik puan yok; öğretmen/ebeveyn onayı):** İletinin öğeleri (öğrenci, ezgisini nota olarak görmesi, sevinip gülümsemesi) cümlende var.; Cümlen açık; deyim kalmadı.; Bağlama uygun: slaydı Harfi hazırladığı için doğrudan yazdın.
- **Yanlışta:** E_STILLFIG → L1: Açıklarken örtük parçayı tekrar ettin. Deyimin ya da benzetmenin yerine iletinin kendisini yaz.; E_LITERAL → L1: Sözü harfiyen okudun; sözcüklerin resmine baktın. Asıl iletiyi bul: kim, ne yaptı, nasıl?; E_CONTEXT → L6: Bağlama uymayan bir karar verdin. Kim okuyacak ya da dinleyecek, nerede, ne amaçla? Yönerge, rapor ve ölçüm açık; afiş ve tanıtım örtük olabilir.
- **Kazanım:** T.Y.6.16.b · yardım: none

### 067 · Vaka · Sunum açılışında iletiye uyan Kese deyimini seçip sözlü örtük ifadede kullanma (vaka)

- **Metin:** D211 — tanıtım yazısı: “Deniz Kabuklarını Tanıyan Program”
- **Görev:** Yapay Zekâ Günü sunumunu Arda açacak. Arda, ilk cümlesinde programın deniz kabuğu fotoğraflarını ne kadar titiz incelediğini bir Kese deyimiyle söylemek istiyor. Kese kartlarının arkasındaki anlamlara bak, iletiye uyan kartı karaktere ver ve açılış cümlesini sesli söyle. Kaydın yalnız bu cihazda kalır; istersen silebilirsin.
- **Araç:** deyim_kesesi · **Adımlar:** Tanıtım yazısını oku. → Kese kartlarının anlamlarını oku ve kartı karaktere ver. → Açılış cümlesini sesli söyle.
- **Devre:** Seçilen Kese kartı deyim yuvasına takılır. Anlamı iletiye uymayan kart takılınca konuk kartında yanlış resim belirir; kalıbı bozulan kart yuvaya oturmaz. Düz söz söylenirse sahne ışığı yanmaz. Doğru kart kalıbıyla kullanılınca lamba yanar ve ekranda tek tek incelenen kabuk çizgileri belirir.
- **Çözüm:** Kart: kılı kırk yarmak (en küçük ayrıntıya kadar titiz davranmak). Örnek söz: "Bu program deniz kabuğu fotoğraflarına bakarken kılı kırk yarıyor; tek bir çizgiyi bile atlamıyor." Program ve deniz kabuğu fotoğrafları korunur; kalıp bozulmaz.
- **Kanıt:** cümle [2] (0 = başlık; 100+ = ikinci metin) — “en küçük çizgiye”
- **Etkileşim (adimli) — cevap anahtarı:**
  - Adım 1 (Unsur) · secim
    - _dünyada:_ `give` → `kese_karti` — Öğrenci Deyim Çarşısı'ndan bir Kese kartını sahnedeki karaktere verir; kart takılınca deyim Harfi Gözlüğü'nde canlanır (kese.json literal), gözlük kapanınca gerçek durum görünür (real). Yanlışta: Kese kartı yanlış resmi canlandırır, karakter itiraz eder.
    - ✔ kılı kırk yarmak — en küçük ayrıntıya kadar titiz davranmak
    - ✘ kulak asmamak — söyleneni önemsememek, dikkate almamak — `E_MISUSE`: Program ayrıntıları önemsiyor; bu kart tam tersini anlatır.
    - ✘ havadan sudan konuşmak — önemsiz, gelişigüzel konulardan söz etmek — `E_MISUSE`: İleti programın titizliği; gelişigüzel konuşmakla ilgisi yok.
    - ✘ ipe un sermek — istemediği bir işi yapmamak için bahaneler bulmak — `E_MISUSE`: Program işinden kaçmıyor; bahane bulma anlamı iletiye uymaz.
  - Adım 2 (Örtük İfade) · kayit
    - _dünyada:_ `speak` → `fuar_mikrofonu` — Öğrenci Fuar Standı'ndaki mikrofona konuşur (kayıt yalnız cihazda); ziyaretçiler ve Harfi dinleyip tepki verir, yetişkin rubrikle onaylar. Yanlışta: Kalıp Kilidi oturmaz, kelime taşı geri düşer.
    - _Sözlü ürün: yerel kayıt (isteğe bağlı) ya da yetişkin dinler; cihazda kalır._
    - **Alanlar:** Açılış cümlen
    - **Örnek cevap:** Bu program deniz kabuğu fotoğraflarına bakarken kılı kırk yarıyor; tek bir çizgiyi bile atlamıyor.
    - ✘ kılı kırk (böl|kes) — `E_FORM`: Kalıp bozulmuş; deyim 'kılı kırk yarmak' biçiminde kullanılır.
  - ⚡ **Devre:**
    - bağlam: Yapay Zekâ Günü konukları · fuar konuşması · amaç: programın titiz çalışmasını akılda kalıcı anlatmak → **örtük** _(Açılış cümlesi dinleyicinin ilgisini çekmeli; programın nasıl çalıştığı sonra açıkça anlatılacak.)_
    - çekirdek ileti: “Program deniz kabuğu fotoğraflarındaki en küçük çizgiyi bile dikkatle inceliyor.” · korunacak: Program | kabuğu
    - kullanılan unsur: deyim (deyim: “kılı kırk yarmak”, anlam: “en küçük ayrıntıya kadar titiz davranmak”)
    - ürün (örtük): “Bu program deniz kabuğu fotoğraflarına bakarken kılı kırk yarıyor; tek bir çizgiyi bile atlamıyor.”
    - Devrede: Doğru kart oturunca ekranda kabuğun çizgileri tek tek parlar.
    - ✘ unsur deyim (deyim: “kulak asmamak”, anlam: “söyleneni önemsememek, dikkate almamak”) seçilir — `E_MISUSE`: Program ayrıntıyı önemsiyor; bu kartın anlamı iletiyle çelişir.
    - ✘ ürün: “Program deniz kabuğu fotoğraflarını dikkatle inceliyor.” — `E_FLAT`: Söz düz kalmış; açılış örtük bir ifade istiyordu.
    - ✘ ürün: “Bu program deniz kabuğu fotoğraflarında kılı kırk bölüyor.” — `E_FORM`: Deyimin kalıbı bozulmuş; 'yarmak' yerine 'bölmek' olmaz.
- **Rubrik (otomatik puan yok; öğretmen/ebeveyn onayı):** Unsur: iletiye uyan Kese deyimi kalıbı bozulmadan kullanıldı.; İleti korunmuş: programın deniz kabuğu fotoğraflarını titizce incelediği anlaşılıyor.; Bağlama uygun: sunum açılışı için örtük ve kısa.
- **Yanlışta:** E_MISUSE → L5: Bu Kese kartının anlamı iletine uymuyor. Kartın arkasındaki anlamı oku ve iletinle karşılaştır.; E_FLAT → L2: Cümlen hâlâ düz. Burada bağlam örtük bir ifade istiyor; bir unsur seç ve bütün parçalarını kullan.; E_FORM → L5: Deyimin kalıbı bozuldu. Kese kartındaki sözcükleri değiştirmeden, yalnız ekleri cümleye uydurarak kullan.
- **Kazanım:** T.K.6.21.a, T.K.6.21.b · yardım: none

### 068 · Vaka · Sunum afişi için iki karşıt kavramla örtük cümle yazma (vaka)

- **Metin:** D212 — diyalog: “Kodlama Öğretmeni Robot Kodcu”
- **Görev:** Sena ile Oğuz, Yapay Zekâ Günü için Kodcu'nun afişini hazırlıyor. Afiş, hata ile doğruyu aynı cümlede karşı karşıya koymalı. Kullanacağın unsuru ve parçalarını yaz, sonra afiş cümleni yaz. Yazın yalnız bu cihazda kalır; istersen silebilirsin.
- **Araç:** devre_tezgahi · **Adımlar:** Diyaloğu oku. → Unsuru ve parçalarını yaz. → Afiş cümleni yaz.
- **Devre:** Karşıtlık modülü iki kutup yuvası açar. Kutuplardan birine 'ama' gibi bağlayan bir sözcük takılırsa devre kıvılcım çıkarmaz. Düz cümle takılırsa afiş soluk kalır; kadran açık konumdaysa afiş ışığı söner. İki karşıt kavram yerine oturunca afişte bir yanda kırmızı bir çarpı, öbür yanda yeşil bir onay işareti belirir.
- **Çözüm:** Unsur: karşıtlık (hata ↔ doğru). Örnek: "Kodcu'nun ekranında yapılan her hata, öğrenilen yeni bir komutla doğruya döner." Kodcu ve yeni komut korunur.
- **Kanıt:** cümle [3, 4] (0 = başlık; 100+ = ikinci metin) — “yeni bir komut öğretiyor”
- **Etkileşim (adimli) — cevap anahtarı:**
  - Adım 1 (Unsur) · yazma
    - _dünyada:_ `type` → `devre_tezgahi` — Parçalar Devre Tezgâhı'nın yuvalarına takılır ya da yazılır; yuvalar dolunca devre kıvılcım çıkarır ve lamba yanar.
    - **Alanlar:** Unsur: | Kutup 1: | Kutup 2:
    - **Örnek cevap:** Karşıtlık — kutup 1: hata; kutup 2: doğru
  - Adım 2 (Örtük İfade) · yazma
    - _dünyada:_ `type` → `meydan_panosu` — Cümle Fuar Meydanı'nın panosuna asılır ya da yazılır; söz panoda canlanır, ziyaretçiler durup bakar ve mahalleye renk dalgası yayılır. Yanlışta: sokağın iki ucu aynı renkte kalır.
    - **Alanlar:** Afiş cümlen
    - **Örnek cevap:** Kodcu'nun ekranında yapılan her hata, öğrenilen yeni bir komutla doğruya döner.
    - ✘ \bama\b — `E_OPPOSE`: 'ama' iki sözü bağlar ama karşıt iki kavram kurmaz.
  - ⚡ **Devre:**
    - bağlam: Yapay Zekâ Günü konukları · afiş · amaç: Kodcu'nun hata yapan öğrenciye yeni şeyler öğrettiğini akılda kalıcı anlatmak → **örtük** _(Afiş konukların dikkatini çekmeli; Kodcu'nun nasıl çalıştığı sunumda açık anlatılacak.)_
    - çekirdek ileti: “Kodcu kodunda hata yapan öğrenciye hatasını gösterip yeni bir komut öğretiyor.” · korunacak: Kodcu | komut
    - kullanılan unsur: karşıtlık (kutup 1: “her hata”, kutup 2: “doğruya”)
    - ürün (örtük): “Kodcu'nun ekranında yapılan her hata, öğrenilen yeni bir komutla doğruya döner.”
    - Devrede: İki kutup yuvası dolunca afişte bir yanda kırmızı bir çarpı, öbür yanda yeşil bir onay işareti belirir.
    - ✘ karşıtlık parçası kutup 2 “ama” yapılır — `E_OPPOSE`: 'ama' bir kavram değil; karşıt kutup olamaz.
    - ✘ ürün: “Kodcu hata yapan öğrenciye yeni bir komut öğretiyor.” — `E_FLAT`: Afiş cümlesi düz; karşıt iki kavram yok.
    - ✘ bağlam “açık” sanılır — `E_CONTEXT`: Afiş konukların ilgisini çekmeli; örtük ifade uygundur.
- **Rubrik (otomatik puan yok; öğretmen/ebeveyn onayı):** Unsur: iki karşıt kavram (hata ve doğru) cümlede birlikte var.; İleti korunmuş: Kodcu'nun yeni bir komut öğrettiği anlaşılıyor.; Bağlama uygun: afiş için kısa ve örtük.
- **Yanlışta:** E_OPPOSE → L4: Karşıtlık iki karşıt kavram ya da görüntü ister; 'ama' gibi bağlayan bir sözcük kutup olamaz.; E_FLAT → L2: Cümlen hâlâ düz. Burada bağlam örtük bir ifade istiyor; bir unsur seç ve bütün parçalarını kullan.; E_CONTEXT → L6: Bağlama uymayan bir karar verdin. Kim okuyacak ya da dinleyecek, nerede, ne amaçla? Yönerge, rapor ve ölçüm açık; afiş ve tanıtım örtük olabilir.
- **Kazanım:** T.Y.6.16.a, T.Y.6.16.b · yardım: none

### 069 · Vaka · Stant yönergesini sözlü ve açık söyleme; süslü yönergeden kaçınma (vaka)

- **Metin:** D213 — duyuru: “Kendi Kendine Dönen Çömlek Çarkı Çarkçı”
- **Görev:** Yapay Zekâ Günü'nde Çarkçı'nın standında görevlisin. Standa gelen her gruba çarkın nasıl çalıştırılacağını sözlü anlatacaksın. Bağlam Kadranı'nı çevir ve adımları sesli söyle. Kaydın yalnız bu cihazda kalır; istersen silebilirsin.
- **Araç:** fuar_standi · **Adımlar:** Duyuruyu oku. → Bağlam Kadranı'nı çevir. → Adımları sesli ve açık söyle.
- **Devre:** Kadran örtük konumdayken yönerge söylenirse standın ekranında karışık oklar belirir ve ziyaretçi kartı ısınır. Bir adım (yeşil düğme, çarkın durması, çömleği alma) eksikse lamba yarım yanar. Bütün adımlar açık ve sırayla söylenince lamba yeşil yanar ve Çarkçı çalışır.
- **Çözüm:** Kadran açık (yönerge). Örnek söz: "Önce Çarkçı'nın yanındaki yeşil düğmeye basın; çark durana kadar bekleyin, sonra çömleğinizi alın." Üç adım sırasıyla ve açık.
- **Kanıt:** cümle [5] (0 = başlık; 100+ = ikinci metin) — “yeşil düğmeye basmaları”
- **Etkileşim (adimli) — cevap anahtarı:**
  - Adım 1 (Bağlam) · secim
    - _dünyada:_ `turn` → `baglam_kadrani` — Öğrenci Bağlam Kadranı'nı açık / örtük / ikisi konumuna çevirir ve gerekçe çarkını göbeğe takar; kadranın ucu sahnedeki okura dokunur, pano o kipe göre yeniden kurulur. Yanlışta: kadran ısınır, panodaki ziyaretçiler yanlış yöne yürür; Buluş Defteri'nde ölçüm satırı sise gömülür.
    - ✔ Açık: Bu bir yönerge; ziyaretçi adımları yanlış anlamamalı.
    - ✘ Örtük: Çarkı bir rüzgâr gülüne benzetirsem ziyaretçiler standımızla çok daha fazla ilgilenir. — `E_CONTEXT`: Yönergede benzetme adımları gizler; ziyaretçi ne yapacağını bilemez.
    - ✘ Hem açık hem örtük: Adımların her birini bir deyimle süslemeliyim. — `E_OVERLOAD`: Adımlar süsün içinde kaybolur; yönergenin hepsi açık olmalı.
  - Adım 2 (Açık İfade) · kayit
    - _dünyada:_ `speak` → `fuar_mikrofonu` — Öğrenci Fuar Standı'ndaki mikrofona konuşur (kayıt yalnız cihazda); ziyaretçiler ve Harfi dinleyip tepki verir, yetişkin rubrikle onaylar. Yanlışta: kadran ısınır, panodaki ziyaretçiler yanlış yöne yürür.
    - _Sözlü ürün: yerel kayıt (isteğe bağlı) ya da yetişkin dinler; cihazda kalır._
    - **Alanlar:** Ziyaretçilere söyleyeceğin yönerge
    - **Örnek cevap:** Önce Çarkçı'nın yanındaki yeşil düğmeye basın; çark durana kadar bekleyin, sonra çömleğinizi alın.
    - ✘ rüzgâr gülü — `E_CONTEXT`: Yönergeye benzetme girmiş; adımlar açık söylenmeli.
  - ⚡ **Devre:**
    - bağlam: standa gelen ziyaretçi grupları · yönerge · amaç: Çarkçı'nın nasıl çalıştırılacağını adım adım söylemek → **açık** _(Yönerge yanlış anlaşılırsa ziyaretçi robotu yanlış kullanır; adımlar doğrudan söylenmeli.)_
    - çekirdek ileti: “Önce yeşil düğmeye basın, çark durana kadar bekleyin, sonra çömleği alın.” · korunacak: yeşil düğme | dur | çömle
    - ürün (açık): “Önce Çarkçı'nın yanındaki yeşil düğmeye basın; çark durana kadar bekleyin, sonra çömleğinizi alın.”
    - Devrede: Adımlar açık ve sırayla söylenince lamba yeşil yanar; Çarkçı çömleği biçimlendirip durur.
    - ✘ ürün: “Yeşil düğmeye dokunun; Çarkçı bir rüzgâr gülü gibi dönüp işi halletsin.” — `E_CONTEXT`: Yönergeye benzetme girmiş; beklemek ve çömleği almak adımları kaybolmuş.
    - ✘ ürün: “Yeşil düğmeye basın ve çömleğinizi hemen alın.” — `E_KERNEL`: Çarkın durmasını bekleme adımı düşmüş.
    - ✘ bağlam “örtük” sanılır — `E_CONTEXT`: Bu bir yönerge; her zaman açık söylenir.
- **Rubrik (otomatik puan yok; öğretmen/ebeveyn onayı):** İletinin bütün adımları (yeşil düğme, çarkın durmasını bekleme, çömleği alma) sözünde var.; Sözün açık; benzetme ya da deyim yok.; Bağlama uygun: bu bir yönerge olduğu için doğrudan söyledin.
- **Yanlışta:** E_CONTEXT → L6: Bağlama uymayan bir karar verdin. Kim okuyacak ya da dinleyecek, nerede, ne amaçla? Yönerge, rapor ve ölçüm açık; afiş ve tanıtım örtük olabilir.; E_KERNEL → L1: Cümlende iletinin bir öğesi eksik ya da değişmiş. Korunacak öğeleri (kim, ne, nasıl) tek tek denetle.; E_OVERLOAD → L8: Paragrafta açık kalması gereken bilgi (adım, ölçüm, kural) örtük sözün içinde kayboldu. O bilgiyi ayrı, açık bir cümleyle yaz.
- **Kazanım:** T.K.6.21.b · yardım: none

### 070 · Vaka · Broşür için açık bilgi ve örtük duygu taşıyan kısa paragraf yazma (vaka)

- **Metin:** D214 — bilgi metni: “Huzurevinde Kitap Okuyan Robot Sayfa”
- **Görev:** Projeyi hazırlayan öğrenciler, Yapay Zekâ Günü broşürüne Sayfa'yı anlatan kısa bir paragraf yazacak. Paragraf, robotun ne yaptığını doğru bildirmeli ve okura sıcak bir duygu da vermeli. Bağlam Kadranı'nı çevir, kullanacağın unsuru yaz, sonra paragrafını yaz. Yazın yalnız bu cihazda kalır; istersen silebilirsin.
- **Araç:** bulus_defteri · **Adımlar:** Bilgi metnini oku. → Bağlam Kadranı'nı çevir. → Unsuru yaz. → Paragrafını yaz.
- **Devre:** Kadran 'hem açık hem örtük' konumuna çevrilir. Robotun ne yaptığı (okuma, kalınan bölümü yazma) örtük sözün içine gömülürse Buluş Defteri'nin bilgi satırı boş kalır. Kişileştirmenin insana özgü davranış yuvası boşsa devre kıvılcım çıkarmaz. Bilgi açık, duygu örtük olunca lamba yanar.
- **Çözüm:** Kadran hem açık hem örtük. Açık: "Sayfa, seçilen kitabı yüksek sesle okuyor ve kalınan bölümü ekranına yazıyor." Örtük (kişileştirme): "Akşamları bu sevimli robot da büyüklerle birlikte hikâyenin devamını heyecanla bekliyor."
- **Kanıt:** cümle [2, 4] (0 = başlık; 100+ = ikinci metin) — “hangi bölümünde kalındığını”
- **Etkileşim (adimli) — cevap anahtarı:**
  - Adım 1 (Bağlam) · secim
    - _dünyada:_ `turn` → `baglam_kadrani` — Öğrenci Bağlam Kadranı'nı açık / örtük / ikisi konumuna çevirir ve gerekçe çarkını göbeğe takar; kadranın ucu sahnedeki okura dokunur, pano o kipe göre yeniden kurulur. Yanlışta: Buluş Defteri'nde ölçüm satırı sise gömülür; kadran ısınır, panodaki ziyaretçiler yanlış yöne yürür.
    - ✔ Hem açık hem örtük: Robotun ne yaptığı açık yazılmalı; bir cümle duyguyu örtük verebilir.
    - ✘ Örtük: Broşürde her şey, robotun kitabı nasıl okuduğu da dahil, duygulu sözlerle anlatılmalı. — `E_OVERLOAD`: Konuklar robotun ne yaptığını öğrenemez; bilgi duygunun içinde kaybolur.
    - ✘ Açık: Broşürde duyguya yer yoktur. — `E_CONTEXT`: Broşür okura sıcak bir duygu da vermek istiyor; tek bir örtük cümle bağlama uygundur.
  - Adım 2 (Unsur) · yazma
    - _dünyada:_ `type` → `devre_tezgahi` — Parçalar Devre Tezgâhı'nın yuvalarına takılır ya da yazılır; yuvalar dolunca devre kıvılcım çıkarır ve lamba yanar.
    - **Alanlar:** Unsur ve parçaları:
    - **Örnek cevap:** Kişileştirme — varlık: robot; insana özgü davranış: hikâyenin devamını heyecanla beklemek
  - Adım 3 (Paragraf) · yazma
    - _dünyada:_ `write` → `bulus_defteri` — Paragraf Buluş Evi'ndeki Buluş Defteri'ne sayfa olarak takılır ya da yazılır; açık kalması gereken satırlar net görünür, örtük satır küçük bir canlanma çizer.
    - **Alanlar:** Broşür paragrafın
    - **Örnek cevap:** Sayfa, seçilen kitabı yüksek sesle okuyor ve kalınan bölümü ekranına yazıyor. Akşamları bu sevimli robot da büyüklerle birlikte hikâyenin devamını heyecanla bekliyor.
  - ⚡ **Devre:**
    - bağlam: Yapay Zekâ Günü konukları · tanıtım yazısı · amaç: Sayfa'nın ne yaptığını hem doğru hem sıcak bir dille anlatmak → **hem açık hem örtük** _(Konuklar robotun nasıl çalıştığını doğru öğrenmeli; bir cümle de duyguyu örtük verebilir.)_
    - çekirdek ileti: “Sayfa huzurevinde kitapları yüksek sesle okuyor ve kalınan bölümü ekranına yazıyor.” · korunacak: Sayfa | oku | bölüm
    - kullanılan unsur: kişileştirme (varlık: “robot”, insana özgü: “hikâyenin devamını heyecanla bekliyor”)
    - ürün (karma (paragraf)): “Sayfa, seçilen kitabı yüksek sesle okuyor ve kalınan bölümü ekranına yazıyor. Akşamları bu sevimli robot da büyüklerle birlikte hikâyenin devamını heyecanla bekliyor.”
    - açık kalacak parçalar: Sayfa, seçilen kitabı yüksek sesle okuyor ve kalınan bölümü ekranına yazıyor.
    - Devrede: Bilgi satırı açık, duygu satırı örtük olunca Buluş Defteri'nde iki lamba birden yanar.
    - ✘ ürün: “Sayfa, büyüklerin yanında hikâyenin devamını heyecanla bekleyen sevimli bir dost oldu.” — `E_OVERLOAD`: Robotun kitabı okuduğu ve bölümü yazdığı bilgisi kaybolmuş.
    - ✘ kişileştirme parçası insana özgü unutulur — `E_PARTS`: İnsana özgü davranış yoksa kişileştirme kurulmaz.
    - ✘ bağlam “açık” sanılır — `E_CONTEXT`: Broşür sıcak bir duygu da vermek istiyor; yalnız açık yetmez.
- **Rubrik (otomatik puan yok; öğretmen/ebeveyn onayı):** Açık: robotun ne yaptığı (kitabı okuması, kalınan bölümü yazması) açık bir cümlede.; Örtük: bir cümlede robot insana özgü bir davranışla anlatılıyor; unsurun parçaları tam.; İleti korunmuş: Sayfa, kitap ve bölüm bilgisi paragrafta var.; Bağlama uygun: broşür için bilgi açık, duygu örtük.
- **Yanlışta:** E_OVERLOAD → L8: Paragrafta açık kalması gereken bilgi (adım, ölçüm, kural) örtük sözün içinde kayboldu. O bilgiyi ayrı, açık bir cümleyle yaz.; E_PARTS → L2: Unsurun bir yuvası boş kaldı. Bütün parçalar (ör. benzetilen, benzeyen, ortak yön; varlık ve söz) birlikte olmalı.; E_CONTEXT → L6: Bağlama uymayan bir karar verdin. Kim okuyacak ya da dinleyecek, nerede, ne amaçla? Yönerge, rapor ve ölçüm açık; afiş ve tanıtım örtük olabilir.
- **Kazanım:** T.Y.6.16.a, T.Y.6.16.b · yardım: none


## 13 · Onarım Atölyesi: Harfi ile Kıvılcım’ın Devreleri

Tema: 5 (tekrar) · Kodlar: T.K.6.21, T.Y.6.16

### 071 · Onarım · Harfiyen okunan deyimi onarma: iletiyi açık yazma (E_LITERAL, E_STILLFIG, E_KERNEL)

- **Metin:** D220 — diyalog: “Mısır Tarlasının Nöbetçisi Tıkır”
- **Görev:** Onarım Atölyesi: Harfi, Rıza Amca'nın 5. cümlesindeki sözü okuyup ekranına tarlanın ortasında duran kocaman bir göz ile bir kulak çizdi ve şunu yazdı: 'Tıkır'ın gözü ve kulağı tarlada duruyor.' Önce Harfi'nin neden yanıldığını test lambasıyla bul, sonra sözün iletisini açık yaz. Yazın yalnız bu cihazda kalır; istersen silebilirsin.
- **Araç:** harfi_ekrani · **Adımlar:** Harfi'nin ekranına ve cümlesine bak. → Yanlışın nedenini test lambasıyla bul. → İletiyi açık yaz.
- **Devre:** Harfi'nin ekranında tarlanın ortasında dev bir göz ile kulak durur. Deyim cümlede kalırsa resim silinmez; 'koruma' bilgisi düşerse Tıkır ekranda boş boş durur. İleti açık ve tam yazılınca tarlanın kıyısında nöbet tutan Tıkır belirir.
- **Çözüm:** Harfi deyimi harfiyen okudu (E_LITERAL). Açık cümle: "Tıkır sabahtan akşama kadar tarlayı gözetiyor ve kuşlardan koruyor." Deyim tekrar edilmez; 'koruma' öğesi korunur.
- **Kanıt:** cümle [5] (0 = başlık; 100+ = ikinci metin) — “tarlaya göz kulak oluyor”
- **Etkileşim (adimli) — cevap anahtarı:**
  - Adım 1 · secim
    - _dünyada:_ `test` → `test_lambasi` — Öğrenci test lambasını Harfi'nin ya da Kıvılcım'ın devresine tutar; hatalı devrede lamba kırmızı yanıp bozuk yuvayı gösterir, sağlam devrede yeşil yanar. Yanlışta: örtük parça kaldığı için Harfi'nin ekranına yine harfiyen resim düşer; öğe ışıklarından biri sönük kalır, resim yarım döner.
    - ✔ Harfi deyimi harfiyen okudu; asıl ileti Tıkır'ın tarlayı gözetip koruması.
    - ✘ Harfi'nin cümlesine 'göz kulak' sözünü geri eklemek yeterli olur, başka bir şey değiştirmeye gerek yok. — `E_STILLFIG`: Deyimi geri eklemek Harfi'yi yine şaşırtır; iletinin kendisi yazılmalı.
    - ✘ Harfi'nin cümlesi yanlış, çünkü Tıkır'ın kollarını salladığını yazmamış. — `E_KERNEL`: Kol sallamak bu sözün iletisi değil; 5. cümle tarlayı korumayı anlatıyor.
    - _Gösterilen:_ Harfi'nin ekranı: tarlanın ortasında kocaman bir göz ile bir kulak
    - _Gösterilen:_ Harfi'nin cümlesi: 'Tıkır'ın gözü ve kulağı tarlada duruyor.'
  - Adım 2 (Açık İfade) · yazma
    - _dünyada:_ `type` → `harfi_ekrani` — Harfi'nin göğsündeki ekrana söz balonu gönderilir ya da cümle yazılır; ileti açık ve tamsa harfiyen resim 0,6 sn'de gerçek sahneye çözülür, öğe ışıkları (kim/ne/nasıl) yanar, test lambası yeşil yanar. Yanlışta: örtük parça kaldığı için Harfi'nin ekranına yine harfiyen resim düşer.
    - **Alanlar:** Harfi'ye açık cümlen
    - **Örnek cevap:** Tıkır sabahtan akşama kadar tarlayı gözetiyor ve kuşlardan koruyor.
    - ✘ göz kulak — `E_STILLFIG`: Deyim cümlende kaldı; ekrandaki göz silinmez.
  - ⚡ **Devre:**
    - bağlam: Harfi · konuşma balonu · amaç: Rıza Amca'nın sözünü Harfi'ye doğru açıklamak → **açık** _(Harfi her sözü harfiyen anlar; ona yazılan her şey açık olmalı.)_
    - çekirdek ileti: “Tıkır sabahtan akşama kadar tarlayı gözetip koruyor.” · korunacak: Tıkır | tarla | koru
    - örtük kaynak (cümle 5): “tarlaya göz kulak oluyor” = deyim (deyim: “göz kulak olmak”, anlam: “birini ya da bir şeyi gözetip korumak”)
    - ürün (açık): “Tıkır sabahtan akşama kadar tarlayı gözetiyor ve kuşlardan koruyor.”
    - başlangıçlar: Tıkır sabahtan akşama kadar tarlayı …
    - Devrede: Açık cümle takılınca ekrandaki dev göz ile kulak silinir; tarlanın kıyısında nöbet tutan Tıkır belirir.
    - ✘ ürün: “Tıkır'ın gözü ve kulağı tarlada duruyor.” — `E_LITERAL`: Deyim harfiyen okunmuş; koruma iletisi kaybolmuş.
    - ✘ ürün: “Tıkır tarlaya göz kulak olup onu koruyor.” — `E_STILLFIG`: Deyim açıklamada tekrar edilmiş.
    - ✘ ürün: “Tıkır sabahtan akşama kadar tarlada duruyor.” — `E_KERNEL`: Tıkır'ın tarlayı koruduğu bilgisi düşmüş.
- **Rubrik (otomatik puan yok; öğretmen/ebeveyn onayı):** İletinin öğeleri (Tıkır, tarla, koruma) cümlende var.; Cümlen açık; 'göz kulak' deyimi kalmadı.; Bağlama uygun: okuyan Harfi olduğu için doğrudan yazdın.
- **Yanlışta:** E_LITERAL → L1: Sözü harfiyen okudun; sözcüklerin resmine baktın. Asıl iletiyi bul: kim, ne yaptı, nasıl?; E_STILLFIG → L1: Açıklarken örtük parçayı tekrar ettin. Deyimin ya da benzetmenin yerine iletinin kendisini yaz.; E_KERNEL → L1: Cümlende iletinin bir öğesi eksik ya da değişmiş. Korunacak öğeleri (kim, ne, nasıl) tek tek denetle.
- **Kazanım:** T.Y.6.16.b · yardım: on_request

### 072 · Onarım · Eksik yuvalı benzetmeyi ve düz afiş cümlesini onarma (E_PARTS, E_FLAT)

- **Metin:** D220 — diyalog: “Mısır Tarlasının Nöbetçisi Tıkır”
- **Görev:** Onarım Atölyesi: Kıvılcım, fuarın robot köşesi için 'Tıkır, … gibi kargaları kovalıyor.' diye bir afiş cümlesi yazdı; benzeyen yuvası boş kaldı. Harfi ise 'Tıkır kargaları tarladan uzaklaştırıyor.' diye düz bir cümle yazdı. Kartları benzetme yuvalarına yerleştir, sonra afiş cümlesini yaz. Yazın yalnız bu cihazda kalır; istersen silebilirsin.
- **Araç:** devre_tezgahi · **Adımlar:** İki afiş cümlesine bak. → Kartları benzetme yuvalarına yerleştir. → Afiş cümlesini yaz.
- **Devre:** Benzetme modülünün üç yuvası vardır. Benzeyen yuvası boş kalırsa devre kıvılcım çıkarmaz (Kıvılcım'ın afişi). Düz cümle takılırsa afiş soluk kalır (Harfi'nin afişi). Yuvaya yanlış kart konursa ileti kayar. Üç yuva dolunca lamba yanar.
- **Çözüm:** Yuvalar: benzetilen Tıkır, benzeyen hiç uyumayan bir bekçi, ortak yön hiç yorulmadan nöbet tutması ('renkli ışıklar' dışarıda kalır). Afiş: "Tıkır, hiç uyumayan bir bekçi gibi kargaları tarladan uzak tutuyor."
- **Kanıt:** cümle [2, 5] (0 = başlık; 100+ = ikinci metin) — “kollarını sallıyor”
- **Etkileşim (adimli) — cevap anahtarı:**
  - Adım 1 (Unsur) · eslestirme
    - _dünyada:_ `connect` → `kopru_ayagi` — Benzetme Köprüsü'nde benzetilen bir ayağa, benzeyen öbür ayağa konur, ortak yön köprü tahtası olur; köprü kurulunca Harfi karşıya yürür. Yanlışta: canlanan sahne başka bir olayı gösterir; tezgâhta boş yuva kalır, devre kıvılcım çıkarmaz.
    - **benzetilen** ← Tıkır
    - **benzeyen** ← hiç uyumayan bir bekçi
    - **ortak yön** ← hiç yorulmadan nöbet tutması
    - _hiçbir yuvaya girmez:_ renkli ışıklar
    - ✘ renkli ışıklar → benzeyen — `E_DRIFT`: Renkli ışıklar Tıkır'ın bir parçası; ona benzetilen başka bir şey değil.
    - ✘ Tıkır → benzeyen — `E_PARTS`: Tıkır benzetilendir; benzeyen yuvasına başka bir varlık gelmeli.
  - Adım 2 (Örtük İfade) · yazma
    - _dünyada:_ `type` → `meydan_panosu` — Cümle Fuar Meydanı'nın panosuna asılır ya da yazılır; söz panoda canlanır, ziyaretçiler durup bakar ve mahalleye renk dalgası yayılır. Yanlışta: ziyaretçiler panoya bakıp geçer, sahne renklenmez.
    - **Alanlar:** Afiş cümlen
    - **Örnek cevap:** Tıkır, hiç uyumayan bir bekçi gibi kargaları tarladan uzak tutuyor.
    - ✘ ^Tıkır kargaları — `E_FLAT`: Cümle düz başlamış ve benzetme yok.
  - ⚡ **Devre:**
    - bağlam: fuar ziyaretçileri · afiş · amaç: Tıkır'ın kargaları yorulmadan uzak tuttuğunu akılda kalıcı anlatmak → **örtük** _(Afiş ziyaretçinin dikkatini çekmeli; Tıkır'ın nasıl çalıştığı stantta açık anlatılır.)_
    - çekirdek ileti: “Tıkır kargaları hiç yorulmadan tarladan uzaklaştırıyor.” · korunacak: Tıkır | karga
    - kullanılan unsur: benzetme (benzetilen: “Tıkır”, benzeyen: “hiç uyumayan bir bekçi”, ortak yön: “hiç yorulmadan nöbet tutması”, edat: “gibi”)
    - ürün (örtük): “Tıkır, hiç uyumayan bir bekçi gibi kargaları tarladan uzak tutuyor.”
    - başlangıçlar: Tıkır, … gibi kargaları …
    - Devrede: Üç yuva dolunca afişte tarlanın kıyısında bir nöbet kulübesi ve Tıkır belirir.
    - ✘ benzetme parçası benzeyen unutulur — `E_PARTS`: Benzeyen yoksa Tıkır'ın neye benzetildiği belli değil.
    - ✘ ürün: “Tıkır kargaları tarladan uzaklaştırıyor.” — `E_FLAT`: Afiş cümlesi düz; benzetme yok.
    - ✘ ürün: “Tıkır, hiç uyumayan bir bekçi gibi tarlada şarkı söylüyor.” — `E_DRIFT`: Kargalar cümleden düşmüş; ileti kaymış.
- **Rubrik (otomatik puan yok; öğretmen/ebeveyn onayı):** Unsur: benzetilen, benzeyen ve ortak yön cümlede birlikte kullanıldı.; İleti korunmuş: Tıkır'ın kargaları tarladan uzak tuttuğu anlaşılıyor.; Bağlama uygun: afiş için örtük ve kısa.
- **Yanlışta:** E_PARTS → L2: Unsurun bir yuvası boş kaldı. Bütün parçalar (ör. benzetilen, benzeyen, ortak yön; varlık ve söz) birlikte olmalı.; E_FLAT → L2: Cümlen hâlâ düz. Burada bağlam örtük bir ifade istiyor; bir unsur seç ve bütün parçalarını kullan.; E_DRIFT → L2: Örtük ifaden iletiyi kaydırdı; okur başka bir şey anlıyor. Korunacak öğeler örtük cümlede de kalmalı.
- **Kazanım:** T.Y.6.16.a, T.Y.6.16.b · yardım: on_request

### 073 · Onarım · Ölçümü abartan ve 'ama' ile karşıtlık sanan cümleleri onarma (E_FACTBEND, E_OPPOSE)

- **Metin:** D221 — buluş defteri: “Yün Atkı Ören Robot Kol Kıvrım”
- **Görev:** Onarım Atölyesi: Kıvılcım, Kıvrım'ın afişi için iki cümle getirdi: 'Kıvrım artık bir atkıyı bir saniyede örüyor!' ve 'Kıvrım yavaş ama dikkatli.' Kıvılcım ikincisine karşıtlık diyor. İki cümlenin hatalarını test lambasıyla bul, uygun unsuru Modül Rafı'ndan al, tezgâha tak ve afiş cümlesini yaz. Yazın yalnız bu cihazda kalır; istersen silebilirsin.
- **Araç:** devre_tezgahi · **Adımlar:** Kıvılcım'ın iki cümlesini incele. → Hataları test lambasıyla bul. → Unsuru Modül Rafı'ndan al, tezgâha tak. → Afiş cümlesini yaz.
- **Devre:** Ölçümü bükerek abartan cümle takılınca lamba kırmızı yanar ve ölçüm kaydı kilitlenir. Karşıtlık modülünün kutup yuvasına 'ama' takılırsa yuva boş sayılır. İki karşıt görüntü (dünkü yamuk, bugünkü kusursuz atkılar) oturunca afişte iki atkı yan yana belirir.
- **Çözüm:** Hatalar: ölçüm bükülmüş (dört saat → bir saniye) ve 'ama' karşıtlık kurmaz. Unsur: karşıtlık (dün yamuk kalan ↔ bugün kusursuz). Afiş: "Kıvrım'ın dün yamuk kalan atkıları, bugün kusursuz ilmeklerle masada duruyor."
- **Kanıt:** cümle [2, 4] (0 = başlık; 100+ = ikinci metin) — “dört saatte örüyor”
- **Etkileşim (adimli) — cevap anahtarı:**
  - Adım 1 · coklu_secim
    - _dünyada:_ `test` → `test_lambasi` — Öğrenci test lambasını Harfi'nin ya da Kıvılcım'ın devresine tutar; hatalı devrede lamba kırmızı yanıp bozuk yuvayı gösterir, sağlam devrede yeşil yanar. Yanlışta: ölçüm panosu titreşir, kırmızı uyarı yanar; sokağın iki ucu aynı renkte kalır.
    - ✔ Birinci cümle ölçümü bükmüş: Kıvrım bir atkıyı dört saatte örüyor.
    - ✔ İkinci cümlede karşıt iki görüntü yok; 'ama' yalnız iki sözü birbirine bağlıyor.
    - ✘ Birinci cümle doğru; afişte sayılar dikkat çeksin diye her zaman büyütülebilir. — `E_FACTBEND`: Ölçüm afişte de değişmez; sayıyı büyütmek bilgiyi bozar.
    - ✘ İkinci cümle doğru bir karşıtlık; 'yavaş' ile 'dikkatli' karşıt kavramlardır. — `E_OPPOSE`: Yavaş ile dikkatli karşıt değildir; bir robot hem yavaş hem dikkatli olabilir.
  - Adım 2 (Unsur) · secim
    - _dünyada:_ `plug` → `devre_tezgahi` — Parçalar Devre Tezgâhı'nın yuvalarına takılır ya da yazılır; yuvalar dolunca devre kıvılcım çıkarır ve lamba yanar. Yanlışta: ölçüm panosu titreşir, kırmızı uyarı yanar; sokağın iki ucu aynı renkte kalır.
    - ✔ Karşıtlık: dünkü yamuk atkılar ile bugünkü kusursuz atkıları karşı karşıya koy.
    - ✘ Abartma: 'Kıvrım bir göz kırpımında yüz atkı örer, kimse ona yetişemez.' de. — `E_FACTBEND`: Örme süresi bir ölçümdür; sayıyla abartılmaz.
    - ✘ Yalnız 'ama' sözüyle iki düz cümleyi yan yana koy. — `E_OPPOSE`: Tek başına 'ama' iki kutup kurmaz; karşıt iki görüntü gerekir.
  - Adım 3 (Örtük İfade) · yazma
    - _dünyada:_ `type` → `meydan_panosu` — Cümle Fuar Meydanı'nın panosuna asılır ya da yazılır; söz panoda canlanır, ziyaretçiler durup bakar ve mahalleye renk dalgası yayılır. Yanlışta: ölçüm panosu titreşir, kırmızı uyarı yanar.
    - **Alanlar:** Afiş cümlen
    - **Örnek cevap:** Kıvrım'ın dün yamuk kalan atkıları, bugün kusursuz ilmeklerle masada duruyor.
    - ✘ \d|saniye|dakika — `E_FACTBEND`: Afiş cümlesine ölçüm girmiş ya da bükülmüş.
  - ⚡ **Devre:**
    - bağlam: fuar ziyaretçileri · afiş · amaç: Kıvrım'ın ilk denemelerden bugüne nasıl geliştiğini göstermek → **örtük** _(Afiş ziyaretçinin ilgisini çekmeli; örme süresi ölçüm kaydında açık yazılacak.)_
    - çekirdek ileti: “Kıvrım ilk denemelerde atkıyı düzgün öremiyordu ama şimdi kusursuz örüyor.” · korunacak: Kıvrım | atkı
    - kullanılan unsur: karşıtlık (kutup 1: “dün yamuk kalan”, kutup 2: “bugün kusursuz”)
    - ürün (örtük): “Kıvrım'ın dün yamuk kalan atkıları, bugün kusursuz ilmeklerle masada duruyor.”
    - başlangıçlar: Kıvrım'ın dün … atkıları, bugün …
    - Devrede: İki kutup dolunca afişte yamuk ve kusursuz iki atkı yan yana belirir.
    - ✘ ürün: “Kıvrım artık bir atkıyı bir saniyede örüyor.” — `E_FACTBEND`: Dört saatlik ölçüm bir saniyeye bükülmüş.
    - ✘ karşıtlık parçası kutup 2 “ama dikkatli” yapılır — `E_OPPOSE`: 'ama dikkatli' karşıt bir görüntü değil; bağlayan söz kutup olamaz.
    - ✘ ürün: “Kıvrım atkıyı artık düzgün örüyor.” — `E_FLAT`: Cümle düz; karşıt iki görüntü yok.
- **Rubrik (otomatik puan yok; öğretmen/ebeveyn onayı):** Unsur: iki karşıt görüntü (yamuk ve kusursuz atkılar) cümlede var.; İleti korunmuş: Kıvrım'ın atkı örmede geliştiği anlaşılıyor.; Bağlama uygun: afişte ölçüm abartılmadı, sayı kullanılmadı.
- **Yanlışta:** E_FACTBEND → L4: Ölçüm, sayı ve bilimsel bilgi abartılmaz; onlar her zaman açık ve doğru yazılır.; E_OPPOSE → L4: Karşıtlık iki karşıt kavram ya da görüntü ister; 'ama' gibi bağlayan bir sözcük kutup olamaz.; E_FLAT → L2: Cümlen hâlâ düz. Burada bağlam örtük bir ifade istiyor; bir unsur seç ve bütün parçalarını kullan.
- **Kazanım:** T.Y.6.16.a, T.Y.6.16.b · yardım: on_request

### 074 · Onarım · Anlamı uymayan Kese kartını ve bozulan kalıbı onarma (E_MISUSE, E_FORM)

- **Metin:** D221 — buluş defteri: “Yün Atkı Ören Robot Kol Kıvrım”
- **Görev:** Onarım Atölyesi: Kıvılcım, ekibin Kıvrım için harcadığı emeği anlatmak üzere önce 'ipe un sermek' kartını taktı, sonra kalıbı değiştirip 'ter akıtmak' diye yazdı. Kese kartlarının arkasındaki anlamlara bak, iletiye uyan kartı karaktere ver ve kalıbını bozmadan afiş cümlesini yaz. Yazın yalnız bu cihazda kalır; istersen silebilirsin.
- **Araç:** deyim_kesesi · **Adımlar:** Kıvılcım'ın iki denemesine bak. → Kese kartlarının anlamlarını oku ve kartı karaktere ver. → Afiş cümlesini yaz.
- **Devre:** Kıvılcım'ın taktığı 'ipe un sermek' kartı devreye girince afişte işten kaçan bir ekip belirir; ileti ters döner. Kalıbı bozulan 'ter akıtmak' yuvaya oturmaz. Anlamı uyan kart kalıbı bozulmadan kullanılınca lamba yanar ve afişte emekle örülen atkılar belirir.
- **Çözüm:** Kart: ter dökmek (bir iş için çok emek harcamak). Afiş: "Ekip, Kıvrım'a atkı örmeyi öğretirken günlerce ter döktü." 'ipe un sermek' anlamca uymaz; 'ter akıtmak' kalıbı bozar.
- **Kanıt:** cümle [3] (0 = başlık; 100+ = ikinci metin) — “her ilmek adımını ayrı ayrı yazdık”
- **Etkileşim (adimli) — cevap anahtarı:**
  - Adım 1 (Unsur) · secim
    - _dünyada:_ `give` → `kese_karti` — Öğrenci Deyim Çarşısı'ndan bir Kese kartını sahnedeki karaktere verir; kart takılınca deyim Harfi Gözlüğü'nde canlanır (kese.json literal), gözlük kapanınca gerçek durum görünür (real). Yanlışta: Kese kartı yanlış resmi canlandırır, karakter itiraz eder; Kalıp Kilidi oturmaz, kelime taşı geri düşer.
    - ✔ ter dökmek — bir iş için çok emek harcamak
    - ✘ ipe un sermek — istemediği bir işi yapmamak için bahaneler bulmak — `E_MISUSE`: Ekip işten kaçmadı; bu kart bahane bulmayı anlatır.
    - ✘ havadan sudan konuşmak — önemsiz, gelişigüzel konulardan söz etmek — `E_MISUSE`: İleti emek harcamak; boş konuşmakla ilgisi yok.
    - ✘ ter akıtmak — Kıvılcım'ın kendi yazdığı kart — `E_FORM`: Bu kart Kesede yok; kalıp 'ter dökmek' biçimindedir.
  - Adım 2 (Örtük İfade) · yazma
    - _dünyada:_ `type` → `meydan_panosu` — Cümle Fuar Meydanı'nın panosuna asılır ya da yazılır; söz panoda canlanır, ziyaretçiler durup bakar ve mahalleye renk dalgası yayılır. Yanlışta: Kalıp Kilidi oturmaz, kelime taşı geri düşer.
    - **Alanlar:** Afiş cümlen
    - **Örnek cevap:** Ekip, Kıvrım'a atkı örmeyi öğretirken günlerce ter döktü.
    - ✘ ter akıt|ipe un — `E_FORM`: Kalıp bozulmuş ya da yanlış kart kullanılmış.
  - ⚡ **Devre:**
    - bağlam: fuar ziyaretçileri · afiş · amaç: ekibin Kıvrım için harcadığı emeği akılda kalıcı anlatmak → **örtük** _(Afiş emeği duygusuyla vermeli; kaç gün çalışıldığı ölçüm kaydında açık yazılır.)_
    - çekirdek ileti: “Ekip Kıvrım'a atkı örmeyi öğretmek için çok emek harcadı.” · korunacak: Ekip | Kıvrım | atkı
    - kullanılan unsur: deyim (deyim: “ter dökmek”, anlam: “bir iş için çok emek harcamak”)
    - ürün (örtük): “Ekip, Kıvrım'a atkı örmeyi öğretirken günlerce ter döktü.”
    - başlangıçlar: Ekip, Kıvrım'a atkı örmeyi öğretirken …
    - Devrede: Doğru kart oturunca afişte çalışkan ekip ve dizi dizi atkılar belirir.
    - ✘ unsur deyim (deyim: “ipe un sermek”, anlam: “istemediği bir işi yapmamak için bahaneler bulmak”) seçilir — `E_MISUSE`: Ekip işten kaçmadı; bu kart bahane bulmayı anlatır.
    - ✘ ürün: “Ekip, Kıvrım'a atkı örmeyi öğretirken günlerce ter akıttı.” — `E_FORM`: Kalıp 'ter dökmek'tir; 'akıtmak' kalıbı bozar.
    - ✘ unsur deyim (deyim: “havadan sudan konuşmak”, anlam: “önemsiz, gelişigüzel konulardan söz etmek”) seçilir — `E_MISUSE`: İleti emek harcamak; boş konuşmakla ilgisi yok.
- **Rubrik (otomatik puan yok; öğretmen/ebeveyn onayı):** Unsur: iletiye uyan Kese deyimi (ter dökmek) kalıbı bozulmadan kullanıldı.; İleti korunmuş: ekibin Kıvrım'a atkı örmeyi öğretmek için emek harcadığı anlaşılıyor.; Bağlama uygun: afiş için örtük; gün sayısı yazılmadı.
- **Yanlışta:** E_MISUSE → L5: Bu Kese kartının anlamı iletine uymuyor. Kartın arkasındaki anlamı oku ve iletinle karşılaştır.; E_FORM → L5: Deyimin kalıbı bozuldu. Kese kartındaki sözcükleri değiştirmeden, yalnız ekleri cümleye uydurarak kullan.
- **Kazanım:** T.Y.6.16.a, T.Y.6.16.b · yardım: on_request

### 075 · Onarım · İnsana söz veren ve sözsüz kalan konuşturmayı onarıp stantta söyleme (E_HUMAN, E_SPEAK)

- **Metin:** D222 — günlük: “Yağmurda Yol Arkadaşı Robot Şemsiyeci”
- **Görev:** Onarım Atölyesi: Fuarda Şemsiyeci'yi ziyaretçilere yağmur damlalarının ağzından tanıtacaksın. Kıvılcım 'Nermin Teyze konuştu: “Şemsiyeci harika!”' dedi; Harfi ise 'Yağmur damlaları şemsiyenin üstünde sessizce durdu.' dedi. Cümleleri doğru gözlere yerleştir, sonra stant sözünü sesli söyle. Kaydın yalnız bu cihazda kalır; istersen silebilirsin.
- **Araç:** fuar_standi · **Adımlar:** Üç cümleyi oku. → Her cümleyi doğru göze koy. → Stant sözünü sesli söyle.
- **Devre:** Konuşturma modülü insan dışı bir varlık ister: varlık yuvasına insan konunca yuva kırmızı yanar. Söz yuvası boş kalırsa konuşma balonu açılmaz. Yağmur damlaları tırnak içinde konuşunca balon dolar ve lamba yanar.
- **Çözüm:** Gözler: Kıvılcım'ınki insan konuşuyor (E_HUMAN), Harfi'ninki söz yok (E_SPEAK), damlaların tırnaklı sözü doğru. Örnek söz: "Yağmur damlaları söylendi: “Şemsiyeci yüzünden Nermin Teyze'ye bir kez bile değemedik, eve kadar şemsiyede kaldık!”"
- **Kanıt:** cümle [2, 3] (0 = başlık; 100+ = ikinci metin) — “hiç ıslatmadı”
- **Etkileşim (adimli) — cevap anahtarı:**
  - Adım 1 (Unsur) · siniflama
    - _dünyada:_ `carry` → `tabela` — Avatar her sözü taşıyıp ilgili mahalle tabelasının dibine bırakır; doğru tabelada söz tabelaya yapışıp ışır. Yanlışta: zaten insan olan karakter Canlı Bahçe'de hiç değişmez; nesne davranır ama konuşma balonu boş kalır.
    - **Konuşan bir insan; konuşturma değil** ← Nermin Teyze konuştu: “Şemsiyeci harika!”
    - **Varlık konuşmuyor; söz eksik** ← Yağmur damlaları şemsiyenin üstünde sessizce durdu.
    - **Doğru konuşturma** ← Yağmur damlaları söylendi: “Şemsiyeci yüzünden Nermin Teyze'ye bir kez bile değemedik!”
    - ✘ Nermin Teyze konuştu: “Şemsiyeci harika!” → Doğru konuşturma — `E_HUMAN`: Nermin Teyze bir insan; insanın konuşması konuşturma sayılmaz.
    - ✘ Yağmur damlaları şemsiyenin üstünde sessizce durdu. → Doğru konuşturma — `E_SPEAK`: Damlalar yalnız duruyor; tırnak içinde bir sözleri yok.
  - Adım 2 (Örtük İfade) · kayit
    - _dünyada:_ `speak` → `fuar_mikrofonu` — Öğrenci Fuar Standı'ndaki mikrofona konuşur (kayıt yalnız cihazda); ziyaretçiler ve Harfi dinleyip tepki verir, yetişkin rubrikle onaylar. Yanlışta: zaten insan olan karakter Canlı Bahçe'de hiç değişmez.
    - _Sözlü ürün: yerel kayıt (isteğe bağlı) ya da yetişkin dinler; cihazda kalır._
    - **Alanlar:** Stant sözün (yağmur damlalarının ağzından)
    - **Örnek cevap:** Yağmur damlaları söylendi: “Şemsiyeci yüzünden Nermin Teyze'ye bir kez bile değemedik, eve kadar şemsiyede kaldık!”
    - ✘ Teyze konuştu — `E_HUMAN`: Konuşan yine bir insan olmuş.
  - ⚡ **Devre:**
    - bağlam: fuar ziyaretçileri · fuar konuşması · amaç: Şemsiyeci'nin Nermin Teyze'yi ıslatmadan eve götürdüğünü eğlenceli anlatmak → **örtük** _(Stant sözü ziyaretçiyi karşılar ve ilgisini çekmeli; kullanım adımları yönergede açık yazılır.)_
    - çekirdek ileti: “Şemsiyeci yağmurda Nermin Teyze'yi eve kadar hiç ıslatmadan götürdü.” · korunacak: Şemsiyeci | Nermin Teyze
    - kullanılan unsur: konuşturma (varlık: “yağmur damlaları”, söz: “Şemsiyeci yüzünden Nermin Teyze'ye bir kez bile değemedik”)
    - ürün (örtük): “Yağmur damlaları söylendi: “Şemsiyeci yüzünden Nermin Teyze'ye bir kez bile değemedik, eve kadar şemsiyede kaldık!””
    - başlangıçlar: Yağmur damlaları …: “Şemsiyeci yüzünden …”
    - Devrede: Varlık ve söz yuvaları dolunca damlaların üstünde bir konuşma balonu açılır.
    - ✘ unsur konuşturma (varlık: “Nermin Teyze”, söz: “Şemsiyeci harika”) seçilir — `E_HUMAN`: Nermin Teyze bir insan; insanın konuşması konuşturma sayılmaz.
    - ✘ konuşturma parçası söz unutulur — `E_SPEAK`: Damlalar yalnız duruyorsa konuşturma kurulmaz.
    - ✘ ürün: “Şemsiyeci Nermin Teyze'yi eve kadar ıslatmadan götürdü.” — `E_FLAT`: Söz düz kaldı; damlalar konuşmuyor.
- **Rubrik (otomatik puan yok; öğretmen/ebeveyn onayı):** Unsur: insan dışı bir varlık (yağmur damlaları) tırnak içinde konuşuyor.; İleti korunmuş: Şemsiyeci'nin Nermin Teyze'yi ıslatmadan götürdüğü anlaşılıyor.; Bağlama uygun: stant açılışı için örtük ve kısa.
- **Yanlışta:** E_HUMAN → L3: İnsan zaten konuşur ve duygulanır; kişileştirme ve konuşturma insan dışı bir varlıkla yapılır.; E_SPEAK → L3: Varlık yalnız bir şey yapıyor, konuşmuyor. Konuşturmada varlığın sözü tırnak içinde verilir.; E_FLAT → L2: Cümlen hâlâ düz. Burada bağlam örtük bir ifade istiyor; bir unsur seç ve bütün parçalarını kullan.
- **Kazanım:** T.K.6.21.a, T.K.6.21.b · yardım: on_request

### 076 · Onarım · Kullanım adımını örtük söze gömen tanıtım paragrafını onarma (E_OVERLOAD, E_CONTEXT)

- **Metin:** D222 — günlük: “Yağmurda Yol Arkadaşı Robot Şemsiyeci”
- **Görev:** Onarım Atölyesi: Kıvılcım, Şemsiyeci'nin fuar tanıtımına şu paragrafı yazdı: 'Şemsiyeci'nin kalbine dokunun; o da sadık bir yol arkadaşı gibi sizi takip etsin.' Okuyan, robotu nasıl çalıştıracağını anlayamadı. Bağlam Kadranı'nı yeniden çevir, unsuru Modül Rafı'ndan al, tezgâha tak ve kullanım adımı açık kalan bir paragraf yaz. Yazın yalnız bu cihazda kalır; istersen silebilirsin.
- **Araç:** bulus_defteri · **Adımlar:** Kıvılcım'ın paragrafını incele. → Bağlam Kadranı'nı çevir. → Unsuru Modül Rafı'ndan al, tezgâha tak. → Paragrafı yeniden yaz.
- **Devre:** Kadran 'hem açık hem örtük' konumunda olmalı. Kullanım adımı (mavi düğme) benzetmenin içine gömülürse Buluş Defteri'nin adım satırı boş kalır ve ziyaretçi robotu çalıştıramaz. Kadran örtüğe çevrilirse kadran ısınır. Adım açık, yardımseverlik örtük olunca iki lamba birden yanar.
- **Çözüm:** Kadran hem açık hem örtük. Açık: "Şemsiyeci'yi çalıştırmak için sapındaki mavi düğmeye basın, sonra yürümeye başlayın." Örtük (benzetme): "Şemsiyeci, sadık bir yol arkadaşı gibi sizi adım adım takip eder."
- **Kanıt:** cümle [5] (0 = başlık; 100+ = ikinci metin) — “mavi düğmeye basmak yetiyor”
- **Etkileşim (adimli) — cevap anahtarı:**
  - Adım 1 (Bağlam) · secim
    - _dünyada:_ `turn` → `baglam_kadrani` — Öğrenci Bağlam Kadranı'nı açık / örtük / ikisi konumuna çevirir ve gerekçe çarkını göbeğe takar; kadranın ucu sahnedeki okura dokunur, pano o kipe göre yeniden kurulur. Yanlışta: Buluş Defteri'nde ölçüm satırı sise gömülür; kadran ısınır, panodaki ziyaretçiler yanlış yöne yürür.
    - ✔ Hem açık hem örtük: Kullanım adımı açık yazılmalı; robotun yardımseverliği bir benzetmeyle verilebilir.
    - ✘ Örtük: Tanıtım yazısının her cümlesi, mavi düğmeye basma adımı da dahil, renkli sözlerle yazılmalı ki ziyaretçi sıkılmasın. — `E_OVERLOAD`: Adım örtük söze gömülünce ziyaretçi robotu çalıştıramaz.
    - ✘ Örtük: Yönerge bile süslü olursa ziyaretçi daha çok okur. — `E_CONTEXT`: Kullanım adımı bir yönergedir; yönerge her zaman açık yazılır.
  - Adım 2 (Unsur) · secim
    - _dünyada:_ `mount` → `modul_rafi` — Öğrenci Modül Rafı'ndan bir modül alıp Devre Tezgâhı'na takar; modül iletiye uyarsa sahne o unsurla canlanır. Yanlışta: ölçüm panosu titreşir, kırmızı uyarı yanar; Kese kartı yanlış resmi canlandırır, karakter itiraz eder.
    - ✔ Benzetme: Şemsiyeci'yi sadık bir yol arkadaşına benzet.
    - ✘ Abartma: 'Şemsiyeci bin bulutu bir anda durdurur, yağmur ondan korkar.' de. — `E_FACTBEND`: Robotun ne kadar yağmuru durdurduğu bir bilgidir; sayıyla abartılmaz.
    - ✘ Deyim: 'burnu havada olmak' kartı (kendini başkalarından üstün görmek) — `E_MISUSE`: Şemsiyeci yardımsever; kendini üstün gören biri değil.
  - Adım 3 (Paragraf) · yazma
    - _dünyada:_ `write` → `bulus_defteri` — Paragraf Buluş Evi'ndeki Buluş Defteri'ne sayfa olarak takılır ya da yazılır; açık kalması gereken satırlar net görünür, örtük satır küçük bir canlanma çizer. Yanlışta: Buluş Defteri'nde ölçüm satırı sise gömülür.
    - **Alanlar:** Tanıtım paragrafın
    - **Örnek cevap:** Şemsiyeci'yi çalıştırmak için sapındaki mavi düğmeye basın, sonra yürümeye başlayın. Şemsiyeci, sadık bir yol arkadaşı gibi sizi adım adım takip eder.
    - ✘ kalbine dokun — `E_OVERLOAD`: Mavi düğme adımı yine örtük söze gömülmüş.
  - ⚡ **Devre:**
    - bağlam: fuar ziyaretçileri · tanıtım yazısı · amaç: Şemsiyeci'nin nasıl çalıştırıldığını ve nasıl yardım ettiğini anlatmak → **hem açık hem örtük** _(Kullanım adımı açık kalmalı ki ziyaretçi robotu çalıştırabilsin; robotun yardımseverliği örtük verilebilir.)_
    - çekirdek ileti: “Şemsiyeci'yi çalıştırmak için sapındaki mavi düğmeye basın; robot sizi adım adım takip eder.” · korunacak: Şemsiyeci | düğme | takip
    - kullanılan unsur: benzetme (benzetilen: “Şemsiyeci”, benzeyen: “sadık bir yol arkadaşı”, ortak yön: “hiç ayrılmadan yanınızda yürümesi”, edat: “gibi”)
    - ürün (karma (paragraf)): “Şemsiyeci'yi çalıştırmak için sapındaki mavi düğmeye basın, sonra yürümeye başlayın. Şemsiyeci, sadık bir yol arkadaşı gibi sizi adım adım takip eder.”
    - açık kalacak parçalar: Şemsiyeci'yi çalıştırmak için sapındaki mavi düğmeye basın, sonra yürümeye başlayın.
    - başlangıçlar: Şemsiyeci'yi çalıştırmak için … basın. Şemsiyeci, … gibi …
    - Devrede: Adım satırı açık, duygu satırı örtük olunca Buluş Defteri'nde iki lamba birden yanar.
    - ✘ ürün: “Şemsiyeci'nin kalbine dokunun; o da sadık bir yol arkadaşı gibi sizi takip etsin.” — `E_OVERLOAD`: Mavi düğmeye basma adımı örtük sözün içinde kaybolmuş.
    - ✘ bağlam “örtük” sanılır — `E_CONTEXT`: Kullanım adımı açık kalmalı; yalnız örtük olmaz.
    - ✘ ürün: “Şemsiyeci'yi çalıştırmak için sapındaki mavi düğmeye basın, sonra yürümeye başlayın. Robot sizi takip eder.” — `E_FLAT`: İkinci cümle de düz; robotun yardımseverliği örtük verilmemiş.
- **Rubrik (otomatik puan yok; öğretmen/ebeveyn onayı):** Açık: kullanım adımı (mavi düğmeye basmak) açık bir cümlede.; Örtük: robotun yardımseverliği bir unsurla, parçaları tam olarak verildi.; İleti korunmuş: Şemsiyeci, düğme ve takip etme bilgisi paragrafta var.; Bağlama uygun: tanıtım için adım açık, duygu örtük.
- **Yanlışta:** E_OVERLOAD → L8: Paragrafta açık kalması gereken bilgi (adım, ölçüm, kural) örtük sözün içinde kayboldu. O bilgiyi ayrı, açık bir cümleyle yaz.; E_CONTEXT → L6: Bağlama uymayan bir karar verdin. Kim okuyacak ya da dinleyecek, nerede, ne amaçla? Yönerge, rapor ve ölçüm açık; afiş ve tanıtım örtük olabilir.; E_FLAT → L2: Cümlen hâlâ düz. Burada bağlam örtük bir ifade istiyor; bir unsur seç ve bütün parçalarını kullan.; E_FACTBEND → L4: Ölçüm, sayı ve bilimsel bilgi abartılmaz; onlar her zaman açık ve doğru yazılır.; E_MISUSE → L5: Bu Kese kartının anlamı iletine uymuyor. Kartın arkasındaki anlamı oku ve iletinle karşılaştır.
- **Kazanım:** T.Y.6.16.a, T.Y.6.16.b · yardım: on_request


## 14 · Bağımsız Akademik Sınav

Tema: sınav · Kodlar: T.K.6.21, T.Y.6.16

### 077 · Sınav · Yarış raporu için bağlam kararı verip örtük sözün açık biçimini seçme (sınav)

- **Metin:** D230 — günlük: “Göletteki Güneşli Tekne Yarışı”
- **Görev:** Metni oku. Kaan'ın 3. cümledeki sözü yarış raporuna eklenecek. Önce bu sözün rapora nasıl yazılacağına karar ver. Sonra sözün rapora uygun açık biçimini seç.
- **Araç:** sinav_sayfasi · **Adımlar:** Metni oku. → Raporun nasıl yazılacağına karar ver. → Açık biçimi seç.
- **Devre:** Sade sınav ekranı: başlık ve numaralı cümleler; devre, robot ve çırak yok. Cevap sırasında geri bildirim verilmez; sınav bitince soru bazında bileşen analizi gösterilir ve eksik bileşen ilgili öğretim seviyesine yönlendirilir. Doğru: rapor açık yazılır; tekne gerçekte uçmadı, çok hızlı ilerledi.
- **Çözüm:** Bağlam: açık (rapor). Açık biçim: a — "Martı, bitiş çizgisine doğru suyun üstünde çok hızlı ilerledi." b örtük parça taşır; c başka bilgi verir; d sözü harfiyen okur.
- **Kanıt:** cümle [3, 5] (0 = başlık; 100+ = ikinci metin) — “Martı suyun üstünde uçtu!”
- **Etkileşim (adimli) — cevap anahtarı:**
  - Adım 1 (Bağlam) · secim
    - ✔ Açık: Rapor okuyana olanı doğrudan bildirir; tekne gerçekte uçmadı.
    - ✘ Örtük: Rapor okuyanın heyecanını artırmalı, bu yüzden Kaan'ın sözü rapora aynen geçmeli. — `E_CONTEXT`: Rapor bilgi verir; harfiyen okunursa tekne uçmuş sanılır.
    - ✘ Hem açık hem örtük: Raporun her cümlesinde, sıralama bilgisinde de, bir benzetme bulunmalı. — `E_OVERLOAD`: Sıralama gibi bilgiler benzetmenin içinde kaybolur; rapor açık yazılır.
    - _Tek cevap denetimi:_ {"need": "acik"}
  - Adım 2 (Açık İfade) · secim
    - ✔ Martı, bitiş çizgisine doğru suyun üstünde çok hızlı ilerledi.
    - ✘ Martı, bitiş çizgisine doğru suyun üstünde kuş gibi uçarak hızlı ilerledi. — `E_STILLFIG`: Örtük parça ('kuş gibi uçarak') rapor cümlesinde kalmış.
    - ✘ Martı yarışı ikinci sırada bitirdi. — `E_KERNEL`: Bu doğru bir bilgi ama Kaan'ın sözünün iletisi (çok hızlı gitmesi) değil.
    - ✘ Martı bitişe yaklaşırken kanatlarını açıp suyun üstünden havalandı. — `E_LITERAL`: Söz harfiyen okunmuş; tekne gerçekte havalanmadı.
    - _Tek cevap denetimi:_ {"keep": ["Martı", "hızlı"], "figurative": ["uçtu", "kuş gibi"]}
- **Yanlışta:** E_CONTEXT → L6: Bağlama uymayan bir karar verdin. Kim okuyacak ya da dinleyecek, nerede, ne amaçla? Yönerge, rapor ve ölçüm açık; afiş ve tanıtım örtük olabilir.; E_OVERLOAD → L8: Paragrafta açık kalması gereken bilgi (adım, ölçüm, kural) örtük sözün içinde kayboldu. O bilgiyi ayrı, açık bir cümleyle yaz.; E_STILLFIG → L1: Açıklarken örtük parçayı tekrar ettin. Deyimin ya da benzetmenin yerine iletinin kendisini yaz.; E_KERNEL → L1: Cümlende iletinin bir öğesi eksik ya da değişmiş. Korunacak öğeleri (kim, ne, nasıl) tek tek denetle.; E_LITERAL → L1: Sözü harfiyen okudun; sözcüklerin resmine baktın. Asıl iletiyi bul: kim, ne yaptı, nasıl?
- **Kazanım:** T.Y.6.16.b · yardım: none

### 078 · Sınav · Mektuptaki deyimli sözün iletisini etkinlik takvimi için açık yazma (sınav)

- **Metin:** D231 — mektup: “Bahçedeki Güneş Saatinin Açılışına Çağrı”
- **Görev:** Metni oku. 3. cümledeki deyimi kullanmadan, açılış töreniyle ilgili iletinin kendisini açık bir cümleyle yaz. Bu cümle okulun haftalık etkinlik takvimine eklenecek. Yazın yalnız bu cihazda kalır; istersen silebilirsin.
- **Araç:** sinav_sayfasi · **Adımlar:** Metni oku. → 3. cümledeki iletiyi bul. → İletiyi açık bir cümleyle yaz.
- **Devre:** Sade sınav ekranı: başlık ve numaralı cümleler; devre, robot ve çırak yok. Cevap sırasında geri bildirim verilmez; sınav bitince soru bazında bileşen analizi gösterilir ve eksik bileşen ilgili öğretim seviyesine yönlendirilir. Doğru: deyim tekrar edilmeden 'açılışa çok az kaldı' iletisi açık yazılır.
- **Çözüm:** Örnek: "Güneş saatinin açılış töreninin yapılmasına çok az zaman kaldı." Açılış töreni ve 'çok az kaldı' iletisi korunur; deyim tekrar edilmez.
- **Kanıt:** cümle [3] (0 = başlık; 100+ = ikinci metin) — “açılış töreninin eli kulağında”
- **Etkileşim (yazma) — cevap anahtarı:**
  - **Alanlar:** Takvim cümlen
  - **Örnek cevap:** Güneş saatinin açılış töreninin yapılmasına çok az zaman kaldı.
  - ✘ eli kulağında — `E_STILLFIG`: Deyim takvim cümlesinde tekrar edilmiş.
  - ✘ kula[kğ] — `E_LITERAL`: Deyimdeki el ve kulak harfiyen okunmuş.
- **Rubrik (otomatik puan yok; öğretmen/ebeveyn onayı):** İletinin öğeleri (açılış töreni, olmasına çok az kalması) cümlende var.; Cümlen açık; deyim kalmadı.; Bağlama uygun: etkinlik takvimi bilgi verdiği için doğrudan yazdın.
- **Yanlışta:** E_STILLFIG → L1: Açıklarken örtük parçayı tekrar ettin. Deyimin ya da benzetmenin yerine iletinin kendisini yaz.; E_LITERAL → L1: Sözü harfiyen okudun; sözcüklerin resmine baktın. Asıl iletiyi bul: kim, ne yaptı, nasıl?
- **Kazanım:** T.Y.6.16.b · yardım: none

### 079 · Sınav · Afiş için iletiye uygun unsuru belirleyip örtük ifadeyi seçme (sınav)

- **Metin:** D232 — afiş taslağı: “Dağınıklığı Haber Veren Oyuncak Sandığı”
- **Görev:** Metni oku. Afiş için önce kullanılacak unsuru seç, sonra afişe yazılacak cümleyi seç.
- **Araç:** sinav_sayfasi · **Adımlar:** Metni oku. → Unsuru seç. → Afiş cümlesini seç.
- **Devre:** Sade sınav ekranı: başlık ve numaralı cümleler; devre, robot ve çırak yok. Cevap sırasında geri bildirim verilmez; sınav bitince soru bazında bileşen analizi gösterilir ve eksik bileşen ilgili öğretim seviyesine yönlendirilir. Doğru: unsur konuşturma; sandık tırnak içinde 'Oyuncaklar dışarıda kaldı' der.
- **Çözüm:** Unsur: konuşturma (a). Afiş: a — sandık tırnak içinde konuşur. b düz; c benzetme; d konuşan insan.
- **Kanıt:** cümle [3] (0 = başlık; 100+ = ikinci metin) — “sandığın kendi ağzından”
- **Etkileşim (adimli) — cevap anahtarı:**
  - Adım 1 (Unsur) · secim
    - ✔ Konuşturma: sandığa tırnak içinde bir söz söyletmek
    - ✘ Benzetme: sandığı ortak bir yönü olan başka bir şeye benzetmek — `E_DEVICE`: Benzetme sandığa söz söyletmez; afiş sandığın kendi sözünü istiyor.
    - ✘ Abartma: sandığın dağınıklığını olduğundan çok daha büyük göstermek — `E_DEVICE`: Abartma bir durumu büyütür; sandığın tırnak içindeki sözünü kurmaz.
    - ✘ Karşıtlık: iki karşıt görüntüyü aynı cümlede yan yana koymak — `E_DEVICE`: Karşıtlık iki kutup ister; afişte istenen sandığın konuşması.
  - Adım 2 (Örtük İfade) · secim
    - ✔ Akıllı sandık kapağını tıkırdatıp seslendi: “Oyuncaklar dışarıda kaldı, beni doldurma zamanı geldi!”
    - ✘ Akıllı sandık, oyuncaklar dışarıda kalınca kapağını tıkırdatır ve çocuklar onları hemen toplar. — `E_FLAT`: Bu cümle düz; sandık konuşmuyor.
    - ✘ Akıllı sandık, kapağı açık bir hazine sandığı gibi ışıl ışıl parlıyor. — `E_DEVICE`: Benzetme kurulmuş; afiş sandığın tırnak içindeki sözünü istiyor.
    - ✘ Tıkırtıyı duyan çocuk seslendi: “Oyuncaklar dışarıda kalmış, hemen toplayalım!” — `E_HUMAN`: Konuşan bir insan; insanın konuşması konuşturma sayılmaz.
    - _Tek cevap denetimi:_ {"device": {"kind": "konusturma", "varlik": "sandık", "soz": "Oyuncaklar dışarıda kaldı"}}
- **Yanlışta:** E_DEVICE → L2: Seçtiğin unsur bu iletiye ya da amaca uymuyor. Amacın ne istediğine yeniden bak.; E_FLAT → L2: Cümlen hâlâ düz. Burada bağlam örtük bir ifade istiyor; bir unsur seç ve bütün parçalarını kullan.; E_HUMAN → L3: İnsan zaten konuşur ve duygulanır; kişileştirme ve konuşturma insan dışı bir varlıkla yapılır.
- **Kazanım:** T.Y.6.16.a, T.Y.6.16.b · yardım: none

### 080 · Sınav · Bir iletiyi kendi seçtiği unsurla afiş için örtük yazma (sınav)

- **Metin:** D233 — fuar kartı: “Tahtayı Pırıl Pırıl Eden Robot Silici”
- **Görev:** Metni oku. 'Silici ders bitince tahtayı siliyor ve tahta her derse tertemiz başlıyor.' iletisini fuar afişi için örtük ifadeye çevir. Önce kullanacağın unsuru ve parçalarını yaz; sonra afiş cümleni yaz. Sayı ya da ölçü kullanma. Yazın yalnız bu cihazda kalır; istersen silebilirsin.
- **Araç:** sinav_sayfasi · **Adımlar:** Metni oku. → Unsuru ve parçalarını yaz. → Afiş cümleni yaz.
- **Devre:** Sade sınav ekranı: başlık ve numaralı cümleler; devre, robot ve çırak yok. Cevap sırasında geri bildirim verilmez; sınav bitince soru bazında bileşen analizi gösterilir ve eksik bileşen ilgili öğretim seviyesine yönlendirilir. Eşdeğer unsurlar kabul edilir; parçalar tam, ileti korunmuş, sayı/ölçü yok olmalı.
- **Çözüm:** Örnek: kişileştirme — "Silici her teneffüste tahtayı sabırla siliyor; tahtamız her derse gülümseyerek başlıyor." Benzetme, konuşturma, abartma gibi eşdeğer unsurlar da parçaları tamsa kabul edilir.
- **Kanıt:** cümle [1, 3] (0 = başlık; 100+ = ikinci metin) — “tahtadaki yazıları siliyor”
- **Etkileşim (adimli) — cevap anahtarı:**
  - Adım 1 (Unsur) · yazma
    - **Alanlar:** Unsur ve parçaları:
    - **Örnek cevap:** Kişileştirme — varlık: Silici; insana özgü davranış: tahtayı yeni güne hazırlayan özenli bir ev sahibi gibi davranması
  - Adım 2 (Örtük İfade) · yazma
    - **Alanlar:** Afiş cümlen
    - **Örnek cevap:** Silici her teneffüste tahtayı sabırla siliyor; tahtamız her derse gülümseyerek başlıyor.
    - ✘ \d|saniye|dakika|kilogram — `E_FACTBEND`: Afiş cümlesine ölçü ya da sayı girmiş.
- **Rubrik (otomatik puan yok; öğretmen/ebeveyn onayı):** Unsur: seçtiğin unsurun bütün parçaları cümlende var.; İleti korunmuş: robotun tahtayı sildiği ve tahtanın derse temiz başladığı anlaşılıyor.; Bağlama uygun: afiş için örtük; sayı ya da ölçü yok.
- **Yanlışta:** E_FACTBEND → L4: Ölçüm, sayı ve bilimsel bilgi abartılmaz; onlar her zaman açık ve doğru yazılır.
- **Kazanım:** T.Y.6.16.a, T.Y.6.16.b · yardım: none

### 081 · Sınav · Pano yazısı için karma bağlamı belirleyip açık adımlar ve örtük cümle içeren paragraf yazma (sınav)

- **Metin:** D234 — haber: “Mikroskop Altında Yaprakların Gizli Yolları”
- **Görev:** Metni oku. Fen kulübünün pano yazısını sen yazacaksın. Önce yazının nasıl olması gerektiğine karar ver. Sonra iki ile dört cümle arasında bir paragraf yaz: inceleme adımları açık kalsın, okuru meraklandıracak bir cümle örtük olsun. Yazın yalnız bu cihazda kalır; istersen silebilirsin.
- **Araç:** sinav_sayfasi · **Adımlar:** Metni oku. → Pano yazısının nasıl olacağına karar ver. → Paragrafını yaz.
- **Devre:** Sade sınav ekranı: başlık ve numaralı cümleler; devre, robot ve çırak yok. Cevap sırasında geri bildirim verilmez; sınav bitince soru bazında bileşen analizi gösterilir ve eksik bileşen ilgili öğretim seviyesine yönlendirilir. Doğru karar: hem açık hem örtük; paragrafta adımlar açık, bir cümle örtük.
- **Çözüm:** Karar: hem açık hem örtük (a). Örnek paragraf: iki açık adım cümlesi + bir benzetmeli cümle. Adımlar örtüğe gömülmez.
- **Kanıt:** cümle [5] (0 = başlık; 100+ = ikinci metin) — “bir bölümü de okuru meraklandıracak”
- **Etkileşim (adimli) — cevap anahtarı:**
  - Adım 1 (Bağlam) · secim
    - ✔ Hem açık hem örtük: inceleme adımları açık yazılmalı, bir cümle okuru örtük bir ifadeyle meraklandırabilir.
    - ✘ Açık: Panodaki yazıda örtük ifadeye hiç yer olmaz. — `E_CONTEXT`: Yazının bir bölümü okuru meraklandırmak istiyor; tek bir örtük cümle bağlama uygundur.
    - ✘ Örtük: İnceleme adımları da benzetmelerle anlatılırsa okur daha çok merak eder ve yazıyı sonuna kadar okur. — `E_OVERLOAD`: Adımlar benzetmelerin içinde kaybolur; okur incelemenin nasıl yapıldığını öğrenemez.
    - _Tek cevap denetimi:_ {"need": "ikisi"}
  - Adım 2 (Paragraf) · yazma
    - **Alanlar:** Pano paragrafın
    - **Örnek cevap:** Kulübümüz bahçeden topladığı yaprakları mikroskopla inceledi. Her yaprağı ince bir cam parçasının üstüne koyup büyüttük ve ekranda baktık. Gördüğümüz ince damarlar, yaprağın içinde dolaşan minik yollar gibiydi.
- **Rubrik (otomatik puan yok; öğretmen/ebeveyn onayı):** Açık: inceleme adımları (yaprağı cam parçasına koymak, büyütüp bakmak) açık cümlelerle yazıldı.; Örtük: en az bir cümle bir unsurla (benzetme, kişileştirme…) okuru meraklandırıyor; parçaları tam.; İleti korunmuş: kulübün yaprakları mikroskopla incelediği anlaşılıyor.; Bağlama uygun: pano yazısında bilgi açık, merak cümlesi örtük.
- **Yanlışta:** E_CONTEXT → L6: Bağlama uymayan bir karar verdin. Kim okuyacak ya da dinleyecek, nerede, ne amaçla? Yönerge, rapor ve ölçüm açık; afiş ve tanıtım örtük olabilir.; E_OVERLOAD → L8: Paragrafta açık kalması gereken bilgi (adım, ölçüm, kural) örtük sözün içinde kayboldu. O bilgiyi ayrı, açık bir cümleyle yaz.
- **Kazanım:** T.Y.6.16.b · yardım: none

### 082 · Sınav · Kitapçık paragrafının parçalarını dizip açık bilgiyi gömen ve ölçümü büken parçaları dışarıda bırakma (sınav)

- **Metin:** D235 — duyuru: “Bisiklet Parkının Bekçisi Kilitçik”
- **Görev:** Metni oku. Kulübün kitapçık paragrafı için yazdığı parçalar karıştı. Paragrafta kullanım adımları açık kalmalı, robotun bisikletlere gösterdiği özen örtük bir cümleyle anlatılmalı. Uygun parçaları doğru sıraya diz; paragrafa girmemesi gereken parçaları dışarıda bırak.
- **Araç:** sinav_sayfasi · **Adımlar:** Metni oku. → Parçaları incele. → Uygun parçaları sırala, uygun olmayanları dışarıda bırak.
- **Devre:** Sade sınav ekranı: başlık ve numaralı cümleler; devre, robot ve çırak yok. Cevap sırasında geri bildirim verilmez; sınav bitince soru bazında bileşen analizi gösterilir ve eksik bileşen ilgili öğretim seviyesine yönlendirilir. Doğru: p1 → p2 → p3; p4 ve p5 dışarıda kalır.
- **Çözüm:** Sıra: p1 (Önce…) → p2 (Sonra…) → p3 (Böylece… örtük benzetme). p4 adımı örtüğe gömer (E_OVERLOAD); p5 ölçümü büker (E_FACTBEND).
- **Kanıt:** cümle [6] (0 = başlık; 100+ = ikinci metin) — “kullanım adımları açık kalacak”
- **Etkileşim (siralama) — cevap anahtarı:**
  - **Sıra:** 1) Önce bisikletinizi parktaki boş rafa yerleştirin. → 2) Sonra ekrandaki kilit düğmesine basın. → 3) Böylece Kilitçik, bisikletinizi en sevdiği oyuncağı saklayan bir çocuk gibi özenle korur.
  - **Atılır:** Kilitçik, bisikletinize bir kale gibi sarılıp onu sizin yerinize sihirli bir rafa saklar.; Kilitçik, bisikleti rafa koyduğunuz anda bir saniyede bin kez denetler.
  - ✘ Kilitçik, bisikletinize bir kale gibi sarılıp onu sizin yerinize sihirli bir rafa saklar. sıraya alınır — `E_OVERLOAD`: Bu parça rafa koyma ve düğmeye basma adımlarını benzetmenin içine gömüyor.
  - ✘ Kilitçik, bisikleti rafa koyduğunuz anda bir saniyede bin kez denetler. sıraya alınır — `E_FACTBEND`: Denetleme süresi ve sayısı bir ölçümdür; 'bir saniyede bin kez' diye bükülmüş.
  - ✘ sıra 3 → 1 → 2 — `E_KERNEL`: 'Böylece' ile başlayan parça sonucu verir; adımlardan önce gelirse ileti bozulur.
- **Yanlışta:** E_OVERLOAD → L8: Paragrafta açık kalması gereken bilgi (adım, ölçüm, kural) örtük sözün içinde kayboldu. O bilgiyi ayrı, açık bir cümleyle yaz.; E_FACTBEND → L4: Ölçüm, sayı ve bilimsel bilgi abartılmaz; onlar her zaman açık ve doğru yazılır.; E_KERNEL → L1: Cümlende iletinin bir öğesi eksik ya da değişmiş. Korunacak öğeleri (kim, ne, nasıl) tek tek denetle.
- **Kazanım:** T.Y.6.16.b · yardım: none

### 083 · Sınav · Deyimi harfiyen anlayabilecek dinleyicilere anıyı sözlü ve açık anlatma (sınav)

- **Metin:** D236 — röportaj: “Kavanozda Büyüyen Tuz Kristalleri”
- **Görev:** Metni oku. Melis, 4. cümledeki anıyı Türkçeyi yeni öğrenen konuk öğrencilere anlatacak. Önce nasıl söylenmesi gerektiğine karar ver. Sonra 4. cümledeki sözü, dinleyenlerin yanlış anlamayacağı biçimde açık söyle. Kaydın yalnız bu cihazda kalır; istersen silebilirsin.
- **Araç:** sinav_sayfasi · **Adımlar:** Metni oku. → Nasıl söyleneceğine karar ver. → Sözü açık ve sesli söyle.
- **Devre:** Sade sınav ekranı: başlık ve numaralı cümleler; devre, robot ve çırak yok. Cevap sırasında geri bildirim verilmez; sınav bitince soru bazında bileşen analizi gösterilir ve eksik bileşen ilgili öğretim seviyesine yönlendirilir. Doğru karar: açık; söz 'çok şaşırıp hayran kaldık' iletisini taşır.
- **Çözüm:** Karar: açık (a). Örnek söz: "Birkaç gün sonra ipin üstünde parlayan kristalleri görünce hepimiz çok şaşırdık ve hayran kaldık."
- **Kanıt:** cümle [4, 5] (0 = başlık; 100+ = ikinci metin) — “hepimizin ağzı açık kaldı”
- **Etkileşim (adimli) — cevap anahtarı:**
  - Adım 1 (Bağlam) · secim
    - ✔ Açık: Dinleyenler Türkçeyi yeni öğreniyor; deyimi harfiyen anlayabilirler.
    - ✘ Örtük: Deyim anıyı daha eğlenceli yapar; dinleyenler sözün ne demek olduğunu nasılsa sonradan kendileri anlar. — `E_CONTEXT`: Dinleyenler deyimi bilmeyebilir; ağızlarının gerçekten açık kaldığını sanabilirler.
    - ✘ Hem açık hem örtük: Deyimi söyleyip yanına bir benzetme de eklemeliyim. — `E_STILLFIG`: Yeni örtük parçalar dinleyeni daha çok şaşırtır; ileti açık söylenmeli.
    - _Tek cevap denetimi:_ {"need": "acik"}
  - Adım 2 (Açık İfade) · kayit
    - _Sözlü ürün: yerel kayıt (isteğe bağlı) ya da yetişkin dinler; cihazda kalır._
    - **Alanlar:** Konuk öğrencilere söyleyeceğin açık söz
    - **Örnek cevap:** Birkaç gün sonra ipin üstünde parlayan kristalleri görünce hepimiz çok şaşırdık ve hayran kaldık.
    - ✘ ağzı açık — `E_STILLFIG`: Deyim sözde tekrar edilmiş.
- **Rubrik (otomatik puan yok; öğretmen/ebeveyn onayı):** İletinin öğeleri (kristalleri görmek, çok şaşırıp hayran kalmak) sözünde var.; Sözün açık; deyim kalmadı.; Bağlama uygun: dinleyenler Türkçeyi yeni öğrendiği için doğrudan söyledin.
- **Yanlışta:** E_CONTEXT → L6: Bağlama uymayan bir karar verdin. Kim okuyacak ya da dinleyecek, nerede, ne amaçla? Yönerge, rapor ve ölçüm açık; afiş ve tanıtım örtük olabilir.; E_STILLFIG → L1: Açıklarken örtük parçayı tekrar ettin. Deyimin ya da benzetmenin yerine iletinin kendisini yaz.
- **Kazanım:** T.K.6.21.b · yardım: none

### 084 · Sınav · Konuşma için iletiye uyan Kese deyimini seçip sözlü örtük ifadede kullanma (sınav)

- **Metin:** D237 — tanıtım yazısı: “Atölyeye Gelen Üç Boyutlu Yazıcı”
- **Görev:** Metni oku. Can, konuşmasında yazıcının kulübe getirdiği değişikliği bir deyimle anlatacak. Önce aşağıdaki kartlardan, anlamı bu iletiye uyanı seç. Sonra bu deyimi kalıbını bozmadan kullanarak Can'ın konuşmasındaki cümleyi sesli söyle. Kaydın yalnız bu cihazda kalır; istersen silebilirsin.
- **Araç:** sinav_sayfasi · **Adımlar:** Metni oku. → İletiye uyan kartı seç. → Cümleni sesli söyle.
- **Devre:** Sade sınav ekranı: başlık ve numaralı cümleler; devre, robot ve çırak yok. Cevap sırasında geri bildirim verilmez; sınav bitince soru bazında bileşen analizi gösterilir ve eksik bileşen ilgili öğretim seviyesine yönlendirilir. Doğru kart: çığır açmak.
- **Çözüm:** Kart: çığır açmak (a). Örnek söz: "Üç boyutlu yazıcı, kulübümüzde robot parçası yapmada çığır açtı; artık parçalarımızı kendimiz üretiyoruz."
- **Kanıt:** cümle [4] (0 = başlık; 100+ = ikinci metin) — “bambaşka bir çalışma dönemi başladı”
- **Etkileşim (adimli) — cevap anahtarı:**
  - Adım 1 (Unsur) · secim
    - ✔ çığır açmak — bir alanda yeni bir yol, yeni bir dönem başlatmak
    - ✘ gözden düşmek — eskiden gördüğü ilgiyi ve değeri yitirmek — `E_MISUSE`: Yazıcı değer yitirmedi; tam tersine kulübe yeni bir dönem getirdi.
    - ✘ yerinde saymak — hiç ilerleme gösterememek — `E_MISUSE`: Kulüp yerinde saymadı; yazıcıyla yeni bir yola girdi.
    - ✘ kulak asmamak — söyleneni önemsememek, dikkate almamak — `E_MISUSE`: İleti bir şeyi önemsememek değil; yeni bir dönem başlatmak.
  - Adım 2 (Örtük İfade) · kayit
    - _Sözlü ürün: yerel kayıt (isteğe bağlı) ya da yetişkin dinler; cihazda kalır._
    - **Alanlar:** Can'ın konuşmasındaki cümle
    - **Örnek cevap:** Üç boyutlu yazıcı, kulübümüzde robot parçası yapmada çığır açtı; artık parçalarımızı kendimiz üretiyoruz.
    - ✘ çığır (kapa|başlat) — `E_FORM`: Deyimin kalıbı bozulmuş; Kese kartındaki biçim kullanılmalı.
- **Rubrik (otomatik puan yok; öğretmen/ebeveyn onayı):** Unsur: iletiye uyan Kese deyimi (çığır açmak) kalıbı bozulmadan kullanıldı.; İleti korunmuş: yazıcının kulüpte yeni bir dönem başlattığı anlaşılıyor.; Bağlama uygun: fuar konuşması için kısa ve örtük.
- **Yanlışta:** E_MISUSE → L5: Bu Kese kartının anlamı iletine uymuyor. Kartın arkasındaki anlamı oku ve iletinle karşılaştır.; E_FORM → L5: Deyimin kalıbı bozuldu. Kese kartındaki sözcükleri değiştirmeden, yalnız ekleri cümleye uydurarak kullan.
- **Kazanım:** T.K.6.21.a, T.K.6.21.b · yardım: none

### 085 · Sınav · Yemekhane yazılarını açık/örtük bağlama göre ayırma ve yönergedeki deyimin açık biçimini seçme (sınav)

- **Metin:** D238 — duyuru: “Yemekhanenin Gürültü Bekçisi Robot Ayıcık”
- **Görev:** Metni oku. Önce yemekhane için yazılacak dört yazıyı, açık mı yazılmalı yoksa örtük de yazılabilir mi diye ayır. Sonra 3. cümledeki yönergenin, yönerge panosuna uygun açık biçimini seç.
- **Araç:** sinav_sayfasi · **Adımlar:** Metni oku. → Dört yazıyı iki gruba ayır. → Yönergenin açık biçimini seç.
- **Devre:** Sade sınav ekranı: başlık ve numaralı cümleler; devre, robot ve çırak yok. Cevap sırasında geri bildirim verilmez; sınav bitince soru bazında bileşen analizi gösterilir ve eksik bileşen ilgili öğretim seviyesine yönlendirilir. Doğru: y1, y2 açık; y3, y4 örtük olabilir. Açık biçim: a.
- **Çözüm:** Ayırma: y1 (yönerge) ve y2 (ölçüm kaydı) açık; y3 (afiş) ve y4 (davetiye) örtük de yazılabilir. Açık biçim: a — "Ayıcık patisini kaldırınca hemen susun ve konuşmayı bırakın."
- **Kanıt:** cümle [3] (0 = başlık; 100+ = ikinci metin) — “hemen dut yemiş bülbüle dönün”
- **Etkileşim (adimli) — cevap anahtarı:**
  - Adım 1 (Bağlam) · siniflama
    - **Açık yazılmalı** ← Yönerge panosu: ayıcık patisini kaldırınca ne yapılacağı; Yemekhane defteri: robotun ölçtüğü öğle ses düzeyi
    - **Örtük de yazılabilir** ← Tanıtım afişi: ayıcık robotun sakin yemekleri ne kadar sevdiği; Şenlik davetiyesi: ayıcık robotun konukları sevinçle beklediği
    - ✘ Yönerge panosu: ayıcık patisini kaldırınca ne yapılacağı → Örtük de yazılabilir — `E_CONTEXT`: Yönerge her zaman açık yazılır; okuyan ne yapacağını doğrudan bilmeli.
    - ✘ Yemekhane defteri: robotun ölçtüğü öğle ses düzeyi → Örtük de yazılabilir — `E_FACTBEND`: Ölçüm kaydı örtük yazılmaz; ses düzeyi olduğu gibi kaydedilir.
  - Adım 2 (Açık İfade) · secim
    - ✔ Ayıcık patisini kaldırınca hemen susun ve konuşmayı bırakın.
    - ✘ Ayıcık patisini kaldırınca bir bülbül gibi sessizce ve yavaşça ötmeye başlayın. — `E_STILLFIG`: Örtük parça ('bülbül gibi') yönergede kalmış.
    - ✘ Ayıcık patisini kaldırınca dut yiyip hemen susun. — `E_LITERAL`: Deyim harfiyen okunmuş; yönergede dut yemek yok.
    - ✘ Ayıcık patisini kaldırınca yemekhaneden sessizce ve hemen dışarı çıkın. — `E_KERNEL`: İleti susmak; yemekhaneden çıkmak başka bir yönerge olur.
    - _Tek cevap denetimi:_ {"keep": ["patisini kaldır", "sus"], "figurative": ["dut yemiş bülbüle dönmek", "dut", "bülbül"]}
- **Yanlışta:** E_CONTEXT → L6: Bağlama uymayan bir karar verdin. Kim okuyacak ya da dinleyecek, nerede, ne amaçla? Yönerge, rapor ve ölçüm açık; afiş ve tanıtım örtük olabilir.; E_FACTBEND → L4: Ölçüm, sayı ve bilimsel bilgi abartılmaz; onlar her zaman açık ve doğru yazılır.; E_STILLFIG → L1: Açıklarken örtük parçayı tekrar ettin. Deyimin ya da benzetmenin yerine iletinin kendisini yaz.; E_LITERAL → L1: Sözü harfiyen okudun; sözcüklerin resmine baktın. Asıl iletiyi bul: kim, ne yaptı, nasıl?; E_KERNEL → L1: Cümlende iletinin bir öğesi eksik ya da değişmiş. Korunacak öğeleri (kim, ne, nasıl) tek tek denetle.
- **Kazanım:** T.Y.6.16.b · yardım: none

### 086 · Sınav · Fuar kartı için iletiye uyan Kese deyimini seçip kalıbıyla yazılı örtük cümle kurma (sınav)

- **Metin:** D239 — fuar kartı: “Devrilmeden Duran Robot Dengeci”
- **Görev:** Metni oku. Ekip, robotun devrilme sorununu nasıl çözdüklerini fuar kartına bir deyimle yazacak. Önce aşağıdaki kartlardan, anlamı bu iletiye uyanı seç. Sonra bu deyimi kalıbını bozmadan kullanarak fuar kartı cümlesini yaz. Yazın yalnız bu cihazda kalır; istersen silebilirsin.
- **Araç:** sinav_sayfasi · **Adımlar:** Metni oku. → İletiye uyan kartı seç. → Fuar kartı cümleni yaz.
- **Devre:** Sade sınav ekranı: başlık ve numaralı cümleler; devre, robot ve çırak yok. Cevap sırasında geri bildirim verilmez; sınav bitince soru bazında bileşen analizi gösterilir ve eksik bileşen ilgili öğretim seviyesine yönlendirilir. Doğru kart: işin içinden çıkmak.
- **Çözüm:** Kart: işin içinden çıkmak (a). Örnek: "Ekibimiz, eğim algılayıcısını yeniden ayarlayarak işin içinden çıktı; Dengeci artık hiç devrilmeden yürüyor."
- **Kanıt:** cümle [3] (0 = başlık; 100+ = ikinci metin) — “yeniden ayarladı”
- **Etkileşim (adimli) — cevap anahtarı:**
  - Adım 1 (Unsur) · secim
    - ✔ işin içinden çıkmak — zor bir işi sonuçlandırmak, sorunu çözmek
    - ✘ yerinde saymak — hiç ilerleme gösterememek — `E_MISUSE`: Ekip ilerledi ve sorunu çözdü; bu kart tam tersini söyler.
    - ✘ havadan sudan konuşmak — önemsiz, gelişigüzel konulardan söz etmek — `E_MISUSE`: İleti sorunun çözülmesi; boş konuşmakla ilgisi yok.
    - ✘ burnu havada olmak — kendini başkalarından üstün görmek — `E_MISUSE`: Kartta ekibin kendini üstün gördüğü değil, sorunu çözdüğü anlatılacak.
  - Adım 2 (Örtük İfade) · yazma
    - **Alanlar:** Fuar kartı cümlen
    - **Örnek cevap:** Ekibimiz, eğim algılayıcısını yeniden ayarlayarak işin içinden çıktı; Dengeci artık hiç devrilmeden yürüyor.
    - ✘ işin (dışından|içinden kaç) — `E_FORM`: Deyimin kalıbı bozulmuş; kartta 'işin içinden çıkmak' yazar.
- **Rubrik (otomatik puan yok; öğretmen/ebeveyn onayı):** Unsur: iletiye uyan Kese deyimi (işin içinden çıkmak) kalıbı bozulmadan kullanıldı.; İleti korunmuş: ekibin robotun devrilme sorununu çözdüğü anlaşılıyor.; Bağlama uygun: fuar kartı için kısa ve örtük.
- **Yanlışta:** E_MISUSE → L5: Bu Kese kartının anlamı iletine uymuyor. Kartın arkasındaki anlamı oku ve iletinle karşılaştır.; E_FORM → L5: Deyimin kalıbı bozuldu. Kese kartındaki sözcükleri değiştirmeden, yalnız ekleri cümleye uydurarak kullan.
- **Kazanım:** T.Y.6.16.a, T.Y.6.16.b · yardım: none


## 15 · MEB Değerlendirme Yuvaları

Tema: değerlendirme · Kodlar: kaynak/hak bekliyor

- **087** · MEB yuvası — resmî soru, kaynak ve kullanım hakkı doğrulanınca eklenir.
- **088** · MEB yuvası — resmî soru, kaynak ve kullanım hakkı doğrulanınca eklenir.
- **089** · MEB yuvası — resmî soru, kaynak ve kullanım hakkı doğrulanınca eklenir.
- **090** · MEB yuvası — resmî soru, kaynak ve kullanım hakkı doğrulanınca eklenir.
- **091** · MEB yuvası — resmî soru, kaynak ve kullanım hakkı doğrulanınca eklenir.
- **092** · MEB yuvası — resmî soru, kaynak ve kullanım hakkı doğrulanınca eklenir.
- **093** · MEB yuvası — resmî soru, kaynak ve kullanım hakkı doğrulanınca eklenir.
- **094** · MEB yuvası — resmî soru, kaynak ve kullanım hakkı doğrulanınca eklenir.
- **095** · MEB yuvası — resmî soru, kaynak ve kullanım hakkı doğrulanınca eklenir.
- **096** · MEB yuvası — resmî soru, kaynak ve kullanım hakkı doğrulanınca eklenir.
- **097** · MEB yuvası — resmî soru, kaynak ve kullanım hakkı doğrulanınca eklenir.
- **098** · MEB yuvası — resmî soru, kaynak ve kullanım hakkı doğrulanınca eklenir.
- **099** · MEB yuvası — resmî soru, kaynak ve kullanım hakkı doğrulanınca eklenir.
- **100** · MEB yuvası — resmî soru, kaynak ve kullanım hakkı doğrulanınca eklenir.
- **101** · MEB yuvası — resmî soru, kaynak ve kullanım hakkı doğrulanınca eklenir.

## Metinler

### D001 · diyalog · Fesleğen Saksısındaki İlk Damla

_Yazar/kaynak: Fuar defteri (kurmaca) · tema 5 · konu: fesleğen saksısına su damlatan robot · kurmaca_

0. **Fesleğen Saksısındaki İlk Damla** (başlık)

1. Ece: Harfi, fesleğen saksısına su damlatan robotumuz bu sabah ilk kez kendi kendine çalıştı!
2. Harfi: Bu güzel bir haber; takımınız o anda ne yaptı?
3. Ece: Robot ilk damlayı toprağa bırakınca hepimizin etekleri zil çaldı.
4. Harfi: Ekranımda eteklerde çalan küçük ziller belirdi, ama hiçbirinizin üstünde etek yok ki!
5. Deniz: Robotun kolu ise kaplumbağa gibi yavaş uzanıyor; onu biraz hızlandırmalıyız.
6. Ilgın Hanım: Harfi her sözü harfiyen anlar; ona ne demek istediğinizi açıkça söyleyin.

### D002 · buluş defteri · Kuş Yemliği Kamerası

_Yazar/kaynak: Zeynep ile Mert'in buluş defteri (kurmaca) · tema 5 · konu: kuş yemliğini izleyen kamera · kurmaca_

0. **Kuş Yemliği Kamerası** (başlık)

1. Zeynep ve Mert, okul bahçesindeki kuş yemliğine küçük bir kamera taktı.
2. Kamera, yemliğe bir kuş konar konmaz fotoğraf çekiyor.
3. Mert deftere şöyle yazdı: Kameramız her sabah güneşten önce uyanıp kuşları bekliyor.
4. Zeynep de altına ekledi: İlk hafta çektiğimiz fotoğraflara bin kez baktık.

5. Fotoğraflarda bir serçenin yemliğe her gün aynı saatte geldiği görülüyor.
6. Gelecek hafta kameranın yanına kuşları ürkütmeyen küçük bir gölgelik ekleyecekler.

### D003 · haber · Çatıdaki Rüzgâr Ölçer Döndü

_Yazar/kaynak: Okul Bülteni (kurmaca) · tema 5 · konu: çatıya kurulan rüzgâr ölçer · kurmaca_

0. **Çatıdaki Rüzgâr Ölçer Döndü** (başlık)

1. Okulumuzun çatısına bilim kulübünün yaptığı bir rüzgâr ölçer kuruldu.
2. Ölçerin üç küçük kanadı, rüzgâr estikçe bir çubuğun çevresinde dönüyor.
3. Dün öğleden sonra kanatlar fırıl fırıl döndü.
4. Kulüp başkanı Sude o anı şöyle anlattı: Rüzgâr ölçer sanki “Bugün rüzgâr çok güçlü, uçurtmaları hazırlayın!” diye sesleniyordu.

5. Kulüp, ölçerin gösterdiği değerleri her gün bir tabloya işliyor.
6. Tablo, fuarda bilim kulübü standında sergilenecek.

### D004 · günlük · Kedi Mama Makinesinin Kapağı

_Yazar/kaynak: Nehir'in fuar günlüğü (kurmaca) · tema 5 · konu: kedi mama makinesi · kurmaca_

0. **Kedi Mama Makinesinin Kapağı** (başlık)

1. Fuara iki gün kaldı ve kedi mama makinemiz neredeyse hazır.
2. Makine, sabah ve akşam kabın içine bir avuç mama bırakıyor.
3. Asıl sorun kapaktı: Kedimiz Pamuk kapağı patisiyle kolayca açıyordu.
4. Arda ile bütün hafta bu kapak için kafa yorduk.

5. Sonunda kapağa, yalnızca makine açınca kalkan küçük bir mandal ekledik.
6. Pamuk şimdi kabın başında oturup mama saatini bekliyor.

### D005 · diyalog · Kelebek Kanatlı Vantilatör

_Yazar/kaynak: Fuar defteri (kurmaca) · tema 5 · konu: sessiz çalışan masa vantilatörü · kurmaca_

0. **Kelebek Kanatlı Vantilatör** (başlık)

1. Kerem: Harfi, standımızdaki masa vantilatörünü dinle; neredeyse hiç ses çıkarmıyor.
2. Harfi: Ses ölçerim çok düşük bir değer gösteriyor; kanatlar nasıl bu kadar sessiz?
3. Elif: Kanatları ince ve esnek bir plastikten yaptık, bu yüzden havayı yumuşakça itiyor.
4. Kerem: Uzaktan kumandası da çok hafif; cebe koyunca varlığını unutuyorsun.
5. Ilgın Hanım: Afişiniz için bu iletileri ziyaretçilerin aklında kalacak biçimde söyleyebilirsiniz.
6. Elif: Ölçüm sonuçlarını da afişin altına açıkça yazacağız.

### D006 · tanıtım yazısı · Merdiven Tırmanan Taşıyıcı

_Yazar/kaynak: Mavi Takım (kurmaca) · tema 5 · konu: merdiven çıkan yük taşıyıcısı · kurmaca_

0. **Merdiven Tırmanan Taşıyıcı** (başlık)

1. Mavi Takım, okulun deposuna malzeme kolilerini taşıyan küçük bir taşıyıcı tasarladı.
2. Taşıyıcının altında, basamaklara tutunan üç tekerlekli iki döner kol var.
3. Taşıyıcı, kendi gövdesinden ağır kutuları hiç zorlanmadan sırtında taşıyor.
4. Basamakları tek tek, dengesini kaybetmeden çıkıyor.

5. Deneme gününde taşıyıcı, koliyi düşürmeden üst kata ulaştırdı.
6. Takım şimdi fuar ziyaretçileri için bir tanıtım afişi hazırlıyor.

### D007 · blog yazısı · Elma Bahçesinin Yeni Yardımcısı

_Yazar/kaynak: Fuar Blogu (kurmaca yazar Yiğit Ertaş) · tema 5 · konu: elma toplayan tırmanıcı robot · kurmaca_

0. **Elma Bahçesinin Yeni Yardımcısı** (başlık)

1. Yeşil Takım'ın fuardaki projesi, elma ağaçlarına tırmanan küçük bir toplayıcı robot.
2. Robotun dört kolu, gövdeyi dallara sararak tutunuyor.
3. Robot dal dal çok çevik tırmanıyor ve en uçtaki elmalara bile ulaşıyor.
4. Topladığı elmaları sırtındaki yumuşak torbaya bırakıyor.

5. Takım, robotun dallara zarar vermediğini bahçıvanla birlikte denedi.
6. Ziyaretçiler robotu fuarda küçük bir elma ağacı maketinde izleyebilecek.

### D008 · mektup · Kar Tatilinde Doğan Buluş

_Yazar/kaynak: Turuncu Takım (kurmaca) · tema 5 · konu: karda yol açan paletli araç · kurmaca_

0. **Kar Tatilinde Doğan Buluş** (başlık)

1. Sevgili beşinci sınıflar, kar tatilinde bahçedeki yolu açmak için paletli küçük bir araç yaptık.
2. Aracın önünde eğik bir kürek var; araç ilerledikçe karı iki yana itiyor.
3. Paletli araç karın üstünde batmadan, kayarak ilerliyor.
4. Denemede okul kapısından spor salonuna kadar olan yolu tek seferde açtı.

5. Aracı fuarda tanıtacağız ve sizi de standımıza bekliyoruz.
6. Sevgilerimizle, Turuncu Takım.

### D009 · buluş defteri · Kayıp Anahtar Bulucu

_Yazar/kaynak: Defne ile Ozan'ın buluş defteri (kurmaca) · tema 5 · konu: kaybolan anahtarı bulan cihaz · kurmaca_

0. **Kayıp Anahtar Bulucu** (başlık)

1. Defne ile Ozan'ın buluşu, anahtarlığa takılan küçük bir verici ile duvardaki bir bulucudan oluşuyor.
2. Anahtar kaybolunca kapının yanındaki düğmeye basılıyor ve bulucu çalışmaya başlıyor.
3. Anahtar bulucu, kaybolan anahtarı bulana kadar aramayı sürdürüyor.
4. Anahtar yakındayken bulucu kısa kısa sesli uyarı veriyor.

5. Ozan, cihazı kanepenin arasında kaybolan bir anahtarla denedi ve anahtar hemen bulundu.
6. Fuarda ziyaretçiler, saklanan bir anahtarı bulucuyla kendileri arayacak.

### D010 · röportaj · Yağmuru Fark Eden Pencere

_Yazar/kaynak: Fuar Gazetesi (kurmaca) · tema 5 · konu: yağmurda kendiliğinden kapanan pencere · kurmaca_

0. **Yağmuru Fark Eden Pencere** (başlık)

1. Muhabir Lina: Pencereniz nasıl çalışıyor?
2. Baran: Pervaza koyduğumuz nem algılayıcı, ilk yağmur damlasını fark ediyor.
3. Baran: Damla düşer düşmez küçük bir motor pencereyi kendiliğinden kapatıyor.
4. Muhabir Lina: Rüzgârlı havalarda ne oluyor?
5. Asya: Rüzgâr çok sert eserse pencere yine kendiliğinden kapanıyor.
6. Asya: Böylece sınıftaki kâğıtlar uçuşmuyor, sıralar da ıslanmıyor.

7. Muhabir Lina: Fuarda pencereyi su püskürtücüyle deneyecekmişsiniz.
8. Baran: Evet, damlayı ziyaretçiler kendileri püskürtecek.

### D011 · tanıtım yazısı · Kırışıksız Katlama Makinesi

_Yazar/kaynak: Mor Takım (kurmaca) · tema 5 · konu: gömlek katlayan makine · kurmaca_

0. **Kırışıksız Katlama Makinesi** (başlık)

1. Mor Takım'ın katlama makinesi, kurumuş gömlekleri düzgünce katlıyor.
2. Gömlek, makinenin düz tablasına serildikten sonra dört kapak sırayla kalkıyor.
3. Kapaklar gömleğin kollarını ve yanlarını içe doğru katlıyor.
4. Makine katlamayı bitirmeden önce kumaştaki kırışıkları bir silindirle düzeltiyor.

5. Böylece gömlek dolaba kırışıksız giriyor.
6. Takım, makineyi fuarda farklı boylarda gömleklerle deneyecek.

### D012 · duyuru · Bahçede Yeni Bir Kutu Var

_Yazar/kaynak: Okul Çevre Kulübü (kurmaca) · tema 5 · konu: atıkları ayıran akıllı çöp kutusu · kurmaca_

0. **Bahçede Yeni Bir Kutu Var** (başlık)

1. Okul bahçesine çevre kulübünün yaptığı akıllı bir çöp kutusu kondu.
2. Kutunun ağzındaki algılayıcı, atılan atığın kâğıt mı plastik mi olduğunu anlıyor.
3. Akıllı çöp kutusu kâğıt ve plastik atıkları ayrı bölmelere ayırıyor.
4. Kulüp, ilk hafta bölmelerin karışmadan dolduğunu gördü.

5. Lütfen yemek artıklarını bu kutuya değil, yandaki kahverengi kutuya atın.
6. Kutuyu fuar haftasında çevre kulübü standında da tanıtacağız.

### D013 · haber · Fuarın En Kalabalık Standı

_Yazar/kaynak: Okul Gazetesi (kurmaca) · tema 5 · konu: dev baloncuk üfleyen robot · kurmaca_

0. **Fuarın En Kalabalık Standı** (başlık)

1. Fuarın ikinci gününde en çok ilgi gören stant, baloncuk üfleyen robottu.
2. Robotun gövdesi küçük bir ayakkabı kutusu büyüklüğünde.
3. Ancak halkasından çıkan baloncukların bazıları bir sınıf masasından büyük oluyor.
4. Ölçüm kaydına göre robot bir dakikada otuz baloncuk üfledi.

5. Gün boyu standın önünden ziyaretçi eksik olmadı.
6. Robotu yapan Cem ile İpek, sabun karışımının tarifini standın panosuna astı.

### D014 · buluş defteri · Kurmalı Robot Kurbağa

_Yazar/kaynak: Tuna ile Melis'in buluş defteri (kurmaca) · tema 5 · konu: zıplayan kurmalı robot kurbağa · kurmaca_

0. **Kurmalı Robot Kurbağa** (başlık)

1. Tuna ve Melis, eski bir oyuncaktan kurmalı bir robot kurbağa yaptı.
2. Kurbağanın arka bacaklarında, kurulunca gerilen bir yay var.
3. Yay boşalınca kurbağa havaya sıçrıyor.
4. Ölçüm notu: Kurbağa en yüksek sıçrayışında otuz santimetre yükseldi.

5. Havadayken hiç ses çıkarmıyor, yere inerken ise masada gümbür gümbür bir ses çıkıyor.
6. Melis, inişi yumuşatmak için ayaklara keçe yapıştırmayı düşünüyor.

### D015 · haber · Balsa Planör Rampası Denendi

_Yazar/kaynak: Fuar Bülteni (kurmaca) · tema 5 · konu: balsa planör fırlatma rampası · kurmaca_

0. **Balsa Planör Rampası Denendi** (başlık)

1. Sarı Takım, balsa planörleri lastik bir şeritle fırlatan tahta bir rampa yaptı.
2. Rampanın eğimi bir vidayla ayarlanabiliyor.
3. Spor salonundaki denemede en iyi planör on iki metre uzağa gitti.
4. Takım, planörlerin burnuna küçük bir ağırlık ekleyince daha düz uçtuğunu fark etti.

5. Ziyaretçiler fuarda kendi yaptıkları planörleri de rampadan fırlatabilecek.

### D016 · diyalog · Masadaki İnce Kollu Vinç

_Yazar/kaynak: Fuar defteri (kurmaca) · tema 5 · konu: ağır yük kaldıran ince kollu vinç maketi · kurmaca_

0. **Masadaki İnce Kollu Vinç** (başlık)

1. Efe: Bu vinç maketinin kolu bir kurşun kalem kadar ince, ama bak, şu demir ağırlığı kaldırıyor.
2. Sude: Nasıl olur, kol bükülmüyor mu?
3. Efe: Makaralar sayesinde ağır yükü az bir kuvvetle kaldırabiliyor.
4. Sude: Fuarda ziyaretçiler de kolu kendileri çevirsin.
5. Efe: Olur, yanına bir de ağırlık kutusu koyarız.

### D017 · tanıtım yazısı · Daktilo ile Dokunmatik Tahta Yan Yana

_Yazar/kaynak: Eski ve Yeni Teknoloji Standı (kurmaca) · tema 5 · konu: eski daktilo ve dokunmatik yazı tahtası · kurmaca_

0. **Daktilo ile Dokunmatik Tahta Yan Yana** (başlık)

1. Eski ve Yeni Teknoloji standında yan yana iki makine duruyor.
2. Birincisi, tuşlarına basınca tıkırdayan eski bir daktilo.
3. Okulun yazıları uzun yıllar bu daktiloyla yazılmış.
4. Dokunmatik yazı tahtası gelince eski daktilo eski önemini yitirmiş, depoya kaldırılmış.

5. Yine de ziyaretçiler daktilonun tıkırtısını çok hoş buluyor.
6. Standı hazırlayan Mert, iki makineyi de ziyaretçilerin denemesine açtı.

### D018 · buluş defteri · Kapaklardan Su Değirmeni

_Yazar/kaynak: Kırmızı Takım'ın buluş defteri (kurmaca) · tema 5 · konu: plastik kapaklardan yapılan su değirmeni maketi · kurmaca_

0. **Kapaklardan Su Değirmeni** (başlık)

1. Kırmızı Takım, toplanan plastik kapaklardan bir su değirmeni maketi yaptı.
2. Kapaklar, tahta bir çarkın çevresine tek tek yapıştırıldı.
3. Çark, yukarıdan dökülen suyun ağırlığıyla dönüyor ve bağlı olduğu küçük bir taşı çeviriyor.
4. Takım, kapakları toplamak, yıkamak ve yapıştırmak için çok emek harcadı.

5. İlk denemede çark yamuk döndü; kapakların arası eşitlenince düzgün dönmeye başladı.
6. Su değirmeni standı, fuarın en çok ilgi gören yeri oldu.

### D019 · hikâye · Bahçenin Köşesindeki Böcek Oteli

_Yazar/kaynak: Fuar Öyküleri (kurmaca yazar Asya Demir) · tema 5 · konu: okul bahçesine kurulan böcek oteli · kurmaca_

0. **Bahçenin Köşesindeki Böcek Oteli** (başlık)

1. Okulun bahçesinde, çitin dibinde boş bir köşe vardı.
2. Altıncı sınıflar bir sabah buraya böceklerin barınabileceği bir otel kurmaya karar verdi.
3. Kimi kırık tuğla taşıdı, kimi kuru dalları boy boy ayırdı, kimi de çam kozalaklarını raflara dizdi.
4. Altıncı sınıflar böcek otelini birlikte, yardımlaşarak kurdu.

5. Ertesi hafta otelin deliklerinde uğur böcekleri görüldü.
6. Böcek oteli, fuarda doğa ve bilim standının en çok fotoğraf çekilen köşesi oldu.

### D020 · diyalog · Tekerleği Cetvel Olan Robot

_Yazar/kaynak: Fuar defteri (kurmaca) · tema 5 · konu: tohum eken minik tarla robotu · kurmaca_

0. **Tekerleği Cetvel Olan Robot** (başlık)

1. Jüri üyesi Ayla Hanım: Robotunuz tohumları nasıl ekiyor?
2. İpek: Robot toprağa küçük bir çukur açıyor, tohumu bırakıyor ve üstünü kapatıyor.
3. Cem: Tohumlar arasındaki aralığı da tekerleğinin kaç kez döndüğünü sayarak buluyor.
4. Jüri üyesi Ayla Hanım: Tekerleği ölçü aracı olarak kullanmak çok akıllıca bir fikir.
5. İpek: Bu fikir, bahçede ip gererek ölçmekten sıkılınca aklımıza geldi.
6. Jüri üyesi Ayla Hanım: Bu çözümü okul gazetesinde de görmek isterim.

### D100 · diyalog · Kolye Dizen Robot İnci

_Yazar/kaynak: kurmaca fuar diyaloğu · tema 5 · konu: kolye için boncuk dizen robot · kurmaca_

0. **Kolye Dizen Robot İnci** (başlık)

1. Duru: İnci bu sabah kolyedeki bütün boncukların deliklerini tek tek ölçtü, sonra boncukları ipe dizdi.
2. Kerem: Her boncuğun rengini üç kez kontrol etti, en küçük ayrıntıyı bile atlamadı.
3. Duru: Ziyaretçiler bunu afişte görmeli; İnci'nin ne kadar titiz çalıştığı akıllarında kalsın.

4. Kerem: Altıncı sınıflar da yarın robotu kendileri çalıştıracak, onlara da bir kart hazırlamalıyız.
5. Duru: Kartta önce ip makarasını robotun koluna takmalarını, sonra yeşil düğmeye basmalarını yazalım.
6. Kerem: Makarayı takmadan düğmeye basarlarsa İnci boşluğa boncuk dizmeye çalışır.

### D101 · buluş defteri · Akıllı Sebilin Deneme Günleri

_Yazar/kaynak: Nehir'in buluş defteri (kurmaca) · tema 5 · konu: damacanası boşalınca ışık yakan su sebili · kurmaca_

0. **Akıllı Sebilin Deneme Günleri** (başlık)

1. Pazartesi: Kantinin yanındaki su sebiline, damacana boşalınca ışığı yanan bir düzenek taktım.
2. Düzenek, damacana yarıya inince sarı, tamamen boşalınca kırmızı yanıyor.

3. Salı: Sebilim teneffüs boyunca nöbet tuttu, kırmızı ışığıyla görevliye göz kırptı.
4. Görevli de ışığı görünce damacanayı hemen değiştirdi.

5. Çarşamba: Kantin çok kalabalıktı ama sebil yine doğru renkte yandı.
6. Perşembe günü fuar jürisine kısa bir rapor vereceğim.

### D102 · haber · Hışır Okul Yolunu Süpürdü

_Yazar/kaynak: Okul Gazetesi (kurmaca muhabir Baran Tekin) · tema 5 · konu: okul yolundaki yaprakları süpüren robot · kurmaca_

0. **Hışır Okul Yolunu Süpürdü** (başlık)

1. Dün gece esen sert rüzgâr, okulun giriş yolunu kuru yapraklardan bir halıyla kapladı.
2. Sabah erkenden robot kulübünün yaptığı Hışır, dönen fırçalarıyla yolu temizlemeye başladı.

3. Hışır, öğrenciler gelmeden önce giriş yolunun tamamını süpürdü.
4. Kulüp üyeleri, robotun bu işi ilk kez tek başına başardığını söyledi.

5. Fuar komitesi, Hışır'ı tanıtmak için standın önüne bir afiş asılmasını istedi.

### D103 · günlük · Pencere Önünde Dans Eden Çiçek

_Yazar/kaynak: Emir'in günlüğü (kurmaca) · tema 5 · konu: güneş ışığıyla sallanan dans eden oyuncak çiçek · kurmaca_

0. **Pencere Önünde Dans Eden Çiçek** (başlık)

1. Bugün sınıfın penceresindeki dans eden oyuncak çiçeğin verilerine baktım.
2. Çiçek öğleden sonra öyle hızlı sallandı ki yerinden fırlayıp tavana yapışacak sandım.
3. Ekrandaki sayaç, güneş ışığının en güçlü geldiği zamanı öğleden sonra olarak gösterdi.

4. Sabah ise çiçek neredeyse hiç sallanmamıştı.
5. Ilgın Hanım bu verileri fen sınıfının panosundaki ölçüm sayfasına yazmamı istedi.

### D104 · duyuru · Gözcü ile Gökyüzü Gecesi

_Yazar/kaynak: Gözlem Kulübü (kurmaca) · tema 5 · konu: teleskobu yıldızlara çeviren robot · kurmaca_

0. **Gözcü ile Gökyüzü Gecesi** (başlık)

1. Gözlem kulübümüzün robotu Gözcü, teleskobu kendiliğinden seçilen yıldıza çeviriyor.
2. Kulüp, perşembe akşamı okul bahçesinde bir gözlem gecesi düzenliyor.

3. Gecede aileler, Gözcü'nün yardımıyla teleskoptan yıldızlara bakabilecek.
4. Kulüp üyeleri, ailelere gönderilecek davetiyeyi hazırlamaya başladı.
5. Davetiyede kulübün aileleri ne kadar büyük bir istekle beklediği anlatılacak.

### D105 · afiş taslağı · Kağıtçık'ın Katlama Gösterisi

_Yazar/kaynak: Origami Kulübü (kurmaca) · tema 5 · konu: origami katlayan robot kol · kurmaca_

0. **Kağıtçık'ın Katlama Gösterisi** (başlık)

1. Kağıtçık, renkli kâğıtlardan kuş, kurbağa ve tekne katlayan bir robot koldur.
2. Kolu kâğıdı hiç yırtmadan, ince ince ve çok hızlı katlıyor.
3. Harfi afişe şimdilik yalnız “Kağıtçık hızlı katlar.” yazdı.
4. Gösteri cuma öğleden sonra ikinci salonda.

### D106 · diyalog · Dans Pistinin Kenarında

_Yazar/kaynak: kurmaca fuar diyaloğu · tema 5 · konu: dans pistinde dönen robot · kurmaca_

0. **Dans Pistinin Kenarında** (başlık)

1. Melis: Müzik başlayınca robotumuz Tango pistte bir fırıldak gibi dönüyor.
2. Ozan: Dönerken kolları iki yana açılıyor, yanına gelen birine çarpabilir.
3. Melis: O zaman pistin çevresine sarı bir şerit çekelim.

4. Ozan: Fuar komitesi de pistin yanına bir güvenlik notu asmamızı istedi.
5. Melis: Kıvılcım nota “Tango fırtınası yaklaşanı savurur!” yazmak istiyor.

### D107 · afiş taslağı · Çizgi Takipçileri Yarışı

_Yazar/kaynak: Yarış Kulübü (kurmaca) · tema 5 · konu: siyah çizgiyi izleyen yarış robotları · kurmaca_

0. **Çizgi Takipçileri Yarışı** (başlık)

1. Çizgi Takipçileri Yarışının Eli Kulağında!
2. Siyah çizgiyi izleyen robotlar spor salonundaki pistte yarışacak.
3. Yarış, fuarın son günü öğle arasında başlıyor.
4. Harfi afişi okuyunca ekranında kulağını tutan bir el belirdi.

### D108 · fuar kartı · Bulucu Kayıp Kitabın İzinde

_Yazar/kaynak: Kütüphane Kulübü (kurmaca) · tema 5 · konu: kütüphanede kaybolan kitabı bulan robot · kurmaca_

0. **Bulucu Kayıp Kitabın İzinde** (başlık)

1. Bulucu, okul kütüphanesinde yanlış rafa konmuş kitapları bulan küçük bir robottur.
2. Boyu bir kalem kutusu kadar ama kütüphanenin bütün raflarını tek tek dolaşabiliyor.
3. Kitabın sırtındaki etiketi okuyup doğru rafı ekranında gösteriyor.
4. Fuar afişinde Bulucu'nun küçüklüğü ile yaptığı büyük iş birlikte anlatılacak.

### D109 · haber · Satranç Standında Şaşkın Yüzler

_Yazar/kaynak: Fuar Bülteni (kurmaca muhabir Sena Aydın) · tema 5 · konu: satranç oynayan robot kol · kurmaca_

0. **Satranç Standında Şaşkın Yüzler** (başlık)

1. Fuarın en kalabalık standı, satranç oynayan robot kol Fil'in standıydı.
2. Fil, rakibinin taşını oynamasını bekliyor, sonra kendi taşını ince parmaklarıyla sürüyordu.

3. İzleyenler, Fil'in hiç beklenmedik hamlelerini görünce şaşkınlıkla bakakaldı.
4. Fil'in ekibi, standın önüne asılacak afiş için bir cümle arıyor.
5. Afişte Fil'in hamlelerinin izleyenleri ne kadar şaşırttığı anlatılmalı.

### D110 · buluş defteri · Defne'nin Kendiliğinden Dolan Kirpi Suluğu

_Yazar/kaynak: Defne'nin buluş defteri (kurmaca) · tema 5 · konu: bahçedeki kirpiler için kendiliğinden dolan suluk · kurmaca_

0. **Defne'nin Kendiliğinden Dolan Kirpi Suluğu** (başlık)

1. Suluğumun üstünde, içine bir haftalık su sığan saydam bir hazne var.
2. Alttaki kap boşalınca hazneden kaba yeni su iniyor.

3. Suluğun çatısını eğik yaptım; düşen yapraklar yana kayıyor, su temiz kalıyor.
4. İlk hafta suluğa her akşam kirpiler geldi.

5. Rüzgârlı bir akşam suyun tertemiz kaldığını görünce çok sevindim.
6. Defterimin bu sayfası fuarda ziyaretçilere gösterilecek.

### D111 · buluş defteri · Esinti'nin Sarı Işığı

_Yazar/kaynak: Sınıf Buluş Ekibi (kurmaca) · tema 5 · konu: sınıf havasını izleyen ışıklı kutu · kurmaca_

0. **Esinti'nin Sarı Işığı** (başlık)

1. Esinti, sınıfın havasını izleyen avuç içi büyüklüğünde bir kutu.
2. Sınıfın havası temizken ışığı yeşil yanıyor.
3. Hava ağırlaşınca ışık sarıya dönüyor.

4. Denemelerde ışık sarıya dönünce pencereyi beş dakika açtık ve ışık yeniden yeşile döndü.
5. Kutuyu sınıf arkadaşlarımıza bir tanıtım yazısıyla anlatmak istiyoruz.

### D112 · haber · Teneffüsün Top Avcısı Toparlak

_Yazar/kaynak: Okul Bülteni (kurmaca muhabir Ece Yalın) · tema 5 · konu: teneffüste top toplayan robot · kurmaca_

0. **Teneffüsün Top Avcısı Toparlak** (başlık)

1. Altıncı sınıfların yaptığı Toparlak, teneffüste bahçeye dağılan topları toplayan bir robot.
2. Dünkü teneffüste Toparlak, on iki topu bulup kapının yanındaki top kutusuna bıraktı.

3. Çalıların arasına kaçan iki top bile onun kamerasından kurtulamadı.
4. Ekip, Toparlak'ı fuarda buluş defterinin bir sayfasıyla tanıtacak.
5. Sayfada hem toplanan top sayısı hem de robotun ne kadar iyi top bulduğu yer alacak.

### D113 · tanıtım yazısı · Akvaryumun Hafta Sonu Bekçisi

_Yazar/kaynak: Fen Kulübü (kurmaca) · tema 5 · konu: akvaryum balıklarını besleyen robot · kurmaca_

0. **Akvaryumun Hafta Sonu Bekçisi** (başlık)

1. Sınıfımızın akvaryumunda dört japon balığı yaşıyor.
2. Hafta sonları okul boş kaldığı için balıkları besleyecek kimse olmuyordu.

3. Bu yüzden Minnoş adlı küçük bir besleme robotu yaptık.
4. Minnoş her akşam saat altıda balıklara bir kaşık yem veriyor.
5. Kamerasıyla suyun bulanıklaştığını görürse ekranına uyarı yazıyor.

6. Fuarda nöbetçi öğrenciler için Minnoş'u anlatan bir duyuru hazırlayacağız.

### D114 · blog yazısı · Kulübümüzün Duvar Saati Projesi

_Yazar/kaynak: Robot Kulübü blogu (kurmaca) · tema 5 · konu: eski duvar saatini teneffüs ziline bağlayan kulüp · kurmaca_

0. **Kulübümüzün Duvar Saati Projesi** (başlık)

1. Okul deposunda unutulmuş eski bir duvar saati, yıllardır kulübümüzün dolabında duruyordu.
2. Dijital saatler yaygınlaşınca kimse ona bakmaz olmuştu.

3. Bu dönem saatin içine küçük bir algılayıcı ve renkli ışıklar yerleştirdik.
4. Artık duvar saati, teneffüs zili çalmadan hemen önce ışıklarını yakıp sınıfı uyarıyor.

5. Projeyi cumartesi sabahı spor salonundaki fuarda göstereceğiz.
6. Kardeş okulumuza da bir davet mektubu yazacağız.

### D115 · diyalog · Fuar Kapısındaki Şenlik

_Yazar/kaynak: kurmaca fuar diyaloğu · tema 5 · konu: fuar kapısında konfeti saçan robot · kurmaca_

0. **Fuar Kapısındaki Şenlik** (başlık)

1. Selin: Şenlik bugün fuar kapısında sabahtan beri durmadan konfeti saçtı.
2. Doruk: Çocukların etekleri zil çaldı, hepsi konfetilerin peşinden koştu.
3. Selin: Şenlik her konfeti yağmurunda neşeli bir ezgi de çalıyordu.
4. Doruk: Öğlene doğru konfeti haznesi boşalınca Şenlik birden dut yemiş bülbüle döndü.

5. Harfi: Ekranımda zilli etekler ve dut yiyen bir kuş var; bunlar ne demek?
6. Selin: Gel, sana stantta hepsini sesli anlatalım.

### D116 · röportaj · Pasta Süsleyen Kolun Ustası

_Yazar/kaynak: Fuar Bülteni (kurmaca röportaj) · tema 5 · konu: pasta süsleyen robot kol · kurmaca_

0. **Pasta Süsleyen Kolun Ustası** (başlık)

1. Muhabir: Standınızdaki robot kol bugün kaç pasta süsledi?
2. Arda: On iki pasta süsledi; robot kol kremayı her pastanın üstüne bir ressam gibi sürdü.
3. Muhabir: Ziyaretçiler en çok neyi sevdi?
4. Arda: Kolun çiçek desenlerini çizerken hiç titrememesini sevdiler.

5. Muhabir: Harfi de standınıza geldi mi?
6. Arda: Geldi ama “ressam” sözünü duyunca ekranında fırçalı bir adam belirdi.

### D117 · günlük · Labirentte Bir Fare Robot

_Yazar/kaynak: Umut'un günlüğü (kurmaca) · tema 5 · konu: labirentten çıkış bulan fare robot · kurmaca_

0. **Labirentte Bir Fare Robot** (başlık)

1. Bugün okulda labirent yarışı vardı.
2. Bizim fare robotumuz yarışta parladı; çıkış yolunu herkesten önce buldu.
3. Robot her köşede durup duvarları algılayıcısıyla yokluyor, sonra boş yola dönüyordu.

4. Akşam Harfi bana “Robot ışık mı saçtı?” diye sordu.
5. Yarın fuar standında ona ne demek istediğimi sesli anlatacağım.

### D118 · afiş taslağı · Çatıdaki Dönen Panel

_Yazar/kaynak: Enerji Kulübü (kurmaca) · tema 5 · konu: güneşe dönen çatı paneli · kurmaca_

0. **Çatıdaki Dönen Panel** (başlık)

1. Okul çatısındaki yeni panel sabahtan akşama döner durur.
2. Panel ziyaretçilere sesleniyor: “Güneş nereye giderse ben de yüzümü oraya çeviririm!”
3. Standımıza gelin, panelin nasıl döndüğünü yakından görün.

### D119 · mektup · Elif'ten Kâğıt Uçaklı Mektup

_Yazar/kaynak: Elif'in mektubu (kurmaca) · tema 5 · konu: kâğıt uçak fırlatan robot · kurmaca_

0. **Elif'ten Kâğıt Uçaklı Mektup** (başlık)

1. Sevgili Mert, robot kulübümüzden sana güzel haberlerim var.
2. Geçen hafta kâğıt uçak fırlatan robotumuzu bitirdik.

3. Robotu ilk kez çalıştırdığımızda sınıfta öyle bir alkış koptu ki okulun duvarları sallandı.
4. Uçaklardan biri pencereden süzülüp bahçedeki çınarın dalına kondu.

5. Fuarda robotu sana da göstermek istiyoruz.
6. Sevgiyle, Elif

### D120 · fuar kartı · Yapboz Ustası Parça

_Yazar/kaynak: Yapboz Kulübü (kurmaca) · tema 5 · konu: yapboz tamamlayan robot · kurmaca_

0. **Yapboz Ustası Parça** (başlık)

1. Parça, yapboz tamamlayan küçük bir robottur.
2. Kamerası her parçanın kenarına bakar, kolu parçayı doğru yere bırakır.
3. Kolu tahtanın üstünde hiç durmadan, hızla gezinir.
4. Bin parçalık bir yapbozu ara vermeden, çabucak bitirir.
5. Stant konuşmasını Ilgın Hanım yapacak.

### D121 · fuar kartı · Uykucu Gece Lambası

_Yazar/kaynak: Işık Atölyesi (kurmaca) · tema 5 · konu: uyku saatinde ışığını kısan gece lambası · kurmaca_

0. **Uykucu Gece Lambası** (başlık)

1. Gece lambamız, uyku saati gelince ışığını kendiliğinden yavaş yavaş kısıyor.
2. Işık birden sönmediği için oda yumuşak bir karanlığa bürünüyor.
3. Lambayı fuarda standımıza gelen ziyaretçilere sesli olarak tanıtacağız.

### D122 · haber · Karınca Robotlar Kutuları Taşıdı

_Yazar/kaynak: Fuar Bülteni (kurmaca muhabir Deniz Kaya) · tema 5 · konu: kutu taşıyan karınca robotlar · kurmaca_

0. **Karınca Robotlar Kutuları Taşıdı** (başlık)

1. Robot kulübü, karıncalardan esinlenerek avuç büyüklüğünde altı küçük robot yaptı.
2. Robotlar tek başına bir kutuyu kıpırdatamıyor.

3. Altısı bir araya gelince ise kendilerinden çok daha büyük bir kutuyu masanın bir ucundan öbür ucuna taşıyabiliyor.
4. Kulüp, fuarda bu gösteriyi yapıp ziyaretçilere kısa bir konuşma yapacak.

### D123 · diyalog · Müzedeki Yol Gösterici

_Yazar/kaynak: kurmaca fuar diyaloğu · tema 5 · konu: müzede yol gösteren rehber robot · kurmaca_

0. **Müzedeki Yol Gösterici** (başlık)

1. Ayşe: Şehir müzesindeki yeni rehber robotu gördün mü?
2. Can: Gördüm; girişte ziyaretçiye hangi salonu aradığını soruyor.
3. Ayşe: Sonra da önüne düşüp onu o salona kadar götürüyor.

4. Can: Geçen hafta müzede kaybolan bir aileyi çıkış kapısına o götürmüş.
5. Ayşe: Fuarda bu robotu tanıtan kısa bir konuşma yapacağız.

### D124 · günlük · Defterci'nin Anı Defteri Turu

_Yazar/kaynak: Fuar gönüllüsünün günlüğü (kurmaca) · tema 5 · konu: ziyaretçi anı defterini salon salon taşıyan robot · kurmaca_

0. **Defterci'nin Anı Defteri Turu** (başlık)

1. Fuarın ikinci günü, anı defterini salon salon taşıyan robotumuz Defterci hiç durmadı.
2. Ziyaretçiler defterin sayfalarına çizimler ve kısa notlar bıraktı.
3. Akşam defteri çıkış kapısının yanındaki masaya bıraktı.

4. Fuar kapanırken ziyaretçilere, eve dönmeden önce bu deftere birkaç söz yazmalarını hatırlatan kısa bir duyuru yapacağız.

### D200 · diyalog · Boya Kalemlerini Dizen Robot Filiz

_Yazar/kaynak: Bilim Fuarı Ekibi (kurmaca) · tema 5 · konu: boya kalemlerini renklerine göre dizen robot · kurmaca_

0. **Boya Kalemlerini Dizen Robot Filiz** (başlık)

1. Defne: Robotumuz Filiz, sınıftaki bütün boya kalemlerini renklerine göre tek tek diziyor ve hiçbirini atlamıyor.
2. Kerem: Dün sabah kalem kutularını öyle bir çırpıda dolaştı ki ben daha önlüğümü giyemedim.
3. Defne: Dizme bitince ekranına her kutudaki kalemlerin sayısını yazıyor.

4. Kerem: Fuar afişimizde Filiz'in hiç yorulmadan çalıştığını anlatmak istiyoruz.
5. Defne: Stantta Harfi'ye de anlatacağız; ama ona her şeyi açık söylemeliyiz.
6. Kerem: Haklısın, geçen gün bir sözümü duyunca ekranına çırpılan bir halı çizmişti!

### D201 · buluş defteri · Kazı Havuzunda Tarayıcı Robot Pusula

_Yazar/kaynak: Bilim Fuarı Ekibi (kurmaca) · tema 5 · konu: kazı havuzundan çıkan buluntuları tarayan robot · kurmaca_

0. **Kazı Havuzunda Tarayıcı Robot Pusula** (başlık)

1. Bu hafta tarayıcı robotumuz Pusula'yı okul bahçesindeki kazı havuzunda denedik.
2. Arkeoloji kulübü kumdan çıkardığı her taş aleti Pusula'nın önüne koyuyor; Pusula da taş aleti ışıkla tarıyor.
3. Sonra aletin üç boyutlu görüntüsünü büyük ekranda yavaşça döndürüyor.

4. Sınıf arkadaşım Nil, ekranda ilk görüntü belirince havuzun başındaki herkesin dönüp ekrana baktığını not etmiş.
5. Fuarda Pusula'yı hem stant konuşmasıyla tanıtacağız hem de deneme raporunu jüriye sunacağız.
6. Raporda robotun kaç aleti taradığını ve kaç görüntüyü ekrana getirdiğini tek tek yazacağız.

### D202 · haber · Her Sabah Gökyüzüne Yükselen Balon Uçuşçu

_Yazar/kaynak: Bilim Fuarı Ekibi (kurmaca) · tema 5 · konu: her sabah gökyüzüne yükselen hava gözlem balonu · kurmaca_

0. **Her Sabah Gökyüzüne Yükselen Balon Uçuşçu** (başlık)

1. Okulumuzun bilim kulübü, hava gözlemi için ipe bağlı küçük bir balon robotu tasarladı.
2. Uçuşçu adı verilen balon, her sabah okul bahçesinden yükselip bulutların arasından fotoğraf gönderiyor.
3. Kulüp üyeleri, balonun rüzgârlı sabahlarda da hiç aksatmadan yükseldiğini gördü.

4. Gönderilen fotoğraflar sınıf ekranında gün boyu gösteriliyor.
5. Kulüp, Uçuşçu'yu bilim fuarında bir tanıtım kartıyla sergileyecek.
6. Kartta balonun, ziyaretçilerin aklında kalacak tek bir cümleyle anlatılması isteniyor.

### D203 · günlük · Mercan'ın Deniz Dibindeki İlk Yolculuğu

_Yazar/kaynak: Bilim Fuarı Ekibi (kurmaca) · tema 5 · konu: deniz dibini inceleyen su altı keşif aracı · kurmaca_

0. **Mercan'ın Deniz Dibindeki İlk Yolculuğu** (başlık)

1. Bugün kulübümüzün su altı keşif aracı Mercan'ı limandaki deneme havuzuna indirdik.
2. Mercan, deniz dibinde bir kaplumbağa gibi ağır ağır ilerledi.
3. Ama yolundaki hiçbir taşın altını incelemeden geçmedi.

4. Kamerası, taşların arasına saklanan küçük yengeçleri bile görüntüledi.
5. Fuarda jüriye Mercan'ı sözlü olarak tanıtacağım.
6. Jüri, aracın deniz dibinde nasıl hareket ettiğini doğru öğrenmek istiyor.

### D210 · röportaj · Mırıldanılan Ezgiyi Notaya Çeviren Robot

_Yazar/kaynak: Yapay Zekâ Günü Ekibi (kurmaca) · tema 5 · konu: mırıldanılan ezgiyi notaya çeviren robot · kurmaca_

0. **Mırıldanılan Ezgiyi Notaya Çeviren Robot** (başlık)

1. Muhabir: Notacık adlı robotunuz okulda ne iş yapıyor?
2. Elif: Öğrencilerin mırıldandığı ezgileri dinleyip notaya çeviriyor.
3. Muhabir: Notaları nerede gösteriyor?

4. Elif: Müzik sınıfındaki büyük ekranda; isteyen notaları flütle de çalabiliyor.
5. Elif: Geçen hafta bir öğrenci, kendi uydurduğu ezgiyi ekranda nota olarak görünce ağzı kulaklarına vardı.

6. Muhabir: Yapay Zekâ Günü sunumunda bu robotu nasıl tanıtacaksınız?
7. Elif: Slaytları hazırlayan arkadaşımıza her adımı tek tek anlatacağız.

### D211 · tanıtım yazısı · Deniz Kabuklarını Tanıyan Program

_Yazar/kaynak: Yapay Zekâ Günü Ekibi (kurmaca) · tema 5 · konu: deniz kabuklarını fotoğraftan tanıyan program · kurmaca_

0. **Deniz Kabuklarını Tanıyan Program** (başlık)

1. Altıncı sınıflar, deniz kabuğu fotoğraflarına bakıp kabuğun hangi canlıya ait olduğunu söyleyen bir bilgisayar programı hazırladı.
2. Program, kabuğun üstündeki en küçük çizgiye ve rengindeki açık koyu farka tek tek bakıyor.
3. Emin olamadığı fotoğraflarda "Bu kabuğu tanıyamadım." yazıyor ve tahmin uydurmuyor.

4. Ekip, programı yaz tatilinde sahilde çekilmiş fotoğraflarla denedi.
5. Sunum günü konuklar, kendi getirdikleri kabuk resimlerini programa gösterebilecek.
6. Sunumu açacak olan Arda, konuşmasının ilk cümlesinin akılda kalmasını istiyor.

### D212 · diyalog · Kodlama Öğretmeni Robot Kodcu

_Yazar/kaynak: Yapay Zekâ Günü Ekibi (kurmaca) · tema 5 · konu: kodlama öğreten sabırlı robot · kurmaca_

0. **Kodlama Öğretmeni Robot Kodcu** (başlık)

1. Sena: Robot Kodcu'yla yazdığım kodlarda hep hata yapıyorum ama hiç üzülmüyorum.
2. Oğuz: Neden? Ben hata yapınca hemen hevesim kırılıyor.
3. Sena: Çünkü Kodcu, kod çalışmayınca hatanın yerini ekranda gösteriyor.
4. Sena: Sonra o hatayı düzelten yeni bir komut öğretiyor.

5. Oğuz: O zaman Yapay Zekâ Günü için Kodcu'ya bir afiş hazırlayalım.
6. Sena: Afişte hata yapmakla doğruyu bulmayı yan yana koyan tek bir güçlü cümle olsun.

### D213 · duyuru · Kendi Kendine Dönen Çömlek Çarkı Çarkçı

_Yazar/kaynak: Yapay Zekâ Günü Ekibi (kurmaca) · tema 5 · konu: çömlek biçimlendiren robot çark · kurmaca_

0. **Kendi Kendine Dönen Çömlek Çarkı Çarkçı** (başlık)

1. Sanat atölyesinde artık Çarkçı adlı küçük bir robot çömlek çarkı çalışıyor.
2. Çarkçı, çamuru bir rüzgâr gülü gibi döndürüp ince kollarıyla küçük bir çömleğe dönüştürüyor.
3. Çömlek biçimlenince çark kendiliğinden durup kısa bir uyarı sesi çıkarıyor.

4. Sunum günü konuklar Çarkçı'yı kendileri çalıştırabilecek.
5. Bunun için önce çarkın yanındaki yeşil düğmeye basmaları, sonra çark durana kadar beklemeleri gerekiyor.
6. Çömlek ancak çark durduktan sonra alınabilir.
7. Standdaki görevli öğrenci, bu adımları gelen her gruba sözlü olarak anlatacak.

### D214 · bilgi metni · Huzurevinde Kitap Okuyan Robot Sayfa

_Yazar/kaynak: Yapay Zekâ Günü Ekibi (kurmaca) · tema 5 · konu: huzurevinde yüksek sesle kitap okuyan robot · kurmaca_

0. **Huzurevinde Kitap Okuyan Robot Sayfa** (başlık)

1. Mahallemizdeki huzurevinde artık Sayfa adlı bir robot, kitap dinlemeyi seven büyüklere eşlik ediyor.
2. Robot, seçilen kitabı yüksek sesle ve tane tane okuyor.
3. Büyükler isterse bir düğmeyle okumayı durdurup aynı sayfayı yeniden açtırabiliyor.

4. Sayfa, her okumanın sonunda kitabın hangi bölümünde kalındığını ekranına yazıyor.
5. Akşamları büyükler robotun çevresinde toplanıp okunan hikâyeleri konuşuyor.

6. Projeyi hazırlayan öğrenciler, sunum günü dağıtılacak broşüre robotu anlatan kısa bir paragraf yazacak.

### D220 · diyalog · Mısır Tarlasının Nöbetçisi Tıkır

_Yazar/kaynak: Bilim Fuarı Ekibi (kurmaca) · tema 5 · konu: tarladan kargaları uzaklaştıran robot korkuluk · kurmaca_

0. **Mısır Tarlasının Nöbetçisi Tıkır** (başlık)

1. Bahar: Rıza Amca, yeni robot korkuluğunuz Tıkır işe yarıyor mu?
2. Rıza Amca: Kargalar tarlaya inince Tıkır kollarını sallıyor, renkli ışıklarını yakıyor.
3. Rıza Amca: Kargalar da kanat çırpıp hemen uzaklaşıyor.

4. Bahar: Peki Tıkır hiç yoruluyor mu?
5. Rıza Amca: Hiç yorulmuyor; sabahtan akşama kadar tarlaya göz kulak oluyor.
6. Bahar: Bunu fuardaki robot köşemize yazıp Harfi'ye de anlatacağım.

### D221 · buluş defteri · Yün Atkı Ören Robot Kol Kıvrım

_Yazar/kaynak: Bilim Fuarı Ekibi (kurmaca) · tema 5 · konu: yün atkı ören robot kol · kurmaca_

0. **Yün Atkı Ören Robot Kol Kıvrım** (başlık)

1. Robot kolumuz Kıvrım'a iki örgü çubuğuyla yün atkı örmeyi öğrettik.
2. İlk denemelerde kol ilmekleri kaçırıyordu ve atkılar yamuk kalıyordu.
3. Biz de günlerce uğraşıp her ilmek adımını ayrı ayrı yazdık ve koda ekledik.

4. Ölçümlerimize göre Kıvrım artık bir atkıyı dört saatte örüyor.
5. Ekipten Umut, kusursuz atkıları görünce "Bu kol sabrımızı iyi sınadı!" diye güldü.
6. Fuarda örme süresini ölçüm kaydına, ziyaretçilere seslenen cümleyi de afişe yazacağız.

### D222 · günlük · Yağmurda Yol Arkadaşı Robot Şemsiyeci

_Yazar/kaynak: Bilim Fuarı Ekibi (kurmaca) · tema 5 · konu: yağmurda şemsiye tutan yürüyen robot · kurmaca_

0. **Yağmurda Yol Arkadaşı Robot Şemsiyeci** (başlık)

1. Bugün komşumuz Nermin Teyze ile yağmurda pazara giderken robotumuz Şemsiyeci'yi de yanımıza aldık.
2. Şemsiyeci, kocaman şemsiyesini Nermin Teyze'nin başının üstünde tutup bizi adım adım takip etti.
3. Rüzgâr çıktığında bile şemsiyeyi bırakmadı ve Nermin Teyze'yi hiç ıslatmadı.

4. Nermin Teyze eve varınca "Bu robot benim can yoldaşım oldu!" diye güldü.
5. Şemsiyeci'yi çalıştırmak için sapındaki mavi düğmeye basmak yetiyor.
6. Akşam ekiple, fuar için Şemsiyeci'yi anlatan bir yönerge ve kısa bir tanıtım yazmaya karar verdik.

### D230 · günlük · Göletteki Güneşli Tekne Yarışı

_Yazar/kaynak: Sınav metni (kurmaca) · tema 5 · konu: güneş enerjili oyuncak tekne yarışı · kurmaca_

0. **Göletteki Güneşli Tekne Yarışı** (başlık)

1. Bugün okulun gölet kıyısında güneş enerjili oyuncak teknelerin yarışı vardı.
2. Bizim teknemiz Martı, bulutlar dağılır dağılmaz öne geçti.
3. Arkadaşım Kaan bitiş çizgisinde "Martı suyun üstünde uçtu!" diye bağırdı.

4. Hakem öğretmen, teknemizin yarışı ikinci sırada bitirdiğini açıkladı.
5. Akşam yarışın raporunu yazdım; rapora teknenin hangi sırada bitirdiğini ve neden hızlandığını ekledim.

### D231 · mektup · Bahçedeki Güneş Saatinin Açılışına Çağrı

_Yazar/kaynak: Sınav metni (kurmaca) · tema 5 · konu: okul bahçesine kurulan güneş saati · kurmaca_

0. **Bahçedeki Güneş Saatinin Açılışına Çağrı** (başlık)

1. Sevgili altıncı sınıflar, okul bahçesine kurduğumuz güneş saati için çalışmalarımız sürüyor.
2. Saatin taş tablası ve gölge çubuğu yerine takıldı.
3. Yalnız saat çizgilerini boyama işi kaldı; açılış töreninin eli kulağında.

4. Tören günü güneş saatinin gölgesini hep birlikte okuyacağız.
5. Siz de o gün bahçedeki saatin başında bizimle olun.
6. Fen kulübü adına sevgiler, Zeynep.

### D232 · afiş taslağı · Dağınıklığı Haber Veren Oyuncak Sandığı

_Yazar/kaynak: Sınav metni (kurmaca) · tema 5 · konu: dağınıklığı haber veren akıllı oyuncak sandığı · kurmaca_

0. **Dağınıklığı Haber Veren Oyuncak Sandığı** (başlık)

1. Anaokulu sınıfı için yapılan akıllı oyuncak sandığı, oyuncaklar dışarıda kalınca kapağını tıkır tıkır açıp kapıyor.
2. Tıkırtıyı duyan çocuklar oyuncakları toplayıp sandığa koyuyor.

3. Afişte sandığın kendi ağzından, tırnak içinde söylediği bir söz yer alacak.
4. Söz, oyuncakları toplama zamanının geldiğini bildirmeli.

### D233 · fuar kartı · Tahtayı Pırıl Pırıl Eden Robot Silici

_Yazar/kaynak: Sınav metni (kurmaca) · tema 5 · konu: sınıf tahtasını silen robot · kurmaca_

0. **Tahtayı Pırıl Pırıl Eden Robot Silici** (başlık)

1. Silici, ders bitince tahtadaki yazıları siliyor.
2. Önce süngeriyle tozu alıyor, sonra tahtayı nemli bezle parlatıyor.
3. Robot çalışmaya başladığından beri tahta her derse tertemiz başlıyor.

4. Kulüp, fuar afişine robotu anlatan örtük bir cümle yazacak.

### D234 · haber · Mikroskop Altında Yaprakların Gizli Yolları

_Yazar/kaynak: Sınav metni (kurmaca) · tema 5 · konu: yaprak damarlarını büyüten okul mikroskobu · kurmaca_

0. **Mikroskop Altında Yaprakların Gizli Yolları** (başlık)

1. Fen kulübü, yeni mikroskobunu ilk kez bahçeden toplanan yapraklarla denedi.
2. Öğrenciler her yaprağı ince bir cam parçasının üstüne koyup büyüterek inceledi.
3. Ekranda yaprağın üstündeki ince damarlar, birbirine bağlanan yollar gibi görünüyordu.

4. Kulüp, inceleme adımlarını ve gördüklerini okul panosunda paylaşacak.
5. Pano yazısının bir bölümü adımları anlatacak, bir bölümü de okuru meraklandıracak.

### D235 · duyuru · Bisiklet Parkının Bekçisi Kilitçik

_Yazar/kaynak: Sınav metni (kurmaca) · tema 5 · konu: bisiklet parkındaki kilit robotu · kurmaca_

0. **Bisiklet Parkının Bekçisi Kilitçik** (başlık)

1. Fuar günü okula bisikletle gelen konuklar artık bisikletlerini merak etmeyecek.
2. Teknoloji kulübünün yaptığı Kilitçik, bisiklet parkının girişinde konukları bekliyor.
3. Konuk, bisikletini parktaki boş rafa yerleştiriyor.
4. Ekrandaki kilit düğmesine basınca Kilitçik bisikleti rafa sabitliyor.

5. Kulüp, fuar kitapçığı için Kilitçik'i anlatan kısa bir paragraf hazırlıyor.
6. Paragrafta kullanım adımları açık kalacak, robotun bisikletlere gösterdiği özen de örtük bir cümleyle anlatılacak.

### D236 · röportaj · Kavanozda Büyüyen Tuz Kristalleri

_Yazar/kaynak: Sınav metni (kurmaca) · tema 5 · konu: kavanozda tuz kristali büyütme deneyi · kurmaca_

0. **Kavanozda Büyüyen Tuz Kristalleri** (başlık)

1. Muhabir: Fen kulübünüzün kristal deneyi nasıl yapıldı?
2. Melis: Ilık suda tuz eritip kavanoza koyduk, içine de bir ip sarkıttık.
3. Muhabir: Kristalleri ilk gördüğünüzde neler hissettiniz?

4. Melis: Birkaç gün sonra ipin üstünde parlayan kristalleri görünce hepimizin ağzı açık kaldı.
5. Melis: Bu anıyı, Türkçeyi yeni öğrenen konuk öğrencilere de sesli olarak anlatacağım.

### D237 · tanıtım yazısı · Atölyeye Gelen Üç Boyutlu Yazıcı

_Yazar/kaynak: Sınav metni (kurmaca) · tema 5 · konu: okul atölyesine gelen üç boyutlu yazıcı · kurmaca_

0. **Atölyeye Gelen Üç Boyutlu Yazıcı** (başlık)

1. Okulumuzun teknoloji atölyesine bu yıl üç boyutlu bir yazıcı geldi.
2. Yazıcı gelmeden önce kulüp, robot parçalarını yalnız kartondan kesip yapıştırarak hazırlıyordu.
3. Şimdi öğrenciler parçayı bilgisayarda çiziyor, yazıcı da onu katman katman üretiyor.

4. Bu yazıcıyla kulüpte bambaşka bir çalışma dönemi başladı.
5. Fuarda atölyeyi tanıtacak olan Can, konuşmasında yazıcının kulübe getirdiği değişikliği bir deyimle anlatacak.

### D238 · duyuru · Yemekhanenin Gürültü Bekçisi Robot Ayıcık

_Yazar/kaynak: Sınav metni (kurmaca) · tema 5 · konu: yemekhanede gürültüyü ölçen robot ayıcık · kurmaca_

0. **Yemekhanenin Gürültü Bekçisi Robot Ayıcık** (başlık)

1. Okul yemekhanesine, ses yükselince patisini havaya kaldıran bir robot ayıcık yerleştirildi.
2. Robotun ölçtüğü ses düzeyi her öğlen yemekhane defterine yazılıyor.

3. Görevlinin ilk yönerge denemesinde şu cümle vardı: "Ayıcık patisini kaldırınca hemen dut yemiş bülbüle dönün."
4. Ekip bu cümleyi yönerge panosuna açık biçimde yazmaya karar verdi.
5. Robotu tanıtan afiş ve yemekhane şenliğinin davetiyesi ise daha renkli olacak.

### D239 · fuar kartı · Devrilmeden Duran Robot Dengeci

_Yazar/kaynak: Sınav metni (kurmaca) · tema 5 · konu: devrilmeden duran iki tekerlekli robot · kurmaca_

0. **Devrilmeden Duran Robot Dengeci** (başlık)

1. Dengeci, iki tekerleği üstünde devrilmeden durabilen küçük bir robot.
2. İlk denemelerde robot birkaç adım gidip hep yana devriliyordu.
3. Ekip, sorunun robotun eğim algılayıcısında olduğunu buldu ve onu yeniden ayarladı.

4. Artık Dengeci sınıfın kapısından tahtaya kadar hiç devrilmeden gidiyor.
5. Ekip, fuar kartına bu zor işi nasıl çözdüklerini bir deyimle yazacak.

