// ERA Academy — bulut senkron istemcisi (Cloudflare Worker /api). Sunucu yoksa (yerel geliştirme) hiçbir şey yapmaz,
// uygulama cihazdaki kayıtla çalışmaya devam eder. Gizlilik: TC, PIN, şifre ve kurtarma kodu sunucuya gitmez; yalnız
// bunlardan yavaş özetle türetilmiş "kanıt" gider. Adlar cihazda AES-GCM ile şifrelenir: sınıf anahtarı (öğretmen)
// ve öğrenci anahtarı (TC'den türetilir: öğrenci ve velisi açabilir). Deneme kayıtları takma kimliklidir.
import { sha256, studentId, tcValid } from './kimlik.js';

const enc = new TextEncoder(), dec = new TextDecoder();
const hex = (b) => [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
const b64 = (u) => btoa(String.fromCharCode(...u));
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const slow = (label, secret, n = 3000) => { let b = sha256(enc.encode(`${label}:${secret}`)); for (let i = 0; i < n; i++) b = sha256(b); return b; };
/** Sunucuya giden kanıt (gizlinin kendisi değil). */
export const proof = (kind, id, secret) => hex(slow(`era-bulut/v1:${kind}:${id}`, secret));
const keyOf = (raw) => crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);
const derivedKey = (kind, id, secret) => keyOf(slow(`era-anahtar/v1:${kind}:${id}`, secret));
async function seal(key, text) { const iv = crypto.getRandomValues(new Uint8Array(12)); const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(text))); const o = new Uint8Array(12 + ct.length); o.set(iv); o.set(ct, 12); return b64(o); }
async function open(key, s) { const u = unb64(s); return dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.slice(0, 12) }, key, u.slice(12))); }
const studentKey = (tc) => derivedKey('ad', studentId(tc), tc);

// ---------- sunucu var mı
let onP = null;
export function cloudOn() {
  if (onP) return onP;
  const c = sessionStorage.getItem('era.cloud.on');
  if (c) return (onP = Promise.resolve(c === '1'));
  onP = (async () => {
    let on = false;
    try { if (isSecureContext && crypto.subtle) { const r = await fetch('/api/ping', { cache: 'no-store' }); on = r.ok && (await r.json()).ok === true; } } catch { on = false; }
    sessionStorage.setItem('era.cloud.on', on ? '1' : '0'); return on;
  })();
  return onP;
}
const tok = (role) => sessionStorage.getItem(`era.cloud.tok.${role}`) || (role === 'student' ? localStorage.getItem('era.cloud.tok.student') : null);
const setTok = (role, t, keep = false) => { sessionStorage.setItem(`era.cloud.tok.${role}`, t); if (keep) localStorage.setItem(`era.cloud.tok.${role}`, t); };
export const hasToken = (role) => !!tok(role);
export function cloudLogout(role) { const t = tok(role); sessionStorage.removeItem(`era.cloud.tok.${role}`); localStorage.removeItem(`era.cloud.tok.${role}`); if (t) api('logout', {}, t).catch(() => {}); }

async function api(name, body, token) {
  const r = await fetch(`/api/${name}`, { method: 'POST', headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) }, body: JSON.stringify(body || {}) });
  let d = {}; try { d = await r.json(); } catch { d = { ok: false, why: 'server' }; }
  if (!d.ok) { const e = new Error(d.why || 'server'); Object.assign(e, d, { status: r.status }); throw e; }
  return d;
}

// ---------- öğretmen
const CODE_ABC = 'ABCDEFGHJKLMNPRSTUVYZ23456789';
const classCode = () => [...crypto.getRandomValues(new Uint8Array(6))].map((x) => CODE_ABC[x % CODE_ABC.length]).join('');
const recNorm = (c) => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
export const cloudClass = () => { try { return JSON.parse(localStorage.getItem('era.cloud.class') || 'null'); } catch { return null; } };
const classKey = async () => { const k = sessionStorage.getItem('era.cloud.ck'); return k ? keyOf(unb64(k)) : null; };

