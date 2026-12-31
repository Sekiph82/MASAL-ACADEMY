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
Mumluk için disk, silindir, damla sırala.|Sıra doğru.|E_BICIM: alev gövdenin içinde.
Fincan için yarım küreyi ve halkayı yerleştir.|Kulp yanda.|E_BICIM: kulp önde, gölgede yok.
Kova için kesik koniyi yönlendir.|Geniş ağız üstte.|E_BICIM: dar uç üstte.
Karpuz dilimi için kürenin çeyreğini seç.|Üçgen dilim gölgesi.|E_BICIM: tam daire kaldı.
Aynı duvar gölgesini veren iki farklı cismi bul (küre, silindir ucu).|İkisi de sergilenir, fark ikinci duvarda açıklanır.|E_BICIM: tek yönden karar verildi.""")
grup('İki duvar', 'Tek parçayı, iki lambanın iki duvara düşürdüğü iki gölge birden tutacak biçimde çevirir.', 'Duvar çifti ve parça değişir.', 'İkinci lamba ve köşe duvarı; çift çın sesi.', 'bölüm sonu 1 yer', """
Önde testi, yanda elma veren parça.|İki örtüşme.|E_BICIM: yalnız bir duvar tuttu.
Önde şişe, yanda daire (üstten biçim).|İki örtüşme.|E_BICIM: taban daire değil.
Önde vazo, yanda aynı vazo (dönel biçim).|İki örtüşme.|E_EKSEN: bir duvarda eğik.
Önde koni üçgeni, yanda daire.|İki örtüşme.|E_BICIM: koni yatık.
Önde kare, yanda daire (silindir).|İki örtüşme.|E_BICIM: silindir çapraz.
Önde fincan kulplu, yanda kulpsuz.|Kulp yönü doğru.|E_BICIM: kulp yanlış yanda.
Önde armut, yanda elma.|İki örtüşme.|E_BICIM: sap yönü ters.
İki parça, iki duvar: meyve çifti.|Dört gölge parçası.|E_CAKISMA: gölgeler üst üste.
Bir duvarda hazır gölge, ötekinde tahmin et-kur.|Tahmin sonrası çevirme.|E_BICIM: yanlış tahmin, ikinci duvar gösterir.
İki duvarlı mini natürmort.|İki örtüşme ve eksen.|E_EKSEN: tepe kayık.""", 'GS.6.4.1 (biçim)')
grup('Karışan parçalar', 'Aynı anda iki üç parçanın gölgesini birbirine karıştırmadan ayırıp yerleştirir.', 'Parça sayısı ve yerleşim değişir.', 'Renk kodsuz farklı malzemeler; bırakma sesi.', 'bölüm sonu 1 yer', """
İki gölge üst üste başlar, ayır ve çevir.|Aralık bırakılır.|E_CAKISMA: biri ötekini kapatıyor.
Bilerek örtüştür: elma testinin önünde dursun.|Kısmi örtme, alt çizgi hizalı.|E_CAKISMA: elma tamamen kayboldu.
Üç meyveyi küçükten büyüğe diz.|Boy sırası.|E_ORAN: sıra karışık.
İki parça tek nesne: gövde ve kapak.|Birleşim kapanır.|E_BICIM: kapak boşlukta.
Sap ve yaprak ayrı parça: elmaya tak.|Sap tepede.|E_BICIM: sap yanda.
Kulp ayrı parça: fincana tak.|Kulp değer.|E_BICIM: boşluk kaldı.
Üç parça bir çaydanlık.|Emzik ve kulp karşılıklı.|E_DENGE: ikisi aynı yanda.
Fazla parça var: kullanılmayanı kenara al.|Yalnız gerekenler.|E_SAYI: fazla parça duvarda.
Parçaların biri yalnız burulur, biri yalnız taşınır.|İki koşul.|E_BICIM: kilitli hareket denenmedi.
Dört parçadan iki ayrı nesne.|İki örtüşme.|E_BICIM: parçalar yanlış eşleşti.""")
grup('Odak avı', 'Üçgen düzende istenen nesneyi odak (tepe) yapar; yükselti, büyüklük ve ışıkla dener.', 'Sipariş edilen nesne değişir.', 'Sipariş kartı, kaide çeşitleri; zil sesi.', 'bölüm sonu 2 yer', """
En küçük nesne (fincan) odak olsun: iki kitap üst üste.|Tepe fincan.|E_TEPE: yükselti yetmedi.
Odak solda bekleyen testi: ortaya al, yanları eşle.|Eşit aralık.|E_ARALIK: eksen eğik.
İki yüksek nesne var: biri geriye itilip küçültülür.|Tek tepe.|E_TEPE: iki tepe.
Odak ışıkla: lambayı tepedeki nesneye yönelt.|Işık odakta.|E_ISIK: yan nesne daha aydınlık. (zenginleştirme)
Odak renk karşıtlığı: kırmızı nesneyi mavi örtüde tepeye koy.|Tepe kırmızı.|E_ODAK: başka nesne tepede.
Sipariş iki koşullu: tepede şişe, sağda armut.|İki koşul.|E_ODAK: sağ nesne yanlış.
Kaide yok: büyüklükle odak kur.|Ortadaki en iri.|E_ORAN: yan daha iri.
Odak arkada, yanlar önde: derinlikle üçgen.|Önden bakışta üçgen.|E_TEPE: öndeki nesne tepeyi geçti.
Ressamın tablosundaki odağı bulup aynı düzeni kur.|Tablo ile aynı tepe.|E_ODAK: tablo odağı okunmadı.
İki farklı odaklı iki resim art arda.|İki ayrı tepe.|E_AYNI: aynı tepe yinelendi.""")
grup('Eksen onarımı', 'Bozulmuş düzeni eksene göre onarır; neyin eğdiğini söyler.', 'Bozulan nesne ve bozulma türü değişir.', 'Terazi çubuğu göstergesi; gıcırtı.', 'bölüm sonu 1 yer', """
Tepe sağa kaymış.|Tepe ortaya.|E_TEPE: eksen tepeden geçmiyor.
Bir yan uzaklaşmış.|Eşit aralık.|E_ARALIK: uzaklıklar farklı.
İki meyve aynı yanda.|Her yanda bir.|E_DENGE: yan ağır.
Tek iri nesne yanlardan birinde.|İri nesne tepeye.|E_DENGE: görsel ağırlık.
Yalnız lambayı taşıyarak gölge ağırlığını dengele.|Gölgeler iki yana benzer.|E_ISIK: gölge tek yana yığıldı. (zenginleştirme)
Yalnız bir nesneyi değiştirerek onar.|Tek hamle.|E_ESIT: yanlar eş değil.
Yalnız derinlikle onar.|Boylar eşlenir.|E_ORAN: yan boylar farklı.
Örtü kaymış: kaideyi yerine al.|Kaide ortada.|E_TEPE: kaide yanda.
İki hata birden.|İki neden de giderilir.|E_ARALIK: biri kaldı.
Onardıktan sonra nedeni üç karttan seç.|Doğru neden kartı.|E_SAYI: neden yanlış okundu.""")
grup('Oran ölçeri', 'Uzattığı füzen kalemle yükseklik-genişlik ölçer, tuvale aktarır.', 'Model nesne ve tuval boyu değişir.', 'Füzen kalem, ölçü çentiği; kalem sesi.', 'bölüm sonu 2 yer', """
Şişenin boyu eninin kaç katı: çentikle ölç, tuvalde uzat.|Oran ±%10.|E_ORAN: en fazla geniş.
Testinin karnı ile boyu eşit mi: ölç.|Oran ±%10.|E_ORAN: boy kısa.
Elmayı birim al, armudu çiz.|Birim katı.|E_ORAN: birim yanlış.
Küçük tuvale aynı oranla aktar.|Tüm oranlar korunur.|E_ORAN: yalnız boy küçüldü.
Büyük tuvale aktar.|Oran korunur.|E_ORAN: yalnız en büyüdü.
Kaidenin yüksekliğini nesneyle ölç.|Oran ±%10.|E_ORAN: kaide yüksek.
İki nesne arası boşluğu ölç.|Boşluk oranı.|E_ARALIK: boşluk farklı.
Eksenden yanlara uzaklığı ölç.|Eşit.|E_ARALIK: biri uzun.
Üçgenin boyu-tabanı oranını tablodan al.|Oran ±%10.|E_ORAN: üçgen basık.
Yanlış çizilmiş taslaktaki hatayı ölçerek bul ve düzelt.|Hatalı ölçü bulunur.|E_ORAN: doğru ölçü değiştirildi.""")
grup('Taslaktan tuvale', 'Temel biçimlerle taslak kurar, simetri eksenini ve üçgeni çizer.', 'Nesne takımı değişir.', 'Eskiz kâğıdı, biçim damgaları, silgi sesi.', 'bölüm sonu 1 yer', """
Üç daireyle üç elma taslağı.|Konumlar üçgende.|E_ARALIK: eşit değil.
Silindir damgasıyla şişe taslağı.|Silindir ekseni dik.|E_EKSEN: eğik damga.
Önce ekseni çiz, sonra yerleştir.|Eksen ortada.|E_EKSEN: eksen yanda.
Üçgen çizgisini parmakla üç köşeden geçir.|Köşeler nesnelerde.|E_TEPE: köşe boşlukta.
Taslaktaki nesneleri gerçek masaya uygula.|Masa taslakla aynı.|E_ARALIK: aktarma kaydı.
Masadaki düzeni taslağa geçir.|Aynı konumlar.|E_ARALIK: ayna ters çizildi.
Fazla ayrıntılı taslağı temel biçime indir.|En çok iki biçim.|E_BICIM: biçim yanlış.
Boş alanı dengele: kâğıtta yukarı-aşağı yerleştir.|Alt-üst boşluk dengeli.|E_DENGE: kompozisyon dibe yığıldı.
Yatay ve dikey kâğıt seç.|Düzen sığar.|E_ORAN: üçgen kırpıldı.
Üç taslaktan kurala uyanı seç ve diğerini onar.|Onarım kurala uyar.|E_TEPE: yanlış taslak seçildi.""")
grup('Ton atölyesi (zenginleştirme)', 'Lambaya göre biçimin açık, orta, koyu yüzlerini parmakla boyar.', 'Işık yönü ve biçim değişir.', 'Ton fırçaları; fırça sesi.', 'yok', """
Kürede açık bölgeyi ışık yönüne koy.|Açık lamba yanında.|E_TON: açık ters yanda.
Kürede koyu yarımayı boya.|Koyu karşıda.|E_TON: koyu ışık tarafında.
Silindirde dikey ton şeritleri.|Açıktan koyuya sıra.|E_TON: şeritler yatay.
Konide ton geçişi.|Tepeye daralan şeritler.|E_TON: sıra karışık.
Küpün üç yüzü üç ton.|En açık ışığa bakan.|E_TON: iki yüz aynı.
Düşen gölgeyi yere çiz.|Işığın karşısında.|E_ISIK: gölge ışığa doğru.
Üç nesnede aynı ışık.|Hepsi aynı yön.|E_ISIK: biri farklı.
Lamba taşınınca tonları güncelle.|Yeni yön.|E_TON: eski ton kaldı.
Tablodaki yanlış tonlanmış nesneyi bul.|Doğru nesne düzeltilir.|E_TON: başka nesne seçildi.
Füzenle beş ton basamağı kur.|Sıralı basamak.|E_TON: iki basamak aynı.""", 'zenginleştirme (s.151 füzenle tonlama)')
grup('Işık sahnesi (zenginleştirme)', 'Lambanın yeri, yüksekliği ve sayısıyla istenen gölgeyi kurar.', 'Hedef gölge resmi değişir.', 'İkinci lamba, fener, pencere ışığı.', 'yok', """
Öğle gölgesi: kısa gölge.|Lamba yüksek.|E_ISIK: gölge uzun.
Akşam gölgesi: uzun ve yana.|Lamba alçak.|E_ISIK: yön ters.
İki lambayla çift gölge.|İki hedef.|E_ISIK: lambalar üst üste.
Gölgeyi nesnenin arkasına sakla.|Lamba önde.|E_ISIK: gölge yanda.
Bir gölgeyi büyüt, ötekini sabit tut.|Lamba uzaklığı ve nesne yeri.|E_ORAN: ikisi birlikte büyüdü.
Gölge üçgeni: üç nesnenin gölgesi simetrik.|Lamba ortada.|E_DENGE: gölgeler tek yana.
Pencereden gelen ışığı taklit et.|Yön sağdan.|E_ISIK: soldan.
Yanlış ışıklı tabloyu onar.|Tüm gölgeler aynı.|E_ISIK: biri kaldı.
Perdeyle ışığı kıs, odağı aydınlık bırak.|Odak aydınlık.|E_ODAK: yan aydınlık.
Gölge oyunu: parça ve lamba birlikte ayarlanır.|İki koşul.|E_ISIK: parça doğru, ışık yanlış.""", 'zenginleştirme')
grup('Usta işi düzenler', 'Tablodaki natürmortu inceleyip kurallarını bulur ve kendi nesneleriyle kurar.', 'Tablo değişir (özgün çizim).', 'Altı özgün tablo; sayfa sesi.', 'bölüm sonu 2 yer', """
Tablodaki üçgeni üç noktayla işaretle.|Tepe ve iki köşe.|E_TEPE: köşe yanlış.
Tablodaki ekseni çiz.|Eksen ortada.|E_EKSEN: kayık.
Tablodaki odak nesneyi seç.|En yüksek-orta.|E_ODAK: yan seçildi.
Aynı düzeni başka nesnelerle kur.|Kural korunur.|E_ARALIK: eşitlik bozuldu.
İki tablodan simetrik olmayanı bul ve onar.|Onarılan kurala uyar.|E_DENGE: simetrik tablo değiştirildi.
Tablonun ayna kopyasını kur.|Sağ-sol yer değişir.|E_ARALIK: ayna uygulanmadı.
Tabloda eksik nesneyi tamamla.|Eş nesne karşı yana.|E_ESIT: farklı biçim.
Tablodaki oranı masaya taşı.|Oran ±%10.|E_ORAN: boy farklı.
Tablodaki ışığı lambayla ver.|Yön ±8°.|E_ISIK: ters. (zenginleştirme)
Tabloyu bellekten kur, sonra karşılaştır.|Kural tutar.|E_TEPE: tepe unutuldu.""")
grup('Müşteri siparişleri', 'Yazılı sipariş koşullarını okuyup natürmortu tek başına kurar.', 'Koşul birleşimi değişir.', 'Sipariş zarfları; mühür sesi.', 'bölüm sonu 2 yer', """
"Meyveli ve sakin": iki meyve yanlarda.|Simetrik üçgen.|E_ESIT: yanlar meyve değil.
"Mutfak köşesi": testi tepede, fincan ve elma.|Koşullar.|E_ODAK: tepe başka.
"Kitaplı düzen": yükselti kullan.|Kitap ortada.|E_TEPE: kitap yanda.
"Dört nesne": ortadaki ikili, yanlar tek.|Eksen korunur.|E_DENGE: bir yan kalabalık.
"Beş nesne": iki çift ve tepe.|Çiftler eş uzaklıkta.|E_ARALIK: çift kaydı.
"Geniş tuval": aralıkları aç.|Eşit ve geniş.|E_ARALIK: biri dar.
"Dar tuval": sıkı ama kapatmadan.|Örtme az.|E_CAKISMA: nesne kayboldu.
"Aynı odak, başka yanlar".|Tepe sabit.|E_AYNI: yanlar yinelendi.
"Müşteri fikrini değiştirdi": tek hamleyle odağı değiştir.|İki nesne yer değişir.|E_ODAK: eski odak.
"Hatalı sipariş": kurala uymayan isteği bulup düzelt.|Simetriyi bozan istek seçilir.|E_DENGE: istek aynen uygulandı.""")
grup('Galeri küratörü', 'Başkalarının düzenlerini adlı kurallarla değerlendirir ve onarır. Beğeni yanlış sayılmaz.', 'Sergilenen resimler değişir.', 'Galeri duvarı, etiketler; ayak sesi.', 'bölüm sonu 1 yer', """
Üç resimden simetrik üçgen olanları as.|Hepsi seçilir.|E_DENGE: simetrik olmayan asıldı.
Resme doğru kural etiketini yapıştır (tepe, eksen, aralık).|Etiket uyar.|E_EKSEN: etiket yanlış.
Hatalı resmi tek hamlede onar.|Kural tutar.|E_ARALIK: yanlış nesne oynatıldı.
İki doğru resim arasındaki farkı kartla belirt.|Odak farkı.|E_ODAK: fark yanlış.
Kendi resmine kontrol listesi doldur, ölçümle karşılaştır.|Liste ölçümle uyuşur.|E_SAYI: liste gerçeği yansıtmıyor.
Sergi sırasını odak yüksekliğine göre diz.|Sıra.|E_ORAN: sıra karışık.
Arkadaş sorusu: "neden eğri duruyor" için neden kartı.|Ölçülen neden.|E_EKSEN: başka neden.
Eksik etiketli resmin kuralını kur.|Uygulama.|E_TEPE: kural uygulanmadı.
Işık yönü tutarsız resmi ayır (zenginleştirme).|Doğru resim.|E_ISIK: tutarlı resim ayrıldı.
Ziyaretçi için üçgen çizgisini gösteren son sergi.|Üç resimde çizgi doğru.|E_TEPE: köşe kayık.""")
grup('Büyük perde', 'Sahne boyunda, büyük parçalarla takım düzeni kurar; önden ve yandan bakar.', 'Sahne dekoru ve bakış yönü değişir.', 'Dev parçalar, spot ışık, alkış.', 'yok', """
Önden üçgen, yandan derinlikli dizi.|İki bakış.|E_CAKISMA: yandan üst üste.
Seyirci yanda: ekseni yeni bakışa göre kur.|Eksen.|E_EKSEN: eski bakış.
Perde kapanmadan sırayla yerleştir.|Sıra.|E_SAYI: eksik nesne.
Döner sahne: her çeyrekte kurala uy.|Dönel simetri.|E_DENGE: bir yönden ağır.
Gölge perdesinde dev testi.|Örtüşme.|E_BICIM: parça dışarıda.
Gölge perdesinde üçlü.|Üç örtüşme.|E_TEPE: tepe alçak.
Spotu odak nesneye taşı.|Spot tepede.|E_ODAK: yan aydınlandı.
Dekor küçüldü: oranla yeniden kur.|Oran.|E_ORAN: biri eski boy.
Bir nesne kırıldı: yerine eş biçim seç.|Eş biçim.|E_ESIT: farklı biçim.
Final sahnesi: üç perde, üç kural.|Üçü de tutar.|E_ARALIK: ikinci perde.""")
grup('Ressam mektupları', 'Kısa yazılı ipucundan (şekil göstermeden) düzeni kurar.', 'Mektup ve takım değişir.', 'Eski mektuplar; kâğıt sesi.', 'bölüm sonu 2 yer', """
"Yüksek olan ortada durur."|Kural.|E_TEPE: yanda.
"İki kardeş eşit uzakta."|Eşit aralık.|E_ARALIK: farklı.
"Çizgim tepeden iner."|Eksen.|E_EKSEN: kayık.
"Küçük olan bugün başrolde."|Yükselti ile odak.|E_ODAK: iri tepede.
"Aynalarım aynı olsun."|Eş yanlar.|E_ESIT: farklı.
"Kimse kimseyi saklamasın."|Örtme yok.|E_CAKISMA: kapandı.
"Arkadaki küçük görünsün."|Derinlik.|E_ORAN: aynı boy.
"Dün yaptığını yineleme."|Yeni tepe.|E_AYNI: aynı.
"Üç yeter."|Üç nesne.|E_SAYI: fazla.
Kendi mektubunu yaz (kart seç) ve ona göre kur.|Seçilen kurallar tutar.|E_TEPE: kendi kuralına uymadı.""")
grup('Kişisel sergi', 'Kendi natürmort serisini tasarlar, kurar, ışıklandırır ve adlandırır (hazır ad kartları).', 'Tema ve takım değişir.', 'Çerçeveler, sergi ışığı; kutlama ezgisi.', 'bölüm sonu 2 yer', """
Meyve teması.|Kural listesi.|E_TEPE: tepe yok.
Mutfak teması.|Kural.|E_ARALIK: eşit değil.
Atölye teması (fırça, boya kabı).|Kural.|E_DENGE: ağır yan.
Bahar teması (vazo, meyve).|Kural.|E_ODAK: odak belirsiz.
Gece teması (mum).|Kural, ışık seçimi.|E_ISIK: mum ışığı ile gölge uyuşmuyor.
Tek renk ailesi.|Kural.|E_ESIT: yanlar uyumsuz biçim.
Karşıt renk odağı.|Odak.|E_ODAK: odak soluk.
Büyük-küçük karşıtlığı.|Oran.|E_ORAN: karşıtlık yok.
Üçlü seri: aynı kural, üç farklı tepe.|Üç tepe.|E_AYNI: yinelendi.
Son: en sevdiğini seç, hangi kuralları kullandığını işaretle.|İşaretler ölçümle uyuşur.|E_SAYI: işaret yanlış.""")
assert len(G) == 16 and all(len(g[6]) == 10 and all(len(r) == 3 for r in g[6]) for g in G)
meb = sum(int(g[4].split()[2]) for g in G if g[4] != 'yok')
o = ['# Gölge Atölyesi: kalan leveller (21–180)', '',
     'Sahip kuralı (20 level, sonra sıradaki oyun): L01–L20 oynanır; aşağıdakiler yapılmadı ve incelenmedi.', '',
     '## Sayım', '', '| | Farklı görev | MEB yeri |', '|---|---|---|', '| Yapıldı (L01–L20) | 20 seviye | 0 |', f'| Plan (L21–L180) | 160 | {meb} |', f'| Toplam | 180 | {meb} |', '',
     'Dürüst not: planın bir bölümü var olan üç düzenekle (gölge, lamba, masa) yeni koşullar kurar; İki duvar, Ton atölyesi ve Büyük perde yeni düzenek ister. Fizik ve ölçütler yapılırken rules.js ile doğrulanır.', '',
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
