/**
 * Sıradaki öğrenme görevi. Kararı ortak motor verir; oyun görevi kendi dünyasında ve kendi kurallarıyla oynatır.
 * Seviye keşfi, ısınma ve seçim sırası Wildblocks Brain.chooseSkill/placementPick'ten uyarlandı (MIT, learner.ts başlığı).
 */
import type { Evidence } from './evidence';
import { STRONG, supportFor, WARMUP_AFTER_DAYS, type LearnerState, type SkillState } from './learner';
import type { SkillGraph, TaskRef } from './skills';

export type Why = 'repair' | 'prerequisite' | 'review' | 'alternative' | 'warmup' | 'easy' | 'diagnose' | 'new' | 'practice';

export interface Suggestion {
  why: Why;
  /** Çocuğa gösterilebilir kısa neden. */
  reason: string;
  skillId: string;
  outcomeId: string;
  gameId: string;
  levelId: string;
  familyId: string;
  phase: string;
  support: 0 | 1 | 2;
  confidence: 'verified' | 'legacy' | 'none';
  /** İki başarısız kalıcılık tekrarından sonra öğretmen ya da veli de baksın. */
  askHuman: boolean;
}

export interface PlanOptions {
  now: number;
  subject?: string;
  /** Yalnız bu oyunun görevleri (oyun içi seçim). */
  gameId?: string;
  limit?: number;
  /** Öğrenci ısınmayı istemezse false. */
  warmup?: boolean;
}

const REASON: Record<Why, string> = {
  repair: 'Geçen sefer karışan yeri yeni bir örnekle dene.',
  prerequisite: 'Önce bunun altındaki adımı sağlamlaştır.',
  review: 'Bunu öğrenmiştin; hâlâ aklında mı bir bak.',
  alternative: 'Bunu bu kez başka bir oyunda dene.',
  warmup: 'Bir süredir yoktun; bildiğin bir şeyle ısın.',
  easy: 'Kolay bir görevle devam et.',
  diagnose: 'Bunu biliyor gibisin; bir görevle göster.',
  new: 'Sıradaki yeni konu.',
  practice: 'Yolun yarısındasın; biraz daha çalış.',
};
const DAY = 86_400_000;

/**
 * Öneri listesi (en önemli önce). Sıra: onarım ve önkoşul → zamanı gelen tekrar → tahminin sınanması → başlanmış beceri → yeni beceri.
 * Aynı beceri listede bir kez yer alır; mikro ve akademik tekrar çakışırsa tek görev olur.
 */
