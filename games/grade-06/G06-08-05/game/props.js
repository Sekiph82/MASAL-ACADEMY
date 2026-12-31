// Natürmort nesneleri: dönel yüzeylerden (lathe) kendi modellerimiz. Dışarıdan model yok.
import * as THREE from 'three';

const std = (o) => new THREE.MeshStandardMaterial(o);
const lathe = (pts, mat, seg = 40) => new THREE.Mesh(new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(...p)), seg), mat);
const tube = (pts, r, mat) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 24, r, 10), mat);
const at = (m, x = 0, y = 0, z = 0) => { m.position.set(x, y, z); return m; };

// Meyve kabuğu için benekli renk dokusu.
function skin(base, spots, seed) {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d'); x.fillStyle = base; x.fillRect(0, 0, 128, 128);
  let s = seed; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 240; i++) {
    x.fillStyle = spots[i % spots.length]; x.globalAlpha = 0.14 + r() * 0.2;
    x.beginPath(); x.ellipse(r() * 128, r() * 128, 1 + r() * 5, 2 + r() * 16, 0, 0, 7); x.fill();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
function fruitLeaf(y) {
  const sh = new THREE.Shape();
  sh.moveTo(0, 0); sh.quadraticCurveTo(0.06, 0.07, 0.17, 0.02); sh.quadraticCurveTo(0.07, -0.05, 0, 0);
  const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), std({ color: '#4e7d36', roughness: 0.6, side: THREE.DoubleSide }));
  m.position.set(0.01, y, 0); m.rotation.set(-0.4, 0.2, 0.35);
  return m;
}

