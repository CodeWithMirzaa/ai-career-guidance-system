import { cosineSimilarity } from "./cosineSimilarity.js";
import { ruleBasedScoring } from "./ruleBasedScoring.js";
import { clamp, type Attributes, type Career, type Settings } from "./types.js";
export function recommend(
  student: Attributes,
  careers: Career[],
  settings: Settings,
) {
  if (
    Math.abs(settings.rule_weight + settings.cosine_weight - 1) > 0.00001 ||
    settings.rule_weight < 0 ||
    settings.cosine_weight < 0 ||
    settings.essential_penalty < 0
  )
    throw new Error("Invalid recommendation settings");
  const skillIds = [
    ...new Set([
      ...Object.keys(student.skills),
      ...careers.flatMap((c) => c.career_skills.map((s) => s.skill_id)),
    ]),
  ].sort();
  const interestIds = [
    ...new Set([
      ...student.interests,
      ...careers.flatMap((c) => c.career_interests.map((i) => i.interest_id)),
    ]),
  ].sort();
  const personalities = [
    ...new Set([
      ...student.personality,
      ...careers.flatMap((c) => c.personality),
    ]),
  ].sort();
  const studentFieldNorm = student.field_of_study.toLowerCase().trim();
  const fields = [
    ...new Set([
      studentFieldNorm,
      ...careers.flatMap((c) => c.academic_fields.map((f) => f.toLowerCase())),
    ]),
  ]
    .filter(Boolean)
    .sort();
  const levels = [
    ...new Set([
      student.education_level,
      ...careers.flatMap((c) => c.education_levels),
    ]),
  ]
    .filter(Boolean)
    .sort();
  const a = [
    ...skillIds.map((id) => Math.max(0, student.skills[id] || 0) / 5),
    ...interestIds.map((id) => Number(student.interests.includes(id))),
    ...personalities.map((x) => Number(student.personality.includes(x))),
    ...fields.map((x) =>
      // Award 1 if the student's stream contains or is contained in this field
      Number(
        studentFieldNorm === x ||
          studentFieldNorm.startsWith(x) ||
          x.startsWith(studentFieldNorm) ||
          studentFieldNorm.includes(x) ||
          x.includes(studentFieldNorm),
      ),
    ),
    ...levels.map((x) => Number(student.education_level === x)),
  ];
  return careers
    .map((c) => {
      const b = [
        ...skillIds.map(
          (id) =>
            (c.career_skills.find((s) => s.skill_id === id)?.target_level ||
              0) / 5,
        ),
        ...interestIds.map((id) =>
          Number(c.career_interests.some((i) => i.interest_id === id)),
        ),
        ...personalities.map((x) => Number(c.personality.includes(x))),
        ...fields.map((x) =>
          Number(c.academic_fields.map((f) => f.toLowerCase()).includes(x)),
        ),
        ...levels.map((x) => Number(c.education_levels.includes(x))),
      ];
      const rule = ruleBasedScoring(student, c, settings.essential_penalty);
      const cosine = cosineSimilarity(a, b) * 100;
      const reasons = [
        `${rule.matched.length} of ${c.career_skills.length} required skills meet the target level.`,
        `${c.career_interests.filter((i) => student.interests.includes(i.interest_id)).length} career interests match.`,
        rule.education && rule.field
          ? "Your education and study field align."
          : "Review the academic requirements for this career.",
        rule.missing.length
          ? `Next, develop ${rule.missing.map((s) => s.skills?.name || s.skill_id).join(", ")}.`
          : "Your listed skills meet all current skill targets.",
      ];
      return {
        career_id: c.id,
        career_snapshot: c,
        score:
          Math.round(
            clamp(
              rule.score * settings.rule_weight +
                cosine * settings.cosine_weight,
            ) * 100,
          ) / 100,
        rule_score: rule.score,
        cosine_score: cosine,
        factors: { ...rule, reasons },
        vectors: { student: a, career: b },
      };
    })
    .sort(
      (a, b) => b.score - a.score || a.career_id.localeCompare(b.career_id),
    );
}
