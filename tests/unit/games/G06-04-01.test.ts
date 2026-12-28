import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gamesDir, loadRules } from '../helpers/game-rules';

const id = 'G06-04-01';
const manifest = JSON.parse(readFileSync(join(gamesDir, id, 'masal.json'), 'utf8'));
const rules = loadRules(id);

describe('My Daily Adventure contract metadata', () => {
  it('maps each implemented level and error code to the same level in the manifest', () => {
    expect(rules.LEVELS.map((level: { id: string }) => level.id)).toEqual(manifest.levels.map((level: { levelId: string }) => level.levelId));
    expect(rules.ERROR_TO_LEVEL).toEqual(manifest.errorToLevel);
  });

  it('keeps the listening outcomes separate and the complete game open', () => {
    expect(manifest.levels.find((level: { levelId: string }) => level.levelId.endsWith('L004'))?.phase).toBe('model');
    expect(manifest.levels.find((level: { levelId: string }) => level.levelId.endsWith('L005'))?.phase).toBe('guided');
    expect(manifest.levels.find((level: { levelId: string }) => level.levelId.endsWith('L006'))?.phase).toBe('independent');
    expect(manifest.levels.find((level: { levelId: string }) => level.levelId.endsWith('L007'))?.phase).toBe('model');
    expect(manifest.errorToLevel.E_ENG_6_1_L3_1).toBe('G06-04-01-L007');
    expect(manifest.status).toBe('in_development');
    expect(manifest.curriculumStatus).toBe('partially_verified');
  });
});
