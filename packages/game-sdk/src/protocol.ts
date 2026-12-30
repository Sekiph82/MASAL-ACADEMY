/**
 * MASAL oyun ↔ kabuk mesaj sözleşmesi (v1).
 *
 * Oyunlar Game-Anything "plain" paketleridir (window.__GA__ API v1). Bu sözleşme GA API'nin
 * üstüne öğrenme olaylarını ekler. Oyun öğrenci kimliğine hiçbir zaman erişmez; kabuk yalnız
 * takma kimlikle kayıt tutar. Bütün mesajlar düz JSON'dur ve hem gönderimde hem alımda doğrulanır.
 */

export const CHANNEL = 'masal-sdk' as const;
export const PROTOCOL_VERSION = 1 as const;

/** DEEP_LEARNING.md aşamaları + ACADEMIC_TRANSFER.md seviye sözleşmesi. */
export const PHASES = [
  'discover',
  'model',
  'guided',
  'partial',
  'diagnostic',
  'independent',
  'advanced',
  'transfer',
  'exam',
  'assessment',
] as const;
export type Phase = (typeof PHASES)[number];

/** Yardım düzeyi: 0 yardımsız, 1 yönlendirme, 2 adım ipucu, 3 çalışılmış adım gösterildi. */
export type HintLevel = 0 | 1 | 2 | 3;

export interface ReadyPayload {
  gaVersion: number;
  levelIds: string[];
}
export interface LevelStartedPayload {
  levelId: string;
  phase: Phase;
}
export interface TutorialCompletedPayload {
  levelId: string;
}
export interface AttemptPayload {
  levelId: string;
  taskId: string;
  /** Kritik işlem adımı kimliği (ör. "lcm", "scale-num"); adım değil sonuç denemesiyse "result". */
  stepId: string;
  correct: boolean;
  /** Hata kodu (ör. E_DEN_SUM); doğru denemede null. */
  errorCode: string | null;
  /** Bu deneme sırasında görülmüş en yüksek yardım düzeyi. */
  hintLevel: HintLevel;
  /** Öğrencinin yanıtı (kişisel veri içermez; sayı/ifade/seçim kimliği). */
  response: string;
}
export interface HintUsedPayload {
  levelId: string;
  taskId: string;
  hintLevel: HintLevel;
}
export interface LevelCompletedPayload {
  levelId: string;
  phase: Phase;
  tasksTotal: number;
  tasksCorrect: number;
  /** Yardımsız (hintLevel 0) doğru görev sayısı — bağımsız başarı ayrı raporlanır. */
  tasksIndependentCorrect: number;
}
export interface SavePayload {
  /** GA snapshot() çıktısı + oyunun ilerleme durumu; JSON. */
  snapshot: unknown;
}

/** Oyunun tüm seviyeleri bitti (son seviye tamamlandı). Öncesinde güncel `save` gönderilir. */
export interface GameCompletedPayload {
  levelsCompleted: number;
  levelsTotal: number;
}

export interface GameEventMap {
  ready: ReadyPayload;
  level_started: LevelStartedPayload;
  tutorial_completed: TutorialCompletedPayload;
  attempt: AttemptPayload;
  hint_used: HintUsedPayload;
  level_completed: LevelCompletedPayload;
  save: SavePayload;
  game_completed: GameCompletedPayload;
}
export type GameEventType = keyof GameEventMap;

export interface InitPayload {
  locale: 'tr';
  muted: boolean;
  /** Kayıtlı ilerleme varsa oyuna geri verilir (offline devam). */
  savedSnapshot: unknown | null;
  /** Kabuğun önerdiği başlangıç seviyesi (eksik kazanım yönlendirmesi). */
  startLevelId: string | null;
  /**
   * İsteğe bağlı ortak profil (geriye uyumlu): görünen ad ve sınıf. Görünen ad, çocuğun seçtiği takma ad ya da
   * sınıf listesindeki adıdır (iki adı varsa ikisi; sahip kararı 2026-12-30). Soyadı, e-posta veya kimlik asla gönderilmez.
   * Oyun bu adı yalnız ekranda gösterir; kaydına, loga veya dışarı yazmaz.
   */
  profile?: LearnerProfile;
}
export interface LearnerProfile {
  /** Görünen ad (takma ad ya da soyadsız ad), en çok 24 karakter. */
  nickname: string;
  /** Sınıf düzeyi (1–12). */
  grade: number;
}
export interface HostCommandMap {
  init: InitPayload;
  start: { levelId: string };
  pause: Record<string, never>;
  resume: Record<string, never>;
  set_muted: { muted: boolean };
}
export type HostCommandType = keyof HostCommandMap;

export interface Envelope<T extends string, P> {
  channel: typeof CHANNEL;
  v: typeof PROTOCOL_VERSION;
  gameId: string;
  seq: number;
  type: T;
  payload: P;
}
export type GameMessage = { [K in GameEventType]: Envelope<K, GameEventMap[K]> }[GameEventType];
export type HostMessage = { [K in HostCommandType]: Envelope<K, HostCommandMap[K]> }[HostCommandType];

// ---------------------------------------------------------------------------
// Doğrulayıcılar (bağımlılıksız). Hata durumunda neden döndürür.
// ---------------------------------------------------------------------------

type Check = (v: unknown) => string | null;
const isObj = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);
const ID_RE = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,79}$/;

