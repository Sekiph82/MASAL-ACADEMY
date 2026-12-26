// L05 botları, görev türü başına ilk deneme oranı: yalnız görünenle çözen; sahneye bakmadan derdi okuyan;
// hep aynı düğmeye basan; yanlış seçeneklerin ortak yanına bakan; doğru kurup rastgele cevaplayan; rastgele.
// Kullanım (depo kökünden): node games/grade-06/G06-01-22/qa/l05-recipes.cjs [tohum sayısı]
const fs = require('node:fs'), path = require('node:path');
const { solve, viewOf, measureOf, zoneOfText } = require('./l05-bot.cjs');
const win = {}, dir = path.join(__dirname, '..', 'game');
for (const f of ['hall5.js', 'season.js', 'rules.js']) new Function('window', fs.readFileSync(path.join(dir, f), 'utf8'))(win);
const tr = JSON.parse(fs.readFileSync(path.join(dir, 'i18n', 'tr.json'), 'utf8'));
const R = win.GAME_RULES, H = R.season.hall, IDS = R.IDS, N = Number(process.argv[2] || 3000), TASKS = H.PLAN.length;
const KINDS = ['Glance', 'Info', 'One', 'Trial', 'Repair', 'Book', 'Match'];
let x = 5; const rnd = (n) => (x = (x * 48271) % 2147483647) % n;
const tools = { int: (a, b) => a + rnd(b - a + 1) };
const act = (S, id) => { const a = R.actions(S).find((y) => y.id === id); if (a) R.apply(S, a); return !!a; };
const start = (seed) => { const S = R.init(seed, tools); S.unlocked = 4; R.jumpTo(S, 4); return S; };
const pick = (list) => list[rnd(list.length)];
const finishRight = (S) => { for (let n = 0; n < 80 && !S.waitGo; n++) act(S, [...R.goodActions(S)][0]); act(S, 'go'); };
/** İlk denemede doğru biten görev oranı (tür tür) ve ustalık oranı. */
function measure(play, seeds = N) {
  const byKind = {}; let mastery = 0, tasks = 0, ok = 0;
  for (let seed = 1; seed <= seeds; seed++) {
    const S = start(seed); let clean = 0;
    // her sıradaki görevin yalnız ilk denemesi sayılır; yanlışta gelen tekrar doğru çözülüp geçilir
    for (let t = 0; t < TASKS && S.li === 4; t++) {
      const kind = S.task.kind.slice(4), ti = S.ti; play(S);
      const good = S.waitGo && !S.task.failed; byKind[kind] ??= [0, 0]; byKind[kind][0] += good ? 1 : 0; byKind[kind][1]++; tasks++; ok += good ? 1 : 0; clean += good ? 1 : 0;
      for (let n = 0; n < 5 && S.li === 4 && S.ti === ti; n++) finishRight(S);
    }
    if (clean === TASKS) mastery++;
  }
  return { mastery: +(mastery / seeds).toFixed(4), task: +(ok / tasks).toFixed(3), byKind: Object.fromEntries(KINDS.map((k) => [k, +((byKind[k]?.[0] || 0) / (byKind[k]?.[1] || 1)).toFixed(3)])) };
}
const visible = (S) => { for (let n = 0; n < 40 && !S.waitGo; n++) if (!act(S, solve(viewOf(R, tr, S)))) break; };

const put = (S, who, zone) => { for (const p of who) { if (S.h.plan[p]) act(S, `sel-${p}`); act(S, `sel-${p}`); act(S, `spot-${zone}`); } };
const cardsNow = (S) => viewOf(R, tr, S).cards;
/** Sahneye bakmayan kurulum: sabit oyuncular ve yer; kartı `choose` seçer (yalnız yazılardan). */
function blind({ who = IDS, zone = 'line', choose = (c) => Object.keys(c)[0], m, run = 'letrun', last = 0, note = 0 }) {
  return (S) => {
    const kind = S.task.steps[0].kind, v = () => viewOf(R, tr, S), meas = m || measureOf(v().worry) || 'basket';
    if (kind === 'book') { act(S, `note-${note % 4}`); return; }
    if (kind === 'match') { put(S, [who[0]], zone); act(S, 'run'); return; }
    if (kind === 'glance' || kind === 'info') { act(S, `sel-${who[0]}`); act(S, 'coach'); return; }
    const card = () => { const c = cardsNow(S), i = choose(c, v()); if (i !== undefined) act(S, `q-${i}`); };
    if (S.h.phase === 'run' && run === 'letrun') { for (let n = 0; n < 3 && S.h.hung === false && !S.waitGo; n++) card(); act(S, 'letrun'); }
    else {
      if (S.h.phase === 'run') act(S, 'stop');
      if (S.waitGo) return;
      put(S, who, zone); act(S, `m-${meas}`);
      for (let n = 0; n < 3 && S.h.hung === false; n++) card();
      act(S, 'run');
    }
    if (S.h.phase === 'read') { const ids = R.actions(S).map((a) => a.id); if (ids.includes('num-0')) act(S, `num-${last % 11}`); else { const lines = ids.filter((i) => i.startsWith('line-')); act(S, lines[last % lines.length]); } }
  };
}
/** Derdi okuyan bot: ölçüyü cümleden bulur; kartlardan cümleye uyan ilkini seçer, salona bakmaz. */
const byWorry = (c, v) => Object.keys(c).find((k) => /10 atış|10’ar/.test(c[k]) && measureOf(c[k]) === measureOf(v.worry)) ?? Object.keys(c)[0];
/** Yanlış seçeneklerin ortak yanı: kartlarda “10 atış” yazan, en çok paylaşılan, en uzun ya da en kısa. */
const shape = {
  research: (c) => Object.keys(c).find((k) => /10 atış|10’ar/.test(c[k])),
  lastResearch: (c) => Object.keys(c).filter((k) => /10 atış|10’ar/.test(c[k])).at(-1),
  longest: (c) => Object.keys(c).sort((a, b) => c[b].length - c[a].length)[0],
  shortest: (c) => Object.keys(c).sort((a, b) => c[a].length - c[b].length)[0],
  second: (c) => Object.keys(c)[1], third: (c) => Object.keys(c)[2],
};
/** Dolu defterde deftere bakmadan: notların ortak/aykırı yanı. */
const noteShape = {
  named: (notes) => notes.findIndex((n) => IDS.some((p) => n.includes(R.nameOf(p)))),
  team: (notes) => notes.findIndex((n) => !IDS.some((p) => n.includes(R.nameOf(p)))),
  majority: (notes) => { const score = notes.map((a) => notes.filter((b) => b !== a && zoneOfText(a) === zoneOfText(b)).length + notes.filter((b) => b !== a && measureOf(a) === measureOf(b)).length); return score.indexOf(Math.max(...score)); },
  longest: (notes) => notes.indexOf(notes.slice().sort((a, b) => b.length - a.length)[0]),
  shortest: (notes) => notes.indexOf(notes.slice().sort((a, b) => a.length - b.length)[0]),
};

