import * as THREE from 'three';
import kit from './kit.js';

/** Classroom extension of the Cozy Room art set: shared wood, plaster, paper and soft warm lighting. */
export function buildClassroom(ctx) {
  const { materials: M, textureLib } = ctx;
  const root = new THREE.Group();
  root.name = 'classroom-scene';
  ctx.scene.add(root);
  const oakTexture = textureLib.get('wood', { color: '#d3b58c', contrast: 0.58 });
  const oakMidTexture = textureLib.get('wood', { color: '#bfa077', contrast: 0.62 });
  const classroomOak = (texture, roughness) => new THREE.MeshStandardMaterial({
    color: 0xffffff, map: texture.map.clone(), normalMap: texture.normalMap.clone(),
    normalScale: new THREE.Vector2(0.42, 0.42), roughness, metalness: 0, envMapIntensity: 0.55
  });
  const paleOak = classroomOak(oakTexture, 0.44);
  const paleOakMid = classroomOak(oakMidTexture, 0.50);
  const plaster = M.wall.clone(); plaster.color.set(0xf6ead7);
  const plasterBlue = M.wall.clone(); plasterBlue.color.set(0xc4dce7);
  const chalk = new THREE.MeshStandardMaterial({ color: 0x315348, roughness: 0.94, map: textureLib.get('fabric').map });
  const woodEdge = paleOakMid;
  const boardWood = paleOak;
  const paper = M.paper;
  const softBlue = new THREE.MeshStandardMaterial({ color: 0xa8d7e4, roughness: 0.85 });
  const coral = new THREE.MeshStandardMaterial({ color: 0xd88369, roughness: 0.74 });
  const mint = new THREE.MeshStandardMaterial({ color: 0x7fbaa3, roughness: 0.76 });
  const addBox = (name, w, h, d, material, x, y, z, parent = root, radius = 0.045) => {
    const mesh = kit.mesh(kit.rboxGeo(w, h, d, Math.min(radius, w * 0.08, h * 0.18, d * 0.08), 2), material, { pos: [x, y, z], parent, name });
    mesh.userData.noOutline = true;
    mesh.layers.set(1);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  };

  // Keep the same room proportions and warm textured timber floor as the original bedroom.
  addBox('classroom-floor', 4.2, 0.14, 4.6, M.floor, 0, -0.07, 0, root, 0.02);
  addBox('classroom-back-wall', 4.2, 2.55, 0.14, plaster, 0, 1.24, -2.23, root, 0.01);
  addBox('classroom-left-wall', 0.14, 2.55, 4.6, plasterBlue, -2.03, 1.24, 0, root, 0.01);
  addBox('classroom-right-wall', 0.14, 2.55, 4.6, plaster, 2.03, 1.24, 0, root, 0.01);
  // Timber skirting and crown moulding echo the bedroom's detailed trim.
  addBox('classroom-back-baseboard', 4.08, 0.14, 0.055, M.trimWarm, 0, 0.08, -2.13);
  addBox('classroom-left-baseboard', 0.055, 0.14, 4.42, M.trimWarm, -1.94, 0.08, 0);
  addBox('classroom-right-baseboard', 0.055, 0.14, 4.42, M.trimWarm, 1.94, 0.08, 0);
  addBox('classroom-back-crown', 4.1, 0.09, 0.075, M.trim, 0, 2.44, -2.13);
  addBox('classroom-left-crown', 0.075, 0.09, 4.48, M.trim, -1.94, 2.44, 0);
  addBox('classroom-right-crown', 0.075, 0.09, 4.48, M.trim, 1.94, 2.44, 0);

  // A framed, inset chalkboard with a real timber ledge replaces the flat black panel.
  addBox('classroom-board-shadow', 2.86, 1.22, 0.10, woodEdge, 0, 1.61, -2.105);
  addBox('classroom-board-frame', 2.78, 1.14, 0.08, boardWood, 0, 1.61, -2.035);
  addBox('classroom-board', 2.54, 0.90, 0.035, chalk, 0, 1.63, -1.978);
  addBox('chalk-tray', 2.62, 0.055, 0.14, paleOak, 0, 1.03, -1.94);
  addBox('chalk-stick', 0.24, 0.028, 0.035, paper, -0.78, 1.076, -1.93, root, 0.008);
  addBox('board-heading-line', 1.48, 0.035, 0.014, paper, 0, 1.91, -1.952, root, 0.008);
  // Three pinned classroom cue cards, layered like the bedroom's framed wall art.
  const cardXs = [-0.77, 0, 0.77];
  const cardMats = [softBlue, coral, mint];
  const genericBoardCardDecorations = [];
  cardXs.forEach((x, i) => {
    genericBoardCardDecorations.push(addBox(`board-card-shadow-${i}`, 0.60, 0.38, 0.028, paleOakMid, x, 1.58, -1.951));
    genericBoardCardDecorations.push(addBox(`board-card-${i}`, 0.55, 0.34, 0.018, cardMats[i], x, 1.58, -1.929));
    genericBoardCardDecorations.push(addBox(`board-card-line-a-${i}`, 0.30, 0.022, 0.012, paper, x, 1.64, -1.915, root, 0.006));
    genericBoardCardDecorations.push(addBox(`board-card-line-b-${i}`, 0.23, 0.018, 0.012, paper, x, 1.55, -1.915, root, 0.006));
    const pin = new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 8), M.brass);
    pin.position.set(x, 1.73, -1.906); pin.castShadow = true; pin.userData.noOutline = true; pin.layers.set(1); root.add(pin); genericBoardCardDecorations.push(pin);
  });

  // The board doubles as a school-intercom dispatch station: topic answers route into
  // meaningful, recognizable places in the school world rather than only a text menu.
  const topicRouteTargets = [];
  const topicRoutePins = [];
  const topicRouteNames = ['assembly', 'library', 'lunch'];
  const topicRouteMaterials = [coral, softBlue, mint];
  const assemblyPole = addBox('topic-assembly-flag-pole', 0.024, 0.20, 0.018, paleOakMid, -0.77, 1.58, -1.901, root, 0.008);
  assemblyPole.rotation.z = 0.08;
  const assemblyFlag = addBox('topic-assembly-flag', 0.16, 0.10, 0.014, coral, -0.68, 1.64, -1.900, root, 0.006);
  const topicBookMaterials = [coral, softBlue, mint];
  const topicBooks = topicBookMaterials.map((material, index) => addBox(`topic-library-book-${index}`, 0.095, 0.18, 0.045, material,
    -0.09 + index * 0.10, 1.58, -1.900, root, 0.009));
  const topicLunchPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.018, 18), paper);
  topicLunchPlate.position.set(0.77, 1.51, -1.900); topicLunchPlate.userData.noOutline = true; topicLunchPlate.layers.set(1); root.add(topicLunchPlate);
  const topicLunchBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.05, 0.07, 16), M.trimWarm);
  topicLunchBowl.position.set(0.77, 1.56, -1.895); topicLunchBowl.userData.noOutline = true; topicLunchBowl.layers.set(1); root.add(topicLunchBowl);
  topicRouteNames.forEach((topic, index) => {
    const x = cardXs[index];
    const hit = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.30), new THREE.MeshBasicMaterial({
      color: 0xffffff, transparent: true, opacity: 0.001, depthWrite: false, side: THREE.DoubleSide
    }));
    hit.position.set(x, 1.58, -1.885); hit.userData.noOutline = true; root.add(hit);
    const item = ctx.registerInteract(hit, {
      id: `topic-route-${topic}`, label: `Route announcement to ${topic}`, location: 'classroom', range: 4.2,
      disabled: true,
      gaAction: () => {
        const stage = ctx.academy?.api?.state?.().stage;
        return stage === 'match-event' ? `choose-${topic}`
          : stage === 'match-evidence' ? ({ assembly: 'choose-flag-evidence', library: 'choose-book-evidence', lunch: 'choose-tray-evidence' })[topic]
          : stage === 'classroom-clues' ? ({ assembly: 'select-national-day-flag', library: 'select-library-books' })[topic]
          : stage === 'classroom-predict' ? ({ assembly: 'predict-assembly', library: 'predict-quiet-reading' })[topic]
          : stage === 'listening-topic-answer' ? `pick-topic-${topic}` : null;
      },
      onUse: () => ctx.onTopicDispatchTap?.(topic)
    });
    topicRouteTargets.push({ item, topic });
    const routePin = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 10), topicRouteMaterials[index].clone());
    routePin.position.set(x + 0.23, 1.73, -1.883); routePin.userData.noOutline = true; routePin.layers.set(1); root.add(routePin);
    topicRoutePins.push(routePin);
  });
  ctx.setTopicDispatchReady = (ready) => {
    const stage = ctx.academy?.api?.state?.().stage;
    const classroomStage = stage === 'classroom-clues' || stage === 'classroom-predict';
    for (const { item, topic } of topicRouteTargets) item.disabled = !ready || (classroomStage && topic === 'lunch');
  };
  const classroomNextTarget = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.34), new THREE.MeshBasicMaterial({
    color: 0xffffff, transparent: true, opacity: 0.001, depthWrite: false, side: THREE.DoubleSide
  }));
  classroomNextTarget.position.set(0, 1.18, -1.88); classroomNextTarget.userData.noOutline = true; root.add(classroomNextTarget);
  const classroomNextAction = ctx.registerInteract(classroomNextTarget, {
    id: 'classroom-prediction-start', label: 'Open the next classroom prediction', location: 'classroom', range: 4.2,
    disabled: true,
    gaAction: () => ctx.academy?.api?.state?.().stage === 'complete' ? 'start-classroom-prediction' : null,
    onUse: () => ctx.onStartClassroomPrediction?.()
  });
  ctx.setClassroomNextReady = (ready) => { classroomNextAction.disabled = !ready; };
  ctx.setTopicDispatchFeedback = (topic, correct) => {
    const index = topicRouteNames.indexOf(topic);
    if (index < 0) return;
    const pin = topicRoutePins[index];
    pin.material.color.set(correct ? 0x3f9a69 : 0xd45c55);
    pin.material.emissive?.set(correct ? 0x174d31 : 0x5a1d1b);
    pin.scale.setScalar(1.55);
    pin.userData.feedbackUntil = ctx.time + 0.7;
  };
  ctx.onFrame((_dt, time) => {
    topicRoutePins.forEach((pin, index) => {
      if (!pin.userData.feedbackUntil) return;
      if (time < pin.userData.feedbackUntil) {
        pin.scale.setScalar(1.2 + Math.sin(time * 18) * 0.18);
      } else {
        pin.scale.setScalar(1);
        pin.material.color.copy(topicRouteMaterials[index].color);
        pin.material.emissive?.set(0x000000);
        pin.userData.feedbackUntil = 0;
      }
    });
  });

  // L005 turns repeated listening into a two-slot school-day plan. The learner
  // places the heard time, then the heard location; the completed board is visible.
  const detailBoard = new THREE.Group();
  detailBoard.name = 'school-announcement-detail-plan';
  detailBoard.visible = false;
  root.add(detailBoard);
  addBox('detail-plan-board-frame', 2.02, 0.82, 0.055, paleOakMid, 0, 1.57, -1.845, detailBoard);
  addBox('detail-plan-board-paper', 1.90, 0.70, 0.018, paper, 0, 1.57, -1.808, detailBoard);

  const detailCardMaterial = (label, background, textColor = '#23344d', fontScale = 1) => {
    const canvas = document.createElement('canvas');
    canvas.width = 512; canvas.height = 192;
    const context = canvas.getContext('2d');
    context.fillStyle = background; context.fillRect(0, 0, canvas.width, canvas.height);
    context.strokeStyle = '#8a6946'; context.lineWidth = 10; context.strokeRect(5, 5, 502, 182);
    context.fillStyle = textColor; context.font = `700 ${Math.round((label.includes('\n') ? 60 : 58) * fontScale)}px Quicksand, Arial, sans-serif`;
    context.textAlign = 'center'; context.textBaseline = 'middle';
    const lines = label.split('\n');
    lines.forEach((line, index) => context.fillText(line, 256, lines.length === 1 ? 98 : 60 + index * 72, 470));
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    return new THREE.MeshStandardMaterial({ map, roughness: 0.78, metalness: 0 });
  };
  const portraitCardMaterial = (label, background, textColor = '#23344d') => {
    const canvas = document.createElement('canvas');
    canvas.width = 256; canvas.height = 288;
    const context = canvas.getContext('2d');
    context.fillStyle = background; context.fillRect(0, 0, canvas.width, canvas.height);
    context.strokeStyle = '#8a6946'; context.lineWidth = 8; context.strokeRect(4, 4, 248, 280);
    const words = String(label || '').split(/\s+/).filter(Boolean);
    const lines = [];
    let line = '';
    context.font = '700 30px Quicksand, Arial, sans-serif';
    for (const word of words) {
      const candidate = line ? `${line} ${word}` : word;
      if (line && context.measureText(candidate).width > 218) { lines.push(line); line = word; }
      else line = candidate;
    }
    if (line) lines.push(line);
    const lineHeight = 36;
    const startY = (canvas.height - lines.length * lineHeight) / 2 + lineHeight / 2;
    context.fillStyle = textColor; context.textAlign = 'center'; context.textBaseline = 'middle';
    lines.forEach((text, index) => context.fillText(text, 128, startY + index * lineHeight, 218));
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    return new THREE.MeshStandardMaterial({ map, roughness: 0.78, metalness: 0 });
  };
  const slotTime = new THREE.Mesh(new THREE.PlaneGeometry(0.80, 0.20), detailCardMaterial('WHEN · ?', '#d9e9ee'));
  slotTime.position.set(-0.48, 1.79, -1.788); slotTime.userData.noOutline = true; slotTime.layers.set(1); detailBoard.add(slotTime);
  const slotPlace = new THREE.Mesh(new THREE.PlaneGeometry(0.80, 0.20), detailCardMaterial('WHERE · ?', '#dcebdd'));
  slotPlace.position.set(0.48, 1.79, -1.788); slotPlace.userData.noOutline = true; slotPlace.layers.set(1); detailBoard.add(slotPlace);
  const slotItem = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.20), detailCardMaterial('BRING · ?', '#f0dfd4'));
  slotItem.position.set(0.62, 1.79, -1.788); slotItem.userData.noOutline = true; slotItem.layers.set(1); slotItem.visible = false; detailBoard.add(slotItem);
  const wideSlotGeometry = slotTime.geometry;
  const transferSlotGeometry = slotItem.geometry;
  const detailSlotMaps = {
    timeBlank: slotTime.material.map,
    placeBlank: slotPlace.material.map,
    timeNine: detailCardMaterial('WHEN\n9 o’clock', '#f4e3ad').map,
    placeHall: detailCardMaterial('WHERE\nMain hall', '#bfe1c9').map,
    transferTimeBlank: detailCardMaterial('WHEN · ?', '#d9e9ee').map,
    transferPlaceBlank: detailCardMaterial('WHERE · ?', '#dcebdd').map,
    transferItemBlank: detailCardMaterial('BRING · ?', '#f0dfd4').map,
    transferTimeTen: detailCardMaterial('WHEN\n10 a.m.', '#f4e3ad').map,
    transferPlaceGarden: detailCardMaterial('WHERE\nGarden', '#bfe1c9').map,
    transferItemBanner: detailCardMaterial('BRING\nBanner', '#ead0df').map
  };
  const detailOptions = { time: [], place: [] };
  const timeCards = [
    { value: '8', label: '8 o’clock', action: 'pick-time-eight' },
    { value: '9', label: '9 o’clock', action: 'pick-time-nine' },
    { value: '10', label: '10 o’clock', action: 'pick-time-ten' }
  ];
  const placeCards = [
    { value: 'classroom', label: 'Classroom', action: 'pick-place-classroom' },
    { value: 'hall', label: 'Main hall', action: 'pick-place-main-hall' },
    { value: 'library', label: 'Library', action: 'pick-place-library' }
  ];
  const buildDetailCards = (kind, cards, color) => cards.forEach((data, index) => {
    const x = [-0.62, 0, 0.62][index];
    const card = addBox(`detail-${kind}-${data.value}-card`, 0.55, 0.29, 0.028,
      detailCardMaterial(data.label, color), x, 1.48, -1.786, detailBoard, 0.018);
    const target = new THREE.Mesh(new THREE.PlaneGeometry(0.53, 0.27), new THREE.MeshBasicMaterial({
      color: 0xffffff, transparent: true, opacity: 0.001, depthWrite: false, side: THREE.DoubleSide
    }));
    target.position.set(x, 1.48, -1.765); target.userData.noOutline = true; detailBoard.add(target);
    const pin = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 8), M.brass.clone());
    pin.position.set(x + 0.22, 1.60, -1.760); pin.userData.noOutline = true; pin.layers.set(1); detailBoard.add(pin);
    const item = ctx.registerInteract(target, {
      id: `detail-${kind}-${data.value}`, label: `Place ${data.label} in the ${kind} slot`, location: 'classroom',
      range: 4.2, disabled: true, onUse: () => ctx.onListeningDetailTap?.(kind, data.value)
    });
    detailOptions[kind].push({ data, card, item, pin, neutral: pin.material.color.clone() });
  });
  buildDetailCards('time', timeCards, '#e8ddc9');
  buildDetailCards('place', placeCards, '#d9e5dc');
  const transferOptions = { time: [], place: [], item: [] };
  const buildTransferCards = (kind, cards, color) => cards.forEach((data, index) => {
    const x = [-0.62, 0, 0.62][index];
    const card = addBox(`transfer-${kind}-${data.value}-card`, 0.55, 0.29, 0.028,
      detailCardMaterial(data.label, color), x, 1.48, -1.786, detailBoard, 0.018);
    const target = new THREE.Mesh(new THREE.PlaneGeometry(0.53, 0.27), new THREE.MeshBasicMaterial({
      color: 0xffffff, transparent: true, opacity: 0.001, depthWrite: false, side: THREE.DoubleSide
    }));
    target.position.set(x, 1.48, -1.765); target.userData.noOutline = true; detailBoard.add(target);
    const pin = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 8), M.brass.clone());
    pin.name = `transfer-${kind}-${data.value}-feedback-pin`;
    pin.position.set(x + 0.22, 1.60, -1.760); pin.userData.noOutline = true; pin.layers.set(1); detailBoard.add(pin);
    const item = ctx.registerInteract(target, {
      id: `transfer-${kind}-${data.value}`, label: `Place ${data.label} in the ${kind} slot`, location: 'classroom',
      range: 4.2, disabled: true, onUse: () => ctx.onListeningTransferTap?.(kind, data.value)
    });
    transferOptions[kind].push({ data, card, item, pin, neutral: pin.material.color.clone() });
  });
  buildTransferCards('time', [
    { value: '10', label: '10 in the morning' }, { value: '9', label: '9 in the morning' }, { value: '11', label: '11 in the morning' }
  ], '#e8ddc9');
  buildTransferCards('place', [
    { value: 'garden', label: 'School garden' }, { value: 'hall', label: 'Main hall' }, { value: 'classroom', label: 'Classroom' }
  ], '#d9e5dc');
  buildTransferCards('item', [
    { value: 'banner', label: 'Blue class banner' }, { value: 'notebook', label: 'Notebook' }, { value: 'lunch-tray', label: 'Lunch tray' }
  ], '#e8d9e5');
  ctx.setListeningDetailStage = (stage) => {
    const isTime = stage === 'listening-details-time';
    const isPlace = stage === 'listening-details-place';
    const isComplete = stage === 'listening-details-complete';
    const isTransferTime = stage === 'listening-transfer-time';
    const isTransferPlace = stage === 'listening-transfer-place';
    const isTransferItem = stage === 'listening-transfer-item';
    const isTransferComplete = stage === 'listening-transfer-complete';
    const isTransfer = isTransferTime || isTransferPlace || isTransferItem || isTransferComplete;
    detailBoard.visible = isTime || isPlace || isComplete || isTransfer;
    slotItem.visible = isTransfer;
    for (const [kind, rows] of Object.entries(detailOptions)) {
      const active = kind === 'time' ? isTime : isPlace;
      for (const row of rows) {
        row.card.visible = active;
        row.pin.visible = active;
        row.item.disabled = !active;
      }
    }
    if (isTime) {
      slotTime.material.map = detailSlotMaps.timeBlank;
      slotPlace.material.map = detailSlotMaps.placeBlank;
    } else if (isPlace || isComplete) {
      slotTime.material.map = detailSlotMaps.timeNine;
      slotPlace.material.map = isComplete ? detailSlotMaps.placeHall : detailSlotMaps.placeBlank;
    }
    for (const [kind, rows] of Object.entries(transferOptions)) {
      const active = kind === 'time' ? isTransferTime : kind === 'place' ? isTransferPlace : isTransferItem;
      for (const row of rows) {
        row.card.visible = active;
        row.pin.visible = active;
        row.item.disabled = !active;
      }
    }
    if (isTransfer) {
      slotTime.position.x = -0.62; slotPlace.position.x = 0; slotItem.position.x = 0.62;
      slotTime.geometry = transferSlotGeometry; slotPlace.geometry = transferSlotGeometry;
      slotTime.material.map = isTransferPlace || isTransferItem || isTransferComplete ? detailSlotMaps.transferTimeTen : detailSlotMaps.transferTimeBlank;
      slotPlace.material.map = isTransferItem || isTransferComplete ? detailSlotMaps.transferPlaceGarden : detailSlotMaps.transferPlaceBlank;
      slotItem.material.map = isTransferComplete ? detailSlotMaps.transferItemBanner : detailSlotMaps.transferItemBlank;
    } else {
      slotTime.position.x = -0.48; slotPlace.position.x = 0.48;
      slotTime.geometry = wideSlotGeometry; slotPlace.geometry = wideSlotGeometry;
    }
    slotTime.material.needsUpdate = true;
    slotPlace.material.needsUpdate = true;
    slotItem.material.needsUpdate = true;
  };
  ctx.setListeningDetailFeedback = (kind, value, correct) => {
    const transferKind = kind.startsWith('transfer-') ? kind.slice('transfer-'.length) : null;
    const row = (transferKind ? transferOptions[transferKind] : detailOptions[kind])?.find((entry) => entry.data.value === value);
    if (!row) return;
    row.pin.material.color.set(correct ? 0x3f9a69 : 0xd45c55);
    row.pin.material.emissive?.set(correct ? 0x174d31 : 0x5a1d1b);
    row.pin.scale.setScalar(1.5);
    row.pin.userData.feedbackUntil = ctx.time + 0.7;
  };
  ctx.onFrame((_dt, time) => {
    for (const rows of [...Object.values(detailOptions), ...Object.values(transferOptions)]) for (const row of rows) {
      if (!row.pin.userData.feedbackUntil) continue;
      if (time < row.pin.userData.feedbackUntil) row.pin.scale.setScalar(1.2 + Math.sin(time * 18) * 0.18);
      else {
        row.pin.scale.setScalar(1);
        row.pin.material.color.copy(row.neutral);
        row.pin.material.emissive?.set(0x000000);
        row.pin.userData.feedbackUntil = 0;
      }
    }
  });

  // L007 reveals two tactile, in-world evidence cards on the same classroom board.
  // Their timber frames, textured paper, warm pins and restrained palette match the Cozy Room set.
  const meaningClueBoard = new THREE.Group();
  meaningClueBoard.name = 'republic-day-meaning-clue-board';
  meaningClueBoard.position.x = 0.26; // keep both evidence cards clear of the left-side learning panel
  meaningClueBoard.visible = false;
  root.add(meaningClueBoard);
  const meaningRed = new THREE.MeshStandardMaterial({ color: 0xb83f39, roughness: 0.82, map: textureLib.get('fabric').map });
  const meaningInk = new THREE.MeshStandardMaterial({ color: 0x315348, roughness: 0.78 });
  const meaningCluePins = new Map();
  for (const x of [-0.53, 0.53]) {
    addBox(`meaning-card-frame-${x}`, 0.88, 0.58, 0.035, paleOakMid, x, 1.60, -1.875, meaningClueBoard);
    addBox(`meaning-card-paper-${x}`, 0.80, 0.50, 0.018, paper, x, 1.60, -1.848, meaningClueBoard);
    const pin = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 8), M.brass.clone());
    pin.position.set(x, 1.82, -1.827); pin.castShadow = true; pin.userData.noOutline = true; pin.layers.set(1); meaningClueBoard.add(pin);
    meaningCluePins.set(x < 0 ? 'flag' : 'choir', pin);
  }
  // Celebration card: a small flag and two hanging ribbon strips.
  addBox('meaning-flag-cloth', 0.40, 0.26, 0.018, meaningRed, -0.53, 1.62, -1.819, meaningClueBoard, 0.006);
  addBox('meaning-ribbon-left', 0.055, 0.16, 0.022, coral, -0.68, 1.40, -1.814, meaningClueBoard, 0.01);
  addBox('meaning-ribbon-right', 0.055, 0.16, 0.022, softBlue, -0.38, 1.40, -1.814, meaningClueBoard, 0.01);
  const crescentOuter = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 12), M.offWhite);
  crescentOuter.position.set(-0.56, 1.62, -1.802); crescentOuter.userData.noOutline = true; crescentOuter.layers.set(1); meaningClueBoard.add(crescentOuter);
  const crescentCutout = new THREE.Mesh(new THREE.SphereGeometry(0.061, 16, 12), meaningRed);
  crescentCutout.position.set(-0.532, 1.638, -1.788); crescentCutout.userData.noOutline = true; crescentCutout.layers.set(1); meaningClueBoard.add(crescentCutout);
  const starShape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const radius = i % 2 ? 0.028 : 0.060;
    const angle = -Math.PI / 2 + i * Math.PI / 5;
    const x = -0.43 + Math.cos(angle) * radius;
    const y = 1.62 + Math.sin(angle) * radius;
    if (i === 0) starShape.moveTo(x, y); else starShape.lineTo(x, y);
  }
  starShape.closePath();
  const flagStar = new THREE.Mesh(new THREE.ShapeGeometry(starShape), M.offWhite);
  flagStar.position.z = -1.785; flagStar.userData.noOutline = true; flagStar.layers.set(1); meaningClueBoard.add(flagStar);

  // Choir card: paper score lines with raised, rounded music notes.
  for (let i = 0; i < 4; i++) addBox(`meaning-score-line-${i}`, 0.50, 0.012, 0.008, paleOakMid, 0.53, 1.48 + i * 0.075, -1.820, meaningClueBoard, 0.004);
  for (const x of [0.38, 0.61]) {
    const noteHead = new THREE.Mesh(new THREE.SphereGeometry(0.046, 12, 10), meaningInk);
    noteHead.scale.set(1.25, 0.78, 0.72); noteHead.position.set(x, 1.57, -1.802); noteHead.userData.noOutline = true; noteHead.layers.set(1); meaningClueBoard.add(noteHead);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.23, 8), meaningInk);
    stem.position.set(x + 0.043, 1.675, -1.800); stem.userData.noOutline = true; stem.layers.set(1); meaningClueBoard.add(stem);
  }
  addBox('meaning-note-beam', 0.27, 0.025, 0.018, meaningInk, 0.515, 1.79, -1.800, meaningClueBoard, 0.008);
  const flagHit = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.50), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.001, depthWrite: false, side: THREE.DoubleSide }));
  flagHit.position.set(-0.53, 1.60, -1.790); flagHit.userData.noOutline = true; meaningClueBoard.add(flagHit);
  const choirHit = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.50), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.001, depthWrite: false, side: THREE.DoubleSide }));
  choirHit.position.set(0.53, 1.60, -1.790); choirHit.userData.noOutline = true; meaningClueBoard.add(choirHit);
  const flagItem = ctx.registerInteract(flagHit, { id: 'meaning-flag-evidence', label: 'Flag evidence card', location: 'classroom', range: 4.2, onUse: () => ctx.onMeaningClueTap?.('flag') });
  const choirItem = ctx.registerInteract(choirHit, { id: 'meaning-choir-evidence', label: 'Choir evidence card', location: 'classroom', range: 4.2, onUse: () => ctx.onMeaningClueTap?.('choir') });
  ctx.setMeaningClueSelection = (selected = []) => {
    const picked = new Set(selected);
    for (const [clue, pin] of meaningCluePins) {
      pin.material.color.set(picked.has(clue) ? 0x56b995 : 0xb78a49);
      pin.scale.setScalar(picked.has(clue) ? 1.4 : 1);
    }
  };
  ctx.setMeaningClueBoard = (visible, stage) => {
    meaningClueBoard.visible = !!visible;
    const interactive = ['listening-meaning-prediction', 'listening-meaning-classify-flag', 'listening-meaning-classify-anthem', 'listening-meaning-compare'].includes(stage);
    flagItem.disabled = !visible || !interactive;
    choirItem.disabled = !visible || !interactive;
  };

  // L008 guided responsibility evidence: authored paper, timber and book props in the same Cozy Room set.
  const responsibilityBoard = new THREE.Group();
  responsibilityBoard.name = 'class-helper-responsibility-board';
  responsibilityBoard.position.x = 0.30;
  responsibilityBoard.visible = false;
  root.add(responsibilityBoard);
  const responsibilityInk = new THREE.MeshStandardMaterial({ color: 0x315348, roughness: 0.76 });
  for (const x of [-0.50, 0.50]) {
    addBox(`responsibility-card-frame-${x}`, 0.82, 0.56, 0.034, paleOakMid, x, 1.58, -1.875, responsibilityBoard);
    addBox(`responsibility-card-paper-${x}`, 0.74, 0.48, 0.018, paper, x, 1.58, -1.848, responsibilityBoard);
    const pin = new THREE.Mesh(new THREE.SphereGeometry(0.023, 10, 8), M.brass);
    pin.position.set(x, 1.80, -1.824); pin.userData.noOutline = true; pin.layers.set(1); responsibilityBoard.add(pin);
  }
  // A pencil cup and tidy desk model make the worked example concrete without using emoji art.
  const exampleDesk = addBox('responsibility-example-desk', 0.52, 0.045, 0.25, paleOak, -0.50, 1.43, -1.817, responsibilityBoard, 0.018);
  exampleDesk.castShadow = true;
  addBox('responsibility-example-pencil-cup', 0.13, 0.15, 0.13, mint, -0.60, 1.53, -1.810, responsibilityBoard, 0.025);
  for (let i = 0; i < 3; i++) {
    const pencil = addBox(`responsibility-example-pencil-${i}`, 0.025, 0.20 + i * 0.02, 0.025, [coral, M.brass, softBlue][i], -0.63 + i * 0.035, 1.70, -1.805, responsibilityBoard, 0.01);
    pencil.rotation.z = (i - 1) * 0.12;
  }
  // Target evidence: storybooks left on a table and open shelf space for them to return to.
  addBox('responsibility-evidence-table', 0.46, 0.038, 0.22, paleOak, 0.50, 1.43, -1.817, responsibilityBoard, 0.016);
  for (let i = 0; i < 2; i++) {
    addBox(`responsibility-evidence-book-cover-${i}`, 0.22, 0.045, 0.16, i ? softBlue : coral, 0.40 + i * 0.20, 1.47 + i * 0.022, -1.810, responsibilityBoard, 0.012);
    addBox(`responsibility-evidence-book-pages-${i}`, 0.20, 0.018, 0.15, paper, 0.40 + i * 0.20, 1.50 + i * 0.022, -1.801, responsibilityBoard, 0.008);
  }
  // An empty, open shelf is drawn below the books as the destination clue.
  addBox('responsibility-open-shelf-back', 0.60, 0.035, 0.028, paleOakMid, 0.50, 1.28, -1.822, responsibilityBoard, 0.008);
  addBox('responsibility-open-shelf-lip', 0.62, 0.026, 0.052, paleOak, 0.50, 1.24, -1.796, responsibilityBoard, 0.008);
  // The world state changes after the guided inference: desk books hide and returned books appear on the shelf.
  const booksOnDesk = new THREE.Group();
  booksOnDesk.name = 'responsibility-books-on-desk';
  booksOnDesk.position.set(0.66, 0.81, 0.20);
  root.add(booksOnDesk);
  const returnedBooks = new THREE.Group();
  returnedBooks.name = 'responsibility-books-on-shelf';
  returnedBooks.position.set(1.76, 1.35, -0.70);
  returnedBooks.visible = false;
  root.add(returnedBooks);
  let responsibilityBooksComplete = false;
  for (let i = 0; i < 3; i++) {
    const coverMat = [coral, softBlue, mint][i];
    const deskBook = addBox(`responsibility-desk-book-${i}`, 0.17, 0.038, 0.13, coverMat, (i - 1) * 0.09, 0.035 + i * 0.038, (i - 1) * 0.012, booksOnDesk, 0.010);
    deskBook.rotation.y = (i - 1) * 0.09;
    const shelfBook = addBox(`responsibility-shelf-book-${i}`, 0.12, 0.34, 0.17, coverMat, (i - 1) * 0.14, 0.18, 0, returnedBooks, 0.012);
    shelfBook.rotation.z = (i - 1) * 0.04;
  }
  // L008 turns the authored table-book and open-shelf props into a real
  // evidence interaction. Generous hit areas preserve touch usability.
  const responsibilityBookHit = new THREE.Mesh(new THREE.PlaneGeometry(0.64, 0.26), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.001, depthWrite: false, side: THREE.DoubleSide }));
  responsibilityBookHit.position.set(0.50, 1.61, -1.790);
  responsibilityBookHit.userData.noOutline = true;
  responsibilityBoard.add(responsibilityBookHit);
  const responsibilityShelfHit = new THREE.Mesh(new THREE.PlaneGeometry(0.64, 0.20), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.001, depthWrite: false, side: THREE.DoubleSide }));
  responsibilityShelfHit.position.set(0.50, 1.30, -1.790);
  responsibilityShelfHit.userData.noOutline = true;
  responsibilityBoard.add(responsibilityShelfHit);
  const responsibilityBookItem = ctx.registerInteract(responsibilityBookHit, {
    id: 'responsibility-book-evidence', label: 'Books left on the classroom table', location: 'classroom', range: 4.2,
    onUse: () => ctx.onResponsibilityClueTap?.('books')
  });
  const responsibilityShelfItem = ctx.registerInteract(responsibilityShelfHit, {
    id: 'responsibility-open-shelf-evidence', label: 'Open shelf space and return books', location: 'classroom', range: 4.2,
    onUse: () => ctx.onResponsibilityClueTap?.('shelf')
  });
  const readyMedallion = new THREE.Group();
  readyMedallion.name = 'responsibility-room-ready-medallion';
  readyMedallion.visible = false;
  responsibilityBoard.add(readyMedallion);
  const medallion = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.035, 24), M.brass);
  medallion.rotation.x = Math.PI / 2; medallion.position.set(0.50, 1.58, -1.794); medallion.castShadow = true; medallion.layers.set(1); readyMedallion.add(medallion);
  const readyDot = new THREE.Mesh(new THREE.SphereGeometry(0.035, 14, 10), M.offWhite);
  readyDot.position.set(0.50, 1.58, -1.765); readyDot.userData.noOutline = true; readyDot.layers.set(1); readyMedallion.add(readyDot);
  ctx.setResponsibilityBoard = (visible, stage) => {
    responsibilityBoard.visible = !!visible;
    responsibilityBookItem.disabled = !visible || stage !== 'responsibility-evidence';
    responsibilityShelfItem.disabled = !visible || !['responsibility-evidence', 'responsibility-infer'].includes(stage);
  };
  ctx.setResponsibilityBooksReturned = (complete) => {
    responsibilityBooksComplete = !!complete;
    booksOnDesk.visible = !complete;
    returnedBooks.visible = !!complete;
    readyMedallion.visible = !!complete;
  };

  // L009 independent transfer: class list and assembly flag use the same paper, wood, fabric and brass language.
  const classLeaderBoard = new THREE.Group();
  classLeaderBoard.name = 'class-leader-preflight-board';
  classLeaderBoard.position.x = 0.26;
  classLeaderBoard.visible = false;
  root.add(classLeaderBoard);
  const leaderRed = new THREE.MeshStandardMaterial({ color: 0xb83f39, roughness: 0.82, map: textureLib.get('fabric').map });
  const leaderInk = new THREE.MeshStandardMaterial({ color: 0x315348, roughness: 0.78 });
  for (const x of [-0.53, 0.53]) {
    addBox(`leader-card-frame-${x}`, 0.88, 0.58, 0.035, paleOakMid, x, 1.60, -1.875, classLeaderBoard);
    addBox(`leader-card-paper-${x}`, 0.80, 0.50, 0.018, paper, x, 1.60, -1.848, classLeaderBoard);
    const pin = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 8), M.brass);
    pin.position.set(x, 1.82, -1.827); pin.castShadow = true; pin.userData.noOutline = true; pin.layers.set(1); classLeaderBoard.add(pin);
  }
  // Class list: tactile ruled paper with check circles, not a platform-dependent icon.
  for (let i = 0; i < 4; i++) {
    addBox(`leader-list-rule-${i}`, 0.37, 0.014, 0.009, paleOakMid, -0.55, 1.70 - i * 0.085, -1.819, classLeaderBoard, 0.004);
    const check = new THREE.Mesh(new THREE.CircleGeometry(0.026, 16), i < 3 ? mint : paper);
    check.position.set(-0.78, 1.70 - i * 0.085, -1.815); check.userData.noOutline = true; check.layers.set(1); classLeaderBoard.add(check);
  }
  // Folded school flag on a brass-tipped timber pole, matching the existing celebration evidence.
  addBox('leader-flag-pole', 0.025, 0.41, 0.025, M.brass, 0.34, 1.60, -1.817, classLeaderBoard, 0.008);
  addBox('leader-flag-cloth', 0.40, 0.25, 0.018, leaderRed, 0.57, 1.69, -1.817, classLeaderBoard, 0.006);
  const leaderCrescent = new THREE.Mesh(new THREE.SphereGeometry(0.060, 16, 12), M.offWhite);
  leaderCrescent.position.set(0.51, 1.69, -1.800); leaderCrescent.userData.noOutline = true; leaderCrescent.layers.set(1); classLeaderBoard.add(leaderCrescent);
  const leaderCutout = new THREE.Mesh(new THREE.SphereGeometry(0.049, 16, 12), leaderRed);
  leaderCutout.position.set(0.535, 1.705, -1.788); leaderCutout.userData.noOutline = true; leaderCutout.layers.set(1); classLeaderBoard.add(leaderCutout);

  // L009 makes the two authored clues actionable in the 3D world. Keep the
  // generous, separate targets aligned to the class-list and flag cards.
  const leaderListHit = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.44), new THREE.MeshBasicMaterial({
    color: 0xffffff, transparent: true, opacity: 0.001, depthWrite: false, side: THREE.DoubleSide
  }));
  leaderListHit.position.set(-0.53, 1.60, -1.790); leaderListHit.userData.noOutline = true; classLeaderBoard.add(leaderListHit);
  const leaderListItem = ctx.registerInteract(leaderListHit, {
    id: 'class-leader-list-evidence', label: 'Check the class list before leaving', location: 'classroom', range: 4.2,
    disabled: true, onUse: () => ctx.onClassLeaderClueTap?.('class-list')
  });
  const leaderFlagHit = new THREE.Mesh(new THREE.PlaneGeometry(0.48, 0.44), new THREE.MeshBasicMaterial({
    color: 0xffffff, transparent: true, opacity: 0.001, depthWrite: false, side: THREE.DoubleSide
  }));
  leaderFlagHit.position.set(0.53, 1.60, -1.790); leaderFlagHit.userData.noOutline = true; classLeaderBoard.add(leaderFlagHit);
  const leaderFlagItem = ctx.registerInteract(leaderFlagHit, {
    id: 'class-leader-flag-evidence', label: 'Take the school flag for assembly', location: 'classroom', range: 4.2,
    disabled: true, onUse: () => ctx.onClassLeaderClueTap?.('flag')
  });
  const leaderEvidenceBadge = (name, x, y) => {
    const badge = new THREE.Group();
    badge.name = name; badge.visible = false; classLeaderBoard.add(badge);
    const disc = new THREE.Mesh(new THREE.CircleGeometry(0.060, 20), mint);
    disc.position.set(x, y, -1.802); disc.userData.noOutline = true; disc.layers.set(1); badge.add(disc);
    const ink = new THREE.MeshBasicMaterial({ color: 0xf9f4e9, side: THREE.DoubleSide, depthWrite: false });
    const shortStroke = new THREE.Mesh(new THREE.PlaneGeometry(0.045, 0.014), ink);
    shortStroke.position.set(x - 0.010, y - 0.004, -1.798); shortStroke.rotation.z = -0.68; shortStroke.userData.noOutline = true; badge.add(shortStroke);
    const longStroke = new THREE.Mesh(new THREE.PlaneGeometry(0.066, 0.014), ink);
    longStroke.position.set(x + 0.016, y + 0.004, -1.797); longStroke.rotation.z = 0.72; longStroke.userData.noOutline = true; badge.add(longStroke);
    return badge;
  };
  const leaderListCheckedBadge = leaderEvidenceBadge('class-leader-list-checked', -0.23, 1.39);
  const leaderFlagTakenBadge = leaderEvidenceBadge('class-leader-flag-taken', 0.82, 1.39);

  const classLeaderReady = new THREE.Group();
  classLeaderReady.name = 'class-leader-ready-evidence';
  classLeaderReady.visible = false;
  classLeaderBoard.add(classLeaderReady);
  addBox('leader-ready-plaque', 0.70, 0.28, 0.045, paleOak, 0, 1.59, -1.800, classLeaderReady, 0.018);
  for (let i = 0; i < 4; i++) {
    const studentToken = new THREE.Mesh(new THREE.SphereGeometry(0.050, 16, 12), [softBlue, coral, mint, M.offWhite][i]);
    studentToken.position.set(-0.23 + i * 0.15, 1.61, -1.767); studentToken.castShadow = true; studentToken.userData.noOutline = true; studentToken.layers.set(1); classLeaderReady.add(studentToken);
  }
  const assemblyBell = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 12), M.brass);
  assemblyBell.position.set(0.36, 1.61, -1.765); assemblyBell.castShadow = true; assemblyBell.userData.noOutline = true; assemblyBell.layers.set(1); classLeaderReady.add(assemblyBell);
  const leaderReadyHit = new THREE.Mesh(new THREE.PlaneGeometry(0.48, 0.30), new THREE.MeshBasicMaterial({
    color: 0xffffff, transparent: true, opacity: 0.001, depthWrite: false, side: THREE.DoubleSide
  }));
  leaderReadyHit.name = 'class-leader-ready-evidence-hit';
  leaderReadyHit.position.set(0.05, 1.60, -1.745); leaderReadyHit.userData.noOutline = true; classLeaderBoard.add(leaderReadyHit);
  const leaderReadyItem = ctx.registerInteract(leaderReadyHit, {
    id: 'class-leader-ready-evidence', label: 'Inspect whether the whole class is ready', location: 'classroom', range: 4.2,
    disabled: true, onUse: () => ctx.onClassLeaderClueTap?.('ready-group')
  });
  ctx.setClassLeaderBoard = (visible, stage) => {
    classLeaderBoard.visible = !!visible;
    leaderListItem.disabled = !visible || !['leader-class-list', 'reflection-evidence'].includes(stage);
    leaderFlagItem.disabled = !visible || !['leader-flag', 'reflection-evidence'].includes(stage);
    leaderReadyItem.disabled = !visible || stage !== 'reflection-evidence';
    const listChecked = ['leader-flag', 'leader-order', 'leader-apply', 'leader-complete'].includes(stage) || stage?.startsWith('reflection-');
    const flagTaken = ['leader-order', 'leader-apply', 'leader-complete'].includes(stage) || stage?.startsWith('reflection-');
    leaderListCheckedBadge.visible = !!visible && listChecked;
    leaderFlagTakenBadge.visible = !!visible && flagTaken;
  };
  ctx.setClassLeaderReady = (ready) => {
    classLeaderReady.visible = !!ready;
  };

  // Large framed window, pale blue glass and gathered warm curtains on the left wall.
  addBox('classroom-window-recess', 0.045, 1.26, 1.36, paleOakMid, -1.93, 1.54, -0.94);
  addBox('classroom-window-glass', 0.025, 1.12, 1.20, softBlue, -1.898, 1.54, -0.94);
  addBox('classroom-window-frame-top', 0.065, 0.055, 1.40, M.trim, -1.87, 2.17, -0.94);
  addBox('classroom-window-frame-bottom', 0.065, 0.055, 1.40, M.trim, -1.87, 0.91, -0.94);
  addBox('classroom-window-frame-left', 0.065, 1.30, 0.055, M.trim, -1.87, 1.54, -1.61);
  addBox('classroom-window-frame-right', 0.065, 1.30, 0.055, M.trim, -1.87, 1.54, -0.27);
  addBox('classroom-window-mullion-v', 0.07, 1.16, 0.035, M.offWhite, -1.85, 1.54, -0.94);
  addBox('classroom-window-mullion-h', 0.07, 0.035, 1.23, M.offWhite, -1.85, 1.54, -0.94);
  addBox('classroom-curtain-rod', 0.12, 0.055, 1.64, M.brass, -1.78, 2.27, -0.94, root, 0.02);
  const curtainMat = M.curtain;
  for (const z of [-1.57, -0.31]) {
    const curtain = addBox(`classroom-curtain-${z}`, 0.07, 1.24, 0.20, curtainMat, -1.80, 1.55, z, root, 0.045);
    curtain.scale.z = 1.08;
  }

  // Teacher's desk is a proper paneled piece of furniture, matching the room's timber joinery.
  addBox('teacher-desk-shadow', 1.24, 0.12, 0.60, woodEdge, 0, 0.83, -1.34);
  addBox('teacher-desk-top', 1.18, 0.10, 0.56, paleOak, 0, 0.90, -1.34);
  addBox('teacher-desk-front', 1.08, 0.42, 0.05, paleOakMid, 0, 0.57, -1.06);
  for (const x of [-0.48, 0.48]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.052, 0.68, 12), woodEdge);
    leg.name = `teacher-desk-rounded-leg-${x}`; leg.position.set(x, 0.39, -1.34); leg.castShadow = true; leg.receiveShadow = true; leg.userData.noOutline = true; leg.layers.set(1); root.add(leg);
  }
  addBox('teacher-desk-drawer', 0.45, 0.16, 0.045, paleOak, 0, 0.68, -1.025);
  const drawerKnob = new THREE.Mesh(new THREE.SphereGeometry(0.028, 12, 8), M.brass);
  drawerKnob.position.set(0, 0.68, -0.992); drawerKnob.userData.noOutline = true; drawerKnob.layers.set(1); root.add(drawerKnob);

  const buildDesk = (x, z, index) => {
    const desk = new THREE.Group(); desk.name = `student-desk-${index}`; desk.position.set(x, 0, z); root.add(desk);
    addBox(`desk-edge-${index}`, 0.84, 0.12, 0.64, paleOakMid, 0, 0.73, 0, desk);
    addBox(`desk-top-${index}`, 0.80, 0.09, 0.60, paleOak, 0, 0.80, 0, desk);
    for (const [dx, dz] of [[-0.31, -0.22], [0.31, -0.22], [-0.31, 0.22], [0.31, 0.22]]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.042, 0.68, 12), woodEdge);
      leg.name = `desk-rounded-leg-${index}-${dx}-${dz}`; leg.position.set(dx, 0.36, dz); leg.castShadow = true; leg.receiveShadow = true; leg.userData.noOutline = true; leg.layers.set(1); desk.add(leg);
    }
    // Paper, colored workbook and pencil create recognizable cozy classroom detail.
    const questionCard = addBox(`question-card-${index}`, 0.28, 0.018, 0.20, paper, -0.17, 0.856, 0.01, desk, 0.008);
    const bookCover = addBox(`activity-book-cover-${index}`, 0.24, 0.035, 0.19, index === 1 ? coral : softBlue, 0.19, 0.865, -0.01, desk, 0.012);
    const bookPages = addBox(`activity-book-pages-${index}`, 0.21, 0.018, 0.17, paper, 0.19, 0.891, -0.01, desk, 0.008);
    const pencil = addBox(`pencil-${index}`, 0.30, 0.025, 0.035, M.brass, 0.02, 0.86, 0.22, desk, 0.012);
    pencil.rotation.y = -0.12;
    desk.userData.studyResetItems = { questionCard, bookCover, bookPages, pencil, cup: null };
    if (index === 1) {
      // A small raised tray makes the guided organiser zone physically legible.
      addBox('study-reset-organiser-tray-base', 0.30, 0.018, 0.22, paleOakMid, -0.30, 0.858, -0.01, desk, 0.008);
      for (const [x, z, w, d] of [[-0.30, -0.12, 0.30, 0.018],[-0.30, 0.10, 0.30, 0.018],[-0.45, -0.01, 0.018, 0.22],[-0.15, -0.01, 0.018, 0.22]]) {
        addBox(`study-reset-organiser-tray-edge-${x}-${z}`, w, 0.024, d, mint, x, 0.877, z, desk, 0.006);
      }
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.12, 12), mint);
      cup.name = 'study-reset-pencil-cup'; cup.position.set(0.30, 0.93, 0.20); cup.visible = false; cup.userData.noOutline = true; cup.layers.set(1); desk.add(cup);
      desk.userData.studyResetItems.cup = cup;
    }
    return desk;
  };
  const studentDesks = [buildDesk(-0.52, -0.05, 1), buildDesk(0.52, -0.05, 2)];
  // L174 uses tangible supplies and delivery tables. The crate meshes are
  // scene objects with independent hit targets; the lesson panel only speaks
  // the request and explains the clue after an actual pickup/delivery.
  const courierCrates = {};
  for (const [kind, deskIndex, tint, label] of [['books', 0, coral, 'BOOKS · 236'], ['paper', 1, softBlue, 'PAPER · 314']]) {
    const crate = new THREE.Group(); crate.name = `school-courier-${kind}-crate`; crate.position.set(0, 0.88, -0.05); studentDesks[deskIndex].add(crate);
    addBox(`school-courier-${kind}-crate-body`, 0.34, 0.22, 0.28, tint, 0, 0, 0, crate, 0.025);
    addBox(`school-courier-${kind}-crate-lid`, 0.36, 0.045, 0.30, paleOakMid, 0, 0.12, 0, crate, 0.012);
    const tag = new THREE.Mesh(new THREE.PlaneGeometry(0.29, 0.10), new THREE.MeshStandardMaterial({ map: detailCardMaterial(label, '#fff1cf').map, roughness: 0.84 }));
    tag.position.set(0, 0.01, 0.146); tag.userData.noOutline = true; crate.add(tag);
    const target = ctx.registerInteract(crate, { id: `school-courier-${kind}-crate`, label: `Pick up ${kind} supply crate`, location: 'classroom', range: 4.2, disabled: true, onUse: () => ctx.onSchoolCourierTap?.(kind) });
    courierCrates[kind] = { crate, target };
  }
  const courierTables = {};
  for (const [kind, deskIndex, tint, label] of [['reading', 0, mint, 'READING TABLE'], ['art', 1, coral, 'ART TABLE']]) {
    const marker = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.045, 0.32), new THREE.MeshStandardMaterial({ color: tint, emissive: tint.color, emissiveIntensity: 0.08, roughness: 0.55 }));
    marker.name = `school-courier-${kind}-delivery-marker`; marker.position.set(0, 0.876, 0.18); marker.visible = false; marker.userData.noOutline = true; studentDesks[deskIndex].add(marker);
    const target = ctx.registerInteract(marker, { id: `school-courier-${kind}-delivery-table`, label: `Deliver crate to the ${kind} table`, location: 'classroom', range: 4.2, disabled: true, onUse: () => ctx.onSchoolCourierTap?.(kind) });
    courierTables[kind] = { marker, target };
  }
  ctx.setSchoolCourierStage = (stage) => {
    const guided = String(stage || '').startsWith('school-courier-guided-');
    const transfer = String(stage || '').startsWith('school-courier-transfer-');
    const pickup = stage === 'school-courier-guided-pickup' || stage === 'school-courier-transfer-pickup';
    const deliver = stage === 'school-courier-guided-deliver' || stage === 'school-courier-transfer-deliver';
    const carrying = stage === 'school-courier-guided-deliver' || stage === 'school-courier-transfer-deliver';
    const completed = stage === 'school-courier-guided-complete' || stage === 'school-courier-transfer-complete';
    const picked = carrying || completed;
    const activeCrate = transfer ? 'paper' : 'books';
    for (const [kind, entry] of Object.entries(courierCrates)) {
      const homeDesk = transfer ? (kind === 'paper' ? 0 : 1) : (kind === 'books' ? 0 : 1);
      if (carrying && kind === activeCrate) {
        ctx.camera.attach(entry.crate);
        entry.crate.position.set(0.26, -0.20, -0.70);
        entry.crate.rotation.set(0, 0, 0);
      } else {
        if (entry.crate.parent !== studentDesks[homeDesk]) studentDesks[homeDesk].attach(entry.crate);
        entry.crate.position.set(0, 0.88, -0.05);
        entry.crate.rotation.set(0, 0, 0);
      }
      entry.crate.visible = (guided || transfer) && !(completed && kind === activeCrate) && (!picked || kind === activeCrate);
      entry.target.disabled = !pickup;
    }
    for (const [kind, entry] of Object.entries(courierTables)) {
      entry.marker.visible = deliver;
      entry.target.disabled = !deliver;
    }
  };
  // L175 turns a peer diary into a small physical reading-and-revision loop.
  // The learner opens a notebook, marks a text clue on the desk, then pins a
  // revised private practice note to a class board. Draft text is never stored
  // by the world; only these authored scene actions change the room.
  const reflectionStations = {};
  for (const [kind, deskIndex, tint, diaryLabel, evidenceLabel, distractorLabel] of [
    ['guided', 0, coral, 'PEER DIARY · CLASS POSTER', 'RIVER PLAN · PARTNER HELP', 'FINISHED BEFORE LUNCH'],
    ['transfer', 1, softBlue, 'NEW DIARY · READING CORNER', 'READ ONE PARAGRAPH · AFTER PRACTICE', 'SAT BY THE WINDOW'],
  ]) {
    const desk = studentDesks[deskIndex];
    const book = new THREE.Group(); book.name = `school-reflection-${kind}-diary`; book.position.set(0, 0.89, -0.09); desk.add(book);
    addBox(`school-reflection-${kind}-cover`, 0.38, 0.045, 0.30, tint, 0, 0, 0, book, 0.014);
    const coverText = new THREE.Mesh(new THREE.PlaneGeometry(0.31, 0.16), new THREE.MeshStandardMaterial({ map: detailCardMaterial(diaryLabel, '#fff2d1').map, roughness: 0.82 }));
    coverText.rotation.x = -Math.PI / 2; coverText.position.set(0, 0.026, 0); coverText.userData.noOutline = true; book.add(coverText);
    const diaryTarget = ctx.registerInteract(book, { id: `school-reflection-${kind}-diary`, label: `Open ${kind} peer diary`, location: 'classroom', range: 4.2, disabled: true, onUse: () => ctx.onSchoolReflectionTap?.('diary') });
    const evidence = {};
    for (const [key, label, x] of [['correct', evidenceLabel, -0.22], ['other', distractorLabel, 0.22]]) {
      const card = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.025, 0.19), new THREE.MeshStandardMaterial({ color: key === 'correct' ? 0xffe3aa : 0xf1e7d8, roughness: 0.86 }));
      card.name = `school-reflection-${kind}-${key}-evidence`; card.position.set(x, 0.90, 0.18); card.userData.noOutline = true; desk.add(card);
      const text = new THREE.Mesh(new THREE.PlaneGeometry(0.37, 0.13), new THREE.MeshStandardMaterial({ map: detailCardMaterial(label, '#fff9e9').map, roughness: 0.9 }));
      text.rotation.x = -Math.PI / 2; text.position.set(0, 0.014, 0); text.userData.noOutline = true; card.add(text);
      const target = ctx.registerInteract(card, { id: `school-reflection-${kind}-${key}-evidence`, label: `Diary clue: ${label}`, location: 'classroom', range: 4.2, disabled: true, onUse: () => ctx.onSchoolReflectionTap?.(key === 'correct' ? 'evidence-correct' : 'evidence-other') });
      evidence[key] = { card, target };
    }
    const pin = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.24, 0.045), new THREE.MeshStandardMaterial({ color: mint, emissive: mint.color, emissiveIntensity: 0.08, roughness: 0.65 }));
    pin.name = `school-reflection-${kind}-pin-board`; pin.position.set(0, 1.95, -1.91); pin.userData.noOutline = true; root.add(pin);
    const pinText = new THREE.Mesh(new THREE.PlaneGeometry(0.48, 0.14), new THREE.MeshStandardMaterial({ map: detailCardMaterial('PIN REVISED NOTE', '#efffed').map, roughness: 0.9 }));
    pinText.position.set(0, 0, 0.026); pinText.userData.noOutline = true; pin.add(pinText);
    const pinTarget = ctx.registerInteract(pin, { id: `school-reflection-${kind}-pin-board`, label: 'Pin the revised reflection to the class board', location: 'classroom', range: 4.2, disabled: true, onUse: () => ctx.onSchoolReflectionTap?.('board') });
    reflectionStations[kind] = { book, diaryTarget, evidence, pin, pinTarget };
  }
  ctx.setSchoolReflectionStage = (stage) => {
    const guided = String(stage || '').startsWith('school-reflection-guided-') || stage === 'school-reflection-ready';
    const transfer = String(stage || '').startsWith('school-reflection-transfer-');
    const active = guided ? 'guided' : transfer ? 'transfer' : null;
    const canOpen = stage === 'school-reflection-ready' || stage === 'school-reflection-transfer-ready';
    const canRead = stage === 'school-reflection-guided-read' || stage === 'school-reflection-transfer-read';
    const canPin = stage === 'school-reflection-guided-pin' || stage === 'school-reflection-transfer-pin';
    const complete = stage === 'school-reflection-guided-complete' || stage === 'school-reflection-transfer-complete';
    for (const [kind, station] of Object.entries(reflectionStations)) {
      const visible = kind === active;
      station.book.visible = visible;
      station.diaryTarget.disabled = !visible || !canOpen;
      for (const entry of Object.values(station.evidence)) {
        entry.card.visible = visible;
        entry.target.disabled = !visible || !canRead;
      }
      station.pin.visible = visible && (canPin || complete);
      station.pinTarget.disabled = !visible || !canPin;
      station.pin.material.color.set(complete && visible ? 0x71d7a6 : 0x9bd7b8);
      station.pin.material.emissiveIntensity = complete && visible ? 0.25 : 0.08;
    }
  };
  const classroomPredictionTargets = [];
  const classroomPredictionHit = (id, label, x, action) => {
    const hit = new THREE.Mesh(new THREE.PlaneGeometry(0.82, 0.42), new THREE.MeshBasicMaterial({
      color: 0xffffff, transparent: true, opacity: 0.001, depthWrite: false, side: THREE.DoubleSide
    }));
    hit.name = `${id}-hit`; hit.position.set(x, 1.02, 0.30); hit.userData.noOutline = true; root.add(hit);
    const target = ctx.registerInteract(hit, {
      id, label, location: 'classroom', range: 4.2, disabled: true,
      gaAction: () => {
        const stage = ctx.academy?.api?.state?.().stage;
        if (stage === 'classroom-clues' && ['select-paired-desks', 'select-question-cards'].includes(action)) return action;
        if (stage === 'classroom-predict' && action === 'select-paired-desks') return 'predict-pair-survey';
        return null;
      },
      onUse: () => ctx.onClassroomPredictionWorldTap?.(action === 'select-paired-desks' ? 'pairedDesks' : 'questionCards')
    });
    classroomPredictionTargets.push({ target, clueAction: action });
  };
  classroomPredictionHit('classroom-paired-desks-clue', 'Inspect the two facing desks', 0.52, 'select-paired-desks');
  classroomPredictionHit('classroom-question-cards-clue', 'Inspect the activity question cards', -0.52, 'select-question-cards');
  ctx.setClassroomPredictionStage = (stage) => {
    classroomPredictionTargets.forEach(({ target, clueAction }) => {
      target.disabled = stage === 'classroom-clues'
        ? false
        : stage === 'classroom-predict'
          ? clueAction !== 'select-paired-desks'
          : true;
    });
  };
  const grammarPosterBoard = new THREE.Group();
  grammarPosterBoard.name = 'grammar-transfer-four-class-posters';
  grammarPosterBoard.visible = false;
  root.add(grammarPosterBoard);
  const grammarPosterTargets = [];
  const grammarPosterMaterials = [coral, softBlue, mint, M.trimWarm];
  const grammarPosterXs = [-0.90, -0.30, 0.30, 0.90];
  grammarPosterXs.forEach((x, index) => {
    const number = index + 1;
    addBox(`grammar-transfer-poster-frame-${number}`, 0.48, 0.44, 0.025, paleOakMid, x, 1.60, -1.925, grammarPosterBoard, 0.008);
    addBox(`grammar-transfer-poster-paper-${number}`, 0.43, 0.39, 0.018, M.paper, x, 1.60, -1.906, grammarPosterBoard, 0.006);
    addBox(`grammar-transfer-poster-art-${number}`, 0.23, 0.17, 0.014, grammarPosterMaterials[index], x, 1.63, -1.892, grammarPosterBoard, 0.006);
    addBox(`grammar-transfer-poster-caption-${number}`, 0.28, 0.025, 0.012, paleOakMid, x, 1.48, -1.890, grammarPosterBoard, 0.004);
    const hit = new THREE.Mesh(new THREE.PlaneGeometry(0.48, 0.44), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.001, depthWrite: false, side: THREE.DoubleSide }));
    hit.name = `grammar-transfer-poster-hit-${number}`;
    hit.position.set(x, 1.60, -1.881);
    grammarPosterBoard.add(hit);
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.012, 7, 32), new THREE.MeshBasicMaterial({ color: 0xffc64d }));
    halo.name = `grammar-transfer-poster-halo-${number}`;
    halo.position.set(x, 1.60, -1.875);
    halo.visible = false;
    halo.userData.noOutline = true;
    grammarPosterBoard.add(halo);
    const action = ['count-first-class-poster', 'count-second-class-poster', 'count-third-class-poster', 'count-fourth-class-poster'][index];
    const stage = ['grammar-transfer-ready', 'grammar-transfer-count-2', 'grammar-transfer-count-3', 'grammar-transfer-count-4'][index];
    const target = ctx.registerInteract(hit, {
      id: `grammar-transfer-poster-${number}`,
      label: `Count class poster ${number}`,
      location: 'classroom',
      range: 4.2,
      disabled: true,
      gaAction: () => ctx.academy?.api?.state?.().stage === stage ? action : null,
      onUse: () => ctx.onReadingNoticeWorldTap?.(action)
    });
    grammarPosterTargets.push({ target, halo, stage });
  });
  ctx.setGrammarPosterStage = (stage) => {
    const active = stage?.startsWith('grammar-transfer-') === true;
    grammarPosterBoard.visible = active;
    genericBoardCardDecorations.forEach((item) => { item.visible = !active; });
    const activeCount = stage === 'grammar-transfer-ready' ? 1
      : stage === 'grammar-transfer-count-2' ? 2
        : stage === 'grammar-transfer-count-3' ? 3
          : stage === 'grammar-transfer-count-4' ? 4 : active ? 4 : 0;
    for (const [index, item] of grammarPosterTargets.entries()) {
      const targetStage = ['grammar-transfer-ready', 'grammar-transfer-count-2', 'grammar-transfer-count-3', 'grammar-transfer-count-4'][index];
      const countDone = active && !['grammar-transfer-ready', 'grammar-transfer-count-2', 'grammar-transfer-count-3', 'grammar-transfer-count-4'].includes(stage);
      const counted = countDone || active && index < activeCount - 1;
      item.target.disabled = !active || stage !== targetStage;
      item.halo.visible = counted || (active && index === activeCount - 1 && stage !== 'grammar-transfer-there');
      item.halo.material.color.set(counted ? 0x49b77e : 0xffc64d);
    }
  };
  const writingPrepBoard = new THREE.Group();
  writingPrepBoard.name = 'writing-prep-republic-day-welcome-note-board';
  writingPrepBoard.visible = false;
  root.add(writingPrepBoard);
  addBox('writing-prep-note-frame', 2.12, 0.92, 0.04, paleOakMid, 0, 1.58, -1.925, writingPrepBoard, 0.01);
  addBox('writing-prep-note-paper', 2.02, 0.82, 0.025, M.paper, 0, 1.58, -1.899, writingPrepBoard, 0.008);
  addBox('writing-prep-note-heading', 1.20, 0.06, 0.012, softBlue, 0, 1.86, -1.881, writingPrepBoard, 0.004);
  addBox('writing-prep-note-purpose-line', 1.55, 0.035, 0.012, paleOakMid, 0, 1.70, -1.881, writingPrepBoard, 0.004);
  addBox('writing-prep-note-detail-line', 1.34, 0.035, 0.012, paleOakMid, 0, 1.59, -1.881, writingPrepBoard, 0.004);
  addBox('writing-prep-note-route-line', 1.50, 0.035, 0.012, paleOakMid, 0, 1.48, -1.881, writingPrepBoard, 0.004);
  const writingPrepNoteHit = new THREE.Mesh(new THREE.PlaneGeometry(1.95, 0.76), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.001, depthWrite: false, side: THREE.DoubleSide }));
  writingPrepNoteHit.position.set(0, 1.58, -1.87); writingPrepNoteHit.userData.noOutline = true; writingPrepBoard.add(writingPrepNoteHit);
  const writingPrepNoteTarget = ctx.registerInteract(writingPrepNoteHit, {
    id: 'writing-prep-welcome-note', label: 'Inspect the Republic Day welcome note', location: 'classroom', range: 4.2, disabled: true,
    gaAction: () => ctx.academy?.api?.state?.().stage === 'writing-prep-ready' ? 'inspect-republic-day-welcome-note' : null,
    onUse: () => ctx.onReadingNoticeWorldTap?.('inspect-republic-day-welcome-note')
  });
  const makePrepChoice = (name, x, color, symbol, action, stage, label) => {
    const card = new THREE.Group(); card.name = `writing-prep-${name}-evidence`; card.position.set(x, 1.54, -1.865); writingPrepBoard.add(card);
    addBox(`writing-prep-${name}-card`, 0.80, 0.55, 0.025, color, 0, 0, 0, card, 0.008);
    addBox(`writing-prep-${name}-symbol`, symbol === 'person' ? 0.18 : 0.28, symbol === 'person' ? 0.18 : 0.10, 0.018,
      symbol === 'lunch' ? M.trimWarm : M.brass, 0, 0.08, 0.02, card, 0.006);
    if (symbol === 'person') {
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), M.trimWarm);
      head.position.set(0, 0.20, 0.024); head.userData.noOutline = true; head.layers.set(1); card.add(head);
    } else if (symbol === 'flag') {
      addBox(`writing-prep-${name}-flag-pole`, 0.018, 0.22, 0.012, paleOakMid, -0.09, 0.08, 0.03, card, 0.003);
      addBox(`writing-prep-${name}-flag-cloth`, 0.15, 0.10, 0.014, coral, -0.01, 0.13, 0.03, card, 0.004);
    } else if (symbol === 'leaders') {
      for (const dx of [-0.11, 0, 0.11]) { const star = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), M.brass); star.position.set(dx, 0.20, 0.024); star.userData.noOutline = true; star.layers.set(1); card.add(star); }
    } else if (symbol === 'lunch') {
      const fruit = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 10), coral); fruit.position.set(0, 0.08, 0.025); fruit.userData.noOutline = true; fruit.layers.set(1); card.add(fruit);
    }
    const hit = new THREE.Mesh(new THREE.PlaneGeometry(0.82, 0.58), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.001, depthWrite: false, side: THREE.DoubleSide }));
    hit.position.set(0, 0, 0.045); hit.userData.noOutline = true; card.add(hit);
    const target = ctx.registerInteract(hit, {
      id: `writing-prep-${name}`,
      label,
      location: 'classroom',
      range: 4.2,
      disabled: true,
      gaAction: () => ctx.academy?.api?.state?.().stage === stage ? action : null,
      onUse: () => ctx.onReadingNoticeWorldTap?.(action)
    });
    card.visible = false;
    return { card, target, stage };
  };
  const writingPrepAudience = [
    makePrepChoice('audience-new-student', -0.52, softBlue, 'person', 'choose-new-student-note-audience', 'writing-prep-audience', 'Choose the new-student reader clue'),
    makePrepChoice('audience-school-leaders', 0.52, coral, 'leaders', 'choose-school-leaders-note-audience', 'writing-prep-audience', 'Choose the school-leaders reader clue')
  ];
  const writingPrepPurpose = [
    makePrepChoice('purpose-assembly-route', -0.52, mint, 'flag', 'choose-route-to-assembly-purpose', 'writing-prep-purpose', 'Choose the assembly-hall route information'),
    makePrepChoice('purpose-lunch-menu', 0.52, coral, 'lunch', 'choose-lunch-menu-purpose', 'writing-prep-purpose', 'Choose the lunch-menu information')
  ];
  ctx.setWritingPrepStage = (stage) => {
    const visible = stage?.startsWith('writing-prep-') === true;
    writingPrepBoard.visible = visible;
    genericBoardCardDecorations.forEach((item) => { item.visible = !visible; });
    writingPrepNoteTarget.disabled = stage !== 'writing-prep-ready';
    for (const item of [...writingPrepAudience, ...writingPrepPurpose]) {
      item.card.visible = stage === item.stage;
      item.target.disabled = stage !== item.stage;
    }
  };
  const grammarTableTargets = studentDesks.map((desk, index) => {
    const hit = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.56), new THREE.MeshBasicMaterial({
      color: 0xffffff, transparent: true, opacity: 0.001, depthWrite: false, side: THREE.DoubleSide
    }));
    hit.name = `grammar-table-hit-${index + 1}`;
    hit.rotation.x = -Math.PI / 2;
    hit.position.set(0, 0.91, 0);
    desk.add(hit);
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.018, 8, 36), new THREE.MeshBasicMaterial({ color: 0xffc64d }));
    halo.name = `grammar-table-count-halo-${index + 1}`;
    halo.rotation.x = -Math.PI / 2;
    halo.position.set(0, 0.90, 0);
    halo.visible = false;
    halo.userData.noOutline = true;
    desk.add(halo);
    const item = ctx.registerInteract(hit, {
      id: `grammar-count-team-table-${index + 1}`,
      label: `Count team table ${index + 1}`,
      location: 'classroom',
      range: 4.2,
      disabled: true,
      gaAction: () => ctx.academy?.api?.state?.().stage === (index === 0 ? 'grammar-model-count-first' : 'grammar-model-count-second')
        ? (index === 0 ? 'count-first-team-table' : 'count-second-team-table') : null,
      onUse: () => ctx.onReadingNoticeWorldTap?.(index === 0 ? 'count-first-team-table' : 'count-second-team-table')
    });
    return { item, halo };
  });
  ctx.setGrammarTableCountStage = (stage) => {
    for (const [index, target] of grammarTableTargets.entries()) {
      target.item.disabled = stage !== (index === 0 ? 'grammar-model-count-first' : 'grammar-model-count-second');
      const alreadyCounted = index === 0 && stage === 'grammar-model-count-second';
      target.halo.visible = alreadyCounted || stage === (index === 0 ? 'grammar-model-count-first' : 'grammar-model-count-second');
      target.halo.material.color.set(alreadyCounted ? 0x49b77e : 0xffc64d);
    }
  };

  // L013 turns the permission topic into an in-world classroom action: listen,
  // inspect the pictured request choices, and present the one that fits pair work.
  const permissionRequestTargets = new Map();
  const permissionRequestPins = new Map();
  const permissionRequestSigns = new Map();
  const permissionRequestFeedback = new Map();
  let permissionRequestStage = '';
  let statementIntonationVisible = false;
  let statementIntonationStage = '';
  const pairIcon = new THREE.Group(); pairIcon.name = 'permission-request-pair-icon'; pairIcon.position.x = -0.77; root.add(pairIcon);
  for (const x of [-0.07, 0.07]) {
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 10), M.offWhite);
    head.position.set(x, 1.62, -1.898); head.userData.noOutline = true; head.layers.set(1); pairIcon.add(head);
    const body = addBox(`permission-request-pair-body-${x}`, 0.07, 0.09, 0.018, paper, x, 1.51, -1.898, pairIcon, 0.006);
    body.rotation.z = x < 0 ? -0.08 : 0.08;
  }
  const pairBook = addBox('permission-request-pair-book', 0.22, 0.035, 0.035, coral, 0, 1.43, -1.898, pairIcon, 0.006);
  pairBook.rotation.z = -0.06;
  const routineIcon = new THREE.Group(); routineIcon.name = 'permission-request-routine-icon'; routineIcon.position.x = 0; root.add(routineIcon);
  addBox('permission-request-calendar', 0.23, 0.22, 0.025, paper, 0, 1.58, -1.898, routineIcon, 0.008);
  addBox('permission-request-calendar-top', 0.23, 0.055, 0.03, coral, 0, 1.66, -1.878, routineIcon, 0.006);
  for (const x of [-0.055, 0.055]) {
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), mint);
    dot.position.set(x, 1.54, -1.875); dot.userData.noOutline = true; dot.layers.set(1); routineIcon.add(dot);
  }
  const permissionChoices = [
    { id: 'pair-request', x: -0.77, action: 'identify-polite-pair-work-permission-request' },
    { id: 'routine-statement', x: 0, action: 'permission-request-i-work-in-pairs' },
    { id: 'lunch-request', x: 0.77, action: 'permission-request-can-we-eat-lunch' },
  ];
  for (const choice of permissionChoices) {
    const hit = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.32), new THREE.MeshBasicMaterial({
      color: 0xffffff, transparent: true, opacity: 0.001, depthWrite: false, side: THREE.DoubleSide
    }));
    hit.name = `permission-request-world-${choice.id}-hit`;
    hit.position.set(choice.x, 1.58, -1.878); hit.userData.noOutline = true; root.add(hit);
    permissionRequestTargets.set(choice.id, ctx.registerInteract(hit, {
      id: `permission-request-world-${choice.id}`,
      label: `Present the ${choice.id.replaceAll('-', ' ')} card to the teacher`,
      location: 'classroom', range: 4.2, disabled: true,
      onUse: () => ctx.onPermissionRequestCardTap?.(choice.action)
    }));
    const pin = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 10), M.brass.clone());
    pin.name = `permission-request-feedback-${choice.id}`;
    pin.position.set(choice.x + 0.22, 1.75, -1.86); pin.userData.noOutline = true; pin.layers.set(1); root.add(pin);
    permissionRequestPins.set(choice.id, pin);
    const sign = new THREE.Group(); sign.name = `permission-request-mark-${choice.id}`; sign.visible = false; root.add(sign);
    const signMat = new THREE.MeshStandardMaterial({ color: 0x315348, roughness: 0.72 });
    const first = new THREE.Mesh(kit.rboxGeo(0.045, 0.012, 0.012, 0.002, 1), signMat);
    const second = new THREE.Mesh(kit.rboxGeo(0.075, 0.012, 0.012, 0.002, 1), signMat);
    first.position.set(choice.x + 0.21, 1.69, -1.852); first.rotation.z = -0.62; first.userData.noOutline = true; first.layers.set(1);
    second.position.set(choice.x + 0.255, 1.71, -1.852); second.rotation.z = 0.62; second.userData.noOutline = true; second.layers.set(1);
    sign.add(first, second); permissionRequestSigns.set(choice.id, sign);
  }
  const permissionPairReady = new THREE.Group(); permissionPairReady.name = 'permission-pair-work-ready'; permissionPairReady.visible = false; root.add(permissionPairReady);
  addBox('permission-pair-work-ready-plaque', 0.38, 0.20, 0.035, mint, 0, 1.12, -1.82, permissionPairReady, 0.012);
  const permissionCheck = addBox('permission-pair-work-ready-check-a', 0.11, 0.022, 0.018, paper, -0.045, 1.11, -1.795, permissionPairReady, 0.006);
  permissionCheck.rotation.z = -0.64;
  const permissionCheckLong = addBox('permission-pair-work-ready-check-b', 0.16, 0.022, 0.018, paper, 0.055, 1.13, -1.795, permissionPairReady, 0.006);
  permissionCheckLong.rotation.z = 0.64;
  ctx.setPermissionRequestStage = (stage) => {
    const active = false; // L013 now uses the shared intonation board; legacy pair-request cards stay retired.
    const completed = false;
    const visible = false;
    permissionRequestFeedback.clear();
    permissionRequestStage = stage;
    // The same wall board changes its symbols for this classroom scenario.
    genericBoardCardDecorations.forEach((part) => { part.visible = !statementIntonationVisible; });
    assemblyPole.visible = !statementIntonationVisible; assemblyFlag.visible = !statementIntonationVisible;
    topicBooks.forEach((book) => { book.visible = !visible; });
    topicRoutePins.forEach((pin) => { pin.visible = !visible; });
    pairIcon.visible = visible; routineIcon.visible = visible;
    permissionPairReady.visible = completed;
    permissionChoices.forEach((choice) => {
      const target = permissionRequestTargets.get(choice.id);
      target.disabled = !active;
      const feedback = permissionRequestFeedback.get(choice.id);
      const pin = permissionRequestPins.get(choice.id);
      const sign = permissionRequestSigns.get(choice.id);
      pin.visible = visible && feedback !== undefined;
      pin.material.color.set(feedback === false ? 0xd45c55 : 0x3f9a69);
      sign.visible = visible && feedback !== undefined;
      sign.children.forEach((part) => part.material.color.set(feedback === false ? 0x8f322c : 0x315348));
    });
    studentDesks[0].position.x = completed ? -0.38 : -0.52;
    studentDesks[1].position.x = completed ? 0.38 : 0.52;
  };
  ctx.setPermissionRequestFeedback = (id, correct) => {
    const pin = permissionRequestPins.get(id);
    if (!pin) return;
    permissionRequestFeedback.set(id, !!correct);
    pin.visible = true; pin.material.color.set(correct ? 0x3f9a69 : 0xd45c55);
    permissionRequestSigns.get(id).visible = true;
    permissionRequestSigns.get(id).children.forEach((part) => part.material.color.set(correct ? 0x315348 : 0x8f322c));
    pin.scale.setScalar(1.35);
  };

  // L014 makes intonation and meaning choices tangible on the same classroom board.
  const statementChoiceTargets = new Map();
  const statementChoiceFeedback = new Map();
  const statementChoicePins = new Map();
  const statementChoiceMarks = new Map();
  const statementChoiceRoot = new THREE.Group(); statementChoiceRoot.name = 'positive-statement-board-choices'; root.add(statementChoiceRoot);
  const statementChoices = [
    { id: 'falling-contour', x: -0.48, stage: 'statement-intonation-contour', action: 'choose-falling-positive-statement-contour', points: [[-0.16, 1.52], [-0.05, 1.57], [0.06, 1.62], [0.16, 1.67]], kind: 'contour' },
    { id: 'rising-contour', x: 0.48, stage: 'statement-intonation-contour', action: 'choose-rising-question-contour', points: [[-0.16, 1.67], [-0.05, 1.62], [0.06, 1.57], [0.16, 1.52]], kind: 'contour' },
    { id: 'classroom-rule', x: -0.70, stage: 'statement-intonation-match', action: 'match-positive-statement-to-classroom-rule', kind: 'rule' },
    { id: 'classroom-question', x: 0, stage: 'statement-intonation-match', action: 'match-rising-classroom-question', kind: 'question' },
    { id: 'permission-question', x: 0.70, stage: 'statement-intonation-match', action: 'match-permission-question', kind: 'permission' },
  ];
  for (const choice of statementChoices) {
    const card = new THREE.Group(); card.name = `positive-statement-choice-${choice.id}`; card.position.x = choice.x; statementChoiceRoot.add(card);
    choice.card = card;
    addBox(`positive-statement-choice-card-${choice.id}`, 0.58, 0.34, 0.025, paleOak, 0, 1.58, -1.908, card, 0.008);
    if (choice.kind === 'contour') {
      for (let i = 0; i < choice.points.length - 1; i++) {
        const [x1, y1] = choice.points[i]; const [x2, y2] = choice.points[i + 1];
        const dx = x2 - x1; const dy = y2 - y1; const length = Math.hypot(dx, dy);
        const segment = addBox(`positive-statement-contour-${choice.id}-${i}`, length, 0.035, 0.018, i < 2 ? mint : coral, (x1 + x2) / 2, (y1 + y2) / 2, -1.875, card, 0.006);
        segment.rotation.z = Math.atan2(dy, dx);
      }
    } else if (choice.kind === 'rule') {
      addBox('positive-statement-rule-board', 0.18, 0.12, 0.025, mint, 0, 1.58, -1.875, card, 0.008);
      addBox('positive-statement-rule-listener', 0.08, 0.08, 0.03, paper, 0, 1.59, -1.855, card, 0.005);
    } else if (choice.kind === 'question') {
      const bubble = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 10), coral);
      bubble.position.set(0, 1.59, -1.86); bubble.userData.noOutline = true; bubble.layers.set(1); card.add(bubble);
      const mark = addBox('positive-statement-question-mark', 0.025, 0.10, 0.018, paper, 0, 1.59, -1.83, card, 0.005);
      mark.rotation.z = 0.15;
    } else {
      const personA = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 10), mint);
      const personB = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 10), paper);
      personA.position.set(-0.06, 1.62, -1.86); personB.position.set(0.06, 1.62, -1.86);
      personA.userData.noOutline = true; personB.userData.noOutline = true; personA.layers.set(1); personB.layers.set(1); card.add(personA, personB);
    }
    const hit = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.34), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.001, depthWrite: false, side: THREE.DoubleSide }));
    hit.name = `positive-statement-world-${choice.id}-hit`; hit.position.set(choice.x, 1.58, -1.84); hit.userData.noOutline = true; root.add(hit);
    statementChoiceTargets.set(choice.id, ctx.registerInteract(hit, { id: `positive-statement-world-${choice.id}`, label: `Choose the ${choice.id.replaceAll('-', ' ')} example`, location: 'classroom', range: 4.2, disabled: true, onUse: () => ctx.onStatementIntonationCardTap?.(choice.action) }));
    const pin = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 10), M.brass.clone()); pin.name = `positive-statement-feedback-${choice.id}`; pin.visible = false; pin.position.set(choice.x + 0.22, 1.78, -1.84); pin.userData.noOutline = true; pin.layers.set(1); root.add(pin); statementChoicePins.set(choice.id, pin);
    const markGroup = new THREE.Group(); markGroup.visible = false; root.add(markGroup);
    const a = addBox(`positive-statement-mark-a-${choice.id}`, 0.045, 0.012, 0.012, M.trimWarm, choice.x + 0.16, 1.72, -1.82, markGroup, 0.002); a.rotation.z = -0.62;
    const b = addBox(`positive-statement-mark-b-${choice.id}`, 0.075, 0.012, 0.012, M.trimWarm, choice.x + 0.21, 1.74, -1.82, markGroup, 0.002); b.rotation.z = 0.62;
    statementChoiceMarks.set(choice.id, markGroup);
  }
  ctx.setStatementIntonationStage = (stage) => {
    const contour = stage === 'statement-intonation-contour' || stage === 'permission-request-statement-contour' || stage === 'permission-request-question-contour';
    const match = stage === 'statement-intonation-match';
    const visible = contour || match;
    if (stage !== statementIntonationStage) statementChoiceFeedback.clear();
    statementIntonationStage = stage;
    statementIntonationVisible = visible;
    statementChoiceRoot.visible = visible;
    genericBoardCardDecorations.forEach((part) => { part.visible = !visible; });
    assemblyPole.visible = !visible;
    assemblyFlag.visible = assemblyPole.visible;
    topicBooks.forEach((book) => { book.visible = assemblyPole.visible; });
    topicRoutePins.forEach((pin) => { pin.visible = assemblyPole.visible; });
    pairIcon.visible = false; routineIcon.visible = false; permissionPairReady.visible = false;
    for (const choice of statementChoices) {
      const active = visible && ((contour && choice.stage === 'statement-intonation-contour') || (match && choice.stage === 'statement-intonation-match'));
      choice.card.visible = active;
      const target = statementChoiceTargets.get(choice.id); target.disabled = !active;
      const feedback = statementChoiceFeedback.get(choice.id); const pin = statementChoicePins.get(choice.id); const mark = statementChoiceMarks.get(choice.id);
      pin.visible = active && feedback !== undefined; pin.material.color.set(feedback === false ? 0xd45c55 : 0x3f9a69);
      mark.visible = active && feedback !== undefined; mark.children.forEach((part) => part.material.color.set(feedback === false ? 0x8f322c : 0x315348));
    }
  };
  ctx.setStatementIntonationFeedback = (id, correct) => {
    const choice = statementChoices.find((row) => row.action === id); if (!choice) return;
    statementChoiceFeedback.set(choice.id, !!correct);
    const pin = statementChoicePins.get(choice.id); pin.visible = true; pin.material.color.set(correct ? 0x3f9a69 : 0xd45c55);
    const mark = statementChoiceMarks.get(choice.id); mark.visible = true; mark.children.forEach((part) => part.material.color.set(correct ? 0x315348 : 0x8f322c));
  };

  // L015 turns sentence building into a physical classroom-board task. Each
  // accepted role, verb and purpose is placed in its sentence rail; the last
  // tile marks the statement contour. The lesson-panel buttons remain an
  // accessible alternative and share the same actions and feedback.
  const dutySentenceRoot = new THREE.Group();
  dutySentenceRoot.name = 'class-leader-duty-sentence-board';
  dutySentenceRoot.visible = false;
  root.add(dutySentenceRoot);
  addBox('duty-sentence-board-frame', 2.12, 1.02, 0.055, paleOakMid, 0, 1.54, -1.845, dutySentenceRoot, 0.025);
  addBox('duty-sentence-board-paper', 2.00, 0.90, 0.018, paper, 0, 1.54, -1.808, dutySentenceRoot, 0.01);
  const dutySlotXs = [-0.73, -0.25, 0.25, 0.73];
  const dutySlotMaps = [
    detailCardMaterial('WHO\n?', '#d9e9ee').map,
    detailCardMaterial('DOES\n?', '#dcebdd').map,
    detailCardMaterial('WHY\n?', '#f4e3ad').map,
    detailCardMaterial('VOICE\n?', '#ead0df').map,
  ];
  const dutyFilledMaps = [
    detailCardMaterial('WHO\nclass leader', '#c9e8d0').map,
    detailCardMaterial('DOES\nhelps', '#c9e8d0').map,
    detailCardMaterial('WHY\nline up for assembly', '#c9e8d0').map,
    detailCardMaterial('VOICE\nfalling ↘', '#c9e8d0').map,
  ];
  const dutySlots = dutySlotXs.map((x, index) => {
    const slot = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 0.28), new THREE.MeshStandardMaterial({ map: dutySlotMaps[index], roughness: 0.82 }));
    slot.name = `duty-sentence-slot-${index + 1}`; slot.position.set(x, 1.82, -1.785); slot.userData.noOutline = true; slot.layers.set(1); dutySentenceRoot.add(slot);
    return slot;
  });
  const dutySentenceChoices = [
    { action: 'choose-a-class-leader-subject', wrong: 'duty-subject-assembly-hall', stage: 'duty-sentence-subject', slot: 0, labels: ['A class leader', 'The assembly hall'] },
    { action: 'choose-present-simple-helps-verb', wrong: 'duty-verb-help', stage: 'duty-sentence-verb', slot: 1, labels: ['helps', 'help'] },
    { action: 'choose-class-assembly-purpose', wrong: 'duty-purpose-lunch-trays', stage: 'duty-sentence-purpose', slot: 2, labels: ['line up for assembly', 'set out lunch trays'] },
    { action: 'choose-falling-class-leader-statement-contour', wrong: 'duty-contour-rising-question', stage: 'duty-sentence-contour', slot: 3, labels: ['Falling statement ↘', 'Rising question ↗'] },
  ];
  const dutyTargets = new Map();
  const dutyMarks = new Map();
  const dutyFeedback = new Map();
  let dutySentenceStage = '';
  const dutySelected = new Set();
  for (const [index, row] of dutySentenceChoices.entries()) {
    const choiceRoot = new THREE.Group();
    choiceRoot.name = `duty-sentence-choice-${index + 1}`;
    choiceRoot.visible = false;
    dutySentenceRoot.add(choiceRoot);
    for (const [side, action] of [row.action, row.wrong].entries()) {
      const x = side === 0 ? -0.52 : 0.52;
      const material = detailCardMaterial(row.labels[side], side === 0 ? '#e7f0df' : '#f2dfd5');
      const card = new THREE.Mesh(new THREE.PlaneGeometry(0.91, 0.34), material);
      card.name = `duty-sentence-card-${action}`; card.position.set(x, 1.34, -1.784); card.userData.noOutline = true; card.layers.set(1); choiceRoot.add(card);
      const hit = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.35), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.001, depthWrite: false, side: THREE.DoubleSide }));
      hit.name = `duty-sentence-world-${action}`; hit.position.set(x, 1.34, -1.758); hit.userData.noOutline = true; dutySentenceRoot.add(hit);
      dutyTargets.set(action, ctx.registerInteract(hit, { id: `duty-sentence-world-${action}`, label: `Build the sentence: ${row.labels[side]}`, location: 'classroom', range: 4.2, disabled: true, onUse: () => ctx.onDutySentenceCardTap?.(action) }));
      const mark = new THREE.Group(); mark.visible = false; mark.position.set(x + 0.39, 1.50, -1.75); dutySentenceRoot.add(mark);
      const markA = addBox(`duty-sentence-mark-a-${action}`, 0.045, 0.012, 0.012, M.trimWarm.clone(), 0, 0, 0, mark, 0.002); markA.rotation.z = -0.62;
      const markB = addBox(`duty-sentence-mark-b-${action}`, 0.075, 0.012, 0.012, M.trimWarm.clone(), 0.045, 0.018, 0, mark, 0.002); markB.rotation.z = 0.62;
      dutyMarks.set(action, mark);
    }
  }
  const dutyChoiceForAction = (action) => dutySentenceChoices.find((row) => row.action === action || row.wrong === action);
  ctx.setDutySentenceStage = (stage) => {
    const visible = stage?.startsWith('duty-sentence-') === true && !stage?.startsWith('duty-sentence-oral-');
    if (stage === 'duty-sentence-ready' && dutySentenceStage !== stage) {
      dutySelected.clear(); dutyFeedback.clear();
      dutySlots.forEach((slot, index) => { slot.material.map = dutySlotMaps[index]; slot.material.needsUpdate = true; });
    }
    if (stage !== dutySentenceStage) dutyFeedback.clear();
    dutySentenceStage = stage;
    dutySentenceRoot.visible = visible;
    genericBoardCardDecorations.forEach((part) => { part.visible = !visible && !statementIntonationVisible && permissionRequestStage !== 'permission-request-choose' && permissionRequestStage !== 'permission-request-complete'; });
    assemblyPole.visible = !visible && !statementIntonationVisible && permissionRequestStage !== 'permission-request-choose' && permissionRequestStage !== 'permission-request-complete';
    assemblyFlag.visible = assemblyPole.visible;
    topicBooks.forEach((book) => { book.visible = assemblyPole.visible; });
    topicRoutePins.forEach((pin) => { pin.visible = assemblyPole.visible; });
    for (const row of dutySentenceChoices) {
      const active = visible && stage === row.stage;
      const choiceRoot = dutySentenceRoot.getObjectByName(`duty-sentence-choice-${dutySentenceChoices.indexOf(row) + 1}`);
      choiceRoot.visible = active;
      for (const action of [row.action, row.wrong]) {
        const target = dutyTargets.get(action); if (target) target.disabled = !active;
        const mark = dutyMarks.get(action); if (mark) {
          const feedback = dutyFeedback.get(action);
          mark.visible = active && feedback !== undefined;
          mark.children.forEach((part) => part.material.color.set(feedback === false ? 0x8f322c : 0x315348));
        }
      }
    }
  };
  ctx.setDutySentenceFeedback = (action, correct) => {
    const row = dutyChoiceForAction(action); if (!row) return;
    dutyFeedback.set(action, !!correct);
    const mark = dutyMarks.get(action); if (mark) {
      mark.visible = true;
      mark.children.forEach((part) => part.material.color.set(correct ? 0x315348 : 0x8f322c));
    }
    if (correct && !dutySelected.has(row.slot)) {
      dutySelected.add(row.slot);
      dutySlots[row.slot].material.map = dutyFilledMaps[row.slot];
      dutySlots[row.slot].material.needsUpdate = true;
    }
  };

  // L016 makes the pre-reading notice model explorable on the classroom wall:
  // inspect the heading, connect the two relevant pictures, then predict why
  // the notice exists. Panel actions remain available with the same state.
  const readingNoticeRoot = new THREE.Group();
  readingNoticeRoot.name = 'republic-day-notice-board-world';
  readingNoticeRoot.visible = false;
  root.add(readingNoticeRoot);
  addBox('reading-notice-board-frame', 2.16, 1.30, 0.055, paleOakMid, 0, 1.55, -1.845, readingNoticeRoot, 0.025);
  addBox('reading-notice-board-paper', 2.04, 1.18, 0.018, paper, 0, 1.55, -1.808, readingNoticeRoot, 0.01);
  const noticeHeading = new THREE.Mesh(new THREE.PlaneGeometry(1.70, 0.28), detailCardMaterial('REPUBLIC DAY\nASSEMBLY NOTICE', '#f4e3ad'));
  noticeHeading.name = 'reading-notice-heading'; noticeHeading.position.set(0, 1.88, -1.782); noticeHeading.userData.noOutline = true; noticeHeading.layers.set(1); readingNoticeRoot.add(noticeHeading);
  const writingDutyHeading = new THREE.Mesh(new THREE.PlaneGeometry(1.70, 0.28), detailCardMaterial('CLASSROOM HELPER\nWELCOME NOTE', '#d5e8e6'));
  writingDutyHeading.name = 'writing-duty-classroom-helper-heading'; writingDutyHeading.position.copy(noticeHeading.position); writingDutyHeading.userData.noOutline = true; writingDutyHeading.layers.set(1); writingDutyHeading.visible = false; readingNoticeRoot.add(writingDutyHeading);
  const writingDutyRows = ['READER · NEW CLASSMATE', 'NEEDS · FIND ROOM 6'].map((label, index) => {
    const row = new THREE.Mesh(new THREE.PlaneGeometry(1.48, 0.15), detailCardMaterial(label, '#f8f0dc'));
    row.name = `writing-duty-note-clue-${index + 1}`; row.position.set(0, 1.62 - index * 0.19, -1.782); row.userData.noOutline = true; row.layers.set(1); row.visible = false; readingNoticeRoot.add(row); return row;
  });
  const writingTransferHeading = new THREE.Mesh(new THREE.PlaneGeometry(1.70, 0.28), detailCardMaterial('ASSEMBLY SETUP\nINDEPENDENT PLAN', '#d5e8e6'));
  writingTransferHeading.name = 'writing-transfer-assembly-plan-heading'; writingTransferHeading.position.copy(noticeHeading.position); writingTransferHeading.userData.noOutline = true; writingTransferHeading.layers.set(1); writingTransferHeading.visible = false; readingNoticeRoot.add(writingTransferHeading);
  const writingTransferRows = ['EVENT · ASSEMBLY SETUP', 'CLUE · FLAGS BEFORE ASSEMBLY'].map((label, index) => {
    const row = new THREE.Mesh(new THREE.PlaneGeometry(1.48, 0.15), detailCardMaterial(label, '#f8f0dc'));
    row.name = `writing-transfer-plan-clue-${index + 1}`; row.position.set(0, 1.62 - index * 0.19, -1.782); row.userData.noOutline = true; row.layers.set(1); row.visible = false; readingNoticeRoot.add(row); return row;
  });
  const writingModelHeading = new THREE.Mesh(new THREE.PlaneGeometry(1.70, 0.28), detailCardMaterial('MODEL CLASS LEADER\nMESSAGE CARD', '#d5e8e6'));
  writingModelHeading.name = 'writing-model-class-leader-heading'; writingModelHeading.position.copy(noticeHeading.position); writingModelHeading.userData.noOutline = true; writingModelHeading.layers.set(1); writingModelHeading.visible = false; readingNoticeRoot.add(writingModelHeading);
  const writingModelRows = ['OPEN · HELLO, TEAM!', 'TASK · PLACE FLAGS IN THE HALL', 'TIME · BEFORE ASSEMBLY'].map((label, index) => {
    const row = new THREE.Mesh(new THREE.PlaneGeometry(1.48, 0.13), detailCardMaterial(label, '#f8f0dc'));
    row.name = `writing-model-message-line-${index + 1}`; row.position.set(0, 1.65 - index * 0.16, -1.782); row.userData.noOutline = true; row.layers.set(1); row.visible = false; readingNoticeRoot.add(row); return row;
  });
  const writingGuidedHeading = new THREE.Mesh(new THREE.PlaneGeometry(1.70, 0.28), detailCardMaterial('QUIET ENTRY\nGUIDED NOTICE', '#d5e8e6'));
  writingGuidedHeading.name = 'writing-guided-quiet-entry-heading'; writingGuidedHeading.position.copy(noticeHeading.position); writingGuidedHeading.userData.noOutline = true; writingGuidedHeading.layers.set(1); writingGuidedHeading.visible = false; readingNoticeRoot.add(writingGuidedHeading);
  const writingGuidedRows = ['ACTION · ENTER QUIETLY', 'PLACE · LIBRARY CORRIDOR', 'WAIT · BY ROOM 6'].map((label, index) => {
    const row = new THREE.Mesh(new THREE.PlaneGeometry(1.48, 0.13), detailCardMaterial(label, '#f8f0dc'));
    row.name = `writing-guided-quiet-entry-line-${index + 1}`; row.position.set(0, 1.65 - index * 0.16, -1.782); row.userData.noOutline = true; row.layers.set(1); row.visible = false; readingNoticeRoot.add(row); return row;
  });
  const writingTransferModelHeading = new THREE.Mesh(new THREE.PlaneGeometry(1.70, 0.28), detailCardMaterial('ASSEMBLY MEETING\nNEW MODEL CARD', '#d5e8e6'));
  writingTransferModelHeading.name = 'writing-transfer-model-assembly-heading'; writingTransferModelHeading.position.copy(noticeHeading.position); writingTransferModelHeading.userData.noOutline = true; writingTransferModelHeading.layers.set(1); writingTransferModelHeading.visible = false; readingNoticeRoot.add(writingTransferModelHeading);
  const writingTransferModelRows = ['OPEN · GOOD MORNING, TEAM!', 'EVENT · ASSEMBLY MEETING', 'WHERE/WHEN · MAIN GATE · 8:30'].map((label, index) => {
    const row = new THREE.Mesh(new THREE.PlaneGeometry(1.48, 0.13), detailCardMaterial(label, '#f8f0dc'));
    row.name = `writing-transfer-model-line-${index + 1}`; row.position.set(0, 1.65 - index * 0.16, -1.782); row.userData.noOutline = true; row.layers.set(1); row.visible = false; readingNoticeRoot.add(row); return row;
  });
  const writingContentHeading = new THREE.Mesh(new THREE.PlaneGeometry(1.70, 0.28), detailCardMaterial('ASSEMBLY HELPER\nSOURCE CARD', '#d5e8e6'));
  writingContentHeading.name = 'writing-content-assembly-source-heading'; writingContentHeading.position.copy(noticeHeading.position); writingContentHeading.userData.noOutline = true; writingContentHeading.layers.set(1); writingContentHeading.visible = false; readingNoticeRoot.add(writingContentHeading);
  const writingContentRows = ['MEET · 8:30 AT MAIN GATE', 'PURPOSE · COORDINATE HELPERS', 'ITEM · BRING A FLAG'].map((label, index) => {
    const row = new THREE.Mesh(new THREE.PlaneGeometry(1.48, 0.13), detailCardMaterial(label, '#f8f0dc'));
    row.name = `writing-content-source-line-${index + 1}`; row.position.set(0, 1.65 - index * 0.16, -1.782); row.userData.noOutline = true; row.layers.set(1); row.visible = false; readingNoticeRoot.add(row); return row;
  });
  const writingRouteHeading = new THREE.Mesh(new THREE.PlaneGeometry(1.70, 0.28), detailCardMaterial('NEW VISITOR\nSCHOOL MAP', '#d5e8e6'));
  writingRouteHeading.name = 'writing-route-school-map-heading'; writingRouteHeading.position.copy(noticeHeading.position); writingRouteHeading.userData.noOutline = true; writingRouteHeading.layers.set(1); writingRouteHeading.visible = false; readingNoticeRoot.add(writingRouteHeading);
  const writingRouteRows = ['START · MAIN GATE', 'TURN · LEFT', 'GOAL · LIBRARY'].map((label, index) => {
    const row = new THREE.Mesh(new THREE.PlaneGeometry(1.48, 0.13), detailCardMaterial(label, index === 1 ? '#c9e8d0' : '#f8f0dc'));
    row.name = `writing-route-map-clue-${index + 1}`; row.position.set(0, 1.65 - index * 0.16, -1.782); row.userData.noOutline = true; row.layers.set(1); row.visible = false; readingNoticeRoot.add(row); return row;
  });
  const writingContentTransferHeading = new THREE.Mesh(new THREE.PlaneGeometry(1.70, 0.28), detailCardMaterial('REPUBLIC DAY\nREHEARSAL CARD', '#d5e8e6'));
  writingContentTransferHeading.name = 'writing-content-transfer-rehearsal-heading'; writingContentTransferHeading.position.copy(noticeHeading.position); writingContentTransferHeading.userData.noOutline = true; writingContentTransferHeading.layers.set(1); writingContentTransferHeading.visible = false; readingNoticeRoot.add(writingContentTransferHeading);
  const writingContentTransferRows = ['WHEN · FRIDAY 10:00', 'WHERE · ASSEMBLY HALL', 'BRING · A SMALL FLAG'].map((label, index) => {
    const row = new THREE.Mesh(new THREE.PlaneGeometry(1.48, 0.13), detailCardMaterial(label, '#f8f0dc'));
    row.name = `writing-content-transfer-source-line-${index + 1}`; row.position.set(0, 1.65 - index * 0.16, -1.782); row.userData.noOutline = true; row.layers.set(1); row.visible = false; readingNoticeRoot.add(row); return row;
  });
  const writingComposeHeading = new THREE.Mesh(new THREE.PlaneGeometry(1.70, 0.28), detailCardMaterial('BUILD A REPUBLIC DAY\nNOTICE FOR CLASSMATES', '#d5e8e6'));
  writingComposeHeading.name = 'writing-compose-republic-day-heading'; writingComposeHeading.position.copy(noticeHeading.position); writingComposeHeading.userData.noOutline = true; writingComposeHeading.layers.set(1); writingComposeHeading.visible = false; readingNoticeRoot.add(writingComposeHeading);
  const writingComposeRows = ['FORMAT · NOTICE', 'TO · DEAR CLASSMATES', 'MEET · HALL · FRIDAY 10:00', 'BRING · SMALL FLAG'].map((label, index) => {
    const row = new THREE.Mesh(new THREE.PlaneGeometry(1.50, 0.13), detailCardMaterial(label, '#c9e8d0'));
    row.name = `writing-compose-built-line-${index + 1}`; row.position.set(0, 1.62 - index * 0.16, -1.782); row.userData.noOutline = true; row.layers.set(1); row.visible = false; readingNoticeRoot.add(row); return row;
  });
  const writingResponsibilityHeading = new THREE.Mesh(new THREE.PlaneGeometry(1.70, 0.28), detailCardMaterial('CLASSROOM DUTY\nNOTE FOR CLASSMATES', '#d5e8e6'));
  writingResponsibilityHeading.name = 'writing-responsibility-note-heading'; writingResponsibilityHeading.position.copy(noticeHeading.position); writingResponsibilityHeading.position.y += 0.08; writingResponsibilityHeading.userData.noOutline = true; writingResponsibilityHeading.layers.set(1); writingResponsibilityHeading.visible = false; readingNoticeRoot.add(writingResponsibilityHeading);
  const writingResponsibilityRows = ['FORMAT · DUTY NOTE', 'TO · CLASSMATES', 'DUTY · CHECK\nDESKS BEFORE CLASS', 'DETAIL · RETURN\nBOOKS TO THE SHELF'].map((label, index) => {
    const row = new THREE.Mesh(new THREE.PlaneGeometry(1.70, 0.18), detailCardMaterial(label, '#245b70', '#fff6dd'));
    row.name = `writing-responsibility-built-line-${index + 1}`; row.position.set(0, 1.68 - index * 0.18, -1.782); row.userData.noOutline = true; row.layers.set(1); row.visible = false; readingNoticeRoot.add(row); return row;
  });
  const writingLeaderHeading = new THREE.Mesh(new THREE.PlaneGeometry(1.70, 0.28), detailCardMaterial('CLASS LEADER DUTY\nNOTE FOR STUDENTS', '#d5e8e6'));
  writingLeaderHeading.name = 'writing-leader-transfer-heading'; writingLeaderHeading.position.copy(noticeHeading.position); writingLeaderHeading.position.y += 0.08; writingLeaderHeading.userData.noOutline = true; writingLeaderHeading.layers.set(1); writingLeaderHeading.visible = false; readingNoticeRoot.add(writingLeaderHeading);
  const writingLeaderRows = ['FORMAT · DUTY NOTE', 'TO · STUDENT HELPERS', 'DUTY · STAGE THE FLAGS', 'DETAIL · HALL · BEFORE ASSEMBLY'].map((label, index) => {
    const row = new THREE.Mesh(new THREE.PlaneGeometry(1.70, 0.18), detailCardMaterial(label, '#245b70', '#fff6dd'));
    row.name = `writing-leader-transfer-built-line-${index + 1}`; row.position.set(0, 1.68 - index * 0.18, -1.782); row.userData.noOutline = true; row.layers.set(1); row.visible = false; readingNoticeRoot.add(row); return row;
  });
  const writingReorganizeHeading = new THREE.Mesh(new THREE.PlaneGeometry(1.70, 0.28), detailCardMaterial('REORGANIZE THE SOURCE\nFOR STUDENT VOLUNTEERS', '#d5e8e6'));
  writingReorganizeHeading.name = 'writing-reorganize-heading'; writingReorganizeHeading.position.copy(noticeHeading.position); writingReorganizeHeading.position.y += 0.08; writingReorganizeHeading.userData.noOutline = true; writingReorganizeHeading.layers.set(1); writingReorganizeHeading.visible = false; readingNoticeRoot.add(writingReorganizeHeading);
  const writingReorganizeRows = ['PURPOSE · PREPARE ASSEMBLY', 'FACTS · FLAGS BEFORE 9:00', 'TO · STUDENT VOLUNTEERS', 'ORDER · READER BEFORE DUTY'].map((label, index) => {
    const row = new THREE.Mesh(new THREE.PlaneGeometry(1.70, 0.18), detailCardMaterial(label, '#385d86', '#fff6dd'));
    row.name = `writing-reorganize-built-line-${index + 1}`; row.position.set(0, 1.68 - index * 0.18, -1.782); row.userData.noOutline = true; row.layers.set(1); row.visible = false; readingNoticeRoot.add(row); return row;
  });
  const writingQuietReorgHeading = new THREE.Mesh(new THREE.PlaneGeometry(1.70, 0.28), detailCardMaterial('QUIET ENTRY\nWELCOME NOTE', '#d5e8e6'));
  writingQuietReorgHeading.name = 'writing-quiet-reorg-heading'; writingQuietReorgHeading.position.copy(noticeHeading.position); writingQuietReorgHeading.position.y += 0.08; writingQuietReorgHeading.userData.noOutline = true; writingQuietReorgHeading.layers.set(1); writingQuietReorgHeading.visible = false; readingNoticeRoot.add(writingQuietReorgHeading);
  const writingQuietReorgRows = ['PURPOSE · CALM LIBRARY ENTRY', 'PLACE · LIBRARY CORRIDOR', 'TO · NEW LIBRARY READERS', 'ORDER · ENTER QUIETLY · WAIT ROOM 6'].map((label, index) => {
    const row = new THREE.Mesh(new THREE.PlaneGeometry(1.70, 0.18), detailCardMaterial(label, '#2e6d63', '#fff6dd'));
    row.name = `writing-quiet-reorg-built-line-${index + 1}`; row.position.set(0, 1.68 - index * 0.18, -1.782); row.userData.noOutline = true; row.layers.set(1); row.visible = false; readingNoticeRoot.add(row); return row;
  });
  const writingAssemblyTransferHeading = new THREE.Mesh(new THREE.PlaneGeometry(1.70, 0.28), detailCardMaterial('MORNING ASSEMBLY\nHELPER MESSAGE', '#d5e8e6'));
  writingAssemblyTransferHeading.name = 'writing-assembly-transfer-heading'; writingAssemblyTransferHeading.position.copy(noticeHeading.position); writingAssemblyTransferHeading.position.y += 0.08; writingAssemblyTransferHeading.userData.noOutline = true; writingAssemblyTransferHeading.layers.set(1); writingAssemblyTransferHeading.visible = false; readingNoticeRoot.add(writingAssemblyTransferHeading);
  const writingAssemblyTransferRows = ['PURPOSE · PREPARE ASSEMBLY', 'WHEN · MONDAY · 8:30', 'WHERE · MAIN HALL · FLAG', 'TO · CLASS HELPERS · GREET FIRST'].map((label, index) => {
    const row = new THREE.Mesh(new THREE.PlaneGeometry(1.70, 0.18), detailCardMaterial(label, '#315c86', '#fff6dd'));
    row.name = `writing-assembly-transfer-built-line-${index + 1}`; row.position.set(0, 1.68 - index * 0.18, -1.782); row.userData.noOutline = true; row.layers.set(1); row.visible = false; readingNoticeRoot.add(row); return row;
  });
  const writingRevisionModelHeading = new THREE.Mesh(new THREE.PlaneGeometry(1.70, 0.28), detailCardMaterial('DRAFT CHECK\nUSE THE EVIDENCE', '#d5e8e6'));
  writingRevisionModelHeading.name = 'writing-revision-model-heading'; writingRevisionModelHeading.position.copy(noticeHeading.position); writingRevisionModelHeading.position.y += 0.08; writingRevisionModelHeading.userData.noOutline = true; writingRevisionModelHeading.layers.set(1); writingRevisionModelHeading.visible = false; readingNoticeRoot.add(writingRevisionModelHeading);
  const writingRevisionModelRows = ['MISMATCH · DRAFT 9:00 / SOURCE 8:30', 'EDIT · CHANGE THE MEETING TO 8:30', 'REASON · CHECK THE WRITTEN EVIDENCE'].map((label, index) => {
    const row = new THREE.Mesh(new THREE.PlaneGeometry(1.70, 0.18), detailCardMaterial(label, '#6a4a8a', '#fff6dd'));
    row.name = `writing-revision-model-built-line-${index + 1}`; row.position.set(0, 1.62 - index * 0.20, -1.782); row.userData.noOutline = true; row.layers.set(1); row.visible = false; readingNoticeRoot.add(row); return row;
  });
  const writingRevisionTransferHeading = new THREE.Mesh(new THREE.PlaneGeometry(1.70, 0.28), detailCardMaterial('REPUBLIC DAY DISPLAY\nREVISE FOR A READER', '#d5e8e6'));
  writingRevisionTransferHeading.name = 'writing-revision-transfer-heading'; writingRevisionTransferHeading.position.copy(noticeHeading.position); writingRevisionTransferHeading.position.y += 0.08; writingRevisionTransferHeading.userData.noOutline = true; writingRevisionTransferHeading.layers.set(1); writingRevisionTransferHeading.visible = false; readingNoticeRoot.add(writingRevisionTransferHeading);
  const writingRevisionTransferSourceRows = ['DRAFT · LOOK AT THE CLASS FLAG', 'PEER · WHERE IS THE FLAG?', 'SOURCE · NEXT TO THE LIBRARY'].map((label, index) => {
    const row = new THREE.Mesh(new THREE.PlaneGeometry(1.70, 0.18), detailCardMaterial(label, '#375b80', '#fff6dd'));
    row.name = `writing-revision-transfer-source-${index + 1}`; row.position.set(0, 1.68 - index * 0.20, -1.782); row.userData.noOutline = true; row.layers.set(1); row.visible = false; readingNoticeRoot.add(row); return row;
  });
  const writingRevisionTransferResultRows = ['ADD · FLAG DISPLAY LOCATION', 'SENTENCE · NEXT TO THE LIBRARY', 'REASON · PEER NOTE + SOURCE'].map((label, index) => {
    const row = new THREE.Mesh(new THREE.PlaneGeometry(1.70, 0.18), detailCardMaterial(label, '#316d62', '#fff6dd'));
    row.name = `writing-revision-transfer-result-${index + 1}`; row.position.set(0, 1.68 - index * 0.20, -1.782); row.userData.noOutline = true; row.layers.set(1); row.visible = false; readingNoticeRoot.add(row); return row;
  });
  const speakingPrepModelHeading = new THREE.Mesh(new THREE.PlaneGeometry(1.70, 0.28), detailCardMaterial('REPUBLIC DAY\nSPEAKING INTENTION MAP', '#d5e8e6'));
  speakingPrepModelHeading.name = 'speaking-prep-model-heading'; speakingPrepModelHeading.position.copy(noticeHeading.position); speakingPrepModelHeading.position.y += 0.08; speakingPrepModelHeading.userData.noOutline = true; speakingPrepModelHeading.layers.set(1); speakingPrepModelHeading.visible = false; readingNoticeRoot.add(speakingPrepModelHeading);
  const speakingPrepModelSourceRows = ['SOURCE · CLASS TEAM', 'EVENT · REPUBLIC DAY ASSEMBLY', 'MEET · HALL · 8:30 · FLAG'].map((label, index) => {
    const row = new THREE.Mesh(new THREE.PlaneGeometry(1.70, 0.18), detailCardMaterial(label, '#3b6f86', '#fff6dd'));
    row.name = `speaking-prep-model-source-${index + 1}`; row.position.set(0, 1.68 - index * 0.20, -1.782); row.userData.noOutline = true; row.layers.set(1); row.visible = false; readingNoticeRoot.add(row); return row;
  });
  const speakingPrepModelResultRows = ['WHO · CLASS HELPERS', 'WHY · PREPARE FOR ASSEMBLY', 'DETAIL · HALL · 8:30 · CLASS FLAG'].map((label, index) => {
    const row = new THREE.Mesh(new THREE.PlaneGeometry(1.70, 0.18), detailCardMaterial(label, '#316d62', '#fff6dd'));
    row.name = `speaking-prep-model-result-${index + 1}`; row.position.set(0, 1.68 - index * 0.20, -1.782); row.userData.noOutline = true; row.layers.set(1); row.visible = false; readingNoticeRoot.add(row); return row;
  });
  const speakingPrepGuidedHeading = new THREE.Mesh(new THREE.PlaneGeometry(1.70, 0.28), detailCardMaterial('ASSEMBLY\nHELPER ROLE BOARD', '#f4e3ad'));
  speakingPrepGuidedHeading.name = 'speaking-prep-guided-heading'; speakingPrepGuidedHeading.position.copy(noticeHeading.position); speakingPrepGuidedHeading.position.y += 0.08; speakingPrepGuidedHeading.userData.noOutline = true; speakingPrepGuidedHeading.layers.set(1); speakingPrepGuidedHeading.visible = false; readingNoticeRoot.add(speakingPrepGuidedHeading);
  const speakingPrepGuidedSourceRows = ['FLAG TEAM · TWO HELPERS', 'WELCOME TEAM · ONE HELPER', 'MEETING · MAIN HALL · 8:30'].map((label, index) => {
    const row = new THREE.Mesh(new THREE.PlaneGeometry(1.70, 0.18), detailCardMaterial(label, '#3b6f86', '#fff6dd'));
    row.name = `speaking-prep-guided-source-${index + 1}`; row.position.set(0, 1.68 - index * 0.20, -1.782); row.userData.noOutline = true; row.layers.set(1); row.visible = false; readingNoticeRoot.add(row); return row;
  });
  const speakingPrepGuidedResultRows = ['WHO · CLASS HELPER TEAM', 'WHY · ASSIGN ASSEMBLY ROLES', 'SUPPORT · ROLE BOARD'].map((label, index) => {
    const row = new THREE.Mesh(new THREE.PlaneGeometry(1.70, 0.18), detailCardMaterial(label, '#316d62', '#fff6dd'));
    row.name = `speaking-prep-guided-result-${index + 1}`; row.position.set(0, 1.68 - index * 0.20, -1.782); row.userData.noOutline = true; row.layers.set(1); row.visible = false; readingNoticeRoot.add(row); return row;
  });
  const speakingPrepTransferHeading = new THREE.Mesh(new THREE.PlaneGeometry(1.70, 0.28), detailCardMaterial('CELEBRATION\nHELPER PLAN', '#d5e8e6'));
  speakingPrepTransferHeading.name = 'speaking-prep-transfer-heading'; speakingPrepTransferHeading.position.copy(noticeHeading.position); speakingPrepTransferHeading.position.y += 0.08; speakingPrepTransferHeading.userData.noOutline = true; speakingPrepTransferHeading.layers.set(1); speakingPrepTransferHeading.visible = false; readingNoticeRoot.add(speakingPrepTransferHeading);
  const speakingPrepTransferSourceRows = ['EVENT · SCHOOL CELEBRATION', 'HELPERS · PREPARE THE HALL', 'DETAIL · FLAGS · 8:30'].map((label, index) => {
    const row = new THREE.Mesh(new THREE.PlaneGeometry(1.70, 0.18), detailCardMaterial(label, '#3b6f86', '#fff6dd'));
    row.name = `speaking-prep-transfer-source-${index + 1}`; row.position.set(0, 1.68 - index * 0.20, -1.782); row.userData.noOutline = true; row.layers.set(1); row.visible = false; readingNoticeRoot.add(row); return row;
  });
  const speakingPrepTransferResultRows = ['OPENING · HELPER TEAM', 'DETAIL · MAIN HALL · FLAGS · 8:30', 'CLOSING · OFFER TO HELP'].map((label, index) => {
    const row = new THREE.Mesh(new THREE.PlaneGeometry(1.70, 0.18), detailCardMaterial(label, '#316d62', '#fff6dd'));
    row.name = `speaking-prep-transfer-result-${index + 1}`; row.position.set(0, 1.68 - index * 0.20, -1.782); row.userData.noOutline = true; row.layers.set(1); row.visible = false; readingNoticeRoot.add(row); return row;
  });
  const helperNoticeHeading = new THREE.Mesh(new THREE.PlaneGeometry(1.70, 0.28), detailCardMaterial('CLASS HELPER\nROUTE NOTICE', '#f4e3ad'));
  helperNoticeHeading.name = 'reading-helper-notice-heading'; helperNoticeHeading.position.copy(noticeHeading.position); helperNoticeHeading.userData.noOutline = true; helperNoticeHeading.layers.set(1); helperNoticeHeading.visible = false; readingNoticeRoot.add(helperNoticeHeading);
  const welcomeNoticeHeading = new THREE.Mesh(new THREE.PlaneGeometry(1.70, 0.28), detailCardMaterial('NEW STUDENT\nWELCOME NOTICE', '#f4e3ad'));
  welcomeNoticeHeading.name = 'reading-welcome-notice-heading'; welcomeNoticeHeading.position.copy(noticeHeading.position); welcomeNoticeHeading.userData.noOutline = true; welcomeNoticeHeading.layers.set(1); welcomeNoticeHeading.visible = false; readingNoticeRoot.add(welcomeNoticeHeading);
  const skimNoticeHeading = new THREE.Mesh(new THREE.PlaneGeometry(1.70, 0.28), detailCardMaterial('ASSEMBLY HELPERS\nSCHOOL NOTICE', '#f4e3ad'));
  skimNoticeHeading.name = 'reading-skim-notice-heading'; skimNoticeHeading.position.copy(noticeHeading.position); skimNoticeHeading.userData.noOutline = true; skimNoticeHeading.layers.set(1); skimNoticeHeading.visible = false; readingNoticeRoot.add(skimNoticeHeading);
  const scanNoticeHeading = new THREE.Mesh(new THREE.PlaneGeometry(1.70, 0.28), detailCardMaterial('QUIET CLASSROOM\nENTRY NOTICE', '#f4e3ad'));
  scanNoticeHeading.name = 'reading-scan-notice-heading'; scanNoticeHeading.position.copy(noticeHeading.position); scanNoticeHeading.userData.noOutline = true; scanNoticeHeading.layers.set(1); scanNoticeHeading.visible = false; readingNoticeRoot.add(scanNoticeHeading);
  const detailNoticeHeading = new THREE.Mesh(new THREE.PlaneGeometry(1.70, 0.28), detailCardMaterial('NATIONAL DAY\nHELPERS NOTICE', '#f4e3ad'));
  detailNoticeHeading.name = 'reading-detail-notice-heading'; detailNoticeHeading.position.copy(noticeHeading.position); detailNoticeHeading.userData.noOutline = true; detailNoticeHeading.layers.set(1); detailNoticeHeading.visible = false; readingNoticeRoot.add(detailNoticeHeading);
  const meaningNoticeHeading = new THREE.Mesh(new THREE.PlaneGeometry(1.70, 0.28), detailCardMaterial('PREDICTION CHECK\nFLAG DUTY NOTICE', '#f4e3ad'));
  meaningNoticeHeading.name = 'reading-meaning-notice-heading'; meaningNoticeHeading.position.copy(noticeHeading.position); meaningNoticeHeading.userData.noOutline = true; meaningNoticeHeading.layers.set(1); meaningNoticeHeading.visible = false; readingNoticeRoot.add(meaningNoticeHeading);
  const routeNoticeHeading = new THREE.Mesh(new THREE.PlaneGeometry(1.70, 0.28), detailCardMaterial('WELCOME VISITOR\nROUTE NOTICE', '#f4e3ad'));
  routeNoticeHeading.name = 'reading-route-notice-heading'; routeNoticeHeading.position.copy(noticeHeading.position); routeNoticeHeading.userData.noOutline = true; routeNoticeHeading.layers.set(1); routeNoticeHeading.visible = false; readingNoticeRoot.add(routeNoticeHeading);
  const inferenceNoticeHeading = new THREE.Mesh(new THREE.PlaneGeometry(1.70, 0.28), detailCardMaterial('CELEBRATION TASKS\nNEW NOTICE', '#f4e3ad'));
  inferenceNoticeHeading.name = 'reading-inference-notice-heading'; inferenceNoticeHeading.position.copy(noticeHeading.position); inferenceNoticeHeading.userData.noOutline = true; inferenceNoticeHeading.layers.set(1); inferenceNoticeHeading.visible = false; readingNoticeRoot.add(inferenceNoticeHeading);
  const reflectionJournalHeading = new THREE.Mesh(new THREE.PlaneGeometry(1.70, 0.28), detailCardMaterial('READING JOURNAL\nFICTIONAL MODEL', '#f4e3ad'));
  reflectionJournalHeading.name = 'reading-reflection-journal-heading'; reflectionJournalHeading.position.copy(noticeHeading.position); reflectionJournalHeading.userData.noOutline = true; reflectionJournalHeading.layers.set(1); reflectionJournalHeading.visible = false; readingNoticeRoot.add(reflectionJournalHeading);
  const peerReflectionHeading = new THREE.Mesh(new THREE.PlaneGeometry(1.70, 0.28), detailCardMaterial('READING PARTNERS\nFICTIONAL PEER CARD', '#d5e8e6'));
  peerReflectionHeading.name = 'reading-peer-reflection-heading'; peerReflectionHeading.position.copy(noticeHeading.position); peerReflectionHeading.userData.noOutline = true; peerReflectionHeading.layers.set(1); peerReflectionHeading.visible = false; readingNoticeRoot.add(peerReflectionHeading);
  const revisionNoticeHeading = new THREE.Mesh(new THREE.PlaneGeometry(1.70, 0.28), detailCardMaterial('VISITOR DAY\nINDEPENDENT REVISION', '#f4e3ad'));
  revisionNoticeHeading.name = 'reading-revision-notice-heading'; revisionNoticeHeading.position.copy(noticeHeading.position); revisionNoticeHeading.userData.noOutline = true; revisionNoticeHeading.layers.set(1); revisionNoticeHeading.visible = false; readingNoticeRoot.add(revisionNoticeHeading);
  const vocabularyNoticeHeading = new THREE.Mesh(new THREE.PlaneGeometry(1.70, 0.28), detailCardMaterial('VISITOR DAY\nWORD IN CONTEXT', '#d5e8e6'));
  vocabularyNoticeHeading.name = 'reading-vocabulary-notice-heading'; vocabularyNoticeHeading.position.copy(noticeHeading.position); vocabularyNoticeHeading.userData.noOutline = true; vocabularyNoticeHeading.layers.set(1); vocabularyNoticeHeading.visible = false; readingNoticeRoot.add(vocabularyNoticeHeading);
  const supportNoticeHeading = new THREE.Mesh(new THREE.PlaneGeometry(1.70, 0.28), detailCardMaterial('TEAM PROJECT\nHELP EACH TEAM', '#d5e8e6'));
  supportNoticeHeading.name = 'reading-support-notice-heading'; supportNoticeHeading.position.copy(noticeHeading.position); supportNoticeHeading.userData.noOutline = true; supportNoticeHeading.layers.set(1); supportNoticeHeading.visible = false; readingNoticeRoot.add(supportNoticeHeading);
  const leadVolunteerHeading = new THREE.Mesh(new THREE.PlaneGeometry(1.70, 0.28), detailCardMaterial('REPUBLIC DAY TEAM\nLEADERSHIP CLUES', '#d5e8e6'));
  leadVolunteerHeading.name = 'reading-lead-volunteer-heading'; leadVolunteerHeading.position.copy(noticeHeading.position); leadVolunteerHeading.userData.noOutline = true; leadVolunteerHeading.layers.set(1); leadVolunteerHeading.visible = false; readingNoticeRoot.add(leadVolunteerHeading);
  const leadPresentationHeading = new THREE.Mesh(new THREE.PlaneGeometry(1.70, 0.28), detailCardMaterial('GROUP PRESENTATION\nA NEW TEAM CONTEXT', '#d5e8e6'));
  leadPresentationHeading.name = 'reading-lead-presentation-heading'; leadPresentationHeading.position.copy(noticeHeading.position); leadPresentationHeading.userData.noOutline = true; leadPresentationHeading.layers.set(1); leadPresentationHeading.visible = false; readingNoticeRoot.add(leadPresentationHeading);
  const leadVolunteerRows = ['NISA · ASSIGNS TEAM ROLES', 'TEAM · FOLLOWS HER PLAN', 'EVENT · PARADE PREPARATION'].map((label, index) => {
    const row = new THREE.Mesh(new THREE.PlaneGeometry(1.48, 0.14), detailCardMaterial(label, '#f8f0dc'));
    row.name = `reading-lead-volunteer-row-${index + 1}`; row.position.set(0, 1.60 - index * 0.19, -1.782); row.userData.noOutline = true; row.layers.set(1); row.visible = false; readingNoticeRoot.add(row); return row;
  });
  const leadPresentationRows = ['MIRA · SETS THE ORDER', 'TEAM · FOLLOWS HER PLAN', 'CONTEXT · CLASS PRESENTATION'].map((label, index) => {
    const row = new THREE.Mesh(new THREE.PlaneGeometry(1.48, 0.14), detailCardMaterial(label, '#f8f0dc'));
    row.name = `reading-lead-presentation-row-${index + 1}`; row.position.set(0, 1.60 - index * 0.19, -1.782); row.userData.noOutline = true; row.layers.set(1); row.visible = false; readingNoticeRoot.add(row); return row;
  });
  const supportEvidenceRows = ['ROLE · CLASS LEADER', 'ACTION · HELPS EACH TEAM', 'GOAL · FINISH THE DISPLAY'].map((label, index) => {
    const row = new THREE.Mesh(new THREE.PlaneGeometry(1.48, 0.14), detailCardMaterial(label, '#f8f0dc'));
    row.name = `reading-support-evidence-row-${index + 1}`; row.position.set(0, 1.60 - index * 0.19, -1.782); row.userData.noOutline = true; row.layers.set(1); row.visible = false; readingNoticeRoot.add(row); return row;
  });
  const meaningEvidenceRows = ['ROLE · CLASS LEADERS', 'ACTION · PLACE FLAGS', 'TIME · 8:30 · ROOM 6'].map((label, index) => {
    const row = new THREE.Mesh(new THREE.PlaneGeometry(1.48, 0.12), detailCardMaterial(label, '#f8f0dc'));
    row.name = `reading-meaning-evidence-row-${index + 1}`; row.position.set(0, 1.68 - index * 0.15, -1.782); row.userData.noOutline = true; row.layers.set(1); row.visible = false; readingNoticeRoot.add(row); return row;
  });
  const routeEvidenceRows = ['FIRST · SIGN IN AT OFFICE', 'THEN · FOLLOW STUDENT GUIDE', 'DESTINATION · ASSEMBLY HALL'].map((label, index) => {
    const row = new THREE.Mesh(new THREE.PlaneGeometry(1.48, 0.12), detailCardMaterial(label, '#f8f0dc'));
    row.name = `reading-route-evidence-row-${index + 1}`; row.position.set(0, 1.68 - index * 0.15, -1.782); row.userData.noOutline = true; row.layers.set(1); row.visible = false; readingNoticeRoot.add(row); return row;
  });
  const inferenceEvidenceRows = ['STUDENTS · FOLD PAPER FLAGS', 'CLASS LEADERS · PLACE FLAGS', 'LOCATION · BY HALL DOORS'].map((label, index) => {
    const row = new THREE.Mesh(new THREE.PlaneGeometry(1.48, 0.12), detailCardMaterial(label, '#f8f0dc'));
    row.name = `reading-inference-evidence-row-${index + 1}`; row.position.set(0, 1.64 - index * 0.14, -1.782); row.userData.noOutline = true; row.layers.set(1); row.visible = false; readingNoticeRoot.add(row); return row;
  });
  const revisionEvidenceRows = ['ROLE · CLASS LEADERS GUIDE VISITORS', 'DESTINATION · ASSEMBLY HALL'].map((label, index) => {
    const row = new THREE.Mesh(new THREE.PlaneGeometry(1.48, 0.14), detailCardMaterial(label, '#f8f0dc'));
    row.name = `reading-revision-evidence-row-${index + 1}`; row.position.set(0, 1.62 - index * 0.18, -1.782); row.userData.noOutline = true; row.layers.set(1); row.visible = false; readingNoticeRoot.add(row); return row;
  });
  const vocabularyEvidenceRows = ['A HELPFUL GUIDE', 'HELPS VISITORS FIND THE ASSEMBLY HALL'].map((label, index) => {
    const row = new THREE.Mesh(new THREE.PlaneGeometry(1.48, 0.14), detailCardMaterial(label, '#f8f0dc'));
    row.name = `reading-vocabulary-evidence-row-${index + 1}`; row.position.set(0, 1.60 - index * 0.19, -1.782); row.userData.noOutline = true; row.layers.set(1); row.visible = false; readingNoticeRoot.add(row); return row;
  });
  const noticeResultCard = new THREE.Mesh(new THREE.PlaneGeometry(1.72, 0.46), detailCardMaterial('FLAG + STUDENTS\n→ PREPARE ASSEMBLY', '#c9e8d0'));
  noticeResultCard.name = 'reading-notice-connected-result'; noticeResultCard.position.set(0, 1.45, -1.782); noticeResultCard.userData.noOutline = true; noticeResultCard.layers.set(1); noticeResultCard.visible = false; readingNoticeRoot.add(noticeResultCard);
  const helperResultCard = new THREE.Mesh(new THREE.PlaneGeometry(1.72, 0.46), detailCardMaterial('HELPER + ROUTE\n→ GUIDE THE GROUP', '#c9e8d0'));
  helperResultCard.name = 'reading-helper-connected-result'; helperResultCard.position.copy(noticeResultCard.position); helperResultCard.userData.noOutline = true; helperResultCard.layers.set(1); helperResultCard.visible = false; readingNoticeRoot.add(helperResultCard);
  const welcomeResultCard = new THREE.Mesh(new THREE.PlaneGeometry(1.72, 0.46), detailCardMaterial('WELCOME + MAP\n→ GUIDE TO CLASS', '#c9e8d0'));
  welcomeResultCard.name = 'reading-welcome-connected-result'; welcomeResultCard.position.copy(noticeResultCard.position); welcomeResultCard.userData.noOutline = true; welcomeResultCard.layers.set(1); welcomeResultCard.visible = false; readingNoticeRoot.add(welcomeResultCard);
  const skimResultCard = new THREE.Mesh(new THREE.PlaneGeometry(1.72, 0.46), detailCardMaterial('HEADING + HALL ARROW\n→ ASSEMBLY HELP', '#c9e8d0'));
  skimResultCard.name = 'reading-skim-connected-result'; skimResultCard.position.copy(noticeResultCard.position); skimResultCard.userData.noOutline = true; skimResultCard.layers.set(1); skimResultCard.visible = false; readingNoticeRoot.add(skimResultCard);
  const scanResultCard = new THREE.Mesh(new THREE.PlaneGeometry(1.72, 0.46), detailCardMaterial('ACTION + PLACE\n→ ENTER AT THE DOOR', '#c9e8d0'));
  scanResultCard.name = 'reading-scan-connected-result'; scanResultCard.position.copy(noticeResultCard.position); scanResultCard.userData.noOutline = true; scanResultCard.layers.set(1); scanResultCard.visible = false; readingNoticeRoot.add(scanResultCard);
  const detailResultCard = new THREE.Mesh(new THREE.PlaneGeometry(1.72, 0.46), detailCardMaterial('PLACE FLAGS · 8:30\n→ ROOM 6', '#c9e8d0'));
  detailResultCard.name = 'reading-detail-connected-result'; detailResultCard.position.copy(noticeResultCard.position); detailResultCard.userData.noOutline = true; detailResultCard.layers.set(1); detailResultCard.visible = false; readingNoticeRoot.add(detailResultCard);
  const meaningResultCard = new THREE.Mesh(new THREE.PlaneGeometry(1.72, 0.46), detailCardMaterial('FLAG DUTY SUPPORTS\nCELEBRATION PREPARATION', '#c9e8d0'));
  meaningResultCard.name = 'reading-meaning-model-result'; meaningResultCard.position.copy(noticeResultCard.position); meaningResultCard.userData.noOutline = true; meaningResultCard.layers.set(1); meaningResultCard.visible = false; readingNoticeRoot.add(meaningResultCard);
  const routeResultCard = new THREE.Mesh(new THREE.PlaneGeometry(1.72, 0.46), detailCardMaterial('SIGN IN → FOLLOW GUIDE\n→ ASSEMBLY HALL', '#c9e8d0'));
  routeResultCard.name = 'reading-route-connected-result'; routeResultCard.position.copy(noticeResultCard.position); routeResultCard.userData.noOutline = true; routeResultCard.layers.set(1); routeResultCard.visible = false; readingNoticeRoot.add(routeResultCard);
  const inferenceResultCard = new THREE.Mesh(new THREE.PlaneGeometry(1.72, 0.46), detailCardMaterial('RELATED FLAG TASKS\n→ PREPARE CELEBRATION', '#c9e8d0'));
  inferenceResultCard.name = 'reading-inference-connected-result'; inferenceResultCard.position.copy(noticeResultCard.position); inferenceResultCard.userData.noOutline = true; inferenceResultCard.layers.set(1); inferenceResultCard.visible = false; readingNoticeRoot.add(inferenceResultCard);
  const revisionResultCard = new THREE.Mesh(new THREE.PlaneGeometry(1.72, 0.46), detailCardMaterial('REVISED BULLETIN\nLEADERS → ASSEMBLY HALL', '#c9e8d0'));
  revisionResultCard.name = 'reading-revision-verified-result'; revisionResultCard.position.copy(noticeResultCard.position); revisionResultCard.userData.noOutline = true; revisionResultCard.layers.set(1); revisionResultCard.visible = false; readingNoticeRoot.add(revisionResultCard);
  const vocabularyResultCard = new THREE.Mesh(new THREE.PlaneGeometry(1.72, 0.46), detailCardMaterial('GUIDE · HELPFUL ROLE\nHELPS VISITORS', '#c9e8d0'));
  vocabularyResultCard.name = 'reading-vocabulary-context-result'; vocabularyResultCard.position.copy(noticeResultCard.position); vocabularyResultCard.userData.noOutline = true; vocabularyResultCard.layers.set(1); vocabularyResultCard.visible = false; readingNoticeRoot.add(vocabularyResultCard);
  const supportResultCard = new THREE.Mesh(new THREE.PlaneGeometry(1.72, 0.46), detailCardMaterial('SUPPORT · HELPS A TEAM\nSHARES MATERIALS', '#c9e8d0'));
  supportResultCard.name = 'reading-support-action-result'; supportResultCard.position.copy(noticeResultCard.position); supportResultCard.userData.noOutline = true; supportResultCard.layers.set(1); supportResultCard.visible = false; readingNoticeRoot.add(supportResultCard);
  const leadResultCard = new THREE.Mesh(new THREE.PlaneGeometry(1.72, 0.46), detailCardMaterial('LEAD · SETS DIRECTION\nPARADE → PRESENTATION', '#c9e8d0'));
  leadResultCard.name = 'reading-lead-transfer-result'; leadResultCard.position.copy(noticeResultCard.position); leadResultCard.userData.noOutline = true; leadResultCard.layers.set(1); leadResultCard.visible = false; readingNoticeRoot.add(leadResultCard);
  const speakingContentResultCard = new THREE.Mesh(new THREE.PlaneGeometry(1.72, 0.46), detailCardMaterial('HELPER NOTE BUILT\nGREETING → PURPOSE → FLAG DETAILS', '#c9e8d0'));
  speakingContentResultCard.name = 'speaking-content-transfer-result'; speakingContentResultCard.position.copy(noticeResultCard.position); speakingContentResultCard.userData.noOutline = true; speakingContentResultCard.layers.set(1); speakingContentResultCard.visible = false; readingNoticeRoot.add(speakingContentResultCard);
  const speakingModelResultCard = new THREE.Mesh(new THREE.PlaneGeometry(1.72, 0.46), detailCardMaterial('ASSEMBLY NOTE MODEL\nGREETING → PURPOSE → EVENT DETAIL', '#c9e8d0'));
  speakingModelResultCard.name = 'speaking-content-model-result'; speakingModelResultCard.position.copy(noticeResultCard.position); speakingModelResultCard.userData.noOutline = true; speakingModelResultCard.layers.set(1); speakingModelResultCard.visible = false; readingNoticeRoot.add(speakingModelResultCard);
  const speakingGuidedResultCard = new THREE.Mesh(new THREE.PlaneGeometry(1.72, 0.46), detailCardMaterial('VISITOR ROUTE NOTE\nWELCOME → BLUE ARROWS → LIBRARY', '#c9e8d0'));
  speakingGuidedResultCard.name = 'speaking-content-guided-result'; speakingGuidedResultCard.position.copy(noticeResultCard.position); speakingGuidedResultCard.userData.noOutline = true; speakingGuidedResultCard.layers.set(1); speakingGuidedResultCard.visible = false; readingNoticeRoot.add(speakingGuidedResultCard);
  const speakingExpressionModelResult = new THREE.Mesh(new THREE.PlaneGeometry(1.72, 0.46), detailCardMaterial('WELCOME MODEL BUILT\nNEW STUDENTS → LIBRARY · DOOR 10:00', '#c9e8d0'));
  speakingExpressionModelResult.name = 'speaking-expression-model-result'; speakingExpressionModelResult.position.copy(noticeResultCard.position); speakingExpressionModelResult.userData.noOutline = true; speakingExpressionModelResult.layers.set(1); speakingExpressionModelResult.visible = false; readingNoticeRoot.add(speakingExpressionModelResult);
  const speakingExpressionGuidedResult = new THREE.Mesh(new THREE.PlaneGeometry(1.72, 0.46), detailCardMaterial('QUIET ENTRY PLAN BUILT\nREADING GROUP → LIBRARY DOOR · 8:40', '#c9e8d0'));
  speakingExpressionGuidedResult.name = 'speaking-expression-guided-result'; speakingExpressionGuidedResult.position.copy(noticeResultCard.position); speakingExpressionGuidedResult.userData.noOutline = true; speakingExpressionGuidedResult.layers.set(1); speakingExpressionGuidedResult.visible = false; readingNoticeRoot.add(speakingExpressionGuidedResult);
  const speakingExpressionTransferResult = new THREE.Mesh(new THREE.PlaneGeometry(1.72, 0.46), detailCardMaterial('ASSEMBLY HELPER PLAN BUILT\nHALL · 8:30 · FLAG + CHAIRS · HELP', '#c9e8d0'));
  speakingExpressionTransferResult.name = 'speaking-expression-transfer-result'; speakingExpressionTransferResult.position.copy(noticeResultCard.position); speakingExpressionTransferResult.userData.noOutline = true; speakingExpressionTransferResult.layers.set(1); speakingExpressionTransferResult.visible = false; readingNoticeRoot.add(speakingExpressionTransferResult);
  const helperBadge = addBox('reading-helper-role-badge', 0.16, 0.15, 0.025, M.brass, -0.46, 1.64, -1.782, readingNoticeRoot, 0.012);
  const helperBadgeMark = addBox('reading-helper-role-badge-mark', 0.06, 0.045, 0.012, coral, -0.46, 1.64, -1.763, readingNoticeRoot, 0.004);
  const helperRouteArrow = addBox('reading-helper-route-arrow-shaft', 0.48, 0.045, 0.024, softBlue, 0.37, 1.64, -1.782, readingNoticeRoot, 0.008);
  const helperRouteArrowHead = addBox('reading-helper-route-arrow-head', 0.16, 0.045, 0.024, softBlue, 0.67, 1.64, -1.782, readingNoticeRoot, 0.008);
  helperRouteArrowHead.rotation.z = -0.55;
  const welcomeBadge = addBox('reading-new-student-welcome-badge', 0.16, 0.15, 0.025, M.brass, -0.47, 1.64, -1.782, readingNoticeRoot, 0.012);
  const welcomeBadgeMark = addBox('reading-new-student-welcome-mark', 0.07, 0.055, 0.012, mint, -0.47, 1.64, -1.763, readingNoticeRoot, 0.004);
  const welcomeMap = addBox('reading-new-student-school-map', 0.54, 0.34, 0.025, softBlue, 0.28, 1.63, -1.782, readingNoticeRoot, 0.010);
  const welcomeMapRoute = addBox('reading-new-student-map-route', 0.30, 0.022, 0.014, M.brass, 0.28, 1.63, -1.763, readingNoticeRoot, 0.004);
  welcomeMapRoute.rotation.z = -0.36;
  const skimHelperBadge = addBox('reading-skim-helper-badge', 0.17, 0.14, 0.025, M.brass, -0.55, 1.63, -1.782, readingNoticeRoot, 0.012);
  const skimGatheredStudents = [-0.18, 0, 0.18].map((x, i) => {
    const person = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), [coral, softBlue, mint][i]);
    person.position.set(x, 1.62, -1.78); person.userData.noOutline = true; person.layers.set(1); readingNoticeRoot.add(person); return person;
  });
  const skimHallArrow = addBox('reading-skim-hall-arrow', 0.40, 0.04, 0.024, softBlue, 0.55, 1.63, -1.782, readingNoticeRoot, 0.008);
  const skimHallArrowHead = addBox('reading-skim-hall-arrow-head', 0.15, 0.04, 0.024, softBlue, 0.79, 1.63, -1.782, readingNoticeRoot, 0.008);
  skimHallArrowHead.rotation.z = -0.55;
  const noticeInspectHit = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 0.30), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.001, depthWrite: false, side: THREE.DoubleSide }));
  noticeInspectHit.name = 'reading-notice-world-inspect'; noticeInspectHit.position.set(0, 1.88, -1.756); noticeInspectHit.userData.noOutline = true; readingNoticeRoot.add(noticeInspectHit);
  const readingNoticeTargets = new Map();
  const readingNoticeMarks = new Map();
  const readingNoticeFeedback = new Map();
  let readingNoticeStage = '';
  const readingNoticeChoices = [
    { action: 'connect-flag-and-gathering-clues', stage: 'reading-notice-clues', label: 'FLAG +\nGATHERED STUDENTS', color: '#c9e8d0' },
    { action: 'connect-books-and-quiet-reading-clues', stage: 'reading-notice-clues', label: 'BOOKS +\nQUIET READING', color: '#d9e9ee' },
    { action: 'connect-trays-and-lunch-clues', stage: 'reading-notice-clues', label: 'TRAYS +\nLUNCH TABLE', color: '#f2dfd5' },
    { action: 'predict-national-day-assembly-purpose', stage: 'reading-notice-purpose', label: 'PREPARE THE\nASSEMBLY', color: '#c9e8d0' },
    { action: 'predict-library-return-purpose', stage: 'reading-notice-purpose', label: 'RETURN\nLIBRARY BOOKS', color: '#d9e9ee' },
    { action: 'predict-lunch-service-purpose', stage: 'reading-notice-purpose', label: 'PREPARE\nLUNCH SERVICE', color: '#f2dfd5' },
    { action: 'connect-helper-badge-and-route-arrow', stage: 'reading-role-clues', label: 'HELPER BADGE +\nROUTE ARROW', color: '#c9e8d0' },
    { action: 'connect-helper-badge-and-library-books', stage: 'reading-role-clues', label: 'HELPER BADGE +\nLIBRARY BOOKS', color: '#d9e9ee' },
    { action: 'connect-helper-badge-and-lunch-trays', stage: 'reading-role-clues', label: 'HELPER BADGE +\nLUNCH TRAYS', color: '#f2dfd5' },
    { action: 'predict-helper-guides-group-to-assembly', stage: 'reading-role-prediction', label: 'GUIDE GROUP TO\nASSEMBLY HALL', color: '#c9e8d0' },
    { action: 'predict-helper-returns-books', stage: 'reading-role-prediction', label: 'RETURN BOOKS\nTO THE LIBRARY', color: '#d9e9ee' },
    { action: 'predict-helper-prepares-lunch', stage: 'reading-role-prediction', label: 'PREPARE LUNCH\nFOR THE CLASS', color: '#f2dfd5' },
    { action: 'connect-welcome-badge-and-school-map', stage: 'reading-transfer-clues', label: 'WELCOME BADGE +\nSCHOOL MAP', color: '#c9e8d0' },
    { action: 'connect-welcome-badge-and-library-books', stage: 'reading-transfer-clues', label: 'WELCOME BADGE +\nLIBRARY BOOKS', color: '#d9e9ee' },
    { action: 'connect-welcome-badge-and-lunch-trays', stage: 'reading-transfer-clues', label: 'WELCOME BADGE +\nLUNCH TRAYS', color: '#f2dfd5' },
    { action: 'predict-leader-guides-new-student-to-class', stage: 'reading-transfer-prediction', label: 'GUIDE NEW STUDENT\nTO THE CLASSROOM', color: '#c9e8d0' },
    { action: 'predict-new-student-returns-library-books', stage: 'reading-transfer-prediction', label: 'RETURN BOOKS\nTO THE LIBRARY', color: '#d9e9ee' },
    { action: 'predict-new-student-prepares-lunch', stage: 'reading-transfer-prediction', label: 'PREPARE LUNCH\nFOR THE CLASS', color: '#f2dfd5' },
    { action: 'choose-map-and-name-label-as-evidence', stage: 'reading-transfer-evidence', label: 'MAP + STUDENT\nNAME LABEL', color: '#c9e8d0' },
    { action: 'choose-library-book-as-evidence', stage: 'reading-transfer-evidence', label: 'LIBRARY\nBOOKS', color: '#d9e9ee' },
    { action: 'choose-lunch-table-as-evidence', stage: 'reading-transfer-evidence', label: 'LUNCH\nTABLE', color: '#f2dfd5' },
    { action: 'identify-assembly-helper-notice-topic', stage: 'reading-skim-model-purpose', label: 'STUDENTS HELPING\nAT ASSEMBLY', color: '#c9e8d0' },
    { action: 'identify-library-notice-topic', stage: 'reading-skim-model-purpose', label: 'RETURNING BOOKS\nTO LIBRARY', color: '#d9e9ee' },
    { action: 'identify-lunch-notice-topic', stage: 'reading-skim-model-purpose', label: 'SERVING LUNCH\nIN CAFETERIA', color: '#f2dfd5' },
    { action: 'find-quiet-entry-action', stage: 'reading-scan-guided-action', label: 'ACTION\nENTER QUIETLY', color: '#c9e8d0' },
    { action: 'select-role-as-action', stage: 'reading-scan-guided-action', label: 'ROLE\nSTUDENTS', color: '#d9e9ee' },
    { action: 'select-classroom-door-as-place', stage: 'reading-scan-guided-place', label: 'PLACE\nCLASSROOM DOOR', color: '#c9e8d0' },
    { action: 'select-assembly-hall-as-place', stage: 'reading-scan-guided-place', label: 'ASSEMBLY\nHALL', color: '#f2dfd5' },
    { action: 'choose-class-leaders-place-flags-duty', stage: 'reading-detail-duty', label: 'CLASS LEADERS\nPLACE FLAGS', color: '#c9e8d0' },
    { action: 'choose-library-book-duty', stage: 'reading-detail-duty', label: 'RETURN BOOKS\nTO LIBRARY', color: '#d9e9ee' },
    { action: 'choose-lunch-service-duty', stage: 'reading-detail-duty', label: 'SERVE LUNCH\nTO STUDENTS', color: '#f2dfd5' },
    { action: 'choose-830-room-6-details', stage: 'reading-detail-time-place', label: '8:30 · ROOM 6', color: '#c9e8d0' },
    { action: 'choose-900-school-hall-details', stage: 'reading-detail-time-place', label: '9:00 · SCHOOL HALL', color: '#d9e9ee' },
    { action: 'choose-830-library-details', stage: 'reading-detail-time-place', label: '8:30 · LIBRARY', color: '#f2dfd5' },
    { action: 'confirm-flag-duty-supports-celebration-prediction', stage: 'reading-meaning-model-prediction', label: 'FLAG DUTY\nSUPPORTS PREDICTION', color: '#c9e8d0' },
    { action: 'choose-library-detail-for-celebration', stage: 'reading-meaning-model-prediction', label: 'RETURN BOOKS\nTO LIBRARY', color: '#d9e9ee' },
    { action: 'classify-place-flags-as-duty-detail', stage: 'reading-meaning-model-classify', label: 'PLACE FLAGS\nDUTY / ACTION', color: '#c9e8d0' },
    { action: 'classify-eight-thirty-as-duty-detail', stage: 'reading-meaning-model-classify', label: '8:30\nTIME DETAIL', color: '#d9e9ee' },
    { action: 'compare-sign-in-then-guide-order', stage: 'reading-relation-guided-order', label: 'SIGN IN FIRST\nTHEN FOLLOW GUIDE', color: '#c9e8d0' },
    { action: 'choose-hall-before-sign-in', stage: 'reading-relation-guided-order', label: 'GO TO HALL\nBEFORE SIGN-IN', color: '#d9e9ee' },
    { action: 'infer-student-guide-walks-visitor-to-hall', stage: 'reading-relation-guided-infer', label: 'GUIDE WALKS VISITOR\nTO THE HALL', color: '#c9e8d0' },
    { action: 'infer-student-guide-serves-lunch', stage: 'reading-relation-guided-infer', label: 'GUIDE SERVES\nLUNCH', color: '#f2dfd5' },
    { action: 'infer-hall-is-being-prepared-for-celebration', stage: 'reading-inference-purpose', label: 'PREPARE HALL FOR\nSCHOOL CELEBRATION', color: '#c9e8d0' },
    { action: 'infer-lunch-is-being-prepared', stage: 'reading-inference-purpose', label: 'PREPARE LUNCH\nFOR STUDENTS', color: '#f2dfd5' },
    { action: 'choose-paper-flags-by-hall-door-evidence', stage: 'reading-inference-evidence', label: 'CLASS LEADERS PLACE\nFLAGS BY HALL DOORS', color: '#c9e8d0' },
    { action: 'choose-library-books-evidence', stage: 'reading-inference-evidence', label: 'STUDENTS RETURN\nBOOKS TO LIBRARY', color: '#d9e9ee' },
    { action: 'identify-heading-strategy-reflection', stage: 'reading-reflection-model-choice', label: 'THE HEADING HELPED\nME GUESS, THEN CHECK', color: '#c9e8d0' },
    { action: 'choose-content-answer-as-reflection', stage: 'reading-reflection-model-choice', label: 'THE NOTICE IS ABOUT\nCLASS HELPERS', color: '#d9e9ee' },
    { action: 'choose-reading-reflection-before-revision', stage: 'reading-revision-reflection', label: 'CHECK ROLE + PLACE\nBEFORE REVISING', color: '#c9e8d0' },
    { action: 'skip-reflection-and-revise-by-topic-only', stage: 'reading-revision-reflection', label: 'TOPIC ONLY · SKIP\nDETAIL CHECK', color: '#f2dfd5' },
    { action: 'revise-bulletin-with-verified-role-and-place', stage: 'reading-revision-product', label: 'CLASS LEADERS GUIDE\nVISITORS → ASSEMBLY HALL', color: '#c9e8d0' },
    { action: 'revise-bulletin-with-unverified-time', stage: 'reading-revision-product', label: 'VISITORS MEET 8:30\nIN THE LIBRARY', color: '#f2dfd5' },
    { action: 'classify-guide-as-helpful-school-role', stage: 'vocabulary-model-topic', label: 'GUIDE · HELPFUL\nSCHOOL ROLE', color: '#c9e8d0' },
    { action: 'classify-guide-as-place-name', stage: 'vocabulary-model-topic', label: 'GUIDE · A\nSCHOOL PLACE', color: '#f2dfd5' },
    { action: 'match-guide-word-to-context-meaning', stage: 'vocabulary-model-meaning', label: 'A PERSON WHO HELPS\nVISITORS FIND A PLACE', color: '#c9e8d0' },
    { action: 'match-guide-word-to-sound-only', stage: 'vocabulary-model-meaning', label: 'A WORD THAT SOUNDS\nLIKE “GATE”', color: '#f2dfd5' },
    { action: 'choose-support-for-helping-a-team', stage: 'vocabulary-guided-word', label: 'SUPPORTS EACH\nTEAM', color: '#c9e8d0' },
    { action: 'choose-celebrate-for-helping-a-team', stage: 'vocabulary-guided-word', label: 'CELEBRATES EACH\nTEAM', color: '#f2dfd5' },
    { action: 'match-support-to-helping-a-teammate', stage: 'vocabulary-guided-meaning', label: 'SHARES MATERIALS\nWITH A TEAMMATE', color: '#c9e8d0' },
    { action: 'match-support-to-a-location', stage: 'vocabulary-guided-meaning', label: 'NAMES THE\nCLASSROOM', color: '#f2dfd5' },
    { action: 'choose-leads-for-organizing-volunteers', stage: 'vocabulary-transfer-role', label: 'NISA LEADS THE\nVOLUNTEER TEAM', color: '#c9e8d0' },
    { action: 'choose-celebrates-for-organizing-volunteers', stage: 'vocabulary-transfer-role', label: 'NISA CELEBRATES\nTHE VOLUNTEER TEAM', color: '#f2dfd5' },
    { action: 'apply-leads-to-new-team-context', stage: 'vocabulary-transfer-application', label: 'MIRA LEADS THE GROUP\nAND SETS ITS ORDER', color: '#c9e8d0' },
    { action: 'apply-supports-to-new-team-context', stage: 'vocabulary-transfer-application', label: 'MIRA SUPPORTS THE GROUP\nBY SHARING MATERIALS', color: '#f2dfd5' },
    { action: 'choose-show-classroom-duty', stage: 'writing-duty-evidence', label: 'SHOW THE\nCLASSROOM', color: '#c9e8d0' },
    { action: 'choose-decorate-notice-duty', stage: 'writing-duty-evidence', label: 'DECORATE THE\nNOTICE', color: '#f2dfd5' },
    { action: 'choose-room-number-detail', stage: 'writing-duty-detail', label: 'ROOM\nNUMBER', color: '#c9e8d0' },
    { action: 'choose-snack-detail', stage: 'writing-duty-detail', label: 'SNACK\nDETAIL', color: '#f2dfd5' },
    { action: 'choose-classmates-as-readers', stage: 'writing-transfer-audience', label: 'CLASSMATES', color: '#c9e8d0' },
    { action: 'choose-parents-as-readers', stage: 'writing-transfer-audience', label: 'PARENTS', color: '#f2dfd5' },
    { action: 'choose-flag-setup-purpose', stage: 'writing-transfer-purpose', label: 'SET UP THE\nFLAGS', color: '#c9e8d0' },
    { action: 'choose-lunch-purpose-for-leader-note', stage: 'writing-transfer-purpose', label: 'CHOOSE THE\nLUNCH MENU', color: '#f2dfd5' },
    { action: 'choose-hall-and-before-assembly-detail', stage: 'writing-transfer-detail', label: 'HALL · BEFORE\nASSEMBLY', color: '#c9e8d0' },
    { action: 'choose-canteen-detail', stage: 'writing-transfer-detail', label: 'CANTEEN · AT\nLUNCH', color: '#f2dfd5' },
    { action: 'choose-model-purpose-inform-duties', stage: 'writing-model-purpose', label: 'INFORM CLASSMATES\nABOUT THEIR DUTY', color: '#c9e8d0' },
    { action: 'choose-model-purpose-lunch-invite', stage: 'writing-model-purpose', label: 'INVITE THEM TO\nA LUNCH EVENT', color: '#f2dfd5' },
    { action: 'choose-greeting-before-instruction', stage: 'writing-model-order', label: 'GREETING BEFORE\nINSTRUCTION', color: '#c9e8d0' },
    { action: 'choose-instruction-before-greeting', stage: 'writing-model-order', label: 'INSTRUCTION BEFORE\nGREETING', color: '#f2dfd5' },
    { action: 'choose-model-hall-before-assembly', stage: 'writing-model-detail', label: 'HALL · BEFORE\nASSEMBLY', color: '#c9e8d0' },
    { action: 'choose-model-canteen-after-lunch', stage: 'writing-model-detail', label: 'CANTEEN · AFTER\nLUNCH', color: '#f2dfd5' },
    { action: 'choose-quiet-entry-purpose', stage: 'writing-guided-model-purpose', label: 'ENTER QUIETLY ·\nKEEP CORRIDOR CALM', color: '#c9e8d0' },
    { action: 'choose-flag-setup-purpose-in-guided-card', stage: 'writing-guided-model-purpose', label: 'SET UP FLAGS ·\nFOR ASSEMBLY', color: '#f2dfd5' },
    { action: 'choose-quiet-then-wait-sequence', stage: 'writing-guided-model-order', label: 'ENTER QUIETLY ·\nTHEN WAIT', color: '#c9e8d0' },
    { action: 'choose-wait-before-entering-sequence', stage: 'writing-guided-model-order', label: 'WAIT FIRST ·\nTHEN ENTER', color: '#f2dfd5' },
    { action: 'choose-corridor-and-room-detail', stage: 'writing-guided-model-detail', label: 'LIBRARY CORRIDOR ·\nBY ROOM 6', color: '#c9e8d0' },
    { action: 'choose-flag-detail-in-guided-card', stage: 'writing-guided-model-detail', label: 'ASSEMBLY FLAGS ·\nMAIN HALL', color: '#f2dfd5' },
    { action: 'choose-prepare-for-assembly-purpose', stage: 'writing-model-transfer-purpose', label: 'PREPARE FOR\nASSEMBLY', color: '#c9e8d0' },
    { action: 'choose-quiet-entry-purpose-for-assembly-card', stage: 'writing-model-transfer-purpose', label: 'ENTER QUIETLY ·\nLIBRARY', color: '#f2dfd5' },
    { action: 'choose-greeting-before-meeting-details', stage: 'writing-model-transfer-order', label: 'GREETING BEFORE\nMEETING DETAILS', color: '#c9e8d0' },
    { action: 'choose-details-before-greeting', stage: 'writing-model-transfer-order', label: 'DETAILS BEFORE\nGREETING', color: '#f2dfd5' },
    { action: 'choose-main-gate-at-830-details', stage: 'writing-model-transfer-detail', label: 'MAIN GATE ·\n8:30', color: '#c9e8d0' },
    { action: 'choose-library-after-school-details', stage: 'writing-model-transfer-detail', label: 'LIBRARY ·\nAFTER SCHOOL', color: '#f2dfd5' },
    { action: 'choose-coordinate-helper-meeting-purpose', stage: 'writing-content-purpose', label: 'COORDINATE THE\nHELPER MEETING', color: '#c9e8d0' },
    { action: 'choose-lunch-invite-as-purpose', stage: 'writing-content-purpose', label: 'INVITE CLASSMATES\nTO LUNCH', color: '#f2dfd5' },
    { action: 'choose-main-gate-and-830-outline-facts', stage: 'writing-content-meeting', label: '8:30 · MAIN GATE', color: '#c9e8d0' },
    { action: 'choose-library-and-after-school-outline-facts', stage: 'writing-content-meeting', label: 'AFTER SCHOOL ·\nLIBRARY', color: '#f2dfd5' },
    { action: 'choose-flag-material-for-outline', stage: 'writing-content-material', label: 'BRING A\nFLAG', color: '#c9e8d0' },
    { action: 'choose-snack-material-for-outline', stage: 'writing-content-material', label: 'BRING A\nSNACK', color: '#f2dfd5' },
    { action: 'choose-library-as-destination', stage: 'writing-guided-content-destination', label: 'LIBRARY', color: '#c9e8d0' },
    { action: 'choose-canteen-as-destination', stage: 'writing-guided-content-destination', label: 'CANTEEN', color: '#f2dfd5' },
    { action: 'choose-left-turn-to-library-route', stage: 'writing-guided-content-route', label: 'TURN LEFT FROM\nMAIN GATE', color: '#c9e8d0' },
    { action: 'choose-right-turn-to-library-route', stage: 'writing-guided-content-route', label: 'TURN RIGHT FROM\nMAIN GATE', color: '#f2dfd5' },
    { action: 'choose-ask-guide-help-detail', stage: 'writing-guided-content-help', label: 'ASK THE GUIDE\nIF UNSURE', color: '#c9e8d0' },
    { action: 'choose-flag-as-visitor-detail', stage: 'writing-guided-content-help', label: 'BRING A FLAG', color: '#f2dfd5' },
    { action: 'choose-invite-to-rehearsal-purpose', stage: 'writing-content-transfer-purpose', label: 'INVITE CLASSMATES\nTO THE REHEARSAL', color: '#c9e8d0' },
    { action: 'choose-lunch-menu-purpose-transfer', stage: 'writing-content-transfer-purpose', label: 'CHOOSE THE\nLUNCH MENU', color: '#f2dfd5' },
    { action: 'choose-event-title-before-details', stage: 'writing-content-transfer-order', label: 'EVENT TITLE\nBEFORE DETAILS', color: '#c9e8d0' },
    { action: 'choose-details-before-event-title', stage: 'writing-content-transfer-order', label: 'DETAILS BEFORE\nEVENT TITLE', color: '#f2dfd5' },
    { action: 'choose-flag-visual-support', stage: 'writing-content-transfer-visual', label: 'SMALL FLAG', color: '#c9e8d0' },
    { action: 'choose-menu-visual-support', stage: 'writing-content-transfer-visual', label: 'LUNCH MENU', color: '#f2dfd5' },
    { action: 'choose-notice-format', stage: 'writing-compose-format', label: 'NOTICE', color: '#c9e8d0' },
    { action: 'choose-lunch-menu-format', stage: 'writing-compose-format', label: 'LUNCH MENU', color: '#f2dfd5' },
    { action: 'choose-classmate-opening', stage: 'writing-compose-opening', label: 'DEAR\nCLASSMATES', color: '#c9e8d0' },
    { action: 'choose-visitor-opening', stage: 'writing-compose-opening', label: 'HELLO,\nVISITORS', color: '#f2dfd5' },
    { action: 'choose-main-gate-meeting-sentence', stage: 'writing-compose-meeting', label: 'MEET IN THE HALL\nFRIDAY AT 10:00', color: '#c9e8d0' },
    { action: 'choose-lunch-sentence', stage: 'writing-compose-meeting', label: 'LUNCH IS SERVED\nAT NOON', color: '#f2dfd5' },
    { action: 'choose-bring-flag-sentence', stage: 'writing-compose-item', label: 'BRING A\nSMALL FLAG', color: '#c9e8d0' },
    { action: 'choose-bring-snack-sentence', stage: 'writing-compose-item', label: 'BRING A\nSNACK', color: '#f2dfd5' },
    { action: 'choose-responsibility-note-format', stage: 'writing-responsibility-format', label: 'DUTY\nNOTE', color: '#c9e8d0' },
    { action: 'choose-invitation-note-format', stage: 'writing-responsibility-format', label: 'PARTY\nINVITATION', color: '#f2dfd5' },
    { action: 'choose-classmate-reader', stage: 'writing-responsibility-reader', label: 'CLASSMATES', color: '#c9e8d0' },
    { action: 'choose-parent-reader', stage: 'writing-responsibility-reader', label: 'PARENTS', color: '#f2dfd5' },
    { action: 'choose-check-desk-before-class-line', stage: 'writing-responsibility-action', label: 'CHECK DESKS\nBEFORE CLASS', color: '#c9e8d0' },
    { action: 'choose-play-at-desk-line', stage: 'writing-responsibility-action', label: 'PLAY AT THE\nDESK', color: '#f2dfd5' },
    { action: 'choose-return-books-to-shelf-line', stage: 'writing-responsibility-evidence', label: 'RETURN BOOKS\nTO THE SHELF', color: '#c9e8d0' },
    { action: 'choose-bring-pizza-line', stage: 'writing-responsibility-evidence', label: 'BRING A PIZZA\nTO CLASS', color: '#f2dfd5' },
    { action: 'choose-duty-note-format', stage: 'writing-leader-transfer-format', label: 'DUTY\nNOTE', color: '#c9e8d0' },
    { action: 'choose-party-invitation-format', stage: 'writing-leader-transfer-format', label: 'PARTY\nINVITATION', color: '#f2dfd5' },
    { action: 'choose-student-reader', stage: 'writing-leader-transfer-reader', label: 'STUDENT\nHELPERS', color: '#c9e8d0' },
    { action: 'choose-visitor-reader', stage: 'writing-leader-transfer-reader', label: 'VISITORS', color: '#f2dfd5' },
    { action: 'choose-stage-flag-duty-line', stage: 'writing-leader-transfer-duty', label: 'STAGE THE\nFLAGS', color: '#c9e8d0' },
    { action: 'choose-lunch-duty-line', stage: 'writing-leader-transfer-duty', label: 'SET UP\nLUNCH', color: '#f2dfd5' },
    { action: 'choose-hall-time-detail-line', stage: 'writing-leader-transfer-detail', label: 'HALL · BEFORE\nASSEMBLY', color: '#c9e8d0' },
    { action: 'choose-library-time-detail-line', stage: 'writing-leader-transfer-detail', label: 'LIBRARY · AT 10', color: '#f2dfd5' },
    { action: 'choose-assembly-setup-purpose', stage: 'writing-reorganize-purpose', label: 'PREPARE THE\nASSEMBLY', color: '#c9e8d0' },
    { action: 'choose-lunch-purpose-reorganize', stage: 'writing-reorganize-purpose', label: 'CHOOSE A\nLUNCH MENU', color: '#f2dfd5' },
    { action: 'choose-stage-flag-facts', stage: 'writing-reorganize-facts', label: 'STAGE FLAGS\nBEFORE 9:00', color: '#c9e8d0' },
    { action: 'choose-library-facts', stage: 'writing-reorganize-facts', label: 'RETURN BOOKS\nTO LIBRARY', color: '#d9e9ee' },
    { action: 'choose-student-volunteer-reader', stage: 'writing-reorganize-reader', label: 'STUDENT\nVOLUNTEERS', color: '#c9e8d0' },
    { action: 'choose-visitor-reader-reorganize', stage: 'writing-reorganize-reader', label: 'VISITORS', color: '#f2dfd5' },
    { action: 'choose-reader-before-duty-order', stage: 'writing-reorganize-order', label: 'READER FIRST,\nTHEN THE DUTY', color: '#c9e8d0' },
    { action: 'choose-duty-before-reader-order', stage: 'writing-reorganize-order', label: 'DUTY FIRST,\nTHEN THE READER', color: '#f2dfd5' },
    { action: 'choose-calm-library-entry-purpose', stage: 'writing-quiet-reorg-purpose', label: 'CALM LIBRARY\nENTRY', color: '#c9e8d0' },
    { action: 'choose-assembly-purpose-quiet-entry', stage: 'writing-quiet-reorg-purpose', label: 'ASSEMBLY\nSETUP', color: '#f2dfd5' },
    { action: 'choose-quiet-entry-room-six-facts', stage: 'writing-quiet-reorg-facts', label: 'LIBRARY CORRIDOR ·\nROOM 6', color: '#c9e8d0' },
    { action: 'choose-flag-stage-facts-quiet-entry', stage: 'writing-quiet-reorg-facts', label: 'FLAGS ON THE\nASSEMBLY STAGE', color: '#f2dfd5' },
    { action: 'choose-new-library-readers', stage: 'writing-quiet-reorg-reader', label: 'NEW LIBRARY\nREADERS', color: '#c9e8d0' },
    { action: 'choose-class-leaders-quiet-entry', stage: 'writing-quiet-reorg-reader', label: 'CLASS\nLEADERS', color: '#f2dfd5' },
    { action: 'choose-enter-then-wait-order', stage: 'writing-quiet-reorg-order', label: 'ENTER QUIETLY,\nTHEN WAIT', color: '#c9e8d0' },
    { action: 'choose-wait-then-enter-order', stage: 'writing-quiet-reorg-order', label: 'WAIT FIRST,\nTHEN ENTER LOUDLY', color: '#f2dfd5' },
    { action: 'choose-prepare-morning-assembly', stage: 'writing-assembly-transfer-purpose', label: 'PREPARE THE\nMORNING ASSEMBLY', color: '#c9e8d0' },
    { action: 'choose-library-visit-purpose', stage: 'writing-assembly-transfer-purpose', label: 'PLAN A\nLIBRARY VISIT', color: '#f2dfd5' },
    { action: 'choose-hall-time-flag-source-facts', stage: 'writing-assembly-transfer-facts', label: 'MONDAY · 8:30 · HALL\nBRING THE CLASS FLAG', color: '#c9e8d0' },
    { action: 'choose-bookshelf-source-facts', stage: 'writing-assembly-transfer-facts', label: 'SORT BOOKS BY\nTHE LIBRARY SHELF', color: '#f2dfd5' },
    { action: 'choose-class-helpers-reader', stage: 'writing-assembly-transfer-reader', label: 'DEAR CLASS\nHELPERS', color: '#c9e8d0' },
    { action: 'choose-public-visitors-reader', stage: 'writing-assembly-transfer-reader', label: 'DEAR PUBLIC\nVISITORS', color: '#f2dfd5' },
    { action: 'choose-greeting-before-duty-detail', stage: 'writing-assembly-transfer-order', label: 'GREETING FIRST,\nTHEN THE DETAILS', color: '#c9e8d0' },
    { action: 'choose-duty-detail-before-greeting', stage: 'writing-assembly-transfer-order', label: 'DETAILS FIRST,\nTHEN THE GREETING', color: '#f2dfd5' },
    { action: 'choose-nine-versus-eight-thirty-mismatch', stage: 'writing-revision-model-mismatch', label: 'DRAFT 9:00 · LIST 8:30\nTIME DOES NOT MATCH', color: '#c9e8d0' },
    { action: 'choose-hall-versus-library-mismatch', stage: 'writing-revision-model-mismatch', label: 'DRAFT AND LIST\nNAME DIFFERENT PLACES', color: '#f2dfd5' },
    { action: 'choose-revise-time-to-830', stage: 'writing-revision-model-change', label: 'CHANGE 9:00\nTO 8:30', color: '#c9e8d0' },
    { action: 'choose-revise-time-to-ten', stage: 'writing-revision-model-change', label: 'CHANGE 9:00\nTO 10:00', color: '#f2dfd5' },
    { action: 'choose-evidence-based-revision-reason', stage: 'writing-revision-model-reason', label: 'I CHECKED THE\nEVIDENCE CHECKLIST', color: '#c9e8d0' },
    { action: 'choose-guess-based-revision-reason', stage: 'writing-revision-model-reason', label: 'I GUESSED A\nDIFFERENT TIME', color: '#f2dfd5' },
    { action: 'choose-missing-flag-display-location', stage: 'writing-revision-transfer-feedback', label: 'WHERE TO FIND THE\nFLAG DISPLAY', color: '#c9e8d0' },
    { action: 'choose-missing-event-topic', stage: 'writing-revision-transfer-feedback', label: 'THE NAME OF\nTHE EVENT', color: '#f2dfd5' },
    { action: 'revise-flag-sentence-with-display-location', stage: 'writing-revision-transfer-edit', label: 'ADD “NEXT TO THE\nLIBRARY ENTRANCE”', color: '#c9e8d0' },
    { action: 'keep-vague-flag-sentence', stage: 'writing-revision-transfer-edit', label: 'KEEP “LOOK AT THE\nCLASS FLAG”', color: '#f2dfd5' },
    { action: 'choose-peer-feedback-and-source-reason', stage: 'writing-revision-transfer-reason', label: 'USE THE PEER NOTE\nAND SOURCE', color: '#c9e8d0' },
    { action: 'choose-style-only-reason', stage: 'writing-revision-transfer-reason', label: 'CHANGE THE STYLE\nONLY', color: '#f2dfd5' },
    { action: 'choose-class-helper-audience', stage: 'speaking-prep-model-audience', label: 'CLASS\nHELPERS', color: '#c9e8d0' },
    { action: 'choose-public-visitor-audience', stage: 'speaking-prep-model-audience', label: 'PUBLIC\nVISITORS', color: '#f2dfd5' },
    { action: 'choose-assembly-preparation-message-purpose', stage: 'speaking-prep-model-purpose', label: 'PREPARE FOR THE\nASSEMBLY', color: '#c9e8d0' },
    { action: 'choose-lunch-menu-message-purpose', stage: 'speaking-prep-model-purpose', label: 'CHOOSE THE\nLUNCH MENU', color: '#f2dfd5' },
    { action: 'choose-hall-at-830-speaking-detail', stage: 'speaking-prep-model-detail', label: 'HALL · 8:30\nBRING THE FLAG', color: '#c9e8d0' },
    { action: 'choose-library-at-10-speaking-detail', stage: 'speaking-prep-model-detail', label: 'LIBRARY · 10:00\nVISIT THE SHELF', color: '#f2dfd5' },
    { action: 'choose-helper-note-message-format', stage: 'speaking-content-model-format', label: 'SHORT HELPER\nNOTE', color: '#c9e8d0' },
    { action: 'choose-lunch-menu-message-format', stage: 'speaking-content-model-format', label: 'LUNCH MENU\nCARD', color: '#f2dfd5' },
    { action: 'choose-coherent-assembly-message-order', stage: 'speaking-content-model-order', label: 'GREETING → PURPOSE\n→ EVENT DETAIL', color: '#c9e8d0' },
    { action: 'choose-reversed-assembly-message-order', stage: 'speaking-content-model-order', label: 'DETAIL → PURPOSE\n→ GREETING', color: '#f2dfd5' },
    { action: 'choose-flag-chair-support-card', stage: 'speaking-content-model-support', label: 'CLASS FLAG\n+ CHAIRS', color: '#c9e8d0' },
    { action: 'choose-lunch-chart-support-card', stage: 'speaking-content-model-support', label: 'LUNCH\nCHART', color: '#f2dfd5' },
    { action: 'choose-visitor-route-note-format', stage: 'speaking-content-guided-format', label: 'VISITOR ROUTE\nNOTE', color: '#c9e8d0' },
    { action: 'choose-lunch-invite-format-s3', stage: 'speaking-content-guided-format', label: 'LUNCH\nINVITATION', color: '#f2dfd5' },
    { action: 'choose-welcome-route-library-order', stage: 'speaking-content-guided-order', label: 'WELCOME → ARROWS\n→ LIBRARY', color: '#c9e8d0' },
    { action: 'choose-library-welcome-route-order', stage: 'speaking-content-guided-order', label: 'LIBRARY → WELCOME\n→ ENTRANCE', color: '#f2dfd5' },
    { action: 'choose-map-arrow-support', stage: 'speaking-content-guided-support', label: 'SCHOOL MAP\nWITH BLUE ARROWS', color: '#c9e8d0' },
    { action: 'choose-flag-chair-support-guided', stage: 'speaking-content-guided-support', label: 'FLAG +\nCHAIR', color: '#f2dfd5' },
    { action: 'choose-celebration-note-form', stage: 'speaking-content-transfer-form', label: 'SHORT CELEBRATION\nHELPER NOTE', color: '#c9e8d0' },
    { action: 'choose-library-visit-form', stage: 'speaking-content-transfer-form', label: 'LIBRARY VISIT\nPLAN', color: '#f2dfd5' },
    { action: 'choose-greeting-event-evidence-order', stage: 'speaking-content-transfer-order', label: 'GREETING → EVENT\n→ SUPPORTED DETAIL', color: '#c9e8d0' },
    { action: 'choose-evidence-greeting-event-order', stage: 'speaking-content-transfer-order', label: 'DETAILS → GREETING\n→ EVENT PURPOSE', color: '#f2dfd5' },
    { action: 'choose-flag-entrance-support', stage: 'speaking-content-transfer-support', label: 'FLAGS BY ENTRANCE\nDISPLAY', color: '#c9e8d0' },
    { action: 'choose-bookshelf-support', stage: 'speaking-content-transfer-support', label: 'BOOKSHELF\nCLUE', color: '#f2dfd5' },
    { action: 'choose-offer-help-closing', stage: 'speaking-content-transfer-closing', label: 'CAN YOU HELP SET\nUP THE FLAGS?', color: '#c9e8d0' },
    { action: 'choose-lunch-help-closing', stage: 'speaking-content-transfer-closing', label: 'LET’S CHOOSE THE\nLUNCH MENU.', color: '#f2dfd5' },
    { action: 'choose-helper-note-form-s4', stage: 'speaking-content-s4-model-form', label: 'SHORT HELPER\nMESSAGE', color: '#d9e9ee' },
    { action: 'choose-class-schedule-form-s4', stage: 'speaking-content-s4-model-form', label: 'WEEKLY CLASS\nSCHEDULE', color: '#d9e9ee' },
    { action: 'choose-clear-helper-message-order-s4', stage: 'speaking-content-s4-model-order', label: 'GREETING → PURPOSE\n→ TIME + PLACE', color: '#d9e9ee' },
    { action: 'choose-unsupported-helper-message-order-s4', stage: 'speaking-content-s4-model-order', label: 'TIME + PLACE → LUNCH\nPLAN → GREETING', color: '#d9e9ee' },
    { action: 'choose-flag-setup-evidence-s4', stage: 'speaking-content-s4-model-support', label: 'FLAGS BESIDE THE\nENTRANCE · 10:00', color: '#d9e9ee' },
    { action: 'choose-lunch-chart-evidence-s4', stage: 'speaking-content-s4-model-support', label: 'LUNCH CHART IN\nTHE CAFETERIA', color: '#d9e9ee' },
    { action: 'choose-helper-team-as-listener', stage: 'speaking-prep-guided-audience', label: 'CLASS\nHELPERS', color: '#c9e8d0' },
    { action: 'choose-visitors-as-listener', stage: 'speaking-prep-guided-audience', label: 'PUBLIC\nVISITORS', color: '#f2dfd5' },
    { action: 'choose-assign-helper-roles-purpose', stage: 'speaking-prep-guided-purpose', label: 'ASSIGN ASSEMBLY\nHELPER ROLES', color: '#c9e8d0' },
    { action: 'choose-lunch-menu-purpose-guided', stage: 'speaking-prep-guided-purpose', label: 'CHOOSE THE\nLUNCH MENU', color: '#f2dfd5' },
    { action: 'choose-helper-role-board-visual', stage: 'speaking-prep-guided-visual', label: 'ASSEMBLY HELPER\nROLE BOARD', color: '#c9e8d0' },
    { action: 'choose-lunch-chart-visual', stage: 'speaking-prep-guided-visual', label: 'LUNCH\nCHART', color: '#f2dfd5' },
    { action: 'choose-helper-team-opening', stage: 'speaking-prep-transfer-opening', label: 'HELLO, HELPER\nTEAM', color: '#c9e8d0' },
    { action: 'choose-lunch-menu-opening', stage: 'speaking-prep-transfer-opening', label: 'TODAY’S LUNCH\nMENU', color: '#f2dfd5' },
    { action: 'choose-flag-setup-detail', stage: 'speaking-prep-transfer-detail', label: 'MAIN HALL · FLAGS\nAT 8:30', color: '#c9e8d0' },
    { action: 'choose-library-detail-speaking', stage: 'speaking-prep-transfer-detail', label: 'LIBRARY VISIT\nAT 10:00', color: '#f2dfd5' },
    { action: 'choose-supportive-helper-closing', stage: 'speaking-prep-transfer-closing', label: 'CAN YOU HELP\nSET UP THE HALL?', color: '#c9e8d0' },
    { action: 'choose-menu-closing', stage: 'speaking-prep-transfer-closing', label: 'LET’S CHOOSE\nTHE MENU.', color: '#f2dfd5' },
    { action: 'choose-new-students-as-audience', stage: 'speaking-expression-model-audience', label: 'NEW\nSTUDENTS', color: '#d9e9ee' },
    { action: 'choose-lunch-team-as-audience', stage: 'speaking-expression-model-audience', label: 'LUNCH\nTEAM', color: '#d9e9ee' },
    { action: 'choose-guide-new-students-purpose', stage: 'speaking-expression-model-purpose', label: 'GUIDE STUDENTS\nTO THE LIBRARY', color: '#d9e9ee' },
    { action: 'choose-assembly-preparation-purpose-model', stage: 'speaking-expression-model-purpose', label: 'PREPARE THE\nASSEMBLY', color: '#d9e9ee' },
    { action: 'choose-class-door-map-detail', stage: 'speaking-expression-model-detail', label: 'CLASS DOOR · 10:00\nBRING A MAP', color: '#d9e9ee' },
    { action: 'choose-flag-team-detail-model', stage: 'speaking-expression-model-detail', label: 'HALL · 8:30\nFLAG TEAM', color: '#d9e9ee' },
    { action: 'choose-reading-group-audience', stage: 'speaking-expression-guided-audience', label: 'READING\nGROUP 2', color: '#d9e9ee' },
    { action: 'choose-visitors-audience-guided', stage: 'speaking-expression-guided-audience', label: 'PUBLIC\nVISITORS', color: '#d9e9ee' },
    { action: 'choose-model-supported-quiet-entry-purpose', stage: 'speaking-expression-guided-purpose', label: 'ENTER QUIETLY\nWITH THE HELPER', color: '#d9e9ee' },
    { action: 'choose-assembly-purpose-guided-s2', stage: 'speaking-expression-guided-purpose', label: 'PREPARE THE\nASSEMBLY', color: '#d9e9ee' },
    { action: 'choose-wait-by-door-detail', stage: 'speaking-expression-guided-detail', label: 'LIBRARY DOOR · 8:40\nWAIT FOR HELPER', color: '#d9e9ee' },
    { action: 'choose-flag-setup-detail-guided', stage: 'speaking-expression-guided-detail', label: 'HALL · 8:30\nSET UP FLAGS', color: '#d9e9ee' },
    { action: 'choose-assembly-helpers-audience', stage: 'speaking-expression-transfer-audience', label: 'CLASS\nHELPERS', color: '#d9e9ee' },
    { action: 'choose-visitors-assembly-audience', stage: 'speaking-expression-transfer-audience', label: 'PUBLIC\nVISITORS', color: '#d9e9ee' },
    { action: 'choose-school-assembly-setup-purpose-s2', stage: 'speaking-expression-transfer-purpose', label: 'PREPARE THE\nASSEMBLY HALL', color: '#d9e9ee' },
    { action: 'choose-lunch-plan-purpose', stage: 'speaking-expression-transfer-purpose', label: 'CHOOSE THE\nLUNCH PLAN', color: '#d9e9ee' },
    { action: 'choose-hall-830-flag-detail', stage: 'speaking-expression-transfer-detail', label: 'MAIN HALL · 8:30\nFLAG + CHAIRS', color: '#d9e9ee' },
    { action: 'choose-library-10-detail-transfer', stage: 'speaking-expression-transfer-detail', label: 'LIBRARY · 10:00\nBOOKSHELF', color: '#d9e9ee' },
    { action: 'choose-chair-helper-closing', stage: 'speaking-expression-transfer-closing', label: 'BRING A CHAIR\nHELP WITH FLAG', color: '#d9e9ee' },
    { action: 'choose-library-helper-closing', stage: 'speaking-expression-transfer-closing', label: 'SHOW NEW STUDENTS\nTHE LIBRARY', color: '#d9e9ee' },
  ];
  const noticeChoiceGroups = new Map();
  for (const [index, choice] of readingNoticeChoices.entries()) {
    const group = new THREE.Group();
    group.name = `reading-notice-choice-${index + 1}`;
    group.visible = false;
    readingNoticeRoot.add(group);
    noticeChoiceGroups.set(choice.action, group);
    const inferenceChoice = choice.action.startsWith('infer-') || choice.action.startsWith('choose-paper-flags-') || choice.action.startsWith('choose-library-books-');
    const revisionChoice = choice.stage === 'reading-revision-reflection' || choice.stage === 'reading-revision-product';
    const vocabularyChoice = choice.stage.startsWith('vocabulary-model-') || choice.stage.startsWith('vocabulary-guided-') || choice.stage.startsWith('vocabulary-transfer-');
    const writingDutyChoice = choice.stage.startsWith('writing-duty-');
    const writingTransferChoice = choice.stage.startsWith('writing-transfer-');
    const writingModelChoice = choice.stage.startsWith('writing-model-');
    const writingGuidedChoice = choice.stage.startsWith('writing-guided-model-');
    const writingModelTransferChoice = choice.stage.startsWith('writing-model-transfer-');
    const writingContentChoice = choice.stage.startsWith('writing-content-');
    const writingRouteChoice = choice.stage.startsWith('writing-guided-content-');
    const writingComposeChoice = choice.stage.startsWith('writing-compose-') || choice.stage.startsWith('writing-responsibility-') || choice.stage.startsWith('writing-leader-transfer-') || choice.stage.startsWith('writing-reorganize-') || choice.stage.startsWith('writing-quiet-reorg-') || choice.stage.startsWith('writing-assembly-transfer-') || choice.stage.startsWith('writing-revision-model-') || choice.stage.startsWith('writing-revision-transfer-') || choice.stage.startsWith('speaking-prep-model-') || choice.stage.startsWith('speaking-prep-guided-') || choice.stage.startsWith('speaking-prep-transfer-') || choice.stage.startsWith('speaking-content-s4-model-') || choice.stage.startsWith('speaking-content-transfer-') || choice.stage.startsWith('speaking-content-model-') || choice.stage.startsWith('speaking-content-guided-');
    const twoColumn = inferenceChoice || revisionChoice || vocabularyChoice || writingDutyChoice || writingTransferChoice || writingModelChoice || writingGuidedChoice || writingModelTransferChoice || writingContentChoice || writingRouteChoice || writingComposeChoice;
    const x = twoColumn ? (index % 2 === 0 ? -0.46 : 0.46) : [-0.68, 0, 0.68][index % 3];
    const y = twoColumn ? 1.10 : 1.43;
    const card = new THREE.Mesh(new THREE.PlaneGeometry(twoColumn ? 0.86 : 0.62, twoColumn ? 0.38 : 0.42), detailCardMaterial(choice.label, choice.color));
    card.name = `reading-notice-card-${choice.action}`; card.position.set(x, y, -1.784); card.userData.noOutline = true; card.layers.set(1); group.add(card);
    const hit = new THREE.Mesh(new THREE.PlaneGeometry(twoColumn ? 0.88 : 0.64, twoColumn ? 0.40 : 0.44), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.001, depthWrite: false, side: THREE.DoubleSide }));
    hit.name = `reading-notice-world-${choice.action}`; hit.position.set(x, y, -1.756); hit.userData.noOutline = true; group.add(hit);
    readingNoticeTargets.set(choice.action, ctx.registerInteract(hit, { id: `reading-notice-world-${choice.action}`, label: `Notice evidence or purpose: ${choice.label.replaceAll('\n', ' ')}`, location: 'classroom', range: 4.2, disabled: true, onUse: () => ctx.onReadingNoticeWorldTap?.(choice.action) }));
    const mark = new THREE.Group(); mark.visible = false; mark.position.set(x + 0.25, y + 0.19, -1.74); readingNoticeRoot.add(mark);
    const markA = addBox(`reading-notice-check-a-${choice.action}`, 0.045, 0.012, 0.012, M.trimWarm.clone(), 0, 0, 0, mark, 0.002); markA.rotation.z = -0.62;
    const markB = addBox(`reading-notice-check-b-${choice.action}`, 0.075, 0.012, 0.012, M.trimWarm.clone(), 0.045, 0.018, 0, mark, 0.002); markB.rotation.z = 0.62;
    readingNoticeMarks.set(choice.action, mark);
  }
  const readingNoticeInspectTarget = ctx.registerInteract(noticeInspectHit, { id: 'reading-notice-world-inspect', label: 'Inspect the school notice, journal, peer card, or word context', location: 'classroom', range: 4.2, disabled: true, onUse: () => ctx.onReadingNoticeWorldTap?.(readingNoticeStage === 'speaking-expression-model-ready' ? 'inspect-visitor-welcome-message-model' : readingNoticeStage === 'speaking-expression-guided-ready' ? 'inspect-s2-quiet-entry-model-card' : readingNoticeStage === 'speaking-expression-transfer-ready' ? 'inspect-new-assembly-transfer-notice' : readingNoticeStage === 'writing-duty-ready' ? 'inspect-classroom-helper-note' : readingNoticeStage === 'writing-transfer-ready' ? 'inspect-class-leader-message-context' : readingNoticeStage === 'writing-model-ready' ? 'inspect-class-leader-model-card' : readingNoticeStage === 'writing-guided-model-ready' ? 'inspect-quiet-entry-model-card' : readingNoticeStage === 'writing-model-transfer-ready' ? 'inspect-new-assembly-meeting-card' : readingNoticeStage === 'writing-content-ready' ? 'inspect-assembly-source-card' : readingNoticeStage === 'speaking-prep-model-ready' ? 'inspect-republic-day-speaking-source' : readingNoticeStage === 'speaking-prep-guided-ready' ? 'inspect-assembly-helper-role-board' : readingNoticeStage === 'speaking-prep-transfer-ready' ? 'inspect-new-celebration-helper-prompt' : readingNoticeStage === 'speaking-content-model-ready' ? 'inspect-assembly-message-layout-model' : readingNoticeStage === 'speaking-content-guided-ready' ? 'inspect-visitor-route-message-model-s3' : readingNoticeStage === 'speaking-content-transfer-ready' ? 'inspect-republic-day-message-notice-s3' : readingNoticeStage === 'speaking-content-s4-model-ready' ? 'inspect-republic-day-preparation-model-s4' : readingNoticeStage === 'writing-revision-transfer-ready' ? 'inspect-republic-day-draft-and-peer-feedback' : readingNoticeStage === 'writing-revision-model-ready' ? 'inspect-assembly-draft-checklist' : readingNoticeStage === 'writing-assembly-transfer-ready' ? 'inspect-assembly-helper-source' : readingNoticeStage === 'writing-quiet-reorg-ready' ? 'inspect-quiet-entry-source-card' : readingNoticeStage === 'writing-reorganize-ready' ? 'inspect-class-leader-source-card' : readingNoticeStage === 'writing-leader-transfer-ready' ? 'inspect-class-leader-message-card' : readingNoticeStage === 'writing-responsibility-ready' ? 'inspect-student-responsibility-evidence' : readingNoticeStage === 'writing-compose-ready' ? 'inspect-republic-day-notice-prompt' : readingNoticeStage === 'writing-content-transfer-ready' ? 'inspect-republic-day-rehearsal-source' : readingNoticeStage === 'writing-guided-content-ready' ? 'inspect-visitor-route-map' : readingNoticeStage === 'writing-quiet-reorg-ready' ? 'inspect-quiet-entry-source-card' : readingNoticeStage === 'writing-reorganize-ready' ? 'inspect-class-leader-source-card' : readingNoticeStage === 'writing-leader-transfer-ready' ? 'inspect-class-leader-message-card' : readingNoticeStage === 'writing-responsibility-ready' ? 'inspect-student-responsibility-evidence' : readingNoticeStage === 'writing-compose-ready' ? 'inspect-republic-day-notice-prompt' : readingNoticeStage === 'reading-role-ready' ? 'inspect-helper-route-notice' : readingNoticeStage === 'reading-transfer-ready' ? 'inspect-new-student-welcome-notice' : readingNoticeStage === 'reading-skim-model-ready' ? 'inspect-assembly-helper-notice' : readingNoticeStage === 'reading-scan-guided-ready' ? 'inspect-quiet-entry-card' : readingNoticeStage === 'reading-detail-ready' ? 'inspect-national-day-helper-notice' : readingNoticeStage === 'reading-meaning-model-ready' ? 'inspect-national-day-prediction-evidence' : readingNoticeStage === 'reading-relation-guided-ready' ? 'inspect-visitor-route-notice' : readingNoticeStage === 'reading-inference-ready' ? 'inspect-republic-day-preparation-notice' : readingNoticeStage === 'reading-reflection-model-ready' ? 'inspect-fictional-reading-reflection' : readingNoticeStage === 'reading-share-guided-ready' ? 'inspect-fictional-partner-reflection' : readingNoticeStage === 'reading-revision-ready' ? 'inspect-new-celebration-bulletin-notice' : readingNoticeStage === 'vocabulary-model-ready' ? 'inspect-guide-word-in-context' : readingNoticeStage === 'vocabulary-guided-ready' ? 'inspect-class-leader-support-scene' : readingNoticeStage === 'vocabulary-transfer-ready' ? 'inspect-celebration-volunteer-scene' : 'inspect-school-notice-clues') });
  ctx.setReadingNoticeStage = (stage) => {
    if (stage === 'reading-revision-ready') readingNoticeFeedback.clear();
    if (stage === 'vocabulary-model-ready') readingNoticeFeedback.clear();
    if (stage === 'vocabulary-guided-ready' || stage === 'vocabulary-transfer-ready') readingNoticeFeedback.clear();
    const noticeMode = stage?.startsWith('reading-notice-') === true || stage?.startsWith('writing-duty-') === true || stage?.startsWith('writing-transfer-') === true || stage?.startsWith('writing-model-') === true || stage?.startsWith('writing-guided-model-') === true || stage?.startsWith('writing-content-') === true || stage?.startsWith('writing-guided-content-') === true || stage?.startsWith('writing-assembly-transfer-') === true || stage?.startsWith('writing-revision-model-') === true || stage?.startsWith('writing-revision-transfer-') === true || stage?.startsWith('speaking-prep-model-') === true || stage?.startsWith('speaking-content-model-') === true || stage?.startsWith('speaking-content-guided-') === true || stage?.startsWith('speaking-content-transfer-') === true || stage?.startsWith('speaking-content-s4-model-') === true;
    const helperMode = stage?.startsWith('reading-role-') === true;
    const welcomeMode = stage?.startsWith('reading-transfer-') === true;
    const skimMode = stage?.startsWith('reading-skim-model-') === true;
    const scanMode = stage?.startsWith('reading-scan-guided-') === true;
    const detailMode = stage?.startsWith('reading-detail-') === true;
    const meaningMode = stage?.startsWith('reading-meaning-model-') === true;
    const routeMode = stage?.startsWith('reading-relation-guided-') === true;
    const inferenceMode = stage?.startsWith('reading-inference-') === true;
    const reflectionMode = stage?.startsWith('reading-reflection-model-') === true;
    const shareMode = stage?.startsWith('reading-share-guided-') === true;
    const revisionMode = stage?.startsWith('reading-revision-') === true;
    const vocabularyMode = stage?.startsWith('vocabulary-model-') === true;
    const supportMode = stage?.startsWith('vocabulary-guided-') === true;
    const leadMode = stage?.startsWith('vocabulary-transfer-') === true;
    const writingComposeMode = stage?.startsWith('writing-compose-') === true;
    const writingComposeStage = stage === 'writing-compose-ready' ? -1 : stage === 'writing-compose-format' ? 0 : stage === 'writing-compose-opening' ? 1 : stage === 'writing-compose-meeting' ? 2 : stage === 'writing-compose-item' ? 3 : stage === 'writing-compose-complete' ? 4 : -2;
    const writingResponsibilityMode = stage?.startsWith('writing-responsibility-') === true;
    const writingResponsibilityStage = stage === 'writing-responsibility-ready' ? -1 : stage === 'writing-responsibility-format' ? 0 : stage === 'writing-responsibility-reader' ? 1 : stage === 'writing-responsibility-action' ? 2 : stage === 'writing-responsibility-evidence' ? 3 : stage === 'writing-responsibility-complete' ? 4 : -2;
    const writingLeaderMode = stage?.startsWith('writing-leader-transfer-') === true;
    const writingLeaderStage = stage === 'writing-leader-transfer-ready' ? -1 : stage === 'writing-leader-transfer-format' ? 0 : stage === 'writing-leader-transfer-reader' ? 1 : stage === 'writing-leader-transfer-duty' ? 2 : stage === 'writing-leader-transfer-detail' ? 3 : stage === 'writing-leader-transfer-complete' ? 4 : -2;
    const writingReorganizeMode = stage?.startsWith('writing-reorganize-') === true;
    const writingReorganizeStage = stage === 'writing-reorganize-ready' ? -1 : stage === 'writing-reorganize-purpose' ? 0 : stage === 'writing-reorganize-facts' ? 1 : stage === 'writing-reorganize-reader' ? 2 : stage === 'writing-reorganize-order' ? 3 : stage === 'writing-reorganize-complete' ? 4 : -2;
    const writingQuietReorgMode = stage?.startsWith('writing-quiet-reorg-') === true;
    const writingAssemblyTransferMode = stage?.startsWith('writing-assembly-transfer-') === true;
    const writingAssemblyTransferStage = stage === 'writing-assembly-transfer-ready' ? -1 : stage === 'writing-assembly-transfer-purpose' ? 0 : stage === 'writing-assembly-transfer-facts' ? 1 : stage === 'writing-assembly-transfer-reader' ? 2 : stage === 'writing-assembly-transfer-order' ? 3 : stage === 'writing-assembly-transfer-complete' ? 4 : -2;
    const writingRevisionModelMode = stage?.startsWith('writing-revision-model-') === true;
    const writingRevisionModelStage = stage === 'writing-revision-model-ready' ? -1 : stage === 'writing-revision-model-mismatch' ? 0 : stage === 'writing-revision-model-change' ? 1 : stage === 'writing-revision-model-reason' ? 2 : stage === 'writing-revision-model-complete' ? 3 : -2;
    const writingRevisionTransferMode = stage?.startsWith('writing-revision-transfer-') === true;
    const writingRevisionTransferComplete = stage === 'writing-revision-transfer-complete';
    const speakingPrepModelMode = stage?.startsWith('speaking-prep-model-') === true;
    const speakingExpressionMode = stage?.startsWith('speaking-expression-') === true;
    const speakingContentS4ModelMode = stage?.startsWith('speaking-content-s4-model-') === true;
    const speakingPrepModelComplete = stage === 'speaking-prep-model-complete';
    const speakingPrepGuidedMode = stage?.startsWith('speaking-prep-guided-') === true;
    const speakingPrepGuidedStage = stage === 'speaking-prep-guided-ready' ? -1 : stage === 'speaking-prep-guided-audience' ? 0 : stage === 'speaking-prep-guided-purpose' ? 1 : stage === 'speaking-prep-guided-visual' ? 2 : stage === 'speaking-prep-guided-complete' ? 3 : -2;
    const speakingPrepTransferMode = stage?.startsWith('speaking-prep-transfer-') === true;
    const speakingPrepTransferStage = stage === 'speaking-prep-transfer-ready' ? -1 : stage === 'speaking-prep-transfer-opening' ? 0 : stage === 'speaking-prep-transfer-detail' ? 1 : stage === 'speaking-prep-transfer-closing' ? 2 : stage === 'speaking-prep-transfer-complete' ? 3 : -2;
    const writingQuietReorgStage = stage === 'writing-quiet-reorg-ready' ? -1 : stage === 'writing-quiet-reorg-purpose' ? 0 : stage === 'writing-quiet-reorg-facts' ? 1 : stage === 'writing-quiet-reorg-reader' ? 2 : stage === 'writing-quiet-reorg-order' ? 3 : stage === 'writing-quiet-reorg-complete' ? 4 : -2;
    const visible = noticeMode || helperMode || welcomeMode || skimMode || scanMode || detailMode || meaningMode || routeMode || inferenceMode || reflectionMode || shareMode || revisionMode || vocabularyMode || supportMode || leadMode || writingComposeMode || writingResponsibilityMode || writingLeaderMode || writingReorganizeMode || writingQuietReorgMode || writingAssemblyTransferMode || writingRevisionModelMode || writingRevisionTransferMode || speakingPrepModelMode || speakingPrepGuidedMode || speakingPrepTransferMode || speakingContentS4ModelMode || speakingExpressionMode;
    if ((stage === 'reading-notice-ready' || stage === 'reading-role-ready' || stage === 'reading-transfer-ready' || stage === 'reading-skim-model-ready' || stage === 'reading-scan-guided-ready' || stage === 'reading-detail-ready' || stage === 'reading-meaning-model-ready' || stage === 'reading-relation-guided-ready' || stage === 'reading-inference-ready') && !readingNoticeStage.startsWith('reading-notice-') && !readingNoticeStage.startsWith('reading-role-') && !readingNoticeStage.startsWith('reading-transfer-') && !readingNoticeStage.startsWith('reading-skim-model-') && !readingNoticeStage.startsWith('reading-scan-guided-') && !readingNoticeStage.startsWith('reading-detail-') && !readingNoticeStage.startsWith('reading-meaning-model-') && !readingNoticeStage.startsWith('reading-relation-guided-') && !readingNoticeStage.startsWith('reading-inference-')) readingNoticeFeedback.clear();
    readingNoticeStage = stage;
    readingNoticeRoot.visible = visible;
    const writingDutyMode = stage?.startsWith('writing-duty-') === true;
    const writingTransferMode = stage?.startsWith('writing-transfer-') === true;
    const writingModelMode = stage?.startsWith('writing-model-') === true && stage?.startsWith('writing-model-transfer-') !== true;
    const writingGuidedMode = stage?.startsWith('writing-guided-model-') === true;
    const writingModelTransferMode = stage?.startsWith('writing-model-transfer-') === true;
    const writingContentMode = stage?.startsWith('writing-content-') === true && stage?.startsWith('writing-content-transfer-') !== true;
    const writingContentTransferMode = stage?.startsWith('writing-content-transfer-') === true;
    const writingRouteMode = stage?.startsWith('writing-guided-content-') === true;
    noticeHeading.visible = noticeMode && !writingDutyMode && !writingTransferMode && !writingModelMode && !writingGuidedMode && !writingModelTransferMode && !writingContentMode && !writingContentTransferMode && !writingRouteMode && !writingAssemblyTransferMode && !writingRevisionModelMode && !writingRevisionTransferMode && !speakingPrepModelMode && !speakingPrepGuidedMode && !speakingPrepTransferMode && !speakingContentS4ModelMode && !speakingExpressionMode;
    writingDutyHeading.visible = writingDutyMode;
    writingDutyRows.forEach((row) => { row.visible = writingDutyMode; });
    writingTransferHeading.visible = writingTransferMode;
    writingTransferRows.forEach((row) => { row.visible = writingTransferMode; });
    writingModelHeading.visible = writingModelMode;
    writingModelRows.forEach((row) => { row.visible = writingModelMode; });
    writingGuidedHeading.visible = writingGuidedMode;
    writingGuidedRows.forEach((row) => { row.visible = writingGuidedMode; });
    writingTransferModelHeading.visible = writingModelTransferMode;
    writingTransferModelRows.forEach((row) => { row.visible = writingModelTransferMode; });
    writingContentHeading.visible = writingContentMode;
    writingContentRows.forEach((row) => { row.visible = writingContentMode; });
    writingContentTransferHeading.visible = writingContentTransferMode;
    writingContentTransferRows.forEach((row) => { row.visible = writingContentTransferMode; });
    writingRouteHeading.visible = writingRouteMode;
    writingRouteRows.forEach((row) => { row.visible = writingRouteMode; });
    writingComposeHeading.visible = writingComposeMode;
    writingComposeRows.forEach((row, index) => { row.visible = writingComposeStage > index; });
    writingResponsibilityHeading.visible = writingResponsibilityMode;
    writingResponsibilityRows.forEach((row, index) => { row.visible = writingResponsibilityStage > index; });
    writingLeaderHeading.visible = writingLeaderMode;
    writingLeaderRows.forEach((row, index) => { row.visible = writingLeaderStage > index; });
    writingReorganizeHeading.visible = writingReorganizeMode;
    writingReorganizeRows.forEach((row, index) => { row.visible = writingReorganizeStage > index; });
    writingQuietReorgHeading.visible = writingQuietReorgMode;
    writingQuietReorgRows.forEach((row, index) => { row.visible = writingQuietReorgStage > index; });
    writingAssemblyTransferHeading.visible = writingAssemblyTransferMode;
    writingAssemblyTransferRows.forEach((row, index) => { row.visible = writingAssemblyTransferStage > index; });
    writingRevisionModelHeading.visible = writingRevisionModelMode;
    writingRevisionModelRows.forEach((row, index) => { row.visible = writingRevisionModelStage > index; });
    writingRevisionTransferHeading.visible = writingRevisionTransferMode;
    writingRevisionTransferSourceRows.forEach((row) => { row.visible = writingRevisionTransferMode && !writingRevisionTransferComplete; });
    writingRevisionTransferResultRows.forEach((row) => { row.visible = writingRevisionTransferComplete; });
    speakingPrepModelHeading.visible = speakingPrepModelMode;
    speakingPrepModelSourceRows.forEach((row) => { row.visible = speakingPrepModelMode && !speakingPrepModelComplete; });
    speakingPrepModelResultRows.forEach((row) => { row.visible = speakingPrepModelComplete; });
    speakingPrepGuidedHeading.visible = speakingPrepGuidedMode;
    speakingPrepGuidedSourceRows.forEach((row) => { row.visible = speakingPrepGuidedMode && stage === 'speaking-prep-guided-ready'; });
    speakingPrepGuidedResultRows.forEach((row, index) => { row.visible = speakingPrepGuidedMode && speakingPrepGuidedStage > index; });
    speakingPrepTransferHeading.visible = speakingPrepTransferMode;
    speakingPrepTransferSourceRows.forEach((row) => { row.visible = speakingPrepTransferMode && stage === 'speaking-prep-transfer-ready'; });
    speakingPrepTransferResultRows.forEach((row, index) => { row.visible = speakingPrepTransferMode && speakingPrepTransferStage > index; });
    helperNoticeHeading.visible = helperMode;
    welcomeNoticeHeading.visible = welcomeMode;
    skimNoticeHeading.visible = skimMode;
    scanNoticeHeading.visible = scanMode;
    detailNoticeHeading.visible = detailMode;
    meaningNoticeHeading.visible = meaningMode;
    routeNoticeHeading.visible = routeMode;
    inferenceNoticeHeading.visible = inferenceMode;
    reflectionJournalHeading.visible = reflectionMode;
    peerReflectionHeading.visible = shareMode;
    revisionNoticeHeading.visible = revisionMode;
    vocabularyNoticeHeading.visible = vocabularyMode;
    supportNoticeHeading.visible = supportMode;
    leadVolunteerHeading.visible = leadMode && stage !== 'vocabulary-transfer-application' && stage !== 'vocabulary-transfer-complete';
    leadPresentationHeading.visible = leadMode && stage === 'vocabulary-transfer-application';
    meaningEvidenceRows.forEach((row) => { row.visible = meaningMode && stage === 'reading-meaning-model-ready'; });
    routeEvidenceRows.forEach((row) => { row.visible = routeMode && stage === 'reading-relation-guided-ready'; });
    inferenceEvidenceRows.forEach((row) => { row.visible = inferenceMode && stage !== 'reading-inference-ready' && stage !== 'reading-inference-complete'; });
    revisionEvidenceRows.forEach((row) => { row.visible = revisionMode && stage !== 'reading-revision-complete'; });
    vocabularyEvidenceRows.forEach((row) => { row.visible = vocabularyMode && stage !== 'vocabulary-model-complete'; });
    supportEvidenceRows.forEach((row) => { row.visible = supportMode && stage === 'vocabulary-guided-ready'; });
    leadVolunteerRows.forEach((row, index) => { row.visible = leadMode && (stage === 'vocabulary-transfer-ready' ? true : stage === 'vocabulary-transfer-role' && index < 2); });
    leadPresentationRows.forEach((row, index) => { row.visible = leadMode && stage === 'vocabulary-transfer-application' && index < 2; });
    helperBadge.visible = helperMode && stage !== 'reading-role-complete';
    helperBadgeMark.visible = helperBadge.visible;
    helperRouteArrow.visible = helperBadge.visible;
    helperRouteArrowHead.visible = helperBadge.visible;
    welcomeBadge.visible = welcomeMode && stage !== 'reading-transfer-complete';
    welcomeBadgeMark.visible = welcomeBadge.visible;
    welcomeMap.visible = welcomeBadge.visible;
    welcomeMapRoute.visible = welcomeBadge.visible;
    const skimPropsVisible = skimMode && stage !== 'reading-skim-model-complete';
    skimHelperBadge.visible = skimPropsVisible;
    skimGatheredStudents.forEach((person) => { person.visible = skimPropsVisible; });
    skimHallArrow.visible = skimPropsVisible;
    skimHallArrowHead.visible = skimPropsVisible;
    noticeResultCard.visible = noticeMode && stage === 'reading-notice-complete';
    helperResultCard.visible = helperMode && stage === 'reading-role-complete';
    welcomeResultCard.visible = welcomeMode && stage === 'reading-transfer-complete';
    skimResultCard.visible = skimMode && stage === 'reading-skim-model-complete';
    scanResultCard.visible = scanMode && stage === 'reading-scan-guided-complete';
    detailResultCard.visible = detailMode && stage === 'reading-detail-complete';
    meaningResultCard.visible = meaningMode && stage === 'reading-meaning-model-complete';
    routeResultCard.visible = routeMode && stage === 'reading-relation-guided-complete';
    inferenceResultCard.visible = inferenceMode && stage === 'reading-inference-complete';
    revisionResultCard.visible = revisionMode && stage === 'reading-revision-complete';
    vocabularyResultCard.visible = vocabularyMode && stage === 'vocabulary-model-complete';
    supportResultCard.visible = supportMode && stage === 'vocabulary-guided-complete';
    leadResultCard.visible = leadMode && stage === 'vocabulary-transfer-complete';
    speakingContentResultCard.visible = stage === 'speaking-content-transfer-complete';
    speakingModelResultCard.visible = stage === 'speaking-content-model-complete';
    speakingGuidedResultCard.visible = stage === 'speaking-content-guided-complete';
    speakingExpressionModelResult.visible = stage === 'speaking-expression-model-complete';
    speakingExpressionGuidedResult.visible = stage === 'speaking-expression-guided-complete';
    speakingExpressionTransferResult.visible = stage === 'speaking-expression-transfer-complete';
    const inspect = visible && (stage === 'speaking-content-model-ready' || stage === 'speaking-content-guided-ready' || stage === 'speaking-content-transfer-ready' || stage === 'writing-duty-ready' || stage === 'writing-transfer-ready' || stage === 'writing-model-ready' || stage === 'writing-guided-model-ready' || stage === 'writing-model-transfer-ready' || stage === 'writing-content-ready' || stage === 'writing-content-transfer-ready' || stage === 'writing-guided-content-ready' || stage === 'writing-compose-ready' || stage === 'writing-responsibility-ready' || stage === 'writing-leader-transfer-ready' || stage === 'writing-reorganize-ready' || stage === 'writing-quiet-reorg-ready' || stage === 'writing-assembly-transfer-ready' || stage === 'writing-revision-model-ready' || stage === 'writing-revision-transfer-ready' || stage === 'speaking-prep-model-ready' || stage === 'speaking-prep-guided-ready' || stage === 'speaking-prep-transfer-ready' || stage === 'speaking-expression-model-ready' || stage === 'speaking-expression-guided-ready' || stage === 'speaking-expression-transfer-ready' || stage === 'speaking-content-s4-model-ready' || stage === 'reading-notice-ready' || stage === 'reading-role-ready' || stage === 'reading-transfer-ready' || stage === 'reading-skim-model-ready' || stage === 'reading-scan-guided-ready' || stage === 'reading-detail-ready' || stage === 'reading-meaning-model-ready' || stage === 'reading-relation-guided-ready' || stage === 'reading-inference-ready' || stage === 'reading-reflection-model-ready' || stage === 'reading-share-guided-ready' || stage === 'reading-revision-ready' || stage === 'vocabulary-model-ready' || stage === 'vocabulary-guided-ready' || stage === 'vocabulary-transfer-ready');
    readingNoticeInspectTarget.disabled = !inspect;
    genericBoardCardDecorations.forEach((part) => { part.visible = !visible && !statementIntonationVisible && permissionRequestStage !== 'permission-request-choose' && permissionRequestStage !== 'permission-request-complete'; });
    assemblyPole.visible = !visible && !statementIntonationVisible && permissionRequestStage !== 'permission-request-choose' && permissionRequestStage !== 'permission-request-complete';
    assemblyFlag.visible = assemblyPole.visible;
    topicBooks.forEach((book) => { book.visible = assemblyPole.visible; });
    topicRoutePins.forEach((pin) => { pin.visible = assemblyPole.visible; });
    for (const choice of readingNoticeChoices) {
      const active = visible && stage === choice.stage;
      noticeChoiceGroups.get(choice.action).visible = active;
      const target = readingNoticeTargets.get(choice.action); if (target) target.disabled = !active;
      const mark = readingNoticeMarks.get(choice.action); const feedback = readingNoticeFeedback.get(choice.action);
      if (mark) {
        mark.visible = visible && stage !== 'reading-notice-complete' && feedback !== undefined && (feedback || stage === choice.stage);
        mark.children.forEach((part) => part.material.color.set(feedback === false ? 0x8f322c : 0x315348));
      }
    }
  };
  ctx.setReadingNoticeFeedback = (action, correct) => {
    const choice = readingNoticeChoices.find((row) => row.action === action);
    if (!choice || !readingNoticeTargets.has(action)) return;
    readingNoticeFeedback.set(action, !!correct);
    const mark = readingNoticeMarks.get(action); if (!mark) return;
    mark.visible = readingNoticeRoot.visible && (!!correct || readingNoticeStage === choice.stage);
    mark.children.forEach((part) => part.material.color.set(correct ? 0x315348 : 0x8f322c));
  };

  // L011 turns the heard quiet-entry and class-list instructions into a
  // two-clue search across the student desks. The distractors stay visible so
  // learners compare the announcement with the classroom evidence.
  const quietEntryBoard = new THREE.Group();
  quietEntryBoard.name = 'quiet-entry-evidence-on-desks';
  quietEntryBoard.visible = false;
  root.add(quietEntryBoard);
  const quietCluePins = new Map();
  const quietClueTargets = new Map();
  const quietClueFeedback = new Map();
  const quietClues = [
    { id: 'quiet-entry', x: -0.72, mat: coral },
    { id: 'class-list', x: -0.25, mat: softBlue },
    { id: 'assembly-time', x: 0.25, mat: M.brass },
    { id: 'flag', x: 0.72, mat: mint },
  ];
  for (const clue of quietClues) {
    const z = -0.08;
    addBox(`quiet-clue-card-frame-${clue.id}`, 0.42, 0.028, 0.38, paleOakMid, clue.x, 0.91, z, quietEntryBoard, 0.008);
    addBox(`quiet-clue-card-paper-${clue.id}`, 0.37, 0.018, 0.33, paper, clue.x, 0.934, z, quietEntryBoard, 0.006);
    if (clue.id === 'quiet-entry') {
      addBox('quiet-clue-door', 0.17, 0.21, 0.025, coral, clue.x, 1.055, z - 0.015, quietEntryBoard, 0.012);
      addBox('quiet-clue-door-panel', 0.09, 0.14, 0.016, M.offWhite, clue.x, 1.055, z + 0.006, quietEntryBoard, 0.006);
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.014, 10, 8), M.brass);
      knob.position.set(clue.x + 0.052, 1.04, z + 0.020); knob.userData.noOutline = true; knob.layers.set(1); quietEntryBoard.add(knob);
    } else if (clue.id === 'class-list') {
      for (let row = 0; row < 3; row++) {
        const y = 1.005 + row * 0.045;
        addBox(`quiet-clue-list-line-${row}`, 0.18, 0.014, 0.014, paleOakMid, clue.x + 0.055, y, z + 0.024, quietEntryBoard, 0.004);
        const check = addBox(`quiet-clue-list-check-${row}`, 0.035, 0.014, 0.014, mint, clue.x - 0.075, y, z + 0.024, quietEntryBoard, 0.004);
        check.rotation.z = -0.25;
      }
    } else if (clue.id === 'assembly-time') {
      const clock = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.026, 20), M.offWhite);
      clock.rotation.x = Math.PI / 2; clock.position.set(clue.x, 1.045, z + 0.020); clock.userData.noOutline = true; clock.layers.set(1); quietEntryBoard.add(clock);
      addBox('quiet-clue-clock-hand-hour', 0.018, 0.10, 0.016, paleOakMid, clue.x, 1.065, z + 0.040, quietEntryBoard, 0.004);
      const minute = addBox('quiet-clue-clock-hand-minute', 0.11, 0.016, 0.016, coral, clue.x + 0.035, 1.095, z + 0.042, quietEntryBoard, 0.004);
      minute.rotation.z = -0.35;
    } else {
      const pole = addBox('quiet-clue-flag-pole', 0.025, 0.25, 0.025, M.brass, clue.x - 0.06, 1.06, z + 0.01, quietEntryBoard, 0.008);
      pole.rotation.z = 0.06;
      addBox('quiet-clue-flag-cloth', 0.15, 0.10, 0.02, coral, clue.x + 0.025, 1.12, z + 0.01, quietEntryBoard, 0.006);
    }
    const pin = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), M.brass.clone());
    pin.name = `quiet-clue-feedback-pin-${clue.id}`;
    pin.position.set(clue.x + 0.16, 0.96, z + 0.18); pin.userData.noOutline = true; pin.layers.set(1); quietEntryBoard.add(pin);
    quietCluePins.set(clue.id, pin);
    const hit = new THREE.Mesh(new THREE.PlaneGeometry(0.48, 0.48), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.001, depthWrite: false, side: THREE.DoubleSide }));
    hit.rotation.x = -Math.PI / 2; hit.position.set(clue.x, 0.96, z); hit.userData.noOutline = true; quietEntryBoard.add(hit);
    quietClueTargets.set(clue.id, ctx.registerInteract(hit, {
      id: `quiet-entry-clue-${clue.id}`, label: `Inspect ${clue.id.replace('-', ' ')} clue on the desk`, location: 'classroom', range: 4.2,
      disabled: true, onUse: () => ctx.onQuietEntryClueTap?.(clue.id)
    }));
  }
  ctx.setQuietEntryBoard = (visible, selected = []) => {
    quietEntryBoard.visible = !!visible;
    if (!visible) quietClueFeedback.clear();
    for (const [id, target] of quietClueTargets) target.disabled = !visible;
    for (const [id, pin] of quietCluePins) {
      const chosen = selected.includes(id);
      const feedback = quietClueFeedback.get(id);
      pin.material.color.set(feedback === false ? 0xd45c55 : chosen || feedback === true ? 0x3f9a69 : 0xa88957);
      pin.material.emissive?.set(feedback === false ? 0x5a1d1b : chosen || feedback === true ? 0x174d31 : 0x000000);
      pin.scale.setScalar(feedback !== undefined || chosen ? 1.45 : 1);
    }
  };
  ctx.setQuietEntryFeedback = (id, correct) => {
    const pin = quietCluePins.get(id);
    if (!pin) return;
    quietClueFeedback.set(id, !!correct);
    pin.material.color.set(correct ? 0x3f9a69 : 0xd45c55);
    pin.material.emissive?.set(correct ? 0x174d31 : 0x5a1d1b);
    pin.scale.setScalar(1.45);
  };

  // L139 turns the existing classroom board into a temporary, touchable campus map.
  // The warm timber frame, paper, fabric and brass keep the addition inside the
  // established Cozy Room visual contract. Each site is a generous world target.
  const schoolMap = new THREE.Group();
  schoolMap.name = 'school-description-campus-map';
  schoolMap.visible = false;
  root.add(schoolMap);
  addBox('school-description-map-frame', 2.20, 1.20, 0.055, paleOakMid, 0, 1.60, -1.86, schoolMap, 0.025);
  addBox('school-description-map-paper', 2.08, 1.08, 0.025, paper, 0, 1.60, -1.821, schoolMap, 0.012);
  addBox('school-description-map-campus', 1.80, 0.78, 0.018, new THREE.MeshStandardMaterial({ color: 0xd7e4c7, roughness: 0.9 }), 0, 1.57, -1.802, schoolMap, 0.008);
  // A central hall and three visible campus sites make the textual place clues actionable.
  addBox('school-map-main-hall', 0.48, 0.25, 0.030, coral, 0, 1.75, -1.779, schoolMap, 0.014);
  addBox('school-map-hall-roof', 0.56, 0.055, 0.045, paleOakMid, 0, 1.90, -1.768, schoolMap, 0.010);
  addBox('school-map-library-building', 0.38, 0.20, 0.030, softBlue, -0.55, 1.43, -1.779, schoolMap, 0.012);
  addBox('school-map-garden-bed', 0.42, 0.16, 0.035, mint, 0.55, 1.42, -1.775, schoolMap, 0.012);
  addBox('school-map-science-building', 0.38, 0.20, 0.030, M.trimWarm, 0.55, 1.75, -1.779, schoolMap, 0.012);
  // Map paths: back-of-hall, east entrance and library adjacency are distinct locations.
  addBox('school-map-main-path', 0.055, 0.64, 0.016, paleOakMid, 0, 1.55, -1.767, schoolMap, 0.004);
  addBox('school-map-east-path', 0.58, 0.045, 0.016, paleOakMid, 0.28, 1.48, -1.765, schoolMap, 0.004);
  const schoolMapSiteTargets = new Map();
  const siteData = [
    ['hall-back', -0.55, 1.75, softBlue, 'Library location behind the main hall'],
    ['east-entry', 0.55, 1.42, mint, 'Garden location beside the east entrance'],
    ['library-side', 0.55, 1.75, coral, 'Science room location next to the library']
  ];
  for (const [site, x, y, material, label] of siteData) {
    const pin = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 12), material.clone());
    pin.position.set(x, y, -1.741); pin.userData.noOutline = true; pin.layers.set(1); schoolMap.add(pin);
    const hit = new THREE.Mesh(new THREE.PlaneGeometry(0.48, 0.34), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.001, depthWrite: false, side: THREE.DoubleSide }));
    hit.position.set(x, y, -1.721); hit.userData.noOutline = true; schoolMap.add(hit);
    const target = ctx.registerInteract(hit, { id: `school-map-site-${site}`, label, location: 'classroom', range: 4.2, disabled: true, onUse: () => ctx.onSchoolMapSiteTap?.(site) });
    schoolMapSiteTargets.set(site, target);
  }
  const schoolMapPlacements = new Set();
  const placementBadges = new Map();
  for (const [facility, x, y, mat] of [['library', -0.55, 1.43, softBlue], ['garden', 0.55, 1.42, mint], ['science-room', 0.55, 1.75, coral]]) {
    const badge = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.03, 20), mat.clone());
    badge.rotation.x = Math.PI / 2; badge.position.set(x, y, -1.695); badge.visible = false; badge.userData.noOutline = true; badge.layers.set(1); schoolMap.add(badge);
    placementBadges.set(facility, badge);
  }
  ctx.setSchoolDescriptionMap = (stage) => {
    const visible = String(stage || '').startsWith('school-description-');
    schoolMap.visible = visible;
    for (const [site, target] of schoolMapSiteTargets) {
      const activeSite = stage === 'school-description-library' ? 'hall-back' : stage === 'school-description-garden' ? 'east-entry' : stage === 'school-description-science' ? 'library-side' : '';
      target.disabled = !visible || !activeSite;
    }
    if (!visible || stage === 'school-description-ready') schoolMapPlacements.clear();
    for (const [facility, badge] of placementBadges) badge.visible = visible && schoolMapPlacements.has(facility);
  };
  ctx.setSchoolDescriptionPlacement = (facility) => {
    if (placementBadges.has(facility)) schoolMapPlacements.add(facility);
    for (const [name, badge] of placementBadges) badge.visible = schoolMap.visible && schoolMapPlacements.has(name);
  };

  // Small shelf, books and a framed school poster give the walls the same authored detail density.
  addBox('classroom-bookcase-back', 0.76, 0.98, 0.07, paleOakMid, 1.75, 1.30, -1.22);
  for (const x of [1.31, 2.13]) addBox(`classroom-bookcase-side-${x}`, 0.07, 1.02, 0.33, paleOakMid, x, 1.30, -1.06);
  for (const y of [0.84, 1.28, 1.72]) addBox(`classroom-bookcase-shelf-${y}`, 0.80, 0.055, 0.32, paleOak, 1.72, y, -1.06);
  for (let i = 0; i < 5; i++) {
    const cover = M.bookColors[i % M.bookColors.length];
    addBox(`classroom-book-${i}`, 0.10, 0.30 + (i % 2) * 0.05, 0.20, cover, 1.43 + i * 0.12, 1.02, -1.07, root, 0.012);
  }
  addBox('classroom-poster-frame', 0.58, 0.72, 0.065, paleOakMid, 1.43, 1.68, -2.10);
  addBox('classroom-poster-paper', 0.50, 0.64, 0.025, paper, 1.43, 1.68, -2.06);
  addBox('classroom-poster-title', 0.32, 0.05, 0.012, coral, 1.43, 1.88, -2.039);
  addBox('classroom-poster-art-top', 0.20, 0.18, 0.014, softBlue, 1.43, 1.69, -2.038);
  addBox('classroom-poster-line-a', 0.32, 0.022, 0.012, paleOakMid, 1.43, 1.50, -2.038, root, 0.006);
  addBox('classroom-poster-line-b', 0.27, 0.022, 0.012, paleOakMid, 1.43, 1.43, -2.038, root, 0.006);

  // L141 turns preference-and-reason practice into a physical activity board.
  // The lesson panel mirrors these cards for accessibility; each world card is
  // still directly selectable with a pointer or a tablet tap.
  const schoolActivityBoard = new THREE.Group();
  schoolActivityBoard.name = 'school-activity-reason-board'; schoolActivityBoard.visible = false; root.add(schoolActivityBoard);
  addBox('school-activity-board-frame', 2.42, 1.10, 0.06, paleOakMid, 0, 1.56, -1.845, schoolActivityBoard, 0.025);
  addBox('school-activity-board-paper', 2.30, 0.98, 0.018, paper, 0, 1.56, -1.806, schoolActivityBoard, 0.01);
  const schoolActivityBoardTitle = new THREE.Mesh(new THREE.PlaneGeometry(1.58, 0.17), new THREE.MeshStandardMaterial({ map: detailCardMaterial('ACTIVITY BOARD', '#f4e3ad').map, roughness: 0.85 }));
  schoolActivityBoardTitle.position.set(0, 1.94, -1.78); schoolActivityBoardTitle.userData.noOutline = true; schoolActivityBoard.add(schoolActivityBoardTitle);
  const schoolActivityCardXs = [-0.76, 0, 0.76];
  const schoolActivityCards = schoolActivityCardXs.map((x, index) => {
    const card = new THREE.Mesh(new THREE.PlaneGeometry(0.70, 0.55), new THREE.MeshStandardMaterial({ map: detailCardMaterial('Choose an activity', ['#dcebdd','#d9e9ee','#f4e3ad'][index]).map, roughness: 0.85 }));
    card.name = `school-activity-board-card-${index + 1}`; card.position.set(x, 1.55, -1.775); card.userData.noOutline = true; schoolActivityBoard.add(card);
    const hit = new THREE.Mesh(new THREE.PlaneGeometry(0.73, 0.58), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.001, depthWrite: false, side: THREE.DoubleSide }));
    hit.name = `school-activity-board-hit-${index + 1}`; hit.position.set(x, 1.55, -1.748); hit.userData.noOutline = true; schoolActivityBoard.add(hit);
    return { card, target: ctx.registerInteract(hit, { id: `school-activity-board-card-${index + 1}`, label: 'Choose a school activity or match its reason card', location: 'classroom', range: 4.2, disabled: true, onUse: () => ctx.onSchoolActivityCardTap?.(schoolActivityCardActions[index]) }) };
  });
  let schoolActivityBoardStage = '';
  let schoolActivityCardActions = [];
  ctx.setSchoolActivityBoard = (stage) => {
    schoolActivityBoardStage = String(stage || '');
    const visible = schoolActivityBoardStage.startsWith('school-activity-');
    schoolActivityBoard.visible = visible;
    if (!visible) { schoolActivityCardActions = []; return; }
    const activityOptions = {
      'school-activity-guided-choose': [ ['Library visit','choose-guided-library-visit'], ['Science club','choose-guided-science-club'], ['Sports practice','choose-guided-sports-practice'] ],
      'school-activity-transfer-choose': [ ['Art studio','choose-transfer-art-studio'], ['School garden','choose-transfer-school-garden'], ['Music group','choose-transfer-music-group'] ],
    };
    const guided = schoolActivityBoardStage.includes('guided-');
    const transfer = schoolActivityBoardStage.includes('transfer-');
    const branch = schoolActivityBoardStage.split('-').slice(-2,-1)[0];
    const actionOptions = activityOptions[schoolActivityBoardStage] || (() => {
      const step = schoolActivityBoardStage.endsWith('-reason') ? 'reason' : schoolActivityBoardStage.endsWith('-sentence') ? 'sentence' : '';
      if (!step) return [];
      const isChosen = (name) => schoolActivityBoardStage.includes(`-${name}-${step}`);
      const name = ['library','science','sport','art','garden','music'].find(isChosen) || '';
      const labelSet = {
        guided: { library: ['Because I can read a new comic','Because I can practise basketball'], science: ['Because I can try a small experiment','Because I can read quietly in the library'], sport: ['Because I can play with my classmates','Because I can care for the school garden'] },
        transfer: { art: ['Because I can design a colourful poster','Because I can water the seedlings'], garden: ['Because I can look after the seedlings','Because I can sing with the music group'], music: ['Because I can practise a new song','Because I can design a poster'] },
      };
      const items = labelSet[guided ? 'guided' : transfer ? 'transfer' : '']?.[name] || [];
      const key = guided ? name === 'library' ? 'library-visit' : name === 'science' ? 'science-club' : 'sports-practice' : name === 'art' ? 'art-studio' : name === 'garden' ? 'school-garden' : 'music-group';
      const correct = guided ? `reason-guided-${key}` : `reason-transfer-${key}`;
      const wrong = guided ? step === 'reason' ? 'reason-guided-activity-mismatch' : 'build-guided-activity-sentence-mismatch' : step === 'reason' ? 'reason-transfer-activity-mismatch' : 'build-transfer-activity-sentence-mismatch';
      const goodSentence = guided ? `build-guided-${name === 'library' ? 'library' : name === 'science' ? 'science' : 'sport'}-sentence` : `build-transfer-${name === 'art' ? 'art' : name}-sentence`;
      const labels = step === 'reason' ? items : (() => {
        const activity = guided ? name === 'library' ? 'the library visit' : name === 'science' ? 'science club' : 'sports practice' : name === 'art' ? 'the art studio' : name === 'garden' ? 'the school garden' : 'the music group';
        const good = items[0]?.replace(/^Because I can /,'') || '';
        const bad = items[1]?.replace(/^Because I can /,'') || '';
        return [`I like ${activity} because I can ${good}.`,`I like ${activity} because I can ${bad}.`];
      })();
      return items.length ? [[labels[0], step === 'reason' ? correct : goodSentence],[labels[1],wrong]] : [];
    })();
    schoolActivityCardActions = actionOptions.map((item) => item[1]);
    const conciseLabels = {
      'choose-guided-library-visit': 'LIBRARY VISIT', 'choose-guided-science-club': 'SCIENCE CLUB', 'choose-guided-sports-practice': 'SPORTS PRACTICE',
      'choose-transfer-art-studio': 'ART STUDIO', 'choose-transfer-school-garden': 'SCHOOL GARDEN', 'choose-transfer-music-group': 'MUSIC GROUP',
      'reason-guided-library-visit': 'READ A COMIC', 'reason-guided-activity-mismatch': 'PLAY BASKETBALL',
      'reason-guided-science-club': 'TRY AN EXPERIMENT', 'reason-guided-sports-practice': 'PLAY AS A TEAM',
      'reason-transfer-art-studio': 'MAKE A POSTER', 'reason-transfer-school-garden': 'CARE FOR PLANTS', 'reason-transfer-music-group': 'PRACTISE A SONG',
      'reason-transfer-activity-mismatch': 'WRONG ACTIVITY',
      'build-guided-library-sentence': 'LIBRARY + COMICS', 'build-guided-science-sentence': 'SCIENCE + TEST', 'build-guided-sport-sentence': 'SPORT + TEAM',
      'build-guided-activity-sentence-mismatch': 'ACTIVITY + MISMATCH',
      'build-transfer-art-sentence': 'ART + POSTER', 'build-transfer-garden-sentence': 'GARDEN + PLANTS', 'build-transfer-music-sentence': 'MUSIC + SONG',
      'build-transfer-activity-sentence-mismatch': 'ACTIVITY + MISMATCH',
    };
    for (const [index, entry] of schoolActivityCards.entries()) {
      const option = actionOptions[index]; const active = !!option;
      entry.card.visible = visible && active; entry.target.disabled = !active;
      if (active) { entry.target.label = option[0]; entry.card.material.map = detailCardMaterial(conciseLabels[option[1]] || option[0], ['#dcebdd','#d9e9ee','#f4e3ad'][index]).map; entry.card.material.needsUpdate = true; }
    }
  };

  // L142 turns the classroom rule task into a physical rule board. The two
  // choices can be selected directly in the 3D room or from the lesson panel.
  const schoolRulesBoard = new THREE.Group();
  schoolRulesBoard.name = 'school-rules-action-board'; schoolRulesBoard.visible = false; root.add(schoolRulesBoard);
  addBox('school-rules-board-frame', 2.42, 1.10, 0.06, paleOakMid, 0, 1.56, -1.845, schoolRulesBoard, 0.025);
  addBox('school-rules-board-paper', 2.30, 0.98, 0.018, paper, 0, 1.56, -1.806, schoolRulesBoard, 0.01);
  const schoolRulesBoardTitle = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 0.17), new THREE.MeshStandardMaterial({ map: detailCardMaterial('SCHOOL RULES', '#f4e3ad').map, roughness: 0.85 }));
  schoolRulesBoardTitle.position.set(0, 1.94, -1.78); schoolRulesBoardTitle.userData.noOutline = true; schoolRulesBoard.add(schoolRulesBoardTitle);
  const schoolRulesCardActions = [];
  const schoolRulesCards = [-0.58, 0.58].map((x, index) => {
    const card = new THREE.Mesh(new THREE.PlaneGeometry(1.04, 0.57), new THREE.MeshStandardMaterial({ map: detailCardMaterial(index ? 'SHOUT' : 'LISTEN', index ? '#f3d1bd' : '#dcebdd').map, roughness: 0.85 }));
    card.name = `school-rules-board-card-${index + 1}`; card.position.set(x, 1.55, -1.775); card.userData.noOutline = true; schoolRulesBoard.add(card);
    const hit = new THREE.Mesh(new THREE.PlaneGeometry(1.07, 0.60), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.001, depthWrite: false, side: THREE.DoubleSide }));
    hit.name = `school-rules-board-hit-${index + 1}`; hit.position.set(x, 1.55, -1.748); hit.userData.noOutline = true; schoolRulesBoard.add(hit);
    const target = ctx.registerInteract(hit, { id: `school-rules-board-card-${index + 1}`, label: 'Choose a school rule card', location: 'classroom', range: 4.2, disabled: true, onUse: () => ctx.onSchoolRulesCardTap?.(schoolRulesCardActions[index]) });
    return { card, target };
  });
  ctx.setSchoolRulesBoard = (stage) => {
    const visible = String(stage || '').startsWith('school-rules-');
    schoolRulesBoard.visible = visible;
    const options = {
      'school-rules-guided-listen': [['Listen to the teacher','place-listen-rule-on-board','LISTEN'], ['Shout while the teacher speaks','place-shout-rule-on-board','SHOUT']],
      'school-rules-guided-walk': [['Walk in the corridor','place-walk-rule-on-board','WALK'], ["Run in the corridor",'place-run-rule-on-board','RUN']],
      'school-rules-transfer-lab': [['Wear safety goggles','place-goggles-rule-on-board','WEAR GOGGLES'], ['Touch the lab tools','place-touch-tools-rule-on-board','TOUCH TOOLS']],
      'school-rules-transfer-queue': [['Wait in line','place-wait-line-rule-on-board','WAIT IN LINE'], ['Push to the front','place-push-rule-on-board','PUSH FORWARD']],
    }[stage] || [];
    schoolRulesCardActions.splice(0, schoolRulesCardActions.length, ...options.map((item) => item[1]));
    for (const [index, entry] of schoolRulesCards.entries()) {
      const option = options[index];
      entry.card.visible = visible && !!option; entry.target.disabled = !option;
      if (option) { entry.target.label = option[0]; entry.card.material.map = detailCardMaterial(option[2], index ? '#f3d1bd' : '#dcebdd').map; entry.card.material.needsUpdate = true; }
    }
  };

  // L143 uses the same room board interaction contract for role-to-duty work.
  const schoolDutyBoard = new THREE.Group();
  schoolDutyBoard.name = 'school-duty-role-board'; schoolDutyBoard.visible = false; root.add(schoolDutyBoard);
  addBox('school-duty-board-frame', 2.42, 1.10, 0.06, paleOakMid, 0, 1.56, -1.845, schoolDutyBoard, 0.025);
  addBox('school-duty-board-paper', 2.30, 0.98, 0.018, paper, 0, 1.56, -1.806, schoolDutyBoard, 0.01);
  const schoolDutyBoardTitle = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 0.17), new THREE.MeshStandardMaterial({ map: detailCardMaterial('SCHOOL DUTIES', '#f4e3ad').map, roughness: 0.85 }));
  schoolDutyBoardTitle.position.set(0, 1.94, -1.78); schoolDutyBoardTitle.userData.noOutline = true; schoolDutyBoard.add(schoolDutyBoardTitle);
  const schoolDutyCardActions = [];
  const schoolDutyCards = [-0.58, 0.58].map((x, index) => {
    const card = new THREE.Mesh(new THREE.PlaneGeometry(1.04, 0.57), new THREE.MeshStandardMaterial({ map: detailCardMaterial(index ? 'WATER PLANTS' : 'RETURN BOOKS', index ? '#f3d1bd' : '#dcebdd').map, roughness: 0.85 }));
    card.name = `school-duty-board-card-${index + 1}`; card.position.set(x, 1.55, -1.775); card.userData.noOutline = true; schoolDutyBoard.add(card);
    const hit = new THREE.Mesh(new THREE.PlaneGeometry(1.07, 0.60), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.001, depthWrite: false, side: THREE.DoubleSide }));
    hit.name = `school-duty-board-hit-${index + 1}`; hit.position.set(x, 1.55, -1.748); hit.userData.noOutline = true; schoolDutyBoard.add(hit);
    const target = ctx.registerInteract(hit, { id: `school-duty-board-card-${index + 1}`, label: 'Match a school helper role with its duty', location: 'classroom', range: 4.2, disabled: true, onUse: () => ctx.onSchoolDutyCardTap?.(schoolDutyCardActions[index]) });
    return { card, target };
  });
  ctx.setSchoolDutyBoard = (stage) => {
    const visible = String(stage || '').startsWith('school-duty-');
    schoolDutyBoard.visible = visible;
    const options = {
      'school-duty-guided-library': [['Return books to the shelf','match-library-helper-to-return-books','RETURN BOOKS'], ['Water the classroom plants','match-library-helper-to-water-plants','WATER PLANTS']],
      'school-duty-guided-classroom': [['Hand out worksheets','match-class-helper-to-hand-out-worksheets','HAND OUT SHEETS'], ['Move sports balls','match-class-helper-to-move-sports-balls','MOVE BALLS']],
      'school-duty-transfer-event': [['Place welcome cards','match-event-helper-to-place-welcome-cards','WELCOME CARDS'], ['Water the classroom plants','match-event-helper-to-water-plants','WATER PLANTS']],
      'school-duty-transfer-sentence': [['Role + supported duty','build-event-helper-duty-sentence','HELPER + CARDS'], ['Role + unrelated duty','build-event-helper-mismatch-sentence','HELPER + PLANTS']],
    }[stage] || [];
    schoolDutyCardActions.splice(0, schoolDutyCardActions.length, ...options.map((item) => item[1]));
    for (const [index, entry] of schoolDutyCards.entries()) {
      const option = options[index];
      entry.card.visible = visible && !!option; entry.target.disabled = !option;
      if (option) { entry.target.label = option[0]; entry.card.material.map = detailCardMaterial(option[2], index ? '#f3d1bd' : '#dcebdd').map; entry.card.material.needsUpdate = true; }
    }
  };

  // L144 first asks learners to find real room objects, then uses a new
  // fictional classroom blueprint for the independent spatial transfer.
  const classroomDescriptionTargets = new Map();
  const classroomObjectZones = [
    ['board', new THREE.PlaneGeometry(2.30, 0.82), 0, 1.63, -1.948, 'Find the classroom board'],
    ['window', new THREE.PlaneGeometry(0.80, 1.08), -1.872, 1.54, -0.94, 'Find the classroom window'],
    ['bookcase', new THREE.PlaneGeometry(0.70, 0.88), 1.72, 1.30, -0.985, 'Find the classroom bookcase'],
    ['desk', new THREE.PlaneGeometry(1.02, 0.38), 0, 0.66, -1.005, "Find the teacher's desk"],
  ];
  for (const [objectId, geometry, x, y, z, label] of classroomObjectZones) {
    const hit = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.001, depthWrite: false, side: THREE.DoubleSide }));
    hit.name = `classroom-description-object-hit-${objectId}`; hit.position.set(x, y, z); hit.userData.noOutline = true; root.add(hit);
    classroomDescriptionTargets.set(objectId, ctx.registerInteract(hit, { id: `classroom-description-object-${objectId}`, label, location: 'classroom', range: 4.2, disabled: true, onUse: () => ctx.onClassroomObjectTap?.(objectId) }));
  }
  const classroomLayoutBoard = new THREE.Group();
  classroomLayoutBoard.name = 'new-classroom-layout-blueprint'; classroomLayoutBoard.visible = false; root.add(classroomLayoutBoard);
  addBox('classroom-layout-blueprint-frame', 2.42, 1.10, 0.06, paleOakMid, 0, 1.56, -1.845, classroomLayoutBoard, 0.025);
  addBox('classroom-layout-blueprint-paper', 2.30, 0.98, 0.018, paper, 0, 1.56, -1.806, classroomLayoutBoard, 0.01);
  const layoutTitle = new THREE.Mesh(new THREE.PlaneGeometry(1.72, 0.17), new THREE.MeshStandardMaterial({ map: detailCardMaterial('PINE CLASSROOM · PLAN', '#f4e3ad').map, roughness: 0.85 }));
  layoutTitle.position.set(0, 1.94, -1.78); layoutTitle.userData.noOutline = true; classroomLayoutBoard.add(layoutTitle);
  addBox('classroom-layout-back-wall', 1.72, 0.055, 0.035, paleOakMid, 0, 1.75, -1.778, classroomLayoutBoard, 0.01);
  addBox('classroom-layout-window', 0.52, 0.045, 0.035, softBlue, -0.58, 1.75, -1.755, classroomLayoutBoard, 0.008);
  addBox('classroom-layout-board', 0.60, 0.06, 0.035, chalk, 0.54, 1.75, -1.755, classroomLayoutBoard, 0.008);
  const classroomLayoutTargets = [];
  const classroomLayoutActions = [];
  for (const [index, x] of [-0.62, 0, 0.62].entries()) {
    const marker = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.46), new THREE.MeshStandardMaterial({ map: detailCardMaterial(['ABOVE BOARD','BESIDE WINDOW','ROOM CENTRE'][index], '#e7f0eb').map, roughness: 0.85 }));
    marker.name = `classroom-layout-slot-${index + 1}`; marker.position.set(x, 1.48, -1.775); marker.userData.noOutline = true; classroomLayoutBoard.add(marker);
    const hit = new THREE.Mesh(new THREE.PlaneGeometry(0.61, 0.49), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.001, depthWrite: false, side: THREE.DoubleSide }));
    hit.name = `classroom-layout-slot-hit-${index + 1}`; hit.position.set(x, 1.48, -1.748); hit.userData.noOutline = true; classroomLayoutBoard.add(hit);
    const target = ctx.registerInteract(hit, { id: `classroom-layout-slot-${index + 1}`, label: ['Place an object above the board','Place an object beside the window','Place an object in the room centre'][index], location: 'classroom', range: 4.2, disabled: true, onUse: () => ctx.onClassroomLayoutTap?.(classroomLayoutActions[index]) });
    classroomLayoutTargets.push({ marker, target });
  }
  ctx.setClassroomDescriptionBoard = (stage) => {
    const value = String(stage || '');
    const visible = value.startsWith('school-classroom-');
    const hunting = value.startsWith('school-classroom-hunt-');
    const layoutVisible = value.startsWith('school-classroom-transfer-');
    classroomLayoutBoard.visible = visible && layoutVisible;
    for (const [objectId, target] of classroomDescriptionTargets) target.disabled = !visible || !hunting;
    let options = [];
    if (value === 'school-classroom-transfer-clock') options = [['place-clock-above-board','place-clock-in-wrong-room-place','place-clock-in-wrong-room-place']];
    if (value === 'school-classroom-transfer-shelves') options = [['place-shelves-in-wrong-room-place','place-shelves-beside-window','place-shelves-in-wrong-room-place']];
    if (value === 'school-classroom-transfer-desks') options = [['place-desks-in-wrong-room-place','place-desks-in-wrong-room-place','place-desks-in-middle']];
    const actionIds = options[0] || [];
    classroomLayoutActions.splice(0, classroomLayoutActions.length, ...actionIds);
    const placed = value === 'school-classroom-transfer-shelves' ? 1 : value === 'school-classroom-transfer-desks' ? 2 : ['school-classroom-transfer-description','school-classroom-transfer-complete'].includes(value) ? 3 : 0;
    for (const [index, entry] of classroomLayoutTargets.entries()) {
      entry.target.disabled = !visible || !layoutVisible || !actionIds[index];
      if (placed > index) entry.marker.material.map = detailCardMaterial(['CLOCK','SHELVES','DESKS'][index], '#dcebdd').map;
      else entry.marker.material.map = detailCardMaterial(['ABOVE BOARD','BESIDE WINDOW','ROOM CENTRE'][index], '#e7f0eb').map;
      entry.marker.material.needsUpdate = true;
    }
  };

  // L145 is a classroom collaboration task: four role tokens are physically
  // arranged as two pairs and as one shared group, then the learner explains
  // a preference in a new classroom task. The lesson panel mirrors each card.
  const schoolGroupWorkBoard = new THREE.Group();
  schoolGroupWorkBoard.name = 'school-group-work-board'; schoolGroupWorkBoard.visible = false; root.add(schoolGroupWorkBoard);
  addBox('school-group-work-frame', 2.42, 1.10, 0.06, paleOakMid, 0, 1.56, -1.845, schoolGroupWorkBoard, 0.025);
  addBox('school-group-work-paper', 2.30, 0.98, 0.018, paper, 0, 1.56, -1.806, schoolGroupWorkBoard, 0.01);
  const schoolGroupWorkTitle = new THREE.Mesh(new THREE.PlaneGeometry(1.82, 0.17), new THREE.MeshStandardMaterial({ map: detailCardMaterial('PAIR OR GROUP?', '#f4e3ad').map, roughness: 0.85 }));
  schoolGroupWorkTitle.position.set(0, 1.94, -1.78); schoolGroupWorkTitle.userData.noOutline = true; schoolGroupWorkBoard.add(schoolGroupWorkTitle);
  const schoolGroupWorkSub = new THREE.Mesh(new THREE.PlaneGeometry(2.05, 0.12), new THREE.MeshStandardMaterial({ map: detailCardMaterial('FOUR CLUE-TEAM ROLES', '#dcebdd').map, roughness: 0.85 }));
  schoolGroupWorkSub.position.set(0, 1.77, -1.778); schoolGroupWorkSub.userData.noOutline = true; schoolGroupWorkBoard.add(schoolGroupWorkSub);
  const schoolGroupRoleLabels = ['READER', 'CLOCK CHECKER', 'ROUTE SPOTTER', 'SIGN CHECKER'];
  const schoolGroupWorkCards = [-0.72, -0.24, 0.24, 0.72].map((x, index) => {
    const card = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.50), new THREE.MeshStandardMaterial({ map: detailCardMaterial(`ROLE ${index + 1}`, ['#dcebdd','#d9e9ee','#f4e3ad','#f3d1bd'][index]).map, roughness: 0.85 }));
    card.name = `school-group-work-slot-${index + 1}`; card.position.set(x, 1.48, -1.775); card.userData.noOutline = true; schoolGroupWorkBoard.add(card);
    const hit = new THREE.Mesh(new THREE.PlaneGeometry(0.47, 0.53), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.001, depthWrite: false, side: THREE.DoubleSide }));
    hit.name = `school-group-work-hit-${index + 1}`; hit.position.set(x, 1.48, -1.748); hit.userData.noOutline = true; schoolGroupWorkBoard.add(hit);
    const target = ctx.registerInteract(hit, { id: `school-group-work-slot-${index + 1}`, label: `Place a classroom team role in seat ${index + 1}`, location: 'classroom', range: 4.2, disabled: true, onUse: () => ctx.onSchoolGroupWorkTap?.(schoolGroupWorkActions[index]) });
    return { card, target };
  });
  const schoolGamePlayerToken = new THREE.Group();
  schoolGamePlayerToken.name = 'school-game-player-token';
  const schoolGameTokenBase = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 0.035, 16), new THREE.MeshStandardMaterial({ color: 0x153d6a, roughness: 0.42 }));
  schoolGameTokenBase.position.y = 1.17; schoolGamePlayerToken.add(schoolGameTokenBase);
  const schoolGameTokenTop = new THREE.Mesh(new THREE.SphereGeometry(0.065, 16, 12), new THREE.MeshStandardMaterial({ color: 0xffcf45, emissive: 0x482b00, roughness: 0.32 }));
  schoolGameTokenTop.position.y = 1.235; schoolGamePlayerToken.add(schoolGameTokenTop);
  schoolGamePlayerToken.position.set(-0.72, 0, -1.72); schoolGamePlayerToken.visible = false; schoolGroupWorkBoard.add(schoolGamePlayerToken);
  const schoolGroupWorkActions = [];
  ctx.setSchoolGroupWorkBoard = (stage) => {
    const value = String(stage || '');
    const permissionBoard = value.startsWith('school-permission-');
    const listeningBoard = value.startsWith('school-listening-');
    const prohibitionBoard = value.startsWith('school-prohibition-');
    const routeBoard = value.startsWith('school-route-');
    const roleBoard = value.startsWith('school-team-');
    const routineBoard = value.startsWith('school-routine-');
    const frequencyBoard = value.startsWith('school-frequency-');
    const ownershipBoard = value.startsWith('school-ownership-');
    const adverbBoard = value.startsWith('school-adverb-');
    const tagsBoard = value.startsWith('school-tags-');
    const inventoryBoard = value.startsWith('school-inventory-');
    const quietBoard = value.startsWith('school-quiet-');
    const scheduleBoard = value.startsWith('school-schedule-');
    const studyBoard = value.startsWith('school-study-');
    const noticeBoard = value.startsWith('school-notice-');
    const gameDesignBoard = value.startsWith('school-game-design-');
    const visible = value.startsWith('school-groups-') || permissionBoard || listeningBoard || prohibitionBoard || routeBoard || roleBoard || routineBoard || frequencyBoard || ownershipBoard || adverbBoard || tagsBoard || inventoryBoard || quietBoard || scheduleBoard || studyBoard || noticeBoard || gameDesignBoard;
    const studyItems = studentDesks[0]?.userData.studyResetItems;
    booksOnDesk.visible = studyBoard ? false : !responsibilityBooksComplete;
    returnedBooks.visible = studyBoard ? false : responsibilityBooksComplete;
    if (studyItems) {
      const guidedBooksPlaced = ['school-study-guided-books','school-study-guided-pencils','school-study-guided-complete'].includes(value);
      const guidedPencilsPlaced = ['school-study-guided-pencils','school-study-guided-complete'].includes(value);
      const visitorMapPlaced = ['school-study-transfer-map','school-study-transfer-supplies','school-study-transfer-complete'].includes(value);
      const visitorSuppliesCleared = ['school-study-transfer-supplies','school-study-transfer-complete'].includes(value);
      studyItems.bookCover.position.set(guidedBooksPlaced || visitorSuppliesCleared ? -0.30 : 0.19, guidedBooksPlaced ? 0.887 : 0.865, -0.01);
      studyItems.bookPages.position.set(guidedBooksPlaced || visitorSuppliesCleared ? -0.30 : 0.19, guidedBooksPlaced ? 0.913 : 0.891, -0.01);
      studyItems.pencil.position.set(guidedPencilsPlaced || visitorSuppliesCleared ? 0.30 : 0.02, guidedPencilsPlaced ? 0.99 : 0.86, guidedPencilsPlaced ? 0.20 : 0.22);
      studyItems.pencil.rotation.z = guidedPencilsPlaced ? Math.PI / 2 : 0;
      studyItems.cup.visible = guidedPencilsPlaced || visitorSuppliesCleared;
      studyItems.questionCard.position.set(visitorMapPlaced ? 0 : -0.17, 0.856, visitorMapPlaced ? 0.02 : 0.01);
      studyItems.questionCard.rotation.y = visitorMapPlaced ? 0 : 0;
      // Clear all desk clutter in the visitor transfer. The static second desk
      // also gets cleared so the final 3D state agrees with the task feedback.
      for (const desk of studentDesks) {
        const items = desk.userData.studyResetItems;
        if (!items) continue;
        if (desk !== studentDesks[0]) items.questionCard.visible = !visitorSuppliesCleared;
        for (const item of [items.bookCover, items.bookPages, items.pencil, items.cup]) {
          if (item) item.visible = !visitorSuppliesCleared;
        }
      }
    }
    schoolGroupWorkBoard.visible = visible;
    if (!visible) return;
    const actionSets = {
      'school-groups-guided-ready': [['PAIR A · SEAT 1','place-reader-in-pair-seat']],
      'school-groups-guided-pairs-1': [['PAIR A · 1','place-reader-in-pair-seat'],['PAIR A · 2','place-clock-checker-in-pair-seat'],['PAIR B · 1','place-route-spotter-in-pair-seat'],['PAIR B · 2','place-sign-checker-in-pair-seat']],
      'school-groups-guided-pairs-2': [['PAIR A · 1','place-reader-in-pair-seat'],['PAIR A · 2','place-clock-checker-in-pair-seat'],['PAIR B · 1','place-route-spotter-in-pair-seat'],['PAIR B · 2','place-sign-checker-in-pair-seat']],
      'school-groups-guided-pairs-3': [['PAIR A · 1','place-reader-in-pair-seat'],['PAIR A · 2','place-clock-checker-in-pair-seat'],['PAIR B · 1','place-route-spotter-in-pair-seat'],['PAIR B · 2','place-sign-checker-in-pair-seat']],
      'school-groups-guided-pairs-4': [['PAIR A · 1','place-reader-in-pair-seat'],['PAIR A · 2','place-clock-checker-in-pair-seat'],['PAIR B · 1','place-route-spotter-in-pair-seat'],['PAIR B · 2','place-sign-checker-in-pair-seat']],
      'school-groups-guided-group-ready': [['GROUP SEAT 1','place-reader-at-shared-table']],
      'school-groups-guided-group-1': [['SHARED · 1','place-reader-at-shared-table'],['SHARED · 2','place-clock-checker-at-shared-table'],['SHARED · 3','place-route-spotter-at-shared-table'],['SHARED · 4','place-sign-checker-at-shared-table']],
      'school-groups-guided-group-2': [['SHARED · 1','place-reader-at-shared-table'],['SHARED · 2','place-clock-checker-at-shared-table'],['SHARED · 3','place-route-spotter-at-shared-table'],['SHARED · 4','place-sign-checker-at-shared-table']],
      'school-groups-guided-group-3': [['SHARED · 1','place-reader-at-shared-table'],['SHARED · 2','place-clock-checker-at-shared-table'],['SHARED · 3','place-route-spotter-at-shared-table'],['SHARED · 4','place-sign-checker-at-shared-table']],
      'school-groups-guided-group-4': [['SHARED · 1','place-reader-at-shared-table'],['SHARED · 2','place-clock-checker-at-shared-table'],['SHARED · 3','place-route-spotter-at-shared-table'],['SHARED · 4','place-sign-checker-at-shared-table']],
      'school-groups-guided-preference': [['PAIRS · split clues','prefer-pairs-because-clues-can-be-split'],['PAIRS · check together','prefer-pairs-because-everyone-checks-together'],['GROUP · split clues','prefer-group-because-clues-can-be-split'],['GROUP · check together','prefer-group-because-everyone-checks-together']],
      'school-groups-transfer-choice': [['PAIRS · welcome display','choose-pairs-for-welcome-display'],['GROUP · welcome display','choose-group-for-welcome-display']],
      'school-groups-transfer-pairs-1': [['PAIR A · 1','place-reader-in-transfer-pair-seat'],['PAIR A · 2','place-clock-checker-in-transfer-pair-seat'],['PAIR B · 1','place-route-spotter-in-transfer-pair-seat'],['PAIR B · 2','place-sign-checker-in-transfer-pair-seat']],
      'school-groups-transfer-pairs-2': [['PAIR A · 1','place-reader-in-transfer-pair-seat'],['PAIR A · 2','place-clock-checker-in-transfer-pair-seat'],['PAIR B · 1','place-route-spotter-in-transfer-pair-seat'],['PAIR B · 2','place-sign-checker-in-transfer-pair-seat']],
      'school-groups-transfer-pairs-3': [['PAIR A · 1','place-reader-in-transfer-pair-seat'],['PAIR A · 2','place-clock-checker-in-transfer-pair-seat'],['PAIR B · 1','place-route-spotter-in-transfer-pair-seat'],['PAIR B · 2','place-sign-checker-in-transfer-pair-seat']],
      'school-groups-transfer-pairs-4': [['PAIR A · 1','place-reader-in-transfer-pair-seat'],['PAIR A · 2','place-clock-checker-in-transfer-pair-seat'],['PAIR B · 1','place-route-spotter-in-transfer-pair-seat'],['PAIR B · 2','place-sign-checker-in-transfer-pair-seat']],
      'school-groups-transfer-group-1': [['SHARED · 1','place-reader-in-transfer-shared-group'],['SHARED · 2','place-clock-checker-in-transfer-shared-group'],['SHARED · 3','place-route-spotter-in-transfer-shared-group'],['SHARED · 4','place-sign-checker-in-transfer-shared-group']],
      'school-groups-transfer-group-2': [['SHARED · 1','place-reader-in-transfer-shared-group'],['SHARED · 2','place-clock-checker-in-transfer-shared-group'],['SHARED · 3','place-route-spotter-in-transfer-shared-group'],['SHARED · 4','place-sign-checker-in-transfer-shared-group']],
      'school-groups-transfer-group-3': [['SHARED · 1','place-reader-in-transfer-shared-group'],['SHARED · 2','place-clock-checker-in-transfer-shared-group'],['SHARED · 3','place-route-spotter-in-transfer-shared-group'],['SHARED · 4','place-sign-checker-in-transfer-shared-group']],
      'school-groups-transfer-group-4': [['SHARED · 1','place-reader-in-transfer-shared-group'],['SHARED · 2','place-clock-checker-in-transfer-shared-group'],['SHARED · 3','place-route-spotter-in-transfer-shared-group'],['SHARED · 4','place-sign-checker-in-transfer-shared-group']],
      'school-groups-transfer-pair-reason': [['SPLIT CLUES','explain-pair-choice-by-splitting-clues'],['ALL CHECK TOGETHER','explain-pair-choice-by-whole-group-check']],
      'school-groups-transfer-group-reason': [['SPLIT CLUES','explain-group-choice-by-splitting-clues'],['ALL CHECK TOGETHER','explain-group-choice-by-whole-group-check']],
      'school-permission-ready': [['SUPPLY COUNTER','inspect-classroom-supply-counter']],
      'school-permission-guided-build-1': [['MAY I','choose-may-i-for-ruler-request'],['CAN I','choose-can-i-for-ruler-request'],['I WANT','choose-i-want-for-ruler-request']],
      'school-permission-guided-build-2': [['BORROW','choose-borrow-for-ruler-request'],['OPEN','choose-open-for-ruler-request'],['TAKE','choose-take-for-ruler-request']],
      'school-permission-guided-build-3': [['YOUR RULER','choose-your-ruler-for-request'],['THE WINDOW','choose-the-window-for-ruler-request'],['A BOOK','choose-a-book-for-ruler-request']],
      'school-permission-guided-build-4': [['PLEASE?','choose-please-for-ruler-request'],['NOW.','choose-now-for-ruler-request'],['NO.','choose-no-for-ruler-request']],
      'school-permission-guided-response': [['YES · HERE YOU ARE','match-ruler-request-to-teacher-response'],['I AM A RULER','match-ruler-request-to-unrelated-response']],
      'school-permission-guided-complete': [['MAY I / CAN I',null],['BORROW',null],['YOUR RULER',null],['PLEASE?',null]],
      'school-permission-transfer-ready': [['WINDOW CLUE','inspect-window-request-clue']],
      'school-permission-transfer-build-1': [['MAY I','choose-may-i-for-window-request'],['CAN I','choose-can-i-for-window-request'],['I WANT','choose-i-want-for-window-request']],
      'school-permission-transfer-build-2': [['OPEN','choose-open-for-window-request'],['BORROW','choose-borrow-for-window-request'],['TAKE','choose-take-for-window-request']],
      'school-permission-transfer-build-3': [['THE WINDOW','choose-the-window-for-window-request'],['YOUR RULER','choose-your-ruler-for-window-request'],['A BOOK','choose-a-book-for-window-request']],
      'school-permission-transfer-build-4': [['PLEASE?','choose-please-for-window-request'],['NOW.','choose-now-for-window-request'],['NO.','choose-no-for-window-request']],
      'school-permission-transfer-response': [['YES · YOU MAY','match-window-request-to-teacher-response'],['I AM A WINDOW','match-window-request-to-unrelated-response']],
      'school-permission-transfer-complete': [['MAY I / CAN I',null],['OPEN',null],['THE WINDOW',null],['PLEASE?',null]],
      'school-listening-ready': [['STORYBOARD','inspect-teacher-speaking-storyboard']],
      'school-listening-guided-1': [['LISTEN','choose-listen-while-teacher-speaks'],['INTERRUPT','choose-interrupt-while-teacher-speaks']],
      'school-listening-guided-2': [['WAIT · RAISE HAND','choose-wait-and-raise-hand'],['SHOUT OUT','choose-shout-out-before-called']],
      'school-listening-guided-3': [['SPEAK WHEN CALLED','choose-speak-after-teacher-calls'],['WALK AWAY','choose-walk-away-while-teacher-speaks']],
      'school-listening-guided-complete': [['LISTEN',null],['WAIT · RAISE HAND',null],['SPEAK WHEN CALLED',null]],
      'school-listening-transfer-ready': [['SCIENCE TASK','inspect-science-directions-storyboard']],
      'school-listening-transfer-1': [['LISTEN TO ALL DIRECTIONS','choose-listen-to-directions-first'],['START BEFORE THEY FINISH','choose-start-before-directions-finish']],
      'school-listening-transfer-2': [['RAISE HAND IF CONFUSED','choose-raise-hand-if-confused'],['CALL ACROSS THE ROOM','choose-call-across-the-room']],
      'school-listening-transfer-3': [['FOLLOW WHEN ASKED','choose-follow-directions-when-teacher-says-go'],['START AT RANDOM','choose-start-at-random']],
      'school-listening-transfer-complete': [['LISTEN TO DIRECTIONS',null],['RAISE HAND IF CONFUSED',null],['FOLLOW WHEN ASKED',null]],
      'school-prohibition-ready': [['RULE STORY','inspect-lesson-rule-storyboard']],
      'school-prohibition-guided-1': [['SHOUT DURING EXPLANATION','choose-shout-during-explanation'],['LISTEN TO EXPLANATION','choose-listen-as-prohibited-action']],
      'school-prohibition-guided-2': [['MUSTN’T','choose-mustnt-for-class-rule'],['MUST','choose-must-for-class-rule']],
      'school-prohibition-guided-3': [['DURING EXPLANATION','choose-during-explanation-for-rule'],['AFTER CLASS','choose-after-class-for-rule']],
      'school-prohibition-guided-complete': [['STUDENTS',null],['MUSTN’T SHOUT',null],['DURING THE EXPLANATION',null]],
      'school-prohibition-transfer-ready': [['ART DEMO','inspect-art-demo-rule-scene']],
      'school-prohibition-transfer-1': [['WALK AROUND','choose-walk-around-during-demo'],['WAIT FOR DEMO','choose-wait-as-prohibited-action']],
      'school-prohibition-transfer-2': [['MUSTN’T','choose-mustnt-for-art-demo-rule'],['MUST','choose-must-for-art-demo-rule']],
      'school-prohibition-transfer-3': [['DURING THE DEMO','choose-during-demo-for-rule'],['AFTER CLASS','choose-after-class-for-art-rule']],
      'school-prohibition-transfer-complete': [['STUDENTS',null],['MUSTN’T WALK AROUND',null],['DURING THE DEMO',null]],
      'school-route-ready': [['ARRIVAL MAP','inspect-school-arrival-route-map'],['QUIET ENTRY',null],['SCHOOL SIGN',null],['ROUTE PLAN',null]],
      'school-route-guided-start': [['MAIN GATE','choose-main-gate-start'],['GYM DOOR','choose-gym-door-start'],['QUIET ARRIVAL',null],['FIRST STOP',null]],
      'school-route-guided-path': [['TRY HALL ROUTE','route-through-assembly-hall'],['COURTYARD','route-through-courtyard'],['FIRST GUESS',null],['CHECK THE SIGN',null]],
      'school-route-guided-revise': [['OPEN COURTYARD','revise-route-after-closure-clue'],['CLOSED HALL','keep-route-through-closed-hall'],['NEW SIGN',null],['REVISE PLAN',null]],
      'school-route-guided-complete': [['MAIN GATE',null],['REVISED · COURTYARD',null],['HALL CLOSED',null],['PLAN UPDATED',null]],
      'school-route-transfer-ready': [['NEW VISITOR MAP','inspect-new-visitor-route-map'],['WEST GATE',null],['ROADWORK SIGN',null],['PLAN A ROUTE',null]],
      'school-route-transfer-start': [['WEST GATE','transfer-start-at-west-gate'],['LIBRARY','transfer-start-at-library'],['WELCOME SIGN',null],['NEW STUDENT',null]],
      'school-route-transfer-path': [['OPEN GARDEN PATH','transfer-route-via-garden'],['CLOSED LIBRARY HALL','transfer-route-through-closed-hall'],['ROADWORK',null],['DETOUR',null]],
      'school-route-transfer-complete': [['WEST GATE',null],['OPEN GARDEN PATH',null],['WELCOME',null],['DETOUR AROUND WORK',null]],
      'school-team-ready': [['TEAM STATIONS','inspect-duty-stations'],['GATE · NEW STUDENT',null],['DESKS · WORKSHEETS',null],['HALL · CHECK LIST',null]],
      'school-team-guided-gate': [['VISITOR GUIDE · GATE','assign-visitor-guide-to-gate'],['CLASS HELPER · GATE','assign-class-helper-to-gate'],['LEADER · GATE','assign-leader-to-gate'],['CLUE · ROUTE HELP',null]],
      'school-team-guided-desk': [['CLASS HELPER · DESK','assign-class-helper-to-desk'],['VISITOR GUIDE · DESK','assign-visitor-guide-to-desk'],['LEADER · DESK','assign-leader-to-desk'],['PLAN · ONE ROLE EACH',null]],
      'school-team-guided-hall': [['LEADER · HALL','assign-leader-to-hall'],['CLASS HELPER · HALL','assign-class-helper-to-hall'],['VISITOR GUIDE · HALL','assign-visitor-guide-to-hall'],['CLUE · EVENT LIST',null]],
      'school-team-guided-complete': [['GATE · GUIDE',null],['DESKS · HELPER',null],['HALL · LEADER',null],['THREE STATIONS READY',null]],
      'school-team-transfer-ready': [['NEW EVENT','inspect-new-event-stations'],['LIBRARY · BOOK CART',null],['WELCOME DESK · VISITORS',null],['SCHEDULE BOARD',null]],
      'school-team-transfer-library': [['CLASS HELPER · LIBRARY','transfer-assign-helper-to-library'],['VISITOR GUIDE · LIBRARY','transfer-assign-guide-to-library'],['LEADER · LIBRARY','transfer-assign-leader-to-library'],['CLUE · BOOK CART',null]],
      'school-team-transfer-welcome': [['VISITOR GUIDE · WELCOME','transfer-assign-guide-to-welcome'],['CLASS HELPER · WELCOME','transfer-assign-helper-to-welcome'],['LEADER · WELCOME','transfer-assign-leader-to-welcome'],['PLAN · ONE ROLE EACH',null]],
      'school-team-transfer-schedule': [['LEADER · SCHEDULE','transfer-assign-leader-to-schedule'],['CLASS HELPER · SCHEDULE','transfer-assign-helper-to-schedule'],['VISITOR GUIDE · SCHEDULE','transfer-assign-guide-to-schedule'],['CLUE · ACTIVITY ORDER',null]],
      'school-team-transfer-complete': [['LIBRARY · HELPER',null],['WELCOME · GUIDE',null],['SCHEDULE · LEADER',null],['TEAM READY',null]],
      'school-routine-ready': [['DIARY + LIVE SCENE','inspect-routine-and-now-board'],['EVERY WEEKDAY',null],['RIGHT NOW',null],['SORT BY TIME CLUE',null]],
      'school-routine-guided-habit': [['HABIT · READS','place-daily-study-in-habit-track'],['NOW · IS READING','place-daily-study-in-now-track'],['EVERY WEEKDAY',null],['REPEATED ACTION',null]],
      'school-routine-guided-now': [['NOW · IS READING','place-live-reading-in-now-track'],['HABIT · READS','place-live-reading-in-habit-track'],['RIGHT NOW',null],['LIVE ACTION',null]],
      'school-routine-guided-complete': [['EVERY WEEKDAY · READS',null],['RIGHT NOW · IS READING',null],['CUE MATCHED',null],['NEW CONTEXT NEXT',null]],
      'school-routine-transfer-ready': [['NEW CONTEXT CARDS','inspect-library-and-demo-cards'],['LIBRARY LOG',null],['ART DEMO',null],['NO EXAMPLE ANSWERS',null]],
      'school-routine-transfer-habit': [['HABIT · RETURNS BOOKS','place-library-log-in-habit-track'],['NOW · IS RETURNING','place-library-log-in-now-track'],['EVERY FRIDAY',null],['REPEATED ACTION',null]],
      'school-routine-transfer-now': [['NOW · ARE SETTING UP','place-art-demo-in-now-track'],['HABIT · SET UP','place-art-demo-in-habit-track'],['RIGHT NOW',null],['LIVE ACTION',null]],
      'school-routine-transfer-complete': [['EVERY FRIDAY · RETURNS',null],['RIGHT NOW · ARE SETTING UP',null],['NEW CONTEXT',null],['TRANSFER COMPLETE',null]],
      'school-frequency-ready': [['WEEKLY PLAN','inspect-weekly-study-board'],['MON · SCIENCE',null],['WED · SCIENCE',null],['FRI · SCIENCE',null]],
      'school-frequency-guided-ready': [['MONDAY','count-guided-monday-study'],['WEDNESDAY',null],['FRIDAY',null],['COUNT EACH MARK',null]],
      'school-frequency-guided-mon': [['MON · ✓',null],['WEDNESDAY','count-guided-wednesday-study'],['FRIDAY',null],['EMPTY DAY','count-unmarked-guided-day']],
      'school-frequency-guided-wed': [['MON · ✓',null],['WED · ✓',null],['FRIDAY','count-guided-friday-study'],['EMPTY DAY','count-unmarked-guided-day']],
      'school-frequency-guided-fri': [['THREE TIMES A WEEK','place-three-times-a-week-marker'],['ONCE A WEEK','place-once-a-week-marker'],['MON · WED · FRI',null],['THREE MARKED DAYS',null]],
      'school-frequency-guided-marker': [['HOW OFTEN?','build-guided-how-often-question'],['WHERE?','build-guided-where-question'],['THREE TIMES A WEEK',null],['3 DAYS · 1 WEEK',null]],
      'school-frequency-guided-complete': [['HOW OFTEN? · 3×',null],['MON · WED · FRI',null],['THREE TIMES A WEEK',null],['NEW CLUB NEXT',null]],
      'school-frequency-transfer-ready': [['ART CLUB PLAN','inspect-club-week-board'],['TUESDAY',null],['THURSDAY',null],['COUNT NEW MARKS',null]],
      'school-frequency-transfer-tue': [['TUESDAY','count-transfer-tuesday-club'],['THURSDAY',null],['ART CLUB',null],['COUNT BOTH DAYS',null]],
      'school-frequency-transfer-thu': [['TUE · ✓',null],['THURSDAY','count-transfer-thursday-club'],['ART CLUB',null],['EMPTY DAY','count-unmarked-transfer-day']],
      'school-frequency-transfer-marker': [['TWICE A WEEK','place-twice-a-week-marker'],['EVERY DAY','place-every-day-marker'],['TUE + THU',null],['2 DAYS · 1 WEEK',null]],
      'school-frequency-transfer-question': [['HOW OFTEN?','build-transfer-how-often-question'],['WHERE?','build-transfer-where-question'],['TWICE A WEEK',null],['TUE + THU',null]],
      'school-frequency-transfer-complete': [['HOW OFTEN? · 2×',null],['TUE · THU',null],['TWICE A WEEK',null],['TRANSFER COMPLETE',null]],
      'school-ownership-ready': [['LOST PROPERTY','inspect-ownership-workbench'],['MAYA · STAR BADGE',null],['NOTEBOOK · STAR MARK',null],['MATCH THE CLUE',null]],
      'school-ownership-guided-item': [['STAR NOTEBOOK','pick-guided-notebook'],['OWNER: MINA',null],['OWNER: EGE',null],['MATCH THE MARK',null]],
      'school-ownership-guided-owner': [['MAYA · STAR','deliver-notebook-to-maya'],['LEO · 12', 'deliver-notebook-to-leo'],['NOTEBOOK · STAR',null],['MATCH TAG TO ITEM',null]],
      'school-ownership-guided-possessive': [['HER NOTEBOOK','match-her-notebook'],['HIS NOTEBOOK','match-his-notebook'],['OWNER: MINA',null],['CHOOSE POSSESSIVE',null]],
      'school-ownership-guided-complete': [['MAYA · STAR',null],['HER NOTEBOOK',null],['OWNER MATCHED',null],['NEW ITEMS NEXT',null]],
      'school-ownership-transfer-ready': [['NEW ITEM SET','inspect-new-lost-property'],['ART CASE · SUN',null],['LUNCH CARD · 12',null],['FIND TWO OWNERS',null]],
      'school-ownership-transfer-case-owner': [['NORA · SUN','deliver-art-case-to-nora'],['LEO · 12','deliver-art-case-to-leo'],['ART CASE · SUN',null],['MATCH THE BADGE',null]],
      'school-ownership-transfer-case-possessive': [['HER ART CASE','match-her-art-case'],['HIS ART CASE','match-his-art-case'],['OWNER: SARE',null],['CHOOSE POSSESSIVE',null]],
      'school-ownership-transfer-card-owner': [['LEO · 12','deliver-lunch-card-to-leo'],['NORA · SUN','deliver-lunch-card-to-nora'],['LUNCH CARD · 12',null],['MATCH THE BADGE',null]],
      'school-ownership-transfer-card-possessive': [['HIS LUNCH CARD','match-his-lunch-card'],['HER LUNCH CARD','match-her-lunch-card'],['OWNER: OMAR',null],['CHOOSE POSSESSIVE',null]],
      'school-ownership-transfer-complete': [['NORA · HER ART CASE',null],['LEO · HIS LUNCH CARD',null],['BOTH OWNERS FOUND',null],['TRANSFER COMPLETE',null]],
      'school-adverb-ready': [['SENTENCE RAIL','inspect-firstly-model-rail'],['FIRST · OPENING CLUE',null],['I PACK MY BAG',null],['MOVE THE TILE',null]],
      'school-adverb-guided-order': [['FIRST · I PACK MY BAG','place-first-at-sentence-start'],['I PACK MY BAG · FIRST','place-first-after-object'],['THEN · I CHECK MY BOOKS',null],['ROUTINE ORDER',null]],
      'school-adverb-guided-verb': [['I PACK MY BAG','choose-pack-routine-verb'],['I PACKING MY BAG','choose-packing-routine-verb'],['FIRST · I',null],['SIMPLE ROUTINE',null]],
      'school-adverb-guided-complete': [['FIRST',null],['I PACK MY BAG',null],['THEN · CHECK MY BOOKS',null],['NEW ADVERB NEXT',null]],
      'school-adverb-transfer-ready': [['NEW ROUTINE','inspect-timetable-routine-rail'],['I CHECK THE TIMETABLE',null],['NORMALLY · TILE',null],['NEW SENTENCE',null]],
      'school-adverb-transfer-order': [['I NORMALLY CHECK','place-normally-after-subject'],['I CHECK · NORMALLY','place-normally-after-object'],['THE TIMETABLE',null],['REGULAR ROUTINE',null]],
      'school-adverb-transfer-verb': [['I NORMALLY CHECK','choose-check-routine-verb'],['I NORMALLY CHECKING','choose-checking-routine-verb'],['THE TIMETABLE',null],['SIMPLE PRESENT',null]],
      'school-adverb-transfer-complete': [['I',null],['NORMALLY',null],['CHECK THE TIMETABLE',null],['RAIL COMPLETE',null]],
      'school-tags-ready': [['TIMELINE','inspect-habit-now-timeline'],['EVERY DAY · HABIT',null],['RIGHT NOW · LIVE',null],['STATEMENT + TAG',null]],
      'school-tags-guided-habit': [['MAYA READS DAILY · HABIT','sort-habit-statement'],['MAYA READS DAILY · NOW','sort-now-statement'],['CLUE · EVERY DAY',null],['HABIT OR LIVE?',null]],
      'school-tags-guided-habit-tag': [['... DOESN’T SHE?','attach-habit-tag'],['... ISN’T SHE?','attach-now-tag'],['PRESENT SIMPLE',null],['HABIT TAG',null]],
      'school-tags-guided-now': [['MAYA IS READING · NOW','sort-now-statement'],['MAYA IS READING · HABIT','sort-habit-statement'],['CLUE · RIGHT NOW',null],['HABIT OR LIVE?',null]],
      'school-tags-guided-now-tag': [['... ISN’T SHE?','attach-now-tag'],['... DOESN’T SHE?','attach-habit-tag'],['PRESENT CONTINUOUS',null],['NOW TAG',null]],
      'school-tags-guided-complete': [['MAYA READS DAILY','attach-habit-tag'],['MAYA IS READING NOW','attach-now-tag'],['TWO TIME CLUES',null],['NEW SCENE NEXT',null]],
      'school-tags-transfer-ready': [['NEW SCENE','inspect-new-confirmation-scene'],['CLUB · EVERY TUESDAY',null],['CLASS · RIGHT NOW',null],['TRANSFER THE RULE',null]],
      'school-tags-transfer-habit': [['LEO PRACTISES · HABIT','sort-club-habit-statement'],['LEO PRACTISES · NOW','sort-class-now-statement'],['CLUE · EVERY TUESDAY',null],['HABIT OR LIVE?',null]],
      'school-tags-transfer-habit-tag': [['... DOESN’T HE?','attach-club-habit-tag'],['... ISN’T HE?','attach-class-now-tag'],['PRESENT SIMPLE',null],['HABIT TAG',null]],
      'school-tags-transfer-now': [['LEO IS DRAWING · NOW','sort-class-now-statement'],['LEO IS DRAWING · HABIT','sort-club-habit-statement'],['CLUE · RIGHT NOW',null],['HABIT OR LIVE?',null]],
      'school-tags-transfer-now-tag': [['... ISN’T HE?','attach-class-now-tag'],['... DOESN’T HE?','attach-club-habit-tag'],['PRESENT CONTINUOUS',null],['NOW TAG',null]],
      'school-tags-transfer-complete': [['CLUB · DOESN’T HE?',null],['CLASS · ISN’T HE?',null],['NEW CONTEXT',null],['TRANSFER COMPLETE',null]],
      'school-inventory-ready': [['READ THE BUNDLES','inspect-grouped-resource-shelf'],['100s · 2 GROUPS',null],['10s · 3 GROUPS',null],['1s · 6 BOOKS',null]],
      'school-inventory-guided-hundreds': [['100 · 2 GROUPS','count-two-hundred-book-groups'],['100 · 3 GROUPS','count-three-hundred-book-groups'],['TENS · NEXT',null],['BUILD THE LABEL',null]],
      'school-inventory-guided-tens': [['10 · 3 GROUPS','count-three-ten-book-groups'],['10 · 2 GROUPS','count-two-ten-book-groups'],['ONES · NEXT',null],['BUILD THE LABEL',null]],
      'school-inventory-guided-ones': [['1 · 6 BOOKS','count-six-single-books'],['1 · 4 BOOKS','count-four-single-books'],['CHECK EACH BOOK',null],['BUILD THE LABEL',null]],
      'school-inventory-guided-label': [['SHELF LABEL · 236','label-shelf-two-hundred-thirty-six'],['SHELF LABEL · 263','label-shelf-two-hundred-sixty-three'],['HUNDREDS · TENS · ONES',null],['READ LEFT TO RIGHT',null]],
      'school-inventory-guided-complete': [['2 HUNDREDS · 3 TENS',null],['6 SINGLE BOOKS',null],['LABEL · 236',null],['NEW SHELF NEXT',null]],
      'school-inventory-transfer-ready': [['NEW RESTOCK','inspect-restock-book-groups'],['100s · 3 GROUPS',null],['10s · 1 GROUP',null],['1s · 4 BOOKS',null]],
      'school-inventory-transfer-hundreds': [['100 · 3 GROUPS','count-three-hundred-restock-groups'],['100 · 2 GROUPS','count-two-hundred-restock-groups'],['TENS · NEXT',null],['NEW SHELF',null]],
      'school-inventory-transfer-tens': [['10 · 1 GROUP','count-one-ten-restock-group'],['10 · 2 GROUPS','count-two-ten-restock-groups'],['ONES · NEXT',null],['NEW SHELF',null]],
      'school-inventory-transfer-ones': [['1 · 4 BOOKS','count-four-single-restock-books'],['1 · 5 BOOKS','count-five-single-restock-books'],['CHECK EACH BOOK',null],['NEW SHELF',null]],
      'school-inventory-transfer-label': [['RESTOCK LABEL · 314','label-restock-three-hundred-fourteen'],['RESTOCK LABEL · 341','label-restock-three-hundred-forty-one'],['HUNDREDS · TENS · ONES',null],['READ LEFT TO RIGHT',null]],
      'school-inventory-transfer-complete': [['3 HUNDREDS · 1 TEN',null],['4 SINGLE BOOKS',null],['LABEL · 314',null],['RESTOCK COMPLETE',null]],
      'school-quiet-ready': [['READ THE CARD','inspect-teacher-instruction-card'],['TEACHER SPEAKS',null],['FIND THE ACTION',null],['UPDATE THE SCENE',null]],
      'school-quiet-guided-read': [['LISTEN CAREFULLY','find-quiet-listening-action'],['TALK DURING CLASS','find-talk-during-instruction-action'],['SCAN THE VERB',null],['TEACHER SPEAKS',null]],
      'school-quiet-guided-place': [['LISTEN · DEMO','place-listen-icon-at-learning-scene'],['TALK · DEMO','place-talk-icon-at-learning-scene'],['FOLLOW STEPS',null],['CLASS SCENE',null]],
      'school-quiet-guided-complete': [['LISTEN',null],['FOLLOW STEPS',null],['DEMO READY',null],['NEW SCENE NEXT',null]],
      'school-quiet-transfer-ready': [['NEW CLASS CARD','inspect-new-class-instruction'],['RAISE A HAND',null],['WAIT FOR A TURN',null],['PLACE THE ACTION',null]],
      'school-quiet-transfer-read': [['WAIT FOR A TURN','find-wait-for-turn-action'],['CALL OUT','find-call-out-action'],['SCAN THE ACTION',null],['NEW CLASS SCENE',null]],
      'school-quiet-transfer-place': [['WAIT · LISTENING STUDENT','place-wait-icon-at-new-scene'],['CALL OUT · STUDENT','place-call-out-icon-at-new-scene'],['SHOW THE ACTION',null],['NEW CLASS SCENE',null]],
      'school-quiet-transfer-complete': [['RAISE A HAND',null],['WAIT FOR A TURN',null],['NEW SCENE APPLIED',null],['CLASS READY',null]],
      'school-schedule-ready': [['READ BOTH NOTICES','inspect-two-school-event-notices'],['DAY TIMELINE',null],['TWO EVENTS',null],['REPAIR THE OVERLAP',null]],
      'school-schedule-guided-read': [['FLAG SETUP · 30 MIN','select-flag-setup-event-token'],['ASSEMBLY REHEARSAL','select-rehearsal-too-early-token'],['ASSEMBLY · 09:00',null],['READ BEFORE / AFTER',null]],
      'school-schedule-guided-setup': [['08:00–08:30','place-flag-setup-at-eight'],['08:30–09:00','place-flag-setup-at-eight-thirty'],['SETUP FIRST',null],['ASSEMBLY · 09:00',null]],
      'school-schedule-guided-rehearsal': [['08:30–09:00','place-rehearsal-at-eight-thirty'],['08:00–08:30 · OVERLAP','place-rehearsal-over-setup'],['SETUP · FIRST',null],['ASSEMBLY · 09:00',null]],
      'school-schedule-guided-complete': [['FLAGS · 08:00–08:30',null],['REHEARSAL · 08:30–09:00',null],['ASSEMBLY · 09:00',null],['OVERLAP CLEARED',null]],
      'school-schedule-transfer-ready': [['NEW VISITOR DAY','inspect-visitor-arrival-notices'],['WELCOME DESK',null],['VISITORS · 10:30',null],['NEW VENUE',null]],
      'school-schedule-transfer-read': [['10:00–10:30','place-welcome-cards-before-arrival'],['10:30–11:00 · TOO LATE','place-welcome-cards-during-arrival'],['WELCOME CARDS FIRST',null],['VISITORS · 10:30',null]],
      'school-schedule-transfer-justify': [['ARRIVAL STARTS · 10:30','cite-visitor-arrival-time-clue'],['WELCOME CARDS AFTER ARRIVAL','cite-unrelated-visitor-clue'],['READ THE TIME RANGE',null],['EXPLAIN THE ORDER',null]],
      'school-schedule-transfer-complete': [['WELCOME DESK · 10:00–10:30',null],['VISITORS · 10:30',null],['NEW TIME APPLIED',null],['SCHEDULE READY',null]],
      'school-study-ready': [['PEER STUDY DESK','inspect-peer-study-desk'],['BOOKS ON WORK AREA',null],['PENCILS OUTSIDE CUP',null],['MAKE ROOM TO STUDY',null]],
      'school-study-guided-read': [['BOOKS · ORGANISER ZONE','move-books-to-back-left-organizer-zone'],['LEAVE BOOKS HERE','leave-books-on-work-zone'],['PEER NEEDS A CLEAR DESK',null],['READ THE TASK',null]],
      'school-study-guided-books': [['PENCILS · CUP','place-pencils-in-cup-zone'],['PENCILS · CHAIR','place-pencils-on-chair-zone'],['BOOKS → ORGANISER · PLACED',null],['NEXT · PENCIL CUP',null]],
      'school-study-guided-pencils': [['BOOKS AWAY · PENCILS READY','write-peer-reminder-in-clear-order'],['PENCILS FIRST · BOOKS LAST','write-reminder-in-wrong-order'],['FOR YOUR PEER',null],['WRITE THE NEXT STEPS',null]],
      'school-study-guided-complete': [['BOOKS · SHELF',null],['PENCILS · CUP',null],['PEER REMINDER · ORDERED',null],['DESK READY',null]],
      'school-study-transfer-ready': [['VISITOR MAP TASK','inspect-visitor-map-workspace'],['MAP MUST STAY VISIBLE',null],['CLEAR THE WORK ZONE',null],['NEW AUDIENCE',null]],
      'school-study-transfer-read': [['MAP · OPEN WORK ZONE','keep-map-on-open-work-zone'],['MAP · UNDER BOOKS','put-map-under-books'],['VISITOR NEEDS THE MAP',null],['INSPECT THE LAYOUT',null]],
      'school-study-transfer-map': [['MOVE BOOKS + PENCILS','clear-supplies-for-visitor'],['LEAVE SUPPLIES ON MAP','leave-supplies-on-map'],['KEEP MAP ACCESSIBLE',null],['RESET FOR VISITOR',null]],
      'school-study-transfer-supplies': [['MAP FIRST · SUPPLIES AWAY','write-visitor-reminder-in-order'],['SUPPLIES FIRST · MAP HIDDEN','write-visitor-reminder-out-of-order'],['FOR A VISITOR',null],['WRITE A NEW NOTE',null]],
      'school-study-transfer-complete': [['VISITOR MAP · VISIBLE',null],['SUPPLIES · CLEARED',null],['NEW REMINDER · ORDERED',null],['WORKSPACE READY',null]],
      'school-notice-ready': [['INCOMPLETE EVENT','inspect-incomplete-school-event-notice'],['PLACE · MISSING',null],['EVENT · OPEN DAY',null],['FIND THE CLUE',null]],
      'school-notice-guided-read': [['WHERE · PLACE','ask-where-for-missing-event-place'],['WHAT · ITEM','ask-what-for-missing-event-place'],['WHEN · TIME','ask-when-for-missing-event-place'],['WHO · PERSON','ask-who-for-missing-event-place']],
      'school-notice-guided-question': [['CAMPUS MAP · PLACE','fetch-place-clue-from-campus-map'],['HALL BOARD · TIME','fetch-place-clue-from-hall-timeboard'],['FOLLOW WHERE',null],['GET THE PLACE CLUE',null]],
      'school-notice-guided-evidence': [['CAMPUS MAP · GARDEN','place-campus-map-answer-on-notice'],['BLUE BANNER · ITEM','place-banner-answer-in-place-field'],['PLACE · MISSING',null],['FILL THE NOTICE',null]],
      'school-notice-guided-complete': [['WHERE? · CAMPUS MAP',null],['PLACE · SCHOOL GARDEN',null],['NOTICE · COMPLETE',null],['EVENT ROUTE · OPEN',null]],
      'school-notice-transfer-ready': [['NEW EVENT · MATERIALS','inspect-new-incomplete-event-notice'],['ITEM · MISSING',null],['ASSEMBLY · READY',null],['NEW CONTEXT',null]],
      'school-notice-transfer-read': [['WHAT · ITEM','ask-what-for-missing-event-item'],['WHERE · PLACE','ask-where-for-missing-event-item'],['WHEN · TIME','ask-when-for-missing-event-item'],['WHO · PERSON','ask-who-for-missing-event-item']],
      'school-notice-transfer-question': [['SUPPLY SHELF · ITEM','fetch-item-clue-from-supply-shelf'],['CAMPUS MAP · PLACE','fetch-item-clue-from-campus-map'],['FOLLOW WHAT',null],['FIND THE ITEM CLUE',null]],
      'school-notice-transfer-evidence': [['BLUE CLASS BANNER','place-banner-answer-on-new-notice'],['SCHOOL GARDEN','place-map-answer-in-item-field'],['ITEM · MISSING',null],['FILL THE NEW NOTICE',null]],
      'school-notice-transfer-complete': [['WHAT? · SUPPLY SHELF',null],['ITEM · BLUE CLASS BANNER',null],['NEW NOTICE · COMPLETE',null],['EVENT ROUTE · READY',null]],
      'school-game-design-ready': [['CLASS MINI-GAME','inspect-classroom-mini-game-model'],['ROUTINE CARDS · 3',null],['ORDINAL STATIONS',null],['MAKE IT PLAYABLE',null]],
      'school-game-design-guided-read': [['FIRST · REVIEW NOTES','place-review-notes-first'],['FIRST · SHARE WORK','place-share-work-first'],['DESIGN A ROUTE',null],['CHECK THE MODEL',null]],
      'school-game-design-guided-second': [['SECOND · PAIR CHECK','place-pair-check-second'],['SECOND · SHARE WORK','place-share-work-second'],['REVIEW NOTES · FIRST',null],['CHOOSE THE NEXT STATION',null]],
      'school-game-design-guided-third': [['THIRD · SHARE WORK','place-share-work-third'],['THIRD · REVIEW NOTES','place-review-notes-third'],['PAIR CHECK · SECOND',null],['FINISH THE ROUTE',null]],
      'school-game-design-guided-rule': [['RULE · FOLLOW 1ST → 2ND → 3RD','write-three-station-order-rule'],['RULE · PICK ANY STATION','write-rule-without-order'],['THREE STATIONS · PLACED',null],['EXPLAIN HOW TO PLAY',null]],
      'school-game-design-guided-test': [['PLAY · MOVE TOKEN IN ORDER','test-model-game-token-route'],['SKIP · DO NOT TEST','skip-token-test'],['RULE · ONE WAY TO PLAY',null],['TRY THE MODEL GAME',null]],
      'school-game-design-guided-complete': [['1ST · REVIEW NOTES',null],['2ND · PAIR CHECK',null],['3RD · SHARE WORK',null],['TOKEN TEST · PASS',null]],
      'school-game-design-transfer-ready': [['NEW CLASS GAME','inspect-new-activity-card-set'],['ACTIVITY CARDS · NEW',null],['MODEL · HIDDEN',null],['MAKE + TEST YOUR OWN',null]],
      'school-game-design-transfer-read': [['FIRST · PLAN WITH A PARTNER','place-pair-planning-first'],['FIRST · SHARE FEEDBACK','place-share-first-transfer'],['NEW GAME · STUDY GROUP',null],['SET THE FIRST STATION',null]],
      'school-game-design-transfer-second': [['SECOND · READ SOURCE CARD','place-reading-card-second'],['SECOND · PLAN WITH A PARTNER','place-pair-planning-second'],['PLANNING · FIRST',null],['ADD A LEARNING STATION',null]],
      'school-game-design-transfer-third': [['THIRD · SHARE FEEDBACK','place-share-feedback-third'],['THIRD · READ SOURCE CARD','place-reading-card-third'],['READING · SECOND',null],['FINISH YOUR GAME PATH',null]],
      'school-game-design-transfer-rule': [['RULE · EXPLAIN EACH TURN','write-new-player-rule'],['RULE · CHANGE THE ORDER MID-GAME','write-conflicting-player-rule'],['NEW ORDER · SET',null],['WRITE FOR A NEW PLAYER',null]],
      'school-game-design-transfer-test': [['PLAYTEST · FOLLOW YOUR RULE','playtest-new-game-route'],['PUBLISH · SKIP PLAYTEST','publish-without-playtest'],['PLAYER TOKEN · READY',null],['CHECK THAT IT WORKS',null]],
      'school-game-design-transfer-complete': [['1ST · PLAN WITH A PARTNER',null],['2ND · READ SOURCE CARD',null],['3RD · SHARE FEEDBACK',null],['NEW GAME · PLAYTESTED',null]],
    };
    const options = actionSets[value] || [];
    schoolGroupWorkActions.splice(0, schoolGroupWorkActions.length, ...options.map((option) => option[1]));
    schoolGroupWorkTitle.material.map = detailCardMaterial(noticeBoard ? (value.includes('transfer') ? 'NEW EVENT · MISSING ITEM' : 'SCHOOL EVENT · MISSING PLACE') : studyBoard ? (value.includes('transfer') ? 'VISITOR DESK RESET' : 'PEER STUDY DESK RESET') : scheduleBoard ? (value.includes('transfer') ? 'VISITOR ARRIVAL · DAY PLAN' : 'SCHOOL DAY · REPAIR THE SCHEDULE') : quietBoard ? (value.includes('transfer') ? 'CLASS DISCUSSION · TURN' : 'TEACHER · INSTRUCTION') : inventoryBoard ? (value.includes('transfer') ? 'NEW BOOK RESTOCK' : 'RESOURCE SHELF · BUNDLES') : tagsBoard ? (value.includes('transfer') ? 'CLUB · CLASS TAGS' : 'DAILY · RIGHT NOW') : adverbBoard ? (value.includes('transfer') ? 'NEW ROUTINE RAIL' : 'FIRSTLY · SENTENCE RAIL') : ownershipBoard ? (value.includes('transfer') ? 'NEW LOST PROPERTY' : 'CLASSROOM LOST PROPERTY') : frequencyBoard ? (value.includes('transfer') ? 'ART CLUB WEEK' : 'SCIENCE STUDY WEEK') : roleBoard ? (value.includes('transfer') ? 'NEW EVENT TEAM' : 'ASSEMBLY TEAM') : routineBoard ? 'HABIT · NOW' : routeBoard ? (value.includes('transfer') ? 'NEW VISITOR MAP' : 'ARRIVAL ROUTE') : permissionBoard ? (value.includes('transfer') ? 'ASK ABOUT THE WINDOW' : 'ASK TO BORROW A RULER') : listeningBoard ? (value.includes('transfer') ? 'SCIENCE DIRECTIONS' : 'TEACHER IS SPEAKING') : prohibitionBoard ? (value.includes('transfer') ? 'ART DEMONSTRATION' : 'LESSON RULE') : value.includes('transfer') ? 'WELCOME DISPLAY TEAM' : 'PAIR OR GROUP?', '#f4e3ad').map; schoolGroupWorkTitle.material.needsUpdate = true;
    schoolGroupWorkSub.material.map = detailCardMaterial(noticeBoard ? 'QUESTION · FIND EVIDENCE · REPAIR THE NOTICE' : studyBoard ? 'CLEAR THE WORK ZONE · ORDER THE REMINDER' : scheduleBoard ? 'READ THE TIMES · PLACE BOTH EVENTS · CLEAR THE OVERLAP' : quietBoard ? 'SCAN THE CARD · APPLY ITS ACTION' : inventoryBoard ? 'COUNT GROUPS · BUILD A SHELF LABEL' : tagsBoard ? 'MATCH STATEMENT · TIME · TAG' : adverbBoard ? 'MOVE THE TILE · CHECK THE SENTENCE' : ownershipBoard ? 'MATCH BADGE · DELIVER ITEM · USE HIS / HER' : frequencyBoard ? (value.includes('transfer') ? 'COUNT · MATCH · ASK HOW OFTEN' : 'COUNT WEEKLY MARKS') : roleBoard ? 'ONE ROLE · ONE STATION' : routineBoard ? (value.includes('transfer') ? 'NEW SCENE · FIND TIME CLUES' : 'TIME CLUE · VERB FORM') : routeBoard ? (value.includes('transfer') ? 'READ SIGNS · ROUTE AROUND CLOSURES' : 'START · ROUTE · REVISE') : permissionBoard ? 'REQUEST · REPLY' : listeningBoard ? 'LISTEN · WAIT · FOLLOW' : prohibitionBoard ? 'ACTION · RULE · TIME' : 'FOUR CLUE-TEAM ROLES', '#dcebdd').map; schoolGroupWorkSub.material.needsUpdate = true;
    if (gameDesignBoard) {
      schoolGroupWorkTitle.material.map = detailCardMaterial(value.includes('transfer') ? 'YOUR NEW GAME · PLAYTEST' : 'DESIGN A CLASS MINI-GAME', '#f4e3ad').map;
      schoolGroupWorkTitle.material.needsUpdate = true;
      schoolGroupWorkSub.material.map = detailCardMaterial('ARRANGE · WRITE A RULE · PLAYTEST', '#dcebdd').map;
      schoolGroupWorkSub.material.needsUpdate = true;
    }
    const placementMatch = value.match(/^school-groups-(guided|transfer)-(pairs|group)-(\d)$/);
    const placed = placementMatch ? Number(placementMatch[3]) - 1 : ['school-groups-guided-pairs-complete','school-groups-guided-preference','school-groups-guided-complete','school-groups-transfer-pair-reason','school-groups-transfer-group-reason','school-groups-transfer-complete'].includes(value) ? 4 : 0;
    for (const [index, entry] of schoolGroupWorkCards.entries()) {
      const option = options[index];
      entry.target.disabled = !option?.[1];
      const alreadyPlaced = placementMatch ? Number(placementMatch[3]) > index + 1 : placed > index && value !== 'school-groups-guided-preference';
      const layoutName = value.includes('pairs') || value.includes('pair-reason') ? 'PAIR' : value.includes('group') ? 'GROUP' : '';
      const initialPairSeat = value === 'school-groups-guided-ready' ? ['PAIR A · SEAT 1','PAIR A · SEAT 2','PAIR B · SEAT 1','PAIR B · SEAT 2'][index] : '';
      const label = alreadyPlaced ? `${layoutName} · ${schoolGroupRoleLabels[index]}` : option?.[0] || initialPairSeat || (layoutName ? `${layoutName} · SEAT ${index + 1}` : '');
      if (scheduleBoard || studyBoard || noticeBoard) entry.target.label = `Classroom board card ${index + 1}: ${label || 'reference clue'}`;
      entry.card.material.map = portraitCardMaterial(label, permissionBoard || listeningBoard || prohibitionBoard || routeBoard || roleBoard || ownershipBoard || adverbBoard || scheduleBoard || studyBoard || noticeBoard ? '#e7f0eb' : alreadyPlaced ? '#dcebdd' : ['#dcebdd','#d9e9ee','#f4e3ad','#f3d1bd'][index]).map;
      entry.card.material.needsUpdate = true;
      entry.card.visible = visible;
    }
    if (gameDesignBoard) {
      const tokenSlot = value.includes('complete') || value.endsWith('-test') ? 2 : value.includes('-third') || value.endsWith('-rule') ? 1 : value.includes('-second') ? 0 : -1;
      schoolGamePlayerToken.visible = true;
      schoolGamePlayerToken.position.x = tokenSlot < 0 ? -0.72 : [-0.72, -0.24, 0.24][tokenSlot];
      schoolGamePlayerToken.position.z = -1.72;
    } else schoolGamePlayerToken.visible = false;
    schoolGroupWorkSub.material.map = detailCardMaterial(quietBoard ? 'FIND THE ACTION · PLACE IT IN THE SCENE' : adverbBoard ? 'MOVE THE TILE · CHECK THE SENTENCE' : ownershipBoard ? 'MATCH BADGE · DELIVER ITEM · USE HIS / HER' : frequencyBoard ? (value.includes('transfer') ? 'COUNT · MATCH · ASK HOW OFTEN' : 'COUNT WEEKLY MARKS') : routineBoard ? (value.includes('transfer') ? 'NEW SCENE · FIND TIME CLUES' : 'TIME CLUE · VERB FORM') : permissionBoard ? (value.includes('transfer') ? 'NEW CONTEXT · BUILD A REQUEST' : 'POLITE REQUEST · BUILD EACH PART') : listeningBoard ? (value.includes('transfer') ? 'LISTEN · ASK · FOLLOW' : 'LISTEN · WAIT · RESPOND') : prohibitionBoard ? (value.includes('transfer') ? 'NEW CONTEXT · ACTION / RULE / TIME' : 'ACTION / RULE / TIME') : value.includes('pairs') ? 'TWO TEAMS · TWO CLUES' : value.includes('group') ? 'ONE TEAM · SHARED CLUES' : 'FOUR CLUE-TEAM ROLES', '#dcebdd').map;
    schoolGroupWorkSub.material.needsUpdate = true;
  };

  const fill = new THREE.HemisphereLight(0xfff4df, 0x8a6854, 0.24);
  fill.position.set(0, 2.5, 0); root.add(fill);
  const windowGlow = new THREE.PointLight(0xffe0ae, 5, 4.5, 2);
  windowGlow.position.set(-1.45, 2.05, -0.9); root.add(windowGlow);
  const ceilingGlow = new THREE.PointLight(0xfff1d4, 3, 4, 2);
  ceilingGlow.position.set(0, 2.3, 0.2); root.add(ceilingGlow);

  // Keep both desks reachable and leave a clear learner path to the front of the room.
  ctx.addColliderBox(new THREE.Box3(new THREE.Vector3(-0.98, 0, -0.43), new THREE.Vector3(-0.05, 0.84, 0.30)));
  ctx.addColliderBox(new THREE.Box3(new THREE.Vector3(0.05, 0, -0.43), new THREE.Vector3(0.98, 0.84, 0.30)));
  ctx.addColliderBox(new THREE.Box3(new THREE.Vector3(-0.62, 0, -1.64), new THREE.Vector3(0.62, 0.96, -1.05)));
  return root;
}
