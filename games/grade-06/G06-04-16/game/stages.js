// L05–L20'nin ormandaki kurulumu. Hangi cevabın doğru olduğu burada bilinmez: yalnız yer, nesne ve ad.
import { groundZ, landAxis } from './forest/world.js';
import { SITES, NAMED_SITES, JAY_SPOTS, ARENA, LIMB_S, onLimb, arenaPoint, arenaRow, riverY, treeSpot, LITTER_AT } from './places.js';
import { TREES, mouth } from './course.js';

const g = (x, y, lift = 0) => [x, y, groundZ(x, y) + lift];
const rotate = (list, n) => list.map((_, i) => list[(i + n) % list.length]);
const heading = (a, b) => { const x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1; return [x / l, y / l, 0]; };
const facing = (heading(ARENA.to, ARENA.from)); // levhalar oyuncuya döner
export const YAW = Math.atan2(facing[1], facing[0]);

/** Sorunun dünyadaki görünüşü (kuş ve insan görevlerinde). */
export function problem(E, fx, name, [x, y], scale = 1, dirty = true) {
  const s = scale;
  if (name === 'litter') E.kit.add('p-litter', 'litterRest', g(x, y), .4, { scale: 2.2 * s, blob: false });
  else if (name === 'fire') {
    E.kit.add('p-fire', 'fire', g(x, y), 0, { scale: 1.6 * s });
    fx.push({ id: 'flame', e: E.fx.add('flame', g(x, y, .05)) }, { id: 'smoke', e: E.fx.add('smoke', g(x, y, .2)) });
  } else if (name === 'stumps') E.kit.add('p-stumps', 'stumps', g(x, y), 0, { scale: 1.0 * s, blob: false });
  else if (name === 'tap') {
    E.kit.add('p-tap', 'tap', g(x, y), 0, { scale: 2.2 * s, gloss: .8 });
    E.water.puddle(x + .36 * s, y, .42 * s);
    const spout = x + .215 * 2.2 * s, high = .515 * 2.2 * s, low = groundZ(spout, y) + .03;
    fx.push({ id: 'drip', e: E.fx.add('stream', [spout, y, low], groundZ(x, y) + high - low) }, { id: 'drip', e: E.fx.add('splash', [spout, y, low]) });
  } else if (name === 'noise') {
    E.kit.add('p-noise', 'radio', g(x, y), 2.2, { scale: 2.6 * s });
    fx.push({ id: 'noise', e: E.fx.add('noise', g(x, y, .9)) });
  } else if (name === 'balloons') E.kit.add('p-balloons', 'balloons', g(x, y), 0, { scale: 1.8 * s, gloss: 1.4 });
  else if (name === 'river' && dirty) {
    // derede yüzen çöpler
    [[-.7, .05], [.05, -.18], [.75, .12]].forEach(([dx], i) => E.kit.add(`p-river-${i}`, 'litterRest', [x + dx, riverY(x + dx), groundZ(x + dx, riverY(x + dx)) + .03], i * 2.1, { scale: 1.5 * s, blob: false }));
    E.water.setDirty(1);
  }
}

