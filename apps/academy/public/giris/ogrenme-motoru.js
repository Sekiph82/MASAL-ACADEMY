// ÜRETİLEN DOSYA: elle değiştirme. Kaynak packages/learning-engine, komut: node scripts/build-learning-engine.mjs
// Bir bölümü Wildblocks'tan uyarlandı: MIT License, Copyright (c) 2026 Brandon Turner (packages/learning-engine/THIRD_PARTY.md)

// packages/learning-engine/src/evidence.ts
var INDEPENDENT_PHASES = /* @__PURE__ */ new Set(["independent", "transfer", "exam", "assessment"]);
var cut = (s, step) => step && s.endsWith(`:${step}`) ? s.slice(0, -step.length - 1) : s;
function toEvidence(attempts, learnerId) {
  const unique = /* @__PURE__ */ new Map();
  for (const a of attempts) if (a.learnerId === learnerId && a.academic !== false) unique.set(a.attemptId, a);
  const list = [...unique.values()].sort((x, y) => x.at.localeCompare(y.at) || x.attemptId.localeCompare(y.attemptId));
  const groups = /* @__PURE__ */ new Map();
  for (const a of list) {
    const step = a.stepId ?? a.familyId.slice(a.familyId.indexOf(":") + 1);
    const task = a.taskInstanceId ?? cut(a.questionId, step);
    const level = a.levelId ?? a.familyId.split(":")[0];
    const key = `${a.gameId ?? ""}|${level}|${task}`;
    (groups.get(key) ?? groups.set(key, []).get(key)).push(a);
  }
  const parts = [];
  for (const [key, g] of groups) {
    const ids = [...new Set(g.flatMap((a) => a.skillIds ?? []))];
    if (ids.length) for (const id of ids) parts.push([key, id, g.filter((a) => a.skillIds?.includes(id))]);
    else {
      const outcomes = [...new Set(g.flatMap((a) => a.outcomeIds))];
      parts.push([key, outcomes.length === 1 ? outcomes[0] : null, g]);
    }
  }
  const out = [];
  for (const [key, skillId, g] of parts) {
    const first = g[0], last = g.at(-1);
    const steps = /* @__PURE__ */ new Map();
    for (const a of g) {
      const id = a.stepId ?? a.questionId;
      (steps.get(id) ?? steps.set(id, []).get(id)).push(a);
    }
    const ends = [...steps.values()].map((s) => s.at(-1).correct);
    const correct = ends.includes(null) ? null : ends.every(Boolean);
    const help = Math.max(...g.map((a) => a.helpLevel));
    const verified = !!(first.taskInstanceId && first.variantFamilyId);
    out.push({
      evidenceId: `${key}|${skillId ?? "?"}`,
      learnerId,
      gameId: first.gameId ?? "",
      levelId: first.levelId ?? first.familyId.split(":")[0],
      taskKey: key,
      skillId,
      outcomeIds: [...new Set(g.flatMap((a) => a.outcomeIds))],
      familyId: first.variantFamilyId ?? `${key.split("|")[1]}|${cut(first.questionId, first.stepId ?? "")}`,
      phase: first.phase,
      context: first.context,
      correct,
      clean: correct === true && help === 0 && g.every((a) => a.correct !== false),
      help,
      tries: Math.max(...[...steps.values()].map((s) => s.length)),
      errorCodes: [...new Set(g.flatMap((a) => a.errorCodes))],
      novel: false,
      confidence: verified ? "verified" : "legacy",
      at: Date.parse(last.at)
    });
  }
  out.sort((x, y) => x.at - y.at || x.evidenceId.localeCompare(y.evidenceId));
  const seen = /* @__PURE__ */ new Set();
  for (const e of out) {
    if (!INDEPENDENT_PHASES.has(e.phase)) continue;
    const fam = `${e.skillId}|${e.gameId}|${e.familyId}`;
    e.novel = !seen.has(fam);
    seen.add(fam);
  }
  return out;
}

// packages/learning-engine/src/analysis.ts
var THRESHOLDS = { advance: 90, reinforce: 80, related: 60, guided: 40, mastery: 80, minEvidence: 3 };
function bandFor(score) {
  if (score >= THRESHOLDS.advance) return "advance";
  if (score >= THRESHOLDS.reinforce) return "reinforce";
  if (score >= THRESHOLDS.related) return "related_levels";
  if (score >= THRESHOLDS.guided) return "guided_repeat";
  return "prerequisite_check";
}

