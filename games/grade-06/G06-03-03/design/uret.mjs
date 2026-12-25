// design/gorevler.json (+ design/meb.json) → game/gorevler.js. Kullanım: node games/grade-06/G06-03-03/design/uret.mjs
// Yeni görev grupları gorevler.json'a eklendikçe bu betiği yeniden çalıştırmak yeter. design/ornek.json yalnız henüz
// görevi gelmemiş salonlara (en çok 3) örnek koyar; son sürümde ornek.json yoktur.
// meb.json'dan yalnız numara, harf, sayfa, konu ve bağlantı alınır: MEB soru metni depoya girmez.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const read = (p, fallback) => (existsSync(here(p)) ? JSON.parse(readFileSync(here(p), 'utf8')) : fallback);
const bank = read('./gorevler.json', { items: {}, tasks: [] }), sample = read('./ornek.json', { items: {}, tasks: [] }), meb = read('./meb.json', { tests: [] });

const items = { ...bank.items }, tasks = bank.tasks.slice(), have = new Set(tasks.map((t) => t.hall)), samples = {};
for (const t of sample.tasks) {
  if (have.has(t.hall) || (samples[t.hall] = (samples[t.hall] || 0) + 1) > 3) continue;
  tasks.push({ ...t, sample: true });
  if (sample.items[t.item]) items[t.item] = sample.items[t.item];
}
const problems = [], ids = new Set();
for (const t of tasks) {
  if (ids.has(t.id)) problems.push(`yinelenen kimlik ${t.id}`);
  ids.add(t.id);
  if (t.item && !items[t.item]) problems.push(`${t.id}: madde yok (${t.item})`);
}
const tests = (meb.tests || []).map((x) => ({
  title: x.title, url: x.url,
  questions: x.questions.map((q) => {
    if (!/^[A-D]$/.test(q.answer) || Object.keys(q).some((k) => !['no', 'pdfPage', 'answer', 'topic', 'repairHall', 'teacherCheck'].includes(k))) problems.push(`meb.json: ${x.title} soru ${q.no}: beklenmeyen alan (soru metni yazılmaz)`);
    return { no: q.no, page: q.pdfPage, answer: q.answer, topic: q.topic, repairHall: q.repairHall };
  }),
}));
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }

const out = `// Üretildi: node design/uret.mjs — elle düzenleme. Kaynak: design/gorevler.json, design/meb.json.
window.KE_GOREV = ${JSON.stringify({ items, tasks })};
window.KE_MEB = ${JSON.stringify({ teacherCheck: !!meb.teacherCheck, tests })};
`;
writeFileSync(here('../game/gorevler.js'), out);
const count = {};
for (const t of tasks) count[t.hall] = (count[t.hall] || 0) + 1;
console.log(Object.keys(count).sort().map((h) => `${h}:${count[h]}${samples[h] ? ' (örnek)' : ''}`).join(' '), '| toplam', tasks.length, '| meb soru', tests.reduce((n, t) => n + t.questions.length, 0));
