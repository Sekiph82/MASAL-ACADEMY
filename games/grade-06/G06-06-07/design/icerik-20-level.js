// İÇERİK ARŞİVİ (20 level: ihtiyaçlar, metinler, kurallar). Durağan sahne düzeni için yazıldı; yeni oyunda yeniden kullanılacak. Oyun bu dosyayı yüklemez.
// İyilik Şehri (G06-06-07) — 20 işin içeriği (saf veri). Konumlar arka plan resminin yüzdesidir (1536×1024).
// Kavram tanımı alıntıları yalnız 1-4. işlerde (TDK, design/KAYNAK.md). “ours” cümleleri oyunun kendi cümlesidir. Ayet, hadis, dua yoktur.
(() => {
  // ---- kısa kurucular
  const Q = (id, q, a, note) => ({ id, q, a, note });
  const L = (id, x, y, label, note, asks) => ({ id, x, y, label, note, asks: asks || [] });
  const I = (id, label, art) => ({ id, label, art: art || `i-${id}` });
  const C = (id, label) => ({ id, label, card: true });
  const P = (id, x, y, label, more) => ({ id, x, y, label, ...more });
  const A = (spot, is, code, text, why) => ({ at: spot, is, code, text, why });
  const T = (item, into, code, text, why) => ({ item, in: into, code, text, why });
  const G = (text, why, poses, shows) => ({ text, why, poses: poses || {}, shows: shows || [] });
  const who = (id, name, art, x, y, h) => ({ id, name, art, x, y, h });
  const S = (art, x, y, h, front) => ({ art, x, y, h, front });
  const NERMIN = who('nermin', 'Nermin Abla', 'nermin-bak', 84, 78, 42);
  const wait = I('bekle', 'Yanında bekle', 'i-bekle');

  const TASKS = [];
  const task = (o) => TASKS.push(o);

  // ================= Bölüm 1 — Önce anla (bir nesne, bir yer) =================
  const s1 = [P('kisi', 40, 64, 'Rafet Dede’ye ver'), P('kapi', 14, 56, 'Kapısına götür'), P('yol', 62, 72, 'Kenara koy')];
  task({
    id: 'merdiven', title: 'Merdivenin önünde', place: 'Çınar Sokağı', bg: 'bg-street', phase: 'guided', act: 'Eksik olanı yerine götür', auto: true,
    actors: [who('dede', 'Rafet Dede', 'dede-bak', 30, 78, 44), NERMIN], home: [58, 80],
    card: { word: 'Saygı', def: 'Değeri, üstünlüğü, yaşlılığı, yararlılığı, kutsallığı dolayısıyla bir kimseye, bir şeye karşı dikkatli, özenli, ölçülü davranmaya sebep olan sevgi duygusu.', ours: 'Karşındakini küçük düşürmeden, onun yapabildiğine yer bırakarak davranmak da saygıdır.' },
    variants: [{
      intro: 'Rafet Dede pazardan dönmüş, evinin önünde duruyor. Dokunup bak, sor; sonra eksik olanı sürükle.',
      props: [S('i-elma', 40, 80, 11)],
      looks: [
        L('yer', 40, 80, 'Yerdekiler', 'Filenin sapı kopmuş; elmalar yere dağılmış.'),
        L('dede', 30, 58, 'Rafet Dede', 'Rafet Dede kollarını rahatça oynatıyor, eğilip elmalara bakıyor.', [
          Q('nasil', 'Size nasıl yardımcı olabilirim?', 'Kollarım sağlam evlat, yalnız filemin sapı koptu. Koyacak bir şeyim olsa kendim götürürüm.', 'Dede: “Koyacak bir şeyim olsa kendim götürürüm.”'),
          Q('yorgun', 'Çok mu yoruldunuz?', 'Yok canım, daha pazarın yarısını dolaşırım!', 'Dede yorulmadığını söylüyor.'),
        ]),
        L('ev', 12, 46, 'Evin kapısı', 'Evi hemen arkada; kapıya üç basamakla çıkılıyor.'),
      ],
      items: [I('torba', 'Bez torba'), I('araba', 'El arabası'), I('su', 'Su şişesi'), wait], spots: s1,
      need: ['nasil'], solve: [['torba', 'kisi']],
      rules: [
        T('torba', ['kisi', ''], 'E_ONUR', 'Torbayı sen doldurup götürdün. Rafet Dede arkandan bakakaldı: “Ben taşırdım ki...”', 'Dede taşıyabiliyordu; eksik olan yalnız bir kaptı.'),
        T('torba', ['kisi'], 'E_IHTIYAC', 'Elmalar hâlâ yerde. Rafet Dede’nin elinde onları koyacak bir şey yok.', 'Filenin sapı kopmuştu; gereken şey bir kaptı.'),
      ],
      good: G('Rafet Dede elmaları torbaya doldurdu, basamakları kendi çıktı. “Sağ ol evlat, tam da bu eksikti.”', 'Torbayı Dede’nin eline verdin; yapabildiği işi ona bıraktın.', { dede: 'dede-mutlu' }, [S('i-torba', 38, 79, 14)]),
      hints: ['Yerdekilere bak; sonra Dede’ye dokunup sor.', 'Dede ne istediğini kendisi söylüyor.'],
    }],
  });

  const s2 = [P('yan', 33, 60, 'Yanına, sessizce'), P('orta', 55, 56, 'Ortadan seslenerek'), P('alan', 76, 66, 'Oyun alanına')];
  const d2 = (v) => ({ props: [], items: [I('simit', 'Simidinin yarısı'), I('top', 'Top'), I('su', 'Su şişen'), I('bekle', 'Yanında otur, dinle', 'i-bekle')], spots: s2, ...v });
  task({
    id: 'teneffus', title: 'Teneffüste', place: 'Okul bahçesi', bg: 'bg-yard', phase: 'partial', act: 'Gerekeni, doğru biçimde götür', auto: true,
    actors: [who('deniz', 'Deniz', 'deniz-uzgun', 24, 68, 40)], home: [60, 80],
    card: { word: 'Merhamet', def: 'Bir kimsenin veya bir başka canlının karşılaştığı kötü durumdan dolayı duyulan üzüntü, acıma.', ours: 'Birinin zor durumunu fark edip ona uyan bir şey yapmaya yönelmektir.' },
    variants: [
      d2({
        intro: 'Sınıf arkadaşın Deniz teneffüste tek başına oturuyor.',
        props: [S('i-kap', 34, 76, 8)],
        looks: [
          L('yer', 34, 76, 'Bankın dibi', 'Yerde ters dönmüş bir beslenme kabı ve toza bulanmış bir sandviç var.'),
          L('yuz', 24, 48, 'Deniz', 'Deniz eliyle karnını tutuyor, arada kantine doğru bakıyor.', [
            Q('otur', 'Bir şey mi oldu? (yanına oturup, alçak sesle)', 'Beslenmem döküldü. Herkes duysun istemiyorum.', 'Deniz: “Beslenmem döküldü. Herkes duysun istemiyorum.”'),
          ]),
          L('alan', 76, 56, 'Oyun alanı', 'Oyun alanında sınıftakiler koşuşuyor; Deniz o yana bakmıyor.'),
        ],
        need: ['otur'], solve: [['simit', 'yan']],
        rules: [
          T('simit', ['yan', ''], 'E_ONUR', '“Deniz’in yemeği yokmuş!” gibi duyuldu; herkes dönüp baktı. Deniz kızardı: “Aç değilim!”', 'Deniz herkes duysun istemiyordu.'),
          T('simit', ['yan'], 'E_IHTIYAC', 'Deniz teşekkür etti ama karnı hâlâ guruldadı.', 'Deniz’in derdi yemeğinin dökülmesiydi.'),
        ],
        good: G('Simidin yarısını kimse görmeden uzattın. Deniz gülümsedi: “Yarın da benim elmalarım senin.”', 'Deniz açtı ve duyulmasını istemiyordu. İkisini birden gözettin.', { deniz: 'deniz-mutlu' }, [S('i-simit', 24, 55, 6, true)]),
        hints: ['Bankın dibine bak; sonra Deniz’e yanına oturup sor.', 'Deniz yalnız ne istediğini değil, nasıl istediğini de söyledi.'],
      }),
      d2({
        intro: 'Deniz bu hafta okulda yeni; teneffüste yine tek başına.',
        looks: [
          L('yer', 34, 76, 'Bankın dibi', 'Yere dökülen bir şey yok; Deniz’in beslenme kabı kapalı ve dolu.'),
          L('yuz', 24, 48, 'Deniz', 'Deniz’in gözü hep oyun alanında; top geldikçe doğrulup yine oturuyor.', [
            Q('otur', 'Bir şey mi oldu? (yanına oturup, alçak sesle)', 'Oyunu biliyorum ama kimseyi tanımıyorum.', 'Deniz: “Oyunu biliyorum ama kimseyi tanımıyorum.”'),
          ]),
          L('alan', 76, 56, 'Oyun alanı', 'Sınıftakiler top oynuyor; bir takımda bir kişi eksik.'),
        ],
        need: ['otur'], solve: [['top', 'yan']],
        rules: [
          T('top', ['yan', ''], 'E_ONUR', 'Ortadan bağırınca herkes Deniz’e baktı. Deniz başını öne eğdi.', 'Bir de herkesin önünde kalmak istemiyordu.'),
          T('top', ['yan'], 'E_IHTIYAC', 'Deniz baktı, sonra yine oyun alanına döndü.', 'Deniz’in eksiği yemek ya da su değil, arkadaştı.'),
        ],
        good: G('Topu yanına götürdün: “Takımda bir yer boş, gel.” Deniz ayağa kalktı.', 'Deniz’i yanına gidip oyuna çağırdın: eksik olan bir arkadaştı.', { deniz: 'deniz-top' }, [S('i-top', 32, 74, 9)]),
        hints: ['Oyun alanına bak; Deniz’in gözü nerede?', 'Onu oyuna katacak nesne hangisi, nereden söylemeli?'],
      }),
    ],
  });

  const s3 = [P('alt', 34, 66, 'Tezgâhın orada'), P('sacak', 70, 58, 'Kapının saçağında'), P('uzak', 56, 74, 'Yol kenarında')];
  const d3 = (v) => ({ items: [I('cagir', 'Nermin Abla’yı çağır', 'i-cagir'), I('bekle', 'Geri çekilip izle', 'i-bekle'), I('kucak', 'Kucağına al', 'i-kucak'), I('kutu', 'Havlulu kutu')], spots: s3, ...v });
  task({
    id: 'yagmur', title: 'Yağmurlu köşe', place: 'Pazar köşesi', bg: 'bg-rain', phase: 'independent', act: 'Halinden anla, uygun olanı yap', auto: true,
    actors: [who('kedi', 'Yavru', 'kedi-islak', 24, 76, 14), NERMIN], home: [52, 80],
    card: { word: 'Şefkat', def: 'Sevecenlik.', ours: 'Küçük ve savunmasız olana korkutmadan, koruyarak, yumuşak davranmaktır.' },
    variants: [
      d3({
        intro: 'Tezgâhın oradan ince bir miyavlama geliyor. Bu kez yol gösteren yok.',
        looks: [
          L('kedi', 24, 68, 'Yavru', 'Yavrunun tüyleri sırılsıklam, titriyor.'),
          L('sokak', 56, 62, 'Sokak', 'Sokağa uzun uzun baktın: görünürde başka kedi yok.'),
          L('tezgah', 16, 52, 'Tezgâhın altı', 'Tezgâhın altı rüzgâr almıyor ama yer ıslak.'),
          L('nermin', 84, 56, 'Nermin Abla', 'Nermin Abla dükkânın önünde; her şeyi görmüş gibi.', [Q('anne', 'Annesini gördünüz mü?', 'Sabahtan beri yalnız.', 'Nermin Abla: “Sabahtan beri yalnız.”')]),
        ],
        need: ['kedi'], solve: [['kutu', 'alt']],
        rules: [
          T('kutu', ['alt', ''], 'E_IHTIYAC', 'Kutu uzakta kaldı; yavru yağmurun altından oraya gidemedi.', 'Kuru yer yavrunun sığındığı köşede olmalıydı.'),
          T('kutu', ['alt'], 'E_IHTIYAC', 'Yavru hâlâ ıslak ve titriyor.', 'Üşüyen yavruya kuru, sıcak bir yer gerekiyordu.'),
        ],
        good: G('Yavru kutuya girdi, havluya sarılıp kurudu. Titremesi geçti.', 'Kutuyu yavrunun sığındığı köşeye koydun.', { kedi: 'kedi-kuru' }, [S('i-kutu', 24, 76, 20)]),
        hints: ['Yavruya yakından bak: tüyleri nasıl?', 'Kuru bir yer nereye konmalı?'],
      }),
      d3({
        intro: 'Yavru yine tezgâhın orada; biraz ötede bir şey kıpırdadı.',
        props: [],
        extra: [S('anne-kedi', 66, 66, 16)],
        looks: [
          L('kedi', 24, 68, 'Yavru', 'Yavrunun tüyleri kuru, karnı tok görünüyor.'),
          L('sokak', 66, 58, 'Köşenin ardı', 'Köşede yetişkin bir kedi duruyor; gözü yavruda, sana bakıp yaklaşamıyor.'),
          L('tezgah', 16, 52, 'Tezgâhın altı', 'Tezgâhın altı kuru ve rüzgâr almıyor.'),
          L('nermin', 84, 56, 'Nermin Abla', 'Nermin Abla köşeyi gösteriyor.', [Q('anne', 'Annesini gördünüz mü?', 'Demin yiyecek aramaya gitti, döner.', 'Nermin Abla: “Annesi döner.”')]),
        ],
        need: ['sokak'], solve: [['bekle', 'sacak']],
        rules: [
          T('bekle', ['alt', 'sacak', 'uzak'], 'E_BEKLE', 'Sen yaklaştıkça anne kedi geri kaçtı.', 'Annesi gelmek istiyordu; en iyi yardım geri çekilmekti.'),
          T('bekle', ['sacak'], 'E_BEKLE', 'Fazla yakında durdun; anne kedi yine yaklaşamadı.', 'Uzakta, sessizce beklemek gerekiyordu.'),
        ],
        good: G('Saçağın altına çekilip sessizce izledin. Anne kedi geldi, yavrusunu aldı.', 'Yavrunun ihtiyacı annesiydi; sen ona yol açtın.', { kedi: 'kedi-kuru' }, [S('anne-kedi', 32, 76, 16)]),
        hints: ['Köşenin ardına bak.', 'Kimi beklemek gerekiyor, nereden?'],
      }),
    ],
  });

  const s4 = [P('dip', 66, 60, 'Gövdesinin yanına'), P('cevre', 80, 74, 'Toprağın çevresine'), P('cesme', 14, 66, 'Çeşmenin yanına')];
  const d4 = (v) => ({ items: [I('kova', 'Sulama kabı'), I('kazik', 'Kazık ve ip'), I('cit', 'Küçük çit'), I('bekle', 'Bir süre bekle', 'i-bekle')], spots: s4, ...v });
  task({
    id: 'fidan', title: 'Meydandaki fidan', place: 'Şehir meydanı', bg: 'bg-square', phase: 'transfer', act: 'Konuşamayan fidanı oku', auto: true,
    actors: [who('fidan', 'Fidan', 'fidan-kuru', 66, 74, 40), NERMIN], home: [42, 82],
    card: { word: 'Sevgi', def: 'İnsanı bir şeye veya bir kimseye karşı yakın ilgi ve bağlılık göstermeye yönelten duygu; muhabbet.', ours: 'Sevdiğin şeyle ilgilenir, derdini anlamak için yakından bakarsın.' },
    variants: [
      d4({
        intro: 'Meydana dikilen genç fidanın bir derdi var gibi. O konuşamaz.',
        looks: [
          L('toprak', 62, 75, 'Toprak', 'Toprak çatlamış, parmağınla bastığında toz oluyor.'),
          L('yuz', 62, 44, 'Yapraklar', 'Yapraklar sarkmış ve solgun.'),
          L('govde', 72, 60, 'Gövde', 'Gövde dik duruyor, kırık yok.'),
          L('nermin', 84, 56, 'Nermin Abla', 'Nermin Abla meydanı süpürüyor.', [Q('nermin', 'En son ne zaman sulandı?', 'Günlerdir kimse sulamadı.', 'Nermin Abla: “Günlerdir kimse sulamadı.”')]),
        ],
        need: ['toprak'], solve: [['kova', 'dip']],
        rules: [
          T('kova', ['dip', 'cevre', ''], 'E_IHTIYAC', 'Su çeşmenin yanında kaldı; fidanın toprağı hâlâ kuru.', 'Su fidanın köküne ulaşmalı.'),
          T('kova', ['dip', 'cevre'], 'E_IHTIYAC', 'Toprak hâlâ çatlak; yapraklar daha da sarktı.', 'Fidan susuzdu.'),
        ],
        good: G('Toprak suyu içti. Akşama doğru yapraklar doğruldu.', 'Fidan susuzdu; köküne su verdin.', { fidan: 'fidan-iyi' }, [S('i-kova', 76, 76, 12, true)]),
        hints: ['Toprağa dokun.', 'Fidanın eksiği ne; köküne nasıl ulaşır?'],
      }),
      d4({
        intro: 'Rüzgârlı bir geceden sonra fidan yine dertli görünüyor.',
        actorArt: { fidan: 'fidan-yatik' },
        looks: [
          L('toprak', 62, 75, 'Toprak', 'Toprak koyu ve nemli.'),
          L('yuz', 62, 44, 'Yapraklar', 'Yapraklar yeşil ama bir yana yatmış.'),
          L('govde', 72, 60, 'Gövde', 'Yanındaki destek kazığı kırılmış; gövde sallanıyor.'),
          L('nermin', 84, 56, 'Nermin Abla', 'Nermin Abla devrilen sandalyeleri topluyor.', [Q('nermin', 'Gece ne oldu?', 'Çok sert rüzgâr esti.', 'Nermin Abla: “Gece çok sert rüzgâr esti.”')]),
        ],
        need: ['govde'], solve: [['kazik', 'dip']],
        rules: [
          T('kazik', ['dip', ''], 'E_IHTIYAC', 'Kazık gövdeden uzakta kaldı; fidan hâlâ sallanıyor.', 'Destek gövdenin hemen yanında olmalı.'),
          T('kazik', ['dip'], 'E_IHTIYAC', 'Fidan yine yana yattı.', 'Kırılan şey desteğiydi.'),
        ],
        good: G('Yeni kazığı çakıp gövdeyi gevşekçe bağladın. Fidan dik duruyor.', 'Kırılan desteği gövdenin yanına yeniledin.', { fidan: 'fidan-iyi' }, [S('i-kazik', 71, 72, 20, true)]),
        hints: ['Gövdeye ve yanına bak.', 'Onu dik tutacak şey nerede durmalı?'],
      }),
    ],
  });

  // ================= Bölüm 2 — Adını koy =================
  const s5 = [P('sol', 24, 66, 'Sol yer'), P('orta', 44, 70, 'Orta yer'), P('sag', 66, 66, 'Sağ yer')];
  const d5 = (v) => ({ spots: s5, ...v });
  task({
    id: 'fotograf', title: 'Fotoğraf günü', place: 'Şehir meydanı', bg: 'bg-square', phase: 'partial', act: 'Kareyi kur, fotoğrafı çek', go: 'Fotoğrafı çek',
    actors: [who('nermin', 'Nermin Abla', 'nermin-selam', 86, 76, 40)], home: [10, 80], frame: true,
    card: { word: 'Saygı', ours: 'Kimse darda değilken de, birinin isteğini gözetmek saygıdır.' },
    variants: [
      d5({
        intro: 'Mahalle albümüne “kimse darda değil, herkes saygı görüyor” karesi lazım. Üç yeri doldur.',
        items: [I('dede', 'Rafet Dede', 'dede-mutlu'), I('sevim', 'Sevim Hanım', 'sevim-sakin'), I('sandalye', 'Sandalye'), I('dedeus', 'Üzgün Dede', 'dede-kirgin'), I('elma', 'Dağılan elmalar')],
        looks: [
          L('album', 56, 42, 'Albüm notu', 'Albüm notu: “Karede kimse zorda görünmesin.”'),
          L('nermin', 86, 52, 'Nermin Abla', 'Nermin Abla makineyi hazırlıyor.', [
            Q('dede', 'Rafet Dede nasıl durmak istiyor?', 'Uzun süre ayakta duramıyormuş; yanında bir sandalye olsun dedi.', 'Rafet Dede yanında bir sandalye istiyor.'),
            Q('sevim', 'Sevim Hanım nerede durmak istiyor?', 'Ortada olsun; kenarda kalınca görünmüyorum, dedi.', 'Sevim Hanım ortada durmak istiyor.'),
          ]),
        ],
        need: ['dede', 'sevim'], solve: [['dede', 'sag'], ['sevim', 'orta'], ['sandalye', 'sol']],
        rules: [
          T('dedeus', [''], 'E_ONUR', 'Fotoğrafta Dede küskün çıktı; kimse o kareyi albüme koymak istemedi.', 'İnsanı zor ya da kırgın hâlinde sergilemek onu küçültür.'),
          T('elma', [''], 'E_IHTIYAC', 'Karede dağılan elmalar var; “önce şunları toplasak” dediler.', 'Bu karede kimsenin darda olmaması istenmişti.'),
          A('orta', ['sevim'], 'E_ONUR', 'Sevim Hanım kenarda yarım çıktı.', 'Sevim Hanım ortada durmak istediğini söylemişti.'),
          T('dede', ['sol', 'sag'], 'E_IHTIYAC', 'Karede Rafet Dede yok.', 'Albümde iki komşu da olacaktı.'),
          T('sandalye', ['sol', 'sag'], 'E_IHTIYAC', 'Dede ayakta beklemekten yoruldu, fotoğraf bulanık çıktı.', 'Sandalye istemişti.'),
        ],
        good: G('Klik! Sevim Hanım ortada, Rafet Dede’nin sandalyesi yanında. İkisi de gülüyor.', 'İki komşunun da isteğine yer açtın; karede kimse zorda değil.', {}, []),
        hints: ['Nermin Abla’ya iki komşunun ne istediğini sor.', 'Zorda görünen kareleri tepsiye geri koy.'],
      }),
      d5({
        intro: 'Yeni kare: Hasan Usta ile Leyla. Yine kimse darda görünmeyecek.',
        items: [I('hasan', 'Hasan Usta', 'hasan-sepet'), I('leyla', 'Leyla abla', 'leyla-gulen'), I('leylau', 'Kaybolmuş Leyla', 'leyla-saskin'), I('sepet', 'Ustanın sepeti', 's-sepet'), I('bulut', 'Yağmur bulutu')],
        looks: [
          L('album', 56, 42, 'Albüm notu', 'Albüm notu: “Herkes emeğiyle görünsün.”'),
          L('nermin', 86, 52, 'Nermin Abla', 'Nermin Abla makineyi siliyor.', [
            Q('dede', 'Hasan Usta nasıl görünmek istiyor?', 'Ördüğü sepet de karede olsun, dedi.', 'Hasan Usta sepetiyle görünmek istiyor.'),
            Q('sevim', 'Leyla abla nasıl görünmek istiyor?', 'Ustanın solunda değil sağında; sol kulağım az işitiyor, dedi.', 'Leyla, ustanın sağındaki yerde durmak istiyor.'),
          ]),
        ],
        need: ['dede', 'sevim'], solve: [['hasan', 'orta'], ['leyla', 'sag'], ['sepet', 'sol']],
        rules: [
          T('leylau', [''], 'E_ONUR', 'Leyla abla şaşkın hâlinin basılmasını istemedi.', 'Birini zorlandığı anda göstermek onu utandırır.'),
          T('bulut', [''], 'E_IHTIYAC', 'Karenin üstüne bulut çöktü, herkes kaçıştı.', 'Bu karede kimse darda olmayacaktı.'),
          T('hasan', ['sol', 'orta'], 'E_IHTIYAC', 'Usta karede yanlış yerde; Leyla’ya sağında yer kalmadı.', 'Leyla ustanın sağında durmak istiyordu.'),
          T('leyla', ['orta', 'sag'], 'E_IHTIYAC', 'Leyla abla karede yok ya da solda kaldı, konuşulanı duyamadı.', 'Ustanın sağında durmak istiyordu.'),
          T('sepet', ['sol', 'orta', 'sag'], 'E_ONUR', 'Usta “Emeğim görünmedi” dedi.', 'Usta sepetiyle görünmek istiyordu.'),
          A('sag', ['leyla'], 'E_IHTIYAC', 'Leyla ustanın sağında değil.', 'İsteği buydu.'),
        ],
        good: G('Klik! Usta sepetiyle, Leyla abla onun sağında gülümsüyor.', 'Herkesi emeği ve isteğiyle gösterdin.', {}, []),
        hints: ['Albüm notunu ve iki isteği oku.', 'Sağ yer kimin olmalı?'],
      }),
    ],
  });

  const s6 = [P('bir', 20, 70, 'Solda'), P('iki', 36, 76, 'Yavrunun yanı'), P('uc', 52, 62, 'Yavrunun üstü'), P('dort', 66, 74, 'Sağda')];
  const d6 = (v) => ({ spots: s6, ...v });
  task({
    id: 'kare', title: 'Bir parçayı çıkar', place: 'Pazar köşesi', bg: 'bg-rain', phase: 'independent', act: 'Zorluğu çıkar, sevgi kalsın', go: 'Kareyi göster',
    actors: [NERMIN], home: [8, 82], frame: true,
    card: { word: 'Merhamet ve sevgi', ours: 'Ortada zor bir durum varsa merhamet ona yönelir; zorluk yokken de sevgi sürer.' },
    variants: [
      d6({
        intro: 'Bu karede bir zorluk var. Yalnız zorluğu çıkar; geriye güzel olan her şey kalsın.',
        items: [I('kedi', 'Yavru', 'kedi-kuru'), I('kase', 'Temiz su'), I('bulut', 'Yağmur bulutu'), I('ip', 'Dolanmış ip')],
        start: { kedi: 'iki', kase: 'dort', bulut: 'uc', ip: 'bir' },
        props: [],
        looks: [
          L('bulut', 52, 42, 'Bulut', 'Bulut tam yavrunun üstüne yağıyor.'),
          L('ip', 14, 58, 'İp', 'İp yavrunun arka ayağına kadar uzanıyor, dolanmış.'),
          L('kase', 76, 70, 'Su kabı', 'Kapta temiz su var; kimseye zararı yok.'),
          L('nermin', 84, 54, 'Nermin Abla', 'Nermin Abla kareye bakıyor.', [Q('nermin', 'Burada kim zorda?', 'Yavruya bak: onu ne sıkıntıya sokuyor?', 'Nermin Abla: “Yavruyu ne sıkıntıya sokuyor, ona bak.”')]),
        ],
        need: ['bulut', 'ip'], solve: [['bulut', ''], ['ip', '']],
        rules: [
          T('bulut', [''], 'E_IHTIYAC', 'Yavru hâlâ ıslanıyor.', 'Yağmur bir zorluktu.'),
          T('ip', [''], 'E_IHTIYAC', 'Yavrunun ayağı hâlâ ipte.', 'Dolanmış ip bir zorluktu.'),
          T('kedi', ['iki'], 'E_BEKLE', 'Yavruyu kareden çıkardın; artık sevilecek kimse kalmadı.', 'Zorluğu çıkaracaktın, canlıyı değil.'),
          T('kase', ['dort'], 'E_IHTIYAC', 'Su kabı gitti; yavru susadı.', 'Su zorluk değil, bakımın parçasıydı.'),
        ],
        good: G('Yağmur dindi, ip çözüldü. Kalan karede yavru rahat, suyu yanında.', 'Zorluk kalkınca merhamet isteyen şey bitti; sevgi ve bakım sürdü.'),
        hints: ['Her parçaya dokunup bak: hangisi yavruyu sıkıntıya sokuyor?', 'İki parça zorluk çıkarıyor.'],
      }),
      d6({
        intro: 'Yeni kare: fidanın karesinde de zorluklar var. Yalnız onları çıkar.',
        items: [I('fide', 'Genç fidan'), I('kova', 'Sulama kabı'), I('supurge', 'Fidana dayalı süpürge'), I('parca', 'Kırık saksı parçaları')],
        start: { fide: 'iki', kova: 'dort', supurge: 'uc', parca: 'bir' },
        looks: [
          L('bulut', 52, 42, 'Süpürge', 'Süpürge fidana dayanmış, onu eğiyor.'),
          L('ip', 14, 58, 'Parçalar', 'Keskin parçalar fidanın köküne değiyor; çocuklar da buradan geçiyor.'),
          L('kase', 76, 70, 'Sulama kabı', 'Kap fidanın suyu için orada.'),
          L('nermin', 84, 54, 'Nermin Abla', 'Nermin Abla bahçeye bakıyor.', [Q('nermin', 'Fidan büyüyebilir mi?', 'Onu eğen ve kesen şeyler giderse büyür.', 'Nermin Abla: “Onu eğen ve kesen şeyler giderse büyür.”')]),
        ],
        need: ['bulut', 'ip'], solve: [['supurge', ''], ['parca', '']],
        rules: [
          T('supurge', [''], 'E_IHTIYAC', 'Fidan hâlâ süpürgenin altında eğik.', 'Süpürge bir zorluktu.'),
          T('parca', [''], 'E_IHTIYAC', 'Keskin parçalar hâlâ kökün yanında.', 'Kırık parçalar bir zorluktu.'),
          T('fide', ['iki'], 'E_BEKLE', 'Fidanı kaldırdın; korunacak canlı kalmadı.', 'Zorluğu çıkaracaktın, canlıyı değil.'),
          T('kova', ['dort'], 'E_IHTIYAC', 'Suyu götürdün; fidan susuz kalacak.', 'Sulama kabı bakımın parçasıydı.'),
        ],
        good: G('Süpürge ve parçalar gitti. Fidan doğruldu, suyu yanında.', 'Zorlukları kaldırdın; geriye ilgi ve sevgi kaldı.'),
        hints: ['Hangi iki parça fidana zarar veriyor?', 'Su kabı zarar veriyor mu?'],
      }),
    ],
  });

  const s7 = [P('a1', 16, 70, '1.'), P('a2', 34, 70, '2.'), P('a3', 52, 70, '3.'), P('a4', 70, 70, '4.')];
  const d7 = (v) => ({ spots: s7, ...v });
  const steps = (ids, items, fail) => ids.map((id, i) => A(`a${i + 1}`, [id], 'E_SIRA', fail[i], 'Sıra önemliydi: her adım bir sonrakinin yolunu açıyor.'));
  task({
    id: 'saksi', title: 'Kimse görmedi', place: 'Çınar Sokağı', bg: 'bg-street', phase: 'independent', act: 'Zararı onarmanın adımlarını diz', go: 'Adımları yap',
    actors: [who('sevim', 'Sevim Hanım', 'sevim-sakin', 84, 74, 36)], home: [8, 82],
    card: { word: 'Vicdan', ours: 'Kimse görmese de yaptığın zararı bilmek ve onu gidermek istemektir.' },
    variants: [
      d7({
        intro: 'Topun Sevim Hanım’ın saksısını devirdi. Kimse görmedi. Ne yapacaksan adım adım diz.',
        items: [I('supurge', 'Parçaları topla'), I('saksi', 'Yeni saksı ve toprak'), I('cicek', 'Çiçeği dik'), I('soyle', 'Sevim Hanım’a anlat', 'i-cagir'), I('parca', 'Parçaları çalının ardına it')],
        props: [S('i-parca', 40, 82, 12)],
        looks: [
          L('parca', 40, 80, 'Kırık saksı', 'Parçalar keskin; yoldan küçük çocuklar da geçiyor.'),
          L('cicek', 50, 80, 'Çiçek', 'Çiçeğin kökü sağlam ama açıkta, kurumaya başlayacak.'),
          L('sevim', 84, 56, 'Sevim Hanım’ın penceresi', 'Sevim Hanım içeride; saksıyı henüz görmedi.', [Q('sever', 'Bu çiçek sizin için önemli mi?', 'Onu annemin bahçesinden getirmiştim.', 'Sevim Hanım: “Onu annemin bahçesinden getirmiştim.”')]),
        ],
        need: ['parca', 'cicek'], solve: [['supurge', 'a1'], ['saksi', 'a2'], ['cicek', 'a3'], ['soyle', 'a4']],
        rules: [
          T('parca', [''], 'E_ONUR', 'Parçalar gizlendi; akşam küçük bir çocuk elini kesiyordu. Sevim Hanım çiçeğini aradı.', 'Saklamak zararı gidermez.'),
          ...steps(['supurge', 'saksi', 'cicek', 'soyle'], null, ['Keskin parçalar ortada dururken başka işe başladın; biri basacaktı.', 'Saksı hazır değilken çiçeğin konacağı yer yok.', 'Çiçek dikilmeden kökü kurudu.', 'Sevim Hanım olanı başkasından duydu ve üzüldü.']),
        ],
        good: G('Yol temiz, çiçek yeni saksısında. Kapıyı çalıp olanı anlattın. “Doğrusunu senden duymak iyi oldu.”', 'Zararı giderdin ve sahibine anlattın.', { sevim: 'sevim-sakin' }, [S('i-cicek', 60, 80, 14)]),
        hints: ['Önce tehlikeli olan ne, ona bak.', 'En son adım: sahibi öğrensin.'],
      }),
      d7({
        intro: 'Koşarken Sevim Hanım’ın çamaşır sepetini çamura devirdin. Kimse görmedi.',
        items: [I('topla', 'Çamaşırları topla', 'i-torba'), I('su', 'Çamuru durula'), I('soyle', 'Sevim Hanım’a anlat', 'i-cagir'), I('ip', 'İpe as'), I('parca', 'Sepeti çalının ardına it')],
        props: [S('i-torba', 40, 82, 12)],
        looks: [
          L('parca', 40, 80, 'Sepet', 'Temiz çamaşırlar çamura değmiş.'),
          L('cicek', 56, 72, 'Çamaşır ipi', 'İp boş; güneş var, ıslanan şey burada kurur.'),
          L('sevim', 84, 56, 'Sevim Hanım’ın penceresi', 'Sevim Hanım içeride; olanı görmedi.', [Q('sever', 'Bugün bu çamaşırlar lazım mı?', 'Akşama kızımın gömleği lazım.', 'Sevim Hanım: “Akşama kızımın gömleği lazım.”')]),
        ],
        need: ['parca', 'sever'], solve: [['soyle', 'a1'], ['topla', 'a2'], ['su', 'a3'], ['ip', 'a4']],
        rules: [
          T('parca', [''], 'E_ONUR', 'Akşam gömlek çamurun içinde bulundu.', 'Saklamak zararı gidermez.'),
          ...steps(['soyle', 'topla', 'su', 'ip'], null, ['Sevim Hanım bilmeden deterjanlı suyu başka işe kullandı; gömlek akşama yetişmedi.', 'Çamaşırlar çamurda beklerken leke işledi.', 'Kirli kirli astın; çamur kurudu kaldı.', 'Yıkanan çamaşır kapta kaldı, akşama kurumadı.']),
        ],
        good: G('Hemen anlattın, birlikte topladınız, duruladın, astın. Gömlek akşama hazır.', 'Gömlek akşama lazımdı: önce haber verdin, sonra onardınız.', { sevim: 'sevim-sakin' }),
        hints: ['Akşama ne lazım? Sevim Hanım’a sor.', 'Vakit dar: kimin bilmesi gerek?'],
      }),
    ],
  });

  const s8 = [P('tek', 20, 60, 'Tek başıma', { cap: 5 }), P('komsu', 47, 56, 'Komşularla birlikte', { cap: 5 }), P('buyuk', 74, 60, 'Bir yetişkine haber', { cap: 5 })];
  const d8 = (cards, rules, v) => ({ spots: s8, items: cards, rules, solve: rules.map((r) => [r.item, r.in[0]]), ...v });
  const sortRule = (id, into, text, why) => T(id, [into], 'E_IHTIYAC', text, why);
  task({
    id: 'pano', title: 'Mahalle panosu', place: 'Şehir meydanı', bg: 'bg-square', phase: 'independent', act: 'Her isteği doğru yola koy', go: 'Panoyu as',
    actors: [NERMIN], home: [8, 82],
    card: { word: 'Birlikte iyilik', ours: 'Bazı iyilikleri tek başına, bazılarını birlikte yaparsın; tehlikeli olanda yetişkine haber verirsin.' },
    variants: [
      d8([C('mektup', 'Komşunun düşen mektubunu vermek'), C('duvar', 'Uzun bahçe duvarını boyamak'), C('tel', 'Yola sarkan elektrik teli'), C('kapi', 'Arkandan gelene kapıyı tutmak'), C('sofra', 'Yüz kişilik mahalle yemeği')], [
        sortRule('mektup', 'tek', 'Mektup için herkesi topladın; sahibi günlerce bekledi.', 'Bunu hemen tek başına yapabilirdin.'),
        sortRule('duvar', 'komsu', 'Duvarın yarısı bile boyanmadan akşam oldu, ya da büyükler boyarken sen baktın.', 'Büyük iş birlikte yapılır.'),
        sortRule('tel', 'buyuk', 'Tele yaklaşmaya kalktınız; Nermin Abla koşup durdurdu.', 'Elektrik teline dokunulmaz; yetişkine haber verilir.'),
        sortRule('kapi', 'tek', 'Kapı için toplantı beklerken komşu kolilerle kapıda kaldı.', 'Küçük iyilik hemen yapılır.'),
        sortRule('sofra', 'komsu', 'Tek kişiyle yemek yetişmedi.', 'Yüz kişilik sofra ortak iştir.'),
      ], {
        intro: 'Panoda beş istek var. Her kartı yapılacağı yola sürükle.',
        looks: [L('nermin', 84, 56, 'Nermin Abla', 'Nermin Abla panoyu tutuyor.', [Q('tehlike', 'Hangi işe biz dokunmayız?', 'Elektrik, ateş, derin su: büyüğe haber.', 'Nermin Abla: “Elektrik, ateş, derin su: büyüğe haber.”'), Q('buyukis', 'Hangi iş tek kişiye büyük gelir?', 'Kaç el gerekiyor, ona bak.', 'Nermin Abla: “Kaç el gerekiyor, ona bak.”')]),
          L('pano', 47, 40, 'Pano', 'Panoda üç yol çizili: tek başıma, birlikte, yetişkine haber.')],
        need: ['tehlike'], good: G('Her istek yoluna girdi: mektup verildi, duvar boyanıyor, ekip tele karşı arandı.', 'Kimi işi kendin, kimini birlikte, tehlikeliyi yetişkinle çözdün.'),
        hints: ['Nermin Abla’ya sor.', 'Tehlike var mı; kaç kişi gerek?'],
      }),
      d8([C('cop', 'Yerdeki kâğıdı çöpe atmak'), C('dere', 'Dere kıyısına birlikte fidan dikmek'), C('kuyu', 'Kapağı açık kalmış kuyu'), C('yer', 'Otobüste yer vermek'), C('kitap', 'Mahalle kitaplığı kurmak')], [
        sortRule('cop', 'tek', 'Bir kâğıt için ekip beklendi; kâğıt rüzgârla uçtu.', 'Bunu kendin yapabilirdin.'),
        sortRule('dere', 'komsu', 'Tek başına üç fidan dikebildin; kıyı yine boş.', 'Kıyı boyu fidan ortak iştir.'),
        sortRule('kuyu', 'buyuk', 'Kapağı kapatmaya yaklaştınız; bu çok tehlikeliydi.', 'Açık kuyuya yaklaşılmaz; yetişkine haber verilir.'),
        sortRule('yer', 'tek', 'Toplantı yapılana dek yolcu ayakta kaldı.', 'Yer vermek hemen yapılır.'),
        sortRule('kitap', 'komsu', 'Tek başına üç kitapla kitaplık olmadı.', 'Kitaplık ortak iştir.'),
      ], {
        intro: 'Yeni istekler geldi. Yine her kartın yolunu seç.',
        looks: [L('nermin', 84, 56, 'Nermin Abla', 'Nermin Abla yeni kartları veriyor.', [Q('tehlike', 'Hangi işe biz dokunmayız?', 'Düşme, boğulma, yanma tehlikesi varsa büyüğe haber.', 'Nermin Abla: “Tehlike varsa büyüğe haber.”')]),
          L('pano', 47, 40, 'Pano', 'Panoda üç yol çizili.')],
        need: ['tehlike'], good: G('Kâğıt çöpte, fidanlar dikiliyor, kuyu için yetkili çağrıldı.', 'İşin büyüklüğüne ve tehlikesine göre yol seçtin.'),
        hints: ['Tehlikeli olanı bul.', 'Bir kişinin yetmediği iş hangisi?'],
      }),
    ],
  });

  // ================= Bölüm 3 — Birlikte =================
  const s9 = [P('alt', 38, 78, 'Alt basamak', { turn: 2 }), P('orta', 46, 68, 'Basamakların üstü', { turn: 2 }), P('yan', 68, 74, 'Kenar', { turn: 2 })];
  const d9 = (v) => ({ spots: s9, ...v });
  task({
    id: 'rampa', title: 'Rampa', place: 'Sevim Hanım’ın kapısı', bg: 'bg-ramp', phase: 'transfer', act: 'Tahtayı yerleştir, yönünü çevir', go: 'Rampayı dene',
    actors: [who('sevim', 'Sevim Hanım', 'sevim-sakin', 80, 80, 40)], home: [14, 82], turnNames: ['boylamasına', 'enine'],
    card: { word: 'Karşılıklı iyilik', ours: 'Yardım alan da yardım eder: Sevim Hanım sana uçurtma dikmeyi gösterdi.' },
    variants: [
      d9({
        intro: 'Sevim Hanım tekerlekli sandalyesiyle kapısına çıkamıyor. Tahtayı koy; dokununca döner.',
        items: [I('tahta', 'Uzun, oluklu tahta'), I('ince', 'Kısa, kaygan tahta'), I('tabure', 'Tabure'), I('cit', 'Kenar korkuluğu')],
        looks: [
          L('basamak', 50, 56, 'Basamaklar', 'Üç basamak var; en alttan kapıya kadar uzun bir yol.'),
          L('sevim', 80, 58, 'Sevim Hanım', 'Sevim Hanım tekerleklerine bakıyor.', [Q('nasil', 'Nasıl bir rampa rahat olur?', 'Kaymasın, ortadan çıksın; sağ kenarda da tutunacak korkuluk olsun.', 'Sevim Hanım: “Kaymasın; kenarda korkuluk olsun.”')]),
        ],
        need: ['basamak', 'nasil'], solve: [['tahta', 'orta', 0], ['cit', 'yan', 0]],
        rules: [
          T('tahta', ['orta'], 'E_IHTIYAC', 'Tekerlek basamağa takıldı: tahta basamakların üstünü örtmüyor.', 'Üç basamağın üstüne uzun ve oluklu tahta gerekiyordu.'),
          { at: 'orta', is: ['tahta'], rot: [0], code: 'E_IHTIYAC', text: 'Tahta enine durdu; tekerlek çıkacak yol bulamadı.', why: 'Rampa kapıya doğru, boylamasına uzanmalı.' },
          A('yan', ['cit'], 'E_IHTIYAC', 'Yarı yolda sandalye kenara kaydı; tutunacak yer yoktu.', 'Sevim Hanım kenarda korkuluk istemişti.'),
          { at: 'yan', is: ['cit'], rot: [0], code: 'E_IHTIYAC', text: 'Korkuluk yolu kesti.', why: 'Korkuluk yol boyunca durmalı; dokunup çevir.' },
          T('ince', [''], 'E_IHTIYAC', 'Kaygan tahtada tekerlek patinaj yaptı.', 'Sevim Hanım kaymasın demişti.'),
        ],
        good: G('Sevim Hanım rampadan kendi çıktı. Sonra sana yırtık uçurtmanı nasıl dikeceğini gösterdi.', 'Ölçüye ve isteğine uyan rampayı kurdun.', { sevim: 'sevim-ucurtma' }),
        hints: ['Basamaklara bak, Sevim Hanım’a sor.', 'Uzun tahta boylamasına, korkuluk yol boyunca.'],
      }),
      d9({
        intro: 'Arka bahçede yalnız tek alçak eşik var ve yanında çiçekler. Yine Sevim Hanım geçecek.',
        items: [I('tahta', 'Uzun, oluklu tahta'), I('ince', 'Kısa, kaygan tahta'), I('tabure', 'Tabure'), I('cit', 'Kenar korkuluğu')],
        looks: [
          L('basamak', 40, 76, 'Eşik', 'Yalnız bir alçak eşik var; uzun tahta çiçek yatağına taşar.'),
          L('sevim', 80, 58, 'Sevim Hanım', 'Sevim Hanım eşiği gösteriyor.', [Q('nasil', 'Buraya nasıl bir şey koyalım?', 'Kısa olsun, çiçeklerim ezilmesin; üstüne kum serpersek kaymaz. Korkuluk istemez.', 'Sevim Hanım: “Kısa olsun; çiçekler ezilmesin; korkuluk istemez.”')]),
        ],
        need: ['basamak', 'nasil'], solve: [['ince', 'alt', 0]],
        rules: [
          T('tahta', [''], 'E_IHTIYAC', 'Uzun tahta çiçek yatağının üstüne yattı.', 'Kısa bir parça istenmişti.'),
          T('cit', [''], 'E_ONUR', 'Sevim Hanım: “Korkuluk istemez demiştim, geçemiyorum.”', 'İstemediği yardım yolunu daralttı.'),
          T('ince', ['alt'], 'E_IHTIYAC', 'Tekerlek eşikte kaldı.', 'Kısa tahta eşiğin üstüne konmalı.'),
          { at: 'alt', is: ['ince'], rot: [0], code: 'E_IHTIYAC', text: 'Tahta enine durdu, tekerlek sığmadı.', why: 'Geçiş yönünde durmalı.' },
        ],
        good: G('Kum serptiğiniz kısa tahtadan rahatça geçti; çiçekleri yerinde.', 'Bu kez ihtiyaç başkaydı; sorup ona göre kurdun.', { sevim: 'sevim-ucurtma' }),
        hints: ['Sevim Hanım bu kez ne istemiyor?', 'Kısa tahta, eşiğe, geçiş yönünde.'],
      }),
    ],
  });

  const s10 = [P('sol', 18, 74, 'Taş duvarın dibi', { turn: 3, cap: 2 }), P('orta', 46, 68, 'Ortalık', { turn: 3, cap: 2 }), P('sag', 78, 74, 'Kulübe duvarının dibi', { turn: 3, cap: 2 })];
  const d10 = (v) => ({ spots: s10, items: [I('yuva', 'Kedi evi', 'kedi-evi'), { ...I('havlu', 'Kuru havlu', 'i-kutu'), flat: true }, { ...I('tabure', 'Tabure'), flat: true }, { ...I('bulut', 'Açık su kabı', 'i-kase'), flat: true }], ...v });
  task({
    id: 'ruzgar', title: 'Rüzgârlı gece', place: 'Arka avlu', bg: 'bg-night', phase: 'transfer', act: 'Rüzgârı oku, yuvayı koy, kapısını çevir', go: 'Geceye bırak',
    actors: [who('kedi', 'Yavru', 'kedi-islak', 58, 80, 12)], home: [32, 82], turnNames: ['kapısı sağa', 'kapısı öne', 'kapısı sola'],
    card: { word: 'Koruyup kollamak', ours: 'Konuşamayan bir canlının ihtiyacını rüzgârdan, izden, halinden okuyabilirsin.' },
    variants: [
      d10({
        intro: 'Gece rüzgâr çıkacak. Yavrunun evini nereye, kapısı hangi yana koyacaksın?',
        looks: [
          L('camasir', 46, 46, 'Çamaşırlar', 'Çamaşırlar sağa doğru savruluyor: rüzgâr soldan esiyor.'),
          L('yaprak', 30, 76, 'Yapraklar', 'Yapraklar sağ köşeye, kulübe duvarının dibine yığılıyor.'),
          L('kedi', 58, 72, 'Yavru', 'Yavru tüylerini kabartmış; kuru ve kuytu bir yer arıyor.'),
        ],
        need: ['camasir'], solve: [['yuva', 'sag', 0], ['havlu', 'sag', 1]],
        rules: [
          T('yuva', ['sag'], 'E_IHTIYAC', 'Rüzgâr yuvayı salladı; yavru içine girmedi.', 'Rüzgâr soldan esiyor; kuytu köşe sağdaki duvarın dibiydi.'),
          { at: 'sag', is: ['yuva'], rot: [0], code: 'E_IHTIYAC', text: 'Rüzgâr kapıdan içeri doldu.', why: 'Kapı rüzgârın geldiği yana bakmamalı.' },
          T('havlu', ['sag'], 'E_IHTIYAC', 'Yuvanın içi soğuk ve nemli kaldı.', 'Kuru havlu yuvanın olduğu yerde olmalıydı.'),
          T('bulut', [''], 'E_IHTIYAC', 'Su kabı rüzgârda devrildi, yer buz gibi oldu.', 'Bu gece gereken kuru ve kuytu bir yerdi.'),
        ],
        good: G('Yuva kuytuda, kapısı rüzgâra arkasını döndü. Yavru içinde kıvrıldı.', 'Rüzgârın yönünü okuyup yuvayı ona göre koydun.', { kedi: 'kedi-kuru' }),
        hints: ['Çamaşırlar ne yana savruluyor?', 'Kapı rüzgâra bakmasın.'],
      }),
      d10({
        intro: 'Bu gece rüzgâr başka yandan esiyor. Eski yere güvenme.',
        looks: [
          L('camasir', 46, 46, 'Çamaşırlar', 'Çamaşırlar sola doğru savruluyor: rüzgâr sağdan esiyor.'),
          L('yaprak', 30, 76, 'Yapraklar', 'Yapraklar sol köşeye, taş duvarın dibine yığılıyor.'),
          L('kedi', 58, 72, 'Yavru', 'Yavru sol duvara doğru sokuluyor.'),
        ],
        need: ['camasir'], solve: [['yuva', 'sol', 2], ['havlu', 'sol', 1]],
        rules: [
          T('yuva', ['sol'], 'E_IHTIYAC', 'Rüzgâr yuvayı dövdü; yavru dışarıda kaldı.', 'Rüzgâr sağdan esiyor; kuytu yer soldaki duvar dibiydi.'),
          { at: 'sol', is: ['yuva'], rot: [2], code: 'E_IHTIYAC', text: 'Rüzgâr kapıdan içeri doldu.', why: 'Kapı rüzgârın geldiği yana bakmamalı.' },
          T('havlu', ['sol'], 'E_IHTIYAC', 'Yuvanın içi nemli kaldı.', 'Kuru havlu yuvanın yanında olmalıydı.'),
          T('bulut', [''], 'E_IHTIYAC', 'Su kabı devrildi, yer ıslandı.', 'Bu gece gereken kuru bir yerdi.'),
        ],
        good: G('Yavru sol duvarın dibindeki yuvada uyudu.', 'Yeni rüzgâra göre yeniden düşündün.', { kedi: 'kedi-kuru' }),
        hints: ['Yine çamaşırlara bak.', 'Bu kez hangi duvar kuytu?'],
      }),
    ],
  });

  const s11 = [P('zil', 66, 50, 'Kapı zili'), P('tabure', 30, 72, 'Kapının yanı'), P('kapi', 50, 52, 'Kapının üstü'), P('paspas', 50, 80, 'Paspasın üstü')];
  const d11 = (v) => ({ spots: s11, items: [I('tabure', 'Tabure'), I('corba', 'Sıcak çorba'), I('not', 'Küçük not'), I('parmak', 'Zile bas', 'i-zil'), I('top', 'Top')], ...v });
  task({
    id: 'kapi', title: 'Sessiz kapı', place: 'Apartman sahanlığı', bg: 'bg-door', phase: 'transfer', act: 'Kapıyı çalmadan ulaştır', go: 'Ayrıl',
    actors: [NERMIN], home: [14, 82],
    card: { word: 'İncelik', ours: 'İyiliği karşındakinin o anki hâlini bozmadan yapmak da merhametin parçasıdır.' },
    variants: [
      d11({
        intro: 'Üst komşu hasta. Nermin Abla çorba yaptı. Kapıdaki yazıya bakmadan bir şey yapma.',
        looks: [
          L('yazi', 50, 44, 'Kapıdaki yazı', '“Bebek uyuyor, lütfen zili çalmayın.”'),
          L('paspas', 50, 84, 'Paspas', 'Kapı dışarı açılıyor; paspasın üstündeki şey devrilir.'),
          L('nermin', 84, 56, 'Nermin Abla', 'Nermin Abla merdivende bekliyor.', [Q('nasil', 'Geldiğimizi nasıl bilecek?', 'Kapıya iliştireceğin not yeter.', 'Nermin Abla: “Kapıya iliştireceğin not yeter.”')]),
        ],
        need: ['yazi', 'paspas'], solve: [['tabure', 'tabure'], ['corba', 'tabure'], ['not', 'kapi']],
        rules: [
          T('tabure', ['tabure'], 'E_IHTIYAC', 'Çorba yerde kaldı; kapı açılınca devrildi.', 'Kapının yanında yüksekçe, güvenli bir yer gerekiyordu.'),
          T('parmak', [''], 'E_ONUR', 'Zil çaldı, bebek uyandı; hasta komşu güçlükle kalktı.', 'Kapıdaki yazı zili çalmamayı istiyordu.'),
          T('corba', ['tabure'], 'E_IHTIYAC', 'Çorba yanlış yerde kaldı: kapı açılınca devrildi ya da hiç bulunamadı.', 'Kapının yanında, yüksekçe ve güvenli bir yer gerekiyordu.'),
          T('not', ['kapi'], 'E_IHTIYAC', 'Komşu kapıda bir şey olduğunu bilmedi; çorba soğudu.', 'Zil yoksa haber bir notla verilir.'),
          T('top', [''], 'E_IHTIYAC', 'Top merdivenden gürültüyle yuvarlandı.', 'Burada sessizlik gerekiyordu.'),
        ],
        good: G('Çorba taburede, not kapıda. Az sonra bir teşekkür mesajı geldi; bebek hâlâ uyuyor.', 'Zili çalmadan, not bırakarak ulaştırdın.'),
        hints: ['Yazıyı ve paspası incele.', 'Haberi ses çıkarmadan nasıl verirsin?'],
      }),
      d11({
        intro: 'Bu kez komşu az işitiyor ve seni bekliyor. Yazıyı yine oku.',
        looks: [
          L('yazi', 50, 44, 'Kapıdaki yazı', '“Geldiyseniz zile uzun basın, duymayabilirim. Ayaktayım, sizi bekliyorum.”'),
          L('paspas', 50, 84, 'Paspas', 'Kapı dışarı açılıyor.'),
          L('nermin', 84, 56, 'Nermin Abla', 'Nermin Abla çorbayı uzatıyor.', [Q('nasil', 'Çorbayı bırakıp gidelim mi?', 'Yalnız kalıyor, iki laf etmek ister.', 'Nermin Abla: “Yalnız kalıyor, iki laf etmek ister.”')]),
        ],
        need: ['yazi', 'nasil'], solve: [['parmak', 'zil'], ['corba', 'tabure'], ['tabure', 'tabure']],
        rules: [
          T('tabure', ['tabure'], 'E_IHTIYAC', 'Çorba yerde kaldı ve ayak altında devrildi.', 'Kapının yanında güvenli bir yer gerekiyordu.'),
          T('parmak', ['zil'], 'E_IHTIYAC', 'Komşu duymadı; kapının ardında seni beklemeye devam etti.', 'Bu kez zile uzun basman istenmişti.'),
          T('corba', ['tabure'], 'E_IHTIYAC', 'Çorba yanlış yerde kaldı; kapı açılınca devrildi ya da unutuldu.', 'Kapının yanındaki güvenli yere konmalıydı.'),
          T('top', [''], 'E_IHTIYAC', 'Top ayağına takıldı.', 'Gereken şey çorba ve sohbetti.'),
        ],
        good: G('Zile uzun bastın. Komşu güler yüzle açtı, çorbayı içerken sana eski bir oyunu anlattı.', 'Aynı kapıda ihtiyaç değişmişti; yazıyı okuyup ona göre davrandın.'),
        hints: ['Yazı bu kez ne istiyor?', 'Zil, çorba: her biri yerine.'],
      }),
    ],
  });
  for (const v of TASKS[TASKS.length - 1].variants) for (const s of s11) if (s.id === 'tabure') s.cap = 2;

  const s12 = [P('dede', 22, 66, 'Rafet Dede’nin önü'), P('sevim', 40, 66, 'Sevim Hanım’ın önü'), P('deniz', 58, 66, 'Deniz’in önü'), P('leyla', 76, 66, 'Leyla ablanın önü')];
  const d12 = (v) => ({ spots: s12, items: [I('corba', 'Mercimek çorbası', 't-corba'), I('salata', 'Salata', 't-salata'), I('meyve', 'Meyve tabağı', 't-meyve'), I('ekmek', 'Ekmek sepeti', 't-ekmek'), I('pilav', 'Sebzeli pilav', 't-pilav')], ...v });
  const seat = (id, is, text, why) => A(id, is, 'E_IHTIYAC', text, why);
  task({
    id: 'sofra', title: 'Mahalle sofrası', place: 'Ortak avlu', bg: 'bg-table', phase: 'transfer', act: 'Her misafirin önüne yiyebileceğini koy', go: 'Sofraya buyurun',
    actors: [who('dede', 'Rafet Dede', 'dede-mutlu', 20, 56, 30), who('sevim', 'Sevim Hanım', 'sevim-sakin', 40, 58, 28), who('deniz', 'Deniz', 'deniz-mutlu', 60, 58, 28), who('leyla', 'Leyla abla', 'leyla-gulen', 80, 56, 30)], home: [8, 84],
    card: { word: 'Gözetmek', ours: 'Sofrada herkesin yiyebildiği başkadır; sormadan bilemezsin.' },
    variants: [
      d12({
        intro: 'Ortak sofra kuruluyor. Her misafire dokun, sor; sonra tabakları yerine sürükle.',
        looks: [
          L('dede', 20, 40, 'Rafet Dede', 'Rafet Dede çatalını inceliyor.', [Q('dede', 'Ne yiyebilirsiniz?', 'Dişim ağrıyor, çiğnemeden yiyeceğim bir şey olsun.', 'Rafet Dede: çiğnenmeyen, yumuşak.')]),
          L('sevim', 40, 40, 'Sevim Hanım', 'Sevim Hanım masaya bakıyor.', [Q('sevim', 'Size ne koyayım?', 'Pişmiş yemek dokunuyor bugün; taze, yeşil bir şey.', 'Sevim Hanım: taze ve yeşil.')]),
          L('deniz', 60, 40, 'Deniz', 'Deniz ekmeklerden uzak duruyor.', [Q('deniz', 'Ne istersin?', 'Unlu şeyler bana dokunuyor; meyve isterim.', 'Deniz: unlu olmaz, meyve.')]),
          L('leyla', 80, 40, 'Leyla abla', 'Leyla abla çantasından kaşık çıkarmadı.', [Q('leyla', 'Siz ne alırsınız?', 'Sebzeli, doyurucu bir tabak.', 'Leyla: sebzeli ve doyurucu.')]),
        ],
        need: ['dede', 'sevim', 'deniz'], solve: [['corba', 'dede'], ['salata', 'sevim'], ['meyve', 'deniz'], ['pilav', 'leyla']],
        rules: [
          seat('dede', ['corba'], 'Rafet Dede tabağına baktı, kaşığı bıraktı.', 'Çiğnemeden yiyebileceği bir şey istemişti.'),
          seat('sevim', ['salata'], 'Sevim Hanım tabağı kibarca itti.', 'Taze ve yeşil istemişti.'),
          seat('deniz', ['meyve'], 'Deniz aç kaldı.', 'Unlu yiyemiyordu; meyve istemişti.'),
          seat('leyla', ['pilav'], 'Leyla abla doymadı.', 'Sebzeli ve doyurucu istemişti.'),
        ],
        good: G('Dört tabak da yerini buldu. Herkes yiyor, konuşuyor.', 'Tabakları sorup öğrendiklerine göre dağıttın.'),
        hints: ['Dört misafire de sor.', 'Unlu kime gitmemeli, yumuşak kime gitmeli?'],
      }),
      d12({
        intro: 'İkinci akşam: aynı komşular, bugün başka şeyler istiyorlar.',
        looks: [
          L('dede', 20, 40, 'Rafet Dede', 'Rafet Dede’nin dişi iyileşmiş.', [Q('dede', 'Bugün ne istersiniz?', 'Canım taze salata çekti.', 'Rafet Dede: taze salata.')]),
          L('sevim', 40, 40, 'Sevim Hanım', 'Sevim Hanım üşümüş.', [Q('sevim', 'Size ne koyayım?', 'İçimi ısıtacak sıcak bir kâse.', 'Sevim Hanım: sıcak bir kâse.')]),
          L('deniz', 60, 40, 'Deniz', 'Deniz antrenmandan gelmiş.', [Q('deniz', 'Ne istersin?', 'Unsuz ama doyurucu olsun.', 'Deniz: unsuz ve doyurucu.')]),
          L('leyla', 80, 40, 'Leyla abla', 'Leyla abla ekmek kokusuna bakıyor.', [Q('leyla', 'Siz ne alırsınız?', 'Memleketimde sofraya ekmekle başlarız.', 'Leyla: ekmek.')]),
        ],
        need: ['dede', 'sevim', 'deniz'], solve: [['salata', 'dede'], ['corba', 'sevim'], ['pilav', 'deniz'], ['ekmek', 'leyla']],
        rules: [
          seat('dede', ['salata'], 'Rafet Dede tabağa isteksizce baktı.', 'Bugün salata istemişti.'),
          seat('sevim', ['corba'], 'Sevim Hanım hâlâ üşüyor.', 'Sıcak bir kâse istemişti.'),
          seat('deniz', ['pilav'], 'Deniz’in karnı doymadı ya da tabağına dokunamadı.', 'Unsuz ve doyurucu istemişti.'),
          seat('leyla', ['ekmek'], 'Leyla abla ekmeği aradı.', 'Sofraya ekmekle başladığını söylemişti.'),
        ],
        good: G('Bugünün isteklerine göre herkesin tabağı geldi.', 'Dünkü cevaba güvenmeyip yeniden sordun.'),
        hints: ['İstekler değişmiş olabilir; yine sor.', 'Sıcak kâse kimin?'],
      }),
    ],
  });

  const s13 = [P('b1', 24, 74, '1. durak'), P('b2', 46, 66, '2. durak'), P('b3', 68, 72, '3. durak')];
  const d13 = (v) => ({ spots: s13, items: [I('cesme', 'Çeşme', 'r-cesme'), I('agac', 'Büyük ağaç', 'r-agac'), I('firin', 'Fırın', 't-ekmek'), I('kitap', 'Kitap tezgâhı', 'r-tezgah'), I('lamba', 'Uzun lamba', 'r-lamba')], ...v });
  const way = (n, id, text) => A(`b${n}`, [id], 'E_SIRA', text, 'Kartlar yürüdüğün sırayla dizilmeli.');
  task({
    id: 'yol', title: 'Yeni komşu', place: 'Çarşı yolu', bg: 'bg-street', phase: 'transfer', act: 'Resim kartlarıyla yol kur', go: 'Yola çıkın',
    actors: [who('leyla', 'Leyla abla', 'leyla-saskin', 84, 76, 42)], home: [8, 82], walkPath: true,
    card: { word: 'Misafirperverlik', ours: 'Dilini az bilen birine yardım, onun anlayacağı yolla anlatmaktır.' },
    variants: [
      d13({
        intro: 'Leyla abla yeni taşındı, Türkçeyi az biliyor. Ekmek almak istiyor. Sözle değil, resimle yol kur.',
        looks: [
          L('leyla', 84, 56, 'Leyla abla', 'Leyla abla elindeki kâğıda ekmek resmi çizmiş.', [Q('nere', '(Ekmek resmini göster) Burayı mı arıyorsun?', 'Evet, evet! Ekmek.', 'Leyla abla ekmek almak istiyor.')]),
          L('kroki', 40, 48, 'Mahalle krokisi', 'Kroki: evden çıkınca önce çeşme, sonra büyük ağaç, ağacın arkasında fırın.'),
        ],
        need: ['nere', 'kroki'], solve: [['cesme', 'b1'], ['agac', 'b2'], ['firin', 'b3']],
        rules: [way(1, 'cesme', 'İlk dönemeçte Leyla abla resimle gördüğünü eşleştiremedi.'), way(2, 'agac', 'Çeşmeden sonra yolu şaşırdı.'), way(3, 'firin', 'Vardığı yerde ekmek yoktu.')],
        good: G('Leyla abla kartlara baka baka fırını buldu, elinde sıcak ekmekle el salladı.', 'Onun anlayacağı dille, resimle anlattın.', { leyla: 'leyla-gulen' }),
        hints: ['Krokiye dokun.', 'Sıra: evden çıkınca ilk ne görülür?'],
      }),
      d13({
        intro: 'Bu kez Leyla abla çocuğuna kitap bakmak istiyor.',
        looks: [
          L('leyla', 84, 56, 'Leyla abla', 'Leyla abla elinde bir çocuk kitabı resmi tutuyor.', [Q('nere', '(Kitap resmini göster) Burayı mı arıyorsun?', 'Evet! Kitap.', 'Leyla abla kitap arıyor.')]),
          L('kroki', 40, 48, 'Mahalle krokisi', 'Kroki: önce uzun lamba, sonra çeşme, çeşmenin yanında kitap tezgâhı.'),
        ],
        need: ['nere', 'kroki'], solve: [['lamba', 'b1'], ['cesme', 'b2'], ['kitap', 'b3']],
        rules: [way(1, 'lamba', 'İlk köşede yanlış tarafa döndü.'), way(2, 'cesme', 'Lambadan sonra kayboldu.'), way(3, 'kitap', 'Sonunda kitap bulamadı.')],
        good: G('Leyla abla kitap tezgâhını buldu ve sana kendi dilinde “teşekkür” demeyi öğretti.', 'Resimle anlattın; o da sana bir şey öğretti.', { leyla: 'leyla-gulen' }),
        hints: ['Kroki ne diyor?', 'Kitap en sonda.'],
      }),
    ],
  });

  // ================= Bölüm 4 — Ortak evimiz =================
  const s14 = [P('vana', 16, 58, 'Vana'), P('e1', 34, 72, '1. ek'), P('e2', 52, 72, '2. ek'), P('e3', 70, 72, '3. ek')];
  const d14 = (v) => ({ spots: s14, items: [I('anahtar', 'Anahtar (vanayı kapat)'), I('conta', 'Conta'), I('bant', 'Bant'), I('boru', 'Yeni boru'), I('supurge', 'Süpürge')], pipe: true, ...v });
  task({
    id: 'cesme', title: 'Kuruyan çeşme', place: 'Meydan çeşmesi', bg: 'bg-square', phase: 'transfer', act: 'Sızıntıyı bul, onar', go: 'Suyu aç',
    actors: [who('hasan', 'Hasan Usta', 'hasan-sepet', 86, 80, 34)], home: [8, 84],
    card: { word: 'Ortak olanı onarmak', ours: 'Çeşme herkesin; onu çalışır tutmak yaşadığın yeri sevmenin bir yoludur.' },
    variants: [
      d14({
        intro: 'Çeşmeden su gelmiyor. Boruyu incele; sızan yeri bul.',
        looks: [
          L('e1', 34, 62, '1. ek', '1. ek kupkuru.'), L('e2', 52, 62, '2. ek', '2. ekin altında su birikmiş; lastik halkası yırtık.'), L('e3', 70, 62, '3. ek', '3. ek kuru; boru sağlam.'),
          L('hasan', 86, 62, 'Hasan Usta', 'Hasan Usta takım çantasını açıyor.', [Q('usta', 'Önce ne yapmalı?', 'Su basıncı varken parça değişmez.', 'Hasan Usta: “Su basıncı varken parça değişmez.”')]),
        ],
        leak: 'e2', need: ['e2', 'usta'], solve: [['anahtar', 'vana'], ['conta', 'e2']],
        rules: [
          A('vana', ['anahtar'], 'E_SIRA', 'Vana açıkken söktün; herkes ıslandı.', 'Önce vana kapatılır.'),
          A('e2', ['conta'], 'E_IHTIYAC', 'Su açıldı ama 2. ekten yine sızıyor.', 'Yırtık halkanın yerine yeni conta gerekiyordu.'),
          T('boru', [''], 'E_IHTIYAC', 'Sağlam boruyu boşuna değiştirdin; yeni ek de sızdırdı.', 'Bozuk olan boru değil, halkaydı.'),
          T('bant', [''], 'E_IHTIYAC', 'Bant bir saat sonra çözüldü.', 'Geçici sargı yırtık contanın yerini tutmaz.'),
        ],
        good: G('Vanayı kapattın, contayı değiştirdin. Çeşme yeniden akıyor!', 'Nedeni bulup yalnız bozuk parçayı onardın.', {}, [S('r-cesme', 16, 70, 24)]),
        hints: ['Her eki incele.', 'Önce vana, sonra bozuk ek.'],
      }),
      d14({
        intro: 'Bir hafta sonra yine az akıyor. Bu kez sorun başka yerde olabilir.',
        looks: [
          L('e1', 34, 62, '1. ek', '1. ek kuru.'), L('e2', 52, 62, '2. ek', '2. ekteki yeni conta kuru.'), L('e3', 70, 62, '3. ek', '3. ekin yanında boru boydan çatlamış, su fışkırıyor.'),
          L('hasan', 86, 62, 'Hasan Usta', 'Hasan Usta boruyu gösteriyor.', [Q('usta', 'Bant yeter mi?', 'Boydan çatlak boruyu bant tutmaz; parça değişir.', 'Hasan Usta: “Boydan çatlakta parça değişir.”')]),
        ],
        leak: 'e3', need: ['e3', 'usta'], solve: [['anahtar', 'vana'], ['boru', 'e3']],
        rules: [
          A('vana', ['anahtar'], 'E_SIRA', 'Vana açıkken boruyu söktün; meydan göl oldu.', 'Önce vana kapatılır.'),
          A('e3', ['boru'], 'E_IHTIYAC', 'Su yine çatlaktan fışkırdı.', 'Çatlak borunun yerine yeni boru gerekiyordu.'),
          T('conta', [''], 'E_IHTIYAC', 'Sağlam eke conta taktın; bir şey değişmedi.', 'Sorun halkada değil, boruda.'),
        ],
        good: G('Yeni boru takıldı, çeşme gür akıyor.', 'Yeni belirtiye göre yeni parçayı seçtin.', {}, [S('r-cesme', 16, 70, 24)]),
        hints: ['Üç eki yeniden incele.', 'Çatlak neyle onarılır?'],
      }),
    ],
  });

  const hill = [[30, 56], [46, 56], [62, 56], [38, 68], [54, 68], [70, 68], [46, 80], [62, 80], [78, 80]];
  const s15 = hill.map(([x, y], i) => P(`c${i}`, x, y, `${i + 1}. çukur`, { dig: true }));
  const d15 = (v) => ({ spots: s15, items: [I('f1', 'Fidan 1', 'i-fide'), I('f2', 'Fidan 2', 'i-fide'), I('f3', 'Fidan 3', 'i-fide')], ...v });
  const line = (ids, text) => ids.map((c) => A(`c${c}`, ['f1', 'f2', 'f3'], 'E_IHTIYAC', text, 'Fidanlar suyun indiği yolu enine kesmeli.'));
  task({
    id: 'yamac', title: 'Yamaca fidan', place: 'Kent yamacı', bg: 'bg-hill', phase: 'transfer', act: 'Suyun yolunu kes: çukur seç, fidan dik', go: 'Yağmuru bekle',
    actors: [who('nermin', 'Nermin Abla', 'nermin-bak', 12, 78, 36)], home: [90, 84],
    card: { word: 'Toprağı korumak', ours: 'Vatanını güzelleştirmek bir fidanla da olur; yeter ki gerekeni doğru yere dik.' },
    variants: [
      d15({
        intro: 'Yağmur toprağı alıp götürüyor. Suyun yolunu incele; üç fidanı o yolu kesecek çukurlara dik.',
        looks: [
          L('ust', 24, 46, 'Yamacın üstü', 'Su sol üstten başlıyor.'),
          L('orta', 54, 62, 'Oluk', 'Oluk ortadaki üç çukurdan geçiyor: 4., 5. ve 6. çukurun olduğu sırada en derin.'),
          L('nermin', 12, 58, 'Nermin Abla', 'Nermin Abla yağmur bulutlarını gösteriyor.', [Q('nasil', 'Fidanları nereye dikelim?', 'Suyun en hızlandığı sırayı baştan başa kapatın.', 'Nermin Abla: “En hızlandığı sırayı baştan başa kapatın.”')]),
        ],
        need: ['orta', 'nasil'], solve: [['f1', 'c3'], ['f2', 'c4'], ['f3', 'c5']],
        rules: line([3, 4, 5], 'Yağmur açık kalan çukurdan akıp toprağı yine götürdü.'),
        good: G('Yağmur yağdı; su fidan sırasında yavaşladı, toprak yerinde kaldı.', 'Suyun yolunu okuyup fidanları enine dizdin.'),
        hints: ['Oluğa dokun.', 'Bir sıranın tamamı kapanmalı.'],
      }),
      d15({
        intro: 'Komşu yamaçta su başka yerden iniyor.',
        looks: [
          L('ust', 24, 46, 'Yamacın üstü', 'Su bu kez tepeden dümdüz iniyor.'),
          L('orta', 54, 62, 'Oluk', 'En derin oyuk alt sırada: 7., 8. ve 9. çukurlar.'),
          L('nermin', 12, 58, 'Nermin Abla', 'Nermin Abla aşağıdaki evleri gösteriyor.', [Q('nasil', 'Önce neresi korunmalı?', 'Evlere en yakın, en oyuk sıra.', 'Nermin Abla: “Evlere en yakın, en oyuk sıra.”')]),
        ],
        need: ['orta', 'nasil'], solve: [['f1', 'c6'], ['f2', 'c7'], ['f3', 'c8']],
        rules: line([6, 7, 8], 'Su alt sıradaki boşluktan evlere doğru aktı.'),
        good: G('Alt sıra fidanla doldu; çamur evlere inmedi.', 'Bu yamacın kendi suyunu inceleyip karar verdin.'),
        hints: ['Bu kez oluk nerede?', 'Evlere yakın sıra.'],
      }),
    ],
  });

  const s16 = [P('tamir', 72, 50, 'Kopuk raf'), P('ust', 46, 40, 'Üst raf'), P('orta', 46, 54, 'Orta raf'), P('alt', 46, 68, 'Alt raf')];
  const d16 = (v) => ({ spots: s16, items: [I('ayrac', 'Raf desteği'), I('cocuk', 'Resimli çocuk kitapları', 'i-cocukkitap'), I('kalin', 'Kalın eski kitaplar', 'i-kalinkitap'), I('kova', 'Sulama kabı'), I('tabure', 'Basamak tabure')], ...v });
  task({
    id: 'kitaplik', title: 'Kasaba kitaplığı', place: 'Kitaplık', bg: 'bg-library', phase: 'transfer', act: 'Rafı onar, kitapları okuruna göre diz', go: 'Kitaplığı aç',
    actors: [who('deniz', 'Deniz', 'deniz-mutlu', 16, 80, 30), who('dede', 'Rafet Dede', 'dede-bak', 84, 80, 40)], home: [66, 84],
    card: { word: 'Ortak malı gözetmek', ours: 'Ortak bir yeri, başkasının da rahatça kullanacağı gibi düzenlemek ona sahip çıkmaktır.' },
    variants: [
      d16({
        intro: 'Kitaplığın bir rafı kopuk, bağış kitapları yerde. Kim okuyacak, ona göre diz.',
        looks: [
          L('raf', 72, 40, 'Kopuk raf', 'Rafın sağ ucunda destek yok; üstüne ağır bir şey konursa düşer.'),
          L('deniz', 16, 62, 'Deniz', 'Deniz parmak ucunda yükseliyor.', [Q('boy', 'Hangi rafa yetişiyorsun?', 'Yalnız en alttakine rahat yetişiyorum.', 'Deniz yalnız alt rafa yetişiyor.')]),
          L('dede', 84, 58, 'Rafet Dede', 'Rafet Dede belini tutuyor.', [Q('bel', 'Kitabınızı nereden alırsınız?', 'Eğilemiyorum; orta raf tam bana göre.', 'Rafet Dede eğilemiyor: orta raf.')]),
        ],
        need: ['boy', 'bel'], solve: [['ayrac', 'tamir'], ['cocuk', 'alt'], ['kalin', 'orta']],
        rules: [
          A('tamir', ['ayrac'], 'E_SIRA', 'Raf kitapların ağırlığıyla çöktü.', 'Önce destek takılmalı.'),
          T('cocuk', ['alt'], 'E_IHTIYAC', 'Deniz kitabına uzanamadı.', 'Çocuk kitapları alt rafta olmalıydı.'),
          T('kalin', ['orta'], 'E_IHTIYAC', 'Rafet Dede kitabını almak için eğilemedi ya da uzanamadı.', 'Onun rahat yetiştiği yer orta raftı.'),
          T('kova', [''], 'E_IHTIYAC', 'Kitapların yanına konan su kabı sayfaları ıslattı.', 'Kitaplıkta suya yer yok.'),
        ],
        good: G('Destek yerinde. Deniz alttan, Rafet Dede ortadan kitabını aldı.', 'Önce güvenliği sağladın, sonra okurlara göre dizdin.'),
        hints: ['Kopuk rafa ve okurlara bak.', 'Destek, sonra alt ve orta raf.'],
      }),
      d16({
        intro: 'Yeni okurlar: bu kez kalın kitapları ayakta okuyan biri var.',
        looks: [
          L('raf', 72, 40, 'Kopuk raf', 'Destek yine gevşemiş.'),
          L('deniz', 16, 62, 'Deniz’in kardeşi', 'Küçük kardeş yerde oturup kitap bakıyor.', [Q('boy', 'Kardeşin nereden alsın?', 'Yerden, en alttan.', 'Küçük kardeş en alttan alıyor.')]),
          L('dede', 84, 58, 'Rafet Dede', 'Dede bu kez ayakta okuyor.', [Q('bel', 'Kitabınız nerede dursun?', 'Göz hizamda; en üstte.', 'Rafet Dede: en üst raf.')]),
        ],
        need: ['boy', 'bel'], solve: [['ayrac', 'tamir'], ['cocuk', 'alt'], ['kalin', 'ust']],
        rules: [
          A('tamir', ['ayrac'], 'E_SIRA', 'Raf çöktü.', 'Önce destek takılmalı.'),
          T('cocuk', ['alt'], 'E_IHTIYAC', 'Küçük okur kitabına yetişemedi.', 'En alt raf onun içindi.'),
          T('kalin', ['ust'], 'E_IHTIYAC', 'Dede kitabını arayıp eğildi.', 'Göz hizasında istemişti.'),
          T('kova', [''], 'E_IHTIYAC', 'Sayfalar ıslandı.', 'Kitaplıkta suya yer yok.'),
        ],
        good: G('Raf sağlam, herkes kendi hizasından alıyor.', 'Okur değişince düzeni de değiştirdin.'),
        hints: ['Yine sor.', 'Üst raf kimin?'],
      }),
    ],
  });

  const d17 = (v) => ({ spots: [...s7, P('sergi', 84, 56, 'Sergi köşesi')], ...v });
  task({
    id: 'tezgah', title: 'Ustanın tezgâhı', place: 'Sepet atölyesi', bg: 'bg-workshop', phase: 'transfer', act: 'Ustayı izle, adımları diz, sergile', go: 'Sırayı deneyelim',
    actors: [who('hasan', 'Hasan Usta', 'hasan-sepet', 12, 62, 36)], home: [88, 84],
    card: { word: 'Ustalığı yaşatmak', ours: 'Bir ustanın bildiğini öğrenip kaydetmek, ortak mirasın unutulmamasını sağlar.' },
    variants: [
      d17({
        intro: 'Hasan Usta sepet örüyor. İzle, sor; adım kartlarını sırasıyla diz, bitmiş sepeti sergile.',
        items: [I('islat', 'Kamışı ıslat', 's-kamis'), I('taban', 'Tabanı kur', 's-taban'), I('or', 'Yanları ör', 's-yarim'), I('kenar', 'Kenarı bitir', 's-sepet'), I('boya', 'Kurumadan boya', 'i-kova')],
        looks: [
          L('kamis', 40, 46, 'Kamışlar', 'Kuru kamış bükülünce çıt diye kırılıyor; ıslak olan kıvrılıyor.'),
          L('usta', 12, 44, 'Hasan Usta', 'Ustanın parmakları önce ortadan dışa, sonra aşağıdan yukarı çalışıyor.', [Q('once', 'Neye göre sıralıyorsun?', 'Taban olmadan yan durmaz; kenar en son.', 'Usta: “Taban olmadan yan durmaz; kenar en son.”')]),
        ],
        need: ['kamis', 'once'], solve: [['islat', 'a1'], ['taban', 'a2'], ['or', 'a3'], ['kenar', 'a4']],
        rules: [
          A('a1', ['islat'], 'E_SIRA', 'Kuru kamış elinde kırıldı.', 'Önce ıslatılır.'),
          A('a2', ['taban'], 'E_SIRA', 'Yan çubukları tutacak bir taban yoktu.', 'Islatmadan sonra taban kurulur.'),
          A('a3', ['or'], 'E_SIRA', 'Sepetin yanları olmadan kenar yapılamadı.', 'Tabandan sonra yanlar örülür.'),
          A('a4', ['kenar'], 'E_SIRA', 'Örgü uçlardan sökülmeye başladı.', 'En son kenar bitirilir.'),
          T('boya', [''], 'E_ONUR', 'Usta “Acele, emeği bozar” dedi; boya aktı.', 'Ustanın yolunda böyle bir adım yoktu.'),
        ],
        good: G('Sepet sağlam oldu. Usta adımları deftere senin kartlarınla yazdı ve sepeti pencerenin önüne koydu.', 'Ustanın yolunu gördüğün sırayla kaydettin.', { hasan: 'hasan-gulen' }, [S('s-sepet', 84, 66, 16)]),
        hints: ['Kamışa dokun; ustaya sor.', 'İlk adım kamışı yumuşatır.'],
      }),
      d17({
        intro: 'Bu kez eski sepetin kopan kulpu onarılacak. Ustanın onarım sırasını öğren.',
        items: [I('islat', 'Yeni kamışı ıslat', 's-kamis'), I('sok', 'Kopuk parçayı sök', 's-yarim'), I('or', 'Yeni kamışı geçir', 's-taban'), I('kenar', 'Ucu sıkıca sar', 'i-ip'), I('boya', 'Üstünü bantla', 'i-bant')],
        looks: [
          L('kamis', 40, 46, 'Kopuk kulp', 'Eski parça hâlâ yuvasında; yenisi onun yerine girecek.'),
          L('usta', 12, 44, 'Hasan Usta', 'Usta önce kamışı suya koyuyor, beklerken eskisini söküyor.', [Q('once', 'Önce hangisi?', 'Su beklesin diye önce ıslatırım; sonra sökerim, geçiririm, sararım.', 'Usta: “Islat, sök, geçir, sar.”')]),
        ],
        need: ['kamis', 'once'], solve: [['islat', 'a1'], ['sok', 'a2'], ['or', 'a3'], ['kenar', 'a4']],
        rules: [
          A('a1', ['islat'], 'E_SIRA', 'Kamış hazır değildi.', 'Usta önce ıslatıyor.'),
          A('a2', ['sok'], 'E_SIRA', 'Yuva doluyken yeni parça girmedi.', 'Eskisi sökülmeli.'),
          A('a3', ['or'], 'E_SIRA', 'Kulp boş kaldı.', 'Sonra yeni kamış geçirilir.'),
          A('a4', ['kenar'], 'E_SIRA', 'Uç açıldı.', 'En son sarılır.'),
          T('boya', [''], 'E_IHTIYAC', 'Bant ilk taşımada açıldı.', 'Usta bant kullanmıyor.'),
        ],
        good: G('Kulp onarıldı; sepet yeniden pazara gidebilir.', 'Onarım sırasını ustadan öğrenip uyguladın.', { hasan: 'hasan-gulen' }, [S('s-sepet', 84, 66, 16)]),
        hints: ['Ustaya sor.', 'Islat, sök, geçir, sar.'],
      }),
    ],
  });

  // ================= Bölüm 5 — Bizi biz yapan =================
  const s18 = [P('nermin', 14, 70, 'Nermin Abla'), P('dede', 32, 64, 'Rafet Dede'), P('sevim', 50, 70, 'Sevim Hanım'), P('deniz', 68, 64, 'Deniz'), P('kemal', 86, 70, 'Kemal Amca')];
  const people18 = [who('nermin', 'Nermin Abla', 'nermin-selam', 12, 60, 30), who('dede', 'Rafet Dede', 'dede-mutlu', 31, 56, 30), who('sevim', 'Sevim Hanım', 'sevim-sakin', 50, 60, 27), who('deniz', 'Deniz', 'deniz-mutlu', 69, 56, 26), who('kemal', 'Kemal Amca', 'kemal-sakin', 87, 60, 30)];
  const say = (id, x, text) => L(id, x, 36, { nermin: 'Nermin Abla', dede: 'Rafet Dede', sevim: 'Sevim Hanım', deniz: 'Deniz', kemal: 'Kemal Amca' }[id], text);
  const words = () => [C('vatan', 'Vatan'), C('millet', 'Millet'), C('bayrak', 'Bayrak'), C('sehit', 'Şehitlik'), C('gazi', 'Gazilik')];
  const link = (m) => Object.entries(m).map(([item, spot]) => T(item, [spot], 'E_IHTIYAC', `“${{ vatan: 'Vatan', millet: 'Millet', bayrak: 'Bayrak', sehit: 'Şehitlik', gazi: 'Gazilik' }[item]}” ipi anlattığıyla uyuşmayan birine gitti.`, 'Her komşunun anlattığını yeniden dinle.'));
  task({
    id: 'duvar', title: 'Meydan duvarı', place: 'Şehir meydanı', bg: 'bg-square', phase: 'transfer', act: 'Komşuları dinle, kavram kartını iple bağla', go: 'Duvarı tamamla',
    actors: people18, home: [50, 86], strings: true,
    card: { word: 'Vatan sevgisi', ours: 'Vatan, millet, bayrak, şehitlik ve gazilik; komşularının anlattığı yaşantılarda karşına çıkar.' },
    variants: [
      { intro: 'Meydan duvarına beş kart asılacak. Her komşuyu dinle; kartını ona bağla.', spots: s18, items: words(),
        looks: [say('nermin', 12, 'Nermin Abla: “Doğduğum, yaşadığım, toprağını ektiğim yer burası; evim gibi korurum.”'), say('dede', 31, 'Rafet Dede: “Farklı evlerden geliriz ama aynı dili, geçmişi ve yarını paylaşan bir topluluğuz.”'), say('sevim', 50, 'Sevim Hanım: “Törende kırmızı üstünde ay yıldız dalgalanınca hepimiz ayağa dönük dururuz.”'), say('deniz', 69, 'Deniz: “Okulumuzun adı, ülkesini korurken hayatını kaybeden bir öğretmenden geliyor.”'), say('kemal', 87, 'Kemal Amca: “Ülkemi korurken yaralandım; sonra evime döndüm, bastonla yürüyorum.”')],
        need: ['nermin', 'dede', 'sevim', 'deniz', 'kemal'], solve: [['vatan', 'nermin'], ['millet', 'dede'], ['bayrak', 'sevim'], ['sehit', 'deniz'], ['gazi', 'kemal']],
        rules: link({ vatan: 'nermin', millet: 'dede', bayrak: 'sevim', sehit: 'deniz', gazi: 'kemal' }),
        good: G('Beş ip de yerine gitti. Duvarda her kelimenin yanında bir komşunun sözü var.', 'Kavramları anlatılan yaşantılarla eşleştirdin.'), hints: ['Beşini de dinle.', 'Hayatını kaybeden ile yaralanıp dönen farklı kavramlar.'] },
      { intro: 'Duvarın ikinci yüzü: aynı kelimeler, başka anlatımlar.', spots: s18, items: words(),
        looks: [say('nermin', 12, 'Nermin Abla: “Bayram sabahı balkonuma ay yıldızlı kırmızıyı asarım.”'), say('dede', 31, 'Rafet Dede: “Askerde arkadaşım ülkesini korurken can verdi; adını unutmayız.”'), say('sevim', 50, 'Sevim Hanım: “Dedem savunmada yaralanmış; madalyasını saklarız, kendisi torunlarına masal anlatırdı.”'), say('deniz', 69, 'Deniz: “Dağıyla deniziyle üstünde yaşadığımız yer; fidan dikince daha güzel olacak.”'), say('kemal', 87, 'Kemal Amca: “Depremde hiç tanımadığımız insanlar yardıma koştu; biz birbirine bağlı büyük bir topluluğuz.”')],
        need: ['nermin', 'dede', 'sevim', 'deniz', 'kemal'], solve: [['bayrak', 'nermin'], ['sehit', 'dede'], ['gazi', 'sevim'], ['vatan', 'deniz'], ['millet', 'kemal']],
        rules: link({ bayrak: 'nermin', sehit: 'dede', gazi: 'sevim', vatan: 'deniz', millet: 'kemal' }),
        good: G('İkinci yüz de tamam: her kelime bir yaşantıya bağlı.', 'Aynı kavramı yeni bir anlatımda da tanıdın.'), hints: ['Sözlerde yer mi, insanlar mı, simge mi anlatılıyor?', 'Can veren ve yaralanan ayrımına bak.'] },
    ],
  });

  const s19 = s7;
  task({
    id: 'gazi', title: 'Kemal Amca’ya ziyaret', place: 'Kemal Amca’nın salonu', bg: 'bg-living', phase: 'assessment', act: 'Ziyaretin adımlarını onun isteğine göre diz', go: 'Ziyarete başla',
    actors: [who('kemal', 'Kemal Amca', 'kemal-sakin', 86, 62, 40)], home: [10, 84],
    card: { word: 'Vefa', ours: 'Birinin yaşadığını, onun istediği kadar dinlemek ve izniyle saklamak, ona değer vermektir.' },
    variants: [
      { intro: 'Sınıf duvarı için Kemal Amca’nın anısını yazacaksın. Ziyareti adım adım hazırla.', spots: s19,
        items: [I('izin', 'Gelmek için izin iste', 'i-not'), I('yer', 'Rahat koltuğunu hazırla', 'i-sandalye'), I('dinle', 'Sözünü kesmeden dinle', 'i-bekle'), I('onay', 'Yazdığını okuyup onay al', 'i-cocukkitap'), I('foto', 'Habersiz fotoğraf çek', 'i-zil')],
        looks: [L('koltuk', 30, 58, 'Koltuk', 'Kemal Amca bastonla yürüyor; alçak tabure ona zor.'),
          L('kemal', 86, 44, 'Kemal Amca', 'Kemal Amca gülümsüyor ama yorulduğu belli oluyor.', [Q('ist', 'Anınızı yazabilir miyim?', 'Önce haber verin; anlatırım, ama yazdığını duymadan kimseye gösterme.', 'Kemal Amca: “Önce haber ver; yazdığını bana okumadan gösterme.”')])],
        need: ['ist', 'koltuk'], solve: [['izin', 'a1'], ['yer', 'a2'], ['dinle', 'a3'], ['onay', 'a4']],
        rules: [A('a1', ['izin'], 'E_ONUR', 'Habersiz geldin; Kemal Amca hazır değildi.', 'Önce haber istemişti.'), A('a2', ['yer'], 'E_IHTIYAC', 'Uzun süre rahatsız oturdu, yarıda kesti.', 'Dinlemeden önce rahat bir yer gerekir.'), A('a3', ['dinle'], 'E_SIRA', 'Daha anlatmadan yazdığın şey tahminden ibaretti.', 'Önce dinlenir.'), A('a4', ['onay'], 'E_ONUR', 'Yazını ondan önce başkaları okudu; Kemal Amca üzüldü.', 'Onayı en son ve mutlaka alınır.'), T('foto', [''], 'E_ONUR', 'Habersiz fotoğraf onu rahatsız etti.', 'İzinsiz görüntü alınmaz.')],
        good: G('Kemal Amca anlattı; yazdığını dinleyip “Evet, böyleydi” dedi. Sayfa sınıf duvarına gidecek.', 'İzin, rahatlık, dinleme ve onay sırasını gözettin.', { kemal: 'kemal-gulen' }), hints: ['Ona sor.', 'İlk iş haber, son iş onay.'] },
      { intro: 'İkinci ziyaret: bu kez eski bir haritasını sınıfa ödünç vermek istiyor.', spots: s19,
        items: [I('sor', 'Neyi verebileceğini sor', 'i-cagir'), I('sar', 'Özenle sar', 'i-torba'), I('tasi', 'Not yazıp teslim al', 'i-not'), I('geri', 'Zamanında geri getir', 'i-araba'), I('kes', 'Kenarını kesip küçült', 'i-ip')],
        looks: [L('koltuk', 30, 58, 'Harita', 'Harita eski; kat yerlerinden yıpranmış.'),
          L('kemal', 86, 44, 'Kemal Amca', 'Kemal Amca haritayı iki eliyle tutuyor.', [Q('ist', 'Ne zaman geri istersiniz?', 'Cuma torunum gelecek, ona göstereceğim.', 'Kemal Amca: “Cuma torunuma göstereceğim.”')])],
        need: ['ist', 'koltuk'], solve: [['sor', 'a1'], ['sar', 'a2'], ['tasi', 'a3'], ['geri', 'a4']],
        rules: [A('a1', ['sor'], 'E_ONUR', 'Sormadan aldın; vermek istemediği bir şeydi.', 'Önce ne verebileceği sorulur.'), A('a2', ['sar'], 'E_IHTIYAC', 'Harita yolda yırtıldı.', 'Yıpranmış harita önce sarılır.'), A('a3', ['tasi'], 'E_SIRA', 'Haritanın kimde olduğu unutuldu.', 'Teslim not edilir.'), A('a4', ['geri'], 'E_ONUR', 'Cuma günü torununa gösteremedi.', 'Söz verilen gün geri götürülür.'), T('kes', [''], 'E_ONUR', 'Haritaya zarar verdin.', 'Emanet değiştirilmez.')],
        good: G('Harita sınıfta görüldü ve cumadan önce sapasağlam döndü.', 'Emaneti sahibinin isteğine göre kullandın.', { kemal: 'kemal-gulen' }), hints: ['Ne zaman lazım?', 'Sor, sar, not al, geri götür.'] },
    ],
  });

  const s20 = [P('guzel', 20, 62, '…yaşadığımız yer güzelleşir', { cap: 2 }), P('koru', 48, 56, '…ortak olan korunur', { cap: 2 }), P('gozet', 76, 62, '…birbirimizi gözetiriz', { cap: 2 })];
  const d20 = (cards, m, v) => ({ spots: s20, items: cards, solve: Object.entries(m), rules: cards.map((c) => (m[c.id] ? T(c.id, [m[c.id]], 'E_IHTIYAC', `“${c.label}” örneği o gerekçeyi göstermiyor.`, 'Örnek, altına konduğu sözün sonucunu göstermeli.') : T(c.id, [''], 'E_IHTIYAC', `“${c.label}” vatana sahip çıkmayı gösteren bir örnek değil.`, 'Her kart örnek olmaz.'))), ...v });
  task({
    id: 'kursu', title: 'Öneri kürsüsü', place: 'Şehir meydanı', bg: 'bg-square', phase: 'assessment', act: 'Gerekçelerini şehirden örneklerle destekle', go: 'Kürsüden sun',
    actors: [NERMIN], home: [8, 84], podium: true,
    card: { word: 'Çıkarım', ours: 'Bir düşünceyi “çünkü” ile söyleyip gördüğün örnekle sınarsın.' },
    variants: [
      d20([C('fidan', 'Yamaca fidan diktik'), C('lamba', 'Sokak lambasını onarttık'), C('cesme', 'Çeşmenin contasını değiştirdik'), C('kitap', 'Kitaplığın rafını onardık'), C('sofra', 'Herkesin yiyeceğini sorduk'), C('rampa', 'Rampa kurduk'), C('oyun', 'Kendime yeni oyun aldım')],
        { fidan: 'guzel', lamba: 'guzel', cesme: 'koru', kitap: 'koru', sofra: 'gozet', rampa: 'gozet' }, {
          intro: '“Vatan sevgisi önemlidir, çünkü…” Her gerekçenin altına şehirden iki örnek koy.',
          looks: [L('nermin', 84, 56, 'Nermin Abla', 'Nermin Abla kürsünün yanında.', [Q('olcut', 'İyi bir örnek nasıl olur?', 'Yaptığın iş o sözü gözle görünür kılıyorsa olur.', 'Nermin Abla: “Örnek, sözü gözle görünür kılmalı.”')]), L('kursu', 48, 44, 'Kürsü', 'Kürsüde üç yarım cümle bekliyor.')],
          need: ['olcut'], good: G('Meydandakiler üç gerekçeni de örnekleriyle dinledi.', 'Önermeni yaptıklarınla sınadın. Başka gerekçeler de kurulabilir.'), hints: ['Örneğin sonucunu düşün.', 'Bir kart hiçbir yere gitmiyor.'],
        }),
      d20([C('boya', 'Duvarı birlikte boyadık'), C('cop', 'Dere kıyısını temizledik'), C('sepet', 'Ustanın yolunu kaydettik'), C('harita', 'Emanet haritayı koruduk'), C('corba', 'Hasta komşuya çorba götürdük'), C('yol', 'Yeni komşuya yol gösterdik'), C('uyku', 'Bütün gün uyudum')],
        { boya: 'guzel', cop: 'guzel', sepet: 'koru', harita: 'koru', corba: 'gozet', yol: 'gozet' }, {
          intro: 'Kürsüde ikinci tur: yeni örneklerle aynı düşünceyi sına.',
          looks: [L('nermin', 84, 56, 'Nermin Abla', 'Nermin Abla yeni kartları getirdi.', [Q('olcut', 'Her kart örnek olur mu?', 'Olmaz; biri yalnız kendini ilgilendiriyor olabilir.', 'Nermin Abla: “Her kart örnek olmaz.”')]), L('kursu', 48, 44, 'Kürsü', 'Üç yarım cümle yine bekliyor.')],
          need: ['olcut'], good: G('Yeni örneklerin de sözünü taşıdı.', 'Aynı çıkarımı yeni örneklerle destekledin.'), hints: ['Güzelleştiren, koruyan, gözeten: hangisi hangisi?', 'Bir kart dışarıda kalacak.'],
        }),
    ],
  });

  window.IS_CONTENT = { TASKS, MENTOR: 'Nermin Abla' };
})();
