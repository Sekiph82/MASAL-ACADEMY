// Takım Menajeri — kendi elle çizilmiş büyük harflerimiz (yazı tipi dosyası yok). Çizgiler hafifçe titrer:
// aynı söz her seferinde biraz başka yazılır.
(() => {
  'use strict';
  // Her harf 4 birim genişlik, 6 birim boy ızgarada; parçalar "x,y x,y …" çizgileridir.
  const G = {
    A: ['0,6 2,0 4,6', '1,4 3,4'], B: ['0,0 0,6 3,6 4,5 3,3 0,3', '0,0 3,0 4,1.5 3,3'], C: ['4,1 3,0 1,0 0,2 0,4 1,6 3,6 4,5'],
    D: ['0,0 0,6 2,6 4,4 4,2 2,0 0,0'], E: ['4,0 0,0 0,6 4,6', '0,3 3,3'], F: ['4,0 0,0 0,6', '0,3 3,3'], G: ['4,1 3,0 1,0 0,2 0,4 1,6 3,6 4,5 4,3 2.5,3'],
    H: ['0,0 0,6', '4,0 4,6', '0,3 4,3'], I: ['2,0 2,6'], J: ['3.5,0 3.5,5 2.5,6 1,6 0,5'], K: ['0,0 0,6', '4,0 0,3.5', '1.4,2.5 4,6'], L: ['0,0 0,6 4,6'],
    M: ['0,6 0,0 2,3 4,0 4,6'], N: ['0,6 0,0 4,6 4,0'], O: ['2,0 0,1.5 0,4.5 2,6 4,4.5 4,1.5 2,0'], P: ['0,6 0,0 3,0 4,1.5 3,3 0,3'],
    R: ['0,6 0,0 3,0 4,1.5 3,3 0,3', '2,3 4,6'], S: ['4,0.8 3,0 1,0 0,1.5 1,3 3,3 4,4.5 3,6 1,6 0,5.2'], T: ['0,0 4,0', '2,0 2,6'],
    U: ['0,0 0,4.5 1.5,6 2.5,6 4,4.5 4,0'], V: ['0,0 2,6 4,0'], Y: ['0,0 2,3 4,0', '2,3 2,6'], Z: ['0,0 4,0 0,6 4,6'],
    0: ['2,0 0,1.5 0,4.5 2,6 4,4.5 4,1.5 2,0'], 1: ['1,1.5 2.5,0 2.5,6'], 2: ['0,1 1,0 3,0 4,1 4,2 0,6 4,6'], 3: ['0,0 4,0 2,2.5 4,4 3,6 0,6'], 4: ['3,6 3,0 0,4 4,4'],
    5: ['4,0 0,0 0,3 3,2.6 4,4 3,6 0,6'], 6: ['3.5,0 1,1 0,4 1,6 3,6 4,4.5 3,3 0.3,3.4'], 7: ['0,0 4,0 1.5,6'], 8: ['2,3 0.5,1.5 2,0 3.5,1.5 2,3 0,4.5 2,6 4,4.5 2,3'], 9: ['4,3 1,3 0,1.5 1,0 3,0 4,1.5 4,3 3,6 1,6'],
    '!': ['2,0 2,4', '2,5.6 2,6'], '?': ['0,1 1,0 3,0 4,1 4,2 2,3.2 2,4.2', '2,5.6 2,6'], '.': ['1.6,5.7 2,6'], ',': ['2,5.3 1.2,6.8'], ':': ['2,1.8 2,2.2', '2,4.8 2,5.2'],
    '-': ['0.8,3 3.2,3'], "'": ['2.2,0 1.8,1.4'], '/': ['0,6 4,0'], '+': ['2,1.5 2,4.5', '0.5,3 3.5,3'], '>': ['0.5,1 3.5,3 0.5,5'],
  };
  const MARK = { 'Ç': ['C', ['2.2,6.2 2.6,6.9 1.6,7.4']], 'Ğ': ['G', ['1,-1.6 2,-1 3,-1.6']], 'İ': ['I', ['2,-1.7 2,-1.2']], 'Ö': ['O', ['1,-1.6 1,-1.1', '3,-1.6 3,-1.1']], 'Ş': ['S', ['2.2,6.2 2.6,6.9 1.6,7.4']], 'Ü': ['U', ['1,-1.6 1,-1.1', '3,-1.6 3,-1.1']], 'Â': ['A', ['1,-1 2,-1.8 3,-1']] };
  const glyph = (ch) => (MARK[ch] ? [...G[MARK[ch][0]], ...MARK[ch][1]] : G[ch]);
  const width = (ch) => (ch === ' ' ? 2.4 : ch === 'I' || ch === 'İ' || ch === '!' || ch === '.' || ch === ':' || ch === ',' || ch === "'" ? 2.2 : 4);
  const upper = (s) => String(s).toLocaleUpperCase('tr');
  const GAP = 1.5;
  /** Yazının `size` piksel boyundaki genişliği. */
  function measure(text, size) {
    let w = 0;
    for (const ch of upper(text)) w += width(ch) + GAP;
    return Math.max(0, w - GAP) * (size / 6);
  }
  /** o: {x, y (üst sol), size, color, outline, seed, weight, slant} */
  function draw(c, text, o) {
    const u = o.size / 6, slant = o.slant ?? -0.12;
    let s = (o.seed ?? 7) * 2654435761 % 2147483647 || 11;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647) - 0.5;
    const strokes = [];
    let x = 0;
    for (const ch of upper(text)) {
      const parts = glyph(ch);
      const dy = rnd() * 0.45, sc = 1 + rnd() * 0.08;
      if (parts) {
        const narrow = width(ch) < 4 ? -0.9 : 0;
        for (const part of parts) strokes.push(part.split(' ').map((q) => { const [px, py] = q.split(',').map(Number); const yy = py * sc + dy + rnd() * 0.22; return [(x + px + narrow + rnd() * 0.22) * u + (6 - yy) * u * -slant, yy * u]; }));
      }
      x += width(ch) + GAP;
    }
    c.save();
    c.translate(o.x, o.y);
    c.lineCap = 'round'; c.lineJoin = 'round';
    const weight = o.weight ?? u * 1.15;
    const pass = (color, w) => {
      c.strokeStyle = color; c.lineWidth = w;
      for (const pts of strokes) { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.stroke(); }
    };
    if (o.outline) pass(o.outline, weight + Math.max(4, u * 1.1));
    pass(o.color || '#17233f', weight);
    c.restore();
  }
  window.YAZI = { measure, draw, glyph, upper };
})();