// ------------------------------------------------------------ sincap
/** Dal yolundaki kalıcı yerler: üç ağaçta kuş evi, kovuk ve yuva; çadır ağacının altında çadır. Cevaptan bağımsızdır. */
/** `big`: süzülme görevinde kuş evi, kovuk ve yuva uzaktan da seçilsin diye büyütülür. */
export function courseProps(E, big = 1) {
  const put = (id, kind, key, scale, lift = 0, out = .08) => { const m = mouth(key); return E.kit.add(id, kind, [m.at[0] + m.dir[0] * out, m.at[1] + m.dir[1] * out, m.at[2] + lift], Math.atan2(m.dir[1], m.dir[0]), { scale, blob: false }); };
  put('feature-river', 'birdbox', 'river', 1.35 * big, -.02 * big, big > 1 ? .14 : .08); put('feature-oak', 'knot', 'oak', 1.25 * big * (big > 1 ? 1.25 : 1), -.1 * big, big > 1 ? -.01 : -.03); put('feature-tent', 'nest', 'tent', 1.6 * big * (big > 1 ? 1.5 : 1), -.03, big > 1 ? .16 : .08);
  E.kit.add('tent', 'tent', g(...LITTER_AT.tent), Math.atan2(TREES.tent.at[1] - LITTER_AT.tent[1], TREES.tent.at[0] - LITTER_AT.tent[0]), { scale: big > 1 ? 6.4 : 4.2 });
}
/** Yer görevleri: gidilecek ağacın ağzı. */
const PLACE_SPOT = { at_oak: 'oak', at_river: 'river', at_tent: 'tent' };
const feather = (E, id) => { const key = id.slice(3), at = treeSpot(key, false), m = mouth(key); E.kit.add(id, 'feather', at, Math.atan2(m.dir[1], m.dir[0]) + 1.1, { scale: 1.2, gloss: .5, blob: false }); return { id, item: id, at: [at[0], at[1], at[2] + .02], reach: .5 }; };
const spotCand = (id, key, item) => ({ id, item, at: treeSpot(key, true), reach: .5 });
function placeSpots(E, ids) {
  return ids.map((id) => {
    if (PLACE_SPOT[id]) return spotCand(id, PLACE_SPOT[id], `feature-${PLACE_SPOT[id]}`);
    if (id.startsWith('br_')) return feather(E, id);
    // haberci notu: kuş evinde ya da kovukta
    if (id.startsWith('note_')) {
      const key = id.slice(5), at = treeSpot(key, true), m = mouth(key);
      E.kit.add(id, 'note', at, Math.atan2(m.dir[1], m.dir[0]), { scale: 1.15, blob: false });
      return { id, item: id, at, reach: .5 };
    }
    // kampçı: ağacın altında, yerde; sincap notu üstündeki daldan bırakır
    const key = id.slice(5), m = mouth(key), at = treeSpot(key, false), x = at[0] - m.dir[1] * 1.0, y = at[1] + m.dir[0] * 1.0;
    E.kit.person(id, key === 'tent' ? 'camper' : 'camper2', g(x, y), { yaw: Math.atan2(at[1] - y, at[0] - x) });
    // not daldan aşağıdaki kampçıya bırakılır: ayrı bir yuva konmaz (kamera içine giriyordu)
    return { id, item: id, at, reach: .6, ground: g(x, y), look: [id] };
  });
}
const SQ_START = { at: [1.45, -.42], look: [2.9, -.22] };
const SIGN_START = [2.3, -.55];   // levhalar için uzun dalın ötesinden başlanır
const PREP_LOG = [3.2, -.4];
function squirrelItems(E, kind, ids, n) {
  // eşyalar yaşlı meşenin dalında, sincap boyunda: en uzun kenarı bir sincap kadar
  const spots = rotate(LIMB_S.slice(0, ids.length), n);
  return ids.map((id, i) => {
    const at = onLimb(spots[i]);
    E.kit.add(id, id, at, id === 'rod' || id === 'flask' ? 1.57 : 1.2 + i * 1.9, { scale: (id === 'rod' ? .2 : id === 'flask' ? .16 : .13) / E.kit.size(id), gloss: .6, blob: false });
    return { id, item: id, at: [at[0], at[1], at[2] + .03], label: `en.${id}` };
  });
}
// «on / under / behind / between»: dört aynı pusula, dört farklı yer
function prepSpots(E) {
  const from = SQ_START.at;
  const add = (id, kind, p, yaw = 0, o = {}) => E.kit.add(id, kind, p, yaw, o);
  const out = [];
  // mantarın üstünde
  add('m1', 'mushroom', g(2.45, -.22), 0, { scale: .55 });
  out.push({ id: 'on', p: g(2.45, -.22, .55 * (.34 + .62 * .27) + .014), reach: .45 });
  // mantarın arkasında
  add('m2', 'mushroom', g(2.55, -1.15), 2.4, { scale: .55 });
  const h = heading(from, [2.55, -1.15]);
  out.push({ id: 'behind', p: g(2.55 + h[0] * .27, -1.15 + h[1] * .27, .02), reach: .34 });
  // yaprağın altında: yaprak pusulanın üstünde, kenarından görünür
  out.push({ id: 'under', p: g(1.95, -.68, .012), reach: .40 });
  add('leaf', 'bigLeaf', g(1.95, -.68, .01), .7, { scale: .7 });
  // iki kayanın arasında
  add('r1', 'rocks', g(3.3, -.02), 1.0, { scale: 1.3 });
  add('r2', 'rocks', g(3.3, -.92), 4.2, { scale: 1.3 });
  out.push({ id: 'between', p: g(3.3, -.47, .012), reach: .40 });
  return out.map(({ id, p, reach }) => { add(id, 'compass', p, -1.2, { scale: 1.0, gloss: .6, blob: id === 'between' || id === 'behind' }); return { id, item: id, at: p, reach }; });
}
const SIGN_TEXT = {
  quiet: ['Please', 'be quiet.'], feed: ["Don't feed", 'the animals.'], path: ['Stay on', 'the path.'], nest: ["Don't touch", 'the nests.'],
  nopick: ["Don't pick", 'the flowers.'], yespick: ['Pick the', 'flowers.'], noswim: ["Don't swim", 'here.'],
  nothrow: ["Don't throw", 'rubbish.'], yesthrow: ['Throw rubbish', 'here.'], nofire: ["Don't light", 'fires.'], yesfire: ['Light fires', 'here.'],
  t_river: ['Save', 'Our River'], t_trees: ['Save', 'Our Trees'], t_fire: ['No Forest', 'Fires'], t_quiet: ['Quiet,', 'Please'],
  s_rubbish: ["Don't throw", 'rubbish.'], s_clean: ['Clean', 'the river.'], s_plant: ['Plant', 'new trees.'], s_keep: ["Don't cut", 'trees.'], s_water: ['Put out', 'campfires.'], s_matches: ["Don't play", 'with matches.'],
};
function squirrelSigns(E, ids, n) {
  // hepsi bakış yönünün önünde ve sağında: soru kartının altında kalmaz
  const spots = rotate([15, 1, -13, -27].map((a, i) => { const r = a * Math.PI / 180, d = 1.75 + (i % 2) * .22; return [SIGN_START[0] + d * Math.cos(r), SIGN_START[1] + d * Math.sin(r)]; }), n);
  return ids.map((id, i) => {
    const [x, y] = spots[i], h = heading([x, y], SIGN_START);
    E.kit.sign(id, SIGN_TEXT[id], g(x, y), Math.atan2(h[1], h[0]), { scale: .85 });
    return { id, item: id, at: g(x, y, .06), reach: .5 };
  });
}

