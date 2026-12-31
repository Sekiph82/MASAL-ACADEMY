# Kalan leveller — G06-07-01 (plan; yazılmadı, oynanamaz)

Şimdi oynanabilir: **24 farklı görev** (L01 9, L02 6, L03 5, L04 "Yeni kararlar" 4) + 35 tekrar. Oyun burada durur. Aşağıdaki L06 "İki cihazdan aç / Bulut gerekmez", L09 "İki kullanıcı", L10 "Örnek / örnek değil" satırları ("Yanlışı bul" henüz yazılmadı) oyundaki L04 işlerinde ilk biçimiyle yazıldı; kalan sayılar geliştirme turunda buna göre düşülür.
Kalan: **44 farklı + 85 tekrar**. Hedef toplam 64 + 116 = 180. Sayılar plandır; aynı kararı yazan iki görev birleştirilir, sayı düşebilir.

## Ortak kurallar
- Öğrenme çıktısı: **BTY.6.1.1** (TYMM s.69): a = yenilikçi teknoloji kavramı, b = günlük hayatla ilişkilendirme, c = kullanım alanına göre gruplandırma.
- Her tekrar aynı seviyede art arda; yeni kişi, yer, nesne ya da sayı; doğru parçanın tepsideki yeri değişir; ipucu 1. tekrarda iki yanlıştan sonra, sonrakinde yok. Atlama yok.
- Her zincirde 1 yedek iş (+ ders): son tekrar yardımlıysa gelir. 180'e sayılmaz.
- Ustalık: ilk denemede, ipucusuz. Yanlışın nedeni sahnede oynar, cümleyle söylenir.
- **MEB yeri:** her seviye sonunda ara istasyon (`level_completed`). Yayımlanmış soru bulunmadı: boş; uydurma soru konmaz.
- **Yeni kural modeli gereken parçalar:** nabız algılayıcısı, ağırlık algılayıcısı, gaz algılayıcısı, titreşim çıkışı, iki algılayıcı yuvası, iki çıktı yuvası, "yerel karar" (internetsiz çalışma işareti).
- Her yeni seviyede ortak ses (tak, dene, doğru, olmadı) yeter; aşağıda yalnız ek ses yazılı.

## L01 kalanı (0 farklı + 2 tekrar) — BTY.6.1.1-b
| Görev | Eylem | Örnek | Doğru / ölçüt | Hata → neden |
|---|---|---|---|---|
| Tekrar: güç | güç ve algılayıcı tak | Kışın gölgedeki yem deposu | büyük pil | E_PIL: panel güneş görmüyor |
| Tekrar: onarım | tek parça değiştir | Kapı zili ışığı gündüz yanıyor | mesafe | E_ALGI: ışık, gelen kişiyi ölçmez |

## L03 kalanı (1 farklı + 1 tekrar) — BTY.6.1.1-a
Tekrar: bizim araç → kapı lambası; yedek: domuz → uzaktaki hoparlör. Kural modeli ve görseller (`prop-ourcar`, `prop-boar`) hazır.
| Görev | Eylem | Örnek | Doğru / ölçüt | Hata → neden |
|---|---|---|---|---|
| Öğrenilen karar, uzak çıktı | beyin, bağlantı, çıktı seç | Kamera kuru fide görünce pompa çalışsın | yapay zekâ, kısa mesafe, pompa | E_KARAR: tek kural yaprağı da fide sayar |

## L04 Enerji (5 farklı + 9 tekrar) — BTY.6.1.1-b
Tekrarlar: yer (dağ, deniz, mutfak), gün sayısı, harcayan parça sayısı değişir. Görsel: dağ istasyonu, şamandıra, kol saati, tartı; kar arka planı. Ses: rüzgâr, pil biter.
| Görev | Eylem | Örnek | Doğru / ölçüt | Hata → neden |
|---|---|---|---|---|
| Gölgede uzun süre | güç seç | Kuzey yamaçta istasyon, 25 gün | büyük pil | E_PIL: güneş yok, küçük pil 6 birim |
| Priz varsa | güç seç | Mutfak tartısı | priz | E_PIL: pil gereksiz yere biter |
| Kesintide çalışma | güç seç, deneme izle | Elektrik kesilince duman uyarısı | pil (priz değil) | E_PRIZ: kesintide priz ölü |
| Enerji hesabı | parçaları harcamaya göre seç | Saat bir hafta şarjsız dayansın | kural + kısa mesafe | E_PIL: yapay zekâ ve internet çok harcar |
| Güneşten beslenme | güç ve yer seç | Açık denizde şamandıra, 60 gün | güneş | E_PIL: en büyük pil bile yetmez |

