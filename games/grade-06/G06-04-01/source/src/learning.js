// First MEB-mapped prototype: connect familiar school knowledge to visual clues.
// This is the preparation/model stage; it does not claim independent mastery.
export function installLearning(ctx, academy) {
  const deskLamp = ctx.interactables.find((item) => item.id === 'bedLamp');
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
      if (id === 'use-desk-lamp') ctx.controls.queueInteract();
      else academy.api.step(id);
    });
    choices.append(button);
  }

  function render(state, { actions: legalActions }) {
    const gameState = ctx.game.state, ui = ctx.game.ui;
    panel.hidden = !gameState.started || gameState.photo || ui.introOpen || ui.pauseOpen || ui.completeOpen;
    ctx.lessonAnswerOpen = state.stage === 'match-event' || state.stage === 'match-evidence';
    if (ctx.lessonAnswerOpen && document.pointerLockElement) document.exitPointerLock();
    choices.replaceChildren();

    const useControl = document.querySelector('[data-touch-action="use"]');
    if (state.stage === 'find-lamp') {
      if (useControl) useControl.dataset.gaAction = 'use-desk-lamp';
      model.innerHTML = '<span class="lesson-model-icon">💡</span><span>Okul ipuçlarını görmek için masa lambasını yak. Dokunmatik ekranda “Nesneyi kullan” düğmesine bas.</span>';
      prompt.textContent = 'Önce okul hakkında bildiklerini zihninde hatırla. Birazdan resim ipuçlarını bu bilgilerle eşleştireceksin; konuşmana veya bir şey kaydetmene gerek yok.';
      addAction('Masa lambasını yak', 'use-desk-lamp');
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

    model.innerHTML = '<span class="lesson-model-icon">✨</span><span>İki görsel ipucunu okul yaşamı hakkında bildiklerinle bağladın.</span>';
    prompt.textContent = 'Harika! Önceki okul bilgini kullandın ve seçimini iki görsel ipucuyla destekledin. Sonraki görevde bir okul duyurusunu dinleyip tahminini kontrol edeceksin.';
  }

  const originalOnUse = deskLamp.onUse;
  let observed = false;
  deskLamp.onUse = function (...args) {
    const result = originalOnUse.apply(this, args);
    if (!observed && academy.api.state().stage === 'find-lamp') observed = academy.api.step('use-desk-lamp');
    return result;
  };
  academy.api.renderLearning = render;
  academy.api.onLearningRender = render;
  academy.renderLearning = render;
  return true;
}
