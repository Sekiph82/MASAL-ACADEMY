import { describe, expect, it } from 'vitest';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { join } from 'node:path';
import { gamesDir, loadRules } from '../helpers/game-rules';

const id = 'G06-04-01';
const srcDir = join(gamesDir, id, 'source', 'src');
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
    expect(manifest.curriculumNote).toMatch(/L013.*ENG\.6\.1\.P1\.a.*zero independent oral mastery/s);
    expect(manifest.levels.find((level: { levelId: string }) => level.levelId.endsWith('L014'))?.phase).toBe('guided');
    expect(manifest.errorToLevel.E_ENG_6_1_P1_2).toBe('G06-04-01-L014');
    expect(manifest.curriculumNote).toMatch(/L014.*positive-statement intonation.*without speaking/s);
    expect(manifest.levels.find((level: { levelId: string }) => level.levelId.endsWith('L015'))?.phase).toBe('transfer');
    expect(manifest.errorToLevel.E_ENG_6_1_P1_3).toBe('G06-04-01-L015');
    expect(manifest.curriculumNote).toContain('L015 independently transfers ENG.6.1.P1.a/c listening recognition to a new class-responsibility context by reconstructing a heard sentence and choosing its falling contour without speaking');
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
    expect(manifest.levels.find((level: { levelId: string }) => level.levelId.endsWith('L022'))?.phase).toBe('model');
    expect(manifest.errorToLevel.E_ENG_6_1_R3_1).toBe('G06-04-01-L022');
    expect(manifest.curriculumNote).toMatch(/L022.*ENG\.6\.1\.R3\.a-b.*zero independent mastery/s);
    expect(manifest.levels.find((level: { levelId: string }) => level.levelId.endsWith('L023'))?.phase).toBe('guided');
    expect(manifest.errorToLevel.E_ENG_6_1_R3_2).toBe('G06-04-01-L023');
    expect(manifest.curriculumNote).toMatch(/L023.*ENG\.6\.1\.R3\.c-d.*no independent mastery/s);
    expect(manifest.levels.find((level: { levelId: string }) => level.levelId.endsWith('L024'))?.phase).toBe('independent');
    expect(manifest.errorToLevel.E_ENG_6_1_R3_3).toBe('G06-04-01-L024');
    expect(manifest.curriculumNote).toMatch(/L024.*ENG\.6\.1\.R3\.e-f.*both decisions must be correct on first attempt/s);
    expect(manifest.levels.find((level: { levelId: string }) => level.levelId.endsWith('L025'))?.phase).toBe('model');
    expect(manifest.errorToLevel.E_ENG_6_1_R4_1).toBe('G06-04-01-L025');
    expect(manifest.curriculumNote).toMatch(/L025.*ENG\.6\.1\.R4\.a.*no independent mastery is awarded/s);
    expect(manifest.outcomeIds).toContain('G6-ING-9');
    expect(manifest.levels.find((level: { levelId: string }) => level.levelId.endsWith('L026'))?.phase).toBe('guided');
    expect(manifest.errorToLevel.E_ENG_6_1_R4_2).toBe('G06-04-01-L026');
    expect(manifest.curriculumNote).toMatch(/L026.*ENG\.6\.1\.R4\.b.*does not prove real peer communication/s);
    expect(manifest.levels.find((level: { levelId: string }) => level.levelId.endsWith('L027'))?.phase).toBe('independent');
    expect(manifest.errorToLevel.E_ENG_6_1_R4_3).toBe('G06-04-01-L027');
    expect(manifest.curriculumNote).toMatch(/L027.*ENG\.6\.1\.R4\.c.*does not establish written revision mastery/s);
    expect(manifest.levels.find((level: { levelId: string }) => level.levelId.endsWith('L028'))?.phase).toBe('model');
    expect(manifest.errorToLevel.E_ENG_6_1_V1_1).toBe('G06-04-01-L028');
    expect(manifest.curriculumNote).toMatch(/L028.*ENG\.6\.1\.V1\.a-c.*zero independent mastery/s);
    expect(manifest.levels.find((level: { levelId: string }) => level.levelId.endsWith('L029'))?.phase).toBe('guided');
    expect(manifest.errorToLevel.E_ENG_6_1_V1_2).toBe('G06-04-01-L029');
    expect(manifest.curriculumNote).toMatch(/L029.*ENG\.6\.1\.V1\.d-e.*no independent mastery is awarded/s);
    expect(manifest.levels.find((level: { levelId: string }) => level.levelId.endsWith('L030'))?.phase).toBe('independent');
    expect(manifest.errorToLevel.E_ENG_6_1_V1_3).toBe('G06-04-01-L030');
    expect(manifest.curriculumNote).toMatch(/L030.*ENG\.6\.1\.V1\.f-g.*Both choices must be correct on first attempt/s);
    expect(manifest.levels.find((level: { levelId: string }) => level.levelId.endsWith('L031'))?.phase).toBe('model');
    expect(manifest.errorToLevel.E_ENG_6_1_G1_1).toBe('G06-04-01-L031');
    expect(manifest.curriculumNote).toMatch(/L031.*ENG\.6\.1\.G1\.a-d.*zero independent grammar mastery is awarded/s);
    expect(manifest.levels.find((level: { levelId: string }) => level.levelId.endsWith('L032'))?.phase).toBe('guided');
    expect(manifest.errorToLevel.E_ENG_6_1_G1_2).toBe('G06-04-01-L032');
    expect(manifest.curriculumNote).toMatch(/L032.*ENG\.6\.1\.G1\.e-g.*zero independent mastery/s);
    expect(manifest.levels.find((level: { levelId: string }) => level.levelId.endsWith('L033'))?.phase).toBe('independent');
    expect(manifest.errorToLevel.E_ENG_6_1_G1_3).toBe('G06-04-01-L033');
    expect(manifest.curriculumNote).toMatch(/L033.*ENG\.6\.1\.G1\.h-j.*does not establish spontaneous oral communication/s);
    expect(manifest.levels.find((level: { levelId: string }) => level.levelId.endsWith('L034'))?.phase).toBe('model');
    expect(manifest.errorToLevel.E_ENG_6_1_W1_1).toBe('G06-04-01-L034');
    expect(manifest.curriculumNote).toMatch(/L034.*ENG\.6\.1\.W1\.a.*zero independent mastery or written-production evidence/s);
    expect(manifest.levels.find((level: { levelId: string }) => level.levelId.endsWith('L035'))?.phase).toBe('guided');
    expect(manifest.errorToLevel.E_ENG_6_1_W1_2).toBe('G06-04-01-L035');
    expect(manifest.curriculumNote).toMatch(/L035.*ENG\.6\.1\.W1\.b.*zero independent mastery or written-production evidence/s);
    expect(manifest.levels.find((level: { levelId: string }) => level.levelId.endsWith('L036'))?.phase).toBe('independent');
    expect(manifest.errorToLevel.E_ENG_6_1_W1_3).toBe('G06-04-01-L036');
    expect(manifest.curriculumNote).toMatch(/L036.*ENG\.6\.1\.W1\.b.*All three first-attempt choices are required for planning credit/s);
    expect(manifest.levels.find((level: { levelId: string }) => level.levelId.endsWith('L037'))?.phase).toBe('model');
    expect(manifest.errorToLevel.E_ENG_6_1_W2_1).toBe('G06-04-01-L037');
    expect(manifest.curriculumNote).toMatch(/L037.*ENG\.6\.1\.W2\.a.*zero independent mastery or written-production evidence/s);
    expect(manifest.levels.find((level: { levelId: string }) => level.levelId.endsWith('L038'))?.phase).toBe('guided');
    expect(manifest.errorToLevel.E_ENG_6_1_W2_2).toBe('G06-04-01-L038');
    expect(manifest.curriculumNote).toMatch(/L038.*ENG\.6\.1\.W2\.a.*zero independent mastery/s);
    expect(manifest.levels.find((level: { levelId: string }) => level.levelId.endsWith('L039'))?.phase).toBe('independent');
    expect(manifest.errorToLevel.E_ENG_6_1_W2_3).toBe('G06-04-01-L039');
    expect(manifest.curriculumNote).toMatch(/L039.*ENG\.6\.1\.W2\.a.*All three first-attempt decisions are required for independent model-reading credit/s);
    expect(manifest.levels.find((level: { levelId: string }) => level.levelId.endsWith('L040'))?.phase).toBe('model');
    expect(manifest.errorToLevel.E_ENG_6_1_W3_1).toBe('G06-04-01-L040');
    expect(manifest.curriculumNote).toMatch(/L040.*ENG\.6\.1\.W3\.a.*zero independent mastery or completed-writing evidence/s);
    expect(manifest.levels.find((level: { levelId: string }) => level.levelId.endsWith('L041'))?.phase).toBe('guided');
    expect(manifest.errorToLevel.E_ENG_6_1_W3_2).toBe('G06-04-01-L041');
    expect(manifest.curriculumNote).toMatch(/L041.*ENG\.6\.1\.W3\.b.*zero independent mastery/s);
    expect(manifest.levels.find((level: { levelId: string }) => level.levelId.endsWith('L042'))?.phase).toBe('independent');
    expect(manifest.errorToLevel.E_ENG_6_1_W3_3).toBe('G06-04-01-L042');
    expect(manifest.curriculumNote).toMatch(/L042.*ENG\.6\.1\.W3\.c.*All three first-attempt decisions are required for planning credit/s);
    expect(manifest.levels.find((level: { levelId: string }) => level.levelId.endsWith('L043'))?.phase).toBe('model');
    expect(manifest.errorToLevel.E_ENG_6_1_W4_1).toBe('G06-04-01-L043');
    expect(manifest.curriculumNote).toMatch(/L043.*ENG\.6\.1\.W4\.a.*zero independent mastery/s);
    expect(manifest.levels.find((level: { levelId: string }) => level.levelId.endsWith('L044'))?.phase).toBe('guided');
    expect(manifest.errorToLevel.E_ENG_6_1_W4_2).toBe('G06-04-01-L044');
    expect(manifest.curriculumNote).toMatch(/L044.*ENG\.6\.1\.W4\.c.*zero independent mastery or written-production evidence/s);
    expect(manifest.levels.find((level: { levelId: string }) => level.levelId.endsWith('L045'))?.phase).toBe('independent');
    expect(manifest.errorToLevel.E_ENG_6_1_W4_3).toBe('G06-04-01-L045');
    expect(manifest.curriculumNote).toMatch(/L045.*ENG\.6\.1\.W4\.d.*all four message choices on the first attempt/s);
    expect(manifest.levels.find((level: { levelId: string }) => level.levelId.endsWith('L046'))?.phase).toBe('model');
    expect(manifest.errorToLevel.E_ENG_6_1_W5_1).toBe('G06-04-01-L046');
    expect(manifest.curriculumNote).toMatch(/L046.*ENG\.6\.1\.W5\.a.*zero independent mastery/s);
    expect(manifest.levels.find((level: { levelId: string }) => level.levelId.endsWith('L047'))?.phase).toBe('guided');
    expect(manifest.errorToLevel.E_ENG_6_1_W5_2).toBe('G06-04-01-L047');
    expect(manifest.curriculumNote).toMatch(/L047.*ENG\.6\.1\.W5\.b.*zero independent mastery/s);
    expect(manifest.levels.find((level: { levelId: string }) => level.levelId.endsWith('L048'))?.phase).toBe('independent');
    expect(manifest.errorToLevel.E_ENG_6_1_W5_3).toBe('G06-04-01-L048');
    expect(manifest.curriculumNote).toMatch(/L048.*ENG\.6\.1\.W5\.b.*Four clean first-attempt choices earn independent message-planning credit/s);
    expect(manifest.levels.find((level: { levelId: string }) => level.levelId.endsWith('L049'))?.phase).toBe('model');
    expect(manifest.errorToLevel.E_ENG_6_1_W6_1).toBe('G06-04-01-L049');
    expect(manifest.curriculumNote).toMatch(/L049.*ENG\.6\.1\.W6\.a.*awards zero mastery/s);
    expect(manifest.levels.find((level: { levelId: string }) => level.levelId.endsWith('L050'))?.phase).toBe('guided');
    expect(manifest.errorToLevel.E_ENG_6_1_W6_2).toBe('G06-04-01-L050');
    expect(manifest.curriculumNote).toMatch(/L050.*ENG\.6\.1\.W6\.b.*zero independent mastery/s);
    expect(manifest.levels.find((level: { levelId: string }) => level.levelId.endsWith('L051'))?.phase).toBe('independent');
    expect(manifest.errorToLevel.E_ENG_6_1_W6_3).toBe('G06-04-01-L051');
    expect(manifest.curriculumNote).toMatch(/L051.*ENG\.6\.1\.W6\.c.*first-attempt/s);
    expect(manifest.levels.find((level: { levelId: string }) => level.levelId.endsWith('L052'))?.phase).toBe('model');
    expect(manifest.errorToLevel.E_ENG_6_1_S1_1).toBe('G06-04-01-L052');
    expect(manifest.curriculumNote).toMatch(/L052.*ENG\.6\.1\.S1\.a.*no recorded or scored speech/s);
    expect(manifest.levels.find((level: { levelId: string }) => level.levelId.endsWith('L053'))?.phase).toBe('guided');
    expect(manifest.errorToLevel.E_ENG_6_1_S1_2).toBe('G06-04-01-L053');
    expect(manifest.curriculumNote).toMatch(/L053.*ENG\.6\.1\.S1\.a.*zero independent mastery/s);
    expect(manifest.levels.find((level: { levelId: string }) => level.levelId.endsWith('L054'))?.phase).toBe('independent');
    expect(manifest.errorToLevel.E_ENG_6_1_S1_3).toBe('G06-04-01-L054');
    expect(manifest.curriculumNote).toMatch(/L054.*ENG\.6\.1\.S1\.a.*all three clean first-attempt choices/s);
    expect(manifest.levels.find((level: { levelId: string }) => level.levelId.endsWith('L055'))?.phase).toBe('model');
    expect(manifest.errorToLevel.E_ENG_6_1_P1_1).toBe('G06-04-01-L013');
    expect(manifest.curriculumNote).toMatch(/L055.*ENG\.6\.1\.S2\.a.*zero independent mastery/s);
    expect(manifest.levels.find((level: { levelId: string }) => level.levelId.endsWith('L056'))?.phase).toBe('guided');
    expect(manifest.errorToLevel.E_ENG_6_1_S2_2).toBe('G06-04-01-L056');
    expect(manifest.curriculumNote).toMatch(/L056.*ENG\.6\.1\.S2\.a.*zero independent mastery/s);
    expect(manifest.levels.find((level: { levelId: string }) => level.levelId.endsWith('L057'))?.phase).toBe('independent');
    expect(manifest.errorToLevel.E_ENG_6_1_S2_3).toBe('G06-04-01-L057');
    expect(manifest.curriculumNote).toMatch(/L057.*ENG\.6\.1\.S2\.a.*Four clean first-attempt choices/s);
    expect(manifest.levels.find((level: { levelId: string }) => level.levelId.endsWith('L058'))?.phase).toBe('model');
    expect(manifest.errorToLevel.E_ENG_6_1_S3_1).toBe('G06-04-01-L058');
    expect(manifest.curriculumNote).toMatch(/L058.*ENG\.6\.1\.S3\.a-b.*zero independent mastery/s);
    expect(manifest.levels.find((level: { levelId: string }) => level.levelId.endsWith('L059'))?.phase).toBe('guided');
    expect(manifest.errorToLevel.E_ENG_6_1_S3_2).toBe('G06-04-01-L059');
    expect(manifest.curriculumNote).toMatch(/L059.*ENG\.6\.1\.S3\.c-d.*zero independent mastery/s);
    expect(manifest.levels.find((level: { levelId: string }) => level.levelId.endsWith('L060'))?.phase).toBe('independent');
    expect(manifest.errorToLevel.E_ENG_6_1_S3_3).toBe('G06-04-01-L060');
    expect(manifest.curriculumNote).toMatch(/L060.*ENG\.6\.1\.S3\.e.*Four clean first choices/s);
    expect(manifest.levels.find((level: { levelId: string }) => level.levelId.endsWith('L061'))?.phase).toBe('model');
    expect(manifest.errorToLevel.E_ENG_6_1_S4_1).toBe('G06-04-01-L061');
    expect(manifest.curriculumNote).toMatch(/L061.*ENG\.6\.1\.S4\.a-b.*zero independent mastery/s);
    expect(manifest.outcomeIds).toContain('G6-ING-3');
    expect(manifest.outcomeIds).toContain('G6-ING-4');
    expect(manifest.outcomeIds).toContain('G6-ING-6');
    expect(manifest.outcomeIds).toContain('G6-ING-7');
    expect(manifest.status).toBe('in_development');
    expect(manifest.curriculumStatus).toBe('partially_verified');
  });
});

