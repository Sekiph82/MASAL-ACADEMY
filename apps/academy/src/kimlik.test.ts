import { describe, expect, it } from 'vitest';
// @ts-expect-error — public/ altındaki saf JS modülü
import { addStudent, checkLogin, sha256, studentId, tcValid } from '../public/giris/kimlik.js';

function mem(): Storage {
  const m = new Map<string, string>();
  return { get length() { return m.size; }, clear: () => m.clear(), getItem: (k) => m.get(k) ?? null,
    key: (i) => [...m.keys()][i] ?? null, removeItem: (k) => void m.delete(k), setItem: (k, v) => void m.set(k, String(v)) };
}
// Algoritmaya uyan, gerçek kişiye ait olmayan deneme numarası üret (ilk 9 hane seçilir, kontrol haneleri hesaplanır)
function fakeTc(nine: string): string {
  const d = [...nine].map(Number);
  const d10 = ((((d[0] + d[2] + d[4] + d[6] + d[8]) * 7 - (d[1] + d[3] + d[5] + d[7])) % 10) + 10) % 10;
  const d11 = (d.reduce((a, b) => a + b, 0) + d10) % 10;
  return nine + d10 + d11;
}

describe('TC kimlik kontrolü', () => {
  const tc = fakeTc('100000001');
  it('kontrol haneleri doğru numarayı kabul eder', () => expect(tcValid(tc)).toBe(true));
  it('tek hane değişince reddeder', () => expect(tcValid(tc.slice(0, 10) + ((Number(tc[10]) + 1) % 10))).toBe(false));
  it('0 ile başlayan ve 11 hane olmayanı reddeder', () => {
    expect(tcValid('0' + tc.slice(1))).toBe(false);
    expect(tcValid(tc.slice(0, 10))).toBe(false);
  });
  it('sha256 bilinen değeri verir', () => {
    const h = [...sha256(new TextEncoder().encode('abc'))].map((x: number) => x.toString(16).padStart(2, '0')).join('');
    expect(h).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
  });
  it('oturum kimliği TC içermez ve kararlıdır', () => {
    const id = studentId(tc);
    expect(id).toMatch(/^[0-9a-f]{16}$/); expect(id).toBe(studentId(tc)); expect(id.includes(tc.slice(-6))).toBe(false);
  });
  it('şifre son 6 hane olmalı; liste varsa listede olmalı', () => {
    const s = mem();
    expect(checkLogin(tc, '123456', s)).toMatchObject({ ok: false, why: 'pw-wrong' });
    expect(checkLogin(tc, tc.slice(5), s)).toMatchObject({ ok: true, inRoster: false });
    addStudent(fakeTc('200000002'), 'Başka Öğrenci', s);
    expect(checkLogin(tc, tc.slice(5), s)).toMatchObject({ ok: false, why: 'not-in-roster' });
    const id = addStudent(tc, 'Deneme Öğrenci', s);
    expect(checkLogin(tc, tc.slice(5), s)).toMatchObject({ ok: true, id, inRoster: true });
    expect(s.getItem(`era.name.${id}`)).toBe('Deneme Öğrenci');
    expect(JSON.stringify([...Array(s.length)].map((_, i) => s.getItem(s.key(i)!)))).not.toContain(tc);
  });
});
