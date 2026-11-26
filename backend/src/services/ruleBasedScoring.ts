import { clamp, type Attributes, type Career } from "./types.js";
export function ruleBasedScoring(
  student: Attributes,
  career: Career,
  penalty: number,
) {
  const matched = career.career_skills.filter(
    (s) => (student.skills[s.skill_id] || 0) >= s.target_level,
  );
  const missing = career.career_skills.filter(
    (s) => (student.skills[s.skill_id] || 0) < s.target_level,
  );
  const skill = career.career_skills.length
    ? career.career_skills.reduce(
        (sum, s) =>
          sum +
          Math.min(
            1,
            Math.max(0, student.skills[s.skill_id] || 0) / s.target_level,
          ),
        0,
      ) / career.career_skills.length
    : 0;
  const interests = career.career_interests.length
    ? career.career_interests.filter((i) =>
        student.interests.includes(i.interest_id),
      ).length / career.career_interests.length
    : 0;
  const education =
    career.education_levels.length === 0 ||
    career.education_levels.includes(student.education_level);
  // Match if: exact, or the student's stream starts with / contains the career's
  // academic field keyword (e.g. "Pre-Medical (FSc)" matches "Pre-Medical").
  const studentField = student.field_of_study.trim().toLowerCase();
  const field =
    career.academic_fields.length === 0 ||
    career.academic_fields.some((f) => {
      const cf = f.toLowerCase();
      return (
        studentField === cf ||
        studentField.startsWith(cf) ||
        cf.startsWith(studentField) ||
        studentField.includes(cf) ||
        cf.includes(studentField)
      );
    });
  const academic = (Number(education) + Number(field)) / 2;
  const personality = career.personality.length
    ? career.personality.filter((x) => student.personality.includes(x)).length /
      career.personality.length
    : 0;
  const base = skill * 40 + interests * 30 + academic * 20 + personality * 10;
  // Penalise a genuinely absent fundamental skill; low proficiency stays a gap, not absence.
  // "Not studied yet" (value -1 or unstudied_skills list) represents unattempted due to early study stage and is not penalised.
  const absentEssential = missing.filter(
    (s) =>
      s.essential &&
      !(student.skills[s.skill_id] > 0) &&
      student.skills[s.skill_id] !== -1 &&
      !student.unstudied_skills?.includes(s.skill_id),
  );
  return {
    score: clamp(base - absentEssential.length * penalty),
    components: {
      skills: skill * 40,
      interests: interests * 30,
      academic: academic * 20,
      personality: personality * 10,
      penalty: absentEssential.length * penalty,
    },
    matched,
    missing,
    education,
    field,
  };
}
