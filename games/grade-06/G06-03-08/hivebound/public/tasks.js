/*
 * Görev Planlayıcısı: 20 görev, 20 ayrı iş (yalnız veri). Her görevin üç biçimi vardır;
 * yanlışta hemen ardından bir sonraki biçim gelir. Metin en çok 45 sözcüktür ve bütün
 * koşullar metnin içindedir; her ret nedeni metindeki o cümleye dayanır.
 *
 * Haritadaki her şey: [kimlik, ad, görünüş, ek]. Görünüşler app/game/props.ts içindedir.
 * Kural: ['need',id,neden] ['ban',id,neden] ['first',id,neden] ['before',a,b,neden]
 *   ['gap',a,b,neden] ['maxcost',n,neden] ['mingain',n,neden] ['can',iş,[arılar],neden]
 *   ['max',arıBaşıİş,neden] ['min',arıBaşıİş,neden]
 * fx: çiğnenen kuralın dünyada görünen sonucu: [etki, söz].
 */
;(function (window) {
  'use strict'

  var TASKS = []
  var task = function (key, title, variants, extra) { var t = { key: key, title: title, variants: variants }; for (var k in extra) t[k] = extra[k]; TASKS.push(t) }
  var S = function (id, name, look, extra) { var o = { id: id, name: name, look: look }; for (var k in extra) o[k] = extra[k]; return o }
  /** Bir biçim: yardımcı arı, metin, haritadakiler, denenen plan, adımlar ve görülen sonuçlar. */
  var F = function (helper, text, sites, tried, steps, extra) { var o = { helper: helper, text: text, sites: sites, tried: tried, steps: steps }; for (var k in extra) o[k] = extra[k]; return o }
  var B = function (mode, code, ask, extra) { var o = { t: 'build', mode: mode, code: code, ask: ask }; for (var k in extra) o[k] = extra[k]; return o }
  var bees = function (ids) {
    var names = { tombik: 'Tombik', pitir: 'Pıtır', minnos: 'Minnoş', vizviz: 'Vızvız' }
    return ids.map(function (id) { return { id: id, name: names[id] } })
  }
  var need = function (list) { return list.map(function (x) { return ['need', x[0], x[1]] }) }

  /* 1 — Uçuş yolunu çiz. */
  var fl = function (id, name, look, q, r, drops) { return S(id, name, look, { q: q, r: r, drops: drops }) }
  var route = function (helper, text, needed, flowers, solution) {
    return F(helper, text, flowers, ['aycicegi', 'hive'], [B('route', 'E_SUN_LATE', 'Çiçeklere ve kovana sırayla dokun.', { solution: solution })], { need: needed, cap: 4, budget: 10 })
  }
  task('nektar', 'Akşam olmadan nektar', [
    route('Tombik', 'Yavrular acıktı. Güneş batmadan (10 adım) kovana 6 damla gelmeli. Kese 4 damla alır; dolunca kovana boşalt. Tombik uzaktaki ayçiçeğine uçtu, yalnız 4 damla getirebildi.', 6,
      [fl('papatya', 'Papatya', 'daisy', -2, 0, 2), fl('yonca', 'Yonca', 'clover', -2, 1, 2), fl('gelincik', 'Gelincik', 'poppy', 2, -1, 2), fl('aycicegi', 'Ayçiçeği', 'sunflower', 1, -4, 8)],
      ['papatya', 'yonca', 'hive', 'gelincik', 'hive']),
    route('Pıtır', 'Akşama misafir var: güneş batmadan (10 adım) kovana 7 damla gerekiyor. Kese 4 damla alır; dolunca boşalt. Pıtır uzaktaki ayçiçeğine gitti, yalnız 4 damla getirdi.', 7,
      [fl('menekse', 'Menekşe', 'clover', 2, 0, 2), fl('nergis', 'Nergis', 'daisy', 2, -1, 2), fl('lale', 'Lale', 'poppy', -2, 1, 3), fl('aycicegi', 'Ayçiçeği', 'sunflower', -1, 4, 8)],
      ['menekse', 'nergis', 'hive', 'lale', 'hive']),
    route('Minnoş', 'Kraliçe güneş batmadan (10 adım) 5 damla istiyor. Kese 4 damla alır; kalanı ikinci seferde götür. Minnoş uzaktaki ayçiçeğine gitti ve 4 damlayla döndü.', 5,
      [fl('sumbul', 'Sümbül', 'lavender', -2, 0, 3), fl('kardelen', 'Kardelen', 'daisy', -2, 1, 2), fl('gelincik', 'Gelincik', 'poppy', 2, -1, 1), fl('aycicegi', 'Ayçiçeği', 'sunflower', 1, -4, 8)],
      ['sumbul', 'kardelen', 'hive', 'gelincik', 'hive']),
  ])

  /* 2 — İşleri sıraya diz. */
  var order = function (helper, text, sites, tried, rules, solution, done, fx) {
    return F(helper, text, sites, tried, [B('seq', 'E_ORDER', 'İşlere yapılacağı sırayla dokun.', { rules: rules, solution: solution })], { done: done, fx: fx })
  }
  task('petek', 'Sıraya diz', [
    order('Minnoş', 'Bal saklanacak. Minnoş’un notu: “Balı taşı, petek ör, gözü kapat.” Oysa bal ancak örülmüş petek gözüne konur; kapanan göze de bal giremez. Açık göz balı koruyamaz.',
      [S('bal', 'Balı taşı', 'jar'), S('petek', 'Petek ör', 'comb'), S('kapak', 'Gözü kapat', 'lid')], ['bal', 'petek', 'kapak'],
      [['before', 'petek', 'bal', 'Bal ancak örülmüş petek gözüne konur.'], ['before', 'bal', 'kapak', 'Kapanan göze bal giremez.']].concat(need([['petek', 'Petek örülmeden bal saklanamaz.'], ['bal', 'Bal taşınmadı; saklanacak bir şey yok.'], ['kapak', 'Açık göz balı koruyamaz.']])),
      ['petek', 'bal', 'kapak'],
      { petek: 'Boş gözler hazır!', bal: 'Bal gözlere doldu.', kapak: 'Gözler kapandı; bal güvende.' },
      { 'before petek bal': ['spill', 'Koyacak göz yok: bal karoların üstünde akıp gidiyor!'], 'before bal kapak': ['shake', 'Boş göz kapandı; bal dışarıda kaldı!'], 'need petek': ['spill', 'Göz yok: bal yere yayılıyor!'], 'need bal': ['shake', 'Gözler bomboş kaldı.'], 'need kapak': ['spill', 'Açık gözden bal taşıyor!'] }),
    order('Vızvız', 'Yumurta odası kirli, duvarı kırık. Yumurta ancak temiz ve sağlam odaya konur. Vızvız’ın planı: yumurtayı koy, odayı süpür, duvarı onar.',
      [S('yumurta', 'Yumurtayı koy', 'egg'), S('temizlik', 'Odayı süpür', 'broom'), S('onarim', 'Duvarı onar', 'wax')], ['yumurta', 'temizlik', 'onarim'],
      [['before', 'temizlik', 'yumurta', 'Yumurta ancak temiz odaya konur.'], ['before', 'onarim', 'yumurta', 'Yumurta ancak sağlam odaya konur.']].concat(need([['yumurta', 'Yumurta odaya konmadı.'], ['temizlik', 'Oda hâlâ kirli.'], ['onarim', 'Duvar hâlâ kırık.']])),
      ['temizlik', 'onarim', 'yumurta'],
      { temizlik: 'Oda tertemiz!', onarim: 'Duvar sapasağlam!', yumurta: 'Yumurta sıcacık yerinde.' },
      { 'before temizlik yumurta': ['tumble', 'Yumurta çöplerin üstünde takla attı!'], 'before onarim yumurta': ['tumble', 'Yumurta kırık duvardan yuvarlanıp gitti!'], 'need yumurta': ['shake', 'Oda boş kaldı.'], 'need temizlik': ['wilt', 'Toz bulutu! Oda kirli kaldı.'], 'need onarim': ['wilt', 'Duvar kırık kaldı.'] }),
    order('Tombik', 'Arı ekmeği yapılacak: polen olmadan yoğurulmaz, yoğurulmayan saklanmaz. Tombik’in planı: önce gözde sakla, sonra balla yoğur, en son polen topla.',
      [S('polen', 'Polen topla', 'pollen'), S('yogur', 'Balla yoğur', 'bowl'), S('sakla', 'Gözde sakla', 'comb')], ['sakla', 'yogur', 'polen'],
      [['before', 'polen', 'yogur', 'Polen olmadan yoğurulmaz.'], ['before', 'yogur', 'sakla', 'Yoğurulmayan ekmek saklanmaz.']].concat(need([['polen', 'Polen olmadan ekmek olmaz.'], ['yogur', 'Yoğurulmadan ekmek olmaz.'], ['sakla', 'Ekmek saklanmadı.']])),
      ['polen', 'yogur', 'sakla'],
      { polen: 'Sepet polen doldu.', yogur: 'Hamur yumuşacık!', sakla: 'Arı ekmeği gözde.' },
      { 'before polen yogur': ['spill', 'Polensiz yoğurdu: bal her yana sıçradı!'], 'before yogur sakla': ['shake', 'Göze koyacak ekmek yok!'], 'need polen': ['shake', 'Polen yok.'], 'need yogur': ['shake', 'Hamur yok.'], 'need sakla': ['wilt', 'Ekmek açıkta kurudu.'] }),
  ])

  /* 3 — Yürüyen planı durdur, tek değişiklikle onar. */
  var stopper = function (helper, text, sites, tried, rules, solution, done, fx) {
    return F(helper, text, sites, tried, [
      B('stop', 'E_CONDITION', 'Metne aykırı yere gidecekse “Dur!” de.', { rules: rules }),
      B('set', 'E_CONDITION', 'Tek değişiklik yap: yanlışı çıkar, yerine birini ekle.', { from: 'tried', rules: rules, solution: solution }),
    ], { done: done, fx: fx })
  }
  var two = function (ban, why, many) { return [['ban', ban, why], ['mingain', 2, many], ['maxcost', 2, many]] }
  task('kosul', 'Dur ve onar', [
    stopper('Vızvız', 'Bahçıvan: “İki çiçeğin tozunu getir. Güller yeni ilaçlandı, sakın konma. Lavanta, kekik, adaçayı serbest.” Vızvız’ın planı: önce lavanta, sonra gül.',
      [S('gul', 'Gül', 'rose'), S('lavanta', 'Lavanta', 'lavender'), S('kekik', 'Kekik', 'thyme'), S('adacayi', 'Adaçayı', 'sage')], ['lavanta', 'gul'],
      two('gul', 'Güller yeni ilaçlandı; konma.', 'Tam iki çiçeğin tozu isteniyor.'), ['lavanta', 'kekik'],
      { lavanta: 'Lavanta tozu alındı.', kekik: 'Kekik tozu alındı.', adacayi: 'Adaçayı tozu alındı.' },
      { 'ban gul': ['sneeze', 'HAPŞU! İlaçlı gülden bütün arılar hapşırıyor!'] }),
    stopper('Minnoş', 'Hademe: “İki yerden su damlası topla. Havuz boşaltıldı. Çeşme, yağmur kovası, çiçek tabağı dolu.” Minnoş’un planı: önce çeşme, sonra havuz.',
      [S('havuz', 'Havuz', 'pool'), S('cesme', 'Çeşme', 'tap'), S('kova', 'Yağmur kovası', 'bucket'), S('tabak', 'Çiçek tabağı', 'saucer')], ['cesme', 'havuz'],
      two('havuz', 'Havuz boşaltıldı; orada su yok.', 'Tam iki yerden su isteniyor.'), ['cesme', 'kova'],
      { cesme: 'Çeşme damlası alındı.', kova: 'Kova damlası alındı.', tabak: 'Tabak damlası alındı.' },
      { 'ban havuz': ['tumble', 'PAT! Minnoş boş havuzun dibine kondu, kuru kuru!'] }),
    stopper('Pıtır', 'Marangoz arı: “Yuva için iki şey getir. Kuru ot, yün, yosun olur. Yaş yaprak küf yapar, alma.” Pıtır’ın planı: önce yaş yaprak, sonra kuru ot.',
      [S('ot', 'Kuru ot', 'straw'), S('yun', 'Yün', 'wool'), S('yosun', 'Yosun', 'moss'), S('yas', 'Yaş yaprak', 'leaf')], ['yas', 'ot'],
      two('yas', 'Yaş yaprak küf yapar.', 'Tam iki şey isteniyor.'), ['ot', 'yun'],
      { ot: 'Kuru ot geldi.', yun: 'Yün geldi.', yosun: 'Yosun geldi.' },
      { 'ban yas': ['wilt', 'Yuva küflendi; herkes burnunu tutuyor!'] }),
  ])

  /* 4 — İşleri arılara dağıt; aynı anda çalışsınlar. */
  var fair = function (text, sites, helpers, max, min, only, solution) {
    var all = {}
    sites.forEach(function (x) { all[x.id] = helpers[0] })
    return F('Minnoş', text, sites, sites.map(function (x) { return x.id }), [
      B('who', 'E_UNFAIR', 'Bir işe, sonra o işi yapacak arıya dokun.', { helpers: bees(helpers), rules: [only, ['max', 2, max], ['min', 1, min]], solution: solution }),
    ], { triedAssign: all, fx: { 'max 2': ['wilt', 'Üçüncü işte arı yorulup yere serildi!'], 'min 1': ['shake', 'Bir arı horlayarak bekliyor!'] } })
  }
  task('adalet', 'Adil paylaşım', [
    fair('Dört iş var. Pıtır: “Nöbeti yalnız güçlü Tombik tutsun. Kimseye ikiden fazla iş düşmesin, herkes en az bir iş alsın.” Listede hepsi Minnoş’a yazılmış.',
      [S('su', 'Su getir', 'bucket'), S('polen', 'Polen diz', 'pollen'), S('nobet', 'Nöbet tut', 'guard'), S('temiz', 'Temizlik yap', 'broom')], ['minnos', 'tombik', 'pitir'],
      'Kimseye ikiden fazla iş düşmemeli.', 'Herkes en az bir iş almalı.', ['can', 'nobet', ['tombik'], 'Nöbeti yalnız güçlü Tombik tutar.'], { su: 'minnos', polen: 'pitir', nobet: 'tombik', temiz: 'minnos' }),
    fair('Kışlık dört iş var. Minnoş: “Yaprağı yalnız uçan Vızvız toplar. Kimse ikiden fazla iş almasın, kimse boş oturmasın.” Listede hepsi Tombik’e yazılmış.',
      [S('bal', 'Balı diz', 'comb'), S('mum', 'Mum yoğur', 'wax'), S('yaprak', 'Yaprak topla', 'dryleaf'), S('tas', 'Kapıyı destekle', 'stone')], ['tombik', 'minnos', 'vizviz'],
      'Kimse ikiden fazla iş almamalı.', 'Kimse boş oturmamalı.', ['can', 'yaprak', ['vizviz'], 'Yaprağı yalnız uçan Vızvız toplar.'], { bal: 'tombik', mum: 'minnos', yaprak: 'vizviz', tas: 'tombik' }),
    fair('Şenlikten sonra dört iş kaldı. Kraliçe: “Davulu yalnız Pıtır kaldırabilir. Bir arıya en çok iki iş; işsiz arı kalmasın.” Listede hepsi Vızvız’a yazılmış.',
      [S('bardak', 'Bardak yıka', 'cup'), S('sus', 'Süs topla', 'ribbon'), S('yer', 'Yeri süpür', 'broom'), S('davul', 'Davulu kaldır', 'drum')], ['vizviz', 'pitir', 'minnos'],
      'Bir arıya en çok iki iş düşmeli.', 'İşsiz arı kalmamalı.', ['can', 'davul', ['pitir'], 'Davulu yalnız Pıtır kaldırabilir.'], { bardak: 'vizviz', sus: 'vizviz', yer: 'minnos', davul: 'pitir' }),
  ])

  /* 5 — Gerekmeyeni bırak. */
  var basket = function (helper, text, sites, tried, cap, needs, solution, done, fx, far) {
    return F(helper, text, sites, tried, [B('set', 'E_CAPACITY', 'Götüreceklerine dokun; gerekmeyeni bırak.', { rules: need(needs).concat([['maxcost', cap[0], cap[1]]]), solution: solution })], { done: done, fx: fx, far: far })
  }
  var unit = function (id, name, look, cost) { return S(id, name + ' · ' + cost, look, { cost: cost }) }
  task('sepet', 'Tek sefer', [
    basket('Minnoş', 'Uzaktaki hasta arıya tek sefer gidilecek. Sepet 5 ölçü alır. Doktor su ve bal istedi. Yanlarındaki sayı, kapladıkları ölçüdür. Minnoş büyük demeti koymuştu.',
      [unit('su', 'Su', 'flask', 2), unit('bal', 'Bal', 'jar', 2), unit('polen', 'Polen', 'pollen', 1), unit('demet', 'Demet', 'bouquet', 4)], ['demet', 'polen'], [5, 'Sepet 5 ölçü alır.'],
      [['su', 'Doktor su istedi.'], ['bal', 'Doktor bal istedi.']], ['su', 'bal'], { su: 'Su sepette.', bal: 'Bal sepette.', polen: 'Polen de sığdı.', demet: 'Kocaman demet sepette.' },
      { 'maxcost 5': ['tear', 'ÇAAAT! Sepetin dibi yırtıldı, her şey döküldü!'], 'need su': ['wilt', 'Hasta arının dili dışarıda: su yok!'], 'need bal': ['wilt', 'Hasta arı güçsüz kaldı: bal yok!'] }, { name: 'Hasta arı', q: 3, r: -2 }),
    basket('Vızvız', 'Köprüdeki nöbetçi: “Fenerim söndü, yağ şart. Islandım, kuru yaprak şart.” Çanta 6 ölçü alır. Sayılar kaplanan ölçüdür. Vızvız davulu koymuştu.',
      [unit('yag', 'Yağ', 'oil', 2), unit('yaprak', 'Kuru yaprak', 'dryleaf', 3), unit('lokma', 'Bal lokması', 'jar', 1), unit('davul', 'Davul', 'drum', 4)], ['davul', 'yag'], [6, 'Çanta 6 ölçü alır.'],
      [['yag', 'Nöbetçi yağ istedi.'], ['yaprak', 'Nöbetçi kuru yaprak istedi.']], ['yag', 'yaprak'], { yag: 'Yağ çantada.', yaprak: 'Yaprak çantada.', lokma: 'Lokma da sığdı.', davul: 'Davul çantada. GÜM!' },
      { 'maxcost 6': ['tear', 'ÇAAAT! Çanta yırtıldı, davul yuvarlanıyor!'], 'need yag': ['shake', 'Fener yanmadı: nöbetçi karanlıkta!'], 'need yaprak': ['wilt', 'Nöbetçi sırılsıklam titriyor!'] }, { name: 'Nöbetçi', q: 3, r: -2 }),
    basket('Tombik', 'Uzak kovandaki yavrular üşüyor ve aç: örtü ve mama şart. Tombik’in sırtı 5 ölçü taşır. Sayılar kaplanan ölçüdür. Tombik dev yastığı yüklenmişti.',
      [unit('ortu', 'Örtü', 'blanket', 3), unit('mama', 'Mama', 'bowl', 2), unit('top', 'Oyun topu', 'ball', 2), unit('yastik', 'Dev yastık', 'pillow', 4)], ['yastik'], [5, 'Tombik’in sırtı 5 ölçü taşır.'],
      [['ortu', 'Yavrular üşüyor; örtü şart.'], ['mama', 'Yavrular aç; mama şart.']], ['ortu', 'mama'], { ortu: 'Örtü yüklendi.', mama: 'Mama yüklendi.', top: 'Top yüklendi.', yastik: 'Dev yastık yüklendi.' },
      { 'maxcost 5': ['tear', 'Yük devrildi; Tombik tepetaklak!'], 'need ortu': ['shake', 'Yavrular titriyor: örtü yok!'], 'need mama': ['wilt', 'Yavrular acıkıp ağlıyor!'] }, { name: 'Yavrular', q: 3, r: -2 }),
  ])

  /* 6 — Acil işi en öne çek. */
  var urgent = function (helper, text, sites, tried, first, why, done, fx) {
    var rules = [['first', first, why]]
    var f = {}
    f['first ' + first] = fx
    return F(helper, text, sites, tried, [B('front', 'E_PRIORITY', 'Beklemeyecek işe dokun; en öne geçsin.', { rules: rules, solution: [first] })], { done: done, fx: f })
  }
  task('oncelik', 'Önce acil olan', [
    urgent('Tombik', 'Nöbetçi arı susuzluktan bayılmak üzere. Girişe süs asılacak, yapraklar süpürülecek; ikisi de bekleyebilir. Tombik’in sırasında süs en başta.',
      [S('sus', 'Süs as', 'ribbon'), S('yaprak', 'Yaprak süpür', 'broom'), S('su', 'Nöbetçiye su', 'bucket')], ['sus', 'su', 'yaprak'], 'su', 'Nöbetçi bayılmak üzere; bekleyemez.',
      { sus: 'Süs asıldı.', yaprak: 'Yapraklar süpürüldü.', su: 'Nöbetçi suyu içti, gözleri açıldı!' }, ['tumble', 'GÜM! Süs asılırken nöbetçi bayılıp devrildi!']),
    urgent('Pıtır', 'Rüzgâr örtüyü uçurdu, yavrular üşüyor. Tabela boyanacak, kaplar yıkanacak; bunlar sabaha kalabilir. Pıtır’ın sırasında tabela en başta.',
      [S('tabela', 'Tabela boya', 'paint'), S('kap', 'Kapları yıka', 'tub'), S('ortu', 'Yavruları ört', 'blanket')], ['tabela', 'kap', 'ortu'], 'ortu', 'Yavrular üşüyor; bekleyemez.',
      { tabela: 'Tabela boyandı.', kap: 'Kaplar parladı.', ortu: 'Yavrular ısındı!' }, ['shake', 'Yavrular zangır zangır titriyor!']),
    urgent('Vızvız', 'Petek gözü çatladı, bal akıyor. Kapı süslenecek, cam silinecek; onlar bekleyebilir. Vızvız’ın sırasında cam silmek en başta.',
      [S('cam', 'Camı sil', 'sponge'), S('sus', 'Kapıyı süsle', 'ribbon'), S('catlak', 'Çatlağı kapat', 'crack')], ['cam', 'catlak', 'sus'], 'catlak', 'Bal akıyor; çatlak bekleyemez.',
      { cam: 'Cam parladı.', sus: 'Kapı süslendi.', catlak: 'Çatlak kapandı, bal durdu!' }, ['spill', 'Cam silinirken bal her yanı kapladı!']),
  ])

  /* 7 — Her anda o ana uyan işi seç. */
  var M = function (say, ok, why, done, fx) { return { say: say, ok: ok, why: why, done: done, fx: fx } }
  var live = function (helper, text, sites, moments, code, ask) {
    return F(helper, text, sites, [], [B('moments', code, ask, { moments: moments })])
  }
  var NOW = 'Şimdi hangi iş? Dokun.'
  task('catisma', 'İki istek birden', [
    live('Vızvız', 'Yavru uyurken gürültü olmasın. Tahta yavru uyanıkken çakılmalı, yoksa gece soğuk girer. Çiçek sulamak sessiz iştir. Yorulan yavru yatırılır.',
      [S('cak', 'Tahtayı çak', 'hammer'), S('uyku', 'Yavruyu yatır', 'bed'), S('sula', 'Çiçek sula', 'can')], [
        M('Sabah: yavru yeni uykuya daldı.', ['sula'], { cak: 'Yavru uyurken gürültü olmasın.', uyku: 'Yavru zaten uyuyor.' }, 'Çiçekler sessizce sulandı.', 'wake'),
        M('Öğle: yavru uyanıp gerindi.', ['cak'], { sula: 'Yavru uyanık; tahtanın çakılacağı an bu.', uyku: 'Yavru yeni uyandı, yorgun değil.' }, 'Tak tak! Tahta yerinde.', 'shake'),
        M('Akşam: yavru esniyor, yoruldu.', ['uyku'], { cak: 'Tahta çakıldı; yorulan yavru yatırılır.', sula: 'Çiçekler sulandı; yorulan yavru yatırılır.' }, 'Yavru mışıl mışıl uyuyor.', 'wake'),
      ], 'E_GOAL_CONFLICT', NOW),
    live('Minnoş', 'Bal süzülürken kapı kapalı kalmalı, yoksa toz girer. Kaplar kapanınca toz zarar veremez. Kovan sıcak; iş bitince havalandırmak gerek.',
      [S('hava', 'Kapıyı aç', 'door'), S('suz', 'Balı süz', 'jar'), S('kapla', 'Kapları kapat', 'lid')], [
        M('Kovan sıcak, bal henüz süzülmedi.', ['suz'], { hava: 'Süzerken kapı kapalı kalmalı.', kapla: 'Kapatacak süzülmüş bal yok.' }, 'Bal süzüldü.', 'spill'),
        M('Bal süzüldü, kaplar açık duruyor.', ['kapla'], { hava: 'Kaplar açık; toz bala girer.', suz: 'Bal zaten süzüldü.' }, 'Kapaklar kapandı.', 'sneeze'),
        M('Kaplar kapalı; arılar sıcaktan bunaldı.', ['hava'], { suz: 'Süzme bitti; sıra havalandırmada.', kapla: 'Kaplar zaten kapalı.' }, 'Püfür püfür!', 'wilt'),
      ], 'E_GOAL_CONFLICT', NOW),
    live('Tombik', 'Kraliçe uyurken davul çalınmaz. O uyanınca davul çalınacak. Fener hava kararınca yakılır. Masa her zaman sessizce kurulabilir.',
      [S('davul', 'Davul çal', 'drum'), S('fener', 'Fener yak', 'lantern'), S('masa', 'Masayı kur', 'cup')], [
        M('Gündüz: Kraliçe uyuyor.', ['masa'], { davul: 'Kraliçe uyurken davul çalınmaz.', fener: 'Hava aydınlık; fener kararınca yakılır.' }, 'Masa sessizce kuruldu.', 'wake'),
        M('Kraliçe uyandı; hava aydınlık.', ['davul'], { fener: 'Hava daha kararmadı.', masa: 'Masa kuruldu; davulu bekliyorlar.' }, 'GÜM GÜM! Şenlik başladı.', 'shake'),
        M('Hava karardı.', ['fener'], { davul: 'Davul çaldı; şimdi karanlık çöktü.', masa: 'Masa hazır; karanlıkta ışık gerek.' }, 'Fener her yanı aydınlattı.', 'dark'),
      ], 'E_GOAL_CONFLICT', NOW),
  ])

  /* 8 — İki arının işini değiştir. */
  var swap = function (helper, text, sites, helpers, start, solution, rules, done) {
    return F(helper, text, sites, sites.map(function (x) { return x.id }), [
      B('swap', 'E_SKILL', 'Yerleri karışan iki işe dokun.', { helpers: bees(helpers), rules: rules, solution: solution }),
    ], { triedAssign: start, fx: done })
  }
  var can = function (job, bee, why) { return ['can', job, [bee], why] }
  task('beceri', 'Kim neyi yapabilir?', [
    swap('Tombik', 'Mumu yalnız büyük arı Tombik ısıtır. Uzaktaki çamuru hızlı Minnoş taşır. Yavru Pıtır uzağa uçamaz, içeriyi temizler. Listede iki iş karışmış.',
      [S('mum', 'Mum ısıt', 'wax'), S('camur', 'Uzak çamur', 'soil'), S('temiz', 'İçeriyi süpür', 'broom')], ['tombik', 'minnos', 'pitir'],
      { mum: 'pitir', camur: 'minnos', temiz: 'tombik' }, { mum: 'tombik', camur: 'minnos', temiz: 'pitir' },
      [can('mum', 'tombik', 'Mumu yalnız Tombik ısıtabilir.'), can('camur', 'minnos', 'Uzak çamuru hızlı Minnoş taşır.'), can('temiz', 'pitir', 'Pıtır uzağa uçamaz; iş içeride.')], {}),
    swap('Pıtır', 'Davulu yalnız Vızvız çalar. Ağır küpü yalnız Tombik kaldırır. Küçük Minnoş feneri yakar. Şenlik listesinde iki iş yer değiştirmiş.',
      [S('kup', 'Küpü kaldır', 'jar'), S('davul', 'Davul çal', 'drum'), S('fener', 'Fener yak', 'lantern')], ['vizviz', 'tombik', 'minnos'],
      { kup: 'minnos', davul: 'vizviz', fener: 'tombik' }, { kup: 'tombik', davul: 'vizviz', fener: 'minnos' },
      [can('kup', 'tombik', 'Ağır küpü yalnız Tombik kaldırır.'), can('davul', 'vizviz', 'Davulu yalnız Vızvız çalar.'), can('fener', 'minnos', 'Feneri küçük Minnoş yakar.')], {}),
    swap('Minnoş', 'Kapları sayı bilen Pıtır sayar. Yüksek rafa yalnız Vızvız uçabilir. Ağır taşı yalnız Tombik oynatır. Listede iki arı yanlış işte.',
      [S('say', 'Kapları say', 'tub'), S('raf', 'Rafa kaldır', 'shelf'), S('tas', 'Taşı oynat', 'stone')], ['pitir', 'vizviz', 'tombik'],
      { say: 'vizviz', raf: 'pitir', tas: 'tombik' }, { say: 'pitir', raf: 'vizviz', tas: 'tombik' },
      [can('say', 'pitir', 'Kapları sayı bilen Pıtır sayar.'), can('raf', 'vizviz', 'Yüksek rafa yalnız Vızvız uçabilir.'), can('tas', 'tombik', 'Ağır taşı yalnız Tombik oynatır.')], {}),
  ])

  /* 9 — İki planı da çalıştır, sonra seç. */
  var duel = function (helper, text, sites, plans, right, what) {
    return F(helper, text, sites, [], [B('duel', 'E_COST', 'İki planı da çalıştır, sonra metne uyanı seç.', { plans: plans, right: right }),
      B('look', 'E_COST', 'Seçmediğin plan neyi gözetmedi? Haritada göster.', { sites: what, right: 'k1' })])
  }
  var P = function (name, ids, end, why, fx) { return { name: name, ids: ids, end: end, why: why, fx: fx } }
  task('bedel', 'İki planı yarıştır', [
    duel('Tombik', 'Çatı damlıyor, 6 mumumuz var; kışa mum artmalı. Tombik bütün çatıyı kaplamak istiyor. Vızvız çatlağı tıkayıp üstüne yaprak örtecek.',
      [S('tum', 'Tüm çatı · 6 mum', 'roof'), S('catlak', 'Çatlak · 2 mum', 'crack'), S('ortu', 'Yaprak · 1 mum', 'dryleaf')],
      [P('Tombik’in planı', ['tum'], 'Su durdu. Kalan mum: 0.', 'Kışa mum artmalı; bu plan hepsini bitirdi.', 'wilt'), P('Vızvız’ın planı', ['catlak', 'ortu'], 'Su durdu. Kalan mum: 3.', '', 'done')], 1,
      [S('k1', 'Kışlık mum', 'wax'), S('k2', 'Çatının suyu', 'drip', { why: 'Su iki planda da durdu.' }), S('k3', 'Yaprak', 'dryleaf', { why: 'Metin yaprak artsın demiyor.' })]),
    duel('Pıtır', 'Yol iki yerde karanlık: köprü ve dönemeç. 10 ölçü yağ var; yarına yağ kalmalı. Minnoş iki yere birer fener koyacak. Pıtır on fener yakacak.',
      [S('kopru', 'Köprü · 2 yağ', 'bridge'), S('donemec', 'Dönemeç · 2 yağ', 'bend'), S('on', 'On fener · 10 yağ', 'lantern')],
      [P('Minnoş’un planı', ['kopru', 'donemec'], 'İki yer aydınlık. Kalan yağ: 6.', '', 'done'), P('Pıtır’ın planı', ['on'], 'Her yer aydınlık. Kalan yağ: 0.', 'Yarına yağ kalmalı; bu plan hepsini yaktı.', 'dark')], 0,
      [S('k1', 'Yarının yağı', 'oil'), S('k2', 'Köprünün ışığı', 'bridge', { why: 'Köprü iki planda da aydınlandı.' }), S('k3', 'Dönemecin ışığı', 'bend', { why: 'Dönemeç iki planda da aydınlandı.' })]),
    duel('Minnoş', 'Yavrulara gölge lazım; çiçekler nektar versin diye yaprakları üstünde kalmalı. Tombik canlı yaprak koparacak. Pıtır yerdeki kuru yaprakları serecek.',
      [S('canli', 'Canlı yaprak', 'rose'), S('kuru', 'Kuru yaprak', 'dryleaf'), S('cadir', 'Gölgelik', 'tent')],
      [P('Tombik’in planı', ['canli', 'cadir'], 'Gölge oldu. Çiçekler soldu.', 'Çiçeklerin yaprakları üstünde kalmalı.', 'wilt'), P('Pıtır’ın planı', ['kuru', 'cadir'], 'Gölge oldu. Çiçekler capcanlı.', '', 'done')], 1,
      [S('k1', 'Çiçeğin yaprağı', 'clover'), S('k2', 'Gölge', 'tent', { why: 'Gölge iki planda da oldu.' }), S('k3', 'Yerdeki yaprak', 'dryleaf', { why: 'Yerdeki yaprak kullanılabilir.' })]),
  ])

  /* 10 — Kaç sefer sığar? Her dokunuş bir sefer ekler. */
  var count = function (helper, text, trip, tried, max, maxWhy, n, fx) {
    var f = {}
    f['maxcost ' + max] = ['dark', fx]
    return F(helper, text, [trip], Array(tried).fill(trip.id), [B('count', 'E_NO_MARGIN', 'Sefer yerine, sefer sayısı kadar dokun.', {
      rules: [['mingain', n, 'Güvenli sürede bir sefer daha sığardı.'], ['maxcost', max, maxWhy]], solution: Array(n).fill(trip.id),
    })], { fx: f, done: { sefer: 'Bir sefer daha tamam.' } })
  }
  var trip = function (name, look, cost) { return S('sefer', name + ' · ' + cost + ' saat', look, { cost: cost }) }
  task('pay', 'Eve dönüş payı', [
    count('Pıtır', 'Güneş 8 saat sonra batar; son 2 saatte yağmur bastırabilir, o saatlerde dışarıda kalma. Her polen seferi 2 saat. Olabildiğince çok sefer yap. Pıtır dört sefer planlamıştı.',
      trip('Polen seferi', 'pollen', 2), 4, 6, 'Son iki saatte yağmur bastırabilir.', 3, 'Yağmur bastırdı; Pıtır dışarıda kaldı!'),
    count('Tombik', 'Nöbete 7 saat var; son saatte rüzgâr sertleşir, o saatte uçulmaz. Her mum seferi 3 saat. Olabildiğince çok sefer yap. Tombik üç sefer planlamıştı.',
      trip('Mum seferi', 'wax', 3), 3, 6, 'Son saatte rüzgâr sertleşir.', 2, 'Rüzgâr Tombik’i savurdu!'),
    count('Minnoş', 'Hava 6 saat sonra kararır; son 2 saatte yuvada olmalısın. Her su seferi 1 saat. Olabildiğince çok sefer yap. Minnoş altı sefer planlamıştı.',
      trip('Su seferi', 'bucket', 1), 6, 4, 'Son iki saatte yuvada olmalısın.', 4, 'Karanlık bastı; Minnoş yolda kaldı!'),
  ])

  /* 11 — Sonuçtan nedene geri git. */
  task('neden', 'İzini sür', [
    live('Minnoş', 'Zemin yapış yapış; Minnoş durmadan siliyor. Yukarıdaki petek gözü çatlak, oradan bal damlıyor. Damlayan bala basan arılar yapışkanlığı yayıyor.',
      [S('zemin', 'Yapışkan zemin', 'puddle'), S('bez', 'Silme bezi', 'sponge'), S('damla', 'Damlayan bal', 'drip'), S('catlak', 'Çatlak göz', 'crack')], [
        M('Zemine ne damlayıp yapıştırıyor?', ['damla'], { zemin: 'Bu zeminin kendisi; üstüne ne düşüyor?', bez: 'Bez damlamaz; yalnız siliyor.', catlak: 'Çatlak göz damlamaz; oradan damlayan ne?' }, 'Evet: damlayan bal.', 'spill'),
        M('Bal neden damlıyor?', ['catlak'], { zemin: 'Zemin damlatmaz; damla zemine düşer.', bez: 'Bez damlatmaz.', damla: 'Damlanın çıktığı yeri göster.' }, 'Evet: çatlak göz.', 'shake'),
      ], 'E_CAUSE', 'Nedeni haritada göster.'),
    live('Vızvız', 'Arılar çiçeklere uğramıyor, çünkü çiçekler soldu. Bahçıvanın notu: “Hortum delik, su yola akıyor, toprak kupkuru.”',
      [S('hortum', 'Delik hortum', 'hose'), S('cicek', 'Solan çiçek', 'wilted'), S('yol', 'Islak yol', 'puddle'), S('toprak', 'Kuru toprak', 'soil')], [
        M('Arılar neden uğramıyor?', ['cicek'], { hortum: 'Zincirin başı orada; önce arıları ne uzaklaştırdı?', yol: 'Arılar yola gelmiyordu zaten.', toprak: 'Arılar toprağa değil, çiçeğe gelir.' }, 'Evet: çiçekler soldu.', 'wilt'),
        M('Çiçek neden soldu?', ['toprak'], { hortum: 'Arada bir halka var: çiçeğin dibinde ne oldu?', yol: 'Yolun ıslanması çiçeği soldurmaz.', cicek: 'Solmanın nedenini göster.' }, 'Evet: toprak kupkuru.', 'shake'),
        M('Toprak neden kuru?', ['hortum'], { yol: 'Yol sudan ıslanmış; su nereden kaçıyor?', cicek: 'Çiçek toprağı kurutmadı.', toprak: 'Kuruluğun nedenini göster.' }, 'Evet: hortum delik.', 'spill'),
      ], 'E_CAUSE', 'Nedeni haritada göster.'),
    live('Tombik', 'Yavrular sabah geç kalkıyor, çünkü gece ışıkta uyuyamıyorlar. Fener bütün gece yanıyor. Feneri söndüren ip kopmuş.',
      [S('gec', 'Uykulu yavru', 'bed'), S('isik', 'Yanan fener', 'lantern'), S('mama', 'Kahvaltı', 'bowl'), S('ip', 'Kopuk ip', 'rope')], [
        M('Yavrular neden geç kalkıyor?', ['isik'], { gec: 'Bu görünen sonuç.', mama: 'Kahvaltı uykuyu bölmüyor.', ip: 'Arada bir halka var: gece gözlerine ne vuruyor?' }, 'Evet: fener yanıyor.', 'dark'),
        M('Fener neden sönmüyor?', ['ip'], { gec: 'Yavru feneri yakmadı.', mama: 'Kahvaltının fenerle ilgisi yok.', isik: 'Sönmemesinin nedenini göster.' }, 'Evet: ip kopmuş.', 'shake'),
      ], 'E_CAUSE', 'Nedeni haritada göster.'),
  ])

  /* 12 — Eksik adımı bul. */
  var fill = function (helper, text, sites, base, rules, solution, done, fx, alone) {
    return F(helper, text, sites, [], [
      B('look', 'E_WAITING', 'Hangi iş, başında durmadan kendi yürür? Dokun.', { sites: alone, right: 'k1' }),
      B('fill', 'E_WAITING', 'O sürede yapılacak işe dokun.', { base: base, rules: rules, solution: solution })], { done: done, fx: fx })
  }
  task('bekleme', 'Boş saati doldur', [
    fill('Tombik', 'Mum güneşte bir saatte kendi yumuşar; başında durmak gerekmez. Akşama petek örülecek, yapraklar da dizilecek. Tombik mumun başında boş boş bekliyordu.',
      [S('koy', 'Mumu güneşe koy', 'sun'), S('bekle', 'Başında bekle', 'stool'), S('yaprak', 'Yaprak diz', 'dryleaf'), S('or', 'Petek ör', 'comb')], ['koy', null, 'or'],
      need([['yaprak', 'Yapraklar da dizilecekti.']]), ['yaprak'],
      { koy: 'Mum güneşte.', yaprak: 'Yapraklar dizildi.', bekle: 'Bekledi… bekledi…', or: 'Petek örüldü!' },
      { 'need yaprak': ['wilt', 'Bir saat boşa geçti; yapraklar akşama dizilemedi!'] },
      [S('k1', 'Mumun yumuşaması', 'wax'), S('k2', 'Peteğin örülmesi', 'comb', { why: 'Petek kendi örülmez; arı ister.' }), S('k3', 'Yaprak dizmek', 'dryleaf', { why: 'Yaprak kendi dizilmez.' })]),
    fill('Pıtır', 'Polen suda yarım saat kendi bekler. Sonra mama yapılır; mama temiz kap ister, kaplar kirli. Pıtır polenin başında oturuyordu.',
      [S('islat', 'Poleni ıslat', 'bucket'), S('otur', 'Başında otur', 'stool'), S('sus', 'Süs as', 'ribbon'), S('yika', 'Kapları yıka', 'tub'), S('mama', 'Mama yap', 'bowl')], ['islat', null, 'mama'],
      need([['yika', 'Mama temiz kap ister; kaplar kirli.']]), ['yika'],
      { islat: 'Polen suda.', yika: 'Kaplar tertemiz!', otur: 'Oturdu…', sus: 'Süs asıldı.', mama: 'Mama hazır!' },
      { 'need yika': ['wilt', 'Mama kirli kaba kondu: ööö!'] },
      [S('k1', 'Polenin suda beklemesi', 'pollen'), S('k2', 'Mamanın yapılması', 'bowl', { why: 'Mama kendi yapılmaz.' }), S('k3', 'Süs asmak', 'ribbon', { why: 'Süs kendi asılmaz.' })]),
    fill('Vızvız', 'Boya bir saatte kendi kurur, sonra tabela asılır. Misafirler gelmeden masa da kurulacak. Vızvız boyanın kurumasını seyrediyordu.',
      [S('boya', 'Tabela boya', 'paint'), S('masa', 'Masayı kur', 'cup'), S('seyret', 'Boyayı seyret', 'stool'), S('oyun', 'Top oyna', 'ball'), S('as', 'Tabelayı as', 'sign')], ['boya', null, 'as'],
      need([['masa', 'Masa da misafirlerden önce kurulacaktı.']]), ['masa'],
      { boya: 'Tabela boyandı.', masa: 'Masa hazır!', seyret: 'Seyretti…', oyun: 'Top oynadı.', as: 'Tabela asıldı!' },
      { 'need masa': ['wilt', 'Misafirler geldi; masa yok!'] },
      [S('k1', 'Boyanın kuruması', 'paint'), S('k2', 'Masanın kurulması', 'cup', { why: 'Masa kendi kurulmaz.' }), S('k3', 'Tabelanın asılması', 'sign', { why: 'Tabela kendi asılmaz.' })]),
  ])

  /* 13 — Önce tahmin et, sonra çalıştır, sonra onar. */
  var predict = function (helper, text, sites, tried, rules, solution, done, fx) {
    return F(helper, text, sites, tried, [
      B('predict', 'E_UNCHECKED', 'Plan nerede bozulacak? Oraya dokun.', { rules: rules }),
      B('seq', 'E_UNCHECKED', 'Şimdi denetleyen bir planı sırayla kur.', { rules: rules, solution: solution }),
    ], { done: done, fx: fx })
  }
  task('varsayim', 'Tahmin et', [
    predict('Vızvız', 'Geçen hafta ıhlamur çiçekliydi; bugün bakan olmadı. Önce biri bakmadan herkes yollanmaz. Vızvız’ın planı: kapları hazırla, herkesi gönder, balı say.',
      [S('kap', 'Kapları hazırla', 'tub'), S('gonder', 'Herkesi gönder', 'tree'), S('say', 'Balı say', 'jar'), S('bak', 'Bir arı baksın', 'scope')], ['kap', 'gonder', 'say'],
      [['before', 'bak', 'gonder', 'Biri bakmadan herkes yollanmaz.']].concat(need([['bak', 'Ağaca bakan olmadı.'], ['gonder', 'Bal için arılar gitmeli.']])), ['bak', 'gonder'],
      { kap: 'Kaplar hazır.', gonder: 'Arılar uçtu.', say: 'Bal sayıldı.', bak: 'Haber: çiçek var!' }, { 'before bak gonder': ['wilt', 'Ağaçta tek çiçek yok; boş kaplarla döndüler!'], 'need bak': ['wilt', 'Ağaca bakan olmadı!'] }),
    predict('Minnoş', 'Minnoş ambarda yirmi kap bal hatırlıyor ama saymadı. Saymadan söz verilmez. Planı: on beş kap söz ver, ambarı aç, ikramı dağıt.',
      [S('ac', 'Ambarı aç', 'door'), S('soz', 'Söz ver', 'sign'), S('dagit', 'İkram dağıt', 'cup'), S('say', 'Kapları say', 'jar')], ['soz', 'ac', 'dagit'],
      [['before', 'say', 'soz', 'Saymadan söz verilmez.']].concat(need([['say', 'Kaplar sayılmadı.'], ['soz', 'Planda söz vermek de vardı.'], ['dagit', 'İkram da dağıtılacaktı.']])), ['say', 'soz', 'dagit'],
      { ac: 'Ambar açık.', soz: 'Söz verildi.', dagit: 'İkram dağıtıldı.', say: 'Sekiz kap var.' }, { 'before say soz': ['shake', 'Ambarda sekiz kap var; on beş söz boşa çıktı!'] }),
    predict('Pıtır', 'Fırtınadan sonra köprüye bakan olmadı. Bakılmamış köprüden yükle geçilmez. Pıtır’ın planı: testiyi doldur, yola çık, köprüden geç.',
      [S('gec', 'Köprüden geç', 'bridge'), S('doldur', 'Testi doldur', 'flask'), S('cik', 'Yola çık', 'gate'), S('bak', 'Köprüye bak', 'scope')], ['doldur', 'cik', 'gec'],
      [['before', 'bak', 'gec', 'Bakılmamış köprüden yükle geçilmez.']].concat(need([['bak', 'Köprüye bakan olmadı.'], ['gec', 'Yük karşıya gitmeli.']])), ['bak', 'gec'],
      { doldur: 'Testi doldu.', cik: 'Yola çıkıldı.', gec: 'Karşıya geçildi!', bak: 'Köprü sağlam.' }, { 'before bak gec': ['tumble', 'ÇATIRT! Tahta kırık; testi suya uçtu!'] }),
  ])

  /* 14 — Plan yapmadan önce eksik bilgiyi bul. */
  var ask = function (helper, text, sources, right, answer, sites, rules, solution, done, fx) {
    return F(helper, text, sites, [], [
      B('look', 'E_MISSING_INFO', 'İşe başlamadan neye bakmalısın? Dokun.', { sites: sources, right: right }),
      B('set', 'E_MISSING_INFO', 'Cevaba uyanlara dokun.', { note: answer, rules: rules, solution: solution }),
    ], { done: done, fx: fx })
  }
  var src = function (id, name, look, why) { return S(id, name, look, { why: why }) }
  task('bilgi', 'Önce öğren', [
    ask('Pıtır', 'Kraliçenin notu: “Misafirlere ikram hazırlayın.” Kaç kişi oldukları ve ne yiyemedikleri yazmıyor.',
      [src('yol', 'Yol tabelası', 'gate', 'Yol, ne ikram edileceğini söylemez.'), src('pano', 'Yemek resmi', 'sign', 'Resim kimlerin geleceğini söylemez.'), src('liste', 'Misafir listesi', 'paper')], 'liste',
      'Listede: iki yavru gelecek. Biri kestane yiyemiyor. İçecek de istiyorlar.',
      [S('kestane', 'Kestane balı', 'jar'), S('cicek', 'İki kâse çiçek balı', 'bowl'), S('su', 'İki bardak su', 'cup')],
      [['ban', 'kestane', 'Listedeki yavrulardan biri kestane yiyemiyor.'], ['need', 'cicek', 'İki yavru için iki kâse gerek.'], ['need', 'su', 'Listede içecek de isteniyor.']], ['cicek', 'su'],
      { kestane: 'Kestane balı kondu.', cicek: 'Kâseler hazır.', su: 'Bardaklar dolu.' }, { 'ban kestane': ['sneeze', 'HAPŞU! Kestane yiyemeyen yavru hapşırıyor!'], 'need cicek': ['shake', 'Yavrular boş masaya bakıyor.'], 'need su': ['wilt', 'Yavrular susadı.'] }),
    ask('Tombik', 'Panoda yalnız “Yarın gezi var, hazırlıklı gelin.” yazıyor. Nereye gidileceği ve havanın nasıl olacağı belli değil.',
      [src('boya', 'Pano boyası', 'paint', 'Boya geziyi anlatmaz.'), src('harita', 'Gezi haritası', 'paper'), src('menu', 'Dünkü menü', 'sign', 'Dünkü yemek yarını anlatmaz.')], 'harita',
      'Haritada: yakındaki gölete gidilecek. Hava çok sıcak olacak.',
      [S('pelerin', 'Kalın pelerin', 'cape'), S('matara', 'Su matarası', 'flask'), S('sapka', 'Yaprak şapka', 'hat')],
      [['ban', 'pelerin', 'Hava çok sıcak; kalın pelerin olmaz.'], ['need', 'matara', 'Sıcakta su gerekir.'], ['need', 'sapka', 'Sıcak güneşte şapka gerekir.']], ['matara', 'sapka'],
      { pelerin: 'Pelerin giyildi.', matara: 'Matara dolu.', sapka: 'Şapka takıldı.' }, { 'ban pelerin': ['wilt', 'Kalın pelerinle arı pelte gibi eridi!'], 'need matara': ['wilt', 'Susuzluktan dil dışarıda!'], 'need sapka': ['wilt', 'Güneş tepeye vurdu!'] }),
    ask('Minnoş', 'Kapıya “Tamir var, gerekeni getirin.” yazılmış. Neyin kırıldığı yazmıyor.',
      [src('yer', 'Tamir yeri', 'crack'), src('saat', 'Güneş saati', 'sun', 'Saat, neyin kırıldığını göstermez.'), src('davul', 'Davul', 'drum', 'Davul tamir yerini göstermez.')], 'yer',
      'Bakınca: balmumu duvarda küçük bir delik var. Çivilik tahta yok.',
      [S('cekic', 'Çekiç ve çivi', 'hammer'), S('mum', 'Balmumu', 'wax'), S('mala', 'Mala', 'spatula')],
      [['ban', 'cekic', 'Balmumu duvara çivi çakılmaz; tahta yok.'], ['need', 'mum', 'Delik balmumuyla kapanır.'], ['need', 'mala', 'Mumu sürmek için mala gerekir.']], ['mum', 'mala'],
      { cekic: 'Çekiç geldi.', mum: 'Balmumu geldi.', mala: 'Mala geldi.' }, { 'ban cekic': ['tumble', 'GÜM! Çekiç balmumu duvarı devirdi!'], 'need mum': ['shake', 'Delik hâlâ açık.'], 'need mala': ['shake', 'Mum eline yapıştı!'] }),
  ])

  /* 15 — Sürprize göre planı değiştir. */
  var SUR = 'Haritada seçimine dokun.'
  task('secim', 'Sürpriz!', [
    live('Minnoş', 'Yanında yeni uçan yavru var. Kraliçe: “Acele yok, güvenlik önemli.” Dere yolu kısa ama açıkta kuş var. Çalı yolu uzun, yaprak altından.',
      [S('dere', 'Dere yolu', 'stream'), S('cali', 'Çalı yolu', 'bush'), S('ambar', 'Ambar', 'comb'), S('kovuk', 'Ağaç kovuğu', 'hollow')], [
        M('Yola çıkıyorsun. Hangi yol?', ['cali'], { dere: 'Açıkta kuş var; güvenlik önemli.', ambar: 'Ambara bir yoldan gidilir.', kovuk: 'Daha yola çıkmadın; iki yol var.' }, 'Yaprak altından uçuyorsunuz.', 'shake'),
        M('SÜRPRİZ: Sağanak başladı! Kovuk hemen yanında.', ['kovuk'], { dere: 'Yağmurda açık yola çıkmak güvenli değil.', ambar: 'Acele yok; yağmurda yavruyla uzağa gitme.', cali: 'Yapraklar sağanağı tutmaz; güvenlik önemli.' }, 'Kovukta kupkuru beklediniz.', 'wilt'),
      ], 'E_CRITERION', SUR),
    live('Vızvız', 'Gece kapı hiç boş kalmasın; nöbeti sağlam arıların hepsi eşit paylaşsın, kimse altı saat ayakta kalmasın. Nöbet altı saat. Üç arı var.',
      [S('tek', 'Tek arı, 6 saat', 'bed'), S('uc', 'Üç arı, 2’şer saat', 'guard'), S('bos', 'Kapı boş kalsın', 'door'), S('iki', 'İki arı, 3’er saat', 'lantern')], [
        M('Nöbeti nasıl kurarsın?', ['uc'], { tek: 'Kimse altı saat ayakta kalmasın.', bos: 'Kapı hiç boş kalmasın.', iki: 'Sağlam üç arı var; hepsi paylaşmalı.' }, 'Üç arı sırayla nöbette.', 'shake'),
        M('SÜRPRİZ: Bir nöbetçi hastalandı!', ['iki'], { tek: 'Kimse altı saat ayakta kalmasın.', bos: 'Kapı hiç boş kalmasın.', uc: 'Üçüncü arı hasta; artık iki arı var.' }, 'İki arı üçer saat paylaştı.', 'wilt'),
      ], 'E_CRITERION', SUR),
    live('Tombik', 'Yavrulara su götüreceksin; bir damla ziyan olmasın. Kapaklı testi ağır ama dökülmez. Açık tabak hafif ama sallanınca dökülür. Çalılar rüzgârı keser.',
      [S('tabak', 'Açık tabak', 'saucer'), S('testi', 'Kapaklı testi', 'flask'), S('acik', 'Açık yol', 'stream'), S('cali', 'Çalı yolu', 'bush')], [
        M('Hangi kapla?', ['testi'], { tabak: 'Açık tabak sallanınca dökülür.', acik: 'Önce kabını seç.', cali: 'Önce kabını seç.' }, 'Testi doldu, kapağı kapandı.', 'spill'),
        M('SÜRPRİZ: Sert rüzgâr çıktı, testinin kapağı kayboldu!', ['cali'], { tabak: 'Tabak daha da kolay dökülür.', testi: 'Testi elinde; şimdi yolu seç.', acik: 'Açıkta rüzgâr suyu savurur.' }, 'Çalıların içinden, damlamadan vardınız.', 'spill'),
      ], 'E_CRITERION', SUR),
  ])

  /* 16 — Duyuruyu oku, yeri değişen eşyaları yeni yerlerine taşı. */
  var move = function (helper, text, things, spots, solution, whys, fx) {
    var rules = []
    var f = {}
    things.forEach(function (t, i) {
      rules.push(['placed', t.id, 'Duyuruda taşınacak iki şey var.'], ['can', t.id, [solution[t.id]], whys[i]])
      f['can ' + t.id] = fx[i]
    })
    return F(helper, text, things.concat(spots), [], [B('move', 'E_DETAIL', 'Taşınacak eşyaya, sonra yeni yerine dokun.', {
      things: things.map(function (t) { return t.id }), spots: spots.map(function (t) { return t.id }), rules: rules, solution: solution,
    })], { fx: f })
  }
  task('duyuru', 'Yerine taşı', [
    move('Tombik', 'Duyuru: “Bal kavanozu güneşten ağacın gölgesine alınacak. Su kovası artık kapıda değil, petek gözlerinin yanında duracak.”',
      [S('bal', 'Bal kavanozu', 'jar'), S('su', 'Su kovası', 'bucket')], [S('agac', 'Ağaç gölgesi', 'tree'), S('kapi', 'Kapı', 'door'), S('petek', 'Petek gözleri', 'comb')],
      { bal: 'agac', su: 'petek' }, ['Bal ağacın gölgesine alınacak.', 'Su kovası petek gözlerinin yanında duracak.'], [['spill', 'Bal güneşte eriyip aktı!'], ['spill', 'Su yanlış yerde döküldü!']]),
    move('Pıtır', 'Duyuru: “Davul yavru odasının yanından çıkarılıp söğüdün altına gidecek. Fener de karanlık köprüye konacak.”',
      [S('davul', 'Davul', 'drum'), S('fener', 'Fener', 'lantern')], [S('oda', 'Yavru odası', 'bed'), S('sogut', 'Söğüt altı', 'willow'), S('kopru', 'Köprü', 'bridge')],
      { davul: 'sogut', fener: 'kopru' }, ['Davul söğüdün altına gidecek.', 'Fener köprüye konacak.'], [['wake', 'GÜM! Davul yanlış yerde; yavrular uyandı!'], ['dark', 'Köprü hâlâ karanlık!']]),
    move('Minnoş', 'Duyuru: “Polen sepeti ıslak çeşmeden alınıp rafa kaldırılacak. Süpürge ise raftan inip kapının önüne konacak.”',
      [S('sepet', 'Polen sepeti', 'pollen'), S('supurge', 'Süpürge', 'broom')], [S('cesme', 'Çeşme', 'tap'), S('raf', 'Raf', 'shelf'), S('kapi', 'Kapı önü', 'door')],
      { sepet: 'raf', supurge: 'kapi' }, ['Polen sepeti rafa kaldırılacak.', 'Süpürge kapının önüne konacak.'], [['wilt', 'Polen ıslandı, topak topak!'], ['shake', 'Arılar süpürgeyi arıyor!']]),
  ], { listen: true })

  /* 17 — Eski notta değişen parçayı yenile. */
  var edit = function (helper, text, sites, tried, rules, solution, done, fx) {
    return F(helper, text, sites, tried, [B('edit', 'E_OLD_INFO', 'Eski notta değişmesi gerekene yeni hâliyle dokun.', { rules: rules, solution: solution })], { done: done, fx: fx })
  }
  var g = function (id, name, look, group) { return S(id, name, look, { group: group }) }
  task('notlar', 'Notu güncelle', [
    edit('Minnoş', 'Pazartesi notu: “Nektar kırmızı kaba, sonra üst rafa.” Çarşamba notu: “Kırmızı kap çatladı, sarı kabı kullanın. Raf aynı.”',
      [g('kirmizi', 'Kırmızı kap', 'potred', 'kap'), g('sari', 'Sarı kap', 'potyellow', 'kap'), g('ust', 'Üst raf', 'shelf', 'raf'), g('alt', 'Alt raf', 'shelflow', 'raf')], ['kirmizi', 'ust'],
      [['ban', 'kirmizi', 'Kırmızı kap çatladı.'], ['ban', 'alt', 'Yeni not “Raf aynı” diyor: üst raf.'], ['need', 'sari', 'Sarı kap kullanılacak.'], ['need', 'ust', 'Raf aynı kaldı: üst raf.']], ['sari', 'ust'],
      { sari: 'Nektar sarı kapta.', ust: 'Kap üst rafta.', kirmizi: 'Nektar kırmızı kapta.', alt: 'Kap alt rafta.' }, { 'ban kirmizi': ['spill', 'Çatlak kaptan nektar fışkırdı!'], 'ban alt': ['shake', 'Arılar kabı üst rafta arıyor!'] }),
    edit('Vızvız', 'Sabah notu: “Toplanma meşede, feneri Pıtır yaksın.” Öğle notu: “Meşenin dalı kırık, söğütte toplanın. Fener işi aynı.”',
      [g('mese', 'Meşe altı', 'tree', 'yer'), g('vizviz', 'Vızvız yaksın', 'hat', 'kim'), g('sogut', 'Söğüt altı', 'willow', 'yer'), g('pitir', 'Pıtır yaksın', 'lantern', 'kim')], ['mese', 'pitir'],
      [['ban', 'mese', 'Meşenin dalı kırık.'], ['ban', 'vizviz', 'Fener işi aynı: Pıtır yakacak.'], ['need', 'sogut', 'Toplanma söğütte.'], ['need', 'pitir', 'Fener işi aynı: Pıtır yakacak.']], ['sogut', 'pitir'],
      { sogut: 'Herkes söğütte.', pitir: 'Pıtır feneri yaktı.', mese: 'Meşeye gidildi.', vizviz: 'Vızvız feneri yaktı.' }, { 'ban mese': ['tumble', 'ÇAT! Kırık dal meşenin altına düştü!'], 'ban vizviz': ['dark', 'İki arı da feneri öteki yakacak sandı!'] }),
    edit('Tombik', 'İlk not: “Yavrulara sabah küçük kâseyle mama.” Yeni not: “Yavrular büyüdü, büyük kâse kullanın. Saat aynı.”',
      [g('kucuk', 'Küçük kâse', 'cup', 'kap'), g('aksam', 'Akşam', 'moon', 'saat'), g('buyuk', 'Büyük kâse', 'bowl', 'kap'), g('sabah', 'Sabah', 'sun', 'saat')], ['kucuk', 'sabah'],
      [['ban', 'kucuk', 'Yavrular büyüdü; küçük kâse yetmez.'], ['ban', 'aksam', 'Saat aynı: sabah.'], ['need', 'buyuk', 'Büyük kâse kullanılacak.'], ['need', 'sabah', 'Saat aynı kaldı: sabah.']], ['buyuk', 'sabah'],
      { buyuk: 'Büyük kâse doldu.', sabah: 'Sabah mama dağıtıldı.', kucuk: 'Küçük kâse doldu.', aksam: 'Akşam mama dağıtıldı.' }, { 'ban kucuk': ['shake', 'Koca yavrular boş kâseyi tıngırdatıyor!'], 'ban aksam': ['wilt', 'Yavrular akşama kadar aç kaldı!'] }),
  ])

  /* 18 — Her fikri dene, zarar vereni alma. */
  var trial = function (helper, text, sites, rules, solution, tests, done, fx) {
    return F(helper, text, sites, [], [B('try', 'E_SIDE_EFFECT', 'Bir fikre dokun: denenir. Yeniden dokun: plana girer.', { rules: rules, solution: solution, tests: tests })], { done: done, fx: fx })
  }
  var T1 = function (fx, text) { return { fx: fx, text: text } }
  task('yanetki', 'Dene ve gör', [
    trial('Tombik', 'Kovan çok sıcak. Serinlesin ama içeri davetsiz girmesin. Her fikri dene; zarar vermeyenlerin hepsini planına al.',
      [S('delik', 'Duvarı del', 'hole'), S('kanat', 'Kanat çırp', 'fan'), S('golge', 'Yaprak gölgesi', 'tent')],
      [['ban', 'delik', 'Delikten içeri davetsiz giriyor.'], ['need', 'kanat', 'Kanat çırpmak zarar vermiyor; onu da al.'], ['need', 'golge', 'Gölge zarar vermiyor; onu da al.']], ['kanat', 'golge'],
      { delik: T1('sneeze', 'Serinledi… ama karıncalar akın etti!'), kanat: T1('done', 'Püfür püfür, kimse girmedi.'), golge: T1('done', 'Gölge serinletti, kimse girmedi.') },
      { delik: 'Delik açıldı.', kanat: 'Kanatlar çırpıldı.', golge: 'Gölge kuruldu.' }, { 'ban delik': ['spill', 'Karıncalar balı taşıyor!'], 'need kanat': ['wilt', 'Yine sıcak!'], 'need golge': ['wilt', 'Güneş tepede!'] }),
    trial('Pıtır', 'Kapı önü çamur. Yol kurusun ama nektar veren güller zarar görmesin. Her fikri dene; zarar vermeyenlerin hepsini planına al.',
      [S('kuru', 'Kuru yaprak ser', 'dryleaf'), S('kopar', 'Gülü yol', 'rose'), S('oluk', 'Oluk aç', 'groove')],
      [['ban', 'kopar', 'Güller zarar görmesin.'], ['need', 'kuru', 'Kuru yaprak zarar vermiyor; onu da al.'], ['need', 'oluk', 'Oluk zarar vermiyor; onu da al.']], ['kuru', 'oluk'],
      { kuru: T1('done', 'Yol kurudu, çiçekler sağlam.'), kopar: T1('wilt', 'Yol kurudu… ama gül soldu!'), oluk: T1('done', 'Su yana aktı, kimse zarar görmedi.') },
      { kuru: 'Yaprak serildi.', kopar: 'Gül yolundu.', oluk: 'Oluk açıldı.' }, { 'ban kopar': ['wilt', 'Gül soldu, nektar bitti!'], 'need kuru': ['spill', 'Çamur duruyor!'], 'need oluk': ['spill', 'Su geri geldi!'] }),
    trial('Minnoş', 'Yavrular karanlıktan korkuyor. Işık olsun ama yangın tehlikesi olmasın. Her fikri dene; zarar vermeyenlerin hepsini planına al.',
      [S('bocek', 'Ateş böceği', 'firefly'), S('perde', 'Kapıyı arala', 'door'), S('mesale', 'Kuru otu yak', 'torch')],
      [['ban', 'mesale', 'Kuru ot yakmak yangın tehlikesi.'], ['need', 'bocek', 'Ateş böceği zarar vermiyor; onu da al.'], ['need', 'perde', 'Aralık kapı zarar vermiyor; onu da al.']], ['bocek', 'perde'],
      { bocek: T1('done', 'Yumuşak bir ışık.'), perde: T1('done', 'Ay ışığı içeri süzüldü.'), mesale: T1('sneeze', 'Aydınlandı… ama duman doldu!') },
      { bocek: 'Ateş böceği geldi.', perde: 'Kapı aralandı.', mesale: 'Ot yakıldı.' }, { 'ban mesale': ['sneeze', 'Duman! Herkes öksürüyor!'], 'need bocek': ['dark', 'Hâlâ loş!'], 'need perde': ['dark', 'Hâlâ loş!'] }),
  ])

  /* 19 — Yeni arıya bağlayan sözlerle anlat. */
  var tell = function (helper, text, sites, lines, done) {
    return F(helper, text, sites, [], [B('tell', 'E_LINK_WORD', 'Boşlukları doldur; yeni arı sözünü aynen yapacak.', { lines: lines, words: ['sonra', 'ama önce', 'ya da'] })], { done: done })
  }
  var L = function (a, b, want, sa, sb) { return { a: a, b: b, want: want, sa: sa, sb: sb } }
  task('konusma', 'Yeni arıya anlat', [
    tell('Tombik', 'Minnoş: “Oda ıslak; önce kurutalım, sonra yaprak serelim. Yavruları yapraktan sonra taşırız.” Tombik bunu duymadı.',
      [S('kurut', 'Odayı kurut', 'fan'), S('ser', 'Yaprak ser', 'dryleaf'), S('tasi', 'Yavruyu taşı', 'bed')],
      [L('kurut', 'ser', 'sonra', 'Odayı kurut,', 'yaprak ser.'), L('tasi', 'ser', 'ama önce', 'Yavruyu taşı,', 'yaprak ser.')],
      { kurut: 'Oda kupkuru.', ser: 'Yapraklar serildi.', tasi: 'Yavru yeni yatağında.' }),
    tell('Vızvız', 'Pıtır: “Masa tozlu, ilk iş silmek. Balı koymadan önce de örtü serelim.” Vızvız bunu duymadı.',
      [S('bal', 'Balı koy', 'jar'), S('sil', 'Masayı sil', 'sponge'), S('ortu', 'Örtü ser', 'blanket')],
      [L('bal', 'ortu', 'ama önce', 'Balı koy,', 'örtü ser.'), L('sil', 'ortu', 'sonra', 'Masayı sil,', 'örtü ser.')],
      { bal: 'Bal masada.', sil: 'Masa parladı.', ortu: 'Örtü serildi.' }),
    tell('Minnoş', 'Kraliçe: “Kabı yıkayın, sonra kurulayın. Bal koymadan önce kurulanmış olsun. Su, çeşmeden de olur kovadan da.” Minnoş duymadı.',
      [S('yika', 'Kabı yıka', 'tub'), S('kurula', 'Kabı kurula', 'sponge'), S('doldur', 'Bal koy', 'jar'), S('cesme', 'Çeşme', 'tap'), S('kova', 'Kova', 'bucket')],
      [L('cesme', 'kova', 'ya da', 'Suyu çeşmeden al,', 'kovadan al.'), L('yika', 'kurula', 'sonra', 'Kabı yıka,', 'kurula.'), L('doldur', 'kurula', 'ama önce', 'Balı koy,', 'kabı kurula.')],
      { yika: 'Kap yıkandı.', kurula: 'Kap kupkuru.', doldur: 'Bal kapta.', cesme: 'Çeşmeden su alındı.', kova: 'Kovadan su alındı.' }),
  ], { listen: true })

  /* 20 — Hangi işte acele edilir, hangisinde edilmez? Dokunuş, yapılış biçimini değiştirir. */
  var method = function (helper, text, sites, careful, max, maxWhy, fx) {
    var rules = careful.map(function (c) { return ['need', c[0], c[1]] }).concat([['maxcost', max, maxWhy]])
    var f = {}
    f['maxcost ' + max] = ['dark', fx]
    return F(helper, text, sites, [], [B('method', 'E_DEADLINE', 'Özen isteyen işe dokun; ötekiler hızlıca yapılır.', { rules: rules, solution: careful.map(function (c) { return c[0] }) })], { fx: f })
  }
  var job = function (id, name, look) { return S(id, name, look) }
  task('sure', 'Acele mi, özen mi?', [
    method('Pıtır', 'Mesaj: “Gün batımına altı saat var. Özenli iş iki, hızlı iş bir saat. Su kabı sızmasın, çatlak yeniden açılmasın; boya ile süs hızlıca olur.”',
      [job('boya', 'Boyama', 'paint'), job('su', 'Su kabı', 'bucket'), job('sus', 'Süsleme', 'ribbon'), job('catlak', 'Çatlak', 'crack')],
      [['su', 'Su kabı sızmamalı; özen ister.'], ['catlak', 'Çatlak yeniden açılmamalı; özen ister.']], 6, 'Gün batımına altı saat var.', 'Güneş battı; iş yarım kaldı!'),
    method('Tombik', 'Mesaj: “Akşama beş saat var. Özenli iş iki, hızlı iş bir saat. Polen iyi kurumazsa küflenir. Kapak, etiket ve raf hızlıca da olur.”',
      [job('polen', 'Polen kurutma', 'pollen'), job('etiket', 'Etiket', 'paper'), job('kapak', 'Kapak', 'lid'), job('raf', 'Raf', 'shelf')],
      [['polen', 'Polen iyi kurumalı; özen ister.']], 5, 'Akşama beş saat var.', 'Akşam oldu; iş bitmedi!'),
    method('Minnoş', 'Mesaj: “Misafirlere yedi saat var. Özenli iş iki, hızlı iş bir saat. Bardak çatlamasın, mum eğri olmasın, mama yanmasın. Masa hızlıca silinir.”',
      [job('masa', 'Masa', 'sponge'), job('bardak', 'Bardak', 'cup'), job('mum', 'Mum', 'wax'), job('mama', 'Mama', 'bowl')],
      [['bardak', 'Bardak çatlamamalı; özen ister.'], ['mum', 'Mum eğri olmamalı; özen ister.'], ['mama', 'Mama yanmamalı; özen ister.']], 7, 'Misafirlere yedi saat var.', 'Kapı çaldı; hazırlık bitmedi!'),
  ], { listen: true })

  window.GAME_TASKS = TASKS
})(window)
;(function (window) {
  'use strict'
  /* Metinde akşam ya da gece geçen biçimler: harita da geceye döner. */
  window.GAME_TASKS.forEach(function (t) {
    t.variants.forEach(function (v) { v.night = /^Gece |Gece kapı|Gün batımına/.test(v.text) })
  })
})(window)
