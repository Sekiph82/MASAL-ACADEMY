import { describe, expect, it } from 'vitest';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

// Oyunlar sitede sandbox="allow-scripts allow-same-origin" çerçevesinde açılır: form gönderimi, alert/confirm/prompt orada çalışmaz.
const root = 'games/grade-06';
const ids = readdirSync(root).filter((id) => existsSync(join(root, id, 'game/index.html')));
const files = (dir: string): string[] => readdirSync(dir).flatMap((n) => { const p = join(dir, n); return statSync(p).isDirectory() ? (/^(assets|vendor|i18n)$/.test(n) ? [] : files(p)) : /\.(js|mjs|html)$/.test(n) && !/\.min\.|phaser|three/.test(n) ? [p] : []; });

describe('korumalı çerçeve', () => {
  it('site çerçevesi form ve pencere izni vermez (verirse bu test gözden geçirilsin)', () => {
    expect(readFileSync('apps/academy/src/GamePlayer.tsx', 'utf8')).toContain('sandbox="allow-scripts allow-same-origin"');
  });
  it.each(ids)('%s: düğmeler form göndermeye ya da tarayıcı penceresine bağlı değil', (id) => {
    for (const f of files(join(root, id, 'game'))) {
      const s = readFileSync(f, 'utf8');
      expect(s, f).not.toMatch(/method=["']?dialog|<form[\s>]|formmethod/i);
      expect(s, f).not.toMatch(/(^|[^.\w$])(window\.)?(alert|confirm|prompt)\(\s*[^)\s]/m);
    }
  });
});
