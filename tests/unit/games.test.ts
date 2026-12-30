import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { validateManifest } from '../../packages/game-sdk/src/manifest';
import { games, gamesDir, loadRules, root } from './helpers/game-rules';

// Bütün oyunlar için ortak sözleşme testleri (GAME_CONTRACT.md). Oyuna özel testler: tests/unit/games/<ID>.test.ts
const ownership = JSON.parse(readFileSync(join(root, 'GAME_OWNERSHIP.json'), 'utf8'));
const owners = new Map<string, string>(ownership.games.map((g: { game_id: string; owner: string }) => [g.game_id, g.owner]));

it('GAME_OWNERSHIP: 150 oyun, her oyunun tek sahibi var', () => {
  expect(ownership.games).toHaveLength(150);
  expect(new Set(ownership.games.map((g: { branch: string }) => g.branch)).size).toBe(150);
  expect(new Set(ownership.games.map((g: { game_id: string }) => g.game_id)).size).toBe(150);
  expect(ownership.games.filter((g: { owner: string }) => g.owner === 'claude')).toHaveLength(140);
  expect(ownership.games.filter((g: { owner: string }) => g.owner === 'codex').map((g: { game_id: string }) => g.game_id).sort()).toEqual(["G06-02-02","G06-02-10","G06-03-08","G06-03-20","G06-04-01","G06-04-09","G06-04-11","G06-04-15","G06-04-19","G06-10-02"]);
  expect(ownership.counts).toEqual({ claude: 140, codex: 10 });
});

describe.each(games)('oyun %s', (id) => {
  const manifest = JSON.parse(readFileSync(join(gamesDir, id, 'masal.json'), 'utf8'));
  it('oyunun GAME_OWNERSHIP kaydı ve özel test dosyası var', () => {
    expect(owners.has(id)).toBe(true);
    expect(existsSync(join(root, 'tests', 'unit', 'games', `${id}.test.ts`))).toBe(true);
  });
  it('iskele yer tutucu içeriği kalmamış (GAME_QUALITY: placeholder yayınlanmaz)', () => {
    const m = JSON.parse(readFileSync(join(gamesDir, id, 'masal.json'), 'utf8'));
    expect(m.scaffold, 'masal.json scaffold').toBeUndefined();
    expect(loadRules(id).SCAFFOLD, 'rules.js SCAFFOLD').toBeUndefined();
  });

  it('masal.json geçerli ve dizinle eşleşir', () => {
    expect(validateManifest(manifest)).toEqual([]);
    expect(manifest.id).toBe(id);
  });
  it('ga.json Türkçe, tablet, yatay', () => {
    const ga = JSON.parse(readFileSync(join(gamesDir, id, 'ga.json'), 'utf8'));
    expect(ga.i18n).toMatchObject({ locales: ['tr'], default: 'tr' });
    expect(ga.platforms).toEqual(['tablet']);
    expect(ga.orientation).toBe('landscape');
  });
  it('kural motorundaki hata→seviye eşlemesi manifestle aynı', () => {
    const R = loadRules(id);
    if (R.ERROR_TO_LEVEL) expect(R.ERROR_TO_LEVEL).toEqual(manifest.errorToLevel);
    if (R.LEVELS) expect(R.LEVELS.map((l: { id: string }) => l.id)).toEqual(manifest.levels.map((l: { levelId: string }) => l.levelId));
  });
  it('kullanılan bütün dil anahtarları tr.json içinde var', () => {
    const tr = JSON.parse(readFileSync(join(gamesDir, id, 'game', 'i18n', 'tr.json'), 'utf8'));
    const srcs = ['rules.js', 'main.js'].map((f) => readFileSync(join(gamesDir, id, 'game', f), 'utf8')).join('\n');
    const literal = [...srcs.matchAll(/['`]((?:fb|ui|phase|hud|goal|ending|prompt|field|intro|explain|why|predict|canadd|blame)\.[A-Za-z0-9.-]+)['`]/g)].map((m) => m[1]!);
    const missing = literal.filter((k) => !(k in tr) && !k.endsWith('.'));
    expect(missing).toEqual([]);
  });
});

