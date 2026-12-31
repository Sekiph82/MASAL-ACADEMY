# design/KALAN_LEVELLER.md üretir: her satır ayrı görev. Satır: görev | ölçüt | KOD: neden
G = []
def grup(baslik, eylem, tekrar, gorsel, meb, rows, kapsam='GS.6.4.1'):
    G.append((baslik, eylem, tekrar, gorsel, meb, kapsam, [r.split('|') for r in rows.strip().split('\n')]))

grup('Yeni asılı nesneler', 'Havadaki parçayı tek ya da iki eksende çevirip nesneyi çıkarır.', 'Başlangıç duruşu ve parça kesimi değişir.', 'Yeni siluet ve model; canlanma sesi.', 'yok', """
Tel bobinlerden sürahi gölgesi (iki eksen).|Örtüşme eşiği, bırak-bekle.|E_BICIM: ağız ve kulp ayrı yöne bakıyor.
Ahşap takozlardan sepet gölgesi.|Sap yayı kapanır.|E_BICIM: sap kopuk görünüyor.
Porselen kırıklarından kase gölgesi.|Ağız çizgisi düz.|E_EKSEN: kase yana yatık.
Bakır borulardan gaz lambası gölgesi.|Cam fanus ve taban hizalı.|E_EKSEN: fanus eğik.
Kaşık ve çatallardan üzüm salkımı.|Daireler salkım biçimine toplanır.|E_BICIM: salkım dağınık.
Anahtarlardan saat gölgesi.|İki zil tepede simetrik.|E_EKSEN: ziller eşit yükseklikte değil.
Makaralardan kitap yığını.|Üç kitap üst üste düz.|E_EKSEN: yığın devrik.
Kıvrık tellerden kuru dal vazosu.|Vazo boynu dik.|E_BICIM: boyun kırık.
Dişlilerden kabak gölgesi.|Dilim çizgileri ortada buluşur.|E_BICIM: sap yanda kaldı.
Cam bilyelerden balık tabağı.|Tabak elips, balık içinde.|E_BICIM: tabak kapanmadı.""")
grup('Temel biçim dedektifi', 'Gölgedeki nesneyi oluşturan temel biçimi seçer ve parçaları o biçime göre takar.', 'Nesne ve çeldirici biçim değişir.', 'Küre, silindir, koni, küp modelleri; tık sesi.', 'bölüm sonu 1 yer', """
Elma için küre mi silindir mi: parçayı takıp iki duvarda sına.|İki gölge de tutar.|E_BICIM: yandan bakınca daire değil.
Şişe için iki silindiri boy sırasıyla tak.|Dar silindir üstte.|E_BICIM: geniş parça üstte kaldı.
Huni için koni ve silindir birleştir.|Koni ağzı yukarıda.|E_BICIM: koni ters.
Kutu için küpü açılı çevirip kare gölge ver.|Yüz duvara paralel.|E_BICIM: altıgen görünüyor.
Armut için büyük ve küçük küreyi üst üste koy.|Küçük üstte, ortalı.|E_EKSEN: küreler kaçık.
Mumluk için disk, silindir, damla sırala.|Parçalar sıra doğru dizilip gölge kapanır.|E_BICIM: alev gövdenin içinde.
Fincan için yarım küreyi ve halkayı yerleştir.|Kulp gölgede yanda, gövdeye değer.|E_BICIM: kulp önde, gölgede yok.
Kova için kesik koniyi yönlendir.|Geniş ağız üstte.|E_BICIM: dar uç üstte.
Karpuz dilimi için kürenin çeyreğini seç.|Üçgen dilim gölgesi.|E_BICIM: tam daire kaldı.
Aynı duvar gölgesini veren iki farklı cismi bul (küre, silindir ucu).|İkisi de sergilenir, fark ikinci duvarda açıklanır.|E_BICIM: tek yönden karar verildi.""")
grup('İki duvar', 'Tek parçayı, iki lambanın iki duvara düşürdüğü iki gölge birden tutacak biçimde çevirir.', 'Duvar çifti ve parça değişir.', 'İkinci lamba ve köşe duvarı; çift çın sesi.', 'bölüm sonu 1 yer', """
Önde testi, yanda elma veren parça.|İki duvarda da örtüşme eşiği tutar.|E_BICIM: yalnız bir duvar tuttu.
Önde şişe, yanda daire (üstten biçim).|İki duvarda da örtüşme eşiği tutar.|E_BICIM: taban daire değil.
Önde vazo, yanda aynı vazo (dönel biçim).|İki duvarda da örtüşme eşiği tutar.|E_EKSEN: bir duvarda eğik.
Önde koni üçgeni, yanda daire.|İki duvarda da örtüşme eşiği tutar.|E_BICIM: koni yatık.
Önde kare, yanda daire (silindir).|İki duvarda da örtüşme eşiği tutar.|E_BICIM: silindir çapraz.
Önde fincan kulplu, yanda kulpsuz.|Kulp yönü doğru.|E_BICIM: kulp yanlış yanda.
Önde armut, yanda elma.|İki duvarda da örtüşme eşiği tutar.|E_BICIM: sap yönü ters.
İki parça, iki duvar: meyve çifti.|Dört gölge parçası.|E_CAKISMA: gölgeler üst üste.
Bir duvarda hazır gölge, ötekinde tahmin et-kur.|Tahmin sonrası çevirme.|E_BICIM: yanlış tahmin, ikinci duvar gösterir.
İki duvarlı mini natürmort.|İki örtüşme ve eksen.|E_EKSEN: tepe kayık.""", 'GS.6.4.1 (biçim)')
grup('Karışan parçalar', 'Aynı anda iki üç parçanın gölgesini birbirine karıştırmadan ayırıp yerleştirir.', 'Parça sayısı ve yerleşim değişir.', 'Renk kodsuz farklı malzemeler; bırakma sesi.', 'bölüm sonu 1 yer', """
İki gölge üst üste başlar, ayır ve çevir.|İki gölge arasında görünür boşluk kalır.|E_CAKISMA: biri ötekini kapatıyor.
Bilerek örtüştür: elma testinin önünde dursun.|Kısmi örtme, alt çizgi hizalı.|E_CAKISMA: elma tamamen kayboldu.
Üç meyveyi küçükten büyüğe diz.|Gölgeler soldan sağa küçükten büyüğe.|E_ORAN: sıra karışık.
İki parça tek nesne: gövde ve kapak.|Gövde ve kapak gölgesi boşluksuz birleşir.|E_BICIM: kapak boşlukta.
Sap ve yaprak ayrı parça: elmaya tak.|Sap elma gölgesinin tam tepesinde.|E_BICIM: sap yanda.
Kulp ayrı parça: fincana tak.|Kulp gölgesi fincan gövdesine değer.|E_BICIM: boşluk kaldı.
Üç parça bir çaydanlık.|Emzik ve kulp karşılıklı.|E_DENGE: ikisi aynı yanda.
Fazla parça var: kullanılmayanı kenara al.|Yalnız gereken parçalar duvarda gölge verir.|E_SAYI: fazla parça duvarda.
Parçaların biri yalnız burulur, biri yalnız taşınır.|Biri burulup biri taşınınca ikisi tanınır.|E_BICIM: kilitli hareket denenmedi.
Dört parçadan iki ayrı nesne.|İki nesnenin gölgesi ayrı ayrı örtüşür.|E_BICIM: parçalar yanlış eşleşti.""")
grup('Odak avı', 'Üçgen düzende istenen nesneyi odak (tepe) yapar; yükselti, büyüklük ve ışıkla dener.', 'Sipariş edilen nesne değişir.', 'Sipariş kartı, kaide çeşitleri; zil sesi.', 'bölüm sonu 2 yer', """
En küçük nesne (fincan) odak olsun: asılı gölgesini yükselt.|Fincan gölgesinin tepesi ötekilerden yüksek.|E_TEPE: yükselti yetmedi.
Odak solda bekleyen testi: ortaya al, yanları eşle.|Testi ortada, iki yan eşit uzaklıkta.|E_ARALIK: eksen eğik.
İki yüksek nesne var: biri geriye itilip küçültülür.|Yalnız bir gölge tepede kalır.|E_TEPE: iki tepe.
Odak ışıkla: lambayı tepedeki nesneye yönelt.|Işık tepedeki gölgenin ortasına gelir.|E_ISIK: yan nesne daha aydınlık. (zenginleştirme)
Odak renk karşıtlığı: kırmızı gölge resmini maviler arasında tepeye koy.|Kırmızı gölge resmi tepede durur.|E_ODAK: başka nesne tepede.
Sipariş iki koşullu: tepede şişe, sağda armut.|Şişe tepede ve armut sağ yanda.|E_ODAK: sağ nesne yanlış.
Kaide yok: büyüklükle odak kur.|Ortadaki en iri.|E_ORAN: yan daha iri.
Odak arkada, yanlar önde: derinlikle üçgen.|Önden bakışta üçgen.|E_TEPE: öndeki nesne tepeyi geçti.
Ressamın tablosundaki odağı bulup aynı düzeni kur.|Tablo ile aynı tepe.|E_ODAK: tablo odağı okunmadı.
İki farklı odaklı iki resim art arda.|İki ayrı tepe.|E_AYNI: aynı tepe yinelendi.""")
grup('Boşluk, ritim ve ayna', 'L09, L12, L15, L17 ve L18 fikirlerini yeni biçimlerle kurar: aradaki boşluk, tekrar, derinlik, ayna, yarım.', 'Biçim, yön ve aralık değişir.', 'Yeni profil ve yarım parçalar; iki parmak sesi.', 'bölüm sonu 1 yer', """
İki profil arasında fincan biçimli boşluk bırak.|Aradaki ışık fincan çizgisiyle örtüşür.|E_BOSLUK: aralık dar.
İki dal arasında kuş biçimli boşluk.|Boşluk kuş siluetiyle örtüşür.|E_BOSLUK: biri yüksekte.
Büyük-küçük-büyük dönüşümlü ritim (beş gölge).|Boylar sırayla değişir, aralıklar eşit.|E_RITIM: sıra bozuldu.
Aralığı giderek açılan ritim.|Her aralık öncekinden büyük.|E_ARALIK: iki aralık eşit.
Üç sıra derinlik: ön, orta, arka.|Boy ve taban yüksekliği sırayla değişir.|E_DERINLIK: orta öne geçti.
Örtme zinciri: elma fincanın, fincan testinin önünde.|İki kısmi örtme, hiçbiri kaybolmaz.|E_ORTME: biri tamamen kapandı.
Yatay ayna: nesne ve sudaki yansıması.|Alt parça üsttekinin ters görüntüsü.|E_AYNA: yansıma düz.
Sağ yarı hazır, sol yarıyı üç adaydan seç.|Doğru yarı, çizgiler buluşur.|E_YARIM: başka yarı.
Dört parçalı simetrik desen (iki eksen).|Her parça iki eksene göre eşini bulur.|E_AYNA: bir çeyrek ters.
Aynı parçadan iki gölge: biri dik, biri yan okunan iki resim art arda.|İki okuma da tanınır.|E_BICIM: ikinci okuma yok.""")
grup('Oran ölçeri', 'Uzattığı füzen kalemle yükseklik-genişlik ölçer, tuvale aktarır.', 'Model nesne ve tuval boyu değişir.', 'Füzen kalem, ölçü çentiği; kalem sesi.', 'bölüm sonu 2 yer', """
Şişenin boyu eninin kaç katı: çentikle ölç, tuvalde uzat.|Boy en oranı modelden en çok %10 sapar.|E_ORAN: en fazla geniş.
Testinin karnı ile boyu eşit mi: ölç.|Karın ve boy oranı en çok %10 sapar.|E_ORAN: boy kısa.
Elmayı birim al, armudu çiz.|Armut boyu elma biriminin doğru katıdır.|E_ORAN: birim yanlış.
Küçük tuvale aynı oranla aktar.|Tüm oranlar korunur.|E_ORAN: yalnız boy küçüldü.
Büyük tuvale aktar.|Büyük tuvalde de tüm oranlar korunur.|E_ORAN: yalnız en büyüdü.
Kaidenin yüksekliğini nesneyle ölç.|Kaide boyu oranı en çok %10 sapar.|E_ORAN: kaide yüksek.
İki nesne arası boşluğu ölç.|Boşluk nesne enine göre doğru orandadır.|E_ARALIK: boşluk farklı.
Eksenden yanlara uzaklığı ölç.|İki yanın eksene uzaklığı eşit çıkar.|E_ARALIK: biri uzun.
Üçgenin boyu-tabanı oranını tablodan al.|Üçgen boy taban oranı ±%10 içinde.|E_ORAN: üçgen basık.
Yanlış çizilmiş taslaktaki hatayı ölçerek bul ve düzelt.|Hatalı ölçü bulunur.|E_ORAN: doğru ölçü değiştirildi.""")
grup('Taslaktan tuvale', 'Temel biçimlerle taslak kurar, simetri eksenini ve üçgeni çizer.', 'Nesne takımı değişir.', 'Eskiz kâğıdı, biçim damgaları, silgi sesi.', 'bölüm sonu 1 yer', """
Üç daireyle üç elma taslağı.|Üç daire üçgen köşelerine yerleşir.|E_ARALIK: eşit değil.
Silindir damgasıyla şişe taslağı.|Silindir ekseni dik.|E_EKSEN: eğik damga.
Önce ekseni çiz, sonra yerleştir.|Eksen ortada, gölgeler iki yanında simetrik.|E_EKSEN: eksen yanda.
Üçgen çizgisini parmakla üç köşeden geçir.|Çizgi her köşede bir gölgeden geçer.|E_TEPE: köşe boşlukta.
Taslaktaki yerleşimi asılı parçaların gölgeleriyle duvarda kur.|Masa taslakla aynı.|E_ARALIK: aktarma kaydı.
Duvardaki taslağı asılı parçaların gölgeleriyle yeniden kur.|Taslaktaki konumlar duvarda aynen tekrarlanır.|E_ARALIK: ayna ters çizildi.
Fazla ayrıntılı taslağı temel biçime indir.|En çok iki biçim.|E_BICIM: biçim yanlış.
Boş alanı dengele: kâğıtta yukarı-aşağı yerleştir.|Alt-üst boşluk dengeli.|E_DENGE: kompozisyon dibe yığıldı.
Yatay ve dikey kâğıt seç.|Üçgen kırpılmadan kâğıda bütün sığar.|E_ORAN: üçgen kırpıldı.
Üç taslaktan kurala uyanı seç ve diğerini onar.|Onarım kurala uyar.|E_TEPE: yanlış taslak seçildi.""")
grup('Ton atölyesi (zenginleştirme)', 'Lambaya göre biçimin açık, orta, koyu yüzlerini parmakla boyar.', 'Işık yönü ve biçim değişir.', 'Ton fırçaları; fırça sesi.', 'yok', """
Kürede açık bölgeyi ışık yönüne koy.|Açık lamba yanında.|E_TON: açık ters yanda.
Kürede koyu yarımayı boya.|Koyu yarım ışığın karşı yanında kalır.|E_TON: koyu ışık tarafında.
Silindirde dikey ton şeritleri.|Açıktan koyuya sıra.|E_TON: şeritler yatay.
Konide ton geçişi.|Tepeye daralan şeritler.|E_TON: sıra karışık.
Küpün üç yüzü üç ton.|En açık ışığa bakan.|E_TON: iki yüz aynı.
Düşen gölgeyi yere çiz.|Düşen gölge ışığın karşı yönüne uzanır.|E_ISIK: gölge ışığa doğru.
Üç nesnede aynı ışık.|Hepsi aynı yön.|E_ISIK: biri farklı.
Lamba taşınınca tonları güncelle.|Tonlar lambanın yeni yönüne göre değişir.|E_TON: eski ton kaldı.
Tablodaki yanlış tonlanmış nesneyi bul.|Doğru nesne düzeltilir.|E_TON: başka nesne seçildi.
Füzenle beş ton basamağı kur.|Beş basamak açıktan koyuya sırayla dizilir.|E_TON: iki basamak aynı.""", 'zenginleştirme (s.151 füzenle tonlama)')
grup('Işık sahnesi (zenginleştirme)', 'Lambanın yeri, yüksekliği ve sayısıyla istenen gölgeyi kurar.', 'Hedef gölge resmi değişir.', 'İkinci lamba, fener, pencere ışığı.', 'yok', """
Öğle gölgesi: kısa gölge.|Lamba yükselince gölge hedef kadar kısalır.|E_ISIK: gölge uzun.
Akşam gölgesi: uzun ve yana.|Lamba alçak ve yanda, gölge hedefte.|E_ISIK: yön ters.
İki lambayla çift gölge.|İki gölge de kendi hedefine oturur.|E_ISIK: lambalar üst üste.
Gölgeyi nesnenin arkasına sakla.|Gölge parçanın arkasında görünmeden kalır.|E_ISIK: gölge yanda.
Bir gölgeyi büyüt, ötekini sabit tut.|Lamba uzaklığı ve nesne yeri.|E_ORAN: ikisi birlikte büyüdü.
Gölge üçgeni: üç nesnenin gölgesi simetrik.|Üç gölge eksene göre simetrik düşer.|E_DENGE: gölgeler tek yana.
Pencereden gelen ışığı taklit et.|Gölgeler sağdan gelen ışığa uyup sola düşer.|E_ISIK: soldan.
Yanlış ışıklı tabloyu onar.|Tüm gölgeler aynı.|E_ISIK: biri kaldı.
Perdeyle ışığı kıs, odağı aydınlık bırak.|Yalnız odak gölgenin çevresi aydınlık kalır.|E_ODAK: yan aydınlık.
Gölge oyunu: parça ve lamba birlikte ayarlanır.|Parça duruşu ve lamba yeri birlikte tutar.|E_ISIK: parça doğru, ışık yanlış.""", 'zenginleştirme')
grup('Usta işi düzenler', 'Tablodaki natürmortu inceleyip kurallarını bulur ve kendi nesneleriyle kurar.', 'Tablo değişir (özgün çizim).', 'Altı özgün tablo; sayfa sesi.', 'bölüm sonu 2 yer', """
Tablodaki üçgeni üç noktayla işaretle.|Tepe ve iki köşe.|E_TEPE: köşe yanlış.
Tablodaki ekseni çiz.|Çizilen eksen tepenin ortasından geçer.|E_EKSEN: kayık.
Tablodaki odak nesneyi seç.|Seçilen nesne ortadaki en yüksek nesnedir.|E_ODAK: yan seçildi.
Aynı düzeni başka nesnelerle kur.|Yeni nesnelerle tepe ve aralık korunur.|E_ARALIK: eşitlik bozuldu.
İki tablodan simetrik olmayanı bul ve onar.|Onarılan kurala uyar.|E_DENGE: simetrik tablo değiştirildi.
Tablonun ayna kopyasını kur.|Sağ-sol yer değişir.|E_ARALIK: ayna uygulanmadı.
Tabloda eksik nesneyi tamamla.|Eş nesne karşı yana.|E_ESIT: farklı biçim.
Tablodaki oranı duvardaki gölgelere taşı.|Duvardaki boy oranı tablodan ±%10 sapar.|E_ORAN: boy farklı.
Tablodaki ışığı lambayla ver.|Lamba yönü tablodakinden ±8° sapar.|E_ISIK: ters. (zenginleştirme)
Tabloyu bellekten kur, sonra karşılaştır.|Bellekten kurulan düzende kural tutar.|E_TEPE: tepe unutuldu.""")
grup('Müşteri siparişleri', 'Yazılı sipariş koşullarını okuyup natürmortu tek başına kurar.', 'Koşul birleşimi değişir.', 'Sipariş zarfları; mühür sesi.', 'bölüm sonu 2 yer', """
"Meyveli ve sakin": iki meyve yanlarda.|Meyve gölgeleri yanlarda, üçgen simetrik olur.|E_ESIT: yanlar meyve değil.
"Mutfak köşesi": testi tepede, fincan ve elma.|Testi tepede, fincan ve elma yanlarda.|E_ODAK: tepe başka.
"Kitaplı düzen": kitap gölgesini taban yap.|Kitap gölgesi ortada taban olarak kalır.|E_TEPE: kitap yanda.
"Dört nesne": ortadaki ikili, yanlar tek.|Eksenin iki yanında ikişer gölge dengelenir.|E_DENGE: bir yan kalabalık.
"Beş nesne": iki çift ve tepe.|Çiftler eş uzaklıkta.|E_ARALIK: çift kaydı.
"Geniş tuval": aralıkları aç.|Eşit ve geniş.|E_ARALIK: biri dar.
"Dar tuval": sıkı ama kapatmadan.|Gölgeler sığar, hiçbiri ötekini kapatmaz.|E_CAKISMA: nesne kayboldu.
"Aynı odak, başka yanlar".|Tepe aynı kalır, iki yan değişir.|E_AYNI: yanlar yinelendi.
"Müşteri fikrini değiştirdi": tek hamleyle odağı değiştir.|İki nesne yer değişir.|E_ODAK: eski odak.
"Hatalı sipariş": kurala uymayan isteği bulup düzelt.|Simetriyi bozan istek seçilir.|E_DENGE: istek aynen uygulandı.""")
grup('Galeri küratörü', 'Başkalarının düzenlerini adlı kurallarla değerlendirir ve onarır. Beğeni yanlış sayılmaz.', 'Sergilenen resimler değişir.', 'Galeri duvarı, etiketler; ayak sesi.', 'bölüm sonu 1 yer', """
Üç resimden simetrik üçgen olanları as.|Simetrik üç resmin hepsi asılır.|E_DENGE: simetrik olmayan asıldı.
Resme doğru kural etiketini yapıştır (tepe, eksen, aralık).|Seçilen etiket resimdeki kuralı anlatır.|E_EKSEN: etiket yanlış.
Hatalı resmi tek hamlede onar.|Tek hamleden sonra bütün kural tutar.|E_ARALIK: yanlış nesne oynatıldı.
İki doğru resim arasındaki farkı kartla belirt.|Seçilen kart odak farkını söyler.|E_ODAK: fark yanlış.
Kendi resmine kontrol listesi doldur, ölçümle karşılaştır.|Liste ölçümle uyuşur.|E_SAYI: liste gerçeği yansıtmıyor.
Sergi sırasını odak yüksekliğine göre diz.|Resimler odak yüksekliğine göre sıralanır.|E_ORAN: sıra karışık.
Arkadaş sorusu: "neden eğri duruyor" için neden kartı.|Kart ölçülen eğiklik nedenini gösterir.|E_EKSEN: başka neden.
Eksik etiketli resmin kuralını kur.|Eksik kural uygulanınca düzen tutar.|E_TEPE: kural uygulanmadı.
Işık yönü tutarsız resmi ayır (zenginleştirme).|Işık yönü tutarsız resim ayrılır.|E_ISIK: tutarlı resim ayrıldı.
Ziyaretçi için üçgen çizgisini gösteren son sergi.|Üç resimde çizgi doğru.|E_TEPE: köşe kayık.""")
grup('Büyük perde', 'Sahne boyunda, büyük parçalarla takım düzeni kurar; önden ve yandan bakar.', 'Sahne dekoru ve bakış yönü değişir.', 'Dev parçalar, spot ışık, alkış.', 'yok', """
Önden üçgen, yandan derinlikli dizi.|Önden üçgen, yandan ayrı derinlik görünür.|E_CAKISMA: yandan üst üste.
Seyirci yanda: ekseni yeni bakışa göre kur.|Eksen yeni bakışta tepeden geçer.|E_EKSEN: eski bakış.
Perde kapanmadan sırayla yerleştir.|Gölgeler istenen sırayla yerine oturur.|E_SAYI: eksik nesne.
Döner sahne: her çeyrekte kurala uy.|Her çeyrek dönüşte kural tutar.|E_DENGE: bir yönden ağır.
Gölge perdesinde dev testi.|Dev parçanın gölgesi hedefle örtüşür.|E_BICIM: parça dışarıda.
Gölge perdesinde üçlü.|Üç dev gölge hedefleriyle örtüşür.|E_TEPE: tepe alçak.
Spotu odak nesneye taşı.|Spot tepedeki gölgenin ortasında durur.|E_ODAK: yan aydınlandı.
Dekor küçüldü: oranla yeniden kur.|Küçülen dekora göre oranlar korunur.|E_ORAN: biri eski boy.
Bir nesne kırıldı: yerine eş biçim seç.|Yerine seçilen parça eşiyle aynı biçimde.|E_ESIT: farklı biçim.
Final sahnesi: üç perde, üç kural.|Üçü de tutar.|E_ARALIK: ikinci perde.""")
grup('Ressam mektupları', 'Kısa yazılı ipucundan (şekil göstermeden) düzeni kurar.', 'Mektup ve takım değişir.', 'Eski mektuplar; kâğıt sesi.', 'bölüm sonu 2 yer', """
"Yüksek olan ortada durur."|Yüksek gölge iki yanın ortasında.|E_TEPE: yanda.
"İki kardeş eşit uzakta."|İki yan tepeye eşit uzaklıkta.|E_ARALIK: farklı.
"Çizgim tepeden iner."|Eksen çizgisi tepenin ortasından iner.|E_EKSEN: kayık.
"Küçük olan bugün başrolde."|Yükselti ile odak.|E_ODAK: iri tepede.
"Aynalarım aynı olsun."|İki yanda aynı biçimden gölge durur.|E_ESIT: farklı.
"Kimse kimseyi saklamasın."|Hiçbir gölge ötekinin üstüne binmez.|E_CAKISMA: kapandı.
"Arkadaki küçük görünsün."|Uzak parça daha küçük gölge verir.|E_ORAN: aynı boy.
"Dün yaptığını yineleme."|Tepe öncekinden farklı bir nesnedir.|E_AYNI: aynı.
"Üç yeter."|Duvarda tam üç gölge bulunur.|E_SAYI: fazla.
Kendi mektubunu yaz (kart seç) ve ona göre kur.|Seçilen kurallar tutar.|E_TEPE: kendi kuralına uymadı.""")
grup('Kişisel sergi', 'Kendi natürmort serisini tasarlar, kurar, ışıklandırır ve adlandırır (hazır ad kartları).', 'Tema ve takım değişir.', 'Çerçeveler, sergi ışığı; kutlama ezgisi.', 'bölüm sonu 2 yer', """
Meyve teması.|Tepe, eksen ve aralık birlikte tutar.|E_TEPE: tepe yok.
Mutfak teması.|Tepe, eksen ve aralık birlikte tutar.|E_ARALIK: eşit değil.
Atölye teması (fırça, boya kabı).|Tepe, eksen ve aralık birlikte tutar.|E_DENGE: ağır yan.
Bahar teması (vazo, meyve).|Tepe, eksen ve aralık birlikte tutar.|E_ODAK: odak belirsiz.
Gece teması (mum).|Kural, ışık seçimi.|E_ISIK: mum ışığı ile gölge uyuşmuyor.
Tek renk ailesi.|Üçgen tutar, yan biçimler uyumlu olur.|E_ESIT: yanlar uyumsuz biçim.
Karşıt renk odağı.|Karşıt renkli gölge tepede, üçgen tutar.|E_ODAK: odak soluk.
Büyük-küçük karşıtlığı.|Tepe iri, yanlar küçük, üçgen tutar.|E_ORAN: karşıtlık yok.
Üçlü seri: aynı kural, üç farklı tepe.|Üç resimde üç ayrı tepe nesnesi.|E_AYNI: yinelendi.
Son: en sevdiğini seç, hangi kuralları kullandığını işaretle.|İşaretler ölçümle uyuşur.|E_SAYI: işaret yanlış.""")
assert len(G) == 16 and all(len(g[6]) == 10 and all(len(r) == 3 for r in g[6]) for g in G)
meb = sum(int(g[4].split()[2]) for g in G if g[4] != 'yok')
o = ['# Gölge Atölyesi: kalan leveller (21–180)', '',
     'Sahip kuralı (20 level, sonra sıradaki oyun): L01–L20 oynanır; aşağıdakiler yapılmadı ve incelenmedi.', '',
     '## Sayım', '', '| | Farklı görev | MEB yeri |', '|---|---|---|', '| Yapıldı (L01–L20) | 20 seviye | 0 |', f'| Plan (L21–L180) | 160 | {meb} |', f'| Toplam | 180 | {meb} |', '',
     'Dürüst not: planın bir bölümü var olan iki düzenekle (asılı parça gölgesi, lamba) yeni koşullar kurar; hiçbir levelde masaya nesne dizilmez; İki duvar, Ton atölyesi ve Büyük perde yeni düzenek ister. Fizik ve ölçütler yapılırken rules.js ile doğrulanır.', '',
     'Tekrar kuralı: benzer görevler aynı levelde art arda; atlama yok; yanlış ya da yardımlı çözülen hemen yinelenir. Parmak kayması hata sayılmaz.', '',
     f'MEB: {meb} yer. GS için izinli kaynak ve kullanım hakkı doğrulanmadı (BLOCKED); yerler boş kalır, özgün soru "MEB sorusu" diye etiketlenmez.', '']
n = 21
for baslik, eylem, tekrar, gorsel, m, kapsam, rows in G:
    o += [f'## L{n}–L{n + 9} {baslik}', '', f'- Çıktı: {kapsam}. Eylem: {eylem}', f'- Tekrar: {tekrar}', f'- Görsel/ses: {gorsel} MEB: {m}.', '', '| No | Örnek görev | Doğru cevap / ölçüt | Yanlış → kod: neden |', '|---|---|---|---|']
    for r in rows:
        o.append(f'| {n} | {r[0]} | {r[1]} | {r[2]} |'); n += 1
    o.append('')
assert n == 181
open('design/KALAN_LEVELLER.md', 'w', encoding='utf-8').write('\n'.join(o))
print(n - 21, 'level,', meb, 'MEB yeri')