// ------------------------------------------------------------ kuş
const JAY_START = { at: [1.6, 2.2, 3.0], look: [1.2, -.6], pitch: -.3 };
const CAMP_PROP = { leaves: ['leafPile', 2.4], water: ['pond', 2.0], saplings: ['saplings', 2.3], stones: ['stoneFloor', 2.0] };
const jayCand = (id, p, reach = 2.2) => ({ id, item: null, at: p, reach, air: 3.4 });
function jayItems(E, ids, fx, level) {
  if (ids[0] === 'hiker' || ids[0] === 'angler' || ids[0] === 'photographer') return ids.map((id, i) => {
    const [x, y] = [[4.4, -1.7], [-1.5, -2.4], [2.0, -3.5]][i];
    E.kit.person(id, id, g(x, y)); return { ...jayCand(id, g(x, y, .9)), item: id };
  });
  if (ids.every((id) => CAMP_PROP[id])) return ids.map((id, i) => {
    const [x, y] = JAY_SPOTS[i], [kind, scale] = CAMP_PROP[id];
    E.kit.add(id, kind, g(x, y), i * 1.9, { scale, blob: false }); if (id === 'water') E.water.puddle(x, y, .66); return { ...jayCand(id, g(x, y, .25)), item: id, label: `en.${id}` };
  });
  // sorun yerleri: hepsi ormanda durur
  for (const id of ids) problem(E, fx, id, NAMED_SITES[id], 1, level !== 17); // notu doğrulama görevinde dere temizdir
  return ids.map((id) => {
    if (id === 'oak') return jayCand(id, g(...NAMED_SITES.oak, 1.0), 1.7);
    const [x, y] = NAMED_SITES[id]; return { ...jayCand(id, g(x, y, .3)), item: `p-${id}` };
  });
}

