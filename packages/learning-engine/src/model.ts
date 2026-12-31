/**
 * MASAL öğrenme veri modeli (ARCHITECTURE.md, ASSESSMENT.md, ACADEMIC_TRANSFER.md, DEEP_LEARNING.md).
 * Öğrenci yalnız takma kimlikle (learnerId: UUID) temsil edilir; ad, e-posta vb. tutulmaz.
 */

export type SourceType = 'official_meb' | 'meb_recommended' | 'original';
export type RightsStatus = 'unverified' | 'link_only' | 'permitted' | 'not_permitted';

/** M03-T06: kritik işlem adımı. Doğru sonuç tek başına ustalık değildir; adımlar ayrıca değerlendirilir. */
export interface CriticalStep {
  stepId: string;
  description: string;
  /** Bu adımda yapılan tipik hatalar (hata kodu → açıklama). */
  errorCodes: string[];
  /** Ustalık için bu adımın yardımsız doğru üretilmesi zorunlu mu? */
  requiredForMastery: boolean;
}

/** Açık uçlu yanıtlar için rubrik ölçütü. */
export interface RubricCriterion {
  criterionId: string;
  description: string;
  maxPoints: number;
  /** Bu ölçüt yalnız insan (ebeveyn/öğretmen) tarafından puanlanabilir mi? */
  humanOnly: boolean;
}

/**
 * Yardım düzeyleri (ACADEMIC_TRANSFER.md: yardımlar aşamalı azalır).
 * 0 yardımsız · 1 yönlendirme · 2 adım ipucu · 3 çalışılmış adım gösterildi.
 */
export type HelpLevel = 0 | 1 | 2 | 3;

export type QuestionKind = 'multiple_choice' | 'matching' | 'numeric' | 'fraction' | 'ordering' | 'open_ended';

export interface Question {
  questionId: string;
  familyId: string;
  sourceType: SourceType;
  rightsStatus: RightsStatus;
  sourceUrl: string | null;
  outcomeIds: string[];
  /** Çok çıktılı soruda alt puan anahtarı yoksa kesin tanı verilmez. */
  subscoreOutcomeIds: string[] | null;
  kind: QuestionKind;
  prompt: string;
  options: string[];
  /** Beklenen cevap; çoktan seçmelide seçenek indeksi, sayısalda sayı metni, kesirde "a/b". */
  answer: string | string[] | null;
  /** Kabul edilen eşdeğer cevaplar (ör. "3/4", "6/8", "0,75"). */
  acceptedEquivalents: string[];
  /** true ise sadeleştirilmiş biçim ayrıca istenir; eşdeğer sadeleşmemiş cevap doğru ama E_REDUCE işaretlenir. */
  requireSimplest: boolean;
  rubric: RubricCriterion[] | null;
  criticalSteps: CriticalStep[];
  explanation: string;
  verified: boolean;
}

export interface Attempt {
  attemptId: string;
  learnerId: string;
  questionId: string;
  familyId: string;
  outcomeIds: string[];
  /** Kaynak bağlamı: oyun içi görev mi, ayrı test mi? */
  context: 'game' | 'test' | 'review';
  phase: string;
  correct: boolean | null; // null: insan incelemesi bekliyor
  errorCodes: string[];
  helpLevel: HelpLevel;
  /** Bu soru ailesi öğrencinin daha önce gördüğü bir aile mi? (yeni görev ustalık şartı) */
  novel: boolean;
  /** Tanısal amaçlı; hız başarı ölçüsü değildir. */
  durationMs: number;
  testVersion: string | null;
  at: string; // ISO zaman
  // --- Ortak adaptif öğrenme (docs/ADAPTIVE_LEARNING.md). Hepsi isteğe bağlı: eski kayıtlar aynen okunur. ---
  gameId?: string;
  levelId?: string;
  stepId?: string;
  /** Görevin bu oynanışına özgü kimlik; aynı görevin adımları ve denemeleri aynı kimliği taşır. */
  taskInstanceId?: string;
  /** Görev ailesi (yalnız sayıları değişen sorular aynı ailedir). */
  variantFamilyId?: string;
  /** Doğrulanmış alt beceri kimlikleri; yoksa outcomeIds kullanılır. */
  skillIds?: string[];
  /** false: hareket ya da parkur hatası; öğrenme kanıtı değildir. */
  academic?: boolean;
}

export type Band = 'advance' | 'reinforce' | 'related_levels' | 'guided_repeat' | 'prerequisite_check';

export interface OutcomeAnalysis {
  outcomeId: string;
  /** Yardımsız (helpLevel 0) ve puanlanmış ölçüm sayısı. */
  independentEvidence: number;
  independentScore: number | null; // 0..100
  aidedScore: number | null;
  band: Band | null;
  /** En az 3 bağımsız ölçüm yoksa true (ASSESSMENT.md). */
  insufficientEvidence: boolean;
  /** Yeni (görülmemiş) görevde yardımsız ≥80 */
  mastered: boolean;
  /** En sık hata kodları (azalan). */
  topErrors: { code: string; count: number }[];
  pendingHumanReview: number;
}
