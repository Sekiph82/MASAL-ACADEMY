# 20 ayrı iş (her biri çocuğun yaptığı farklı bir iş)
Yapılan: **1 / 20** (L01). Kalanlar erken inceleme sonrası. Kural: T.Y.6.18; TDK (KAYNAK.md). Her işte cümlenin tek doğru yazımı bağlamdan (fotoğraf, not, haber) çıkar; her yanlış baskı görünür sonuç verir; yardımsız çözülene kadar aynı işin yeni örneği gelir.

## Sayfa 1: Fotoğraf haberi
| # | Çocuk ne yapar | Örnek | Hata kodu |
|---|---|---|---|
| L01 | Fotoğrafa bakıp -da/da arasını açar ya da kapatır **(yapıldı)** | Arabada uyudu / Araba da uyudu | E_DA_AYRI, E_DA_BITISIK |
| L02 | "da" mı "ta" mı: harf kolunu çevirir; bağlaç hiç "ta" olmaz | Kitap da / kitapta | E_DA_TA |
| L03 | Cümledeki iki "de"yi ayrı ayrı karara bağlar (biri ek, biri bağlaç) | Evde de ders çalıştı | E_DA_CIFT |
| L04 | Haber başlığında "ki": ayırır ya da kalıplaşmışta bırakır (bilmem ki / sanki) | Duydum ki / Sanki | E_KI_BAGLAC, E_KI_KALIP |

## Sayfa 2: Röportaj
| L05 | Aitlik eki -ki'yi köküne kaynaştırır, bağlaç ki'yi koparır | akşamki maç / Öyle yoruldu ki | E_KI_EK |
| L06 | Muhabirin sorusuna soru ekini doğru ünlüyle seçip ayrı dizer (mı/mi/mu/mü) | Maçı gördün mü | E_MI_UYUM, E_MI_BITISIK |
| L07 | Soru ekinden sonraki ekleri ona kaynaştırır | Hazır mısınız | E_MI_EK |
| L08 | Soru anlamı taşımayan "mi"yi de ayırır; kelime içindeki "mi"yi ayırmaz | Güzel mi güzel / Gemi | E_MI_ANLAM |

## Sayfa 3: Gezi köşesi (büyük harf kolunu kaldırır)
| L09 | Yer adını ve ona bağlı tür sözünü büyütür; il/köy sözünü küçük bırakır | Van Gölü / Van ili | E_BUYUK_YER |
| L10 | Adres tabelasında mahalle, cadde, sokak, yapı adlarını büyütür | Gül Sokağı, Galata Köprüsü | E_BUYUK_ADRES |
| L11 | Kısaltmalı söyleyişte yer adını büyütür (yalnız o yeri kastediyorsa) | Boğaz'da balık / boğazım ağrıyor | E_BUYUK_KASIT |
| L12 | Haritadaki yön ve millet/dil kökenli birleşiklerde yalnız özel adı büyütür | Antep fıstığı | E_BUYUK_BILESIK |

## Sayfa 4: Kültür ve tarih
| L13 | Kurum adının her sözünü büyütür; kuruma gelen eke kesme koymaz | Türk Dil Kurumundan | E_BUYUK_KURUM, E_KURUM_KESME |
| L14 | "Okul/kurum" sözünü asıl kastedilince büyütür, genel olunca küçük bırakır | Kurum adına / bir kurum | E_BUYUK_ASIL |
| L15 | Gazete ve kitap adında ve/de/mi'yi küçük, ötekileri büyük yapar; "gazetesi" sözünü küçük bırakır | Suç ve Ceza, Hürriyet gazetesi | E_BUYUK_ESER |
| L16 | Takvimde bayram, toplantı, tarihî olay ve dönem adlarını kalıba dizer | Cumhuriyet Bayramı, İlk Çağ | E_BUYUK_OLAY |
| L17 | Özel addan türeyen sözü büyütür; anlamı değişmişse küçük bırakır | Ankaralı / acur | E_BUYUK_TUREMIS |

## Sayfa 5: Son baskı (kısaltmalar)
| L18 | Haberdeki uzun adı kısaltma damgasına çevirir: büyük harf, noktasız | Türk Dil Kurumu → TDK | E_KISA_YAZIM |
| L19 | Kesme damgasını ve eki okunuşa göre takar (son harf ya da kelime gibi; cm'yi, kg'dan) | TDK'den, NATO'dan, cm'yi | E_KISA_EK |
| L20 | Noktalı ve üslü kısaltmada kesmeyi kaldırır; tüm sayfayı gözden geçirip son baskıyı verir (T.Y.6.15 destek) | vb.leri, m2ye | E_KISA_NOKTA |
