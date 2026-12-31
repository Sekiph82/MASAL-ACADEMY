// İyilik Şehri (G06-06-07) — Bölüm 1 içeriği (saf veri). Yerler arka plan resminin yüzdesidir (1536×1024).
// Kavram kartlarının kaynağı: design/KAYNAK.md. Ayet, hadis, dua yoktur.
(() => {
  const wait = (label) => ({ id: 'bekle', label, art: 'i-bekle' });
  const TASKS = [
    {
      id: 'merdiven', title: 'Merdivenin önünde', place: 'Çınar Sokağı', bg: 'bg-street', phase: 'guided',
      who: { name: 'Rafet Dede', x: 33, y: 78, h: 44 }, home: { x: 63, y: 82 }, mentor: { x: 82, y: 78, h: 44 },
      intro: 'Rafet Dede pazardan dönmüş, evinin önünde duruyor. Önce bak ve sor, sonra bir şey yap.',
      items: [
        { id: 'torba', label: 'Bez torba', art: 'i-torba' },
        { id: 'araba', label: 'El arabası', art: 'i-araba' },
        { id: 'su', label: 'Su şişesi', art: 'i-su' },
        wait('Yanında bekle'),
      ],
      targets: [
        { id: 'kisi', label: 'Rafet Dede’ye ver', x: 44, y: 68 },
        { id: 'kapi', label: 'Kapısına sen götür', x: 21, y: 54 },
      ],
      variants: [{
        pose: 'dede-bak',
        props: [{ art: 'i-elma', x: 43, y: 80, h: 12 }],
        spots: [
          { id: 'yer', label: 'Yerdekiler', x: 46, y: 82, note: 'Filenin sapı kopmuş; elmalar yere dağılmış.' },
          { id: 'dede', label: 'Rafet Dede', x: 33, y: 71, note: 'Rafet Dede kollarını rahatça oynatıyor, eğilip elmalara bakıyor.' },
          { id: 'ev', label: 'Evin kapısı', x: 11, y: 62, note: 'Evi hemen arkada; kapıya üç basamakla çıkılıyor.' },
        ],
        asks: [
          { id: 'nasil', q: '“Size nasıl yardımcı olabilirim?”', a: 'Kollarım sağlam evlat, yalnız filemin sapı koptu. Koyacak bir şeyim olsa kendim götürürüm.', note: 'Dede: “Koyacak bir şeyim olsa kendim götürürüm.”' },
          { id: 'yorgun', q: '“Çok mu yoruldunuz?”', a: 'Yok canım, daha pazarın yarısını dolaşırım!', note: 'Dede yorulmadığını söylüyor.' },
        ],
        key: ['a-nasil'],
        accept: ['torba@kisi'],
        hints: ['Yerdekilere bak, sonra Dede’ye nasıl yardım edebileceğini sor.', 'Dede neyi kendisi yapabiliyor, neyi yapamıyor? Defterindeki sözünü oku.'],
        good: { pose: 'dede-mutlu', shows: [{ art: 'i-torba', x: 41, y: 79, h: 14 }], text: 'Rafet Dede elmaları torbaya doldurdu, basamakları kendi çıktı. “Sağ ol evlat, tam da bu eksikti.”', why: 'Eksik olan bir kaptı. Dede’nin yapabildiği işi elinden almadan eksiği tamamladın.' },
        bad: {
          'torba@kapi': ['E_ONUR', 'Torbayı doldurup kapıya sen götürdün. Rafet Dede arkandan bakakaldı: “Ben taşırdım ki…”', 'Dede taşıyabiliyordu; eksik olan yalnız bir kaptı.', 'dede-kirgin'],
          araba: ['E_IHTIYAC', 'El arabası basamağın dibinde kaldı; üç basamağı çıkamadı.', 'Araba basamak çıkmaz. Dede’nin istediği elmaları koyacak bir kaptı.'],
          su: ['E_IHTIYAC', 'Dede suya teşekkür etti. Elmalar hâlâ yerde.', 'Susuz değildi; filesi kopmuştu.'],
          bekle: ['E_BEKLE', 'Yanında bekledin. Bir elma yokuştan aşağı yuvarlandı.', 'Üzülüp beklemek elmaları yerden kaldırmadı.'],
        },
      }],
      card: { word: 'Saygı', def: '“Değeri, üstünlüğü, yaşlılığı, yararlılığı, kutsallığı dolayısıyla bir kimseye, bir şeye karşı dikkatli, özenli, ölçülü davranmaya sebep olan sevgi duygusu.”', here: 'Rafet Dede’nin yapabildiği işi elinden almadan yardım ettin: özenli ve ölçülü davrandın.' },
    },
    {
      id: 'teneffus', title: 'Teneffüste', place: 'Okul bahçesi', bg: 'bg-yard', phase: 'partial',
      who: { name: 'Deniz', x: 25, y: 64, h: 36 }, home: { x: 60, y: 80 }, mentor: null,
      intro: 'Sınıf arkadaşın Deniz teneffüste tek başına oturuyor.',
      items: [
        { id: 'simit', label: 'Simidinin yarısı', art: 'i-simit' },
        { id: 'top', label: 'Top', art: 'i-top' },
        { id: 'su', label: 'Su şişen', art: 'i-su' },
        wait('Yanında otur, dinle'),
      ],
      targets: [
        { id: 'yan', label: 'Yanına gidip sessizce', x: 38, y: 56 },
        { id: 'orta', label: 'Bahçenin ortasından seslenerek', x: 68, y: 55 },
      ],
      variants: [
        {
          pose: 'deniz-uzgun',
          props: [{ art: 'i-kap', x: 32, y: 68, h: 8 }],
          spots: [
            { id: 'yer', label: 'Bankın dibi', x: 34, y: 73, note: 'Yerde ters dönmüş bir beslenme kabı ve toza bulanmış bir sandviç var.' },
            { id: 'yuz', label: 'Deniz', x: 16, y: 45, note: 'Deniz eliyle karnını tutuyor, arada kantine doğru bakıyor.' },
            { id: 'alan', label: 'Oyun alanı', x: 75, y: 66, note: 'Oyun alanında sınıftakiler koşuşuyor; Deniz o yana bakmıyor.' },
          ],
          asks: [
            { id: 'otur', q: 'Yanına oturup alçak sesle: “Bir şey mi oldu?”', a: 'Beslenmem yere döküldü. Herkes duysun istemiyorum.', note: 'Deniz: “Beslenmem döküldü. Herkes duysun istemiyorum.”' },
            { id: 'bagir', q: 'Uzaktan: “Deniz, aç mı kaldın?”', a: 'Yok! Yok bir şey!', note: 'Uzaktan sorunca Deniz kızardı, “Bir şey yok” dedi.' },
          ],
          key: ['a-otur'],
          accept: ['simit@yan'],
          hints: ['Bankın dibine bak ve yanına oturup sor.', 'Deniz iki şey söylüyor: ne olduğunu ve neyi istemediğini.'],
          good: { pose: 'deniz-mutlu', shows: [{ art: 'i-simit', x: 25, y: 51, h: 6, front: true }], text: 'Simidin yarısını kimse görmeden uzattın. Deniz gülümsedi: “Yarın da benim elmalarım senin.”', why: 'Deniz açtı ve bunun duyulmasını istemiyordu. İkisini birden gözettin.' },
          bad: {
            'simit@orta': ['E_ONUR', '“Deniz’in yemeği yokmuş!” gibi duyuldu; herkes dönüp baktı. Deniz kızardı: “Aç değilim!”', 'Deniz herkes duysun istemiyordu; yardım onu utandırdı.', 'deniz-utanmis'],
            top: ['E_IHTIYAC', 'Deniz topa baktı, sonra yine karnını tuttu.', 'Eksik olan oyun değil, yemekti.'],
            su: ['E_IHTIYAC', 'Bir yudum su içti, teşekkür etti. Karnı hâlâ aç.', 'Eksik olan su değil, yemekti.'],
            bekle: ['E_BEKLE', 'Yanında oturdun, iyi geldi; ama zil çaldığında Deniz hâlâ açtı.', 'Dinlemek iyiydi ama açlık için bir şey yapılmadı.'],
          },
        },
        {
          pose: 'deniz-uzgun',
          spots: [
            { id: 'yer', label: 'Bankın dibi', x: 34, y: 73, note: 'Yere dökülen bir şey yok; Deniz’in beslenme kabı kapalı ve dolu.' },
            { id: 'yuz', label: 'Deniz', x: 16, y: 45, note: 'Deniz’in gözü hep oyun alanında; top geldikçe doğrulup yine oturuyor.' },
            { id: 'alan', label: 'Oyun alanı', x: 75, y: 66, note: 'Sınıftakiler top oynuyor; bir takımda bir kişi eksik.' },
          ],
          asks: [
            { id: 'otur', q: 'Yanına oturup alçak sesle: “Bir şey mi oldu?”', a: 'Bu hafta geldim. O oyunu biliyorum ama kimseyi tanımıyorum.', note: 'Deniz: “Oyunu biliyorum ama kimseyi tanımıyorum.”' },
            { id: 'bagir', q: 'Uzaktan: “Deniz, niye yalnızsın?”', a: 'Yok bir şey!', note: 'Uzaktan sorunca Deniz başını öne eğdi.' },
          ],
          key: ['a-otur', 's-yuz', 's-alan'],
          accept: ['top@yan', 'top@orta', 'bekle@yan'],
          hints: ['Deniz nereye bakıyor? Yanına oturup sor.', 'Deniz’in eksiği bir şey mi, birileri mi?'],
          good: { pose: 'deniz-top', text: 'Deniz ayağa kalktı. Biraz sonra oyun alanından sesi geliyordu: “Bana at!”', why: 'Deniz’in eksiği yemek değil, arkadaştı. Yanında oldun ya da oyuna çağırdın.' },
          bad: {
            simit: ['E_IHTIYAC', '“Sağ ol, benimki duruyor.” Deniz yine oyuna bakıyor.', 'Beslenmesi doluydu; aç değildi.'],
            su: ['E_IHTIYAC', '“Susamadım.” Deniz yine oyuna bakıyor.', 'Susuz değildi; oyuna katılamıyordu.'],
            'bekle@orta': ['E_BEKLE', 'Bahçenin ortasında durup baktın. Deniz hâlâ tek başına.', 'Uzaktan beklemek Deniz’i yalnızlıktan çıkarmadı.'],
          },
        },
        {
          pose: 'deniz-uzgun',
          props: [{ art: 'i-su', x: 32, y: 68, h: 9 }],
          spots: [
            { id: 'yer', label: 'Bankın dibi', x: 34, y: 73, note: 'Yerde kapağı kırık, boş bir matara var.' },
            { id: 'yuz', label: 'Deniz', x: 16, y: 45, note: 'Deniz’in yüzü terli, derin derin soluyor, dudakları kurumuş.' },
            { id: 'alan', label: 'Oyun alanı', x: 75, y: 66, note: 'Koşu yarışı yeni bitmiş; herkes dinleniyor.' },
          ],
          asks: [
            { id: 'otur', q: 'Yanına gidip: “Bir şey mi oldu?”', a: 'Mataram kırıldı, çok susadım. Suyundan verir misin?', note: 'Deniz: “Mataram kırıldı, çok susadım.”' },
            { id: 'oyun', q: '“Bir yarış daha yapalım mı?”', a: 'Şimdi olmaz, ağzım kupkuru.', note: 'Deniz ağzının kuruduğunu söylüyor.' },
          ],
          key: ['a-otur', 'a-oyun', 's-yuz', 's-yer'],
          accept: ['su@yan', 'su@orta'],
          hints: ['Yerde ne var, Deniz’in yüzü nasıl? Sor.', 'Deniz ne istediğini kendisi söylüyor.'],
          good: { pose: 'deniz-mutlu', shows: [{ art: 'i-su', x: 30, y: 52, h: 9, front: true }], text: 'Deniz bardağa dökülen suyu bir dikişte içti: “Oh, teşekkür ederim!”', why: 'Deniz suyu kendisi istedi; istemesinde utanacak bir şey de yoktu.' },
          bad: {
            simit: ['E_IHTIYAC', '“Kuru kuru geçmez ki…” Simit elinde kaldı.', 'Susamıştı; simit susuzluğu gidermez.'],
            top: ['E_IHTIYAC', '“Şimdi oynayamam, çok susadım.”', 'Önce suya ihtiyacı vardı.'],
            bekle: ['E_BEKLE', 'Yanında bekledin. Deniz hâlâ susuz.', 'Beklemek susuzluğu gidermedi.'],
          },
        },
      ],
      card: { word: 'Merhamet', def: '“Bir kimsenin veya bir başka canlının karşılaştığı kötü durumdan dolayı duyulan üzüntü, acıma.”', here: 'Deniz’in zor durumunu fark ettin ve o duyguyu onun ihtiyacına uyan bir davranışa çevirdin.' },
    },
    {
      id: 'yagmur', title: 'Yağmurlu köşe', place: 'Pazar köşesi', bg: 'bg-rain', phase: 'independent',
      who: { name: 'Minik kedi', x: 25, y: 70, h: 13 }, home: { x: 54, y: 82 }, mentor: { x: 66, y: 76, h: 42 },
      intro: 'Tezgâhın oradan ince bir miyavlama geliyor. Bu kez yol gösteren yok.',
      items: [
        { id: 'kutu', label: 'Havlulu kutu', art: 'i-kutu' },
        { id: 'kucak', label: 'Kucağına al', art: 'i-kucak' },
        { id: 'cagir', label: 'Nermin Abla’yı çağır', art: 'i-cagir' },
        wait('Geri çekilip izle'),
      ],
      targets: [
        { id: 'alt', label: 'Tezgâhın orada', x: 38, y: 70 },
        { id: 'sacak', label: 'Kapının saçağında', x: 80, y: 57 },
      ],
      variants: [
        {
          pose: 'kedi-islak',
          spots: [
            { id: 'kedi', label: 'Yavru', x: 24, y: 54, note: 'Yavrunun tüyleri sırılsıklam, titriyor.' },
            { id: 'sokak', label: 'Sokak', x: 52, y: 64, note: 'Sokağa uzun uzun baktın: görünürde başka kedi yok.' },
            { id: 'tezgah', label: 'Tezgâhın altı', x: 12, y: 73, note: 'Tezgâhın altı rüzgâr almıyor ama yer ıslak.' },
          ],
          asks: [{ id: 'anne', q: 'Nermin Abla’ya: “Annesini gördünüz mü?”', a: 'Sabahtan beri yalnız; annesi hiç uğramadı.', note: 'Nermin Abla: “Sabahtan beri yalnız.”' }],
          key: ['s-kedi'],
          accept: ['kutu@alt'],
          hints: ['Yavrunun haline yakından bak.', 'Onu şu an en çok ne zorluyor?'],
          good: { pose: 'kedi-kuru', shows: [{ art: 'i-kutu', x: 25, y: 71, h: 22 }], text: 'Yavru kutuya girdi, havluya sarılıp kurudu. Titremesi geçti.', why: 'Üşüyordu. Kuru ve sıcak bir yeri, sığındığı köşeye koydun.' },
          bad: {
            'kutu@sacak': ['E_IHTIYAC', 'Kutu karşıda kaldı; yavru yağmurda oraya geçemedi.', 'Kuru yer, yavrunun ulaşabileceği yerde olmalıydı.'],
            kucak: ['E_IHTIYAC', 'Yavru korkup elinden fırladı, yağmura kaçtı.', 'Tanımadığı biri onu kaldırınca ürktü; ihtiyacı kuru bir yerdi.'],
            cagir: ['E_IHTIYAC', 'Nermin Abla geldi: “Havlulu bir şey koysaydın ısınırdı.” Yavru hâlâ titriyor.', 'Bu kez yapabileceğin bir şey vardı: kuru bir yer hazırlamak.'],
            bekle: ['E_BEKLE', 'Uzaktan izledin. Yavru titremeyi sürdürdü.', 'İzlemek onu ısıtmadı.'],
          },
        },
        {
          pose: 'kedi-kuru', extra: [{ art: 'anne-kedi', x: 79, y: 68, h: 16 }],
          spots: [
            { id: 'kedi', label: 'Yavru', x: 24, y: 54, note: 'Yavrunun tüyleri kuru; kıvrılmış yatıyor, ara sıra başını kaldırıp saçağa doğru miyavlıyor.' },
            { id: 'sokak', label: 'Saçağın altı', x: 88, y: 73, note: 'Saçağın altında büyük bir kedi gözünü yavruya dikmiş; sen aradasın diye yaklaşamıyor.' },
            { id: 'tezgah', label: 'Tezgâhın altı', x: 12, y: 73, note: 'Tezgâhın altı kuru ve kuytu.' },
          ],
          asks: [{ id: 'anne', q: 'Nermin Abla’ya: “Annesini gördünüz mü?”', a: 'Şu saçağın altındaki annesi. İnsan yanındayken yaklaşmaz.', note: 'Nermin Abla: “Annesi orada; insan yanındayken yaklaşmaz.”' }],
          key: ['s-sokak', 'a-anne'],
          accept: ['bekle@alt', 'bekle@sacak'],
          hints: ['Yavru nereye doğru miyavlıyor?', 'Aralarında duran kim?'],
          good: { pose: 'kedi-kuru', text: 'Sen çekilince anne kedi koşup geldi, yavrusunu yaladı.', why: 'Yavrunun ihtiyacı annesiydi. Bu kez en iyi yardım aradan çekilmekti.' },
          bad: {
            kutu: ['E_IHTIYAC', 'Kutu güzeldi ama sen yanında durunca anne kedi yaklaşamadı.', 'Yavru kuruydu; eksik olan annesiydi ve arada sen vardın.'],
            kucak: ['E_IHTIYAC', 'Yavruyu kaldırınca anne kedi tısladı, yavru çırpındı.', 'Onu annesinden ayırmış oldun.'],
            cagir: ['E_IHTIYAC', 'İki kişi olunca anne kedi daha da geride kaldı.', 'Kalabalık anneyi uzaklaştırdı.'],
          },
        },
        {
          pose: 'kedi-islak', props: [{ art: 'i-ip', x: 29, y: 71, h: 7 }],
          spots: [
            { id: 'kedi', label: 'Yavru', x: 24, y: 54, note: 'Yavrunun arka ayağına tezgâhın ipi dolanmış; çektikçe sıkışıyor.' },
            { id: 'sokak', label: 'Sokak', x: 52, y: 64, note: 'Nermin Abla birkaç adım ötede, tezgâhını topluyor.' },
            { id: 'tezgah', label: 'Tezgâh', x: 12, y: 73, note: 'İpin öbür ucu tezgâhın ağır ayağına bağlı.' },
          ],
          asks: [{ id: 'anne', q: 'Nermin Abla’ya: “Bu ip sizin mi?”', a: 'Tezgâhımın ipi. Bir şey dolanırsa haber ver, makasım yanımda.', note: 'Nermin Abla: “Dolanırsa haber ver, makasım var.”' }],
          key: ['s-kedi', 'a-anne', 's-tezgah'],
          accept: ['cagir@alt', 'cagir@sacak'],
          hints: ['Yavrunun ayaklarına bak.', 'Bunu tek başına, canını yakmadan çözebilir misin?'],
          good: { pose: 'kedi-kuru', text: 'Nermin Abla ipi makasla kesti. Yavru ayağını yalayıp doğruldu.', why: 'İpi güvenle çözmek bir yetişkin işiydi. Yardım çağırmak da yardım etmektir.' },
          bad: {
            kutu: ['E_IHTIYAC', 'Kutu hazır ama yavru ipten kurtulamıyor, içine giremiyor.', 'Önce ayağındaki ipten kurtulmalıydı.'],
            kucak: ['E_IHTIYAC', 'Kaldırınca ip gerildi, yavru acıyla bağırdı.', 'Ayağı bağlıyken kaldırmak canını yaktı.'],
            bekle: ['E_BEKLE', 'Uzaktan izledin. İp daha da dolandı.', 'Beklemek ipi çözmedi.'],
          },
        },
      ],
      card: { word: 'Şefkat', def: '“Sevecenlik.”', here: 'Konuşamayan bir canlıya sevecenlikle yaklaştın: ne istediğini halinden okudun.' },
    },
    {
      id: 'fidan', title: 'Meydandaki fidan', place: 'Şehir meydanı', bg: 'bg-square', phase: 'transfer',
      who: { name: 'Fidan', x: 68, y: 66, h: 43 }, home: { x: 36, y: 81 }, mentor: { x: 89, y: 77, h: 42 },
      intro: 'Meydana dikilen genç fidanın bir derdi var gibi. O konuşamaz.',
      items: [
        { id: 'kova', label: 'Sulama kabı', art: 'i-kova' },
        { id: 'kazik', label: 'Kazık ve ip', art: 'i-kazik' },
        { id: 'cit', label: 'Küçük çit', art: 'i-cit' },
        wait('Bir süre bekle'),
      ],
      targets: [
        { id: 'dip', label: 'Gövdesinin dibine', x: 61, y: 56 },
        { id: 'cevre', label: 'Toprağın çevresine', x: 80, y: 68 },
      ],
      variants: [
        {
          pose: 'fidan-kuru',
          spots: [
            { id: 'toprak', label: 'Toprak', x: 57, y: 67, note: 'Toprak çatlamış, parmağınla bastığında toz oluyor.' },
            { id: 'yaprak', label: 'Yapraklar', x: 58, y: 40, note: 'Yapraklar sarkmış ve solgun.' },
            { id: 'govde', label: 'Gövde', x: 78, y: 52, note: 'Gövde dik duruyor, kırık yok.' },
          ],
          asks: [{ id: 'nermin', q: 'Nermin Abla’ya: “En son ne zaman sulandı?”', a: 'Hafta başından beri kimsenin suladığını görmedim.', note: 'Nermin Abla: “Günlerdir kimse sulamadı.”' }],
          key: ['s-toprak', 'a-nermin'],
          accept: ['kova@dip', 'kova@cevre'],
          hints: ['Toprağa dokunup bak.', 'Toprağın hali sana ne söylüyor?'],
          good: { pose: 'fidan-iyi', shows: [{ art: 'i-kova', x: 77, y: 68, h: 12, front: true }], text: 'Toprak suyu içti. Akşama doğru yapraklar doğruldu.', why: 'Fidan susuzdu; ona su verdin.' },
          bad: {
            kazik: ['E_IHTIYAC', 'Kazığı bağladın. Yapraklar hâlâ sarkık.', 'Gövde zaten dikti; eksik olan suydu.'],
            cit: ['E_IHTIYAC', 'Çit güzel oldu. Toprak hâlâ çatlak.', 'Kimse çiğnemiyordu; eksik olan suydu.'],
            bekle: ['E_BEKLE', 'Bekledin. Bir yaprak daha düştü.', 'Beklemek toprağa su getirmedi.'],
          },
        },
        {
          pose: 'fidan-yatik',
          spots: [
            { id: 'toprak', label: 'Toprak', x: 57, y: 67, note: 'Toprak vıcık vıcık ıslak.' },
            { id: 'yaprak', label: 'Yapraklar', x: 58, y: 40, note: 'Yapraklar koyu yeşil ama yere doğru bakıyor.' },
            { id: 'govde', label: 'Gövde', x: 78, y: 52, note: 'Gövde yana yatmış; destek kazığı ortasından kırılmış.' },
          ],
          asks: [{ id: 'nermin', q: 'Nermin Abla’ya: “Fidana ne oldu?”', a: 'Dün gece sert rüzgâr esti, sabaha kadar da yağdı.', note: 'Nermin Abla: “Dün gece rüzgâr esti, çok yağdı.”' }],
          key: ['s-govde'],
          accept: ['kazik@dip', 'kazik@cevre'],
          hints: ['Gövdenin duruşuna bak.', 'Fidanı ayakta tutan şeye ne olmuş?'],
          good: { pose: 'fidan-iyi', shows: [{ art: 'i-kazik', x: 73, y: 64, h: 18, front: true }], text: 'Yeni kazığı çakıp gövdeyi gevşekçe bağladın. Fidan doğruldu.', why: 'Desteği kırılmıştı; desteğini yeniledin.' },
          bad: {
            kova: ['E_IHTIYAC', 'Su göllendi; fidan çamurda daha da yattı.', 'Toprak zaten ıslaktı; eksik olan destekti.'],
            cit: ['E_IHTIYAC', 'Çit kuruldu. Fidan içeride yine yan yatıyor.', 'Çit gövdeyi tutmaz; kırılan destekti.'],
            bekle: ['E_BEKLE', 'Bekledin. Rüzgâr esince fidan biraz daha eğildi.', 'Beklemek gövdeyi doğrultmadı.'],
          },
        },
        {
          pose: 'fidan-iyi', props: [{ art: 'i-iz', x: 57, y: 62, h: 8 }],
          spots: [
            { id: 'toprak', label: 'Toprak', x: 57, y: 67, note: 'Toprak nemli; üstünde ayak izleri fidanın dibinden geçiyor.' },
            { id: 'yaprak', label: 'Yapraklar', x: 58, y: 40, note: 'Yapraklar canlı ve dik.' },
            { id: 'govde', label: 'Gövde', x: 78, y: 52, note: 'Gövde dik; altta kabuğu yeni sıyrılmış.' },
          ],
          asks: [{ id: 'nermin', q: 'Nermin Abla’ya: “Buradan geçen oluyor mu?”', a: 'Top peşinde koşanlar kestirmeden hep buradan geçiyor.', note: 'Nermin Abla: “Kestirmeden hep buradan geçiyorlar.”' }],
          key: ['s-toprak', 's-govde', 'a-nermin'],
          accept: ['cit@cevre'],
          hints: ['Toprağın üstünde ne var?', 'Zarar nereden geliyor ve nereyi korumak gerek?'],
          good: { pose: 'fidan-iyi', shows: [{ art: 'i-cit', x: 58, y: 68, h: 13, front: true }, { art: 'i-cit', x: 78, y: 68, h: 13, front: true }], text: 'Çiti toprağın çevresine dizdin. Koşanlar artık yandan dolaşıyor.', why: 'Fidan çiğneniyordu; geçişi kapattın. Ortak meydandaki bir canlıyı korudun.' },
          bad: {
            'cit@dip': ['E_IHTIYAC', 'Çiti gövdeye yasladın; ayak izleri yine toprağın üstünden geçti.', 'Korunması gereken toprağın çevresiydi.'],
            kova: ['E_IHTIYAC', 'Toprak çamur oldu; izler daha derinleşti.', 'Toprak zaten nemliydi; sorun çiğnenmesiydi.'],
            kazik: ['E_IHTIYAC', 'Gövdeyi bağladın; koşanlar yine dibinden geçti.', 'Gövde dikti; sorun çiğnenmesiydi.'],
            bekle: ['E_BEKLE', 'Bekledin. Bir iz daha eklendi.', 'Beklemek geçişi durdurmadı.'],
          },
        },
      ],
      card: { word: 'Sevgi', def: '“İnsanı bir şeye veya bir kimseye karşı yakın ilgi ve bağlılık göstermeye yönelten duygu; muhabbet.”', here: 'Konuşamayan bir fidanla yakından ilgilendin. Doğayı sevmek de merhametle bağlantılıdır.' },
    },
  ];
  window.IS_CONTENT = { TASKS, MENTOR: 'Nermin Abla' };
})();
