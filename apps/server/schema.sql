-- ERA Academy bulut senkron şeması (Cloudflare D1). Kişisel veri: yalnız şifreli ad (istemcide AES-GCM); TC hiç gelmez.
CREATE TABLE IF NOT EXISTS classes (
  id TEXT PRIMARY KEY, code TEXT UNIQUE NOT NULL, label TEXT NOT NULL,
  t_salt TEXT NOT NULL, t_hash TEXT NOT NULL, r_salt TEXT NOT NULL, r_hash TEXT NOT NULL,
  wrap_pin TEXT NOT NULL, wrap_rec TEXT NOT NULL, name_ct TEXT NOT NULL,
  fails INTEGER NOT NULL DEFAULT 0, lock_until INTEGER NOT NULL DEFAULT 0, created INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS students (
  id TEXT PRIMARY KEY, class_id TEXT NOT NULL, s_salt TEXT NOT NULL, s_hash TEXT NOT NULL,
  name_t TEXT NOT NULL, name_s TEXT NOT NULL,
  p_state TEXT NOT NULL DEFAULT 'none', p_salt TEXT, p_hash TEXT, p_consent INTEGER,
  fails INTEGER NOT NULL DEFAULT 0, lock_until INTEGER NOT NULL DEFAULT 0, created INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS students_class ON students(class_id);
CREATE TABLE IF NOT EXISTS docs (
  class_id TEXT NOT NULL, owner TEXT NOT NULL, k TEXT NOT NULL, v TEXT, updated INTEGER NOT NULL,
  PRIMARY KEY (class_id, owner, k)
);
CREATE INDEX IF NOT EXISTS docs_updated ON docs(class_id, updated);
CREATE TABLE IF NOT EXISTS sessions (
  token TEXT PRIMARY KEY, class_id TEXT NOT NULL, role TEXT NOT NULL, subject TEXT NOT NULL, expires INTEGER NOT NULL
);
