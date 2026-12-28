// First MEB-mapped prototype: connect familiar school knowledge to visual clues.
// This is the preparation/model stage; it does not claim independent mastery.
export function installLearning(ctx, academy) {
  const deskLamp = ctx.interactables.find((item) => item.id === 'deskLamp');
  if (!deskLamp || typeof deskLamp.onUse !== 'function' || !academy?.api) return false;

  const panel = document.createElement('section');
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
  const choices = document.createElement('div');
  choices.className = 'lesson-actions lesson-choice-grid';
  panel.append(badge, model, prompt, choices);
  document.body.append(panel);

  ctx.onFrame(() => {
    const state = ctx.game.state, ui = ctx.game.ui;
    panel.hidden = !state.started || state.photo || ui.introOpen || ui.pauseOpen || ui.completeOpen;
    const runHistory = document.querySelector('[data-ga-run-history]');
    if (runHistory) runHistory.hidden = !ui.completeOpen;
  });

  function addAction(label, id) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'lesson-choice';
    button.textContent = label;
    button.dataset.gaAction = id;
    button.addEventListener('click', () => {
      if (id === 'use-desk-lamp') deskLamp.onUse?.(ctx);
      else academy.api.step(id);
    });
    choices.append(button);
  }

  function render(state, { actions: legalActions }) {
    const gameState = ctx.game.state, ui = ctx.game.ui;
    panel.hidden = !gameState.started || gameState.photo || ui.introOpen || ui.pauseOpen || ui.completeOpen;
    const inClassroom = state.stage.startsWith('classroom-');
    const inVisitorHall = state.stage.startsWith('visitor-');
    ctx.setLessonLocation?.(inVisitorHall ? 'visitor' : inClassroom ? 'classroom' : 'home');
    ctx.lessonAnswerOpen = ['match-event', 'match-evidence', 'classroom-clues', 'classroom-predict', 'visitor-clues', 'visitor-predict'].includes(state.stage);
    if (ctx.lessonAnswerOpen && document.pointerLockElement) document.exitPointerLock();
    choices.replaceChildren();

    const useControl = document.querySelector('[data-touch-action="use"]');
    if (state.stage === 'find-lamp') {
      if (useControl) useControl.dataset.gaAction = 'use-desk-lamp';
      model.innerHTML = '<span class="lesson-model-icon">💡</span><span>Turn on the desk lamp to reveal the school clues. Tabletteki ✋ Use düğmesini kullanabilirsin.</span>';
      prompt.textContent = 'Önce okul hakkında bildiklerini zihninde hatırla. Birazdan resim ipuçlarını bu bilgilerle eşleştireceksin; konuşmana veya bir şey kaydetmene gerek yok.';
      addAction('Turn on the desk lamp', 'use-desk-lamp');
      return;
    }
    if (useControl) delete useControl.dataset.gaAction;

    if (state.stage === 'match-event') {
      model.innerHTML = '<span class="lesson-model-icon">📚 + 🤫</span><span><b>Örnek:</b> Kitaplar ve sessiz raflar, <i>library visit</i> (kütüphane ziyareti) fikrini hatırlatır.</span>';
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
      model.innerHTML = '<span class="lesson-model-icon">🏳️ + 👥</span><span>Görsel ipuçları aynı bağlama ait olmalı. Bayrak ve bir araya gelmiş öğrenciler birlikte bir okul etkinliğini gösteriyor.</span>';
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
      model.innerHTML = '<span class="lesson-model-icon">✨</span><span>İki görsel ipucunu okul yaşamı hakkında bildiklerinle bağladın.</span>';
      prompt.textContent = 'Şimdi sınıfta yeni bir tahmin görevi açılıyor. Önceki örnekte olduğu gibi konuşman veya mikrofon kullanman gerekmiyor.';
      addAction('Open the classroom prediction', 'start-classroom-prediction');
      return;
    }

    if (state.stage === 'classroom-clues') {
      model.innerHTML = '<span class="lesson-model-icon">🪑 ↔️ 🪑 + 🃏</span><span><b>Sınıf ipuçları:</b> Karşılıklı iki sıra ve etkinlik soru kartları, birlikte yapılacak bir çalışmayı düşündürür. Bayrak ve raflar başka bağlamlara aittir.</span>';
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
      model.innerHTML = '<span class="lesson-model-icon">🪑 ↔️ 🪑 + 🃏❓</span><span>İki sıra karşılıklı; soru kartları masada. Bu düzen, öğrencilerin birbirine soru soracağı bir çalışmayı düşündürüyor.</span>';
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
      model.innerHTML = '<span class="lesson-model-icon">🎉</span><span>İki karşılıklı sıra ve soru kartları, “ask and answer in pairs” tahminini destekledi.</span>';
      prompt.textContent = 'Tahminin görsel ipuçlarıyla eşleşti. Okul girişinde şimdi yeni bir görevi tek başına dene.';
      addAction('Start the visitor guide challenge', 'start-visitor-prediction');
      return;
    }

    if (state.stage === 'visitor-clues') {
      model.innerHTML = '<span class="lesson-model-icon">🔔 + 🗺️ + 🪪</span><span>Yeni okul girişi: zil sesi, ziyaretçi kartı ve yerleşke haritası. Önce dinle, sonra kanıtları kendin seç.</span>';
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
      model.innerHTML = '<span class="lesson-model-icon">🔔 + 🪪 + 🗺️</span><span>School bell, visitor badge and a map point to a visitor arriving during the school day.</span>';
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

    model.innerHTML = '<span class="lesson-model-icon">✅ 🔔 🪪 🗺️</span><span>The new visitor context matched the school-bell, visitor-badge and map clues.</span>';
    prompt.textContent = 'Bağımsız tahmin ve kanıt seçimi tamamlandı. Cevap iki uygun ipucuyla destekleniyor.';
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
