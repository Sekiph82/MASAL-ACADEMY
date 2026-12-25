# Kelime Eşleştirme — tasarım v0.2 (2026-12-25)

**Durum:** 21 salon, `in_development`. Öğretmen incelemesi, gerçek SM-X810 ve öğrenci denemesi yapılmadı.
**Çıktı:** T.O.6.20 (program s.91): "Okuduğundan yola çıkarak söz varlığını (deyim, atasözü, anlam ilişkileri) geliştirir." Bu oyun yalnız eş ve zıt anlam ilişkisini işler.

## Düş
Gece, eski büyük kütüphane. Mürekkep hokkası devrildi; dört canlı leke raflara dağıldı, sözcükler koridorlara düştü. Sen gözlüklü kitap kurdu **Kıtır**'sın. Anlamı uyanı yedikçe uzarsın ve kütüphane aydınlanır.

## 30 saniyelik döngü
1. Tabeladaki sözcüğü ve cümlesini oku (hedef: **zengin**, "Zengin tüccar köye okul yaptırdı.").
2. Rotayı seç: anlamı uyan sözcük nerede, lekeler nerede? Yolda ışık kırıntılarını topla.
3. Sözcüğün önünde dünya durur; sözcük tabeladaki boşluğa uçar ve Kıtır onu ağzında tutar. Cümleyi onunla oku. Uyuyorsa ısır (sözcüğe dokun ya da aynı yöne bas), uymuyorsa bedavaya kenara it. Varmak hiçbir zaman ısırmaz.
4. Doğruysa Kıtır uzar ve hızlanır, mürekkep 3,5 saniye kurur. Tabela değişir.
5. Yeşil fenerde kural tersine döner: dört kanatlı dost havalanır, her biri bir sözcük taşır; sen zıt anlamlıyı taşıyanı yakalarsın. Lekeler düşman kalır ve asla sözcük taşımaz.

## Bilgi ana eylemi nasıl yönetir
Hedef sözcük rotayı belirler: altı sözcükten yalnız biri yenir, ötekiler yolu kapatır. Fener açıkken dört dosttan yalnız biri doğru sözcüğü verir. Soru kutusu, şık ya da "doğru mu?" ekranı yok; cevap yürüyüştür.

## Zaman
**Kıtır durunca zaman da durur** (lekeler, birikintiler, her şey). Yavaş okuyan hiçbir şey kaybetmez. Fenerin süresi yoktur. Kaynaktaki bitmeyen yürüyüş ve süreli güç bu yüzden değişti.

## Salonlar (21 salon, plan: `YIRMI_BIR_BOLUM_PLANI.md`)
Sıra: L01, L02, L06, L07, L03, L08, L09, L04, L10, L05, L11, L12, L13 – L21. Kimlik sıradan ayrıdır; L01–L05 eski anlamını korur.

| Salon | Ne yapılır (cevap her zaman labirentte bir iştir) |
|---|---|
| L01 Okuma masası, L02 Uyanan lekeler | eş anlamlıyı ye |
| L06 Yanlış yama | anlamı bozan yamayı sök, boşluğa koruyanı taşı |
| L07 Çift avı | bir sözcüğü ağzına al, eşinin yanına götür |
| L03 Zıtlık feneri, L08 Dost treni | zıddını taşıyan dostu yakala (trende yakalanan peşine takılır) |
| L09 Üç kapı | çifti EŞ / ZIT / YALNIZ İLGİLİ kapısından geçir |
| L04 Gece nöbeti, L12 Karanlık raflar | eş ve zıt karışık; L12'de sözcük yalnız lambanın yanında okunur |
| L10 İkiz cümleler | aynı sözcüğün iki cümlesine ayrı karşılık taşı |
| L05 İki anlamlı kapı | cümleye göre anlam |
| L11 Şaşkın Baykuş | Baykuş'un yanlış sözcüğünü düzelt |
| L13 Yırtık sayfa | boşluğa sözcük taşı |
| L14 Yazarın defteri | metinde eş anlamlı iki sözcüğü bul, birbirine götür |
| L15 Düzeltme gecesi | bozan sözcüğü bul, onu ele veren kanıt sözünü göster, doğrusunu getir |
| L16 Mektup yolu | üç işaretli sözcüğün eşlerini istediğin sırayla topla |
| L17 Büyük Hokka (final) | karışık; her doğru koca hokkayı küçültür |
| L18 Onarım atölyesi | çocuğun kendi yanlış yaptığı işler |
| L19 Gündüz masası, L20 Bir hafta sonra | düz sınav sayfası (özgün sorular), labirent yok |
| L21 MEB masası | test MEB'in sayfasında açılır; oyunda yalnız numara ve A–D işaretlenir |

