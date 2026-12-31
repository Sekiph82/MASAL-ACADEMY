/**
 * Beceri haritası: resmî öğrenme çıktısı → alt beceriler → önkoşullar (yönlü, döngüsüz).
 * Kimlikler ders ve sürüm ile adlandırılır (ör. "MAT@2026:ortak-payda"); farklı derslerin becerileri karışmaz.
 */
export interface SkillDef {
  skillId: string;
  /** Resmî çıktı kimliği (curriculum/grade-06/outcomes). Bir çıktının birden çok alt becerisi olabilir. */
  outcomeId: string;
  subject: string;
  title: string;
  /** Önkoşul becerileri. Bilinmiyorsa boş bırakılır; uydurulmaz. */
  prerequisites: string[];
  /** Kısa, sık tekrar edilen mikro beceri mi? Yalnız bunlarda 0,5/2/6/14/30 günlük takvim kullanılır. */
  micro: boolean;
  /** Önkoşul ve kapsam bilgisi bir kaynakla doğrulandı mı? */
  verified: boolean;
}

/** Bir oyunun bu beceriyi çalıştırdığı yer. */
export interface TaskRef {
  gameId: string;
  levelId: string;
  skillId: string;
  familyId: string;
  phase: string;
  /** Yayında ve hakkı doğrulanmış mı? Değilse önerilmez. */
  available: boolean;
}

export interface SkillGraph {
  skills: ReadonlyMap<string, SkillDef>;
  /** Kökten uzaklık (önkoşulsuz = 1). Seviye keşfinin basamağıdır. */
  depth: ReadonlyMap<string, number>;
  tasks: readonly TaskRef[];
}

/** Haritayı denetler; sorunların listesini döndürür (boş = geçerli). */
export function validateSkills(skills: SkillDef[], tasks: TaskRef[], outcomeIds?: ReadonlySet<string>): string[] {
  const errs: string[] = [];
  const byId = new Map<string, SkillDef>();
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
  const mark = new Map<string, 1 | 2>();
  const visit = (id: string): boolean => {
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

export function buildGraph(skills: SkillDef[], tasks: TaskRef[] = []): SkillGraph {
  const errs = validateSkills(skills, tasks);
  if (errs.length) throw new Error(`Beceri haritası geçersiz: ${errs.join('; ')}`);
  const map = new Map(skills.map((s) => [s.skillId, s]));
  const depth = new Map<string, number>();
  const of = (id: string): number => {
    const known = depth.get(id);
    if (known) return known;
    const d = 1 + Math.max(0, ...map.get(id)!.prerequisites.map(of));
    depth.set(id, d);
    return d;
  };
  for (const s of skills) of(s.skillId);
  return { skills: map, depth, tasks };
}
