// Baş Editör — uçan şeritlerin ölçüsü, uçuşu ve kesiği (DOM yok, saf ve belirlenimci). Kesme işleri.
// Harflerin eni burada belli: görünüm de kesik hesabı da aynı ölçüyü kullanır.
(() => {
  const W = 1000, H = 690, HEIGHT = 80, PAD = 30, FINGER = 30;
  // Atışlar 7,8 saniyelik turlarla gelir; her turda üç atış: bir sütunda tepede uzun duran şerit ve onun
  // altında kısa uçan şerit, öbür sütunda ortada bir şerit. Havada üçe kadar şerit olur; yazılar binmez.
  const PERIOD = 7.8, COL = W / 2, MAXW = COL - 6;
  const THROWS = [{ at: 0, up: 1.6, hang: 4.6, down: 1.2 }, { at: 0.8, up: 1.6, hang: 2.6, down: 1.2 }, { at: 1.6, up: 1.4, hang: 1.9, down: 1.2 }];
  const TOP = 105, LOW = 430, MIDDLE = [310, 420, 360];
  // Yazı tipinin (Atkinson) gerçek harf enleri, binde yüz: harfler doğal dizilir, kesik hesabı ekranla birebir tutar.
  const FONT = 43, SPACE = 17;
  const EM = {"a":54,"b":59,"c":50,"ç":50,"d":59,"e":56,"f":35,"g":58,"ğ":58,"h":56,"ı":28,"i":28,"j":26,"k":54,"l":30,"m":87,"n":56,"o":57,"ö":57,"p":59,"r":37,"s":50,"ş":50,"t":36,"u":56,"ü":56,"v":51,"y":50,"z":49,"A":66,"B":63,"C":65,"Ç":65,"D":68,"E":59,"F":56,"G":71,"Ğ":71,"H":70,"I":42,"İ":42,"J":55,"K":65,"L":55,"M":85,"N":71,"O":74,"Ö":74,"P":62,"R":64,"S":60,"Ş":60,"T":59,"U":69,"Ü":69,"V":63,"Y":63,"Z":62,".":25,",":25,"'":20,"’":26,"?":53,"!":30};
  const widthOf = (c) => (c === ' ' ? SPACE : ((EM[c] || 56) * FONT) / 100);
  const cells = (text) => Array.from(text).map(widthOf);
  const width = (text) => cells(text).reduce((a, b) => a + b, PAD * 2);
  const LETTER = /[\p{L}]/u;
  /** Kelime içindeki kesilebilir yerler: k = “k. harften sonra”. */
  const gaps = (text) => { const c = Array.from(text); return c.map((_, k) => k).filter((k) => k && LETTER.test(c[k - 1]) && LETTER.test(c[k])); };
  /** Şeridin ortasına göre k yerinin yatay uzaklığı. */
  const gapX = (text, k) => cells(text).slice(0, k).reduce((a, b) => a + b, PAD) - width(text) / 2;
  /** n numaralı atışın t anındaki yeri. Yukarı ve aşağı parabol (yerçekimi), tepede kısa duruş. */
  function pose(n, t, text) {
    const cycle = Math.floor(n / 3), r = n % 3, T = THROWS[r], s = t - cycle * PERIOD - T.at;
    if (s < 0 || s >= T.up + T.hang + T.down) return { live: false };
    const up = s < T.up, fall = s >= T.up + T.hang;
    const col = (cycle + (r === 1 ? 1 : 0)) % 2, apex = r === 0 ? TOP : r === 2 ? LOW : MIDDLE[cycle % MIDDLE.length];
    const u = up ? 1 - s / T.up : fall ? (s - T.up - T.hang) / T.down : 0;
    const y = apex + (H + HEIGHT - apex) * u * u + (!up && !fall ? Math.sin(((s - T.up) / T.hang) * Math.PI) * -6 : 0);
    const half = width(text) / 2 + 5, drift = (s / (T.up + T.hang + T.down) - 0.5) * (col ? -46 : 46);
    const x = col * COL + Math.min(COL - half, Math.max(half, COL / 2 + drift));
    const angle = (col ? -1 : 1) * (up ? u : fall ? -u : 0) * 0.13;
    return { live: true, x, y, angle };
  }
  /** t anında süren atışların numaraları. */
  function airborne(t) {
    const cycle = Math.floor(t / PERIOD);
    return t < 0 ? [] : THROWS.map((T, r) => ({ n: cycle * 3 + r, s: t - cycle * PERIOD - T.at, len: T.up + T.hang + T.down })).filter((x) => x.s >= 0 && x.s < x.len).map((x) => x.n);
  }
  /** Yeni başlayan her atışa sıradaki boş şeridi verir (kesilmiş ya da havada olan verilmez). st = { of: {}, next: 0 } */
  function launch(st, t, count, free) {
    const air = airborne(t);
    for (const n of air) {
      if (n in st.of) continue;
      const busy = new Set(air.map((m) => st.of[m]));
      st.of[n] = -1;
      for (let j = 0; j < count; j++) { const slot = (st.next + j) % count; if (free(slot) && !busy.has(slot)) { st.of[n] = slot; st.next = (slot + 1) % count; break; } }
    }
    return air;
  }
  /** a→b parmak parçası şeridin orta çizgisini geçtiyse, geçtiği yerin ortaya uzaklığı; geçmediyse null. */
  function crossing(p, text, a, b) {
    const m = local(p, a), n = local(p, b);
    if ((m.y < 0) === (n.y < 0)) return null;
    const x = m.x + (n.x - m.x) * (m.y / (m.y - n.y));
    return Math.abs(x) <= width(text) / 2 - 10 ? x : null;
  }
  const local = (p, q) => { const c = Math.cos(-p.angle), s = Math.sin(-p.angle); return { x: (q.x - p.x) * c - (q.y - p.y) * s, y: (q.x - p.x) * s + (q.y - p.y) * c }; };
  /** Gerçek kesik: parmak kâğıdın bir kenarından girip öbür kenarından çıkar. Şerit boyunca geniş yatay
   *  savurma kesmez. st bir savurma ve bir şerit için saklanır; kesikse orta çizgideki yeri döner. */
  const DEEP = HEIGHT * 0.36;
  function through(st, p, text, a, b) {
    const side = (q) => { const y = local(p, q).y; return y <= -DEEP ? -1 : y >= DEEP ? 1 : 0; };
    if (!st.from) st.from = side(a);
    const x = crossing(p, text, a, b);
    if (x !== null) st.x = x;
    const to = side(b);
    if (!to) return null;
    const hit = st.from && to !== st.from && st.x !== undefined ? st.x : null;
    st.from = to; delete st.x;
    return hit;
  }
  /** Kesiğin düştüğü yer: doğru yer bir parmak enindeyse o; değilse en yakın harf arası. */
  function snap(text, x, want) {
    if (want && Math.abs(x - gapX(text, want)) <= FINGER) return want;
    return gaps(text).reduce((best, k) => (Math.abs(gapX(text, k) - x) < Math.abs(gapX(text, best) - x) ? k : best));
  }
  window.KESME = { W, H, MAXW, FONT, HEIGHT, PAD, FINGER, PERIOD, cells, width, gaps, gapX, pose, airborne, launch, crossing, through, snap };
})();
