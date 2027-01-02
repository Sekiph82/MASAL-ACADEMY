// Sesler: cihazın İngilizce sesiyle okuma + küçük sentez efektleri. Sessiz ayarı yeniden açılışta korunur.
const KEY = 'mda2-muted';
let ctx = null;
export let muted = localStorage.getItem(KEY) === '1';
export function setMuted(m) { muted = !!m; localStorage.setItem(KEY, muted ? '1' : '0'); if (muted) window.speechSynthesis?.cancel(); }
export const voice = () => window.speechSynthesis?.getVoices().find((v) => /^en/i.test(v.lang)) || null;

export function speak(text, female = true) {
  const S = window.speechSynthesis, v = voice();
  if (muted || !S || !v) return false;
  S.cancel();
  const u = new SpeechSynthesisUtterance(text);
  try { u.voice = v; } catch { /* sahte ses nesnesi */ } u.lang = v.lang; u.rate = 0.88; u.pitch = female ? 1.15 : 0.95;
  S.speak(u);
  return true;
}

function tone(f0, f1, dur, type = 'sine', gain = 0.12, delay = 0) {
  if (muted) return;
  ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  const t = ctx.currentTime + delay, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur + 0.02);
}
export const sfx = {
  tap: () => tone(520, 700, 0.07, 'triangle', 0.07),
  step: () => tone(150, 90, 0.06, 'triangle', 0.035),
  pop: () => tone(330, 760, 0.11, 'sine', 0.12),
  meow: () => { tone(520, 930, 0.18, 'sawtooth', 0.05); tone(930, 430, 0.32, 'sawtooth', 0.05, 0.18); },
  good: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, f, 0.18, 'triangle', 0.1, i * 0.09)),
  bad: () => { tone(300, 180, 0.22, 'sine', 0.12); tone(220, 130, 0.3, 'sine', 0.1, 0.18); },
  bell: () => [0, 0.35, 0.7].forEach((d) => { tone(1320, 1300, 0.3, 'sine', 0.08, d); tone(1980, 1960, 0.22, 'sine', 0.04, d); }),
  crash: () => { tone(900, 90, 0.25, 'square', 0.05); tone(1500, 300, 0.18, 'triangle', 0.06, 0.05); },
};