type Api = {
  state(): { stage: string; mistakes: number; turn: number; predictionClues: string[]; visitorClues: string[]; visitorBellHeard: boolean };
  legalActions(): { id: string }[];
  step(action: string): unknown;
  snapshot(): Record<string, unknown>;
  restore(snapshot: unknown): boolean;
};

async function start() {
  (globalThis as Record<string, unknown>).window = globalThis;
  await import(pathToFileURL(join(srcDir, 'ga-kernel.js')).href);
  const academyModule = await import(pathToFileURL(join(srcDir, 'academy.js')).href);
  const events: [string, Record<string, unknown>][] = [];
  const bridge = { embedded: false, on() {}, emit: (type: string, payload: Record<string, unknown>) => events.push([type, payload]) };
  const academy = academyModule.installAcademy({ render() {}, useDeskLamp() {}, setMuted() {}, bridge });
  return { api: academy.api as Api, academy, events };
}

const signature = (api: Api) => { const s = api.state(); return `${s.stage}|${s.predictionClues.length}|${s.visitorClues.length}|${s.visitorBellHeard}`; };

/** One unbroken path from the first task to the last, choosing by what each answer does. */
async function walk(wrongFirst: boolean) {
  const { api, academy, events } = await start();
  const visited: string[] = [];
  const unrestorable: string[] = [];
  const unanswered: string[] = [];
  const used = new Set<string>();
  for (let guard = 0; guard < 1500; guard += 1) {
    const stage = api.state().stage;
    visited.push(stage);
    if (!api.restore(api.snapshot())) unrestorable.push(stage);
    const actions = api.legalActions().map((a) => a.id).filter((a) => a !== 'wait' && a !== 'read-instead' && !/hint/.test(a));
    const before = api.snapshot();
    const from = signature(api);
    let forward: string | undefined;
    const wrong: string[] = [];
    for (const action of actions) {
      const mistakes = api.state().mistakes;
      const count = events.length;
      api.step(action);
      if (api.state().mistakes > mistakes) wrong.push(action);
      else if (!forward && signature(api) !== from && (!stage.endsWith('-playing') || /heard/.test(action))) forward = action;
      events.length = count;
      api.restore({ ...before, turn: 100000 });
    }
    if (stage === 'school-reflection-transfer-complete') forward = 'finish-game';
    if (!forward) { unanswered.push(stage); break; }
    used.add(forward);
    if (wrongFirst) for (const action of wrong) api.step(action);
    api.restore({ ...api.snapshot(), turn: Number(before.turn) });
    api.step(forward);
    if (forward === 'finish-game') break;
  }
  return { api, academy, events, visited, unrestorable, unanswered, used };
}

