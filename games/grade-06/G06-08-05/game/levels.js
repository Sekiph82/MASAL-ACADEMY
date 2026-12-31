// Gölge Atölyesi — 20 seviyenin verisi (SAF). Her görevde havada asılı soyut parçalar; resim duvarda gölge olarak çıkar.
// parça: axes (y yana, p öne, r burma), move (gölgeyi taşı), size (lambaya yaklaştır/uzaklaştır), lock (kımıldamaz),
// drags (bu parça çevrilince şu parça da döner), target (hedef duruş), parts (siluetin yalnız bu çokgenleri), depth.
// görev: lamp ('d' | 'xy' | 'xyd'), rule (üçgen: focus, twins, ratio, axis), choose (parça seçimi), frame.
(() => {
  const p = (shape, o = {}) => ({ shape, style: 'slats', k: 1, at: [0, 0], axes: 'y', ...o });
  const task = (kind, pieces, o = {}) => ({ kind, pieces, ...o });
  const AT3 = [[0, 0.15], [-0.95, -0.25], [0.95, -0.25]];
  const trio = (kind, shapes, o = {}, piece = {}) => task(kind, shapes.map((s, i) => p(s, { k: 0.55, at: AT3[i], move: true, depth: 0.49, amp: 0.062, ...(Array.isArray(piece) ? piece[i] : piece) })), { rule: {}, ...o });
  const lampTask = (kind, lamp, pieces) => task(kind, pieces.map((q) => ({ amp: 0.15, decoys: false, ...q, axes: '' })), { lamp });
  // Temel biçim parçası: gölgede yalnız küre, silindir, koni.
  const solid = (shape, k, at, o = {}) => p(shape, { k, at, axes: 'y', move: true, style: 'slats', decoys: false, depth: 0.49, amp: 0.06, ...o });
  // İki parça tek gölge: biri yakın, biri uzak asılı durur.
  const joined = (kind, label, a, b) => task(kind, [{ ...a, depth: 0.45 }, { ...b, depth: 0.68 }], { label });

  const LEVELS = [
    { room: 'studio', mat: 'brass', tasks: [
      task('model', [p('elma')]), task('guided', [p('testi')]), task('solo', [p('sise')]), task('new', [p('armut', { style: 'posts', axes: 'p' })])] },
    { room: 'studio', mat: 'wood', tasks: [task('guided', [p('vazo', { axes: 'yp' })]), task('solo', [p('caydanlik', { axes: 'yp', style: 'posts' })])] },
    { room: 'studio', mat: 'porcelain', tasks: [
      task('guided', [p('fener', { axes: 'ypr', style: 'shards' })]), task('solo', [p('surahi', { axes: 'ypr', style: 'shards' })]),
      // Aynı parça, iki okuma: dik durunca kâse, ters dönünce çan.
      task('guided', [p('kase', { axes: 'r' })]), task('solo', [p('kase', { axes: 'yr', target: { roll: 180 } })], { label: 'can' })] },
    { room: 'studio', mat: 'copper', tasks: [
      task('guided', [p('testi', { k: 0.66, at: [-0.75, 0], move: true, depth: 0.5 }), p('elma', { k: 0.45, at: [0.75, -0.35], move: true, depth: 0.64 })]),
      task('solo', [p('surahi', { k: 0.66, at: [0.7, 0], move: true, depth: 0.64 }), p('limon', { k: 0.45, at: [-0.75, -0.32], move: true, depth: 0.5 })])] },
    { room: 'studio', mat: 'wire', tasks: [trio('guided', ['sise', 'elma', 'armut']), trio('solo', ['testi', 'limon', 'fincan'])] },
    { room: 'attic', mat: 'iron', tasks: [lampTask('guided', 'd', [p('lale')]), lampTask('solo', 'd', [p('uzum')])] },
    { room: 'attic', mat: 'wood', tasks: [lampTask('guided', 'xy', [p('muz', { style: 'posts' })]), lampTask('solo', 'xy', [p('caydanlik', { style: 'shards' })])] },
    { room: 'attic', mat: 'porcelain', tasks: [
      task('guided', [solid('koni', 0.6, [0, 0.25]), solid('kure', 0.45, [-0.9, -0.3]), solid('kure', 0.45, [0.9, -0.3])], { rule: {} }),
      task('solo', [solid('silindir', 0.62, [0, 0.15]), solid('koni', 0.45, [-0.95, -0.28]), solid('koni', 0.45, [0.95, -0.28])], { rule: {} })] },
    { room: 'attic', mat: 'iron', tasks: [
      joined('guided', 'armut', p('koni', { k: 0.5, at: [0, 0.35], axes: 'y', decoys: false }), p('kure', { k: 0.68, at: [0, -0.35], axes: 'p', style: 'shards' })),
      joined('solo', 'sise', p('silindir', { k: 0.4, at: [0, 0.68], axes: 'yr', decoys: false }), p('silindir', { k: 0.76, at: [0, -0.34], axes: 'yp' })),
      // Aynı temel biçimlerle üçgen.
      trio('solo', ['koni', 'silindir', 'kure'], {}, [{ axes: 'r', style: 'slats', decoys: false }, { axes: 'yp', decoys: false }, { axes: 'y', style: 'shards', decoys: false }])] },
    { room: 'attic', mat: 'brass', tasks: [
      lampTask('guided', 'xyd', [p('testi', { k: 0.6, at: [-0.7, 0.1] }), p('elma', { k: 0.5, at: [0.8, -0.25], style: 'posts' })]),
      lampTask('solo', 'xyd', [p('vazo', { k: 0.6, at: [-0.7, 0.1], style: 'shards' }), p('mum', { k: 0.6, at: [0.8, -0.2] })])] },
    { room: 'green', mat: 'wood', tasks: [
      task('guided', [p('vazo', { k: 0.62, at: [-0.7, 0], drags: 1 }), p('armut', { k: 0.55, at: [0.8, -0.2] })]),
      task('solo', [p('fener', { k: 0.6, at: [-0.7, 0], axes: 'yp', drags: 1, depth: 0.5 }), p('uzum', { k: 0.55, at: [0.8, -0.2], axes: 'yp', depth: 0.64 })]),
      trio('solo', ['lale', 'limon', 'fincan'], {}, [{ drags: 1 }, {}, {}])] },
    { room: 'green', mat: 'porcelain', tasks: [trio('guided', ['surahi', 'elma', 'limon']), trio('solo', ['fener', 'armut', 'uzum'], {}, { axes: 'yp' })] },
    { room: 'green', mat: 'copper', tasks: [
      trio('guided', ['vazo', 'elma', 'armut'], {}, [{ lock: true, axes: '' }, { lock: true, axes: '' }, { axes: 'r' }]),
      trio('solo', ['lale', 'fincan', 'limon'], {}, [{ lock: true, axes: '' }, { axes: 'r' }, { lock: true, axes: '' }])] },
    { room: 'green', mat: 'wire', tasks: [
      trio('guided', ['elma', 'fincan', 'limon'], { rule: { focus: 'elma' }, lift: true }),
      trio('solo', ['limon', 'elma', 'kase'], { rule: { focus: 'limon' }, lift: true }, { axes: 'y' })] },
    { room: 'green', mat: 'wood', tasks: [
      trio('guided', ['mum', 'armut', 'fincan'], { rule: { focus: 'mum' } }),
      trio('solo', ['fincan', 'armut', 'mum'], { rule: { focus: 'fincan' } })] },
    { room: 'stage', mat: 'brass', tasks: [
      trio('guided', ['sise', 'elma', 'armut'], { rule: { ratio: true }, ref: true }, { size: true }),
      trio('solo', ['testi', 'fincan', 'limon'], { rule: { ratio: true }, ref: true }, { size: true, axes: 'y' })] },
    { room: 'stage', mat: 'iron', tasks: [
      trio('guided', ['fener', 'kure', 'kure'], { rule: { axis: true } }, { axes: 'y' }),
      trio('solo', ['surahi', 'limon', 'fincan'], { rule: { axis: true } }, { axes: 'y' })] },
    { room: 'stage', mat: 'porcelain', tasks: [
      trio('guided', ['sise', 'elma', 'elma'], { rule: { twins: true }, choose: { i: 2, options: ['armut', 'elma'] } }),
      trio('solo', ['vazo', 'limon', 'limon'], { rule: { twins: true }, choose: { i: 2, options: ['limon', 'kase', 'fincan'] } })] },
    { room: 'stage', mat: 'copper', tasks: [
      trio('solo', ['caydanlik', 'elma', 'armut'], { rule: { focus: 'caydanlik' } }, [{ axes: 'yp', depth: 0.48 }, { depth: 0.66 }, { depth: 0.66 }]),
      trio('new', ['uzum', 'muz', 'testi'], { rule: { focus: 'testi' } }, { axes: 'yp' })] },
    { room: 'stage', mat: 'brass', tasks: [
      trio('new', ['fener', 'limon', 'fincan'], { choose: { i: 0, options: ['fener', 'testi', 'lale'], free: true }, frame: true }, [{ axes: 'yp' }, { axes: 'y' }, { axes: 'y' }])] },
  ].map((l, i) => ({ ...l, id: `G06-08-05-L${String(i + 1).padStart(2, '0')}` }));

  // Tek başına görev ipucuyla çözülürse aynı görev bu yeni parçalarla tekrar gelir.
  const SWAP = { elma: 'limon', limon: 'elma', testi: 'surahi', surahi: 'testi', sise: 'mum', mum: 'sise', armut: 'limon', vazo: 'fener', fener: 'vazo', fincan: 'kase', kase: 'fincan', caydanlik: 'testi', muz: 'armut', uzum: 'lale', lale: 'uzum' };

  window.GOLGE_LEVELS = { LEVELS, SWAP };
})();
