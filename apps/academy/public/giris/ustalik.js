// ERA Academy — kazanım ustalığı kuralı (tüm öğrenci, öğretmen ve veli ekranları ortak).
// Rastgele deneme ustalık vermez: bir kazanım, yeni (bağımsız) görevlerde en az MASTERY_MIN kez ipucusuz doğru çözülmüş
// ve o kazanımdaki son bağımsız deneme de ipucusuz doğruysa "öğrenildi" sayılır.
export const MASTERY_MIN = 2;
/** att: [{ t, ok, oc: [kazanım], help, novel }] → öğrenilen kazanım kimlikleri */
export function masteredSet(att) {
  const by = new Map();
  for (const a of att.filter((x) => x.novel).sort((x, y) => x.t - y.t)) {
    const good = !!a.ok && !a.help;
    for (const o of a.oc || []) { const e = by.get(o) || { n: 0, last: false }; if (good) e.n += 1; e.last = good; by.set(o, e); }
  }
  return new Set([...by].filter(([, e]) => e.n >= MASTERY_MIN && e.last).map(([o]) => o));
}
/** Uygulamanın ham deneme kaydını (attempts deposu) kısa biçime çevirir. */
export const brief = (a) => ({ t: Date.parse(a.at), ok: !!a.correct, oc: a.outcomeIds || [], help: a.helpLevel || 0, novel: !!a.novel });
