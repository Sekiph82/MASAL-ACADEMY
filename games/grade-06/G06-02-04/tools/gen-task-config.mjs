// KA-M2 — 200 görevin her biri için ERA oyun yapılandırması (sahne, karakter, nesne, araç sırası,
// başlangıç koşulu, beklenen fiziksel sonuç, animasyon, doğrulama ölçütü, yanlışta öğretim/telafi).
// Kaynak: content-v9.js (tasks.json birebir) + task-spec.js (etkileşim) + rules.js (fizik).
// Çıktı: game/task-config.js (oyun okur) ve design/task-config.md (insan incelemesi).
// Kullanım: node games/grade-06/G06-02-04/tools/gen-task-config.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const here = path.dirname(fileURLToPath(import.meta.url));
const GAME = path.join(here, '..', 'game');
const ctx = { console };
ctx.window = ctx; ctx.globalThis = ctx; ctx.self = ctx;
vm.createContext(ctx);
for (const f of ['content-v9.js', 'task-spec.js', 'rules.js']) vm.runInContext(fs.readFileSync(path.join(GAME, f), 'utf8'), ctx, { filename: f });
const R = ctx.GAME_RULES;

// ------------------------------------------------------------------ eşlemeler
const BG = { tug: 'arena', push: 'arena', push2: 'arena', cart: 'arena', twin: 'arena', trio: 'arena', ball: 'arena', mixed: 'arena',
  door: 'depot', lift: 'depot', deform: 'lab', gauge: 'lab', grid: 'lab', compass: 'lab', lab: 'lab' };
const ROBOTS = ['robot-blue', 'robot-yellow', 'robot-green', 'robot-orange', 'robot-pink'];
const OBJ = (T) => {
  switch (T.scene) {
    case 'push': case 'push2': return T.obj === 'cart' ? 'crates/crate-cart' : 'crates/crate-wood';
    case 'tug': case 'mixed': return T.obj === 'cart' ? 'crates/crate-cart' : 'crates/crate-hazard';
    case 'cart': return T.obj === 'car' ? 'vehicles/car-blue' : T.obj === 'crate' ? 'crates/crate-wood' : 'crates/crate-cart';
    case 'twin': return 'crates/crate-cart';
    case 'trio': return 'vehicles/kart';
    case 'ball': return 'daily/ball';
    case 'door': return 'daily/door';
    case 'lift': return T.obj === 'lift' ? 'lifting/scissor-lift' : 'crates/toolbox';
    case 'deform': return 'elastic/spring';
    case 'gauge': return T.gauge && T.gauge.pull ? 'dynamometers/dyn-tube' : 'dynamometers/dyn-dial';
    case 'grid': return 'data/panel-graph';
    case 'compass': return 'measure/compass';
    default: return null;
  }
};
const LAB_CARD = { 24: 'research/card-hypothesis', 25: 'research/card-method', 26: 'data/panel-table', 27: 'research/card-observe', 28: 'research/card-flow' };
const TOOL = {
  pick: 'soru-paneli', multi: 'soru-paneli', num: 'sayi-tuslari', ruler: 'kuvvet-oku-cetveli', set: 'kuvveti-ayarla', combo: 'kuvveti-ayarla',
  dirs: 'yonu-sec', point: 'uygulama-noktasi', sort: 'siniflandirma-kartlari', order: 'siralama-kartlari', build: 'cumle-kurucu', run: 'deneyi-baslat',
};
const OUT_TR = {
  still: 'Cisim durmaya devam eder (net kuvvet 0).', startR: 'Cisim sağa doğru harekete başlar ve hızlanır.', startL: 'Cisim sola doğru harekete başlar ve hızlanır.',
  steady: 'Cisim aynı süratle hareketine devam eder (net kuvvet 0, durmaz).', faster: 'Cisim hareket yönündeki net kuvvetle hızlanır.',
  slower: 'Net kuvvet harekete zıt: cisim önce yavaşlar (yön hemen değişmez).',
};
const dirTR = (f) => (f.axis === 'y' ? (f.dir > 0 ? 'yukarı' : 'aşağı') : (f.dir > 0 ? 'sağa' : 'sola'));

