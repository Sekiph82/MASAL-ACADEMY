// A short guided activity attached to Cozy Room's real ceiling switch interaction.
export function installLearning(ctx, academy) {
  const lightSwitch = ctx.interactables.find((item) => item.id === 'ceilingSwitch');
  if (!lightSwitch || typeof lightSwitch.onUse !== 'function' || !academy?.api) return false;

  const panel = document.createElement('section');
  panel.setAttribute('aria-label', 'İngilizce öğrenme');
  panel.dataset.gaLearning = '';
  panel.hidden = true;
  panel.style.cssText = 'position:fixed;top:112px;left:12px;z-index:4;max-width:min(340px,calc(100vw - 48px));padding:14px;background:#fffaf0;color:#24201d;border:2px solid #75593e;border-radius:12px;font:18px/1.45 sans-serif;box-shadow:0 3px 14px #0004';
  const text = document.createElement('p');
  text.setAttribute('aria-live', 'polite');
  text.dataset.gaPrompt = '';
  text.style.margin = '0 0 10px';
  const actions = document.createElement('div');
  panel.append(text, actions);
  document.body.append(panel);
  ctx.onFrame(() => {
    const state = ctx.game.state, ui = ctx.game.ui;
    panel.hidden = !state.started || state.photo || ui.introOpen || ui.pauseOpen || ui.completeOpen;
  });

  function addAction(label, id, onClick) {
    const element = document.createElement('button');
    element.type = 'button';
    element.textContent = label;
    element.dataset.gaAction = id;
    element.style.cssText = 'min-height:52px;margin:4px 6px 4px 0;padding:8px 12px;font:inherit;cursor:pointer';
    element.addEventListener('click', onClick);
    actions.append(element);
  }

  function render(state, { actions: legalActions }) {
    const gameState = ctx.game.state, ui = ctx.game.ui;
    panel.hidden = !gameState.started || gameState.photo || ui.introOpen || ui.pauseOpen || ui.completeOpen;
    actions.replaceChildren();
    if (state.stage === 'find-switch') {
      text.textContent = 'Işık anahtarı “light switch” demektir. Örnek: “This is a light switch.” (Bu bir ışık anahtarıdır.) Kapının yanındaki anahtarı bulup kullan.';
      const useControl = document.querySelector('[data-touch-action="use"]');
      if (useControl) useControl.dataset.gaAction = 'use-light-switch';
      const idle = legalActions.find((action) => action.id === 'wait');
      if (idle) addAction('Biraz bekle', idle.id, () => academy.api.step(idle.id));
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
