// Resimli kâşif haritası. Simgeler çizim (game/art), konumlar dünyayla aynı veriden (places.js, world.js).
import { limbAxis } from './forest/world.js';
import { PATHS, TREES, route } from './course.js';
import { places, toMap, logPoint, riverY, RIVER, MAP } from './places.js';

const INK = '#4d3820', PAPER = '#eddfba';
const NAMES = ['nest', 'oak', 'tree', 'bush', 'log', 'branch', 'shrooms', 'rose'];

export function mapView({ el, trees, log, say, t }) {
  const sheet = el.querySelector('.sheet'), canvas = el.querySelector('canvas'), names = el.querySelector('.names'), card = el.querySelector('.name-card');
  const list = places(log);
  const art = {}; let last = null;
  for (const n of NAMES) { const i = new Image(); i.onload = () => { if (last && !el.hidden) draw(last); }; i.src = `art/map_${n}.webp`; art[n] = i; }
  // ad düğmeleri yerlerin yanında; çizgiyle yere bağlanır
  const OFFSET = { nest: [-3.6, -2.6], log: [3.2, 2.4], river: [-3.4, -1.6], tent: [2.8, 1.4] };
  let picked = '';
  for (const p of list) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'place'; b.lang = 'en'; b.textContent = p.name; b.dataset.place = p.id;
    b.addEventListener('click', () => { picked = p.name; card.hidden = false; card.querySelector('b').textContent = p.name; say(p.name, .8); });
    names.append(b);
  }
  card.querySelector('button').addEventListener('click', () => say(picked, .65));
  el.querySelector('.map-clue button').addEventListener('click', () => say(el.querySelector('.map-clue p').textContent, .92));

  function draw(state) {
    last = state;
    const w = sheet.clientWidth, h = sheet.clientHeight, d = Math.min(2, devicePixelRatio || 1);
    canvas.width = w * d; canvas.height = h * d;
    const c = canvas.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0);
    const P = (q) => toMap(q, w, h), unit = w / (MAP.x1 - MAP.x0);
    let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const sprite = (n, x, y, size, angle = 0) => { const i = art[n]; if (!i.complete || !i.naturalWidth) return; const k = size / i.naturalWidth; c.save(); c.translate(x, y); c.rotate(angle); c.drawImage(i, -size / 2, -i.naturalHeight * k / 2, size, i.naturalHeight * k); c.restore(); };
    // kâğıt
    c.fillStyle = PAPER; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 1400; i++) { c.fillStyle = `rgba(120,88,40,${.03 + rnd() * .07})`; c.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2.5, 1 + rnd() * 2.5); }
    // orman zemini lekeleri
    for (let i = 0; i < 70; i++) { const x = rnd() * w, y = rnd() * h, r = unit * (.6 + rnd() * 1.4), g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(120,140,60,.20)'); g.addColorStop(1, 'rgba(120,140,60,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
    const edge = c.createRadialGradient(w / 2, h / 2, h * .3, w / 2, h / 2, w * .66); edge.addColorStop(0, 'rgba(120,80,30,0)'); edge.addColorStop(1, 'rgba(120,80,30,.35)'); c.fillStyle = edge; c.fillRect(0, 0, w, h);
    // dere (dünyadaki yol)
    const line = (pts, width, colour) => { c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = width; c.strokeStyle = colour; c.beginPath(); pts.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](...P(q))); c.stroke(); };
    const river = Array.from({ length: 90 }, (_, i) => { const x = RIVER.x0 + (RIVER.x1 - RIVER.x0) * i / 89; return [x, riverY(x)]; });
    line(river, unit * (RIVER.width + .22), '#8a7146'); line(river, unit * RIVER.width, '#6fa8bd'); line(river, unit * RIVER.width * .55, '#8cc3d2');
    // su dalgaları (yol çizgisi gibi görünmesin)
    c.lineWidth = 2; c.strokeStyle = '#eaf6f8';
    for (let i = 3; i < 88; i += 3) { const [x, y] = P([river[i][0], river[i][1] + ((i % 2) - .5) * .5]); c.beginPath(); c.arc(x - 7, y, 7, .25, Math.PI - .25); c.arc(x + 6, y, 7, Math.PI - .25, .25, true); c.stroke(); }
    // küçük bitkiler ve mantarlar (süs; yer adı taşımaz)
    for (let i = 0; i < 46; i++) { const q = [MAP.x0 + rnd() * (MAP.x1 - MAP.x0), MAP.y0 + rnd() * (MAP.y1 - MAP.y0)]; if (Math.abs(q[1] - riverY(q[0])) < 1 || Math.hypot(q[0] - 2, q[1]) < 3.2) continue; const [x, y] = P(q); sprite(i % 4 ? 'bush' : 'shrooms', x, y, unit * (i % 4 ? .95 : .75)); }
    if (state.glow) {
      const [gx, gy] = P(state.glow.at), r = state.glow.r * unit, g = c.createRadialGradient(gx, gy, r * .2, gx, gy, r);
      g.addColorStop(0, 'rgba(255,170,30,.6)'); g.addColorStop(.75, 'rgba(255,170,30,.35)'); g.addColorStop(1, 'rgba(255,170,30,0)'); c.fillStyle = g; c.beginPath(); c.arc(gx, gy, r, 0, 7); c.fill();
    }
    // ağaçlar (dünyadaki yerlerinde; yukarıdakiler önce)
    for (const tree of trees.slice().sort((a, b) => b.y - a.y)) {
      if (tree.home) continue;
      const [x, y] = P([tree.x, tree.y]); if (x < -20 || y < -20 || x > w + 20 || y > h + 20) continue;
      const big = tree.kind < 3, size = unit * (big ? 1.7 : .9) * tree.s;
      sprite(big ? 'oak' : 'tree', x, y - size * .28, size);
    }
    // yaşlı meşe (yuva ağacı): en büyük ağaç; kovuğunun ağzı sağa bakar, «arkası» bu yüzden sol yanıdır
    const [nx, ny] = P([0, 0]);
    sprite('nest', nx, ny - unit * 1.2, unit * 4.6);
    c.font = '800 18px Atkinson, sans-serif'; c.textAlign = 'left'; c.lineWidth = 5; c.strokeStyle = PAPER; c.strokeText(t('map.oakFront'), nx + unit * 2.6, ny + unit * 1.5); c.fillStyle = INK; c.fillText(t('map.oakFront'), nx + unit * 2.6, ny + unit * 1.5); c.textAlign = 'center';
    // çadır: ormandaki gibi üçgen bir çadır
    const [tx, ty] = P(places(log).find((p) => p.id === 'tent').at), k = unit * 1.15;
    const tri = (pts, fill) => { c.beginPath(); pts.forEach(([a, b], i) => c[i ? 'lineTo' : 'moveTo'](tx + a * k, ty + b * k)); c.closePath(); c.fillStyle = fill; c.fill(); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke(); };
    tri([[-1.1, .35], [0, -1.15], [1.1, .35]], '#d9772f'); tri([[-.34, .35], [0, -.55], [.34, .35]], '#5a3314');
    // sincabın dal yolları: kahverengi çizgi, boşluk olan yerde kesik; uçlarında büyük ağaçlar
    for (const key of Object.keys(PATHS)) {
      if (!state.gaps) line(PATHS[key].near, unit * .34, '#7a5a34');
      line(PATHS[key].far, unit * .34, '#7a5a34');
      const [a, b] = [route(key)[PATHS[key].near.length - 1], route(key)[PATHS[key].near.length]];
      if (!state.gaps) { c.setLineDash([3, 5]); line([a, b], 3, '#8f2414'); c.setLineDash([]); }
    }
    for (const tree of Object.values(TREES)) { const [x, y] = P(tree.at); sprite('oak', x, y - unit * .5, unit * 2.6); c.fillStyle = INK; c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill(); }
    // uzun dal ve devrik kütük: gerçek doğrultularında
    const along = (name, a, b, grow) => { const A = P(a), B = P(b), len = Math.hypot(B[0] - A[0], B[1] - A[1]); sprite(name, (A[0] + B[0]) / 2, (A[1] + B[1]) / 2, len * grow, Math.atan2(B[1] - A[1], B[0] - A[0])); };
    along('log', logPoint(log, 3.4), logPoint(log, 0), 1.45);
    along('branch', limbAxis(.7), limbAxis(4.7), 1.12);
    // yer adlarının çizgileri ve düğmeleri
    for (const p of list) {
      const [x, y] = P(p.at), [lx, ly] = P([p.at[0] + OFFSET[p.id][0], p.at[1] + OFFSET[p.id][1]]);
      c.setLineDash([5, 4]); c.lineWidth = 2; c.strokeStyle = INK; c.beginPath(); c.moveTo(x, y); c.lineTo(lx, ly); c.stroke(); c.setLineDash([]);
      c.fillStyle = INK; c.beginPath(); c.arc(x, y, 4.5, 0, 7); c.fill();
      const b = names.querySelector(`[data-place="${p.id}"]`); b.style.left = `${lx}px`; b.style.top = `${ly}px`;
    }
    // pusula gülü
    const rx = w - 66, ry = h - 70; sprite('rose', rx, ry, 92);
    c.font = '800 18px Atkinson, sans-serif'; c.textAlign = 'center'; c.lineWidth = 4; c.strokeStyle = PAPER; c.strokeText('N', rx, ry - 50); c.fillStyle = INK; c.fillText('N', rx, ry - 50);
    c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(9, 9, w - 18, h - 18); c.lineWidth = 1; c.strokeRect(15, 15, w - 30, h - 30);
    // serbest gezide kalan palamutlar
    for (const q of state.acorns || []) { const [x, y] = P(q); c.fillStyle = '#b86a1c'; c.beginPath(); c.arc(x, y, 7, 0, 7); c.fill(); c.lineWidth = 1.5; c.strokeStyle = INK; c.stroke(); }
    // sen: yerin ve baktığın yön
    const clampTo = (v, hi) => Math.min(hi - 24, Math.max(24, v));
    let [ux, uy] = P(state.you); ux = clampTo(ux, w); uy = clampTo(uy, h);
    const a = Math.atan2(-state.dir[1], state.dir[0]);
    c.save(); c.translate(ux, uy); c.rotate(a);
    c.beginPath(); c.moveTo(20, 0); c.lineTo(-12, -13); c.lineTo(-5, 0); c.lineTo(-12, 13); c.closePath(); c.fillStyle = '#d63a22'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#fff6e0'; c.stroke(); c.restore();
    c.font = '800 19px Atkinson, sans-serif'; c.textAlign = 'center'; c.lineWidth = 5; c.strokeStyle = PAPER; c.strokeText(t('map.you'), ux, uy + 36); c.fillStyle = '#8f2414'; c.fillText(t('map.you'), ux, uy + 36);
    el.dataset.you = state.you.map((v) => v.toFixed(2)).join(',');
  }
  return {
    draw,
    open(state) { el.hidden = false; card.hidden = true; const clue = el.querySelector('.map-clue'); clue.hidden = !state.clue; clue.querySelector('p').textContent = state.clue || ''; draw(state); },
    close() { el.hidden = true; },
  };
}
