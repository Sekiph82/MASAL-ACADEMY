/* My Daily Adventure — pure rules of the new game world (GAME_RULES + GAKernel → __GA__).
 * The morning of the day: five levels in order. The older levels follow in bundle.js (loaded later).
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

  const DAY = [
    { level: L(149), phase: 'guided', place: 'street', code: 'E_EX_ROUTE_EVIDENCE', tasks: [
      { id: 'walk', v: [
        order('Ece’nin söylediği sırayla yürü.', 'ece', 'First go to the bakery. Then go to the bus stop.', ['bakery', 'busstop', 'park', 'shop'], ['bakery', 'busstop'], 'Sıra: “First … then …”. Ece’ye dokunup yeniden oku.'),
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
        talk('Yeni öğrenci Sam’e cevap ver.', 'sam', 'Hi, I’m new here. Can you help me?', ['Sure. Come with me.', 'Sorry, I’m a book.', 'It’s half past ten.'], 'Sure. Come with me.', 'Sam yardım istiyor: kabul edip onu çağır.'),
        talk('Sam’e cevap ver.', 'sam', 'I’m nervous. It’s my first day.', ['Don’t worry. I can help.', 'The gym is a sandwich.', 'Yes, it’s Monday lunch.'], 'Don’t worry. I can help.', 'Sam heyecanlı: onu rahatlat.'),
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
  ];
  // Levels that still live in the older world (bundle.js), in play order after the morning.
  const OLDER = '001 002 003 004 005 006 007 008 009 010 011 013 014 015 016 017 018 019 020 021 022 023 024 025 026 027 028 029 030 031 032 033 034 035 036 037 038 039 040 041 042 043 044 045 046 047 048 049 050 051 052 053 054 055 056 057 058 059 060 061 141 142 143 145 146 147 148 150 157 158 159 160 161 162 163 165 166 171 173 174 175'.split(' ');
  const LEVELS = [...DAY.map((d) => ({ id: d.level, phase: d.phase })), ...OLDER.map((n) => ({ id: L(n) }))];
  const ERROR_TO_LEVEL = {"E_SCHOOL_EVENT_CONTEXT":"G06-04-01-L001","E_SCHOOL_EVENT_EVIDENCE":"G06-04-01-L001","E_CLASSROOM_PREDICTION_CLUE":"G06-04-01-L002","E_CLASSROOM_PREDICTION":"G06-04-01-L002","E_VISITOR_GUIDE_CLUE":"G06-04-01-L003","E_ENG_6_1_L1_3":"G06-04-01-L003","E_ENG_6_1_L2_1":"G06-04-01-L004","E_ENG_6_1_L2_2":"G06-04-01-L005","E_ENG_6_1_L2_3":"G06-04-01-L006","E_ENG_6_1_L3_1":"G06-04-01-L007","E_ENG_6_1_L3_2":"G06-04-01-L008","E_ENG_6_1_L3_3":"G06-04-01-L009","E_ENG_6_1_L4_1":"G06-04-01-L010","E_ENG_6_1_L4_2":"G06-04-01-L011","E_ENG_6_1_L4_3":"G06-04-01-L012","E_ENG_6_1_P1_2":"G06-04-01-L014","E_ENG_6_1_P1_3":"G06-04-01-L015","E_ENG_6_1_R1_1":"G06-04-01-L016","E_ENG_6_1_R1_2":"G06-04-01-L017","E_ENG_6_1_R1_3":"G06-04-01-L018","E_ENG_6_1_R2_1":"G06-04-01-L019","E_ENG_6_1_R2_2":"G06-04-01-L020","E_ENG_6_1_R2_3":"G06-04-01-L021","E_ENG_6_1_R3_1":"G06-04-01-L022","E_ENG_6_1_R3_2":"G06-04-01-L023","E_ENG_6_1_R3_3":"G06-04-01-L024","E_ENG_6_1_R4_1":"G06-04-01-L025","E_ENG_6_1_R4_2":"G06-04-01-L026","E_ENG_6_1_R4_3":"G06-04-01-L027","E_ENG_6_1_V1_1":"G06-04-01-L028","E_ENG_6_1_V1_2":"G06-04-01-L029","E_ENG_6_1_V1_3":"G06-04-01-L030","E_ENG_6_1_G1_1":"G06-04-01-L031","E_ENG_6_1_G1_2":"G06-04-01-L032","E_ENG_6_1_G1_3":"G06-04-01-L033","E_ENG_6_1_W1_1":"G06-04-01-L034","E_ENG_6_1_W1_2":"G06-04-01-L035","E_ENG_6_1_W1_3":"G06-04-01-L036","E_ENG_6_1_W2_1":"G06-04-01-L037","E_ENG_6_1_W2_2":"G06-04-01-L038","E_ENG_6_1_W2_3":"G06-04-01-L039","E_ENG_6_1_W3_1":"G06-04-01-L040","E_ENG_6_1_W3_2":"G06-04-01-L041","E_ENG_6_1_W3_3":"G06-04-01-L042","E_ENG_6_1_W4_1":"G06-04-01-L043","E_ENG_6_1_W4_2":"G06-04-01-L044","E_ENG_6_1_W4_3":"G06-04-01-L045","E_ENG_6_1_W5_1":"G06-04-01-L046","E_ENG_6_1_W5_2":"G06-04-01-L047","E_ENG_6_1_W5_3":"G06-04-01-L048","E_ENG_6_1_W6_1":"G06-04-01-L049","E_ENG_6_1_W6_2":"G06-04-01-L050","E_ENG_6_1_W6_3":"G06-04-01-L051","E_ENG_6_1_S1_1":"G06-04-01-L052","E_ENG_6_1_S1_2":"G06-04-01-L053","E_ENG_6_1_S1_3":"G06-04-01-L054","E_ENG_6_1_P1_1":"G06-04-01-L013","E_ENG_6_1_S2_2":"G06-04-01-L056","E_ENG_6_1_S2_3":"G06-04-01-L057","E_ENG_6_1_S3_1":"G06-04-01-L058","E_ENG_6_1_S3_2":"G06-04-01-L059","E_ENG_6_1_S3_3":"G06-04-01-L060","E_ENG_6_1_S4_1":"G06-04-01-L061","E_ENG_6_1_S2_1":"G06-04-01-L055","E_EX_SCHOOL_MAP_DETAIL":"G06-04-01-L139","E_EX_SCHOOL_START_FINISH_SWAP":"G06-04-01-L140","E_EX_ACTIVITY_REASON_MISMATCH":"G06-04-01-L141","E_EX_RULE_POLARITY":"G06-04-01-L142","E_EX_ROLE_DUTY_LINK":"G06-04-01-L143","E_EX_CLASSROOM_OBJECT_LOCATION":"G06-04-01-L144","E_EX_GROUP_LAYOUT_SEQUENCE":"G06-04-01-L145","E_EX_GROUP_PREFERENCE_REASON":"G06-04-01-L145","E_EX_PERMISSION_REQUEST_FORM":"G06-04-01-L146","E_EX_PERMISSION_REQUEST_RESPONSE":"G06-04-01-L146","E_EX_LISTENING_TURN_TAKING":"G06-04-01-L147","E_EX_PROHIBITION_POLARITY":"G06-04-01-L148","E_EX_ROUTE_EVIDENCE":"G06-04-01-L149","E_EX_ROLE_STATION_BALANCE":"G06-04-01-L150","E_EX_HABIT_VS_NOW":"G06-04-01-L157","E_EX_FREQUENCY_COUNT":"G06-04-01-L158","E_EX_OWNER_PRONOUN":"G06-04-01-L159","E_EX_ADVERB_ORDER":"G06-04-01-L160","E_EX_TAG_TIME_HELPER":"G06-04-01-L161","E_EX_PLACE_VALUE_COUNT":"G06-04-01-L162","E_EX_INSTRUCTION_ACTION":"G06-04-01-L163","E_INT_18":"G06-04-01-L166","E_INT_23":"G06-04-01-L171","E_INT_25":"G06-04-01-L173","E_INT_26":"G06-04-01-L174","E_INT_27":"G06-04-01-L175","E_INT_17":"G06-04-01-L165"};
  const FLAT = DAY.flatMap((d) => d.tasks.map((t) => ({ ...t, level: d.level, phase: d.phase, place: d.place, code: d.code })));

  const task = (s) => FLAT[s.ti];
  const variant = (s) => task(s).v[s.round];
  const taskId = (s) => `${task(s).level}-${task(s).id}-${s.round}`;
  const event = (s, type, payload) => s.events.push({ type, payload: { levelId: task(s).level, ...payload } });
  function startTask(s) { Object.assign(s, { step: 'play', seq: [], hour: 7, min: 0, dirty: false, hint: 0, msg: null }); }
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

  function init() { return { v: 'day1', step: 'intro', look: 0, ti: 0, round: 0, seq: [], hour: 7, min: 0, dirty: false, hint: 0, msg: null, done: false, records: [], events: [], greeted: false }; }
  function ids(s) {
    if (s.done) return [];
    if (s.step === 'intro') return [...Array.from({ length: LOOKS }, (_, i) => `look-${i}`), 'start'];
    if (s.step === 'right') return ['next'];
    const q = variant(s);
    const open = q.type === 'words' ? q.spots.filter((w) => !s.seq.includes(w)) : q.spots;
    return [...open.map((id) => `t-${id}`), ...(s.seq.length && q.type !== 'say' ? ['undo'] : []), ...(s.hint ? [] : ['hint'])];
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
    return [`t-${q.good[s.seq.length]}`];
  }
  function solve(state) {
    const s = JSON.parse(JSON.stringify(state)), out = [];
    while (!s.done && out.length < 600) { const id = goodList(s)[0]; out.push(id); apply(s, { id }); }
    return out;
  }
  function tags(s, a) {
    if (!a.id.startsWith('t-')) return [];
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
