// L05 sabit tarifler ve yazı tura: her tarif/oyuncu modeli 3000 tohumda oynanır.
// Kullanım (depo kökünden): node games/grade-06/G06-01-22/qa/l05-recipes.cjs
const fs = require('node:fs'), path = require('node:path');
const win = {}, dir = path.join(__dirname, '..', 'game');
for (const f of ['hall5.js', 'season.js', 'rules.js']) new Function('window', fs.readFileSync(path.join(dir, f), 'utf8'))(win);
const R = win.GAME_RULES, H = R.season.hall, IDS = R.IDS, N = 3000;
let x = 5; const rnd = (n) => (x = (x * 48271) % 2147483647) % n;
const tools = { int: (a, b) => a + rnd(b - a + 1) };
const act = (S, id) => { const a = R.actions(S).find((y) => y.id === id); if (a) R.apply(S, a); return !!a; };
const start = (seed) => { const S = R.init(seed, tools); S.unlocked = 4; R.jumpTo(S, 4); return S; };
const pick = (list) => list[rnd(list.length)];
/** İlk denemede doğru biten görev oranı (tür tür) ve ustalık oranı (6/6). */
function measure(play) {
  const byKind = {}; let mastery = 0, tasks = 0, ok = 0;
  for (let seed = 1; seed <= N; seed++) {
    const S = start(seed); let clean = 0;
    for (let t = 0; t < 6 && S.li === 4; t++) {
      const kind = S.task.kind; play(S);
      const good = S.waitGo && !S.task.failed; byKind[kind] ??= [0, 0]; byKind[kind][0] += good ? 1 : 0; byKind[kind][1]++; tasks++; ok += good ? 1 : 0; clean += good ? 1 : 0;
      // bir sonraki görevi de ölçmek için yanlış görevi doğru oynayıp geç
      for (let n = 0; n < 60 && (!S.waitGo || S.task.failed); n++) { if (S.waitGo) act(S, 'go'); else act(S, [...R.goodActions(S)][0]); }
      act(S, 'go');
    }
    if (clean === 6) mastery++;
  }
  return { mastery: mastery / N, task: ok / tasks, byKind: Object.fromEntries(Object.entries(byKind).map(([k, [a, b]]) => [k.slice(4), +(a / b).toFixed(2)])) };
}
const put = (S, who, zone) => { for (const p of who) { act(S, `sel-${p}`); act(S, `spot-${zone}`); } };
const rows = (S) => S.h.ran.rows;
const best = (S, m) => rows(S).map((r) => r.p).reduce((a, b) => { const v = (p) => H.value(rows(S).find((r) => r.p === p).shots, m); return (m === 'time' ? v(b) < v(a) : v(b) > v(a)) ? b : a; });
const readers = {
  'defterin en iyisi': (S) => (S.task.kind === 'hallOne' ? act(S, `num-${H.value(rows(S)[0].shots, S.h.ran.measure)}`) : act(S, `line-${best(S, S.h.ran.measure)}`)),
  'rastgele': (S) => (S.task.kind === 'hallOne' ? act(S, `num-${rnd(11)}`) : act(S, `line-${pick(rows(S)).p}`)),
};
const results = [];
// 1) derdi hiç okumayan sabit tarifler
const groups = { herkes: () => IDS, ...Object.fromEntries(IDS.map((p) => [p, () => [p]])), ...Object.fromEntries(IDS.map((p) => [`${p} hariç`, () => IDS.filter((q) => q !== p)])) };
for (const [g, who] of Object.entries(groups)) for (const z of H.ZONES) for (const m of H.MEASURES) for (const [rn, read] of Object.entries(readers)) {
  results.push({ name: `${g} / ${z} / ${m} / ${rn}`, ...measure((S) => { put(S, who(S), z); act(S, `m-${m}`); act(S, 'run'); if (S.h.phase === 'read') read(S); }) });
}
for (const p of IDS) results.push({ name: `koça göster: ${p}`, ...measure((S) => { act(S, `sel-${p}`); act(S, 'coach'); }) });
const top = (key) => results.slice().sort((a, b) => b[key] - a[key])[0];
console.log('tarif sayısı', results.length);
console.log('en iyi tarif (ustalık):', top('mastery').mastery, '| en iyi tarif (görev başı):', top('task').name, top('task').task.toFixed(3), top('task').byKind);
// 2) yazı tura: kurulumu doğru yapıp seçimi rastgele yapan; 3) hem kurulumu hem seçimi rastgele yapan
const setup = (S) => { for (let n = 0; n < 40 && S.h.phase === 'set' && !S.waitGo; n++) act(S, [...R.goodActions(S)][0]); };
console.log('doğru kurulum + rastgele seçim/bakış:', measure((S) => {
  if (S.task.steps[0].kind === 'glance') { act(S, `sel-${pick(IDS)}`); act(S, 'coach'); return; }
  setup(S); readers.rastgele(S);
}));
console.log('her şey rastgele dokunuş:', measure((S) => { for (let n = 0; n < 400 && !S.waitGo; n++) { const a = R.actions(S).filter((y) => !['listen', 'hint'].includes(y.id)); R.apply(S, pick(a)); } }));
