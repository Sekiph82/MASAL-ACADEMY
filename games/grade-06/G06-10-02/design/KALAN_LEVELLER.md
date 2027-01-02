# Basketbol Koçu — kalan bölümlerin planı (L22–L180)

Durum: **yazıldı, yapılmadı.** Oyunda 20 oynanabilir bölüm ve 1 aktarım görevi (L21, hentbol) var. Aşağıda 180 hedefine kadar kalan bölümler planlanmıştır. Örnek cevaplar tasarım taslağıdır; yapılmadan önce beden eğitimi öğretmeni ve güncel kural metniyle doğrulanacak.

**Canlı sürüm (`game-v2/`) için not, 2027-01-02:** orada oynanan bölüm sayısı 8'dir; 9–20 `GDD_CANLI.md`'dedir. Bu tablodaki satırlar canlı sürümde de geçerli konu listesidir, ama "seç" diyen her satır sahadaki eylemle oynanır: pas türü = pas düğmesi, yer/duruş = yön çubuğuyla gidip durmak, kural = oyunda yapınca düdük. Seçenek kartı açılmaz. Satır yapılırken bu eyleme göre yeniden yazılır.

Her satır: kazanım kodu (14 risk, 15 hareket kavramı, 16 beceri basamağı, 17 taktik) · çocuğun eylemi · örnek görev → doğru cevap · yanlışın nedeni ve hata kodu · tekrarda ne değişir · yeni görsel/ses.
MEB soru yeri: her beşinci bölümden sonra bir "devre arası panosu". Kaynağı ve kullanım hakkı doğrulanmadan boş kalır; özgün soru MEB diye etiketlenmez.
Kural içeren satırlar yapılmadan önce FIBA 2026 metninde yeniden okunacak.

## A. Hücum

| No | Ad · kod | Eylem, örnek → doğru | Yanlış nedeni · kod | Tekrar | Yeni görsel/ses |
|---|---|---|---|---|---|
| 22 | Sektirme pası mı göğüs pası mı · 16 | Savunmacının kolları yukarıda; pas türünü seç → sektirme | Üstten giden pas kola çarpar · E_PASS_TYPE | kol yüksekliği, mesafe | kol pozu, sekme sesi |
| 23 | Baş üstü uzun pas · 16 | Ribaund sonrası kısa savunmacı üstünden → baş üstü | Sektirme uzakta kesilir · E_PASS_TYPE2 | alıcı uzaklığı | pas yayı |
| 24 | Pası koşunun önüne ver · 16 | Koşan arkadaş için üç nokta → koşu yönünde ilerisi | Arkasına giden pas kaybolur · E_LEAD_PASS | hız ve yön | koşu izi |
| 25 | Ver ve kaç · 17 | Pastan sonra nereye → savunmacının arkasından potaya | Yerinde durunca savunma rahatlar · E_GIVE_GO | savunmacı yanı | ok izi |
| 26 | Arka kapı koşusu · 17 | Savunmacı pas yolunu kapattı → arkasından potaya | Topa doğru gelmek kapana girer · E_BACKDOOR | kanat | — |
| 27 | Topa gel, pası al · 15 | Savunmacı arkadan bastırıyor → topa bir adım gel | Beklersen araya girer · E_MEET_PASS | baskı yönü | — |
| 28 | Sahayı aç · 15 | Üç arkadaş aynı yerde; ikisini yerleştir → köşe ve kanat | Kalabalık tek savunmacıya yarar · E_SPACING | dolu bölge | alan boyaması |
| 29 | Boşalan yeri doldur · 15 | Arkadaş kat edince kim nereye → tepeye kayan | Aynı yere iki kişi · E_FILL | kat eden | — |
| 30 | Şut sahtesi sonra sür · 16 | Savunmacı zıplarsa → yanından sür | Havadaki rakibe şut bloklanır · E_FAKE | rakip tepkisi | zıplama |
| 31 | Sahte pas · 16 | Önce bakılan yöne sahte, sonra öbür yana | Baktığın yere pas okunur · E_LOOK_AWAY | yan | baş dönüşü |
| 32 | Perdeyi kullan · 16 | Perdeye omuz omuza mı uzaktan mı → yakın | Uzak geçince savunmacı araya girer · E_SCREEN_USE | perde yeri | — |
| 33 | İkili oyunda devril · 17 | Perdeden sonra perdeci → potaya döner | Yerinde kalırsa pas seçeneği yok · E_ROLL | yan | — |
| 34 | İki kişi topa gelirse · 17 | Tuzakta pas nereye → boş kalan | Sürmeye zorlamak topu kaybettirir · E_TRAP_OUT | tuzak yeri | — |
| 35 | Kenardan oyun başlat · 16 | 5 saniye kuralı: boş alıcıyı seç | Geç ya da kapalı pas · E_INBOUND | kenar | hakem sayacı (süre baskısı yok) |
| 36 | Geri sahaya dönme · 16 | Ön sahadan pas: kime → ön sahadaki | Geri sahaya pas ihlal · E_BACKCOURT | top yeri | orta çizgi vurgusu |

