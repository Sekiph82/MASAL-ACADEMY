// ERA Academy — öğrenci alt ekranlarının iskeleti: sahibin Matematik görselinin üst çubuğu + karakterleri, ortada mavi cam panel.
// Veri: giriş yapan öğrencinin bu cihazdaki kaydı (cocuk.js → summarize). Hiçbir şey gönderilmez.
import { SID, fillTopBar, toaster } from './ogrenci-veri.js';
import { summarize, badges } from './cocuk.js';
import './durum.js';
export { SID, badges };

/** Küçük öğe kurucu: h('div', { class: 'card', onclick }, 'metin', çocukÖğe) */
export function h(tag, attrs = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'style' && typeof v === 'object') for (const [p, x] of Object.entries(v)) { if (x == null) continue; if (p.startsWith('--')) e.style.setProperty(p, String(x)); else e.style[p] = x; }
    else e.setAttribute(k, v === true ? '' : String(v));
  }
  for (const c of kids.flat()) if (c != null && c !== false) e.append(c instanceof Node ? c : String(c));
  return e;
}
export const pct = (x) => `%${Math.round((x || 0) * 100)}`;
export const prog = (x, label) => h('div', { class: 'prog', role: 'progressbar', 'aria-label': label || 'İlerleme', 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': Math.round((x || 0) * 100) },
  h('i', { style: { width: `${Math.round((x || 0) * 100)}%` } }));
export const empty = (e, title, text, ...extra) => h('div', { class: 'card empty' }, h('div', { class: 'e', 'aria-hidden': 'true' }, e), h('h2', {}, title), h('p', { class: 'muted' }, text), ...extra);

/** Sahibin görsellerinden kırpılmış resim: crop(['derslerim.webp', 1672, 941], [x0,y0,x1,y1]) → stil */
export function crop([img, W, H], [x0, y0, x1, y1]) {
  const w = x1 - x0, hh = y1 - y0;
  return { backgroundImage: `url(${img})`, backgroundSize: `${(W / w) * 100}% ${(H / hh) * 100}%`,
    backgroundPosition: `${(x0 / (W - w)) * 100}% ${(y0 / (H - hh)) * 100}%`, backgroundRepeat: 'no-repeat' };
}
const DERS = ['derslerim.webp', 1672, 941], MATI = ['matematik.webp', 1671, 941], ANA = ['ogrenci-ana.webp', 1671, 941];
/** Ders simgeleri (Derslerim görselindeki kutulardan) */
export const SUBJECT_ART = {
  MAT: [DERS, [415, 310, 605, 460]], FEN: [DERS, [665, 310, 850, 450]], TUR: [DERS, [895, 320, 1105, 450]], ING: [DERS, [1145, 330, 1360, 455]],
  SOS: [DERS, [1425, 300, 1600, 450]], DKAB: [DERS, [420, 575, 600, 710]], BTY: [DERS, [665, 585, 850, 710]], GOR: [DERS, [905, 580, 1090, 720]],
  MUZ: [DERS, [1150, 580, 1345, 710]], BED: [DERS, [1420, 580, 1595, 715]],
};
export const SUBJECT_COLOR = { MAT: '#1f5fe0', FEN: '#7a2fd0', TUR: '#ef7a12', ING: '#1f6fe0', SOS: '#1fa53a', DKAB: '#c98a00', BTY: '#0f8fb5', GOR: '#d0309a', MUZ: '#6a2fd0', BED: '#1fa53a' };
/** Oyun görselleri (Matematik ve Genel Bakış görsellerindeki kartlardan) */
export const GAME_ART = {
  'G06-01-01': [MATI, [352, 366, 590, 482]], 'G06-01-02': [MATI, [607, 366, 847, 482]], 'G06-01-03': [MATI, [863, 366, 1107, 482]], 'G06-01-04': [MATI, [1123, 366, 1367, 482]],
  'G06-01-05': [MATI, [352, 566, 590, 686]], 'G06-01-06': [MATI, [607, 566, 847, 686]], 'G06-01-07': [MATI, [863, 566, 1107, 686]], 'G06-01-08': [MATI, [1123, 566, 1367, 686]],
  'G06-02-04': [ANA, [1082, 218, 1334, 352]],
};
/** Sahibin verdiği oyun kartı resimleri (public/oyun-resim/<oyun>.webp) */
export const GAME_IMG = new Set(["G06-01-01", "G06-01-02", "G06-01-03", "G06-01-04", "G06-01-05", "G06-01-06", "G06-01-07", "G06-01-08", "G06-01-09", "G06-01-10", "G06-01-11", "G06-01-12", "G06-01-13", "G06-01-14", "G06-01-15", "G06-01-16", "G06-01-17", "G06-01-18", "G06-01-19", "G06-01-20", "G06-01-21", "G06-01-22", "G06-01-23", "G06-01-24", "G06-02-01", "G06-02-02", "G06-02-03", "G06-02-04", "G06-02-05", "G06-02-06", "G06-02-07", "G06-02-08", "G06-02-09", "G06-02-10", "G06-02-11", "G06-02-12", "G06-02-13", "G06-02-14", "G06-02-15", "G06-02-16", "G06-02-17", "G06-02-18", "G06-02-19", "G06-02-20", "G06-02-21", "G06-02-22", "G06-02-23", "G06-02-24", "G06-03-01", "G06-03-02", "G06-03-03", "G06-03-04", "G06-03-05", "G06-03-06", "G06-03-07", "G06-03-08", "G06-03-09", "G06-03-10", "G06-03-11", "G06-03-12", "G06-03-13", "G06-03-14", "G06-03-15", "G06-03-16", "G06-03-17", "G06-03-18", "G06-03-19", "G06-03-20", "G06-04-01", "G06-04-02", "G06-04-03", "G06-04-04", "G06-04-05", "G06-04-06", "G06-04-07", "G06-04-08", "G06-04-09", "G06-04-10", "G06-04-11", "G06-04-12", "G06-04-13", "G06-04-14", "G06-04-15", "G06-04-16", "G06-04-17", "G06-04-18", "G06-04-19", "G06-04-20", "G06-05-01", "G06-05-02", "G06-05-03", "G06-05-04", "G06-05-05", "G06-05-06", "G06-05-07", "G06-05-08", "G06-05-09", "G06-05-10", "G06-05-11", "G06-05-12", "G06-05-13", "G06-05-14", "G06-05-15", "G06-05-16", "G06-06-01", "G06-06-02", "G06-06-03", "G06-06-04", "G06-06-05", "G06-06-06", "G06-06-07", "G06-06-08", "G06-06-09", "G06-06-10", "G06-07-01", "G06-07-02", "G06-07-03", "G06-07-04", "G06-07-05", "G06-07-06", "G06-07-07", "G06-07-08", "G06-07-09", "G06-07-10", "G06-07-11", "G06-07-12", "G06-08-01", "G06-08-02", "G06-08-03", "G06-08-04", "G06-08-05", "G06-08-06", "G06-08-07", "G06-08-08", "G06-09-01", "G06-09-02", "G06-09-03", "G06-09-04", "G06-09-05", "G06-09-06", "G06-09-07", "G06-09-08", "G06-10-01", "G06-10-02", "G06-10-03", "G06-10-04", "G06-10-05", "G06-10-06", "G06-10-07", "G06-10-08"]);
export const artStyle = (gid, sid) => (GAME_IMG.has(gid) ? { background: `#dfe7ff url("../oyun-resim/${gid}.webp") center / cover no-repeat` }
  : GAME_ART[gid] ? crop(...GAME_ART[gid]) : { background: `linear-gradient(135deg, ${SUBJECT_COLOR[sid] || '#2a55e0'}, #13235f)` });
export const subjectIcon = (sid, size = '4.6cqw') => h('span', { class: 'ico', 'aria-hidden': 'true',
  style: SUBJECT_ART[sid] ? { ...crop(...SUBJECT_ART[sid]), width: size, height: size, boxShadow: 'none' } : { width: size, height: size } }, SUBJECT_ART[sid] ? '' : '📘');

/** Sayfa iskeleti. o = { title, sub, icon (emoji ya da öğe), back (adres) } → { stage, pane, head, body, say, c } */
export async function page(o) {
  const stage = document.getElementById('stage'), say = toaster(document.getElementById('toast'));
  try { if (SID && localStorage.getItem(`era.fs.${SID}`) === 'l') document.documentElement.classList.add('fs-l'); } catch { /* yok say */ }
  stage.append(h('p', { class: 't name', id: 'name' }, '\u00a0'), h('p', { class: 't num n-star', id: 'star', 'aria-label': 'Yıldız' }, '0'),
    h('p', { class: 't num n-gem', id: 'gem', 'aria-label': 'Puan (yıldız × 10)' }, '0'), h('p', { class: 't num n-heart', id: 'heart', 'aria-label': 'İpucusuz doğru çözüm' }, '0'));
  const hit = (style, label, fn) => stage.append(h('button', { class: 'hit', type: 'button', style, onclick: fn }, label));
  hit({ left: '1.5%', top: '1.3%', width: '4.8%', height: '8.5%', borderRadius: '50%' }, 'Geri', () => (history.length > 1 && document.referrer.includes('/giris/') ? history.back() : (location.href = o.back || 'ana.html')));
  hit({ left: '24.4%', top: '.5%', width: '25.4%', height: '9.6%', borderRadius: '3cqw' }, 'Profilim ve ilerlemem', () => (location.href = 'ogrenci-ilerleme.html'));
  hit({ left: '56%', top: '1.3%', width: '37%', height: '8%', borderRadius: '3cqw' }, 'Ödüllerim', () => (location.href = 'ogrenci-oduller.html'));
  hit({ left: '94.2%', top: '1.3%', width: '4.5%', height: '8%', borderRadius: '50%' }, 'Ayarlar', () => (location.href = 'ogrenci-ayar.html'));
  const head = h('div', { class: 'row' }), body = h('div', { class: 'body' });
  const ico = typeof o.icon === 'string' ? h('span', { class: 'ico', 'aria-hidden': 'true' }, o.icon) : o.icon;
  const pane = h('section', { class: 'pane', 'aria-labelledby': 'pt' },
    h('header', {}, ico, h('div', {}, h('h1', { id: 'pt' }, o.title), o.sub ? h('p', {}, o.sub) : null), h('span', { class: 'sp' }), head), body);
  stage.append(pane);
  document.title = `ERA Academy — ${o.title}`;
  // Dar ekran: üst çubuk parçaları panel olarak dizilir, içerik paneli altında tam genişlikte akar
  const M = await import('./mobil.js');
  if (M.isMobile() && M.mobile(stage, 1671, 941, { regions: [[0, 5, 370, 88], [390, 5, 840, 88], [905, 5, 1345, 88], [1345, 5, 1660, 88]] })) document.querySelector('.mlist').append(pane);
  const c = await summarize(SID);
  fillTopBar(c.st);
  return { stage, pane, head, body, say, c };
}

/** Oyunları resmî 2026-2027 konu sırasına dizer (oyun-sira.json → sira: oyun → sıra; ilk konu önce). Ders sırası katalogdaki gibi kalır. */
export function sortByCurriculum(cat, rank = {}) {
  const r = (x) => rank[x.id] ?? Infinity;
  for (const s of cat.subjects || []) for (const k of ['games', 'candidates']) if (Array.isArray(s[k])) s[k] = s[k].map((x, i) => [x, i]).sort((a, b) => r(a[0]) - r(b[0]) || a[1] - b[1]).map(([x]) => x);
  return cat;
}
/** Katalog (açık oyunlar + aday konular), müfredat konu sırasıyla. cat.sira = { sira, tema (oyun → resmî tema sırası | null), temalar (ders → [{ad, kisa}]) }. */
export const catalog = () => Promise.all([
  fetch('../catalog.json').then((r) => r.json()).catch(() => ({ subjects: [] })),
  fetch('oyun-sira.json').then((r) => r.json()).catch(() => ({})),
]).then(([c, j]) => {
  // sahip onaylı hedef konu (docs/GAME_CURRICULUM_MAP_2026.md) kart konusunu belirler
  const K = j.konu || {};
  for (const s of c.subjects || []) for (const k of ['games', 'candidates']) for (const x of s[k] || []) if (K[x.id]) x.topic = K[x.id];
  return Object.assign(sortByCurriculum(c, j.sira), { sira: j });
});
/** Oyun kaydından seviye durumu: { li, unlocked, completed{}, done } */
export const levelState = (snap) => ({ li: snap?.li || 0, unlocked: snap?.unlocked ?? (snap?.li || 0), completed: snap?.completed || {}, done: !!snap?.done });
export const play = (gid, levelId) => `../?oyun=${encodeURIComponent(gid)}${levelId ? `&seviye=${encodeURIComponent(levelId)}` : ''}`;
export const weekStart = (d = new Date()) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return +x - ((x.getDay() + 6) % 7) * 864e5; };
export const when = (t) => (!t ? '—' : new Date(t).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' }));
/** Hata kodu → yönlendirilen seviye (oyunun errorToLevel eşlemesi), seviye başlığıyla. */
export function errorLevels(game, attempts) {
  const m = new Map();
  for (const a of attempts) if (!a.correct) for (const code of a.errorCodes || []) {
    const lid = game.errorToLevel?.[code]; if (!lid) continue;
    const e = m.get(lid) || { levelId: lid, n: 0, codes: new Set(), last: 0 }; e.n += 1; e.codes.add(code); e.last = Math.max(e.last, Date.parse(a.at) || 0); m.set(lid, e);
  }
  return [...m.values()].map((e) => ({ ...e, index: game.levels.findIndex((l) => l.levelId === e.levelId), title: game.levels.find((l) => l.levelId === e.levelId)?.title || e.levelId }))
    .sort((a, b) => b.n - a.n || b.last - a.last);
}