export function plan(state: LearnerState, graph: SkillGraph, evidence: readonly Evidence[], opts: PlanOptions): Suggestion[] {
  const tasks = graph.tasks.filter((t) => t.available && (!opts.gameId || t.gameId === opts.gameId));
  const inScope = (id: string) => !opts.subject || graph.skills.get(id)?.subject === opts.subject;
  const done = new Map<string, number>();
  for (const e of evidence) if (e.learnerId === state.learnerId) done.set(`${e.gameId}|${e.familyId}`, e.at);
  const s = (id: string): SkillState => state.skills.get(id)!;
  const strong = (id: string) => s(id).mastered || s(id).estimate >= STRONG;
  const count = (id: string) => state.counts.get(graph.skills.get(id)!.subject) ?? 0;
  const out: Suggestion[] = [];

  /** En az görülen aile, sonra istenen aşama; hiç görev yoksa öneri çıkmaz. */
  const pick = (skillId: string, phases: string[], avoid: { familyId?: string; gameId?: string } = {}): TaskRef | null => {
    const rank = (t: TaskRef) => { const i = phases.indexOf(t.phase); return i < 0 ? phases.length : i; };
    const l = tasks.filter((t) => t.skillId === skillId && t.familyId !== avoid.familyId);
    const other = l.filter((t) => t.gameId !== avoid.gameId);
    return (avoid.gameId && other.length ? other : l).slice().sort((a, b) =>
      rank(a) - rank(b)
      || (done.get(`${a.gameId}|${a.familyId}`) ?? 0) - (done.get(`${b.gameId}|${b.familyId}`) ?? 0)
      || a.gameId.localeCompare(b.gameId) || a.levelId.localeCompare(b.levelId))[0] ?? null;
  };
  const add = (why: Why, skillId: string, phases: string[], avoid?: { familyId?: string; gameId?: string }) => {
    if (!inScope(skillId) || out.some((x) => x.skillId === skillId)) return;
    const t = pick(skillId, phases, avoid);
    if (!t) return;
    const k = s(skillId), solo = ['independent', 'transfer', 'exam', 'assessment', 'diagnostic'].includes(t.phase);
    out.push({
      why, reason: REASON[why], skillId, outcomeId: graph.skills.get(skillId)!.outcomeId, gameId: t.gameId, levelId: t.levelId, familyId: t.familyId,
      phase: t.phase, support: solo ? 0 : supportFor(k), confidence: k.confidence ?? 'none', askHuman: !!k.review?.escalated,
    });
  };
  const GUIDED = ['guided', 'partial', 'model'], SOLO = ['independent', 'transfer'], ids = [...graph.skills.keys()].filter(inScope);
  const lastGame = (id: string) => evidence.filter((e) => e.learnerId === state.learnerId && e.skillId === id).at(-1)?.gameId;
  const recentMiss = (id: string) => (state.missRow.get(graph.skills.get(id)!.subject) ?? 0) >= 2;

  // 1. Peş peşe iki kez zorlandıysa önce başarabileceği bir görev.
  const known = ids.filter(strong).sort((a, b) => (graph.depth.get(b)! - graph.depth.get(a)!) || (s(a).lastAt ?? 0) - (s(b).lastAt ?? 0));
  if (known[0] && recentMiss(known[0])) add('easy', known[0], SOLO);

  // 2. Uzun aradan sonra ısınma: en temel bilinenlerden.
  const away = state.lastAt !== null && opts.now - state.lastAt > WARMUP_AFTER_DAYS * DAY;
  if (opts.warmup !== false && away && known.length) add('warmup', known.at(-1)!, SOLO);

  // 3. Yanlışın onarımı; beceri dinleniyorsa altındaki en zayıf önkoşul.
  for (const r of state.repairs) {
    if (!state.skills.has(r.skillId) || !inScope(r.skillId)) continue;
    const resting = s(r.skillId).restUntil > count(r.skillId);
    const weak = graph.skills.get(r.skillId)!.prerequisites.filter((p) => !strong(p)).sort((a, b) => s(a).estimate - s(b).estimate)[0];
    if (resting && weak) add('prerequisite', weak, GUIDED);
    else if (r.dueCount <= count(r.skillId) || away) add('repair', r.skillId, GUIDED, { familyId: r.familyId });
  }
  for (const id of ids) {
    if (s(id).band !== 'prerequisite_check') continue;
    for (const p of graph.skills.get(id)!.prerequisites) if (!strong(p)) add('prerequisite', p, GUIDED);
  }

  // 4. Zamanı gelen tekrar. İki başarısız tekrar: başka oyunda, başka anlatımla ve insana haber vererek.
  const due = ids
    .map((id) => {
      const k = s(id), a = k.review && !k.review.retained ? Date.parse(k.review.dueAt) : Infinity, m = k.microDue ?? Infinity;
      return { id, at: Math.min(a, m) };
    })
    .filter((x) => x.at <= opts.now && !state.repairs.some((r) => r.skillId === x.id))
    .sort((x, y) => x.at - y.at || x.id.localeCompare(y.id));
  for (const { id } of due) {
    if (s(id).review?.escalated) add('alternative', id, GUIDED, { gameId: lastGame(id) });
    else add('review', id, SOLO);
  }

  // 5. Keşifte bildiği tahmin edilenler: tahmin kanıt değildir, bağımsız bir görevle sınanır.
  for (const id of ids.filter((x) => s(x).guess).sort((a, b) => graph.depth.get(b)! - graph.depth.get(a)! || a.localeCompare(b)).slice(0, 1)) add('diagnose', id, SOLO);

  // 6. Başlanmış beceri, sonra önkoşulları sağlam yeni beceri.
  const ready = (id: string) => graph.skills.get(id)!.prerequisites.every(strong);
  const free = ids.filter((id) => !strong(id) && s(id).restUntil <= count(id));
  const byDepth = (a: string, b: string) => graph.depth.get(a)! - graph.depth.get(b)! || a.localeCompare(b);
  for (const id of free.filter((x) => s(x).seen > 0 && !state.repairs.some((r) => r.skillId === x)).sort((a, b) => s(b).estimate - s(a).estimate || byDepth(a, b))) {
    add('practice', id, supportFor(s(id)) === 0 || s(id).estimate >= 0.6 ? SOLO : GUIDED);
  }
  for (const id of free.filter((x) => s(x).seen === 0 && ready(x)).sort(byDepth)) add('new', id, ['model', ...GUIDED]);
  return out.slice(0, opts.limit ?? 3);
}

