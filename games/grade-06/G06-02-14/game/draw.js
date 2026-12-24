// Işık çizimi ve sade iki boyutlu görünüm. İkisi de rengi R.look() kuralından alır.
(() => {
  'use strict';
  const R = window.GAME_RULES;
  const RAY = [['#ff4a3d', 'kirmizi'], ['#35d06a', 'yesil'], ['#4f7dff', 'mavi']];
  const css = (rgb, dim = 0) => `rgb(${rgb.map((x) => Math.round(18 * dim + x * (230 - 18 * dim))).join(',')})`;
  const paintOf = (c) => ({ siyah: '#17151d', beyaz: '#f5f3ee', kirmizi: '#e02b20', yesil: '#1fa84c', mavi: '#2757e6' })[c] || css(R.COLORS[c]);
  const DIM = '#0b0912';
  // Işın kartı: fenerden gelen ışınlar yüzeye düşer; yansıyan göze gider, soğurulan yüzeyde biter.
  function rays(surface, lamp, label) {
    const inn = R.COLORS[lamp], back = R.look(surface, lamp), on = [0, 1, 2].filter((i) => inn[i]), shown = back.some(Boolean); let s = '';
    on.forEach((i, k) => {
      const x = 170 + (k - (on.length - 1) / 2) * 34, y = 136, c = RAY[i][0];
      s += `<path d="M66 40L${x} ${y}" stroke="${c}" stroke-width="7" stroke-linecap="round"/>`;
      s += back[i] ? `<path d="M${x} ${y}L${x + 104} 46" stroke="${c}" stroke-width="7" stroke-linecap="round" stroke-dasharray="1 0"/><path d="M${x + 100} 60l6-16-16 6" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>` : `<circle cx="${x}" cy="${y + 13}" r="9" fill="none" stroke="${c}" stroke-width="4" stroke-dasharray="5 4"/>`;
    });
    const lampFill = inn.every(Boolean) ? '#fff' : RAY[inn.indexOf(1)][0];
    return `<svg viewBox="0 0 340 190" role="img" aria-label="${label}"><rect width="340" height="190" rx="18" fill="#1b1830"/><path d="M80 128h180l22 26q4 14-14 14H72q-18 0-14-14z" fill="${paintOf(surface)}" stroke="#ffffff66" stroke-width="2"/>${s}<circle cx="52" cy="34" r="19" fill="${lampFill}"/><path d="M42 10h20M46 55h12" stroke="#f0c56a" stroke-width="6" stroke-linecap="round"/><g transform="translate(300 34)"><path d="M-27 0Q0-25 27 0 0 25-27 0z" fill="#fff"/><circle r="9" fill="${shown ? '#3b2a7a' : '#8b87a0'}"/></g></svg>`;
  }
  // Sade görünüm: sahneyi ekran boyutunda tek SVG olarak çizer, düğme yerlerini döndürür.
  function plain(S, w, h, night, view) {
    const t = S.tasks[S.ti], r = S.result, lamp = night ? night : 'beyaz', dark = !!night, spots = {}, top = view.top, bottom = view.bottom, H = Math.max(120, bottom - top), cx = view.width / 2; let s = '';
    const bulbs = () => { const n = Math.max(6, Math.min(24, S.lanterns)), tones = ['#ff5a4d', '#ffb13d', '#ffe95a', '#45d36f', '#4d7bff', '#b05cf5']; for (let i = 0; i < n; i++) { const row = Math.floor(i / 8), inRow = Math.min(8, n - row * 8), x = cx + (i % 8 - (inRow - 1) / 2) * Math.min(w * .1, 110), y = top + 30 + row * Math.min(70, H / 4) + 22 * Math.sin(Math.PI * (i % 8 + .5) / inRow); s += `<path d="M${x} ${y - 36}v14" stroke="#4a3524" stroke-width="3"/><ellipse cx="${x}" cy="${y}" rx="19" ry="24" fill="${tones[i % 6]}" stroke="#f0c56a" stroke-width="4"/>`; } };
    const col = (c) => { const v = R.look(c, lamp); return dark ? (v.some(Boolean) ? css(v) : DIM) : paintOf(c); };
    const slab = (x, y, a, b, fill, extra = '') => `<rect x="${x - a / 2}" y="${y - b / 2}" width="${a}" height="${b}" rx="${Math.min(a, b) * .28}" fill="${fill}" ${extra}/>`;
    const party = S.done;
    // Pırıl: beyaz tüy, yeşil pelerin, elde fener. Karanlıkta o da aynı ışık kuralıyla görünür.
    const piril = (x, y, k) => `<g class="piril" transform="translate(${x} ${y}) scale(${k})"><path d="M18 -14q34 6 30 -28" fill="none" stroke="${col('beyaz')}" stroke-width="5" stroke-linecap="round"/><ellipse cx="-13" cy="-4" rx="12" ry="6" fill="#c9793a"/><ellipse cx="13" cy="-4" rx="12" ry="6" fill="#c9793a"/><ellipse cx="0" cy="-30" rx="22" ry="26" fill="${col('beyaz')}"/><path d="M-4 -52q-30 8 -28 46 18 -8 28 -4 12 -6 28 4 2 -38 -28 -46z" fill="${col('yesil')}"/><ellipse cx="-12" cy="-88" rx="7" ry="24" fill="${col('beyaz')}" transform="rotate(-16 -12 -88)"/><ellipse cx="12" cy="-88" rx="7" ry="24" fill="${col('beyaz')}" transform="rotate(16 12 -88)"/><circle cx="0" cy="-62" r="19" fill="${col('beyaz')}"/><circle cx="-7" cy="-65" r="3.5" fill="#2a2147"/><circle cx="7" cy="-65" r="3.5" fill="#2a2147"/><circle cx="34" cy="-34" r="9" fill="${css(R.COLORS[lamp])}" stroke="#f0c56a" stroke-width="3"/></g>`;
    s += dark && !party ? `<rect width="${w}" height="${h}" fill="${DIM}"/>` : `<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#5b7be0"/><stop offset=".45" stop-color="#f3b8a8"/><stop offset="1" stop-color="#3d3a72"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#sky)"/><path d="M0 ${h * .45}Q${w * .2} ${h * .2} ${w * .36} ${h * .45}T${w * .7} ${h * .4}T${w} ${h * .36}V${h}H0z" fill="#4b3f8f"/>`;
    if (party) { bulbs(); return { svg: `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${s}</svg>`, spots }; }
    const road = Math.min(view.width * .5, 640), k0 = Math.max(.7, Math.min(1.15, H / 420)), aside = () => piril(Math.max(60, cx - road * .62 - 40), bottom - 8, k0); if (!dark) s += `<path d="M${cx - road * .62} ${h}L${cx - road * .5} ${top}H${cx + road * .5}L${cx + road * .62} ${h}z" fill="${['path', 'clue', 'which', 'lamp', 'prism', 'planks', 'rays'].includes(t.kind) ? '#17122e' : '#9bc53d'}"/>`;
    if (t.kind === 'clue') { const n = t.rows.length, rh = H / n; t.rows.forEach((row, i) => row.stones.forEach((c, k) => { const x = cx + (k - 1) * road * .31, y = bottom - rh * (i + .5), a = road * .26, b = Math.min(rh * .7, 96); s += slab(x, y, a, b, col(c)); spots[`name-${i}-${k}`] = { x, y, w: a, h: b, c }; })); }
    if (t.kind === 'which') { const n = t.rows.length, rh = H / n; t.rows.forEach((row, i) => { const y = bottom - rh * (i + .5), b = Math.min(rh * .7, 96), known = r?.ok && S.step !== 'gate' ? paintOf(t.picks[i]) : '#8f8c99'; s += slab(cx, y, road * .34, b, known); spots['name-' + i] = { x: cx, y, w: road * .34, h: b, label: i + 1 }; }); }
    if (t.kind === 'path') {
      const n = t.rows.length, rh = H / n, at = (i, k) => ({ x: cx + (k - 1) * road * .31, y: bottom - rh * (i + .5) }), passed = t.picks.filter((v) => v !== null).length;
      const fell = S.step === 'missed' ? r : null;
      t.rows.forEach((row, i) => row.forEach((c, k) => { const { x, y } = at(i, k), a = road * .26, b = Math.min(rh * .74, 100), down = fell && fell.row === i && fell.col === k; s += down ? slab(x, y + b * .18, a * .8, b * .6, col(c), 'stroke="#ffffff88" stroke-width="3" stroke-dasharray="8 6"') : slab(x, y, a, b, col(c)); spots[`stone-${i}-${k}`] = { x, y, w: a, h: b }; }));
      const scale = Math.max(.42, Math.min(.8, rh / 150)), sit = S.step === 'crossed' ? { x: cx + road * .5 + 30, y: top + 100 * scale } : passed ? at(passed - 1, t.picks[passed - 1]) : null;
      s += sit ? piril(sit.x, sit.y + (S.step === 'crossed' ? 0 : 14), scale) : aside();
      if (t.sneak) { const ox = Math.min(view.width - 60, cx + road * .5 + 70), oy = bottom - H * .5, open = fell && fell.want === 'dark'; s += `<ellipse cx="${ox}" cy="${oy}" rx="46" ry="58" fill="${dark ? '#3a3140' : '#b98a62'}"/>` + [-18, 18].map((e) => (open ? `<circle cx="${ox + e}" cy="${oy - 20}" r="14" fill="#fff"/><circle cx="${ox + e}" cy="${oy - 20}" r="7" fill="#221"/>` : `<path d="M${ox + e - 12} ${oy - 20}q12 9 24 0" fill="none" stroke="#fff" stroke-width="4"/>`)).join(''); }
    } else s += aside();
    if (t.kind === 'lamp') { const n = t.stones.length, rh = H / n; t.stones.forEach((c, i) => { const y = bottom - rh * (i + .5), b = Math.min(rh * .74, 96); s += slab(cx, y, road * .34, b, col(c)); spots['name-' + i] = { x: cx, y, w: road * .34, h: b, c }; }); }
    if (t.kind === 'rays') s += slab(cx - (view.width > 900 && S.step === 'gate' ? view.width * .22 : 0), top + H * .5, road * .5, H * .4, r && S.step !== 'gate' ? paintOf(r.got || t.target) : '#8f8c99');
    if (t.kind === 'prism' || t.kind === 'planks') { const on = night ? R.lit(lamp) : null, c = ['#ff3b30', '#ff9420', '#ffe234', '#2fce5b', '#3c6cff', '#a34bf0'], rh = H / 6; c.forEach((f, i) => { const y = bottom - rh * (i + .5), b = Math.min(rh * .8, 60); s += slab(cx, y, road * .8, b, on?.[i] ? f : '#ffffff2e', 'stroke="#ffffff55"'); spots['plank-' + i] = { x: cx, y, w: road * .8, h: b }; }); s += `<path d="M${cx - road * .72} ${top + H * .42}l34 60h-68z" fill="#dff" opacity=".85"/>`; }
    if (t.kind === 'ice') { const am = t.options.map((o) => R.amount(o, t.lamp)), mx = Math.max(...am); t.options.forEach((c, i) => { const x = cx + (i - 1) * road * .36, a = road * .28, full = H * .5, b = night ? full * (1 - .85 * am[i] / mx) : full, y = bottom - 20 - b / 2; s += slab(x, y, a, b, '#bfe8fb') + slab(x, y - b / 2 + 14, a * 1.08, 40, col(c), 'stroke="#ffffff55"'); spots['cloth-' + c] = { x, y: bottom - 20 - full / 2, w: a, h: full }; }); }
    if (t.kind === 'sign') { const y = top + H * .5, a = Math.min(view.width * .36, 420), b = Math.min(H * .55, 190), k = b / 190; t.rows.forEach((row, r) => { const mx = cx + (r ? 1 : -1) * a * .55; const done = S.result?.ok && S.step !== 'gate'; s += slab(mx, y, a, b, done ? paintOf(t.picks[r]) : col('beyaz')); row.arrows.forEach((c, i) => { const d = i ? 1 : -1, x = mx + d * a * .04; s += `<path d="M${x} ${y - 16 * k}h${d * a * .22}v${-26 * k}l${d * a * .18} ${42 * k} ${d * -a * .18} ${42 * k}v${-26 * k}h${d * -a * .22}z" fill="${done ? (R.signSeen(c, t.picks[r]) === 'kara' ? DIM : paintOf(c)) : col(c)}"/>`; spots[`name-${r}-${i}`] = { x: mx + d * a * .25, y: y - b / 2 + 2, w: 90, h: 30, c }; }); spots[`name-${r}-t`] = { x: mx, y: y + b / 2 - 4, w: 90, h: 30, label: r + 1 }; }); }
    return { svg: `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${s}</svg>`, spots };
  }
  window.RENK_DRAW = { rays, plain, paintOf, RAY };
})();
