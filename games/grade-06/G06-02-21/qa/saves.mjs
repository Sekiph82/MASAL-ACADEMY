// Eski kayıtlar bugünkü oyunda açılıp bitiyor mu? Kaydın biçimini değiştiren her eski sürümün kuralları git'ten okunur,
// yolun her adımında (yanlış şalter ve ipucu dahil) kayıt alınır, bugünkü kurallarla taşınır ve sonuna kadar oynanır.
// node games/grade-06/G06-02-21/qa/saves.mjs
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';

const load = (src) => { const win = {}; new Function('window', src)(win); return win.GAME_RULES; };
const now = load(readFileSync(join(import.meta.dirname, '../game/rules.js'), 'utf8'));
const keys = JSON.parse(readFileSync(join(import.meta.dirname, '../game/i18n/tr.json'), 'utf8'));
const COMMITS = ['48ba877', 'd9f97f8', 'ee455b4', 'da866d4', 'eff9ab8', '0744e75', '74a8a4d', '9cc3bbe', 'd4461f0', 'ace9f06'];
const copy = (x) => JSON.parse(JSON.stringify(x));

for (const commit of COMMITS) {
  const old = load(execFileSync('git', ['show', `${commit}:games/grade-06/G06-02-21/game/rules.js`], { encoding: 'utf8' }));
  let saves = 0, resumed = 0, restarted = 0;
  for (let seed = 1; seed <= 24; seed++) {
    const S = old.init(seed), states = [copy(S)];
    // Her adımda bir kayıt; arada bir ipucu ve yanlış şalter de denenir (sınavda yanlış, tekrar işlerini de üretir).
    for (let i = 0; i < 600 && !S.done; i++) {
      const legal = old.actions(S).map((a) => a.id), good = [...old.goodActions(S)][0];
      let id = good;
      if (i % 11 === 3 && legal.includes('hint')) id = 'hint';
      else if (S.step === 'build' && old.task(S).kind === 'exam' && seed % 2 && !S.records.some((r) => r.id === 'E3')) id = legal.find((x) => x.startsWith('pick-') && x !== good && S.cfg.pick[x.split('-')[1]] === null) ?? good;
      old.apply(S, { id });
      states.push(copy(S));
    }
    for (const snap of states) {
      saves++;
      const m = now.migrate(copy(snap));
      assert.ok(m && m.v === 5, `${commit} ${seed}: kayıt açılmadı`);
      const fromStart = m.records.length === 0 && m.ti === 0;
      fromStart ? restarted++ : resumed++;
      // Görev tanımları bugünkü biçimde: reostanın ikinci örneği dahil hiçbir sayı eksik değil.
      for (const q of m.tasks) if (q.kind === 'rheo') assert.ok(Number.isInteger(q.ref) && Number.isInteger(q.ref2), `${commit} ${seed}: ${q.id} örneksiz`);
      // Bölüm atlanmaz.
      if (m.ti > 0 || m.done) assert.ok(m.done || m.tasks[0].id === 'K1', `${commit} ${seed}: bölümsüz kayıt`);
      if (!m.done) assert.ok(Object.keys(keys).some((k) => k.startsWith((now.task(m).lid ? now.task(m).kind : now.task(m).id) + '.') || now.task(m).kind === 'exam'), `${commit} ${seed}: metinsiz iş`);
      // Canlı sürümde biten oyun yeni bölümlerden açılır; yarım oyunda yeni bölümler sona eklenir.
      assert.ok(m.tasks.filter((q) => q.lid).length >= 16 && m.tasks.every((q) => q.kind !== 'seg' || q.set === 2), `${commit} ${seed}: yeni bölümler yok`);
      for (const id of now.solve(m)) now.apply(m, { id });
      assert.equal(m.done, true, `${commit} ${seed}: bitmiyor`);
      assert.ok(m.records.filter((r) => r.id[0] === 'K').length >= 5 || snap.done, `${commit} ${seed}: beş hatırlatma işi oynanmadı`);
    }
  }
  console.log(`${commit}: ${saves} kayıt açıldı ve bitti (${resumed} kaldığı işten, ${restarted} baştan)`);
}
