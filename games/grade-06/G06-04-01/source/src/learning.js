// First MEB-mapped prototype: connect familiar school knowledge to visual clues.
// This is the preparation/model stage; it does not claim independent mastery.
export function installLearning(ctx, academy) {
  const deskLamp = ctx.interactables.find((item) => item.id === 'deskLamp');
  if (!deskLamp || typeof deskLamp.onUse !== 'function' || !academy?.api) return false;

  const panel = document.createElement('section');
  const announcementAudio = new Audio('assets/audio/school-assembly-announcement.wav');
  const transferAudio = new Audio('assets/audio/republic-day-assembly-announcement.wav');
  const meaningAudio = new Audio('assets/audio/republic-day-meaning-announcement.wav');
  announcementAudio.preload = 'auto';
  transferAudio.preload = 'auto';
  meaningAudio.preload = 'auto';
  ctx.lessonAnnouncementAudio = announcementAudio;
  ctx.lessonTransferAudio = transferAudio;
  ctx.lessonMeaningAudio = meaningAudio;
  announcementAudio.addEventListener('ended', () => {
    const stage = academy.api.state().stage;
    if (stage === 'listening-topic-playing') academy.api.step('school-announcement-heard');
    else if (stage === 'listening-details-playing') academy.api.step('details-announcement-heard');
  });
  transferAudio.addEventListener('ended', () => {
    if (academy.api.state().stage === 'listening-transfer-playing') academy.api.step('republic-day-announcement-heard');
  });
  meaningAudio.addEventListener('ended', () => {
    if (academy.api.state().stage === 'listening-meaning-playing') academy.api.step('republic-day-meaning-announcement-heard');
  });
  panel.className = 'lesson-panel lesson-panel-school';
  panel.setAttribute('aria-label', 'İngilizce öğrenme');
  panel.dataset.gaLearning = '';
  panel.hidden = true;
  const badge = document.createElement('div');
  badge.className = 'lesson-badge';
  badge.textContent = 'İngilizce · School Life';
  const model = document.createElement('div');
  model.className = 'lesson-model';
  model.setAttribute('aria-label', 'Çalışılmış görsel ipucu örneği');
  const prompt = document.createElement('p');
  prompt.setAttribute('aria-live', 'polite');
  prompt.dataset.gaPrompt = '';
  ctx.lessonPlayAnnouncement = () => {
    if (ctx.game.audio.isMuted) return;
    announcementAudio.currentTime = 0;
    const playback = announcementAudio.play();
    playback?.catch?.(() => { prompt.textContent = 'Ses oynatılamadı. Yeniden dinleme düğmesine dokun.'; });
  };
  ctx.lessonPlayTransferAnnouncement = () => {
    if (ctx.game.audio.isMuted) return;
    transferAudio.currentTime = 0;
    const playback = transferAudio.play();
    playback?.catch?.(() => { prompt.textContent = 'Ses oynatılamadı. Yeniden dinleme düğmesine dokun.'; });
  };
  ctx.lessonPlayMeaningAnnouncement = () => {
    if (ctx.game.audio.isMuted) return;
    meaningAudio.currentTime = 0;
    const playback = meaningAudio.play();
    playback?.catch?.(() => { prompt.textContent = 'Ses oynatılamadı. Yeniden dinleme düğmesine dokun.'; });
  };
  const choices = document.createElement('div');
  choices.className = 'lesson-actions lesson-choice-grid';
  panel.append(badge, model, prompt, choices);
  document.body.append(panel);

  ctx.onFrame(() => {
    const state = ctx.game.state, ui = ctx.game.ui;
    if (ui.pauseOpen && !announcementAudio.paused) announcementAudio.pause();
    if (ui.pauseOpen && !transferAudio.paused) transferAudio.pause();
    if (ui.pauseOpen && !meaningAudio.paused) meaningAudio.pause();
    panel.hidden = !state.started || state.photo || ui.introOpen || ui.pauseOpen || ui.completeOpen;
    const runHistory = document.querySelector('[data-ga-run-history]');
    if (runHistory) runHistory.hidden = !ui.completeOpen;
  });

  function addAction(label, id) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'lesson-choice';
    // Native emoji vary by OS and do not match the Cozy Room art direction.
    // Keep option labels typographic; the authored 3D scene carries the clue art.
    button.textContent = label.replace(/[\p{Extended_Pictographic}\p{Regional_Indicator}\uFE0F\u200D]/gu, '').replace(/\s+/g, ' ').trim();
    button.dataset.gaAction = id;
    button.addEventListener('click', () => {
      if (id === 'use-desk-lamp') deskLamp.onUse?.(ctx);
      else if (id === 'play-school-announcement' || id === 'play-details-announcement' || id === 'play-republic-day-announcement' || id === 'play-republic-day-meaning-announcement') {
        if (ctx.game.audio.isMuted) {
          prompt.textContent = 'Duyuruyu dinlemek için oyunun sesini aç; bu seviye dinleme becerisini çalıştırıyor.';
          return;
        }
        academy.api.step(id);
      } else academy.api.step(id);
    });
    choices.append(button);
  }

  function showModel(html) {
    model.innerHTML = html;
    // Avoid platform emoji in the lesson card; scene props are the visual evidence.
    model.querySelector('.lesson-model-icon')?.remove();
  }

  function render(state, { actions: legalActions }) {
    const gameState = ctx.game.state, ui = ctx.game.ui;
    panel.hidden = !gameState.started || gameState.photo || ui.introOpen || ui.pauseOpen || ui.completeOpen;
    const inClassroom = state.stage.startsWith('classroom-');
    const inVisitorHall = state.stage.startsWith('visitor-');
    const inListening = state.stage.startsWith('listening-');
    ctx.setLessonLocation?.(inVisitorHall ? 'visitor' : inClassroom || inListening ? 'classroom' : 'home');
    ctx.setMeaningClueBoard?.(state.stage.startsWith('listening-meaning-'));
    ctx.lessonAnswerOpen = ['match-event', 'match-evidence', 'classroom-clues', 'classroom-predict', 'visitor-clues', 'visitor-predict', 'listening-topic-answer', 'listening-details-time', 'listening-details-place', 'listening-transfer-time', 'listening-transfer-place', 'listening-transfer-item', 'listening-meaning-prediction', 'listening-meaning-classify-flag', 'listening-meaning-classify-anthem', 'listening-meaning-compare'].includes(state.stage);
    if (ctx.lessonAnswerOpen && document.pointerLockElement) document.exitPointerLock();
    choices.replaceChildren();

    const useControl = document.querySelector('[data-touch-action="use"]');
    if (state.stage === 'find-lamp') {
      if (useControl) useControl.dataset.gaAction = 'use-desk-lamp';
      showModel('<span class="lesson-model-icon">💡</span><span>Turn on the desk lamp to reveal the school clues. Tabletteki Use düğmesini kullanabilirsin.</span>');
      prompt.textContent = 'Önce okul hakkında bildiklerini zihninde hatırla. Birazdan resim ipuçlarını bu bilgilerle eşleştireceksin; konuşmana veya bir şey kaydetmene gerek yok.';
      addAction('Turn on the desk lamp', 'use-desk-lamp');
      return;
    }
    if (useControl) delete useControl.dataset.gaAction;

    if (state.stage === 'match-event') {
      showModel('<span class="lesson-model-icon">📚 + 🤫</span><span><b>Örnek:</b> Kitaplar ve sessiz raflar, <i>library visit</i> (kütüphane ziyareti) fikrini hatırlatır.</span>');
      prompt.textContent = state.hintShown
        ? 'İpucu: bayrak ve birlikte toplanan öğrenciler bir school assembly (okul toplantısı/töreni) bağlamını hatırlatabilir.'
        : state.mistakes
        ? 'Bu eşleşme olmadı. Kitaplar kütüphaneyi, tepsi ve çatal öğün molasını anlatır. Bayrak ve bir araya gelmiş öğrenciler hangi okul bağlamını hatırlatıyor?'
        : 'Şimdi yeni ipuçları: bayrak ve birlikte bekleyen öğrenciler. Bu ipuçları hangi okul bağlamını hatırlatıyor?';
      for (const action of legalActions) {
        if (action.id === 'choose-assembly') addAction('🏫 School assembly', action.id);
        if (action.id === 'choose-library') addAction('📚 Library visit', action.id);
        if (action.id === 'choose-lunch') addAction('🍽️ Lunch break', action.id);
        if (action.id === 'show-clue-hint') addAction('İpucu göster', action.id);
      }
      return;
    }
    if (state.stage === 'match-evidence') {
      showModel('<span class="lesson-model-icon">🏳️ + 👥</span><span>Görsel ipuçları aynı bağlama ait olmalı. Bayrak ve bir araya gelmiş öğrenciler birlikte bir okul etkinliğini gösteriyor.</span>');
      prompt.textContent = state.hintShown
        ? 'İpucu: bayrak + birlikte duran öğrenciler, seçtiğin school assembly bağlamını destekliyor.'
        : state.mistakes
        ? 'Dikkat: kitaplar kütüphane, tepsi ve çatal öğün molası ipuçlarıdır. Hangi iki ipucu birlikte okul toplantısını anlatıyor?'
        : 'School assembly bağlamını seçtin. Bu seçimini destekleyen ipucu çiftini işaretle.';
      for (const action of legalActions) {
        if (action.id === 'choose-flag-evidence') addAction('🏳️ Bayrak + birlikte duran öğrenciler', action.id);
        if (action.id === 'choose-book-evidence') addAction('📚 Kitaplar + sessiz raflar', action.id);
        if (action.id === 'choose-tray-evidence') addAction('🍽️ Tepsi + çatal', action.id);
        if (action.id === 'show-clue-hint') addAction('Örnek bağlantıyı tekrar gör', action.id);
      }
      return;
    }

    if (state.stage === 'complete') {
      showModel('<span class="lesson-model-icon">✨</span><span>İki görsel ipucunu okul yaşamı hakkında bildiklerinle bağladın.</span>');
      prompt.textContent = 'Şimdi sınıfta yeni bir tahmin görevi açılıyor. Önceki örnekte olduğu gibi konuşman veya mikrofon kullanman gerekmiyor.';
      addAction('Open the classroom prediction', 'start-classroom-prediction');
      return;
    }

    if (state.stage === 'classroom-clues') {
      showModel('<span class="lesson-model-icon">🪑 ↔️ 🪑 + 🃏</span><span><b>Sınıf ipuçları:</b> Karşılıklı iki sıra ve etkinlik soru kartları, birlikte yapılacak bir çalışmayı düşündürür. Bayrak ve raflar başka bağlamlara aittir.</span>');
      prompt.textContent = state.hintShown
        ? 'İpucu: Birbirine bakan iki sıra ile soru kartları aynı sınıf etkinliğini destekliyor. Bu iki ipucunu seç.'
        : state.classroomMistakes
          ? 'Bu ipucu çifti uyuşmadı. Bayrak kutlama hazırlığını, kitap rafı ise sessiz okumayı düşündürür. Birbirine bakan sıraları ve soru kartlarını bul.'
          : 'Sınıf panosunu incele. Bir etkinlik tahmini yapmak için birbiriyle ilişkili iki ipucunu seç.';
      for (const action of legalActions) {
        if (action.id === 'select-paired-desks') addAction('🪑 İki sıra karşılıklı', action.id);
        if (action.id === 'select-question-cards') addAction('🃏 Etkinlik soru kartları', action.id);
        if (action.id === 'select-national-day-flag') addAction('🏳️ Kutlama bayrağı', action.id);
        if (action.id === 'select-library-books') addAction('📚 Sessiz okuma rafı', action.id);
        if (action.id === 'show-classroom-clue-hint') addAction('İpuçlarını göster', action.id);
      }
      return;
    }

    if (state.stage === 'classroom-predict') {
      showModel('<span class="lesson-model-icon">🪑 ↔️ 🪑 + 🃏❓</span><span>İki sıra karşılıklı; soru kartları masada. Bu düzen, öğrencilerin birbirine soru soracağı bir çalışmayı düşündürüyor.</span>');
      prompt.textContent = state.hintShown
        ? 'Tahminini tamamla: karşılıklı sıralar ve soru kartları hangi etkinlikle en iyi eşleşiyor?'
        : state.classroomMistakes
          ? 'Tahmin bu ipuçlarıyla eşleşmedi. Raflar görünmüyor ve öğrenciler bayrak töreninde toplanmıyor; soru kartları karşılıklı çalışmayı destekliyor.'
          : 'İki seçtiğin ipucuna göre sıradaki sınıf etkinliği ne olabilir? En iyi tahmini seç.';
      for (const action of legalActions) {
        if (action.id === 'predict-pair-survey') addAction('🧑‍🤝‍🧑 Ask and answer in pairs', action.id);
        if (action.id === 'predict-quiet-reading') addAction('📚 Read quietly alone', action.id);
        if (action.id === 'predict-assembly') addAction('🏫 Prepare a school assembly', action.id);
        if (action.id === 'show-classroom-clue-hint') addAction('İpuçlarını tekrar göster', action.id);
      }
      return;
    }

    if (state.stage === 'classroom-complete') {
      showModel('<span class="lesson-model-icon">🎉</span><span>İki karşılıklı sıra ve soru kartları, “ask and answer in pairs” tahminini destekledi.</span>');
      prompt.textContent = 'Tahminin görsel ipuçlarıyla eşleşti. Okul girişinde şimdi yeni bir görevi tek başına dene.';
      addAction('Start the visitor guide challenge', 'start-visitor-prediction');
      return;
    }

    if (state.stage === 'visitor-clues') {
      showModel('<span class="lesson-model-icon">🔔 + 🗺️ + 🪪</span><span>Yeni okul girişi: zil sesi, ziyaretçi kartı ve yerleşke haritası. Önce dinle, sonra kanıtları kendin seç.</span>');
      prompt.textContent = state.visitorBellHeard
        ? state.visitorMistakes
          ? 'Bayrak tören ipucu, yemek tepsisi öğün molası ipucudur. Ziyaretçi kartı ve okul haritasını birlikte bul.'
          : 'Zil sesini duydun. Ziyaretçiye okulda yardım edileceğini gösteren iki kanıtı seç.'
        : 'Sahne çevresindeki ses ve görüntü ipuçlarını incele. Zil sesini dinlemek için düğmeye dokun.';
      for (const action of legalActions) {
        if (action.id === 'hear-school-bell') addAction('🔔 Hear the school bell', action.id);
        if (action.id === 'select-visitor-badge') addAction('🪪 Visitor badge', action.id);
        if (action.id === 'select-campus-map') addAction('🗺️ School map', action.id);
        if (action.id === 'select-visitor-flag') addAction('🏳️ Celebration flag', action.id);
        if (action.id === 'select-visitor-lunch') addAction('🍽️ Lunch tray', action.id);
      }
      return;
    }

    if (state.stage === 'visitor-predict') {
      showModel('<span class="lesson-model-icon">🔔 + 🪪 + 🗺️</span><span>School bell, visitor badge and a map point to a visitor arriving during the school day.</span>');
      prompt.textContent = state.visitorMistakes
        ? 'Kanıtları yeniden karşılaştır: ziyaretçi kartı ve harita, okulda yön bulmaya yardım edilmesini gösteriyor.'
        : 'İpuçlarını kullanarak içerik başlamadan önce yeni öğrencinin sıradaki okul deneyimini tahmin et.';
      for (const action of legalActions) {
        if (action.id === 'predict-school-tour') addAction('🗺️ A student shows the visitor around school', action.id);
        if (action.id === 'predict-visitor-assembly') addAction('🏫 The visitor joins an assembly', action.id);
        if (action.id === 'predict-visitor-lunch') addAction('🍽️ The visitor joins the lunch line', action.id);
      }
      return;
    }

    if (state.stage === 'visitor-complete') {
      showModel('<span class="lesson-model-icon">✅ 🔔 🪪 🗺️</span><span>İlk üç adım tamamlandı. Şimdi okul anonsunu baştan sona dinleyip ana konusunu bulacaksın; konuşma veya kayıt yok.</span>');
      prompt.textContent = 'Bir okul gününde zil çalar; ardından duyurunun bütününü dinleyerek ne hakkında olduğunu bul.';
      addAction('Start the school announcement level', 'start-listening-main-topic');
      return;
    }

    if (state.stage === 'listening-topic-ready') {
      showModel('<span class="lesson-model-icon">🔊 🏫</span><span><b>Dinleme yolu:</b> Önce duyurunun tamamını dinle. Ana konu, metnin en çok ne hakkında olduğudur; tek bir saati veya yeri seçmek değildir.</span>');
      prompt.textContent = 'Okul anonsunu baştan sona dinle. Dinlerken hangi okul etkinliğinden söz edildiğini düşün.';
      addAction('▶ Listen to the whole announcement', 'play-school-announcement');
      return;
    }

    if (state.stage === 'listening-topic-playing') {
      showModel('<span class="lesson-model-icon">🔊 🎧</span><span>Duyurunun tamamını dinle. Bütün mesajın ana fikrini aklında tut; ayrıntı soruları sonraki adımda gelecek.</span>');
      prompt.textContent = 'Duyuru bitince ana konu seçenekleri açılır.';
      addAction('↻ Replay announcement', 'play-school-announcement');
      return;
    }

    if (state.stage === 'listening-topic-answer') {
      showModel('<span class="lesson-model-icon">🧠 → 🏫</span><span>Ana konu, duyurunun bütününde tekrar eden asıl olaydır. Saat ve yer bilgileri tek başına ana konu değildir.</span>');
      prompt.textContent = state.listeningMistakes ? 'Seçimin duyurunun bütününü anlatmıyor. Ayrıntı olan saat ve yeri bir kenara bırak; duyurunun asıl etkinliğini bul.' : 'Duyurunun tamamı en çok hangi okul konusu hakkında?';
      addAction('🏫 A school assembly', 'pick-topic-assembly');
      addAction('📚 A library visit', 'pick-topic-library');
      addAction('🍽️ A lunch break', 'pick-topic-lunch');
      return;
    }

    if (state.stage === 'listening-topic-complete') {
      showModel('<span class="lesson-model-icon">✅ 🏫</span><span>Ana konu okul toplantısı/töreni. “Main topic” duyurunun genel olarak ne hakkında olduğuna cevap verir.</span>');
      prompt.textContent = 'Şimdi aynı duyuruyu yeniden dinleyip iki önemli ayrıntıyı bul: saat ve yer.';
      addAction('Continue to the detail clues', 'start-guided-listening-details');
      return;
    }

    if (state.stage === 'listening-details-ready') {
      showModel('<span class="lesson-model-icon">🔁 🕘 📍</span><span><b>Rehberli tekrar:</b> Duyuruyu bir kez daha dikkatle dinle. Sonra önce saati, ardından yeri seç.</span>');
      prompt.textContent = 'Ayrıntı bulmak için duyurunun tamamını tekrar dinle.';
      addAction('▶ Replay the announcement for details', 'play-details-announcement');
      return;
    }

    if (state.stage === 'listening-details-playing') {
      showModel('<span class="lesson-model-icon">🎧 🕘 📍</span><span>Bu kez özellikle “ne zaman?” ve “nerede?” bilgilerini dinle.</span>');
      prompt.textContent = 'Duyuru bitince önce saat, sonra yer seçimi açılacak.';
      addAction('↻ Replay announcement', 'play-details-announcement');
      return;
    }

    if (state.stage === 'listening-details-time') {
      showModel('<span class="lesson-model-icon">🕘</span><span>Duyurudaki sayısal zaman bilgisini bul. Ana konu sorusundan farklı olarak bu, tek bir ayrıntıdır.</span>');
      prompt.textContent = state.listeningMistakes ? 'Bu saat duyuruda geçmiyor. Zil sonrası verilen zamanı yeniden hatırla.' : 'Okul toplantısı saat kaçta başlayacak?';
      addAction('9 o’clock', 'pick-time-nine');
      addAction('8 o’clock', 'pick-time-eight');
      addAction('10 o’clock', 'pick-time-ten');
      return;
    }

    if (state.stage === 'listening-details-place') {
      showModel('<span class="lesson-model-icon">📍</span><span>Şimdi duyuruda adı geçen yeri bul. Saat ve yer, ana konuyu destekleyen iki ayrı ayrıntıdır.</span>');
      prompt.textContent = state.listeningMistakes ? 'Bu yer duyuruda söylenmedi. Ana salon ile sınıf ve kütüphaneyi ayırt ederek tekrar seç.' : 'Okul toplantısı nerede yapılacak?';
      addAction('🏛️ Main hall', 'pick-place-main-hall');
      addAction('🪑 Classroom', 'pick-place-classroom');
      addAction('📚 Library', 'pick-place-library');
      return;
    }

    if (state.stage === 'listening-details-complete') {
      showModel('<span class="lesson-model-icon">✅ 🏫 🕘 📍</span><span>Okul toplantısı · 9 o’clock · main hall. Ana konuyu ve iki önemli ayrıntıyı ayırdın.</span>');
      prompt.textContent = 'Bu rehberli örnek bağımsız başarı sayılmaz. Şimdi yeni bir okul anonsunda duyduğun ayrıntıları kendin bul.';
      addAction('Yeni bağımsız anonsa geç', 'start-independent-listening-transfer');
      return;
    }

    if (state.stage === 'listening-transfer-ready') {
      showModel('<span class="lesson-model-icon">🎧 🏳️</span><span><b>Yeni bağımsız görev:</b> Bu kez cevap ipucu yok. Anonsu baştan sona dinle; sonra duyduğun ayrıntıları yeni okul bağlamında seç.</span>');
      prompt.textContent = 'Republic Day hazırlık anonsunu dinlemeye hazır mısın? Konuşmana veya ses kaydetmene gerek yok.';
      addAction('▶ Yeni anonsu dinle', 'play-republic-day-announcement');
      return;
    }

    if (state.stage === 'listening-transfer-playing') {
      showModel('<span class="lesson-model-icon">🔊 🎧</span><span>Mesajın tamamını dinle. Zamanı, yeri ve getirilmesi istenen eşyayı aklında tut.</span>');
      prompt.textContent = 'Anons bittiğinde üç ayrıntıyı sırayla bulacaksın.';
      addAction('↻ Baştan tekrar dinle', 'play-republic-day-announcement');
      return;
    }

    if (state.stage === 'listening-transfer-time') {
      showModel('<span class="lesson-model-icon">🕘</span><span>İpucu ve çalışılmış örnek yok. Duyduğun bilgiyi seçeneklerle karşılaştır; istersen anonsu tekrar dinle.</span>');
      prompt.textContent = 'Bağımsız görev · Anons saat kaçta başlayacağını söylüyor?';
      addAction('10 in the morning', 'pick-transfer-time-ten');
      addAction('9 in the morning', 'pick-transfer-time-nine');
      addAction('11 in the morning', 'pick-transfer-time-eleven');
      addAction('↻ Anonsu tekrar dinle', 'play-republic-day-announcement');
      return;
    }

    if (state.stage === 'listening-transfer-place') {
      showModel('<span class="lesson-model-icon">📍</span><span>Şimdi yeni bağlamdaki yer ayrıntısını bul. Önceki leveldeki cevapları burada kullanamazsın.</span>');
      prompt.textContent = state.listeningMistakes ? 'Bu yer seçimi anonsla eşleşmedi. Duyduğun yer adını hatırla veya anonsu yeniden dinle.' : 'Bağımsız görev · Republic Day assembly nerede yapılacak?';
      addAction('School garden', 'pick-transfer-place-garden');
      addAction('Main hall', 'pick-transfer-place-main-hall');
      addAction('Classroom', 'pick-transfer-place-classroom');
      addAction('↻ Anonsu tekrar dinle', 'play-republic-day-announcement');
      return;
    }

    if (state.stage === 'listening-transfer-item') {
      showModel('<span class="lesson-model-icon">🎒</span><span>Son olarak, öğrencilerden yanlarında getirmeleri istenen eşyayı duyduğun mesajdan seç.</span>');
      prompt.textContent = state.listeningMistakes ? 'Bu eşya anonsla eşleşmedi. Eşya ayrıntısını yeniden kontrol edebilirsin.' : 'Bağımsız görev · Öğrenciler yanlarında ne getirmeli?';
      addAction('A blue class banner', 'pick-transfer-item-banner');
      addAction('A notebook', 'pick-transfer-item-notebook');
      addAction('A lunch tray', 'pick-transfer-item-lunch-tray');
      addAction('↻ Anonsu tekrar dinle', 'play-republic-day-announcement');
      return;
    }

    if (state.stage === 'listening-transfer-complete') {
      showModel('<span class="lesson-model-icon">✅ 🏳️ 🕙 🌿</span><span>Yeni anonsun ayrıntılarını bağımsız buldun: 10 in the morning · school garden · blue class banner.</span>');
      prompt.textContent = 'Bu yeni bağlamdaki üç doğru ayrıntı, bağımsız aktarım denemesini tamamladı. Bu otomatik oyun kanıtı öğretmen veya öğrenci kabulü yerine geçmez.';
      addAction('Anlam çıkarma modelini aç', 'start-listening-meaning-model');
      return;
    }

    if (state.stage === 'listening-meaning-prediction') {
      showModel('<span class="lesson-model-icon">🏳️ 🎶</span><span><b>Model · ilk tahmin:</b> Sahnedeki bayrak kurdeleleri ve koro notası bir kutlama hazırlığını düşündürüyor. Anonsu dinleyince bu tahmini kanıtla kontrol edeceğiz.</span>');
      prompt.textContent = 'Sahnedeki ipuçları hangi okul bağlamını düşündürüyor?';
      addAction('🇹🇷 Republic Day preparation', 'predict-meaning-celebration');
      addAction('📚 A quiet library lesson', 'predict-meaning-lesson');
      addAction('🍽️ Lunch break', 'predict-meaning-lunch');
      return;
    }

    if (state.stage === 'listening-meaning-ready') {
      showModel('<span class="lesson-model-icon">🔊 🏳️ 🎶</span><span>Şimdi bütün anonsu dinle. Sonra ilk tahminini bayrak takımı ve koro hakkındaki ayrıntılarla kontrol edip bu iki ayrıntıyı sınıflandıracağız.</span>');
      prompt.textContent = 'Cumhuriyet Bayramı hazırlık anonsunu baştan sona dinle.';
      addAction('▶ Anonsu dinle', 'play-republic-day-meaning-announcement');
      return;
    }

    if (state.stage === 'listening-meaning-playing') {
      showModel('<span class="lesson-model-icon">🎧 🏫</span><span>İlk tahminini aklında tut. Bayrak takımı ve koronun yaptığı işleri dinle; istersen anonsu baştan tekrar oynat.</span>');
      prompt.textContent = 'Anons bitince duyduğun ayrıntıları birlikte inceleyeceğiz.';
      addAction('↻ Baştan tekrar dinle', 'play-republic-day-meaning-announcement');
      return;
    }

    if (state.stage === 'listening-meaning-classify-flag') {
      showModel('<span class="lesson-model-icon">🏳️ 🥪 📚</span><span><b>Sınıflandırma 1/2:</b> Kutlama hazırlığına ait ayrıntıyı ayır. Kütüphane grubu da anons içinde geçiyor; bu, farklı bir etkinliktir.</span>');
      prompt.textContent = state.listeningMistakes ? 'Yanlış seçim. Reading corner sözü kutlama hazırlığı değil; bayrak takımının süsleri asmasını bul.' : 'Anons hangi ayrıntıyı Republic Day hazırlığı olarak veriyor?';
      addAction('🏳️ The flag team hangs decorations', 'classify-meaning-flag-team');
      addAction('📚 The library group meets', 'classify-meaning-library-group');
      addAction('↻ Tekrar dinle', 'play-republic-day-meaning-announcement');
      return;
    }

    if (state.stage === 'listening-meaning-classify-anthem') {
      showModel('<span class="lesson-model-icon">🎶 🥪</span><span><b>Sınıflandırma 2/2:</b> İkinci kutlama ayrıntısını bul. Millî marş provası, bayrak hazırlığıyla aynı kutlama bağlamına aittir.</span>');
      prompt.textContent = state.listeningMistakes ? 'Lunch tray öğün molası ipucudur. Koronun yaptığı işi tekrar dinleyip seç.' : 'Koronun yaptığı iş hangi kutlama ayrıntısıdır?';
      addAction('🎶 The choir practises the national anthem', 'classify-meaning-national-anthem');
      addAction('🍽️ Students carry lunch trays', 'classify-meaning-lunch-tray');
      addAction('↻ Tekrar dinle', 'play-republic-day-meaning-announcement');
      return;
    }

    if (state.stage === 'listening-meaning-compare') {
      showModel('<span class="lesson-model-icon">🏳️ + 🎶 → 🇹🇷</span><span>Şimdi karşılaştır: ilk tahmindeki kutlama fikri, bayrak hazırlığı ve millî marş provasıyla destekleniyor. Bu iki ayrıntı aynı ana bağlamda birleşiyor.</span>');
      prompt.textContent = state.listeningMistakes ? 'Reading corner ayrıntısı başka bir gruba ait. Bayrak ve koro ayrıntılarını ilk tahmininle karşılaştır.' : 'Sahne ipuçları ile iki duyulan ayrıntı ilk tahminini nasıl kontrol ediyor?';
      addAction('İkisi de Republic Day hazırlığı tahminimi destekliyor', 'compare-meaning-celebration-clues');
      addAction('Reading corner tahminimi destekliyor', 'compare-meaning-library-clue');
      return;
    }

    if (state.stage === 'listening-meaning-complete') {
      showModel('<span class="lesson-model-icon">✅ 🏳️ 🎶 🇹🇷</span><span>Model yolu: ilk tahmin → duyulan ayrıntıları sınıflandırma → ayrıntıları sahneyle karşılaştırma. Bu adım tek başına bağımsız ustalık kanıtı değildir.</span>');
      prompt.textContent = 'Bayrak ve millî marş ipuçları kutlama tahminini destekledi. Sonraki seviyede bu ipuçları arasındaki ilişkiyi rehberli biçimde kuracağız.';
      return;
    }

    showModel('<span class="lesson-model-icon">✨</span><span>Öğrenme adımı tamamlandı.</span>');
    prompt.textContent = 'Bir sonraki seviye yeni bir okul bağlamında bağımsız uygulama yaptıracak.';
  }

  const originalOnUse = deskLamp.onUse;
  let observed = false;
  deskLamp.onUse = function (...args) {
    const result = originalOnUse.apply(this, args);
    if (!observed && academy.api.state().stage === 'find-lamp') observed = academy.api.step('use-desk-lamp');
    return result;
  };
  // Keep the similar bedside fixture from looking like a valid answer to the
  // first task. It may be used again once the desk-lamp step is complete.
  const bedsideLamp = ctx.interactables.find((item) => item.id === 'bedLamp');
  if (bedsideLamp && typeof bedsideLamp.onUse === 'function') {
    const originalBedsideUse = bedsideLamp.onUse;
    bedsideLamp.onUse = function (...args) {
      if (academy.api.state().stage === 'find-lamp') {
        ctx.toast?.('Use the desk lamp for this task.');
        return;
      }
      return originalBedsideUse.apply(this, args);
    };
  }
  academy.api.renderLearning = render;
  academy.api.onLearningRender = render;
  academy.renderLearning = render;
  return true;
}
