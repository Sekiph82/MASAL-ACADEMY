// Transfer ve sınav kâğıdı: ölçüler çizimden okunur, bayrak çizimdeki suya dikilir. Dış bağımlılık yok.
(() => {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  function node(parent, tag, attrs, text) {
    const e = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
    if (text !== undefined) e.textContent = text;
    parent.append(e); return e;
  }
  const Y = v => 300 - v * 1.62;
  const ink = '#10364b';
  // Cisim çizimleri tek renk ve kontur dilini paylaşır.
  const SHAPES = {
    seal: g => { node(g, 'circle', { r: 25, fill: '#d98f56', stroke: ink, 'stroke-width': 4 }); node(g, 'path', { d: 'M0-14 4-4 14-4 6 3 9 14 0 7-9 14-6 3-14-4-4-4Z', fill: '#fff1cf' }); },
    oil: g => { node(g, 'path', { d: 'M-34 6Q-30-15 0-14 32-15 35 5 30 17 0 16-31 17-34 6Z', fill: '#f2c230', stroke: ink, 'stroke-width': 4 }); node(g, 'ellipse', { cx: -10, cy: -4, rx: 9, ry: 4, fill: '#fff0a8' }); },
    sensor: g => { node(g, 'rect', { x: -19, y: -27, width: 38, height: 54, rx: 17, fill: '#e96f4c', stroke: ink, 'stroke-width': 4 }); node(g, 'circle', { r: 10, cy: -6, fill: '#bff3f5', stroke: ink, 'stroke-width': 3 }); },
    buoy: g => { node(g, 'path', { d: 'M-28 14 0-28 28 14Q0 26-28 14Z', fill: '#f2683f', stroke: ink, 'stroke-width': 4 }); node(g, 'path', { d: 'M-16-3 16-3 22 6-22 6Z', fill: '#fff6e3' }); },
    solid: g => node(g, 'rect', { x: -24, y: -20, width: 48, height: 40, rx: 5, fill: '#c9d3d8', stroke: ink, 'stroke-width': 4 })
  };
  function cylinder(svg, x, level, base, label, shape, plain, tint = '#37bfe0') {
    const g = node(svg, 'g', { transform: `translate(${x} 0)` });
    node(g, 'rect', { x: 0, y: Y(level), width: 92, height: 300 - Y(level), fill: plain ? '#d3e6ee' : tint });
    node(g, 'path', { d: `M0 ${Y(level) - 6}Q6 ${Y(level)} 16 ${Y(level)}H76Q86 ${Y(level)} 92 ${Y(level) - 6}V${Y(level) + 3}H0Z`, fill: plain ? '#d3e6ee' : tint });
    node(g, 'path', { d: `M4 ${Y(level)}H88`, stroke: ink, 'stroke-width': 2 });
    if (shape) { const o = node(g, 'g', { transform: 'translate(62 268) scale(.86)' }); shape(o); }
    node(g, 'path', { d: 'M0 26V300H92V26', fill: 'none', stroke: ink, 'stroke-width': 5, 'stroke-linejoin': 'round' });
    for (let v = 0; v <= 160; v += 10) {
      node(g, 'path', { d: `M0 ${Y(v)}H${v % 20 ? 13 : 24}`, stroke: ink, 'stroke-width': 3 });
      if (v % 20 === 0) node(g, 'text', { x: -9, y: Y(v) + 7, 'text-anchor': 'end', 'font-size': 20, fill: ink }, v);
    }
    node(g, 'text', { x: 46, y: 332, 'text-anchor': 'middle', 'font-size': 21, fill: ink }, label);
  }
  window.SINK_SHEET = {
    render(root, { q, s, t, exam, button }) {
      root.replaceChildren(); root.className = exam ? 'exam' : 'field'; root.dataset.obj = q.obj;
      const el = (p, tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; p.append(e); return e; };
      const top = el(root, 'div', 'story');
      el(top, 'p', '', q.cue);
      el(top, 'b', 'mass', 'm = ' + q.m + ' g');
      const row = el(root, 'div', 'figure');
      const two = q.initial > 0;
      const svg = node(row, 'svg', { viewBox: `0 0 ${two ? 330 : 190} 345`, class: 'tubes', role: 'img', 'aria-label': 'Dereceli silindir, cm³' });
      const shape = SHAPES[q.obj];
      if (two) { cylinder(svg, 52, q.initial, 0, 'Önce', null, exam); cylinder(svg, 220, q.initial + q.v, 0, 'Sonra', shape, exam); }
      else cylinder(svg, 62, q.v, 0, q.obj === 'oil' ? 'Yağın hacmi' : 'Taşan su', null, exam, q.obj === 'oil' ? '#f2c230' : undefined);
      node(svg, 'text', { x: two ? 330 : 190, y: 17, 'text-anchor': 'end', 'font-size': 19, fill: ink }, 'cm³');
      const pool = el(row, 'div', 'pool');
      const place = s.step === 'observe' ? (s.way === 'load' ? 'stay' : q.result) : s.way === 'load' ? s.trial : s.flag;
      const body = node(pool, 'svg', { viewBox: '-40 -34 80 68', class: 'body at-' + (place || 'hand') + (s.step === 'observe' ? ' moved' : '') });
      if (!place) node(body, 'path', { d: 'M0-34V-16', stroke: ink, 'stroke-width': 3 });
      shape(body);
      for (const p of ['float', 'stay', 'sink']) {
        el(pool, 'i', 'depth ' + p);
        if (s.step === 'verdict') { const b = button(pool, 'flag-' + p, '⚑ ' + t(p), 'flag ' + p + (s.flag === p ? ' picked' : '')); b.setAttribute('aria-pressed', String(s.flag === p)); }
      }
    }
  };
})();
