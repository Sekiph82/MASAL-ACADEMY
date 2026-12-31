// ERA Academy bulut sunucusu (Cloudflare Worker + D1, ücretsiz plan).
// Uygulama dosyalarını sunar; /api/* senkron ve kimlik doğrulama. Sunucu hiçbir zaman TC, PIN ya da açık ad görmez:
// istemci gizlileri yavaş özetle "kanıt"a çevirir (sunucu tuzlu SHA-256'sını saklar); adlar istemcide AES-GCM ile şifrelenir.
// Yanlış denemede kilit (5 hata → 5 dk) sunucuda uygulanır. Oturum anahtarı rastgele; veritabanında yalnız özeti durur.

interface Env { DB: D1Database; ASSETS: Fetcher }
type Role = 'teacher' | 'student' | 'parent';
interface Sess { class_id: string; role: Role; subject: string }

const TTL: Record<Role, number> = { teacher: 12 * 3600e3, parent: 12 * 3600e3, student: 30 * 864e5 };
const MAX_CLASSES = 50, MAX_STUDENTS = 60, MAX_DOC = 400_000, MAX_PUSH = 500;
const hexRe = /^[0-9a-f]{64}$/, idRe = /^[0-9a-f]{16}$/, uuidRe = /^[0-9a-f-]{36}$/, codeRe = /^[A-Z0-9]{6}$/;
const ctRe = /^[A-Za-z0-9+/=]{16,4096}$/;

const enc = new TextEncoder();
const hex = (b: ArrayBuffer) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
const sha = async (s: string) => hex(await crypto.subtle.digest('SHA-256', enc.encode(s)));
const rnd = (n = 16) => hex(crypto.getRandomValues(new Uint8Array(n)).buffer);
const salted = (salt: string, proof: string) => sha(`${salt}:${proof}`);
/** Sabit süreli karşılaştırma */
const same = (a: string, b: string) => { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };

class Fail extends Error { constructor(public status: number, public why: string, public extra: Record<string, unknown> = {}) { super(why); } }
const need = (ok: unknown, why = 'bad-request', status = 400) => { if (!ok) throw new Fail(status, why); };
const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' },
});

async function newSession(env: Env, class_id: string, role: Role, subject: string) {
  const token = rnd(32);
  await env.DB.prepare('INSERT INTO sessions (token, class_id, role, subject, expires) VALUES (?,?,?,?,?)')
    .bind(await sha(token), class_id, role, subject, Date.now() + TTL[role]).run();
  // süresi geçenleri ara sıra temizle
  if (Math.random() < 0.05) await env.DB.prepare('DELETE FROM sessions WHERE expires < ?').bind(Date.now()).run();
  return token;
}
async function auth(env: Env, req: Request, roles: Role[]): Promise<Sess> {
  const t = (req.headers.get('authorization') || '').replace(/^Bearer /, '');
  need(/^[0-9a-f]{64}$/.test(t), 'no-session', 401);
  const s = await env.DB.prepare('SELECT class_id, role, subject, expires FROM sessions WHERE token = ?').bind(await sha(t)).first<Sess & { expires: number }>();
  need(s && s.expires > Date.now(), 'no-session', 401);
  need(roles.includes(s!.role), 'forbidden', 403);
  return s!;
}
/** Kilit + doğrulama: 5 hatalı denemede 5 dakika. */
async function verify(env: Env, table: 'classes' | 'students', id: string, row: { fails: number; lock_until: number }, good: boolean) {
  const now = Date.now();
  if (row.lock_until > now) throw new Fail(429, 'locked', { wait: Math.ceil((row.lock_until - now) / 60000) });
  if (!good) {
    const f = row.fails + 1, lock = f >= 5 ? now + 5 * 60000 : 0;
    await env.DB.prepare(`UPDATE ${table} SET fails = ?, lock_until = ? WHERE id = ?`).bind(f >= 5 ? 0 : f, lock, id).run();
    throw new Fail(401, 'wrong', { left: f >= 5 ? 0 : 5 - f });
  }
  if (row.fails) await env.DB.prepare(`UPDATE ${table} SET fails = 0, lock_until = 0 WHERE id = ?`).bind(id).run();
}

