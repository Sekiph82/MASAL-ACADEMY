// L05 botları, görev türü başına ilk deneme oranı: yalnız görünenle çözen; yalnız sözü okuyan; yalnız salona
// bakan; hep “A haklı” diyen; hep aynı işi yapan (bak / defter / atış); defterde biçime bakan; rastgele.
// Kullanım (depo kökünden): node games/grade-06/G06-01-22/qa/l05-recipes.cjs [tohum sayısı]
const fs = require('node:fs'), path = require('node:path');
const { solve, viewOf, lexicon, read } = require('./l05-bot.cjs');
const win = {}, dir = path.join(__dirname, '..', 'game');
for (const f of ['hall5.js', 'season.js', 'rules.js']) new Function('window', fs.readFileSync(path.join(dir, f), 'utf8'))(win);
const tr = JSON.parse(fs.readFileSync(path.join(dir, 'i18n', 'tr.json'), 'utf8'));
const R = win.GAME_RULES, H = R.season.hall, IDS = R.IDS, N = Number(process.argv[2] || 3000), TASKS = H.PLAN.length;
const KINDS = ['Look', 'Page', 'Duel', 'Match'], lex = lexicon(tr);
let x = 5; const rnd = (n) => (x = (x * 48271) % 2147483647) % n;
const tools = { int: (a, b) => a + rnd(b - a + 1) };
const act = (S, id) => { const a = R.actions(S).find((y) => y.id === id); if (a) R.apply(S, a); return !!a; };
const start = (seed) => { const S = R.init(seed, tools); S.unlocked = 4; R.jumpTo(S, 4); return S; };
const pick = (list) => list[rnd(list.length)];
const finishRight = (S) => { for (let n = 0; n < 80 && !S.waitGo; n++) act(S, [...R.goodActions(S)][0]); act(S, 'go'); };
/** İlk denemede doğru biten görev oranı (tür tür; `quarrels` = maç dışındaki altı iddia) ve ustalık oranı. */
function measure(play, seeds = N) {
  const byKind = {}; let mastery = 0, tasks = 0, ok = 0;
  for (let seed = 1; seed <= seeds; seed++) {
    const S = start(seed); let clean = 0;
    // her sıradaki görevin yalnız ilk denemesi sayılır; yanlışta gelen tekrar doğru çözülüp geçilir
    for (let t = 0; t < TASKS && S.li === 4; t++) {
      const kind = S.task.kind.slice(4), ti = S.ti; play(S);
      const good = S.waitGo && !S.task.failed && !S.taskWrong; byKind[kind] ??= [0, 0]; byKind[kind][0] += good ? 1 : 0; byKind[kind][1]++;
      if (kind !== 'Match') { tasks++; ok += good ? 1 : 0; }
      clean += good ? 1 : 0;
      for (let n = 0; n < 5 && S.li === 4 && S.ti === ti; n++) finishRight(S);
    }
    if (clean === TASKS) mastery++;
  }
  return { mastery: +(mastery / seeds).toFixed(4), quarrels: +(ok / tasks).toFixed(3), byKind: Object.fromEntries(KINDS.map((k) => [k, +((byKind[k]?.[0] || 0) / (byKind[k]?.[1] || 1)).toFixed(3)])) };
}
const visible = (S) => { for (let n = 0; n < 40 && !S.waitGo; n++) if (!act(S, solve(viewOf(R, tr, S), lex))) break; };

/** Panoda “kim” tam olarak verilen liste olur. */
const gather = (S, who) => { for (const p of [...S.h.who]) if (!who.includes(p)) act(S, `sel-${p}`); for (const p of who) if (!S.h.who.includes(p)) act(S, `sel-${p}`); };
const shootAt = (S, who, zone, measure) => { gather(S, who); act(S, `spot-${zone}`); act(S, `m-${measure}`); act(S, 'run'); act(S, 'raced'); };
const say = (S, p, none = false) => { if (S.h.none !== none) act(S, 'none'); gather(S, [p]); act(S, 'coach'); };
const answer = (S) => pick([...IDS.filter((p) => S.h.plan[p]).map((p) => `line-${p}`), 'tie']);
const healthyOf = (st) => IDS.filter((p) => !st.rest.includes(p));
const openOf = (S) => H.ZONES.filter((z) => !H.scene(S).defense.includes(z));
const randomPage = (S) => { act(S, `note-${rnd(4)}`); if (S.h.phase === 'read') act(S, answer(S)); };
/** Üç seçenekten biri: iddiacılardan biri ya da “ikisi de yanılıyor” deyip başkası. */
const guessClaim = (S, speakers) => { const k = rnd(3); if (k < 2) return say(S, speakers[k]); say(S, pick(IDS.filter((p) => !speakers.includes(p))), true); };
/** Maç görevi her botta aynı (tablo okumadan): rastgele oyuncu, rastgele yer. */
const matchGuess = (S) => { gather(S, [pick(IDS)]); act(S, `spot-${pick(H.ZONES)}`); act(S, 'run'); };