// packages/learning-engine/src/review.ts
var INTERVAL_DAYS = [1, 3, 7, 14, 30];
var DAY = 864e5;
function startReview(learnerId, outcomeId, masteredAt) {
  return {
    learnerId,
    outcomeId,
    step: 0,
    dueAt: new Date(masteredAt.getTime() + INTERVAL_DAYS[0] * DAY).toISOString(),
    consecutiveFailures: 0,
    retained: false,
    escalated: false,
    postponedCount: 0
  };
}
function recordReview(item, passed, at) {
  if (passed) {
    const step = item.step + 1;
    if (step >= INTERVAL_DAYS.length) return { ...item, step, retained: true, consecutiveFailures: 0 };
    return { ...item, step, consecutiveFailures: 0, dueAt: new Date(at.getTime() + INTERVAL_DAYS[step] * DAY).toISOString() };
  }
  const consecutiveFailures = item.consecutiveFailures + 1;
  return {
    ...item,
    step: Math.max(0, item.step - 1),
    consecutiveFailures,
    escalated: item.escalated || consecutiveFailures >= 2,
    dueAt: new Date(at.getTime() + INTERVAL_DAYS[0] * DAY).toISOString()
  };
}

// packages/learning-engine/src/learner.ts
var DAY2 = 864e5;
var MICRO_GAP_DAYS = [0.5, 2, 6, 14, 30];
var STRONG = 0.8;
var GUESS = 0.82;
var REPAIR_AFTER = 3;
var fresh = (skillId) => ({
  skillId,
  estimate: 0,
  guess: false,
  seen: 0,
  cleanRun: 0,
  misses: 0,
  recent: [],
  boost: 0,
  restUntil: 0,
  microStreak: 0,
  microDue: null,
  independentEvidence: 0,
  independentScore: null,
  aidedScore: null,
  band: null,
  mastered: false,
  confidence: null,
  status: "unknown",
  review: null,
  topErrors: [],
  pendingHumanReview: 0,
  lastAt: null
});
var pct = (l) => l.length ? Math.round(l.filter((e) => e.correct).length / l.length * 1e3) / 10 : null;
function judge(list) {
  const scored = list.filter((e) => e.correct !== null);
  const indep = scored.filter((e) => e.help === 0 && INDEPENDENT_PHASES.has(e.phase));
  const score = indep.length ? Math.round(indep.filter((e) => e.clean).length / indep.length * 1e3) / 10 : null;
  const enough = indep.length >= THRESHOLDS.minEvidence;
  const test = (l) => l.length >= THRESHOLDS.minEvidence && l.filter((e) => e.clean).length / l.length * 100 >= THRESHOLDS.mastery;
  const novel = scored.filter((e) => e.novel && e.help === 0);
  const mastered = enough && test(novel);
  return {
    independentEvidence: indep.length,
    independentScore: score,
    aidedScore: pct(scored.filter((e) => !(e.help === 0 && INDEPENDENT_PHASES.has(e.phase)))),
    band: enough && score !== null ? bandFor(score) : null,
    mastered,
    confidence: mastered ? test(novel.filter((e) => e.confidence === "verified")) ? "verified" : "legacy" : null
  };
}
function learnerState(evidence, graph, learnerId) {
  const skills = new Map([...graph.skills.keys()].map((id) => [id, fresh(id)]));
  const st = { learnerId, skills, repairs: [], counts: /* @__PURE__ */ new Map(), missRow: /* @__PURE__ */ new Map(), lastAt: null };
  const past = /* @__PURE__ */ new Map();
  const counted = /* @__PURE__ */ new Set();
  for (const e of evidence) {
    if (e.learnerId !== learnerId || e.skillId === null) continue;
    const def = graph.skills.get(e.skillId);
    if (!def) continue;
    const k = skills.get(e.skillId);
    const list = past.get(e.skillId) ?? past.set(e.skillId, []).get(e.skillId);
    list.push(e);
    k.lastAt = e.at;
    st.lastAt = e.at;
    if (e.correct === null) {
      k.pendingHumanReview++;
      continue;
    }
    if (!counted.has(e.taskKey)) {
      counted.add(e.taskKey);
      st.counts.set(def.subject, (st.counts.get(def.subject) ?? 0) + 1);
    }
    const count = st.counts.get(def.subject);
    st.missRow.set(def.subject, e.clean ? 0 : (st.missRow.get(def.subject) ?? 0) + 1);
    k.seen++;
    k.recent = [...k.recent, e.clean].slice(-6);
    if (e.clean) {
      k.cleanRun++;
      k.misses = 0;
      const unaided = INDEPENDENT_PHASES.has(e.phase) || e.phase === "diagnostic";
      k.estimate += (1 - k.estimate) * (unaided ? 0.3 : 0.2);
      if (!unaided && !k.guess && k.independentScore === null) k.estimate = Math.min(k.estimate, 0.79);
      if (e.phase === "diagnostic") {
        const raise = (id) => {
          const q = skills.get(id);
          if (id !== e.skillId && q.seen > 0) return;
          if (q.estimate < STRONG) {
            q.estimate = GUESS;
            q.guess = true;
          }
          graph.skills.get(id).prerequisites.forEach(raise);
        };
        raise(e.skillId);
      }
      if (k.boost > 0) k.boost--;
      if (k.guess && k.cleanRun >= 2 && e.phase !== "diagnostic") k.guess = false;
      k.microStreak++;
      k.microDue = def.micro ? e.at + MICRO_GAP_DAYS[Math.min(k.microStreak, MICRO_GAP_DAYS.length) - 1] * DAY2 : null;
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
        { skillId: e.skillId, familyId: e.familyId, errorCode: e.errorCodes[0] ?? null, dueCount: count + REPAIR_AFTER }
      ].slice(-8);
      const wrong = k.recent.filter((x) => !x).length;
      if (k.seen >= 4 && (k.misses >= 3 || k.recent.length >= 5 && wrong >= 4)) {
        k.misses = 0;
        k.recent = [];
        k.estimate = Math.min(k.estimate, 0.3);
        const pre = def.prerequisites.map((p) => skills.get(p)).sort((a, b) => a.estimate - b.estimate)[0];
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
    const errs = /* @__PURE__ */ new Map();
    for (const x of list) for (const c of x.errorCodes) errs.set(c, (errs.get(c) ?? 0) + 1);
    k.topErrors = [...errs].map(([code, n]) => ({ code, count: n })).sort((x, y) => y.count - x.count || x.code.localeCompare(y.code));
  }
  for (const k of skills.values()) {
    k.status = !k.seen && !k.pendingHumanReview ? "unknown" : k.mastered ? k.review?.retained ? "retained" : "independent" : k.independentEvidence < THRESHOLDS.minEvidence ? "insufficient" : "learning";
  }
  return st;
}

// packages/learning-engine/src/skills.ts
function validateSkills(skills, tasks, outcomeIds) {
  const errs = [];
  const byId = /* @__PURE__ */ new Map();
  for (const s of skills) {
    if (byId.has(s.skillId)) errs.push(`tekrar eden beceri: ${s.skillId}`);
    byId.set(s.skillId, s);
    if (outcomeIds && !outcomeIds.has(s.outcomeId)) errs.push(`${s.skillId}: bilinmeyen çıktı ${s.outcomeId}`);
  }
  for (const s of skills) {
    for (const p of s.prerequisites) {
      const q = byId.get(p);
      if (!q) errs.push(`${s.skillId}: bilinmeyen önkoşul ${p}`);
      else if (q.subject !== s.subject) errs.push(`${s.skillId}: başka dersin becerisi önkoşul olamaz (${p})`);
    }
  }
  const mark = /* @__PURE__ */ new Map();
  const visit = (id) => {
    if (mark.get(id) === 2) return false;
    if (mark.get(id) === 1) return true;
    mark.set(id, 1);
    const loop = (byId.get(id)?.prerequisites ?? []).some((p) => byId.has(p) && visit(p));
    mark.set(id, 2);
    return loop;
  };
  for (const s of skills) if (visit(s.skillId)) errs.push(`önkoşul döngüsü: ${s.skillId}`);
  for (const t of tasks) if (!byId.has(t.skillId)) errs.push(`${t.gameId}/${t.levelId}: bilinmeyen beceri ${t.skillId}`);
  return errs;
}
function buildGraph(skills, tasks = []) {
  const errs = validateSkills(skills, tasks);
  if (errs.length) throw new Error(`Beceri haritası geçersiz: ${errs.join("; ")}`);
  const map = new Map(skills.map((s) => [s.skillId, s]));
  const depth = /* @__PURE__ */ new Map();
  const of = (id) => {
    const known = depth.get(id);
    if (known) return known;
    const d = 1 + Math.max(0, ...map.get(id).prerequisites.map(of));
    depth.set(id, d);
    return d;
  };
  for (const s of skills) of(s.skillId);
  return { skills: map, depth, tasks };
}

// packages/learning-engine/src/outcomes.ts
var isOld = (a) => !a.taskInstanceId;
function oldRule(attempts) {
  const by = /* @__PURE__ */ new Map();
  for (const a of attempts.filter((x) => x.novel).sort((x, y) => Date.parse(x.at) - Date.parse(y.at))) {
    const good = a.correct === true && !a.helpLevel;
    for (const o of a.outcomeIds) {
      const e = by.get(o) ?? { n: 0, last: false };
      by.set(o, { n: e.n + (good ? 1 : 0), last: good });
    }
  }
  return new Set([...by].filter(([, e]) => e.n >= 2 && e.last).map(([o]) => o));
}
function learnedOutcomes(attempts) {
  const out = /* @__PURE__ */ new Map();
  for (const o of oldRule(attempts.filter(isOld))) out.set(o, "old");
  const list = attempts.filter((a) => !isOld(a)).map((a) => ({ ...a, learnerId: "self", skillIds: void 0 }));
  const ids = [...new Set(list.flatMap((a) => a.outcomeIds))];
  const graph = buildGraph(ids.map((id) => ({ skillId: id, outcomeId: id, subject: "-", title: id, prerequisites: [], micro: false, verified: false })));
  for (const k of learnerState(toEvidence(list, "self"), graph, "self").skills.values()) if (k.mastered) out.set(k.skillId, "current");
  return out;
}
export {
  THRESHOLDS,
  learnedOutcomes
};
