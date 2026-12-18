// ERA Academy — öğretmen ekranlarının ortak kodu (cihazda, çevrimdışı).
// Erişim: öğretmen paneli bu cihazda öğretmenin belirlediği 6 haneli PIN ile açılır (PIN açık saklanmaz; tuzlu SHA-256).
// Sınıf listesi: kimlik.js (TC saklanmaz, yalnız geri çevrilemez kimlik + öğretmenin yazdığı ad).
// Öğrenci verisi: aynı cihazdaki her öğrencinin kendi kaydı (masal-academy-<kimlik>), salt okunur. Hiçbir şey gönderilmez.
import { sha256, rosterOf, ROSTER_KEY, parentState } from './kimlik.js';
import { openPanel, fillItems, teacherMail, dot } from './panel.js';
import { GAME_LEVELS, progressOf } from './ogrenci-veri.js';

const TKEY = 'era.teacher';
const enc = new TextEncoder();
const hex = (b) => [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
const pinHash = (pin, salt) => { let b = sha256(enc.encode(`era-teacher/v1:${salt}:${pin}`)); for (let i = 0; i < 3000; i++) b = sha256(b); return hex(b); };
const rnd = () => hex(crypto.getRandomValues(new Uint8Array(16)));
export const teacher = () => { try { return JSON.parse(localStorage.getItem(TKEY) || 'null'); } catch { return null; } };

import './durum.js';
const CSS = `
.gate{position:fixed;inset:0;z-index:20;display:grid;place-items:center;background:#06123acc;backdrop-filter:blur(10px)}
.gate form{width:min(92vw,460px);padding:26px 28px;border-radius:22px;background:#1a0f4fe6;border:1px solid #b197fc88;color:#f3f0ff;
  font:600 18px/1.4 system-ui,"Segoe UI",Roboto,sans-serif;box-shadow:0 16px 40px #05021acc}
.gate h2{margin:0 0 6px;font-size:24px}.gate p{margin:0 0 14px;font-weight:500;color:#d9d0ff}
.gate label{display:block;margin:10px 0 4px;font-size:15px;color:#cfc4ff}
.gate input,.gate select{box-sizing:border-box;width:100%;padding:12px 14px;border-radius:12px;border:1px solid #7f6bd6;background:#0e0838;color:#fff;font:600 20px system-ui,sans-serif}
.gate input:focus,.gate select:focus{outline:3px solid #ffd43b;outline-offset:1px}
.gate .row{display:flex;gap:10px;margin-top:18px}.gate button{flex:1;min-height:52px;border-radius:14px;border:0;font:700 18px system-ui,sans-serif;cursor:pointer}
.gate .ok{background:linear-gradient(#7c5cff,#5b3df5);color:#fff}.gate .no{background:#2b2170;color:#e6e0ff}.gate .bad{background:#8a1c3a;color:#fff}
.gate .err{min-height:22px;margin-top:8px;color:#ffb4c4;font-size:15px}`;
function injectCss() { if (document.getElementById('t-css')) return; const s = document.createElement('style'); s.id = 't-css'; s.textContent = CSS; document.head.append(s); }

/** Koyu cam pencere; alanlar [{id,label,type,max,value}] → Promise<değerler|null>. */
export function dialog({ title, text = '', fields = [], ok = 'Tamam', cancel = 'Vazgeç', danger = null, validate = () => null }) {
  injectCss();
  return new Promise((done) => {
    const wrap = document.createElement('div'); wrap.className = 'gate';
    const f = document.createElement('form'); f.setAttribute('role', 'dialog'); f.setAttribute('aria-modal', 'true');
    f.innerHTML = `<h2></h2><p></p>${fields.map((x) => `<label for="g-${x.id}"></label>${x.options ? `<select id="g-${x.id}"></select>` : `<input id="g-${x.id}" autocomplete="off">`}`).join('')}<div class="err" role="alert"></div><div class="row"></div>`;
    f.querySelector('h2').textContent = title; f.querySelector('p').textContent = text;
    fields.forEach((x) => {
      f.querySelector(`label[for="g-${x.id}"]`).textContent = x.label;
      const i = f.querySelector(`#g-${x.id}`);
      if (x.options) { x.options.forEach(([v, t]) => { const o = document.createElement('option'); o.value = v; o.textContent = t; i.append(o); }); if (x.value) i.value = x.value; return; }
      i.type = x.type || 'text'; if (x.max) i.maxLength = x.max; if (x.value) i.value = x.value;
      if (x.numeric) { i.inputMode = 'numeric'; i.addEventListener('input', () => { i.value = i.value.replace(/\D+/g, ''); }); }
    });
    const row = f.querySelector('.row');
    const btn = (t, cls, fn) => { const b = document.createElement('button'); b.type = cls === 'ok' ? 'submit' : 'button'; b.className = cls; b.textContent = t; if (fn) b.onclick = fn; row.append(b); };
    const close = (v) => { wrap.remove(); done(v); };
    if (cancel) btn(cancel, 'no', () => close(null));
    if (danger) btn(danger, 'bad', () => close({ danger: true }));
    btn(ok, 'ok');
    f.onsubmit = (e) => {
      e.preventDefault();
      const v = Object.fromEntries(fields.map((x) => [x.id, f.querySelector(`#g-${x.id}`).value.trim()]));
      const err = validate(v); if (err) { f.querySelector('.err').textContent = err; return; }
      close(v);
    };
    wrap.append(f); document.body.append(wrap); (f.querySelector('input') || f.querySelector('.ok')).focus();
  });
}

/** Öğretmen kapısı: oturum açık değilse giriş ekranına (ilk kullanımda kurulum ekranına) gönderir. Oturum sekme kapanana dek sürer. */
export async function gate() {
  // Bulut sınıfı varsa sunucu oturumu da gerekir (öğretmen başka cihazdan girerken PIN'i sunucu doğrular)
  const { cloudOn, cloudClass, hasToken } = await import('./bulut.js');
  const cloudOk = !cloudClass() || hasToken('teacher') || !(await cloudOn());
  if (sessionStorage.getItem('era.teacher.ok') === '1' && teacher() && cloudOk) return teacher();
  const next = location.pathname.split('/').pop() + location.search;
  location.replace(`${teacher() ? 'ogretmen-giris.html' : 'ogretmen-kurulum.html'}?next=${encodeURIComponent(next)}`);
  return new Promise(() => {});
}
const save = (t) => localStorage.setItem(TKEY, JSON.stringify(t));
const REC_ABC = 'ABCDEFGHJKLMNPRSTUVYZ23456789';
const recCode = () => { const r = crypto.getRandomValues(new Uint8Array(12)); const s = [...r].map((x) => REC_ABC[x % REC_ABC.length]).join(''); return `${s.slice(0, 4)}-${s.slice(4, 8)}-${s.slice(8)}`; };
const recNorm = (c) => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
export const freshRecoveryCode = () => recCode();
/** Bulut girişi başarılı olunca cihazdaki öğretmen kaydını o PIN'e (ve varsa yeni kurtarma koduna) eşitler; oturumu açar. */
export function adoptTeacher(name, pin, rec) {
  const t = teacher() || { fail: 0, until: 0, at: Date.now() };
  t.name = String(name || t.name || 'Öğretmen').trim().slice(0, 40); t.salt = rnd(); t.pin = pinHash(pin, t.salt); t.fail = 0; t.until = 0;
  if (rec) { t.recSalt = rnd(); t.rec = pinHash(recNorm(rec), t.recSalt); }
  save(t); sessionStorage.setItem('era.teacher.ok', '1');
}
/** İlk kurulum: ad + PIN; bir kez gösterilecek kurtarma kodunu döndürür (yalnız tuzlu özeti saklanır). Öğretmen zaten varsa null. */
export function setupTeacher(name, pin) {
  if (teacher() || !/^\d{6}$/.test(pin)) return null;
  const salt = rnd(), recSalt = rnd(), code = recCode();
  save({ name: name.trim().slice(0, 40), salt, pin: pinHash(pin, salt), recSalt, rec: pinHash(recNorm(code), recSalt), fail: 0, until: 0, at: Date.now() });
  return code;
}
/** PIN girişi. 5 hatalı denemede 5 dakika kilit. → { ok } | { ok:false, why:'wrong'|'locked'|'none', wait } */
export function teacherLogin(pin, now = Date.now()) {
  const t = teacher(); if (!t) return { ok: false, why: 'none' };
  if ((t.until || 0) > now) return { ok: false, why: 'locked', wait: Math.ceil((t.until - now) / 60000) };
  if (pinHash(String(pin), t.salt) !== t.pin) { t.fail = (t.fail || 0) + 1; if (t.fail >= 5) { t.fail = 0; t.until = now + 5 * 60000; } save(t); return { ok: false, why: 'wrong', left: 5 - (t.fail || 0) }; }
  t.fail = 0; t.until = 0; save(t);
  sessionStorage.setItem('era.teacher.ok', '1');
  try { localStorage.setItem('era.teacher.log', JSON.stringify([now, ...JSON.parse(localStorage.getItem('era.teacher.log') || '[]')].slice(0, 10))); } catch { /* yok say */ }
  return { ok: true };
}
export const hasRecovery = () => !!teacher()?.rec;
/** Kurtarma koduyla yeni PIN; başarılıysa yeni kurtarma kodu döner (eski kod geçersizleşir). Yanlışsa null. Kilit kuralı PIN ile ortak. */
export function recoverTeacher(code, pin, now = Date.now()) {
  const t = teacher(); if (!t?.rec || !/^\d{6}$/.test(pin)) return null;
  if ((t.until || 0) > now) return null;
  if (pinHash(recNorm(code), t.recSalt) !== t.rec) { t.fail = (t.fail || 0) + 1; if (t.fail >= 5) { t.fail = 0; t.until = now + 5 * 60000; } save(t); return null; }
  const fresh = recCode(); t.salt = rnd(); t.pin = pinHash(pin, t.salt); t.recSalt = rnd(); t.rec = pinHash(recNorm(fresh), t.recSalt); t.fail = 0; t.until = 0; save(t);
  return fresh;
}
/** Ayarlar: PIN doğrulanınca yeni kurtarma kodu üretir (eskisi geçersiz). */
export function newRecoveryCode(pin) {
  const t = teacher(); if (!t || pinHash(String(pin), t.salt) !== t.pin) return null;
  const code = recCode(); t.recSalt = rnd(); t.rec = pinHash(recNorm(code), t.recSalt); save(t); return code;
}

/** Öğretmen görünen adını değiştirir. */
export function setTeacherName(name) { const t = teacher(); if (!t) return; t.name = name.trim().slice(0, 40); localStorage.setItem(TKEY, JSON.stringify(t)); }
/** PIN değiştirir; eski PIN doğru değilse false. */
export function changePin(oldPin, pin) {
  const t = teacher(); if (!t || pinHash(oldPin, t.salt) !== t.pin || !/^\d{6}$/.test(pin)) return false;
  t.salt = rnd(); t.pin = pinHash(pin, t.salt); localStorage.setItem(TKEY, JSON.stringify(t)); return true;
}
/** Öğretmen ayarları (bu cihaz). */
export const settings = () => { try { return { ...JSON.parse(localStorage.getItem('era.settings') || '{}') }; } catch { return {}; } };
export const saveSettings = (o) => localStorage.setItem('era.settings', JSON.stringify(o));

export const nameOf = (id) => { try { return localStorage.getItem(`era.name.${id}`) || 'Adsız öğrenci'; } catch { return 'Adsız öğrenci'; } };
export function rename(id, name) { localStorage.setItem(`era.name.${id}`, name.trim().slice(0, 40)); }
/** Listeden çıkarır (öğrencinin cihazdaki oyun kaydı silinmez). */
export function removeFromRoster(id) {
  const l = (rosterOf() || []).filter((x) => x !== id); localStorage.setItem(ROSTER_KEY, JSON.stringify(l)); localStorage.removeItem(`era.name.${id}`);
}

const req = (r) => new Promise((ok) => { r.onsuccess = () => ok(r.result); r.onerror = () => ok(undefined); });
async function readDb(name) {
  const db = await new Promise((ok) => { const r = indexedDB.open(name); r.onsuccess = () => ok(r.result); r.onerror = () => ok(null); });
  if (!db) return { saves: [], attempts: [] };
  const all = (s) => (db.objectStoreNames.contains(s) ? req(db.transaction(s).objectStore(s).getAll()) : Promise.resolve([]));
  const [saves, attempts] = await Promise.all([all('saves'), all('attempts')]); db.close();
  return { saves: saves || [], attempts: attempts || [] };
}

/** Sınıf listesi + her öğrencinin cihazdaki kaydından özet. games: [{id,name}] (katalogdaki açık oyunlar). */
export async function loadClass(games) {
  const ids = rosterOf() || [];
  const have = new Set(((await indexedDB.databases?.()) || []).map((d) => d.name));
  const weekAgo = Date.now() - 7 * 864e5;
  const totalLv = games.reduce((a, g) => a + (GAME_LEVELS[g.id] || 0), 0);
  const rows = await Promise.all(ids.map(async (id, i) => {
    const d = have.has(`masal-academy-${id}`) ? await readDb(`masal-academy-${id}`) : { saves: [], attempts: [] };
    const saves = Object.fromEntries(d.saves.map((r) => [r.gameId, r]));
    const played = games.filter((g) => saves[g.id]);
    const lvDone = games.reduce((a, g) => a + Math.round(progressOf(g.id, saves[g.id]?.snapshot) * (GAME_LEVELS[g.id] || 0)), 0);
    const correct = d.attempts.filter((a) => a.correct).length;
    return {
      id, no: i + 1, name: nameOf(id),
      success: d.attempts.length ? correct / d.attempts.length : null,
      join: games.length ? played.length / games.length : 0,
      lvDone, totalLv,
      stars: d.saves.reduce((a, r) => a + (r.snapshot?.stars || 0), 0),
      active: d.saves.length > 0,
      week: d.saves.filter((r) => Date.parse(r.savedAt) >= weekAgo).length,
      games: played.map((g) => g.id), unfinished: played.filter((g) => !saves[g.id].snapshot?.done).map((g) => g.id),
      att: d.attempts.map((x) => ({ t: Date.parse(x.at), ok: !!x.correct, oc: x.outcomeIds || [], help: x.helpLevel || 0, novel: !!x.novel })),
      saves: Object.fromEntries(d.saves.map((r) => [r.gameId, { snap: r.snapshot, at: Date.parse(r.savedAt) }])),
      weekGames: games.filter((g) => saves[g.id] && Date.parse(saves[g.id].savedAt) >= weekAgo).map((g) => g.id),
    };
  }));
  // Alfabetik (Türkçe) sıra; numara bu sıraya göre verilir.
  rows.sort((a, b) => String(a.name || '').localeCompare(String(b.name || ''), 'tr', { sensitivity: 'base' }));
  rows.forEach((r, i) => { r.no = i + 1; });
  return rows;
}

/** Kenar menü: sayfası hazır olanlar açılır. */
export const NAV = { genel: 'ogretmen-genel.html', sinifim: 'ogretmen-sinifim.html', gelisim: 'ogretmen-gelisim.html', etkinlik: 'ogretmen-etkinlik.html', rapor: 'ogretmen-rapor.html', gorev: 'ogretmen-gorev.html', rozet: 'ogretmen-rozet.html', ayar: 'ogretmen-ayar.html' };

/** Katalogdaki açık oyunlar: [{ id, name, subject, subjectName, outcomes }] */
export async function loadGames() {
  try {
    const c = await (await fetch('../catalog.json')).json();
    return c.subjects.flatMap((s) => s.games.map((g) => ({ id: g.id, name: g.title, topic: g.topic, subject: s.id, subjectName: s.name, outcomes: g.outcomeIds || [] })));
  } catch { return []; }
}

/**
 * Öğretmen sayfası iskeleti: kapı, üst bilgi (ad + "Sınıf Öğretmeni"), kenar menü ve üst düğmeler.
 * o = { W, H, nav: [[anahtar, y], ...] (menü satır merkezleri), menuX: [x0, x1], bell, mail, cls: [x0,y0,x1,y1], name: [x, y] }
 */
export async function mountTeacher(stage, o, say) {
  const pct = (v, n) => `${(v / n) * 100}%`;
  const hit = (x0, y0, x1, y1, label, fn, round = '1.4cqw') => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'hit'; b.textContent = label;
    Object.assign(b.style, { left: pct(x0, o.W), top: pct(y0, o.H), width: pct(x1 - x0, o.W), height: pct(y1 - y0, o.H), borderRadius: round });
    b.onclick = fn; stage.append(b); return b;
  };
  const [mx0, mx1] = o.menuX || [15, 262];
  const NAMES = { genel: 'Genel Bakış', sinifim: 'Sınıfım', gelisim: 'Öğrenci Gelişimi', etkinlik: 'Oyun Etkinlikleri', rapor: 'Kazanımlar ve Raporlar', gorev: 'Oyun Görevleri', rozet: 'Rozet ve Ödüller', ayar: 'Ayarlar' };
  for (const [k, y] of o.nav) hit(mx0, y - 31, mx1, y + 31, NAMES[k], () => { const to = NAV[k]; if (to) { if (!location.pathname.endsWith(to)) location.href = to; } else say(`${NAMES[k]} ekranı hazırlanıyor.`); }).dataset.href = NAV[k];
  if (o.bell) hit(...o.bell, 'Bildirimler', () => openPanel('Bildirimler', (l) => { fillItems(l, [{ icon: '⏳', title: 'Yükleniyor…' }]); teacherNotes().then((i) => fillItems(l, i)); }), '50%');
  if (o.mail) hit(...o.mail, 'Duyurular', () => teacherMail(say), '50%');
  if (o.cls) hit(...o.cls, 'Sınıf seç', () => say('Bu cihazda tek sınıf var.'), '3cqw');
  const t = await gate();
  const [nx, ny] = o.name || [387, 24];
  const mk = (txt, x, y, size, weight) => {
    const p = document.createElement('p'); p.textContent = txt;
    Object.assign(p.style, { position: 'absolute', margin: 0, left: pct(x, o.W), top: pct(y, o.H), transform: 'translateY(-50%)', whiteSpace: 'nowrap', lineHeight: 1.35,
      color: '#fff', fontWeight: weight, fontSize: `${(size / o.W) * 100}cqw`, textShadow: '0 .12cqw .25cqw #0a1446cc', maxWidth: '22%', overflow: 'hidden', textOverflow: 'ellipsis' });
    stage.append(p);
  };
  mk(t.name, nx, ny, 34, 800); mk('Sınıf Öğretmeni', nx, ny + 38, 24, 600);
  if (o.bell) teacherNotes().then((i) => dot(stage, o.W, o.H, o.bell, i.filter((x) => x.tone === 'warn' || x.tone === 'bad').length)).catch(() => {});
  // Boş durum: sınıf listesi boşsa (Sınıfım dışında) yönlendirme kartı
  if (!(rosterOf() || []).length && !location.pathname.endsWith(NAV.sinifim)) {
    const card = document.createElement('div'); card.setAttribute('role', 'status');
    Object.assign(card.style, { position: 'fixed', left: '50%', bottom: '4dvh', transform: 'translateX(-50%)', zIndex: 15, display: 'flex', alignItems: 'center', gap: '14px', maxWidth: 'min(92vw,720px)',
      padding: '14px 18px', borderRadius: '18px', background: '#fff', color: '#13235f', boxShadow: '0 0 0 3px #f0b400, 0 14px 34px #05123a88', font: '600 18px/1.35 system-ui, sans-serif' });
    const tx = document.createElement('span'); tx.textContent = '👥 Sınıfında henüz öğrenci yok. Öğrenciler TC kimlik numarasıyla girebilsin diye önce Sınıfım ekranından ekle.';
    const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Öğrenci Ekle';
    Object.assign(b.style, { flex: 'none', minHeight: '48px', padding: '0 18px', border: 0, borderRadius: '14px', background: 'linear-gradient(#3ccf4e,#1e9e2e)', color: '#fff', font: '800 18px system-ui, sans-serif', cursor: 'pointer' });
    b.onclick = () => (location.href = NAV.sinifim); card.append(tx, b); document.body.append(card);
  }
  return t;
}