/** Kurulumda: sınıfı bulutta açar. Sınıf kodunu döndürür (öğretmen başka cihazda bununla girer). */
export async function cloudCreateClass(name, pin, recCode, label = '6-C') {
  const id = crypto.randomUUID(), raw = crypto.getRandomValues(new Uint8Array(32)), ck = await keyOf(raw);
  for (let i = 0; i < 5; i++) {
    const code = classCode();
    try {
      const d = await api('teacher/create', {
        id, code, label, proof: proof('ogretmen', id, pin), rproof: proof('kurtarma', id, recNorm(recCode)),
        wrapPin: await seal(await derivedKey('ogretmen', id, pin), b64(raw)), wrapRec: await seal(await derivedKey('kurtarma', id, recNorm(recCode)), b64(raw)),
        nameCt: await seal(ck, name),
      });
      localStorage.setItem('era.cloud.class', JSON.stringify({ id, code, label }));
      sessionStorage.setItem('era.cloud.ck', b64(raw)); setTok('teacher', d.token);
      return code;
    } catch (e) { if (e.why !== 'exists') throw e; }
  }
  throw new Error('exists');
}
/** Öğretmen girişi (sınıf kodu + PIN). → { name } ; hata: why = wrong | locked | no-class */
export async function cloudTeacherLogin(code, pin) {
  code = recNorm(code);
  const { id } = await api('teacher/login', { code });
  const d = await api('teacher/login', { code, proof: proof('ogretmen', id, pin) });
  const raw = await open(await derivedKey('ogretmen', id, pin), d.wrapPin);
  sessionStorage.setItem('era.cloud.ck', raw); setTok('teacher', d.token);
  localStorage.setItem('era.cloud.class', JSON.stringify({ id, code, label: d.label }));
  return { name: await open(await keyOf(unb64(raw)), d.nameCt), label: d.label };
}
/** Kurtarma koduyla yeni PIN. Yeni kurtarma kodunu döndürür. */
export async function cloudRecover(code, rec, pin, freshRec) {
  code = recNorm(code);
  const { id } = await api('teacher/recover', { code });
  const r1 = await api('teacher/recover', { code, rproof: proof('kurtarma', id, recNorm(rec)) });
  const raw = await open(await derivedKey('kurtarma', id, recNorm(rec)), r1.wrapRec);
  const d = await api('teacher/recover', {
    code, rproof: proof('kurtarma', id, recNorm(rec)), proof: proof('ogretmen', id, pin), newRproof: proof('kurtarma', id, recNorm(freshRec)),
    wrapPin: await seal(await derivedKey('ogretmen', id, pin), raw), wrapRec: await seal(await derivedKey('kurtarma', id, recNorm(freshRec)), raw),
  });
  sessionStorage.setItem('era.cloud.ck', raw); setTok('teacher', d.token);
  localStorage.setItem('era.cloud.class', JSON.stringify({ id, code, label: d.label }));
  return { name: await open(await keyOf(unb64(raw)), d.nameCt) };
}
/** Ayarlar: PIN / kurtarma kodu / ad değişince buluttaki karşılığını günceller. */
export async function cloudTeacherUpdate({ pin, rec, name } = {}) {
  const c = cloudClass(), raw = sessionStorage.getItem('era.cloud.ck'), t = tok('teacher');
  if (!c || !raw || !t) return false;
  const b = {};
  if (pin) Object.assign(b, { proof: proof('ogretmen', c.id, pin), wrapPin: await seal(await derivedKey('ogretmen', c.id, pin), raw) });
  if (rec) Object.assign(b, { rproof: proof('kurtarma', c.id, recNorm(rec)), wrapRec: await seal(await derivedKey('kurtarma', c.id, recNorm(rec)), raw) });
  if (name) b.nameCt = await seal(await classKey(), name);
  await api('teacher/update', b, t); return true;
}
export async function cloudAddStudent(tc, name) {
  const t = tok('teacher'), ck = await classKey(); if (!t || !ck) return false;
  const id = studentId(tc);
  await api('class/student', { id, proof: proof('ogrenci', id, tc), nameT: await seal(ck, name), nameS: await seal(await studentKey(tc), name) }, t);
  return true;
}
export async function cloudRemoveStudent(id) { const t = tok('teacher'); if (t) await api('class/remove', { id }, t); }
export async function cloudParentCode(id, code) { const t = tok('teacher'); if (!t) return false; await api('class/parent-code', { id, proof: proof('veli-kod', id, code.toUpperCase()) }, t); return true; }