## B. Savunma

| No | Ad · kod | Eylem, örnek → doğru | Yanlış nedeni · kod | Tekrar | Yeni görsel/ses |
|---|---|---|---|---|---|
| 37 | Toplu rakipte duruş · 16 | Üç duruştan seç → dizler bükük, denge | Dik duruş geç kalır · E_STANCE | — | duruş pozları |
| 38 | Topsuz rakipte yer · 15 | Adamı ve topu birlikte gör → üçgen noktası | Yalnız topa bakınca adam kaçar · E_DEF_TRIANGLE | top yanı | görüş çizgisi |
| 39 | Yardıma gel ve dön · 17 | Arkadaş geçildi: yardım yeri, sonra dönüş | Geç yardım boş turnike · E_HELP_DEF | sürüş yanı | — |
| 40 | Pas yolunu kes · 15 | Hangi adıma girersen pas geçmez | Arkada kalmak pası serbest bırakır · E_DENY | pas yönü | — |
| 41 | Geri koşu · 17 | Top kaybı: ilk kim nereye → pota altına | Topa koşmak arkayı boşaltır · E_TRANSITION | kayıp yeri | — |
| 42 | Elini değil ayağını kullan · 16 | Rakip geçiyor: it, tut ya da kay → kay | El teması faul · E_HAND_CHECK | yön | düdük |
| 43 | Dik dur, zıplama · 16 | Şut sahtesi: kollar yukarıda yerinde kal | Üstüne inmek faul · E_VERTICAL | sahte sayısı | — |
| 44 | Alan savunmasında kay · 17 | Top yer değiştirince iki savunmacı nereye | Eski yerde kalan boşluk bırakır · E_ZONE_SHIFT | pas yönü | bölge boyaması |

## C. Kural ve hakemlik

| No | Ad · kod | Eylem, örnek → doğru | Yanlış nedeni · kod | Tekrar | Yeni görsel/ses |
|---|---|---|---|---|---|
| 45 | Saha dışı mı · 16 | Ayak çizgideyken top → dışarıda | Çizgi dışarı sayılır · E_OUT | çizgi/ayak | yakın çekim |
| 46 | Çift sürme · 16 | İki elle sürme sahnesi → ihlal | E_DOUBLE | sahne | düdük |
| 47 | Üç saniye · 16 | Boyalı alanda bekleyen: çık mı kal mı | E_THREE_SEC | alan | görünür sayaç, baskısız |
| 48 | Perde temiz mi · 14 | Yürüyen perde → faul | Hareketli perde kural dışı · E_MOVING_SCREEN | iki sahne | — |
| 49 | Serbest atış · 16 | Kaç atış, kim nerede durur | E_FREE_THROW | faul yeri | atış çizgisi dizilişi |
| 50 | Hakem işaretleri · 16 | İşareti karara bağla (yürüme, faul, üçlük) | E_SIGNAL | sıra | hakem pozları |

## D. Sağlık, güvenlik, takım

| No | Ad · kod | Eylem, örnek → doğru | Yanlış nedeni · kod | Tekrar | Yeni görsel/ses |
|---|---|---|---|---|---|
| 51 | Ayakkabı ve takı · 14 | Sakıncalı olanı bul → saat, açık bağcık | E_GEAR | eşya | yakın çekim |
| 52 | Su molası · 14 | Ne zaman ne kadar → aralıklı küçük yudum | E_WATER | hava | termometre |
| 53 | Burkulma olunca · 14 | İlk adım → oyunu durdur, yetişkine haber ver (tedavi öğretilmez) | E_INJURY | durum | — |
| 54 | Boş yeri olmayan arkadaş · 14 | Herkese oynama: pası kime ver | Hep aynı kişiye pas takımı küstürür · E_SHARE | kayıtsız kalan | pas sayacı |
| 55 | Maç sonu · 14 | Kazanınca/kaybedince rakibe ne yapılır | E_HANDSHAKE | sonuç | tokalaşma |

## E. Transfer (bağımsız, yeni bağlam)

