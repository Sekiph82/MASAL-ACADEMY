import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { Attempt, ReviewItem } from '@masal/learning-engine';

/**
 * Cihaz üzerinde çevrimdışı kayıt (IndexedDB). Kişisel veri tutulmaz: öğrenci yalnız rastgele
 * UUID takma kimlikle temsil edilir. Hiçbir veri kendiliğinden ağa gönderilmez; outbox, ileride
 * onaylı senkronizasyon (M06-T03) için idempotent kuyruktur.
 */
export const DB_NAME = 'masal-academy';
export const DB_VERSION = 1;

export interface Profile {
  key: 'self';
  learnerId: string;
  createdAt: string;
  schemaVersion: number;
  muted: boolean;
  /** Takma ad (gerçek ad değil). Yoksa learnerId'den türetilir. */
  nickname?: string;
  /** Sınıf düzeyi; MASAL-ACADEMY şu an yalnız 6. sınıf. */
  grade?: number;
}
/** Rastgele v4 UUID. crypto.randomUUID yalnız güvenli bağlamda (https/localhost) var; tablet LAN'dan http ile
 * bağlandığında yoktur, bu yüzden getRandomValues (her bağlamda var) ile üretilir. */
export function uuid(): string {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = ((b[6] ?? 0) & 0x0f) | 0x40; b[8] = ((b[8] ?? 0) & 0x3f) | 0x80;
  const h = [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}
/** Kişisel veri içermeyen, cihazda türetilen takma ad. */
export function pseudonym(learnerId: string): string {
  return `Kaşif ${learnerId.replace(/[^0-9a-f]/gi, '').slice(0, 4).toUpperCase()}`;
}
export interface GameSave {
  gameId: string;
  snapshot: unknown;
  savedAt: string;
}
export interface OutboxItem {
  /** Olayın kendi kimliği: tekrar eklemede çift kayıt oluşmaz. */
  eventId: string;
  kind: 'attempt' | 'review';
  payload: unknown;
  createdAt: string;
}

interface MasalDB extends DBSchema {
  profile: { key: string; value: Profile };
  attempts: { key: string; value: Attempt; indexes: { byLearner: string; byOutcome: string } };
  saves: { key: string; value: GameSave };
  reviews: { key: [string, string]; value: ReviewItem; indexes: { byDue: string } };
  outbox: { key: string; value: OutboxItem };
}

export type Store = Awaited<ReturnType<typeof openStore>>;

export async function openStore(name = DB_NAME, factory?: IDBFactory) {
  const open = () =>
    openDB<MasalDB>(name, DB_VERSION, {
      upgrade(db) {
        db.createObjectStore('profile', { keyPath: 'key' });
        const a = db.createObjectStore('attempts', { keyPath: 'attemptId' });
        a.createIndex('byLearner', 'learnerId');
        a.createIndex('byOutcome', 'outcomeIds', { multiEntry: true });
        db.createObjectStore('saves', { keyPath: 'gameId' });
        const r = db.createObjectStore('reviews', { keyPath: ['learnerId', 'outcomeId'] });
        r.createIndex('byDue', 'dueAt');
        db.createObjectStore('outbox', { keyPath: 'eventId' });
      },
    });
  let db: IDBPDatabase<MasalDB>;
  if (factory) {
    const prev = globalThis.indexedDB;
    (globalThis as { indexedDB: IDBFactory }).indexedDB = factory;
    try {
      db = await open();
    } finally {
      (globalThis as { indexedDB: IDBFactory }).indexedDB = prev;
    }
  } else db = await open();

  return {
    db,
    async profile(): Promise<Profile> {
      const p = await db.get('profile', 'self');
      if (p) return p;
      const created: Profile = {
        key: 'self',
        learnerId: uuid(),
        createdAt: new Date().toISOString(),
        schemaVersion: DB_VERSION,
        muted: false,
      };
      await db.put('profile', created);
      return created;
    },
    async setMuted(muted: boolean) {
      const p = await this.profile();
      await db.put('profile', { ...p, muted });
    },
    /** İdempotent: aynı attemptId ikinci kez eklenirse kayıt değişmez. */
    async addAttempt(a: Attempt): Promise<boolean> {
      const tx = db.transaction(['attempts', 'outbox'], 'readwrite');
      const exists = await tx.objectStore('attempts').get(a.attemptId);
      if (exists) {
        await tx.done;
        return false;
      }
      await tx.objectStore('attempts').put(a);
      await tx.objectStore('outbox').put({ eventId: a.attemptId, kind: 'attempt', payload: a, createdAt: a.at });
      await tx.done;
      return true;
    },
    attemptsFor(learnerId: string) {
      return db.getAllFromIndex('attempts', 'byLearner', learnerId);
    },
    async saveGame(gameId: string, snapshot: unknown) {
      await db.put('saves', { gameId, snapshot, savedAt: new Date().toISOString() });
    },
    async loadGame(gameId: string): Promise<unknown | null> {
      return (await db.get('saves', gameId))?.snapshot ?? null;
    },
    putReview(r: ReviewItem) {
      return db.put('reviews', r);
    },
    dueReviews(nowIso: string) {
      return db.getAllFromIndex('reviews', 'byDue', IDBKeyRange.upperBound(nowIso));
    },
    outbox() {
      return db.getAll('outbox');
    },
    /** Ebeveyn onaylı veri dışa aktarım (M07-T04): yalnız takma kimlikli kayıtlar. */
    async exportAll() {
      return {
        profile: await db.get('profile', 'self'),
        attempts: await db.getAll('attempts'),
        saves: await db.getAll('saves'),
        reviews: await db.getAll('reviews'),
      };
    },
    /** Tüm yerel veriyi siler (veri silme hakkı). */
    async wipe() {
      const tx = db.transaction(['profile', 'attempts', 'saves', 'reviews', 'outbox'], 'readwrite');
      await Promise.all([
        tx.objectStore('profile').clear(),
        tx.objectStore('attempts').clear(),
        tx.objectStore('saves').clear(),
        tx.objectStore('reviews').clear(),
        tx.objectStore('outbox').clear(),
      ]);
      await tx.done;
    },
    close() {
      db.close();
    },
  };
}
