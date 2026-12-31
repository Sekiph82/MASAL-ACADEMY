// Kâğıt kâşif haritası: kodla çizilir; ağaçlar, dal, kütük ve yuva dünyayla aynı veriden gelir.
import { limbAxis } from './forest/world.js';
import { places, toMap, logPoint, MAP } from './places.js';

const INK = '#4d3820', PAPER = '#eddfba';

export function mapView({ el, trees, log, say, t }) {
  const sheet = el.querySelector('.sheet'), canvas = el.querySelector('canvas'), names = el.querySelector('.names'), card = el.querySelector('.name-card');
  const list = places(log);
  // ad düğmeleri yerlerin yanında; çizgiyle yere bağlanır
  const OFFSET = { nest: [-2.6, 2.4], branch: [2.2, 2.8], log: [-2.4, -2.6] };
  let picked = '';
  for (const p of list) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'place'; b.lang = 'en'; b.textContent = p.name; b.dataset.place = p.id;
    b.addEventListener('click', () => { picked = p.name; card.hidden = false; card.querySelector('b').textContent = p.name; say(p.name, .8); });
    names.append(b);
  }
  card.querySelector('button').addEventListener('click', () => say(picked, .65));

  function draw(state) {
    const w = sheet.clientWidth, h = sheet.clientHeight, d = Math.min(2, devicePixelRatio || 1);
    canvas.width = w * d; canvas.height = h * d;
    const c = canvas.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0);
    const P = (q) => toMap(q, w, h), unit = w / (MAP.x1 - MAP.x0);
    let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    c.fillStyle = PAPER; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(120,88,40,${.03 + rnd() * .07})`; c.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2.5, 1 + rnd() * 2.5); }
    const edge = c.createRadialGradient(w / 2, h / 2, h * .3, w / 2, h / 2, w * .66); edge.addColorStop(0, 'rgba(120,80,30,0)'); edge.addColorStop(1, 'rgba(120,80,30,.35)'); c.fillStyle = edge; c.fillRect(0, 0, w, h);
    c.strokeStyle = INK; c.lineWidth = 2; c.strokeRect(9, 9, w - 18, h - 18); c.lineWidth = 1; c.strokeRect(14, 14, w - 28, h - 28);

    if (state.glow) {
      const [gx, gy] = P(state.glow.at), r = state.glow.r * unit, g = c.createRadialGradient(gx, gy, r * .2, gx, gy, r);
      g.addColorStop(0, 'rgba(255,170,30,.55)'); g.addColorStop(.75, 'rgba(255,170,30,.3)'); g.addColorStop(1, 'rgba(255,170,30,0)'); c.fillStyle = g; c.beginPath(); c.arc(gx, gy, r, 0, 7); c.fill();
    }
    // ağaçlar (dünyadaki yerlerinde)
    for (const tree of trees) {
      const [x, y] = P([tree.x, tree.y]); if (x < 24 || y < 24 || x > w - 24 || y > h - 24 || (x < 290 && y < 96)) continue;
      const r = (tree.kind < 3 ? .48 : .2) * unit * tree.s;
      c.beginPath(); for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.PI * 2, k = r * (i % 2 ? 1.16 : .92); c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * k, y + Math.sin(a) * k); }
      c.closePath(); c.fillStyle = 'rgba(96,122,58,.34)'; c.fill(); c.lineWidth = 1.2; c.strokeStyle = 'rgba(62,80,36,.8)'; c.stroke();
      c.fillStyle = INK; c.beginPath(); c.arc(x, y, Math.max(1.5, r * .16), 0, 7); c.fill();
    }
    const line = (pts, width, colour) => { c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = width; c.strokeStyle = colour; c.beginPath(); pts.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](...P(q))); c.stroke(); };
    // devrik kütük
    const logLine = Array.from({ length: 12 }, (_, i) => logPoint(log, i / 11 * 3.4));
    line(logLine, unit * .30, INK); line(logLine, unit * .18, '#a9773f');
    // yuva ağacı ve uzun dal
    const [nx, ny] = P([0, 0]);
    c.beginPath(); c.arc(nx, ny, unit * .62, 0, 7); c.fillStyle = '#8a6238'; c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke();
    c.beginPath(); c.arc(nx + unit * .16, ny, unit * .26, 0, 7); c.fillStyle = '#2e2112'; c.fill();
    const limb = Array.from({ length: 20 }, (_, i) => limbAxis(.4 + i / 19 * 4.3));
    line(limb, unit * .24, INK); line(limb, unit * .13, '#6f8b3c');
    // yer adlarının çizgileri ve düğmeleri
    for (const p of list) {
      const [x, y] = P(p.at), [lx, ly] = P([p.at[0] + OFFSET[p.id][0], p.at[1] + OFFSET[p.id][1]]);
      c.setLineDash([5, 4]); c.lineWidth = 1.6; c.strokeStyle = INK; c.beginPath(); c.moveTo(x, y); c.lineTo(lx, ly); c.stroke(); c.setLineDash([]);
      c.fillStyle = INK; c.beginPath(); c.arc(x, y, 4, 0, 7); c.fill();
      const b = names.querySelector(`[data-place="${p.id}"]`); b.style.left = `${lx}px`; b.style.top = `${ly}px`;
    }
    // pusula gülü
    const rx = w - 62, ry = h - 66; c.strokeStyle = INK; c.lineWidth = 1.5; c.beginPath(); c.arc(rx, ry, 24, 0, 7); c.stroke();
    c.fillStyle = '#a03a22'; c.beginPath(); c.moveTo(rx, ry - 30); c.lineTo(rx + 7, ry); c.lineTo(rx - 7, ry); c.fill(); c.fillStyle = INK; c.beginPath(); c.moveTo(rx, ry + 30); c.lineTo(rx + 7, ry); c.lineTo(rx - 7, ry); c.fill();
    c.font = '700 17px Figtree, sans-serif'; c.textAlign = 'center'; c.fillText('N', rx, ry - 36);
    // serbest gezide kalan palamutlar
    for (const q of state.acorns || []) { const [x, y] = P(q); c.fillStyle = '#b86a1c'; c.beginPath(); c.arc(x, y, 7, 0, 7); c.fill(); c.lineWidth = 1.5; c.strokeStyle = INK; c.stroke(); }
    // sen: yerin ve baktığın yön
    const clampTo = (v, hi) => Math.min(hi - 24, Math.max(24, v));
    let [ux, uy] = P(state.you); ux = clampTo(ux, w); uy = clampTo(uy, h);
    const a = Math.atan2(-state.dir[1], state.dir[0]);
    c.save(); c.translate(ux, uy); c.rotate(a);
    c.beginPath(); c.moveTo(19, 0); c.lineTo(-11, -12); c.lineTo(-5, 0); c.lineTo(-11, 12); c.closePath(); c.fillStyle = '#d63a22'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = '#fff6e0'; c.stroke(); c.restore();
    c.font = '800 18px Figtree, sans-serif'; c.textAlign = 'center'; c.lineWidth = 4; c.strokeStyle = PAPER; c.strokeText(t('map.you'), ux, uy + 34); c.fillStyle = '#8f2414'; c.fillText(t('map.you'), ux, uy + 34);
    el.dataset.you = state.you.map((v) => v.toFixed(2)).join(',');
  }
  return { draw, open(state) { el.hidden = false; card.hidden = true; draw(state); }, close() { el.hidden = true; } };
}
