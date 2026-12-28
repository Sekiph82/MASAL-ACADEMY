import * as THREE from 'three';
import kit from './kit.js';

/** A distinct school entrance scene for an unseen visitor-guide prediction task. */
export function buildVisitorHall(ctx) {
  const root = new THREE.Group();
  root.name = 'school-visitor-hall';
  ctx.scene.add(root);
  const mat = {
    floor: new THREE.MeshStandardMaterial({ color: 0x3a9fa8, roughness: 0.84 }),
    wall: new THREE.MeshStandardMaterial({ color: 0x256583, roughness: 0.83 }),
    ceiling: new THREE.MeshStandardMaterial({ color: 0x77cbd5, roughness: 0.9 }),
    trim: new THREE.MeshStandardMaterial({ color: 0xffc34f, roughness: 0.55 }),
    coral: new THREE.MeshStandardMaterial({ color: 0xf06a57, roughness: 0.6 }),
    paper: new THREE.MeshStandardMaterial({ color: 0xfff3d4, roughness: 0.78 }),
    blue: new THREE.MeshStandardMaterial({ color: 0x367fe0, roughness: 0.56 }),
    green: new THREE.MeshStandardMaterial({ color: 0x37b58d, roughness: 0.56 }),
    dark: new THREE.MeshStandardMaterial({ color: 0x142743, roughness: 0.65 }),
  };
  const box = (name, w, h, d, material, x, y, z, parent = root) => {
    const mesh = kit.mesh(kit.rboxGeo(w, h, d, Math.min(.025, w * .08, h * .18, d * .08), 2), material, { pos: [x, y, z], parent, name });
    mesh.userData.noOutline = true;
    mesh.layers.set(1);
    return mesh;
  };
  box('visitor-hall-floor', 4.12, .12, 4.5, mat.floor, 0, -.08, 0);
  box('visitor-hall-ceiling', 4.12, .12, 4.5, mat.ceiling, 0, 2.49, 0);
  box('visitor-hall-back', 4.12, 2.55, .12, mat.wall, 0, 1.24, -2.15);
  box('visitor-hall-left', .12, 2.55, 4.5, mat.wall, -2, 1.24, 0);
  box('visitor-hall-right', .12, 2.55, 4.5, mat.wall, 2, 1.24, 0);
  // An oversized, clearly different entrance display makes the unseen context readable at play size.
  box('visitor-map-frame', 1.52, 1.16, .10, mat.trim, -.82, 1.56, -2.05);
  box('visitor-map-board', 1.36, 1.00, .04, mat.paper, -.82, 1.56, -1.98);
  box('map-route-hall', .76, .07, .02, mat.blue, -.84, 1.70, -1.946);
  box('map-route-library', .50, .07, .02, mat.green, -.72, 1.46, -1.946);
  box('map-route-turn', .07, .26, .02, mat.coral, -.46, 1.57, -1.946);
  box('map-destination', .18, .18, .025, mat.coral, -.34, 1.46, -1.934);
  box('visitor-badge-frame', .84, 1.08, .10, mat.coral, .80, 1.58, -2.05);
  box('visitor-badge', .70, .94, .04, mat.paper, .80, 1.58, -1.98);
  box('visitor-badge-top', .42, .10, .02, mat.blue, .80, 1.86, -1.946);
  box('visitor-badge-photo', .24, .28, .02, mat.green, .80, 1.58, -1.946);
  box('visitor-badge-lines-a', .36, .045, .02, mat.dark, .80, 1.34, -1.946);
  box('visitor-badge-lines-b', .28, .04, .02, mat.dark, .80, 1.23, -1.946);
  // A school bell silhouette is an audio/visual cue; sound is played on the learner's request.
  const bell = new THREE.Group();
  bell.position.set(0, 1.65, -1.94);
  root.add(bell);
  const bellBody = new THREE.Mesh(new THREE.SphereGeometry(.22, 18, 12, 0, Math.PI * 2, 0, Math.PI * .63), mat.trim);
  bellBody.rotation.x = Math.PI;
  bell.add(bellBody);
  box('bell-clapper', .10, .10, .10, mat.coral, 0, -.20, 0, bell);
  box('entrance-counter', 1.18, .10, .52, mat.dark, 0, .76, -.95);
  for (const x of [-.48, .48]) box(`counter-leg-${x}`, .07, .68, .07, mat.trim, x, .34, -.95);
  box('welcome-mat', 1.08, .035, .65, mat.blue, 0, .015, 1.02);
  box('welcome-mat-mark', .52, .04, .08, mat.trim, 0, .043, .82);
  const fill = new THREE.HemisphereLight(0xd9f7ff, 0x936744, 1.35);
  fill.position.set(0, 2.4, 0);
  root.add(fill);
  const entranceLight = new THREE.PointLight(0xffe1a3, 58, 5.5, 2);
  entranceLight.position.set(0, 2.15, .3);
  root.add(entranceLight);
  ctx.addColliderBox(new THREE.Box3(new THREE.Vector3(-.62, 0, -1.24), new THREE.Vector3(.62, .86, -.65)));
  return root;
}