| No | Ad · kod | Eylem, örnek → doğru | Yanlış nedeni · kod | Tekrar | Yeni görsel/ses |
|---|---|---|---|---|---|
| 56 | Hentbolda boş adam · 15/17 | Pas yolu fikrini hentbol sahasında kullan | E_TR_PASS | diziliş | hentbol kalesi |
| 57 | Futsalda ver-kaç · 17 | Ver-kaçı futsalda uygula | E_TR_GIVE | yan | küçük kale |
| 58 | Korfbolda alan açma · 15 | İki oyuncuyu aç | E_TR_SPACE | direk yeri | korfbol direği |
| 59 | Sen çiz · 17 | Verilen soruna üç adımlı planı kendin kur, sahada oynat | adım sırası/yol kapalı · E_PLAN | diziliş | plan şeridi |
| 60 | Planı anlat · 17 | Kurduğun planın nedenini sahada kanıt göstererek seç | kanıtsız neden · E_PLAN_WHY | diziliş | — |
| 61 | Final turnuvası · 14–17 | İpuçsuz karışık altı durum | ilgili bölümün kodu | tümü | kupa |

Puanlama ölçütü her bölümde aynıdır: her karar konumlardan hesaplanır, tek doğru yoksa bütün doğrular kabul edilir; hata kodu ilgili öğretim bölümüne geri yollar.

## F. Pas ustalığı

| No | Ad · kod | Eylem, örnek → doğru | Yanlış nedeni · kod | Tekrar | Yeni görsel/ses |
|---|---|---|---|---|---|
| 62 | Tek el pası · 16 | Savunmacı sağında: pas elini seç → Sol el | Yakın el topu kaptırır · E_PASS_HAND | savunmacı yanı | pas pozu |
| 63 | Pas hedefi · 16 | Arkadaş el gösteriyor: topu nereye atarsın → Gösterilen ele | Gövdeye pas sahayı kapatır · E_TARGET_HAND | el yeri | el gösterme |
| 64 | Koşana pas şiddeti · 16 | Yakın ve uzak arkadaş: hangi pas sert → Uzağa sert | Yavaş uzun pas kesilir · E_PASS_SPEED | mesafe | pas izi |
| 65 | Pas sahtesi ve sektirme · 16 | Kollar sahteyle kalkınca nereden → Alttan | Kalkan kolun üstü kapalı · E_FAKE_PASS | kol tepkisi | sahte pozu |
| 66 | Atlamalı pas · 16 | Ortadaki iki kişi kalabalık: karşı kanada nasıl → Baş üstü atlamalı | Ara pas kesilir · E_SKIP | kalabalık yeri | yüksek yay |
| 67 | Tuzaktan çıkış pası · 16 | İki rakip kapandı: ilk boş kim → Tepedeki arkadaş | Köşe de kapalı · E_ESCAPE | tuzak köşesi | iki kişilik kapanış |
| 68 | Kenar oyununda ikinci seçenek · 16 | İlk alıcı kapalı: sıradaki kim → Perdeden çıkan | Zorlamak top kaybı · E_SECOND | alıcılar | kenar çizgisi |
| 69 | Pasla üçgen · 16 | Üç oyuncuyu üçgene diz → Aralar açık üçgen | Düz sırada tek rakip ikisini keser · E_TRIANGLE | sıra yeri | yer izleri |
| 70 | Alçak posta pas · 16 | Pivot arkasında rakip var: hangi yana → Rakibin uzağına | Rakip tarafı kesilir · E_POST_ENTRY | rakip yanı | sırtı dönük poz |
| 71 | Pas mı sürme mi · 16 | Önün boş, arkadaş kapalı: ne yaparsın → İleri sür | Kapalı arkadaşa pas verilmez · E_PASS_OR_GO | boşluk yeri | yok |

## G. Top sürme

