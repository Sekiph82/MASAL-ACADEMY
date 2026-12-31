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
  // Kompozisyon görevi: parçalar taşınır; rule.type kuralı seçer.
  const comp = (kind, list, rule, o = {}) => task(kind, list.map(([shape, q = {}]) => p(shape, { move: true, depth: 0.49, amp: 0.062, k: 0.55, ...q })), { rule, ...o });

  const LEVELS = [
    { room: 'studio', mat: 'brass', tasks: [ // 1 gölgeyi tanıma
      task('model', [p('elma')]), task('guided', [p('testi')]), task('solo', [p('sise')]), task('new', [p('armut', { style: 'posts', axes: 'p' })])] },
    { room: 'studio', mat: 'wood', tasks: [ // 2 bir parça, iki okuma
      task('guided', [p('kase', { axes: 'r' })]), task('solo', [p('kase', { axes: 'yr', target: { roll: 180 } })], { label: 'can' })] },
    { room: 'studio', mat: 'porcelain', tasks: [ // 3 hangi parça bu gölgeyi verir
      task('guided', [p('testi')], { choose: { i: 0, options: ['elma', 'testi', 'fincan'], blind: true }, ref: true }),
      task('solo', [p('caydanlik')], { choose: { i: 0, options: ['vazo', 'kase', 'caydanlik'], blind: true }, ref: true })] },
    { room: 'studio', mat: 'copper', tasks: [ // 4 lambaya yaklaşan büyür
      task('guided', [p('testi', { k: 0.66, at: [-0.75, 0], move: true, size: true, depth: 0.5 }), p('elma', { k: 0.45, at: [0.75, -0.35], move: true, size: true, depth: 0.64 })]),
      task('solo', [p('surahi', { k: 0.66, at: [0.7, 0], move: true, size: true, depth: 0.64 }), p('limon', { k: 0.45, at: [-0.75, -0.32], move: true, size: true, depth: 0.5 })])] },
    { room: 'studio', mat: 'wire', tasks: [trio('guided', ['sise', 'elma', 'armut']), trio('solo', ['testi', 'limon', 'fincan'])] }, // 5 simetrik üçgen
    { room: 'attic', mat: 'iron', tasks: [lampTask('guided', 'd', [p('lale')]), lampTask('solo', 'd', [p('uzum')])] }, // 6 ışığın uzaklığı
    { room: 'attic', mat: 'wood', tasks: [lampTask('guided', 'xy', [p('muz', { style: 'posts' })]), lampTask('solo', 'xy', [p('caydanlik', { style: 'shards' })])] }, // 7 ışığın yönü
    { room: 'attic', mat: 'porcelain', tasks: [ // 8 iki temel biçim, tek nesne
      joined('guided', 'agac', p('kure', { k: 0.72, at: [0, 0.3], axes: 'p', style: 'shards' }), p('silindir', { k: 0.42, at: [0, -0.62], axes: 'y', decoys: false })),
      joined('solo', 'sise', p('silindir', { k: 0.4, at: [0, 0.68], axes: 'yr', decoys: false }), p('silindir', { k: 0.76, at: [0, -0.34], axes: 'yp' }))] },
    { room: 'attic', mat: 'iron', tasks: [ // 9 boşluk (negatif alan)
      comp('guided', [['profilSol', { k: 0.8, axes: '', style: 'shards' }], ['profilSag', { k: 0.8, axes: 'y' }]], { type: 'gap' }, { label: 'bosluk' }),
      comp('solo', [['profilSol', { k: 0.8, axes: 'y' }], ['profilSag', { k: 0.8, axes: 'y', style: 'shards' }]], { type: 'gap' }, { label: 'bosluk' })] },
    { room: 'attic', mat: 'brass', tasks: [ // 10 örtme
      comp('guided', [['elma', { k: 0.55 }], ['testi', { k: 0.72 }]], { type: 'overlap', front: 'elma' }),
      comp('solo', [['fincan', { k: 0.55 }], ['surahi', { k: 0.72 }]], { type: 'overlap', front: 'fincan' })] },
    { room: 'green', mat: 'wood', tasks: [ // 11 bağlı parçalar
      task('guided', [p('vazo', { k: 0.62, at: [-0.7, 0], drags: 1 }), p('armut', { k: 0.55, at: [0.8, -0.2] })]),
      task('solo', [p('fener', { k: 0.6, at: [-0.7, 0], axes: 'yp', drags: 1, depth: 0.5 }), p('uzum', { k: 0.55, at: [0.8, -0.2], axes: 'yp', depth: 0.64 })])] },
    { room: 'green', mat: 'porcelain', tasks: [ // 12 ritim
      comp('guided', [['armut', { size: true, k: 0.5 }], ['armut', { size: true, k: 0.5 }], ['armut', { size: true, k: 0.5 }]], { type: 'rhythm' }),
      comp('solo', [['mum', { size: true, k: 0.5 }], ['mum', { size: true, k: 0.5 }], ['mum', { size: true, k: 0.5 }]], { type: 'rhythm' })] },
    { room: 'green', mat: 'copper', tasks: [ // 13 dengeyi onarma
      trio('guided', ['vazo', 'elma', 'armut'], {}, [{ lock: true, axes: '' }, { lock: true, axes: '' }, { axes: 'r' }]),
      trio('solo', ['lale', 'fincan', 'limon'], {}, [{ lock: true, axes: '' }, { axes: 'r' }, { lock: true, axes: '' }])] },
    { room: 'green', mat: 'wire', tasks: [ // 14 yükselterek tepe
      trio('guided', ['elma', 'fincan', 'limon'], { rule: { focus: 'elma' }, lift: true }),
      trio('solo', ['limon', 'elma', 'kase'], { rule: { focus: 'limon' }, lift: true })] },
    { room: 'green', mat: 'wood', tasks: [ // 15 önde - arkada
      comp('guided', [['testi', { size: true }], ['elma', { size: true }], ['limon', { size: true }]], { type: 'depth', front: 'testi' }),
      comp('solo', [['fincan', { size: true }], ['armut', { size: true }], ['mum', { size: true }]], { type: 'depth', front: 'fincan' })] },
    { room: 'stage', mat: 'brass', tasks: [ // 16 eskizdeki boy oranı
      comp('guided', [['sise', { size: true }], ['elma', { size: true }], ['armut', { size: true }]], { type: 'line', ratio: true }, { ref: true }),
      comp('solo', [['testi', { size: true }], ['fincan', { size: true }], ['limon', { size: true }]], { type: 'line', ratio: true }, { ref: true })] },
    { room: 'stage', mat: 'iron', tasks: [ // 17 ayna simetrisi ve eksen
      comp('guided', [['testiAyna', { k: 0.62 }], ['testi', { k: 0.62 }]], { type: 'mirror', axis: true }),
      comp('solo', [['testi', { k: 0.62, axes: 'yp' }], ['testiAyna', { k: 0.62, axes: 'yp' }]], { type: 'mirror', axis: true })] },
    { room: 'stage', mat: 'porcelain', tasks: [ // 18 yarımı tamamlama
      comp('guided', [['vazoSol', { k: 0.85 }], ['vazoSag', { k: 0.85, decoys: false }]], { type: 'join' }, { label: 'vazo', choose: { i: 1, options: ['testiSag', 'vazoSag'] } }),
      comp('solo', [['vazoSol', { k: 0.85, style: 'shards' }], ['vazoSag', { k: 0.85, decoys: false }]], { type: 'join' }, { label: 'vazo', choose: { i: 1, options: ['surahiSag', 'testiSag', 'vazoSag'] } })] },
    { room: 'stage', mat: 'copper', tasks: [ // 19 taslaktan yerleştirme
      comp('solo', [['caydanlik', { axes: 'yp' }], ['elma'], ['armut']], { type: 'plan', spots: [[0.55, -0.25], [-1.05, 0.35], [-0.35, -0.5]] }),
      comp('new', [['uzum', { axes: 'yp' }], ['muz'], ['testi']], { type: 'plan', spots: [[-0.95, -0.35], [0.15, 0.4], [1.2, -0.2]] })] },
    { room: 'stage', mat: 'brass', tasks: [ // 20 kendi resmin
      trio('new', ['fener', 'limon', 'fincan'], { choose: { i: 0, options: ['fener', 'testi', 'lale'], free: true }, frame: true }, [{ axes: 'yp' }, { axes: 'y' }, { axes: 'y' }])] },
  ].map((l, i) => ({ ...l, id: `G06-08-05-L${String(i + 1).padStart(2, '0')}` }));

  // Tek başına görev ipucuyla çözülürse aynı görev bu yeni parçalarla tekrar gelir.
  const SWAP = { elma: 'limon', limon: 'elma', testi: 'surahi', surahi: 'testi', sise: 'mum', mum: 'sise', armut: 'limon', vazo: 'fener', fener: 'vazo', fincan: 'kase', kase: 'fincan', caydanlik: 'testi', muz: 'armut', uzum: 'lale', lale: 'uzum' };
  // Bunlar yer değiştirmez: görevin anlamı biçime bağlı (yarım, ayna, boşluk).


  window.GOLGE_LEVELS = { LEVELS, SWAP };
})();