## L05 Bağlantı ve nesnelerin interneti (6 farklı + 11 tekrar) — BTY.6.1.1-a, b
Tekrarlar: uzaklık, internet var/yok, mesajın yönü değişir. Görsel: kulaklık, asansör, yol, iki masa. Ses: bağlandı, bağlantı koptu.
| Görev | Eylem | Örnek | Doğru / ölçüt | Hata → neden |
|---|---|---|---|---|
| Üstündeki iki cihaz | bağlantı seç | Kulaklık telefondan ses alsın | kısa mesafe | E_BAG: internet gereksiz; yoksa ses gelmez |
| Kapsama yok | karar yeri ve çıktı seç | Tarlada toprak kuruyunca su | bağlantısız, yerel pompa | E_BAG: mesaj çıkamaz, fide kurur |
| Uzaktan kumanda | komut yönünü kur | Yoldan evin lambasını kapat | internet | E_MENZIL: kısa mesafe yetişmez |
| Arıza haberi | algılayıcı, bağlantı | Asansör durunca görevliye haber | hareket + internet | E_MENZIL: görevli binada değil |
| İki cihaz konuşsun | iki cihazı eşle | Kapı sayacı sınıf ekranına sayı yollasın | kısa mesafe + ekran | E_CIKTI: mesaj kimseye gitmez |
| Yerel karar yedeği | iki yolu karşılaştır, gerekçe seç | İnternet kesilince de sulayan sulayıcı | yerel kural + pompa | E_BAG: karar uzaktaysa su durur |

## L06 Bulut depolama (4 farklı + 8 tekrar) — BTY.6.1.1-a, b
Tekrarlar: kimin, nereden, hangi cihazdan açacağı değişir. Görsel: iki tablet, doktor masası, ortak dosya. Ses: yüklendi.
| Görev | Eylem | Örnek | Doğru / ölçüt | Hata → neden |
|---|---|---|---|---|
| İki cihazdan aç | hafıza ve bağlantı | Aile fotoğrafı iki tablette | bulut + internet | E_HAFIZA: kart tek cihazda kalır |
| Uzaktan izleme | hafıza seç | Tansiyon kayıtlarını doktor görsün | bulut | E_HAFIZA: kart evde |
| Cihaz kaybolursa | önce/sonra dene | Tablet kayboldu, ödevler | bulut | E_HAFIZA: kartla birlikte gider |
| Bulut gerekmez | en sade hafızayı seç | Kapsamasız mağarada ses kaydı | kart | E_BAG: internet yok, buluta gidemez |

## L07 Giyilebilir teknolojiler (5 farklı + 10 tekrar) — BTY.6.1.1-a, b
Tekrarlar: beden yeri (bilek, baş, gövde), etkinlik, uyarı duyusu değişir. Görsel: yelek, baret, saat; koşucu, kaynakçı. Ses: titreşim.
| Görev | Eylem | Örnek | Doğru / ölçüt | Hata → neden |
|---|---|---|---|---|
| Bedeni ölçme | gövde, algılayıcı | Koşucunun nabzı yükselince uyarı | bileklik + nabız | E_YER: masadaki kutu nabzı ölçemez |
| Duyuya uygun uyarı | çıktı seç | İşitmeyen biri kapı zilini duysun | bileklik + titreşim | E_CIKTI: ses ulaşmaz |
| Görünür olma | gövde, çıktı | Bisikletlinin dönüş yeleği | yelek + lamba | E_YER: ışık sırtta olmalı |
| Tehlike uyarısı | gövde, algılayıcı | Atölyede gaz uyarısı bareti | baret + gaz + ses | E_ALGI: ısı gazı ölçmez |
| Giyilmesi gerekmeyen | gövde gerekli mi karar ver | Saksı nem uyarısı | kutu | E_YER: cihaz kişiyle gezerse toprağı ölçemez |

## L08 Artırılmış ve sanal gerçeklik (5 farklı + 10 tekrar) — BTY.6.1.1-a, b
Tekrarlar: gerçek ortamın gerekip gerekmediği her tekrarda yeniden sorulur; yer ve iş değişir. Görsel: motor, gezegenler, oda, yangın odası, menü. Ses: görüntü açıldı.
| Görev | Eylem | Örnek | Doğru / ölçüt | Hata → neden |
|---|---|---|---|---|
| Gerçeğin üstüne adım | gövde, çıktı | Tamirci motoru görerek adımları izlesin | gözlük + artırılmış | E_VR: başlık motoru kapatır |
| Olmayan yerde gezme | gövde, çıktı | Gezegenler arasında gezinti | başlık + sanal | E_MERCEK: gözlükle oda görünür |
| Satın almadan deneme | çıktı seç | Koltuk odaya sığar mı | artırılmış | E_VR: kendi odası görünmez |
| Güvenli tatbikat | çıktı seç | Yangın tatbikatı | sanal | E_VR: gerçek odada ateş görüntüsü yol kapatmaz |
| İki örneği ayırma | örnek kartlarını iki standa koy | Menüde yemek / müze turu evden | artırılmış / sanal | E_KAVRAM: gerçek ortam görünüyor mu |

