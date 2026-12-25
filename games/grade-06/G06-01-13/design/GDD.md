# Kristal Madeni — oyun tasarımı (ilk oynanabilir dilim)

**Kazanım:** MAT.6.2.2 — "Sayı ve şekil örüntülerinin kuralını bulur ve yorumlar." (TYMM Matematik 2026-2027, s. 83; `G6-MAT-10`)
**Kapsam sınırı:** Kural sözle ve işlemle anlatılır ("4 ile başla, her adımda 3 ekle"; "4 + 9 × 3"). Harfli genel terim (3n + 1) yoktur; cebirsel ifade MAT.6.2.3'tür ve Robot Kodları oyununundur. Bilinmeyen nicelik (MAT.6.2.1) Denge Ustası'nındır. Çarpma kurallı örüntü proje seviye planından gelir (seviye 10–12); kazanım metni türü sınırlamaz, öğretmen onayı beklenir.

## Fantezi
Köstebek usta **Fener**'in yer altı şehri karanlıktadır. Kristal damarları ancak kuralları bulununca yanar. Yarasa **Karambol** kristalleri karıştırır; kötü değil, muziptir. Her çözülen damar mağarayı aydınlatır.

## 30 saniyelik döngü
Vagondaki ilk kristallere bak → lambayı kurala göre ayarla, ışığı tut → tahtada iki komşuyu değiştir, dizinin devamını kur → ışık damarda sırayla dolaşır, kristaller patlar ve sönük yuvalara uçar → üsttekiler düşer, bazen zincir olur → vagon dolar ve gider.

## Bilgi ana eylemi nasıl yönetir
- **Eşleşme = örüntü.** Üç eş taş bir şey yapmaz. Soldan sağa ya da yukarıdan aşağıya, dizinin art arda gelen en az üç terimi gerekir.
- **Sönük yuvayı yalnız devam yakar.** Vagonda görünen 4, 7, 10'u kopyalamak vagonu doldurur ama yuva yakmaz; oyuncu 13, 16, 19'u kendisi üretmelidir.
- **Tahtada görünen her kurala uygun üçlü sayılır.** Çeldirici sayılar kendi aralarında kurala uyan üçlü kuramaz (4, 7, 10 damarında 12, 15, 18 birlikte bulunmaz); ters duran damar üçlüsü (10, 7, 4) nadirdir. Tahta hem yan yana hem alt alta hamle vermeye çalışır; yuva yakılırken hamle azdır.
- **Lamba bir kural denemesidir.** Işık, kural uyduğu sürece vagonda ilerler; uymadığı aralıkta söner. "İlk farka bakıp karar verme" yanlışı bu yüzden görünür olur (6, 12, 18 ×2 değildir; 4, 8, 16 +4 değildir).
- **Uzak terimde tahta yok, sondaj var.** Seçenek yoktur: çocuk matkabın ineceği derinliği ayarlar ve kazar. Matkap gerçek ölçekli sayı doğrusunda adım adım iner; hangi terimde ya da kayada durduğunu gösterir, bulunan kristal arabaya yüklenir.

## Akış (yaklaşık 8 dakika; gerçek öğrenciyle ölçülmedi)
| Bölüm | Aşama | İçerik | Yardım |
|---|---|---|---|
| 1 Işıyan Damar | öğretim | 4, 7, 10 örneği gösterilir; ilk takas parlar. İkinci vagonda lambayı oyuncu ayarlar, farklar yazılıdır | tam → azalan |
| 2 Şekiller ve Katlar | rehberli | L biçimli taş şekilleri (3, 5, 7: sayı yazılmaz, sayılır). Tahtada da aynı L çizilir ve her taş dizinin gerçek bir şeklidir (dizi dışı şekil yok, biçim cevabı ele vermez); ardından ×2 / ×3 damarı | istenince fark ve hamle |
| 3 Kendi Lambanla | bağımsız | Üç damar: ilk adımı ×2 gibi görünen toplama, ilk adımı toplama gibi görünen çarpma, sıradan toplama | yalnız bir kristal ipucu; ustalık vermez |
| 4 Derin Sondaj | öğretim → rehberli | 6. terim örnekle, sonra 7–12. terim; adım sayısı desteği kalkar | azalan |
| 5 Tünel Kalasları | aktarma | Yan yana üçgen, kare, altıgen ya da çatılı bölmeler: k bölme için kaç kalas? Sayı açık uçludur | yalnız yönlendirme |

