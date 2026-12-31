// ERA Academy — "öğrenildi" kuralı (tüm öğrenci, öğretmen ve veli ekranları ortak). Karar ortak öğrenme motorunundur.
// Yeni kural: farklı yeni görevlerde en az MASTERY_MIN bağımsız sonuç ve bunların en az %80'i ilk denemede, ipucusuz doğru.
// Eski kayıtlarla kazanılmış işaretler silinmez; .old kümesindedir ve ekranda OLD_NOTE ile gösterilir.
import { learnedOutcomes, THRESHOLDS } from './ogrenme-motoru.js';

export const MASTERY_MIN = THRESHOLDS.minEvidence;
export const MASTERY_PCT = THRESHOLDS.mastery;
export const OLD_NOTE = 'eski kayıt';
/** Ham deneme kaydını ekranların kısa biçimine çevirir; ham kayıt motor için saklanır. */
export const brief = (a) => ({ t: Date.parse(a.at), ok: !!a.correct, oc: a.outcomeIds || [], help: a.helpLevel || 0, novel: !!a.novel, raw: a });
/** att: brief() listesi (tek öğrenci) → öğrenilen kazanım kimlikleri; .old = yalnız eski kayıtla kazanılanlar */
export function masteredSet(att) {
  const m = learnedOutcomes(att.map((x) => ({ ...x.raw, outcomeIds: x.oc })));
  return withOld([...m.keys()], (o) => m.get(o) === 'old');
}
/** Kümeyi süzerken .old bilgisini korur. */
export const only = (set, keep) => withOld([...set].filter(keep), (o) => set.old.has(o));
function withOld(ids, isOld) { const s = new Set(ids); s.old = new Set(ids.filter(isOld)); return s; }