// ------------------------------------------------------------ insan
export const human = () => ({ from: ARENA.from, look: heading(ARENA.from, ARENA.to) });
const HUMAN_PROP = {
  flowers: ['flowers', 1.3], water: ['pond', 1.0], leaves: ['leafPile', 1.0], saplings: ['saplings', 1.0],
  jar: ['jar', 1.8], newspaper: ['newspaper', 1.6], bottle: ['plasticBottle', 1.8], can: ['can', 1.8],
  pot: ['pot', 1.6], paperbin: ['paperbin', 1.1], plasticbin: ['plasticbin', 1.1], metalbin: ['metalbin', 1.1],
  radio: ['radio', 1.5], lamp: ['lamp', 1.6], balloons: ['balloons', 1.2], book: ['book', 1.6],
  wrench: ['wrench', 1.6], bucket: ['bucket', 1.2], bag: ['bag', 1.2], sapling: ['youngTree', 1.0],
};
const EN = Object.fromEntries(Object.keys(HUMAN_PROP).map((k) => [k, `en.${k}`]));
const PROBLEM = ['tap', 'fire', 'litter', 'stumps'];
// [ileri, ilk yan, aralık]: yan artı = sol. Sıralar sağa kaydırılmıştır: sol taraf soru kartınındır.
const ROW = {
  problem: [3.1, .75, 1.05], tool: [1.75, .45, .62], thing: [1.9, .45, .68], station: [3.3, .7, .95],
  signs: [3.3, .75, .85], place: [1.9, .55, .72], disturb: [2.4, .65, .85], title: [1.9, .7, .72], suggest: [3.2, 1.0, .72],
};
const rowPoint = (row, i) => { const [ahead, first, gap] = ROW[row]; return arenaPoint(ahead + (i % 2) * .15, first - i * gap); };
const BOARD = [[1.25, -1.65], [2.05, -1.95], [2.85, -2.25]];
const rowOf = (n, step, index) => {
  if (PROBLEM.includes(step.opts[0]) && step.opts.length === 4) return 'problem';
  if (step.opts[0] === 'wrench') return 'tool';
  if (n === 14) return index === 0 ? 'thing' : 'station';
  if (n === 12) return index === 0 ? 'signs' : 'place';
  if (n === 18) return 'disturb';
  return step.opts[0].startsWith('t_') ? 'title' : 'suggest';
};

