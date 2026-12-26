// L05 botları: yalnız görünenle çözen, sahneye bakmadan kelime eşleyen, sabit tarifler, doğru kurup rastgele
// cevaplayan ve rastgele dokunan. Her biri 3000 tohumda oynanır; görev türü başına ilk deneme oranı yazılır.
// Kullanım (depo kökünden): node games/grade-06/G06-01-22/qa/l05-recipes.cjs [tohum sayısı]
const fs = require('node:fs'), path = require('node:path');
const { solve, viewOf, measureOf } = require('./l05-bot.cjs');
const win = {}, dir = path.join(__dirname, '..', 'game');
for (const f of ['hall5.js', 'season.js', 'rules.js']) new Function('window', fs.readFileSync(path.join(dir, f), 'utf8'))(win);
const tr = JSON.parse(fs.readFileSync(path.join(dir, 'i18n', 'tr.json'), 'utf8'));
const R = win.GAME_RULES, H = R.season.hall, IDS = R.IDS, N = Number(process.argv[2] || 3000), TASKS = H.PLAN.length;
let x = 5; const rnd = (n) => (x = (x * 48271) % 2147483647) % n;
const tools = { int: (a, b) => a + rnd(b - a + 1) };
const act = (S, id) => { const a = R.actions(S).find((y) => y.id === id); if (a) R.apply(S, a); return !!a; };
const start = (seed) => { const S = R.init(seed, tools); S.unlocked = 4; R.jumpTo(S, 4); return S; };
const pick = (list) => list[rnd(list.length)];
const finishRight = (S) => { for (let n = 0; n < 80 && (!S.waitGo || S.task.failed); n++) { if (S.waitGo) act(S, 'go'); else act(S, [...R.goodActions(S)][0]); } act(S, 'go'); };
/** İlk denemede doğru biten görev oranı (tür tür) ve ustalık oranı. */
function measure(play, seeds = N) {
  const byKind = {}; let mastery = 0, tasks = 0, ok = 0;
  for (let seed = 1; seed <= seeds; seed++) {
    const S = start(seed); let clean = 0;
    for (let t = 0; t < TASKS && S.li === 4; t++) {
      const kind = S.task.kind.slice(4); play(S);
      const good = S.waitGo && !S.task.failed; byKind[kind] ??= [0, 0]; byKind[kind][0] += good ? 1 : 0; byKind[kind][1]++; tasks++; ok += good ? 1 : 0; clean += good ? 1 : 0;
      finishRight(S);
    }
    if (clean === TASKS) mastery++;
  }
  return { mastery: +(mastery / seeds).toFixed(4), task: +(ok / tasks).toFixed(3), byKind: Object.fromEntries(Object.entries(byKind).map(([k, [a, b]]) => [k, +(a / b).toFixed(3)])) };
}
const visible = (S) => { for (let n = 0; n < 40 && !S.waitGo; n++) if (!act(S, solve(viewOf(R, tr, S)))) break; };

/** Sahneye bakmayan: yalnız koçun cümlesini okur; kim/yer/sayılar için sabit tahmin yapar. */
function words(zone, name) {
  return (S) => {
    const worry = viewOf(R, tr, S).worry, m = measureOf(worry);
    if (S.h.phase === 'run') { act(S, 'stop'); }
    if (S.h.phase === 'book') { const notes = viewOf(R, tr, S).notes; act(S, `note-${Math.max(0, notes.findIndex((n) => !IDS.some((p) => n.includes(R.nameOf(p)))))}`); return; }
    if (!m) { act(S, `sel-${name}`); act(S, 'coach'); return; }
    for (const p of IDS) { if (S.h.plan[p]) act(S, `sel-${p}`); act(S, `sel-${p}`); act(S, `spot-${zone}`); }
    act(S, `m-${m}`); act(S, 'hang'); act(S, 'run');
    if (S.h.phase === 'read') { const v = viewOf(R, tr, S); if (v.ids.has('num-0')) act(S, `num-${v.rows[0].value}`); else act(S, solve(v)); }
  };
}
const put = (S, who, zone) => { for (const p of who) { if (S.h.plan[p]) act(S, `sel-${p}`); act(S, `sel-${p}`); act(S, `spot-${zone}`); } };
const answer = (S) => { if (S.h.phase !== 'read') return; const v = viewOf(R, tr, S); act(S, solve(v)); };

module.exports = { R, tr, measure, visible, words, put, answer, act, start, H, IDS };
if (require.main === module) {
  console.log('tohum', N, '| görev', TASKS);
  console.log('yalnız görünenle çözen:', JSON.stringify(measure(visible)));
  let top = null;
  for (const z of H.ZONES) for (const p of IDS) { const r = measure(words(z, p), Math.min(N, 1000)); if (!top || r.task > top.task) top = { z, p, ...r }; }
  console.log('sahneye bakmadan kelime eşleyen (en iyi sabit yer/ad):', JSON.stringify(top));
  const fixed = [];
  const groups = [['herkes', IDS], ...IDS.map((p) => [`${p} hariç`, IDS.filter((q) => q !== p)])];
  for (const [g, who] of groups) for (const z of H.ZONES) for (const m of H.MEASURES) fixed.push({ name: `${g}/${z}/${m}`, ...measure((S) => { if (S.h.phase === 'run') act(S, 'stop'); if (S.h.phase === 'book') { act(S, 'note-0'); return; } put(S, who, z); act(S, `m-${m}`); act(S, 'hang'); act(S, 'run'); answer(S); }, Math.min(N, 500)) });
  for (const p of IDS) fixed.push({ name: `koça göster ${p}`, ...measure((S) => { if (S.h.phase === 'run') act(S, 'letrun'); else if (S.h.phase === 'book') act(S, 'note-0'); else { act(S, `sel-${p}`); act(S, 'coach'); } }, Math.min(N, 500)) });
  fixed.sort((a, b) => b.task - a.task);
  console.log('sabit tarif sayısı', fixed.length, '| en iyisi:', JSON.stringify(fixed[0]), '| en yüksek ustalık:', Math.max(...fixed.map((f) => f.mastery)));
  console.log('doğru kurulum + rastgele cevap:', JSON.stringify(measure((S) => {
    const kind = S.task.steps[0].kind;
    if (kind === 'glance' || kind === 'info') { act(S, `sel-${pick(IDS)}`); act(S, 'coach'); return; }
    if (kind === 'book') { act(S, `note-${rnd(4)}`); return; }
    for (let n = 0; n < 40 && (S.h.phase === 'set' || S.h.phase === 'run') && !S.waitGo; n++) act(S, [...R.goodActions(S)][0]);
    if (S.h.phase === 'read') { if (kind === 'one') act(S, `num-${rnd(11)}`); else act(S, `line-${pick(IDS.filter((p) => S.h.plan[p]))}`); }
  })));
  console.log('her şey rastgele dokunuş:', JSON.stringify(measure((S) => { for (let n = 0; n < 400 && !S.waitGo; n++) { const a = R.actions(S).filter((y) => !['listen', 'hint'].includes(y.id)); R.apply(S, pick(a)); } }, Math.min(N, 500))));
}
