// Kelime Fabrikası — görünüm. Kurallar rules.js'te; burada yalnız çizim, ip benzetimi (sim.js), dokunuş, ses ve köprü var.
import * as ERA from './era-graphics.js';

const t = await window.GAI18n;
const R = window.GAME_RULES, S0 = window.KF_SIM, C = window.KF_CONTENT;
const K = window.GAKernel(R);
const bridge = window.MasalBridge || { embedded: false, emit() {}, on() {} };
const params = new URLSearchParams(location.search);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const $ = (id) => document.getElementById(id);
const canvas = $('stage'), g = canvas.getContext('2d'), world = $('world'), hot = $('hot');
const H = 800;
let W = 1280, scale = 1, ox = 0, oy = 0, childName = '';

// ------------------------------------------------------------ görseller
const images = {};
const img = (name) => {
  if (!images[name]) { const i = new Image(); i.src = `assets/${name}.webp`; i.onload = () => { dirty = true; }; images[name] = i; }
  return images[name];
};
const ready = (i) => i.complete && i.naturalWidth > 0;
for (const n of ['yutak-bekle', 'yutak-ac', 'yutak-cigne', 'yutak-red', 'koruk', 'bg', 'bg-paint', 'bg-store', 'bg-roof', 'bg-night', 'civi-idle', 'civi-cheer', 'civi-puzzled', 'civi-point', 'machine', 'block', 'crate']) img(n);

// ------------------------------------------------------------ ses
let muted = params.has('mute'), audio = null;
fetch('assets/audio/audio-manifest.json').then((r) => r.json()).then((manifest) => {
  audio = window.MasalAudio.create({ base: 'assets/audio/', manifest, muted, captionEl: $('caption') });
}).catch(() => {});
const play = (n) => audio?.play(n);
const muteBtn = $('mute');
const syncMute = () => { muteBtn.setAttribute('aria-pressed', String(muted)); muteBtn.textContent = t(muted ? 'ui.soundOff' : 'ui.soundOn'); audio?.setMuted(muted); };
muteBtn.addEventListener('click', () => { muted = !muted; syncMute(); });
syncMute();

// ------------------------------------------------------------ yerleşim
const RAIL = 118;
let L = {};
const BUTTONS = ['redo', 'next', 'retie', 'send', 'keep', 'confirm', 'isroot', 'show', 'run'];
function resize() {
  const vw = innerWidth, vh = innerHeight;
  W = Math.round(Math.min(1900, Math.max(1150, H * vw / vh)));
  scale = Math.min(vw / W, vh / H); ox = (vw - W * scale) / 2; oy = (vh - H * scale) / 2;
  ERA.configureCanvas2D(canvas, g, vw, vh, { quality: 'HIGH', reducedMotion: reduced.matches });
  canvas.style.width = `${vw}px`; canvas.style.height = `${vh}px`;
  world.style.width = `${W}px`; world.style.transform = `translate(${ox}px, ${oy}px) scale(${scale})`;
  const mw = 430;
  L = {
    civi: { x: 8, y: 540, w: 210, h: 250 },
    bubble: { x: 228, y: W < 1500 ? 610 : 646, w: Math.min(W - mw - 240, 760), h: W < 1500 ? 182 : 146 }, // dar ekranda yazı daha çok satır tutar
    machine: { x: W - mw - 2, y: 170, w: mw, h: 626 },
    wordCx: (W - mw) / 2 + 12,
    bin: { y: 540 },
  };
  const b = L.bubble; Object.assign($('bubble').style, { left: `${b.x}px`, top: `${b.y}px`, width: `${b.w}px`, height: `${b.h}px` });
  for (const id of BUTTONS) place($(id), b.x + b.w - 244, b.y + b.h / 2 - 38);
  Object.assign($('end').style, { left: `${Math.max(20, (W - mw) / 2 - 310)}px`, top: '190px', width: '620px' });
  built = null; back = null; sprites.clear(); dirty = true;
}
const place = (el, x, y) => { el.style.left = `${x}px`; el.style.top = `${y}px`; };

// ------------------------------------------------------------ sahne kurulumu
let built = null, V = null, dirty = true, timers = [];
const later = (ms, fn) => timers.push(setTimeout(fn, ms));
function clearTimers() { timers.forEach(clearTimeout); timers = []; }
const itemKey = (S) => `${S.i}:${S.queue[S.i].key}:${W}:${S.peel}`;

function build(S) {
  clearTimers();
  const it = R.view(S), list = R.cratesAt(S);
  built = itemKey(S);
  V = { it, list, sim: null, crates: [], sparks: [], row: null, rope: null };
  $('bubble').classList.toggle('rope', !!it.rope && !S.done && S.stage !== 'shift');
  placeBubble(!!it.rope && !S.done && S.stage !== 'shift');
  if (S.stage === 'shift' || S.done) { V.over = true; buildButtons(S); return; }
  if (it.kind === 'word' || (it.kind === 'repair' && !S.step)) {
    const n = Array.from(it.word).length, pitch = Math.min(100, (W - L.machine.w - 90) / n);
    V.tile = pitch * 0.94;
    V.sim = S0.settle(S0.makeWord({ n, pitch, cx: L.wordCx, railY: RAIL, ropeLen: 190 }));
    V.rest = V.sim.pts.map((p) => ({ x: p.x, y: p.y }));
    if (S.stage === 'solved') {
      if (!it.cuts.length) { V.sim.pts.forEach((p) => { p.y = p.py = L.bin.y; }); S0.cutRope(V.sim, 0); S0.cutRope(V.sim, 1); }
      else { for (const k of it.cuts) S0.cut(V.sim, k); V.sim.pts.forEach((p, i) => { const q = apart(i, it.cuts); p.x = p.px = q.x; p.y = p.py = q.y; }); S0.winch(V.sim, targets(it.cuts)); }
    } else {
      for (const k of S.cuts) S0.cut(V.sim, k);
      S.ropes.forEach((on, i) => { if (!on) S0.cutRope(V.sim, i); });
      if (S.ropes.some((on) => !on)) S0.settle(V.sim, 900, L.bin.y + 4);
    }
    if (judging(S, it)) { S0.cut(V.sim, it.machine); S0.winch(V.sim, targets([it.machine])); S0.settle(V.sim, 900, L.bin.y + 4); } // parçalar düz durur, düğmelerin arkasına sarkmaz
  } else if (it.rope) buildRope(S);
  else buildScene(S);
  buildButtons(S);
}
/** Kesilen parçaların ayrı ve düz duracağı yerler. */
function apart(i, cuts) {
  const part = cuts.filter((k) => k <= i).length;
  return { x: V.rest[i].x + (part - cuts.length / 2) * 84, y: V.rest[i].y + 10 };
}
// ---------- ip bölümleri: kasalar gerçekten sallanır; kasa Yutak'a varınca kurala “drop-<yuva>” bildirilir.
const RP = window.KF_ROPE, fieldX = () => (W - RP.W) / 2;
let freeze = null, ropeAcc = 0, trail = [], finger = null;
const delivered = (S) => S.order.map((li, slot) => (S.done_.includes(li) ? slot : -1)).filter((x) => x >= 0);
function buildRope(S) { V.rope = RP.make(V.it.rope, delivered(S)); V.pose = S.stage === 'solved' ? 'cigne' : 'bekle'; V.cuts = 0; V.lock = false; lockDim(S); }
// İpucu yanlış bir kasayı soluklaştırdıysa o kasa Yutak’a gönderilemez.
function lockDim(S) { for (const c of V.rope.crates) c.locked = S.dim !== null && S.order[c.i] === S.dim; }
function placeBubble(rope) {
  const b = rope ? { x: fieldX() + 8, y: 652, w: 450, h: 142 } : L.bubble;
  Object.assign($('bubble').style, { left: `${b.x}px`, top: `${b.y}px`, width: `${b.w}px`, height: `${b.h}px` });
}
const buttonBox = () => (V.rope ? { x: fieldX() + 700, y: 646, w: 442, h: 146 } : L.bubble);
function restartRope(S) { if (V?.rope && S.stage === 'work') { buildRope(S); buildButtons(S); } }
function ropeStep() {
  const w = V.rope, S = K.S;
  for (const e of RP.step(w)) {
    if (e.type === 'star') play('hint');
    else if (e.type === 'bubble' || e.type === 'catch') play('join');
    else if (S.stage !== 'work') continue;
    else if (e.type === 'jam') { // iki kasa birden: ne doğru ne yanlış sayılır; kasalar geçip gider, hemen yeniden
      V.lock = true; V.pose = 'red'; play('clack'); $('feedback').textContent = t('fb.jam'); $('bubble').dataset.tone = 'warn';
      const world = w; later(1300, () => { if (V?.rope === world) { restartRope(K.S); render(); $('feedback').textContent = t('fb.jam'); } });
    }
    else if (e.type === 'eat') { V.pose = 'cigne'; play('join'); if (K.api.legalActions().some((a) => a.id === `drop-${e.i}`)) K.api.step(`drop-${e.i}`); }
    else if (e.type === 'miss' && !w.jam && !V.lock) { // fizik kaçırması öğrenme hatası değildir: hiçbir şey bildirilmez, hemen yeniden
      play('clack'); $('feedback').textContent = t('fb.missed'); $('bubble').dataset.tone = 'info';
      V.lock = true; const world = w; later(450, () => { if (V?.rope === world) restartRope(K.S); });
    }
    if (V.rope !== w) return;
  }
}
function cutLine(a, b) {
  if (!V.lock && RP.slice(V.rope, a.x - fieldX(), a.y, b.x - fieldX(), b.y)) { V.cuts++; play('cut'); }
}
function poke(p) {
  if (V.lock) return;
  const what = RP.tap(V.rope, p.x - fieldX(), p.y);
  if (what) play(what === 'pop' ? 'clack' : 'cut');
}
const judging = (S, it) => !!it.machine && !S.step && S.stage === 'work';
const targets = (cuts) => V.sim.pts.map((_, i) => apart(i, cuts));