3. ve 5. bölümde yanlış yapılan ya da yardım alınan görevin yerine başka sayılarla yeni görev gelir. Kapı için iki temiz görev gerekir. Geri dönen her takas iz bırakır: taşınan kristal hiçbir komşusuyla dizi ilişkisi kurmadıysa kazadır (not edilir, cevap sayılmaz); kurduysa yanlış cevaptır (hata koduyla yazılır, görev temiz olmaz). Dolu tahtada her takas üç komşu oluşturduğundan ölçüt komşuluk değil ilişkidir. Vagonda yazan üçlüyü dizmek ve zincirin yaktığı yuva kanıt sayılmaz. 3. bölüm kapısı katlanan görevin bir kez temiz çözülmesini de ister; sonunda Fener'in bir iddiası kristale dokunularak denetlenir. 4. bölümde matkap, 5. bölümde kalas demetleri sürüklenir (düğmeler aynı işi yapar). 5. bölümde ilk yanlış kurala yönlendirir, ikincisi eklenen kalasları parlatır; kural yalnız yardım istenince ya da görev sonunda söylenir. İkinci turda en az bir temiz görev varsa 4. bölüm açılır (takılma olmaz), ustalık işareti verilmez.

## Yanlış → dünyada görülen
| Yanlış | Ne görünür | Kod |
|---|---|---|
| Adım tutmuyor (7, 10, 14) | Kristaller geri kayar, aralarında "+3 ✓ / +4" kalır | E_STEP |
| Aynı adım, başka dizi (5, 8, 11) | "+3 +3" yeşil, ama damar 4 ile başlar | E_START |
| Çarpma sanmak (6, 12, 24) | Işık ikinci aralıkta söner / fark etiketi | E_MULT |
| Yalnız ilk farka bakmak (4, 8, 12) | Işık ikinci aralıkta söner; "8 + 4 = 12, ama kristal 16" | E_FIRST_DIFF |
| Terim atlamak, ters sıra | Etiketler "+6" ya da "−3" | E_SKIP, E_REVERSE |
| k adım saymak | Matkap bir sonraki terimde durur: "29 → 7. kristal" | E_JUMPS |
| Sıra ile ilk terimi çarpmak | Matkap boşlukta kalır; tünelde kalaslar artar, çünkü komşu bölmeler kalas paylaşır | E_PROPORTION |
| İlk terimi unutmak | Son bölme eksik kalır | E_NO_START |

## Kaynaktan kalan ve değişen
**Kalan (Phaser "Match 3", MIT):** komşu takası ve 22 px sürükleme eşiği, eşleşme tarayıcısının yapısı, geri kayma, patlama–düşme–dolma sırası ve süreleri, zincir puanı, hamle kalmayınca karıştırma, parçacık patlaması.
**Değişen:** eşleşme ölçütü; tahtanın üretimi (hazır eşleşme yok, her zaman yuva yakan bir hamle var); yanlış takasın açıklaması; vagon, lamba, sondaj, tünel; bütün görseller, sesler, karakterler ve metin. Hamle sınırı ve "oyun bitti" kaldırıldı. Örneğin görsel ve yazı tipi dosyaları alınmadı.

## Yöne eklenenler ve gerekçesi
- **Lamba ayarı:** Kazanım "kuralını bulur" der. Yalnız takas, kuralı sezgiyle geçmeye izin verirdi. Lamba kuralı açıkça kurdurur; seçenek listesi yoktur.
- **Vagon yükü:** Tek hamleyle biten damar kısa ve doyumsuzdu; yük, damar başına birkaç hamle ister.
- **Tünel:** Aktarma aynı tahtada yapılsaydı yeni durum olmazdı. Burada nicelik gerçekten kurulur, eksik ve artan kalas görünür.

## Erişilebilirlik
Süre yok, refleks gerekmez; dokun-dokun ve sürükleme eşdeğerdir. Doğru/yanlış renkle birlikte işaret, metin ve sesle verilir. Azaltılmış hareket desteklenir. Görsel kalite kendiliğinden hafifler, düğmeyle de değişir. Renk ve kesim yalnız değeri tanıtır, doğruluğu ele vermez.

## Açık konular
Gerçek tablet, öğrenci ve öğretmen denemesi yapılmadı. Sesler dinlenmedi, yalnız ölçüldü. Geri kalan seviyeler (eksik terim, tablo, azalan örüntü, sınav) bu dilimde yoktur.
