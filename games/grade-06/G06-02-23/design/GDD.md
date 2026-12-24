# Yeşil Dünya (G06-02-23): oyun tasarımı

**Kazanımlar:** FB.6.7.1 biyoçeşitliliğin önemi, FB.6.7.2 araştırma verilerinden tehditleri tahmin etme, FB.6.7.4 bir çevre sorununa çözüm geliştirme (TYMM Fen Bilimleri 2026-2027, s. 142).
**Kaynak oyun:** [Latent Legends](https://github.com/ilkerzg/latent-legends), commit `734473a`, MIT, © 2026 Ilker Izgi. İnceleme: `docs/research/ILKERZG_OYUNLARI_2026-12-24.md`.
**Durum:** ilk oynanabilir dilim. Bağımsız inceleme, öğretmen incelemesi, öğrenci denemesi ve SM-X810 ölçümü yapılmadı.

## Bir cümlede
Üç yaşam alanını koruyan bir ekipsin: tehdit adıyla değil iziyle gelir; defterden nedenini bulur, onu durduran önlem kartını oynar, canlıları besin bağıyla geri getirirsin.

## Tur
1. **İz:** alanda soru işaretli bir bulut ve bir belirti ("Sazan azalıyor") durur.
2. **Kanıt:** öğrenci defteri açar, dört satırlık üç yıllık veriden nedeni gösteren satıra dokunur. Bulut dağılır, tehdit görünür.
3. **Kart:** emek puanıyla önlem ya da canlı kartı oynar (dokun-dokun veya sürükle).
4. **Tehditlerin sırası:** durdurulmayan tehdit önce besindeki canlıya, o yoksa alanın sağlığına zarar verir. Besinsiz kalan tüketici gider. Rakip, en çok zarar vereceği alana yeni bir tehdit bırakır.
5. Emek her tur bir artar (3'ten 6'ya); elde olmayan gerekli önlem desteden önce gelir, yani şans yüzünden kaybedilmez.

**Kazanma:** bütün tehditler biter ve istenen sayıda alanda besin bağı kurulur. **Tekrar:** iki alan sessizleşirse oyun nedenini ve gereken önlemi gösterir, bölüm yeniden başlar. Süre, ceza puanı ve paralı kart yok.

## Latent Legends'tan ne kaldı, ne değişti
| Kaldı | Değişti | Çıktı |
|---|---|---|
| Üç şerit, ön/arka yuva | Yaşam alanı; besin ve tüketici yeri | Çevrim içi oda, hesap |
| Artan enerji, el, deste | Emek; önlem ve canlı kartları | Fantastik karakterler |
| Tapınak canı, iki yıkımda bitiş | Alan sağlığı; neden açıklamalı tekrar | "Yenildin" ekranı, tur sınırı |
| Element üstünlüğü | Önlem yalnız uygun nedende işler | 136 MB varlık |
| Yetenek (biriken mana) | Doğal direnç: iki tur süren besin bağı bir saldırıyı karşılar | Rastgele hasar |
| Deneyip puanlayan bilgisayar rakibi | Tehdidi en zayıf alana bırakır | Çevrim içi insan rakip |

## Tehdit ve önlem tablosu
| Tehdit | Alan | Azalan → artan satır | Önlem | Bilim gerekçesi |
|---|---|---|---|---|
| Atık su | Göl | Sazan → atık su | Arıtma tesisi | Organik atığı parçalayan canlılar sudaki oksijeni tüketir. |
| Aşırı avlanma | Göl | Sazan → ağ | Av denetimi | Üreme hızından çok avlanan tür azalır. |
| İstilacı balık | Göl | Sazan → gümüşi havuz balığı | İstilacıyı topla | *Carassius gibelio* Türkiye'de istilacıdır; yerli balıkla besin için yarışır. |
| Kuraklık | Göl | Derinlik → yağışsız gün | Damla sulama **ve** temiz enerji | İklim değişikliği kurak yazları sıklaştırır. İlki etkiyi bugün, ikincisi nedeni yıllar içinde azaltır; tek önlem yetmez. Üç yıllık veri tek başına iklim değişikliğini kanıtlamaz. |
| Ağaç kesimi | Orman | Sincap → kesilen ağaç | Koruma alanı | Sincap yuva ve besinini ağaçtan alır. |
| İstilacı ağaç | Orman | Meşe fidanı → kokar ağaç | İstilacıyı topla | *Ailanthus altissima* hızlı çoğalır, fidanı gölgeler. |
| Yaşam alanı kaybı | Bozkır | Gelengi → tarlaya çevrilen alan | Koruma alanı | Gelengi yuvasını açık otlağa kazar. |
| Kaçak avlanma | Bozkır | Gelengi → tuzak | Av denetimi | Kaçak av ölümleri artırır. |
| Işık kirliliği | Kumsal | Denize varan yavru → lamba | Işığı kıs | Yumurtadan çıkan yavrular gece parlak ufka yönelir. |
| Demir zararı | Deniz çayırı | Çayır alanı → demirleyen tekne | Koruma alanı | Demir, kökleri söker; şamandıra bunu önler. |
| Atık su | Deniz çayırı | Çayır alanı → atık su | Arıtma tesisi | Bulanan suda bitkiye daha az ışık ulaşır. |
| Aslan balığı | Kayalık | Papaz balığı → aslan balığı | İstilacıyı topla | *Pterois miles* Süveyş Kanalı'ndan geldi; küçük balık yer. |
| Aşırı avlanma | Kayalık | Orfoz → avlanan tekne | Av denetimi | Orfoz yavaş büyür, geç ürer. |

**Kısmi çözümler:** koruma alanı avı azaltır, bitirmez. **Yerli fidan** yalnız ormanı onarır: kesim sürerken fidan da kesilir; bozkıra ağaç dikmek açık alan canlılarının yerini daraltır.
**Besin bağları:** meşe–sincap, sazan–balıkçıl, gelengi–şah kartal, kum yengeci–martı, çayır otu–yeşil kaplumbağa, papaz balığı–orfoz.
**Sınır:** sayılar örnek veridir ve ekranda böyle yazar. Birlikte değişmek tek başına kanıt değildir; metin "en olası neden" der. Bilim gerekçeleri öğretmen incelemesi bekliyor.

## Bölümler
| | Bölüm | Destek | Görev |
|---|---|---|---|
| 1 | Göl nöbeti | Eğilim etiketleri, adım adım yönerge, 3 ipucu | 3 tehdit; aynı sazan düşüşünün iki ayrı nedeni |
| 2 | İki iz birden | Etiket yok, 2 ipucu | 4 tehdit; iki önlem isteyen kuraklık, fidan kararı |
| 3 | Üç alan, tek ekip | 1 ipucu; tur başına alan başına tek işaret | 8 tehditten 6'sı; "sonradan artan" yanıltıcı satır |
| 4 | Kıyıya çağrı | 1 ipucu | Aynı yöntem, yeni alanlar, yeni canlılar, 5 tehditten 4'ü |

## Yanlışlar
| Kod | Yanlış | Dünyada ne olur |
|---|---|---|
| E_RESULT_AS_CAUSE | Azalan satırı neden sanmak | Satır işaretlenir, sonuç/neden farkı söylenir |
| E_UNCHANGED_AS_CAUSE | Değişmeyen satırı seçmek | Değişmeyen şeyin düşüşü açıklamadığı söylenir |
| E_TIMING | Düşüşten sonra artanı seçmek | Yıllar karşılaştırılır |
| E_WRONG_MEASURE | Nedene uymayan önlem | Kart geri döner, emek gider, tehdit vurmayı sürdürür |
| E_ONE_FIX | Aynı kısmi önlemi yinelemek | Kalan bölümün neden sürdüğü söylenir |
| E_FOOD_LINK | Besinsiz tüketici | Tur sonunda aç kalıp gider |
| E_PLACE, E_ORDER | Fidanı yanlış yere ya da erken dikmek | Fidan tutmaz |

## Teste dönmemesi için
Aynı belirtinin birden çok nedeni var, emek her şeye yetmez, canlı mı önlem mi önce sorusu her tur yeniden sorulur, kanıtsız doğru kart yalnız yarım işler. Ustalık işareti yalnız bütün tehditler ilk denemede, kanıtla ve ipucusuz çözülünce verilir.

## Bilinen açık
`docs/GAME_VIEW_MODES.md` bu oyunu 3D sayıyor; bu dilim boyalı 2B kart tahtasıdır. Karar sahibindir.