// ---------- kasalı sahne: yuvadaki harfler, boş yuvalar, asılı kasalar
const measure = (text, px) => { g.font = `600 ${px}px KF, system-ui`; return g.measureText(text).width; };
function buildScene(S) {
  const it = V.it, list = V.list, mode = it.kind === 'crates' ? it.mode : 'one';
  const free = W - L.machine.w;
  V.mode = mode;
  if (mode === 'belt') { V.belt = { shown: S.step, a: 1 }; return; }
  if (it.kind === 'stamp') {
    const ch = Array.from(it.word), tile = Math.min(112, (free - 120) / ch.length), x = L.wordCx - (ch.length * tile) / 2;
    V.row = { y: 420, tile, slots: [], x0: x, x1: x + ch.length * tile, letters: ch.map((c, i) => ({ x: x + i * tile + tile / 2, y: 420, ch: c, role: 'stamp', i })) };
    return;
  }
  const plain = it.kind === 'letter' || it.kind === 'gate';
  const rootText = it.row || (it.kind === 'repair' || plain ? it.root : '');
  const slotCount = it.kind === 'twin' ? 2 : mode === 'seq' ? list.filter((c) => c.ok).length : mode === 'set' || plain ? 0 : 1;
  const pics = !!list && list.some((c) => c.pic);
  V.pics = pics;
  if (mode !== 'set' && !pics) {
    const root = Array.from(rootText), head = Array.from(it.head || ''), tail = Array.from(it.tail || (plain ? it.suffix : ''));
    const slotW = it.head ? 100 : slotCount ? Math.max(110, ...list.map((c) => measure(c.s, 46) + 44)) : 0;
    const n = root.length + head.length + tail.length;
    const tile = Math.min(it.kind === 'gate' ? 112 : 76, (free - 120 - slotW * slotCount - 30) / Math.max(n, 1));
    const total = n * tile + slotW * slotCount + (plain ? 30 : 0);
    let x = L.wordCx - total / 2;
    const y = it.kind === 'gate' ? 500 : plain ? 470 : it.kind === 'twin' ? 420 : 500;
    const row = { y, tile, letters: [], slots: [], x0: x, slotW };
    const put = (ch, role, i) => { row.letters.push({ x: x + tile / 2, y, ch, role, i }); x += tile; };
    const slot = () => { for (let j = 0; j < slotCount; j++) { row.slots.push({ x: x + slotW / 2, y, w: slotW - 10 }); x += slotW; } };
    head.forEach((c, i) => put(c, 'head', i));
    if (it.head) slot();
    root.forEach((c, i) => put(c, 'root', i));
    if (!it.head) slot();
    if (plain) x += 30;
    tail.forEach((c, i) => put(c, 'tail', i));
    row.x1 = x; V.row = row;
    if (it.kind === 'wish') row.front = { x: row.x0 - slotW / 2 - 6, y, w: slotW - 10 };
  }
  if (list) {
    const fam = !!it.family;
    const n = list.length, gap = Math.min(250, (free - 100) / n);
    const widest = Math.max(132, ...list.map((c) => (c.pic ? 160 : measure(c.s, 40) + 40)));
    // Ailede kasalar iki sıra asılır: yazılar büyür, boş duvar dolar.
    V.cw = fam ? Math.min(230, gap * 2 - 30) : Math.min(widest, gap - 14); V.ch = V.pics ? 160 : fam ? 100 : 76; V.fam = fam;
    const y = fam ? 230 : it.kind === 'letter' || it.kind === 'twin' || it.kind === 'wish' ? 250 : V.pics ? 340 : 300;
    V.crates = list.map((_, slotNo) => {
      const i = S.order[slotNo], c = list[i];
      const x = L.wordCx - (gap * (n - 1)) / 2 + gap * slotNo;
      const hy = y + (slotNo % 2 ? (fam ? 115 : 14) : 0);
      return { slot: slotNo, i, s: c.s, pic: c.pic, ax: x, ay: RAIL, len: hy - RAIL, x, y: hy, hx: x, hy, a: 0, held: true, scale: 1 };
    });
    settleCrates(S, true);
  }
}
/** Kasanın duruma göre durduğu yer (yoksa ipte asılı). */
/** Yuvaya giren plaka harflerle aynı boyda, yuva kadar geniş çizilir: komşu harfi örtmez. */
const inSlot = (s) => s && { x: s.x, y: s.y, fit: { w: s.w, h: V.row.tile * 0.94 } };
function spotFor(S, c) {
  if (V.it.kind === 'twin') { const at = S.fed.includes(c.i) ? (c.i === 0 ? 0 : 1) : -1; if (at >= 0) return inSlot(V.row.slots[at]); }
  else { const at = S.done_.indexOf(c.i); if (at >= 0 && V.row) return inSlot(V.row.slots[at] || V.row.slots[0]); }
  if (S.held === c.i) return { x: c.hx, y: c.hy + 74, scale: 1 };
  const k = S.sel.indexOf(c.i);
  if (k >= 0) return V.it.family ? familySpot(k) : basketSpot(k, S.sel.length);
  return null;
}
function settleCrates(S, now) {
  for (const c of V.crates) {
    c.dim = S.dim === c.i; c.lifted = S.held === c.i;
    const at = spotFor(S, c);
    if (at) dock(c, at, now);
    else if (!c.held) { c.fit = null; c.to = { x: c.hx, y: c.hy, scale: 1 }; c.docked = false; c.back = false; c.home = true; }
  }
}
const FAMILY_AT = [[-240, 470], [240, 470], [0, 566], [240, 564], [0, 372]];
function familySpot(k) { const [dx, y] = FAMILY_AT[k % FAMILY_AT.length]; return { x: L.wordCx + dx, y, scale: 0.82 }; }
const HOPPER = (side) => ({ x: L.wordCx + (side === 'a' ? -170 : 170), y: 546 });
const gateAt = () => ({ x: V.row.letters.find((l) => l.role === 'tail').x - V.row.tile / 2 - 16, y: 318 });
function basketSpot(k, n) { const w = Math.min(150, V.cw + 8); return { x: L.wordCx - (w * (n - 1)) / 2 + w * k, y: L.bin.y + (V.pics ? -20 : 2), scale: Math.min(1, (w - 8) / V.cw) }; }
function dock(c, at, now) {
  c.to = { x: at.x, y: at.y, scale: at.scale || 1 }; c.fit = at.fit || null; c.held = false; c.docked = now; c.back = false;
  if (now) Object.assign(c, { x: at.x, y: at.y, scale: at.scale || 1 });
}

