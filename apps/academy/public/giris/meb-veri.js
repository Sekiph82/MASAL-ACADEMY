// MEB sorularının ortak verisi: değerlendirme sayfası (meb.js) ve oyun içi durak (meb-oyun.js) aynı listeyi ve aynı sonucu kullanır.
// Görseller depoda değil; sunucu /meb/* yalnız sınıf oturumuyla verir. Oturum yoksa login: false döner.
const SID = (() => { try { const v = localStorage.getItem('era.session'); return /^[0-9a-f]{16}$/.test(v || '') ? v : null; } catch { return null; } })();
const KEY = `era.meb.${SID || 'x'}`;
export const DERS = { TUR: 'Türkçe', MAT: 'Matematik', FEN: 'Fen Bilimleri', SOS: 'Sosyal Bilgiler', ING: 'İngilizce', DKAB: 'Din Kültürü ve Ahlak Bilgisi' };
export const mebLog = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; } };
/** Yalnız ilk cevap kaydedilir; sonraki denemeler sonucu değiştirmez. */
export function mebSave(id, letter, ok) { const l = mebLog(); if (l[id]) return; l[id] = { ok, a: letter, at: Date.now() }; try { localStorage.setItem(KEY, JSON.stringify(l)); } catch { /* dolu */ } }

const token = () => { try { for (const r of ['student', 'teacher', 'parent']) { const t = sessionStorage.getItem(`era.cloud.tok.${r}`) || (r === 'student' ? localStorage.getItem('era.cloud.tok.student') : null); if (t) return t; } } catch { /* kapalı */ } return null; };
const get = async (path) => { const t = token(); if (!t) return null; try { const r = await fetch(`/meb/${path}`, { headers: { authorization: `Bearer ${t}` } }); return r.ok ? r : null; } catch { return null; } };
const json = (file) => fetch(new URL(file, import.meta.url)).then((r) => r.json()).catch(() => ({}));
/** Soru görselini oturumla indirip blob adresi verir; açılamazsa null. */
export const mebImage = async (img) => { const r = await get(img); return r ? URL.createObjectURL(await r.blob()) : null; };

/** Oyunun bütün MEB soruları. { total, login, items: [{ id, img, answer, lid, topic, name, source, solved }] } */
export async function mebPool(gameId) {
  const [map, links, res] = await Promise.all([json('meb-eslesme.json'), json('meb-baglanti.json'), get('index.json')]);
  const units = map[gameId] || [], linked = links[gameId] || [];
  const total = units.reduce((n, u) => n + u.ids.length, 0) + linked.reduce((n, s) => n + s.questions.length, 0);
  const idx = res && await res.json().catch(() => null);
  if (!idx) return { total, login: false, items: [] };
  const items = [];
  for (const u of units) for (const id of u.ids) {
    const q = idx.questions.find((x) => x.id === id); if (!q) continue;
    const title = idx.units.find((x) => x.ders === u.ders && x.unite === u.unite)?.title || u.title;
    items.push({ id, img: q.img, answer: q.answer, lid: u.repair?.[id], topic: title, name: `${DERS[u.ders] || u.ders} • Soru ${q.no}`, source: `MEB 6. Sınıf Beceri Temelli Testler 2022-2023, ${title}`, solved: false });
  }
  for (const s of linked) for (const q of s.questions) items.push({ id: `${s.source}:${s.section || ''}:${q.no}`, img: `EK/${s.source}/${s.section}-${String(q.no).padStart(2, '0')}.webp`, answer: q.answer, lid: q.repair,
    topic: q.topic, name: `${DERS[s.section] || s.section} • Soru ${q.no}`, source: `MEB ${s.title}`, solved: q.keySource === 'solved' });
  return { total, login: true, items };
}

// Biten bölümler: oyunun bölüm sırası numara sırası olmayabilir, o yüzden gerçekten bitirilenler tutulur.
const BITEN = `era.meb.biten.${SID || 'x'}`;
export function mebBiten(levelId) { let l = []; try { l = JSON.parse(localStorage.getItem(BITEN) || '[]'); if (levelId && !l.includes(levelId)) { l.push(levelId); localStorage.setItem(BITEN, JSON.stringify(l)); } } catch { /* kapalı */ } return l; }

/** Oyun içi durak için sorular: önce biten bölümün konusu, sonra bitirilmiş öteki bölümlerden çözülmemişler. Henüz görülmemiş konu sorulmaz. */
export function pickFor(items, log, levelId, max, biten = []) {
  const open = items.filter((x) => x.lid && !log[x.id] && (x.lid === levelId || biten.includes(x.lid)));
  return [...open.filter((x) => x.lid === levelId), ...open.filter((x) => x.lid !== levelId).reverse()].slice(0, max);
}
