# Pizza İmparatorluğu — ayrıntılı pilot GDD
Aday kapsam; MEB doğrulaması şart. Restoran tezgâhı, animasyonlu müşteriler, sipariş kuyruğu, kesme tahtası, servis, tarif defteri ve S Pen uyumlu çözüm defteri. Süre baskısı öğrenme modunda yok. Pizza parçaları aynı büyüklükteki bütünleri temsil eder. Oyun ilerlemesi akademik ustalık değildir.

| Seviye | Sipariş | Zorunlu çözüm ve eylem | Bağımsız varyant / hata |
|---|---|---|---|
| 1 | 3/4 | bütünü 4 eş dilime ayır, 3 seç, pay/paydayı yaz | 5/8; eş olmayan parçaları reddet |
| 2 | 6/8 | 6 ve 8'i 2'ye böl; 3/4; aynı miktarı iki pizza ile göster | 9/12 sadeleştir; sadece payı bölme |
| 3 | 2/5+1/5 | eş dilimleri birleştir; (2+1)/5=3/5 | 3/8+2/8; paydayı toplama |
| 4 | 3/4+1/6 | katlar → EKOK(4,6)=12 → 3/4=9/12, 1/6=2/12 → (9+2)/12=11/12 → sadeleşmez → 11 dilimi servis et | 5/8+1/6=19/24; ortak payda, genişletme, toplama hatalarını ayrı kodla |
| 5 | 5/6−1/4 | 10/12−3/12=7/12; iptal edilen miktarı çıkar | 7/8−1/3=13/24; çıkarma yönü |
| 6 | 3/4+2/3 | 9/12+8/12=17/12=1 tam 5/12; iki pizza kullan | 5/6+3/4=19/12; bir bütünü aşan sonuç |
| 7 | 1½+2¾ | 3/2+11/4=6/4+11/4=17/4=4¼ | 2⅓+1½=3⅚; tam sayılı dönüşüm |
| 8 | 2/3×3/4 | alan modeliyle bir miktarın kesrini göster; 6/12=1/2 | 3/5×5/6=1/2; çarpma ve toplama farkı |
| 9 | 3/4÷1/8 | 6 adet 1/8 porsiyon; 3/4×8/1=6 | 2/3÷1/6=4; bölme anlamı |
| 10 | 2/3+1/4−1/6 | 8/12+3/12−2/12=9/12=3/4 | yeni üç terimli işlem; işlem sırası |
| 11 | karma | sipariş metninden işlemi öğrenci seçer; yardım isteğe bağlı | farklı paydalar ve bütünü aşan sonuç |
| 12 | final | pizza dışı tarif/ölçü/mesafe problemi; bağımsız tam çözüm | eşdeğer görülmemiş problem |
| 13 | değerlendirme | izinli MEB soruları, açık uçlu işlem rubriği | eksik adıma geri dönüş, farklı soru |

Seviye 4 öğretim: ilk siparişte iki kesrin farklı dilim büyüklüklerini göster. Öğrenci ortak paydayı seçmek yerine katları yazar, genişletme çarpanlarını girer, yeni payları ve sonucu üretir. 24 gibi geçerli ortak payda matematiksel olarak doğrudur; yalnız EKOK görevi ayrıca en küçük paydayı ister. Sonuç eşdeğer kesir biçiminde kabul edilir; sadeleştirme ayrıca ölçülür. İkinci siparişte şablonun bazı alanları boş; üçüncüde yalnız istek ve boş defter. Finalde pizza görünmez. Hatalar: E_DEN_SUM, E_LCM, E_SCALE_NUM, E_SCALE_DEN, E_ADD_NUM, E_REDUCE, E_WHOLE, E_TRANSFER. Her hata kendi açıklama ve tekrar sahnesine eşlenir. 12/12 üstü siparişte birden çok pizza gerekir; 24 ve daha fazla dilimde görsel gruplama ve sayı girişiyle erişilebilir kontrol sağla.

Kabul: ilk açılışta sipariş ve dilimler görünür; gerçek dokunma seçimi sayaç değiştirir; yanlış ve doğru işlem adımları, eşdeğer kesirler, iki pizza, ipucu azaltma, bağımsız çözüm, yeniden başlatma, offline, kaynaklı test ve hedefli dönüş uçtan uca test edilir. Görsel/işitsel premium G6 ve gerçek SM-X810 testi zorunlu. Bu GDD oyun kodu değildir.