/** Yalnız sözü okuyan: kim, yer, ölçü sözden; salona ve deftere bakmaz. `reads` = atışın skorunu doğru okur. */
const wordsOnly = (reads) => (S) => {
  const st = S.task.steps[0];
  if (st.kind === 'match') return matchGuess(S);
  const said = read(lex, viewOf(R, tr, S).claims);
  if (said.look) return guessClaim(S, said.speakers);
  shootAt(S, [said.a, said.b], pick(said.fits), said.measure);
  if (S.h.phase === 'read') act(S, reads ? [...R.goodActions(S)][0] : answer(S));
};
/** Yalnız salona bakan: sözü okumaz. */
const hallOnly = (S) => {
  const st = S.task.steps[0];
  if (st.kind === 'match') { gather(S, [pick(healthyOf(st))]); act(S, `spot-${openOf(S)[0]}`); act(S, 'run'); return; }
  const way = rnd(3);
  if (way === 0) return say(S, pick(healthyOf(st)), rnd(3) === 0);
  if (way === 1) return randomPage(S);
  const who = [...healthyOf(st)].sort(() => rnd(3) - 1).slice(0, 2);
  shootAt(S, who, pick(openOf(S)), pick(H.MEASURES));
  if (S.h.phase === 'read') act(S, [...R.goodActions(S)][0]);
};
/** Türü ve kurulumu bilen, ama her kavgada ilk iddiacıya “haklı” diyen. */
const alwaysA = (S) => {
  const st = S.task.steps[0];
  if (st.kind === 'match') return matchGuess(S);
  if (st.kind === 'look') { const v = viewOf(R, tr, S); return say(S, read(lex, v.claims).speakers[0]); }
  if (st.kind === 'page') { act(S, `note-${st.pages.findIndex((p) => !p.code)}`); act(S, `line-${st.a}`); return; }
  shootAt(S, st.who, st.open, st.measure); act(S, `line-${st.a}`);
};
/** Hep aynı tür iş: bakıp söyle / defterden / atışla. */
const onlyLook = (S) => { if (S.task.steps[0].kind === 'match') return matchGuess(S); say(S, pick(healthyOf(S.task.steps[0])), rnd(3) === 0); };
const onlyBook = (S) => {
  if (S.task.steps[0].kind === 'match') return matchGuess(S);
  const v = viewOf(R, tr, S), said = read(lex, v.claims);
  if (said.look) return randomPage(S);
  const id = solve(v, lex);
  if (id.startsWith('note-')) { act(S, id); if (S.h.phase === 'read') act(S, solve(viewOf(R, tr, S), lex)); } else randomPage(S);
};
const onlyShoot = (S) => {
  const st = S.task.steps[0];
  if (st.kind === 'match') return matchGuess(S);
  const v = viewOf(R, tr, S), said = read(lex, v.claims);
  if (said.look) return shootAt(S, healthyOf(st).slice(0, 2), openOf(S)[0], 'basket');
  shootAt(S, [said.a, said.b], said.fits.find((z) => !v.defense.includes(z)), said.measure);
  if (S.h.phase === 'read') act(S, [...R.goodActions(S)][0]);
};
/** Deftere sözü okumadan bakan: biçime göre sayfa, rastgele ad. */
const shape = {
  majority: (pages) => { const score = pages.map((a) => pages.filter((b) => b !== a && b.zone === a.zone).length + pages.filter((b) => b !== a && b.measure === a.measure).length + pages.filter((b) => b !== a).reduce((n, b) => n + b.rows.filter((r) => a.rows.some((q) => q.id === r.id)).length, 0)); return score.indexOf(Math.max(...score)); },
  biggest: (pages) => { const d = pages.map((p) => Math.abs(p.rows[0].v - p.rows[1].v)); return d.indexOf(Math.max(...d)); },
  first: () => 0,
};
const shapes = (seeds) => Object.entries(shape).map(([name, f]) => ({ name, ...measure((S) => {
  if (S.task.steps[0].kind === 'match') return matchGuess(S);
  const pages = viewOf(R, tr, S).pages, i = f(pages);
  act(S, `note-${i}`);
  if (S.h.phase === 'read') act(S, solve(viewOf(R, tr, S), lex));
}, seeds) }));
const randomTaps = (S) => { for (let n = 0; n < 400 && !S.waitGo; n++) { const a = R.actions(S).filter((y) => !['listen', 'hint'].includes(y.id)); R.apply(S, pick(a)); } };

const BOTS = {
  'yalnız söz (cevap rastgele)': wordsOnly(false), 'yalnız söz (skoru okur)': wordsOnly(true), 'yalnız salon': hallOnly,
  'hep “A haklı”': alwaysA, 'hep bakıp söyler': onlyLook, 'hep defterden': onlyBook, 'hep atış': onlyShoot, 'rastgele dokunuş': randomTaps,
};
module.exports = { R, tr, H, IDS, KINDS, lex, measure, visible, BOTS, shapes, act, start };
if (require.main === module) {
  console.log('tohum', N, '| görev', TASKS, '| sütunlar', KINDS.join(' '), '| 6 iddia | ustalık');
  const row = (name, r) => console.log(name.padEnd(30), KINDS.map((k) => String(Math.round(r.byKind[k] * 100)).padStart(4)).join(' '), '|', (r.quarrels * 100).toFixed(1).padStart(5), '|', r.mastery);
  row('yalnız görünenle çözen', measure(visible));
  for (const [name, bot] of Object.entries(BOTS)) row(name, measure(bot, name === 'rastgele dokunuş' ? Math.min(N, 500) : N));
  for (const r of shapes(Math.min(N, 1500))) row(`defterde biçim: ${r.name}`, r);
}
