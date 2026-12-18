import { describe, expect, it, vi } from 'vitest';
import { GameHost, validateGameMessage, validateHostMessage, validateManifest } from '../src';

const env = (type: string, payload: unknown, seq = 0, gameId = 'G06-01-07') => ({
  channel: 'masal-sdk',
  v: 1,
  gameId,
  seq,
  type,
  payload,
});

const attempt = (over: Record<string, unknown> = {}) => ({
  levelId: 'L04',
  taskId: 'T1',
  stepId: 'lcm',
  correct: false,
  errorCode: 'E_LCM',
  hintLevel: 0,
  response: '24',
  ...over,
});

describe('oyun olayı doğrulama', () => {
  it('geçerli deneme olayını kabul eder', () => {
    expect(validateGameMessage(env('attempt', attempt())).ok).toBe(true);
  });
  it('yanlış denemede hata kodunu zorunlu kılar', () => {
    const r = validateGameMessage(env('attempt', attempt({ errorCode: null })));
    expect(r.ok).toBe(false);
  });
  it('doğru denemede hata kodunu reddeder', () => {
    expect(validateGameMessage(env('attempt', attempt({ correct: true }))).ok).toBe(false);
  });
  it('bilinmeyen alanı, olay türünü ve kanalı reddeder', () => {
    expect(validateGameMessage(env('attempt', attempt({ studentName: 'x' }))).ok).toBe(false);
    expect(validateGameMessage(env('cheat', {})).ok).toBe(false);
    expect(validateGameMessage({ ...env('ready', { gaVersion: 1, levelIds: [] }), channel: 'other' }).ok).toBe(false);
    expect(validateGameMessage({ ...env('ready', { gaVersion: 1, levelIds: [] }), extra: 1 }).ok).toBe(false);
  });
  it('tutarsız seviye sayımlarını reddeder (bağımsız > doğru)', () => {
    const p = { levelId: 'L1', phase: 'independent', tasksTotal: 3, tasksCorrect: 2, tasksIndependentCorrect: 3 };
    expect(validateGameMessage(env('level_completed', p)).ok).toBe(false);
    expect(validateGameMessage(env('level_completed', { ...p, tasksIndependentCorrect: 1 })).ok).toBe(true);
  });
  it('oyun bitti olayını yalnız seviye sayılarıyla kabul eder', () => {
    expect(validateGameMessage(env('game_completed', { levelsCompleted: 16, levelsTotal: 16 })).ok).toBe(true);
    expect(validateGameMessage(env('game_completed', { levelsCompleted: -1, levelsTotal: 16 })).ok).toBe(false);
    expect(validateGameMessage(env('game_completed', { levelsCompleted: 1, levelsTotal: 16, name: 'x' })).ok).toBe(false);
  });
  it('geçersiz aşama ve yardım düzeyini reddeder', () => {
    expect(validateGameMessage(env('level_started', { levelId: 'L1', phase: 'boss' })).ok).toBe(false);
    expect(validateGameMessage(env('hint_used', { levelId: 'L1', taskId: 'T', hintLevel: 4 })).ok).toBe(false);
  });
  it('kabuk komutlarında yalnız Türkçe yerel ayarı kabul eder', () => {
    const init = { locale: 'tr', muted: false, savedSnapshot: null, startLevelId: null };
    expect(validateHostMessage(env('init', init)).ok).toBe(true);
    expect(validateHostMessage(env('init', { ...init, locale: 'en' })).ok).toBe(false);
  });
  it('isteğe bağlı profil: yalnız takma ad + sınıf; yoksa da geçerli (geriye uyumlu)', () => {
    const init = { locale: 'tr', muted: false, savedSnapshot: null, startLevelId: null };
    expect(validateHostMessage(env('init', { ...init, profile: { nickname: 'Kaşif 3f2a', grade: 6 } })).ok).toBe(true);
    expect(validateHostMessage(env('init', { ...init, profile: { nickname: 'x'.repeat(25), grade: 6 } })).ok).toBe(false);
    expect(validateHostMessage(env('init', { ...init, profile: { nickname: 'Ada', grade: 13 } })).ok).toBe(false);
    expect(validateHostMessage(env('init', { ...init, profile: { nickname: 'Ada', grade: 6, email: 'a@b.c' } })).ok).toBe(false);
  });
});

