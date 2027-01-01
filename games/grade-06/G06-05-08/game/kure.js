// Uçağın harita masasındaki küre. Yalnız görünüm: kıyılar Natural Earth verisinden çizilir, ülke sınırı yoktur.
import * as THREE from './assets/three/three.module.js';

const W = 2048, H = 1024, D = Math.PI / 180;
export const R = 1;
/** Boylam/enlem → küre üstündeki nokta (three'nin SphereGeometry dokusuyla aynı düzen). */
export const onSphere = (lon, lat, r = R) => new THREE.Vector3(r * Math.cos(lat * D) * Math.cos(lon * D), r * Math.sin(lat * D), -r * Math.cos(lat * D) * Math.sin(lon * D));

export function drawLand(x, data, px, py, fill, line, width) {
  x.beginPath();
  for (const ring of data) {
    for (let i = 0; i < ring.length; i += 2) x[i ? 'lineTo' : 'moveTo'](px(ring[i] / 100), py(ring[i + 1] / 100));
    x.closePath();
  }
  x.fillStyle = fill; x.fill('evenodd');
  if (line) { x.strokeStyle = line; x.lineWidth = width; x.lineJoin = 'round'; x.stroke(); }
}

function texture() {
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d');
  const sea = x.createLinearGradient(0, 0, 0, H);
  sea.addColorStop(0, '#7fb7cf'); sea.addColorStop(0.5, '#2f86b4'); sea.addColorStop(1, '#7fb7cf');
  x.fillStyle = sea; x.fillRect(0, 0, W, H);
  const px = (lon) => ((lon + 180) / 360) * W, py = (lat) => ((90 - lat) / 180) * H;
  // Enlem ve boylam çizgileri
  x.strokeStyle = 'rgba(255,255,255,.22)'; x.lineWidth = 1.5;
  for (let lon = -180; lon <= 180; lon += 30) { x.beginPath(); x.moveTo(px(lon), 0); x.lineTo(px(lon), H); x.stroke(); }
  for (let lat = -60; lat <= 60; lat += 30) { x.beginPath(); x.moveTo(0, py(lat)); x.lineTo(W, py(lat)); x.stroke(); }
  x.strokeStyle = 'rgba(255,255,255,.65)'; x.lineWidth = 3; x.beginPath(); x.moveTo(0, py(0)); x.lineTo(W, py(0)); x.stroke();
  const land = x.createLinearGradient(0, 0, 0, H);
  for (const [lat, col] of [[85, '#eef3f2'], [66, '#b9cfae'], [50, '#86b56a'], [32, '#d9c07a'], [20, '#dcbb72'], [8, '#6fae55'], [-6, '#5c9f4c'], [-22, '#c9b870'], [-40, '#8db765'], [-68, '#eef3f2']]) land.addColorStop((90 - lat) / 180, col);
  drawLand(x, window.HARITA.world, px, py, land, '#fdf3d4', 2.4);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = THREE.RepeatWrapping;
  return t;
}

/** İki satırlı yazı levhası. */
function tag(text, { size = 46, color = '#123c47', bg = 'rgba(255,250,235,.92)', italic = false } = {}) {
  const c = document.createElement('canvas'), x = c.getContext('2d');
  const font = `${italic ? 'italic ' : ''}700 ${size}px Atkinson, system-ui`;
  x.font = font;
  const w = Math.ceil(x.measureText(text).width) + 30, h = size + 22;
  c.width = w; c.height = h; x.font = font;
  x.fillStyle = bg; x.beginPath(); x.roundRect(0, 0, w, h, h / 2); x.fill();
  x.fillStyle = color; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, w / 2, h / 2 + 2);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, depthTest: false }));
  s.userData.ratio = w / h;
  return s;
}

export const LABELS = [
  ['avrupa', 16, 52], ['asya', 88, 48], ['afrika', 19, 5], ['kuzey-amerika', -102, 48], ['guney-amerika', -60, -14],
  ['okyanusya', 134, -25], ['antarktika', 40, -74],
  ['atlas', -38, 27], ['atlas', -16, -28], ['buyuk', -140, 8], ['buyuk', 162, 22], ['hint', 78, -22], ['arktik', -10, 79],
  ['karadeniz', 35.5, 45.5], ['akdeniz', 17, 33.5],
];
const OCEAN = new Set(['atlas', 'buyuk', 'hint', 'arktik', 'karadeniz', 'akdeniz']);
const SEA = new Set(['karadeniz', 'akdeniz']);

