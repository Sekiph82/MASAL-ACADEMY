// Tablet controls drive the original Cozy Room controller and its collision system.
export function installTabletControls(ctx) {
  const coarse = matchMedia('(pointer: coarse)');
  const dock = document.createElement('nav');
  dock.className = 'era-touch';
  dock.setAttribute('aria-label', 'Game controls');
  const controls = [
    ['KeyW', '▲', 'Move forward'], ['KeyS', '▼', 'Move backward'],
    ['KeyA', '◀', 'Move left'], ['KeyD', '▶', 'Move right'],
    ['look-left', '↶', 'Look left'], ['look-right', '↷', 'Look right'],
    ['look-up', '⇧', 'Look up'], ['look-down', '⇩', 'Look down'],
    ['use', 'Use', 'Use nearby object']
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
  const lookHint = document.createElement('span');
  lookHint.className = 'era-touch-hint';
  lookHint.textContent = 'Swipe the scene to look around';
  dock.append(lookHint);

  // Touch drag on the 3D canvas is the tablet equivalent of mouse-look.
  // Keep buttons and lesson cards out of this gesture so they remain tappable.
  const canvas = ctx.renderer.domElement;
  let lookPointer = null;
  let startLookX = 0, startLookY = 0, lastLookX = 0, lastLookY = 0, touchDragged = false;
  canvas.addEventListener('pointerdown', event => {
    if (!coarse.matches || event.pointerType !== 'touch' || event.target !== canvas) return;
    lookPointer = event.pointerId;
    startLookX = lastLookX = event.clientX; startLookY = lastLookY = event.clientY; touchDragged = false;
    canvas.setPointerCapture(event.pointerId);
    event.preventDefault();
  });
  canvas.addEventListener('pointermove', event => {
    if (lookPointer !== event.pointerId) return;
    const dx = event.clientX - lastLookX, dy = event.clientY - lastLookY;
    lastLookX = event.clientX; lastLookY = event.clientY;
    if (Math.hypot(event.clientX - startLookX, event.clientY - startLookY) > 6) touchDragged = true;
    if (touchDragged && !ctx.lessonAnswerOpen) {
      ctx.controls.state.yaw -= dx * 0.006;
      ctx.controls.state.pitch = Math.max(-1.25, Math.min(1.25, ctx.controls.state.pitch - dy * 0.006));
    }
    event.preventDefault();
  });
  const stopLook = event => {
    if (lookPointer !== event.pointerId) return;
    if (!touchDragged) ctx.controls.interactAt(event.clientX, event.clientY);
    lookPointer = null;
  };
  canvas.addEventListener('pointerup', stopLook);
  canvas.addEventListener('pointercancel', stopLook);
  canvas.addEventListener('lostpointercapture', stopLook);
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
  // Keep scene actions inside the marked world surface. The dock stays in the
  // same visible position, but the browser agent and keyboard/screen-reader
  // tools can now distinguish world controls from lesson-panel answer cards.
  (document.getElementById('world-view') || document.body).append(dock);
}
