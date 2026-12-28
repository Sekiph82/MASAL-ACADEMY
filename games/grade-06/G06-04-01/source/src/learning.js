// A short guided activity attached to Cozy Room's real ceiling switch interaction.
export function installLearning(ctx, academy) {
  const lightSwitch = ctx.interactables.find((item) => item.id === 'ceilingSwitch');
  if (!lightSwitch || typeof lightSwitch.onUse !== 'function' || !academy?.api) return false;

  const panel = document.createElement('section');
  panel.className = 'lesson-panel';
  panel.setAttribute('aria-label', 'İngilizce öğrenme');
  panel.dataset.gaLearning = '';
  panel.hidden = true;
  const badge = document.createElement('div');
  badge.className = 'lesson-badge';
  badge.textContent = 'İngilizce · mini görev';
  const text = document.createElement('p');
  text.setAttribute('aria-live', 'polite');
  text.dataset.gaPrompt = '';
  text.style.margin = '0 0 10px';
  const actions = document.createElement('div');
  actions.className = 'lesson-actions';
  panel.append(badge, text, actions);
  document.body.append(panel);
  ctx.onFrame(() => {
    const state = ctx.game.state, ui = ctx.game.ui;
    panel.hidden = !state.started || state.photo || ui.introOpen || ui.pauseOpen || ui.completeOpen;
    const runHistory = document.querySelector('[data-ga-run-history]');
    if (runHistory) runHistory.hidden = !ui.completeOpen;
  });

  function addAction(label, id, onClick) {
    const element = document.createElement('button');
    element.type = 'button';
    element.className = 'lesson-choice';
    element.textContent = label;
    element.dataset.gaAction = id;
    element.addEventListener('click', onClick);
    actions.append(element);
  }

  function render(state, { actions: legalActions }) {
    const gameState = ctx.game.state, ui = ctx.game.ui;
    panel.hidden = !gameState.started || gameState.photo || ui.introOpen || ui.pauseOpen || ui.completeOpen;
    // Pointer lock keeps desktop mouse clicks on the canvas. Return the cursor
    // whenever a lesson answer becomes available so its buttons can be clicked.
    ctx.lessonAnswerOpen = state.stage === 'name-switch';
    if (ctx.lessonAnswerOpen) {
      if (document.pointerLockElement) document.exitPointerLock();
    }
    actions.replaceChildren();
    if (state.stage === 'find-switch') {
      text.textContent = 'Işık anahtarı “light switch” demektir. Örnek: “This is a light switch.” (Bu bir ışık anahtarıdır.) Ekranın altındaki “Ceiling light” hedefi görünürken E’ye bas; tablette “Nesneyi kullan” düğmesine dokun. Sonra soru açılacak.';
      const useControl = document.querySelector('[data-touch-action="use"]');
      if (useControl) useControl.dataset.gaAction = 'use-light-switch';
      addAction('Nesneyi kullan', 'use-light-switch', () => ctx.controls.queueInteract());
      return;
    }
    const useControl = document.querySelector('[data-touch-action="use"]');
    if (useControl) delete useControl.dataset.gaAction;
    if (state.stage === 'complete') {
      text.textContent = 'Doğru: “light switch” ışık anahtarıdır. “This is a light switch.” Bu bir ışık anahtarıdır.';
      return;
    }
    text.textContent = state.mistakes > 0
      ? '“Window” pencere demektir. Işığı değiştirmek için kullandığın nesne ise “light switch”tir. Yeniden seçebilirsin.'
      : state.hintShown
        ? 'Örneği hatırla: “This is a light switch.” Kullandığın nesnenin İngilizce adı hangisi?'
        : 'Işığı değiştiren nesnenin İngilizce adı hangisi?';
    for (const action of legalActions) {
      if (action.id === 'answer-light-switch') addAction('light switch', action.id, () => academy.api.step(action.id));
      if (action.id === 'answer-window') addAction('window', action.id, () => academy.api.step(action.id));
      if (action.id === 'show-hint') addAction('Örneği yeniden gör', action.id, () => academy.api.step(action.id));
    }
  }

  const originalOnUse = lightSwitch.onUse;
  let observed = false;
  lightSwitch.onUse = function (...args) {
    const result = originalOnUse.apply(this, args);
    if (!observed && academy.api.state().stage === 'find-switch') {
      observed = academy.api.step('use-light-switch');
    }
    return result;
  };
  academy.api.renderLearning = render;
  academy.api.onLearningRender = render;
  academy.renderLearning = render;
  return true;
}
