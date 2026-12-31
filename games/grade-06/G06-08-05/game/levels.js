// Gölge Atölyesi — 20 seviyenin verisi (SAF). mech: turn (gölge), light (lamba), place (masa düzeni).
// kind: model (örnek) · guided (yardımla) · solo (tek başına) · new (yeni durum).
(() => {
  const ITEM = { // masadaki gerçek nesnelerin boyu ve eni (masa birimi)
    elma: [0.34, 0.32], armut: [0.46, 0.3], sise: [0.8, 0.28], testi: [0.62, 0.46], vazo: [0.68, 0.38], fincan: [0.26, 0.44],
    mum: [0.52, 0.26], caydanlik: [0.44, 0.58], kure: [0.36, 0.36], silindir: [0.62, 0.3], koni: [0.56, 0.38],
  };
  const p = (shape, o = {}) => ({ shape, style: 'slats', k: 1, at: [0, 0], axes: 'y', move: false, ...o });
  const turn = (kind, pieces, o = {}) => ({ mech: 'turn', kind, pieces, ...o });
  const solid = (shape, k, at) => p(shape, { k, at, axes: '', move: true, style: 'shards', decoys: false });
  const it = (id, o = {}) => ({ id, shape: o.shape || id, ...o });
  const place = (kind, items, o = {}) => ({ mech: 'place', kind, items, ...o });
  const lightT = (kind, shapes, params, o = {}) => ({ mech: 'light', kind, shapes, params, ...o });
  const trio = (kind, shapes, o) => turn(kind, shapes.map((s, i) => p(s, { k: 0.55, at: [[0, 0.15], [-0.95, -0.25], [0.95, -0.25]][i], move: true })), { rule: {}, ...o });

  const LEVELS = [
    { room: 'studio', mat: 'brass', tasks: [
      turn('model', [p('elma')]), turn('guided', [p('testi')]), turn('solo', [p('sise')]), turn('new', [p('armut', { style: 'posts', axes: 'p' })])] },
    { room: 'studio', mat: 'wood', tasks: [
      turn('guided', [p('vazo', { axes: 'yp' })]), turn('solo', [p('caydanlik', { axes: 'yp', style: 'posts' })])] },
    { room: 'studio', mat: 'porcelain', tasks: [
      turn('guided', [p('armut', { axes: 'ypr', style: 'shards' })]), turn('solo', [p('testi', { axes: 'ypr', style: 'shards' })])] },
    { room: 'studio', mat: 'copper', tasks: [
      turn('guided', [p('testi', { k: 0.66, at: [-0.75, 0], move: true }), p('elma', { k: 0.45, at: [0.75, -0.35], move: true })]),
      turn('solo', [p('vazo', { k: 0.66, at: [0.7, 0], move: true }), p('fincan', { k: 0.5, at: [-0.75, -0.32], move: true })])] },
    { room: 'studio', mat: 'wire', tasks: [trio('guided', ['sise', 'elma', 'armut']), trio('solo', ['testi', 'elma', 'fincan'])] },
    { room: 'attic', mat: 'iron', tasks: [lightT('guided', ['testi'], 'd'), lightT('solo', ['sise'], 'd')] },
    { room: 'attic', mat: 'wood', tasks: [lightT('guided', ['vazo'], 'xy'), lightT('solo', ['caydanlik'], 'xy')] },
    { room: 'attic', mat: 'porcelain', tasks: [
      turn('guided', [solid('koni', 0.5, [0, 0.25]), solid('kure', 0.42, [-0.9, -0.3]), solid('kure', 0.42, [0.9, -0.3])], { rule: {} }),
      turn('solo', [solid('silindir', 0.62, [0, 0.15]), solid('koni', 0.45, [-0.95, -0.28]), solid('koni', 0.45, [0.95, -0.28])], { rule: {} })] },
    { room: 'attic', mat: 'iron', tasks: [
      turn('solo', [p('vazo')], { choose: ['testi', 'vazo', 'sise'] }),
      place('solo', [it('vazo'), it('elma'), it('armut')], {})] },
    { room: 'attic', mat: 'brass', tasks: [lightT('guided', ['testi', 'elma'], 'xyd'), lightT('solo', ['vazo', 'mum'], 'xyd')] },
    { room: 'green', mat: 'wood', tasks: [
      turn('guided', ['sise', 'elma', 'elma'].map((s, i) => p(s, { k: 0.52, at: [[0, 0.1], [-0.9, -0.3], [0.9, -0.3]][i], axes: '', move: true })), { rule: {} }),
      turn('solo', ['vazo', 'armut', 'fincan'].map((s, i) => p(s, { k: 0.52, at: [[0, 0.1], [-0.9, -0.3], [0.9, -0.3]][i], axes: '', move: true, style: 'posts' })), { rule: {} })] },
    { room: 'green', mat: 'porcelain', tasks: [place('guided', [it('sise'), it('elma'), it('armut')]), place('solo', [it('testi'), it('elma'), it('kure')])] },
    { room: 'green', mat: 'copper', tasks: [
      place('guided', [it('vazo', { at: 0 }), it('elma', { at: -0.8 }), it('armut', { at: 1.4 })], { fixed: ['vazo', 'elma'] }),
      place('solo', [it('vazo', { at: 0 }), it('fincan', { at: 0.9 }), it('mum', { at: 0.4 })], { fixed: ['vazo', 'fincan'] })] },
    { room: 'green', mat: 'wire', tasks: [
      place('guided', [it('mum'), it('elma'), it('armut')], { platforms: [{ id: 'kitap', h: 0.34 }] }),
      place('solo', [it('mum'), it('elma'), it('armut')], { platforms: [{ id: 'kitap', h: 0.34 }], rule: { differ: true } })] },
    { room: 'green', mat: 'wood', tasks: [
      place('guided', [it('elma'), it('fincan'), it('armut')], { platforms: [{ id: 'ortu', h: 0.44 }], rule: { focus: 'elma' } }),
      place('solo', [it('fincan'), it('elma'), it('mum')], { platforms: [{ id: 'ortu', h: 0.44 }], rule: { focus: 'fincan' } })] },
    { room: 'stage', mat: 'brass', tasks: [
      place('guided', [it('sise'), it('elma'), it('armut')], { rule: { ratio: { sise: 1.25, elma: 1, armut: 1 } } }),
      place('solo', [it('testi'), it('fincan'), it('elma')], { rule: { ratio: { testi: 1.25, fincan: 1, elma: 0.75 } } })] },
    { room: 'stage', mat: 'iron', tasks: [
      place('guided', [it('silindir'), it('kure', { shape: 'kure' }), it('kure2', { shape: 'kure' })], { rule: { axis: true }, view: 'sketch' }),
      place('solo', [it('koni'), it('kure'), it('fincan')], { rule: { axis: true }, view: 'sketch' })] },
    { room: 'stage', mat: 'porcelain', tasks: [
      place('guided', [it('sise'), it('elma'), it('elma2', { shape: 'elma' }), it('armut'), it('mum')], { choose: true, rule: { twins: true } }),
      place('solo', [it('testi'), it('fincan'), it('armut'), it('armut2', { shape: 'armut' }), it('elma')], { choose: true, rule: { twins: true } })] },
    { room: 'stage', mat: 'copper', tasks: [
      place('solo', [it('vazo'), it('caydanlik'), it('elma'), it('armut'), it('mum')], { choose: true, rule: { focus: 'caydanlik' }, platforms: [{ id: 'kitap', h: 0.34 }] }),
      place('new', [it('fincan'), it('testi'), it('elma'), it('armut'), it('sise')], { choose: true, rule: { focus: 'testi' } })] },
    { room: 'stage', mat: 'brass', tasks: [
      place('new', [it('sise'), it('testi'), it('vazo'), it('elma'), it('armut'), it('mum')], { choose: true, platforms: [{ id: 'kitap', h: 0.34 }, { id: 'ortu', h: 0.44 }], gallery: true })] },
  ].map((l, i) => ({ ...l, id: `G06-08-05-L${String(i + 1).padStart(2, '0')}` }));

  window.GOLGE_LEVELS = { LEVELS, ITEM };
})();