function validation(st) {
  switch (st.k) {
    case 'pick': return `seçim = "${st.opts[st.ans]}"`;
    case 'multi': return `seçimler = ${st.ans.map((i) => `"${st.opts[i]}"`).join(' + ')}`;
    case 'num': return `sayı = ${st.ans}${st.unit ? ` ${st.unit}` : ''}`;
    case 'ruler': return `ok = ${Math.abs(st.ansN / st.scale)} kare ${st.ansN === 0 ? '' : st.axis === 'y' ? (st.ansN > 0 ? 'yukarı' : 'aşağı') : (st.ansN > 0 ? 'sağa' : 'sola')} (ölçek 1 kare = ${st.scale} N → ${Math.abs(st.ansN)} N)`.replace('  ', ' ');
    case 'set': case 'combo': case 'dirs': return `kuvvetler hedefi sağlar: ${JSON.stringify(st.goal)}${st.count ? ` · ${st.count} farklı çözüm` : ''}`;
    case 'point': return `uygulama noktası = ${st.labels ? st.labels[st.ans] : st.ans}`;
    case 'sort': return `${st.items.length} kart doğru gruba (${st.bins.join(' / ')})`;
    case 'order': return `sıra = ${st.items.join(' → ')}`;
    case 'build': return `cümle = ${st.slots.map(([o, a]) => o[a]).join(' ')}`;
    case 'run': return 'deney çalıştırılır; gözlenen hareket beklenen sonuçla karşılaştırılır';
    default: return st.k;
  }
}
function errorsOf(T) {
  const codes = [...new Set(T.steps.map((s) => s.err).filter(Boolean))];
  return codes.map((c) => ({ code: c, level: R.CODE_LEVEL[c] }));
}

function config(id) {
  const T = R.makeTask(id, 1, false);
  const C = R.CONTENT[id];
  const lv = C.level;
  const exam = !!T.exam || lv >= 29;
  const forces = (T.forces || []).map((f, i) => ({ ...f, id: f.id || `F${i + 1}` }));
  const setStep = T.steps.find((s) => ['set', 'combo', 'dirs'].includes(s.k));
  const netNow = R.netOf(forces.filter((f) => f.on !== false));
  const net = setStep && setStep.goal && typeof setStep.goal.net === 'number' ? setStep.goal.net : netNow;
  const bg = BG[T.scene] || 'arena';
  const horiz = ['tug', 'push', 'push2', 'cart', 'mixed', 'ball'].includes(T.scene);
  const pushScene = T.scene === 'push' || T.scene === 'push2';
  const cnt = { L: 0, R: 0 };
  const actors = horiz ? forces.map((f, i) => {
    const role = f.role || (/direnç|sürtünme|hava/i.test(f.label || '') ? 'none' : /itme/i.test(f.label || '') ? 'push' : pushScene ? 'push' : 'pull');
    if (role === 'none') return null; // direnç/sürtünme: robot yok, yalnız ok
    const side = role === 'push' ? -f.dir : f.dir;
    const k = cnt[side < 0 ? 'L' : 'R']++;
    return { force: f.id, sprite: ROBOTS[i % ROBOTS.length], role, side: side < 0 ? 'sol' : 'sağ', slot: k,
      pose: f.on === false || f.n === 0 ? 'idle' : role, start: `${side < 0 ? 'sol' : 'sağ'} ${k + 1}. sıra` };
  }).filter(Boolean) : T.scene === 'lift' ? forces.map((f, i) => ({ force: f.id, sprite: ROBOTS[i % ROBOTS.length], role: f.dir > 0 ? 'lift' : 'pull-down', side: 'orta', slot: i, pose: f.dir > 0 ? 'lift' : 'pull', start: 'yükün yanında' }))
    : T.scene === 'twin' || T.scene === 'trio' ? [{ force: '-', sprite: 'robot-green', role: 'observe', side: 'sağ', slot: 0, pose: 'idle', start: 'pist kenarı' }] : [];
  const guide = exam ? { who: 'student-boy', pose: 'think', x: 'sol' } : { who: 'student-girl', pose: R.modelTask ? 'point' : 'point', x: 'sol' };
  const objects = [];
  const o = OBJ(T); if (o) objects.push(o);
  if (T.scene === 'lab') objects.push(LAB_CARD[lv] || 'research/card-notes');
  if (T.scene === 'twin') objects.push('crates/crate-cart');
  if (T.scene === 'trio') objects.push('vehicles/car-blue', 'vehicles/car-race');
  if (T.scene === 'deform') objects.push('elastic/sponge', 'elastic/clay');
  if (T.scene === 'tug' || T.scene === 'mixed') objects.push('ropes/rope-straight');
  if (horiz) objects.push('arena-props/cone', 'arena-props/flag-finish');
  if (T.steps.some((s) => s.k === 'ruler')) objects.push('measure/ruler');
  if (T.scene === 'gauge' || T.steps.some((s) => /dinamometre/i.test(s.ask || ''))) objects.push('dynamometers/dyn-dial');
  const tools = [];
  for (const s of T.steps) {
    if (s.k === 'next') continue;
    const tk = TOOL[s.k] || s.k;
    if (s.k === 'run') tools.push('deneyi-baslat', 'hiz-olcumu', 'sonucu-kaydet'); else tools.push(tk);
  }
  const hasRun = T.steps.some((s) => s.k === 'run');
  const motion = R.outcome(T.v0 || 0, Math.sign(net));
  const anims = [];
  for (const a of actors) anims.push(`${a.sprite}.${a.pose}`);
  if (hasRun) {
    if (T.stages) anims.push(...T.stages.map((s) => `obj.${s}`)); else anims.push(`obj.${motion}`);
    if (['startR', 'startL', 'faster'].includes(motion)) anims.push('fx-speed');
    if (motion === 'slower') anims.push('robot.brake', 'fx-dust');
    anims.push('dyn-dial.needle', 'graph.v-t');
  }
  anims.push(`${guide.who}.${guide.pose}`, 'student.happy|think (geri bildirim)');
  const errs = errorsOf(T);
  return {
    id, level: lv, levelTitle: R.LEVELS[lv - 1].title, phase: exam ? 'assessment' : 'learning',
    background: bg, scene: T.scene, actors, guide, objects,
    toolOrder: tools,
    initial: { v0: T.v0 || 0, forces: forces.map((f) => ({ id: f.id, n: f.q ? '?' : f.n, dir: dirTR(f), on: f.on !== false, adjustable: !!(f.adj || f.tog || f.flip), ...(f.label ? { label: f.label } : {}), ...(f.role ? { role: f.role } : {}) })), net: netNow },
    expected: { net, motion: T.v0 === undefined && !hasRun ? null : motion, text: hasRun ? OUT_TR[motion] : null, solution: C.solution },
    animations: anims,
    validation: T.steps.map(validation),
    remediation: { errors: errs, misconception: C.misconception || null, repair: C.repair || null, reviewLevels: C.reviewLevels || errs.map((e) => e.level), hint: exam ? 'yok (bağımsız ölçme)' : 'aşamalı: kural → yöntem → hayalet çözüm' },
  };
}

