/**
 * Öğrenci belleği: kanıtlardan yeniden üretilen beceri durumu.
 *
 * Tahmin güncellemesi, destek kademesi, takılınca önkoşula dönme, yanlışın üç görev sonra geri gelmesi ve uzun aradan
 * sonra ısınma Wildblocks'un Brain sınıfından uyarlandı:
 *   https://github.com/a-better-life/wildblocks  js/math.js  8bcd299e837c2d159eff400db7b9050f72bddc51
 *   MIT License, Copyright (c) 2026 Brandon Turner (metin: packages/learning-engine/THIRD_PARTY.md)
 * Değişiklikler: K-5 içeriği, hız ödülü ve "hızlı cevap" kuralı alınmadı; durum saklanmaz, kanıtlardan hesaplanır;
 * tahmin (estimate) yalnız görev seçer. Ustalık kararı her zaman ASSESSMENT.md eşikleriyle ayrıca verilir.
 */
import { bandFor, THRESHOLDS } from './analysis';
import type { Evidence } from './evidence';
import { INDEPENDENT_PHASES } from './evidence';
import type { Band } from './model';
import { recordReview, startReview, type ReviewItem } from './review';
import type { SkillGraph } from './skills';

const DAY = 86_400_000;
/** Mikro beceri tekrarı (Wildblocks fact aralıkları). Akademik kalıcılık takvimi (1/3/7/14/30) review.ts'dedir. */
export const MICRO_GAP_DAYS = [0.5, 2, 6, 14, 30] as const;
export const STRONG = 0.8;
/** Keşifte "biliyor olabilir" tahmini. */
const GUESS = 0.82;
export const REPAIR_AFTER = 3;
export const WARMUP_AFTER_DAYS = 4;

export type SkillStatus = 'unknown' | 'learning' | 'independent' | 'retained' | 'insufficient';

export interface SkillState {
  skillId: string;
  /** 0..1 görev seçme tahmini. Not ya da ustalık değildir, ekranda yüzde olarak gösterilmez. */
  estimate: number;
  /** Keşif sırasında tahmin edildi, henüz sınanmadı. */
  guess: boolean;
  seen: number;
  cleanRun: number;
  misses: number;
  recent: boolean[];
  /** Fazladan destek verilecek kalan görev sayısı. */
  boost: number;
  /** Bu sayaca kadar dinlenir; önce önkoşul çalışılır. */
  restUntil: number;
  microStreak: number;
  microDue: number | null;
  independentEvidence: number;
  independentScore: number | null;
  aidedScore: number | null;
  band: Band | null;
  mastered: boolean;
  /** Ustalık yalnız eski biçimli kayıtlara dayanıyorsa 'legacy'. */
  confidence: 'verified' | 'legacy' | null;
  status: SkillStatus;
  review: ReviewItem | null;
  topErrors: { code: string; count: number }[];
  pendingHumanReview: number;
  lastAt: number | null;
}

export interface Repair {
  skillId: string;
  familyId: string;
  errorCode: string | null;
  /** Dersteki kaçıncı görevden sonra geri gelsin. */
  dueCount: number;
}

export interface LearnerState {
  learnerId: string;
  skills: Map<string, SkillState>;
  repairs: Repair[];
  /** Ders başına görülen görev sayısı; "üç görev sonra" bununla sayılır, oturum kapansa da sürer. */
  counts: Map<string, number>;
  /** Peş peşe temiz çözülemeyen görev sayısı (ders başına). */
  missRow: Map<string, number>;
  lastAt: number | null;
}

const fresh = (skillId: string): SkillState => ({
  skillId, estimate: 0, guess: false, seen: 0, cleanRun: 0, misses: 0, recent: [], boost: 0, restUntil: 0, microStreak: 0, microDue: null,
  independentEvidence: 0, independentScore: null, aidedScore: null, band: null, mastered: false, confidence: null, status: 'unknown',
  review: null, topErrors: [], pendingHumanReview: 0, lastAt: null,
});
const pct = (l: Evidence[]) => (l.length ? Math.round((l.filter((e) => e.correct).length / l.length) * 1000) / 10 : null);

