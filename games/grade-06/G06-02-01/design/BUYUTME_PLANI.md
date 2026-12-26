# Uzay Kaptanı büyütme planı

26.12.2026. Hedef: **130 gerçekten farklı özgün görev + 20 MEB sorusu**. “Aynı iş, başka gezegen ya da sayı” bir kez sayılır.

## Şimdiki sayım (dosyalardan; canlı sürüm 96f337a)

`content/v9/science/solar-captain/tasks.json`: 11 bölüm, 28 (L01–L07) + 55 (L08–L11) = 83 görev kimliği.

| Bölüm | Kimlik | Farklı karar | Neden |
|---|---|---|---|
| L01 | 1 | 0 | izlenen örnek uçuş |
| L02–L07 | 27 | 5 | uydusuzları seç, halkalıları seç, uzaklığa diz, katı zemin, boya diz; L06–L07 bunları başka gezegenlerle yineler |
| L08 Kural avı | 16 | 12 | aynı iki özelliği aynı gezegenlerle sınayan kurallar bir sayıldı |
| L09 Model atölyesi | 17 | 11 | arıza türü: sıra, merkez, kuşak, fazla cisim, eksik cisim, Ay, halka, boy, sağlam model, Güneşsiz, sahte gezegen |
| L10 İki alan | 12 | 9 | farklı ölçüt çifti |
| L11 Kayıp sonda | 10 | 5 | hangi aletlerin kaldığı planı değiştiriyor |
| **Toplam** | **83** | **42** | önceki planın “yaklaşık 55” tahmini cömertti |

**MEB:** oyun içi ortak durakta bu oyuna 22 soru eşli (`apps/academy/public/giris/meb-eslesme.json` 12, `meb-baglanti.json` 10). Görseller ve metinler depoda değil. Soruların tek tek iki çıktıya uygunluğu bu turda denetlenmedi.

## Dayanak (yerel `20268149031570-Fen Bilimleri (3-8) DÖP.pdf`, 2026–2027)

- **s.112, FB.6.1.1** “Güneş sistemindeki gezegenleri niteliklerine göre sınıflandırabilme” (a belirler, b ayrıştırır, c gruplandırır, ç etiketler).
- **s.112, FB.6.1.2** “Güneş sistemi ile ilgili bilimsel model oluşturabilme” (a model önerir, b yeni kanıtlarla yeniler).
- **s.113:** “gezegenlerin uydu sayılarına girilmeden Güneş’e yakınlıkları, uydu ve halkalarının olup olmama durumu, birbirlerine göre hacimsel büyüklükleri, karasal ve gazsal olmaları”; ayrıca asteroit kuşağı, gök taşı / meteor / meteorit / meteor çukuru ve Biruni’nin Güneş merkezli anlatımı adıyla geçiyor.
- **s.114, zenginleştirme:** hacimsel büyüklüklerin ölçekli modeli, canlılık araştırması. Sayıma girmez.

## Yeni bölümler

“Farklı” sütunu tahmindir ve üst sınırdır. Cevap her bölümde uzayda bir iştir.

