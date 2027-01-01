/* My Daily Adventure — pure rules of the school day (GAME_RULES + GAKernel → __GA__).
 * Twenty levels in day order. A level first shows how (model), then helps (guided), then lets the child
 * do it alone (independent) and finally uses the same language in a new situation (transfer).
 * A task is left only when it is solved alone and without help. A wrong answer is explained and ends that try:
 * a different version follows. Where a blind touch could be right, two right versions in a row are needed. */
(function () {
  'use strict';
  const LOOKS = 6;
  const L = (n) => `G06-04-01-L${n}`;

  // What every touchable thing is called, so a wrong choice can be explained with its own name.
  const NAMES = {
    bakery: ['the bakery', 'fırın'], busstop: ['the bus stop', 'otobüs durağı'], park: ['the park', 'park'], shop: ['the shop', 'bakkal'], gate: ['the school gate', 'okul kapısı'],
    art: ['the art room', 'resim odası'], library: ['the library', 'kütüphane'], gym: ['the gym', 'spor salonu'], lab: ['the science lab', 'fen laboratuvarı'],
    bell: ['the bell', 'zil'], vcard: ['the visitor card', 'ziyaretçi kartı'], map: ['the school map', 'okul haritası'],
    maths: ['Maths', 'matematik'], english: ['English', 'İngilizce'], music: ['Music', 'müzik'],
    v_bus: ['the bus', 'otobüs'], v_bike: ['the bike', 'bisiklet'], v_car: ['the car', 'araba'],
    h_on: ['on the desk', 'sıranın üstü'], h_under: ['under the desk', 'sıranın altı'], h_in: ['in the box', 'kutunun içi'],
    globe: ['the globe', 'küre'], ball: ['the ball', 'top'], shelf: ['the bookshelf', 'kitaplık'], box: ['the box', 'kutu'], bag: ['the school bag', 'okul çantası'],
    chair: ['the chair', 'sandalye'], desk: ['the desk', 'sıra'], books: ['the books', 'kitaplar'],
    door: ['the door', 'kapı'], window: ['the window', 'pencere'], bottle: ['the water bottle', 'su şişesi'],
    red: ['the red table', 'kırmızı masa'], blue: ['the blue table', 'mavi masa'], group: ['the big round table', 'büyük yuvarlak masa'], single: ['the single desk', 'tek kişilik sıra'],
    ...Object.fromEntries([114, 140, 113, 150, 115, 130, 312, 320, 302].map((n) => [`n${n}`, [`box ${n}`, `${n} numaralı kutu`]])),
    notebook: ['the notebook', 'defter'], artcase: ['the art case', 'resim çantası'], lunch: ['the lunch card', 'yemek kartı'], scarf: ['the scarf', 'atkı'],
    easel: ['the art corner', 'resim köşesi'], drum: ['the music corner', 'müzik köşesi'], goal: ['the sports corner', 'spor köşesi'],
    can: ['the watering can', 'sulama kabı'], sponge: ['the sponge', 'sünger'], paper: ['the paper', 'kâğıt'], plants: ['the plants', 'çiçekler'], board: ['the board', 'tahta'],
    glue: ['the glue', 'yapıştırıcı'], crayons: ['the crayons', 'pastel boyalar'], ruler: ['the ruler', 'cetvel'], flag: ['the flag', 'bayrak'], apple: ['the apple', 'elma'],
    mon: ['Monday', 'pazartesi'], tue: ['Tuesday', 'salı'], wed: ['Wednesday', 'çarşamba'], thu: ['Thursday', 'perşembe'], fri: ['Friday', 'cuma'],
    a_library: ['“in the library”', 'kütüphanede'], a_two: ['“at two o’clock”', 'saat ikide'], a_gym: ['“in the gym”', 'spor salonunda'], a_half: ['“at half past four”', 'dört buçukta'], a_art: ['“in the art room”', 'resim odasında'], a_ten: ['“at ten o’clock”', 'saat onda'],
    slot_where: ['WHERE?', 'yer kutusu'], slot_when: ['WHEN?', 'zaman kutusu'],
    st_read: ['the reading stop', 'okuma durağı'], st_draw: ['the drawing stop', 'çizim durağı'], st_sing: ['the singing stop', 'şarkı durağı'],
    e_flag: ['the flag team', 'bayrak ekibi'], e_choir: ['the choir', 'koro'], e_dance: ['the dance', 'dans'], e_quiz: ['the quiz', 'bilgi yarışması'],
    h8: ['eight o’clock', 'saat sekiz'], h9: ['nine o’clock', 'saat dokuz'], h10: ['ten o’clock', 'saat on'],
    n_home: ['homework', 'ödev'], n_dinner: ['dinner', 'akşam yemeği'], n_bed: ['bed', 'yatak'], n_shower: ['shower', 'duş'], n_read: ['reading', 'kitap okuma'],
    ten: ['a bundle of ten', 'onluk'], one: ['one', 'birlik'], back: ['one back', 'bir geri'], meet: ['our meeting card', 'toplantı kartı'],
    maya: ['Maya', 'Maya'], leo: ['Leo', 'Leo'], nora: ['Nora', 'Nora'], ali: ['Ali', 'Ali'], mert: ['Mert', 'Mert'], ece: ['Ece', 'Ece'], sam: ['Sam', 'Sam'],
  };

  // tap: one right thing. order: things or word cards in order. clock: set the time. say: a dialogue line.
  const tap = (tr, who, say, spots, good, why, extra) => ({ type: 'tap', tr, who, say, spots, good: [good], why, ...extra });
  const order = (tr, who, say, spots, good, why, extra) => ({ type: 'order', tr, who, say, spots, good, why, ...extra });
  const words = (tr, who, say, cards, good, why, extra) => ({ type: 'words', tr, who, say, spots: cards, good, why, ...extra });
  const clock = (tr, who, say, time, why, extra) => ({ type: 'clock', tr, who, say, time, why, spots: ['hour', 'min', 'ok'], good: ['ok'], ...extra });
  // pairs: pick a thing up, then tap where it goes. A thing mapped to null has no right place (a distractor).
  const pairs = (tr, who, say, map, targets, why, extra) => ({ type: 'pairs', tr, who, say, map, spots: [...Object.keys(map), ...targets], good: Object.keys(map).filter((k) => map[k]), why, ...extra });
  const multi = (tr, who, say, spots, good, why, extra) => ({ type: 'multi', tr, who, say, spots, good, why, ...extra });
  const count = (tr, who, say, target, why, unit, extra) => ({ type: 'count', tr, who, say, target, why, unit, spots: [...(target >= 10 ? ['ten'] : []), 'one', ...(unit === 'step' ? ['back'] : []), 'clear', 'ok'], good: ['ok'], ...extra });
  const lv = (n, phase, place, code, tasks) => ({ level: L(n), phase, place, code, tasks: tasks.map(([id, ...v]) => ({ id, v })) });

  // Teaching, per task.
  // demo: before the first turn the friend really does one example. scene: the extra things or friends that
  //   stand there only while it is shown. acts: what is done, in order. Everything the sentence names is on screen.
  // join: the job of the step child and friend make together (guided lessons, first try). tip: the language point,
  //   said beside the speaker. clue: the first hint, a new thing to look at or do.
  const show = (tr, say, acts, scene) => ({ tr, say, acts, scene: scene ?? [] });
  const TEACH = {
    walk: { demo: show('Bak: Ece bakkala yürüyor. “Go to” bir yere git demek.', 'Look! I go to the shop.', [['go', 'shop']]), join: 'önce parlayan yere yürü, sonra Ece’nin ikinci söylediği yere sen yürü.', tip: '“First” önce, “Then” sonra demek.', clue: ['Cümleyi ikiye böl: önce yalnız ilk yeri bul.', 'İki yer duyuyorsun. “First” hangisinin önünde?'] },
    sign: { demo: show('Bak: Ece arabaya biniyor. “by car” arabayla demek.', 'I go to school by car.', [['go', 'v_car'], ['drive', 'v_car']]), join: 'parlayan araca dokun. “By bus” otobüsle demek.', tip: '“by” sözünden sonra araç gelir.', clue: ['“School” sözünün yanında hangi araç adı geçiyor?', 'Otobüs büyük ve sarı; bisikletin iki tekerleği var.'] },
    gate: { demo: show('Bak: Ece fırına yürüyor. “Meet me” benimle buluş demek.', 'Meet me at the bakery.', [['go', 'bakery']]), tip: 'Yerin adı “at the” sözünden sonra gelir.', clue: ['Sokaktaki resimleri incele: sıra, demir kapı, tezgâh. Cümledeki yer hangisi?', '“Waiting” bekliyorum demek; sözün son iki kelimesine bak.'] },
    library: { demo: show('Bak: Mert resim odasına yürüyor. “next to” yanında demek.', 'The art room is next to the library.', [['go', 'art']]), tip: '“between” iki şeyin arasında demek.', clue: ['Resim odasını ve spor salonunu bul; ortada ne kalıyor?', '“Next to” yanında demek: önce cümlenin sonundaki odayı bul.'] },
    two: { demo: show('Bak: Mert laboratuvara yürüyor.', 'We have science. I go to the lab.', [['go', 'lab']]), join: 'önce parlayan kapıya yürü, sonra ikinci dersin kapısını sen bul.', tip: 'Ders adı, hangi odaya gideceğini söyler.', clue: ['Ders adları kapı resimleriyle eşleşir: boya paleti, kitaplar, top, mikroskop.', '“Read books” hangi resimli kapıda yapılır?'] },
    where: { demo: show('Bak: Mert resim odasını gösterip yerini söylüyor.', 'Where is the art room? It’s next to the library.', [['go', 'art'], ['cards', ['It’s', 'next to', 'the library.']]]), join: 'parlayan ilk karta dokun, sonra yeri söyleyen kartları diz.', tip: 'Cevap “It’s” ile başlar.', clue: ['Sorulan kapının hemen yanındaki kapının resmine bak.', 'Cevabın sırası: It’s + nerede + hangi oda.'] },
    greet: { demo: show('Bak: Ms Demir okul haritasının yanına gidiyor.', 'Look! I look at the school map.', [['go', 'map']]), join: 'önce parlayana dokun, sonra Ms Demir’in ikinci söylediğini sen yap.', tip: '“Then” sonra demek.', clue: ['Cümlede iki eylem var: her eylem için bir eşya ara.', '“First” sözünün yanındaki eşyayı bul.'] },
    card: { demo: show('Bak: Ms Demir okul haritasını alıp Sam’e veriyor.', 'I give Sam the school map.', [['carry', 'map', 'sam']]), join: 'parlayan eşyayı al, sonra onu Sam’e sen götür.', tip: '“Give him” ona ver demek.', clue: ['Eşyaların üstündeki resme bak: birinde fotoğraf, birinde yollar var.', 'Sam neyi bulamıyor? Onu gösteren eşyayı seç.'] },
    duty: { demo: show('Bak: Mert spor salonunun kapısına yürüyor.', 'Listen! I go to the gym.', [['go', 'gym']]), tip: 'Gidilecek yer anonsun sonuna doğru söylenir.', clue: ['Anonsu yeniden dinle; yalnız “the” ile başlayan yeri yakala.', '“Room” sözünden önceki kelime odanın adını söyler.'] },
    start: { demo: show('Bak: Ms Demir ibreleri çeviriyor, saat on oluyor.', 'Look! It’s ten o’clock.', [['clock', '10:00']]), join: 'önce kısa ibreyi çevir, sonra uzun ibreyi sen ayarla.', tip: '“Half past” yarım saat geçiyor demek.', clue: ['Kısa ibreyi duyduğun sayıya getir, sonra uzun ibreye bak.', '“O’clock” duyarsan uzun ibre 12’de kalır.'] },
    finish: { demo: show('Bak: Ms Demir ibreleri ikiyi çeyrek geçeye getiriyor.', 'It’s quarter past two.', [['clock', '2:15']]), join: 'önce kısa ibreyi duyduğun sayıya çevir, sonra uzun ibreyi ayarla.', tip: '“past” geçiyor demek.', clue: ['“Quarter” çeyrek: uzun ibre kadranın dörtte birine gider.', '“Half” yarım: uzun ibre en alta iner.'] },
    table: { demo: show('Bak: Leo saat dokuzdaki dersin panosuna gidiyor.', 'At nine we have Maths.', [['go', 'maths']]), tip: 'Programda her satırda önce saat, yanında ders yazar.', clue: ['Sorudaki sayıyı programın sol sütununda bul.', 'Programda “English” satırını bul, parmağını bir aşağı indir.'] },
    globe: { demo: show('Bak: Ms Demir kitapları alıp sıranın üstüne koyuyor.', 'I put the books on the desk.', [['carry', 'books', 'desk']], ['books', 'desk']), join: 'parlayan eşyayı al, sonra söylenen yere sen koy.', tip: '“Put” koy demek.', clue: ['Cümlede iki ad var: biri taşınacak eşya, biri yeri.', '“Put” sözünden hemen sonra eşyanın adı gelir.'] },
    cat: { demo: show('Bak: Leo topunu arıyor ve kutunun kapağını kaldırıyor.', 'Where is my ball? It’s in the box.', [['go', 'h_in'], ['peek', 'h_in']]), tip: '“Where” nerede demek.', clue: ['Cümledeki küçük yer sözünü yakala: “on”, “under” ya da “in”.', '“Desk” sıra demek; üstü mü, altı mı?'] },
    seat: { demo: show('Bak: Sam topunu kutuya koyuyor.', 'My ball goes in the box.', [['carry', 'ball', 'box']], ['ball', 'box']), join: 'parlayan eşyayı yerine koy, sonra ikinci eşyayı sen yerleştir.', tip: '“And” sözü cümleyi ikiye böler.', clue: ['Her yarıda bir eşya, bir yer var.', 'Eşyanın yerini “on the” sözünden sonra ara.'] },
    ask: { demo: show('Bak: Ms Demir izin cümlesini diziyor, sonra kapıyı kapatıyor.', 'May I close the door, please?', [['cards', ['May I', 'close', 'the door,', 'please?']], ['close', 'door']], ['door']), join: 'parlayan ilk karta dokun, sonra izin cümleni diz.', tip: 'İzin cümlesi “May I” ile başlar.', clue: ['Sıra: izin sözü, eylem, eşya, en sonda nazik söz.', 'Susayınca ne yapmak istersin? Önce eylem kartını düşün.'] },
    do: { demo: show('Bak: Ms Demir sandalyeye oturuyor. “You may” yapabilirsin demek.', 'You may sit on the chair.', [['pose', 'sit']], ['chair']), tip: '“mustn’t” ve “don’t” yapma demek.', clue: ['İki iş söyleniyor: yasak olanı ele, kalanı seç.', '“But” sözünden öncesi izinli kısım.'] },
    stop: { demo: { ...show('Bak: Ms Demir bağırıyor, sonra başının üstüne çarpı koyuyor. “Don’t shout” bağırma demek.', 'Don’t shout!', [['pose', 'shout'], ['cross']]), alone: true }, join: 'parlayan arkadaşa dokun, sonra kuralı bozan diğerini sen bul.', tip: '“mustn’t” yapılmaz demek.', clue: ['Cümlede iki eylem var: her biri için bir arkadaş ara.', 'Arkadaşların ağzına ve bacaklarına bak.'] },
    good: { demo: show('Bak: Ms Demir sandalyeye oturuyor.', 'I sit on the chair.', [['pose', 'sit']], ['chair']), join: 'parlayan arkadaşa dokun, sonra kurala uyan diğerini sen bul.', tip: 'Cümle, şimdi yapılması gereken işi söyler.', clue: ['Cümledeki işi şu anda kim yapıyor? Ellere bak.', 'Sessizce kitap okuyan ağzını açmaz, koşmaz.'] },
    who: { demo: show('Bak: Ms Demir el sallıyor. “now” şu anda demek.', 'Look! I am waving now.', [['pose', 'wave']]), clue: ['“Now” sözünden sonraki eyleme bak; alışkanlığı bırak.', 'Önce kız mı erkek mi olduğuna, sonra ne yaptığına bak.'] },
    moment: { clue: ['Her arkadaşın ellerine sırayla bak; aynı işi yapan iki kişi var.', 'Sorudaki “-ing” sözü yapılan işi söyler.'] },
    pairs: { demo: show('Bak: Ece davulun yanına gidiyor. “go to” bir yere git demek.', 'Ece, go to the drum, please.', [['send', 'ece', 'drum']], ['ece', 'drum']), tip: '“pair” iki kişi demek.', clue: ['Her cümlede adlar ve masa rengi söyleniyor.', 'Bir masaya kimlerin gideceğini bitir, sonra diğerine geç.'] },
    groups: { clue: ['“Alone” diyen tek kişiyi önce yerleştir.', 'Adları “group” sözünün geçtiği cümlede say.'] },
    pencils: { demo: show('Bak: on iki için bir onluk demet, iki tek kalem.', 'Look! Twelve pencils.', [['count', 12]]), tip: '“twenty” yirmi, “-teen” on küsur.', clue: ['Sayıyı ikiye ayır: ilk parça onlukları, ikinci parça tekleri söyler.', '“Thirty” kaç demet eder? Önce demetleri koy.'] },
    label: { clue: ['Sözün sonunu dinle: “-teen” uzun söylenir, “-ty” kısa.', 'Kutuların üstündeki iki rakamı sesli oku.'] },
    give: { demo: show('Bak: Ece cetvelini arıyor. Gül Hanım cetveli ona veriyor.', 'Ece says: “My ruler!” I give Ece the ruler.', [['carry', 'ruler', 'ece']], ['ece', 'ruler']), tip: '“My” benim demek.', clue: ['Bir arkadaşa dokun, sözünde eşyanın adını ya da rengini ara.', 'Her arkadaşı yeniden dinle: ipucu rengi, oyunu ya da susaması.'] },
    whose: { clue: ['Sahibi kız mı erkek mi? “his” ve “her” kartlarından birini o belirler.', 'Cümle “It’s” ile başlar, eşyanın adı en sona gelir.'] },
    take: { demo: show('Bak: Ece okumayı seviyor, kitapların yanına gidiyor. “because” çünkü demek.', 'Ece likes reading because it’s relaxing.', [['send', 'ece', 'books']], ['ece', 'books']), tip: '“like” sevmek demek.', clue: ['Arkadaşın “like” sözünden sonra söylediği işe bak.', 'Her köşede ne yapılır? Arkadaşın sevdiği işle eşle.'] },
    why: { clue: ['Soru “Why” ise cevabın ilk kartı nedeni başlatan sözdür.', 'Nedenden sonra kim ya da ne olduğunu, sonra özelliğini söyle.'] },
    tools: { demo: show('Bak: Ali cetveli alıp sıranın üstüne koyuyor.', 'Ali puts the ruler on the desk.', [['carry', 'ruler', 'desk', 'ali']], ['ruler', 'ali', 'desk']), tip: 'İsimden sonra o kişinin işi gelir.', clue: ['Her adın hemen ardından gelen işi düşün: o iş hangi eşyayla yapılır?', 'Cümleyi virgüllerden böl; her parçada bir ad, bir iş var.'] },
    fix: { clue: ['Sınıfta üç şeye bak ve cümledeki sıfatlarla tek tek karşılaştır.', '“But” sözünden sonraki parçayı bir daha oku.'] },
    week: { demo: show('Bak: Ece perşembeye uzanıp dokunuyor. “on” günün önüne gelir.', 'I swim on Thursday.', [['go', 'thu'], ['reach', 'thu'], ['tick', 'thu']]), tip: '“and” ile iki gün birlikte söylenir.', clue: ['Gün adlarının ilk harflerine bak: M, T, W, T, F.', '“And” sözünden sonra bir gün daha var.'] },
    often: { clue: ['“From … to” bir aralık: ilk ve son günü bul, arasını doldur.', 'Önce “every school day”: beş günün hepsi; sonra çıkarılanı bul.'] },
    pin: { clue: ['Her kâğıtta ne yazıyor: bir yer mi, bir saat mi?', 'Saat bildiren parçada “at” ve bir sayı vardır.'] },
    collect: { demo: show('Bak: on bir için bir onluk yığın ve bir tek kitap.', 'Look! Eleven books.', [['count', 11]]), tip: '“-teen” on küsur demek.', clue: ['Sayının içinde on var mı? Önce yığını koy.', '“-teen” on fazlası demek: önündeki küçük sayıyı tek tek ekle.'] },
    deliver: { clue: ['Her cümlede bir eşya ve bir masa rengi var; ikişer ikişer eşle.', 'Önce masanın rengini bul, sonra o masanın ne istediğini.'] },
  };
  // Things a word-card sentence speaks about, so that they stand in the scene.
  const SCENERY = {
    'It’s very hot today.': ['window'], 'Do you need something?': ['bottle'], 'Brr! It’s cold and the window is open.': ['window'],
    'Whose notebook is it?': ['maya', 'notebook'], 'Whose water bottle is this?': ['leo', 'bottle'], 'Whose scarf is that?': ['nora', 'scarf'],
    'Why do you like the art club?': ['easel'], 'Why do you like music?': ['drum'], 'Why do you enjoy reading?': ['books'],
  };
  // One story from morning to evening: a short line as each part of the day begins.
  const STORY = ['Sabah oldu, okula gidiyoruz.', 'Okuldasın. Koridorda Mert seni bekliyor.', 'Yeni bir öğrenci geliyor: onu karşıla.', 'İlk ders vakti yaklaşıyor.', 'Sınıfta hazırlık zamanı.', 'Ders başladı.', 'Sınıf kuralları zamanı.', 'Teneffüs! Koridor çok hareketli.', 'Grup çalışması başlıyor.', 'Kulüp saati: malzemeleri say.', 'Öğle yemeği vakti.', 'Öğleden sonra: kulüpler açıldı.', 'Sınıf görevleri zamanı.', 'Haftalık programı konuşma vakti.', 'Okulda bir duyuru var.', 'Proje masaları kuruluyor.', 'Beden eğitimi: sahadayız, yağmur çiseliyor.', 'Okul çıkışı: servis meydandan geçiyor.', 'Akşam oldu, evdesin. Yarına hazırlan.', 'Gün bitiyor: odanı topla, dinlen.'];
  const DAY = [
    lv(149, 'model', 'street', 'E_EX_ROUTE_EVIDENCE', [
      ['walk',
        order('Ece’nin söylediği yerlere sırayla yürü.', 'ece', 'First, walk to the bus stop. After that, go to the bakery.', ['bakery', 'busstop', 'park', 'shop'], ['busstop', 'bakery'], '“First” ilk gidilen yeri, “after that” ondan sonra gidilen yeri söyler.'),
        order('Ece’nin söylediği yerlere sırayla yürü.', 'ece', 'Go to the shop before you go to the park.', ['bakery', 'busstop', 'park', 'shop'], ['shop', 'park'], '“Before” önce demektir: “before” sözünden öncesi ilk yapılır.'),
        order('Ece’nin söylediği yerlere sırayla yürü.', 'ece', 'Don’t stop at the shop. Walk to the park, and then go to the bus stop.', ['bakery', 'busstop', 'park', 'shop'], ['park', 'busstop'], '“Don’t stop at” orada durma demektir; “and then” ondan sonra.', { clue: 'Önce “Don’t” ile başlayan yeri ele; kalan iki yeri söylendiği sırayla bul.' })],
      ['sign',
        tap('Ece’nin söylediği araca bin.', 'ece', 'I usually walk, but today we are going by bus.', ['v_bike', 'v_bus', 'v_car'], 'v_bus', '“Usually” genellikle demektir; bugünün aracı “by bus”: otobüs.'),
        tap('Ece’nin söylediği araca bin.', 'ece', 'We never take the car on Mondays. Let’s ride our bikes!', ['v_bike', 'v_bus', 'v_car'], 'v_bike', '“Never” asla demektir; “ride our bikes” bisikletlerimize binelim.'),
        tap('Ece’nin söylediği araca bin.', 'ece', 'My dad is driving us to school this morning.', ['v_bike', 'v_bus', 'v_car'], 'v_car', '“Is driving” şu anda araba sürüyor demektir.', { clue: '“Driving” sözü hangi aracı süren biri için söylenir?' })],
      ['gate',
        tap('Ece’nin buluşmak istediği yere yürü.', 'ece', 'Let’s meet at the school gate at eight o’clock.', ['gate', 'busstop', 'bakery'], 'gate', '“Let’s meet at” … da buluşalım demektir; “school gate” okulun giriş kapısı.'),
        tap('Ece’nin beklediği yere yürü.', 'ece', 'I’m waiting for you at the bus stop. Hurry up!', ['gate', 'busstop', 'bakery'], 'busstop', '“I’m waiting at” … da bekliyorum demektir.'),
        tap('Ece’nin olduğu yere yürü.', 'ece', 'I’m buying bread. Come and find me!', ['gate', 'busstop', 'bakery'], 'bakery', '“Buy bread” ekmek almak demektir; ekmek fırında satılır.', { clue: 'Ekmek hangi dükkândan alınır? Resimlerdeki tezgâha bak.' })],
    ]),
    lv(139, 'guided', 'corridor', 'E_EX_SCHOOL_MAP_DETAIL', [
      ['library',
        tap('Mert’in anlattığı odanın kapısına yürü. Kapıların üstündeki resimlere bak.', 'mert', 'The library is between the art room and the gym.', ['art', 'library', 'gym', 'lab'], 'library', '“Between” ikisinin arasında demektir.'),
        tap('Mert’in anlattığı odanın kapısına yürü.', 'mert', 'There is a science lab next to the gym.', ['art', 'library', 'gym', 'lab'], 'lab', '“There is” bir … var; “next to” hemen yanında demektir.'),
        tap('Mert’in anlattığı odanın kapısına yürü.', 'mert', 'The art room is the first door on the left.', ['art', 'library', 'gym', 'lab'], 'art', '“The first door on the left” soldan ilk kapı demektir.', { clue: '“Left” sol demek: soldan saymaya başla.' })],
      ['two',
        order('Mert’in iki dersi var. O odalara sırayla yürü.', 'mert', 'We have art first. After that we have sport.', ['art', 'library', 'gym', 'lab'], ['art', 'gym'], '“Art” resim odasında, “sport” spor salonunda yapılır.'),
        order('Mert’in iki işi var. O odalara sırayla yürü.', 'mert', 'We usually read books first, and then we do an experiment.', ['art', 'library', 'gym', 'lab'], ['library', 'lab'], '“Read books” kütüphanede, “experiment” (deney) laboratuvarda yapılır.'),
        order('Mert’in iki işi var. O odalara sırayla yürü.', 'mert', 'Before our experiment, we always play basketball.', ['art', 'library', 'gym', 'lab'], ['gym', 'lab'], '“Before our experiment” deneyden önce demektir: basketbol önce.', { clue: '“Before” sözünden sonra gelen iş, ikinci yapılandır.' })],
      ['where',
        words('Mert spor salonunun yerini soruyor. Koridora bak, kartlara sırayla dokun.', 'mert', 'Where is the gym?', ['next to', 'It’s', 'the lab', 'under'], ['It’s', 'next to', 'the lab'], 'Spor salonu laboratuvarın yanında: “next to”.'),
        words('Mert kütüphanenin yerini soruyor. Koridora bak, kartlara sırayla dokun.', 'mert', 'Excuse me, where is the library?', ['the art room', 'It’s', 'next to', 'on'], ['It’s', 'next to', 'the art room'], 'Kütüphane resim odasının yanında: “next to”.'),
        words('Mert laboratuvarın yerini soruyor. Koridora bak, kartlara sırayla dokun.', 'mert', 'Can you tell me where the science lab is?', ['between', 'the gym', 'It’s', 'next to'], ['It’s', 'next to', 'the gym'], 'Laboratuvar spor salonunun yanında: “next to”. “Between” için iki yer gerekir.', { clue: 'Laboratuvarın yanında kaç kapı var? “Between” iki kapı ister.' })],
    ]),
    lv('012', 'guided', 'entrance', 'E_ENG_6_1_L4_3', [
      ['greet',
        order('Okula yeni öğrenci Sam geldi. Ms Demir’in söylediklerini sırayla yap.', 'teacher', 'First ring the bell, then take the visitor card.', ['map', 'bell', 'vcard'], ['bell', 'vcard'], '“Ring the bell” zili çal, “take the visitor card” ziyaretçi kartını al.'),
        order('Ms Demir’in söylediklerini sırayla yap.', 'teacher', 'Before you ring the bell, look at the school map.', ['map', 'bell', 'vcard'], ['map', 'bell'], '“Before you ring” zili çalmadan önce demektir: haritaya bakmak önce gelir.'),
        order('Ms Demir’in söylediklerini sırayla yap.', 'teacher', 'Take the visitor card for him. After that, check the school map.', ['map', 'bell', 'vcard'], ['vcard', 'map'], '“For him” onun için, “after that” ondan sonra demektir.', { clue: 'İki iş var: önce “take”, sonra “check” (bak).' })],
      ['card',
        pairs('Sam’in istediği eşyayı al ve Sam’e ver.', 'teacher', 'Sam is our visitor. Give him the visitor card, please.', { vcard: 'sam', map: null }, ['sam'], '“Give him” ona ver, “visitor card” ziyaretçi kartıdır.'),
        pairs('Sam’in istediği eşyayı al ve Sam’e ver.', 'teacher', 'Sam can’t find the classrooms. Can you give him the school map?', { map: 'sam', vcard: null }, ['sam'], '“Can’t find” bulamıyor; “school map” okulu gösteren haritadır.'),
        pairs('Sam’in istediği eşyayı al ve Sam’e ver.', 'teacher', 'Sam is new here and he doesn’t know the way. Take him the school map.', { map: 'sam', vcard: null }, ['sam'], '“Doesn’t know the way” yolu bilmiyor demektir; yolu harita gösterir.', { clue: 'Yolu bilmeyen birine ne yardım eder: fotoğraflı kart mı, yolları gösteren resim mi?' })],
      ['duty',
        tap('Anonsu dinle: Sam’i götürmen gereken odanın kapısına yürü.', 'mert', 'New students, please meet the class leader at the library.', ['art', 'library', 'gym'], 'library', 'Anonsta buluşma yeri “at the library”: kütüphanede.', { listen: true, place: 'corridor' }),
        tap('Anonsu dinle: Sam’i götürmen gereken odanın kapısına yürü.', 'mert', 'New students, please go to the art room to collect your timetable.', ['art', 'library', 'gym'], 'art', '“Collect your timetable” ders programını al demektir; yer “the art room”.', { listen: true, place: 'corridor' }),
        tap('Anonsu dinle: Sam’i götürmen gereken odanın kapısına yürü.', 'mert', 'Attention, please! After lunch, all new students are meeting in the gym.', ['art', 'library', 'gym'], 'gym', '“All new students are meeting in the gym” bütün yeni öğrenciler spor salonunda buluşuyor.', { listen: true, place: 'corridor', clue: 'Anonsun sonundaki yer adını yakala.' })],
    ]),
    lv(140, 'guided', 'classroom', 'E_EX_SCHOOL_START_FINISH_SWAP', [
      ['start',
        clock('Duvardaki saati Ms Demir’in söylediği saate kur.', 'teacher', 'Our lessons usually start at half past eight.', '8:30', '“Half past eight” sekiz buçuktur.'),
        clock('Duvardaki saati Ms Demir’in söylediği saate kur.', 'teacher', 'The first lesson always begins at nine o’clock.', '9:00', '“Nine o’clock” tam dokuzdur.'),
        clock('Duvardaki saati Ms Demir’in söylediği saate kur.', 'teacher', 'We always have our first break at quarter to ten.', '9:45', '“Quarter to ten” ona çeyrek var: dokuz kırk beş.', { clue: '“To” var: saat henüz on olmadı, on’a çeyrek kaldı.' })],
      ['finish',
        clock('Saati okulun bittiği zamana kur.', 'teacher', 'School finishes at quarter past three.', '3:15', '“Quarter past three” üçü çeyrek geçedir.'),
        clock('Saati okulun bittiği zamana kur.', 'teacher', 'School usually finishes at half past three.', '3:30', '“Half past three” üç buçuktur.'),
        clock('Saati okulun bittiği zamana kur.', 'teacher', 'On Fridays we leave school at quarter to three.', '2:45', '“Quarter to three” üçe çeyrek var: iki kırk beş.', { clue: '“To” var: kısa ibre henüz üçe gelmedi.' })],
      ['table',
        tap('Ders programına bak. Leo’nun sorduğu dersin panosuna dokun.', 'leo', 'What lesson do we have at ten o’clock?', ['maths', 'english', 'music'], 'english', 'Programda 10:00 satırını bul.'),
        tap('Ders programına bak. Leo’nun sorduğu dersin panosuna dokun.', 'leo', 'What do we usually have after English?', ['maths', 'english', 'music'], 'music', '“After English” İngilizceden sonra demektir: bir alt satıra bak.'),
        tap('Ders programına bak. Leo’nun sorduğu dersin panosuna dokun.', 'leo', 'Which is our first lesson of the day?', ['maths', 'english', 'music'], 'maths', '“First lesson” ilk ders demektir: programın en üst satırı.', { clue: '“First” birinci demek: programda en üstteki satır.' })],
    ]),
    lv(144, 'guided', 'classroom', 'E_EX_CLASSROOM_OBJECT_LOCATION', [
      ['globe',
        pairs('Ms Demir’in istediği eşyayı al ve söylediği yere koy.', 'teacher', 'Put the globe on the bookshelf, please.', { globe: 'shelf', ball: null }, ['shelf', 'box'], '“Globe” küre, “on the bookshelf” kitaplığın üstüne.'),
        pairs('Ms Demir’in istediği eşyayı al ve söylediği yere koy.', 'teacher', 'Could you put the ball in the box, please?', { ball: 'box', globe: null }, ['shelf', 'box'], '“Could you …?” … eder misin; “in the box” kutunun içine.'),
        pairs('Ms Demir’in istediği eşyayı al ve söylediği yere koy.', 'teacher', 'There is no room on the bookshelf. Put the globe in the box.', { globe: 'box', ball: null }, ['shelf', 'box'], '“There is no room” yer yok demektir; ikinci cümle yeni yeri söyler.', { clue: 'İlk cümle nereyi istemiyor? İkinci cümle nereyi söylüyor?' })],
      ['cat',
        tap('Kedi saklandı. Leo’nun söylediği yere dokun ve onu çıkar.', 'leo', 'Where is the cat? It’s hiding under the desk.', ['h_on', 'h_under', 'h_in'], 'h_under', '“Under” altında, “on” üstünde, “in” içinde demektir.'),
        tap('Kedi yine saklandı. Leo’nun söylediği yere dokun ve onu çıkar.', 'leo', 'Look! The cat is sleeping in the box.', ['h_on', 'h_under', 'h_in'], 'h_in', '“In the box” kutunun içinde demektir.'),
        tap('Kedi yine saklandı. Leo’nun söylediği yere dokun ve onu çıkar.', 'leo', 'I can see her! She is sitting on the desk.', ['h_on', 'h_under', 'h_in'], 'h_on', '“On the desk” sıranın üstünde demektir.', { clue: 'Küçük yer sözünü yakala: “on” üstünde demek.' })],
      ['seat',
        pairs('Sam’in eşyalarını söylediği yerlere koy.', 'sam', 'My bag goes on the chair and my books go on the desk.', { bag: 'chair', books: 'desk' }, ['desk', 'chair'], '“Chair” sandalye, “desk” sıra.'),
        pairs('Sam’in eşyalarını söylediği yerlere koy.', 'sam', 'Can you put my books on the chair and my ball on the desk?', { books: 'chair', ball: 'desk' }, ['chair', 'desk'], 'Her eşyanın yanında söylenen yeri yeniden oku.'),
        pairs('Sam’in eşyalarını söylediği yerlere koy.', 'sam', 'Don’t put my bag on the desk. Put it on the chair, and put the ball on the desk.', { bag: 'chair', ball: 'desk' }, ['desk', 'chair'], '“Don’t put” koyma; “it” burada çantadır.', { clue: '“It” hangi eşyanın yerine söylenmiş?' })],
    ]),
    lv(146, 'guided', 'classroom', 'E_EX_PERMISSION_REQUEST_FORM', [
      ['ask',
        words('Sınıfta hava çok sıcak. Ms Demir’den kartlarla izin iste.', 'teacher', 'It’s very hot today.', ['the window', 'May I', 'close', 'please?', 'open'], ['May I', 'open', 'the window', 'please?'], 'İzin isterken “May I …, please?” denir.'),
        words('Susadın. Ms Demir’den kartlarla izin iste.', 'teacher', 'Do you need something?', ['some water', 'May I', 'open', 'please?', 'drink'], ['May I', 'drink', 'some water', 'please?'], 'Sıra: “May I” + eylem + eşya.'),
        words('Pencere açık ve üşüyorsun. Ms Demir’den kartlarla izin iste.', 'teacher', 'Brr! It’s cold and the window is open.', ['open', 'the window', 'May I', 'please?', 'close'], ['May I', 'close', 'the window', 'please?'], 'Açık pencereyi kapatmak için “close” denir.', { clue: 'Pencere şu an açık. Üşüyen biri ne yapmak ister?' })],
      ['do',
        tap('Ms Demir’in izin verdiği şeye dokun.', 'teacher', 'You mustn’t open the door, but you may open the window.', ['door', 'window', 'bottle'], 'window', '“You may” yapabilirsin, “you mustn’t” yapma demektir.'),
        tap('Ms Demir’in izin verdiği şeye dokun.', 'teacher', 'You may drink your water, but please don’t open the window.', ['door', 'window', 'bottle'], 'bottle', '“You may” ile başlayan işi yapabilirsin.'),
        tap('Ms Demir’in izin verdiği şeye dokun.', 'teacher', 'Don’t touch the water bottle or the window. You can open the door.', ['door', 'window', 'bottle'], 'door', '“Don’t touch” dokunma; “You can” yapabilirsin demektir.', { clue: '“Don’t” ile söylenen iki şeyi ele.' })],
    ]),
    lv(148, 'guided', 'classroom', 'E_EX_PROHIBITION_POLARITY', [
      ['stop',
        multi('Kuralı bozan arkadaşların hepsine dokun, sonra “Tamam”a bas.', 'teacher', 'We mustn’t run or shout in class.', ['maya', 'leo', 'nora', 'ali'], ['leo', 'ali'], '“Run” koşmak, “shout” bağırmak.', { cast: { maya: ['idle', 'books'], leo: ['run'], nora: ['sit'], ali: ['shout'] } }),
        multi('Kuralı bozan arkadaşların hepsine dokun, sonra “Tamam”a bas.', 'teacher', 'Please don’t eat or sleep during the lesson.', ['maya', 'leo', 'nora', 'ali'], ['maya', 'nora'], '“Eat” yemek yemek, “sleep” uyumak; “during the lesson” ders sırasında.', { cast: { maya: ['drink', 'apple'], leo: ['idle', 'books'], nora: ['lie'], ali: ['wave'] } }),
        multi('Kuralı bozan arkadaşların hepsine dokun, sonra “Tamam”a bas.', 'teacher', 'Don’t wave at your friends or run in the classroom.', ['maya', 'leo', 'nora', 'ali'], ['maya', 'nora'], '“Wave” el sallamak, “run” koşmak demektir.', { cast: { maya: ['wave'], leo: ['idle', 'books'], nora: ['run'], ali: ['sit'] }, clue: 'Önce “wave” yapanı, sonra “run” yapanı ara.' })],
      ['good',
        multi('Kurala uyan arkadaşların hepsine dokun, sonra “Tamam”a bas.', 'teacher', 'Put your hand up and wait, please.', ['mert', 'ece', 'sam', 'leo'], ['mert', 'sam'], '“Put your hand up” parmak kaldır demektir.', { cast: { mert: ['hand'], ece: ['shout'], sam: ['hand'], leo: ['run'] } }),
        multi('Kurala uyan arkadaşların hepsine dokun, sonra “Tamam”a bas.', 'teacher', 'Everyone should read their books quietly.', ['mert', 'ece', 'sam', 'leo'], ['ece', 'leo'], '“Should read quietly” sessizce okumalı demektir.', { cast: { mert: ['run'], ece: ['idle', 'books'], sam: ['shout'], leo: ['sit', 'books'] } }),
        multi('Kurala uyan arkadaşların hepsine dokun, sonra “Tamam”a bas.', 'teacher', 'Sit down and read your book, please.', ['mert', 'ece', 'sam', 'leo'], ['mert', 'leo'], '“Sit down and read” otur ve oku: iki işi birlikte yapan uyar.', { cast: { mert: ['sit', 'books'], ece: ['run'], sam: ['hand'], leo: ['sit', 'books'] }, clue: 'Hem oturan hem okuyan arkadaşları ara.' })],
    ]),
    lv(157, 'independent', 'corridor', 'E_EX_HABIT_VS_NOW', [
      ['who',
        tap('Ms Demir’in şu anda anlattığı arkadaşa dokun.', 'teacher', 'He usually reads at break, but today he is running.', ['mert', 'sam', 'leo'], 'leo', '“He is running” şu anda yaptığı iş; “He usually reads” ise alışkanlığı. Soru şu anı soruyor.', { cast: { mert: ['idle', 'books'], sam: ['wave'], leo: ['run'] } }),
        tap('Ms Demir’in şu anda anlattığı arkadaşa dokun.', 'teacher', 'She often walks home, but now she is sleeping.', ['maya', 'nora', 'ece'], 'nora', '“She is sleeping” şu anda yaptığı iş; “She often walks” ise alışkanlığı.', { cast: { maya: ['walk'], nora: ['lie'], ece: ['wave'] } }),
        tap('Ms Demir’in şu anda anlattığı arkadaşa dokun.', 'teacher', 'He always runs at break, but look! He is waving at us.', ['mert', 'sam', 'leo'], 'mert', '“He is waving” şu anda el sallıyor; “He always runs” ise her zamanki işi.', { cast: { mert: ['wave'], sam: ['run'], leo: ['idle', 'books'] }, clue: '“Look!” sözünden sonraki işi yapanı ara.' })],
      ['moment',
        multi('Şu anda anlatılan işi yapan arkadaşların hepsine dokun, sonra “Tamam”a bas.', 'ece', 'Look! Who is reading at the moment?', ['maya', 'leo', 'sam', 'ali'], ['maya', 'sam'], '“At the moment” şu anda demektir.', { cast: { maya: ['idle', 'books'], leo: ['run'], sam: ['sit', 'books'], ali: ['wave'] } }),
        multi('Şu anda anlatılan işi yapan arkadaşların hepsine dokun, sonra “Tamam”a bas.', 'ece', 'Who is waving at us right now?', ['maya', 'leo', 'sam', 'ali'], ['leo', 'ali'], '“Waving” el sallıyor, “right now” tam şu anda.', { cast: { maya: ['idle', 'books'], leo: ['wave'], sam: ['run'], ali: ['wave'] } }),
        multi('Şu anda anlatılan işi yapan arkadaşların hepsine dokun, sonra “Tamam”a bas.', 'ece', 'Who is sitting down at the moment?', ['maya', 'leo', 'sam', 'ali'], ['maya', 'ali'], '“Is sitting” oturuyor demektir.', { cast: { maya: ['sit', 'books'], leo: ['run'], sam: ['idle', 'books'], ali: ['sit'] }, clue: 'Kitap okumak değil, oturmak soruluyor.' })],
    ]),
    lv(145, 'independent', 'classroom', 'E_EX_GROUP_LAYOUT_SEQUENCE', [
      ['pairs',
        pairs('Arkadaşlarını Ms Demir’in söylediği masalara götür.', 'teacher', 'Maya and Leo, work in a pair at the red table. Ali, please join the blue table.', { maya: 'red', leo: 'red', ali: 'blue' }, ['red', 'blue'], '“Pair” iki kişilik grup, “join” katıl demektir.'),
        pairs('Arkadaşlarını Ms Demir’in söylediği masalara götür.', 'teacher', 'Nora and Sam are partners today. Their table is the blue one. Mert, take the red table.', { nora: 'blue', sam: 'blue', mert: 'red' }, ['red', 'blue'], '“Partners” eş, “their table” onların masası demektir.'),
        pairs('Arkadaşlarını Ms Demir’in söylediği masalara götür.', 'teacher', 'Leo, you are working with Nora at the red table. Maya, go to the blue one.', { leo: 'red', nora: 'red', maya: 'blue' }, ['red', 'blue'], '“Working with Nora” Nora ile çalışıyor; “the blue one” mavi olan masa.', { clue: '“With” ile söylenen iki kişi aynı masada oturur.' })],
      ['groups',
        pairs('Kim tek, kim grupla çalışacak? Arkadaşlarını doğru masaya götür.', 'teacher', 'Ali, you are working on your own. Maya, Leo and Nora are working together.', { ali: 'single', maya: 'group', leo: 'group', nora: 'group' }, ['single', 'group'], '“On your own” tek başına, “together” birlikte demektir.'),
        pairs('Kim tek, kim grupla çalışacak? Arkadaşlarını doğru masaya götür.', 'teacher', 'Sam, Ece and Mert are a group today. Maya always works alone.', { sam: 'group', ece: 'group', mert: 'group', maya: 'single' }, ['single', 'group'], '“Alone” tek başına, “group” grup demektir.'),
        pairs('Kim tek, kim grupla çalışacak? Arkadaşlarını doğru masaya götür.', 'teacher', 'Nora wants to work by herself. The others, Ali and Leo, make a group.', { nora: 'single', ali: 'group', leo: 'group' }, ['single', 'group'], '“By herself” kendi başına, “the others” diğerleri demektir.', { clue: 'Önce tek kalmak isteyeni bul.' })],
    ]),
    lv(162, 'independent', 'club', 'E_EX_PLACE_VALUE_COUNT', [
      ['pencils',
        count('Kalem say: onluk demete ve tek kaleme dokun, sonra “Tamam”a bas.', 'teacher', 'We need twenty-three pencils for our art lesson.', 23, '“Twenty-three” = 20 + 3: iki onluk, üç tek.', 'pencil'),
        count('Kalem say: onluk demete ve tek kaleme dokun, sonra “Tamam”a bas.', 'teacher', 'There are thirty-one students, so we need thirty-one pencils.', 31, '“Thirty-one” = 30 + 1: üç onluk, bir tek.', 'pencil'),
        count('Kalem say: onluk demete ve tek kaleme dokun, sonra “Tamam”a bas.', 'teacher', 'Can you bring forty-two pencils to the club, please?', 42, '“Forty-two” = 40 + 2: dört onluk, iki tek. “Fourteen” ile karıştırma.', 'pencil', { clue: '“Forty” kırk, “fourteen” on dört. Hangisini duydun?' })],
      ['label',
        pairs('İstenen numaralı kutuyu yerine götür.', 'teacher', 'Put box one hundred and fourteen on my desk, please.', { n114: 'desk', n140: null, n113: null }, ['desk', 'chair'], '“One hundred and fourteen” 114, “one hundred and forty” 140; “desk” sıra.'),
        pairs('İstenen numaralı kutuyu yerine götür.', 'teacher', 'The chair needs box one hundred and fifty.', { n150: 'chair', n115: null, n130: null }, ['desk', 'chair'], '“Fifty” 50, “fifteen” 15: 150 ile 115’i karıştırma; “chair” sandalye.'),
        pairs('İstenen numaralı kutuyu yerine götür.', 'teacher', 'Please take box three hundred and twelve to the desk.', { n312: 'desk', n320: null, n302: null }, ['desk', 'chair'], '“Three hundred and twelve” 312; “twenty” 320 olurdu.', { clue: 'Önce yüzler basamağını, sonra “and” sözünden sonraki sayıyı oku.' })],
    ]),
    lv(159, 'independent', 'canteen', 'E_EX_OWNER_PRONOUN', [
      ['give',
        pairs('Arkadaşlara dokun: ne kaybettiklerini söylesinler. Sonra eşyayı sahibine götür.', 'gul', 'Lost things! Ask your friends about them.', { notebook: 'maya', artcase: 'nora', lunch: 'leo' }, ['leo', 'maya', 'nora'], 'Arkadaşın ne aradığını yeniden dinle.', { lines: { maya: 'Where is my notebook? It has got a yellow star.', nora: 'I’ve lost my art case. It is purple.', leo: 'I can’t buy lunch without my lunch card!' } }),
        pairs('Arkadaşlara dokun: ne kaybettiklerini söylesinler. Sonra eşyayı sahibine götür.', 'gul', 'More lost things today! Ask them.', { bottle: 'leo', scarf: 'maya', ball: 'nora' }, ['maya', 'nora', 'leo'], 'Arkadaşın ne aradığını yeniden dinle.', { lines: { maya: 'I’m looking for my red scarf.', nora: 'I play basketball, but I can’t find my ball.', leo: 'I’m really thirsty. Where is my water bottle?' } }),
        pairs('Arkadaşlara dokun: ne kaybettiklerini söylesinler. Sonra eşyayı sahibine götür.', 'gul', 'These things are lost. Whose are they?', { ruler: 'maya', crayons: 'nora', glue: 'leo' }, ['leo', 'maya', 'nora'], 'Her arkadaşın ne yapmaya çalıştığını dinle.', { lines: { maya: 'I’m drawing a line, so I need my ruler.', nora: 'I want to colour my picture. Where are my crayons?', leo: 'My poster is broken. I need my glue.' }, clue: 'Arkadaşlar ne yapmak istiyor: çizgi mi, boyama mı, yapıştırma mı?' })],
      ['whose',
        words('Bu kimin? Kartlarla söyle.', 'gul', 'Whose notebook is it?', ['notebook.', 'It’s', 'his', 'her'], ['It’s', 'her', 'notebook.'], 'Maya kız: “her”. Erkek için “his” denir.'),
        words('Bu kimin? Kartlarla söyle.', 'gul', 'Whose water bottle is this?', ['her', 'bottle.', 'It’s', 'his'], ['It’s', 'his', 'bottle.'], 'Leo erkek: “his”. Kız için “her” denir.'),
        words('Bu kimin? Kartlarla söyle.', 'gul', 'Whose scarf is that?', ['his', 'It’s', 'their', 'her', 'scarf.'], ['It’s', 'her', 'scarf.'], 'Nora kız: “her”. “Their” birden çok kişi içindir.', { clue: 'Sahibi bir kişi mi, birkaç kişi mi; kız mı erkek mi?' })],
    ]),
    lv(141, 'independent', 'club', 'E_EX_ACTIVITY_REASON_MISMATCH', [
      ['take',
        pairs('Arkadaşlarını dokunup dinle, sonra seveceği köşeye götür.', 'teacher', 'Ask them what they enjoy doing.', { maya: 'easel', leo: 'goal' }, ['easel', 'drum', 'goal'], '“Because” kelimesinden sonrası nedenini anlatır.', { lines: { maya: 'I enjoy drawing because I love colours.', leo: 'I like playing football because it’s exciting.' } }),
        pairs('Arkadaşlarını dokunup dinle, sonra seveceği köşeye götür.', 'teacher', 'Two friends want to join a club.', { nora: 'drum', ali: 'easel' }, ['easel', 'drum', 'goal'], 'Arkadaşın neyi sevdiğini yeniden dinle.', { lines: { nora: 'I often sing at home, so I want to join the music club.', ali: 'I love painting because it helps me relax.' } }),
        pairs('Arkadaşlarını dokunup dinle, sonra seveceği köşeye götür.', 'teacher', 'Which club is good for them? Ask them.', { mert: 'drum', sam: 'goal' }, ['easel', 'drum', 'goal'], 'Arkadaşın ne yapmayı sevdiğini yeniden dinle.', { lines: { mert: 'I’m good at playing the drums, and I practise every day.', sam: 'I never miss a football match.' }, clue: '“Drums” davul, “football match” futbol maçı demek.' })],
      ['why',
        words('Sam resim kulübünü neden sevdiğini soruyor. Nedenini kartlarla söyle.', 'sam', 'Why do you like the art club?', ['I can', 'Because', 'paint.', 'there'], ['Because', 'I can', 'paint.'], '“Why?” sorusuna “Because …” ile cevap verilir.'),
        words('Sam müziği neden sevdiğini soruyor. Nedenini kartlarla söyle.', 'sam', 'Why do you like music?', ['fun.', 'Because', 'it’s', 'at'], ['Because', 'it’s', 'fun.'], '“Because” + “it’s” + nasıl olduğu.'),
        words('Sam okumayı neden sevdiğini soruyor. Nedenini kartlarla söyle.', 'sam', 'Why do you enjoy reading?', ['relaxing.', 'Why', 'it’s', 'Because'], ['Because', 'it’s', 'relaxing.'], 'Cevap “Why” ile değil “Because” ile başlar.', { clue: 'İlk kart nedeni başlatan sözdür: soru sözü değil.' })],
    ]),
    lv(143, 'independent', 'classroom', 'E_EX_ROLE_DUTY_LINK', [
      ['tools',
        pairs('Görev eşyalarını doğru arkadaşa ver.', 'teacher', 'Leo waters the plants. Maya collects the books. Nora cleans the board.', { can: 'leo', books: 'maya', sponge: 'nora' }, ['maya', 'nora', 'leo'], 'Her adın yanında hangi iş yazdığını bul.'),
        pairs('Görev eşyalarını doğru arkadaşa ver.', 'teacher', 'Today Nora is watering the plants, Leo is cleaning the board and Maya is giving out the paper.', { can: 'nora', sponge: 'leo', paper: 'maya' }, ['maya', 'nora', 'leo'], 'Görevler bugün değişti: “is watering” bugünkü işi söyler.'),
        pairs('Görev eşyalarını doğru arkadaşa ver.', 'teacher', 'Leo usually cleans the board, but today Maya is cleaning it. Leo is watering the plants.', { sponge: 'maya', can: 'leo' }, ['maya', 'nora', 'leo'], '“Usually” alışkanlık, “today … is” bugün: bugünkü işe bak.', { clue: '“But today” sözünden sonra işler değişiyor.' })],
      ['fix',
        pairs('Yarım kalan işi bul: doğru aleti al ve işin beklediği yere götür.', 'teacher', 'The books are tidy and the board is clean, but the plants are thirsty.', { can: 'plants', sponge: null }, ['books', 'board', 'plants'], '“The plants are thirsty” çiçekler susuz demektir.'),
        pairs('Yarım kalan işi bul: doğru aleti al ve işin beklediği yere götür.', 'teacher', 'The plants are fine, but the board is dirty.', { sponge: 'board', can: null }, ['books', 'board', 'plants'], '“The board is dirty” tahta kirli demektir.'),
        pairs('İki işi de bitir: her aleti işin beklediği yere götür.', 'teacher', 'Before the lesson, look: the board is dirty and the plants are thirsty.', { sponge: 'board', can: 'plants' }, ['books', 'board', 'plants'], 'İki şey söylendi: kirli tahta ve susuz çiçekler.', { clue: '“And” sözü iki ayrı işi birleştirir.' })],
    ]),
    lv(158, 'independent', 'club', 'E_EX_FREQUENCY_COUNT', [
      ['week',
        multi('Takvimde Ece’nin söylediği günlere dokun, sonra “Tamam”a bas.', 'ece', 'I play tennis on Mondays and Fridays.', ['mon', 'tue', 'wed', 'thu', 'fri'], ['mon', 'fri'], '“On Mondays” pazartesileri, “Friday” cuma.'),
        multi('Takvimde Ece’nin söylediği günlere dokun, sonra “Tamam”a bas.', 'ece', 'We have chess on Tuesday, Wednesday and Thursday.', ['mon', 'tue', 'wed', 'thu', 'fri'], ['tue', 'wed', 'thu'], '“Tuesday” salı, “Wednesday” çarşamba, “Thursday” perşembe.'),
        multi('Takvimde Ece’nin söylediği günlere dokun, sonra “Tamam”a bas.', 'ece', 'I have art on the second and the fourth day of the school week.', ['mon', 'tue', 'wed', 'thu', 'fri'], ['tue', 'thu'], '“The second day” ikinci gün, “the fourth day” dördüncü gün.', { clue: 'Okul haftasının günlerini soldan say: birinci gün pazartesi.' })],
      ['often',
        multi('Mert’in yüzdüğü günlerin hepsine dokun, sonra “Tamam”a bas.', 'mert', 'I go swimming every day from Monday to Wednesday.', ['mon', 'tue', 'wed', 'thu', 'fri'], ['mon', 'tue', 'wed'], '“From Monday to Wednesday” pazartesiden çarşambaya her gün.'),
        multi('Mert’in kitap okuduğu günlerin hepsine dokun, sonra “Tamam”a bas.', 'mert', 'I always read on school days, except Friday.', ['mon', 'tue', 'wed', 'thu', 'fri'], ['mon', 'tue', 'wed', 'thu'], '“Except Friday” cuma hariç demektir.'),
        multi('Mert’in bisiklete bindiği günlerin hepsine dokun, sonra “Tamam”a bas.', 'mert', 'I never cycle on Monday or Tuesday, but I always cycle on the other school days.', ['mon', 'tue', 'wed', 'thu', 'fri'], ['wed', 'thu', 'fri'], '“Never” asla, “the other days” diğer günler demektir.', { clue: 'Önce “never” ile söylenen iki günü ele.' })],
    ]),
    lv(171, 'independent', 'corridor', 'E_INT_23', [
      ['ask',
        words('Mert partiyi anlatıyor ama bir bilgi eksik. Eksik bilgiyi kartlarla sor.', 'mert', 'There is a party on Friday!', ['the party?', 'Where', 'When', 'is'], ['Where', 'is', 'the party?'], 'Yer sorulurken “Where” kullanılır.'),
        words('Mert maçı anlatıyor ama bir bilgi eksik. Eksik bilgiyi kartlarla sor.', 'mert', 'There is a match in the gym!', ['the match?', 'When', 'Where', 'is'], ['When', 'is', 'the match?'], 'Zaman sorulurken “When” kullanılır.'),
        words('Mert konseri anlatıyor ama bir bilgi eksik. Eksik bilgiyi kartlarla sor.', 'mert', 'Our concert starts at two o’clock on Monday!', ['is', 'When', 'the concert?', 'Where'], ['Where', 'is', 'the concert?'], 'Saat ve gün söylendi; eksik olan yer: “Where”.', { clue: 'Mert saati ve günü söyledi. Eksik olan ne?' })],
      ['pin',
        pairs('Mert’in cevabındaki iki parçayı afişin doğru kutusuna as.', 'mert', 'It’s in the library, at two o’clock.', { a_library: 'slot_where', a_two: 'slot_when' }, ['slot_when', 'slot_where'], '“Where” yer, “When” zaman kutusudur.'),
        pairs('Mert’in cevabındaki iki parçayı afişin doğru kutusuna as.', 'mert', 'Come to the gym at half past four.', { a_gym: 'slot_where', a_half: 'slot_when' }, ['slot_when', 'slot_where'], 'Yeri WHERE kutusuna, saati WHEN kutusuna koy.'),
        pairs('Mert’in cevabındaki iki parçayı afişin doğru kutusuna as.', 'mert', 'We are meeting in the art room, at ten o’clock.', { a_art: 'slot_where', a_ten: 'slot_when' }, ['slot_when', 'slot_where'], '“In the art room” yer, “at ten o’clock” zaman bildirir.', { clue: '“In” ile başlayan parça yer, “at” ile başlayan parça saat söyler.' })],
    ]),
    lv(174, 'independent', 'classroom', 'E_INT_26', [
      ['collect',
        count('Kitap say: onluk yığına ve tek kitaba dokun, sonra “Tamam”a bas.', 'sam', 'Please bring fourteen books to our table.', 14, '“Fourteen” 14, “forty” 40.', 'book'),
        count('Kitap say: onluk yığına ve tek kitaba dokun, sonra “Tamam”a bas.', 'sam', 'We need twelve books for our group, please.', 12, '“Twelve” on iki, “twenty” yirmi.', 'book'),
        count('Kitap say: onluk yığına ve tek kitaba dokun, sonra “Tamam”a bas.', 'sam', 'There are thirty students, so we need thirty books.', 30, '“Thirty” 30, “thirteen” 13.', 'book', { clue: '“-ty” ile biten sayı onlar sayısıdır.' })],
      ['deliver',
        pairs('Malzemeleri söylenen masaya götür.', 'sam', 'Give the red table some glue and the blue table some paper, please.', { glue: 'red', paper: 'blue' }, ['blue', 'red'], '“Glue” yapıştırıcı, “paper” kâğıt.'),
        pairs('Malzemeleri söylenen masaya götür.', 'sam', 'The blue table needs some crayons, and the red table needs a ruler.', { crayons: 'blue', ruler: 'red' }, ['red', 'blue'], '“Crayons” pastel boya, “ruler” cetvel.'),
        pairs('Malzemeleri söylenen masaya götür.', 'sam', 'The students at the red table are colouring. The blue table is making a poster, so they need glue.', { crayons: 'red', glue: 'blue' }, ['blue', 'red'], '“Are colouring” boyama yapıyorlar: boya gerekir.', { clue: 'Her masa ne yapıyor? O işe ne gerekir?' })],
    ]),
    lv(173, 'transfer', 'field', 'E_INT_25', [
      ['path',
        order('Duraklara söylenen sırayla yürü.', 'ece', 'First you read, next you draw, and finally you sing.', ['st_draw', 'st_sing', 'st_read'], ['st_read', 'st_draw', 'st_sing'], '“First”, “next”, “finally” sırayı verir.'),
        order('Duraklara söylenen sırayla yürü.', 'ece', 'You sing before you read. You draw at the end.', ['st_draw', 'st_sing', 'st_read'], ['st_sing', 'st_read', 'st_draw'], '“Before” önce, “at the end” en sonda demektir.'),
        order('Duraklara söylenen sırayla yürü.', 'ece', 'Draw first. After you draw, sing. Then read quietly.', ['st_draw', 'st_sing', 'st_read'], ['st_draw', 'st_sing', 'st_read'], '“After you draw” çizdikten sonra demektir.')],
      ['steps',
        count('Piyonu kareler üstünde yürüt, sonra “Tamam”a bas.', 'ece', 'Go five steps. Then go three more steps.', 8, '“Five steps” ve “three more” toplam sekiz kare.', 'step'),
        count('Piyonu kareler üstünde yürüt, sonra “Tamam”a bas.', 'ece', 'Go nine steps. Oh! Go back two steps.', 7, '“Go back two” iki kare geri demektir.', 'step'),
        count('Piyonu kareler üstünde yürüt, sonra “Tamam”a bas.', 'ece', 'Go ten steps, and then go back four.', 6, '“Go back four” dört kare geri demektir.', 'step')],
    ]),
    lv(166, 'transfer', 'square', 'E_INT_18', [
      ['clash',
        pairs('Şehir meydanında şenlik var. Etkinlik kâğıtlarını doğru saatin altına as.', 'teacher', 'The flag team meets at eight. The choir sings at nine.', { e_choir: 'h9', e_flag: 'h8' }, ['h8', 'h9', 'h10'], 'Her etkinliğin yanında söylenen saati bul.'),
        pairs('Şehir meydanında şenlik var. Etkinlik kâğıtlarını doğru saatin altına as.', 'teacher', 'The dance is at ten, and the quiz is two hours before that.', { e_dance: 'h10', e_quiz: 'h8' }, ['h8', 'h9', 'h10'], '“Two hours before that” ondan iki saat önce: sekiz.'),
        pairs('Şehir meydanında şenlik var. Etkinlik kâğıtlarını doğru saatin altına as.', 'teacher', 'The choir starts at ten, and the dance starts an hour earlier.', { e_choir: 'h10', e_dance: 'h9' }, ['h8', 'h9', 'h10'], '“An hour earlier” bir saat daha erken demektir.')],
      ['free',
        pairs('Toplantı kartını boş saatin altına as.', 'teacher', 'We can’t meet at eight or at ten. We are busy then.', { meet: 'h9' }, ['h8', 'h9', 'h10'], '“Busy” dolu demektir; kalan saati seç.'),
        pairs('Toplantı kartını boş saatin altına as.', 'teacher', 'Nine and ten are full. When is the square free?', { meet: 'h8' }, ['h8', 'h9', 'h10'], '“Full” dolu, “free” boş demektir.'),
        pairs('Toplantı kartını boş saatin altına as.', 'teacher', 'We have lessons at eight and at nine. Let’s meet after that.', { meet: 'h10' }, ['h8', 'h9', 'h10'], '“After that” ondan sonra demektir.')],
    ]),
    lv('006', 'transfer', 'bedroom', 'E_ENG_6_1_L2_3', [
      ['pack',
        pairs('Anonsu dinle, eşyaları çantaya koy.', 'teacher', 'Tomorrow is Republic Day. Don’t forget your flag and your water bottle.', { flag: 'bag', bottle: 'bag', scarf: null, books: null }, ['bag'], '“Don’t forget” unutma; “flag” bayrak, “water bottle” su şişesi.', { listen: true }),
        pairs('Anonsu dinle, eşyaları çantaya koy.', 'teacher', 'We are putting on a show tomorrow. Please bring a red scarf and your crayons.', { scarf: 'bag', crayons: 'bag', flag: null, ball: null }, ['bag'], '“Scarf” atkı, “crayons” pastel boya.', { listen: true }),
        pairs('Anonsu dinle, eşyaları çantaya koy.', 'teacher', 'There is a basketball match tomorrow. Bring your ball and your bottle, but not your books.', { ball: 'bag', bottle: 'bag', books: null, flag: null }, ['bag'], '“But not” ama … değil: kitaplar evde kalır.', { listen: true, clue: '“But not” sözünden sonra gelen eşya çantaya girmez.' })],
      ['alarm',
        clock('Anonsu dinle, çalar saati kur.', 'teacher', 'Please be at school at eight o’clock sharp.', '8:00', '“Eight o’clock” tam sekizdir.', { listen: true }),
        clock('Anonsu dinle, çalar saati kur.', 'teacher', 'Please come at quarter to eight.', '7:45', '“Quarter to eight” sekize çeyrek var demektir.', { listen: true }),
        clock('Anonsu dinle, çalar saati kur.', 'teacher', 'The bus is leaving at half past seven. Don’t be late!', '7:30', '“Half past seven” yedi buçuktur.', { listen: true, clue: '“Half past” yarım geçiyor: uzun ibre en alta iner.' })],
    ]),
    lv(165, 'transfer', 'bedroom', 'E_INT_17', [
      ['tidy',
        pairs('Akşam oldu. Gül Hanım’ın söylediği gibi odanı topla.', 'gul', 'Put your books on the shelf and your ball in the box.', { books: 'shelf', ball: 'box' }, ['box', 'desk', 'shelf'], '“On the shelf” rafa, “in the box” kutuya.'),
        pairs('Gül Hanım’ın söylediği gibi odanı topla.', 'gul', 'Your crayons go on the desk, and your scarf goes in the box.', { crayons: 'desk', scarf: 'box' }, ['shelf', 'box', 'desk'], '“On the desk” sıranın üstüne, “in the box” kutuya.'),
        pairs('Gül Hanım’ın söylediği gibi odanı topla.', 'gul', 'Please put your globe in the box and your books on the desk.', { globe: 'box', books: 'desk' }, ['shelf', 'box', 'desk'], 'Her eşyanın yanındaki yer sözüne bak.')],
      ['night',
        order('Akşam işlerini söylenen sırayla yap: eşyalara sırayla yürü.', 'gul', 'First do your homework, then have dinner, and finally go to bed.', ['n_bed', 'n_home', 'n_dinner'], ['n_home', 'n_dinner', 'n_bed'], '“Homework” ödev, “dinner” akşam yemeği, “bed” yatak.'),
        order('Akşam işlerini söylenen sırayla yap: eşyalara sırayla yürü.', 'gul', 'Have a shower before dinner. You can read after dinner.', ['n_read', 'n_dinner', 'n_shower'], ['n_shower', 'n_dinner', 'n_read'], '“Before” önce, “after” sonra demektir.'),
        order('Akşam işlerini söylenen sırayla yap: eşyalara sırayla yürü.', 'gul', 'I usually read before I have a shower. I have dinner after that.', ['n_read', 'n_dinner', 'n_shower'], ['n_read', 'n_shower', 'n_dinner'], '“Before I have a shower” duştan önce: okumak ilk iştir.')],
    ]),
  ];

  TEACH['171-ask'] = { demo: show('Bak: Mert afişi gösterip üstünde ne olduğunu soruyor. “What” ne demek.', 'Look, a poster! What is on the poster?', [['cards', ['What', 'is', 'on the poster?']]], ['poster_concert']), clue: ['Mert neyi söylemedi: yeri mi, saati mi? Soru kelimesini ona göre seç.', 'Soru sırası: soru kelimesi, “is”, sonra ne.'] };
  for (const level of DAY) for (const t of level.tasks) {
    const teach = TEACH[`${level.level.slice(-3)}-${t.id}`] ?? TEACH[t.id];
    if (!teach) continue;
    // The demonstration comes before the first version only.
    if (teach.demo) t.v[0].demo = teach.demo;
    if (['model', 'guided'].includes(level.phase)) { if (teach.join) t.v[0].join = teach.join; if (teach.tip) t.v[0].tip = teach.tip; }
    if (teach.clue) t.v.forEach((v, i) => { v.clue ??= teach.clue[i] ?? teach.clue[0]; });
  }

  // Friends and things that a sentence speaks about and that are not to be touched stand there as well.
  for (const t of DAY.flatMap((d) => d.tasks)) {
    if (['greet', 'duty'].includes(t.id)) for (const v of t.v) v.extra = ['sam'];
    if (t.id === 'tools') for (const v of t.v) v.extra = ['plants'];
    if (t.id === 'often') t.v[1].extra = ['books'];
  }

  const LEVELS = DAY.map((d) => ({ id: d.level, phase: d.phase }));
  const ERROR_TO_LEVEL = Object.fromEntries(DAY.map((d) => [d.code, d.level]));
  const FLAT = DAY.flatMap((d) => d.tasks.map((t) => ({ ...t, level: d.level, phase: d.phase, place: d.place, code: d.code })));

  // What the sentence says about a thing is how the scene shows it: “the board is clean” means a clean board.
  const STATE_WORDS = ['clean', 'dirty', 'thirsty', 'fine', 'tidy', 'untidy', 'open', 'closed'];
  const sceneState = (say) => Object.fromEntries([...String(say).matchAll(new RegExp(`\\b(board|plants|books|window|door) (?:is|are) (${STATE_WORDS.join('|')})\\b`, 'gi'))].map((m) => [m[1].toLowerCase(), m[2].toLowerCase()]));

  const task = (s) => FLAT[s.ti];
  const variant = (s) => task(s).v[s.round % task(s).v.length];
  const taskId = (s) => `${task(s).level}-${task(s).id}-${s.round % task(s).v.length}`;
  // A listening task counts as listening only while the text stays hidden.
  const mode = (s) => (variant(s).listen ? (s.read ? 'reading' : 'listening') : 'reading');
  const event = (s, type, payload) => s.events.push({ type, payload: { levelId: task(s).level, ...payload } });
  // Together: in the watching and guided lessons the first step of the very first try is shown, the rest is the child's.
  // Nothing else ever lights up the right answer.
  const together = (s) => Boolean(variant(s).join) && s.tries === 0 && s.round === 0;
  const atFirstStep = (s) => {
    const q = variant(s);
    if (q.type === 'count') return s.n === 0;
    if (q.type === 'clock') return s.hour === 7 && s.min === 0;
    return s.seq.length === 0 && q.type !== 'tap';
  };
  const helped = (s) => together(s) && atFirstStep(s);
  // How likely a blind touch is right. Where it is high, one right answer proves little.
  // What is on the screen for one version of a task, or for its demonstration: the ids of things and friends.
  const PAINTED = { street: ['bakery', 'busstop', 'park', 'shop', 'gate'], corridor: ['art', 'library', 'gym', 'lab'], classroom: ['board'] };
  function sceneOf(t, q, showing) {
    const place = q.place || t.place;
    const own = showing && (q.demo?.scene.length || q.demo?.alone) ? q.demo.scene : [
      ...(['words', 'clock'].includes(q.type) ? [] : q.spots), ...(SCENERY[q.say] ?? []), ...Object.keys(q.cast ?? {}), ...Object.values(q.cast ?? {}).flat(), ...(q.extra ?? []), ...(q.unit === 'pencil' ? ['box'] : []),
      ...(q.type === 'clock' ? ['clock'] : []), ...(q.unit ? [q.unit] : []),
      ...(t.id === 'week' || t.id === 'often' ? ['mon', 'tue', 'wed', 'thu', 'fri'] : []),
    ];
    const acted = showing ? (q.demo?.acts ?? []).flatMap(([verb, a]) => (verb === 'count' ? ['ten', 'one', 'books', 'pencil'].slice(0, 2) : [])) : [];
    return new Set([...own, ...acted, ...(PAINTED[place] ?? []), q.who, place]);
  }
  // How likely a blind try is right.
  const chance = (q) => {
    if (q.type === 'tap') return 1 / q.spots.length;
    if (q.type !== 'pairs') return 0;
    const things = Object.keys(q.map).length, targets = q.spots.length - things;
    return q.good.reduce((p, _, i) => p * ((q.good.length - i) / (things - i)) / targets, 1);
  };
  // How many versions in a row must be right, alone, before the task is left.
  const need = (t) => (chance(t.v[0]) >= 0.4 ? 3 : chance(t.v[0]) > 0.2 ? 2 : 1);
  const needed = (s) => (s.tries ? Math.max(2, need(task(s))) : need(task(s)));
  function startTask(s) {
    const fresh = s.tries === 0 && !s.streak && s.round === 0;
    Object.assign(s, { step: fresh && variant(s).demo ? 'demo' : 'play', seq: [], held: null, n: 0, hour: 7, min: 0, dirty: false, hint: 0, read: false, msg: null });
  }
  function startLevel(s) { if (s.round === 0 && (s.ti === 0 || FLAT[s.ti - 1].level !== task(s).level)) event(s, 'level_started', { phase: task(s).phase }); }

  const name = (id) => (NAMES[id] ? NAMES[id][0] : id);
  const tr = (id) => (NAMES[id] ? NAMES[id][1] : id);
  const cap = (text) => text.charAt(0).toLocaleUpperCase('tr') + text.slice(1);
  const FRIENDS = ['maya', 'leo', 'nora', 'ali', 'mert', 'ece', 'sam'];
  // “Fırın (the bakery)” for things and places, only the name for a friend.
  const said = (id) => (FRIENDS.includes(id) ? tr(id) : `${cap(tr(id))} (${name(id)})`);
  // Where a carried thing or friend was wrongly put: one whole sentence for each kind.
  function wrongPlace(x, want) {
    if (FRIENDS.includes(x)) return `${tr(x)} için doğru yer ${tr(want)} değil.`;
    if (FRIENDS.includes(want)) return `${cap(tr(x))} ${tr(want)} için istenmedi.`;
    if (x.startsWith('a_')) return `${name(x)} sözünün yeri ${tr(want)} değil.`;
    if (x.startsWith('e_')) return `${cap(tr(x))} için ${tr(want)} yanlış saat.`;
    return `${cap(tr(x))} için doğru yer ${tr(want)} değil.`;
  }
  // What was wrong, said for this kind of mistake; the task's own clue follows it.
  function reason(q, kind, x, want) {
    if (kind === 'wrong-thing') return `Dokunduğun: ${said(x)}. Söylenen bu değil.`;
    if (kind === 'wrong-order') return `${said(x)} de söylendi, ama ondan önce başka bir adım var.`;
    if (kind === 'not-needed') return `Bu sözde ${said(x)} istenmedi.`;
    if (kind === 'wrong-place') return wrongPlace(x, want);
    if (kind === 'word-order') return `“${x}” kartı bu sıraya gelmiyor.`;
    if (kind === 'extra-word') return `“${x}” kartı bu cümlede kullanılmıyor.`;
    if (kind === 'missing') return 'Eksik var: söylenenlerin hepsini seçmedin.';
    if (kind === 'extra') return FRIENDS.includes(x) ? `${tr(x)} anlatılana uymuyor.` : `${cap(tr(x))} bu sözde yok.`;
    if (q.unit === 'step' && (kind === 'too-few' || kind === 'too-many' || kind === 'teen-ty')) return `${x} kare yürüdün, ${x < q.target ? 'daha fazlası gerekiyor' : 'bu fazla'}.`;
    if (kind === 'too-few') return `${x} tane koydun; daha fazlası gerekiyordu.`;
    if (kind === 'too-many') return `${x} tane koydun; bu fazla.`;
    if (kind === 'teen-ty') return `${x} tane koydun. “-teen” ile “-ty” sayılarını karıştırma.`;
    if (kind === 'wrong-hour') return `Saati ${x} yaptın. Kısa ibre (saat) yanlış yerde.`;
    if (kind === 'wrong-minute') return `Saati ${x} yaptın. Saat doğru, uzun ibre (dakika) yanlış.`;
    return '';
  }
  function attempt(s, ok, response, kind = null, x, want) {
    const q = variant(s);
    event(s, 'attempt', { taskId: taskId(s), stepId: `${taskId(s)}-${s.seq.length}`, correct: ok, errorCode: ok ? null : task(s).code, errorKind: kind, hintLevel: s.hint, mode: mode(s), response: String(response) });
    if (!ok) { s.dirty = true; s.held = null; s.step = 'wrong'; s.msg = `${reason(q, kind, x, want)} ${q.why}`; }
  }
  // After a wrong answer: the next version of the same task.
  function again(s) {
    s.tries += 1; s.round += 1; s.streak = 0;
    startTask(s);
  }
  function advance(s) {
    const alone = !s.dirty && !s.hint && !together(s);
    s.streak = alone ? s.streak + 1 : 0;
    if (!alone) s.aided += s.hint ? 1 : 0;
    // Not yet shown alone, or a lucky touch is still likely: the same task in a changed situation.
    if (s.streak < needed(s)) { s.round += 1; startTask(s); return; }
    // “Clean” means: never a wrong answer and never a hint on this task.
    s.records.push({ level: task(s).level, task: task(s).id, clean: s.tries === 0 && s.aided === 0 });
    const next = FLAT[s.ti + 1];
    if (!next || next.level !== task(s).level) {
      const mine = s.records.filter((r) => r.level === task(s).level);
      event(s, 'level_completed', { phase: task(s).phase, tasksTotal: mine.length, tasksCorrect: mine.length, tasksIndependentCorrect: mine.filter((r) => r.clean).length });
    }
    if (!next) { s.done = true; event(s, 'game_completed', { tasksTotal: s.records.length, tasksIndependentCorrect: s.records.filter((r) => r.clean).length }); return; }
    s.ti += 1; s.round = 0; s.tries = 0; s.streak = 0; s.aided = 0; startTask(s); startLevel(s);
  }

  function init() { return { v: 'day7', step: 'intro', look: 0, ti: 0, round: 0, tries: 0, streak: 0, aided: 0, held: null, n: 0, seq: [], hour: 7, min: 0, dirty: false, hint: 0, read: false, msg: null, done: false, records: [], events: [] }; }
  // A save with missing or impossible parts is mended with fresh values; what is sound is kept.
  function repair(saved) {
    const s = init(), from = saved && typeof saved === 'object' ? saved : {};
    for (const [key, fresh] of Object.entries(s)) {
      const value = from[key];
      if (key === 'v') continue;
      if (key === 'held' || key === 'msg') { if (typeof value === 'string') s[key] = value; } else if (Array.isArray(fresh)) { if (Array.isArray(value)) s[key] = value.filter((v) => v !== null && v !== undefined); } else if (typeof fresh === 'number') { if (Number.isInteger(value) && value >= 0) s[key] = value; } else if (typeof value === typeof fresh) s[key] = value;
    }
    s.events = [];
    if (s.ti >= FLAT.length) { s.ti = FLAT.length - 1; s.round = 0; s.tries = 0; }
    if (!['intro', 'demo', 'play', 'right', 'wrong'].includes(s.step)) s.step = 'intro';
    s.look %= LOOKS; s.hour = ((s.hour + 11) % 12) + 1; s.min %= 60;
    s.records = s.records.filter((r) => typeof r === 'object' && r.level);
    const q = variant(s);
    if (q.type === 'words' || q.type === 'order') s.seq = s.seq.every((v, i) => v === q.good[i]) && s.seq.length < q.good.length + (s.step === 'right' ? 1 : 0) ? s.seq : [];
    else s.seq = s.seq.filter((v) => q.spots.includes(v));
    // Tasks change from version to version: what a save remembers is made to fit the task as it is now.
    if (q.type === 'pairs') s.seq = [...new Set(s.seq)].filter((v) => q.map[v]);
    // A demonstration is shown only where the task as it is now has one.
    if (s.step === 'demo' && !q.demo) s.step = 'play';
    if (s.step === 'right') {
      if (q.type === 'count') s.n = q.target; else if (q.type === 'clock') [s.hour, s.min] = q.time.split(':').map(Number);
      else if (q.type !== 'tap') s.seq = [...q.good];
      s.held = null;
    } else if (q.type === 'pairs' && s.seq.length >= q.good.length) s.seq = [];
    if (q.type === 'tap' || q.type === 'clock' || q.type === 'count') s.seq = [];
    if (s.held && !q.map?.[s.held]) s.held = null;
    // A try that an earlier build had already filled in (a clock set to the answer) starts again.
    if (from.v !== s.v && s.step === 'play') {
      if (q.type === 'clock') { s.hour = 7; s.min = 0; }
      if (q.type === 'count') s.n = 0;
    }
    if (q.type === 'count' && s.step === 'play' && s.n === q.target) s.n = 0;
    return s;
  }
  function ids(s) {
    if (s.done) return [];
    if (s.step === 'intro') return [...Array.from({ length: LOOKS }, (_, i) => `look-${i}`), 'start'];
    if (s.step === 'demo') return ['go'];
    if (s.step === 'right') return ['next'];
    if (s.step === 'wrong') return ['again'];
    const q = variant(s);
    const open = q.type === 'words' ? q.spots.filter((w) => !s.seq.includes(w))
      : q.type === 'pairs' ? q.spots.filter((w) => (w in q.map ? !s.seq.includes(w) : Boolean(s.held)))
        : q.type === 'multi' ? [...q.spots, 'ok'] : q.spots;
    return [...open.map((id) => `t-${id}`), ...(s.seq.length && (q.type === 'words' || q.type === 'order') ? ['undo'] : []), ...(s.hint || task(s).phase === 'transfer' ? [] : ['hint']), ...(q.listen && !s.read ? ['read'] : [])];
  }
  // 'listen' only repeats the line.
  const actions = (s) => [...ids(s).map((id) => ({ id })), ...(s.done ? [] : [{ id: 'listen', idle: true }])];
  function apply(s, a) {
    s.events = [];
    const id = a.id;
    if (id === 'listen') return;
    if (id.startsWith('look-')) { s.look = Number(id.slice(5)); return; }
    if (id === 'start') { startLevel(s); startTask(s); return; }
    if (id === 'go') { s.step = 'play'; return; }
    if (id === 'next') { advance(s); return; }
    if (id === 'again') { again(s); return; }
    if (id === 'hint') { s.hint += 1; s.msg = variant(s).clue ?? variant(s).why; event(s, 'hint_used', { taskId: taskId(s), hintLevel: s.hint }); return; }
    if (id === 'read') { s.read = true; return; }
    if (id === 'undo') { s.seq.pop(); return; }
    const q = variant(s), x = id.slice(2);
    if (s.step !== 'play') return;
    s.msg = null;
    if (q.type === 'clock') {
      if (x === 'hour') s.hour = (s.hour % 12) + 1;
      else if (x === 'min') s.min = (s.min + 15) % 60;
      else {
        const set = `${s.hour}:${String(s.min).padStart(2, '0')}`, ok = set === q.time;
        attempt(s, ok, set, ok ? null : s.hour !== Number(q.time.split(':')[0]) ? 'wrong-hour' : 'wrong-minute', set);
        if (ok) s.step = 'right';
      }
      return;
    }
    if (q.type === 'count') {
      const add = { ten: 10, one: 1 }[x];
      if (add) s.n = Math.min(99, s.n + add);
      else if (x === 'back') s.n = Math.max(0, s.n - 1);
      else if (x === 'clear') s.n = 0;
      else {
        const ok = s.n === q.target, swapped = q.target >= 13 && q.target <= 19 && s.n === (q.target - 10) * 10;
        attempt(s, ok, s.n, ok ? null : swapped ? 'teen-ty' : s.n < q.target ? 'too-few' : 'too-many', s.n);
        if (ok) s.step = 'right';
      }
      return;
    }
    if (q.type === 'multi') {
      if (x !== 'ok') { if (s.seq.includes(x)) s.seq = s.seq.filter((v) => v !== x); else s.seq.push(x); return; }
      const extra = s.seq.find((v) => !q.good.includes(v)), ok = !extra && s.seq.length === q.good.length;
      attempt(s, ok, [...s.seq].sort().join(' '), ok ? null : extra ? 'extra' : 'missing', extra);
      if (ok) s.step = 'right';
      return;
    }
    if (q.type === 'pairs') {
      // Things are picked up freely; only putting one somewhere is an answer. Placed ones stay placed.
      if (x in q.map) { s.held = x; return; }
      if (!s.held) return;
      const thing = s.held, ok = q.map[thing] === x;
      s.held = null;
      attempt(s, ok, `${thing}>${x}`, ok ? null : q.map[thing] ? 'wrong-place' : 'not-needed', thing, x);
      if (!ok) return;
      s.seq.push(thing);
      if (s.seq.length === q.good.length) s.step = 'right';
      return;
    }
    if (x !== q.good[s.seq.length]) {
      const kind = q.type === 'words' ? (q.good.includes(x) ? 'word-order' : 'extra-word') : q.good.includes(x) ? 'wrong-order' : 'wrong-thing';
      attempt(s, false, [...s.seq, x].join(' '), kind, x);
      return;
    }
    s.seq.push(x);
    if (s.seq.length === q.good.length) { attempt(s, true, s.seq.join(' ')); s.step = 'right'; }
  }
  function goodList(s) {
    if (s.done) return [];
    if (s.step === 'intro') return ['start'];
    if (s.step === 'demo') return ['go'];
    if (s.step === 'right') return ['next'];
    if (s.step === 'wrong') return ['again'];
    const q = variant(s);
    if (q.type === 'clock') {
      const [h, m] = q.time.split(':').map(Number);
      return [s.hour !== h ? 't-hour' : s.min !== m ? 't-min' : 't-ok'];
    }
    if (q.type === 'count') {
      if (s.n > q.target) return [q.unit === 'step' ? 't-back' : 't-clear'];
      const left = q.target - s.n;
      return [left >= 10 ? 't-ten' : left ? 't-one' : 't-ok'];
    }
    if (q.type === 'multi') {
      const wrong = s.seq.find((v) => !q.good.includes(v)), miss = q.good.find((v) => !s.seq.includes(v));
      return [wrong ? `t-${wrong}` : miss ? `t-${miss}` : 't-ok'];
    }
    if (q.type === 'pairs') { const thing = q.good.find((v) => !s.seq.includes(v)); return [s.held === thing ? `t-${q.map[thing]}` : `t-${thing}`]; }
    return [`t-${q.good[s.seq.length]}`];
  }
  function solve(state) {
    const s = JSON.parse(JSON.stringify(state)), out = [];
    while (!s.done && out.length < 700) { const id = goodList(s)[0]; out.push(id); apply(s, { id }); }
    return out;
  }
  function tags(s, a) {
    if (!a.id.startsWith('t-')) return [];
    if (a.id !== 't-ok' && ['multi', 'count'].includes(variant(s).type)) return [];
    const probe = JSON.parse(JSON.stringify(s));
    apply(probe, a);
    const at = probe.events.find((e) => e.type === 'attempt');
    return at ? [`${task(s).id}:${at.payload.correct ? 'follow' : 'violate'}`] : [];
  }

  window.GAME_RULES = {
    LEVELS, ERROR_TO_LEVEL, DAY, TASKS: FLAT, LOOKS, NAMES, SCENERY, STORY, sceneOf, chance, need, needed, startTask,
    STATE_WORDS, sceneState, repair, init, actions, apply, solve, tags, task, variant, taskId, helped, together, atFirstStep, mode,
    goodActions: (s) => new Set(goodList(s)),
    status: (s) => (s.done ? 'won' : 'playing'),
    progress: (s) => (s.done ? 1 : s.ti / FLAT.length),
    phase: (s) => (s ? task(s).level : DAY[0].level),
  };
})();