export interface Placement {
  /** Sorulacak sıradaki beceri; null ise keşif bitti. */
  next: string | null;
  /** Bilindiği tahmin edilenler: kanıt değildir, ilk fırsatta sınanır. */
  guessed: string[];
  /** Başlanacak yer. */
  start: string[];
}
/** Keşif en çok bu kadar görev sürer. */
export const PLACEMENT_MAX = 8;

/**
 * Kısa seviye keşfi (isteğe bağlı): ortadan başlar, doğruda yukarı, yanlışta önkoşula iner.
 * Yanıtlar 'diagnostic' aşamalı kanıtlardır; ayrı bir kayıt tutulmaz. Var olan bağımsız kanıt yeniden sorulmaz.
 */
export function placement(evidence: readonly Evidence[], graph: SkillGraph, learnerId: string, subject: string, askable: ReadonlySet<string>): Placement {
  const ids = [...graph.skills.values()].filter((k) => k.subject === subject).map((k) => k.skillId);
  const mine = evidence.filter((e) => e.learnerId === learnerId && e.skillId && ids.includes(e.skillId) && e.correct !== null);
  const known = new Map<string, boolean>();
  for (const e of mine) if (e.phase === 'diagnostic' || e.novel) known.set(e.skillId!, e.clean);
  const below = (id: string, seen = new Set<string>()): Set<string> => {
    for (const p of graph.skills.get(id)!.prerequisites) if (!seen.has(p)) { seen.add(p); below(p, seen); }
    return seen;
  };
  const yes = new Set<string>(), no = new Set<string>();
  for (const [id, ok] of known) if (ok) { yes.add(id); for (const p of below(id)) if (known.get(p) !== false) yes.add(p); }
  for (const id of ids) if (known.get(id) === false || [...below(id)].some((p) => known.get(p) === false)) { if (known.get(id) !== true) { no.add(id); yes.delete(id); } }
  const open = ids.filter((id) => !yes.has(id) && !no.has(id) && askable.has(id));
  const asked = mine.filter((e) => e.phase === 'diagnostic').length;
  const depth = (id: string) => graph.depth.get(id)!;
  // Açık kalanların ortası: her yanıt kalan alanı yaklaşık yarıya indirir.
  const sorted = open.slice().sort((a, b) => depth(a) - depth(b) || a.localeCompare(b));
  const next = asked >= PLACEMENT_MAX || !sorted.length ? null : sorted[Math.floor((sorted.length - 1) / 2)]!;
  return {
    next,
    guessed: [...yes].filter((id) => !known.has(id)).sort(),
    start: ids.filter((id) => !yes.has(id) && graph.skills.get(id)!.prerequisites.every((p) => yes.has(p))).sort((a, b) => depth(a) - depth(b) || a.localeCompare(b)),
  };
}