/** Tahmine göre destek: 2 çok, 1 az, 0 yok. Bağımsız ve sınav aşamalarında çağıran hiç destek vermez. */
export function supportFor(s: Pick<SkillState, 'estimate' | 'boost'>): 0 | 1 | 2 {
  const base = s.estimate < 0.4 ? 2 : s.estimate < 0.72 ? 1 : 0;
  return Math.min(2, base + (s.boost > 0 ? 1 : 0)) as 0 | 1 | 2;
}

/** Ustalık: en az 3 bağımsız kanıt ve yeni ailelerde en az 3 kanıtla ≥ %80 (ASSESSMENT.md; Wildblocks tahmini kullanılmaz). */
function judge(list: Evidence[]) {
  const scored = list.filter((e) => e.correct !== null);
  const indep = scored.filter((e) => e.help === 0 && INDEPENDENT_PHASES.has(e.phase));
  // Bağımsız puan ilk denemeye bakar: deneye deneye bulunan doğru, bağımsız başarı değildir.
  const score = indep.length ? Math.round((indep.filter((e) => e.clean).length / indep.length) * 1000) / 10 : null;
  const enough = indep.length >= THRESHOLDS.minEvidence;
  const test = (l: Evidence[]) => l.length >= THRESHOLDS.minEvidence && (l.filter((e) => e.clean).length / l.length) * 100 >= THRESHOLDS.mastery;
  const novel = scored.filter((e) => e.novel && e.help === 0);
  const mastered = enough && test(novel);
  return {
    independentEvidence: indep.length,
    independentScore: score,
    aidedScore: pct(scored.filter((e) => !(e.help === 0 && INDEPENDENT_PHASES.has(e.phase)))),
    band: enough && score !== null ? bandFor(score) : null,
    mastered,
    confidence: mastered ? (test(novel.filter((e) => e.confidence === 'verified')) ? 'verified' : 'legacy') : null,
  } as const;
}

