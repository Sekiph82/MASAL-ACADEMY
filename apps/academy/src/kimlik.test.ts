import { describe, expect, it } from 'vitest';
// @ts-expect-error — public/ altındaki saf JS modülü
import { addStudent, checkLogin, checkParentPin, issueParentCode, parentConsent, parentLogin, parentState, setParentConsent, setParentPin, sha256, studentId, tcValid } from '../public/giris/kimlik.js';

function mem(): Storage {
  const m = new Map<string, string>();
  return { get length() { return m.size; }, clear: () => m.clear(), getItem: (k) => m.get(k) ?? null,
    key: (i) => [...m.keys()][i] ?? null, removeItem: (k) => void m.delete(k), setItem: (k, v) => void m.set(k, String(v)) };
}
// Algoritmaya uyan, gerçek kişiye ait olmayan deneme numarası üret (ilk 9 hane seçilir, kontrol haneleri hesaplanır)
function fakeTc(nine: string): string {
  const d = [...nine].map(Number);
  const d10 = (((((d[0] ?? 0) + (d[2] ?? 0) + (d[4] ?? 0) + (d[6] ?? 0) + (d[8] ?? 0)) * 7 - ((d[1] ?? 0) + (d[3] ?? 0) + (d[5] ?? 0) + (d[7] ?? 0))) % 10) + 10) % 10;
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

describe('veli erişimi', () => {
  const tc = fakeTc('100000001');
  it('kod verilmeden ve listede olmayan çocukta açılmaz', () => {
    const s = mem();
    expect(parentLogin(tc, 'X', s).why).toBe('not-in-roster');
    addStudent(tc, 'Deneme', s);
    expect(parentLogin(tc, 'X', s).why).toBe('no-access');
  });
  it('veli kodu → PIN belirleme → kod geçersiz, PIN çalışır; öğrenci şifresi açmaz', () => {
    const s = mem(); const id = addStudent(tc, 'Deneme', s);
    const code = issueParentCode(id, s);
    expect(code).toMatch(/^[A-Z2-9]{8}$/);
    expect(parentState(id, s)).toBe('code');
    expect(parentLogin(tc, tc.slice(5), s).ok).toBe(false);
    const r = parentLogin(tc, code.toLowerCase(), s);
    expect(r).toMatchObject({ ok: true, id, needPin: true });
    expect(setParentPin(id, '482913', s)).toBe(true);
    expect(parentState(id, s)).toBe('active');
    expect(parentLogin(tc, code, s).ok).toBe(false);
    expect(parentLogin(tc, '482913', s)).toMatchObject({ ok: true, needPin: false });
    expect(checkParentPin(id, '482913', s)).toBe(true);
    expect(checkParentPin(id, '000000', s)).toBe(false);
    expect(JSON.stringify([...Array(s.length)].map((_, i) => s.getItem(s.key(i)!)))).not.toContain(tc);
  });
  it('5 hatalı denemede 5 dakika kilitlenir', () => {
    const s = mem(); const id = addStudent(tc, 'Deneme', s); issueParentCode(id, s);
    for (let i = 0; i < 5; i++) parentLogin(tc, 'YANLIS00', s, 1000);
    expect(parentLogin(tc, 'YANLIS00', s, 2000)).toMatchObject({ ok: false, why: 'locked' });
    expect(parentLogin(tc, 'YANLIS00', s, 1000 + 5 * 60000 + 1).why).toBe('wrong');
  });
  it('veli onayı kaydedilir; yeni veli kodu onayı sıfırlar', () => {
    const s = mem(); addStudent(tc, 'Deneme Öğrenci', s); const id = studentId(tc);
    issueParentCode(id, s);
    expect(parentConsent(id, s)).toBeNull();
    expect(setParentConsent(id, s, 1234)).toBe(true);
    expect(parentConsent(id, s)).toBe(1234);
    issueParentCode(id, s);
    expect(parentConsent(id, s)).toBeNull();
  });
});
