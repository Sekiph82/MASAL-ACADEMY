// ERA Academy — oyun sonrası MEB soruları (ÖDSGM 6. Sınıf Beceri Temelli Sorular, 2022-2023).
// Sahibin kararı: yalnız sınıf içi, ücretsiz, kaynak gösterilerek. Sorular repoda değil; sunucu /meb/* yalnız oturumla verir.
// Oyun → MEB ünitesi eşlemesi meb-eslesme.json (yalnız kimlikler). Cevap anahtarında açıklama yok: açıklama uydurulmaz.
import { h } from './ogrenci-sayfa.js';
import { SID } from './ogrenci-veri.js';
import { mebIndex, mebImage } from './bulut.js';

const KEY = `era.meb.${SID || 'x'}`;
export const mebLog = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; } };
const save = (l) => { try { localStorage.setItem(KEY, JSON.stringify(l)); } catch { /* dolu */ } };
const DERS = { TUR: 'Türkçe', MAT: 'Matematik', FEN: 'Fen Bilimleri', SOS: 'Sosyal Bilgiler', ING: 'İngilizce', DKAB: 'Din Kültürü ve Ahlak Bilgisi' };

/** Oyunun MEB bölümü: eşlenen ünitelerden, çözülmemiş sorulardan 5'lik set. */
export async function mebSection(gameId) {
  const card = h('div', { class: 'card', style: { marginTop: '1.2cqw' } }, h('h3', {}, '🏛️ MEB soruları'));
  const note = (t, cls = 'muted') => card.append(h('p', { class: cls }, t));
  const [idx, map] = await Promise.all([mebIndex(), fetch('meb-eslesme.json').then((r) => r.json()).catch(() => ({}))]);
  const units = map[gameId] || [];
  if (!idx) { note('MEB soruları sınıf girişiyle açılır (internet bağlantısı ve sınıf hesabı gerekir).'); return card; }
  if (!units.length) { note('Bu oyunun konusuyla eşleşen MEB ünitesi henüz belirlenmedi.'); return card; }
  // ünite birden çok konu içerebilir: eşlemede ids varsa yalnız oyunun konusuna uyan sorular alınır
  const pool = idx.questions.filter((q) => units.some((u) => u.ders === q.ders && u.unite === q.unite && (!u.ids || u.ids.includes(q.id))));
  const log = mebLog();
  const titles = units.map((u) => idx.units.find((x) => x.ders === u.ders && x.unite === u.unite)?.title || `${u.unite}. ünite`);
  card.append(h('p', {}, `${DERS[units[0].ders] || ''} — ${titles.join(' • ')}`),
    h('p', { class: 'muted' }, `Kaynak: ${idx.source}. Bu sorular MEB'e aittir; ERA Academy'de yalnız sınıf içi çalışma için gösterilir.`));
  const done = pool.filter((q) => log[q.id]), right = done.filter((q) => log[q.id].ok);
  card.append(h('p', {}, `Çözülen: ${done.length} / ${pool.length}${done.length ? ` • ilk denemede doğru: ${right.length}` : ''}`));
  const fresh = pool.filter((q) => !log[q.id]), set = (fresh.length ? fresh : pool).slice(0, 5);
  const box = h('div', {}); card.append(box);
  for (const q of set) box.append(await one(q, log));
  if (!fresh.length) note('Bu ünitenin bütün sorularını çözdün; yukarıdakiler tekrar içindir (ilk sonucun değişmez).');
  return card;
}

async function one(q, log) {
  const src = await mebImage(q.img).catch(() => null);
  const res = h('p', { 'aria-live': 'polite' }, '');
  const wrap = h('div', { style: { borderTop: '1px solid #e3e8f5', padding: '1cqw 0' } },
    h('p', { class: 'muted' }, `MEB ${q.unite}. ünite • Soru ${q.no}`),
    src ? h('img', { src, alt: `MEB sorusu ${q.unite}-${q.no}: ${(q.text || '').slice(0, 140)}`, style: { width: '100%', maxWidth: '900px', borderRadius: '10px', background: '#fff' } })
      : h('p', { class: 'bad' }, 'Soru görseli açılamadı.'));
  const row = h('div', { class: 'row' });
  const first = log[q.id];
  ['A', 'B', 'C', 'D'].forEach((L) => row.append(h('button', { class: 'opt', type: 'button', 'aria-pressed': 'false', onclick: (e) => {
    row.querySelectorAll('.opt').forEach((b) => b.setAttribute('aria-pressed', String(b === e.currentTarget)));
    const ok = L === q.answer;
    if (!mebLog()[q.id]) { const l = mebLog(); l[q.id] = { ok, a: L, at: Date.now() }; save(l); }
    res.className = ok ? 'ok' : 'bad';
    res.textContent = ok ? '✓ Doğru.' : `✗ Yanlış. Doğru cevap ${q.answer}. Soruyu yeniden oku; hangi bilgiyi kullanman gerektiğini bul ve ilgili oyun seviyesini tekrar et.`;
  } }, L)));
  if (first) res.textContent = `İlk denemen: ${first.a} (${first.ok ? 'doğru' : 'yanlış'}).`;
  wrap.append(row, res);
  return wrap;
}