// ---------- öğretmen
async function teacherCreate(env: Env, b: any) {
  need(uuidRe.test(b.id) && codeRe.test(b.code) && hexRe.test(b.proof) && hexRe.test(b.rproof));
  need(ctRe.test(b.wrapPin) && ctRe.test(b.wrapRec) && ctRe.test(b.nameCt) && typeof b.label === 'string' && b.label.length <= 20);
  const n = await env.DB.prepare('SELECT COUNT(*) AS n FROM classes').first<{ n: number }>();
  need((n?.n || 0) < MAX_CLASSES, 'full', 403);
  const ts = rnd(), rs = rnd();
  try {
    await env.DB.prepare('INSERT INTO classes (id, code, label, t_salt, t_hash, r_salt, r_hash, wrap_pin, wrap_rec, name_ct, created) VALUES (?,?,?,?,?,?,?,?,?,?,?)')
      .bind(b.id, b.code, b.label, ts, await salted(ts, b.proof), rs, await salted(rs, b.rproof), b.wrapPin, b.wrapRec, b.nameCt, Date.now()).run();
  } catch { throw new Fail(409, 'exists'); }
  return { token: await newSession(env, b.id, 'teacher', b.id) };
}
const classByCode = async (env: Env, code: string) => {
  need(codeRe.test(code), 'bad-code');
  const c = await env.DB.prepare('SELECT * FROM classes WHERE code = ?').bind(code).first<any>();
  need(c, 'no-class', 404); return c;
};
async function teacherLogin(env: Env, b: any) {
  const c = await classByCode(env, String(b.code || '').toUpperCase());
  if (!b.proof) return { id: c.id }; // 1. adım: sınıf kimliği (gizli değil; kanıt bundan türetilir)
  need(hexRe.test(b.proof));
  await verify(env, 'classes', c.id, c, same(await salted(c.t_salt, b.proof), c.t_hash));
  return { token: await newSession(env, c.id, 'teacher', c.id), id: c.id, label: c.label, wrapPin: c.wrap_pin, nameCt: c.name_ct };
}
async function teacherRecover(env: Env, b: any) {
  const c = await classByCode(env, String(b.code || '').toUpperCase());
  if (!b.rproof) return { id: c.id, wrapRec: null };
  need(hexRe.test(b.rproof));
  await verify(env, 'classes', c.id, c, same(await salted(c.r_salt, b.rproof), c.r_hash));
  if (!b.proof) return { id: c.id, wrapRec: c.wrap_rec }; // kurtarma kodu doğru: anahtarı aç, yeni PIN gönder
  need(hexRe.test(b.proof) && hexRe.test(b.newRproof) && ctRe.test(b.wrapPin) && ctRe.test(b.wrapRec));
  const ts = rnd(), rs = rnd();
  await env.DB.prepare('UPDATE classes SET t_salt=?, t_hash=?, r_salt=?, r_hash=?, wrap_pin=?, wrap_rec=? WHERE id=?')
    .bind(ts, await salted(ts, b.proof), rs, await salted(rs, b.newRproof), b.wrapPin, b.wrapRec, c.id).run();
  await env.DB.prepare("DELETE FROM sessions WHERE class_id = ? AND role = 'teacher'").bind(c.id).run();
  return { token: await newSession(env, c.id, 'teacher', c.id), id: c.id, label: c.label, nameCt: c.name_ct };
}
async function teacherUpdate(env: Env, s: Sess, b: any) {
  if (b.proof) { need(hexRe.test(b.proof) && ctRe.test(b.wrapPin)); const ts = rnd(); await env.DB.prepare('UPDATE classes SET t_salt=?, t_hash=?, wrap_pin=? WHERE id=?').bind(ts, await salted(ts, b.proof), b.wrapPin, s.class_id).run(); }
  if (b.rproof) { need(hexRe.test(b.rproof) && ctRe.test(b.wrapRec)); const rs = rnd(); await env.DB.prepare('UPDATE classes SET r_salt=?, r_hash=?, wrap_rec=? WHERE id=?').bind(rs, await salted(rs, b.rproof), b.wrapRec, s.class_id).run(); }
  if (b.nameCt) { need(ctRe.test(b.nameCt)); await env.DB.prepare('UPDATE classes SET name_ct=? WHERE id=?').bind(b.nameCt, s.class_id).run(); }
  return { ok: true };
}
async function roster(env: Env, s: Sess) {
  const r = await env.DB.prepare('SELECT id, name_t, p_state, p_consent, created FROM students WHERE class_id = ? ORDER BY created').bind(s.class_id).all();
  return { students: r.results };
}
async function studentAdd(env: Env, s: Sess, b: any) {
  need(idRe.test(b.id) && hexRe.test(b.proof) && ctRe.test(b.nameT) && ctRe.test(b.nameS));
  const n = await env.DB.prepare('SELECT COUNT(*) AS n FROM students WHERE class_id = ?').bind(s.class_id).first<{ n: number }>();
  need((n?.n || 0) < MAX_STUDENTS, 'full', 403);
  const other = await env.DB.prepare('SELECT class_id FROM students WHERE id = ?').bind(b.id).first<{ class_id: string }>();
  need(!other || other.class_id === s.class_id, 'other-class', 409);
  const ss = rnd();
  await env.DB.prepare(`INSERT INTO students (id, class_id, s_salt, s_hash, name_t, name_s, created) VALUES (?,?,?,?,?,?,?)
    ON CONFLICT(id) DO UPDATE SET s_salt=excluded.s_salt, s_hash=excluded.s_hash, name_t=excluded.name_t, name_s=excluded.name_s`)
    .bind(b.id, s.class_id, ss, await salted(ss, b.proof), b.nameT, b.nameS, Date.now()).run();
  return { ok: true };
}
async function studentRemove(env: Env, s: Sess, b: any) {
  need(idRe.test(b.id));
  await env.DB.batch([
    env.DB.prepare('DELETE FROM students WHERE id = ? AND class_id = ?').bind(b.id, s.class_id),
    env.DB.prepare('DELETE FROM docs WHERE owner = ? AND class_id = ?').bind(b.id, s.class_id),
    env.DB.prepare('DELETE FROM sessions WHERE subject = ? AND class_id = ?').bind(b.id, s.class_id),
  ]);
  return { ok: true };
}
async function parentCode(env: Env, s: Sess, b: any) {
  need(idRe.test(b.id) && hexRe.test(b.proof));
  const ps = rnd();
  const r = await env.DB.prepare("UPDATE students SET p_state='code', p_salt=?, p_hash=?, p_consent=NULL WHERE id=? AND class_id=?")
    .bind(ps, await salted(ps, b.proof), b.id, s.class_id).run();
  need(r.meta.changes, 'no-student', 404);
  await env.DB.prepare("DELETE FROM sessions WHERE subject = ? AND role = 'parent'").bind(b.id).run();
  return { ok: true };
}

