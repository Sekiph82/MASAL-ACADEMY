// Soru bazında sonuç tablosu için kayıtları çocuğun anlayacağı satırlara toplar (saf işlev; ekrana kod adı çıkmaz).
// Oyunlar her adımı ayrı kaydeder (questionId = görev:adım). Burada aynı görevin adımları tek satırdır.

/** @returns [{ levelId, n, state: 'first'|'fixed'|'wrong', right, steps, tries, help, errors, outcomeIds, at }] en yeni görev başta */
export function taskRows(attempts) {
  const by = new Map(), count = new Map();
  for (const [i, a] of attempts.entries()) {
    const fam = String(a.familyId || ''), cut = fam.indexOf(':'), levelId = cut < 0 ? fam : fam.slice(0, cut), step = cut < 0 ? '' : fam.slice(cut + 1);
    const q = String(a.questionId || ''), task = step && q.endsWith(`:${step}`) ? q.slice(0, -step.length - 1) : q.split(':')[0];
    const key = `${levelId}|${task}`;
    let r = by.get(key);
    if (!r) { const n = (count.get(levelId) || 0) + 1; count.set(levelId, n); r = { levelId, n, steps: new Map(), help: 0, errors: new Set(), outcomeIds: new Set(), last: 0 }; by.set(key, r); }
    const s = r.steps.get(step) || { tries: 0, wrong: false, ok: false };
    s.tries += 1; s.ok = !!a.correct; if (!a.correct) s.wrong = true; r.steps.set(step, s);
    r.help = Math.max(r.help, Number(a.helpLevel) || 0); r.last = i;
    for (const c of a.errorCodes || []) r.errors.add(c);
    for (const o of a.outcomeIds || []) r.outcomeIds.add(o);
  }
  return [...by.values()].sort((x, y) => y.last - x.last).map((r) => {
    const S = [...r.steps.values()], right = S.filter((s) => s.ok).length;
    return { levelId: r.levelId, n: r.n, steps: S.length, right, tries: Math.max(...S.map((s) => s.tries)), help: r.help,
      state: right < S.length ? 'wrong' : S.some((s) => s.wrong) ? 'fixed' : 'first', errors: [...r.errors], outcomeIds: [...r.outcomeIds] };
  });
}