/** Kanıtları baştan sona işleyip öğrencinin durumunu üretir. Aynı kanıtlar her zaman aynı durumu verir. */
export function learnerState(evidence: readonly Evidence[], graph: SkillGraph, learnerId: string): LearnerState {
  const skills = new Map([...graph.skills.keys()].map((id) => [id, fresh(id)]));
  const st: LearnerState = { learnerId, skills, repairs: [], counts: new Map(), missRow: new Map(), lastAt: null };
  const past = new Map<string, Evidence[]>();
  const counted = new Set<string>();

  for (const e of evidence) {
    if (e.learnerId !== learnerId || e.skillId === null) continue;
    const def = graph.skills.get(e.skillId);
    if (!def) continue;
    const k = skills.get(e.skillId)!;
    const list = past.get(e.skillId) ?? past.set(e.skillId, []).get(e.skillId)!;
    list.push(e);
    k.lastAt = e.at;
    st.lastAt = e.at;
    if (e.correct === null) { k.pendingHumanReview++; continue; }

    if (!counted.has(e.taskKey)) { // iki beceri ölçen tek görev, sayacı bir kez ilerletir
      counted.add(e.taskKey);
      st.counts.set(def.subject, (st.counts.get(def.subject) ?? 0) + 1);
    }
    const count = st.counts.get(def.subject)!;
    st.missRow.set(def.subject, e.clean ? 0 : (st.missRow.get(def.subject) ?? 0) + 1);
    k.seen++;
    k.recent = [...k.recent, e.clean].slice(-6);

    if (e.clean) {
      k.cleanRun++;
      k.misses = 0;
      const unaided = INDEPENDENT_PHASES.has(e.phase) || e.phase === 'diagnostic';
      k.estimate += (1 - k.estimate) * (unaided ? 0.3 : 0.2);
      // Rehberli görevler tek başına "güçlü" saydırmaz: yardımsız kanıt gerekir.
      if (!unaided && !k.guess && k.independentScore === null) k.estimate = Math.min(k.estimate, 0.79);
      if (e.phase === 'diagnostic') {
        // Keşifte doğru: bu beceri ve altındaki hiç denenmemişler "biliyor olabilir" sayılır; ilk fırsatta sınanır.
        const raise = (id: string) => {
          const q = skills.get(id)!;
          if (id !== e.skillId && q.seen > 0) return;
          if (q.estimate < STRONG) { q.estimate = GUESS; q.guess = true; }
          graph.skills.get(id)!.prerequisites.forEach(raise);
        };
        raise(e.skillId);
      }
      if (k.boost > 0) k.boost--;
      if (k.guess && k.cleanRun >= 2 && e.phase !== 'diagnostic') k.guess = false;
      k.microStreak++;
      k.microDue = def.micro ? e.at + MICRO_GAP_DAYS[Math.min(k.microStreak, MICRO_GAP_DAYS.length) - 1]! * DAY : null;
      st.repairs = st.repairs.filter((r) => !(r.skillId === e.skillId && r.familyId !== e.familyId && r.dueCount <= count));
    } else {
      k.cleanRun = 0;
      k.microStreak = 0;
      k.microDue = def.micro ? e.at : null;
      const helped = e.correct === true;
      k.misses += helped ? 0.5 : 1;
      k.boost = helped ? 2 : 3;
      k.estimate = k.guess ? Math.min(k.estimate, helped ? 0.55 : 0.4) : k.estimate * (helped ? 0.93 : k.mastered ? 0.88 : 0.76);
      k.guess = false;
      st.repairs = [
        ...st.repairs.filter((r) => r.skillId !== e.skillId),
        { skillId: e.skillId, familyId: e.familyId, errorCode: e.errorCodes[0] ?? null, dueCount: count + REPAIR_AFTER },
      ].slice(-8);
      const wrong = k.recent.filter((x) => !x).length;
      if (k.seen >= 4 && (k.misses >= 3 || (k.recent.length >= 5 && wrong >= 4))) {
        // Takıldı: bu beceri dinlensin, altındaki en zayıf beceriye dönülsün.
        k.misses = 0;
        k.recent = [];
        k.estimate = Math.min(k.estimate, 0.3);
        const pre = def.prerequisites.map((p) => skills.get(p)!).sort((a, b) => a.estimate - b.estimate)[0];
        if (pre) {
          k.restUntil = count + 9;
          pre.estimate = Math.min(pre.estimate, 0.7);
          pre.boost = Math.max(pre.boost, 1);
          pre.restUntil = 0;
          pre.guess = false;
        }
      }
    }

    const was = k.mastered;
    Object.assign(k, judge(list));
    if (k.mastered && !was && !k.review) k.review = startReview(learnerId, def.outcomeId, new Date(e.at));
    else if (k.review && !k.review.retained && e.help === 0 && INDEPENDENT_PHASES.has(e.phase) && e.at >= Date.parse(k.review.dueAt)) {
      k.review = recordReview(k.review, e.clean, new Date(e.at));
    }
    const errs = new Map<string, number>();
    for (const x of list) for (const c of x.errorCodes) errs.set(c, (errs.get(c) ?? 0) + 1);
    k.topErrors = [...errs].map(([code, n]) => ({ code, count: n })).sort((x, y) => y.count - x.count || x.code.localeCompare(y.code));
  }

  for (const k of skills.values()) {
    k.status = !k.seen && !k.pendingHumanReview ? 'unknown'
      : k.mastered ? (k.review?.retained ? 'retained' : 'independent')
      : k.independentEvidence < THRESHOLDS.minEvidence ? 'insufficient' : 'learning';
  }
  return st;
}
