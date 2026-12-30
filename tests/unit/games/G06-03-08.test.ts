import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { gamesDir, loadRules } from '../helpers/game-rules';

const dir = join(gamesDir, 'G06-03-08');

describe('G06-03-08 bulunan hataların geri dönmemesi', () => {
  const R = loadRules('G06-03-08');

  it('teslim bekleyen sıradaki göreve yanıt verilebilir (oyun ilk görevde kilitlenmez)', () => {
    expect(R.isTaskOpen(1, 0, true)).toBe(true);
    expect(R.isTaskOpen(2, 0, true)).toBe(false);
    expect(R.isTaskOpen(1, 0, false)).toBe(false);
    const store = readFileSync(join(dir, 'hivebound', 'app', 'stores', 'queen.ts'), 'utf8');
    expect(store).not.toMatch(/task\.levelIndex > this\.done/);
  });

  it('game/index.html adresi klasör adresine çevrilir (oyun içi 404 olmaz)', () => {
    const run = (pathname: string) => {
      const calls: string[] = [];
      const win = { location: { pathname, search: '?a=1', hash: '' }, history: { state: null, replaceState: (_s: unknown, _t: string, url: string) => calls.push(url) } };
      new Function('window', readFileSync(join(dir, 'game', 'main.js'), 'utf8'))(win);
      return calls;
    };
    expect(run('/games/G06-03-08/game/index.html')).toEqual(['/games/G06-03-08/game/?a=1']);
    expect(run('/games/G06-03-08/game/')).toEqual([]);
    expect(readFileSync(join(dir, 'game', 'index.html'), 'utf8')).toContain('/games/G06-03-08/game/main.js');
  });

  it('yalnız Türkçe cihaz sesi kullanılır; yoksa metin gösterilir', () => {
    expect(R.turkishVoice([{ lang: 'en-US' }, { lang: 'tr-TR' }])).toEqual({ lang: 'tr-TR' });
    expect(R.turkishVoice([{ lang: 'en-US' }])).toBeNull();
    const panel = readFileSync(join(dir, 'hivebound', 'app', 'components', 'ui', 'LearningTaskAssessment.vue'), 'utf8');
    expect(panel).not.toContain('ölçülmedi');
  });
});