export function createProp(name) {
  const g = new THREE.Group();
  const stemMat = std({ color: '#5a3a1c', roughness: 0.8 });
  if (name === 'elma') {
    g.add(lathe([[0, 0.03], [0.07, 0], [0.14, 0.03], [0.19, 0.11], [0.2, 0.19], [0.17, 0.28], [0.11, 0.33], [0.05, 0.325], [0, 0.29]], std({ map: skin('#b8302a', ['#e8a33a', '#7d1516', '#e2603a'], 11), roughness: 0.32 })));
    g.add(tube([[0, 0.29, 0], [0.01, 0.36, 0], [0.035, 0.42, 0]], 0.011, stemMat), fruitLeaf(0.37));
  } else if (name === 'armut') {
    g.add(lathe([[0, 0.02], [0.08, 0], [0.16, 0.04], [0.19, 0.13], [0.17, 0.21], [0.1, 0.29], [0.075, 0.37], [0.065, 0.44], [0.035, 0.485], [0, 0.49]], std({ map: skin('#bfae3c', ['#6f7d22', '#e8d77a', '#a8672a'], 23), roughness: 0.45 })));
    g.add(tube([[0, 0.48, 0], [-0.01, 0.55, 0], [-0.045, 0.6, 0]], 0.011, stemMat), fruitLeaf(0.53));
  } else if (name === 'sise') { // cam süt şişesi: etiketsiz, içi süt
    g.add(lathe([[0, 0.02], [0.14, 0], [0.165, 0.03], [0.165, 0.42], [0.15, 0.5], [0.09, 0.6], [0.075, 0.66], [0.075, 0.72], [0, 0.72]], std({ color: '#f4efe2', roughness: 0.35 })));
    const glass = new THREE.MeshPhysicalMaterial({ color: '#cfe6ee', roughness: 0.04, metalness: 0.1, clearcoat: 1, transparent: true, opacity: 0.36, depthWrite: false, side: THREE.DoubleSide });
    g.add(lathe([[0, 0.01], [0.155, 0], [0.182, 0.03], [0.182, 0.44], [0.165, 0.52], [0.1, 0.62], [0.085, 0.68], [0.085, 0.76], [0.1, 0.775], [0.095, 0.8], [0.07, 0.8]], glass));
  } else if (name === 'testi') {
    const clay = std({ map: skin('#b5683d', ['#8a4526', '#d99a66', '#6e3a20'], 31), roughness: 0.62, side: THREE.DoubleSide });
    g.add(lathe([[0, 0.01], [0.17, 0], [0.19, 0.05], [0.27, 0.18], [0.31, 0.34], [0.27, 0.49], [0.13, 0.62], [0.1, 0.7], [0.1, 0.8], [0.15, 0.9], [0.13, 0.905], [0.085, 0.81]], clay));
    g.add(tube([[0.09, 0.79, 0], [0.25, 0.83, 0], [0.37, 0.69, 0], [0.37, 0.51, 0], [0.26, 0.41, 0]], 0.035, clay));
    g.add(lathe([[0.285, 0.24], [0.318, 0.34], [0.306, 0.39]], std({ color: '#2f5f6e', roughness: 0.4 })));
  } else if (name === 'vazo') {
    g.add(lathe([[0, 0.01], [0.15, 0], [0.12, 0.05], [0.24, 0.2], [0.27, 0.36], [0.19, 0.52], [0.09, 0.64], [0.085, 0.74], [0.17, 0.86], [0.15, 0.865], [0.07, 0.75]], std({ color: '#2b7690', roughness: 0.16, metalness: 0.15, side: THREE.DoubleSide })));
  } else if (name === 'fincan') {
    const china = std({ color: '#f1e8d6', roughness: 0.18, side: THREE.DoubleSide });
    g.add(lathe([[0, 0.01], [0.24, 0], [0.3, 0.03], [0.27, 0.035], [0, 0.03]], china));
    g.add(lathe([[0, 0.04], [0.09, 0.04], [0.16, 0.1], [0.19, 0.27], [0.175, 0.268], [0.145, 0.11], [0, 0.07]], china));
    g.add(tube([[0.18, 0.23, 0], [0.27, 0.22, 0], [0.28, 0.14, 0], [0.15, 0.1, 0]], 0.022, china));
    g.add(at(new THREE.Mesh(new THREE.CircleGeometry(0.168, 32), std({ color: '#6b3b1d', roughness: 0.25 })), 0, 0.235, 0));
    g.children.at(-1).rotation.x = -Math.PI / 2;
  } else if (name === 'mum') {
    const brass = std({ color: '#c49347', metalness: 0.8, roughness: 0.3, side: THREE.DoubleSide });
    g.add(lathe([[0, 0.01], [0.24, 0], [0.26, 0.05], [0.08, 0.06], [0.075, 0.12], [0, 0.12]], brass));
    g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.07, 0.5, 24), std({ color: '#ecdcb4', roughness: 0.55 })), 0, 0.36, 0));
    const flame = new THREE.Mesh(new THREE.SphereGeometry(0.035, 16, 12), new THREE.MeshBasicMaterial({ color: '#ffd276', toneMapped: false }));
    flame.scale.y = 1.9; g.add(at(flame, 0, 0.69, 0));
  } else if (name === 'kure') {
    g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.18, 40, 28), std({ color: '#d8d2c4', roughness: 0.75 })), 0, 0.18, 0));
  } else if (name === 'silindir') {
    g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.62, 40), std({ color: '#d8d2c4', roughness: 0.75 })), 0, 0.31, 0));
  } else if (name === 'koni') {
    g.add(at(new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.56, 40), std({ color: '#d8d2c4', roughness: 0.75 })), 0, 0.28, 0));
  } else if (name === 'kitap') {
    [['#7a2e2e', 0.55, 0.12], ['#2f5560', 0.5, 0.11], ['#b08a3c', 0.46, 0.11]].reduce((y, [c, w, h], i) => {
      g.add(at(new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.34), std({ color: c, roughness: 0.6 })), 0.01 * (i - 1), y + h / 2, 0));
      g.add(at(new THREE.Mesh(new THREE.BoxGeometry(w - 0.04, h - 0.04, 0.342), std({ color: '#e9dcbc', roughness: 0.9 })), 0.04 + 0.01 * (i - 1), y + h / 2, -0.004));
      return y + h;
    }, 0);
  } else if (name === 'ortu') { // örtü altında yükselti
    const geo = new THREE.CylinderGeometry(0.27, 0.38, 0.44, 48, 4);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const an = Math.atan2(p.getZ(i), p.getX(i)), d = (0.22 - p.getY(i)) / 0.44, r = 1 + Math.sin(an * 8) * 0.1 * d; p.setXYZ(i, p.getX(i) * r, p.getY(i), p.getZ(i) * r); }
    geo.computeVertexNormals();
    g.add(at(new THREE.Mesh(geo, std({ color: '#3f5f8a', roughness: 0.95 })), 0, 0.22, 0));
  } else {
    const copper = std({ color: '#c97446', metalness: 0.85, roughness: 0.27, side: THREE.DoubleSide });
    g.add(lathe([[0, 0.01], [0.18, 0], [0.27, 0.07], [0.29, 0.17], [0.23, 0.28], [0.12, 0.33], [0.1, 0.36], [0.03, 0.375], [0, 0.375]], copper));
    g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.035, 16, 12), stemMat), 0, 0.405, 0));
    g.add(tube([[-0.25, 0.14, 0], [-0.35, 0.2, 0], [-0.4, 0.31, 0], [-0.48, 0.39, 0]], 0.035, copper));
    g.add(tube([[0.2, 0.3, 0], [0.33, 0.36, 0], [0.42, 0.24, 0], [0.38, 0.13, 0], [0.26, 0.1, 0]], 0.028, copper));
  }
  return g;
}
