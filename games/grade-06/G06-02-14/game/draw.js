// Işık çizimi ve sade iki boyutlu görünüm. İkisi de rengi R.look() kuralından alır.
(() => {
  'use strict';
  const R = window.GAME_RULES;
  const RAY = [['#ff4a3d', 'kirmizi'], ['#35d06a', 'yesil'], ['#4f7dff', 'mavi']];
  const css = (rgb, dim = 0) => `rgb(${rgb.map((x) => Math.round(18 * dim + x * (230 - 18 * dim))).join(',')})`;
  const paintOf = (c) => ({ siyah: '#17151d', beyaz: '#f5f3ee', kirmizi: '#e02b20', yesil: '#1fa84c', mavi: '#2757e6' })[c] || css(R.COLORS[c]);
  const DIM = '#0b0912';
  // Işın kartı: fenerden gelen ışınlar yüzeye düşer; yansıyan göze gider, soğurulan yüzeyde biter.
  // Taşa ışık vurunca ne söylenir ve hangi oklar çizilir: etiket de ok da aynı R.look() sonucundan çıkar.
  // key: hepsi yansıdı / bir kısmı soğuruldu / hepsi soğuruldu. color: cümlede adı geçen ışık. arrows: dışarı giden oklar.
  function verdict(surface, lamp) {
    const back = R.look(surface, lamp), out = R.BASIC.filter((_, i) => back[i]), eaten = R.BASIC.filter((c, i) => R.COLORS[lamp][i] && !back[i]);
    const tone = out.length ? R.nameOf(back) : null;
    return { key: !out.length ? 'beam.none' : eaten.length ? 'beam.part' : 'beam.back', color: tone || lamp, out, eaten, arrows: tone ? [tone, tone, tone] : [] };
  }
  const LETTER = ['K', 'Y', 'M'];
  const letter = (x, y, i) => `<circle cx="${x}" cy="${y}" r="15" fill="#fff" stroke="${RAY[i][0]}" stroke-width="3"/><text x="${x}" y="${y + 8}" text-anchor="middle" font-size="22" font-weight="800" fill="#1b1830">${LETTER[i]}</text>`;
  function rays(surface, lamp, label) {
    const inn = R.COLORS[lamp], back = R.look(surface, lamp), on = [0, 1, 2].filter((i) => inn[i]), shown = back.some(Boolean); let s = '';
    on.forEach((i, k) => {
      const x = 170 + (k - (on.length - 1) / 2) * 34, y = 136, c = RAY[i][0];
      s += `<path d="M66 40L${x} ${y}" stroke="${c}" stroke-width="7" stroke-linecap="round"/>`;
      s += back[i] ? `<path d="M${x} ${y}L${x + 104} 46" stroke="${c}" stroke-width="7" stroke-linecap="round" stroke-dasharray="1 0"/><path d="M${x + 100} 60l6-16-16 6" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>` : `<circle cx="${x}" cy="${y + 13}" r="9" fill="none" stroke="${c}" stroke-width="4" stroke-dasharray="5 4"/>`;
    });
    // Işık yalnız renkle anlatılmaz: her ışın gittiği yerde harfiyle yazılır (K kırmızı, Y yeşil, M mavi).
    on.forEach((i, k) => { const x = 170 + (k - (on.length - 1) / 2) * 34; s += back[i] ? letter(x + 73, 73, i) : letter(x, 149, i); });
    const lampFill = inn.every(Boolean) ? '#fff' : RAY[inn.indexOf(1)][0];
    return `<svg viewBox="0 0 340 190" role="img" aria-label="${label}"><rect width="340" height="190" rx="18" fill="#1b1830"/><path d="M80 128h180l22 26q4 14-14 14H72q-18 0-14-14z" fill="${paintOf(surface)}" stroke="#ffffff66" stroke-width="2"/>${s}<circle cx="52" cy="34" r="19" fill="${lampFill}"/><path d="M42 10h20M46 55h12" stroke="#f0c56a" stroke-width="6" stroke-linecap="round"/><g transform="translate(300 34)"><path d="M-27 0Q0-25 27 0 0 25-27 0z" fill="#fff"/><circle r="9" fill="${shown ? '#3b2a7a' : '#8b87a0'}"/></g></svg>`;
  }
  // Prizmadan çıkan ışıklar ve süzgeçten sonraki ışığın rengi.
  const BEAM = ['#ff3b30', '#2fce5b', '#3c6cff'];
  const mix = (cs) => { const v = R.BASIC.map((c) => (cs.includes(c) ? 1 : 0)); return `rgb(${v.map((x) => (x ? 255 : 40)).join(',')})`; };
  const prismShape = (x, y, a) => `<path d="M${x} ${y - a}L${x + a * .95} ${y + a * .65}H${x - a * .95}z" fill="#dceeff" fill-opacity=".45" stroke="#fff" stroke-width="4" stroke-linejoin="round"/>`;
  // Süzgeç camı geçirdiği renktedir: kırmızı cam kırmızı görünür. Harfi renk seçemeyen için üstünde yazar.
  const pane = (x, y, a, b, c) => `<rect x="${x - a / 2}" y="${y - b / 2}" width="${a}" height="${b}" rx="6" fill="${paintOf(c)}" fill-opacity=".68" stroke="#fff" stroke-width="3"/>${letter(x, y - b / 2 - 18, R.BASIC.indexOf(c))}`;
  // Işık yolu: fenerden camlara, camlardan prizmaya. `upto` kadar bölüm çizilir; her camdan sonra ışık, geçen renklerin karışımıdır.
  function path(lamp, filters, xs, y, upto, width) {
    let s = '';
    for (let i = 0; i < upto; i++) { const cs = R.passes(lamp, filters.slice(0, i)); if (cs.length) s += `<path d="M${xs[i]} ${y}H${xs[i + 1]}" stroke="${mix(cs)}" stroke-width="${width}" stroke-linecap="round"/>`; }
    return s;
  }
  // Küçük kart: fener → cam → prizma → ayrılan renkler.
  function split(lamp, filters, label) {
    const xs = [34, ...filters.map((_, i) => (filters.length > 1 ? 80 + i * 48 : 100)), 196], out = R.passes(lamp, filters);
    let s = path(lamp, filters, xs, 95, xs.length - 1, 12);
    out.forEach((c) => { const i = R.BASIC.indexOf(c); s += `<path d="M204 95L318 ${95 + (i - 1) * 56}" stroke="${BEAM[i]}" stroke-width="9" stroke-linecap="round"/>`; });
    filters.forEach((c, i) => { s += pane(xs[i + 1], 95, 16, 70, c); });
    return `<svg viewBox="0 0 340 190" role="img" aria-label="${label}"><rect width="340" height="190" rx="18" fill="#1b1830"/>${s}${prismShape(200, 95, 40)}<circle cx="30" cy="95" r="19" fill="${mix(R.passes(lamp, []))}" stroke="#f0c56a" stroke-width="5"/></svg>`;
  }
  // Sade görünüm: sahneyi ekran boyutunda tek SVG olarak çizer, düğme yerlerini döndürür.
  // Tabelalar baykuşa yer bırakacak kadar geniştir.
  const signWide = (view) => Math.min(view.width * .32, 400, (view.width / 2 - 108) / 1.05);
  function plain(S, w, h, night, view, shown) {
    const t = S.tasks[S.ti], r = S.result, own = (t.kind === 'clue' || t.kind === 'sign') && (S.step === 'missed' || S.step === 'crossed');
    // İki fenerin birden gösterildiği sonuçta ortam renksizdir; her sıra ve tabela kendi fenerinin rengini taşır.
    const lamp = !own && night ? night : 'beyaz', dark = own || !!night, spots = {}, top = view.top, bottom = view.bottom, H = Math.max(120, bottom - top), cx = view.width / 2; let s = '';
    const bulbs = () => { const own = (S.blooms || []).slice(-12).map((c) => css(R.COLORS[c])), n = Math.max(6, Math.min(24, S.lanterns + own.length)), tones = ['#ff5a4d', '#ffb13d', '#ffe95a', '#45d36f', '#4d7bff', '#b05cf5']; for (let i = 0; i < n; i++) { const row = Math.floor(i / 8), inRow = Math.min(8, n - row * 8), x = cx + (i % 8 - (inRow - 1) / 2) * Math.min(w * .1, 110), y = top + 30 + row * Math.min(70, H / 4) + 22 * Math.sin(Math.PI * (i % 8 + .5) / inRow); s += `<path d="M${x} ${y - 36}v14" stroke="#4a3524" stroke-width="3"/><ellipse cx="${x}" cy="${y}" rx="19" ry="24" fill="${own[i] || tones[i % 6]}" stroke="#f0c56a" stroke-width="4"/>`; } };
    const col = (c) => { const v = R.look(c, lamp); return dark ? (v.some(Boolean) ? css(v) : DIM) : paintOf(c); };
    // Kapkara nesne karanlık zeminde kaybolmasın: kenarı çizilir. Rengi yine kapkaradır.
    const edge = (fill) => (fill === DIM ? 'stroke="#8d83c8" stroke-width="3"' : '');
    const slab = (x, y, a, b, fill, extra = '') => `<rect x="${x - a / 2}" y="${y - b / 2}" width="${a}" height="${b}" rx="${Math.min(a, b) * .28}" fill="${fill}" ${extra.includes('stroke') ? '' : edge(fill)} ${extra}/>`;
    // Kara pelerin ışığı yansıtmaz: karanlıkta siyah taşla aynı renktir, gündüz siyahtır.
    // Gündüz: kıvrımlar, kukuleta kenarı, yüz ve patiler. Fener yanınca yalnız kapkara siluet kalır.
    const worn = `<path d="M-19 -6Q-14 -34 -9 -52M0 -3V-46M19 -6Q14 -34 9 -52" fill="none" stroke="#6b5a9e" stroke-width="3" stroke-linecap="round"/><ellipse cy="-70" rx="15" ry="17" fill="#f4efe8" stroke="#b49be8" stroke-width="4"/><circle cx="-6" cy="-73" r="2.6" fill="#14101f"/><circle cx="6" cy="-73" r="2.6" fill="#14101f"/><circle cy="-65" r="2.4" fill="#e88aa0"/><ellipse cx="-12" cy="-2" rx="9" ry="5" fill="#f4efe8"/><ellipse cx="12" cy="-2" rx="9" ry="5" fill="#f4efe8"/>`;
    const cloaked = (x, y, k) => `<g class="piril cloak" transform="translate(${x} ${y}) scale(${k})"><path d="M-30 0Q-26 -40 -15 -58Q-30 -74 -17 -86L-22 -118Q-10 -112 -6 -92H6Q10 -112 22 -118L17 -86Q30 -74 15 -58Q26 -40 30 0Z" fill="${dark ? DIM : '#2c2350'}"${dark ? '' : ' stroke="#b49be8" stroke-width="3"'}/>${dark ? '' : worn}</g>`;
    // Taşın üstünde büzülmüş pelerin: alçak tümsek, kulaklar yatık; taşın (a × b) içinde kalır.
    const ducked = (x, y, a, b) => `<g class="piril cloak low" transform="translate(${x} ${y}) scale(${Math.min(.9, a * .72 / 100, b * .76 / 50)})"><path d="M-50 20Q-48 -6 -30 -14Q-40 -22 -26 -25Q-12 -26 -12 -18Q0 -22 12 -18Q12 -26 26 -25Q40 -22 30 -14Q48 -6 50 20Q0 30 -50 20Z" fill="${dark ? DIM : '#2c2350'}"${dark ? '' : ' stroke="#b49be8" stroke-width="3"'}/>${dark ? '' : '<ellipse cy="6" rx="17" ry="13" fill="#f4efe8" stroke="#b49be8" stroke-width="3"/><circle cx="-6" cy="3" r="2.6" fill="#14101f"/><circle cx="6" cy="3" r="2.6" fill="#14101f"/><circle cy="10" r="2.4" fill="#e88aa0"/>'}</g>`;
    const party = S.done;
    // Pırıl: beyaz tüy, yeşil pelerin, elde fener. Karanlıkta o da aynı ışık kuralıyla görünür.
    const piril = (x, y, k) => `<g class="piril" transform="translate(${x} ${y}) scale(${k})"><path d="M18 -14q34 6 30 -28" fill="none" stroke="${col('beyaz')}" stroke-width="5" stroke-linecap="round"/><ellipse cx="-13" cy="-4" rx="12" ry="6" fill="#c9793a"/><ellipse cx="13" cy="-4" rx="12" ry="6" fill="#c9793a"/><ellipse cx="0" cy="-30" rx="22" ry="26" fill="${col('beyaz')}"/><path d="M-4 -52q-30 8 -28 46 18 -8 28 -4 12 -6 28 4 2 -38 -28 -46z" fill="${col('yesil')}"/><ellipse cx="-12" cy="-88" rx="7" ry="24" fill="${col('beyaz')}" transform="rotate(-16 -12 -88)"/><ellipse cx="12" cy="-88" rx="7" ry="24" fill="${col('beyaz')}" transform="rotate(16 12 -88)"/><circle cx="0" cy="-62" r="19" fill="${col('beyaz')}"/><circle cx="-7" cy="-65" r="3.5" fill="#2a2147"/><circle cx="7" cy="-65" r="3.5" fill="#2a2147"/><circle cx="34" cy="-34" r="9" fill="${css(R.COLORS[lamp])}" stroke="#f0c56a" stroke-width="3"/></g>`;
    s += dark && !party ? `<rect width="${w}" height="${h}" fill="${DIM}"/>` : `<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#5b7be0"/><stop offset=".45" stop-color="#f3b8a8"/><stop offset="1" stop-color="#3d3a72"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#sky)"/><path d="M0 ${h * .45}Q${w * .2} ${h * .2} ${w * .36} ${h * .45}T${w * .7} ${h * .4}T${w} ${h * .36}V${h}H0z" fill="#4b3f8f"/>`;
    if (party) { bulbs(); s += piril(Math.max(80, w * .08), h * .53, Math.max(.9, Math.min(1.5, h / 520))); return { svg: `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${s}</svg>`, spots }; }
    const hare = t.sneak ? cloaked : piril, road = Math.min(view.width * .5, 640), k0 = Math.max(.95, Math.min(1.5, H / 340)), aside = () => hare(Math.max(30 + 32 * k0, cx - road * .62 - 36 * k0), bottom - 8, k0); if (!dark) s += `<path d="M${cx - road * .62} ${h}L${cx - road * .5} ${top}H${cx + road * .5}L${cx + road * .62} ${h}z" fill="${['path', 'clue', 'lamp', 'rays'].includes(t.kind) ? '#17122e' : '#9bc53d'}"/>`;
    if (t.kind === 'clue') { const n = t.rows.length, rh = H / n; t.rows.forEach((row, i) => row.stones.forEach((c, k) => { const x = cx + (k - 1) * road * .31, y = bottom - rh * (i + .5), a = road * .26, b = Math.min(rh * .56, 96), lit = own && R.look(c, t.picks[i]); s += slab(x, y, a, b, lit ? (lit.some(Boolean) ? css(lit) : DIM) : col(c), `data-stone="${i}-${k}"`); spots[`name-${i}-${k}`] = { x, y, w: a, h: b, c }; })); }
    if (t.kind === 'path') {
      const n = t.rows.length, rh = H / n, at = (i, k) => ({ x: cx + (k - 1) * road * .31, y: bottom - rh * (i + .5) }), passed = t.picks.filter((v) => v !== null).length;
      const fell = S.step === 'missed' ? r : null;
      // Gizlen-görün sonucunda gösterilen sıra: Pırıl o sıranın taşında durur.
      const back = S.step === 'crossed' && t.sneak && shown != null;
      t.rows.forEach((row, i) => row.forEach((c, k) => { const { x, y } = at(i, k), a = road * .26, b = Math.min(rh * .74, 100), down = fell && !t.sneak && fell.row === i && fell.col === k; s += down ? slab(x, y + b * .18, a * .8, b * .6, col(c), 'stroke="#ffffff88" stroke-width="3" stroke-dasharray="8 6"') : slab(x, y, a, b, col(c)); spots[`stone-${i}-${k}`] = { x, y, w: a, h: b }; }));
      const scale = Math.max(.55, Math.min(.95, rh / 130)), sit = back ? at(shown, t.picks[shown]) : S.step === 'crossed' && !t.sneak ? { x: cx + road * .5 + 30, y: top + 100 * scale } : fell && t.sneak ? at(fell.row, fell.col) : passed ? at(passed - 1, t.picks[passed - 1]) : null;
      s += !sit ? aside() : t.sneak ? ducked(sit.x, sit.y, road * .26, Math.min(rh * .74, 100)) : hare(sit.x, sit.y + (S.step === 'crossed' ? 0 : 14), scale);
    } else s += aside();
    if (R.owl(t)) { const a = t.kind === 'sign' ? signWide(view) : Math.min(view.width * .32, 400), ox = Math.min(view.width - 52, cx + (t.kind === 'sign' ? a * 1.05 + 56 : road * .5 + 70)), oy = bottom - H * .5, open = r && !r.ok && r.want === 'dark' && S.step === 'missed'; s += `<g class="owl"><ellipse cx="${ox}" cy="${oy}" rx="44" ry="56" fill="${dark ? '#3a3140' : '#b98a62'}"/><path d="M${ox - 40} ${oy - 36}l4 -34 22 22zM${ox + 40} ${oy - 36}l-4 -34 -22 22z" fill="${dark ? '#3a3140' : '#8e6546'}"/>` + [-17, 17].map((e) => (open ? `<circle cx="${ox + e}" cy="${oy - 20}" r="14" fill="#fff"/><circle cx="${ox + e}" cy="${oy - 20}" r="7" fill="#221"/>` : `<path d="M${ox + e - 12} ${oy - 20}q12 9 24 0" fill="none" stroke="#fff" stroke-width="4"/>`)).join('') + `<path d="M${ox - 7} ${oy - 4}h14l-7 12z" fill="#e6a13a"/></g>`; }
    if (t.kind === 'lamp') { const n = t.stones.length, rh = H / n; t.stones.forEach((c, i) => { const y = bottom - rh * (i + .5), b = Math.min(rh * .74, 96); s += slab(cx, y, road * .34, b, col(c)); spots['name-' + i] = { x: cx, y, w: road * .34, h: b, c }; }); }
    if (t.kind === 'rays') { s += slab(cx, top + H * .45, road * .5, H * .4, r && S.step !== 'gate' ? paintOf(r.got || t.target) : '#8f8c99'); spots['name-stone'] = { x: cx, y: top + H * .45, w: road * .5, h: H * .4 }; }
    if (t.kind === 'prism') {
      // Akşam sahnesi: ışınlar okunsun diye gök koyudur. Soldan sağa fener, cam, prizma, üç kalas.
      s = `<rect width="${w}" height="${h}" fill="#1b1740"/>`;
      const W = view.width, y = top + H * .5, lx = W * .09, px = W * .47, settled = S.step === 'missed' || S.step === 'crossed';
      const choose = t.mode === 'choose', filters = choose ? (t.choice && t.choice !== 'yok' ? [t.choice] : []) : t.filters, lm = t.lamp || 'siyah';
      const xs = [lx, ...filters.map((_, i) => W * (filters.length > 1 ? .2 + i * .13 : .26)), px - 40], ready = settled || (choose && t.choice === 'yok');
      // Işık yakılmadan önce yalnız ilk cama kadar görünür: sonrası cevabı söylerdi.
      s += path(lm, filters, xs, y, ready ? xs.length - 1 : filters.length || choose ? 1 : xs.length - 1, 16);
      const out = settled ? R.passes(lm, filters) : [], a = Math.min(W * .28, 320), rh = H / 3, mx = W - a / 2 - 24;
      R.BASIC.forEach((c, i) => { const py = top + rh * (i + .5), b = Math.min(rh * .62, 64), on = out.includes(c); if (on) s += `<path d="M${px + 40} ${y}L${mx - a / 2} ${py}" stroke="${BEAM[i]}" stroke-width="12" stroke-linecap="round"/>`; s += slab(mx, py, a, b, on ? BEAM[i] : '#ffffff2e', 'stroke="#ffffffaa" stroke-width="3"'); spots['plank-' + i] = { x: mx, y: py, w: a, h: b }; });
      s += prismShape(px, y, 58) + `<circle cx="${lx}" cy="${y}" r="30" fill="${mix(R.passes(lm, []))}" stroke="#f0c56a" stroke-width="7"/>`;
      spots['src-lamp'] = { x: lx, y: y + 62, w: 90, h: 36 }; spots['src-prism'] = { x: px, y: y + 82, w: 90, h: 36 };
      filters.forEach((c, i) => { s += pane(xs[i + 1], y, 30, 110, c); });
      if (filters.length) spots['src-glass0'] = { x: xs.slice(1, -1).reduce((n, x) => n + x, 0) / filters.length, y: y - 108, w: 90, h: 36 };
      return { svg: `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${s}</svg>`, spots };
    }
    if (t.kind === 'window') {
      // Vitrin: göz (ekran) → cam → taşlar. Cam hiç yer değiştirmez; taşlar camdan görünen rengiyle çizilir.
      s = `<rect width="${w}" height="${h}" fill="#1b1740"/>`;
      const n = t.panes.length, wish = Math.max(152, Math.min(196, h * .19 + 20)) + 18, gap = 48, size = Math.min(H * .78, (view.width - (n > 1 ? 2 : 1) * wish - (n - 1) * gap - 20) / n, 340), cell = (size - size * .12) / 5, y0 = top + (H - size) / 2 + 18, lamp = R.lampOf(t);
      t.panes.forEach((p, i) => {
        const x0 = cx + (n > 1 ? 0 : wish / 2) - (n * size + (n - 1) * gap) / 2 + i * (size + gap), glass = R.glassOf(t, i);
        spots['obj-' + i] = { x: x0 + size / 2, y: y0 + size / 2, w: size, h: size };
        s += `<rect x="${x0}" y="${y0}" width="${size}" height="${size}" rx="16" fill="#2a2440"/>`;
        p.stones.forEach((c, k) => { const out = R.blind(t) && S.step === 'gate' ? c : R.through(c, lamp || 'beyaz', glass); s += `<rect data-cell="${i}-${k}" x="${x0 + size * .06 + (k % 5) * cell + cell * .05}" y="${y0 + size * .06 + Math.floor(k / 5) * cell + cell * .05}" width="${cell * .9}" height="${cell * .9}" rx="${cell * .2}" fill="${out === 'siyah' ? DIM : paintOf(out)}" stroke="#8d83c8" stroke-width="2"/>`; });
        s += `<rect data-pane="${i}" x="${x0}" y="${y0}" width="${size}" height="${size}" rx="16" fill="${glass === 'yok' ? '#cfe6ff' : paintOf(glass)}" fill-opacity="${glass === 'yok' ? .04 : .24}" stroke="${p.glass && p.glass !== 'yok' ? '#f0c56a' : '#8a6242'}" stroke-width="12" pointer-events="none"/>`;
      });
      if (lamp) s += `<circle cx="${cx + (n > 1 ? 0 : wish / 2)}" cy="${y0 - 26}" r="18" fill="${paintOf(lamp)}" stroke="#f0c56a" stroke-width="5"/>`;
      return { svg: `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${s}</svg>`, spots };
    }
    if (t.kind === 'camp') {
      // Gece kampı: cevaptan önce ay ışığında örtüler kendi renginde; fener yanınca yansıttıkları görünür.
      s = `<rect width="${w}" height="${h}" fill="#141232"/><circle cx="${w - 90}" cy="${top + 40}" r="24" fill="#f4efd2"/><path d="M0 ${bottom - 26}Q${w / 2} ${bottom - 70} ${w} ${bottom - 26}V${h}H0z" fill="#26305a"/>`;
      const settled = S.step === 'missed' || S.step === 'crossed', lamp = settled ? r.lamp : R.lampOf(t), hh = Math.min(150, H * .46), y = bottom - 46, step = Math.min(view.width * .3, 330);
      t.items.forEach((item, i) => {
        const x = cx + (i - 1) * step - 20, cover = R.coverOf(t, i), back = cover && settled ? R.look(cover, lamp) : null, fill = !cover ? '#8f8c99' : back ? (back.some(Boolean) ? css(back) : DIM) : paintOf(cover), line = 'stroke="#c9c2ee" stroke-width="3"';
        s += item.thing === 'cadir' ? `<path data-cover="${i}" d="M${x - hh * .62} ${y}L${x} ${y - hh}L${x + hh * .62} ${y}Z" fill="${fill}" ${line}/>` : item.thing === 'kazan' ? `<path data-cover="${i}" d="M${x - hh * .52} ${y - hh * .62}h${hh * 1.04}q0 ${hh * .7} ${-hh * .52} ${hh * .62}q${-hh * .52} 0 ${-hh * .52} ${-hh * .62}Z" fill="${fill}" ${line}/>` : `<path data-cover="${i}" d="M${x - hh * .56} ${y - hh * .56}h${hh * 1.12}l${-hh * .14} ${hh * .56}h${-hh * .84}Z" fill="${fill}" ${line}/>`;
        spots['obj-' + i] = { x: x + hh * .1, y: y - hh / 2, w: hh * 1.6, h: hh }; const tx = x + hh * .7, full = hh - 16, at = (v) => y - 4 - (hh - 8) * R.mercury(v), heat = settled ? R.heat(cover, lamp) : t.mode === 'which' ? item.want : 0;
        s += `<rect x="${tx}" y="${y - hh}" width="20" height="${hh}" rx="10" fill="#fff"/>${[0, 1, 2, 3].map((n) => `<path d="M${tx + 20} ${at(n)}h9" stroke="#d8d4ee" stroke-width="3"/>`).join('')}<rect data-heat="${i}" x="${tx + 4}" y="${at(heat)}" width="12" height="${y - 4 - at(heat)}" rx="6" fill="#e0342a"/><path d="M${tx - 8} ${at(item.want)}h36" stroke="#ffb000" stroke-width="6" stroke-linecap="round"/>`;
      });
      if (lamp) s += `<circle cx="${cx}" cy="${top + 38}" r="22" fill="${paintOf(lamp)}" stroke="#f0c56a" stroke-width="5"/>`;
      return { svg: `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${s}</svg>`, spots };
    }
    if (R.LABS.includes(t.kind)) {
      // Deney, iddia, yarış: eşyalar ay ışığında kendi renginde; fenerler yanınca sonuç görünür.
      const settled = S.step === 'missed' || S.step === 'crossed', hh = Math.min(140, H * .42), y = bottom - 46;
      s = `<rect width="${w}" height="${h}" fill="#141232"/><path d="M0 ${bottom - 26}Q${w / 2} ${bottom - 60} ${w} ${bottom - 26}V${h}H0z" fill="#26305a"/>`;
      const lantern = (x, ly, c) => `<circle cx="${x}" cy="${ly}" r="18" fill="${paintOf(c)}" fill-opacity="${settled ? 1 : .6}" stroke="#f0c56a" stroke-width="5"/>`;
      const thing = (kind, x, fill, i) => { const line = `fill="${fill}" stroke="#c9c2ee" stroke-width="3"`; return kind === 'cadir' ? `<path data-cover="${i}" d="M${x - hh * .62} ${y}L${x} ${y - hh}L${x + hh * .62} ${y}Z" ${line}/>` : kind === 'kazan' ? `<path data-cover="${i}" d="M${x - hh * .52} ${y - hh * .62}h${hh * 1.04}q0 ${hh * .7} ${-hh * .52} ${hh * .62}q${-hh * .52} 0 ${-hh * .52} ${-hh * .62}Z" ${line}/>` : `<path data-cover="${i}" d="M${x - hh * .56} ${y - hh * .56}h${hh * 1.12}l${-hh * .14} ${hh * .56}h${-hh * .84}Z" ${line}/>`; };
      if (t.kind === 'claim') {
        const { s: stone, l } = t.choice, shown = stone && settled && l ? R.nameOf(R.look(stone, l)) : stone, x = cx;
        s += `<rect x="${x - hh * .8}" y="${y - 24}" width="${hh * 1.6}" height="28" rx="8" fill="#8a6242"/><rect data-cover="0" x="${x - hh * .6}" y="${y - 24 - hh * .8}" width="${hh * 1.2}" height="${hh * .8}" rx="${hh * .24}" fill="${!shown ? '#8f8c99' : shown === 'siyah' ? DIM : paintOf(shown)}" stroke="#c9c2ee" stroke-width="3"/>`;
        if (l) s += lantern(x, y - hh * 1.25, l);
        spots['obj-0'] = { x, y: y - hh / 2, w: hh * 1.8, h: hh };
      } else {
        const list = t.kind === 'test' ? [{ thing: t.thing, cover: t.a.c, lamp: t.a.l, d: t.a.d }, { thing: t.thing, cover: t.choice.c, lamp: t.choice.l, d: t.choice.d }] : t.pots;
        const step = Math.min(view.width * (list.length === 2 ? .4 : .3), 340), heats = settled ? (t.kind === 'test' ? [R.warmth(t.a), R.warmth(t.choice)] : t.pots.map((p) => R.heat(p.cover, p.lamp))) : [];
        list.forEach((v, i) => {
          const x = cx + (i - (list.length - 1) / 2) * step - 20;
          s += thing(v.thing, x, v.cover ? (settled && v.lamp ? (R.look(v.cover, v.lamp).some(Boolean) ? css(R.look(v.cover, v.lamp)) : DIM) : paintOf(v.cover)) : '#8f8c99', i);
          if (v.lamp) s += lantern(x, v.d === 'uzak' ? y - hh * 1.6 : y - hh * 1.2, v.lamp);
          const tx = x + hh * .7, at = (n) => y - 4 - (hh - 8) * R.mercury(n), heat = heats[i] || 0;
          s += `<rect x="${tx}" y="${y - hh}" width="20" height="${hh}" rx="10" fill="#fff"/>${[0, 1, 2, 3].map((n) => `<path d="M${tx + 20} ${at(n)}h9" stroke="#d8d4ee" stroke-width="3"/>`).join('')}<rect data-heat="${i}" x="${tx + 4}" y="${at(heat)}" width="12" height="${y - 4 - at(heat)}" rx="6" fill="#e0342a"/>`;
          spots['obj-' + i] = { x: x + hh * .1, y: y - hh / 2, w: hh * 1.6, h: hh };
        });
      }
      return { svg: `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${s}</svg>`, spots };
    }
    if (t.kind === 'ice') { const am = t.options.map((o) => R.amount(o, t.lamp)), mx = Math.max(...am); t.options.forEach((c, i) => { const x = cx + (i - 1) * road * .36, a = road * .28, full = H * .5, b = night ? full * (1 - .85 * am[i] / mx) : full, y = bottom - 20 - b / 2; s += slab(x, y, a, b, '#bfe8fb') + slab(x, y - b / 2 + 14, a * 1.08, 40, col(c), 'stroke="#ffffff55"'); spots['cloth-' + c] = { x, y: bottom - 20 - full / 2, w: a, h: full }; }); }
    if (t.kind === 'sign') { const y = top + H * .5, a = signWide(view), b = Math.min(H * .55, 190), k = b / 190; t.rows.forEach((row, r) => { const mx = cx + (r ? 1 : -1) * a * .55; const done = own; s += slab(mx, y, a, b, done ? paintOf(t.picks[r]) : col('beyaz'), `data-sign="${r}"`); row.arrows.forEach((c, i) => { const d = i ? 1 : -1, x = mx + d * a * .04; s += `<path d="M${x} ${y - 16 * k}h${d * a * .22}v${-26 * k}l${d * a * .18} ${42 * k} ${d * -a * .18} ${42 * k}v${-26 * k}h${d * -a * .22}z" fill="${done ? (R.signSeen(c, t.picks[r]) === 'kara' ? DIM : paintOf(c)) : col(c)}" ${edge(done ? (R.signSeen(c, t.picks[r]) === 'kara' ? DIM : '') : col(c))} data-arrow="${r}-${i}"/>`; spots[`name-${r}-${i}`] = { x: mx + d * a * .25, y: y - b / 2 + 2, w: 90, h: 30, c }; }); spots[`name-${r}-t`] = { x: mx, y: y + b / 2 - 4, w: 90, h: 30, label: r + 1 }; }); }
    return { svg: `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${s}</svg>`, spots };
  }
  // Giriş resmi: ışığın yolu sırayla. Fener taşı aydınlatır, taştan dönen ışık camdan geçip göze gelir.
  function order(page, names) {
    const x = [42, 128, 214, 298], y = 78, arrow = (a, b, c) => `<path d="M${a} ${y}H${b}m-9-7l9 7-9 7" fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`;
    const glass = page ? '#e02b20' : '#cfe6ff';
    let s = arrow(x[0] + 24, x[1] - 30, '#fff') + arrow(x[1] + 30, x[2] - 16, '#ff6a5d') + arrow(x[2] + 16, x[3] - 30, page ? '#ff3b30' : '#ff6a5d');
    s += `<circle cx="${x[0]}" cy="${y}" r="20" fill="#fff" stroke="#f0c56a" stroke-width="6"/><rect x="${x[1] - 24}" y="${y - 24}" width="48" height="48" rx="12" fill="#e02b20" stroke="#fff" stroke-width="3"/><rect x="${x[2] - 10}" y="${y - 44}" width="20" height="88" rx="6" fill="${glass}" fill-opacity=".6" stroke="#fff" stroke-width="3"/><g transform="translate(${x[3]} ${y})"><path d="M-28 0Q0-26 28 0 0 26-28 0z" fill="#fff"/><circle r="10" fill="#3b2a7a"/></g>`;
    names.forEach((n, i) => { s += `<text x="${x[i]}" y="152" text-anchor="middle" font-size="21" font-weight="800" fill="#fff">${n}</text>`; });
    return `<svg viewBox="0 0 340 176" role="img" aria-label="${names.join(' → ')}"><rect width="340" height="176" rx="18" fill="#1b1830"/>${s}</svg>`;
  }
  window.RENK_DRAW = { order, verdict, rays, split, plain, paintOf, RAY };
})();