| No | Ad · kod | Eylem, örnek → doğru | Yanlış nedeni · kod | Tekrar | Yeni görsel/ses |
|---|---|---|---|---|---|
| 72 | Alçak sürme · 16 | Rakip yakın: top yüksek mi alçak mı → Diz altı | Yüksek top çalınır · E_LOW | rakip mesafesi | alçak poz |
| 73 | Hızlı sürme · 16 | Önün tamamen boş: nasıl sürersin → İleri ve yüksek hızlı | Alçak sürme yavaşlatır · E_SPEED | boşluk boyu | koşu pozu |
| 74 | El değiştirme · 16 | Rakip önüne geçti: topu nereye alırsın → Öbür ele | Aynı elde kalırsa kapanır · E_SWITCH | geçiş yönü | çapraz sektirme |
| 75 | Dur kalk · 16 | Rakip seninle koşuyor: nerede yavaşla → Çizgi önünde dur sonra hızlan | Sabit hız takip edilir · E_HESITATE | yer | fren sesi |
| 76 | Geri çekilerek alan aç · 16 | İki rakip önde: hangi yön → Bir adım geri | İleri gitmek sıkıştırır · E_RETREAT | rakip dizilişi | geri adım |
| 77 | Kenara sıkışma · 16 | Çizgiye yaklaşırken nereye → Ortaya dön | Çizgi ikinci savunmacıdır · E_SIDELINE | kenar | çizgi vurgusu |
| 78 | Başı kaldır · 16 | Sürerken boş arkadaşı bul → Kolunu kaldıran | Topa bakan göremez · E_HEADS_UP | işaret veren | baş dönüşü |
| 79 | Koni yolu · 16 | Konilerin arasından en güvenli yolu çiz → Geniş aralık | Dar aralık topu çarptırır · E_PATH | koni yeri | koni modeli |
| 80 | Turnikeye giriş yolu · 16 | Pota önünde rakip: hangi yandan → Boş yan | Dolu yan blok yer · E_DRIVE_SIDE | rakip yanı | yok |
| 81 | Sürmeyi ne zaman bitirirsin · 16 | Boş arkadaş göründü: durma yeri → Pas yolunun açık olduğu an | Geç durmak kapana sokar · E_PICKUP | arkadaş yeri | tutma pozu |

## H. Şut ve bitiriş

| No | Ad · kod | Eylem, örnek → doğru | Yanlış nedeni · kod | Tekrar | Yeni görsel/ses |
|---|---|---|---|---|---|
| 82 | Yakın mı uzak mı · 16 | İki boş yer: hangisi yüksek isabet → Yakın yer | Uzak atış daha zor · E_RANGE | yerler | şut yayı |
| 83 | Ayak duruşu · 16 | Şuta hazır duruşu seç → Ayaklar omuz genişliğinde | Kapalı ayak denge bozar · E_BASE | ayak genişliği | ayak izleri |
| 84 | Dirsek yönü · 16 | Dirsek potaya mı dışa mı → Potaya | Dışa açılan dirsek topu saptırır · E_ELBOW | kamera yanı | yakın çekim |
| 85 | Bilek takibi · 16 | Atıştan sonra el nasıl kalır → Bilek aşağı | Geri çekmek kavisi bozar · E_FOLLOW | el pozu | el çekimi |
| 86 | Sol turnike adımı · 16 | Soldan girerken ilk adım hangi ayak → Sağ sonra sol | Ters adım dengesiz · E_LAYUP_STEP | giriş yanı | adım izleri |
| 87 | Sıçrayıp durma şutu · 16 | Pas gelince durma biçimi → İki ayakla dur | Yürüyerek atış ihlal · E_STOP_SHOT | pas yönü | durma sesi |
| 88 | Panoya mı doğrudan mı · 16 | Açıya göre seç → 45 derecede pano | Dipten pano tutmaz · E_BANK | açı | pano vurgusu |
| 89 | Ribaundu takip et · 16 | Şuttan sonra nereye → Seken tarafa | Yerinde bakmak topu kaçırır · E_CRASH | sekme yönü | çember sesi |
| 90 | Boş arkadaşa bırak · 16 | Kendin kapalı, o boş: kim atar → Arkadaş | Zor şut takım kaybı · E_EXTRA_PASS | boş kişi | yok |
| 91 | Serbest atış rutini · 16 | Adımları sıraya diz → Dur, sektir, nefes, at | Acele atış düzensiz · E_ROUTINE | kart sırası | nefes sesi |

## I. Topsuz hareket

| No | Ad · kod | Eylem, örnek → doğru | Yanlış nedeni · kod | Tekrar | Yeni görsel/ses |
|---|---|---|---|---|---|
| 92 | V koşusu · 15 | Savunmacıdan kurtulmak için yolu sürükle → Potaya yaklaş sonra dışarı | Düz koşu takip edilir · E_VCUT | başlangıç yeri | koşu izi |
| 93 | L koşusu · 15 | Boyalı alandan kanada yol → Yukarı sonra keskin dışarı | Yuvarlak dönüş rakibe zaman verir · E_LCUT | taraf | koşu izi |
| 94 | Perde arası çıkış · 15 | Hangi perdeden çıkarsın → Rakibin takılacağı | Yanlış yan rakibi götürür · E_OFF_SCREEN | perde yeri | yok |
| 95 | Köşeyi tut · 15 | Arkadaş sürüyor: köşede mi gel → Köşede kal | Gelmek rakibini de getirir · E_STAY_WIDE | sürüş yanı | yok |
| 96 | Sürüşe göre kay · 15 | Arkadaş sağdan sürüyor: nereye → Görülecek boşluğa | Arkasında kalmak pas vermez · E_DRIFT | sürüş yanı | yok |
| 97 | Hücum dizilişi 5 dışarı · 15 | Beş oyuncuyu çizgiye yerleştir → Eşit aralık | Kalabalık yan boşluk bırakmaz · E_FIVE_OUT | boş yerler | yer izleri |
| 98 | Zamanında kat · 15 | Pasör sana bakınca kat et → Baktığı an | Erken kat görülmez · E_CUT_TIMING | bakış anı | baş dönüşü |
| 99 | Boşalan köşe · 15 | Arkadaş kat edince doldur → Yakındaki doldurur | Uzaktan gelen geç kalır · E_ROTATE | kat eden | yok |
| 100 | İkinci dalga · 15 | Hızlı hücumda dördüncü oyuncu nereye → Arkadan tepeye | Aynı koridora girmek tıkar · E_TRAILER | koridorlar | koridor boyası |
| 101 | Pas sonrası yer aç · 15 | Pastan sonra sürene yer ver → Uzaklaş | Yaklaşmak iki rakip getirir · E_CLEAR | taraf | yok |