/** İnsan görevinin bütün sahnesi bir kez kurulur; yapılan işler sahnede kalır. */
function humanScene(E, n, steps, layout, fx) {
  const cands = {}, built = new Set();
  // son görev: kuşun bulduğu sorun insanın önünde görünür (cümle boş ormana söylenmez)
  const seen = n === 20 && steps.find((s) => s.who === 'jay')?.ans?.[0];
  if (seen) {
    const h = human(), x = h.from[0] + h.look[0] * 1.6, y = h.from[1] + h.look[1] * 1.6;
    if (seen === 'river') E.water.puddle(x, y, .6);
    problem(E, fx, seen === 'river' ? 'litter' : seen, [x, y], seen === 'stumps' ? .6 : .8);
  }
  steps.forEach((step, index) => {
    if (step.who && step.who !== 'human') return; // son görevde sincabın ve kuşun adımları burada kurulmaz
    if (!step.opts || step.opts.every((o) => /^(use_|board_)/.test(o))) return;
    const ids = layout[step.opts.join()], row = rowOf(n, step, index);
    if (built.has(step.opts.join())) return; built.add(step.opts.join());
    ids.forEach((id, i) => {
      const [x, y] = rowPoint(row, i);
      if (SIGN_TEXT[id]) { E.kit.sign(id, SIGN_TEXT[id], g(x, y), YAW, { scale: row === 'title' ? .9 : row === 'suggest' ? 1.2 : 1.2, paper: n === 19 }); cands[id] = { id, item: id, at: g(x, y, .6), reach: .9 }; return; }
      if (PROBLEM.includes(id)) { problem(E, fx, id, [x, y], id === 'stumps' ? .6 : id === 'tap' ? .75 : .8); cands[id] = { id, item: `p-${id}`, at: g(x, y, .3), reach: .95 }; return; }
      const [kind, scale] = HUMAN_PROP[id];
      E.kit.add(id, kind, g(x, y), id === 'radio' || id.endsWith('bin') ? YAW : i * 1.3 + .4, { scale, gloss: id === 'balloons' ? 1.4 : .5, blob: id !== 'water' });
      if (id === 'water') E.water.puddle(x, y, .42);
      cands[id] = { id, item: id, at: g(x, y, .35), reach: .9, label: EN[id] };
      if (id === 'radio') fx.push({ id: 'noise', e: E.fx.add('noise', g(x, y, .45)) });
      if (id === 'lamp') fx.push({ id: 'glow', e: E.fx.add('glow', g(x, y, .6)) });
    });
  });
  // işi yapacağın yer ve posterdeki boş yerler
  for (const step of steps) {
    const id = step.opts?.[0];
    if (id?.startsWith('use_')) { const t = cands[id.slice(4)] || { at: g(...rowPoint('problem', 0), .3), item: null }; cands[id] = { id, target: id.slice(4), item: t.item, at: t.at, reach: 1.0 }; }
  }
  // cevap problemi aynı kimlikle iki yerde yoktur: use_ adayı, seçilen sorunun yanındadır
  for (const [k, [ahead, side]] of BOARD.entries()) if (n === 19) { const [x, y] = arenaPoint(ahead, side), id = `board_${k + 1}`; E.kit.add(id, 'soil', g(x, y), 0, { scale: 1.1 }); cands[id] = { id, item: id, at: g(x, y, .2), reach: .9 }; }
  return cands;
}

/** Bir adımın nesnelerini kurar; oyuncunun başlayacağı yeri de verir. */
/** L6–L10 «atmaca avda»: sincabın önünde, yerde dört saklanma yeri ya da dört eşya; yerleri turdan tura döner. */
const HUNT_LOOK = [2.9, -.35];
export const HUNT_START = { at: [1.45, -.42], look: HUNT_LOOK };
export const CHICK_HOME = [2.12, -.36];
const HIDEOUT = {
  h_under: (E, id, x, y) => E.kit.add(id, 'shelterLeaf', g(x, y), .7, { scale: 1.15, blob: false }),
  h_behind: (E, id, x, y) => E.kit.add(id, 'mushroom', g(x, y), 2.4, { scale: .7 }),
  h_between: (E, id, x, y, h) => { for (const k of [-1, 1]) E.kit.add(k < 0 ? id : `${id}-2`, 'rocks', g(x - h[1] * k * .34, y + h[0] * k * .34), k < 0 ? 1 : 4.2, { scale: 1.15 }); },
  h_in: (E, id, x, y, h) => E.kit.add(id, 'hollowlog', g(x, y), Math.atan2(h[1], h[0]), { scale: .9 }),
  h_on: (E, id, x, y) => E.kit.add(id, 'flatStone', g(x, y), .6, { scale: .9 }),
  h_rocks: (E, id, x, y) => E.kit.add(id, 'rocks', g(x, y), 1.3, { scale: 1.6 }),
  h_fire: (E, id, x, y, h, fx) => { E.kit.add(id, 'fire', g(x, y), 0, { scale: .6 }); E.kit.add(`${id}-2`, 'flames', g(x, y), 0, { scale: .8, blob: false }); },
  h_water: (E, id, x, y) => { E.kit.add(id, 'pond', g(x, y), 0, { scale: .5, blob: false }); E.water.puddle(x, y, .17); },
  h_saplings: (E, id, x, y) => E.kit.add(id, 'saplings', g(x, y), 1.1, { scale: .62, blob: false }),
};
function huntSpots(E, ids, n, fx) {
  const arc = rotate([[17, 1.4], [-4, 1.6], [-24, 1.4], [-46, 1.25]], n);
  // kurtarılacak civciv ortada, açıkta durur
  if (ids.includes('h_on')) E.kit.add('chick', 'chickHurt', g(...CHICK_HOME), Math.PI + .5, { scale: 1.15 });
  return ids.map((id, i) => {
    const [a, d] = arc[i], r = a * Math.PI / 180, x = HUNT_START.at[0] + d * Math.cos(r), y = HUNT_START.at[1] + d * Math.sin(r), h = heading([x, y], HUNT_START.at);
    if (HIDEOUT[id]) HIDEOUT[id](E, id, x, y, h, fx);
    else E.kit.add(id, id, g(x, y, .004), Math.atan2(h[1], h[0]) + 1.3, { scale: (id === 'rod' ? .36 : .24) / E.kit.size(id), gloss: .6 });
    return { id, item: id, at: g(x, y, .05), reach: .42, look: id.startsWith('h_') ? [id] : undefined };
  });
}

