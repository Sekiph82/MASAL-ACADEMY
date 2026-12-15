// ERA Academy — öğretmen ekranlarının ortak kodu (cihazda, çevrimdışı).
// Erişim: öğretmen paneli bu cihazda öğretmenin belirlediği 6 haneli PIN ile açılır (PIN açık saklanmaz; tuzlu SHA-256).
// Sınıf listesi: kimlik.js (TC saklanmaz, yalnız geri çevrilemez kimlik + öğretmenin yazdığı ad).
// Öğrenci verisi: aynı cihazdaki her öğrencinin kendi kaydı (masal-academy-<kimlik>), salt okunur. Hiçbir şey gönderilmez.
import { sha256, rosterOf, ROSTER_KEY } from './kimlik.js';
import { GAME_LEVELS, progressOf } from './ogrenci-veri.js';

const TKEY = 'era.teacher';
const enc = new TextEncoder();
const hex = (b) => [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
const pinHash = (pin, salt) => { let b = sha256(enc.encode(`era-teacher/v1:${salt}:${pin}`)); for (let i = 0; i < 3000; i++) b = sha256(b); return hex(b); };
const rnd = () => hex(crypto.getRandomValues(new Uint8Array(16)));
export const teacher = () => { try { return JSON.parse(localStorage.getItem(TKEY) || 'null'); } catch { return null; } };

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

/** Öğretmen kapısı: ilk kullanımda ad + PIN kurulur; sonra PIN sorulur. Oturum sekme kapanana dek sürer. */
export async function gate() {
  if (sessionStorage.getItem('era.teacher.ok') === '1' && teacher()) return teacher();
  let t = teacher();
  if (!t) {
    const v = await dialog({
      title: 'Öğretmen paneli kurulumu', text: 'Bu cihazda öğretmen panelini yalnız sen açabilmelisin. Adını ve 6 haneli bir PIN belirle.',
      fields: [{ id: 'name', label: 'Görünen adın', max: 40 }, { id: 'pin', label: 'PIN (6 hane)', type: 'password', max: 6, numeric: true }, { id: 'pin2', label: 'PIN tekrar', type: 'password', max: 6, numeric: true }],
      ok: 'Kur', cancel: 'Geri',
      validate: (x) => (!x.name ? 'Adını yaz.' : !/^\d{6}$/.test(x.pin) ? 'PIN 6 haneli olmalı.' : x.pin !== x.pin2 ? 'PIN\'ler aynı değil.' : null),
    });
    if (!v) { location.href = 'index.html'; return new Promise(() => {}); }
    const salt = rnd(); t = { name: v.name.slice(0, 40), salt, pin: pinHash(v.pin, salt) };
    localStorage.setItem(TKEY, JSON.stringify(t));
  } else {
    const v = await dialog({
      title: 'Öğretmen girişi', text: `${t.name} — PIN'ini yaz.`, fields: [{ id: 'pin', label: 'PIN', type: 'password', max: 6, numeric: true }],
      ok: 'Gir', cancel: 'Geri', validate: (x) => (pinHash(x.pin, t.salt) === t.pin ? null : 'PIN yanlış.'),
    });
    if (!v) { location.href = 'index.html'; return new Promise(() => {}); }
  }
  sessionStorage.setItem('era.teacher.ok', '1');
  try { localStorage.setItem('era.teacher.log', JSON.stringify([Date.now(), ...JSON.parse(localStorage.getItem('era.teacher.log') || '[]')].slice(0, 10))); } catch { /* yok say */ }
  return t;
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
  for (const [k, y] of o.nav) hit(mx0, y - 31, mx1, y + 31, NAMES[k], () => { const to = NAV[k]; if (to) { if (!location.pathname.endsWith(to)) location.href = to; } else say(`${NAMES[k]} ekranı hazırlanıyor.`); });
  if (o.bell) hit(...o.bell, 'Bildirimler', () => say('Yeni bildirim yok.'), '50%');
  if (o.mail) hit(...o.mail, 'Mesajlar', () => say('Çocuk güvenliği nedeniyle uygulamada mesajlaşma yok.'), '50%');
  if (o.cls) hit(...o.cls, 'Sınıf seç', () => say('Bu cihazda tek sınıf var.'), '3cqw');
  const t = await gate();
  const [nx, ny] = o.name || [387, 24];
  const mk = (txt, x, y, size, weight) => {
    const p = document.createElement('p'); p.textContent = txt;
    Object.assign(p.style, { position: 'absolute', margin: 0, left: pct(x, o.W), top: pct(y, o.H), transform: 'translateY(-50%)', whiteSpace: 'nowrap', lineHeight: 1,
      color: '#fff', fontWeight: weight, fontSize: `${(size / o.W) * 100}cqw`, textShadow: '0 .12cqw .25cqw #0a1446cc', maxWidth: '22%', overflow: 'hidden', textOverflow: 'ellipsis' });
    stage.append(p);
  };
  mk(t.name, nx, ny, 34, 800); mk('Sınıf Öğretmeni', nx, ny + 38, 24, 600);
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
