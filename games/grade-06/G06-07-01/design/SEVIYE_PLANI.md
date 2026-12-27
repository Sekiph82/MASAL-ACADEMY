# Seviye planı — G06-07-01

## Sayı: dürüst durum
- **Şimdi oynanabilir: 9 farklı + 10 tekrar** (L01). Ayrıca 10 yedek benzer iş yazıldı: son planlı tekrar yardımlıysa 1. yedek; o da yardımlıysa beceri anlatılır ve 2. yedek gelir. En uzun zincir 5 iştir, en uzun oyun 29 iş.
- **Planlı: 64 farklı görev + 116 tekrar görevi = 180.** 55 farklı ve 106 tekrar yalnız plandır.
- Önceki 110 farklı sayısı şişkindi: aynı kurma kararı başka nesneyle yeniden sayılmıştı. Bağımsız erken inceleme 50–70 farklı görev öngördü; 64 bu aralıktadır.
- **MEB yuvası boş** (0 soru): yayımlanmış soru bulunamadı; uydurulmadı.

## Farklı görev türleri
Kur (ihtiyaçtan cihaz; var) · Sınıfla (teknoloji türü, kullanım alanı; fuarda ve alan standında var) · Onar (hazır gelen yanlış cihazda tek parçayı değiştir; 1 görev: T9) · İki müşteri (aynı cihaz hangisine uyar, neden; yok) · Bütçe (sınırlı parça puanıyla gereksizi çıkar; yok). İki müşteri ve Bütçe yapılıp sınanmadan 64 güvence değildir; yalnız Kur ve Sınıfla ile inceleme 35–45 görev öngördü. Her yeni tür önce bir dilimde oynanıp sınanmadan sayılmaz.

## Tekrar kuralı
Sahip kuralı (docs/GOREV_HEDEFI.md): tekrarlar yalnız **aynı seviyede art arda** gelir; **her çocuk hepsini çözer, atlama yoktur**. Her tekrar aynı beceriyi yeni sayı, nesne ya da durumla çalıştırır, doğru cevabın yeri değişir, yardım azalır; aynı soru tekrarlanmaz. Ustalık yardımsız çözmektir. Kazanılmış seviye sonraki seviyelere dağıtılmaz (çocuk ancak kendi isteğiyle ya da bir değerlendirme hatasından sonra döner). Tekrar farklı görev sayısına eklenmez.

| Seviye | Farklı görev | Tekrar görevi | Toplam |
|---|---|---|---|
| L01 | 9 | 12 (10 yazıldı) | 21 |
| L02 | 6 | 11 | 17 |
| L03 | 6 | 11 | 17 |
| L04 | 5 | 9 | 14 |
| L05 | 6 | 11 | 17 |
| L06 | 4 | 8 | 12 |
| L07 | 5 | 10 | 15 |
| L08 | 5 | 10 | 15 |
| L09 | 4 | 8 | 12 |
| L10 | 5 | 10 | 15 |
| L11 | 5 | 8 | 13 |
| L12 | 4 | 8 | 12 |
| **Toplam** | **64** | **116** | **180** |

## L01 İlk buluşlar (yazılmış ve oynanabilir)
| İş | Aşama | Yeni karar | Tipik yanlış → neden (hata) → onarım |
|---|---|---|---|
| T1 Saksı Sulayıcı | rehberli | algılayıcı istenen şeyi ölçmeli; çıktı işi yapmalı | ısı ile ıslak toprağı sular (E_ALGI → L02) |
| T2 Depo Habercisi | rehberli | yakına haber: internet yoksa kısa mesafe yeter | internet seçilir, mesaj çıkamaz (E_BAG → L05) |
| T3 Düşme Habercisi | rehberli | giyilebilir gövde; oturma ile düşmeyi ayırma; mahremiyet | basit kural oturunca alarm verir (E_KARAR → L03) |
| T4 Durak Sesi | bağımsız | görüntü tanıma; kişiye ulaşan duyu | lamba görülmez (E_CIKTI → L09) |
| T5 Dolu Kutu Habercisi | bağımsız | fazla güç israftır; gölge, priz, menzil | yapay zekâ pili bitirir (E_PIL → L04) |
| T6 Müze Gözlüğü | bağımsız | artırılmış ile sanal gerçeklik ayrımı | sanal başlık salonu kapatır (E_VR → L08) |
| T7 İz Tasması | yeni durum | konum, güneş, internet, bulut birlikte | kart kasabadan görülmez (E_HAFIZA → L06) |
| T9 Gece Lambası | yeni durum (onarım) | belirtiden suçlu parçayı bul; tek parça değişir | suçsuz parça değişir, belirti sürer (E_ALGI → L02) |
| T8 Buluş Fuarı | yeni durum | örnekleri önce kullanım alanına, sonra teknoloji türüne göre standlara dizme; ihtiyaç → yapılan iş | yanlış stand ya da yanlış buluş (E_KAVRAM → L10) |

### L01 tekrar zincirleri (asıl işin hemen ardından; atlama yok)
| Beceri | Asıl iş | Tekrar 1 (ipucu iki yanlıştan sonra) | Tekrar 2 (ipucu yok) | Yedek 1 (ipucu yok) | Yedek 2 (ders sonrası) |
|---|---|---|---|---|---|
| Algıla | T1 | S1 Yol Lambası (ışık, lamba) | S2 Sessizlik Işığı (mikrofon, lamba) | S3 Kümes (ısı) | S4 Bebek (mikrofon) |
| Bağlantı | T2 | C1 Ağıl Kapısı (internet) | C2 Kapı Habercisi (kısa mesafe) | C3 Depo Kapısı | C4 Atölye Kapısı |
| Karar | T3 | D1 Bostan (kamera + yapay zekâ) | D2 Merdiven (basit kural, küçük pil) | D3 İmdat | D4 Su Baskını |
| Yap | T4 | A1 Kapı Işığı (lamba) | A2 Konuşan Saksı (hoparlör) | A3 Eser Etiketi (ekran) | A4 Kapıdaki Ses |
| Güç | T5 | P1 Yalak (güneş) | P2 Sera (fiş) | P3 Posta (büyük pil) | P4 Arı Kovanı (güneş) |