describe('My Daily Adventure path', () => {
  const levelIds = manifest.levels.map((level: { levelId: string }) => level.levelId);

  // The school day teaches these topics, so the older path steps over its own versions.
  const inDay = (level: string) => ['139', '140', '141', '143', '144', '145', '146', '148', '149', '157', '158', '159', '162', '165', '166', '171', '173', '174'].includes(level.slice(-3));

  it('takes a child through every older level not taught in the school day, and every step can be saved and reopened', async () => {
    const { events, unrestorable, unanswered } = await walk(false);
    expect(unanswered).toEqual([]);
    expect(unrestorable).toEqual([]);
    const completed = new Set(events.filter(([type]) => type === 'level_completed').map(([, p]) => p.levelId));
    expect(levelIds.filter((level: string) => !completed.has(level) && !inDay(level))).toEqual([]);
    expect([...completed].filter((level) => inDay(String(level)))).toEqual([]);
    expect(events.filter(([type]) => type === 'game_completed')).toHaveLength(1);
  }, 120000);

  it('puts a button or a tappable object on screen for every step of the path', async () => {
    // The kernel accepting an action is not enough: L157 and L160 led nowhere because nothing on screen sent it.
    const { used } = await walk(false);
    const world = join(srcDir, 'world');
    const sources = [join(srcDir, 'learning.js'), join(srcDir, 'main.js'), ...readdirSync(world).map((file) => join(world, file))].map((file) => readFileSync(file, 'utf8')).join('\n');
    for (const action of ['start-routine-sentence-rail', 'start-next-reading-reflection', 'finish-game']) expect(used.has(action)).toBe(true);
    expect([...used].filter((action) => action.startsWith('start-') || action === 'finish-game').filter((action) => !sources.includes(`'${action}'`))).toEqual([]);
  }, 120000);

  it('reads the short clock hand as drawn, so dropping it on 9 gives 9 and not 8', () => {
    const learning = readFileSync(join(srcDir, 'learning.js'), 'utf8');
    expect(learning).toContain('Math.round(a/(Math.PI/6)-minute/60)');
  });

  it('never counts a level as independent after a wrong answer', async () => {
    const { events } = await walk(true);
    const counted = events.filter(([type, p]) => type === 'level_completed' && Number(p.tasksIndependentCorrect) > 0);
    const dirty = new Set(events.filter(([type, p]) => type === 'attempt' && p.correct === false).map(([, p]) => p.levelId));
    expect(dirty.size).toBeGreaterThan(50);
    expect(counted.filter(([, p]) => dirty.has(p.levelId)).map(([, p]) => p.levelId)).toEqual([]);
  }, 120000);

  it('does not score the L175 free-text drafts', async () => {
    const { events } = await walk(false);
    const scored = events.filter(([type, p]) => type === 'attempt' && p.levelId === 'G06-04-01-L175').map(([, p]) => String(p.response));
    expect(scored.length).toBeGreaterThan(0);
    expect(scored.filter((response) => !response.includes('evidence'))).toEqual([]);
  }, 120000);

  it('gives every two-option question a third answer and reports it as wrong', async () => {
    const { CHOICES } = await import(pathToFileURL(join(srcDir, 'choices.js')).href);
    const { api, events } = await start();
    const template = api.snapshot();
    const missing: string[] = [];
    for (const stage of Object.keys(CHOICES)) {
      const clues = { predictionClues: ['select-paired-desks', 'select-question-cards'], visitorClues: ['select-visitor-badge', 'select-campus-map'], visitorBellHeard: true, announcementPlayed: true, announcementHeard: true };
      if (!api.restore({ ...template, ...clues, stage, turn: 100000 })) { missing.push(stage); continue; }
      events.length = 0;
      api.step(`alt:${stage}`);
      if (api.state().stage !== stage || api.state().mistakes !== 1 || events.some(([type, p]) => type === 'attempt' && p.correct !== false)) missing.push(stage);
    }
    expect(missing).toEqual([]);
  });

  it('plays only our own recordings and offers the text of every listening step', async () => {
    const { SPOKEN } = await import(pathToFileURL(join(srcDir, 'spoken.js')).href);
    const learning = readFileSync(join(srcDir, 'learning.js'), 'utf8');
    expect(learning).not.toMatch(/speechSynthesis|SpeechSynthesisUtterance/);
    const files = [...learning.matchAll(/new Audio\('(assets\/audio\/[^']+)'\)/g)].map((m) => m[1]);
    expect(files.length).toBeGreaterThan(9);
    expect(files.filter((file) => !existsSync(join(gamesDir, id, 'game', file)))).toEqual([]);
    const { events, visited } = await walk(false);
    expect(events.length).toBeGreaterThan(0);
    const listening = visited.filter((stage) => stage.endsWith('-playing'));
    expect(listening.length).toBeGreaterThan(10);
    expect(listening.filter((stage) => !Object.keys(SPOKEN).some((prefix) => stage.startsWith(prefix)))).toEqual([]);
  }, 120000);
});

describe('My Daily Adventure lunch hall (L159)', () => {
  it('sends only actions the kernel accepts, so old saves keep opening', async () => {
    const source = readFileSync(join(srcDir, 'slice', 'lost-property.js'), 'utf8');
    const lines = source.split('\n').filter((line) => /^ {2}'school-ownership-[a-z-]+': \{/.test(line));
    expect(lines).toHaveLength(11);
    const { api } = await start();
    const template = api.snapshot();
    const bad: string[] = [];
    for (const line of lines) {
      const [, stage] = /'(school-ownership-[a-z-]+)'/.exec(line)!;
      const actions = [...line.matchAll(/'((?:alt:)?(?:inspect|pick|deliver|match|start)-[a-z-]+|alt:[a-z-]+)'/g)].map((m) => m[1]);
      if (!actions.length) bad.push(stage);
      for (const action of actions) {
        if (!api.restore({ ...template, stage, turn: 100000 })) { bad.push(stage); continue; }
        const mistakes = api.state().mistakes;
        api.step(action);
        if (api.state().stage === stage && api.state().mistakes === mistakes) bad.push(`${stage} ${action}`);
      }
    }
    expect(bad).toEqual([]);
  });
});

describe('My Daily Adventure school day (shared kernel)', () => {
  const load = () => {
    const win: Record<string, any> = {};
    new Function('window', readFileSync(join(gamesDir, id, 'game', 'rules.js'), 'utf8'))(win);
    return win.GAME_RULES;
  };
  const begin = (R: any) => { const s = R.init(); R.apply(s, { id: 'start' }); return s; };

  it('has twenty levels of different tasks, each with a different second version, and few pick-a-line tasks', () => {
    const R = load();
    const all = R.TASKS.flatMap((t: any) => t.v.map((q: any) => JSON.stringify([q.say, q.good, q.map, q.target, q.time])));
    expect(R.DAY).toHaveLength(20);
    expect(R.TASKS).toHaveLength(45);
    expect(new Set(all).size).toBe(90);
    expect(R.TASKS.flatMap((t: any) => t.v).filter((q: any) => q.type !== 'count' && q.type !== 'clock' && q.spots.length < 3)).toEqual([]);
    expect(R.TASKS.filter((t: any) => t.v[0].type === 'say').length).toBeLessThanOrEqual(15);
    expect(new Set(R.TASKS.map((t: any) => t.v[0].type)).size).toBe(8);
  });

  it('offers only moves that change something, and every move on the answer path is offered', () => {
    const R = load();
    const s = R.init();
    for (const id of R.solve(R.init())) {
      expect(R.actions(s).map((a: any) => a.id), R.taskId(s)).toContain(id);
      R.apply(s, { id });
    }
    expect(s.done).toBe(true);
  });

  it('keeps a thing already put in its place when the next one is wrong', () => {
    const R = load();
    const s = begin(R);
    while (R.task(s).level !== 'G06-04-01-L159') R.apply(s, { id: R.solve({ ...structuredClone(s) })[0] });
    for (const action of ['t-notebook', 't-maya', 't-artcase', 't-leo']) R.apply(s, { id: action });
    expect(s.seq).toEqual(['notebook']);
    expect(s.events[0].payload).toMatchObject({ correct: false, errorCode: 'E_EX_OWNER_PRONOUN' });
  });

  it('counts a task as independent only without a mistake or a hint, then gives a new one', () => {
    const R = load();
    const s = begin(R);
    R.apply(s, { id: 't-park' });
    expect(s.events[0].payload).toMatchObject({ correct: false, errorCode: 'E_EX_ROUTE_EVIDENCE' });
    for (const action of ['t-busstop', 't-bakery', 'next']) R.apply(s, { id: action });
    expect(R.taskId(s)).toBe('G06-04-01-L149-walk-1');
    for (const action of R.solve(s)) { R.apply(s, { id: action }); if (s.events.some((e: any) => e.type === 'level_completed')) break; }
    expect(s.events.find((e: any) => e.type === 'level_completed').payload).toMatchObject({ tasksTotal: 3, tasksIndependentCorrect: 2 });
  });

  it('reaches the end of the school day from every look', () => {
    const R = load();
    for (let look = 0; look < R.LOOKS; look += 1) {
      const s = R.init();
      R.apply(s, { id: `look-${look}` });
      for (const action of R.solve(s)) R.apply(s, { id: action });
      expect([s.done, s.look]).toEqual([true, look]);
    }
  });
});