const str = (max = 200): Check => (v) => (typeof v === 'string' && v.length <= max ? null : 'string bekleniyor');
const id: Check = (v) => (typeof v === 'string' && ID_RE.test(v) ? null : 'geçersiz kimlik');
const bool: Check = (v) => (typeof v === 'boolean' ? null : 'boolean bekleniyor');
const nat: Check = (v) => (Number.isSafeInteger(v) && (v as number) >= 0 ? null : 'doğal sayı bekleniyor');
const hint: Check = (v) => (v === 0 || v === 1 || v === 2 || v === 3 ? null : 'yardım düzeyi 0-3');
const phase: Check = (v) => ((PHASES as readonly unknown[]).includes(v) ? null : 'geçersiz aşama');
const nullable = (c: Check): Check => (v) => (v === null ? null : c(v));
/** Alan hiç gönderilmeyebilir (geriye uyumlu genişleme). */
const optional = (c: Check): Check => (v) => (v === undefined ? null : c(v));
const gradeNo: Check = (v) => (Number.isSafeInteger(v) && (v as number) >= 1 && (v as number) <= 12 ? null : 'sınıf 1-12');
const errCode: Check = (v) => (typeof v === 'string' && /^E_[A-Z0-9_]{1,40}$/.test(v) ? null : 'hata kodu E_XXX biçiminde olmalı');
const json = (maxBytes: number): Check => (v) => {
  try {
    const s = JSON.stringify(v);
    if (s === undefined) return 'JSON değil';
    return s.length <= maxBytes ? null : 'çok büyük';
  } catch {
    return 'JSON değil';
  }
};
const arrayOf = (c: Check, max: number): Check => (v) => {
  if (!Array.isArray(v) || v.length > max) return 'dizi bekleniyor';
  for (const x of v) {
    const e = c(x);
    if (e) return e;
  }
  return null;
};
const shape = (fields: Record<string, Check>): Check => (v) => {
  if (!isObj(v)) return 'nesne bekleniyor';
  for (const k of Object.keys(v)) if (!(k in fields)) return `bilinmeyen alan: ${k}`;
  for (const [k, c] of Object.entries(fields)) {
    const e = c(v[k]);
    if (e) return `${k}: ${e}`;
  }
  return null;
};

const gameEventChecks: Record<GameEventType, Check> = {
  ready: shape({ gaVersion: nat, levelIds: arrayOf(id, 400) }),
  level_started: shape({ levelId: id, phase }),
  tutorial_completed: shape({ levelId: id }),
  attempt: shape({
    levelId: id,
    taskId: id,
    stepId: id,
    correct: bool,
    errorCode: nullable(errCode),
    hintLevel: hint,
    response: str(200),
  }),
  hint_used: shape({ levelId: id, taskId: id, hintLevel: hint }),
  level_completed: shape({ levelId: id, phase, tasksTotal: nat, tasksCorrect: nat, tasksIndependentCorrect: nat }),
  save: shape({ snapshot: json(512 * 1024) }),
  game_completed: shape({ levelsCompleted: nat, levelsTotal: nat }),
};

const hostCommandChecks: Record<HostCommandType, Check> = {
  init: shape({
    locale: (v) => (v === 'tr' ? null : "yalnız 'tr'"),
    muted: bool,
    savedSnapshot: (v) => (v === null ? null : json(512 * 1024)(v)),
    startLevelId: nullable(id),
    profile: optional(shape({ nickname: str(24), grade: gradeNo })),
  }),
  start: shape({ levelId: id }),
  pause: shape({}),
  resume: shape({}),
  set_muted: shape({ muted: bool }),
};

function checkEnvelope(m: unknown): string | null {
  if (!isObj(m)) return 'nesne değil';
  if (m.channel !== CHANNEL) return 'kanal uyumsuz';
  if (m.v !== PROTOCOL_VERSION) return 'sürüm uyumsuz';
  if (id(m.gameId)) return 'gameId geçersiz';
  if (nat(m.seq)) return 'seq geçersiz';
  for (const k of Object.keys(m)) {
    if (!['channel', 'v', 'gameId', 'seq', 'type', 'payload'].includes(k)) return `bilinmeyen alan: ${k}`;
  }
  return null;
}

export type Validation<T> = { ok: true; value: T } | { ok: false; error: string };

export function validateGameMessage(m: unknown): Validation<GameMessage> {
  const e = checkEnvelope(m);
  if (e) return { ok: false, error: e };
  const msg = m as Record<string, unknown>;
  const c = gameEventChecks[msg.type as GameEventType];
  if (!c) return { ok: false, error: `bilinmeyen olay: ${String(msg.type)}` };
  const pe = c(msg.payload);
  if (pe) return { ok: false, error: pe };
  if (msg.type === 'level_completed') {
    const p = msg.payload as unknown as LevelCompletedPayload;
    if (p.tasksCorrect > p.tasksTotal || p.tasksIndependentCorrect > p.tasksCorrect) {
      return { ok: false, error: 'tutarsız sayımlar' };
    }
  }
  if (msg.type === 'attempt') {
    const p = msg.payload as unknown as AttemptPayload;
    if (p.correct && p.errorCode !== null) return { ok: false, error: 'doğru denemede hata kodu olamaz' };
    if (!p.correct && p.errorCode === null) return { ok: false, error: 'yanlış denemede hata kodu zorunlu' };
  }
  return { ok: true, value: m as GameMessage };
}

export function validateHostMessage(m: unknown): Validation<HostMessage> {
  const e = checkEnvelope(m);
  if (e) return { ok: false, error: e };
  const msg = m as Record<string, unknown>;
  const c = hostCommandChecks[msg.type as HostCommandType];
  if (!c) return { ok: false, error: `bilinmeyen komut: ${String(msg.type)}` };
  const pe = c(msg.payload);
  if (pe) return { ok: false, error: pe };
  return { ok: true, value: m as HostMessage };
}