## L09 Kişiye uygunluk (4 farklı + 8 tekrar) — BTY.6.1.1-b
Tekrarlar: kişi, duyu, yer kuralı (sessizlik, mahremiyet) değişir. Görsel: soyunma dolabı, atölye, yatak odası. Ses: gürültü, ninni.
| Görev | Eylem | Örnek | Doğru / ölçüt | Hata → neden |
|---|---|---|---|---|
| Sessiz uyarı | çıktı seç | Uyuyan bebeğin yanında haber | titreşim ya da mesaj | E_CIKTI: ses bebeği uyandırır |
| Mahremiyet | algılayıcı seç | Soyunma odasında boş dolap sayısı | mesafe | E_GIZLI: kamera olmaz |
| Gürültü | çıktı seç | Gürültülü atölyede uyarı | yanıp sönen ışık | E_CIKTI: ses duyulmaz |
| İki kullanıcı | iki çıktı tak | Görmeyen ve işitmeyen aynı durakta | hoparlör + ekran | E_CIKTI: biri dışarıda kalır |

## L10 Kullanım alanlarına göre gruplandırma (5 farklı + 10 tekrar) — BTY.6.1.1-c
Tekrarlar: örnek kartları ve standlar yenilenir; aynı kart iki kez gelmez. Görsel: yeni örnek kartları, stand tabelaları. Ses: stand açıldı.
| Görev | Eylem | Örnek | Doğru / ölçüt | Hata → neden |
|---|---|---|---|---|
| Yanlışı bul | yanlış standdaki cihazı taşı | Sulayıcı sağlık standında | üretim | E_ALAN: canlı bitki, iş ürün yetiştirmek |
| Tek teknoloji, üç alan | yapay zekâ örneklerini dağıt | Elma ayırma, çeviri, hastalık izi | üretim, iletişim, sağlık | E_ALAN: teknoloji değil yapılan iş belirler |
| Tek alan, üç teknoloji | sağlık standını kur | Saat, sanal ameliyat, bulut kayıt | hepsi sağlık | E_ALAN: teknoloji farklı, amaç aynı |
| İki alana giren | gerekçe kartı tak | Ameliyat benzetimi | sağlık ya da eğitim, gerekçesiyle | E_ALAN: gerekçe işi anlatmalı |
| Örnek / örnek değil | kavram standına koy | Akıllı saat / kurmalı saat | ölçen, karar veren, yapan | E_KAVRAM: pilli olmak akıllı yapmaz |

## L11 Karışık bağımsız buluşlar (5 farklı + 8 tekrar) — BTY.6.1.1-b
Tekrarlar: aynı dert başka yerde; en az bir kısıt değişir (güç, ağ, kişi). Görsel: kovan, ilaç kutusu, mama kabı, servis, orman. Ses: hayvan, servis.
| Görev | Eylem | Örnek | Doğru / ölçüt | Hata → neden |
|---|---|---|---|---|
| Bütün yuvalar | altı yuvayı kur | Uzaktaki arı kovanı bekçisi | ağırlık, güneş, internet, mesaj | E_PIL / E_MENZIL: uzak ve güneşli |
| Zamanlı hatırlatma | algılayıcı, çıktı | Dedenin ilaç kapağı açılmadı | hareket + ses | E_ALGI: ses, kapağın açıldığını göstermez |
| Seçerek besleme | beyin seç | Mama kabı yalnız kediye açılsın | kamera + yapay zekâ | E_KARAR: kural her geleni sayar |
| Konumla haber | algılayıcı, bağlantı | Servis yaklaşınca evden çık | konum + internet | E_MENZIL: servis uzakta |
| Erken uyarı | yer, algılayıcı, güç | Orman yangını gözcüsü | ısı, güneş, internet | E_ALGI: ışık güneşi yangın sanır |

## L12 Yeni durum: onar, iki derdi birleştir (4 farklı + 8 tekrar) — BTY.6.1.1-b, c
Transfer: ipucu yok; yeni bağlam. Tekrarlar: arıza yeri (algı, güç, yol, çıktı) her seferinde başka. Görsel: yaz sahnesi, deniz feneri. Ses: arıza.
| Görev | Eylem | Örnek | Doğru / ölçüt | Hata → neden |
|---|---|---|---|---|
| Mevsim değişti | tek parça onar | Düşme habercisi yazın susuyor (bahçede) | giyilebilir gövde | E_YER: kutu evde kaldı |
| Yol koptu | tek parça onar | Tasmadan mesaj gelmiyor | internet | E_MENZIL: kısa mesafe meraya yetmez |
| Aynı işi sade yap | kamerayı çıkar | Kapı sayacı şikâyeti | mesafe | E_GIZLI: görüntü gerekmiyor |
| İki dert, tek cihaz | iki algılayıcı, iki çıktı | Deniz feneri: karanlıkta ışık, siste ses | ışık + nem, lamba + hoparlör, güneş | E_ALGI: tek ölçüm iki durumu görmez |

## Dağılım denetimi
| Bölüm | Farklı | Tekrar |
|---|---|---|
| L01 kalanı | 0 | 2 |
| L03 kalanı | 1 | 1 |
| L04–L12 | 43 | 82 |
| **Kalan** | **44** | **85** |
