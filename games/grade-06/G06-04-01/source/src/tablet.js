// Tablet controls drive the original Cozy Room controller and its collision system.
export function installTabletControls(ctx) {
  const coarse = matchMedia('(pointer: coarse)');
  const dock = document.createElement('nav');
  dock.className = 'era-touch';
  dock.setAttribute('aria-label', 'Oda kontrolleri');
  const controls = [
    ['KeyW', '▲', 'İleri git'], ['KeyS', '▼', 'Geri git'],
    ['KeyA', '◀', 'Sola ilerle'], ['KeyD', '▶', 'Sağa ilerle'],
    ['look-left', '↶', 'Sola bak'], ['look-right', '↷', 'Sağa bak'],
    ['look-up', '⇧', 'Yukarı bak'], ['look-down', '⇩', 'Aşağı bak'],
    ['use', '✋', 'Nesneyi kullan']
  ];
  for (const [action, text, label] of controls) {
    const button = document.createElement('button');
    button.type = 'button'; button.textContent = text; button.setAttribute('aria-label', label);
    button.dataset.touchAction = action;
    const release = () => { ctx.controls.state.keys.delete(action); button.removeAttribute('aria-pressed'); };
    button.addEventListener('pointerdown', event => {
      event.preventDefault(); button.setPointerCapture(event.pointerId);
      button.setAttribute('aria-pressed', 'true');
      if (action === 'use') ctx.controls.queueInteract();
      else if (action === 'look-left') ctx.controls.state.yaw += 0.35;
      else if (action === 'look-right') ctx.controls.state.yaw -= 0.35;
      else if (action === 'look-up') ctx.controls.state.pitch = Math.min(1.35, ctx.controls.state.pitch + 0.22);
      else if (action === 'look-down') ctx.controls.state.pitch = Math.max(-1.35, ctx.controls.state.pitch - 0.22);
      else ctx.controls.state.keys.add(action);
    });
    button.addEventListener('pointerup', release);
    button.addEventListener('pointercancel', release);
    button.addEventListener('lostpointercapture', release);
    dock.append(button);
  }
  const sync = () => {
    const state = ctx.game.state, ui = ctx.game.ui;
    const hidden = !coarse.matches || !state.started || state.photo || ui.introOpen || ui.pauseOpen || ui.completeOpen;
    if (dock.hidden !== hidden) dock.hidden = hidden;
  };
  coarse.addEventListener('change', sync); sync();
  ctx.onFrame(sync);
  window.addEventListener('blur', () => ctx.controls.state.keys.clear());
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) ctx.controls.state.keys.clear();
  });
  document.body.append(dock);
}
