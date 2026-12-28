// İskele (scripts/new-game.mjs + templates/masal-plain) kendi kendini doğrular (MA-T03).
// Geçici dizine iskele üretir: yer tutucu kalmamalı, sahiplik korunmalı, örnek oyun doğru yolla bitmeli.
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { root, tools } from './helpers/game-rules';

const ga = join(root, 'vendor', 'game-anything', 'harness', 'cli', 'ga.mjs');
const out = mkdtempSync(join(tmpdir(), 'masal-scaffold-'));
afterAll(() => rmSync(out, { recursive: true, force: true }));
const script = join(root, 'scripts', 'new-game.mjs');
const run = (...a: string[]) => spawnSync(process.execPath, [script, ...a, '--out', out], { encoding: 'utf8' });

describe.skipIf(!existsSync(ga))('oyun iskelesi', () => {
  it('sahibi olmayan ajan iskele üretemez', () => {
    const r = run('G06-01-07', '--owner', 'unauthorized');
    expect(r.status).toBe(1);
    expect(r.stderr).toMatch(/sahibi claude/);
  });

  it('Codex ve Claude atamaları çapraz kullanılamaz', () => {
    expect(run('G06-04-01', '--owner', 'claude').status).toBe(1);
    expect(run('G06-01-07', '--owner', 'codex').status).toBe(1);
  });

  it('iskele eksiksiz, yer tutucusuz ve doğru yolla bitirilebilir', { timeout: 120_000 }, () => {
    execFileSync(process.execPath, [script, 'G06-01-01', '--owner', 'claude', '--out', out], { stdio: 'pipe' });
    const dir = join(out, 'G06-01-01');
    for (const f of ['ga.json', 'masal.json', 'RUN.md', 'requirements.json', 'design/knowledge.json', 'design/levels.json', 'game/index.html', 'game/ga-kernel.js', 'game/masal-bridge.js', 'game/rules.js', 'game/main.js', 'game/i18n/tr.json', 'game/assets/manifest.json', 'game/assets/style-flat-vector/display-latin-ext.woff2'])
      expect(existsSync(join(dir, f)), f).toBe(true);
    for (const f of ['agents', 'env-card.md', 'game/i18n/en.json']) expect(existsSync(join(dir, f)), f).toBe(false);
    const walk = (d: string): string[] => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
    const left = walk(dir).filter((f) => /\.(js|json|html|css|md)$/.test(f) && /__(GAME_ID|TITLE|TOPIC|SUBJECT|SUBJECT_NAME|TITLE_RE)__/.test(readFileSync(f, 'utf8')));
    expect(left).toEqual([]);
    const m = JSON.parse(readFileSync(join(dir, 'masal.json'), 'utf8'));
    expect(m.id).toBe('G06-01-01');
    expect(m.subjectId).toBe('MAT');
    expect(m.status).toBe('candidate_unverified');
    expect(m.scaffold).toBe(true);
    const g = JSON.parse(readFileSync(join(dir, 'ga.json'), 'utf8'));
    expect(g.platforms).toEqual(['tablet']);
    expect(g.i18n.locales).toEqual(['tr']);
    expect(g.env).toBeUndefined();
    const manifest = JSON.parse(readFileSync(join(dir, 'game', 'assets', 'manifest.json'), 'utf8'));
    expect(manifest.assets.some((a: any) => a.path.endsWith('display-latin-ext.woff2') && a.source.license === 'OFL-1.1')).toBe(true);

    const win: Record<string, any> = {};
    new Function('window', readFileSync(join(dir, 'game', 'rules.js'), 'utf8'))(win);
    const R = win.GAME_RULES;
    const S = { _rng: 1, seed: 3, turn: 0, log: [], ...R.init(3, tools(3)) };
    for (const id of R.solve(S)) R.apply(S, R.actions(S).find((a: any) => a.id === id));
    expect(R.status(S)).toBe('won');
    expect(Object.keys(R.ERROR_TO_LEVEL).sort()).toEqual(Object.keys(m.errorToLevel).sort());
  });

  it('var olan oyunun üstüne yazmaz', () => {
    const r = run('G06-01-01', '--owner', 'claude');
    expect(r.status).toBe(1);
    expect(r.stderr).toMatch(/zaten var/);
  });
});
