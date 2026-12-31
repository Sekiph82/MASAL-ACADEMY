/*
 * Görev Planlayıcısı: 20 görev, her biri farklı türde bir planlama sorunu (yalnız veri).
 * Her görevin iki biçimi vardır: ilki oynanır; yanlışta hemen ardından ikincisi gelir.
 *
 * Seçenek: [metin] doğru; [metin, yanlışın nedeni] yanlış.
 * Kural (rules): ['need',id,neden] ['ban',id,neden] ['first',id,neden] ['before',a,b,neden]
 *   ['maxcost',n,neden] ['mingain',n,neden] ['can',iş,[yardımcılar],neden] ['max',yardımcıBaşıİş,neden]
 */
;(function (window) {
  'use strict'

  var pick = function (q, options, code) { return { t: 'pick', q: q, options: options, code: code } }
  /** Gerekçe cümlesi: boşluğa doğru bağlantı sözü yerleştirilir. */
  var link = function (a, b, words) { var o = pick(a + ' … ' + b, words, 'E_LINK_WORD'); o.link = [a, b]; return o }
  var seq = function (ask, rules, solution, code) { return { t: 'build', mode: 'seq', ask: ask, rules: rules, solution: solution, code: code } }
  var set = function (ask, rules, solution, code) { return { t: 'build', mode: 'set', ask: ask, rules: rules, solution: solution, code: code } }
  var who = function (ask, helpers, rules, solution, code) { return { t: 'build', mode: 'who', ask: ask, helpers: helpers, rules: rules, solution: solution, code: code } }
  /** Haritadaki bir yer ya da iş: [kimlik, ad, görünüş, ek]. */
  var S = function (id, name, look, extra) { var o = { id: id, name: name, look: look }; for (var k in extra) o[k] = extra[k]; return o }

  var ICIN = [['için'], ['ama', '“Ama” karşıtlık bildirir; burada amaç anlatılıyor.'], ['oysa', '“Oysa” beklenenin tersini bildirir; burada amaç anlatılıyor.']]
  var BUYUZDEN = [['bu yüzden'], ['çünkü', '“Çünkü” sonrasında neden gelir; burada ikinci kısım sonuç.'], ['buna karşın', '“Buna karşın” karşıtlık bildirir; burada ikinci kısım sonuç.']]

  var TASKS = []
  var task = function (key, o) { o.key = key; TASKS.push(o) }

  /* 1 — Uçuş planı: uzak çiçek, küçük kese. */
  var fl = function (id, name, look, q, r, drops) { return S(id, name, look, { q: q, r: r, drops: drops }) }
  var route = function (helper, text, need, flowers, solution) {
    return {
      helper: helper, text: text, need: need, cap: 4, budget: 10,
      sites: flowers, tried: ['aycicegi', 'hive'],
      steps: [
        pick(helper + ' adlı arının planında sorun neydi?', [
          ['Kese küçüktü; güneş uzak çiçeğe ikinci sefere yetmiyordu.'],
          ['Uzak çiçekte nektar bitmişti; kese boş döndü.', 'Metne yeniden bak: çiçek nektarla doluydu ve kese doldu.'],
          ['Güneş yolda battı; nektar kovana hiç ulaşamadı.', 'Uçuşu düşün: arı kovana döndü. Eksik olan damla sayısıydı.'],
        ], 'E_PROBLEM_MISREAD'),
        { t: 'build', mode: 'route', ask: 'Haritada çiçeklere ve kovana sırayla dokun.', solution: solution, code: 'E_SUN_LATE' },
        link('Yavrulara ' + need + ' damla getirmek', 'bu planı kurdum.', ICIN),
        link('Kesem en çok 4 damla alıyor,', 'iki sefer yapacağım.', BUYUZDEN),
        pick('Senin planın neden işe yaradı?', [
          ['Kesemi iki seferde doldurdum; gereken nektar geldi.'],
          ['Daha kısa bir yol uçtum; bu yüzden nektar çoğaldı.', 'Uçuş satırına bak: senin yolun daha kısa değil.'],
          ['Damlası en çok olan tek bir çiçeği seçtim; o çiçek hepsine yetti.', 'Yol satırına bak: tek çiçeğe değil, birkaç çiçeğe uğradın.'],
        ], 'E_PLAN_EVALUATION'),
      ],
    }
  }
  task('nektar', {
    title: 'Akşam olmadan nektar',
    variants: [
      route('Tombik', 'Yavru arılar acıktı. Güneş batmadan kovana 6 damla nektar gelmeli. Tombik hiç düşünmeden uzaktaki büyük ayçiçeğine uçtu. Çiçek nektar doluydu ama kesesi yalnız 4 damla alıyordu.', 6,
        [fl('papatya', 'Papatya', 'daisy', -2, 0, 2), fl('yonca', 'Yonca', 'clover', -2, 1, 2), fl('gelincik', 'Gelincik', 'poppy', 2, -1, 2), fl('aycicegi', 'Ayçiçeği', 'sunflower', 1, -4, 8)],
        ['papatya', 'yonca', 'hive', 'gelincik', 'hive']),
      route('Pıtır', 'Bu akşam kovana misafir arılar geliyor. Güneş batmadan 7 damla nektar gerekiyor. Pıtır en çok damla nerede diye baktı ve uzaktaki ayçiçeğine gitti. Kesesi yalnız 4 damla alıyordu.', 7,
        [fl('menekse', 'Menekşe', 'clover', 2, 0, 2), fl('nergis', 'Nergis', 'daisy', 2, -1, 2), fl('lale', 'Lale', 'poppy', -2, 1, 3), fl('aycicegi', 'Ayçiçeği', 'sunflower', -1, 4, 8)],
        ['menekse', 'nergis', 'hive', 'lale', 'hive']),
    ],
  })

  /* 2 — İşlerin sırası. */
  var order = function (helper, text, sites, tried, why, rules, solution, a, b) {
    return {
      helper: helper, text: text, sites: sites, tried: tried,
      steps: [
        pick(helper + ' işe başladı. Planında sorun neydi?', why, 'E_ORDER'),
        seq('İşlere yapılacağı sırayla dokun.', rules, solution, 'E_ORDER'),
        link(a, b, BUYUZDEN),
      ],
    }
  }
  task('petek', {
    title: 'Önce hangisi?',
    variants: [
      order('Minnoş', 'Kovanda bal saklanacak. Minnoş’un notu şöyle: “Balı taşıyacağım, sonra petek öreceğim, en son gözlerin ağzını kapatacağım.” Minnoş balı getirdi ama koyacak göz bulamadı.',
        [S('bal', 'Balı taşı', 'water'), S('petek', 'Petek ör', 'comb'), S('kapak', 'Gözü kapat', 'wax')], ['bal', 'petek', 'kapak'],
        [['Balı koyacak petek, bal getirildiğinde hazır değildi.'], ['Minnoş’un getirdiği bal, bütün gözleri doldurmaya yetmedi.', 'Metinde balın azlığından söz edilmiyor; koyacak yer yoktu.'], ['Gözlerin ağzı kapatılmadan bütün bal döküldü.', 'Sıra kapatmaya hiç gelmedi; sorun daha ilk işte çıktı.']],
        [['before', 'petek', 'bal', 'Bal gelmeden önce koyacağın petek hazır olmalı.'], ['before', 'bal', 'kapak', 'Boş gözü kapatırsan bal içeri giremez.'], ['need', 'petek', 'Petek örülmeden bal saklanamaz.'], ['need', 'bal', 'Bal taşınmadı.'], ['need', 'kapak', 'Ağzı açık göz balı korumaz.']],
        ['petek', 'bal', 'kapak'], 'Bal gelince koyacak yer olmalı,', 'önce petek öreceğim.'),
      order('Vızvız', 'Kraliçe için yumurta odası hazırlanacak. Vızvız önce yumurtayı odaya koymak istedi. Sonra odayı temizleyecek, en son balmumuyla duvarı onaracaktı. Oda kirli ve duvarı kırıktı; yumurta yuvarlanmaya başladı.',
        [S('yumurta', 'Yumurtayı koy', 'comb'), S('temizlik', 'Odayı temizle', 'leaf'), S('onarim', 'Duvarı onar', 'wax')], ['yumurta', 'temizlik', 'onarim'],
        [['Yumurta, oda hazırlanmadan içine konmak istendi.'], ['Balmumu bitince duvar yarım kaldı, oda açık kaldı.', 'Metinde balmumunun bittiği söylenmiyor.'], ['Temizlik çok uzun sürdü, yumurta beklerken üşüdü.', 'Temizliğe henüz başlanmamıştı bile.']],
        [['before', 'temizlik', 'yumurta', 'Yumurta kirli odaya konmaz.'], ['before', 'onarim', 'yumurta', 'Kırık duvar onarılmadan yumurta güvende olmaz.'], ['need', 'yumurta', 'Yumurta odasına konmadı.'], ['need', 'temizlik', 'Oda temizlenmedi.'], ['need', 'onarim', 'Duvar onarılmadı.']],
        ['temizlik', 'onarim', 'yumurta'], 'Oda hazır olmadan yumurta konmaz,', 'önce odayı hazırlayacağım.'),
    ],
  })

  /* 3 — Öncelik: en acil iş. */
  var priority = function (helper, text, sites, tried, why, first, firstWhy, a) {
    var ids = sites.map(function (s) { return s.id })
    return {
      helper: helper, text: text, sites: sites, tried: tried,
      steps: [
        pick(helper + ' planında neyi yanlış yaptı?', why, 'E_PRIORITY'),
        seq('En acil olandan başlayarak işlere dokun.', [['first', first, firstWhy]].concat(ids.map(function (id) { return ['need', id, 'Bir iş planda yok; hiçbir iş unutulmamalı.'] })),
          [first].concat(ids.filter(function (id) { return id !== first })), 'E_PRIORITY'),
        link(a, 'ilk o işi yapacağım.', BUYUZDEN),
      ],
    }
  }
  task('oncelik', {
    title: 'En acil olan',
    variants: [
      priority('Tombik', 'Sıcak bir öğle vakti. Kapıdaki nöbetçi arı susuzluktan bayılmak üzere. Aynı anda kovanın girişi süslenmek istiyor, yerde de birkaç yaprak duruyor. Tombik “Önce süsü asayım, çok güzel olacak!” dedi ve süse koştu.',
        [S('sus', 'Süs as', 'lantern'), S('su', 'Nöbetçiye su', 'water'), S('yaprak', 'Yaprakları süpür', 'leaf')], ['sus', 'su', 'yaprak'],
        [['Bekleyebilecek işi, hiç bekleyemeyecek işin önüne koydu.'], ['Süsü asacak yeri bilmediği için vakit kaybetti.', 'Metinde süsün yeriyle ilgili bir sorun yok.'], ['Üç işi tek başına yapamayacağını hiç düşünmedi.', 'Üç küçük iş yapılabilir; sorun hangisinin önce geldiği.']],
        'su', 'Bayılmak üzere olan arı bekleyemez; önce ona su götür.', 'Nöbetçi arı bekleyemez,'),
      priority('Pıtır', 'Gece yaklaşırken rüzgâr çıktı. Yavru odasının örtüsü uçmuş, yavrular üşüyor. Kovanda ayrıca boş kaplar yıkanacak ve yeni bir tabela boyanacak. Pıtır “Tabelayı şimdi boyarsam sabaha kurur.” diye düşündü ve boyaya gitti.',
        [S('tabela', 'Tabela boya', 'note'), S('ortu', 'Yavruları ört', 'leaf'), S('kap', 'Kapları yıka', 'water')], ['tabela', 'ortu', 'kap'],
        [['Üşüyen yavrular beklerken acelesi olmayan işi seçti.'], ['Boyanın sabaha kadar kuruyacağını yanlış hesapladı.', 'Boyanın kuruması değil, yavruların üşümesi asıl sorun.'], ['Kapları yıkayacak suyu önceden getirmeyi unuttu.', 'Metinde suyla ilgili bir eksik yok.']],
        'ortu', 'Üşüyen yavrular bekleyemez; önce onları ört.', 'Yavrular üşüyor,'),
    ],
  })

  /* 4 — Metindeki koşul gözden kaçmış. */
  var choose = function (helper, text, sites, tried, why, rules, solution, code, eval_) {
    var o = {
      helper: helper, text: text, sites: sites, tried: tried,
      steps: [
        pick(helper + ' planında neyi gözden kaçırdı?', why, code),
        set('Plana alacağın yerlere dokun.', rules, solution, code),
      ],
    }
    if (eval_) o.steps.push(pick('Senin planın neden daha iyi?', eval_, 'E_PLAN_EVALUATION'))
    return o
  }
  task('kosul', {
    title: 'Mektuptaki koşul',
    variants: [
      choose('Vızvız', 'Sevgili arı, bahçeden iki çiçeğin tozunu getirir misin? Yalnız küçük bir ricam var: Yeni ilaçlanan güllere sakın konma, bir hafta beklemek gerekiyor. Lavanta, kekik ve adaçayı serbest. Selamlar, bahçıvan. — Vızvız mektubu alır almaz güle uçtu.',
        [S('gul', 'Gül', 'poppy'), S('lavanta', 'Lavanta', 'clover'), S('kekik', 'Kekik', 'leaf'), S('adacayi', 'Adaçayı', 'daisy')], ['gul', 'lavanta'],
        [['Mektupta güllerin ilaçlandığı yazıyordu.'], ['Lavantanın açmadığı mektupta yazıyordu.', 'Mektupta lavanta serbest çiçekler arasında.'], ['Bahçıvan üç çiçekten toz istemişti.', 'Mektupta iki çiçeğin tozu isteniyor.']],
        [['ban', 'gul', 'Güller ilaçlı; mektup açıkça uyarıyor.'], ['mingain', 2, 'İki farklı çiçekten toz gerekiyor.'], ['maxcost', 2, 'Yalnız iki çiçek istendi.']].map(function (r) { return r }),
        ['lavanta', 'kekik'], 'E_CONDITION',
        [['Mektuptaki uyarıya uydum, istenen sayıda çiçek seçtim.'], ['Bahçedeki en renkli, en büyük ve en güzel kokulu çiçeklere gittim.', 'Renk ve büyüklük mektupta hiç geçmiyor.'], ['Kovana en yakın olan çiçekleri sırayla dolaştım.', 'Yakınlık değil, mektuptaki koşul önemli.']]),
      choose('Minnoş', 'Arı kardeş, pazar sabahı okul bahçesinden iki yerden su damlası topla. Havuz boşaltıldı, orada su yok. Çeşme, yağmur kovası ve çiçek tabağı dolu. İki yer yeter, fazlasını taşıyamazsın. Kolay gelsin, hademe amca. — Minnoş doğruca havuza uçtu.',
        [S('havuz', 'Havuz', 'stone'), S('cesme', 'Çeşme', 'water'), S('kova', 'Yağmur kovası', 'comb'), S('tabak', 'Çiçek tabağı', 'daisy')], ['havuz', 'cesme'],
        [['Notta havuzun boşaltıldığı yazıyordu.'], ['Notta çeşmenin bozuk olduğu yazıyordu.', 'Notta çeşme dolu yerler arasında.'], ['Hademe amca üç yerden su istemişti.', 'Notta iki yerin yeteceği yazıyor.']],
        [['ban', 'havuz', 'Havuz boşaltılmış; not bunu söylüyor.'], ['mingain', 2, 'İki yerden su gerekiyor.'], ['maxcost', 2, 'İkiden fazlasını taşıyamazsın.']],
        ['cesme', 'kova'], 'E_CONDITION',
        [['Notta boş olduğu yazan yeri almadım, iki dolu yer seçtim.'], ['Bahçedeki en büyük su yerini ilk sıraya yazdım.', 'En büyük yer boş olan havuzdu; büyüklük yetmez.'], ['Kovaya en yakın duran iki yere birlikte uğradım.', 'Yakınlık değil, notta yazan durum önemli.']]),
    ],
  })

  /* 5 — Yardımcının becerisi. */
  var ARI = function (list) { return list.map(function (x) { return { id: x[0], name: x[1] } }) }
  var team = function (helper, text, sites, helpers, triedNote, why, rules, solution, code, extra) {
    var o = {
      helper: helper, text: text, sites: sites, tried: sites.map(function (s) { return s.id }), triedNote: triedNote,
      steps: [pick('İlk görev dağılımında sorun neydi?', why, code), who('Bir işe, sonra o işi yapacak arıya dokun.', helpers, rules, solution, code)],
    }
    if (extra) o.steps.push(extra)
    return o
  }
  task('beceri', {
    title: 'Kim neyi yapabilir?',
    variants: [
      team('Tombik', 'Duyuru: Yarın kovan onarılacak. Balmumu ısıtmayı yalnız büyük arılar yapabilir; Tombik büyük arıdır. Yavru Pıtır henüz uzağa uçamaz, ama kovanın içinde temizlik yapabilir. Minnoş hızlı uçar ve uzaktan çamur taşıyabilir. İlk listede balmumu Pıtır’a yazıldı.',
        [S('balmumu', 'Balmumu ısıt', 'wax'), S('camur', 'Uzaktan çamur', 'stone'), S('temiz', 'İçeriyi temizle', 'leaf')], ARI([['tombik', 'Tombik'], ['pitir', 'Pıtır'], ['minnos', 'Minnoş']]),
        'Pıtır balmumunu ısıtamadı; iş yarım kaldı.',
        [['Bir iş, onu yapamayacak olan küçük arıya verildi.'], ['Onarım için gereken çamur listeye hiç yazılmadı, hesaba katılmadı.', 'Çamur taşıma işi listede var.'], ['Bütün işlerin hepsi tek bir arıya yüklenmişti.', 'Üç iş üç arıya dağıtılabilir; sorun kime ne düştüğü.']],
        [['can', 'balmumu', ['tombik'], 'Balmumunu yalnız büyük arı ısıtabilir.'], ['can', 'camur', ['minnos'], 'Uzaktaki çamuru hızlı uçan Minnoş taşıyabilir.'], ['can', 'temiz', ['pitir'], 'Pıtır uzağa uçamaz; ona kovan içindeki iş uygundur.'], ['max', 1, 'Her arıya bir iş düşmeli; diğerleri boş kalmasın.']],
        { balmumu: 'tombik', camur: 'minnos', temiz: 'pitir' }, 'E_SKILL'),
      team('Pıtır', 'Kovanda şenlik var. Davul çalmayı yalnız Vızvız bilir. Tombik ağır yükü rahat kaldırır. Minnoş küçüktür, ağır bir şey taşıyamaz ama fenerleri yakmayı sever ve iyi becerir. İlk listeye bakınca ağır bal küpünün Minnoş’a yazıldığı görülüyor.',
        [S('kup', 'Bal küpünü taşı', 'comb'), S('davul', 'Davul çal', 'stone'), S('fener', 'Fener yak', 'lantern')], ARI([['vizviz', 'Vızvız'], ['tombik', 'Tombik'], ['minnos', 'Minnoş']]),
        'Minnoş küpü kaldıramadı; şenlik bekledi.',
        [['Ağır iş, onu kaldıramayacak küçük arıya verildi.'], ['Şenlik akşamı için bir tane bile fener hazırlanmadığı unutuldu.', 'Fener işi listede var.'], ['Davul çalacak bir arı kovanda hiç bulunmuyordu.', 'Metne göre Vızvız davul çalmayı biliyor.']],
        [['can', 'kup', ['tombik'], 'Ağır küpü Tombik kaldırabilir.'], ['can', 'davul', ['vizviz'], 'Davulu yalnız Vızvız çalabiliyor.'], ['can', 'fener', ['minnos'], 'Fener yakmak küçük Minnoş’a uygun.'], ['max', 1, 'Her arıya bir iş düşmeli.']],
        { kup: 'tombik', davul: 'vizviz', fener: 'minnos' }, 'E_SKILL'),
    ],
  })

  /* 6 — Adil paylaşım. */
  task('adalet', {
    title: 'İş bölümü adil mi?',
    variants: [
      team('Minnoş', '“Dört iş var, dördünü de ben mi yapacağım?” diye sordu Minnoş. Tombik gülümsedi: “Sen çok hızlısın.” Pıtır itiraz etti: “Hızlı olması yorulmayacağı anlamına gelmez. Ben de buradayım, Tombik de. Kimseye ikiden fazla iş düşmesin, herkes en az bir iş alsın.” Minnoş rahat bir nefes aldı, ama liste henüz değişmemişti. Akşam yaklaşıyordu. Sen listeyi onlar için yeniden kurar mısın? Kimsenin üzülmesini istemiyorlar.',
        [S('su', 'Su getir', 'water'), S('polen', 'Polen diz', 'daisy'), S('nobet', 'Nöbet tut', 'lantern'), S('temiz', 'Temizlik yap', 'leaf')], ARI([['minnos', 'Minnoş'], ['tombik', 'Tombik'], ['pitir', 'Pıtır']]),
        'Bütün işler Minnoş’a kaldı; akşama yorgunluktan uyuyakaldı.',
        [['Bütün yük tek arıya bindirildi, diğerleri boş kaldı.'], ['Minnoş yeterince hızlı olmadığı için geç kaldı.', 'Metinde Minnoş’un hızlı olduğu söyleniyor.'], ['Nöbet işi için uygun olan bir arı bulunamadı.', 'Metinde nöbete özel bir koşul yok.']],
        [['max', 2, 'Pıtır’ın dediği gibi kimseye ikiden fazla iş düşmemeli.'], ['min', 1, 'Herkes en az bir iş almalı.']],
        { su: 'minnos', polen: 'tombik', nobet: 'pitir', temiz: 'minnos' }, 'E_UNFAIR'),
      team('Tombik', '“Kışlık hazırlık uzun iş,” dedi Vızvız, “ben hepsini Tombik’e yazdım, güçlü nasıl olsa.” Tombik içini çekti. Minnoş araya girdi: “Güçlü olan da dinlenir. Dört işi üçümüz bölüşelim. Hiçbirimiz ikiden fazla iş almasın, kimse de boş oturmasın.” Vızvız biraz düşündü ve listeyi yeniden yazmaya karar verdi. Kış gelmeden bütün işlerin bitmesi gerekiyor, ama kimse hastalanmamalı. Liste bu akşam asılacak. Herkes adını listede görecek.',
        [S('bal', 'Balı diz', 'comb'), S('mum', 'Mum yoğur', 'wax'), S('yaprak', 'Yaprak topla', 'leaf'), S('tas', 'Kapıyı destekle', 'stone')], ARI([['tombik', 'Tombik'], ['minnos', 'Minnoş'], ['vizviz', 'Vızvız']]),
        'Tombik dört işi birden üstlendi; ikisi yarım kaldı.',
        [['İşler paylaşılmadı, hepsi güçlü diye birine yazıldı.'], ['Tombik ağır işlerin altından kalkacak kadar güçlü bir arı değildi.', 'Metinde Tombik’in güçlü olduğu söyleniyor.'], ['Kışlık hazırlık için hiç balmumu bulunamamıştı.', 'Balmumunun eksik olduğu söylenmiyor.']],
        [['max', 2, 'Hiçbir arı ikiden fazla iş almamalı.'], ['min', 1, 'Kimse boş oturmamalı.']],
        { bal: 'tombik', mum: 'minnos', yaprak: 'vizviz', tas: 'tombik' }, 'E_UNFAIR'),
    ],
  })

  /* 7 — Hava için pay bırakmak. */
  var spare = function (helper, text, sites, tried, why, rules, solution, code, eval_) {
    return {
      helper: helper, text: text, sites: sites, tried: tried,
      steps: [
        pick(helper + ' planı neden tutmadı?', why, code),
        set('Plana alacağın işlere dokun.', rules, solution, code),
        pick('Seçtiğin plan neden daha güvenli?', eval_, 'E_PLAN_EVALUATION'),
      ],
    }
  }
  task('pay', {
    title: 'Yağmur payı',
    variants: [
      spare('Pıtır', 'Kraliçe sabah herkese seslendi: “Öğleden sonra yağmur bekliyoruz; bulutlar gelmeden kovana dönmelisiniz. Güneşli sürenin tamamı altı saat, ama son iki saatte hava bozabilir. Polen toplamak şart, o üç saat sürer. Gezinti bir saat, uzak dereye gidiş üç saat.” Pıtır “Hiç boş vaktim kalmasın!” dedi ve altı saatin hepsini polen ile uzak dereye ayırdı. Sence bu altı saat nasıl bölünmeliydi? Planı sen yap.',
        [S('polen', 'Polen · 3 saat', 'daisy', { cost: 3, gain: 3 }), S('gezi', 'Gezinti · 1 saat', 'leaf', { cost: 1, gain: 1 }), S('dere', 'Uzak dere · 3 saat', 'water', { cost: 3, gain: 1 })], ['polen', 'dere'],
        [['Bozulabilecek son saatler için hiç boş süre bırakmadı.'], ['Polen toplamayı planın içine hiç koymadan yola çıktı.', 'Planında polen toplama vardı.'], ['Yağmurun sabahın erken saatlerinde başlayıp biteceğini sandı.', 'Metne göre yağmur öğleden sonra bekleniyor.']],
        [['need', 'polen', 'Polen toplamak şart.'], ['maxcost', 4, 'Son iki saatte hava bozabilir; en çok dört saatlik iş planla.'], ['mingain', 4, 'Kalan güvenli sürede bir iş daha sığıyor.']],
        ['polen', 'gezi'], 'E_NO_MARGIN',
        [['Yağmur erken gelse de kovana dönecek vaktim kalıyor.'], ['Güneşli sürenin tek bir dakikasını bile boşa harcamıyorum, her anı dolu.', 'Süreyi sonuna kadar doldurmak, yağmura yakalanmak demek.'], ['En uzak yere gidip en çok yeri gezmiş oluyorum.', 'Uzağa gitmek dönüşü geciktirir.']]),
      spare('Tombik', 'Akşam nöbetinden önce beş saat var. Meteoroloji arısı rüzgârın son bir saatte sertleşebileceğini söylüyor. Kanat onarımı mutlaka yapılmalı ve iki saat alıyor. Balmumu yoğurmak iki saat, uzak tepeyi görmek üç saat sürüyor. Tombik beş saati onarım ve uzak tepeyle tamamen doldurdu. Dönüş yolunda rüzgâra yakalandı ve nöbete geç kaldı. Yarın aynı saatlerde yine rüzgâr bekleniyor. Nöbet kaçırılmamalı. Sıra yine sende.',
        [S('kanat', 'Kanat onarımı · 2 saat', 'wax', { cost: 2, gain: 3 }), S('mum', 'Mum yoğur · 2 saat', 'comb', { cost: 2, gain: 2 }), S('tepe', 'Uzak tepe · 3 saat', 'stone', { cost: 3, gain: 1 })], ['kanat', 'tepe'],
        [['Rüzgâr ihtimali için kenarda hiç süre ayırmadı.'], ['Kanat onarımını yapmayı tamamen unutup gitti.', 'Planında kanat onarımı vardı.'], ['Nöbetin sabah olduğunu düşündüğü için acele etmedi.', 'Metne göre nöbet akşam.']],
        [['need', 'kanat', 'Kanat onarımı mutlaka yapılmalı.'], ['maxcost', 4, 'Son saatte rüzgâr sertleşebilir; en çok dört saatlik iş planla.'], ['mingain', 5, 'Kalan güvenli sürede bir iş daha sığıyor.']],
        ['kanat', 'mum'], 'E_NO_MARGIN',
        [['Rüzgâr erken çıksa bile nöbete yetişecek payım var.'], ['Beş saatin tamamını hiç ara vermeden iş ile doldurdum.', 'Boş pay kalmazsa küçük bir gecikme planı bozar.'], ['Tepeye çıkıp rüzgârın nereden geldiğini görüyorum.', 'Tepe üç saat sürer ve dönüşü geciktirir.']]),
    ],
  })

  /* 8 — İki amaç çatışıyor. */
  var clash = function (helper, text, sites, tried, why, rules, solution, eval_) {
    return {
      helper: helper, text: text, sites: sites, tried: tried,
      steps: [
        pick(helper + ' planı hangi iki şeyi çatıştırdı?', why, 'E_GOAL_CONFLICT'),
        seq('İki amacı da koruyan sırayla işlere dokun.', rules, solution, 'E_GOAL_CONFLICT'),
        pick('Planın iki amacı nasıl korudu?', eval_, 'E_PLAN_EVALUATION'),
      ],
    }
  }
  task('catisma', {
    title: 'İki istek birden',
    variants: [
      clash('Vızvız', 'Günlüğümden: Bugün iki sözüm vardı. Hasta yavru öğlene kadar sessizce uyumalıydı. Kovanın tahtası da bugün çakılmalıydı, yoksa gece soğuk girecekti. Ben sabah hemen çekice sarıldım; yavru ağlayarak uyandı. Çiçek sulamak sessiz bir iş, onu her zaman yapabilirim. Öğleden sonra yavru kalkmış olacak. Yarın aynı yanlışı yapmak istemiyorum. Bu yüzden işlerimi önceden yazıp sıraya koyacağım, sonra başlayacağım. Yarınki sayfayı birlikte dolduralım.',
        [S('cak', 'Tahtayı çak', 'stone'), S('uyku', 'Yavru uyusun', 'comb'), S('sula', 'Çiçekleri sula', 'water')], ['cak', 'uyku', 'sula'],
        [['Yavrunun sessizliğiyle gürültülü onarımı aynı saate koydu.'], ['Çiçek sulama işiyle yavrunun öğle yemeği saatini karıştırdı.', 'Yemekten söz edilmiyor.'], ['Onarımı geceye bıraktığı için soğuk içeri girdi.', 'Vızvız sabah çakmaya başladı, geceye bırakmadı.']],
        [['before', 'uyku', 'cak', 'Gürültülü iş, yavru uyuyup kalktıktan sonra yapılmalı.'], ['before', 'sula', 'cak', 'Sessiz işi yavru uyurken yap; çekici sonraya bırak.'], ['need', 'uyku', 'Yavrunun uykusu planda yok.'], ['need', 'cak', 'Tahta çakılmazsa gece soğuk girer.'], ['need', 'sula', 'Sessiz işi de plana koy.']],
        ['uyku', 'sula', 'cak'],
        [['Sessiz işi uyku saatine, gürültülü işi sonrasına koydum.'], ['Onarım işini tümüyle iptal ettim, yavru da akşama kadar uyudu.', 'Onarım iptal edilirse gece soğuk girer; bir amaç kaybolur.'], ['Çekici yavaş vurarak iki işi aynı anda bitirdim.', 'Planında işler aynı anda değil, sırayla yapılıyor.']]),
      clash('Minnoş', 'Minnoş’un notu: “Bal süzülürken kapı kapalı kalmalı, yoksa toz girer. Ama kovan da çok sıcak; havalandırmazsak herkes bunalır. Ben ikisini birden yaptım: süzerken kapıyı açtım, bal toz doldu.” Süzme işi bitince bal kaplanacak. Kaplar kapandıktan sonra toz artık zarar veremez. Minnoş yarın yeni bir sıra denemek istiyor. Hem bal temiz kalmalı hem de kovandaki arılar bunalmamalı. Ona yardım et. Birlikte düşünelim.',
        [S('suz', 'Balı süz', 'water'), S('hava', 'Kapıyı aç', 'leaf'), S('kapla', 'Kapları kapat', 'wax')], ['hava', 'suz', 'kapla'],
        [['Balı tozdan korumayla havalandırmayı aynı ana koydu.'], ['Kapları daha süzme işi başlamadan önce sıkıca kapatmış oldu.', 'Kapların önceden kapatıldığı söylenmiyor.'], ['Kovanda hava soğuk olduğu için kapıyı kapattı.', 'Metne göre kovan çok sıcak.']],
        [['before', 'suz', 'kapla', 'Süzülmeyen bal kaplanmaz.'], ['before', 'kapla', 'hava', 'Kapıyı, kaplar kapandıktan sonra aç; toz bala girmesin.'], ['need', 'suz', 'Bal süzülmedi.'], ['need', 'kapla', 'Açık kalan kaba toz girer.'], ['need', 'hava', 'Havalandırmazsan kovan çok ısınır.']],
        ['suz', 'kapla', 'hava'],
        [['Balı kapalı kapıyla süzüp kapladım, sonra havalandırdım.'], ['Kapıyı hiç açmadım, böylece bala toz girmedi.', 'Kapı hiç açılmazsa havalandırma amacı kaybolur.'], ['Kapıyı yarım açıp balı aynı anda süzmeye devam ettim.', 'Planında süzme ile havalandırma ayrı zamanlarda.']]),
    ],
  })

  /* 9 — Çalışıyor ama pahalı: iki plan arasında gerekçeli seçim. */
  var cost = function (helper, text, sites, tried, why, rules, solution, eval_) {
    return {
      helper: helper, text: text, sites: sites, tried: tried,
      steps: [
        pick(helper + ' planı işe yarıyor. Yine de sorun ne?', why, 'E_COST'),
        set('Daha az mumla aynı işi gören parçalara dokun.', rules, solution, 'E_COST'),
        pick('Planını arkadaşına nasıl savunursun?', eval_, 'E_PLAN_EVALUATION'),
      ],
    }
  }
  task('bedel', {
    title: 'İşe yarıyor ama pahalı',
    variants: [
      cost('Tombik', 'Kovanın çatısından su damlıyor. Tombik bütün çatıyı baştan balmumuyla kaplamayı önerdi. Damlama kesilir, ama bu hafta elimizde yalnız 6 parça mum var ve çatıyı kaplamak 6 parçanın hepsini yer. Kışın petek onarmak için de mum gerekecek. Çatlak küçük: onu tıkamak 2 parça, üstüne yaprak örtmek 1 parça ister. İkisi birlikte suyu durdurur. Tombik karar vermeden önce senin fikrini de duymak istiyor.',
        [S('tum', 'Tüm çatı · 6 mum', 'wax', { cost: 6, gain: 2 }), S('catlak', 'Çatlağı tıka · 2 mum', 'comb', { cost: 2, gain: 1 }), S('ortu', 'Yaprak ört · 1 mum', 'leaf', { cost: 1, gain: 1 })], ['tum'],
        [['Bütün mumu harcıyor, kışın onarıma hiç mum bırakmıyor.'], ['Damlayan suyu bu yöntem ne yapılırsa yapılsın durduramıyor.', 'Metne göre damlama kesilir; sorun başka.'], ['Çatıyı kaplamak için kovanda yeterli mum bulunmuyor.', 'Altı parça var ve altı parça yetiyor.']],
        [['mingain', 2, 'Su durmadı; çatlak kapanmalı ve üstü örtülmeli.'], ['maxcost', 3, 'Kışa mum kalmalı; daha az mum harcayan yol var.']],
        ['catlak', 'ortu'],
        [['Suyu durduruyor, kış onarımı için de mum artırıyor.'], ['Elimizdeki bütün mumu kullandığı için daha sağlam.', 'Senin planın bütün mumu kullanmıyor.'], ['Daha fazla iş yaptırdığı için daha değerli sayılır.', 'Değer, iş çokluğunda değil; aynı sonucu daha azla almakta.']]),
      cost('Pıtır', 'Pıtır gece yolunu aydınlatmak için on fener yakmayı planladı. Yol gerçekten aydınlanır. Ne var ki kovanda 10 ölçü yağ var ve her fener 1 ölçü yakıyor. Yarın gece de nöbet tutulacak. Yol yalnız iki yerde karanlık: köprü başı ve dönemeç. Oralara birer büyük fener koymak toplam 4 ölçü eder. Pıtır listesini değiştirmeden önce senin fikrini soruyor. Nöbet yarın da sürecek.',
        [S('on', 'On fener · 10 ölçü', 'lantern', { cost: 10, gain: 2 }), S('kopru', 'Köprüye fener · 2 ölçü', 'water', { cost: 2, gain: 1 }), S('donemec', 'Dönemece fener · 2 ölçü', 'stone', { cost: 2, gain: 1 })], ['on'],
        [['Yağın hepsini yakıyor, yarın geceye hiç yağ kalmıyor.'], ['On fener yakılsa bile yol yine de aydınlanmıyor.', 'Metne göre yol gerçekten aydınlanır.'], ['Fenerleri taşıyacak arı kovanda hiç kalmamış.', 'Taşıyıcı arıdan söz edilmiyor.']],
        [['mingain', 2, 'Karanlık iki yerin ikisi de aydınlanmalı.'], ['maxcost', 4, 'Yarın geceye yağ kalmalı; daha az yakan yol var.']],
        ['kopru', 'donemec'],
        [['İki karanlık yeri aydınlatıyor, yarına yağ da bırakıyor.'], ['On fenerden daha parlak olduğu için yolu gündüz yapar.', 'Daha parlak değil; yalnız gereken yerleri aydınlatıyor.'], ['Yağın tamamını tek gecede kullandığı için daha düzenli sayılır.', 'Senin planın yağın tamamını kullanmıyor.']]),
    ],
  })

  /* 10 — Neden ile sonuç karışmış. */
  var cause = function (helper, text, sites, tried, why, rules, solution, q2) {
    return {
      helper: helper, text: text, sites: sites, tried: tried,
      steps: [
        pick(helper + ' neyi karıştırdı?', why, 'E_CAUSE'),
        pick(q2[0], q2[1], 'E_CAUSE'),
        seq('Asıl nedeni gideren işlere sırayla dokun.', rules, solution, 'E_CAUSE'),
      ],
    }
  }
  task('neden', {
    title: 'Neden mi, sonuç mu?',
    variants: [
      cause('Minnoş', 'Kovanın zemini sürekli yapış yapış oluyor. Minnoş her saat yeri sildi, ama yer yine yapıştı. Dikkatli bakınca üst sıradaki bal gözlerinden birinin çatlak olduğu görüldü. Bal oradan damlıyor, yere düşüyor, arılar da bastıkça her yana yayılıyor. Minnoş ise “Yer yapışkan olduğu için bal damlıyor.” diyordu. Silmeyi bırakmadan önce damlamanın kaynağını bulmak gerekiyor. Sence Minnoş şimdi ne yapmalı? Planını hemen yaz.',
        [S('sil', 'Yeri sil', 'water'), S('onar', 'Çatlak gözü onar', 'comb'), S('bosalt', 'Gözdeki balı al', 'wax')], ['sil'],
        [['Yapışkan zemini neden sandı; oysa o, sonuçtu.'], ['Silerken kullandığı bezi neden sandı; oysa o yalnız bir araçtı.', 'Metinde bezle ilgili bir karışıklık yok.'], ['Arıların yürümesini sorunun tek nedeni sandı.', 'Arılar balı yayıyor ama damlamayı başlatmıyor.']],
        [['before', 'bosalt', 'onar', 'Dolu göz onarılmaz; önce içindeki balı al.'], ['before', 'onar', 'sil', 'Damlama sürerken silmek boşa gider.'], ['need', 'bosalt', 'Gözdeki bal alınmadı.'], ['need', 'onar', 'Çatlak kapanmadan damlama sürer.'], ['need', 'sil', 'Yerdeki bal da temizlenmeli.']],
        ['bosalt', 'onar', 'sil'],
        ['Zeminin yapışmasının asıl nedeni hangisi?', [['Üst sıradaki çatlak bal gözünden bal damlaması.'], ['Arıların kovanın içinde gün boyu çok fazla dolaşıp durması.', 'Dolaşmak balı yayar, ama balı yere düşüren çatlaktır.'], ['Zeminin her saat suyla yeniden silinmesi.', 'Silmek yapışkanlığı başlatmıyor.']]]),
      cause('Vızvız', 'Bahçedeki çiçekler soldu. Vızvız “Arılar gelmediği için çiçekler soldu.” dedi ve arıları oraya çağırdı. Oysa bahçıvan üç gündür hortumun delindiğini, suyun toprağa ulaşmadan yola aktığını yazmıştı. Toprak kurudu, çiçekler susuz kaldı, solan çiçeklerde nektar olmayınca arılar da uğramaz oldu. Çağrılan arılar boş döndü. Vızvız şimdi ne yapacağını bilmiyor; akşam olmadan bahçe için sağlam bir plan gerekiyor. Peki sen ne dersin?',
        [S('cagir', 'Arıları çağır', 'lantern'), S('hortum', 'Hortumu onar', 'wax'), S('sula', 'Toprağı sula', 'water')], ['cagir'],
        [['Arıların gelmemesini neden sandı; oysa o, sonuçtu.'], ['Bahçıvanın notunu neden sandı; oysa o, bir uyarıydı.', 'Vızvız notu neden saymadı, hiç dikkate almadı.'], ['Güneşin açmasını sorunun tek nedeni sanıp bekledi.', 'Metinde güneşten söz edilmiyor.']],
        [['before', 'hortum', 'sula', 'Delik hortumla sulanan su yine yola akar.'], ['ban', 'cagir', 'Solmuş çiçekte nektar yok; arı çağırmak sorunu çözmez.'], ['need', 'hortum', 'Delik kapanmadan su toprağa ulaşmaz.'], ['need', 'sula', 'Kuru toprak sulanmadı.']],
        ['hortum', 'sula'],
        ['Çiçeklerin solmasının asıl nedeni hangisi?', [['Delik hortum yüzünden suyun toprağa ulaşmaması.'], ['Arıların bahçedeki çiçeklere uğramayı bırakması.', 'Arılar çiçekler solduğu için gelmiyor; bu sonuç.'], ['Çiçeklerde toplanacak nektarın hiç kalmaması.', 'Nektarın kalmaması da solmanın sonucu.']]]),
    ],
  })

  /* 11 — Eksik bilgi: planlamadan önce sorulmalı. */
  var ask = function (helper, text, sites, tried, q, answer, rules, solution) {
    return {
      helper: helper, text: text, sites: sites, tried: tried,
      steps: [
        pick('Planı kurmadan önce neyi öğrenmelisin?', q, 'E_MISSING_INFO'),
        { t: 'build', mode: 'set', ask: 'Cevaba uygun yerlere dokun.', note: answer, rules: rules, solution: solution, code: 'E_MISSING_INFO' },
      ],
    }
  }
  task('bilgi', {
    title: 'Önce sor',
    variants: [
      ask('Pıtır', 'Kraliçe kısa bir not bıraktı: “Misafirler için tatlı hazırlayın.” Pıtır hemen en koyu kestane balını seçip kocaman bir tabak doldurdu. Akşam olunca misafirlerin yalnız iki küçük yavru olduğu, birinin de kestaneye alerjisi bulunduğu anlaşıldı. Tabağın çoğu ziyan oldu. Notta kaç kişinin geleceği ve neyi yiyemeyecekleri yazmıyordu. Sen işe başlamadan önce bunu düzeltebilirsin. Yarın yine misafir gelecek ve not yine çok kısa.',
        [S('kestane', 'Büyük tabak kestane balı', 'comb'), S('cicek', 'İki küçük kâse çiçek balı', 'daisy'), S('su', 'İki bardak su', 'water')], ['kestane'],
        [['Kaç misafir geleceğini ve neyi yiyemediklerini.'], ['Misafirlerin kovana hangi yoldan ve ne zaman geleceklerini.', 'Yol, hazırlanacak tatlıyı değiştirmez.'], ['Kraliçenin notu hangi kalemle yazdığını, yerini.', 'Bu bilgi tatlı planını etkilemez.']],
        'Cevap geldi: İki küçük yavru gelecek. Biri kestane yiyemiyor. Yanında içecek de istiyorlar.',
        [['ban', 'kestane', 'Misafirlerden biri kestane yiyemiyor.'], ['need', 'cicek', 'İki yavru için iki küçük kâse gerekiyor.'], ['need', 'su', 'İçecek de istediler.']],
        ['cicek', 'su']),
      ask('Tombik', 'Panoda şu yazıyordu: “Yarın gezi var, hazırlıklı gelin.” Tombik kalın bir kışlık yaprak pelerini ile ağır bir erzak küpü hazırladı. Sabah gezinin yakındaki gölete yapılacağı, havanın çok sıcak olacağı ve öğle olmadan dönüleceği öğrenildi. Tombik ağır yükle geride kaldı. Panoda nereye gidileceği, havanın nasıl olacağı ve ne kadar süreceği belirtilmemişti. Haftaya yeni bir gezi var ve pano yine aynı biçimde yazılmış.',
        [S('pelerin', 'Kalın pelerin', 'leaf'), S('matara', 'Su damlası matarası', 'water'), S('sapka', 'Geniş yaprak şapka', 'clover')], ['pelerin'],
        [['Nereye, ne kadar süre ve nasıl havada gidileceğini.'], ['Panodaki yazıyı hangi arının ne zaman astığını.', 'Bu, hazırlığı değiştirmez.'], ['Gölette geçen yıl kaç kurbağa görüldüğünü, yerini.', 'Gezi hazırlığı için gerekli değil.']],
        'Cevap geldi: Yakındaki gölete gidiliyor, hava çok sıcak, öğleye doğru dönülecek.',
        [['ban', 'pelerin', 'Hava çok sıcak; kalın pelerin yük olur.'], ['need', 'matara', 'Sıcakta su gerekir.'], ['need', 'sapka', 'Güneşten korunmak gerekir.']],
        ['matara', 'sapka']),
    ],
  })

  /* 12 — İki plan da çalışıyor; ölçüte göre seç ve gerekçele. */
  var two = function (helper, text, sites, choice, reason) {
    return {
      helper: helper, text: text, sites: sites, tried: [sites[0].id],
      steps: [pick('İki plan da olur. Nottaki isteğe hangisi uyar?', choice, 'E_CRITERION'), pick('Bu planı neden seçtin?', reason, 'E_REASON')],
    }
  }
  task('secim', {
    title: 'İki iyi plan',
    variants: [
      two('Minnoş', 'Polen ambarına iki yol var. Dere yolu kısadır; on dakikada varılır ama üstünde kuşların beklediği açık bir yer bulunur. Çalı yolu yirmi dakika sürer, baştan sona yaprakların altından geçer. İki yol da ambara çıkar, ikisinde de yük taşınabilir. Bugün yanında ilk kez uçacak bir yavru arı var ve Kraliçe “Acele yok, yavrunun güvende olması her şeyden önemli.” dedi. Sen hangisini önerirsin?',
        [S('dere', 'Dere yolu', 'water'), S('cali', 'Çalı yolu', 'leaf'), S('ambar', 'Ambar', 'comb')],
        [['Çalı yolu: uzun sürer ama yaprak altından gider.'], ['Dere yolu: kısa sürer ama açık alandan geçer.', 'Bu plan hızlı; oysa notta güvenlik istendi, acele yok denildi.']],
        [['Yavru yanımda ve güvenlik süreden daha önemli.'], ['Uzun süren bir yol her zaman kısa olandan daha iyidir.', 'Uzun olmak tek başına bir üstünlük değil.'], ['Dere yolu ambara hiç çıkmadığı için olmaz.', 'Metne göre iki yol da ambara çıkar.']]),
      two('Vızvız', 'Gece nöbeti için iki plan hazır. Birinci planda üç arı ikişer saat nöbet tutar; herkes uyur ama iki kez nöbet değişir. İkinci planda tek arı altı saat bekler; değişim olmaz, kimse uyandırılmaz. İki planda da kapı hiç boş kalmaz ve ikisi de daha önce denenmiştir. Bu gece bütün arılar gündüz çok yoruldu. Notta şu yazıyor: “Kimse altı saat ayakta kalmasın.” Nöbet bu akşam başlayacak; karar vermen gerekiyor.',
        [S('uclu', 'Üç kişilik nöbet', 'lantern'), S('tekli', 'Tek kişilik nöbet', 'stone'), S('kapi', 'Kovan kapısı', 'comb')],
        [['Üç arı ikişer saat: herkes uyur, iki kez değişilir.'], ['Tek arı altı saat: değişim olmaz, yalnız o arı ayakta bekler.', 'Notta kimsenin altı saat ayakta kalmaması isteniyor.']],
        [['Notta istenen koşulu yalnız bu nöbet düzeni sağlıyor.'], ['Nöbet değişimi ne kadar çok olursa nöbet de o kadar iyi olur.', 'Değişim sayısı tek başına iyilik ölçüsü değil.'], ['Tek kişilik planda kapı bütün gece boş kalıyor.', 'Metne göre iki planda da kapı boş kalmıyor.']]),
    ],
  })

  /* 13 — Bekleme süresi: beklerken başka iş yap. */
  var wait = function (helper, text, sites, tried, why, rules, solution) {
    return {
      helper: helper, text: text, sites: sites, tried: tried,
      steps: [pick(helper + ' planında zaman neden yetmedi?', why, 'E_WAITING'), seq('Zamanı iyi kullanan sırayla işlere dokun.', rules, solution, 'E_WAITING')],
    }
  }
  task('bekleme', {
    title: 'Beklerken ne yapılır?',
    variants: [
      wait('Tombik', 'Akşama kadar iki iş bitecek: mum yumuşatılacak ve petek örülecek; ayrıca yapraklar dizilecek. Mum güneşe konduktan sonra yumuşaması bir saat sürüyor ve kimsenin başında durması gerekmiyor. Yaprak dizmek de bir saatlik iş. Tombik önce yaprakları dizdi, sonra mumu güneşe koydu ve bir saat boyunca başında bekledi. Güneş battığında petek hâlâ örülmemişti. Tombik yarın yine aynı işleri yapacak. Sen ona yeni bir sıra önerebilirsin.',
        [S('koy', 'Mumu güneşe koy', 'wax'), S('yaprak', 'Yaprakları diz', 'leaf'), S('or', 'Petek ör', 'comb')], ['yaprak', 'koy', 'or'],
        [['Kendiliğinden olan işin başında boş yere bekledi.'], ['Mumun güneşte yumuşamayacağını hiç bilmiyordu.', 'Mumu güneşe koyduğuna göre bunu biliyordu.'], ['Yaprak dizmeyi iki kez yaptığı için geç kaldı.', 'Metinde yapraklar bir kez diziliyor.']],
        [['first', 'koy', 'Önce mumu güneşe koy; o beklerken sen başka iş yaparsın.'], ['before', 'yaprak', 'or', 'Mum yumuşarken yaprakları diz; petek örmeye mum hazır olunca geç.'], ['need', 'yaprak', 'Yapraklar dizilmedi.'], ['need', 'or', 'Petek örülmedi.']],
        ['koy', 'yaprak', 'or']),
      wait('Pıtır', 'Sabah üç iş var: polen ıslatıp dinlendirmek, kapları yıkamak ve dinlenen polenden yavru maması yapmak. Polen suda yarım saat kendi kendine bekliyor. Kap yıkamak da yarım saat sürüyor. Pıtır önce kapları yıkadı, sonra poleni ıslattı ve gözünü ondan ayırmadan oturdu. Yavrular acıkıp mama için ağlamaya başladı. Pıtır yarın aynı işleri daha erken bitirmek istiyor. Hem yavruların karnı doymalı hem kaplar temiz olmalı.',
        [S('islat', 'Poleni ıslat', 'water'), S('yika', 'Kapları yıka', 'stone'), S('mama', 'Mamayı yap', 'daisy')], ['yika', 'islat', 'mama'],
        [['Polen kendi beklerken yanında boş oturup süre yitirdi.'], ['Poleni hiç ıslatmadan, kuru kuru doğrudan yavrulara vermek istedi.', 'Pıtır poleni ıslattı.'], ['Kapları hiç yıkamadan mama koymaya kalkıştı.', 'Metne göre kapları önce yıkadı.']],
        [['first', 'islat', 'Önce poleni ıslat; o beklerken kapları yıkayabilirsin.'], ['before', 'yika', 'mama', 'Mama temiz kaba konmalı; kapları önce yıka.'], ['need', 'yika', 'Kaplar yıkanmadı.'], ['need', 'mama', 'Mama yapılmadı.']],
        ['islat', 'yika', 'mama']),
    ],
  })

  /* 14 — Denetlenmemiş varsayım. */
  var check = function (helper, text, sites, tried, why, rules, solution) {
    return {
      helper: helper, text: text, sites: sites, tried: tried,
      steps: [pick(helper + ' planı neye dayanıyordu?', why, 'E_UNCHECKED'), seq('Önce denetleyen bir sırayla işlere dokun.', rules, solution, 'E_UNCHECKED')],
    }
  }
  task('varsayim', {
    title: 'Emin misin?',
    variants: [
      check('Vızvız', 'Geçen hafta ıhlamur ağacı çiçekle doluydu. Vızvız bütün işçileri büyük kaplarla oraya göndermeyi planladı ve “Nasıl olsa çiçek vardır.” dedi. İşçiler vardığında çiçeklerin dökülmüş olduğunu gördü; kaplar boş döndü, gün de bitti. Tek bir arı önceden bakıp haber getirseydi herkes başka yere gidebilirdi. Bugün yine “Ihlamura gidelim!” deniliyor ve herkes kaplarını hazırlıyor. Ağaç kovana uzak olduğu için boş dönmek herkesi çok yoruyor.',
        [S('bak', 'Bir arı gidip baksın', 'lantern'), S('haber', 'Haberi dinle', 'note'), S('gonder', 'İşçileri gönder', 'comb')], ['gonder'],
        [['Geçen haftaki durumun hâlâ sürdüğünü varsayıyordu.'], ['İşçilerin sayısının her zaman yeteceğine dayanıyordu.', 'Sorun işçi sayısı değil, çiçeklerin durumu.'], ['Kapların küçük olduğu için dolacağına güveniyordu.', 'Kaplar büyüktü ve boş döndü.']],
        [['first', 'bak', 'Herkesi yollamadan önce bir arı gidip bakmalı.'], ['before', 'haber', 'gonder', 'Gelen haberi dinlemeden işçi gönderme.'], ['need', 'haber', 'Haber dinlenmedi.'], ['need', 'gonder', 'İşçiler gönderilmeli.']],
        ['bak', 'haber', 'gonder']),
      check('Minnoş', 'Minnoş, ambarda yirmi kap bal olduğunu hatırlıyordu. Bu yüzden şenlik için on beş kaplık ikram sözü verdi. Akşam ambar açılınca kapların çoğunun geçen ay kullanıldığı, yalnız sekiz kap kaldığı görüldü. Misafirlerin yarısı ikramsız kaldı. Ambardaki sayım defteri kapının yanında duruyordu, ama Minnoş açıp bakmamıştı. Yeni şenlik yaklaşıyor ve Minnoş yine söz vermek istiyor. Bu kez aynı durumun yaşanmaması için sıranı dikkatle kur.',
        [S('say', 'Kapları say', 'comb'), S('hesap', 'İkramı hesapla', 'note'), S('soz', 'Söz ver', 'lantern')], ['soz'],
        [['Hatırladığı sayının hâlâ doğru olduğuna dayanıyordu.'], ['Misafirlerin ikramı hiç istemeyeceğine dayanıyordu.', 'Minnoş ikram sözü verdi.'], ['Defterdeki sayıların yanlış yazıldığına dayanıyordu.', 'Minnoş defteri hiç açmadı.']],
        [['first', 'say', 'Söz vermeden önce elde ne olduğunu say.'], ['before', 'hesap', 'soz', 'Sayıya göre hesap yapmadan söz verme.'], ['need', 'hesap', 'İkram hesaplanmadı.'], ['need', 'soz', 'Şenlik için sözünü vermelisin.']],
        ['say', 'hesap', 'soz']),
    ],
  })

  /* 15 — Dinleme: duyurudaki ayrıntı (kayıt gelene dek metin gösterilir). */
  var heard = function (helper, text, sites, tried, why, build, eval_) {
    var o = { helper: helper, text: text, sites: sites, tried: tried, steps: [pick(helper + ' duyduklarında neyi kaçırdı?', why, build.code), build] }
    if (eval_) o.steps.push(eval_)
    return o
  }
  task('duyuru', {
    title: 'Dinle: kovan duyurusu', listen: true,
    variants: [
      heard('Tombik', 'Dikkat, dikkat! Bugün öğleden sonra batı kapısı onarım için kapalı olacak. Polen getirenler doğu kapısından girecek ve polenlerini alt ambara bırakacak. Üst ambar yeni mum döküldüğü için akşama kadar kullanılmayacak. Su getirenler ise doğrudan yavru odasının önüne gidecek. Tombik duyurunun yarısında uçup gitti, batı kapısından girip üst ambara gitmeyi planladı ve kapalı kapıda bekledi. Şimdi elinde polen dolu kesesiyle ne yapması gerektiğini sen planla.',
        [S('bati', 'Batı kapısı', 'stone'), S('dogu', 'Doğu kapısı', 'lantern'), S('alt', 'Alt ambar', 'comb'), S('ust', 'Üst ambar', 'wax')], ['bati', 'ust'],
        [['Hangi kapının ve ambarın kapalı olduğunu kaçırdı.'], ['Yavru odasında suyun hangi saatte dağıtılacağını hiç duymadı.', 'Duyuruda su için saat verilmiyor.'], ['Polen toplamanın bugün yasaklandığını duymadı.', 'Duyuruda polen yasağı yok.']],
        seq('Polenini götüreceğin yerlere sırayla dokun.', [['ban', 'bati', 'Batı kapısı onarım için kapalı.'], ['ban', 'ust', 'Üst ambar akşama kadar kullanılmayacak.'], ['before', 'dogu', 'alt', 'Önce kapıdan gir, sonra ambara git.'], ['need', 'dogu', 'İçeri doğu kapısından girilecek.'], ['need', 'alt', 'Polen alt ambara bırakılacak.']], ['dogu', 'alt'], 'E_DETAIL')),
      heard('Pıtır', 'Sevgili arılar, yarın sabah yavru bahçesinde ziyaret var. Ziyaretçiler güney çitinden girecek; kuzey çiti boyalı olduğu için kimse oraya konmasın. İkram masası gölgedeki taşın üstünde kurulacak. Güneşli masa sıcaktan balı akıttığı için kullanılmayacak. Pıtır yalnız ilk cümleyi dinledi, kuzey çitinden geçip ikramı güneşteki masaya götürmeyi planladı. İkram hazır, ama doğru yere doğru yoldan gitmesi gerekiyor. Ona yeni bir yol göster.',
        [S('kuzey', 'Kuzey çiti', 'wax'), S('guney', 'Güney çiti', 'leaf'), S('golge', 'Gölgedeki taş', 'stone'), S('masa', 'Güneşli masa', 'daisy')], ['kuzey', 'masa'],
        [['İkramın nereye kurulacağı bilgisini kaçırdı.'], ['Ziyaretçilerin kaç kişi olacağını hiç duymadı.', 'Duyuruda kişi sayısı verilmiyor.'], ['Ziyaretin bir hafta sonraya kaldığını duymadı.', 'Duyuruya göre ziyaret yarın sabah.']],
        seq('İkramı götüreceğin yola sırayla dokun.', [['ban', 'kuzey', 'Kuzey çiti boyalı.'], ['ban', 'masa', 'Güneşli masa kullanılmayacak.'], ['before', 'guney', 'golge', 'Önce çitten gir, sonra masayı kur.'], ['need', 'guney', 'Giriş güney çitinden.'], ['need', 'golge', 'İkram gölgedeki taşta kurulacak.']], ['guney', 'golge'], 'E_DETAIL')),
    ],
  })

  /* 16 — İki not çelişiyor: yenisi geçerli. */
  var newer = function (helper, text, sites, tried, why, build) {
    return { helper: helper, text: text, sites: sites, tried: tried, steps: [pick(helper + ' hangi hatayı yaptı?', why, 'E_OLD_INFO'), build] }
  }
  task('notlar', {
    title: 'İki not, bir doğru',
    variants: [
      newer('Minnoş', 'Kapıda iki not asılı. Pazartesi tarihli not: “Nektarı kırmızı kaplara koyun, sonra üst rafa kaldırın.” Çarşamba tarihli not: “Kırmızı kaplar çatladı. Bundan sonra nektar sarı kaplara konacak. Raf aynı.” Minnoş gözüne ilk çarpan pazartesi notunu okudu ve nektarı kırmızı kaba döktü; yarısı yere aktı. Bugün perşembe ve yeni nektar geldi; aynı yanlış tekrarlanmamalı. Nektarın bu kez ziyan olmaması için doğru yolu sen kur.',
        [S('kirmizi', 'Kırmızı kap', 'poppy'), S('sari', 'Sarı kap', 'sunflower'), S('ust', 'Üst raf', 'comb'), S('alt', 'Alt raf', 'stone')], ['kirmizi', 'ust'],
        [['Eski notu uyguladı; yeni not onu değiştirmişti.'], ['Yeni notu uyguladı ama rafı karıştırıp bıraktı.', 'Minnoş kırmızı kabı kullandı; bu eski notta.'], ['İki notu da okuyup ikisini birden uygulamaya çalıştı.', 'Metne göre yalnız ilk notu okudu.']],
        seq('Nektarın yolunu sırayla dokunarak kur.', [['ban', 'kirmizi', 'Kırmızı kaplar çatladı; yeni not bunu söylüyor.'], ['ban', 'alt', 'Raf değişmedi: üst raf.'], ['before', 'sari', 'ust', 'Önce kaba koy, sonra rafa kaldır.'], ['need', 'sari', 'Yeni not sarı kap diyor.'], ['need', 'ust', 'Kap üst rafa kaldırılmalı.']], ['sari', 'ust'], 'E_OLD_INFO')),
      newer('Vızvız', 'Defterde iki kayıt var. Sabah kaydı: “Toplanma meşe ağacının altında, önce fener yakılacak.” Öğle kaydı: “Meşenin dalı kırıldı, orası tehlikeli. Toplanma söğüdün altına alındı. Fener işi aynen geçerli.” Vızvız yalnız sabah kaydını okuyup meşeye gitti ve kimseyi bulamadı. Şimdi ikindi vakti; herkes toplanmak üzere ve fener henüz yakılmadı. Senin planın hangi kayda dayanmalı, iyi düşün. Acele etme. İki kaydı da oku.',
        [S('mese', 'Meşe altı', 'stone'), S('sogut', 'Söğüt altı', 'leaf'), S('fener', 'Fener yak', 'lantern')], ['fener', 'mese'],
        [['Sonradan yazılan kaydı hiç okumadan yola çıktı.'], ['Fener yakmayı unutup karanlıkta yolunu kaybetti.', 'Metinde fener unutulmuyor.'], ['İki kaydın saatini karıştırıp söğüde erken gitti.', 'Vızvız söğüde değil meşeye gitti.']],
        seq('Güncel kayda göre sırayla dokun.', [['ban', 'mese', 'Meşenin dalı kırık; öğle kaydı toplanma yerini değiştirdi.'], ['before', 'fener', 'sogut', 'Fener, toplanmadan önce yakılacak.'], ['need', 'fener', 'Fener işi aynen geçerli.'], ['need', 'sogut', 'Toplanma söğüdün altında.']], ['fener', 'sogut'], 'E_OLD_INFO')),
    ],
  })

  /* 17 — Çözüm yeni bir sorun doğuruyor. */
  var side = function (helper, text, sites, tried, why, rules, solution, eval_) {
    return {
      helper: helper, text: text, sites: sites, tried: tried,
      steps: [pick(helper + ' çözümü neye yol açtı?', why, 'E_SIDE_EFFECT'), set('Yeni sorun doğurmayan işlere dokun.', rules, solution, 'E_SIDE_EFFECT'), pick('Bir planı uygulamadan önce ne sormalısın?', eval_, 'E_PLAN_EVALUATION')],
    }
  }
  var SIDE_EVAL = [['Bu çözüm başka bir yerde yeni sorun çıkarır mı?'], ['Bu çözümü en çabuk hangi arı yapıp bitirebilir?', 'Hız, yeni bir sorun çıkıp çıkmayacağını göstermez.'], ['Bu çözüm bana daha önce hiç anlatılmış mıydı?', 'Duymuş olmak, sonucunu bilmek demek değil.']]
  task('yanetki', {
    title: 'Çözdü mü, bozdu mu?',
    variants: [
      side('Tombik', 'Kovan çok sıcaktı. Tombik serinlik olsun diye bütün duvarlardan delik açmayı önerdi ve bir tanesini açtı. İçerisi gerçekten serinledi, fakat gece o delikten karıncalar girip balın bir kısmını taşıdı. Oysa bunun yerine kapıda kanat çırparak hava akımı yapmak ya da kovanın üstüne geniş yapraklarla gölge kurmak da serinletir ve içeri kimse giremez. Pek çok arı bu öneriyi ilk anda beğenmişti.',
        [S('delik', 'Duvarı del', 'stone'), S('kanat', 'Kapıda kanat çırp', 'clover'), S('golge', 'Yaprakla gölge yap', 'leaf')], ['delik'],
        [['Serinletti ama balı alacak davetsizlere yol açtı.'], ['Kovanı hiç serinletmedi, tersine içerisi eskisinden de sıcak oldu.', 'Metne göre içerisi gerçekten serinledi.'], ['Kapıdaki nöbetçilerin işini tümüyle ortadan kaldırdı.', 'Nöbetçilerden söz edilmiyor.']],
        [['ban', 'delik', 'Delikten karıncalar giriyor.'], ['need', 'kanat', 'Hava akımı da gerekli.'], ['need', 'golge', 'Gölge de kovanı serinletir.']], ['kanat', 'golge'], SIDE_EVAL),
      side('Pıtır', 'Kapının önü çamur olmuştu. Pıtır çamuru örtmek için komşu çiçeklerin yapraklarını kopardı ve yola serdi. Yol kurudu, ama yapraksız kalan çiçekler iki gün sonra soldu ve nektar vermez oldu. Yere dökülmüş kuru yaprakları toplayıp sermek ve suyu küçük bir oluktan yana akıtmak da yolu kurutur; canlı çiçeklere hiç dokunulmaz. Pıtır ise yine yaprak koparmaya hazırlanıyor. Bu kez yolu kurutacak ama çiçeklere zarar vermeyecek bir plan gerekiyor.',
        [S('kopar', 'Canlı yaprak kopar', 'daisy'), S('kuru', 'Kuru yaprak ser', 'leaf'), S('oluk', 'Oluk aç', 'water')], ['kopar'],
        [['Yolu kuruttu ama nektar veren çiçeklere zarar verdi.'], ['Yolu hiç kurutamadı, çamur daha çok yayıldı yola.', 'Metne göre yol kurudu.'], ['Komşu kovanın kapısını yapraklarla kapatıp bıraktı.', 'Komşu kovandan söz edilmiyor.']],
        [['ban', 'kopar', 'Yaprağı koparılan çiçek soluyor.'], ['need', 'kuru', 'Kuru yapraklar yolu örtsün.'], ['need', 'oluk', 'Su yana akmazsa çamur geri gelir.']], ['kuru', 'oluk'], SIDE_EVAL),
    ],
  })

  /* 18 — Dinleme: konuşmadaki sıra. */
  var talk = function (helper, text, sites, tried, why, rules, solution) {
    return heard(helper, text, sites, tried, why, seq('Konuşmada anlaşılan sırayla işlere dokun.', rules, solution, 'E_ORDER'))
  }
  task('konusma', {
    title: 'Dinle: iki arı konuşuyor', listen: true,
    variants: [
      talk('Vızvız', '“Ben yavru odasına yaprak sereyim,” dedi Vızvız. Minnoş başını salladı: “Dur, oda daha ıslak. Önce kapıyı açıp kurutalım.” “Peki, kuruyunca sereyim.” “Evet, kuru yerde üşümezler. Yavruları da en son, yapraklar serildikten sonra taşırız.” Vızvız heyecandan yalnız ilk sözü aklında tuttu ve ıslak yere yaprak serdi. Şimdi odayı hazırlamak için doğru sırayı sen kur. Yavrular kapıda bekliyor. Acele gerek. Sen olsan?',
        [S('ser', 'Yaprak ser', 'leaf'), S('kurut', 'Odayı kurut', 'lantern'), S('tasi', 'Yavruları taşı', 'comb')], ['ser', 'kurut', 'tasi'],
        [['Konuşmanın devamındaki “önce kurutalım” sözünü.'], ['Minnoş’un yaprakların rengini seçtiği bölümü.', 'Konuşmada renkten söz edilmiyor.'], ['Yavruların yakında başka bir kovana taşınacağı haberini.', 'Böyle bir haber verilmiyor.']],
        [['before', 'kurut', 'ser', 'Islak yere yaprak serilmez; Minnoş önce kurutalım dedi.'], ['before', 'ser', 'tasi', 'Yavrular yapraklar serildikten sonra taşınacak.'], ['need', 'kurut', 'Oda kurutulmadı.'], ['need', 'ser', 'Yaprak serilmedi.'], ['need', 'tasi', 'Yavrular taşınmadı.']], ['kurut', 'ser', 'tasi']),
      talk('Tombik', '“Şenlik masasını kuralım,” dedi Tombik. Pıtır gülümsedi: “Kuralım, ama masa tozlu. İlk iş onu silmek.” “Sonra balı koyarım.” “Balı koymadan önce altına yaprak örtü ser, yoksa masa yapışır ve temizlemek uzun sürer.” Tombik “Tamam!” dedi ama aklında yalnız bal kaldı ve küpü tozlu masaya koydu. Misafirler gelmeden masanın doğru sırayla hazırlanması gerekiyor. Vakit daralıyor, herkes bekliyor. Sıra sende. Planını kur.',
        [S('bal', 'Balı koy', 'comb'), S('sil', 'Masayı sil', 'water'), S('ortu', 'Örtü ser', 'leaf')], ['bal', 'sil', 'ortu'],
        [['Silme ve örtü hakkında söylenen iki uyarıyı.'], ['Şenliğin hangi gün yapılacağı bilgisini unuttu.', 'Konuşmada gün söylenmiyor.'], ['Pıtır’ın masayı kendisinin kuracağı sözünü.', 'Pıtır böyle bir şey söylemiyor.']],
        [['before', 'sil', 'ortu', 'Örtü, silinmiş masaya serilir.'], ['before', 'ortu', 'bal', 'Bal, örtünün üstüne konacak.'], ['need', 'sil', 'Masa silinmedi.'], ['need', 'ortu', 'Örtü serilmedi.'], ['need', 'bal', 'Bal konmadı.']], ['sil', 'ortu', 'bal']),
    ],
  })

  /* 19 — Sınırlı taşıma, iki ihtiyaç. */
  var load = function (helper, text, sites, tried, why, rules, solution, eval_) {
    return { helper: helper, text: text, sites: sites, tried: tried, steps: [pick(helper + ' planı neden yetersiz kaldı?', why, 'E_CAPACITY'), set('Sepete alacaklarına dokun.', rules, solution, 'E_CAPACITY'), pick('Seçimini hangi düşünce belirledi?', eval_, 'E_PLAN_EVALUATION')] }
  }
  task('sepet', {
    title: 'Tek sefer, iki ihtiyaç',
    variants: [
      load('Minnoş', 'Uzaktaki hasta arıya tek seferde yardım götürülecek. Sepet en çok beş ölçü taşıyor. Doktor arı iki şeyin mutlaka gitmesini istedi: susuzluk için su, güç için bal. Su iki ölçü, bal iki ölçü yer tutuyor. Küçük bir polen topağı bir ölçü; büyük çiçek demeti ise dört ölçü. Minnoş ise hasta arı sevinsin diye demeti aldı; sepete polenden başka hiçbir şey sığmadı. Sepet hazır olunca yola hemen çıkılacak.',
        [S('su', 'Su · 2 ölçü', 'water', { cost: 2, gain: 2 }), S('bal', 'Bal · 2 ölçü', 'comb', { cost: 2, gain: 2 }), S('polen', 'Polen · 1 ölçü', 'daisy', { cost: 1, gain: 1 }), S('demet', 'Çiçek demeti · 4 ölçü', 'poppy', { cost: 4, gain: 0 })], ['demet', 'polen'],
        [['Güzel ama gerekmeyen şey, gerekli olanların yerini aldı.'], ['Hasta arının evini bulamadığı için yolda vakit yitirdi.', 'Metinde yol sorunu anlatılmıyor.'], ['Sepet aslında beş ölçüden çok daha fazlasını rahatça taşıyabiliyordu.', 'Sepet en çok beş ölçü taşıyor.']],
        [['need', 'su', 'Doktor su istedi.'], ['need', 'bal', 'Doktor bal istedi.'], ['maxcost', 5, 'Sepet beş ölçüyü aşamaz.'], ['mingain', 5, 'Sepette bir ölçülük yer daha var; işe yarayan bir şey sığar.']], ['su', 'bal', 'polen'],
        [['Önce zorunlu olanları koydum, kalan yere yararlıyı ekledim.'], ['En büyük görünen şeyi alıp sepeti hızlıca doldurdum.', 'Büyük demet gerekli şeylerin yerini kaplardı.'], ['Sepette boşluk kalsın diye yalnız tek bir şey aldım.', 'Senin sepetinde üç şey var ve yer tam kullanıldı.']]),
      load('Vızvız', 'Fırtınadan sonra köprüdeki nöbetçiye tek seferde malzeme götürülecek. Çanta en çok altı ölçü alıyor. Nöbetçinin mesajı: “Fenerim söndü, yağ şart. Üstüm ıslandı, kuru yaprak da şart.” Yağ iki ölçü, kuru yaprak üç ölçü, bir lokma bal bir ölçü, büyük davul dört ölçü. Vızvız ise nöbetçiye moral olsun diye davulu aldı; kuru yaprak çantaya sığmadı. Köprü uzak olduğu için ikinci bir sefer yapılamayacak.',
        [S('yag', 'Yağ · 2 ölçü', 'lantern', { cost: 2, gain: 2 }), S('yaprak', 'Kuru yaprak · 3 ölçü', 'leaf', { cost: 3, gain: 3 }), S('lokma', 'Bal lokması · 1 ölçü', 'comb', { cost: 1, gain: 1 }), S('davul', 'Davul · 4 ölçü', 'stone', { cost: 4, gain: 0 })], ['davul', 'yag'],
        [['İstenmeyen ağır eşya, zorunlu olana yer bırakmadı.'], ['Köprünün fırtınada yıkıldığını bilmeden yola çıktı.', 'Metne göre nöbetçi köprüde bekliyor.'], ['Çantaya her şeyin birlikte sığacağını hesapladı.', 'Davulla birlikte yaprak sığmadı.']],
        [['need', 'yag', 'Nöbetçi yağ istedi.'], ['need', 'yaprak', 'Nöbetçi kuru yaprak istedi.'], ['maxcost', 6, 'Çanta altı ölçüyü aşamaz.'], ['mingain', 6, 'Çantada bir ölçülük yer daha var.']], ['yag', 'yaprak', 'lokma'],
        [['Zorunlu iki şeyi koydum, artan yeri boşa bırakmadım.'], ['En gürültülü eşyayı seçtim ki nöbetçi uyanık kalsın.', 'Davul istenmedi ve yer kaplar.'], ['Çantadaki her ölçüyü tek bir büyük eşyaya ayırdım.', 'Senin çantanda üç ayrı şey var.']]),
    ],
  })

  /* 20 — Dinleme: mesajdaki son süre. */
  var deadline = function (helper, text, sites, tried, why, rules, solution) {
    return heard(helper, text, sites, tried, why, set('Süreye yetişecek işlere dokun.', rules, solution, 'E_DEADLINE'),
      pick('Plan yaparken son süre ne işe yarar?', [['Hangi işlerin şimdi, hangilerinin sonra olacağını belirler.'], ['Bütün işlerin mutlaka aynı gün bitmesini kesinleştirir.', 'Süre, her şeyi bugüne sığdırmaz; sıraya koymayı sağlar.'], ['Yalnız en sevilen işin en başa alınmasını gerektirir.', 'Sevmek değil, sürenin ne istediği belirler.']], 'E_PLAN_EVALUATION'))
  }
  task('sure', {
    title: 'Dinle: acil mesaj', listen: true,
    variants: [
      deadline('Pıtır', 'Merhaba, ben Kraliçe’nin habercisiyim. Gün batmadan iki şey bitmeli: kapı bekçilerine su gitmeli ve yavru odasının çatlağı kapanmalı. Gün batımına iki saat kaldı; her biri bir saat sürüyor. Kovanın boyanması ve süslenmesi de güzel olur ama onlar haftaya da yapılabilir. Pıtır mesajı duyunca önce boyaya başladı ve bekçiler susuz kaldı. Şimdi iki saatlik planı sen kur. Güneş alçalıyor. Vakit az.',
        [S('su', 'Bekçilere su · 1 saat', 'water', { cost: 1, gain: 1 }), S('catlak', 'Çatlağı kapat · 1 saat', 'wax', { cost: 1, gain: 1 }), S('boya', 'Boyama · 1 saat', 'clover', { cost: 1, gain: 0 }), S('sus', 'Süsleme · 1 saat', 'lantern', { cost: 1, gain: 0 })], ['boya', 'su'],
        [['Hangi işlerin gün batmadan bitmesi gerektiğini.'], ['Habercinin kovana hangi yönden geldiğini sormayı.', 'Bu bilgi planı değiştirmez.'], ['Boyanın renginin Kraliçe tarafından seçildiğini.', 'Mesajda renk seçimi yok.']],
        [['need', 'su', 'Su gün batmadan gitmeli.'], ['need', 'catlak', 'Çatlak gün batmadan kapanmalı.'], ['maxcost', 2, 'Yalnız iki saatin var; bekleyebilen iş haftaya kalsın.']], ['su', 'catlak']),
      deadline('Tombik', 'Selam, ambar sorumlusu konuşuyor. Yarın sabaha kadar iki iş şart: ıslanan polen serilip kurutulacak, ambar kapağı onarılacak. Yoksa polen küflenir. Akşama kadar üç saatimiz var; kurutma sermesi iki saat, kapak bir saat. Raf silmek ve etiket yazmak gelecek aya kalabilir. Tombik mesajı yarım dinleyip etiket yazmaya oturdu; polen hâlâ ıslak bekliyor. Zaman azalıyor ve planın yeniden yapılması gerekiyor. Acele et.',
        [S('polen', 'Poleni kurut · 2 saat', 'daisy', { cost: 2, gain: 2 }), S('kapak', 'Kapağı onar · 1 saat', 'wax', { cost: 1, gain: 1 }), S('raf', 'Raf sil · 1 saat', 'water', { cost: 1, gain: 0 }), S('etiket', 'Etiket yaz · 1 saat', 'note', { cost: 1, gain: 0 })], ['etiket', 'kapak'],
        [['Beklemeyecek işlerin hangileri olduğunu duymadı.'], ['Sorumlunun adını ve ambarın yerini sormayı unuttu.', 'Bu, işlerin sırasını değiştirmez.'], ['Etiketlerin hangi kalemle yazılacağını kaçırdı.', 'Kalemden söz edilmiyor.']],
        [['need', 'polen', 'Polen kurutulmazsa küflenir.'], ['need', 'kapak', 'Kapak sabaha kadar onarılmalı.'], ['maxcost', 3, 'Yalnız üç saatin var; bekleyebilen iş sonraya kalsın.']], ['polen', 'kapak']),
    ],
  })

  window.GAME_TASKS = TASKS
})(window)
;(function (window) {
  'use strict'
  /* Metinde akşam ya da gece geçen biçimler: harita da geceye döner. */
  window.GAME_TASKS.forEach(function (t) {
    t.variants.forEach(function (v) { v.night = /Gece |gece yolu|Gün batımına/.test(v.text) })
  })
})(window)
