import { DB_NAME, openStore, type Store } from './storage';
import { dbNameFor, sessionId } from './session';

let store: Promise<Store> | null = null;
/** Uygulama boyunca tek IndexedDB bağlantısı; giriş yapan öğrencinin kendi veritabanı (oturum yoksa varsayılan). */
export function getStore(): Promise<Store> {
  store ??= openStore(dbNameFor(sessionId(), DB_NAME));
  return store;
}
