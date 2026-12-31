# Kaynak oyun: Arbitro XI
- https://github.com/byvlstr/arbitro11, commit 383a0ddd9fd92d4e4201838de363bbc8ac2d586e (2026-12-22), EPL-2.0. Open Clutch XI çatalı.
- Yapılan: GitHub'da NOTICE, docs/autoref/README, verdict/scoring/contact/refCamera dosyaları okundu. Canlı sürüm tarayıcıda açılmaya çalışıldı, sıra beklerken zaman aşımına uğradı: **oynanmadı**.
- Alınan: yalnız fikir (hakemin bakışı, izleyip karar verme). **Kod, ses, model, görsel alınmadı**; EPL dosyası pakette yok.

## Karakterler
Bütün oyuncular `game/kid.js` içinde kodla kurulan özgün modellerdir (dış model yok). Hakem açılış ve rapor resmindeki kızdır: kıvırcık saç, sarı forma, siyah şort.

## Kaynaklar (okundu, 2026-12-31)
| Kısa ad | Belge |
|---|---|
| PROG | TYMM Beden Eğitimi ve Spor programı 2025, s.38, BES.6.1.3 (MEB) |
| KIRIK | MEB İlk Yardım, “Kırık, çıkık ve burkulmalarda ilk yardım” https://ilkyardim.meb.gov.tr/media/xqgpfiy2/kirik-%C3%A7ikik-ve-burkulmalarda-ilk-yardim.pdf |
| GENEL | MEB İlk Yardım, “Genel ilk yardım bilgileri” https://ilkyardim.meb.gov.tr/media/w4nb0htr/genel-ilk-yardim-bilgileri.pdf |
| SICAK | MEB, “Yanık, sıcak çarpması ve donmada ilk yardım” https://merkezisgb.meb.gov.tr/meb_iys_dosyalar/2021_12/15154114_6._YanYk-SYcak_CarpmasY-_Donma.pdf |
| YARA | MEB İlk Yardım, “Yaralanmalarda ilk yardım” https://ilkyardim.meb.gov.tr/media/eawl0htf/10-yaralanmalarda-ilk-yardim.pdf |
| GÖYNÜK | Sağlık Bakanlığı, Göynük hastanesi, “Kırık, çıkık ve burkulmalarda ilk yardım” https://goynukdh.saglik.gov.tr/TR-740964/kirik--cikik-ve-burkulmalarda-ilk-yardim.html |

## Her ilk yardım adımının kaynağı
| Görev | Oyundaki adım | Kaynak |
|---|---|---|
| T4 burkulma | oyunu durdur, yer aç (olay yeri güvenliği), adını söyle ve sor | GENEL (olay yeri, yanıt veren kişi) |
| T4 | yetişkine haber; ağırsa 112 | GENEL (112 koşulları) |
| T4 | sıra: hareket ettirme → soğuk → bandaj → **kalp hizasında yukarıda** | PROG s.38 (sırayla 1-4) |
| T4 | soğuk en çok 20 dakika; ovma, sıcak, hareket yok; su kuralı kırıkta | KIRIK (zorlanma ve burkulma) |
| T4 | sargı dolaşımı engellemez | GÖYNÜK; KIRIK (dolaşım kontrolü) |
| T8 sıyrık | temizle → bastır → temiz bandaj; yetişkine haber | PROG s.38 |
| T8 | başkasının kanına dokunma, yetişkin çağır | GENEL (kan ve vücut sıvılarına temas, ilk yardımcının güvenliği) |
| T12 parmak | eli/bileği destekle, yüzük çıkar, yumuşak sargı, sağlık kuruluşu | KIRIK (el ve parmak yaralanmaları) |
| T10 hentbol | önden, bükülü kolla karşılamak serbest; itme, tutma, eldeki topu yumruklama ya da çekip alma yasak (açık elle oynamak serbest, 8:1a) | IHF Kural 8:1–8:2 |
| T12 yapılmaz | çekip düzeltme, ovma, sıcak, oynamaya devam | KIRIK (şekil bozukluğu düzeltilmez; masaj/sıcak yok; hareket ettirme yok) |
| T15 baş | seslen, bilinci yokla; kaldırma, taşıma, sarsma yok; 112 | GENEL (yanıt veren/vermeyen), YARA (baş, boyun-omurga) |
| T15 | hareket etmesine izin verme, yanında kal, solunumu (yaşam bulgularını) izle | YARA (boyun-omurga; baş yaralanmaları); KIRIK (yalnız bırakma) |
| T15 112 | yer, olaydan önce söylenir; kendini tanıtmak her sırada kabul edilir (iki kaynak sırada ayrılıyor) | SAĞLIK-112: https://istanbulism.saglik.gov.tr/TR,56073/112-acil-saglik-hizmetleri.html (“Nasıl aramalıyım?”: önce konum) |
| T15 112 | kendini tanıt, olayı, yaralı sayısını, durumunu, yeri söyle | GENEL (112’nin aranmasında dikkat) |
| T16 sıcak | serin havadar yer, giysi çıkar, sırt üstü kol-bacak yukarıda; bilinç açık ve bulantı yoksa tarif aynen (1 L su, 1 çay kaşığı karbonat, 1 çay kaşığı tuz) ya da soda/maden suyu | SICAK (sıcak çarpmasında ilk yardım) |
| T16 | uykuya meyil, bilinç bozukluğu → 112; bu durumda yiyecek-içecek yok | GENEL (112 koşulları; yiyecek-içecek) |
| T16 | hafif baş dönmesi, bulantı → hemen yetişkin, kötüleşirse 112 | GENEL (112 koşulları) |
| T19 kol | 112, gözetimsiz bırakma, güven ver, oynatma, düzeltme, ovma, su verme, takı çıkar | KIRIK (kırıklarda ilk yardım) |
| T19 | üstünü ört (soğuktan koru) | GENEL (ilk yardımın sağlanması) |

Kaynakta bulunmayan adım oyundan çıkarıldı: parmağa soğuk paket ve elastik bandaj (T12 eskisi), “o gün oynamaz” cümlesi, sıcakta yalnız “gölge ve su” seçeneği. Uzman/öğretmen onayı yine bekleniyor.

## Spor kuralları (resmî metinle karşılaştırıldı)
| Oyundaki karar | Kaynak |
|---|---|
| Çelme, dikkatsizce yapılmışsa faul; topa dokunmuş olmak tek başına faulü kaldırmaz | IFAB Kural 12, https://www.theifab.com/laws/latest/fouls-and-misconduct/ |
| Temizde düdük yok, faulde serbest vuruş; oyun “avantaj” işaretini öğretmez | IFAB Kural 5.3 ve 12 |
| Hentbol: top elde oynanır; itme, tutma faul; gövdeyle yer kapatma serbest | IHF Oyun Kuralları (1 Temmuz 2025), Kural 7 ve 8:1–8:2 https://www.ihf.info/sites/default/files/2025-07/09A%20-%20Rules%20of%20the%20Game_Indoor%20Handball_E.pdf |
| Frizbi: çarpışmayı önceden görmek (güvenlik kararı; oyun frizbi faul kuralı sormaz) | PROG BES.6.5.1 |

Onay bekleyen: kişisel sınır dili (T18) ve ilk yardım metinlerinin öğretmen/sağlık uzmanı incelemesi.
