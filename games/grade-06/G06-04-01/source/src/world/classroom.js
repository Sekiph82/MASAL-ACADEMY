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
      disabled: true, onUse: () => ctx.onTopicDispatchTap?.(topic)
    });
    topicRouteTargets.push(item);
    const routePin = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 10), topicRouteMaterials[index].clone());
    routePin.position.set(x + 0.23, 1.73, -1.883); routePin.userData.noOutline = true; routePin.layers.set(1); root.add(routePin);
    topicRoutePins.push(routePin);
  });
  ctx.setTopicDispatchReady = (ready) => {
    for (const target of topicRouteTargets) target.disabled = !ready;
  };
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

  const detailCardMaterial = (label, background) => {
    const canvas = document.createElement('canvas');
    canvas.width = 512; canvas.height = 192;
    const context = canvas.getContext('2d');
    context.fillStyle = background; context.fillRect(0, 0, canvas.width, canvas.height);
    context.strokeStyle = '#8a6946'; context.lineWidth = 10; context.strokeRect(5, 5, 502, 182);
    context.fillStyle = '#23344d'; context.font = `700 ${label.includes('\n') ? 60 : 58}px Quicksand, Arial, sans-serif`;
    context.textAlign = 'center'; context.textBaseline = 'middle';
    const lines = label.split('\n');
    lines.forEach((line, index) => context.fillText(line, 256, lines.length === 1 ? 98 : 60 + index * 72, 470));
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
  for (const x of [-0.53, 0.53]) {
    addBox(`meaning-card-frame-${x}`, 0.88, 0.58, 0.035, paleOakMid, x, 1.60, -1.875, meaningClueBoard);
    addBox(`meaning-card-paper-${x}`, 0.80, 0.50, 0.018, paper, x, 1.60, -1.848, meaningClueBoard);
    const pin = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 8), M.brass);
    pin.position.set(x, 1.82, -1.827); pin.castShadow = true; pin.userData.noOutline = true; pin.layers.set(1); meaningClueBoard.add(pin);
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
  ctx.setMeaningClueBoard = (visible) => {
    meaningClueBoard.visible = !!visible;
    flagItem.disabled = !visible;
    choirItem.disabled = !visible;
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
    addBox(`question-card-${index}`, 0.28, 0.018, 0.20, paper, -0.17, 0.856, 0.01, desk, 0.008);
    addBox(`activity-book-cover-${index}`, 0.24, 0.035, 0.19, index === 1 ? coral : softBlue, 0.19, 0.865, -0.01, desk, 0.012);
    addBox(`activity-book-pages-${index}`, 0.21, 0.018, 0.17, paper, 0.19, 0.891, -0.01, desk, 0.008);
    const pencil = addBox(`pencil-${index}`, 0.30, 0.025, 0.035, M.brass, 0.02, 0.86, 0.22, desk, 0.012);
    pencil.rotation.y = -0.12;
    return desk;
  };
  const studentDesks = [buildDesk(-0.52, -0.05, 1), buildDesk(0.52, -0.05, 2)];

  // L013 turns the permission topic into an in-world classroom action: listen,
  // inspect the pictured request choices, and present the one that fits pair work.
  const permissionRequestTargets = new Map();
  const permissionRequestPins = new Map();
  const permissionRequestSigns = new Map();
  const permissionRequestFeedback = new Map();
  let permissionRequestStage = '';
  let statementIntonationVisible = false;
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
    const active = stage === 'permission-request-choose';
    const completed = stage === 'permission-request-complete';
    const visible = active || completed;
    if (stage === 'permission-request-choose' && permissionRequestStage !== stage) permissionRequestFeedback.clear();
    if (!visible) permissionRequestFeedback.clear();
    permissionRequestStage = stage;
    // The same wall board changes its symbols for this classroom scenario.
    genericBoardCardDecorations.forEach((part) => { part.visible = !visible && !statementIntonationVisible; });
    assemblyPole.visible = !visible; assemblyFlag.visible = !visible;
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
    const contour = stage === 'statement-intonation-contour';
    const match = stage === 'statement-intonation-match';
    const visible = contour || match;
    statementIntonationVisible = visible;
    if (!visible || (contour && permissionRequestStage === 'statement-intonation-match')) statementChoiceFeedback.clear();
    statementChoiceRoot.visible = visible;
    genericBoardCardDecorations.forEach((part) => { part.visible = !visible && permissionRequestStage !== 'permission-request-choose' && permissionRequestStage !== 'permission-request-complete'; });
    assemblyPole.visible = !visible && permissionRequestStage !== 'permission-request-choose' && permissionRequestStage !== 'permission-request-complete';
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
