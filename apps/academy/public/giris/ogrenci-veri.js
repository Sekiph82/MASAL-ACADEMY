// ERA Academy — öğrenci ekranlarının ortak verisi (Genel Bakış, Derslerim, ders ekranları).
// Veri yalnız bu cihazdaki kayıttan okunur; hiçbir şey gönderilmez. Kural uygulamanın src/session.ts ile aynı:
// oturum 'era.session' (TC'den türetilmiş geri çevrilemez kimlik), her öğrencinin kendi IndexedDB'si.
// Ad: öğretmenin sınıf listesindeki ad ('era.name.<id>'); yoksa takma ad. Gerçek ad depoya/loga girmez.
// Sayaçlar Kuvvet Arenası üst çubuğuyla aynı: ⭐ yıldız, 💎 yıldız×10, ❤ ipucusuz doğru çözüm (can değildir).
export const GAME = 'G06-02-04', LEVELS = 31;
/** Oyun → seviye sayısı (oyunun rules.js LEVELS uzunluğu). İlerleme = bitti ? 1 : li / seviye. */
export const GAME_LEVELS = { 'G06-02-04': 31, 'G06-01-07': 16 };
export const progressOf = (id, s) => (!s ? 0 : s.done ? 1 : Math.min(1, (s.li || 0) / (GAME_LEVELS[id] || 1)));
export const RANKS = [0, 60, 250, 480], RANK_NAMES = ['Çaylak', 'Kaşif', 'Usta', 'Arena Şampiyonu'];
export const pseudonym = (id) => `Kaşif ${String(id).replace(/[^0-9a-f]/gi, '').slice(0, 4).toUpperCase()}`;

export const SID = (() => { try { const v = localStorage.getItem('era.session'); return /^[0-9a-f]{16}$/.test(v || '') ? v : null; } catch { return null; } })();
const DBN = SID ? `masal-academy-${SID}` : 'masal-academy';

function uuid() {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16)); b[6] = (b[6] & 0x0f) | 0x40; b[8] = (b[8] & 0x3f) | 0x80;
  const h = [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}
// Kayıt yoksa uygulamanın şemasıyla (apps/academy/src/storage.ts, sürüm 1) aynı yapıda oluşturulur
function openDb(name = DBN) {
  return new Promise((ok, no) => {
    const r = indexedDB.open(name, 1);
    r.onupgradeneeded = () => {
      const db = r.result;
      db.createObjectStore('profile', { keyPath: 'key' });
      const a = db.createObjectStore('attempts', { keyPath: 'attemptId' });
      a.createIndex('byLearner', 'learnerId');
      a.createIndex('byOutcome', 'outcomeIds', { multiEntry: true });
      db.createObjectStore('saves', { keyPath: 'gameId' });
      const v = db.createObjectStore('reviews', { keyPath: ['learnerId', 'outcomeId'] });
      v.createIndex('byDue', 'dueAt');
      db.createObjectStore('outbox', { keyPath: 'eventId' });
    };
    r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
  });
}
const req = (r) => new Promise((ok) => { r.onsuccess = () => ok(r.result); r.onerror = () => ok(undefined); });

/** Giriş yapan öğrencinin (veli panelinde: velinin çocuğunun) özeti. Hata olursa boş özet döner (ekran yine açılır). */
export async function loadStudent(sid = SID) {
  const st = { name: 'Misafir Kaşif', stars: 0, careful: 0, done: 0, rank: 0, saves: {}, savedAt: {}, attempts: [] };
  try {
    const db = await openDb(sid ? `masal-academy-${sid}` : DBN);
    let p = await req(db.transaction('profile').objectStore('profile').get('self'));
    if (!p) { // ilk giriş: takma kimlikli profil (uygulamanın profile() kaydıyla aynı alanlar)
      p = { key: 'self', learnerId: uuid(), createdAt: new Date().toISOString(), schemaVersion: 1, muted: false };
      await req(db.transaction('profile', 'readwrite').objectStore('profile').put(p));
    }
    let name = null; try { name = sid && localStorage.getItem(`era.name.${sid}`); } catch {}
    // Öğrencinin kendi ekranında, Ayarlar'dan seçtiği hazır takma ad (öğretmen/veli ekranında uygulanmaz)
    let nick = null; try { nick = sid && sid === SID && localStorage.getItem(`era.nick.${sid}`); } catch {}
    // Öğrencinin kendi ekranında yalnız ad (iki adı varsa ikisi), soyadı yok; öğretmen/veli ekranında tam ad kalır.
    if (name && sid === SID) { const w = name.trim().split(/\s+/); name = (w.length > 1 ? w.slice(0, -1) : w).slice(0, 2).join(' '); }
    st.name = (nick || name || p.nickname || pseudonym(p.learnerId)).trim().slice(0, 40);
    for (const r of (await req(db.transaction('saves').objectStore('saves').getAll())) || []) { st.saves[r.gameId] = r.snapshot; st.savedAt[r.gameId] = Date.parse(r.savedAt) || 0; }
    st.attempts = (await req(db.transaction('attempts').objectStore('attempts').getAll())) || [];
    const s = st.saves[GAME];
    if (s) {
      st.stars = s.stars || 0;
      st.careful = Object.values(s.taskStars || {}).filter((x) => x === 3).length;
      st.done = s.done ? LEVELS : Math.min(LEVELS, s.li || 0);
    }
    db.close();
  } catch { /* kayıt açılamazsa misafir özeti */ }
  st.rank = RANKS.reduce((r, v, i) => (st.stars >= v ? i : r), 0);
  return st;
}

/** Yazı alanına sığana kadar küçülür (en az %70). */
export function fit(el) {
  el.style.fontSize = '';
  const base = parseFloat(getComputedStyle(el).fontSize);
  for (let f = base; el.scrollWidth > el.clientWidth && f > base * 0.7; f -= 0.5) el.style.fontSize = `${f}px`;
}

/** Üst çubuk: ad + üç sayaç (id: name, star, gem, heart). */
export function fillTopBar(st, $ = (id) => document.getElementById(id)) {
  $('name').textContent = st.name; fit($('name'));
  $('star').textContent = st.stars; $('gem').textContent = st.stars * 10; $('heart').textContent = st.careful;
  addEventListener('resize', () => fit($('name')));
}

/** Koyu bilgi balonu (beyaz zemin yok). */
export function toaster(el) {
  let tm;
  return (t, ms = 3400) => { el.textContent = t; el.hidden = false; clearTimeout(tm); tm = setTimeout(() => (el.hidden = true), ms); };
}
