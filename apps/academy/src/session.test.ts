import { describe, expect, it } from 'vitest';
import { dbNameFor, displayName, givenNames, nameKey, SESSION_KEY, sessionId } from './session';

function mem(init: Record<string, string> = {}): Storage {
  const m = new Map(Object.entries(init));
  return {
    get length() { return m.size; },
    clear: () => m.clear(),
    getItem: (k) => m.get(k) ?? null,
    key: (i) => [...m.keys()][i] ?? null,
    removeItem: (k) => void m.delete(k),
    setItem: (k, v) => void m.set(k, String(v)),
  };
}

describe('öğrenci oturumu', () => {
  it('oturum yoksa eski tek veritabanı adı korunur', () => {
    expect(sessionId(mem())).toBeNull();
    expect(dbNameFor(null, 'masal-academy')).toBe('masal-academy');
  });
  it('her öğrenci kendi veritabanını kullanır', () => {
    const s = mem({ [SESSION_KEY]: '0123456789abcdef' });
    expect(dbNameFor(sessionId(s), 'masal-academy')).toBe('masal-academy-0123456789abcdef');
  });
  it('geçersiz oturum değeri yok sayılır', () => {
    expect(sessionId(mem({ [SESSION_KEY]: '1234' }))).toBeNull();
  });
  it('görünen ad yalnız o oturuma aittir ve 24 karakterle sınırlıdır', () => {
    const sid = '0123456789abcdef';
    const s = mem({ [nameKey(sid)]: '  Çok Uzun Bir Öğrenci Adı Soyadı  ' });
    expect(displayName(sid, s)).toBe('Çok Uzun Bir Öğrenci Adı'.slice(0, 24));
    expect(displayName('fedcba9876543210', s)).toBeNull();
  });
  it('oyuna yalnız ad gider: iki adı varsa ikisi, soyadı asla', () => {
    const sid = '0123456789abcdef', of = (v: string) => givenNames(sid, mem({ [nameKey(sid)]: v }));
    expect(of('Deneme Öğrenci')).toBe('Deneme');
    expect(of('  Deneme  İkinci   Öğrenci ')).toBe('Deneme İkinci');
    expect(of('Deneme')).toBe('Deneme');
    expect(of('   ')).toBeNull();
    expect(givenNames(null, mem({}))).toBeNull();
    expect(givenNames('fedcba9876543210', mem({ [nameKey(sid)]: 'Deneme Öğrenci' }))).toBeNull();
  });
});

import { uuid } from './storage';
describe('uuid', () => {
  it('randomUUID yokken (http) de geçerli v4 üretir', () => {
    const orig = crypto.randomUUID;
    Object.defineProperty(crypto, 'randomUUID', { value: undefined, configurable: true });
    try {
      expect(uuid()).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    } finally {
      Object.defineProperty(crypto, 'randomUUID', { value: orig, configurable: true });
    }
  });
});