/** Katalogdaki aday oyunlar (henüz açılmamışlar dahil): [{ id, name, topic, subjectName, open }] */
export async function loadLibrary() {
  try {
    const c = await (await fetch('../catalog.json')).json();
    return c.subjects.flatMap((s) => (s.candidates || []).map((x) => ({ id: x.id, name: x.name, topic: x.topic, subjectName: s.name, open: s.games.some((g) => g.id === x.id) })));
  } catch { return []; }
}
/** Öğretmenin bu cihazda planladığı etkinlikler: [{ title, when, gameId? }] */
export const eventsOf = () => { try { return JSON.parse(localStorage.getItem('era.events') || '[]'); } catch { return []; } };
export const saveEvents = (l) => localStorage.setItem('era.events', JSON.stringify(l.slice(0, 50)));

/** Öğretmenin bu cihazda atadığı oyun görevleri: [{ id, gameId, title, outcome, due (YYYY-AA-GG), at }] */
export const tasksOf = () => { try { return JSON.parse(localStorage.getItem('era.tasks') || '[]'); } catch { return []; } };
export const saveTasks = (l) => localStorage.setItem('era.tasks', JSON.stringify(l.slice(0, 100)));

/** Öğretmen bildirimleri: cihazdaki sınıf kaydından hesaplanır. */
export async function teacherNotes() {
  const games = await loadGames(), rows = await loadClass(games), tasks = tasksOf(), today = new Date().toISOString().slice(0, 10), weekAgo = Date.now() - 7 * 864e5;
  const items = [], names = (l) => l.slice(0, 3).map((r) => r.name).join(', ') + (l.length > 3 ? ` ve ${l.length - 3} öğrenci daha` : '');
  if (!rows.length) items.push({ icon: '👥', title: 'Sınıfında henüz öğrenci yok', text: 'Öğrencilerin TC ile girebilmesi için Sınıfım ekranından ekle.', tone: 'warn', href: NAV.sinifim });
  for (const t of tasks) {
    const g = games.find((x) => x.id === t.gameId), left = rows.filter((r) => !r.saves[t.gameId]?.snap?.done);
    if (t.due && t.due < today && left.length) items.push({ icon: '⏰', title: `Süresi geçen görev: ${t.title || g?.name || ''}`, text: `${left.length} öğrenci henüz bitirmedi.`, tone: 'bad', href: NAV.gorev });
    else if (t.due === today) items.push({ icon: '📅', title: `Bugün son gün: ${t.title || g?.name || ''}`, text: `${left.length} öğrenci henüz bitirmedi.`, tone: 'warn', href: NAV.gorev });
  }
  const help = rows.filter((r) => { const w = r.att.filter((a) => a.t > weekAgo); return w.length >= 5 && w.filter((a) => a.ok).length / w.length < 0.6; });
  if (help.length) items.push({ icon: '🆘', title: `${help.length} öğrenci desteğe ihtiyaç duyuyor`, text: `Son 7 günde doğru oranı %60'ın altında: ${names(help)}.`, tone: 'warn', href: NAV.gelisim });
  const idle = rows.filter((r) => r.active && !r.week); if (idle.length) items.push({ icon: '💤', title: `${idle.length} öğrenci bu hafta oynamadı`, text: names(idle), href: NAV.genel });
  const never = rows.filter((r) => !r.active); if (rows.length && never.length) items.push({ icon: '🚀', title: `${never.length} öğrenci henüz hiç başlamadı`, text: names(never), href: NAV.sinifim });
  const codes = rows.filter((r) => parentState(r.id) === 'code').length; if (codes) items.push({ icon: '👪', title: `${codes} veli kodu henüz kullanılmadı`, text: 'Veliler kodu kullanıp onay verince erişim açılır.', href: NAV.sinifim });
  const worked = rows.filter((r) => r.weekGames.length).length; if (worked) items.push({ icon: '✅', title: `Bu hafta ${worked} öğrenci çalıştı`, tone: 'ok', href: NAV.etkinlik });
  return items;
}