| Kimlik | Ad | Çıktı (sayfa) | Çocuğun yaptığı | Neden ayrı (bu oyunda ve diğer fen oyunlarında) | Onardığı yanlış | Görev |
|---|---|---|---|---|---|---|
| **L12** | **Kargo seferi** (yapıldı) | FB.6.1.1 a–b (s.112–113) | Gemiyi parmakla sürükleyip sandıkları gezegenlere sırayla bırakır | İlişkiyle durak bulma: komşu, “dışarı doğru ilk”, “en küçük”; başka bölümde ya da fen oyununda rota yok | “en büyük en uzaktır”, komşu karışması, uydusuz sanılanlar | 12 |
| L13 | Sapanla kur | FB.6.1.2 a (s.112–113) | Adsız gezegeni geri çekip doğru yörüngeye fırlatır; ipucu gezegenin kendisindeki boy, halka, uydu | Özelliklerden yere gitme; L09 bozuğu onarır, bu kurar | boy–uzaklık karışması | 8 |
| L14 | Meyve modeli (**zenginleştirme**) | — (s.114) | Meyveleri boy sırasına göre yörüngeye yerleştirir | ölçekli boy | hepsi aynı boyda | sayılmaz |
| L15 | Model neyi anlatır | FB.6.1.2 a (s.112–113) | Bir soruya cevap veremeyen modeli büyüterek, halka çizerek, yerini değiştirerek yeterli hâle getirir | Aynı model farklı soru için farklı düzeltme ister | “model her şeyi gösterir” | 8 |
| L16 | Halka ve uydu atölyesi | FB.6.1.1 a, c (s.112–113) | Gezegenin çevresine parmağıyla uydu yörüngesi ya da halka çizer | Çizme hareketi; koşullu kümeler | halka ile uydu aynı; her gezegenin uydusu var | 8 |
| L17 | Ayırma ışını | FB.6.1.1 b–c (s.112–113) | Sistemi ikiye ayıran ışını çeker; tek çizgiyle ayrılamıyorsa gezegeni karşıya iter | L10 küme alanı, bu sıra üzerinde sınır | her ölçüt kuşaktan ayrılır | 6 |
| L18 | Yeni kanıt | FB.6.1.2 b (s.112–113) | Sonda yeni ölçüm getirir; yalnız etkilenen parçayı sürükler, büyütür ya da halka takar | Kanıta göre yenileme; L09’da kanıt yok | kanıtı yok sayma, her şeyi baştan kurma | 10 |
| L19 | Göktaşı nöbeti (**öğretmen kapsam yanıtı bekliyor**) | FB.6.1.1 uygulaması (s.113) | Kuşaktaki taşı bırakır, atmosferde parlayanı ışınla izler, yere düşeni gezginle toplar | zaman içinde aynı taşın üç adı; başka oyunda yok | gök taşı / meteor / meteorit karışması | 10 |
| L20 | İkiz sondalar | FB.6.1.1 a (s.112–113) | İki sisli gezegeni ayıracak manevrayı uçurur: dal (zemin), çevresinde dön (uydu), düzlemden geç (halka) | L11 eler; bu, ayıran özelliği seçer ve “ayırmaz” durumunu bulur | ortak özelliği fark sanma | 10 |
| L21 | Güneş merkezde | FB.6.1.2 a (s.112–113) | Gökcisimlerini neyin çevresinde dolanıyorsa onun yörüngesine savurur | merkez ve dolanma ilişkisi | Güneş Dünya’nın çevresinde dolanır | 8 |
| L22 | Sistem kurtarma | FB.6.1.1–2 (s.112–113) | Aynı sahnede önce arızayı onarır, sonra kargoyu onarılmış modele göre götürür | iki adım birbirine bağlı | tek özelliğe bakma | 8 |

**Toplam:** 42 + 88 = 130 farklı (L14 hariç). L19 onaylanmazsa 120. Sekiz gezegen ve beş özellik dar bir alan: tahminler şimdiye kadar yüksek çıktı, gerçekçi beklenti 105–115’tir. Eksik kalırsa eksik yazılır.

## Değişmezler

- Cevap dünyada bir iştir: ateş et, taşı, yerleştir, ele, geri çağır.
- Eski kimlikler L01–L07 anlamını korur; yeniler sona yazılır. Oyun sırası ayrı listedir (`order`), kayıt kimlikle açılır. Eski kayıtta ulaşılan yere kadarki yeni bölümler de açılır.
- Yeni bölümde 4 görevin en az 3'ü ilk seferde ve ipucu istemeden doğru olmalı; yoksa görülmemiş görevlerle yinelenir.
- Yardım azalır: 1. görevde açık yol gösterme, 2. görevde isteğe bağlı ipucu, 3.–4. görevde yok.
- Yanlışta neden söylenir. Cevap soru cümlesinde verilmez. Özelliğin kendisini soran bölümlerde halka ve uydu önceden görünmez; ilişki soran L12 ve sonrasında sahnede kanıt olarak görünür.

Her kimlik kalıcıdır; yeniler sona yazılır, oyun sırası `order` listesindedir.