## J. Takım hücumu

| No | Ad · kod | Eylem, örnek → doğru | Yanlış nedeni · kod | Tekrar | Yeni görsel/ses |
|---|---|---|---|---|---|
| 102 | Üçlü değişim · 17 | Sırayla kim nereye: sürükle → Pas, takip, doldur | Sıra bozulunca yer çakışır · E_WEAVE | pas yönü | hareket okları |
| 103 | İkili oyunda reddet · 17 | Savunmacı perdeyi bekliyor: ne yaparsın → Ters yana git | Beklenen yol kapalı · E_REJECT | rakip yeri | yok |
| 104 | Perde sonrası açıl · 17 | Perdeci dışarı mı potaya mı → Rakibe göre | İç kalabalıksa dışarı · E_POP | iç durum | yok |
| 105 | Alan hücumunda fazla adam · 17 | Bir yana üç, rakip iki: pası dolaştır → Sırayla boşa | Aynı yanda beklemek yetmez · E_OVERLOAD | yan | yok |
| 106 | Yön değiştirip sür · 17 | Alan kaydı: boş yandan gir → Kayılan yanın tersi | Kayılan yan kalabalık · E_ATTACK_WEAK | pas sayısı | bölge boyaması |
| 107 | Hızlı hücum mu kurulu hücum mu · 17 | Rakip döndü mü bak, karar ver → Döndüyse kur | Kalabalığa koşmak top kaybı · E_PACE | dönen sayısı | yok |
| 108 | Dip çizgi oyunu · 17 | Dipten başlarken yerleri kur → Perdeyle boşa | Sabit durmak kapalı kalır · E_BASELINE_PLAY | köşe | dip çizgisi |
| 109 | Son pası kim alır · 17 | Boş ve potaya yakın olanı bul → O oyuncu | Uzak boş ikinci seçenek · E_BEST_LOOK | boşlar | yok |
| 110 | Koçun planını uygula · 17 | Tahtadaki üç adımı sahada yap → Sırasıyla | Sıra bozulursa boşluk açılmaz · E_SEQUENCE | adım sırası | tahta |
| 111 | Planı değiştir · 17 | İlk yol kapalı: ikinci planı seç ve yap → Açık yol | Israr top kaybettirir · E_ADAPT | kapanan yol | yok |

## K. Takım savunması

| No | Ad · kod | Eylem, örnek → doğru | Yanlış nedeni · kod | Tekrar | Yeni görsel/ses |
|---|---|---|---|---|---|
| 112 | Adam paylaşımı · 17 | Herkese bir rakip sürükle → En yakın | Aynı rakibe iki kişi · E_MATCHUP | diziliş | yok |
| 113 | Adam değiştirme · 17 | Perde geldi: kim kimi alır → Değiş | İkisi de aynı kişide kalır · E_SWITCH_DEF | perde yeri | yok |
| 114 | Perdeden geçiş · 17 | Üstünden mi altından mı → Atıcıysa üstünden | Altından geçmek boş şut verir · E_OVER_UNDER | rakip türü | yok |
| 115 | Alan 2-3 dizilişi · 17 | Beş savunmacıyı yerleştir → İki önde üç geride | Boş bölge kalır · E_ZONE_SHAPE | boş yer | bölge boyaması |
| 116 | Köşeye kayma · 17 | Top köşeye gidince kim çıkar → Dip savunmacı | Üstteki yetişemez · E_CORNER | köşe | yok |
| 117 | Yardımın yardımı · 17 | Yardıma giden bıraktığı adamı kim alır → En yakın arka | Boş turnike olur · E_SECOND_HELP | sürüş yanı | yok |
| 118 | Geri dönüşte durdur · 17 | İlk dönen topa mı potaya mı → Önce pota | Topa çıkmak arkayı açar · E_PROTECT | hücum sayısı | yok |
| 119 | 2'ye 1 savunma · 17 | Tek savunmacı nerede durur → İkisinin ortasında geride | Topa atlamak boş adam bırakır · E_TWO_ONE | hücum yeri | yok |
| 120 | Pas yolunda el · 17 | Kol hangi yanda → Pas tarafında | Öbür kol boşuna · E_HAND_LANE | pas yanı | kol pozu |
| 121 | Konuşan savunma · 17 | Perdeyi arkadaşa ne zaman söylersin → Gelmeden önce | Geç uyarı çarpışma · E_TALK_DEF | perde yolu | konuşma balonu |