// ---------- öğrenci ve veli
export async function cloudStudentLogin(tc, keep) {
  if (!tcValid(tc)) throw Object.assign(new Error('tc-invalid'), { why: 'tc-invalid' });
  const id = studentId(tc), d = await api('student/login', { id, proof: proof('ogrenci', id, tc) });
  setTok('student', d.token, keep);
  const name = await open(await studentKey(tc), d.nameS);
  addLocal(id, name); return { id, name };
}
/** Veli. secret = 8 karakterli kod (ilk giriş) ya da 6 haneli PIN. İlk girişte pin + consent ile ikinci çağrı yapılır.
 *  → { needPin } | { id, name } */
export async function cloudParentLogin(tc, secret, pin, consent) {
  if (!tcValid(tc)) throw Object.assign(new Error('tc-invalid'), { why: 'tc-invalid' });
  const id = studentId(tc), s = String(secret || '').trim().toUpperCase();
  const isPin = /^\d{6}$/.test(s);
  const d = await api('parent/login', { id, proof: proof(isPin ? 'veli-pin' : 'veli-kod', id, s), ...(pin ? { pinProof: proof('veli-pin', id, pin), consent: consent ? 1 : 0 } : {}) });
  if (d.needPin) return { needPin: true, id };
  setTok('parent', d.token);
  const name = await open(await studentKey(tc), d.nameS);
  addLocal(id, name); return { id, name, consent: d.consent };
}
export async function cloudParentPin(pin) { const t = tok('parent'), id = sessionStorage.getItem('era.parent'); if (t && id) await api('parent/pin', { pinProof: proof('veli-pin', id, pin) }, t); }

function addLocal(id, name) {
  let l = []; try { l = JSON.parse(localStorage.getItem('era.roster') || '[]') || []; } catch { l = []; }
  if (!l.includes(id)) l.push(id);
  localStorage.setItem('era.roster', JSON.stringify(l)); localStorage.setItem(`era.name.${id}`, name);
}

// ---------- cihaz verisi (IndexedDB, oyun kabuğuyla aynı şema: storage.ts)
function idb(sid) {
  return new Promise((ok, no) => {
    const r = indexedDB.open(`masal-academy-${sid}`, 1);
    r.onupgradeneeded = () => {
      const db = r.result;
      db.createObjectStore('profile', { keyPath: 'key' });
      const a = db.createObjectStore('attempts', { keyPath: 'attemptId' }); a.createIndex('byLearner', 'learnerId'); a.createIndex('byOutcome', 'outcomeIds', { multiEntry: true });
      db.createObjectStore('saves', { keyPath: 'gameId' });
      const rv = db.createObjectStore('reviews', { keyPath: ['learnerId', 'outcomeId'] }); rv.createIndex('byDue', 'dueAt');
      db.createObjectStore('outbox', { keyPath: 'eventId' });
    };
    r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
  });
}
const req = (r) => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const kOK = (s) => String(s).replace(/[^\w.~|%@-]/g, '_').slice(0, 160);

