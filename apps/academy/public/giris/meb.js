// ERA Academy — oyun sonrası MEB soruları. Bütün sorular bu sayfada görsel olarak açılır; dış bağlantı yoktur (sahibin kararı, 2026-12-25).
// Görseller herkese açık depoda DEĞİL: yerel/MEB-kaynak/sorular altından yayına kopyalanır, sunucu /meb/* yalnız oturumla verir.
// Oyun → soru eşlemesi: meb-eslesme.json (beceri temelli testler) ve meb-baglanti.json (bursluluk, ortak yazılı, kavrama testleri).
// Kaynak her soruda yazar. Açıklama uydurulmaz.
import { h, play } from './ogrenci-sayfa.js';
import { mebImage, mebLog, mebPool, mebSave } from './meb-veri.js';

export { mebLog };
const PAGE = 5; // bir defada gösterilen soru

/** Oyunun MEB bölümü. game = katalog oyunu (id, levels); ls = levelState (kilitli seviyeye bağlantı verilmez). */
export async function mebSection(game, ls) {
  const card = h('div', { class: 'card', style: { marginTop: '1.2cqw' } }, h('h3', {}, '🏛️ MEB soruları'));
  const note = (t, cls = 'muted') => card.append(h('p', { class: cls }, t));
  const { total, login, items } = await mebPool(game.id);
  if (!total) { note('Bu oyunun konusuyla eşleşen MEB sorusu henüz belirlenmedi.'); return card; }

  const level = (lid) => { const i = game.levels.findIndex((l) => l.levelId === lid); return i < 0 ? null : { i, title: game.levels[i].title }; };
  const all = []; // { id, topic } — konu bazında sonuç için
  const result = h('div', { 'aria-live': 'polite' });
  const update = () => {
    const log = mebLog(), by = new Map();
    for (const x of all) { const e = by.get(x.topic) || { n: 0, done: 0, ok: 0 }; e.n += 1; if (log[x.id]) { e.done += 1; if (log[x.id].ok) e.ok += 1; } by.set(x.topic, e); }
    result.replaceChildren(h('h4', {}, 'Konu konu sonucun'), h('ul', {}, [...by].map(([t, e]) => h('li', {}, `${t}: ${e.done} / ${e.n} çözüldü${e.done ? ` • ilk denemede doğru ${e.ok} / ${e.done}` : ''}`))));
  };

  /** Cevap düğmeleri: ilk cevap kaydedilir; yanlışta bir deneme daha, sonra doğru harf. */
  const answers = (id, answer, lid) => {
    const res = h('p', { 'aria-live': 'polite' }, ''), back = h('p', { hidden: true });
    const row = h('div', { class: 'row', style: { marginTop: '.9cqw' } }), lv = level(lid);
    let wrong = 0;
    const showBack = () => {
      if (!lv) return;
      back.hidden = false;
      const url = play(game.id, lid), name = `${lv.i + 1}. ${lv.title}`;
      back.replaceChildren('Bu konuyu oyunda tekrar et: ', ls && lv.i <= ls.unlocked
        ? h('a', { href: url, onclick: (e) => { e.preventDefault(); location.replace(url); } }, name)
        : h('span', {}, `${name} (bu seviye henüz kilitli)`));
    };
    ['A', 'B', 'C', 'D'].forEach((L) => row.append(h('button', { class: 'opt', type: 'button', 'aria-pressed': 'false', onclick: (e) => {
      row.querySelectorAll('.opt').forEach((b) => b.setAttribute('aria-pressed', String(b === e.currentTarget)));
      const ok = L === answer;
      mebSave(id, L, ok);
      res.className = ok ? 'ok' : 'bad';
      if (ok) res.textContent = '✓ Doğru.';
      else {
        wrong += 1;
        res.textContent = wrong < 2 ? '✗ Yanlış. Soruyu yeniden oku ve bir kez daha dene.' : `✗ Yanlış. Doğru cevap ${answer}.`;
        showBack();
      }
      if (ok || wrong >= 2) row.querySelectorAll('.opt').forEach((b) => { b.disabled = true; });
      update();
    } }, L)));
    const first = mebLog()[id];
    if (first) { res.textContent = `İlk denemen: ${first.a} (${first.ok ? 'doğru' : 'yanlış'}).`; if (!first.ok) showBack(); }
    return [row, res, back];
  };
  const item = (title, ...kids) => h('div', { style: { borderTop: '1px solid #e3e8f5', padding: '1cqw 0' } }, h('p', { class: 'muted' }, title), ...kids);

  if (!login) { // oturum yok ya da çevrimdışı
    note('Bu bölümdeki MEB sorularını görmek için sınıf hesabınla giriş yap.');
    card.append(h('button', { class: 'btn', type: 'button', onclick: () => { location.href = 'ogrenci.html'; } }, '🔑 Giriş yap'));
    return card;
  }

  const pool = items.map((x) => ({ ...x, topic: level(x.lid)?.title || x.topic }));
  for (const x of pool) all.push({ id: x.id, topic: x.topic });
  const log0 = mebLog(), queue = [...pool.filter((x) => !log0[x.id]), ...pool.filter((x) => log0[x.id])]; // önce çözülmemişler
  note(`${pool.length} soru • ${pool.filter((x) => log0[x.id]).length} tanesini çözdün. Sorular MEB'e aittir; kaynağı her sorunun altında yazar.`);
  const list = h('div', {}), more = h('button', { class: 'btn', type: 'button', onclick: () => show() }, '');
  let at = 0;
  const show = async () => {
    more.disabled = true;
    const part = queue.slice(at, at + PAGE); at += part.length;
    const srcs = await Promise.all(part.map((x) => mebImage(x.img).catch(() => null)));
    part.forEach((x, k) => list.append(item(x.name, ...(srcs[k]
      ? [h('img', { src: srcs[k], alt: `${x.name}, ${x.source}`, style: { display: 'block', width: '100%', maxWidth: '720px', borderRadius: '10px', background: '#fff' } }), ...answers(x.id, x.answer, x.lid)]
      : [h('p', { class: 'bad' }, 'Soru açılamadı. İnternetini kontrol edip sayfayı yenile.')]),
      h('p', { class: 'muted' }, `Kaynak: ${x.source}.${x.solved ? ' Cevabı resmî anahtardan değil; öğretmen denetimi bekliyor.' : ''}`))));
    more.disabled = false; if (at >= queue.length) more.remove(); more.textContent = `Sonraki sorular (${queue.length - at} kaldı) ▶`;
  };
  card.append(list, more);
  await show();

  update();
  card.append(result);
  return card;
}
