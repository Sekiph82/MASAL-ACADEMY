import { openStore, type Store } from './storage';

let store: Promise<Store> | null = null;
/** Uygulama boyunca tek IndexedDB bağlantısı. */
export function getStore(): Promise<Store> {
  store ??= openStore();
  return store;
}