// ---------- öğrenci ve veli
const studentRow = async (env: Env, id: string) => {
  need(idRe.test(id), 'bad-id');
  const r = await env.DB.prepare('SELECT * FROM students WHERE id = ?').bind(id).first<any>();
  need(r, 'not-in-roster', 404); return r;
};
async function studentLogin(env: Env, b: any) {
  const r = await studentRow(env, b.id); need(hexRe.test(b.proof));
  await verify(env, 'students', r.id, r, same(await salted(r.s_salt, b.proof), r.s_hash));
  return { token: await newSession(env, r.class_id, 'student', r.id), nameS: r.name_s };
}
async function parentLogin(env: Env, b: any) {
  const r = await studentRow(env, b.id); need(hexRe.test(b.proof));
  need(r.p_state !== 'none' && r.p_hash, 'no-access', 403);
  await verify(env, 'students', r.id, r, same(await salted(r.p_salt, b.proof), r.p_hash));
  if (r.p_state === 'code') { // ilk giriş: onay + PIN aynı istekte; kod geçersizleşir
    if (!b.pinProof) return { needPin: true };
    need(hexRe.test(b.pinProof) && b.consent === 1, 'consent');
    const ps = rnd();
    await env.DB.prepare("UPDATE students SET p_state='active', p_salt=?, p_hash=?, p_consent=? WHERE id=?").bind(ps, await salted(ps, b.pinProof), Date.now(), r.id).run();
  }
  return { token: await newSession(env, r.class_id, 'parent', r.id), nameS: r.name_s, consent: r.p_consent || Date.now() };
}
async function parentPin(env: Env, s: Sess, b: any) {
  need(hexRe.test(b.pinProof)); const ps = rnd();
  await env.DB.prepare('UPDATE students SET p_salt=?, p_hash=? WHERE id=?').bind(ps, await salted(ps, b.pinProof), s.subject).run();
  return { ok: true };
}