// ------------------------------------------------------------ dokunma hedefleri (benzetim noktalarını izler)
let buttons = [];
function buildButtons(S) {
  hot.replaceChildren(); buttons = [];
  if (S.done || S.stage !== 'work') return;
  const add = (action, label, w, h, at) => {
    const b = document.createElement('button'); b.type = 'button'; b.dataset.gaAction = action;
    b.setAttribute('aria-label', label); b.style.width = `${w}px`; b.style.height = `${h}px`;
    hot.append(b); const o = { b, w, h, at }; buttons.push(o); return o;
  };
  const it = V.it, legal = new Set(K.api.legalActions().map((a) => a.id));
  if (V.rope) {
    // Dokunuş ipe gider (düğme dokunuşu geçirir); klavye ve yardımcı teknoloji bu düğmelerle kasayı gönderebilir.
    for (const c of V.rope.crates) if (c.state === 'on' && legal.has(`drop-${c.i}`)) { const o = add(`drop-${c.i}`, t('ui.crate', { s: V.list[S.order[c.i]].s }), 96, 80, () => ({ x: (V.rope.crates[c.i]?.x ?? 0) + fieldX(), y: V.rope.crates[c.i]?.y ?? 0 })); o.b.classList.add('pass'); }
  } else if (V.sim) {
    const ch = Array.from(it.word);
    for (let k = 1; k < ch.length; k++) if (legal.has(`cut-${k}`)) add(`cut-${k}`, t('ui.cutGap', { a: ch[k - 1], b: ch[k] }), cutWidth(k), V.tile + 36,
      () => (V.busy ? mid(V.rest[k - 1], V.rest[k], 0, -14) : mid(V.sim.pts[k - 1], V.sim.pts[k], 0, -14))); // parçalar sallanırken hedefler yerinde kalır
    for (const [side, key] of [['L', 'ui.ropeL'], ['R', 'ui.ropeR']]) if (legal.has(`rope-${side}`)) add(`rope-${side}`, t(key), 84, 84, () => ropeTag(side === 'L' ? 0 : 1));
  } else {
    for (const c of V.crates) {
      const w = Math.max(64, V.cw), h = V.ch + 70;
      // asılı kasanın yeri: sallanırken ya da geri dönerken hedefler üst üste binmez (ailede iki sıra: hedef plaka kadar)
      if (legal.has(`drop-${c.slot}`)) add(`drop-${c.slot}`, t('ui.crate', { s: c.s }), w, V.fam ? V.ch + 8 : h, () => ({ x: c.ax, y: c.hy - (V.fam ? 0 : 30) }));
      if (legal.has(`take-${c.slot}`)) add(`take-${c.slot}`, t('ui.take', { s: c.s }), w, V.fam ? V.ch + 8 : V.ch + 40, () => ({ x: c.ax, y: c.hy - (V.fam ? 0 : 18) }));
      if (legal.has(`hang-${c.slot}`)) add(`hang-${c.slot}`, t('ui.hang', { s: c.s }), Math.max(64, V.cw * c.scale), V.ch + 10, () => ({ x: c.x, y: c.y }));
    }
    if (legal.has('side-L')) add('side-L', t('ui.sideL'), Math.max(90, V.row.slotW), 100, () => V.row.front);
    if (legal.has('side-R')) add('side-R', t('ui.sideR'), Math.max(90, V.row.slotW), 100, () => V.row.slots[0]);
    for (const side of ['a', 'b']) if (legal.has(`feed-${side}`)) add(`feed-${side}`, t(side === 'a' ? 'ui.feedA' : 'ui.feedB'), 300, 104, () => HOPPER(side));
    if (legal.has('turn')) add('turn', t('ui.turn'), 300, 130, () => gateAt());
    if (it.kind === 'stamp') for (const l of V.row.letters) if (legal.has(`pick-${l.i}`)) add(`pick-${l.i}`, t('ui.pick', { ch: l.ch }), V.row.tile, 130, () => l);
    if (it.kind === 'letter' && !S.step) for (const l of V.row.letters) if (l.role === 'root' && legal.has(`pick-${l.i}`)) add(`pick-${l.i}`, t('ui.pick', { ch: l.ch }), V.row.tile, 100, () => l);
  }
  // Yalnız en baştaki örnekte, hiç yanlış yokken: kesilecek bağın altında yanıp sönen parmak izi.
  if (S.i === 0 && S.wrong === 0) for (const k of it.cuts || []) {
    const b = hot.querySelector(`[data-ga-action="cut-${k}"]`); if (!b) continue;
    const cue = document.createElement('span'); cue.className = 'cue'; cue.dataset.gaFirstCue = `cut-${k}`; b.append(cue);
  }
  syncButtons();
}
// Uçlara doğru ip sarkınca bağlar yatayda yaklaşır: hedef genişliği komşu bağa göre daraltılır (üst üste binmez).
function cutWidth(k) {
  const x = (i) => (V.rest[i - 1].x + V.rest[i].x) / 2;
  const near = [k - 1, k + 1].filter((i) => i >= 1 && i < V.rest.length).map((i) => Math.abs(x(i) - x(k)));
  return Math.min(88, Math.max(Math.ceil(50 / scale), Math.floor(Math.min(...near, 100) - 3)));
}
const mid = (a, b, dx = 0, dy = 0) => ({ x: (a.x + b.x) / 2 + dx, y: (a.y + b.y) / 2 + dy });
const ropeTag = (i) => { const r = V.sim.ropes[i], p = V.sim.pts[r.p]; return { x: r.ax + (p.x - r.ax) * 0.3, y: r.ay + (p.y - r.ay) * 0.3 }; };
function syncButtons() {
  for (const o of buttons) { const p = o.at(); o.b.style.left = `${p.x - o.w / 2}px`; o.b.style.top = `${p.y - o.h / 2}px`; }
}

// ------------------------------------------------------------ kural adımına görsel karşılık
function react(S, id) {
  if (!V || V.over) return;
  let [verb, raw] = id.split('-');
  if (V.rope) {
    if (id === 'show') { built = null; play('join'); return; }
    if (id === 'hint') { if (S.dim !== null) restartRope(S); return; } // havadaki kasa da yerine asılır, soluk başlar
    if (verb !== 'drop') return;
    const c = V.rope.crates[Number(raw)]; if (c) { c.state = 'eaten'; V.rope.ropes = V.rope.ropes.filter((r) => r.c !== c.i); }
    if (S.fb.tone === 'warn') { // Yutak yanlış kasayı geri püskürtür; kasa yerine asılır
      V.pose = 'red'; V.lock = true; play('clack'); const world = V.rope; later(1100, () => { if (V?.rope === world) restartRope(K.S); });
    } else { V.pose = 'cigne'; const world = V.rope; if (S.stage === 'work') later(900, () => { if (V?.rope === world) V.pose = 'bekle'; }); }
    return;
  }
  if (verb === 'cut' || verb === 'rope') { V.mark = S.mark; play('hint'); return; } // yalnız işaret
  if (id === 'confirm') {
    if (!V.mark) return;
    id = V.mark; V.mark = null; [verb, raw] = id.split('-');
    if (V.it.peel || R.item(S).kind === 'peel') { play('cut'); return; } // sökülen kelime yeniden kuruldu
  }
  if (id === 'accept' || id === 'glue') {
    const sim = V.sim, it = V.it;
    if (S.fb.tone === 'warn') { play('clack'); return; }
    if (id === 'accept') { spark(mid(sim.pts[it.machine - 1], sim.pts[it.machine])); later(300, () => S0.winch(sim, targets(it.cuts))); play('join'); return; }
    S0.join(sim, it.machine); S0.winch(sim, V.rest); play('join');
    later(900, () => { S0.winch(sim, null); if (!it.cuts.length) { S0.cutRope(sim, 0); S0.cutRope(sim, 1); play('clack'); } });
    return;
  }
  if (verb === 'sort') { play(S.fb.tone === 'warn' ? 'clack' : 'join'); return; }
  if (V.it.kind === 'stamp' && verb === 'pick') { play('clack'); return; }
  if (id === 'turn') { play('join'); return; }
  if (id === 'run' || id === 'root') { play(S.fb.tone === 'warn' ? 'clack' : 'join'); return; }
  if (id === 'show') { built = null; play('join'); return; }
  if (V.it.kind === 'wish' || V.it.kind === 'twin' || V.it.family) {
    if (verb === 'side' || verb === 'feed') {
      const c = V.crates.find((x) => x.lifted); settleCrates(S);
      if (c && S.fb.tone === 'warn') { dock(c, verb === 'side' ? inSlot(raw === 'L' ? V.row.front : V.row.slots[0]) : HOPPER(raw)); c.back = true; c.t = 0; }
      play('clack'); return;
    }
    settleCrates(S); play(verb === 'take' ? 'join' : verb === 'drop' ? 'cut' : 'clack'); return;
  }
  if (verb === 'cut') {
    const k = Number(raw); if (!V.sim) return;
    spark(mid(V.sim.pts[k - 1], V.sim.pts[k])); play('cut');
    S0.winch(V.sim, null); S0.cut(V.sim, k);
    // Kesilen uçlar birbirinden itilir: sallanma görülsün.
    for (let i = 0; i < V.sim.pts.length; i++) V.sim.pts[i].px += i < k ? 1.6 : -1.6;
    if (V.it.cuts.includes(k)) {
      const sim = V.sim, cuts = V.it.cuts;
      if (S.stage === 'solved') later(reduced.matches ? 0 : 1100, () => { S0.winch(sim, targets(cuts)); play('join'); });
      else if (V.it.kind === 'repair' && S.step) later(1200, () => { built = null; render(); });
    } else { V.busy = true; later(1500, () => { S0.join(V.sim, k); S0.winch(V.sim, V.rest); play('join'); later(900, () => { S0.winch(V.sim, null); V.busy = false; }); }); }
  } else if (verb === 'rope') {
    const side = raw === 'L' ? 0 : 1; spark(ropeTag(side)); play('cut'); S0.winch(V.sim, null); S0.cutRope(V.sim, side);
    if (S.stage === 'solved') later(700, () => play('clack'));
    else if (S.ropes[0] && S.ropes[1]) { V.bounce = V.busy = true; later(2400, () => { V.busy = false; }); later(1000, () => { V.bounce = false; S0.tieAll(V.sim); for (const k of V.it.cuts) S0.join(V.sim, k); S0.winch(V.sim, V.rest); play('join'); later(1100, () => S0.winch(V.sim, null)); }); }
  } else if (id === 'retie') { S0.tieAll(V.sim); S0.winch(V.sim, V.rest); later(800, () => S0.winch(V.sim, null)); play('join'); }
  else if (verb === 'drop') {
    const c = V.crates[Number(raw)]; if (!c) return;
    spark({ x: c.x, y: c.y - V.ch / 2 - 30 }); play('cut'); c.fit = null; later(reduced.matches ? 0 : 520, () => play('clack'));
    if (V.mode === 'set') dock(c, basketSpot(S.sel.indexOf(c.i), S.sel.length));
    else {
      const right = S.done_.includes(c.i);
      const at = right ? (inSlot(V.row?.slots[S.done_.indexOf(c.i)]) || { x: L.wordCx, y: L.bin.y }) : (inSlot(V.row?.slots[S.done_.length]) || { x: L.wordCx, y: L.bin.y - 20 });
      dock(c, at); c.back = !right; c.t = 0;
    }
    if (V.mode === 'set') S.sel.forEach((i, k) => dock(V.crates.find((x) => x.i === i), basketSpot(k, S.sel.length)));
  } else if (verb === 'hang') {
    const c = V.crates[Number(raw)]; if (!c) return;
    play('join'); c.fit = null; c.to = { x: c.hx, y: c.hy, scale: 1 }; c.back = false; c.docked = false; c.held = false; c.home = true;
    S.sel.forEach((i, k) => dock(V.crates.find((x) => x.i === i), basketSpot(k, S.sel.length)));
  } else if (id === 'send') {
    if (S.stage === 'solved') { play('clack'); return; }
    later(900, () => { for (const c of V.crates) if (!c.held) { c.fit = null; c.to = { x: c.hx, y: c.hy, scale: 1 }; c.docked = false; c.home = true; } play('join'); });
  } else if (verb === 'pick' || id === 'keep') {
    play(S.fb.tone === 'warn' ? 'clack' : 'cut');
    if (verb === 'pick' && S.fb.tone !== 'warn') spark(V.row.letters.find((l) => l.role === 'root' && l.i === Number(raw)));
    V.fell = S.stage === 'solved' || S.step ? { t: 0 } : null;
    if (S.step) later(500, () => { built = null; render(); });
  }
}
function spark(p) { V.sparks.push({ x: p.x, y: p.y, t: 0 }); }

