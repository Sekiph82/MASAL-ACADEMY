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
    expect(manifest.levels.find((level: { levelId: string }) => level.levelId.endsWith('L008'))?.phase).toBe('guided');
    expect(manifest.errorToLevel.E_ENG_6_1_L3_2).toBe('G06-04-01-L008');
    expect(manifest.levels.find((level: { levelId: string }) => level.levelId.endsWith('L009'))?.phase).toBe('independent');
    expect(manifest.errorToLevel.E_ENG_6_1_L3_3).toBe('G06-04-01-L009');
    expect(manifest.curriculumNote).toMatch(/L009.*ENG\.6\.1\.L3\.f-g/s);
    expect(manifest.levels.find((level: { levelId: string }) => level.levelId.endsWith('L010'))?.phase).toBe('model');
    expect(manifest.errorToLevel.E_ENG_6_1_L4_1).toBe('G06-04-01-L010');
    expect(manifest.curriculumNote).toMatch(/L010.*ENG\.6\.1\.L4\.a/s);
    expect(manifest.levels.find((level: { levelId: string }) => level.levelId.endsWith('L011'))?.phase).toBe('guided');
    expect(manifest.errorToLevel.E_ENG_6_1_L4_2).toBe('G06-04-01-L011');
    expect(manifest.levels.find((level: { levelId: string }) => level.levelId.endsWith('L012'))?.phase).toBe('independent');
    expect(manifest.errorToLevel.E_ENG_6_1_L4_3).toBe('G06-04-01-L012');
    expect(manifest.curriculumNote).toMatch(/L011.*ENG\.6\.1\.L4\.b.*L012.*ENG\.6\.1\.L4\.b/s);
    expect(manifest.levels.find((level: { levelId: string }) => level.levelId.endsWith('L013'))?.phase).toBe('model');
    expect(manifest.errorToLevel.E_ENG_6_1_P1_1).toBe('G06-04-01-L013');
    expect(manifest.curriculumNote).toMatch(/L013.*ENG\.6\.1\.P1\.a-b.*without requiring speech/s);
    expect(manifest.levels.find((level: { levelId: string }) => level.levelId.endsWith('L014'))?.phase).toBe('guided');
    expect(manifest.errorToLevel.E_ENG_6_1_P1_2).toBe('G06-04-01-L014');
    expect(manifest.curriculumNote).toMatch(/L014.*positive-statement intonation.*without speaking/s);
    expect(manifest.levels.find((level: { levelId: string }) => level.levelId.endsWith('L015'))?.phase).toBe('independent');
    expect(manifest.errorToLevel.E_ENG_6_1_P1_3).toBe('G06-04-01-L015');
    expect(manifest.curriculumNote).toMatch(/L015.*positive-statement intonation.*without speaking/s);
    expect(manifest.levels.find((level: { levelId: string }) => level.levelId.endsWith('L016'))?.phase).toBe('model');
    expect(manifest.errorToLevel.E_ENG_6_1_R1_1).toBe('G06-04-01-L016');
    expect(manifest.curriculumNote).toMatch(/L016.*ENG\.6\.1\.R1\.a-b.*awards no independent mastery/s);
    expect(manifest.levels.find((level: { levelId: string }) => level.levelId.endsWith('L017'))?.phase).toBe('guided');
    expect(manifest.errorToLevel.E_ENG_6_1_R1_2).toBe('G06-04-01-L017');
    expect(manifest.curriculumNote).toMatch(/L017.*ENG\.6\.1\.R1\.c.*guided practice task and awards no independent mastery/s);
    expect(manifest.levels.find((level: { levelId: string }) => level.levelId.endsWith('L018'))?.phase).toBe('independent');
    expect(manifest.errorToLevel.E_ENG_6_1_R1_3).toBe('G06-04-01-L018');
    expect(manifest.curriculumNote).toMatch(/L018.*ENG\.6\.1\.R1\.d.*independent credit requires all three decisions correct on first attempt/s);
    expect(manifest.levels.find((level: { levelId: string }) => level.levelId.endsWith('L019'))?.phase).toBe('model');
    expect(manifest.errorToLevel.E_ENG_6_1_R2_1).toBe('G06-04-01-L019');
    expect(manifest.curriculumNote).toMatch(/L019.*ENG\.6\.1\.R2\.a.*zero independent mastery/s);
    expect(manifest.levels.find((level: { levelId: string }) => level.levelId.endsWith('L020'))?.phase).toBe('guided');
    expect(manifest.errorToLevel.E_ENG_6_1_R2_2).toBe('G06-04-01-L020');
    expect(manifest.curriculumNote).toMatch(/L020.*ENG\.6\.1\.R2\.b.*no independent mastery/s);
    expect(manifest.levels.find((level: { levelId: string }) => level.levelId.endsWith('L021'))?.phase).toBe('independent');
    expect(manifest.errorToLevel.E_ENG_6_1_R2_3).toBe('G06-04-01-L021');
    expect(manifest.curriculumNote).toMatch(/L021.*ENG\.6\.1\.R2\.c.*both decisions correct on first attempt/s);
    expect(manifest.outcomeIds).toContain('G6-ING-3');
    expect(manifest.outcomeIds).toContain('G6-ING-4');
    expect(manifest.outcomeIds).toContain('G6-ING-6');
    expect(manifest.outcomeIds).toContain('G6-ING-7');
    expect(manifest.status).toBe('in_development');
    expect(manifest.curriculumStatus).toBe('partially_verified');
  });
});
