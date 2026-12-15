/**
 * Öğrenci oturumu (cihazda). Giriş ekranı numaradan türetilmiş bir oturum kimliği yazar (numaranın kendisi değil);
 * her öğrencinin kayıtları ayrı IndexedDB'de tutulur, böylece aynı tablette birden çok öğrenci karışmaz.
 * Görünen ad yalnız bu cihazda durur: depoya, loga veya ağa gitmez. Öğrenme kayıtları takma kimlikle (UUID) kalır.
 * Oturum yoksa eski tek-profil davranışı aynen sürer (geriye dönük uyumlu).
 */
export const SESSION_KEY = 'era.session';
export const nameKey = (sid: string) => `era.name.${sid}`;

function ls(): Storage | null {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

/** Geçerli oturum kimliği (16 onaltılık karakter) ya da null. */
export function sessionId(store: Storage | null = ls()): string | null {
  const v = store?.getItem(SESSION_KEY) ?? null;
  return v && /^[0-9a-f]{16}$/.test(v) ? v : null;
}

/** Oturuma göre veritabanı adı; oturum yoksa varsayılan ad. */
export function dbNameFor(sid: string | null, base: string): string {
  return sid ? `${base}-${sid}` : base;
}

/** Öğrencinin bu cihazda yazdığı görünen ad (en çok 24 karakter) ya da null. */
export function displayName(sid: string | null, store: Storage | null = ls()): string | null {
  if (!sid) return null;
  const v = store?.getItem(nameKey(sid))?.trim();
  return v ? v.slice(0, 24) : null;
}

/** Öğrencinin Ayarlar ekranında hazır listeden seçtiği takma ad (en çok 24 karakter) ya da null. */
export function nickname(sid: string | null, store: Storage | null = ls()): string | null {
  if (!sid) return null;
  const v = store?.getItem(`era.nick.${sid}`)?.trim();
  return v ? v.slice(0, 24) : null;
}