function stepCrates() {
  for (const c of V.crates) {
    if (c.held || c.docked || !c.to) continue;
    c.t = (c.t || 0) + S0.DT;
    const to = c.back && c.t > 1.6 ? { x: c.hx, y: c.hy, scale: 1 } : c.to;
    c.x += (to.x - c.x) * 0.07; c.y += (to.y - c.y) * 0.07; c.scale += (to.scale - c.scale) * 0.07;
    if (Math.abs(c.x - to.x) < 1 && Math.abs(c.y - to.y) < 1) {
      if (c.home || (c.back && c.t > 1.6)) { c.held = true; c.home = false; c.back = false; c.fit = null; c.x = c.hx; c.y = c.hy; c.scale = 1; c.t = 0; }
      else if (!c.back) { c.docked = true; c.x = to.x; c.y = to.y; c.scale = to.scale; }
    }
  }
}

// ------------------------------------------------------------ çizim
function fit(name, x, y, w, h, bottom = true) { const i = img(name); if (!ready(i)) return null; const k = Math.min(w / i.naturalWidth, h / i.naturalHeight); const r = { w: i.naturalWidth * k, h: i.naturalHeight * k }; r.x = x + (w - r.w) / 2; r.y = bottom ? y + h - r.h : y + (h - r.h) / 2; g.drawImage(i, r.x, r.y, r.w, r.h); return r; }
function rope(x1, y1, x2, y2, sag = 0) {
  g.lineCap = 'round';
  g.strokeStyle = '#3a2412'; g.lineWidth = 11; g.beginPath(); g.moveTo(x1, y1); g.quadraticCurveTo((x1 + x2) / 2, (y1 + y2) / 2 + sag, x2, y2); g.stroke();
  g.strokeStyle = '#d9a85c'; g.lineWidth = 6; g.stroke();
  g.strokeStyle = '#8a5f2c'; g.lineWidth = 6; g.setLineDash([3, 8]); g.stroke(); g.setLineDash([]);
}
function scissors(x, y, r = 19) {
  g.save(); g.translate(x, y);
  g.fillStyle = '#fff4dc'; g.strokeStyle = '#7a5327'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.stroke();
  g.strokeStyle = '#2b1c14'; g.lineWidth = 3;
  g.beginPath(); g.arc(-7, 7, 4, 0, 7); g.stroke(); g.beginPath(); g.arc(7, 7, 4, 0, 7); g.stroke();
  g.beginPath(); g.moveTo(-5, 4); g.lineTo(7, -10); g.moveTo(5, 4); g.lineTo(-7, -10); g.stroke();
  g.restore();
}
const sprites = new Map();
function sprite(key, w, h, paint) {
  const k = Math.max(1, scale * (canvas.width / innerWidth));
  const id = `${key}|${k.toFixed(3)}`;
  let c = sprites.get(id);
  if (!c) {
    c = document.createElement('canvas'); c.width = Math.ceil(w * k); c.height = Math.ceil(h * k);
    const x = c.getContext('2d'); x.scale(k, k); x.translate(w / 2, h / 2); paint(x); sprites.set(id, c);
  }
  return c;
}
function block(x, y, size, angle, letter, glow) {
  const i = img('block'), box = size + 60;
  const c = sprite(`b|${letter}|${size.toFixed(1)}|${glow ? 1 : 0}|${ready(i) ? 1 : 0}`, box, box, (p) => {
    p.shadowColor = glow ? '#ffd23c' : 'rgba(0,0,0,.45)'; p.shadowBlur = glow ? 28 : 12; p.shadowOffsetY = glow ? 0 : 9;
    if (ready(i)) p.drawImage(i, -size / 2, -size / 2, size, size); else { p.fillStyle = '#e8c48a'; p.fillRect(-size / 2, -size / 2, size, size); }
    p.shadowColor = 'transparent';
    if (glow) { p.strokeStyle = '#ffb300'; p.lineWidth = 6; p.strokeRect(-size / 2 + 3, -size / 2 + 3, size - 6, size - 6); }
    p.fillStyle = '#2b1c14'; p.font = `600 ${Math.round(size * 0.6)}px KF, system-ui`; p.textAlign = 'center'; p.textBaseline = 'middle'; p.fillText(letter, 0, 2);
  });
  g.save(); g.translate(x, y); g.rotate(angle); g.drawImage(c, -box / 2, -box / 2, box, box); g.restore();
}
let back = null;
function backdrop(dpr, name) {
  const bg = img(name);
  if (back && back.ok === ready(bg) && back.name === name) return back.c;
  const c = document.createElement('canvas'); c.width = canvas.width; c.height = canvas.height;
  const x = c.getContext('2d'); x.scale(dpr, dpr); x.fillStyle = '#241a14'; x.fillRect(0, 0, innerWidth, innerHeight);
  if (ready(bg)) { const k = Math.max(innerWidth / bg.naturalWidth, innerHeight / bg.naturalHeight); x.drawImage(bg, (innerWidth - bg.naturalWidth * k) / 2, (innerHeight - bg.naturalHeight * k) / 2, bg.naturalWidth * k, bg.naturalHeight * k); }
  x.translate(ox, oy); x.scale(scale, scale);
  const gr = x.createLinearGradient(0, RAIL - 14, 0, RAIL + 8); gr.addColorStop(0, '#8d98a3'); gr.addColorStop(1, '#3c444d');
  x.fillStyle = gr; x.fillRect(-400, RAIL - 14, W + 800, 20);
  x.fillStyle = '#c9913a'; for (let px = 40; px < W; px += 120) { x.beginPath(); x.arc(px, RAIL - 4, 5, 0, 7); x.fill(); }
  back = { c, ok: ready(bg), name };
  return c;
}
function tag(x, y, text) {
  y = Math.min(y, L.bubble.y - 24); // konuşma balonunun altında kalmasın
  g.font = '600 26px KF, system-ui'; const w = g.measureText(text).width + 30;
  g.fillStyle = '#16655f'; g.beginPath(); g.roundRect(x - w / 2, y - 19, w, 38, 12); g.fill();
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, x, y + 1);
}
function platform(x, y, w) {
  g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(x + w / 2, y + 26, w / 2 + 12, 16, 0, 0, 7); g.fill();
  const gr = g.createLinearGradient(0, y, 0, y + 30); gr.addColorStop(0, '#b98a4e'); gr.addColorStop(1, '#6d4a22');
  g.fillStyle = gr; g.beginPath(); g.roundRect(x, y, w, 28, 10); g.fill();
}
// ---------- vardiyaların küçük canlıları (yalnız süs; dokunulmaz)
function ambient(shift, now) {
  const s = reduced.matches ? 0 : now / 1000, free = W - L.machine.w;
  g.save();
  if (shift === 2) for (let i = 0; i < 4; i++) { // tavandan damlayan boya
    const x = 200 + i * (free - 260) / 3, k = (s * 0.35 + i * 0.27) % 1;
    g.fillStyle = ['#2f7fd0', '#d9493c', '#3f9d5a', '#e8a62a'][i];
    g.beginPath(); g.arc(x, RAIL + 6 + k * k * 60, 6, 0, 7); g.fill(); g.beginPath(); g.ellipse(x, RAIL + 4, 12, 6, 0, 0, 7); g.fill();
  } else if (shift === 3) { // depoda koşan fare
    const k = (s / 11) % 1, x = 230 + k * (free - 300), y = 634;
    g.fillStyle = '#8b8490'; g.beginPath(); g.ellipse(x, y, 17, 10, 0, 0, 7); g.arc(x + 17, y - 3, 8, 0, 7); g.arc(x + 14, y - 11, 5, 0, 7); g.fill();
    g.strokeStyle = '#8b8490'; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 16, y); g.quadraticCurveTo(x - 34, y - 14 + Math.sin(s * 8) * 4, x - 44, y - 2); g.stroke();
  } else if (shift === 4) for (let i = 0; i < 2; i++) { // raydaki güvercinler
    const x = free - 90 - i * 70, y = RAIL - 14 - Math.abs(Math.sin(s * 3 + i * 2)) * 5;
    g.fillStyle = '#9aa6b6'; g.beginPath(); g.ellipse(x, y, 19, 12, -0.3, 0, 7); g.fill(); g.beginPath(); g.arc(x + 15, y - 11, 8, 0, 7); g.fill();
    g.fillStyle = '#e8a62a'; g.beginPath(); g.moveTo(x + 22, y - 12); g.lineTo(x + 31, y - 9); g.lineTo(x + 22, y - 7); g.fill();
  } else if (shift === 5) for (let i = 0; i < 9; i++) { // ateş böcekleri
    const x = 80 + ((i * 197) % (free - 100)) + Math.sin(s + i) * 18, y = 180 + ((i * 131) % 380) + Math.cos(s * 0.8 + i * 2) * 14;
    g.fillStyle = `rgba(255,232,120,${0.25 + 0.3 * Math.abs(Math.sin(s * 1.7 + i))})`; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill();
  }
  g.restore();
}
function draw(now) {
  const S = K.S, it = V.it;
  g.setTransform(1, 0, 0, 1, 0, 0);
  const dpr = canvas.width / innerWidth;
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.fillStyle = '#241a14'; g.fillRect(0, 0, innerWidth, innerHeight);
  const shift = C.SHIFTS[R.task(S).shift - 1];
  g.drawImage(backdrop(dpr, shift.bg), 0, 0, innerWidth, innerHeight);
  g.translate(ox, oy); g.scale(scale, scale);
  ambient(shift.n, now);
  if (V.rope) {
    const list = V.list, base = R.item(S), done = S.done_.map((i) => list[i].s);
    const word = S.stage === 'solved' ? base.made : `${[base.row, ...done].filter(Boolean).join(' + ') || '?'} + ?`;
    window.KF_ROPEVIEW.draw(g, { w: V.rope, x0: fieldX(), img, ready, label: (slot) => list[S.order[slot]].s, word, pose: V.pose, now, reduced: reduced.matches, trail, jam: t('ui.jam'), cue: base.rope === 1 && S.queue[S.i].key === 'ip1goz' && !V.cuts && S.stage === 'work' && !S.done_.length });
    return;
  }
  // Çivi ve makine
  const pose = S.done || S.stage === 'shift' ? 'cheer' : S.fb.tone === 'warn' ? 'puzzled' : S.stage === 'solved' ? 'cheer' : S.fb.tone === 'hint' || S.queue[S.i].guided ? 'point' : 'idle';
  const bob = reduced.matches ? 0 : Math.sin(now / 600) * 3;
  fit(`civi-${pose}`, L.civi.x, L.civi.y + bob, L.civi.w, L.civi.h - bob);
  const m = fit('machine', L.machine.x, L.machine.y, L.machine.w, L.machine.h);
  if (m) Object.assign($('screenbox').style, { left: `${m.x + m.w * SCREEN.x}px`, top: `${m.y + m.h * SCREEN.y}px`, width: `${m.w * SCREEN.w}px`, height: `${m.h * SCREEN.h}px` });
  if (m) tag(m.x + m.w / 2, m.y + 8, t(V.over ? 'ui.made' : 'ui.machine'));
  if (V.over) return;
  if (it.sign) drawSign();
  if (V.sim) drawWord(S, it); else drawScene(S, it);
  for (const s of V.sparks) {
    const k = s.t / 0.45; if (k >= 1) continue;
    g.strokeStyle = `rgba(255,222,110,${1 - k})`; g.lineWidth = 5;
    for (let a = 0; a < 6.2; a += 0.785) { g.beginPath(); g.moveTo(s.x + Math.cos(a) * (10 + 30 * k), s.y + Math.sin(a) * (10 + 30 * k)); g.lineTo(s.x + Math.cos(a) * (22 + 50 * k), s.y + Math.sin(a) * (22 + 50 * k)); g.stroke(); }
  }
}
const SCREEN = { x: 0.115, y: 0.32, w: 0.77, h: 0.45 };
function drawWord(S, it) {
  const w = V.sim, p = w.pts, ch = Array.from(it.word);
  const work = S.stage === 'work';
  // bütün kelime sandığı: her kelime işinde aynı yerde durur
  if (it.kind === 'word') { const binW = ch.length * w.pitch + 90; const c = img('crate'); if (ready(c)) g.drawImage(c, L.wordCx - binW / 2, L.bin.y - 6 + (V.bounce ? -10 : 0), binW, 96); }
  for (let i = 0; i < w.ropes.length; i++) {
    const r = w.ropes[i], q = p[r.p];
    g.fillStyle = '#c9913a'; g.beginPath(); g.arc(r.ax, r.ay, 12, 0, 7); g.fill();
    if (r.on && !w.winch) rope(r.ax, r.ay, q.x, q.y - V.tile / 2 + 8);
    else if (r.on) rope(r.ax, r.ay, q.x, q.y - V.tile / 2 + 8, 10);
    else rope(r.ax, r.ay, r.ax + Math.sin(performance.now() / 300) * 8, r.ay + 60);
    if (r.on && work && it.kind === 'word' && !it.peel && !judging(S, it)) { const m = ropeTag(i); scissors(m.x, m.y, 21); }
    if (work && S.mark === `rope-${i ? 'R' : 'L'}`) ring(ropeTag(i), 34);
  }
  for (let i = 0; i < w.links.length; i++) if (w.links[i].on) {
    const a = p[i], b = p[i + 1];
    g.strokeStyle = '#5b3b1c'; g.lineWidth = 9; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke();
  }
  // Kök yalnız en baştaki örnekte, yanlıştan sonra ya da ikinci ipucunda parlar; yoksa cevap verilmiş olur.
  // Parlayan bölüm her zaman istenen kesimin solunda biter (rules.glowLen).
  const glow = work && !judging(S, it) && it.cuts?.length > 0 && ((S.i === 0 && S.wrong === 0) || S.wrong > 0 || S.hint >= 2);
  const lit = glow ? R.glowLen(S) : 0;
  p.forEach((q, i) => {
    const a = i > 0 && w.links[i - 1].on ? i - 1 : i, b = a === i && i < p.length - 1 ? i + 1 : i;
    const ang = a === b ? 0 : Math.atan2(p[b].y - p[a].y, p[b].x - p[a].x);
    block(q.x, q.y, V.tile, ang * 0.35, ch[i], i < lit);
  });
  if (work && w.links.every((l) => l.on) && w.ropes.every((r) => r.on)) for (let k = 1; k < ch.length; k++) { const m = mid(p[k - 1], p[k]); scissors(m.x, m.y - V.tile / 2 - 22, 15); g.strokeStyle = 'rgba(255,244,220,.9)'; g.setLineDash([5, 6]); g.lineWidth = 3; g.beginPath(); g.moveTo(m.x, m.y - V.tile / 2 - 7); g.lineTo(m.x, m.y + V.tile / 2); g.stroke(); g.setLineDash([]); }
  if (work && S.mark?.startsWith('cut-')) { const k = Number(S.mark.slice(4)); if (p[k]) { const m = mid(p[k - 1], p[k]); g.strokeStyle = '#e0362c'; g.lineWidth = 9; g.beginPath(); g.moveTo(m.x, m.y - V.tile / 2 - 6); g.lineTo(m.x, m.y + V.tile / 2 + 8); g.stroke(); ring({ x: m.x, y: m.y - V.tile / 2 - 22 }, 22); } }
  if (!work && it.peel) { tag((p[0].x + p.at(-1).x) / 2, Math.max(p[0].y, p.at(-1).y) + V.tile / 2 + 30, `${t('ui.root')}: ${it.word}`); return; }
  if (!work) {
    const parts = [0, ...it.cuts, ch.length];
    for (let j = 0; j < parts.length - 1; j++) {
      const a = parts[j], b = parts[j + 1];
      const x = (p[a].x + p[b - 1].x) / 2, y = Math.max(p[a].y, p[b - 1].y) + V.tile / 2 + 30;
      tag(x, y, it.cuts.length ? (j === 0 ? `${t('ui.root')}: ${ch.slice(a, b).join('')}` : `-${ch.slice(a, b).join('')}`) : t('ui.whole'));
    }
  }
}
function ring(m, r) { g.strokeStyle = '#e0362c'; g.lineWidth = 7; g.beginPath(); g.arc(m.x, m.y, r, 0, 7); g.stroke(); }
/** Çarşıdaki dükkân: tente ve tabela tahtası. */
function drawSign() {
  const cx = L.wordCx, w = Math.min(W - L.machine.w - 60, 700), x = cx - w / 2;
  g.fillStyle = 'rgba(60,34,16,.82)'; g.beginPath(); g.roundRect(x, 210, w, V.sim ? 210 : 370, 24); g.fill();
  g.strokeStyle = '#c9913a'; g.lineWidth = 6; g.stroke();
  for (let i = 0; i < 10; i++) { g.fillStyle = i % 2 ? '#fff4dc' : '#d9493c'; g.beginPath(); g.moveTo(x + i * w / 10, 196); g.lineTo(x + (i + 1) * w / 10, 196); g.lineTo(x + (i + 1) * w / 10, 224); g.arc(x + (i + 0.5) * w / 10, 224, w / 20, 0, Math.PI); g.fill(); }
}
function hopper(side, armed) {
  const h = HOPPER(side);
  g.fillStyle = side === 'a' ? '#8a3f2a' : '#1d5c73'; g.beginPath(); g.roundRect(h.x - 150, h.y - 46, 300, 100, 18); g.fill();
  g.strokeStyle = armed ? '#ffd23c' : '#c9913a'; g.lineWidth = armed ? 9 : 5; g.stroke();
  g.fillStyle = '#fff4dc'; g.font = '600 30px KF, system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(t(side === 'a' ? 'ui.machineA' : 'ui.machineB'), h.x, h.y - 10);
  g.font = '600 25px KF, system-ui'; g.fillText(t(side === 'a' ? 'ui.machineAsub' : 'ui.machineBsub'), h.x, h.y + 26);
}
function drawGate(S) {
  const a = gateAt(), y = V.row.y;
  g.strokeStyle = '#8d98a3'; g.lineWidth = 14; g.beginPath(); g.moveTo(a.x - 126, y - 56); g.lineTo(a.x - 126, a.y); g.moveTo(a.x + 126, y - 56); g.lineTo(a.x + 126, a.y); g.stroke();
  g.fillStyle = '#16655f'; g.beginPath(); g.roundRect(a.x - 150, a.y - 65, 300, 130, 30); g.fill(); g.strokeStyle = '#c9913a'; g.lineWidth = 7; g.stroke();
  g.fillStyle = '#fff4dc'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '600 54px KF, system-ui'; g.fillText(C.GATES[S.gate], a.x, a.y - 14);
  g.font = '600 30px KF, system-ui'; g.fillText(t('ui.turnHint'), a.x, a.y + 36);
}
/** Ailede kök ortada; çekilen kelimeler iplerle köke bağlanır. */
function drawFamily(S, it) {
  const c = { x: L.wordCx, y: 470 };
  for (const k of V.crates) if (S.sel.includes(k.i)) rope(c.x, c.y, k.x, k.y, 12);
  g.fillStyle = '#e8862a'; g.beginPath(); g.roundRect(c.x - 110, c.y - 55, 220, 110, 26); g.fill(); g.strokeStyle = '#fff4dc'; g.lineWidth = 5; g.stroke();
  g.fillStyle = '#2b1c14'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '600 66px KF, system-ui'; g.fillText(it.root, c.x, c.y + 3);
}
function drawScene(S, it) {
  const row = V.row, work = S.stage === 'work';
  if (V.mode === 'belt') return drawBelt(S, it);
  if (it.kind === 'stamp') return drawStamp(S);
  if (it.family) drawFamily(S, it);
  else if (V.mode === 'set') { const c = img('crate'); const w = Math.min(W - L.machine.w - 260, Math.max(360, V.crates.length * (V.cw + 8))); if (ready(c)) g.drawImage(c, L.wordCx - w / 2, L.bin.y - 2, w, 96); }
  if (V.pics) { const c = img('crate'); if (ready(c)) g.drawImage(c, L.wordCx - 130, L.bin.y - 14, 260, 104); }
  if (row) {
    platform(row.x0 - 24, row.y + row.tile / 2, row.x1 - row.x0 + 48);
    if (it.kind === 'twin') for (const side of ['a', 'b']) hopper(side, S.held !== null);
    if (it.kind === 'gate') drawGate(S);
    for (const s of [...row.slots, ...(row.front && S.held !== null ? [row.front] : [])]) { if (V.crates.some((c) => !c.held && Math.abs(c.x - s.x) < s.w / 2 && Math.abs(c.y - s.y) < 40)) continue; const sh = row.tile * 0.94; g.strokeStyle = '#fff4dc'; g.setLineDash([9, 8]); g.lineWidth = 4; g.beginPath(); g.roundRect(s.x - s.w / 2, s.y - sh / 2, s.w, sh, 14); g.stroke(); g.setLineDash([]); }
    let ls = row.letters;
    if ((it.kind === 'letter' || it.kind === 'gate') && S.stage === 'solved') { // yeni hâl: harf değişti, düştü ya da aynı kaldı
      const out = Array.from(it.made), x0 = L.wordCx - (out.length * row.tile) / 2;
      ls = out.map((ch, i) => ({ x: x0 + i * row.tile + row.tile / 2, y: row.y, ch, role: i === it.change && it.to ? 'new' : 'done' }));
      if (it.change >= 0 && !it.to && V.fell && V.fell.t < 1) { V.fell.t += 0.012; const l = row.letters[it.change]; block(l.x, l.y + V.fell.t * V.fell.t * 260, row.tile * 0.94, V.fell.t * 2, l.ch, false); }
    }
    for (const l of ls) {
      const chosen = it.kind === 'letter' && S.step && l.role === 'root' && l.i === S.picked;
      block(l.x, l.y - (chosen ? 22 : 0), row.tile * 0.94, chosen ? -0.12 : 0, l.ch, l.role === 'new' || chosen);
    }
    if ((it.kind === 'letter' || it.kind === 'gate') && S.stage === 'work') { const a = row.letters.find((l) => l.role === 'tail'); g.fillStyle = '#fff4dc'; g.font = '600 44px KF, system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('+', a.x - row.tile / 2 - 16, a.y); }
    if (it.kind === 'gate' && S.stage === 'work' && S.bad?.gate && S.fb.tone === 'warn') tag(L.wordCx, row.y + row.tile / 2 + 40, R.gated(it, S.gate));
    const roots = row.letters.filter((l) => l.role === 'root');
    if (it.kind === 'repair' && roots.length) tag((roots[0].x + roots.at(-1).x) / 2, row.y + row.tile / 2 + 52, `${t('ui.root')}: ${it.root}`);
  }
  for (const c of V.crates) {
    g.fillStyle = '#c9913a'; g.beginPath(); g.arc(c.ax, c.ay, 12, 0, 7); g.fill();
    if (c.held) { rope(c.ax, c.ay, c.x, c.y - V.ch / 2 + 2); if (work && !c.dim && (it.kind === 'crates' || it.kind === 'repair' || it.kind === 'letter')) scissors(c.x, (c.ay + c.y - V.ch / 2) / 2, 21); }
    else if (it.kind === 'wish' || it.kind === 'twin' || it.family) { if (c.lifted) rope(c.ax, c.ay, c.x, c.y - V.ch / 2 + 2); }
    else rope(c.ax, c.ay, c.ax + Math.sin(performance.now() / 300) * 8, c.ay + 60);
    if (!(it.kind === 'letter' && S.stage === 'solved')) board(c);
  }
}
/** Yürüyen bant: sıradaki kelime ortada, bekleyenler solda, ayrılanlar iki rafta. */
function plate(x, y, w, h, text, px, fill = '#e8c48a') {
  g.fillStyle = fill; g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, 16); g.fill(); g.strokeStyle = '#7a5327'; g.lineWidth = 5; g.stroke();
  g.fillStyle = '#2b1c14'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `600 ${px}px KF, system-ui`; g.fillText(text, x, y + 2);
}
function drawBelt(S, it) {
  const b = V.belt, free = W - L.machine.w, cx = L.wordCx, y = 420, list = V.list;
  if (b.shown !== S.step) { b.shown = S.step; b.a = 0; }
  b.a = Math.min(1, b.a + (reduced.matches ? 1 : 0.04));
  g.fillStyle = '#3c444d'; g.beginPath(); g.roundRect(30, y + 62, free - 60, 46, 23); g.fill();
  const roll = reduced.matches ? 0 : (S.step + b.a) * 90;
  g.fillStyle = '#8d98a3'; for (let x = 54 + (roll % 60); x < free - 50; x += 60) { g.beginPath(); g.arc(x, y + 85, 13, 0, 7); g.fill(); }
  for (const [side, key, dx] of [['new', 'ui.sortNew', -1], ['same', 'ui.sortSame', 1]]) {
    const x = cx + dx * 210, done = S.order.slice(0, S.step).map((i) => list[i]).filter((c) => c.ok === (side === 'new'));
    g.fillStyle = side === 'new' ? '#8a3f2a' : '#1d5c73'; g.beginPath(); g.roundRect(x - 135, 140, 270, 170, 18); g.fill(); g.strokeStyle = '#c9913a'; g.lineWidth = 5; g.stroke();
    g.fillStyle = '#fff4dc'; g.font = '600 28px KF, system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t(key), x, 166);
    done.forEach((c, k) => plate(x + (k % 2 ? 64 : -64), 214 + Math.floor(k / 2) * 56, 122, 48, c.s, 26));
  }
  S.order.slice(S.step + 1).forEach((i, k) => plate(cx - 250 - k * 130 + (1 - b.a) * -40, y + 24, 118, 64, list[i].s, 27, '#c99655'));
  if (S.step < list.length) plate(cx - (1 - b.a) * 200, y, 300, 116, list[S.order[S.step]].s, 58);
  else plate(cx, y, 300, 116, it.root || Array.from(it.made.split(',')[0]).join(''), 46, '#e5f6d8');
}
function drawStamp(S) {
  const row = V.row;
  platform(row.x0 - 24, row.y + row.tile / 2, row.x1 - row.x0 + 48);
  for (const l of row.letters) {
    const on = S.sel.includes(l.i);
    block(l.x, l.y - (on ? 20 : 0), row.tile * 0.94, 0, l.ch, false);
    if (on) { g.save(); g.translate(l.x, l.y - 20 - row.tile * 0.62); g.fillStyle = '#c8302a'; g.beginPath(); g.arc(0, 0, 26, 0, 7); g.fill(); g.strokeStyle = '#fff4dc'; g.lineWidth = 4; g.stroke(); g.beginPath(); g.moveTo(-11, 1); g.lineTo(-3, 10); g.lineTo(12, -9); g.stroke(); g.restore(); }
  }
}
function board(c) {
  const w = c.fit?.w ?? V.cw, h = c.fit?.h ?? V.ch, pic = c.pic ? img(`p-${c.pic}`) : null;
  const sp = sprite(`c|${c.pic || c.s}|${Math.round(w)}|${Math.round(h)}|${V.fam ? 1 : 0}|${pic && ready(pic) ? 1 : 0}`, w + 40, h + 44, (p) => {
    p.shadowColor = 'rgba(0,0,0,.45)'; p.shadowBlur = 10; p.shadowOffsetY = 8;
    const gr = p.createLinearGradient(0, -h / 2, 0, h / 2); gr.addColorStop(0, '#f2d9a6'); gr.addColorStop(1, '#c99655');
    p.fillStyle = gr; p.beginPath(); p.roundRect(-w / 2, -h / 2, w, h, 13); p.fill(); p.shadowColor = 'transparent';
    p.strokeStyle = '#7a5327'; p.lineWidth = 5; p.stroke();
    p.fillStyle = '#c9913a'; for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { p.beginPath(); p.arc(dx * (w / 2 - 11), dy * (h / 2 - 11), 4, 0, 7); p.fill(); }
    if (pic) { if (ready(pic)) { const k = Math.min((w - 20) / pic.naturalWidth, (h - 20) / pic.naturalHeight); p.drawImage(pic, -pic.naturalWidth * k / 2, -pic.naturalHeight * k / 2, pic.naturalWidth * k, pic.naturalHeight * k); } return; }
    let px = V.fam ? 56 : c.s.length < 3 ? 48 : 40; p.font = `600 ${px}px KF, system-ui`;
    while (p.measureText(c.s).width > w - 20 && px > 22) p.font = `600 ${--px}px KF, system-ui`;
    p.fillStyle = '#2b1c14'; p.textAlign = 'center'; p.textBaseline = 'middle'; p.fillText(c.s, 0, 2);
  });
  g.save(); g.globalAlpha = c.dim ? 0.35 : 1;
  g.drawImage(sp, c.x - (w + 40) * c.scale / 2, c.y - (h + 44) * c.scale / 2, (w + 40) * c.scale, (h + 44) * c.scale);
  g.restore();
}

