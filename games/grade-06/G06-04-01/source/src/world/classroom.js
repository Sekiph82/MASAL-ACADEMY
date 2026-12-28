import * as THREE from 'three';
import kit from './kit.js';

/** Classroom extension of the Cozy Room art set: shared wood, plaster, paper and soft warm lighting. */
export function buildClassroom(ctx) {
  const { materials: M, textureLib } = ctx;
  const root = new THREE.Group();
  root.name = 'classroom-scene';
  ctx.scene.add(root);
  const plaster = M.wall.clone(); plaster.color.set(0xf6ead7);
  const plasterBlue = M.wall.clone(); plasterBlue.color.set(0xc4dce7);
  const chalk = new THREE.MeshStandardMaterial({ color: 0x315348, roughness: 0.94, map: textureLib.get('fabric').map });
  const woodEdge = M.woodDark;
  const boardWood = M.woodMid;
  const paper = M.paper;
  const softBlue = new THREE.MeshStandardMaterial({ color: 0xa8d7e4, roughness: 0.85 });
  const coral = new THREE.MeshStandardMaterial({ color: 0xd88369, roughness: 0.74 });
  const mint = new THREE.MeshStandardMaterial({ color: 0x7fbaa3, roughness: 0.76 });
  const addBox = (name, w, h, d, material, x, y, z, parent = root, radius = 0.012) => {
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
  addBox('chalk-tray', 2.62, 0.055, 0.14, M.woodLight, 0, 1.03, -1.94);
  addBox('chalk-stick', 0.24, 0.028, 0.035, paper, -0.78, 1.076, -1.93, root, 0.008);
  addBox('board-heading-line', 1.48, 0.035, 0.014, paper, 0, 1.91, -1.952, root, 0.008);
  // Three pinned classroom cue cards, layered like the bedroom's framed wall art.
  const cardXs = [-0.77, 0, 0.77];
  const cardMats = [softBlue, coral, mint];
  cardXs.forEach((x, i) => {
    addBox(`board-card-shadow-${i}`, 0.60, 0.38, 0.028, M.woodDark, x, 1.58, -1.951);
    addBox(`board-card-${i}`, 0.55, 0.34, 0.018, cardMats[i], x, 1.58, -1.929);
    addBox(`board-card-line-a-${i}`, 0.30, 0.022, 0.012, paper, x, 1.64, -1.915, root, 0.006);
    addBox(`board-card-line-b-${i}`, 0.23, 0.018, 0.012, paper, x, 1.55, -1.915, root, 0.006);
    const pin = new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 8), M.brass);
    pin.position.set(x, 1.73, -1.906); pin.castShadow = true; pin.userData.noOutline = true; pin.layers.set(1); root.add(pin);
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
    addBox(`meaning-card-frame-${x}`, 0.88, 0.58, 0.035, M.woodDark, x, 1.60, -1.875, meaningClueBoard);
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
  for (let i = 0; i < 4; i++) addBox(`meaning-score-line-${i}`, 0.50, 0.012, 0.008, M.woodMid, 0.53, 1.48 + i * 0.075, -1.820, meaningClueBoard, 0.004);
  for (const x of [0.38, 0.61]) {
    const noteHead = new THREE.Mesh(new THREE.SphereGeometry(0.046, 12, 10), meaningInk);
    noteHead.scale.set(1.25, 0.78, 0.72); noteHead.position.set(x, 1.57, -1.802); noteHead.userData.noOutline = true; noteHead.layers.set(1); meaningClueBoard.add(noteHead);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.23, 8), meaningInk);
    stem.position.set(x + 0.043, 1.675, -1.800); stem.userData.noOutline = true; stem.layers.set(1); meaningClueBoard.add(stem);
  }
  addBox('meaning-note-beam', 0.27, 0.025, 0.018, meaningInk, 0.515, 1.79, -1.800, meaningClueBoard, 0.008);
  ctx.setMeaningClueBoard = (visible) => { meaningClueBoard.visible = !!visible; };

  // Large framed window, pale blue glass and gathered warm curtains on the left wall.
  addBox('classroom-window-recess', 0.045, 1.26, 1.36, M.woodDark, -1.93, 1.54, -0.94);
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
  addBox('teacher-desk-top', 1.18, 0.10, 0.56, M.woodLight, 0, 0.90, -1.34);
  addBox('teacher-desk-front', 1.08, 0.42, 0.05, M.woodMid, 0, 0.57, -1.06);
  for (const x of [-0.48, 0.48]) addBox(`teacher-desk-leg-${x}`, 0.075, 0.68, 0.075, woodEdge, x, 0.39, -1.34);
  addBox('teacher-desk-drawer', 0.45, 0.16, 0.045, M.woodLight, 0, 0.68, -1.025);
  const drawerKnob = new THREE.Mesh(new THREE.SphereGeometry(0.028, 12, 8), M.brass);
  drawerKnob.position.set(0, 0.68, -0.992); drawerKnob.userData.noOutline = true; drawerKnob.layers.set(1); root.add(drawerKnob);

  const buildDesk = (x, z, index) => {
    const desk = new THREE.Group(); desk.name = `student-desk-${index}`; desk.position.set(x, 0, z); root.add(desk);
    addBox(`desk-edge-${index}`, 0.84, 0.12, 0.64, M.woodDark, 0, 0.73, 0, desk);
    addBox(`desk-top-${index}`, 0.80, 0.09, 0.60, M.woodLight, 0, 0.80, 0, desk);
    for (const [dx, dz] of [[-0.31, -0.22], [0.31, -0.22], [-0.31, 0.22], [0.31, 0.22]]) {
      addBox(`desk-leg-${index}-${dx}-${dz}`, 0.06, 0.68, 0.06, woodEdge, dx, 0.36, dz, desk);
    }
    // Paper, colored workbook and pencil create recognizable cozy classroom detail.
    addBox(`question-card-${index}`, 0.28, 0.018, 0.20, paper, -0.17, 0.856, 0.01, desk, 0.008);
    addBox(`activity-book-cover-${index}`, 0.24, 0.035, 0.19, index === 1 ? coral : softBlue, 0.19, 0.865, -0.01, desk, 0.012);
    addBox(`activity-book-pages-${index}`, 0.21, 0.018, 0.17, paper, 0.19, 0.891, -0.01, desk, 0.008);
    const pencil = addBox(`pencil-${index}`, 0.30, 0.025, 0.035, M.brass, 0.02, 0.86, 0.22, desk, 0.012);
    pencil.rotation.y = -0.12;
    return desk;
  };
  buildDesk(-0.52, -0.05, 1);
  buildDesk(0.52, -0.05, 2);

  // Small shelf, books and a framed school poster give the walls the same authored detail density.
  addBox('classroom-bookcase-back', 0.76, 0.98, 0.07, M.woodMid, 1.75, 1.30, -1.22);
  for (const x of [1.31, 2.13]) addBox(`classroom-bookcase-side-${x}`, 0.07, 1.02, 0.33, M.woodMid, x, 1.30, -1.06);
  for (const y of [0.84, 1.28, 1.72]) addBox(`classroom-bookcase-shelf-${y}`, 0.80, 0.055, 0.32, M.woodLight, 1.72, y, -1.06);
  for (let i = 0; i < 5; i++) {
    const cover = M.bookColors[i % M.bookColors.length];
    addBox(`classroom-book-${i}`, 0.10, 0.30 + (i % 2) * 0.05, 0.20, cover, 1.43 + i * 0.12, 1.02, -1.07, root, 0.012);
  }
  addBox('classroom-poster-frame', 0.58, 0.72, 0.065, M.woodMid, 1.43, 1.68, -2.10);
  addBox('classroom-poster-paper', 0.50, 0.64, 0.025, paper, 1.43, 1.68, -2.06);
  addBox('classroom-poster-title', 0.32, 0.05, 0.012, coral, 1.43, 1.88, -2.039);
  addBox('classroom-poster-art-top', 0.20, 0.18, 0.014, softBlue, 1.43, 1.69, -2.038);
  addBox('classroom-poster-line-a', 0.32, 0.022, 0.012, M.woodMid, 1.43, 1.50, -2.038, root, 0.006);
  addBox('classroom-poster-line-b', 0.27, 0.022, 0.012, M.woodMid, 1.43, 1.43, -2.038, root, 0.006);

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
