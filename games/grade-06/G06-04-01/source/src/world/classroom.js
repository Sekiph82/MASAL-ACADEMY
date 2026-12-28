import * as THREE from 'three';
import kit from './kit.js';

/** A compact second location assembled with the upstream room kit primitives. */
export function buildClassroom(ctx) {
  const root = new THREE.Group();
  root.name = 'classroom-scene';
  ctx.scene.add(root);
  const mat = {
    wall: new THREE.MeshStandardMaterial({ color: 0x168c98, roughness: 0.86 }),
    wallLight: new THREE.MeshStandardMaterial({ color: 0x42b6ba, roughness: 0.83 }),
    floor: new THREE.MeshStandardMaterial({ color: 0xd9a84f, roughness: 0.88 }),
    board: new THREE.MeshStandardMaterial({ color: 0x19375a, roughness: 0.76 }),
    trim: new THREE.MeshStandardMaterial({ color: 0xf4bd46, roughness: 0.52 }),
    desk: new THREE.MeshStandardMaterial({ color: 0xc9753b, roughness: 0.62 }),
    deskLight: new THREE.MeshStandardMaterial({ color: 0xe8a35a, roughness: 0.65 }),
    paper: new THREE.MeshStandardMaterial({ color: 0xfff3cf, roughness: 0.82 }),
    coral: new THREE.MeshStandardMaterial({ color: 0xf26455, roughness: 0.55 }),
    teal: new THREE.MeshStandardMaterial({ color: 0x31c6b8, roughness: 0.56 }),
    blue: new THREE.MeshStandardMaterial({ color: 0x367fe0, roughness: 0.56 }),
  };
  const addBox = (name, w, h, d, material, x, y, z, parent = root) => {
    const mesh = kit.mesh(kit.rboxGeo(w, h, d, Math.min(0.025, w * 0.08, h * 0.18, d * 0.08), 2), material, { pos: [x, y, z], parent, name });
    mesh.userData.noOutline = true;
    mesh.layers.set(1);
    return mesh;
  };

  addBox('classroom-floor', 4.12, 0.12, 4.5, mat.floor, 0, -0.08, 0);
  addBox('classroom-back-wall', 4.12, 2.55, 0.12, mat.wall, 0, 1.24, -2.15);
  addBox('classroom-left-wall', 0.12, 2.55, 4.5, mat.wallLight, -2.0, 1.24, 0);
  addBox('classroom-right-wall', 0.12, 2.55, 4.5, mat.wallLight, 2.0, 1.24, 0);
  addBox('classroom-board-frame', 2.75, 1.14, 0.10, mat.trim, 0, 1.62, -2.055);
  addBox('classroom-board', 2.57, 0.96, 0.055, mat.board, 0, 1.62, -1.985);
  // The board's large shapes read as a classroom schedule and activity cards from play distance.
  addBox('board-heading-line', 1.84, 0.07, 0.018, mat.paper, 0, 1.94, -1.948);
  addBox('board-card-left', 0.68, 0.38, 0.022, mat.teal, -0.78, 1.58, -1.948);
  addBox('board-card-center', 0.68, 0.38, 0.022, mat.coral, 0, 1.58, -1.948);
  addBox('board-card-right', 0.68, 0.38, 0.022, mat.blue, 0.78, 1.58, -1.948);
  for (const x of [-0.78, 0, 0.78]) {
    addBox(`board-card-mark-${x}`, 0.36, 0.045, 0.012, mat.paper, x, 1.58, -1.927);
    addBox(`board-card-mark-low-${x}`, 0.25, 0.035, 0.012, mat.paper, x, 1.47, -1.927);
  }

  const buildDesk = (x, z, index) => {
    const desk = new THREE.Group();
    desk.name = `student-desk-${index}`;
    desk.position.set(x, 0, z);
    root.add(desk);
    addBox(`desk-top-${index}`, 0.78, 0.10, 0.58, mat.deskLight, 0, 0.73, 0, desk);
    for (const [dx, dz] of [[-0.31, -0.21], [0.31, -0.21], [-0.31, 0.21], [0.31, 0.21]]) {
      addBox(`desk-leg-${index}-${dx}-${dz}`, 0.055, 0.68, 0.055, mat.desk, dx, 0.36, dz, desk);
    }
    addBox(`question-card-${index}`, 0.25, 0.018, 0.19, mat.paper, -0.18, 0.79, 0, desk);
    addBox(`activity-card-${index}`, 0.22, 0.018, 0.18, index === 1 ? mat.coral : mat.teal, 0.18, 0.79, 0, desk);
    return desk;
  };
  // Two separate desks face each other, making the pair-work clue physically legible.
  buildDesk(-0.52, -0.05, 1);
  buildDesk(0.52, -0.05, 2);
  addBox('teacher-table-top', 1.10, 0.10, 0.46, mat.desk, 0, 0.80, -1.25);
  for (const x of [-0.42, 0.42]) addBox(`teacher-table-leg-${x}`, 0.07, 0.74, 0.07, mat.desk, x, 0.38, -1.25);

  // Keep the walkable path clear while allowing an ordinary look-around from the doorway.
  ctx.addColliderBox(new THREE.Box3(new THREE.Vector3(-0.98, 0, -0.43), new THREE.Vector3(-0.05, 0.84, 0.30)));
  ctx.addColliderBox(new THREE.Box3(new THREE.Vector3(0.05, 0, -0.43), new THREE.Vector3(0.98, 0.84, 0.30)));
  ctx.addColliderBox(new THREE.Box3(new THREE.Vector3(-0.62, 0, -1.53), new THREE.Vector3(0.62, 0.88, -0.98)));
  return root;
}

