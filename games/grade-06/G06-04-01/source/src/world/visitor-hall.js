import * as THREE from 'three';
import kit from './kit.js';

/** A distinct school entrance scene for an unseen visitor-guide prediction task. */
export function buildVisitorHall(ctx) {
  const M = ctx.materials;
  const root = new THREE.Group();
  root.name = 'school-visitor-hall';
  ctx.scene.add(root);
  const oakTexture = ctx.textureLib.get('wood', { color: '#d3b58c', contrast: 0.58 });
  const oakMidTexture = ctx.textureLib.get('wood', { color: '#bfa077', contrast: 0.62 });
  const visitorOak = (texture, roughness) => new THREE.MeshStandardMaterial({
    color: 0xffffff, map: texture.map.clone(), normalMap: texture.normalMap.clone(),
    normalScale: new THREE.Vector2(0.42, 0.42), roughness, metalness: 0, envMapIntensity: 0.55
  });
  const paleOak = visitorOak(oakTexture, 0.44);
  const paleOakMid = visitorOak(oakMidTexture, 0.50);
  const wall = M.wall.clone(); wall.color.set(0xead8c1);
  const ceiling = M.ceiling.clone(); ceiling.color.set(0xf5e8d5);
  const mat = {
    floor: M.floor,
    wall,
    ceiling,
    trim: paleOak,
    coral: new THREE.MeshStandardMaterial({ color: 0xd88369, roughness: 0.74 }),
    paper: M.paper,
    blue: new THREE.MeshStandardMaterial({ color: 0x84bfd3, roughness: 0.78 }),
    green: new THREE.MeshStandardMaterial({ color: 0x7fbaa3, roughness: 0.76 }),
    dark: paleOakMid,
  };
  const box = (name, w, h, d, material, x, y, z, parent = root) => {
    const mesh = kit.mesh(kit.rboxGeo(w, h, d, Math.min(.025, w * .08, h * .18, d * .08), 2), material, { pos: [x, y, z], parent, name });
    mesh.userData.noOutline = true;
    mesh.layers.set(1);
    return mesh;
  };
  box('visitor-hall-floor', 4.2, .14, 4.6, mat.floor, 0, -.07, 0);
  box('visitor-hall-ceiling', 4.12, .12, 4.5, mat.ceiling, 0, 2.49, 0);
  box('visitor-hall-back', 4.12, 2.55, .12, mat.wall, 0, 1.24, -2.15);
  box('visitor-hall-left', .12, 2.55, 4.5, mat.wall, -2, 1.24, 0);
  box('visitor-hall-right', .12, 2.55, 4.5, mat.wall, 2, 1.24, 0);
  // Warm timber moulding and a sunlit side window carry the bedroom's authored room language into the school entrance.
  box('visitor-back-baseboard', 4.0, .12, .06, paleOakMid, 0, .08, -2.07);
  box('visitor-left-baseboard', .06, .12, 4.32, paleOakMid, -1.91, .08, 0);
  box('visitor-right-baseboard', .06, .12, 4.32, paleOakMid, 1.91, .08, 0);
  box('visitor-back-crown', 4.0, .08, .06, mat.trim, 0, 2.43, -2.07);
  box('visitor-side-crown', .06, .08, 4.3, mat.trim, -1.91, 2.43, 0);
  box('visitor-window-recess', .045, 1.22, 1.26, paleOakMid, -1.91, 1.50, -.55);
  box('visitor-window-glass', .024, 1.10, 1.14, mat.blue, -1.878, 1.50, -.55);
  box('visitor-window-frame-top', .065, .06, 1.32, paleOak, -1.85, 2.12, -.55);
  box('visitor-window-frame-bottom', .065, .06, 1.32, paleOak, -1.85, .88, -.55);
  box('visitor-window-frame-front', .065, 1.28, .06, paleOak, -1.85, 1.50, -1.18);
  box('visitor-window-frame-back', .065, 1.28, .06, paleOak, -1.85, 1.50, .08);
  box('visitor-window-mullion', .06, 1.12, .045, M.offWhite, -1.82, 1.50, -.55);
  box('visitor-curtain-rod', .09, .045, 1.54, M.brass, -1.76, 2.22, -.55);
  for (const z of [-1.18, .08]) {
    const panel = box(`visitor-curtain-${z}`, .07, 1.16, .20, M.curtain, -1.79, 1.52, z);
    panel.scale.z = 1.08;
  }
  // An oversized, clearly different entrance display makes the unseen context readable at play size.
  box('visitor-map-shadow', 1.58, 1.22, .12, paleOakMid, -.82, 1.56, -2.10);
  box('visitor-map-frame', 1.52, 1.16, .10, mat.trim, -.82, 1.56, -2.04);
  box('visitor-map-board', 1.36, 1.00, .04, mat.paper, -.82, 1.56, -1.98);
  box('map-route-hall', .76, .07, .02, mat.blue, -.84, 1.70, -1.946);
  box('map-route-library', .50, .07, .02, mat.green, -.72, 1.46, -1.946);
  box('map-route-turn', .07, .26, .02, mat.coral, -.46, 1.57, -1.946);
  box('map-destination', .18, .18, .025, mat.coral, -.34, 1.46, -1.934);
  box('visitor-badge-frame', .84, 1.08, .10, mat.trim, .80, 1.58, -2.05);
  box('visitor-badge', .70, .94, .04, mat.paper, .80, 1.58, -1.98);
  box('visitor-badge-top', .42, .10, .02, mat.blue, .80, 1.86, -1.946);
  box('visitor-badge-photo', .24, .28, .02, mat.green, .80, 1.58, -1.946);
  box('visitor-badge-lines-a', .36, .045, .02, mat.dark, .80, 1.34, -1.946);
  box('visitor-badge-lines-b', .28, .04, .02, mat.dark, .80, 1.23, -1.946);
  // A small pennant frieze fills the back-wall gap with Cozy Room's paper, timber,
  // and saturated teal/coral/leaf accents without putting any prop outside the view.
  box('visitor-welcome-frieze-frame', 1.54, .24, .10, paleOakMid, 0, 2.28, -2.02);
  box('visitor-welcome-frieze-paper', 1.42, .17, .045, mat.paper, 0, 2.28, -1.955);
  box('visitor-welcome-frieze-ribbon', 1.25, .025, .018, mat.blue, 0, 2.345, -1.924);
  const pennantShape = new THREE.Shape();
  pennantShape.moveTo(-.10, .055); pennantShape.lineTo(.10, .055); pennantShape.lineTo(0, -.075); pennantShape.closePath();
  for (const [name, x, material] of [['coral', -.46, mat.coral], ['leaf', 0, mat.green], ['blue', .46, mat.blue]]) {
    const pennant = new THREE.Mesh(new THREE.ShapeGeometry(pennantShape), material);
    pennant.name = `visitor-welcome-pennant-${name}`;
    pennant.position.set(x, 2.24, -1.924); pennant.userData.noOutline = true; pennant.layers.set(1); root.add(pennant);
    const pin = new THREE.Mesh(new THREE.SphereGeometry(.026, 10, 8), M.brass);
    pin.name = `visitor-welcome-pennant-pin-${name}`;
    pin.position.set(x, 2.365, -1.90); pin.castShadow = true; pin.userData.noOutline = true; pin.layers.set(1); root.add(pin);
  }
  // A child-scale backpack beside the waiting bench adds a warm foreground layer.
  box('visitor-student-backpack-body', .29, .34, .18, mat.blue, .96, .18, -.55);
  box('visitor-student-backpack-pocket', .21, .14, .035, mat.coral, .96, .17, -.435);
  box('visitor-student-backpack-flap', .25, .065, .045, mat.green, .96, .32, -.435);
  box('visitor-student-backpack-strap-left', .035, .25, .025, M.brass, .85, .21, -.50);
  box('visitor-student-backpack-strap-right', .035, .25, .025, M.brass, 1.07, .21, -.50);
  const backpackHandle = new THREE.Mesh(new THREE.TorusGeometry(.075, .016, 8, 14, Math.PI), paleOakMid);
  backpackHandle.name = 'visitor-student-backpack-handle';
  backpackHandle.position.set(.96, .40, -.55); backpackHandle.rotation.z = Math.PI; backpackHandle.castShadow = true; backpackHandle.userData.noOutline = true; backpackHandle.layers.set(1); root.add(backpackHandle);
  // A school bell silhouette is an audio/visual cue; sound is played on the learner's request.
  const bell = new THREE.Group();
  bell.position.set(0, 1.65, -1.94);
  root.add(bell);
  const bellBody = new THREE.Mesh(new THREE.SphereGeometry(.22, 18, 12, 0, Math.PI * 2, 0, Math.PI * .63), mat.trim);
  bellBody.rotation.x = Math.PI;
  bell.add(bellBody);
  box('bell-clapper', .10, .10, .10, mat.coral, 0, -.20, 0, bell);
  const bellHit = new THREE.Mesh(new THREE.SphereGeometry(.29, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.001, depthWrite: false }));
  bellHit.position.copy(bell.position); bellHit.userData.noOutline = true; root.add(bellHit);
  const bellTarget = ctx.registerInteract(bellHit, {
    id: 'visitor-school-bell', label: 'Hear the school bell', location: 'visitor', range: 4.4, disabled: true,
    gaAction: () => ctx.academy?.api?.state?.().stage === 'visitor-clues' ? 'hear-school-bell'
      : null,
    onUse: () => ctx.onVisitorSceneAction?.('hear-school-bell')
  });
  const announcementHit = new THREE.Mesh(new THREE.PlaneGeometry(.64, .36), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.001, depthWrite: false, side: THREE.DoubleSide }));
  announcementHit.position.set(-.66, 1.94, -1.90); announcementHit.userData.noOutline = true; root.add(announcementHit);
  const announcementTarget = ctx.registerInteract(announcementHit, {
    id: 'visitor-announcement-board', label: 'Start the school announcement', location: 'visitor', range: 4.4, disabled: true,
    gaAction: () => ctx.academy?.api?.state?.().stage === 'visitor-complete' ? 'start-listening-main-topic' : null,
    onUse: () => ctx.onVisitorSceneAction?.('start-listening-main-topic')
  });
  box('entrance-counter', 1.18, .10, .52, mat.dark, 0, .76, -.95);
  for (const x of [-.48, .48]) box(`counter-leg-${x}`, .07, .68, .07, mat.trim, x, .34, -.95);
  box('counter-front-panel', .98, .34, .05, paleOak, 0, .51, -.68);
  box('counter-drawer', .38, .13, .04, paleOakMid, 0, .65, -.65);
  const counterKnob = new THREE.Mesh(new THREE.SphereGeometry(.027, 12, 8), M.brass);
  counterKnob.position.set(0, .65, -.62); counterKnob.castShadow = true; counterKnob.userData.noOutline = true; counterKnob.layers.set(1); root.add(counterKnob);
  // Familiar paper, pencil and welcome folders add the small authored details seen around the Cozy Room desk.
  box('welcome-register-paper', .34, .018, .24, M.paper, -.23, .824, -.94);
  box('welcome-register-cover', .27, .035, .20, mat.coral, .22, .836, -.94);
  box('welcome-register-pages', .24, .016, .18, M.paper, .22, .862, -.94);
  const pencil = box('welcome-desk-pencil', .28, .025, .035, M.brass, .02, .83, -.73);
  pencil.rotation.y = -.10;
  // A real lunch-prep prop makes the tempting but irrelevant role choice inspectable in-world.
  box('visitor-lunch-tray', .34, .035, .25, mat.blue, .47, .835, -.92);
  box('visitor-lunch-tray-liner', .26, .012, .18, mat.paper, .47, .86, -.92);
  const lunchFruit = new THREE.Mesh(new THREE.SphereGeometry(.055, 12, 10), mat.coral);
  lunchFruit.name = 'visitor-lunch-apple'; lunchFruit.position.set(.42, .915, -.91); lunchFruit.castShadow = true; lunchFruit.userData.noOutline = true; lunchFruit.layers.set(1); root.add(lunchFruit);
  const lunchCup = new THREE.Mesh(new THREE.CylinderGeometry(.035, .04, .075, 12), mat.green);
  lunchCup.name = 'visitor-lunch-cup'; lunchCup.position.set(.53, .90, -.92); lunchCup.castShadow = true; lunchCup.userData.noOutline = true; lunchCup.layers.set(1); root.add(lunchCup);
  // A woven runner, waiting bench and potted foliage make the entrance read as a lived-in school space.
  box('visitor-runner-rug', 1.10, .035, .90, M.rugMint, .72, .018, -.10);
  box('waiting-bench-seat-edge', 1.04, .10, .42, paleOakMid, 1.30, .47, -.72);
  box('waiting-bench-seat', .98, .16, .40, M.duvet, 1.30, .57, -.72);
  box('waiting-bench-back-frame', 1.04, .48, .09, paleOak, 1.30, .79, -1.00);
  box('waiting-bench-back-cushion', .92, .34, .10, M.rugMint, 1.30, .82, -.94);
  for (const x of [.90, 1.70]) box(`waiting-bench-leg-${x}`, .07, .42, .07, paleOakMid, x, .21, -.72);
  box('waiting-bench-pillow', .28, .20, .12, M.pillow, 1.53, .82, -.84);
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(.13, .10, .22, 16), new THREE.MeshStandardMaterial({ color: 0x9a72bd, roughness: .62, map: ctx.textureLib.get('ceramic').map }));
  pot.position.set(-1.48, .12, -1.18); pot.castShadow = true; pot.receiveShadow = true; pot.userData.noOutline = true; pot.layers.set(1); root.add(pot);
  const soil = new THREE.Mesh(new THREE.CylinderGeometry(.095, .095, .018, 16), new THREE.MeshStandardMaterial({ color: 0x4a3428, roughness: .95 }));
  soil.position.set(-1.48, .24, -1.18); soil.userData.noOutline = true; soil.layers.set(1); root.add(soil);
  for (let i = 0; i < 7; i++) {
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 10), i % 2 ? M.leaf : M.leafDark);
    const angle = i * Math.PI * 2 / 7;
    leaf.position.set(-1.48 + Math.cos(angle) * .10, .40 + (i % 3) * .05, -1.18 + Math.sin(angle) * .10);
    leaf.scale.set(.055, .22 + (i % 2) * .04, .052); leaf.rotation.z = Math.cos(angle) * -.35; leaf.castShadow = true; leaf.userData.noOutline = true; leaf.layers.set(1); root.add(leaf);
  }
  box('welcome-mat', 1.08, .035, .65, mat.blue, 0, .015, 1.02);
  box('welcome-mat-mark', .52, .04, .08, mat.trim, 0, .043, .82);
  const fill = new THREE.HemisphereLight(0xfff4df, 0x8a6854, 0.24);
  fill.position.set(0, 2.4, 0);
  root.add(fill);
  const entranceLight = new THREE.PointLight(0xffe1b9, 5, 5.5, 2);
  entranceLight.position.set(0, 2.15, .3);
  root.add(entranceLight);
  const visitorGuideTargets = new Map();
  const visitorGuidePins = new Map();
  const visitorGuideFeedback = new Map();
  let visitorGuideStage = '';
  const addVisitorTarget = (id, x, y, z, w, h, rotationX = 0) => {
    const hit = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.001, depthWrite: false, side: THREE.DoubleSide }));
    // Leave raycast targets on Three's default layer 0; the game interaction raycaster uses layer 0.
    hit.position.set(x, y, z); hit.rotation.x = rotationX; hit.userData.noOutline = true; root.add(hit);
    visitorGuideTargets.set(id, ctx.registerInteract(hit, {
      id: `visitor-guide-world-${id}`, label: `Inspect ${id.replaceAll('-', ' ')} in the visitor hall`, location: 'visitor', range: 4.4,
      disabled: true,
      gaAction: () => visitorGuideStage === 'visitor-clues'
        ? id === 'evidence-new-student' ? 'select-visitor-badge' : id === 'evidence-garden-map' ? 'select-campus-map' : id === 'evidence-class-banner' ? 'select-visitor-flag' : id === 'role-lunch' ? 'select-visitor-lunch' : null
        : visitorGuideStage === 'visitor-predict'
          ? id === 'evidence-garden-map' ? 'predict-school-tour' : id === 'evidence-class-banner' ? 'predict-visitor-assembly' : id === 'role-lunch' ? 'predict-visitor-lunch' : null
        : visitorGuideStage === 'grammar-guided-ready' && id === 'role-guide' ? 'inspect-one-guide-at-the-door-scene'
        : null,
      onUse: () => visitorGuideStage === 'visitor-clues'
        ? id === 'evidence-new-student' ? ctx.onVisitorSceneAction?.('select-visitor-badge', id) : id === 'evidence-garden-map' ? ctx.onVisitorSceneAction?.('select-campus-map', id) : id === 'evidence-class-banner' ? ctx.onVisitorSceneAction?.('select-visitor-flag', id) : id === 'role-lunch' ? ctx.onVisitorSceneAction?.('select-visitor-lunch', id) : null
        : visitorGuideStage === 'visitor-predict'
          ? id === 'evidence-garden-map' ? ctx.onVisitorSceneAction?.('predict-school-tour', id) : id === 'evidence-class-banner' ? ctx.onVisitorSceneAction?.('predict-visitor-assembly', id) : id === 'role-lunch' ? ctx.onVisitorSceneAction?.('predict-visitor-lunch', id) : null
        : ctx.onVisitorGuideClueTap?.(id)
    }));
    const pin = new THREE.Mesh(new THREE.SphereGeometry(.027, 10, 8), M.brass.clone());
    pin.name = `visitor-guide-feedback-${id}`; pin.position.set(x + .16, y + .14, z + .025); pin.userData.noOutline = true; pin.layers.set(1); root.add(pin);
    visitorGuidePins.set(id, pin);
  };
  addVisitorTarget('role-guide', .80, 1.58, -1.90, .72, .96);
  addVisitorTarget('role-flag', 0, 2.23, -1.90, 1.30, .34);
  addVisitorTarget('role-lunch', .47, .94, -.58, .38, .34);
  addVisitorTarget('evidence-new-student', .80, 1.58, -1.90, .72, .96);
  addVisitorTarget('evidence-garden-map', -.82, 1.56, -1.90, 1.40, 1.05);
  addVisitorTarget('evidence-class-banner', 0, 2.23, -1.90, 1.30, .34);
  const visitorRevisionTargets = new Map();
  const visitorRevisionMarkers = new Map();
  const visitorRevisionFeedback = new Map();
  const visitorRevisionChoices = [
    { action: 'inspect-visitor-guide-draft-checklist', stage: 'writing-revision-guided-ready', label: 'Inspect the visitor route map', x: -.82, y: 1.56, z: -1.88, w: 1.40, h: 1.05, correct: true },
    { action: 'choose-library-before-hall-mismatch', stage: 'writing-revision-guided-mismatch', label: 'Draft says library first', x: -.72, y: 1.46, z: -1.88, w: .54, h: .24, correct: true },
    { action: 'choose-welcome-wording-mismatch', stage: 'writing-revision-guided-mismatch', label: 'Visitor badge wording', x: .80, y: 1.58, z: -1.88, w: .72, h: .96, correct: false },
    { action: 'revise-route-to-hall-first', stage: 'writing-revision-guided-change', label: 'Set assembly hall as first stop', x: -.84, y: 1.70, z: -1.88, w: .82, h: .22, correct: true },
    { action: 'keep-library-first-route', stage: 'writing-revision-guided-change', label: 'Keep library as first stop', x: -.72, y: 1.46, z: -1.88, w: .54, h: .24, correct: false },
    { action: 'choose-checklist-evidence-reason', stage: 'writing-revision-guided-reason', label: 'Use the visitor checklist', x: -.23, y: .84, z: -.92, w: .38, h: .25, correct: true },
    { action: 'choose-guess-reason-for-visitor-route', stage: 'writing-revision-guided-reason', label: 'Guess a new route', x: .02, y: .84, z: -.72, w: .34, h: .10, correct: false },
  ];
  for (const choice of visitorRevisionChoices) {
    const hit = new THREE.Mesh(new THREE.PlaneGeometry(choice.w, choice.h), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.001, depthWrite: false, side: THREE.DoubleSide }));
    hit.name = `visitor-revision-hit-${choice.action}`; hit.position.set(choice.x, choice.y, choice.z); hit.userData.noOutline = true; root.add(hit);
    visitorRevisionTargets.set(choice.action, ctx.registerInteract(hit, {
      id: `visitor-revision-world-${choice.action}`, label: choice.label, location: 'visitor', range: 4.4, disabled: true,
      gaAction: () => visitorGuideStage === choice.stage ? choice.action : null,
      onUse: () => ctx.onVisitorRevisionTap?.(choice.action)
    }));
    const marker = new THREE.Mesh(new THREE.TorusGeometry(.072, .012, 8, 16), new THREE.MeshBasicMaterial({ color: choice.correct ? 0x9df3a8 : 0xff9b83, transparent: true, opacity: .96 }));
    marker.name = `visitor-revision-marker-${choice.action}`; marker.position.set(choice.x, choice.y + Math.min(.13, choice.h * .40), choice.z + .025); marker.userData.noOutline = true; marker.layers.set(1); marker.visible = false; root.add(marker);
    visitorRevisionMarkers.set(choice.action, marker);
  }
  ctx.setVisitorGuideStage = (stage, selected = []) => {
    if (visitorGuideStage !== stage) { visitorGuideFeedback.clear(); visitorRevisionFeedback.clear(); }
    visitorGuideStage = stage;
    const roleStage = stage === 'visitor-guide-role';
    const evidenceStage = stage === 'visitor-guide-evidence';
    const visitorClueStage = stage === 'visitor-clues';
    const visitorPredictionStage = stage === 'visitor-predict';
    const grammarGuideStage = stage === 'grammar-guided-ready';
    bellTarget.disabled = stage !== 'visitor-clues';
    announcementTarget.disabled = stage !== 'visitor-complete';
    for (const [id, target] of visitorGuideTargets) {
      target.disabled = visitorClueStage ? !['evidence-new-student', 'evidence-garden-map', 'evidence-class-banner', 'role-lunch'].includes(id)
        : visitorPredictionStage ? !['evidence-garden-map', 'evidence-class-banner', 'role-lunch'].includes(id)
        : grammarGuideStage ? id !== 'role-guide'
        : roleStage ? !id.startsWith('role-')
        : evidenceStage ? !id.startsWith('evidence-') : true;
    }
    for (const [id, pin] of visitorGuidePins) {
      const feedback = visitorGuideFeedback.get(id);
      const chosen = selected.includes(id);
      pin.visible = (roleStage && id.startsWith('role-') || evidenceStage && id.startsWith('evidence-') || visitorClueStage || visitorPredictionStage || stage === 'visitor-complete') && (feedback !== undefined || chosen);
      pin.material.color.set(feedback === false ? 0xd45c55 : chosen || feedback === true ? 0x3f9a69 : 0xa88957);
      pin.material.emissive?.set(feedback === false ? 0x5a1d1b : chosen || feedback === true ? 0x174d31 : 0x000000);
      pin.scale.setScalar(feedback !== undefined || chosen ? 1.45 : 1);
    }
    for (const choice of visitorRevisionChoices) {
      const target = visitorRevisionTargets.get(choice.action);
      const marker = visitorRevisionMarkers.get(choice.action);
      const active = stage === choice.stage;
      target.disabled = !active;
      marker.visible = active || stage === 'writing-revision-guided-complete' && (choice.action === 'revise-route-to-hall-first' || choice.action === 'choose-checklist-evidence-reason');
      const feedback = visitorRevisionFeedback.get(choice.action);
      if (stage === 'writing-revision-guided-complete' && marker.visible || feedback === true) marker.material.color.set(0x9df3a8);
      else if (feedback === false) marker.material.color.set(0xff6d63);
      else marker.material.color.set(choice.correct ? 0x9df3a8 : 0xff9b83);
    }
  };
  ctx.setVisitorRevisionFeedback = (action, correct) => {
    visitorRevisionFeedback.set(action, !!correct);
    const marker = visitorRevisionMarkers.get(action);
    if (!marker) return;
    marker.material.color.set(correct ? 0x9df3a8 : 0xff6d63);
    marker.scale.setScalar(correct ? 1.35 : 1.15);
  };
  ctx.setVisitorGuideFeedback = (id, correct) => {
    const pin = visitorGuidePins.get(id);
    if (!pin) return;
    visitorGuideFeedback.set(id, !!correct);
    pin.material.color.set(correct ? 0x3f9a69 : 0xd45c55);
    pin.material.emissive?.set(correct ? 0x174d31 : 0x5a1d1b);
    pin.scale.setScalar(1.45);
  };
  ctx.addColliderBox(new THREE.Box3(new THREE.Vector3(-.62, 0, -1.24), new THREE.Vector3(.62, .86, -.65)));
  return root;
}
