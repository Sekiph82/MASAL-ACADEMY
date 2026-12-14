import { PHASES, type Phase } from './protocol';

/**
 * MASAL oyun manifesti (`masal.json`). Game-Anything `ga.json` yanında durur; öğrenme
 * çıktısı, seviye, hata→seviye eşlemesi, kaynak ve upstream yeniden kullanım kaydını taşır.
 */
export interface LevelSpec {
  levelId: string;
  title: string;
  phase: Phase;
  outcomeIds: string[];
  /** Bu seviyede tanınan hata kodları. */
  errorCodes: string[];
}

export interface MasalManifest {
  id: string;
  subjectId: string;
  title: string;
  topic: string;
  /** Oyunun dosya yolu, PWA köküne göre. */
  entry: string;
  status: 'candidate_unverified' | 'in_development' | 'testing' | 'released';
  outcomeIds: string[];
  /** Müfredat doğrulama durumu; doğrulanmamışsa kabuk bunu ebeveyn raporunda gösterir. */
  curriculumStatus: 'unverified' | 'partially_verified' | 'verified';
  levels: LevelSpec[];
  /** Hata kodu → öğretici seviye (ACADEMIC_TRANSFER.md §10). */
  errorToLevel: Record<string, string>;
  upstream: { commit: string; components: string[]; customCodeRationale: string };
  assetLicenses: string[];
}

const ID_RE = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,79}$/;

/** Manifesti doğrular; tüm sorunları liste olarak döndürür (boş liste = geçerli). */
export function validateManifest(m: unknown): string[] {
  const errs: string[] = [];
  if (typeof m !== 'object' || m === null) return ['manifest nesne değil'];
  const x = m as Record<string, unknown>;
  const need = (k: string, ok: boolean) => {
    if (!ok) errs.push(`${k} geçersiz`);
  };
  need('id', typeof x.id === 'string' && ID_RE.test(x.id));
  need('subjectId', typeof x.subjectId === 'string' && x.subjectId.length > 0);
  need('title', typeof x.title === 'string' && x.title.length > 0);
  need('topic', typeof x.topic === 'string');
  need('entry', typeof x.entry === 'string' && !x.entry.includes('..') && !/^[a-z]+:/i.test(x.entry));
  need('status', ['candidate_unverified', 'in_development', 'testing', 'released'].includes(x.status as string));
  need('curriculumStatus', ['unverified', 'partially_verified', 'verified'].includes(x.curriculumStatus as string));
  need('outcomeIds', Array.isArray(x.outcomeIds));
  if (!Array.isArray(x.levels) || x.levels.length === 0) {
    errs.push('levels boş');
    return errs;
  }
  const levelIds = new Set<string>();
  const allCodes = new Set<string>();
  for (const [i, l] of (x.levels as Record<string, unknown>[]).entries()) {
    if (typeof l.levelId !== 'string' || !ID_RE.test(l.levelId)) errs.push(`levels[${i}].levelId geçersiz`);
    else if (levelIds.has(l.levelId)) errs.push(`levels[${i}].levelId tekrar: ${l.levelId}`);
    else levelIds.add(l.levelId);
    if (!(PHASES as readonly unknown[]).includes(l.phase)) errs.push(`levels[${i}].phase geçersiz`);
    if (!Array.isArray(l.errorCodes)) errs.push(`levels[${i}].errorCodes geçersiz`);
    else for (const c of l.errorCodes as unknown[]) {
      if (typeof c !== 'string' || !/^E_[A-Z0-9_]+$/.test(c)) errs.push(`levels[${i}] hata kodu geçersiz: ${String(c)}`);
      else allCodes.add(c);
    }
  }
  const map = x.errorToLevel as Record<string, unknown> | undefined;
  if (typeof map !== 'object' || map === null) errs.push('errorToLevel geçersiz');
  else {
    for (const c of allCodes) if (!(c in map)) errs.push(`hata kodu eşlemesiz: ${c}`);
    for (const [c, lv] of Object.entries(map)) {
      if (typeof lv !== 'string' || !levelIds.has(lv)) errs.push(`errorToLevel[${c}] bilinmeyen seviye`);
    }
  }
  const up = x.upstream as Record<string, unknown> | undefined;
  if (!up || typeof up.commit !== 'string' || !/^[0-9a-f]{7,40}$/.test(up.commit)) errs.push('upstream.commit geçersiz');
  if (!up || !Array.isArray(up.components) || up.components.length === 0) errs.push('upstream.components boş');
  if (!Array.isArray(x.assetLicenses)) errs.push('assetLicenses geçersiz');
  return errs;
}
