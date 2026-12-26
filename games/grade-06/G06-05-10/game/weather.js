// Bulut deneyi: bulut denizden karaya ilerler; yükseldiği yerde yağmur bırakır, küçülür. Geçtiği yer ıslak kalır.
import { BufferAttribute, BufferGeometry, Group, InstancedMesh, LineBasicMaterial, LineSegments, Matrix4, Mesh, MeshBasicMaterial, Quaternion, SphereGeometry, Vector3 } from 'three';
const { min, max, sqrt, sin, abs } = Math;
const SPEED = 62; // birim / saniye

export function createWeather(stage, land, L) {
  const group = new Group(); group.renderOrder = 60; stage.add(group);
  const puff = new SphereGeometry(1, 10, 8), dark = new MeshBasicMaterial({ color: 0xb9c6da, transparent: true, opacity: 0.94 });
  const wet = new MeshBasicMaterial({ color: 0x37b6ff }), drops = new LineBasicMaterial({ color: 0x9fd8ff });
  const live = [];
  const top = (p) => max(0, land.y(p.x, p.z));
  const bead = new SphereGeometry(1, 7, 5), m4 = new Matrix4(), at = new Vector3(), q4 = new Quaternion(), size = new Vector3(1.4, 2.1, 1.4);
  const rnd = (n) => { const u = sin(n * 91.7) * 43758.5; return u - Math.floor(u); };
  function trail(path) { // yere düşen damlalar birikir: çok yağan yerde sık, az yağan yerde seyrek
    const spots = [], steps = [];
    for (let i = 1; i < path.length; i++) {
      const b = path[i], count = b.h > 0 ? min(9, Math.round(b.drop * 230)) : 0;
      for (let k = 0; k < count; k++) { const x = b.x + (rnd(i * 13 + k) - 0.5) * 34, z = b.z + (rnd(i * 29 + k * 7) - 0.5) * 6; spots.push([x, max(0, land.y(x, z)) + 2.4, z]); }
      steps.push(spots.length);
    }
    const mesh = new InstancedMesh(bead, wet, max(1, spots.length)); spots.forEach((p, i) => mesh.setMatrixAt(i, m4.compose(at.set(...p), q4, size))); mesh.count = 0; mesh.frustumCulled = false; return { mesh, steps };
  }
  function send(x, z, w, instant) {
    const { path, here } = L.cloud(w, x, z), cloud = new Group();
    for (const [dx, dy, dz, r] of [[0, 0, 0, 1], [-0.95, -0.15, 0.2, 0.7], [0.95, -0.12, -0.15, 0.74], [0.25, 0.35, 0.55, 0.62], [-0.3, 0.2, -0.6, 0.66]]) { const m = new Mesh(puff, dark); m.position.set(dx, dy, dz); m.scale.set(r, r * 0.7, r); cloud.add(m); }
    const n = 80, rain = new BufferGeometry(); rain.setAttribute('position', new BufferAttribute(new Float32Array(n * 6), 3));
    const lines = new LineSegments(rain, drops); lines.frustumCulled = false;
    const mark = trail(path); group.add(cloud, lines, mark.mesh);
    // bulut tepelerin üstünden geçer: yüksekliği çevresindeki en yüksek noktaya göre yumuşar
    const high = path.map((_, i) => { let h = 0; for (let k = max(0, i - 8); k <= min(path.length - 1, i + 8); k++) h = max(h, top(path[k]) - abs(k - i) * 2.5); return h + 42; });
    const sea = path.findIndex((p) => p.h > 0), o = { path, here, cloud, lines, mark, high, t: instant ? 1e3 : 0, start: max(0, sea - 10) };
    live.push(o); tick(o, 0); return o;
  }
  function tick(o, dt) {
    o.t += dt;
    const step = 6, k = min(o.path.length - 1, o.start + o.t * SPEED / step), i = k | 0, j = min(o.path.length - 1, i + 1), f = k - i, a = o.path[i], b = o.path[j];
    const water = a.water + (b.water - a.water) * f, r = 6 + 17 * sqrt(water), y = o.high[i] + (o.high[j] - o.high[i]) * f, x = a.x, z = a.z + (b.z - a.z) * f, done = k >= o.path.length - 1;
    o.cloud.visible = !done; o.cloud.position.set(x, y, z); o.cloud.scale.setScalar(r);
    const wetNow = min(1, a.drop / 0.028), count = done || a.h <= 0 ? 0 : Math.round(80 * wetNow), p = o.lines.geometry.attributes.position, ground = top({ x, z });
    for (let n = 0; n < count; n++) {
      const u = sin(n * 12.9) * 43758.5, v = sin(n * 78.2) * 12543.1, dx = (u - Math.floor(u) - 0.5) * r * 1.9, dz = (v - Math.floor(v) - 0.5) * r * 1.4;
      const fall = (o.t * 1.9 + n * 0.137) % 1, len = max(8, y - ground), top1 = y - 4 - fall * (len - 4);
      p.setXYZ(n * 2, x + dx, top1, z + dz); p.setXYZ(n * 2 + 1, x + dx, max(ground, top1 - 6), z + dz);
    }
    p.needsUpdate = true; o.lines.geometry.setDrawRange(0, count * 2);
    o.mark.mesh.count = i ? o.mark.steps[i - 1] : 0;
  }
  return {
    send, tick: (dt) => live.forEach((o) => tick(o, dt)),
    clear() { for (const o of live.splice(0)) { group.remove(o.cloud, o.lines, o.mark.mesh); o.lines.geometry.dispose(); o.mark.mesh.dispose(); } },
    dispose() { this.clear(); stage.remove(group); puff.dispose(); bead.dispose(); for (const m of [dark, wet, drops]) m.dispose(); },
  };
}