async function studentPush(sid) {
  const db = await idb(sid), out = [];
  const tx = db.transaction(['profile', 'outbox', 'saves', 'reviews'], 'readonly');
  const [prof, box, saves, reviews] = await Promise.all([req(tx.objectStore('profile').get('self')), req(tx.objectStore('outbox').getAll()), req(tx.objectStore('saves').getAll()), req(tx.objectStore('reviews').getAll())]);
  if (prof) out.push({ owner: sid, k: 'profile', v: prof });
  for (const b of box) if (b.kind === 'attempt') out.push({ owner: sid, k: `a:${kOK(b.eventId)}`, v: b.payload });
  for (const s of saves) out.push({ owner: sid, k: `s:${kOK(s.gameId)}`, v: s });
  for (const r of reviews) out.push({ owner: sid, k: `r:${kOK(r.outcomeId)}`, v: r });
  for (const p of ['mute', 'fs', 'nick']) { const v = localStorage.getItem(`era.${p}.${sid}`); if (v != null) out.push({ owner: sid, k: `pref:${p}`, v }); }
  db.close();
  return { out, sent: box.map((b) => b.eventId) };
}
async function clearOutbox(sid, ids) { if (!ids.length) return; const db = await idb(sid); const tx = db.transaction('outbox', 'readwrite'); ids.forEach((i) => tx.objectStore('outbox').delete(i)); await new Promise((ok) => { tx.oncomplete = ok; tx.onerror = ok; }); db.close(); }
async function applyStudentDocs(sid, docs) {
  if (!docs.length) return 0;
  const db = await idb(sid); const tx = db.transaction(['profile', 'attempts', 'saves', 'reviews'], 'readwrite');
  let n = 0;
  for (const d of docs) {
    if (d.v == null) continue;
    if (d.k === 'profile') { tx.objectStore('profile').put(d.v); n++; }
    else if (d.k.startsWith('a:')) { tx.objectStore('attempts').put(d.v); n++; }
    else if (d.k.startsWith('s:')) { tx.objectStore('saves').put(d.v); n++; }
    else if (d.k.startsWith('r:')) { tx.objectStore('reviews').put(d.v); n++; }
    else if (d.k.startsWith('pref:')) { localStorage.setItem(`era.${d.k.slice(5)}.${sid}`, d.v); n++; }
    else if (d.k === 'veli.vset') { localStorage.setItem(`era.vset.${sid}`, JSON.stringify(d.v)); n++; }
  }
  await new Promise((ok) => { tx.oncomplete = ok; tx.onerror = ok; }); db.close();
  return n;
}
const CLASS_KEYS = ['tasks', 'duyuru', 'events', 'rewards', 'settings'];
const sentKey = (role) => `era.cloud.sent.${role}`;

