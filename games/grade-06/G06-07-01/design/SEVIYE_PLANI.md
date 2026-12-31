# Seviye planı — G06-07-01

## Sayı: dürüst durum
- **Şimdi oynanabilir: 24 farklı + 35 tekrar** (L01 9+10, L02 6+11, L03 5+10, L04 4+4; toplam 59 iş). Ayrıca yedek benzer işler yazıldı: yalnız zincirin son planlı tekrarı yardımlı çözülürse gelir.
- Sahip kuralı (docs/GOREV_HEDEFI.md, "Önce bütün oyunlar") 20 farklı görevde durmayı ister; inceleme bulgusu üzerine (20 görevin yaklaşık 16 tanesi gerçekten farklı sayıldı) yeni karar türü getiren dört görev eklendi ve oyun burada durur. Kalanlar `KALAN_LEVELLER.md` içinde.
- **Planlı: 64 farklı görev + 116 tekrar görevi = 180.** 44 farklı ve 85 tekrar yalnız plandır.
- "Farklı" sayımı cömert okunmamalı: L02 ve L03'ün iki müşteri, onarım ve bütçe türleri aynı biçimi iki beceride kullanır. Bağımsız inceleme yapılmadı.
- Önceki 110 farklı sayısı şişkindi: aynı kurma kararı başka nesneyle yeniden sayılmıştı. Bağımsız erken inceleme 50–70 farklı görev öngördü; 64 bu aralıktadır.
- **MEB yuvası boş** (0 soru): yayımlanmış soru bulunamadı; uydurulmadı.

## Farklı görev türleri
Kur (ihtiyaçtan cihaz; var) · Sınıfla (teknoloji türü, kullanım alanı; fuarda ve alan standında var) · Onar (hazır gelen yanlış cihazda tek parçayı değiştir; 1 görev: T9) · İki müşteri (aynı cihaz hangisine uyar, neden; L02 B, L03 I) · Bütçe (sınırlı parça puanı; L02 E, L03 K) · Uzak çıktı (pompa, lamba, hoparlör başka yerde; L02 C) · Tartışma (iki kurulum da takılabilir; neden bu daha iyi). İki müşteri ve Bütçe kural testiyle ve tarayıcıda sınandı; öğrenciyle sınanmadı. Yalnız Kur ve Sınıfla ile inceleme 35–45 görev öngörmüştü. Her yeni tür önce bir dilimde oynanıp sınanmadan sayılmaz.

## Tekrar kuralı
Sahip kuralı (docs/GOREV_HEDEFI.md): tekrarlar yalnız **aynı seviyede art arda** gelir; **her çocuk hepsini çözer, atlama yoktur**. Her tekrar aynı beceriyi yeni sayı, nesne ya da durumla çalıştırır, doğru cevabın yeri değişir, yardım azalır; aynı soru tekrarlanmaz. Ustalık yardımsız çözmektir. Kazanılmış seviye sonraki seviyelere dağıtılmaz (çocuk ancak kendi isteğiyle ya da bir değerlendirme hatasından sonra döner). Tekrar farklı görev sayısına eklenmez.

| Seviye | Farklı görev | Tekrar görevi | Toplam |
|---|---|---|---|
| L01 | 9 | 12 (10 yazıldı) | 21 |
| L02 | 6 (yazıldı) | 11 (yazıldı) | 17 |
| L03 | 6 (5 yazıldı) | 11 (10 yazıldı) | 17 |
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

## L02 Algıla: doğru şeyi ölç (yazıldı; 6 farklı + 11 tekrar + 6 yedek)
| Zincir | Yeni karar | İşler (ilk = farklı görev; sondaki y = yedek) |
|---|---|---|
| A Ölç | olayda değişen şeyi ölçen algılayıcı | A20 akvaryum · A2a garaj · A2b güneş perdesi · A2y banyo suyu |
| B İki müşteri | hazır cihaz kime uyar, öbürüne neden uymaz; tek parça değiştir | B20 bebek/posta · B2a dolap/sera · B2b park/cam · B2y sarsıntı/su |
| C Uzak çıktı | sonuç mesaj değil; yakın/uzak, internet var/yok | C20 kapı–ev lambası (iki kurulum da çalışır, tartışılır) · C2a mutfak zili · C2b kuyu pompası · C2y dükkân lambası |
| D Onarım | belirtiden suçlu algılayıcı | D20 sera · D2a gece ışığı · D2b durak · D2y bisiklet |
| E Bütçe | 6 puanda en sade parçalar | E20 otopark · E2a yem kabı · E2b ön kapı · E2y vitrin |
| F Kişiye uygun | uyarıyı alan kişi ne duyar, ne görür | F20 fırın ışığı · F2a sessiz müze · F2y sesli zemin uyarısı |

## L03 Karar: kural mı, yapay zekâ mı (yazıldı; 5 farklı + 10 tekrar + 5 yedek; uzak çıktılı zincir kalan plana alındı)
| Zincir | Yeni karar | İşler |
|---|---|---|
| G Kural yeter | tek sınır yeterliyse yapay zekâ israftır | G30 üşüyen oda (iki beyin de çalışır, tartışılır) · G3a su deposu · G3b don · G3y sıcak salon |
| H Kural yetmez | aynı algılayıcı ikisini de sezer; ayırmak öğrenmek ister | H30 çürük elma · H3a köpek/kedi · H3b servis · H3y ders zili |
| I İki müşteri | aynı cihaz tek kuralla kime yeter | I30 ev/kapı zili · I3a bahçe · I3b depo/vitrin · I3y ahır |
| J Onarım | pil biten yapay zekâ ya da her şeye öten kural | J30 lamba · J3a korkuluk · J3b depo · J3y ambulans |
| K Bütçe | yapay zekâ gerekiyorsa puan ona, gerekmiyorsa değil | K30 bebek · K3a kümes · K3b cam · K3y depo ışığı |

## L04 Yeni kararlar (yazıldı; 4 farklı + 4 tekrar + 4 yedek)
| İş | Yeni karar | Yanlışta | Hata |
|---|---|---|---|
| Evden Bakılan Sera Günlüğü (M20, M2a, M2y) | kayıt nerede dursun: cihazdaki kart mı, internetteki depo mu | kart serada kalır, evden açılamaz; internetsiz yerde depo dolmaz | E_HAFIZA |
| İki Komşu, Bir Durak (N20, N2a, N2y) | iki kişiye iki ayrı çıktı | biri dışarıda kalır | E_CIKTI |
| Önceden Söyle (O20, O2a, O2y) | verilen cihazın her durumda çalışıp çalışmayacağını denemeden söyle | cihazdan istek okuması beklenir: yalnız ölçtüğü veriye bakar | E_KAVRAM |
| Akıllı mı, Değil mi (P20, P2a, P2y) | ölçen, karar veren, iş yapan sistemi ayır | pil ya da fiş akıllı sanılır | E_KAVRAM |

## L04–L12
Ayrıntılı plan: `KALAN_LEVELLER.md`.
