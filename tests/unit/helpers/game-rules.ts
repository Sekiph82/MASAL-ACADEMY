import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

/** Ortak oyun test yardımcıları (GAME_CONTRACT.md §8). Yalnız Claude değiştirir. */
export const root = join(__dirname, '..', '..', '..');
export const gamesDir = join(root, 'games', 'grade-06');
export const games = existsSync(gamesDir) ? readdirSync(gamesDir).filter((d) => existsSync(join(gamesDir, d, 'masal.json'))) : [];

/** rules.js'i izole bir window nesnesiyle yükler ve GA kernel benzeri araçlarla durum üretir. */
export function loadRules(id: string) {
  const win: Record<string, any> = {};
  // İsteğe bağlı: masal.json `rulesDeps` — rules.js'ten önce aynı pencereye yüklenen saf veri betikleri.
  const manifest = JSON.parse(readFileSync(join(gamesDir, id, 'masal.json'), 'utf8'));
  for (const dep of (manifest.rulesDeps ?? []) as string[]) new Function('window', readFileSync(join(gamesDir, id, 'game', dep), 'utf8'))(win);
  new Function('window', readFileSync(join(gamesDir, id, 'game', 'rules.js'), 'utf8'))(win);
  return win.GAME_RULES;
}
export function tools(seed: number) {
  let s = Math.imul(seed, 2654435761) >>> 0;
  const rand = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return { rand, int: (a: number, b: number) => a + Math.floor(rand() * (b - a + 1)), pick: <T,>(a: T[]) => a[Math.floor(rand() * a.length)], chance: (p: number) => rand() < p, log: () => {} };
}