// ---------- senkron: anahtar/değer belgeleri. owner = 'class' (öğretmen) ya da öğrenci kimliği.
const keyRe = /^[a-z.]+(:[\w.~|%@-]{1,160})?$/;
function canWrite(s: Sess, owner: string, k: string) {
  if (s.role === 'teacher') return owner === 'class' || (idRe.test(owner) && k.startsWith('t.')); // öğretmenin öğrenciye notu
  if (s.role === 'student') return owner === s.subject && !k.startsWith('t.') && !k.startsWith('veli.');
  return owner === s.subject && k.startsWith('veli.');
}
async function sync(env: Env, s: Sess, b: any) {
  const push: any[] = Array.isArray(b.push) ? b.push : [];
  need(push.length <= MAX_PUSH, 'too-many');
  const now = Date.now(), stmts: D1PreparedStatement[] = [];
  if (s.role === 'teacher' && push.some((p) => p.owner !== 'class')) {
    const ids = new Set(((await roster(env, s)).students as any[]).map((x) => x.id));
    need(push.every((p) => p.owner === 'class' || ids.has(p.owner)), 'forbidden', 403);
  }
  for (const p of push) {
    need(typeof p.owner === 'string' && typeof p.k === 'string' && keyRe.test(p.k), 'bad-key');
    need(canWrite(s, p.owner, p.k), 'forbidden', 403);
    const v = p.v == null ? null : JSON.stringify(p.v);
    need(!v || v.length <= MAX_DOC, 'too-big', 413);
    stmts.push(env.DB.prepare('INSERT INTO docs (class_id, owner, k, v, updated) VALUES (?,?,?,?,?) ON CONFLICT(class_id, owner, k) DO UPDATE SET v=excluded.v, updated=excluded.updated')
      .bind(s.class_id, p.owner, p.k, v, now));
  }
  if (stmts.length) await env.DB.batch(stmts);
  const since = Number(b.since) || 0;
  const q = s.role === 'teacher'
    ? env.DB.prepare('SELECT owner, k, v, updated FROM docs WHERE class_id = ? AND updated > ? ORDER BY updated LIMIT 2000').bind(s.class_id, since)
    : env.DB.prepare("SELECT owner, k, v, updated FROM docs WHERE class_id = ? AND (owner = ? OR (owner = 'class' AND k IN ('tasks','duyuru','events','rewards'))) AND updated > ? ORDER BY updated LIMIT 2000").bind(s.class_id, s.subject, since);
  let rows = (await q.all()).results as any[];
  // Bir gönderimin bütün satırları aynı saati taşır. Sayfa o grubun ortasında biterse grup sonraki sayfaya bırakılır; yoksa kalanı hiç inmez.
  const more = rows.length === 2000, end = more ? rows[rows.length - 1].updated : now;
  const whole = more ? rows.filter((r) => r.updated < end) : rows, cut = whole.length > 0;
  if (cut) rows = whole;
  const pull = rows.filter((r) => s.role !== 'parent' || !r.k.startsWith('t.')).map((r) => ({ owner: r.owner, k: r.k, v: r.v == null ? null : JSON.parse(r.v), u: r.updated }));
  const extra = s.role === 'teacher' ? await roster(env, s) : {};
  return { pull, now: more && cut ? end - 1 : end, more, ...extra };
}

