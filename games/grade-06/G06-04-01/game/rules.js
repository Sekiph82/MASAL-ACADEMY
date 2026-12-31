/* My Daily Adventure — pure rules of the new game world (GAME_RULES + GAKernel → __GA__).
 * The whole school day: twenty levels in day order. The older levels follow in bundle.js (loaded later).
 * Variant 1 of a task is played only after a mistake in variant 0 (measured again with a new task). */
(function () {
  'use strict';
  const LOOKS = 6;
  const L = (n) => `G06-04-01-L${n}`;
  // tap: one right thing. order: things/word cards in order. clock: set the time. say: a dialogue line.
  const tap = (tr, who, say, spots, good, why, extra) => ({ type: 'tap', tr, who, say, spots, good: [good], why, ...extra });
  const order = (tr, who, say, spots, good, why, extra) => ({ type: 'order', tr, who, say, spots, good, why, ...extra });
  const words = (tr, who, say, cards, good, why) => ({ type: 'words', tr, who, say, spots: cards, good, why });
  const clock = (tr, who, say, time, why) => ({ type: 'clock', tr, who, say, time, why, spots: ['hour', 'min', 'ok'], good: ['ok'] });
  const talk = (tr, who, say, lines, right, why) => ({ type: 'say', tr, who, say, spots: lines, good: [right], why });

  // pairs: pick a thing, then tap where it belongs. multi: choose all that fit, then check. count: build a number.
  const pairs = (tr, who, say, map, targets, why, extra) => ({ type: 'pairs', tr, who, say, map, spots: [...Object.keys(map), ...targets], good: Object.keys(map), why, ...extra });
  const multi = (tr, who, say, spots, good, why, extra) => ({ type: 'multi', tr, who, say, spots, good, why, ...extra });
  const count = (tr, who, say, target, why, unit) => ({ type: 'count', tr, who, say, target, why, unit, spots: ['p100', 'p10', 'p1', 'clear', 'ok'], good: ['ok'] });
  const lv = (n, place, code, tasks, phase = 'guided') => ({ level: L(n), phase, place, code, tasks: tasks.map(([id, ...v]) => ({ id, v })) });

  const DAY = [
    { level: L(149), phase: 'guided', place: 'street', code: 'E_EX_ROUTE_EVIDENCE', tasks: [
      { id: 'walk', v: [
        order('Ece’nin söylediği sırayla yürü.', 'ece', 'First go to the bus stop. Then go to the bakery.', ['bakery', 'busstop', 'park', 'shop'], ['busstop', 'bakery'], 'Sıra: “First … then …”. Ece’ye dokunup yeniden oku.'),
        order('Ece’nin söylediği sırayla yürü.', 'ece', 'First go to the park. Then go to the shop.', ['bakery', 'busstop', 'park', 'shop'], ['park', 'shop'], 'Sıra: “First … then …”. Ece’ye dokunup yeniden oku.'),
      ] },
      { id: 'sign', v: [
        words('Ece’ye cevabını kartlarla yaz.', 'ece', 'How do you go to school?', ['school', 'walk', 'I', 'to'], ['I', 'walk', 'to', 'school'], 'İngilizcede sıra: kim, ne yapıyor, nereye.'),
        words('Ece’ye cevabını kartlarla yaz.', 'ece', 'How does Leo go to school?', ['bus', 'Leo', 'by', 'goes'], ['Leo', 'goes', 'by', 'bus'], 'İngilizcede sıra: kim, ne yapıyor, nasıl.'),
      ] },
      { id: 'gate', v: [
        tap('Ece’nin beklediğini söylediği yeri bul.', 'ece', 'Meet me at the school gate at eight o’clock.', ['gate', 'busstop', 'bakery'], 'gate', '“School gate” okulun giriş kapısıdır.'),
        tap('Ece’nin beklediğini söylediği yeri bul.', 'ece', 'I’m waiting at the bus stop.', ['gate', 'busstop', 'bakery'], 'busstop', '“Bus stop” otobüs durağıdır.'),
      ] },
    ] },
    { level: L(139), phase: 'guided', place: 'corridor', code: 'E_EX_SCHOOL_MAP_DETAIL', tasks: [
      { id: 'library', v: [
        tap('Anlatılan kapıyı bul.', 'mert', 'The library is between the art room and the gym.', ['art', 'library', 'gym', 'lab'], 'library', '“Between” ikisinin arasında demektir.'),
        tap('Anlatılan kapıyı bul.', 'mert', 'The science lab is next to the gym.', ['art', 'library', 'gym', 'lab'], 'lab', '“Next to” hemen yanında demektir.'),
      ] },
      { id: 'two', v: [
        order('Mert’in iki yerine sırayla git.', 'mert', 'We have art first. Then we have sport.', ['art', 'library', 'gym', 'lab'], ['art', 'gym'], '“Art” resim odasında, “sport” spor salonunda yapılır.'),
        order('Mert’in iki yerine sırayla git.', 'mert', 'First we read books. Then we do an experiment.', ['art', 'library', 'gym', 'lab'], ['library', 'lab'], 'Kitap kütüphanede okunur, deney laboratuvarda yapılır.'),
      ] },
      { id: 'where', v: [
        words('“Where is the gym?” sorusunu kartlarla cevapla. Koridora bak.', 'mert', 'Where is the gym?', ['next to', 'It’s', 'the lab', 'under'], ['It’s', 'next to', 'the lab'], 'Spor salonu laboratuvarın yanında: “next to”.'),
        words('Soruyu kartlarla cevapla. Koridora bak.', 'mert', 'Where is the library?', ['the art room', 'It’s', 'next to', 'on'], ['It’s', 'next to', 'the art room'], 'Kütüphane resim odasının yanında: “next to”.'),
      ] },
    ] },
    { level: L('012'), phase: 'independent', place: 'corridor', code: 'E_ENG_6_1_L4_3', tasks: [
      { id: 'greet', v: [
        talk('Yeni öğrenci Sam’e cevap ver.', 'sam', 'Hi, I’m new here. Can you help me?', ['Sure. Come with me.', 'Sorry, I’m a school book.', 'It’s half past ten.'], 'Sure. Come with me.', 'Sam yardım istiyor: kabul edip onu çağır.'),
        talk('Sam’e cevap ver.', 'sam', 'I’m nervous. It’s my first day.', ['Don’t worry. I can help.', 'The gym is a sandwich.', 'Yes, it’s a Monday lunch box.'], 'Don’t worry. I can help.', 'Sam heyecanlı: onu rahatlat.'),
      ] },
      { id: 'lead', v: [
        order('Sam’i istediği yerlere sırayla götür.', 'sam', 'I want to see the library. After that, the gym, please.', ['art', 'library', 'gym', 'lab'], ['library', 'gym'], '“After that” ondan sonra demektir.'),
        order('Sam’i istediği yerlere sırayla götür.', 'sam', 'Can we see the lab? Then the art room, please.', ['art', 'library', 'gym', 'lab'], ['lab', 'art'], '“Then” sonra demektir.'),
      ] },
      { id: 'duty', v: [
        tap('Anonsu oku. Sam’le doğru kişiye git.', 'mert', 'New students, please meet the class leader at the library.', ['art', 'library', 'gym'], 'library', 'Anonsta yer “at the library”.'),
        tap('Anonsu oku. Sam’le doğru yere git.', 'mert', 'New students, please go to the art room for your timetable.', ['art', 'library', 'gym'], 'art', 'Anonsta yer “the art room”.'),
      ] },
    ] },
    { level: L(140), phase: 'guided', place: 'classroom', code: 'E_EX_SCHOOL_START_FINISH_SWAP', tasks: [
      { id: 'start', v: [
        clock('Sınıf saatini Ms Demir’in söylediği saate kur.', 'teacher', 'Our lessons start at half past eight.', '8:30', '“Half past eight” sekiz buçuktur.'),
        clock('Sınıf saatini Ms Demir’in söylediği saate kur.', 'teacher', 'Our lessons start at nine o’clock.', '9:00', '“Nine o’clock” tam dokuzdur.'),
      ] },
      { id: 'finish', v: [
        clock('Okulun bittiği saati kur.', 'teacher', 'School finishes at quarter past three.', '3:15', '“Quarter past three” üçü çeyrek geçedir.'),
        clock('Okulun bittiği saati kur.', 'teacher', 'School finishes at half past three.', '3:30', '“Half past three” üç buçuktur.'),
      ] },
      { id: 'table', v: [
        tap('Ders programına bak ve soruyu cevapla: doğru karta dokun.', 'leo', 'What lesson do we have at ten o’clock?', ['maths', 'english', 'music'], 'english', 'Programda 10:00 satırını bul.'),
        tap('Ders programına bak ve doğru karta dokun.', 'leo', 'What lesson do we have after English?', ['maths', 'english', 'music'], 'music', 'Programda İngilizceden sonraki satıra bak.'),
      ] },
    ] },
    { level: L(144), phase: 'guided', place: 'classroom', code: 'E_EX_CLASSROOM_OBJECT_LOCATION', tasks: [
      { id: 'globe', v: [
        order('Önce eşyayı, sonra yerini seç.', 'teacher', 'Put the globe on the bookshelf, please.', ['globe', 'ball', 'desk', 'shelf', 'box'], ['globe', 'shelf'], '“Globe” küre, “bookshelf” kitaplık; “on” üstüne.', { put: true }),
        order('Önce eşyayı, sonra yerini seç.', 'teacher', 'Put the ball in the box, please.', ['globe', 'ball', 'desk', 'shelf', 'box'], ['ball', 'box'], '“In the box” kutunun içine demektir.', { put: true }),
      ] },
      { id: 'cat', v: [
        words('Kedinin yerini kartlarla söyle.', 'leo', 'Where is the cat?', ['under', 'The cat', 'the desk', 'is'], ['The cat', 'is', 'under', 'the desk'], 'Kedi sıranın altında: “under”.'),
        words('Kitapların yerini kartlarla söyle.', 'leo', 'Where are the books?', ['on', 'The books', 'the bookshelf', 'are'], ['The books', 'are', 'on', 'the bookshelf'], 'Kitaplar çoğul: “are”; kitaplığın üstünde: “on”.'),
      ] },
      { id: 'describe', v: [
        talk('Sam’e sınıfı anlat. Sınıfa bakıp doğru cümleyi söyle.', 'sam', 'Is there a board in your classroom?', ['Yes, there is.', 'Yes, there are.', 'No, there isn’t.'], 'Yes, there is.', 'Sınıfta bir tahta var; tek şey için “there is”.'),
        talk('Sınıfa bakıp Sam’e cevap ver.', 'sam', 'How many desks are there?', ['There are two.', 'There is two.', 'There are five.'], 'There are two.', 'İki sıra var; çoğul için “there are”.'),
      ] },
    ] },

    lv(146, 'classroom', 'E_EX_PERMISSION_REQUEST_FORM', [
      ['ask',
        words('Öğretmenden pencereyi açmak için izin iste.', 'teacher', 'It’s very hot today.', ['the window', 'May I', 'please?', 'open'], ['May I', 'open', 'the window', 'please?'], 'İzin isterken “May I …, please?” denir.'),
        words('Öğretmenden su içmek için izin iste.', 'teacher', 'Do you need something?', ['some water', 'May I', 'please?', 'drink'], ['May I', 'drink', 'some water', 'please?'], 'Sıra: “May I” + fiil + nesne.')],
      ['do',
        tap('Öğretmenin izin verdiği eşyaya git.', 'teacher', 'No, you mustn’t open the door. You may open the window.', ['door', 'window', 'bottle'], 'window', '“May” yapabilirsin, “mustn’t” yapma demektir.'),
        tap('Öğretmenin izin verdiği eşyaya git.', 'teacher', 'You may drink your water, but don’t open the window.', ['door', 'window', 'bottle'], 'bottle', '“You may” ile başlayan işi yapabilirsin.')],
    ]),
    lv(148, 'classroom', 'E_EX_PROHIBITION_POLARITY', [
      ['stop',
        multi('Kuralı bozan herkese dokun, sonra onayla.', 'teacher', 'We mustn’t run or shout in class.', ['maya', 'leo', 'nora', 'ali'], ['leo', 'ali'], 'Koşan ve bağıran kuralı bozuyor.', { cast: { maya: ['idle', '📖'], leo: ['run', '👟'], nora: ['sit', '🪑'], ali: ['cheer', '📣'] } }),
        multi('Kuralı bozan herkese dokun, sonra onayla.', 'teacher', 'Don’t eat or sleep in the lesson.', ['maya', 'leo', 'nora', 'ali'], ['maya', 'nora'], 'Yemek yiyen ve uyuyan kuralı bozuyor.', { cast: { maya: ['drink', '🥪'], leo: ['idle', '📖'], nora: ['lie', '💤'], ali: ['wave', '✋'] } })],
      ['good',
        multi('Kurala uyan herkese dokun, sonra onayla.', 'teacher', 'Put your hand up and wait.', ['mert', 'ece', 'sam', 'leo'], ['mert', 'sam'], 'Parmak kaldırıp bekleyenler kurala uyuyor.', { cast: { mert: ['wave', '✋'], ece: ['cheer', '📣'], sam: ['wave', '✋'], leo: ['run', '👟'] } }),
        multi('Kurala uyan herkese dokun, sonra onayla.', 'teacher', 'Read your book quietly.', ['mert', 'ece', 'sam', 'leo'], ['ece', 'leo'], 'Kitap okuyanlar kurala uyuyor.', { cast: { mert: ['run', '👟'], ece: ['idle', '📖'], sam: ['cheer', '📣'], leo: ['sit', '📖'] } })],
    ]),
    lv(157, 'corridor', 'E_EX_HABIT_VS_NOW', [
      ['sort',
        pairs('Her kartı doğru panoya koy: her zaman mı, şu anda mı?', 'ece', 'Help me with our class board.', { c_read: 'always', c_run: 'now' }, ['now', 'always'], '“Every day” alışkanlık; “Look! … is …ing” şu an.'),
        pairs('Her kartı doğru panoya koy: her zaman mı, şu anda mı?', 'ece', 'Two new cards for the board.', { c_draw: 'now', c_swim: 'always' }, ['always', 'now'], '“On Fridays” hep yapılan; “at the moment” şimdi.')],
      ['who',
        tap('Ms Demir’in anlattığı kişiye dokun.', 'teacher', 'He usually reads, but now he is running.', ['mert', 'sam', 'leo'], 'leo', 'Şu an ne yaptığına bak: “is running”.', { cast: { mert: ['idle', '📖'], sam: ['wave', '👋'], leo: ['run', '👟'] } }),
        tap('Ms Demir’in anlattığı kişiye dokun.', 'teacher', 'She usually walks, but now she is sleeping.', ['maya', 'nora', 'ece'], 'nora', '“Is sleeping”: şu anda uyuyan.', { cast: { maya: ['walk', '👟'], nora: ['lie', '💤'], ece: ['wave', '👋'] } })],
    ]),
    lv(145, 'classroom', 'E_EX_GROUP_LAYOUT_SEQUENCE', [
      ['pairs',
        pairs('Arkadaşları öğretmenin dediği masalara götür.', 'teacher', 'Maya and Leo, work in a pair at the red table. Ali, go to the blue table.', { maya: 'red', leo: 'red', ali: 'blue' }, ['red', 'blue'], '“Pair” iki kişi demektir; adları yeniden oku.'),
        pairs('Arkadaşları öğretmenin dediği masalara götür.', 'teacher', 'Nora and Sam are a pair. Blue table, please. Mert, the red table.', { nora: 'blue', sam: 'blue', mert: 'red' }, ['red', 'blue'], 'Hangi ad hangi renkle söylendi?')],
      ['steps',
        order('Çalışma sırasını yerdeki kartlarda sırayla yürü.', 'teacher', 'First work alone, then in pairs, then in groups.', ['pair', 'group', 'alone'], ['alone', 'pair', 'group'], 'Alone: tek; pair: iki; group: daha çok.'),
        order('Çalışma sırasını yerdeki kartlarda sırayla yürü.', 'teacher', 'Start in groups. Then work in pairs. Finish alone.', ['pair', 'group', 'alone'], ['group', 'pair', 'alone'], '“Start”, “then”, “finish” sırayı söyler.')],
    ]),
    lv(162, 'club', 'E_EX_PLACE_VALUE_COUNT', [
      ['pencils',
        count('Kutuya istenen sayıda kalem koy, sonra onayla.', 'teacher', 'We need one hundred and twenty pencils.', 120, '“One hundred and twenty” = 100 + 20.', '✏️'),
        count('Kutuya istenen sayıda kalem koy, sonra onayla.', 'teacher', 'We need two hundred and five pencils.', 205, '“Two hundred and five” = 200 + 5.', '✏️')],
      ['label',
        tap('Ms Demir’in istediği kutuyu bul.', 'teacher', 'Bring me box three hundred and fifty, please.', ['n305', 'n350', 'n315'], 'n350', '“Fifty” 50, “fifteen” 15, “five” 5.'),
        tap('Ms Demir’in istediği kutuyu bul.', 'teacher', 'Bring me box four hundred and twelve, please.', ['n420', 'n402', 'n412'], 'n412', '“Twelve” on ikidir; “twenty” yirmi.')],
    ]),
    lv(159, 'canteen', 'E_EX_OWNER_PRONOUN', [
      ['give',
        pairs('Kayıp eşyaları sahiplerine ver. Kimin ne aradığını duymak için dokun.', 'gul', 'Lost things! Ask your friends.', { notebook: 'maya', artcase: 'nora', card: 'leo' }, ['leo', 'maya', 'nora'], 'Arkadaşa dokun ve ne aradığını yeniden oku.', { lines: { maya: 'My notebook has got a yellow star.', nora: 'My art case is purple.', leo: 'No card, no soup! My lunch card!' } }),
        pairs('Kayıp eşyaları sahiplerine ver. Kimin ne aradığını duymak için dokun.', 'gul', 'More lost things today!', { bottle: 'leo', scarf: 'maya', ball: 'nora' }, ['maya', 'nora', 'leo'], 'Arkadaşa dokun ve ne aradığını yeniden oku.', { lines: { maya: 'Where is my red scarf?', nora: 'I play basketball. My ball!', leo: 'I’m thirsty. Where is my bottle?' } })],
      ['whose',
        words('Gül Hanım’ın sorusunu kartlarla cevapla: defter Maya’nın.', 'gul', 'Whose notebook is it?', ['notebook.', 'It’s', 'his', 'her'], ['It’s', 'her', 'notebook.'], 'Maya kız öğrenci: “her”.'),
        words('Gül Hanım’ın sorusunu kartlarla cevapla: şişe Leo’nun.', 'gul', 'Whose bottle is it?', ['her', 'bottle.', 'It’s', 'his'], ['It’s', 'his', 'bottle.'], 'Leo erkek öğrenci: “his”.')],
    ]),
    lv(141, 'club', 'E_EX_ACTIVITY_REASON_MISMATCH', [
      ['take',
        pairs('Her arkadaşını seveceği köşeye götür.', 'teacher', 'Ask them what they like.', { maya: 'artc', leo: 'sportc' }, ['artc', 'musicc', 'sportc'], 'Arkadaşa dokun: “because” sonrası nedenini söylüyor.', { lines: { maya: 'I like drawing because I love colours.', leo: 'I like running because it’s fun.' } }),
        pairs('Her arkadaşını seveceği köşeye götür.', 'teacher', 'Two friends need a club.', { nora: 'musicc', ali: 'artc' }, ['artc', 'musicc', 'sportc'], 'Arkadaşa dokun ve sevdiği şeyi yeniden oku.', { lines: { nora: 'I like singing. I’ve got a good voice.', ali: 'I love painting because it’s relaxing.' } })],
      ['why',
        words('Sam’e neden resim kulübünü sevdiğini yaz.', 'sam', 'Why do you like the art club?', ['I can', 'Because', 'paint.', 'there'], ['Because', 'I can', 'paint.'], '“Why?” sorusuna “Because …” ile cevap verilir.'),
        words('Sam’e neden müziği sevdiğini yaz.', 'sam', 'Why do you like music?', ['fun.', 'Because', 'it’s', 'at'], ['Because', 'it’s', 'fun.'], '“Because” + “it’s” + sıfat.')],
    ]),
    lv(143, 'classroom', 'E_EX_ROLE_DUTY_LINK', [
      ['tools',
        pairs('Görev eşyalarını doğru arkadaşa ver.', 'teacher', 'Leo waters the plants. Maya collects the books. Nora cleans the board.', { can: 'leo', books: 'maya', sponge: 'nora' }, ['maya', 'nora', 'leo'], 'Cümleyi oku: kim hangi işi yapıyor?'),
        pairs('Görev eşyalarını doğru arkadaşa ver.', 'teacher', 'Today Nora waters the plants, Leo cleans the board and Maya hands out paper.', { can: 'nora', sponge: 'leo', paper: 'maya' }, ['maya', 'nora', 'leo'], 'Görevler bugün değişti; yeniden oku.')],
      ['fix',
        tap('Sınıfta yarım kalan işe git.', 'teacher', 'The books are tidy and the board is clean, but the plants are thirsty.', ['books', 'sponge', 'can'], 'can', '“Thirsty plants” sulanmak ister.'),
        tap('Sınıfta yarım kalan işe git.', 'teacher', 'The plants are fine, but the board is dirty.', ['books', 'sponge', 'can'], 'sponge', '“Dirty board” silinmelidir.')],
    ]),
    lv(158, 'club', 'E_EX_FREQUENCY_COUNT', [
      ['week',
        multi('Takvimde Ece’nin söylediği günleri işaretle, sonra onayla.', 'ece', 'I play tennis on Monday and Friday.', ['mon', 'tue', 'wed', 'thu', 'fri'], ['mon', 'fri'], 'Monday pazartesi, Friday cuma.'),
        multi('Takvimde Ece’nin söylediği günleri işaretle, sonra onayla.', 'ece', 'We have chess on Tuesday, Wednesday and Thursday.', ['mon', 'tue', 'wed', 'thu', 'fri'], ['tue', 'wed', 'thu'], 'Tuesday salı, Wednesday çarşamba, Thursday perşembe.')],
      ['often',
        count('Haftada kaç kez? Takvim sayacını ayarla.', 'mert', 'I swim twice a week.', 2, '“Twice a week” haftada iki kez.', '🏊'),
        count('Haftada kaç kez? Takvim sayacını ayarla.', 'mert', 'I read every day, from Monday to Sunday.', 7, '“Every day” haftanın yedi günü.', '📖')],
    ]),
    lv(171, 'corridor', 'E_INT_23', [
      ['ask',
        words('Duyuruda yer yazmıyor. Mert’e soruyu sor.', 'mert', 'There is a party on Friday!', ['the party?', 'Where', 'When', 'is'], ['Where', 'is', 'the party?'], 'Yer sorulurken “Where” kullanılır.'),
        words('Duyuruda saat yazmıyor. Mert’e soruyu sor.', 'mert', 'The match is in the gym!', ['the match?', 'When', 'Where', 'is'], ['When', 'is', 'the match?'], 'Zaman sorulurken “When” kullanılır.')],
      ['pin',
        pairs('Cevapları afişin doğru kutusuna yerleştir.', 'mert', 'It’s in the library, at two o’clock.', { a_library: 'slot_where', a_two: 'slot_when' }, ['slot_when', 'slot_where'], '“Where” yer, “When” zaman kutusudur.'),
        pairs('Cevapları afişin doğru kutusuna yerleştir.', 'mert', 'Come to the gym at half past four.', { a_gym: 'slot_where', a_half: 'slot_when' }, ['slot_when', 'slot_where'], 'Yeri WHERE kutusuna, saati WHEN kutusuna koy.')],
    ]),
    lv(174, 'classroom', 'E_INT_26', [
      ['collect',
        count('İstenen sayıda kitabı topla, sonra onayla.', 'sam', 'Please bring fourteen books to our table.', 14, '“Fourteen” on dört, “forty” kırk.', '📕'),
        count('İstenen sayıda makası topla, sonra onayla.', 'sam', 'We need thirteen pairs of scissors.', 13, '“Thirteen” on üç, “thirty” otuz.', '✂️')],
      ['deliver',
        pairs('Malzemeleri söylenen masaya götür.', 'sam', 'Glue for the red table and paper for the blue table, please.', { glue: 'red', paper: 'blue' }, ['blue', 'red'], '“Glue” yapıştırıcı, “paper” kâğıt.'),
        pairs('Malzemeleri söylenen masaya götür.', 'sam', 'The blue table needs crayons. The red table needs a ruler.', { crayons: 'blue', ruler: 'red' }, ['red', 'blue'], '“Crayons” pastel boya, “ruler” cetvel.')],
    ]),
    lv(173, 'club', 'E_INT_25', [
      ['path',
        order('Oyun parkurunu kur: durakları kurala göre sırayla seç.', 'ece', 'First you read, next you draw, then you sing.', ['st_draw', 'st_sing', 'st_read'], ['st_read', 'st_draw', 'st_sing'], '“First, next, then” sırayı verir.'),
        order('Oyun parkurunu kur: durakları kurala göre sırayla seç.', 'ece', 'You sing before you read. You draw at the end.', ['st_draw', 'st_sing', 'st_read'], ['st_sing', 'st_read', 'st_draw'], '“Before” önce, “at the end” en sonda.')],
      ['play',
        count('Zar gibi adım say: piyonu doğru kareye götür.', 'ece', 'Go five steps. Then go three more steps.', 8, 'Beş adım ve üç adım daha: sekiz.', '👣'),
        count('Piyonu doğru kareye götür.', 'ece', 'Go nine steps. Oh! Go back two steps.', 7, '“Go back” geri git: dokuzdan iki geri.', '👣')],
    ]),
    lv(166, 'club', 'E_INT_18', [
      ['clash',
        pairs('Etkinlik kartlarını doğru saate as.', 'teacher', 'The flag team meets at eight. The choir sings at nine.', { e_choir: 'h9', e_flag: 'h8' }, ['h8', 'h9', 'h10'], 'Her etkinliğin yanındaki saati oku.'),
        pairs('Etkinlik kartlarını doğru saate as.', 'teacher', 'The dance is at ten and the quiz is at eight.', { e_dance: 'h10', e_quiz: 'h8' }, ['h8', 'h9', 'h10'], '“Eight” sekiz, “ten” on.')],
      ['free',
        tap('Toplantı için boş saati bul.', 'teacher', 'We can’t meet at eight or at ten. We are busy.', ['h8', 'h9', 'h10'], 'h9', '“Busy” dolu demektir; kalan saati seç.'),
        tap('Gösteri için boş saati bul.', 'teacher', 'Nine and ten are full. When is the hall free?', ['h8', 'h9', 'h10'], 'h8', '“Full” dolu; “free” boş.')],
    ]),
    lv('006', 'bedroom', 'E_ENG_6_1_L2_3', [
      ['pack',
        multi('Duyuruda istenen eşyaları çantaya seç, sonra onayla.', 'teacher', 'Tomorrow is Republic Day. Bring your flag and your water.', ['ball', 'flag', 'books', 'bottle', 'scarf'], ['flag', 'bottle'], '“Flag” bayrak, “water” su.'),
        multi('Duyuruda istenen eşyaları çantaya seç, sonra onayla.', 'teacher', 'We have a show tomorrow. Please bring a red scarf and your crayons.', ['flag', 'bottle', 'scarf', 'books', 'crayons'], ['scarf', 'crayons'], '“Scarf” atkı, “crayons” pastel boya.')],
      ['alarm',
        clock('Duyurudaki saate göre çalar saati kur.', 'teacher', 'Please be at school at eight o’clock.', '8:00', '“Eight o’clock” tam sekizdir.'),
        clock('Duyurudaki saate göre çalar saati kur.', 'teacher', 'Please come at quarter to eight.', '7:45', '“Quarter to eight” sekize çeyrek var.')],
    ], 'independent'),
    lv(165, 'bedroom', 'E_INT_17', [
      ['tidy',
        pairs('Odanı topla: her eşyayı yerine koy.', 'gul', 'Put your books on the shelf and your ball in the box.', { books: 'shelf', ball: 'box' }, ['box', 'desk', 'shelf'], '“On the shelf” rafa, “in the box” kutuya.'),
        pairs('Odanı topla: her eşyayı yerine koy.', 'gul', 'Put the crayons on the desk and the scarf in the box.', { crayons: 'desk', scarf: 'box' }, ['shelf', 'box', 'desk'], '“On the desk” masaya, “in the box” kutuya.')],
      ['night',
        order('Akşam sırasını yap: kartlara sırayla git.', 'gul', 'First do your homework. Then have dinner. Then go to bed.', ['n_bed', 'n_home', 'n_dinner'], ['n_home', 'n_dinner', 'n_bed'], '“Homework” ödev, “dinner” akşam yemeği.'),
        order('Akşam sırasını yap: kartlara sırayla git.', 'gul', 'Have a shower before dinner. Read after dinner.', ['n_read', 'n_dinner', 'n_shower'], ['n_shower', 'n_dinner', 'n_read'], '“Before” önce, “after” sonra.')],
    ]),
  ];
  // Levels that still live in the older world (bundle.js), in play order after the morning.
  const OLDER = '001 002 003 004 005 007 008 009 010 011 013 014 015 016 017 018 019 020 021 022 023 024 025 026 027 028 029 030 031 032 033 034 035 036 037 038 039 040 041 042 043 044 045 046 047 048 049 050 051 052 053 054 055 056 057 058 059 060 061 142 147 150 160 161 163 175'.split(' ');
  const LEVELS = [...DAY.map((d) => ({ id: d.level, phase: d.phase })), ...OLDER.map((n) => ({ id: L(n) }))];
  const ERROR_TO_LEVEL = {"E_SCHOOL_EVENT_CONTEXT":"G06-04-01-L001","E_SCHOOL_EVENT_EVIDENCE":"G06-04-01-L001","E_CLASSROOM_PREDICTION_CLUE":"G06-04-01-L002","E_CLASSROOM_PREDICTION":"G06-04-01-L002","E_VISITOR_GUIDE_CLUE":"G06-04-01-L003","E_ENG_6_1_L1_3":"G06-04-01-L003","E_ENG_6_1_L2_1":"G06-04-01-L004","E_ENG_6_1_L2_2":"G06-04-01-L005","E_ENG_6_1_L2_3":"G06-04-01-L006","E_ENG_6_1_L3_1":"G06-04-01-L007","E_ENG_6_1_L3_2":"G06-04-01-L008","E_ENG_6_1_L3_3":"G06-04-01-L009","E_ENG_6_1_L4_1":"G06-04-01-L010","E_ENG_6_1_L4_2":"G06-04-01-L011","E_ENG_6_1_L4_3":"G06-04-01-L012","E_ENG_6_1_P1_2":"G06-04-01-L014","E_ENG_6_1_P1_3":"G06-04-01-L015","E_ENG_6_1_R1_1":"G06-04-01-L016","E_ENG_6_1_R1_2":"G06-04-01-L017","E_ENG_6_1_R1_3":"G06-04-01-L018","E_ENG_6_1_R2_1":"G06-04-01-L019","E_ENG_6_1_R2_2":"G06-04-01-L020","E_ENG_6_1_R2_3":"G06-04-01-L021","E_ENG_6_1_R3_1":"G06-04-01-L022","E_ENG_6_1_R3_2":"G06-04-01-L023","E_ENG_6_1_R3_3":"G06-04-01-L024","E_ENG_6_1_R4_1":"G06-04-01-L025","E_ENG_6_1_R4_2":"G06-04-01-L026","E_ENG_6_1_R4_3":"G06-04-01-L027","E_ENG_6_1_V1_1":"G06-04-01-L028","E_ENG_6_1_V1_2":"G06-04-01-L029","E_ENG_6_1_V1_3":"G06-04-01-L030","E_ENG_6_1_G1_1":"G06-04-01-L031","E_ENG_6_1_G1_2":"G06-04-01-L032","E_ENG_6_1_G1_3":"G06-04-01-L033","E_ENG_6_1_W1_1":"G06-04-01-L034","E_ENG_6_1_W1_2":"G06-04-01-L035","E_ENG_6_1_W1_3":"G06-04-01-L036","E_ENG_6_1_W2_1":"G06-04-01-L037","E_ENG_6_1_W2_2":"G06-04-01-L038","E_ENG_6_1_W2_3":"G06-04-01-L039","E_ENG_6_1_W3_1":"G06-04-01-L040","E_ENG_6_1_W3_2":"G06-04-01-L041","E_ENG_6_1_W3_3":"G06-04-01-L042","E_ENG_6_1_W4_1":"G06-04-01-L043","E_ENG_6_1_W4_2":"G06-04-01-L044","E_ENG_6_1_W4_3":"G06-04-01-L045","E_ENG_6_1_W5_1":"G06-04-01-L046","E_ENG_6_1_W5_2":"G06-04-01-L047","E_ENG_6_1_W5_3":"G06-04-01-L048","E_ENG_6_1_W6_1":"G06-04-01-L049","E_ENG_6_1_W6_2":"G06-04-01-L050","E_ENG_6_1_W6_3":"G06-04-01-L051","E_ENG_6_1_S1_1":"G06-04-01-L052","E_ENG_6_1_S1_2":"G06-04-01-L053","E_ENG_6_1_S1_3":"G06-04-01-L054","E_ENG_6_1_P1_1":"G06-04-01-L013","E_ENG_6_1_S2_2":"G06-04-01-L056","E_ENG_6_1_S2_3":"G06-04-01-L057","E_ENG_6_1_S3_1":"G06-04-01-L058","E_ENG_6_1_S3_2":"G06-04-01-L059","E_ENG_6_1_S3_3":"G06-04-01-L060","E_ENG_6_1_S4_1":"G06-04-01-L061","E_ENG_6_1_S2_1":"G06-04-01-L055","E_EX_SCHOOL_MAP_DETAIL":"G06-04-01-L139","E_EX_SCHOOL_START_FINISH_SWAP":"G06-04-01-L140","E_EX_ACTIVITY_REASON_MISMATCH":"G06-04-01-L141","E_EX_RULE_POLARITY":"G06-04-01-L142","E_EX_ROLE_DUTY_LINK":"G06-04-01-L143","E_EX_CLASSROOM_OBJECT_LOCATION":"G06-04-01-L144","E_EX_GROUP_LAYOUT_SEQUENCE":"G06-04-01-L145","E_EX_GROUP_PREFERENCE_REASON":"G06-04-01-L145","E_EX_PERMISSION_REQUEST_FORM":"G06-04-01-L146","E_EX_PERMISSION_REQUEST_RESPONSE":"G06-04-01-L146","E_EX_LISTENING_TURN_TAKING":"G06-04-01-L147","E_EX_PROHIBITION_POLARITY":"G06-04-01-L148","E_EX_ROUTE_EVIDENCE":"G06-04-01-L149","E_EX_ROLE_STATION_BALANCE":"G06-04-01-L150","E_EX_HABIT_VS_NOW":"G06-04-01-L157","E_EX_FREQUENCY_COUNT":"G06-04-01-L158","E_EX_OWNER_PRONOUN":"G06-04-01-L159","E_EX_ADVERB_ORDER":"G06-04-01-L160","E_EX_TAG_TIME_HELPER":"G06-04-01-L161","E_EX_PLACE_VALUE_COUNT":"G06-04-01-L162","E_EX_INSTRUCTION_ACTION":"G06-04-01-L163","E_INT_18":"G06-04-01-L166","E_INT_23":"G06-04-01-L171","E_INT_25":"G06-04-01-L173","E_INT_26":"G06-04-01-L174","E_INT_27":"G06-04-01-L175","E_INT_17":"G06-04-01-L165"};
  const FLAT = DAY.flatMap((d) => d.tasks.map((t) => ({ ...t, level: d.level, phase: d.phase, place: d.place, code: d.code })));

  const task = (s) => FLAT[s.ti];
  const variant = (s) => task(s).v[s.round];
  const taskId = (s) => `${task(s).level}-${task(s).id}-${s.round}`;
  const event = (s, type, payload) => s.events.push({ type, payload: { levelId: task(s).level, ...payload } });
  function startTask(s) { Object.assign(s, { step: 'play', seq: [], held: null, n: 0, hour: 7, min: 0, dirty: false, hint: 0, msg: null }); }
  function startLevel(s) { if (s.round === 0 && (s.ti === 0 || FLAT[s.ti - 1].level !== task(s).level)) event(s, 'level_started', { phase: task(s).phase }); }
  function attempt(s, ok, response) {
    event(s, 'attempt', { taskId: taskId(s), stepId: `${taskId(s)}-${s.seq.length}`, correct: ok, errorCode: ok ? null : task(s).code, hintLevel: s.hint, response: String(response) });
    if (!ok) { s.dirty = true; s.msg = 'why'; s.seq = []; }
  }
  function advance(s) {
    if (s.dirty && s.round === 0) { s.round = 1; startTask(s); return; }
    s.records.push({ level: task(s).level, clean: s.round === 0 && !s.dirty && !s.hint });
    const next = FLAT[s.ti + 1];
    if (!next || next.level !== task(s).level) {
      const mine = s.records.filter((r) => r.level === task(s).level);
      event(s, 'level_completed', { phase: task(s).phase, tasksTotal: mine.length, tasksCorrect: mine.length, tasksIndependentCorrect: mine.filter((r) => r.clean).length });
    }
    if (!next) { s.done = true; return; }
    s.ti += 1; s.round = 0; startTask(s); startLevel(s);
  }

  function init() { return { v: 'day1', step: 'intro', look: 0, ti: 0, round: 0, held: null, n: 0, seq: [], hour: 7, min: 0, dirty: false, hint: 0, msg: null, done: false, records: [], events: [], greeted: false }; }
  function ids(s) {
    if (s.done) return [];
    if (s.step === 'intro') return [...Array.from({ length: LOOKS }, (_, i) => `look-${i}`), 'start'];
    if (s.step === 'right') return ['next'];
    const q = variant(s);
    const open = q.type === 'words' ? q.spots.filter((w) => !s.seq.includes(w)) : q.type === 'pairs' ? q.spots.filter((w) => (q.map[w] ? !s.seq.includes(w) : Boolean(s.held))) : q.type === 'multi' ? [...q.spots, 'ok'] : q.spots;
    return [...open.map((id) => `t-${id}`), ...(s.seq.length && (q.type === 'words' || q.type === 'order') ? ['undo'] : []), ...(s.hint ? [] : ['hint'])];
  }
  // 'listen' only repeats the line on screen.
  const actions = (s) => [...ids(s).map((id) => ({ id })), ...(s.done ? [] : [{ id: 'listen', idle: true }])];
  function apply(s, a) {
    s.events = [];
    const id = a.id;
    if (id === 'listen') return;
    if (id.startsWith('look-')) { s.look = Number(id.slice(5)); return; }
    if (id === 'start') { startLevel(s); startTask(s); return; }
    if (id === 'next') { advance(s); return; }
    if (id === 'hint') { s.hint = 1; s.msg = 'why'; event(s, 'hint_used', { taskId: taskId(s), hintLevel: 1 }); return; }
    if (id === 'undo') { s.seq.pop(); return; }
    const q = variant(s), x = id.slice(2);
    s.msg = null;
    if (q.type === 'clock') {
      if (x === 'hour') s.hour = (s.hour % 12) + 1;
      else if (x === 'min') s.min = (s.min + 15) % 60;
      else {
        const set = `${s.hour}:${String(s.min).padStart(2, '0')}`, ok = set === q.time;
        attempt(s, ok, set);
        if (ok) s.step = 'right';
      }
      return;
    }
    if (q.type === 'count') {
      const add = { p100: 100, p10: 10, p1: 1 }[x];
      if (add) s.n = Math.min(999, s.n + add);
      else if (x === 'clear') s.n = 0;
      else { const ok = s.n === q.target; attempt(s, ok, s.n); if (ok) s.step = 'right'; else s.n = 0; }
      return;
    }
    if (q.type === 'multi') {
      if (x !== 'ok') { if (s.seq.includes(x)) s.seq = s.seq.filter((v) => v !== x); else s.seq.push(x); return; }
      const ok = s.seq.length === q.good.length && q.good.every((v) => s.seq.includes(v));
      attempt(s, ok, [...s.seq].sort().join(' '));
      if (ok) s.step = 'right';
      return;
    }
    if (q.type === 'pairs') {
      // Things are picked up freely; only putting one somewhere is an answer. Placed ones stay placed.
      if (q.map[x]) { s.held = x; return; }
      if (!s.held) return;
      const thing = s.held, ok = q.map[thing] === x;
      s.held = null;
      const kept = [...s.seq];
      attempt(s, ok, `${thing}>${x}`);
      if (!ok) { s.seq = kept; return; }
      s.seq.push(thing);
      if (s.seq.length === q.good.length) s.step = 'right';
      return;
    }
    if (x !== q.good[s.seq.length]) { attempt(s, false, [...s.seq, x].join(' ')); return; }
    s.seq.push(x);
    if (s.seq.length === q.good.length) { attempt(s, true, s.seq.join(' ')); s.step = 'right'; }
  }
  function goodList(s) {
    if (s.done) return [];
    if (s.step === 'intro') return ['start'];
    if (s.step === 'right') return ['next'];
    const q = variant(s);
    if (q.type === 'clock') {
      const [h, m] = q.time.split(':').map(Number);
      return [s.hour !== h ? 't-hour' : s.min !== m ? 't-min' : 't-ok'];
    }
    if (q.type === 'count') {
      if (s.n > q.target) return ['t-clear'];
      const left = q.target - s.n;
      return [left >= 100 ? 't-p100' : left >= 10 ? 't-p10' : left ? 't-p1' : 't-ok'];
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
    while (!s.done && out.length < 600) { const id = goodList(s)[0]; out.push(id); apply(s, { id }); }
    return out;
  }
  function tags(s, a) {
    if (!a.id.startsWith('t-')) return [];
    if (!['ok'].includes(a.id.slice(2)) && ['multi', 'count'].includes(variant(s).type)) return [];
    const probe = JSON.parse(JSON.stringify(s));
    apply(probe, a);
    const at = probe.events.find((e) => e.type === 'attempt');
    return at ? [`${task(s).id}:${at.payload.correct ? 'follow' : 'violate'}`] : [];
  }

  window.GAME_RULES = {
    LEVELS, ERROR_TO_LEVEL, DAY, TASKS: FLAT, LOOKS,
    init, actions, apply, solve, tags, task, variant, taskId,
    goodActions: (s) => new Set(goodList(s)),
    status: (s) => (s.done ? 'won' : 'playing'),
    progress: (s) => (s.done ? 1 : s.ti / FLAT.length),
    phase: (s) => (s ? task(s).level : DAY[0].level),
  };
})();
