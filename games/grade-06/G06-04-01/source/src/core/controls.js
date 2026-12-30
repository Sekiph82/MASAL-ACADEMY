// First-person controller: drag-to-look, smooth movement, collision, interactions.
import * as THREE from 'three';

export function createControls(ctx) {
  const { camera, renderer, scene } = ctx;
  const dom = renderer.domElement;
  const state = {
    yaw: 0.23, pitch: -0.05,
    pos: new THREE.Vector3(0.95, 0, 1.75),
    vel: new THREE.Vector3(),
    eye: 1.62, eyeTarget: 1.62,
    bob: 0, bobAmp: 0,
    enabled: false,
    keys: new Set(), sprint: false, crouch: false,
    stepDist: 0, lastYaw: 0
  };
  const R = 0.29;
  const raycaster = new THREE.Raycaster();
  raycaster.far = 4.2;
  const center = new THREE.Vector2(0, 0);
  let hovered = null;
  let interactQueued = false;
  let jumpLatch = false;
  let lookPointer = null;
  let lookStartX = 0, lookStartY = 0, lastLookX = 0, lastLookY = 0, lookDragged = false;
  const worldActionButtons = new Map();

  function syncWorldActionButtons() {
    const host = dom.parentElement;
    if (!host) return;
    const rect = dom.getBoundingClientRect();
    for (const item of ctx.interactables) {
      if (!item.gaAction) continue;
      let button = worldActionButtons.get(item);
      if (!button) {
        button = document.createElement('button');
        button.type = 'button';
        button.className = 'world-action-proxy';
        button.setAttribute('aria-label', item.label || 'Use this scene object');
        button.addEventListener('pointerdown', (event) => event.stopPropagation());
        button.addEventListener('click', (event) => {
          event.preventDefault();
          event.stopPropagation();
          const box = button.getBoundingClientRect();
          interactAt(box.left + box.width / 2, box.top + box.height / 2);
        });
        host.append(button);
        worldActionButtons.set(item, button);
      }
      const actionId = typeof item.gaAction === 'function' ? item.gaAction() : item.gaAction;
      button.hidden = !actionId || item.disabled || item.location !== ctx.lessonLocation || !ctx.game?.state?.started ||
        !!ctx.game?.state?.photo || !!ctx.game?.ui?.pauseOpen || !!ctx.game?.ui?.completeOpen;
      if (button.hidden) continue;
      const worldPosition = item.object.getWorldPosition(new THREE.Vector3());
      const projected = worldPosition.project(camera);
      if (projected.z < -1 || projected.z > 1) { button.hidden = true; continue; }
      const x = rect.left + (projected.x + 1) * rect.width / 2;
      const y = rect.top + (1 - projected.y) * rect.height / 2;
      if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) { button.hidden = true; continue; }
      button.dataset.gaAction = actionId;
      button.dataset.gaWorldObject = item.id || '';
      button.style.left = `${x - rect.left}px`;
      button.style.top = `${y - rect.top}px`;
    }
  }

  function interactAt(clientX, clientY) {
    const rect = dom.getBoundingClientRect();
    const pointer = new THREE.Vector2(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
    const objects = ctx.interactables.filter((item) => !item.disabled && item.location === ctx.lessonLocation).map((item) => item.object);
    if (!objects.length) return false;
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObjects(objects, true)[0];
    let object = hit?.object;
    while (object && !ctx.interactables.some((item) => item.object === object)) object = object.parent;
    const item = ctx.interactables.find((candidate) => candidate.object === object);
    if (!item || hit.distance >= (item.range || 2.6)) return false;
    item.onUse?.(ctx);
    ctx.audio?.click?.(720);
    return true;
  }

  const isSolid = (b) => b.max.y > 0.05;
  function blocked(x, z) {
    for (const b of ctx.colliders) {
      if (!isSolid(b)) continue;
      if (x > b.min.x - R && x < b.max.x + R && z > b.min.z - R && z < b.max.z + R) return true;
    }
    if (x < -2.1 + R || x > 2.1 - R || z < -2.3 + R || z > 2.3 - R) return true;
    return false;
  }

  function updateCamera(dt) {
    state.eye += (state.eyeTarget - state.eye) * Math.min(1, dt * 10);
    const moving = state.vel.lengthSq() > 0.02 && !state.crouch;
    state.bobAmp += ((moving ? 1 : 0) - state.bobAmp) * Math.min(1, dt * 6);
    const bob = Math.sin(state.bob) * 0.016 * state.bobAmp;
    const roll = Math.sin(state.bob * 0.5) * 0.006 * state.bobAmp;
    camera.position.set(
      state.pos.x + Math.cos(state.bob * 0.5) * 0.004 * state.bobAmp,
      state.eye + bob,
      state.pos.z
    );
    camera.rotation.order = 'YXZ';
    camera.rotation.set(state.pitch, state.yaw, roll);
    camera.updateMatrixWorld();
  }

  function isTextEntryTarget(target) {
    return target instanceof Element && !!target.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"]');
  }
  function onKeyDown(e) {
    // Lesson text entry must never trigger room shortcuts (P/photo, E/use, WASD).
    if (isTextEntryTarget(e.target)) return;
    if (!state.enabled) return;
    const code = e.code;
    state.keys.add(code);
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) e.preventDefault();
    if (code === 'KeyC') state.crouch = !state.crouch, state.eyeTarget = state.crouch ? 1.08 : 1.62;
    if (code === 'ControlLeft' || code === 'ControlRight') { state.crouch = true; state.eyeTarget = 1.08; }
    if (code === 'KeyE' || code === 'KeyF') interactQueued = true;
    if (code === 'KeyT') { ctx.mood.cycle(); ctx.audio?.chime(); ctx.refreshMoodLabel?.(); }
    if (code === 'KeyP') ctx.app?.togglePhoto?.();
  }
  function onKeyUp(e) {
    state.keys.delete(e.code);
    if (e.code === 'ControlLeft' || e.code === 'ControlRight') {
      state.crouch = false; state.eyeTarget = 1.62;
    }
  }
  function onMouseMove(e) {
    if (!state.enabled || e.pointerType !== 'mouse' || lookPointer == null || e.pointerId !== lookPointer) return;
    const dx = e.clientX - lastLookX, dy = e.clientY - lastLookY;
    lastLookX = e.clientX; lastLookY = e.clientY;
    if (Math.hypot(e.clientX - lookStartX, e.clientY - lookStartY) > 6) lookDragged = true;
    if (lookDragged && !ctx.lessonAnswerOpen) {
      state.yaw -= dx * 0.004;
      state.pitch = Math.max(-1.35, Math.min(1.35, state.pitch - dy * 0.004));
    }
  }
  function onCanvasPointerDown(e) {
    if (!state.enabled || e.pointerType !== 'mouse' || e.button !== 0 || e.target !== dom) return;
    lookPointer = e.pointerId;
    lookStartX = lastLookX = e.clientX; lookStartY = lastLookY = e.clientY;
    lookDragged = false;
    dom.setPointerCapture(e.pointerId);
    e.preventDefault();
  }
  function onCanvasPointerUp(e) {
    if (lookPointer !== e.pointerId) return;
    if (!lookDragged) interactAt(e.clientX, e.clientY);
    lookPointer = null;
  }
  function onCanvasPointerCancel(e) { if (lookPointer === e.pointerId) lookPointer = null; }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('mousemove', onMouseMove);
  dom.addEventListener('pointerdown', onCanvasPointerDown);
  dom.addEventListener('pointermove', onMouseMove);
  dom.addEventListener('pointerup', onCanvasPointerUp);
  dom.addEventListener('pointercancel', onCanvasPointerCancel);
  window.addEventListener('blur', () => state.keys.clear());

  const fwd = new THREE.Vector3(), right = new THREE.Vector3(), wish = new THREE.Vector3();
  const clock = new THREE.Clock();

  function update(dt) {
    if (!state.enabled) { updateCamera(dt); return; }
    fwd.set(-Math.sin(state.yaw), 0, -Math.cos(state.yaw));
    right.set(Math.cos(state.yaw), 0, -Math.sin(state.yaw));
    wish.set(0, 0, 0);
    const k = state.keys;
    if (k.has('KeyW') || k.has('ArrowUp')) wish.add(fwd);
    if (k.has('KeyS') || k.has('ArrowDown')) wish.sub(fwd);
    if (k.has('KeyD') || k.has('ArrowRight')) wish.add(right);
    if (k.has('KeyA') || k.has('ArrowLeft')) wish.sub(right);
    const shift = k.has('ShiftLeft') || k.has('ShiftRight');
    const speed = state.crouch ? 1.15 : shift ? 3.35 : 1.95;
    if (wish.lengthSq() > 0) wish.normalize().multiplyScalar(speed);
    const accel = wish.lengthSq() > 0 ? 10 : 13;
    state.vel.lerp(wish, Math.min(1, dt * accel));
    if (state.vel.lengthSq() < 0.0004) state.vel.set(0, 0, 0);

    let nx = state.pos.x + state.vel.x * dt;
    let nz = state.pos.z + state.vel.z * dt;
    if (!blocked(nx, state.pos.z)) state.pos.x = nx; else state.vel.x = 0;
    if (!blocked(state.pos.x, nz)) state.pos.z = nz; else state.vel.z = 0;

    const sp = state.vel.length();
    if (sp > 0.1) {
      const prev = state.bob;
      state.bob += dt * (state.crouch ? 5.2 : shift ? 9.5 : 7.2) * (sp / speed);
      state.stepDist += sp * dt;
      if (state.stepDist > (shift ? 0.78 : 0.62)) {
        state.stepDist = 0;
        ctx.audio?.footstep(state.crouch ? 0.5 : shift ? 1 : 0.75);
      }
    } else {
      state.bob += dt * 1.2;
    }

    // interaction raycast
    hovered = null;
    const objs = [];
    for (const it of ctx.interactables) { if (!it.disabled && it.location === ctx.lessonLocation) objs.push(it.object); }
    if (objs.length) {
      raycaster.setFromCamera(center, camera);
      const hits = raycaster.intersectObjects(objs, true);
      if (hits.length) {
        let obj = hits[0].object;
        while (obj && !ctx.interactables.some(it => it.object === obj)) obj = obj.parent;
        const item = ctx.interactables.find(it => it.object === obj);
        if (item && hits[0].distance < (item.range || 2.6)) hovered = item;
      }
    }
    ctx.onHover?.(hovered);
    if (interactQueued) {
      interactQueued = false;
      if (hovered) {
        hovered.onUse?.(ctx);
        ctx.audio?.click?.(720);
      }
    }

    updateCamera(dt);
    syncWorldActionButtons();
    // keep a frame-rate independent walk bob
    if (state.bob > 1e7) state.bob = 0;
  }

  return {
    update,
    state,
    interactAt,
    queueInteract() { if (state.enabled) interactQueued = true; },
    enable() { state.enabled = true; },
    disable() { state.enabled = false; state.keys.clear(); state.vel.set(0, 0, 0); },
    lookAt(target) {
      const eyePos = new THREE.Vector3(state.pos.x, state.eye, state.pos.z);
      const d = new THREE.Vector3().subVectors(target, eyePos);
      state.yaw = Math.atan2(-d.x, -d.z);
      state.pitch = Math.atan2(d.y, Math.hypot(d.x, d.z));
      updateCamera(0.016);
    },
    get hovered() { return hovered; },
    setPosition(x, z) { state.pos.set(x, 0, z); },
    teleport(x, z, yaw = state.yaw) { state.pos.set(x, 0, z); state.yaw = yaw; updateCamera(0.016); }
  };
}
