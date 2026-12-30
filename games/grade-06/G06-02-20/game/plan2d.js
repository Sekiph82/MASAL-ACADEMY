// Güneş Kasabası — 3D açılamazsa: avlunun kuşbakışı planı (kuzey yukarıda, doğu sağda). YALNIZ GÖRÜNÜM.
// Gölge, 3D sahnedeki gibi rules.js'in shadeMap'inden boyanır; düzenek, sonuç ve kişi aynı bilgiden çizilir.
export function create({ canvas }) {
  const R = window.GAME_RULES, G = R.GRID;
  let q = canvas.getContext('2d');
  const shade = document.createElement('canvas'); shade.width = G.nx; shade.height = G.nz;
  const sq = shade.getContext('2d'), img = sq.createImageData(G.nx, G.nz), cells = new Uint8Array(G.nx * G.nz);
  let state = null, time = 10, mood = null, area = { left: 0, top: 0, right: 800, bottom: 500 }, k = 40, ox = 0, oy = 0;
  const faces = new Map();
  const face = (who, pose) => {
    const src = `assets/stand-${who}-${pose}.webp`;
    if (!faces.has(src)) { const i = new Image(); i.onload = () => draw(); i.src = src; faces.set(src, i); }
    return faces.get(src);
  };
  const X = (x) => ox + x * k, Z = (z) => oy + z * k;
  const rect = (x0, z0, x1, z1, fill, line) => { q.fillStyle = fill; q.fillRect(X(x0), Z(z0), (x1 - x0) * k, (z1 - z0) * k); if (line) { q.strokeStyle = line; q.lineWidth = 2; q.strokeRect(X(x0), Z(z0), (x1 - x0) * k, (z1 - z0) * k); } };
  const disc = (x, z, r, fill, line, w = 3) => { q.beginPath(); q.arc(X(x), Z(z), r * k, 0, 7); if (fill) { q.fillStyle = fill; q.fill(); } if (line) { q.strokeStyle = line; q.lineWidth = w; q.stroke(); } };
  const text = (s, x, z, size = 16, color = '#23304a') => { q.font = `bold ${size}px system-ui, sans-serif`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.lineWidth = 4; q.strokeStyle = 'rgba(255,250,240,.9)'; q.strokeText(s, X(x), Z(z)); q.fillStyle = color; q.fillText(s, X(x), Z(z)); };

  // Düzenek simgeleri (birim: metre; merkez x,z).
  function device(kind, x, z, s = 1) {
    if (kind === 'panel') {
      rect(x - 0.8 * s, z - 0.55 * s, x + 0.8 * s, z + 0.55 * s, '#1c4cb4', '#dfe7f2');
      q.strokeStyle = '#dfe7f2'; q.lineWidth = 1.5; q.beginPath();
      for (const i of [-0.4, 0, 0.4]) { q.moveTo(X(x + i * s), Z(z - 0.55 * s)); q.lineTo(X(x + i * s), Z(z + 0.55 * s)); }
      q.moveTo(X(x - 0.8 * s), Z(z)); q.lineTo(X(x + 0.8 * s), Z(z)); q.stroke();
    } else if (kind === 'isitici') {
      rect(x - 0.75 * s, z - 0.45 * s, x + 0.75 * s, z + 0.6 * s, '#eef3f8', '#8c99a8');
      for (let i = 0; i < 6; i++) rect(x + (-0.65 + i * 0.23) * s, z - 0.4 * s, x + (-0.5 + i * 0.23) * s, z + 0.55 * s, '#2756b8');
      rect(x - 0.85 * s, z - 0.7 * s, x + 0.85 * s, z - 0.4 * s, '#c9d2dc', '#6b7786');
    } else if (kind === 'ocak') {
      disc(x, z, 0.75 * s, '#e8eef4', '#8c99a8'); disc(x, z, 0.5 * s, null, '#b9c4d1', 2);
      disc(x, z, 0.26 * s, '#d94a2e', '#7c2414', 2);
    } else if (kind === 'aku') {
      rect(x - 0.33 * s, z - 0.3 * s, x + 0.33 * s, z + 0.3 * s, '#2f9e6f', '#14503a');
      rect(x - 0.2 * s, z - 0.4 * s, x - 0.06 * s, z - 0.3 * s, '#f0c25a'); rect(x + 0.06 * s, z - 0.4 * s, x + 0.2 * s, z - 0.3 * s, '#f0c25a');
    }
  }
  function lamp(x, z, on) { if (on) { disc(x, z, 1.3, 'rgba(255,196,64,.45)'); disc(x, z, 0.6, 'rgba(255,224,120,.8)'); } disc(x, z, 0.22, on ? '#ffe45a' : '#e8e2cc', '#2f3a4a'); }

  function draw() {
    if (!state) return;
    const { job, build, res, rings } = state;
    const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight, pr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(w * pr)) canvas.width = Math.round(w * pr);
    if (canvas.height !== Math.round(h * pr)) canvas.height = Math.round(h * pr);
    q.setTransform(pr, 0, 0, pr, 0, 0);
    const night = time >= 18.4, up = R.sunDir(time)[1] > 0.02;
    q.fillStyle = night ? '#26345e' : '#a9d96f'; q.fillRect(0, 0, w, h);
    // plan alanı: x −8.2…8.2, z −5…5.6
    const aw = area.right - area.left, ah = area.bottom - area.top;
    k = Math.max(20, Math.min(aw / 16.6, ah / 10.8)); ox = area.left + aw / 2; oy = area.top + ah / 2 - 0.3 * k;
    for (const s of job.spots) if (!s.roof) disc(s.p[0], s.p[2], 1.3, '#e6cd9a', '#fff', 3);
    for (const s of job.spots) if (s.block === 'yol') { rect(s.p[0] - 1.8, s.p[2] - 0.5, s.p[0] + 1.8, s.p[2] + 0.8, '#b9925c'); text('yol', s.p[0] + (s.p[0] > 0 ? 1.5 : -1.5), s.p[2] + 0.55, 15); }
    for (const o of job.occ) if (o.art === 'house' || o.art === 'hut') { rect(o.min[0], o.min[2], o.max[0], o.max[2], o.art === 'hut' ? '#b8804f' : '#e4663a', '#7c3a20'); q.strokeStyle = '#7c3a20'; q.lineWidth = 2; q.beginPath(); q.moveTo(X(o.min[0]), Z((o.min[2] + o.max[2]) / 2)); q.lineTo(X(o.max[0]), Z((o.min[2] + o.max[2]) / 2)); q.stroke(); }
    // gölge haritası: rules.js
    if (up) {
      R.shadeMap(job, time, G, cells);
      const d = img.data;
      for (let i = 0; i < cells.length; i++) { d[i * 4] = 14; d[i * 4 + 1] = 30; d[i * 4 + 2] = 70; d[i * 4 + 3] = cells[i] ? 120 : 0; }
      sq.putImageData(img, 0, 0);
      q.save(); q.beginPath(); q.rect(0, 0, w, h);
      const house = job.occ.find((o) => o.art === 'house' || o.art === 'hut');
      if (house) q.rect(X(house.min[0]), Z(house.min[2]), (house.max[0] - house.min[0]) * k, (house.max[2] - house.min[2]) * k);
      q.clip('evenodd');
      q.filter = 'blur(2px)';
      q.drawImage(shade, X(G.x0), Z(G.z0), G.nx * G.step * k, G.nz * G.step * k);
      q.filter = 'none';
      q.restore();
    }
    // çatının güney yüzü: gölgesi aynı lit() ile
    const f = up ? R.roofFace(job) : null;
    if (f) {
      const nx = 40, nz = 16, map = R.roofMap(job, time, nx, nz);
      for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) if (map[j * nx + i]) rect(f.x0 + (i / nx) * (f.x1 - f.x0), f.z0 + (j / nz) * (f.z1 - f.z0), f.x0 + ((i + 1.08) / nx) * (f.x1 - f.x0), f.z0 + ((j + 1.08) / nz) * (f.z1 - f.z0), 'rgba(14,30,70,.45)');
    }
    for (const o of job.occ) {
      if (o.art === 'shed') { rect(o.min[0], o.min[2], o.max[0], o.max[2], '#b3573a', '#6d4a35'); continue; }
      if (o.art === 'solar') { rect(o.min[0], o.min[2], o.max[0], o.max[2], 'rgba(28,76,180,.45)', '#1c4cb4'); text('panel çatı', (o.min[0] + o.max[0]) / 2, o.min[2] + 0.35, 14); }
      else if (o.art === 'tree') { disc(o.c[0], o.c[2], o.r, 'rgba(63,138,58,.62)', '#2f6e2c', 2); }
    }
    for (const s of job.spots) if (s.roof) {
      disc(s.p[0], s.p[2], 0.9, null, '#fff', 3);
      if (s.block === 'onarim') { rect(s.p[0] - 1.1, s.p[2] - 0.2, s.p[0] - 0.1, s.p[2] + 0.6, '#3f86d9', '#1d4f8c'); text('onarımda', s.p[0] + 0.2, s.p[2] + 0.85, 14); }
      if (s.block === 'merdiven') text('merdivenle', s.p[0], s.p[2] + 1.1, 14);
    }
    for (const s of job.spots) if (rings && build?.spot === s.id) disc(s.p[0], s.p[2], s.roof ? 1.05 : 1.45, null, '#ffb612', 5);
    // eşyalar
    const evening = night && !!res;
    if (job.yard === 'fatma') {
      const temp = res?.temp ?? 18;
      q.beginPath(); q.ellipse(X(-1), Z(3.2), 1.0 * k, 0.7 * k, 0, 0, 7); q.fillStyle = !evening ? '#7fd3f7' : temp >= R.LIMIT.sicak ? '#ffd9b0' : temp >= 30 ? '#a9d9c9' : '#6fc9ff'; q.fill(); q.strokeStyle = '#fff'; q.lineWidth = 5; q.stroke();
      if (evening && temp < 30) for (const [dx, dz] of [[-0.4, -0.1], [0.1, 0.2], [0.45, -0.15]]) rect(-1 + dx - 0.14, 3.2 + dz - 0.14, -1 + dx + 0.14, 3.2 + dz + 0.14, '#eefcff', '#7fc4e8');
      if (evening && temp >= R.LIMIT.sicak) text('♨', -1, 2.45, 30, '#c2553a');
    }
    if (job.yard === 'elif') { rect(-0.4, 2.8, 0.9, 3.6, '#c98d58', '#7c5032'); lamp(-0.9, 3.2, night && !!res && res.night > 0 && time < 18.4 + res.night); }
    if (job.yard === 'kemal') { rect(-0.6, 2.6, 0.8, 3.4, '#c98d58', '#7c5032'); for (const x of [-0.3, 0.1, 0.5]) disc(x, 3.0, 0.14, '#fff8ec', '#7c5032', 1); }
    if (job.yard === 'okul') { rect(-0.9, 2.6, 0.9, 3.5, '#e0a96a', '#7c5032'); disc(-0.35, 3.0, 0.3, '#ffb02e', '#2b2f38', 2); rect(0.15, 2.8, 0.7, 3.2, res && res.day > 0 ? '#7fe3ff' : '#2b3444'); text('okul', -1.7, -3, 18); }
    if (job.yard === 'yayla') { for (const x of [-1.1, 0, 1.1]) { disc(x, 3.6, 0.3, '#f0b84a', '#8a5a36', 2); disc(x, 3.72, 0.07, '#3a2412'); } lamp(-0.2, 0.5, night && !!res && res.night > 0 && time < 18.4 + res.night); }
    if (job.yard === 'meydan') {
      [['panel', -5.4, false], ['panel', -1.8, true], ['isitici', 1.8, false], ['ocak', 5.4, false]].forEach(([d, x, aku]) => {
        disc(x, 0, 1.5, '#efe1bf', '#fff'); device(d, x, -0.2);
        if (aku) device('aku', x - 0.9, 0.85);
        if (d === 'panel') lamp(x + 0.9, 0.9, aku ? night : up && time > 9 && time < 16);
      });
    }
    if (job.yard === 'fikir') {
      if (job.idea === 'golgelik') { rect(-1.2, 0.6, 0.2, 1.4, '#c9773f', '#4a3424'); rect(0.6, 0.0, 1.8, 0.4, '#b9754a'); lamp(3.0, 2.4, night); }
      else if (job.idea === 'sulama') { device('panel', -1.6, 1.2); disc(1.4, 0.6, 0.8, '#8fb8d8', '#2f5f8a'); text('depo', 1.4, 0.6, 15); for (let i = 0; i < 7; i++) disc(0.4 + (i % 4) * 0.8, 3.0 + Math.floor(i / 4) * 0.8, 0.22, '#ff8a45', '#3f8a3a', 2); }
      else if (job.idea === 'agac') { device('panel', 0.3, 1.6); }
      else if (job.idea === 'dolap') { device('panel', -1.6, 1.2); rect(0.8, 0.8, 1.8, 1.8, '#f2f6fa', '#8c99a8'); text('aşı', 1.3, 1.3, 16, '#c2322a'); if (res?.solved) device('aku', -0.2, 2.2); }
      else {
        const px = job.idea === 'lamba' ? -1.5 : 0.6, pz = job.idea === 'lamba' ? 0.8 : 2.4;
        lamp(0.6, 1.0, night && !!res?.solved);
        device('panel', px, pz);
        if (job.idea === 'lamba' && res?.solved) device('aku', -0.4, 2.2);
      }
    }
    // bitiş: yardım edilen bütün evler
    if (job.yard === 'final') {
      [['fatma', -6.4, 'isitici'], ['elif', -3.2, 'panel'], ['kemal', 0, 'ocak'], ['selin', 3.2, 'panel'], ['hasan', 6.4, 'panel']].forEach(([who, x, dev]) => {
        rect(x - 1.2, -4.2, x + 1.2, -2.4, '#e4663a', '#7c3a20'); rect(x - 0.7, -2.9, x - 0.2, -2.45, '#ffd45c'); rect(x + 0.2, -2.9, x + 0.7, -2.45, '#ffd45c');
        device(dev, x, -0.3, 0.8);
        if (who === 'elif' || who === 'hasan') { lamp(x + 0.8, -1.2, true); device('aku', x - 0.9, 0.4); }
        const i = face(who, 'ok');
        if (i.complete && i.naturalWidth) { const ph = 2.2 * k, pw = ph * i.naturalWidth / i.naturalHeight; q.drawImage(i, X(x) - pw / 2, Z(2.2) - ph, pw, ph); }
      });
      if (night) { q.fillStyle = 'rgba(12,20,56,.1)'; q.fillRect(0, 0, w, h); }
      return;
    }
    // kurulan düzenek
    const spot = build && job.spots.find((s) => s.id === build.spot);
    if (spot && spot.block !== 'onarim') {
      if (build.dev) device(build.dev, spot.p[0], spot.p[2], spot.roof ? 0.85 : 1);
      if (build.dev && build.dust) { q.fillStyle = 'rgba(150,126,88,.8)'; for (let i = 0; i < 26; i++) disc(spot.p[0] - 0.65 + (i % 7) * 0.21, spot.p[2] - 0.38 + Math.floor(i / 7) * 0.24 + (i % 3) * 0.04, 0.05 + (i % 4) * 0.018, 'rgba(150,126,88,.85)'); }
      if (build.dev && build.dir === 'kuzey') text('↑ kuzeye bakıyor', spot.p[0], spot.p[2] - 1.0, 14);
      if (build.dev && build.dir === 'guney' && state.job.kind === 'repair') text('↓ güneye bakıyor', spot.p[0], spot.p[2] - 1.0, 14);
      if (build.old) text('eski akü', spot.p[0] + (spot.p[0] > 0 ? -1.2 : 1.2), spot.p[2] + 1.25, 14);
      if (build.aku) device('aku', spot.p[0] + (spot.p[0] > 0 ? -1.2 : 1.2), spot.p[2] + 0.6);
    }
    // kişi
    const pos = { meydan: [-7.3, 2.4], fikir: [-3.4, 3.2], yayla: [2.6, 2.2], fatma: [1.9, 3.3] }[job.yard] || [-2.2, 3.4];
    const i = face(job.who, mood === 'happy' ? 'ok' : mood ? 'no' : 'wait');
    if (i.complete && i.naturalWidth) { const ph = 2.3 * k, pw = ph * i.naturalWidth / i.naturalHeight; disc(pos[0], pos[1] + 0.3, 0.5, 'rgba(255,217,138,.8)'); q.drawImage(i, X(pos[0]) - pw / 2, Z(pos[1] + 0.45) - ph, pw, ph); }
    if (job.yard !== 'meydan') { text('Batı', -7.6, 3.9, 17); text('Doğu', 7.6, 3.9, 17); }
    const block = job.day && time < 18 ? job.day.w[time < 10 ? 0 : time < 13 ? 1 : 2] : null;
    if (block && block !== 'a') { q.fillStyle = block === 'k' ? 'rgba(90,104,130,.34)' : 'rgba(120,134,160,.18)'; q.fillRect(0, 0, w, h); }
    if (night) { q.fillStyle = 'rgba(12,20,56,.18)'; q.fillRect(0, 0, w, h); }
  }

  const thumbs = {};
  function thumb(d) {
    if (!thumbs[d]) {
      const c = document.createElement('canvas'); c.width = 240; c.height = 180;
      const keep = [q, k, ox, oy];
      q = c.getContext('2d'); k = d === 'aku' ? 170 : 115; ox = 120; oy = 100;
      device(d, 0, 0);
      thumbs[d] = c.toDataURL('image/png');
      [q, k, ox, oy] = keep;
    }
    return thumbs[d];
  }
  return {
    ready: Promise.resolve(),
    thumb,
    sync(s) { state = s; area = s.area || area; draw(); },
    setTime(t) { time = t; draw(); },
    mood(m) { mood = m; draw(); },
    project(p) { return { x: X(p[0]), y: Z(p[2]) }; },
    spotPoint(s) { return s.roof ? [s.p[0], 0, s.p[2] - 1.7] : [s.p[0], 0, s.p[2] + 2.0]; },
    shadeAt(x, z) { const i = Math.floor((x - G.x0) / G.step), j = Math.floor((z - G.z0) / G.step); return sq.getImageData(i, j, 1, 1).data[3] > 60; },
    info: () => null, camera: () => null, stop() {},
  };
}
