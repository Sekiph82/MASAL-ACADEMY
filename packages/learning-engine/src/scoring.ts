import type { Question } from './model';

/** Kesin rasyonel sayı (bigint yok; 6. sınıf aralığı için güvenli tamsayı yeterli). */
export interface Rational {
  n: number;
  d: number;
}

const gcd = (a: number, b: number): number => {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a || 1;
};
export const lcm = (a: number, b: number): number => Math.abs(a * b) / gcd(a, b);

export function reduce(r: Rational): Rational {
  const g = gcd(r.n, r.d);
  const s = r.d < 0 ? -1 : 1;
  return { n: (s * r.n) / g, d: (s * r.d) / g };
}

/**
 * Öğrenci girdisini rasyonele çevirir. Kabul: "3/4", "-3/4", "1 1/2" (tam sayılı), "0,75" / "0.75", "2".
 * Türkçe ondalık virgülü desteklenir. Geçersizse null.
 */
export function parseRational(raw: string): Rational | null {
  const s = raw.trim().replace(/\s+/g, ' ').replace(',', '.');
  let m = /^(-?)(\d+) (\d+)\/(\d+)$/.exec(s);
  if (m) {
    const w = Number(m[2]);
    const n = Number(m[3]);
    const d = Number(m[4]);
    if (d === 0) return null;
    const sign = m[1] ? -1 : 1;
    return { n: sign * (w * d + n), d };
  }
  m = /^(-?\d+)\/(-?\d+)$/.exec(s);
  if (m) {
    const d = Number(m[2]);
    return d === 0 ? null : { n: Number(m[1]), d };
  }
  m = /^(-?)(\d+)(?:\.(\d+))?$/.exec(s);
  if (m) {
    const frac = m[3] ?? '';
    const d = 10 ** frac.length;
    const n = Number(m[2]) * d + (frac ? Number(frac) : 0);
    return { n: m[1] ? -n : n, d };
  }
  return null;
}

export const equalRational = (a: Rational, b: Rational): boolean => a.n * b.d === b.n * a.d;
export const isSimplest = (r: Rational): boolean => gcd(r.n, r.d) === 1;

export interface ScoreResult {
  /** null: otomatik puanlanamaz (açık uçlu) → insan incelemesi. */
  correct: boolean | null;
  errorCodes: string[];
  feedback: string;
}

/**
 * Soru cevabını puanlar. Eşdeğer doğru cevaplar kabul edilir (ACADEMIC_TRANSFER.md).
 * Açık uçlu yanıtlar otomatik yanlış sayılmaz; incelemeye gider (ASSESSMENT.md).
 */
export function scoreResponse(q: Question, response: string | string[]): ScoreResult {
  if (q.kind === 'open_ended') {
    return { correct: null, errorCodes: [], feedback: 'Yanıtın rubrikle incelenecek.' };
  }
  if (q.answer === null) throw new Error(`${q.questionId}: cevap anahtarı yok`);
  if (q.kind === 'fraction' || q.kind === 'numeric') {
    const given = typeof response === 'string' ? parseRational(response) : null;
    const expected = parseRational(String(q.answer));
    if (!expected) throw new Error(`${q.questionId}: cevap anahtarı sayı değil`);
    if (!given) return { correct: false, errorCodes: ['E_FORMAT'], feedback: 'Yanıt bir sayı ya da kesir biçiminde olmalı (ör. 3/4).' };
    const accepted = [expected, ...q.acceptedEquivalents.map(parseRational).filter((x): x is Rational => !!x)];
    if (!accepted.some((a) => equalRational(a, given))) {
      return { correct: false, errorCodes: [], feedback: q.explanation };
    }
    if (q.requireSimplest && !isSimplest(given)) {
      // Değer doğru; sadeleştirme ayrıca ölçülür.
      return { correct: true, errorCodes: ['E_REDUCE'], feedback: 'Değer doğru. En sade biçimini de yazabilir misin?' };
    }
    return { correct: true, errorCodes: [], feedback: 'Doğru.' };
  }
  if (q.kind === 'multiple_choice') {
    return String(response) === String(q.answer)
      ? { correct: true, errorCodes: [], feedback: 'Doğru.' }
      : { correct: false, errorCodes: [], feedback: q.explanation };
  }
  // matching / ordering: dizi olarak tam eşleşme
  const exp = Array.isArray(q.answer) ? q.answer : [q.answer];
  const got = Array.isArray(response) ? response : [response];
  const ok = exp.length === got.length && exp.every((x, i) => x === got[i]);
  return ok ? { correct: true, errorCodes: [], feedback: 'Doğru.' } : { correct: false, errorCodes: [], feedback: q.explanation };
}
