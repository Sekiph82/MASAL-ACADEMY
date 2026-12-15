// ERA Academy — öğrenci kimlik kontrolü (cihazda, çevrimdışı). Giriş ekranı ve öğretmen paneli (Öğrenci Ekle) ortak kullanır.
// Kural (sahip kararı): giriş TC kimlik no ile, şifre TC'nin son 6 hanesi.
// Gizlilik: TC hiçbir yerde açık tutulmaz/gönderilmez; yalnız tuzlu, yinelenen SHA-256 karmasından türeyen oturum kimliği saklanır.
// Sınır: kişinin gerçekten var olduğu yalnız NVİ KPS ile (kurumsal yetki) doğrulanabilir; burada biçim + öğretmen listesi denetlenir.

/** TC kimlik no biçim ve kontrol haneleri. */
export function tcValid(tc) {
  if (!/^[1-9][0-9]{10}$/.test(tc)) return false;
  const d = [...tc].map(Number);
  const odd = d[0] + d[2] + d[4] + d[6] + d[8];
  const even = d[1] + d[3] + d[5] + d[7];
  const d10 = (((odd * 7 - even) % 10) + 10) % 10;
  const d11 = d.slice(0, 10).reduce((a, b) => a + b, 0) % 10;
  return d[9] === d10 && d[10] === d11;
}

/** Şifre kuralı: TC'nin son 6 hanesi. */
export const pwMatches = (tc, pw) => pw === tc.slice(5);

