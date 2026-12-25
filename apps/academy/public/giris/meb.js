// ERA Academy — oyun sonrası MEB soruları.
// Sınıf soruları (ÖDSGM 6. Sınıf Beceri Temelli, 2022-2023): sahibin kararı yalnız sınıf içi; görseller repoda değil, sunucu /meb/* yalnız oturumla verir.
// Giriş yoksa ve meb-baglanti.json'daki sorular için yalnız MEB'in kendi PDF'ine bağlantı verilir: soru metni ya da görseli gösterilmez.
// Oyun → soru eşlemesi meb-eslesme.json ve meb-baglanti.json (yalnız kimlik, sayfa, cevap harfi). Açıklama uydurulmaz.
import { h, play } from './ogrenci-sayfa.js';
import { SID } from './ogrenci-veri.js';
import { mebIndex, mebImage } from './bulut.js';

const KEY = `era.meb.${SID || 'x'}`;
export const mebLog = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; } };
const save = (l) => { try { localStorage.setItem(KEY, JSON.stringify(l)); } catch { /* dolu */ } };
const DERS = { TUR: 'Türkçe', MAT: 'Matematik', FEN: 'Fen Bilimleri', SOS: 'Sosyal Bilgiler', ING: 'İngilizce', DKAB: 'Din Kültürü ve Ahlak Bilgisi' };
const json = (url) => fetch(url).then((r) => r.json()).catch(() => ({}));
const out = (url, text) => h('a', { class: 'btn', href: url, target: '_blank', rel: 'noopener noreferrer' }, text);

/** Oyunun MEB bölümü. game = katalog oyunu (id, levels); ls = levelState (kilitli seviyeye bağlantı verilmez). */
export async function mebSection(game, ls) {
  const card = h('div', { class: 'card', style: { marginTop: '1.2cqw' } }, h('h3', {}, '🏛️ MEB soruları'));
  const note = (t, cls = 'muted') => card.append(h('p', { class: cls }, t));
  const [idx, map, links] = await Promise.all([mebIndex(), json('meb-eslesme.json'), json('meb-baglanti.json')]);
  const units = map[game.id] || [], linked = links[game.id] || [];
  if (!units.length && !linked.length) { note('Bu oyunun konusuyla eşleşen MEB sorusu henüz belirlenmedi.'); return card; }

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
      const ok = L === answer, log = mebLog();
      if (!log[id]) { log[id] = { ok, a: L, at: Date.now() }; save(log); }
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

  if (units.length) {
    const unitTitle = (u) => idx?.units.find((x) => x.ders === u.ders && x.unite === u.unite)?.title || u.title || `${u.unite}. ünite`;
    const entry = units.flatMap((u) => u.ids.map((id) => ({ id, u, lid: u.repair?.[id], ...u.at?.[id] })));
    for (const x of entry) all.push({ id: x.id, topic: level(x.lid)?.title || unitTitle(x.u) });
    card.append(h('h4', {}, 'Sınıf soruları'), h('p', {}, [...new Set(units.map((u) => `${DERS[u.ders] || u.ders} — ${unitTitle(u)}`))].join(' • ')));
    if (idx) {
      note(`Kaynak: ${idx.source}. Bu sorular MEB'e aittir; ERA Academy'de yalnız sınıf içi çalışma için gösterilir.`);
      const pool = idx.questions.filter((q) => entry.some((x) => x.id === q.id));
      const log = mebLog(), fresh = pool.filter((q) => !log[q.id]);
      for (const q of (fresh.length ? fresh : pool).slice(0, 5)) {
        const src = await mebImage(q.img).catch(() => null);
        card.append(item(`MEB ${q.unite}. ünite • Soru ${q.no}`,
          src ? h('img', { src, alt: `MEB sorusu ${q.unite}-${q.no}`, style: { width: '100%', maxWidth: '900px', borderRadius: '10px', background: '#fff' } })
            : h('p', { class: 'bad' }, 'Soru görseli açılamadı.'),
          ...answers(q.id, q.answer, entry.find((x) => x.id === q.id).lid)));
      }
      if (!fresh.length) note('Bu soruların hepsini çözdün; yukarıdakiler tekrar içindir (ilk sonucun değişmez).');
    } else {
      note('Kaynak: MEB Ölçme, Değerlendirme ve Sınav Hizmetleri Genel Müdürlüğü, 6. Sınıf Beceri Temelli Sorular (2022-2023). Soruyu MEB\'in sayfasında aç, sonra cevabını burada işaretle.');
      for (const x of entry.filter((e) => e.page)) card.append(item(`${unitTitle(x.u)} • Soru ${x.no}`, out(`${x.u.pdf}#page=${x.page}`, `📄 MEB sayfasında aç (soru ${x.no})`), ...answers(x.id, x.answer, x.lid)));
    }
  }

  if (linked.length) {
    card.append(h('h4', {}, 'MEB sayfasındaki sorular'));
    note('Bu sorular MEB\'e aittir; burada gösterilmez, MEB\'in kendi sayfasında açılır. Soruyu aç, çöz ve cevabını burada işaretle.');
    for (const s of linked) {
      const name = [s.title, DERS[s.section] || s.section].filter(Boolean).join(' • ');
      card.append(h('p', {}, h('strong', {}, name), ` — çözülecek sorular: ${s.questions.map((q) => q.no).join(', ')}`),
        h('p', { class: 'muted' }, `Kaynak: MEB, ${s.title}.${s.questions.some((q) => q.keySource === 'solved') ? ' Cevap harfleri resmî anahtardan değil, sorular çözülerek yazıldı; öğretmen denetimi bekliyor.' : ' Cevap harfleri resmî anahtardandır.'}`));
      for (const q of s.questions) {
        const id = `${s.source}:${s.section || ''}:${q.no}`;
        all.push({ id, topic: level(q.repair)?.title || q.topic || name });
        card.append(item(`${name} • Soru ${q.no}`, out(`${s.url}#page=${q.page}`, `📄 MEB sayfasında aç (soru ${q.no})`), ...answers(id, q.answer, q.repair)));
      }
    }
  }

  update();
  card.append(result);
  return card;
}
