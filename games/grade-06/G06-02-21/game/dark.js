// Karanlık Şehir (Hatırlatma, 5. sınıf bilgisi): arızalı devrenin çizimi. Kurallar rules.js'te; burada yalnız çizim.
// Çizim gerçeği söyler: her arıza görünür, akım yalnız yol tamamken ve pilin eksi ucundan artı ucuna doğru yürür.
(() => {
  'use strict';
  const W = 1000, H = 300;
  // Yerler: pil yuvası altta ortada, lamba üstte ortada, şalter sağ kolda.
  const BOX = { l: 390, r: 610, y: 240 }, LAMP = { x: 500, y: 70 }, SW = { x: 860, top: 128, bot: 192 };
  const LEFT = 150, TOP = LAMP.y, LOW = BOX.y, UNDER = 285;
  const SPOTS = { w1: [LEFT, 155], lamp: [LAMP.x, 56], w2: [700, TOP], sw: [SW.x, 160], cells: [500, LOW] };
  const NS = 'http://www.w3.org/2000/svg';
  const s = (tag, attrs = {}, ...kids) => {
    const e = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) if (v !== null && v !== undefined) e.setAttribute(k, v);
    e.append(...kids.flat().filter(Boolean));
    return e;
  };
  const d = (pts) => 'M' + pts.map((p) => p.join(' ')).join(' L');
  const wire = (pts) => s('path', { d: d(pts), class: 'dw' });

  // view: { cells: [1 | -1 | 0, ...], lamps, gap: 'w1'|'w2'|null, loose, open, same, lit, b }
  function drawing(view) {
    const { cells, lamps, gap, loose, open, same, lit, b } = view;
    const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'dboard', 'data-lit': lit ? '1' : '0', 'aria-hidden': 'true' });
    const lx = lamps === 2 ? [420, 580] : [LAMP.x];
    // Sol kol: pilin sol ucundan lambaya.
    const left = [[BOX.l, LOW], [LEFT, LOW], [LEFT, TOP], [lx[0] - 26, TOP]];
    if (gap === 'w1') svg.append(wire([[BOX.l, LOW], [LEFT, LOW], [LEFT, 182]]), wire([[LEFT, 128], [LEFT, TOP], [lx[0] - 26, TOP]]), frayed(LEFT, 182, 0), frayed(LEFT, 128, 180));
    else svg.append(wire(left));
    if (lx.length === 2) svg.append(wire([[lx[0] + 26, TOP], [lx[1] - 26, TOP]]));
    // Sağ kol: lambadan şaltere, şalterden pile. Aynı uca bağlanmış arızada tel pilin altından sol uca döner.
    const from = lx[lx.length - 1] + 26;
    if (gap === 'w2') svg.append(wire([[from, TOP], [672, TOP]]), wire([[728, TOP], [SW.x, TOP], [SW.x, SW.top]]), frayed(672, TOP, 270), frayed(728, TOP, 90));
    else svg.append(wire([[from, TOP], [SW.x, TOP], [SW.x, SW.top]]));
    const tail = same ? [[SW.x, SW.bot], [SW.x, UNDER], [BOX.l - 30, UNDER], [BOX.l - 30, LOW + 14], [BOX.l, LOW + 14]] : [[SW.x, SW.bot], [SW.x, LOW], [BOX.r, LOW]];
    svg.append(wire(tail));
    // Şalter.
    svg.append(s('path', { d: d([[SW.x, SW.bot], open ? [SW.x + 46, SW.top + 14] : [SW.x, SW.top]]), class: 'dsw', 'data-closed': String(!open) }),
      s('circle', { cx: SW.x, cy: SW.top, r: 8, class: 'dpost' }), s('circle', { cx: SW.x, cy: SW.bot, r: 8, class: 'dpost' }));
    // Pil yuvası: iki yaylı uç ve piller. Pilin çıkıntılı ucu artıdır.
    svg.append(s('rect', { x: BOX.l, y: LOW - 30, width: BOX.r - BOX.l, height: 60, rx: 10, class: 'dholder' }));
    const n = cells.length, w = (BOX.r - BOX.l) / n;
    cells.forEach((c, i) => {
      const x = BOX.l + i * w;
      if (!c) { svg.append(s('path', { d: d([[x + 16, LOW - 12], [x + 30, LOW + 12], [x + 44, LOW - 12], [x + 58, LOW + 12]]), class: 'dspring' })); return; }
      const nub = c > 0 ? x + w - 12 : x + 4;
      svg.append(s('g', { class: 'dcell', 'data-way': c },
        s('rect', { x: x + 12, y: LOW - 20, width: w - 24, height: 40, rx: 8, class: 'dbody' }),
        s('rect', { x: nub, y: LOW - 8, width: 8, height: 16, rx: 3, class: 'dnub' }),
        s('text', { x: c > 0 ? x + w - 24 : x + 24, y: LOW + 9, class: 'dsign' }, '+'),
        s('text', { x: c > 0 ? x + 24 : x + w - 24, y: LOW + 8, class: 'dsign' }, '−')));
    });
    // Lamba(lar): duy sabittir; gevşek lamba duyundan kalkık ve yana yatıktır.
    lx.forEach((x) => {
      svg.append(s('rect', { x: x - 26, y: TOP - 12, width: 52, height: 24, rx: 5, class: 'dsocket' }));
      const bulb = s('g', { class: `dbulb ${lit ? 'on' : ''}`, transform: loose ? `translate(8 -16) rotate(20 ${x} ${TOP})` : null },
        lit ? s('circle', { cx: x, cy: TOP - 40, r: 30 + 40 * b, class: 'dhalo', opacity: (0.25 + 0.6 * b).toFixed(2) }) : null,
        s('circle', { cx: x, cy: TOP - 38, r: 26, class: 'dglass', style: lit ? `fill:hsl(${18 + 34 * b} 100% ${36 + 52 * b}%)` : null }),
        s('path', { d: d([[x - 9, TOP - 26], [x - 6, TOP - 44], [x, TOP - 36], [x + 6, TOP - 44], [x + 9, TOP - 26]]), class: 'dfil' }),
        s('rect', { x: x - 12, y: TOP - 20, width: 24, height: 14, class: 'dbase' }));
      svg.append(bulb);
    });
    // Akım: yalnız yol tamamken, pilin eksi ucundan (sol) çıkıp artı ucuna (sağ) döner.
    if (lit) svg.append(s('path', { d: d([[BOX.l, LOW], [LEFT, LOW], [LEFT, TOP], [SW.x, TOP], [SW.x, LOW], [BOX.r, LOW]]), class: 'current dcur', style: `animation-duration:${(1.1 - 0.7 * b).toFixed(2)}s` }));
    return svg;
  }
  // Kopuk telin ucu: açılmış bakır teller.
  const frayed = (x, y, turn) => s('path', { d: `M${x} ${y} l-13 -13 M${x} ${y} l0 -18 M${x} ${y} l13 -13`, class: 'dfray', transform: `rotate(${turn} ${x} ${y})` });

  window.DARK_VIEW = { drawing, SPOTS, W, H };
})();