const ids = Object.keys(R.CONTENT).sort();
const out = {};
for (const id of ids) out[id] = config(id);
fs.writeFileSync(path.join(GAME, 'task-config.js'),
  `/* generated by tools/gen-task-config.mjs — do not edit by hand */\n(function (R) { R.KA_TASK_CONFIG = ${JSON.stringify(out)}; })(typeof window !== 'undefined' ? window : globalThis);\n`);

const md = ['# Kuvvet Arenası — 200 görev oyun yapılandırması (KA-M2)', '',
  'Üretim: `node games/grade-06/G06-02-04/tools/gen-task-config.mjs`. Görev metni/çözüm tasks.json\'dan birebir; fizik `rules.js` `outcome()`.', ''];
for (const id of ids) {
  const c = out[id];
  md.push(`## ${id} · S${c.level} ${c.levelTitle} · ${c.phase === 'assessment' ? 'bağımsız ölçme' : 'öğrenme'}`, '',
    `- **Soru:** ${R.CONTENT[id].question}`,
    `- **Arka plan / sahne:** ${c.background} / ${c.scene}`,
    `- **Karakterler:** ${c.actors.map((a) => `${a.sprite} (${a.force}, ${a.role}, ${a.start})`).join('; ') || '—'}; rehber ${c.guide.who} (${c.guide.pose})`,
    `- **Nesneler / ölçüm araçları:** ${c.objects.join(', ') || '—'}`,
    `- **Öğrenci işlemleri (araç sırası):** ${c.toolOrder.join(' → ')}`,
    `- **Başlangıç:** v0=${c.initial.v0}; ${c.initial.forces.map((f) => `${f.id} ${f.n} N ${f.dir}${f.on ? '' : ' (kapalı)'}${f.adjustable ? ' [ayarlanır]' : ''}`).join(', ') || 'kuvvet yok'}; net ${c.initial.net} N`,
    `- **Beklenen sonuç:** ${c.expected.text || '—'} Çözüm: ${c.expected.solution}`,
    `- **Animasyonlar:** ${c.animations.join(', ')}`,
    `- **Doğrulama:** ${c.validation.join(' | ')}`,
    `- **Yanlışta öğretim/telafi:** ${c.remediation.errors.map((e) => `${e.code}→S${e.level}`).join(', ') || '—'}${c.remediation.misconception ? `; yanılgı: ${c.remediation.misconception}; onarım: ${c.remediation.repair}` : ''}; tekrar seviyeleri: ${c.remediation.reviewLevels.join(', ')}; ipucu: ${c.remediation.hint}`, '');
}
fs.mkdirSync(path.join(here, '..', 'design'), { recursive: true });
fs.writeFileSync(path.join(here, '..', 'design', 'task-config.md'), md.join('\n'));
console.log(`${ids.length} görev yapılandırıldı`);