/** Bir senkron turu. role: teacher | student | parent. → { changed } */
export async function syncNow(role) {
  const t = tok(role); if (!t) return { changed: 0, skipped: true };
  const subject = role === 'student' ? localStorage.getItem('era.session') : role === 'parent' ? sessionStorage.getItem('era.parent') : 'class';
  if (!subject) return { changed: 0, skipped: true };
  const sinceK = `era.cloud.since.${role}.${subject}`;
  let push = [], sent = [];
  const last = (() => { try { return JSON.parse(localStorage.getItem(sentKey(role)) || '{}'); } catch { return {}; } })(), now = {};
  if (role === 'teacher') {
    for (const k of CLASS_KEYS) { const raw = localStorage.getItem(`era.${k}`); if (raw == null) continue; now[k] = raw; if (last[k] !== raw) { try { push.push({ owner: 'class', k, v: JSON.parse(raw) }); } catch { /* bozuk kayıt gönderilmez */ } } }
  } else if (role === 'student') ({ out: push, sent } = await studentPush(subject));
  else { const raw = localStorage.getItem(`era.vset.${subject}`); if (raw != null && last.vset !== raw) { push.push({ owner: subject, k: 'veli.vset', v: JSON.parse(raw) }); now.vset = raw; } }
  let changed = 0, since = Number(localStorage.getItem(sinceK) || 0), more = true, first = true;
  while (more) {
    const d = await api('sync', { push: first ? push : [], since }, t);
    first = false; more = d.more; since = d.now;
    if (role === 'teacher' && d.students) changed += await applyRoster(d.students);
    const byOwner = {};
    for (const x of d.pull) (byOwner[x.owner] ||= []).push(x);
    for (const [owner, docs] of Object.entries(byOwner)) {
      if (owner === 'class') for (const x of docs) { if (!CLASS_KEYS.includes(x.k)) continue; const raw = JSON.stringify(x.v); if (localStorage.getItem(`era.${x.k}`) !== raw) { localStorage.setItem(`era.${x.k}`, raw); now[x.k] = raw; changed++; } }
      else changed += await applyStudentDocs(owner, docs.filter((x) => !(role === 'student' && x.k.startsWith('a:') && sent.includes(x.v?.attemptId))));
    }
  }
  if (role === 'student') await clearOutbox(subject, sent);
  localStorage.setItem(sinceK, String(since));
  localStorage.setItem(sentKey(role), JSON.stringify({ ...last, ...now }));
  return { changed };
}
async function applyRoster(list) {
  const ck = await classKey(); if (!ck) return 0;
  const ids = [], before = localStorage.getItem('era.roster'); let n = 0;
  for (const s of list) {
    ids.push(s.id);
    try { const name = await open(ck, s.name_t); if (localStorage.getItem(`era.name.${s.id}`) !== name) { localStorage.setItem(`era.name.${s.id}`, name); n++; } } catch { /* anahtar uyuşmazsa ad yazılmaz */ }
    // veli durumu: kayıt bulutta; yerel ekranlar için yalnız durum işareti
    const p = s.p_state === 'none' ? null : { salt: '', code: s.p_state === 'code' ? 'bulut' : null, pin: s.p_state === 'active' ? 'bulut' : null, fail: 0, until: 0, ...(s.p_consent ? { consent: { v: 1, at: s.p_consent } } : {}) };
    const k = `era.parent.${s.id}`, cur = localStorage.getItem(k);
    if (p && (!cur || JSON.parse(cur).salt === '')) localStorage.setItem(k, JSON.stringify(p));
  }
  const raw = JSON.stringify(ids); if (before !== raw) { localStorage.setItem('era.roster', raw); n++; }
  return n;
}

/** Sayfa açılışında: rolü sayfa adından bulur, senkronlar; yeni veri geldiyse sayfayı bir kez yeniler. */
export async function autoSync() {
  const page = location.pathname.split('/').pop() || '';
  const role = /^ogretmen-(?!giris|kurulum|sifre)/.test(page) ? 'teacher' : /^veli-(?!giris)/.test(page) ? 'parent'
    : /^(ana|derslerim|matematik|ders|degerlendirme|ogrenci-(?!sifre))/.test(page) ? 'student' : null;
  if (!role || !(await cloudOn()) || !tok(role)) return null;
  try {
    const r = await syncNow(role);
    window.dispatchEvent(new CustomEvent('era-sync', { detail: { ok: true, ...r } }));
    const lastReload = Number(sessionStorage.getItem('era.cloud.reload') || 0);
    if (r.changed && Date.now() - lastReload > 8000) { sessionStorage.setItem('era.cloud.reload', String(Date.now())); location.reload(); }
    return r;
  } catch (e) {
    if (e.status === 401) cloudLogout(role);
    window.dispatchEvent(new CustomEvent('era-sync', { detail: { ok: false, why: e.why || 'net' } }));
    return null;
  }
}

// --- MEB soruları (sınıf içi; sunucu /meb/* yalnız oturumla verir)
const anyTok = () => tok('student') || tok('teacher') || tok('parent');
/** MEB soru dizini ya da null (oturum yok / bulut kapalı / henüz yüklenmedi). */
export async function mebIndex() {
  const t = anyTok(); if (!t) return null;
  try { const r = await fetch('/meb/index.json', { headers: { authorization: `Bearer ${t}` } }); return r.ok ? await r.json() : null; } catch { return null; }
}
/** Soru görselini oturumla indirip blob adresi verir. */
export async function mebImage(path) {
  const t = anyTok(); if (!t) return null;
  const r = await fetch(`/meb/${path}`, { headers: { authorization: `Bearer ${t}` } });
  return r.ok ? URL.createObjectURL(await r.blob()) : null;
}