// --- SHA-256 (saf JS; http üzerinden LAN'da crypto.subtle olmadığı için) ---
const K = new Uint32Array([0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2]);
export function sha256(bytes) {
  const l = bytes.length, n = ((l + 9 + 63) >> 6) << 6, m = new Uint8Array(n);
  m.set(bytes); m[l] = 0x80; const dv = new DataView(m.buffer);
  dv.setUint32(n - 4, (l * 8) >>> 0); dv.setUint32(n - 8, Math.floor((l * 8) / 2 ** 32));
  const h = new Uint32Array([0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19]);
  const w = new Uint32Array(64);
  for (let o = 0; o < n; o += 64) {
    for (let i = 0; i < 16; i++) w[i] = dv.getUint32(o + i * 4);
    for (let i = 16; i < 64; i++) {
      const a = w[i - 15], b = w[i - 2];
      const s0 = ((a >>> 7) | (a << 25)) ^ ((a >>> 18) | (a << 14)) ^ (a >>> 3);
      const s1 = ((b >>> 17) | (b << 15)) ^ ((b >>> 19) | (b << 13)) ^ (b >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }
    let [A, B, C, D, E, F, G, H] = h;
    for (let i = 0; i < 64; i++) {
      const S1 = ((E >>> 6) | (E << 26)) ^ ((E >>> 11) | (E << 21)) ^ ((E >>> 25) | (E << 7));
      const t1 = (H + S1 + ((E & F) ^ (~E & G)) + K[i] + w[i]) >>> 0;
      const S0 = ((A >>> 2) | (A << 30)) ^ ((A >>> 13) | (A << 19)) ^ ((A >>> 22) | (A << 10));
      const t2 = (S0 + ((A & B) ^ (A & C) ^ (B & C))) >>> 0;
      H = G; G = F; F = E; E = (D + t1) >>> 0; D = C; C = B; B = A; A = (t1 + t2) >>> 0;
    }
    h[0] += A; h[1] += B; h[2] += C; h[3] += D; h[4] += E; h[5] += F; h[6] += G; h[7] += H;
  }
  const out = new Uint8Array(32); const od = new DataView(out.buffer);
  for (let i = 0; i < 8; i++) od.setUint32(i * 4, h[i]);
  return out;
}
const enc = new TextEncoder();
const hex = (b) => [...b].map((x) => x.toString(16).padStart(2, '0')).join('');

/** Oturum kimliği: TC'den tuzlu ve 5000 kez yinelenen SHA-256 → ilk 16 onaltılık karakter. TC geri çıkarılamaz. */
export const ITER = 5000;
export function studentId(tc) {
  let b = sha256(enc.encode(`era-academy/ogrenci/v1:${tc}`));
  const pep = enc.encode('era-academy/pepper/v1');
  for (let i = 0; i < ITER; i++) { const m = new Uint8Array(b.length + pep.length); m.set(b); m.set(pep, b.length); b = sha256(m); }
  return hex(b).slice(0, 16);
}

/** Öğretmen listesi (Öğrenci Ekle bu biçimde yazar): localStorage 'era.roster' = [studentId, ...]; ad: 'era.name.<id>'. */
export const ROSTER_KEY = 'era.roster';
export function rosterOf(store = globalThis.localStorage) {
  try { const v = JSON.parse(store.getItem(ROSTER_KEY) || 'null'); return Array.isArray(v) ? v : null; } catch { return null; }
}
/** Öğretmen paneli için: öğrenciyi listeye ekler (TC'nin kendisi saklanmaz). */
export function addStudent(tc, name, store = globalThis.localStorage) {
  if (!tcValid(tc)) throw new Error('TC kimlik numarası geçersiz');
  const id = studentId(tc); const list = rosterOf(store) || [];
  if (!list.includes(id)) list.push(id);
  store.setItem(ROSTER_KEY, JSON.stringify(list)); store.setItem(`era.name.${id}`, String(name).trim().slice(0, 40));
  return id;
}

/** Giriş denetimi. Sonuç: { ok, id } ya da { ok:false, why }. */
export function checkLogin(tc, pw, store = globalThis.localStorage) {
  if (!tc) return { ok: false, why: 'tc-empty' };
  if (!tcValid(tc)) return { ok: false, why: 'tc-invalid' };
  if (!pw) return { ok: false, why: 'pw-empty' };
  if (!pwMatches(tc, pw)) return { ok: false, why: 'pw-wrong' };
  const id = studentId(tc); const list = rosterOf(store);
  if (list && !list.includes(id)) return { ok: false, why: 'not-in-roster' };
  return { ok: true, id, inRoster: !!list };
}

// ── Veli erişimi (öğrenciden ayrı yetkilendirilir; CLAUDE.md kural 5) ──
// Öğretmen öğrenci başına tek kullanımlık 8 karakterli veli kodu verir ('era.parent.<id>': yalnız tuzlu özet saklanır).
// Veli ilk girişte çocuğun TC'si + veli kodu ile girer ve kendi 6 haneli PIN'ini belirler; kod geçersizleşir.
// Sonraki girişler TC + veli PIN'i. 5 hatalı denemede 5 dakika kilit. Öğrencinin şifresi (TC son 6) veli paneli açmaz.
const CODE_ABC = 'ABCDEFGHJKLMNPRSTUVYZ23456789';
const PKEY = (id) => `era.parent.${id}`;
const slow = (s, salt) => { let b = sha256(enc.encode(`era-veli/v1:${salt}:${s}`)); for (let i = 0; i < 3000; i++) b = sha256(b); return hex(b); };
const rndHex = () => hex(globalThis.crypto.getRandomValues(new Uint8Array(16)));
const readP = (id, store) => { try { return JSON.parse(store.getItem(PKEY(id)) || 'null'); } catch { return null; } };
export function issueParentCode(id, store = globalThis.localStorage) {
  const r = globalThis.crypto.getRandomValues(new Uint8Array(8));
  const code = [...r].map((x) => CODE_ABC[x % CODE_ABC.length]).join('');
  const salt = rndHex(); store.setItem(PKEY(id), JSON.stringify({ salt, code: slow(code, salt), pin: null, fail: 0, until: 0 }));
  return code;
}
export const parentState = (id, store = globalThis.localStorage) => { const p = readP(id, store); return !p ? 'none' : p.pin ? 'active' : 'code'; };
/** Sonuç: { ok, id, needPin } ya da { ok:false, why: tc-invalid | not-in-roster | no-access | locked | wrong, wait? } */
export function parentLogin(tc, secret, store = globalThis.localStorage, now = Date.now()) {
  if (!tcValid(tc)) return { ok: false, why: 'tc-invalid' };
  const id = studentId(tc); const list = rosterOf(store);
  if (!list || !list.includes(id)) return { ok: false, why: 'not-in-roster' };
  const p = readP(id, store); if (!p) return { ok: false, why: 'no-access' };
  if (p.until > now) return { ok: false, why: 'locked', wait: Math.ceil((p.until - now) / 60000) };
  const s = String(secret || '').trim().toUpperCase();
  const good = p.pin ? slow(s, p.salt) === p.pin : slow(s, p.salt) === p.code;
  if (!good) { p.fail = (p.fail || 0) + 1; if (p.fail >= 5) { p.fail = 0; p.until = now + 5 * 60000; } store.setItem(PKEY(id), JSON.stringify(p)); return { ok: false, why: 'wrong' }; }
  p.fail = 0; p.until = 0; store.setItem(PKEY(id), JSON.stringify(p));
  return { ok: true, id, needPin: !p.pin };
}
/** İlk girişten sonra veli PIN'i belirlenir; veli kodu geçersizleşir. */
export function setParentPin(id, pin, store = globalThis.localStorage) {
  if (!/^\d{6}$/.test(pin)) return false;
  const p = readP(id, store); if (!p) return false;
  p.salt = rndHex(); p.pin = slow(pin, p.salt); p.code = null; store.setItem(PKEY(id), JSON.stringify(p)); return true;
}
/** Veli PIN'ini doğrular (PIN değiştirmek için). */
export function checkParentPin(id, pin, store = globalThis.localStorage) {
  const p = readP(id, store); return !!(p && p.pin && slow(String(pin), p.salt) === p.pin);
}
/** Veli onayı (açık rıza): veri işleme bilgilendirmesini okuyup onayladığı an. Yeni veli kodu onayı sıfırlar. */
export const CONSENT_VERSION = 1;
export function setParentConsent(id, store = globalThis.localStorage, now = Date.now()) {
  const p = readP(id, store); if (!p) return false;
  p.consent = { v: CONSENT_VERSION, at: now }; store.setItem(PKEY(id), JSON.stringify(p)); return true;
}
export const parentConsent = (id, store = globalThis.localStorage) => { const c = readP(id, store)?.consent; return c && c.v === CONSENT_VERSION ? c.at : null; };