export function createGlobe(names) {
  const group = new THREE.Group(), spin = new THREE.Group(), tilt = new THREE.Group();
  tilt.add(spin); group.add(tilt);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(R, 72, 48), new THREE.MeshStandardMaterial({ map: texture(), roughness: 0.55, metalness: 0.05, emissive: '#ffffff', emissiveIntensity: 0.16 }));
  ball.material.emissiveMap = ball.material.map;
  spin.add(ball);
  const halo = new THREE.Mesh(new THREE.SphereGeometry(R * 1.045, 48, 32), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.BackSide, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec3 vN; void main(){vN=normalize(normalMatrix*normal); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec3 vN; void main(){float a=pow(clamp(1.0+vN.z*3.4,0.,1.),2.0); gl_FragColor=vec4(0.45,0.75,1.0,a*0.45);}',
  }));
  group.add(halo);
  // Ahşap ayak ve pirinç halka
  const brass = new THREE.MeshStandardMaterial({ color: '#d7a84a', metalness: 0.8, roughness: 0.3 });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(R * 1.1, 0.025, 10, 80, Math.PI * 1.15), brass); ring.rotation.z = -Math.PI * 0.575 - Math.PI / 2; group.add(ring);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.3, 16), brass); stem.position.y = -R * 1.22; group.add(stem);
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.52, 0.12, 40), new THREE.MeshStandardMaterial({ color: '#6b4229', roughness: 0.6 })); foot.position.y = -R * 1.4; group.add(foot);

  const labels = LABELS.map(([key, lon, lat]) => {
    const s = tag(names(key), OCEAN.has(key) ? { size: SEA.has(key) ? 34 : 40, color: '#eaf7ff', bg: 'rgba(16,72,104,.86)', italic: true } : {});
    const k = SEA.has(key) ? 0.072 : 0.092;
    s.scale.set(k * s.userData.ratio, k, 1); s.position.copy(onSphere(lon, lat, R * 1.05)); s.renderOrder = 3; spin.add(s);
    return { s, key, lon, lat };
  });
  const pin = new THREE.Group();
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.055, 20, 14), new THREE.MeshStandardMaterial({ color: '#e5231b', emissive: '#6a0703', roughness: 0.3 })); head.position.y = 0.14;
  const needle = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.13, 10), brass); needle.position.y = 0.06; needle.rotation.x = Math.PI;
  pin.add(head, needle); pin.visible = false; spin.add(pin);

  // İpucu: iki kıtanın buluştuğu yer değil, adları istenen kıtalar parlar.
  let lon0 = 0, lat0 = 0;
  const facing = new THREE.Vector3(), mid = new THREE.Vector3(), toCam = new THREE.Vector3();
  return {
    group, ball,
    /** Merkeze (kameraya bakan noktaya) lon/lat gelir. */
    look(lon, lat, snap, dt) {
      const k = snap ? 1 : 1 - Math.exp(-9 * dt);
      let d = ((lon - lon0 + 540) % 360) - 180;
      lon0 += d * k; lat0 += (lat - lat0) * k;
      spin.rotation.y = (90 - lon0) * D; tilt.rotation.x = -lat0 * D;
    },
    /** Arkada kalan yazılar gizlenir; hint açıkken adı geçen kıtalar büyür. */
    step(camera, clock, hint) {
      group.updateMatrixWorld(true);
      group.getWorldPosition(mid); toCam.copy(camera.position).sub(mid).normalize();
      for (const l of labels) {
        const front = facing.setFromMatrixPosition(l.s.matrixWorld).sub(mid).normalize().dot(toCam) > 0.45;
        l.s.visible = front;
        const big = hint && (l.key === 'avrupa' || l.key === 'asya') ? 1.25 + 0.12 * Math.sin(clock * 5) : 1;
        const k = (SEA.has(l.key) ? 0.072 : 0.092) * big;
        l.s.scale.set(k * l.s.userData.ratio, k, 1);
      }
    },
    plant(lon, lat) { pin.position.copy(onSphere(lon, lat)); pin.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), onSphere(lon, lat).normalize()); pin.visible = true; },
    unplant() { pin.visible = false; },
    /** Dokunulan noktanın boylam/enlemi. */
    pick(ray) {
      const hit = ray.intersectObject(ball, false)[0];
      if (!hit) return null;
      const p = spin.worldToLocal(hit.point.clone()).normalize();
      return { lon: Math.atan2(-p.z, p.x) / D, lat: Math.asin(p.y) / D };
    },
  };
}