## L. Kurallar

| No | Ad · kod | Eylem, örnek → doğru | Yanlış nedeni · kod | Tekrar | Yeni görsel/ses |
|---|---|---|---|---|---|
| 122 | 5 saniye yakın savunma · 16 | Sayaç görünürken ne yaparsın → Sür, pas ya da şut | Beklemek ihlal · E_FIVE | konum | baskısız sayaç |
| 123 | 8 saniyede ön sahaya · 16 | Topu ne zaman orta çizgiden geçir → Sayaç dolmadan | Geride oyalanmak ihlal · E_EIGHT | başlangıç | orta çizgi |
| 124 | 24 saniye · 16 | Az süre kaldı: hangi seçenek → Çembere değecek şut | Fazla pas süreyi bitirir · E_SHOTCLOCK | kalan | atış sayacı |
| 125 | Ayakla vurma · 16 | Top ayağa bilerek gitti: karar → İhlal | Kazara değme ihlal değildir · E_KICK | sahne | düdük |
| 126 | Hava atışı ve ok · 16 | Tutulan topta kim alır → Ok yönü | Sıra okla izlenir · E_ARROW | ok yönü | masa oku |
| 127 | Pota üstünde top · 16 | İnişteki topa dokunma → Dokunma | Sayı kesme ihlali · E_GOALTEND | top yolu | yakın çekim |
| 128 | Kişisel faul sınırı · 16 | Beşinci faulde ne olur → Oyundan çıkar | Oynamaya devam edemez · E_FIVE_FOULS | faul sayısı | faul tabelası |
| 129 | Takım faulü · 16 | Dörtten sonra faulde ne olur → Serbest atış | Kenar atışı verilmez · E_TEAM_FOUL | tabela | tabela |
| 130 | Şut anında faul · 16 | Sayı girdi ve faul: sonuç → Sayı ve bir atış | Atış unutulmaz · E_AND_ONE | atış yeri | düdük |
| 131 | Geri saha ihlalini gör · 16 | Sahne: ihlal mi → Top ve ayaklar geride mi | Yalnız ayağa bakmak yanıltır · E_BACK_CALL | ayak/top | yakın çekim |

## M. Sağlık ve güvenlik

| No | Ad · kod | Eylem, örnek → doğru | Yanlış nedeni · kod | Tekrar | Yeni görsel/ses |
|---|---|---|---|---|---|
| 132 | Zemin kontrolü · 14 | Kaygan, kırık ya da tozlu yeri bul → Tozlu leke | Toz da kaydırır · E_DUST | leke yeri | toz dokusu |
| 133 | Pota altı eşya · 14 | Pota dibinde sandalye: ne yap → Kaldır ve haber ver | Turnikede çarpılır · E_UNDER_HOOP | eşya | sandalye |
| 134 | Gözlük ve saç · 14 | Oyuna hazır olmayan kim → Açık uzun saç, bağsız gözlük | Görüşü kapatır · E_HAIR | kişi | toka, bant |
| 135 | Uygun ayakkabı · 14 | Salon için doğru tabanı seç → Kaymaz düz taban | Kramp ve terlik kayar · E_SHOE | üç ayakkabı | ayakkabı modelleri |
| 136 | Çarpışma uyarısı · 14 | İki arkadaş aynı topa koşuyor: ne dersin → Benim! diye seslen | Sessiz koşu çarpıştırır · E_CALL_BALL | top yeri | ses |
| 137 | Güvenli düşüş yeri · 14 | Kaymada eller nerede → Öne ve yumuşak | Bileğe yüklenmek incitir · E_FALL | poz | poz |
| 138 | Yorgunluk belirtisi · 14 | Kimin dinlenmesi gerek → Baş dönmesi diyen | Saklamak tehlikeli · E_SIGN | belirti | yüz ifadeleri |
| 139 | Sıcak havada · 14 | Ara ver ve su iç: ne zaman → Susamayı beklemeden | Geç kalmak halsiz bırakır · E_HEAT | hava | güneş |
| 140 | Burun kanaması olunca · 14 | İlk iş → Oyunu durdur, yetişkine haber | Devam etmek kuralsız ve riskli · E_BLOOD | olay | yok |
| 141 | Malzeme toplama · 14 | Maç sonu topu kim nereye → Sepete | Yerdeki top tökezletir · E_TIDY | top sayısı | top sepeti |