describe('GameHost', () => {
  const frame = {} as Window;
  const make = () => {
    const onReject = vi.fn();
    const listenOn = { addEventListener: vi.fn(), removeEventListener: vi.fn() } as unknown as Window;
    const host = new GameHost({ gameId: 'G06-01-07', target: () => frame, origin: 'https://app.local', listenOn, onReject });
    return { host, onReject };
  };

  it('köken ve kaynak pencereyi doğrular', () => {
    const { host, onReject } = make();
    const data = env('tutorial_completed', { levelId: 'L1' });
    expect(host.receive({ origin: 'https://evil.example', source: frame, data })).toBe(false);
    expect(host.receive({ origin: 'https://app.local', source: {} as Window, data })).toBe(false);
    expect(onReject).toHaveBeenCalledTimes(2);
  });

  it('tekrar gönderilen mesajı bir kez işler (idempotent)', () => {
    const { host } = make();
    const fn = vi.fn();
    host.on('attempt', fn);
    const data = env('attempt', attempt(), 5);
    expect(host.receive({ origin: 'https://app.local', source: frame, data })).toBe(true);
    expect(host.receive({ origin: 'https://app.local', source: frame, data })).toBe(false);
    expect(fn).toHaveBeenCalledTimes(1);
    expect(fn.mock.calls[0]?.[0]).toMatchObject({ errorCode: 'E_LCM' });
  });

  it('başka oyunun mesajını reddeder', () => {
    const { host } = make();
    const data = env('tutorial_completed', { levelId: 'L1' }, 0, 'G06-02-20');
    expect(host.receive({ origin: 'https://app.local', source: frame, data })).toBe(false);
  });
});

describe('manifest doğrulama', () => {
  const base = {
    id: 'G06-01-07',
    subjectId: 'MAT',
    title: 'Pizza İmparatorluğu',
    topic: 'Kesirler',
    entry: 'games/G06-01-07/game/index.html',
    status: 'in_development',
    curriculumStatus: 'unverified',
    outcomeIds: [],
    levels: [
      { levelId: 'L01', title: 'Eş parçalar', phase: 'model', outcomeIds: [], errorCodes: ['E_UNEQUAL'] },
      { levelId: 'L04', title: 'Ortak payda', phase: 'guided', outcomeIds: [], errorCodes: ['E_DEN_SUM', 'E_LCM'] },
    ],
    errorToLevel: { E_UNEQUAL: 'L01', E_DEN_SUM: 'L04', E_LCM: 'L04' },
    upstream: { commit: '6f511d4', components: ['ga-kernel.js'], customCodeRationale: '' },
    assetLicenses: [],
  };
  it('geçerli manifesti kabul eder', () => {
    expect(validateManifest(base)).toEqual([]);
  });
  it('eşlemesiz hata kodunu ve bilinmeyen hedef seviyeyi yakalar', () => {
    const errs = validateManifest({ ...base, errorToLevel: { E_UNEQUAL: 'L01', E_DEN_SUM: 'L99' } });
    expect(errs.some((e) => e.includes('E_LCM'))).toBe(true);
    expect(errs.some((e) => e.includes('bilinmeyen seviye'))).toBe(true);
  });
  it('dış URL veya üst dizine çıkan entry yolunu reddeder', () => {
    expect(validateManifest({ ...base, entry: 'https://x.com/a.html' })).toContain('entry geçersiz');
    expect(validateManifest({ ...base, entry: '../a.html' })).toContain('entry geçersiz');
  });
  it('tekrar eden seviye kimliğini yakalar', () => {
    const lv = base.levels[0]!;
    expect(validateManifest({ ...base, levels: [lv, lv] }).some((e) => e.includes('tekrar'))).toBe(true);
  });
});
