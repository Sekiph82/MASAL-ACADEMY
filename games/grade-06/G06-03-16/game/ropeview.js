// İp bölümlerinin çizimi (fizik rope.js'te). Sahne 1150 genişliğinde, ekranın ortasında.
(() => {
  const TAU = Math.PI * 2;
  function cord(g, pts) {
    if (pts.length < 2) return;
    g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length - 1; i++) g.quadraticCurveTo(pts[i].x, pts[i].y, (pts[i].x + pts[i + 1].x) / 2, (pts[i].y + pts[i + 1].y) / 2);
    g.lineTo(pts.at(-1).x, pts.at(-1).y);
    g.strokeStyle = '#3a2412'; g.lineWidth = 10; g.stroke();
    g.strokeStyle = '#d9a85c'; g.lineWidth = 6; g.stroke();
    g.strokeStyle = '#8a5f2c'; g.setLineDash([3, 8]); g.stroke(); g.setLineDash([]);
  }
  function star(g, x, y, r, got) {
    g.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.48 : r; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); }
    g.closePath();
    g.fillStyle = got ? '#ffd23c' : 'rgba(255,244,220,.9)'; g.fill(); g.lineWidth = 4; g.strokeStyle = got ? '#8a5f00' : '#c9913a'; g.stroke();
  }
  /** o: { w, x0, img, ready, label(slot), word, pose, now, reduced, trail, cue } */
  function draw(g, o) {
    const { w, x0 } = o, R = window.KF_ROPE, now = o.reduced ? 0 : o.now / 1000;
    g.save(); g.translate(x0, 0);
    for (const a of w.autos) {
      g.setLineDash([10, 12]); g.lineWidth = 4; g.strokeStyle = 'rgba(255,244,220,.75)'; g.beginPath(); g.arc(a.x, a.y, a.r, now * 0.4, now * 0.4 + TAU); g.stroke(); g.setLineDash([]);
      g.fillStyle = '#c9913a'; g.beginPath(); g.arc(a.x, a.y, 17, 0, TAU); g.fill(); g.strokeStyle = '#fff4dc'; g.lineWidth = 4; g.stroke();
    }
    for (const s of w.stars) if (!s.got) star(g, s.x, s.y + Math.sin(now * 2.4 + s.x) * 3, 22, false);
    for (const f of w.bellows) {
      const k = f.puff < 0 ? 1 : Math.min(1, (w.t - f.puff) / 40), i = o.img('koruk');
      g.save(); g.translate(f.x, f.y); g.scale(f.dir * (1 - (1 - k) * 0.18), 1);
      g.fillStyle = 'rgba(30,20,12,.55)'; g.beginPath(); g.arc(0, 0, 78, 0, TAU); g.fill(); g.strokeStyle = '#ffd23c'; g.lineWidth = 4; g.stroke();
      if (o.ready(i)) { const s = 150 / i.naturalWidth; g.drawImage(i, -75, -i.naturalHeight * s / 2, 150, i.naturalHeight * s); }
      if (k < 1) { g.strokeStyle = `rgba(230,245,255,${1 - k})`; g.lineWidth = 7; g.lineCap = 'round'; for (const dy of [-28, 0, 28]) { g.beginPath(); g.moveTo(90 + k * 120, dy); g.lineTo(150 + k * 160, dy * 1.5); g.stroke(); } }
      g.restore();
    }
    // Yutak
    const near = o.pose === 'bekle' && w.near ? 'ac' : o.pose, y = w.mouth.y, i = o.img(`yutak-${near}`);
    if (o.ready(i)) { const h = 190, k = h / i.naturalHeight, b = o.reduced ? 0 : Math.sin(now * 3) * 2; g.drawImage(i, w.mouth.x - i.naturalWidth * k / 2, y - 76 + b, i.naturalWidth * k, h - b); }
    // ipler
    for (const r of w.ropes) {
      const c = w.crates[r.c], end = { x: c.x, y: c.y - 30 };
      if (r.on) cord(g, [{ x: r.ax, y: r.ay }, ...r.pts, end]);
      else {
        const fade = 1 - Math.max(0, (w.t - r.cutTime - 60) / 90);
        if (fade > 0) { g.globalAlpha = fade; cord(g, [{ x: r.ax, y: r.ay }, ...r.pts.slice(0, r.cutAt)]); if (c.state === 'on') cord(g, [...r.pts.slice(r.cutAt), end]); g.globalAlpha = 1; }
      }
      g.fillStyle = '#c9913a'; g.beginPath(); g.arc(r.ax, r.ay, 13, 0, TAU); g.fill(); g.strokeStyle = '#3a2412'; g.lineWidth = 3; g.stroke();
    }
    // kasalar
    for (const c of w.crates) {
      if (c.state !== 'on') continue;
      g.globalAlpha = c.locked ? 0.35 : 1;
      const text = o.label(c.i), R0 = R.CRATE_R;
      g.font = '600 40px KF, system-ui'; const bw = Math.max(R0 * 2, g.measureText(text).width + 34), bh = 74;
      g.save(); g.translate(c.x, c.y); g.rotate(Math.max(-0.35, Math.min(0.35, (c.x - c.px) * 0.05)));
      g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.roundRect(-bw / 2 + 2, -bh / 2 + 8, bw, bh, 14); g.fill(); // tuval gölgesi yavaş: düz gölge
      const gr = g.createLinearGradient(0, -bh / 2, 0, bh / 2); gr.addColorStop(0, '#f2d9a6'); gr.addColorStop(1, '#c99655');
      g.fillStyle = gr; g.beginPath(); g.roundRect(-bw / 2, -bh / 2, bw, bh, 14); g.fill();
      g.strokeStyle = '#7a5327'; g.lineWidth = 5; g.stroke();
      g.fillStyle = '#2b1c14'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 0, 2);
      g.restore(); g.globalAlpha = 1;
    }
    for (const b of w.bubbles) {
      if (b.popped) continue;
      const c = b.crate === null ? b : w.crates[b.crate], r = R.BUBBLE_R + Math.sin(now * 3) * 2;
      const gr = g.createRadialGradient(c.x - 20, c.y - 24, 6, c.x, c.y, r); gr.addColorStop(0, 'rgba(255,255,255,.5)'); gr.addColorStop(0.35, 'rgba(160,220,255,.12)'); gr.addColorStop(1, 'rgba(160,220,255,.34)');
      g.fillStyle = gr; g.beginPath(); g.arc(c.x, c.y, r, 0, TAU); g.fill(); g.strokeStyle = 'rgba(220,245,255,.9)'; g.lineWidth = 3; g.stroke();
    }
    // kelime tabelası
    g.font = '600 40px KF, system-ui'; const tw = g.measureText(o.word).width + 40;
    g.fillStyle = '#16655f'; g.beginPath(); g.roundRect(24, 126, tw, 62, 16); g.fill(); g.strokeStyle = '#c9913a'; g.lineWidth = 5; g.stroke();
    g.fillStyle = '#fff'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(o.word, 44, 159);
    if (w.jam) { // kural dünyada görünür: kapalı ağzın üstünde tabela
      g.font = '600 46px KF, system-ui'; const jw = g.measureText(o.jam).width + 56, jx = w.mouth.x - jw / 2, jy = w.mouth.y - 200;
      g.fillStyle = '#b3261e'; g.beginPath(); g.roundRect(jx, jy, jw, 76, 18); g.fill(); g.strokeStyle = '#fff4dc'; g.lineWidth = 6; g.stroke();
      g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText(o.jam, w.mouth.x, jy + 40); g.textAlign = 'left';
    }
    w.stars.forEach((s, k) => star(g, 44 + k * 44, 216, 17, s.got));
    if (o.cue) { // ilk bölüm: parmak ipin üstünden geçsin
      const r = w.ropes[0], c = w.crates[r.c], mx = (r.ax + c.x) / 2, my = (r.ay + c.y) / 2, k = (now * 0.8) % 1.4;
      const x = mx - 70 + Math.min(1, k) * 140;
      g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 6; g.setLineDash([8, 10]); g.beginPath(); g.moveTo(mx - 70, my); g.lineTo(mx + 70, my); g.stroke(); g.setLineDash([]);
      g.fillStyle = 'rgba(255,220,90,.9)'; g.beginPath(); g.arc(x, my, 17, 0, TAU); g.fill();
    }
    g.restore();
    // parmak izi
    for (let k = 1; k < o.trail.length; k++) {
      const a = o.trail[k - 1], b = o.trail[k], age = (o.now - b.t) / 220;
      if (age >= 1) continue;
      g.strokeStyle = `rgba(255,255,255,${1 - age})`; g.lineCap = 'round'; g.lineWidth = 10 * (1 - age) + 1; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke();
    }
  }
  window.KF_ROPEVIEW = { draw };
})();