Her salonun kendi resimli kural kartı ve örneği, her yanlışın nedeni söyleyen (cevabı söylemeyen) notu vardır. Görev havuzu `gorevler.json` (189 görev, 165'i sayılan); `design/uret.mjs` oyuna çevirir. Görülmeyen görev önce gelir; havuz bitmeden tekrar yoktur. Gruplar (eş, zıt, iki anlam, metin) 3/3 ön denemeyle atlanabilir. Üç başarısız bitirişte yol açılır, yıldız verilmez. L17 sonrası "Kütüphane kurtuldu!": yıldızsız salonlar, görülmeyen cümleler, sınav masası. Altı labirent haritası; komşu salonlar aynı haritayı kullanmaz. Eski kayıt kimlikle taşınır.

**L21 sınırı:** MEB soru metni, görseli ve seçenekleri oyunda ve depoda yoktur. Cevaplar proje tarafından çözüldü (`teacherCheck`), resmi anahtar değildir. Site kabuğundaki iframe `allow-popups` vermediği için yeni sekme bağlantısı orada açılmayabilir; adres ekrana da yazılır.

## Yanlışlar ve dünyanın gösterdiği
| Kod | Yanlış | Dünya | Söz |
|---|---|---|---|
| E_OPPOSITE | eş ararken zıddı ısırdı | Kıtır yutamaz, gözlüğü kayar; levha söner, yol açılır | sözcük cümlede denenir: "Anlam tersine döndü." |
| E_SAME | zıt ararken eşi yakaladı | dost elinden uçar | "Anlam aynı kaldı." |
| E_NEAR | ilgili sözcük (zengin → cömert) | yutamaz | kısa anlam: "elindekini paylaşan" |
| E_OTHER | ilgisiz sözcük | yutamaz | kısa anlam |
| E_SENSE | sözcüğün öbür anlamına baktı | yutamaz | bu cümlede neyi anlattığı |
| (yakalanma) | bilgi yanlışı değil | mürekkep sıçrar, Kıtır masaya döner | ilerleme silinmez, lekeler yavaşlar |

Doğru cevap açıklamada söylenmez.

## Dört leke (mürekkep huyları)
Damla damlatır: birikintisi Kıtır'ı yavaşlatır. Leke birikinti olup bekler, düz koridorda görürse sıçrar. Kıvrık Kıtır'ın ayak izini sürer. Pıtır sözcükten sözcüğe dolaşıp nöbet tutar. Lekeler yalnız kazanılınca kurur: 24 yıldız (4,5 sn), doğru sözcük (3,5 sn) ya da Baykuş (7 sn). Kendiliğinden kurumazlar. Kuruyan leke gridir, kıpırdamaz, üstündeki halka kalan süreyi gösterir. Yol uzun süre kapalı kalırsa kurumadan birkaç saniye uzaklaşırlar. Kart altına giren leke görünsün diye kart saydamlaşır. Dokunarak gidişte Kıtır uyanık lekelerden sakınır; yol kapalıysa güvenli köşede durur. Aynı sözcükte iki yakalanmadan sonra lekeler uzakta ve geç uyanır, dördüncüde sözcük bitene kadar uyur.

## Dört dost (sözcük taşıyanlar)
Sayfa (kanatlı kitap), Işıltı (ateş böceği), Turna (kâğıt kuş), Tüy (tüy kalem kuşu). Açık renkli ve güler yüzlü; kırmızı çevreli koyu lekelerle karışmaz. Yalnız fenerde çıkarlar. Kovalama uzarsa seçilen dost Kıtır'a doğru uçar.

## Yıldız, sürpriz ve arkadaş
Sayaç alt çerçevede hep görünür (n / 24). 24 yıldız lambayı doldurur: mürekkep kurur (cevaba dokunmaz). Art arda iki doğru: raflar ışır, gizli raf açılır (yalnız yol ekler). Üç doğru: Baykuş kanat çırpar, lekeler hokkaya döner. Baykuş labirentte durur ve dokununca ipucu verir.

## Kaynaktan kalan ve değişen
Kaynak: phaserjs/examples "Pacman" (kod MIT). Kalan: karo merkezinde yumuşak dönüş, dönüşü önceden saklama, anında geri dönüş, yoldaki her şeyi toplama, fenerle kovalayanın değişmesi. Örneğin takip hedefleri, dağılma/kovalama dalgaları, kaçan korkmuş düşman ve eve dönen gözler kaldırıldı.
Değişen: ad, dünya, karakterler, renkler, altı özgün labirent, ses, sözcükler; durunca duran zaman; dokunarak gitme; can ve puan yok; güç süreli değil; Kıtır yedikçe uzar.
Alınmayan: örneğin hiçbir görseli, sesi, yazı tipi, atlası, haritası.

## Yön vermeye göre geliştirme
Verilen "sözcükte durma" fikri bütün oyuna yayıldı: her duruşta zaman durur. Böylece tek kural hem okumayı hem yavaş refleksi korur ve çocuk bunu kaçış planı yapmak için de kullanır.

## Kumanda
Parmak kaydırma (raflar üstünde her yer), dört büyük ok + ortada Dur/Isır/Yakala, ya da sözcüğe veya yola dokunma (Kıtır yürür). Yürüyüş: Sakin (varsayılan) / Canlı.

## Henüz olmayan
Öğretmen onayı (işaretli görevler ve MEB cevapları dahil), gerçek SM-X810 ve öğrenci denemesi, yöntemi kendi sözüyle açıklama adımı.

## Birbirine benzeyen salonlar: sonraki tur planı (henüz yapılmadı)
- L02 (eş, ısır): L01'den ayrılsın diye “sözlük rafı”: ısırılan eş, iki cümleden hangisine uyuyorsa o rafa taşınır.
- L05 İki anlam: cevap ısırılmadan önce cümlenin anlam resmi seçilir (ağır yük / ağır adım), sonra eş ya da zıt aranır.
- L18 Onarım: yalnız çocuğun yanlış yaptığı çift yan yana gelir; “hangisi hangi cümleye?” eşleştirmesi.
- L04 Karışık: her görevde önce EŞ/ZIT kapısı çocuk tarafından seçilir (cümledeki ipucuna göre).
- L12 Karanlık: fenerle ipucu sözcüğü toplanır; ipucu + cevap ikilisi istenir.
- L17 Hokka (final): önceki mekanikler sırayla tek mektupta (kanıt, yineleme, boşluk).