## N. Adil oyun ve iletişim

| No | Ad · kod | Eylem, örnek → doğru | Yanlış nedeni · kod | Tekrar | Yeni görsel/ses |
|---|---|---|---|---|---|
| 142 | Kendi ihlalini söyle · 14 | Top senden çıktı: ne dersin → Benden çıktı | Susmak güveni bozar · E_HONEST | çizgi sahnesi | yok |
| 143 | Rakibi kaldır · 14 | Düşen rakibe ne yap → Elini uzat | Yanından geçip gitmek saygısızlık · E_RESPECT | kişi | yardım pozu |
| 144 | Hakeme soru · 14 | Karar anlaşılmadı: kim nasıl sorar → Kaptan sakin | Hep birden bağırmak teknik faul · E_ASK_REF | durum | yok |
| 145 | Hata yapan arkadaş · 14 | Duruşuna göre söz seç ve ona götür → Cesaret veren | Suçlamak küstürür · E_ENCOURAGE | poz | yok |
| 146 | Herkes oynasın · 14 | Değişiklikte kim girer → Az oynayan | Hep aynı kişi haksız · E_FAIR_TIME | süre tablosu | tablo |
| 147 | Kazanınca · 14 | Maç sonu ilk ne → Rakiple tokalaş | Rakibin önünde abartı kırar · E_WIN | skor | tokalaşma |
| 148 | Kaybedince · 14 | Takıma ne dersin → Neyi denedik, neyi deneyelim | Suçlu aramak öğretmez · E_LOSE | skor | yok |
| 149 | Seyirci sözü · 14 | Kırıcı tezahürata ne yap → Takımını destekle, yetişkine söyle | Karşılık vermek büyütür · E_CROWD_WORDS | tribün | pankart |
| 150 | Kaptan görevi · 14 | Görevleri kişilere ver → Her göreve uygun kişi | Her şeyi bir kişi yapamaz · E_ROLES | görevler | kol bandı |
| 151 | Anlaşmazlık · 14 | İki arkadaş tartışıyor: sırayı kur → Dinle, anlaş, oyna | Taraf tutmak büyütür · E_CONFLICT | durum | yok |

## O. Gözlem ve planlama

| No | Ad · kod | Eylem, örnek → doğru | Yanlış nedeni · kod | Tekrar | Yeni görsel/ses |
|---|---|---|---|---|---|
| 152 | Rakibin güçlü eli · 17 | Üç hücum izle, hangi el → Sağ | Tek gözlem yetmez · E_SCOUT_HAND | el | tekrar kamerası |
| 153 | Boş kalan bölge · 17 | Atış haritasında boş yeri bul → Sol köşe | Dolu yer yanıltır · E_HEATMAP | harita | yer izleri |
| 154 | Kaybın nedeni · 17 | Üç top kaybını izle, ortak neden → Geç pas | Tek olaya bakmak yanıltır · E_PATTERN | neden | tekrar |
| 155 | Eşleşme seç · 17 | Hızlı rakibi kim tutar → Hızlı arkadaş | Yavaş eşleşme geçilir · E_PICK_MATCH | oyuncu özellikleri | özellik kartı |
| 156 | Mola planı · 17 | Skor ve süreye göre plan seç ve diz → Duruma uyan | Aynı planı her durumda kullanmak · E_TIMEOUT_PLAN | skor | taktik tahtası |
| 157 | Devre arası düzeltmesi · 17 | Bir şeyi değiştir ve dene → Sorunu çözen | Her şeyi birden değiştirmek karıştırır · E_HALF_FIX | sorun | yok |
| 158 | Antrenman seç · 17 | Eksiğe uygun çalışmayı seç → Pas eksikse pas | Sevdiğini seçmek eksiği kapatmaz · E_DRILL | eksik | istasyonlar |
| 159 | İstasyon düzeni · 17 | Üç istasyonu sahaya güvenli kur → Aralıklı | İç içe istasyon çarpıştırır · E_STATIONS | istasyon sayısı | huni |
| 160 | Hedef koy · 17 | Ölçülebilir hedefi seç → 10 pasta 8 isabet | Daha iyi ol ölçülemez · E_GOAL | hedefler | yok |
| 161 | Kendini değerlendir · 17 | Tekrarı izle, bir güçlü bir gelişecek yan → Sahneyle uyuşan | Sahneye dayanmayan söz · E_SELF | sahne | tekrar |

