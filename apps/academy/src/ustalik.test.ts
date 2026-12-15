import { describe, expect, it } from 'vitest';
// @ts-expect-error — düz JS modülü (public/giris), tip bildirimi yok
import { masteredSet, brief } from '../public/giris/ustalik.js';

type A = { t: number; ok: boolean; oc: string[]; help: number; novel: boolean };
const a = (t: number, ok: boolean, o: Partial<A> = {}): A => ({ t, ok, oc: ['K1'], help: 0, novel: true, ...o });

describe('kazanım ustalığı (rastgele deneme ustalık vermez)', () => {
  it('tek bir bağımsız doğru yetmez', () => {
    expect(masteredSet([a(1, true)]).has('K1')).toBe(false);
  });
  it('iki ipucusuz bağımsız doğru + son deneme doğru → öğrenildi', () => {
    expect(masteredSet([a(1, true), a(2, false), a(3, true)]).has('K1')).toBe(true);
  });
  it('son bağımsız deneme yanlışsa öğrenilmiş sayılmaz', () => {
    expect(masteredSet([a(1, true), a(2, true), a(3, false)]).has('K1')).toBe(false);
  });
  it('ipuculu ya da rehberli (bağımsız olmayan) doğrular sayılmaz', () => {
    expect(masteredSet([a(1, true, { help: 1 }), a(2, true, { novel: false }), a(3, true)]).has('K1')).toBe(false);
  });
  it('sıra zamana göre: kayıt sırası önemsiz', () => {
    expect(masteredSet([a(3, true), a(1, false), a(2, true)]).has('K1')).toBe(true);
  });
  it('ham deneme kaydını kısa biçime çevirir', () => {
    expect(brief({ at: '2026-12-16T10:00:00Z', correct: true, outcomeIds: ['K1'], helpLevel: 0, novel: true })).toEqual({ t: Date.parse('2026-12-16T10:00:00Z'), ok: true, oc: ['K1'], help: 0, novel: true });
  });
});
