// İlk bölümün müziğini tarayıcıda çevrimdışı üretir (hiçbir şey çalınmaz), WAV yazar ve ölçer:
// tepe, ortalama güç, kırpılan örnek, 5 kHz üstü enerji payı (tizlik/sertlik göstergesi) ve vuruşların zamanında gelip gelmediği.
// node games/grade-06/G06-09-07/qa/render.mjs   (sira.sh browser ile)
import { chromium } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { serve } from './serve.mjs';

const out = join(import.meta.dirname, 'audio'), RATE = 32000;
mkdirSync(out, { recursive: true });
const server = await serve();
const browser = await chromium.launch({ args: ['--mute-audio'] });

function wav(x) {
  const b = Buffer.alloc(44 + x.length * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + x.length * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20);
  b.writeUInt16LE(1, 22); b.writeUInt32LE(RATE, 24); b.writeUInt32LE(RATE * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34);
  b.write('data', 36); b.writeUInt32LE(x.length * 2, 40);
  x.forEach((v, i) => b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v)) * 32767), 44 + i * 2));
  return b;
}
function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) { let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
  for (let len = 2; len <= n; len <<= 1) {
    const a = -2 * Math.PI / len;
    for (let i = 0; i < n; i += len) for (let k = 0; k < len / 2; k++) {
      const c = Math.cos(a * k), s = Math.sin(a * k), p = i + k, q = p + len / 2;
      const tr = re[q] * c - im[q] * s, ti = re[q] * s + im[q] * c;
      re[q] = re[p] - tr; im[q] = im[p] - ti; re[p] += tr; im[p] += ti;
    }
  }
}
function measure(x, step) {
  const db = (v) => +(20 * Math.log10(v || 1e-9)).toFixed(1);
  let peak = 0, sum = 0, clip = 0;
  for (const v of x) { const a = Math.abs(v); if (a > peak) peak = a; sum += v * v; if (a >= 0.999) clip++; }
  let all = 0, high = 0, harsh = 0;
  const N = 2048;
  for (let at = 0; at + N <= x.length; at += N) {
    const re = x.slice(at, at + N).map((v, i) => v * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / N))), im = new Array(N).fill(0);
    fft(re, im);
    for (let k = 1; k < N / 2; k++) { const e = re[k] ** 2 + im[k] ** 2, f = k * RATE / N; all += e; if (f > 5000) high += e; if (f > 2000 && f <= 5000) harsh += e; }
  }
  // Her dörtlük vuruşta (iki adımda bir) enerji yükselmesi beklenir.
  const rms = (from, to) => { let s = 0, n = 0; for (let i = Math.max(0, from); i < Math.min(x.length, to); i++) { s += x[i] ** 2; n++; } return Math.sqrt(s / (n || 1)); };
  let beats = 0, onBeat = 0;
  const steps = Math.floor((x.length / RATE - 1) / step);
  for (let i = 0; i < steps; i += 2) {
    const t = Math.round((0.05 + i * step) * RATE);
    beats++; if (rms(t, t + 0.06 * RATE) > rms(t - 0.05 * RATE, t - 0.005 * RATE) * 1.15) onBeat++;
  }
  return { seconds: +(x.length / RATE).toFixed(1), peakDb: db(peak), rmsDb: db(Math.sqrt(sum / x.length)), clippedSamples: clip, share2to5kHz: +(harsh / all).toFixed(3), shareAbove5kHz: +(high / all).toFixed(3), beatsWithOnset: `${onBeat}/${beats}` };
}

// Her Türk türü ve ek türler için birer dinleme dosyası (sahibe gönderilecek).
const KINDS = {
  mehter: ['kos', 'nakkare', 'zurna', 'davul', 'zil'], bando: ['trompet', 'tuba', 'trampet', 'davul', 'zil'], halk: ['baglama', 'kaval', 'davul', 'darbuka', 'def'],
  sanat: ['kanun', 'ud', 'keman', 'klarnet', 'darbuka'], tasavvuf: ['ney', 'rebap', 'kudum', 'bendir'], caz: ['saksofon', 'kontrbas', 'bateri'], rock: ['gitar', 'baglama', 'bateri'], pop: ['klavye', 'soyleyici', 'bateri'],
};
try {
  const page = await browser.newPage();
  await page.goto(server.url + '?seed=1');
  await page.waitForFunction(() => window.MEYDAN_MUSIC && window.__GA__);
  const step = await page.evaluate(() => window.MEYDAN_MUSIC.STEP);
  const report = { stepSeconds: step, quarterBpm: Math.round(60 / (2 * step)), tracks: {} };
  for (const [kind, ids] of Object.entries(KINDS)) {
    // İki tur: ilk turda çalgılar birer birer katılır, ikincide hep birlikte.
    const x = Array.from(await page.evaluate(async ({ kind, ids, RATE }) => {
      const M = window.MEYDAN_MUSIC, steps = 2 * M.LOOP, each = Math.floor(M.LOOP / ids.length);
      return Array.from(await M.render((i) => M.band(ids.slice(0, 1 + Math.floor(i / each)), kind)(i), steps, RATE));
    }, { kind, ids, RATE }));
    report.tracks[kind] = measure(x, step);
    writeFileSync(join(out, `${kind}.wav`), wav(x));
  }
  writeFileSync(join(out, 'olcum.json'), JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report.tracks, null, 1));
} finally {
  await browser.close();
  server.close();
}