const routes: Record<string, (env: Env, req: Request, b: any) => Promise<unknown>> = {
  'teacher/create': (e, _r, b) => teacherCreate(e, b),
  'teacher/login': (e, _r, b) => teacherLogin(e, b),
  'teacher/recover': (e, _r, b) => teacherRecover(e, b),
  'teacher/update': async (e, r, b) => teacherUpdate(e, await auth(e, r, ['teacher']), b),
  'class/roster': async (e, r) => roster(e, await auth(e, r, ['teacher'])),
  'class/student': async (e, r, b) => studentAdd(e, await auth(e, r, ['teacher']), b),
  'class/remove': async (e, r, b) => studentRemove(e, await auth(e, r, ['teacher']), b),
  'class/parent-code': async (e, r, b) => parentCode(e, await auth(e, r, ['teacher']), b),
  'student/login': (e, _r, b) => studentLogin(e, b),
  'parent/login': (e, _r, b) => parentLogin(e, b),
  'parent/pin': async (e, r, b) => parentPin(e, await auth(e, r, ['parent']), b),
  sync: async (e, r, b) => sync(e, await auth(e, r, ['teacher', 'student', 'parent']), b),
  logout: async (e, r) => { const t = (r.headers.get('authorization') || '').replace(/^Bearer /, ''); if (t) await e.DB.prepare('DELETE FROM sessions WHERE token = ?').bind(await sha(t)).run(); return { ok: true }; },
};

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url);
    // MEB soruları (sahibin kararıyla yalnız sınıf içi kullanım): giriş yapmış öğrenci/öğretmen/veli görebilir, herkese açık değil
    if (url.pathname.startsWith('/meb/')) {
      if (req.method !== 'GET') return json({ ok: false, why: 'method' }, 405);
      try { await auth(env, req, ['teacher', 'student', 'parent']); } catch (e) { return json({ ok: false, why: e instanceof Fail ? e.why : 'no-session' }, 401); }
      const r = await env.ASSETS.fetch(req);
      const h = new Headers(r.headers); h.set('cache-control', 'private, max-age=86400'); h.set('x-robots-tag', 'noindex');
      return new Response(r.body, { status: r.status, headers: h });
    }
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(req);
    const name = url.pathname.slice(5);
    if (name === 'ping') return json({ ok: true, v: 1 });
    const fn = routes[name];
    if (!fn) return json({ ok: false, why: 'not-found' }, 404);
    if (req.method !== 'POST') return json({ ok: false, why: 'method' }, 405);
    // yalnız aynı köken (tarayıcı CSRF koruması); gövde en çok 1 MB
    const origin = req.headers.get('origin'); if (origin && origin !== url.origin) return json({ ok: false, why: 'origin' }, 403);
    if (Number(req.headers.get('content-length') || 0) > 1_000_000) return json({ ok: false, why: 'too-big' }, 413);
    try {
      const b = await req.json().catch(() => ({}));
      return json({ ok: true, ...(await fn(env, req, b) as object) });
    } catch (e) {
      if (e instanceof Fail) return json({ ok: false, why: e.why, ...e.extra }, e.status);
      return json({ ok: false, why: 'server' }, 500);
    }
  },
};
