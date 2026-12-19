// Pizza İmparatorluğu 3D görünüm: kesir doğruluğu kameradan bağımsız mı? (WebGL gerekmez; yalnız kamera/geometri matematiği)
import { describe, expect, it } from 'vitest';
// @ts-expect-error — oyun paketi düz JS modülü
import * as V from '../../../games/grade-06/G06-01-07/game/view3d.js';
// @ts-expect-error — oyun paketi düz JS modülü
import * as THREE from '../../../games/grade-06/G06-01-07/game/assets/three/three.module.js';

// main.js'teki sliceAngle ile birebir aynı (görünüm ikisini de aynı fonksiyonla çağırır)
const sliceAngle = (n: number, i: number, unequal: boolean) => {
  if (!unequal) return [(-Math.PI / 2) + (i * 2 * Math.PI) / n, (-Math.PI / 2) + ((i + 1) * 2 * Math.PI) / n];
  const w = Array.from({ length: n }, (_, k) => 1 + ((k * 7) % 5) * 0.35);
  const tot = w.reduce((a, b) => a + b, 0);
  let a0 = -Math.PI / 2;
  for (let k = 0; k < i; k++) a0 += (w[k] / tot) * 2 * Math.PI;
  return [a0, a0 + (w[i] / tot) * 2 * Math.PI];
};

const area = (pts: { x: number; y: number }[]) => Math.abs(pts.reduce((s, p, k) => { const q = pts[(k + 1) % pts.length]; return s + p.x * q.y - q.x * p.y; }, 0)) / 2;

function screenAreas(n: number, unequal: boolean, tray: boolean, W = 1400, H = 876) {
  const cam = V.makeCamera();
  V.fitCamera(cam, { x: 0, y: 0, w: W * 0.64, h: H - 154 }, W, H);
  const center = V.toWorld(355, 640); // birim 4 alt pizza konumu
  const r = 1.35;
  const out: number[] = [], plane: number[] = [];
  for (let i = 0; i < n; i++) {
    const pts = V.sliceShape(n, i, unequal, tray, sliceAngle).getPoints();
    plane.push(area(pts));
    const scr = pts.map((p: { x: number; y: number }) => V.projectTo(cam, new THREE.Vector3(center.x + p.x * r, 0.24, center.z + p.y * r), W, H));
    out.push(area(scr));
  }
  return { out, plane };
}

describe('Pizza 3D görünüm — kesir doğruluğu', () => {
  it('eş kesimlerde her dilimin EKRAN alanı eşit (ortografik izdüşüm afin)', () => {
    for (const n of [2, 3, 4, 5, 6, 8, 9, 10, 12]) {
      const { out } = screenAreas(n, false, false);
      const m = out.reduce((a, b) => a + b) / n;
      for (const a of out) expect(Math.abs(a - m) / m).toBeLessThan(1e-4); // ≤ %0,01 (kayan nokta)
    }
  });
  it('tepside (şerit) eş kesimler ekranda eşit', () => {
    for (const n of [2, 3, 4, 6, 12]) {
      const { out } = screenAreas(n, false, true);
      const m = out.reduce((a, b) => a + b) / n;
      for (const a of out) expect(Math.abs(a - m) / m).toBeLessThan(1e-4); // ≤ %0,01 (kayan nokta)
    }
  });
  it('eş olmayan kesimde ekran alan oranları düzlemdeki oranlarla aynı (görünüm eşitsizliği büyütmez/gizlemez)', () => {
    for (const n of [6, 8, 12]) {
      const { out, plane } = screenAreas(n, true, false);
      const so = out.reduce((a, b) => a + b), sp = plane.reduce((a, b) => a + b);
      out.forEach((a, i) => expect(Math.abs(a / so - plane[i] / sp)).toBeLessThan(1e-4));
      expect(Math.max(...out) / Math.min(...out)).toBeGreaterThan(1.3);
    }
  });
  it('dilim alanı açıyla orantılı (96 parçalı yay, %0,2 içinde)', () => {
    const { plane } = screenAreas(4, false, false);
    for (const a of plane) expect(Math.abs(a - Math.PI / 4) / (Math.PI / 4)).toBeLessThan(0.002);
  });
});
