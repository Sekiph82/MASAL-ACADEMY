// A small, local-only learning activity attached to Cozy Room's light switch.
export function installLearning(ctx) {
  const lightSwitch = ctx.interactables.find((item) => item.id === 'ceilingSwitch');
  if (!lightSwitch || typeof lightSwitch.onUse !== 'function') return false;

  const panel = document.createElement('section');
  panel.setAttribute('aria-label', 'İngilizce öğrenme');
  panel.hidden = !ctx.game.state.started;
  ctx.onFrame(() => {
    if (!panel.isConnected) return;
    const state = ctx.game.state, ui = ctx.game.ui;
    panel.hidden = !state.started || state.photo || ui.introOpen || ui.pauseOpen || ui.completeOpen;
  });
  panel.style.cssText = 'position:fixed;top:112px;left:12px;z-index:4;max-width:min(340px,calc(100vw - 48px));padding:14px;background:#fffaf0;color:#24201d;border:2px solid #75593e;border-radius:12px;font:18px/1.45 sans-serif;box-shadow:0 3px 14px #0004';
  const text = document.createElement('p');
  text.setAttribute('aria-live', 'polite');
  text.style.margin = '0 0 10px';
  const actions = document.createElement('div');
  panel.append(text, actions);
  document.body.append(panel);

  const button = (label, onClick) => {
    const element = document.createElement('button');
    element.type = 'button';
    element.textContent = label;
    element.style.cssText = 'min-height:52px;margin:4px 6px 4px 0;padding:8px 12px;font:inherit;cursor:pointer';
    element.addEventListener('click', onClick);
    actions.append(element);
  };

  text.textContent = 'Odada bir ışık anahtarı var. İngilizcesi “light switch”. Örnek: “This is a light switch.” (Bu bir ışık anahtarıdır.) Kapının yanındaki anahtarı bul ve kullan.';
  const originalOnUse = lightSwitch.onUse;
  let observed = false;
  lightSwitch.onUse = function (...args) {
    const result = originalOnUse.apply(this, args);
    if (!observed) {
      observed = true;
      text.textContent = 'Anahtarı kullandın ve ışığın değişimini gözlemledin. Şimdi seç: Kullandığın nesnenin İngilizce adı hangisi?';
      actions.replaceChildren();
      button('light switch', () => {
        text.textContent = 'Doğru: “light switch” ışık anahtarıdır. “This is a light switch.” Bu bir ışık anahtarıdır.';
        actions.replaceChildren();
        button('Kapat', () => panel.remove());
      });
      button('window', () => {
        text.textContent = '“Window” pencere demektir. Işığı değiştirmek için kullandığın nesneye tekrar bak: ona “light switch” denir. Yeniden seçebilirsin.';
      });
    }
    return result;
  };
  return true;
}