const best = (list) => Object.fromEntries(KINDS.map((k) => { const top = list.reduce((m, r) => (r.byKind[k] > m.byKind[k] ? r : m)); return [k, [top.byKind[k], top.name]]; }));
function sameButton(seeds) {
  const list = [];
  for (const run of ['letrun', 'stop']) for (const p of IDS) for (const z of H.ZONES) {
    const i = IDS.indexOf(p) + H.ZONES.indexOf(z);
    list.push({ name: `${run}/${p}/${z}`, ...measure(blind({ run, who: [p, ...IDS.filter((q) => q !== p)], zone: z, last: i, note: i, choose: (c) => Object.keys(c)[i % Math.max(1, Object.keys(c).length)] }), seeds) });
    list.push({ name: `${run}/yalnız ${p}/${z}`, ...measure(blind({ run, who: [p], zone: z, last: i, note: i }), seeds) });
  }
  return list;
}
function commonWrong(seeds) {
  const list = [];
  for (const [n, choose] of Object.entries(shape)) for (const run of ['letrun', 'stop']) list.push({ name: `kart ${n}/${run}`, ...measure(blind({ run, choose }), seeds) });
  for (const [n, f] of Object.entries(noteShape)) list.push({ name: `not ${n}`, ...measure((S) => { if (S.task.steps[0].kind === 'book') act(S, `note-${Math.max(0, f(viewOf(R, tr, S).notes))}`); }, seeds) });
  return list;
}
function wordBots(seeds) {
  const list = [];
  for (const run of ['letrun', 'stop']) for (const z of H.ZONES) for (const p of IDS) list.push({ name: `${run}/${z}/${p}`, ...measure(blind({ run, zone: z, who: [p, ...IDS.filter((q) => q !== p)], choose: byWorry }), seeds) });
  return list;
}
const randomAnswer = (S) => {
  const kind = S.task.steps[0].kind;
  if (kind === 'glance' || kind === 'info') { act(S, `sel-${pick(IDS)}`); act(S, 'coach'); return; }
  if (kind === 'book') { act(S, `note-${rnd(4)}`); return; }
  if (kind === 'match') { put(S, [pick(IDS)], pick(H.ZONES)); act(S, 'run'); return; }
  for (let n = 0; n < 40 && (S.h.phase === 'set' || S.h.phase === 'run') && !S.waitGo; n++) act(S, [...R.goodActions(S)][0]);
  if (S.h.phase === 'read') { if (kind === 'one') act(S, `num-${rnd(11)}`); else act(S, `line-${pick(IDS.filter((p) => S.h.plan[p]))}`); }
};
const randomTaps = (S) => { for (let n = 0; n < 400 && !S.waitGo; n++) { const a = R.actions(S).filter((y) => !['listen', 'hint'].includes(y.id)); R.apply(S, pick(a)); } };

module.exports = { R, tr, H, IDS, KINDS, measure, visible, blind, byWorry, best, sameButton, commonWrong, wordBots, act, start };
if (require.main === module) {
  console.log('tohum', N, '| görev', TASKS, '| sıra', KINDS.join(' '));
  const row = (name, r) => console.log(name.padEnd(38), KINDS.map((k) => String(Math.round(r.byKind[k] * 100)).padStart(4)).join(' '), '| ustalık', r.mastery ?? '');
  const top = (name, list) => { const b = best(list); console.log(name.padEnd(38), KINDS.map((k) => String(Math.round(b[k][0] * 100)).padStart(4)).join(' '), '| ustalık', Math.max(...list.map((r) => r.mastery)), `(${list.length} tarif)`); };
  row('yalnız görünenle çözen', measure(visible));
  top('hep aynı düğme (tür başına en iyi)', sameButton(Math.min(N, 600)));
  top('yanlışların ortak yanı (en iyi)', commonWrong(Math.min(N, 1500)));
  top('derdi okur, salona bakmaz (en iyi)', wordBots(Math.min(N, 800)));
  row('doğru kurulum + rastgele cevap', measure(randomAnswer));
  row('rastgele dokunuş', measure(randomTaps, Math.min(N, 500)));
}