Bir oturumda en çok on iş gelir; sonra durak ekranı (çocuk isterse sürdürür). 2. yedek de yardımlı çözülürse oyun ilerler: o beceri öğrenilmiş sayılmaz.

## L02 Algıla: doğru şeyi ölç (rehberli→yarı yardımlı, 6 farklı + 11 tekrar; planlandı, yazılmadı)

- Akvaryum suyu soğursa uyar — sıcaklık mı ışık mı
- Bebek odasında ağlama — ses mi hareket mi
- Garajda arabanın duvara yaklaşması — mesafe mi kamera mı
- Seradaki güneş perdesi — ışık mı sıcaklık mı
- Bodrumda su baskını — nem yerde, havada değil
- Yaşlı komşunun nabzı — kalp algılayıcısı gerekir, sarsıntı yetmez

## L03 Karar: kural mı, öğrenen beyin mi (rehberli→yarı yardımlı, 6 farklı + 11 tekrar; planlandı, yazılmadı)

- Termostat: tek eşik yeter (yapay zekâ israf)
- Elma bandında çürük ayırma — örnekten öğrenme gerekir
- Kapıda kedi mi köpek mi — kural ayıramaz
- Park yeri dolu lambası — mesafe eşiği yeter
- Kuş sesinden tür tanıma
- El yazısı postakodu okuma

## L04 Enerji: nerede, ne kadar süre (rehberli→yarı yardımlı, 5 farklı + 9 tekrar; planlandı, yazılmadı)

- Dağ meteoroloji istasyonu, kışın güneş az
- Mutfak tartısı: priz var, pil gereksiz
- Elektrik kesilince çalışması gereken alarm
- Kol saatinde bir haftalık şarj
- Deniz şamandırası

## L05 Bağlantı ve nesnelerin interneti (rehberli→yarı yardımlı, 6 farklı + 11 tekrar; planlandı, yazılmadı)

- Kulaklık ile telefon: kısa mesafe yeter
- Köydeki tarlada kapsama yok: cihaz kendi karar versin
- Evdeki lambayı yoldan kapatma
- Asansörde arıza haberi
- Sınıftaki iki cihazın birbirine veri vermesi
- İnternet kesilince de su vermesi gereken sulayıcı (yerel karar)

## L06 Bulut depolama (rehberli→yarı yardımlı, 4 farklı + 8 tekrar; planlandı, yazılmadı)

- Aile fotoğrafları iki cihazdan açılsın
- Tansiyon kayıtları doktora
- Kaybolan tablette ödevler kaybolmasın
- Grup projesi aynı dosyada

## L07 Giyilebilir teknolojiler (bağımsız, 5 farklı + 10 tekrar; planlandı, yazılmadı)

- Koşucunun nabız uyarısı
- İşitme güçlüğü: kapı zili titreşimle
- Bisikletlide dönüş ışığı yeleği
- Kaynakçıda gaz uyarısı baretle
- Uyurgezer için kapı uyarısı

## L08 Artırılmış ve sanal gerçeklik (bağımsız, 5 farklı + 10 tekrar; planlandı, yazılmadı)

- Tamircide motorun üstünde adım okları (artırılmış)
- Gezegenler arasında gezinti (sanal)
- Mobilyayı odada deneme (artırılmış)
- Yangın tatbikatı güvenli ortamda (sanal)
- Menüde yemeğin görüntüsü (artırılmış)

## L09 Kişiye uygunluk: duyu, mahremiyet, güvenlik (bağımsız, 4 farklı + 8 tekrar; planlandı, yazılmadı)

- Uyuyan bebeğin yanında uyarı sesi olmasın
- Soyunma odasında kamera olmaz
- Gürültülü atölyede sesli uyarı duyulmaz
- İki engelli kullanıcı: tek cihazda iki çıktı

## L10 Kullanım alanlarına göre gruplandırma (bağımsız, 5 farklı + 10 tekrar; planlandı, yazılmadı)

- Standları alanlara göre düzenle: yanlış yerleşen cihazı bul
- Aynı teknolojiyi (yapay zekâ) üç alanda eşle
- Aynı alanda üç farklı teknolojiyi grupla
- İki alana da giren cihaz için gerekçe kartını tak
- Kavram standı: olan ve olmayan örnek (Frayer, s.69)

## L11 Karışık bağımsız buluşlar (bağımsız, 5 farklı + 8 tekrar; planlandı, yazılmadı)

- Arı kovanı bekçisi
- Yaşlı için ilaç saati
- Sokak hayvanı mama kabı
- Okul servisi iniş uyarısı
- Orman yangını gözcüsü

## L12 Yeni durum: bozuk cihazı onar, iki derdi birleştir (transfer, 4 farklı + 8 tekrar; planlandı, yazılmadı)

- Düşme habercisi yazın susuyor
- Tasmadan mesaj gelmiyor
- Kamera şikâyeti: aynı işi kamerasız yap
- Deniz feneri: yanlış güç

Her planlı iş yazılırken: ihtiyaç metni, olay tablosu, doğruluk tablosu testi, her yanlışın neden cümlesi ve onarım seviyesi eklenecek; yeni modül gereken iş (kalp, ağırlık, iki algılayıcı) önce kural modeline eklenecek. Aynı karar farklı yazılmışsa birleştirilecek, sayı düşebilir.
