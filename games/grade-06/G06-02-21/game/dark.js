// Karanlık Şehir (Hatırlatma, 5. sınıf bilgisi): arızalı devrenin çizimi. Kurallar rules.js'te; burada yalnız çizim.
// Çizim gerçeği söyler: her arıza görünür, akım yalnız yol tamamken ve pilin eksi ucundan artı ucuna doğru yürür.
(() => {
  'use strict';
  const W = 1000, H = 300;
  // Yerler: pil yuvası altta ortada, lamba üstte ortada, şalter sağ kolda.
  const BOX = { l: 390, r: 610, y: 240 }, LAMP = { x: 500, y: 70 }, SW = { x: 860, top: 128, bot: 192 };
  const LEFT = 150, TOP = LAMP.y, LOW = BOX.y, UNDER = 285;
  // Dokunma alanları: [x, y, genişlik, yükseklik]; adların yerleri.
  const SPOTS = { w1: [LEFT, 155, 90, 120], lamp: [LAMP.x, 42, 96, 92], w2: [700, TOP, 130, 80], sw: [868, 160, 96, 90], cells: [500, LOW, 236, 80], spare: [285, 190, 116, 64] };
  const LABELS = { w1: [66, 162], lamp: [612, 26], w2: [705, 134], sw: [956, 166], cells: [500, 190] };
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
  // drag: parmak parçanın üstündeyken { spot, x, y, p }; p 0..1 onarımın ne kadarının yapıldığıdır. Lamba yanmaz: yanması şalterle.
  function drawing(view, drag) {
    const { cells, lamps, gap, loose, open, same, swapped, lit, b } = view;
    const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'dboard', 'data-lit': lit ? '1' : '0', 'aria-hidden': 'true' });
    const lx = lamps === 2 ? [420, 580] : [LAMP.x];
    const at = (spot) => (drag && drag.spot === spot ? drag.p : 0);
    // Aynı uç arızasında sürüklenen telin ucu parmağı izler; hangi tel tutulursa o.
    const moving = same && drag ? (drag.spot === 'w1' ? 'left' : drag.spot === 'w2' || drag.spot === 'cells' ? 'right' : null) : null;
    // Onarım sol teli sağ uca taşıdıysa tel pil yuvasının üstünden öbür yana gider.
    const OVER = 150, left = moving === 'left' ? [[drag.x, drag.y], [LEFT, LOW]]
      : swapped ? [[BOX.r, LOW], [BOX.r + 34, LOW], [BOX.r + 34, OVER], [LEFT, OVER]] : [[BOX.l, LOW], [LEFT, LOW]];
    // Sol kol: pilden lambaya. Kopuk telin uçları parmakla birbirine yaklaşır.
    if (gap === 'w1') {
      const k = 44 * at('w1');
      svg.append(wire([[BOX.l, LOW], [LEFT, LOW], [LEFT, 199 - k]]), wire([[LEFT, 111 + k], [LEFT, TOP], [lx[0] - 26, TOP]]), frayed(LEFT, 199 - k, 0), frayed(LEFT, 111 + k, 180));
    } else svg.append(wire([...left, [LEFT, TOP], [lx[0] - 26, TOP]]));
    if (lx.length === 2) svg.append(wire([[lx[0] + 26, TOP], [lx[1] - 26, TOP]]));
    // Sağ kol: lambadan şaltere, şalterden pile. Aynı uca bağlanmış arızada tel pilin altından sol uca döner.
    const from = lx[lx.length - 1] + 26;
    if (gap === 'w2') {
      const k = 49 * at('w2');
      svg.append(wire([[from, TOP], [650 + k, TOP]]), wire([[750 - k, TOP], [SW.x, TOP], [SW.x, SW.top]]), frayed(650 + k, TOP, 90), frayed(750 - k, TOP, 270));
    } else svg.append(wire([[from, TOP], [SW.x, TOP], [SW.x, SW.top]]));
    // Sol uç boşaldıysa (sol tel öbür yana taşındıysa) sağ tel doğrudan o uca oturur.
    const end = swapped ? LOW : LOW + 18, under = [[SW.x, SW.bot], [SW.x, UNDER], [BOX.l - 34, UNDER], [BOX.l - 34, end], [BOX.l, end]];
    const tail = moving === 'right' ? [[SW.x, SW.bot], [SW.x, UNDER], [drag.x, drag.y]] : same || swapped ? under : [[SW.x, SW.bot], [SW.x, LOW], [BOX.r, LOW]];
    svg.append(wire(tail));
    // Şalter: açıkken kolu havadadır.
    const shut = open ? at('sw') : 1;
    svg.append(s('path', { d: d([[SW.x, SW.bot], open ? [SW.x + 58 * (1 - shut), SW.top + 22 * (1 - shut)] : [SW.x, SW.top]]), class: 'dsw', 'data-closed': String(!open) }),
      s('circle', { cx: SW.x, cy: SW.top, r: 9, class: 'dpost' }), s('circle', { cx: SW.x, cy: SW.bot, r: 9, class: 'dpost' }));
    // Pil yuvası: metal uçlar ve piller. Artı uç kırmızı başlıklı ve çıkıntılı, eksi uç mavidir.
    svg.append(s('rect', { x: BOX.l, y: LOW - 34, width: BOX.r - BOX.l, height: 68, rx: 12, class: 'dholder' }));
    const n = cells.length, w = (BOX.r - BOX.l) / n;
    const cell = (x, y, width, way, turn = 0) => {
      const nub = way > 0 ? x + width - 10 : x + 2, plus = way > 0 ? x + width - 30 : x + 10;
      return s('g', { class: 'dcell', 'data-way': way, transform: turn ? `rotate(${turn} ${x + width / 2} ${y})` : null },
        s('rect', { x: x + 10, y: y - 24, width: width - 20, height: 48, rx: 9, class: 'dbody' }),
        s('rect', { x: plus, y: y - 24, width: 20, height: 48, class: 'dred' }),
        s('rect', { x: way > 0 ? x + 10 : x + width - 30, y: y - 24, width: 20, height: 48, class: 'dblue' }),
        s('rect', { x: nub, y: y - 9, width: 8, height: 18, rx: 3, class: 'dnub' }),
        s('text', { x: plus + 10, y: y + 10, class: 'dsign' }, '+'),
        s('text', { x: way > 0 ? x + 20 : x + width - 20, y: y + 9, class: 'dsign' }, '−'));
    };
    cells.forEach((c, i) => {
      const x = BOX.l + i * w;
      // Boş yer gerçekten boş görünür: koyu oyuk ve iki yanda metal uç.
      if (!c) {
        svg.append(s('g', { class: 'dspring' }, s('rect', { x: x + 10, y: LOW - 24, width: w - 20, height: 48, rx: 9, class: 'dhole' }),
          s('rect', { x: x + 12, y: LOW - 10, width: 8, height: 20, class: 'dtab' }), s('rect', { x: x + w - 20, y: LOW - 10, width: 8, height: 20, class: 'dtab' })));
        return;
      }
      svg.append(cell(x, LOW, w, c, c < 0 ? 180 * at('cells') : 0));
    });
    // Takılacak yedek pil yuvanın yanında durur; parmağı izler.
    if (cells.includes(0)) {
      const p = drag && drag.spot === 'cells' ? drag : { x: 285, y: 190 };
      const spare = cell(p.x - 55, p.y, 110, 1); spare.setAttribute('class', 'dspare'); svg.append(spare);
    }
    // Aynı uca takılı iki tel: boş uç halkayla, fazladan takılan uç kırmızı fişle, yuvanın üstünde görünür.
    if (same) {
      svg.append(s('circle', { cx: BOX.r + 6, cy: LOW, r: 13, class: 'dfree' }));
      if (moving) svg.append(s('circle', { cx: drag.x, cy: drag.y, r: 14, class: 'dplug' }));
      if (moving !== 'right') svg.append(s('circle', { cx: BOX.l - 6, cy: LOW + 18, r: 13, class: 'dplug' }));
    }
    // Lamba(lar): duy sabittir; gevşek lamba duyundan kalkık ve yana yatıktır, çevrildikçe oturur.
    lx.forEach((x) => {
      svg.append(s('rect', { x: x - 26, y: TOP - 12, width: 52, height: 24, rx: 5, class: 'dsocket' }));
      const left = 1 - at('lamp');
      const bulb = s('g', { class: `dbulb ${lit ? 'on' : ''}`, transform: loose ? `translate(${14 * left} ${-20 * left}) rotate(${26 * left} ${x} ${TOP})` : null },
        lit ? s('circle', { cx: x, cy: TOP - 36, r: 30 + 30 * b, class: 'dhalo', opacity: (0.25 + 0.6 * b).toFixed(2) }) : null,
        s('circle', { cx: x, cy: TOP - 38, r: 27, class: 'dglass', style: lit ? `fill:hsl(${18 + 34 * b} 100% ${36 + 52 * b}%)` : null }),
        s('path', { d: d([[x - 9, TOP - 26], [x - 6, TOP - 44], [x, TOP - 36], [x + 6, TOP - 44], [x + 9, TOP - 26]]), class: 'dfil' }),
        s('rect', { x: x - 13, y: TOP - 20, width: 26, height: 15, class: 'dbase' }));
      svg.append(bulb);
    });
    // Akım: yalnız yol tamamken, pilin eksi ucundan (sol) çıkıp artı ucuna (sağ) döner.
    const flow = swapped
      ? [[BOX.l, LOW], [BOX.l - 34, LOW], [BOX.l - 34, UNDER], [SW.x, UNDER], [SW.x, TOP], [LEFT, TOP], [LEFT, OVER], [BOX.r + 34, OVER], [BOX.r + 34, LOW], [BOX.r, LOW]]
      : [[BOX.l, LOW], [LEFT, LOW], [LEFT, TOP], [SW.x, TOP], [SW.x, LOW], [BOX.r, LOW]];
    if (lit) svg.append(s('path', { d: d(flow), class: 'current dcur', style: `animation-duration:${(1.1 - 0.7 * b).toFixed(2)}s` }));
    // Parça adları parçaların yanında durur, üstünde değil.
    for (const [id, [x, y]] of Object.entries(LABELS)) {
      const text = view.names?.[id];
      if (text) svg.append(s('text', { x, y, class: 'dname' }, text));
    }
    if (drag) svg.append(s('circle', { cx: drag.x, cy: drag.y, r: 22, class: 'dfinger' }));
    return svg;
  }
  // Kopuk telin ucu: açılmış bakır teller.
  const frayed = (x, y, turn) => s('path', { d: `M${x} ${y} q-4 -10 -17 -13 M${x} ${y} l-3 -22 M${x} ${y} q2 -9 11 -14 M${x} ${y} q9 -1 15 -9`, class: 'dfray', transform: `rotate(${turn} ${x} ${y})` });

  window.DARK_VIEW = { drawing, SPOTS, W, H };
})();