## P. Aktarım: başka oyunlar

| No | Ad · kod | Eylem, örnek → doğru | Yanlış nedeni · kod | Tekrar | Yeni görsel/ses |
|---|---|---|---|---|---|
| 162 | Hentbolda perde · 15 | Perde fikrini hentbolda kur → Rakiple arkadaş arasına | Yürüyen perde kural dışı · E_T_SCREEN | diziliş | hentbol topu |
| 163 | Futsalda üçgen · 15 | Pas üçgenini kur → Açık üçgen | Düz sıra kesilir · E_T_TRIANGLE | diziliş | futsal topu |
| 164 | Netbolda durarak pas · 15 | Topla koşulmaz: arkadaşı boşa gönder → Boşa çıkan | Topla koşmak kural dışı · E_T_NET | yerler | netbol direği |
| 165 | Uçan diskte yön · 15 | Diski koşunun önüne at → İleri | Arkaya giden kaybolur · E_T_DISC | koşu yönü | disk |
| 166 | Voleybolda boşluk · 15 | Topu boş bölgeye gönder → Boş bölge | Rakibe atmak geri gelir · E_T_SPACE | rakip dizilişi | file |
| 167 | Yakar topta konum · 15 | Güvenli yeri seç → Atandan uzak ve hareketli | Köşede sıkışılır · E_T_DODGE | atan yeri | yumuşak top |
| 168 | Bayrak kapmacada iki kişi · 15 | Bir bekçiye iki koşucu → Ayrı yollar | Aynı yol tek bekçiye yeter · E_T_SPLIT | bekçi yeri | bayrak |
| 169 | Hokeyde pas yolu · 15 | Sopayla pas yolunu aç → Boş çizgi | Rakip sopası keser · E_T_LANE | diziliş | hokey sopası |

## S. Karışık maç durumları

| No | Ad · kod | Eylem, örnek → doğru | Yanlış nedeni · kod | Tekrar | Yeni görsel/ses |
|---|---|---|---|---|---|
| 170 | Üç sayı gerideyken savunma · 17 | Rakip top tutuyor: kimi sıkıştırırsın → Topu süreni | Beklemek süreyi yer · E_LATE_GAME | skor | skor tabelası |
| 171 | Öndeyken topu koru · 17 | Boş turnike yoksa ne yaparsın → Pas dolaştır | Zor şut rakibe top verir · E_PROTECT_LEAD | skor | yok |
| 172 | Faul sınırındaki arkadaş · 17 | Dört faullü kime savunma vereceksin → Az hareketli rakip | Hızlı rakip beşinci fauldür · E_FOUL_TROUBLE | faul sayısı | faul tabelası |
| 173 | Kısa oyuncu avantajı · 17 | Uzun rakip altta: topu nasıl geçirirsin → Sektirme | Havadan pas kesilir · E_SIZE | boy farkı | yok |
| 174 | Uzun arkadaş avantajı · 17 | Kısa savunmacıya karşı kime nerede pas → Pota dibindeki uzuna yüksek | Dışarıda boy avantajı yok · E_MISMATCH | eşleşme | yok |
| 175 | İki yedekle değişim · 17 | İki yorgunu ve iki yerine gireni eşle → Aynı göreve aynı görev | Yanlış eşleme boşluk bırakır · E_TWO_SUB | yorgunlar | yedek pozları |
| 176 | Turnuva fikstürü ve dinlenme · 17 | Maç arası ne yaparsın → Hafif hareket ve su | Hareketsiz beklemek soğutur · E_BETWEEN | süre | kenar sahnesi |
| 177 | Yeni gelen takım arkadaşı · 17 | Kuralı ona sahada göster → Doğru hareketi yapmak | Yalnız sözle anlatmak yetmez · E_TEACH_PEER | kural | yeni oyuncu |
| 178 | Karışık takım oyunu · 17 | Herkesin topa değdiği hücumu kur → Üç pas sonra atış | Tek kişi oyunu kural dışı · E_ALL_TOUCH | diziliş | pas sayacı |
| 179 | Sesle yol gösterme · 17 | Seslenerek yönlendir: arkadaşa yön ver → Boş yanı söyle | Yanlış yön çarpıştırır · E_GUIDE | boş yan | yön okları |
| 180 | Maçın hikâyesi · 17 | Kendi maçından üç kararı sahada yeniden oyna ve nedenini göster → Kanıtla uyan neden | Ezber neden · E_REPLAY_WHY | seçilen anlar | tekrar kamerası |