export function buildStep(E, { n, who, opts, variantIndex, steps, layout, fx }) {
  if (who === 'squirrel') {
    const course = /^(at_|br_|note_|camp_)/.test(opts[0]);
    if (n >= 6 && n <= 10) return { cands: huntSpots(E, opts, variantIndex, fx), start: { at: g(...HUNT_START.at, .04), look: heading(HUNT_START.at, HUNT_START.look), pitch: -.22 } };
    const cands = course ? placeSpots(E, opts) : n === 7 ? prepSpots(E) : SIGN_TEXT[opts[0]] ? squirrelSigns(E, opts, variantIndex) : squirrelItems(E, n, opts, variantIndex);
    const limb = !(n === 7 || SIGN_TEXT[opts[0]]);
    return { cands, start: limb ? { at: null, look: null, pitch: -.3 } : { at: g(...(SIGN_TEXT[opts[0]] ? SIGN_START : SQ_START.at), .04), look: heading(SQ_START.at, SQ_START.look), pitch: -.12 } };
  }
  if (who === 'jay') {
    const cands = jayItems(E, opts, fx, n);
    // hedeflerin ağırlık merkezi ekranın sağ yarısına gelsin diye biraz sola bakılır
    const c = [0, 1].map((k) => cands.reduce((s, x) => s + x.at[k], 0) / cands.length), h = heading(JAY_START.at, c), r = .42;
    return { cands, start: { at: JAY_START.at, look: [h[0] * Math.cos(r) - h[1] * Math.sin(r), h[0] * Math.sin(r) + h[1] * Math.cos(r), 0], pitch: JAY_START.pitch } };
  }
  const h = human();
  return { all: humanScene(E, n, steps, layout, fx), start: { at: [...h.from, 0], look: h.look, pitch: n === 12 || n === 19 ? -.3 : -.42 } };
}
/** Posterde başlık dikildikten sonra: öteki başlıklar kalkar, öneri levhaları okunacak kadar öne gelir. */
export function nearSuggestions(E, byId, used) {
  for (const id of Object.keys(SIGN_TEXT)) if (id.startsWith('t_') && byId[id] && !used.includes(id)) E.kit.remove(id);
  Object.keys(byId).filter((id) => id.startsWith('s_')).forEach((id, i) => {
    if (used.includes(id)) return;
    const [x, y] = i < 3 ? arenaPoint(1.9, .6 - i * .8) : arenaPoint(3.1, 1.0 - (i - 3) * .95);
    E.kit.pose(id, g(x, y), YAW, 1.15); byId[id].at = g(x, y, .6);
  });
}
export { g as onForest, heading, SITES, landAxis, arenaPoint };
