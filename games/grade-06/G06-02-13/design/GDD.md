# Aynalar Sarayı · Işık ustasının ilk salonu

## 1. Rol ve dünya
Lâl, sarayın çıkışını arıyor. Sen sarayın ışık ustasısın. Fenerden çıkan ince ışık demetini duvardaki elmasa taşıyınca kapı açılır. Çıkış yolunun altı feneri salonun önünde kalır. Elmas bir ışık algılayıcısıdır. Saray, sensörle birlikte çizilmiş yolun ve gerekçenin de uyuşmasını bekler.

## 2. İlk 30 saniye
Fenerin üzerindeki denetimle düzeneği kur. Aynanın ortasındaki beyaz noktadan beklediğin yöne çiz. Mor hayalet izi düzeltebilirsin. Aynı noktadan, neden bu yolu beklediğini gösteren dik çizgiyi kur. Işığı yak. Gerçek demet ile tahmin aynı sahnede kalır. İlk denemeden önce sayısal ölçüm verilmez. İki açı ancak denemeden sonra panoda görünür. Geri dönüş iddiası hatalıysa mor çizgi fenerde kalırken gerçek ışın kapıya gider.

## 3. Kısa oturum
5–10 dakikalık tasarım hedefi. Açılışta sabit ayna, sonra dönen kanat, çoklu kilit, Lâl'in iddiası, iki ters kurulum ve üç günlük kullanım. Hedef yerleri el değiştirir. Parmağı boşlukta gezdirmek kamerayı döndürür, iki parmak yakınlaştırır. Kamera sıfırlanabilir. Duraklatma ve çevrimdışı kayıt var. Ön testle atlama tam sürüm kararıdır.

## 4. Kalıcı değişim
Kapı kanadı çekilir, Lâl sıçrar ve bir yol feneri yanar. Sonunda aynanın yerini Lâl alır, çıkış kemerine ışıklı yollar uzanır. Tekrar oynandığında yeni kaynak çiftleri ve bağlamlar gelir. İlerleme yerel anlık durumda saklanır. Ustalık bu ışıklardan bağımsızdır.

## 5. Eylem dili
- Yönlendirme ve işaretleme. Elmas yönünü ve aynanın gerçek normalini dünya koordinatlarında çiz. 3D kamera ışın düzlemine geri izdüşürülür. İki yön düğmesi dokunarak ince ayar sağlar.
- Yüzey deneyi. Folyo üzerinde parmağını kaydırarak kıvrım oluştur. Üç paralel yolun dış kollarını hareket ettir. Düz kalırsa dış kilitler karanlık kalır.
- Ölçüm ve veri. Açıyı gerçek düzlemde simetrik iki kollu pergel ile dene. Arka kemerdeki pano son üç sayı çiftini taşır. Perspektif görsel fark yaratır, sayısal karşılaştırma düzlemden alınır.
- Ayna atölyesi. Camı içe veya dışa bük. Yakındaki Lâl'in boyunu referans çerçevesine göre kur. İkinci kamera ve eğri yüzeyde görünümü karşılaştır. Yakın–uzak değişimi, çukur aynanın her zaman büyüttüğü yorumunu sınar.
- Bağımsız sınav. Sahne kalkar. Sayısal yanıt ve ölçü referansı ayrı değerlendirilir. Oyunda şık seçimi yoktur.

## 6. Fazlar ve yardım
| İçerik | SDK ve kimlik | Açık araçlar |
|---|---|---|
| model | model L01 | İlk denemeden sonra çalışılmış örnek, 3 |
| guided | guided L02 | Kanat, ölçüm, yönlendirme 1 |
| guided_faded | partial L03 | Folyo ve yelpaze, istenirse 1 |
| diagnostic | diagnostic L04 | Hatalı iz ve üretilen iz, istenirse 1 |
| independent | independent L05 | İki kurulum, 0. İpucu 1 yeni ustalığı engeller. |
| transfer | transfer L06 | Üç kullanım, 0. İpucu 1 yeni ustalığı engeller. |
| exam | exam L07 | İki soru, yardım 0 |

## 7. Hata ve dünyadaki tepki
E_RETURN, E_PATH ve E_TARGET gerçek ışınla tahmini ayırır. E_NORMAL ve E_SURFACE yanlış ekseni doğru normalle yan yana tutar. E_NO_REFLECTION, E_SCATTER ve E_FAN dış kilitleri ve gerçek ışınları karşılaştırır. E_BEND, E_SIZE ve E_CONVEX beklenen boyu gerçek görüntünün üzerinde bırakır. E_ANGLE sınavda ölçü başlangıcını sorgulatır. Tam eşleme `content/v9/science/mirror-palace/SPEC.md` §3. Onarım sonrası değiştirilmiş düzen gelir. Başarılı onarım ilk deneme olarak yazılmaz.

## 8. Keşif
Fenerin izine geri çizmek, elmasın yine de ışık almasıyla bir çelişki üretir. İkinci deneyde 50° çiftinden 45° çiftine geçilir. Sonraki kurulumda ışığı tek noktaya toplamak yerine üç kilide yaymak gerekir. Çukur aynadan uzaklaşınca Lâl ters görünebilir.

## 9. Hareket
Yavaş parçacıklar, fener parlaması, giden ışık, açılan kapı, kristal patlaması, Lâl'in kısa sıçraması. Azaltılmış harekette sonuç doğrudan çizilir. Geri sayım ve refleks şartı yok.

## 10. Sanat ve ses
Lacivert kakmalı zemin, sekiz uçlu yıldız, pirinç kemerler, turkuaz algılayıcı, altın ışın ve kesikli mor tahmin. Özgün GLB takımı ve Kenney Mini Characters. Yerel masal-sfx sesleri select, whoosh, prism, unlock, try-again ve level-complete. Seslere görsel eşlik, önemli olaylarda altyazı, sessiz düğmesi ve varsa yerel Türkçe TTS. Müzik ve insan dinleme denetimi ileri aşamada.

## 11. Transfer ve ölçme
Kavşakta görüş, diş hekiminde yakın ayrıntı ve boy aynasında doğru ölçek için aynı aracı farklı biçime getir. Özgün sınavda açı bazen yüzeyden verilir. Hazır çizim veya çözüm gösterilmez. İzinli MEB değerlendirmesi ve gecikmeli transfer ayrıca gereklidir.

## 12. Kısıtlar
Kişisel veri, harici ağ, satın alma, reklam, sohbet, kayıp durumu, seri ve zaman baskısı yok. Gölge oluşturma, renk veya soğurma mekaniği yok. Bu salon erken inceleme adayıdır. G6, G7, gerçek tablet ve öğretmen/öğrenci incelemesi açıktır.