// ------------------------------------------------------------ HUD ve metin
let lastAction = null;
function render() {
  const S = K.S;
  if (built !== itemKey(S)) build(S); else buildButtons(S);
  const it = R.view(S), task = R.task(S), q = S.queue[S.i], shift = C.SHIFTS[task.shift - 1];
  const over = S.done || S.stage === 'shift';
  if (over !== !!V.over) { build(S); }
  $('shift').textContent = t('ui.shift', { n: shift.n, name: shift.name });
  $('order').textContent = over ? t('ui.shiftOver', { n: shift.n }) : it.order || t(`order.${judging(S, it) ? 'judge' : it.cuts?.length > 1 ? 'iki' : task.id === 'butun' ? 'butun' : 'ayir'}`, { word: it.word });
  // noktalar: yalnız bu vardiyanın siparişleri
  const mine = S.queue.map((e, i) => ({ e, i })).filter(({ e }) => C.TASKS[e.t].shift === task.shift);
  $('dots').replaceChildren(...mine.map(({ i }) => { const li = document.createElement('li'); li.className = i < S.i || (i === S.i && S.stage !== 'work') ? 'done' : i === S.i ? 'now' : ''; return li; }));
  const legal = new Set(K.api.legalActions().map((a) => a.id));
  $('hint').disabled = !legal.has('hint');
  $('next').hidden = !legal.has('next') || over; $('retie').hidden = !legal.has('retie'); $('send').hidden = !legal.has('send'); $('keep').hidden = !legal.has('keep');
  $('confirm').hidden = !legal.has('confirm'); $('isroot').hidden = !legal.has('root'); $('show').hidden = !legal.has('show'); $('run').hidden = !legal.has('run');
  $('redo').hidden = !(V.rope && S.stage === 'work' && !over);
  const stack = BUTTONS.filter((id) => !$(id).hidden), bb = buttonBox();
  $('keep').textContent = t(it.code === 'E_UNLU_DUSMESI' ? 'ui.noFall' : 'ui.noChange');
  $('confirm').textContent = t(S.mark === 'root' ? 'ui.sure' : 'ui.confirm');
  $('isroot').classList.toggle('marked', S.mark === 'root');
  // İki seçenekli düğmeler sahnenin içinde, yan yana durur.
  for (const [id, action, side] of [['accept', 'accept', 0], ['glue', 'glue', 1], ['sortNew', 'sort-new', 0], ['sortSame', 'sort-same', 1]]) {
    $(id).hidden = !legal.has(action); place($(id), L.wordCx + (side ? 30 : -300), 528);
  }
  $('bubble').hidden = false; // düğme genişliği ölçülsün
  const wide = Math.max(0, ...stack.map((id) => $(id).offsetWidth));
  stack.forEach((id, i) => place($(id), bb.x + bb.w - $(id).offsetWidth - 16, stack.length > 1 ? bb.y + bb.h - 84 - (stack.length - 1 - i) * 86 : bb.y + bb.h / 2 - 38));
  $('bubble').style.paddingRight = stack.length && !V.rope ? `${wide + 32}px` : '';
  // İlk siparişten sonraki yönlendirme: sıradaki sipariş düğmesi.
  if (S.i === 0 && !S.done && S.stage === 'solved') $('next').dataset.gaPrompt = 'next'; else delete $('next').dataset.gaPrompt;
  if (S.i === 0 && S.mark) $('confirm').dataset.gaPrompt = 'confirm'; else delete $('confirm').dataset.gaPrompt;
  for (const c of hot.querySelectorAll('.cue')) c.style.display = S.mark ? 'none' : ''; // bağ işaretlenince parmak izi “Kes”e geçer
  const fb = S.fb;
  const hello = childName ? ` ${childName}` : '';
  let text = t(fb.key, { tip: task.tip, name: hello, ...(fb.vars || {}) });
  if (fb.key === 'fb.guided' && S.wrong === 0) {
    if (S.i === 0 && S.cuts.length === 0) text = t('fb.hello', { name: hello, tip: task.tip });
    else if (C.TASKS[S.queue[S.i - 1]?.t]?.shift !== task.shift) text = `${shift.say} ${task.tip}`;
  }
  if (/^fb\.rope/.test(fb.key) && C.TASKS[S.queue[S.i - 1]?.t]?.shift !== task.shift) text = `${shift.say} ${text}`;
  if (S.stage === 'work' && !q.demo && S.wrong >= R.STUCK) text += t('fb.stuck');
  if (V.rope) { // makine bu sahnede yok: geri iten Yutak, anlam da balonda
    text = text.replace('Makine kasayı', 'Yutak kasayı');
    if (S.stage === 'solved' && R.item(S).mean) text = `Sipariş hazır! ${R.item(S).mean}`;
  }
  $('feedback').textContent = text.replace(/([“(])-/g, '$1-\u2060');
  $('bubble').dataset.tone = fb.tone;
    if (lastAction) $('feedback').dataset.gaConfirmed = lastAction; else delete $('feedback').dataset.gaConfirmed;
  // Anlam Makinesi: çalışırken en çok kökün resmi (yazı yok), çözülünce anlam cümlesi, tuzakta parçanın resmi.
  const solved = S.stage === 'solved';
  const base = R.item(S);
  const trapPic = !solved && fb.pic;
  let pic = trapPic || (solved ? base.solvedPic || base.pic : base.pic), copies = 1, mean = null;
  if (base.kind === 'peel') { // makine asılı kelimeyi gösterir; anlamını ancak bir ek söküldükten sonra söyler
    const at = base.parts.length - 1 - S.peel; pic = base.pics[at]; if (S.peel || solved) mean = base.means[at];
  } else if (base.kind === 'twin') { // makineyi besledikçe resim değişir
    pic = S.fed.includes(0) ? base.newPic : base.pic;
    if (S.fed.includes(1)) { if (base.b_ === 'many') copies = 3; else mean = t(base.b_ === 'in' ? 'ui.in' : 'ui.from', { w: base.made }); }
    else if (S.fed.includes(0)) mean = t('ui.newThing', { w: base.root + base.a });
    if (solved) mean = mean || base.made;
  } else if (solved) mean = base.mean || null;
  if (fb.screen) mean = fb.screen;
  if (!solved && trapPic) mean = t('ui.cutWas');
  if (mean === null && !pic) mean = t('ui.wait');
  const pics = $('pics');
  pics.hidden = over || !pic;
  pics.replaceChildren(...(pic && !over ? Array.from({ length: copies }, () => { const e = document.createElement('img'); e.src = `assets/p-${pic}.webp`; e.alt = ''; return e; }) : []));
  pics.classList.toggle('many', copies > 1);
  $('mean').hidden = over || !mean;
  $('mean').textContent = (mean || '').replace(/“-/g, '“-\u2060');
  $('screenbox').hidden = !!V.rope;
  $('made').hidden = !over;
  $('made').replaceChildren(...(over ? S.made : []).map((w) => { const li = document.createElement('li'); li.textContent = w; return li; }));
  $('made').classList.toggle('many', S.made.length > 6);
  $('screenbox').classList.toggle('warn', !!trapPic || !!fb.screen);
  $('end').hidden = !over;
  if (over) {
    $('endTitle').textContent = S.done ? t('ending.won', { name: hello }) : t('shift.title', { n: shift.n, name: shift.name });
    $('endSum').textContent = S.done ? t('ending.sum', { total: S.total.total, clean: S.total.independent }) : t('shift.body', { name: hello });
    $('again').hidden = !S.done; $('go').hidden = S.done;
  }
  $('go').dataset.gaAction = S.stage === 'shift' ? 'next' : '';
  $('next').dataset.gaAction = S.stage === 'shift' ? '' : 'next';
  $('bubble').hidden = over;
  dirty = true;
}

// ------------------------------------------------------------ köprü ve kayıt
function relay(events) { for (const ev of events || []) if (ev.payload) bridge.emit(ev.type, ev.payload); }
let saveTimer = null;
function save() { if (!bridge.embedded) return; clearTimeout(saveTimer); saveTimer = setTimeout(() => bridge.emit('save', { snapshot: K.api.snapshot() }), 250); }
bridge.on('init', (p) => {
  muted = !!p.muted; syncMute();
  childName = String(p.profile?.nickname || '').trim();
  if (p.savedSnapshot?.queue && p.savedSnapshot.total) { try { const snap = structuredClone(p.savedSnapshot); if (R.migrate(snap)) { K.api.restore(snap); built = null; } } catch { /* bozuk kayıt: baştan */ } }
  render();
});
bridge.on('set_muted', (p) => { muted = !!p.muted; syncMute(); });
bridge.on('pause', () => { if (bridge.embedded) bridge.emit('save', { snapshot: K.api.snapshot() }); });

// ------------------------------------------------------------ eylem: dokunma ve sürükleyip kesme
function onStep(action) {
  const S = K.S; lastAction = action.id;
  react(S, action.id);
  const ev = S.events || [];
  if (ev.some((e) => e.type === 'served')) later(700, () => play('correct'));
  else if (S.fb.tone === 'warn') later(500, () => play('try-again'));
  else if (action.id === 'hint') play('hint');
  if (ev.some((e) => e.type === 'level_completed')) later(1200, () => play('level-complete'));
  relay(ev);
  if (action.id === 'next' && S.done) { play('level-complete'); bridge.emit('game_completed', { levelsCompleted: R.LEVELS.length, levelsTotal: R.LEVELS.length }); }
  save();
}
let swiped = false, from = null;
document.addEventListener('click', (e) => {
  if (swiped) { swiped = false; return; }
  if (e.target.closest('[data-ga-restart]')) { built = null; K.api.reset(Number(params.get('seed')) || 1); save(); return; }
  if (e.target.closest('#redo')) { restartRope(K.S); render(); return; }
  const b = e.target.closest('[data-ga-action]');
  if (b && !b.disabled) K.api.step(b.dataset.gaAction);
});
const toWorld = (e) => ({ x: (e.clientX - ox) / scale, y: (e.clientY - oy) / scale });
const crosses = (a, b, c, d) => { const s = (p, q, r) => Math.sign((q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x)); return s(a, b, c) !== s(a, b, d) && s(c, d, a) !== s(c, d, b); };
addEventListener('pointerdown', (e) => { from = e.target.closest('#bar, #next, #retie, #send, #keep, #confirm, #isroot, #show, #run, #accept, #glue, #sortNew, #sortSame, #redo, #end') ? null : toWorld(e); swiped = false;
  if (from && V?.rope && K.S.stage === 'work') { finger = from; trail = [{ ...from, t: performance.now() }]; RP.newStroke(V.rope); poke(from); }
});
addEventListener('pointermove', (e) => {
  if (!finger || !V?.rope) return;
  const p = toWorld(e);
  if (K.S.stage === 'work') cutLine(finger, p);
  finger = p; trail.push({ ...p, t: performance.now() }); if (trail.length > 14) trail.shift();
});
addEventListener('pointercancel', () => { finger = null; });
addEventListener('pointerup', (e) => {
  finger = null;
  if (V?.rope) { from = null; return; }
  if (!from || !V || V.over) return;
  const a = from, b = toWorld(e); from = null;
  if (Math.hypot(b.x - a.x, b.y - a.y) < 40 || K.S.stage !== 'work') return;
  swiped = true; setTimeout(() => { swiped = false; }, 0);
  const lines = [];
  if (V.sim) {
    const p = V.sim.pts;
    for (let k = 1; k < p.length; k++) { const m = mid(p[k - 1], p[k]); lines.push([`cut-${k}`, { x: m.x, y: m.y - V.tile / 2 - 30 }, { x: m.x, y: m.y + V.tile / 2 }]); }
    V.sim.ropes.forEach((r, i) => lines.push([`rope-${i ? 'R' : 'L'}`, { x: r.ax, y: r.ay }, { x: p[r.p].x, y: p[r.p].y - V.tile / 2 }]));
  } // kasalar yalnız dokunarak indirilir: kayan parmak seçim sayılmaz
  const legal = new Set(K.api.legalActions().map((x) => x.id));
  const hit = lines.find(([id, c, d]) => legal.has(id) && id !== K.S.mark && crosses(a, b, c, d));
  if (hit) K.api.step(hit[0]);
});

// ------------------------------------------------------------ döngü
let queued = false;
const schedule = () => { if (queued) return; queued = true; queueMicrotask(() => { queued = false; render(); }); };
K.on((ev, action) => {
  if (ev === 'step') { if (action.id !== 'next') { if (built !== itemKey(K.S)) build(K.S); onStep(action); } else onStep(action); }
  else { lastAction = null; built = null; }
  schedule();
});
K.api.structureWitness = () => {
  const seed = K.S.seed; const Hk = window.GAKernel(R); Hk.api.reset(seed);
  return { version: 1, fill: 'G06-03-16', routes: [{ seed, actions: R.solve(Hk.S) }] };
};
const frames = [];
window.__KF__ = { resetFrames: () => { frames.length = 0; }, frames: () => ERA.summarizeFrameTimes(frames), view: () => V, stopAt: (n) => { freeze = n; }, ropeRestart: () => { restartRope(K.S); render(); } };
window.__GA__ = K.api;
K.api.reset(Number(params.get('seed')) || 1);
addEventListener('resize', () => { resize(); render(); });
resize(); render();
await document.fonts.load('600 40px KF', 'göz ışık'); sprites.clear();
bridge.emit('ready', { gaVersion: 1, levelIds: R.LEVELS.map((l) => l.id) });
document.documentElement.dataset.ready = '1';
let last = performance.now(), acc = 0;
(function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000); if (now > last) frames.push(now - last); if (frames.length > 600) frames.shift(); last = now; acc += dt;
  ropeAcc = V?.rope ? ropeAcc + dt : 0;
  while (ropeAcc >= RP.DT && V?.rope) { ropeAcc -= RP.DT; if (freeze !== null && V.rope.t >= freeze) { ropeAcc = 0; break; } ropeStep(); }
  while (acc >= S0.DT) {
    acc -= S0.DT;
    if (!V) continue;
    if (V.sim) { S0.step(V.sim, L.bin.y + 4); } // alt sınır: tek ipte sarkan parça sandığın ağzına yaslanır
    else stepCrates();
    for (const s of V.sparks) s.t += S0.DT;
  }
  if (V) { V.sparks = V.sparks.filter((s) => s.t < 0.45); syncButtons(); draw(now); }
  requestAnimationFrame(loop);
})(last);
