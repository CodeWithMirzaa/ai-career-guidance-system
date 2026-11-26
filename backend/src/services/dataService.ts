import { unwrap, trustedDatabase } from "../config/supabase.js";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Attributes, Career } from "./types.js";
export const careerSelect =
  "*,career_skills(*,skills(name)),career_interests(*)";
export async function loadProfile(db: SupabaseClient, id: string) {
  const [p, s, i, a] = await Promise.all([
    db.from("profiles").select("*").eq("id", id).single(),
    db.from("student_skills").select("skill_id,level").eq("student_id", id),
    db.from("student_interests").select("interest_id").eq("student_id", id),
    db
      .from("assessments")
      .select("answers")
      .eq("student_id", id)
      .eq("status", "submitted")
      .order("submitted_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);
  const profile = unwrap(p);
  const skillsRows = unwrap(s) || [];
  const interestsRows = unwrap(i) || [];
  const assessmentAnswers = a?.data?.answers;

  const skills =
    skillsRows.length > 0
      ? Object.fromEntries(skillsRows.map((x) => [x.skill_id, x.level]))
      : (assessmentAnswers?.skills || {});

  const interests =
    interestsRows.length > 0
      ? interestsRows.map((x) => x.interest_id)
      : (assessmentAnswers?.interests || []);

  const personality =
    profile.personality && profile.personality.length > 0
      ? profile.personality
      : (assessmentAnswers?.personality || []);

  const education_level =
    profile.education_level ||
    assessmentAnswers?.education_level ||
    "secondary";
  const field_of_study =
    profile.field_of_study || assessmentAnswers?.field_of_study || "";
  const study_stage =
    profile.study_stage || assessmentAnswers?.study_stage || null;
  const subjects = profile.subjects || assessmentAnswers?.subjects || [];
  const unstudied_skills = assessmentAnswers?.unstudied_skills || [];
  const gpa = profile.gpa ?? assessmentAnswers?.gpa ?? null;

  return {
    ...profile,
    education_level,
    field_of_study,
    study_stage,
    subjects,
    unstudied_skills,
    gpa,
    personality,
    skills,
    interests,
  };
}
export async function syncRoadmap(
  studentId: string,
  careerId: string,
  student: Attributes,
) {
  const db = trustedDatabase();
  const career = unwrap(
    await db.from("careers").select(careerSelect).eq("id", careerId).single(),
  ) as Career;
  if (!career)
    throw Object.assign(new Error("Career not found"), { status: 404 });
  const roadmap = unwrap(
    await db
      .from("roadmaps")
      .upsert(
        {
          student_id: studentId,
          career_id: careerId,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "student_id,career_id" },
      )
      .select()
      .single(),
  );
  const previous =
    unwrap(
      await db.from("roadmap_items").select("*").eq("roadmap_id", roadmap.id),
    ) || [];
  const resources =
    unwrap(await db.from("learning_resources").select("*")) || [];
  // Keep existing milestones; fulfilled targets are marked complete. Add new gaps in place.
  for (const [index, skill] of career.career_skills.entries()) {
    const old = previous.find((x) => x.skill_id === skill.skill_id);
    const fulfilled =
      (student.skills[skill.skill_id] || 0) >= skill.target_level;
    if (fulfilled && !old) continue;
    const rs = resources.filter((r) => r.skill_id === skill.skill_id);
    try {
      unwrap(
        await db.from("roadmap_items").upsert(
          {
            roadmap_id: roadmap.id,
            skill_id: skill.skill_id,
            title: `Develop ${skill.skills?.name || "skill"} to level ${skill.target_level}`,
            essential: skill.essential,
            resources: rs,
            project:
              rs[0]?.project ||
              `Build a practical exercise using ${skill.skills?.name || "this skill"}.`,
            weeks: rs[0]?.weeks || 2,
            position: index,
            completed: fulfilled || old?.completed || false,
          },
          { onConflict: "roadmap_id,skill_id" },
        ),
      );
    } catch (err) {
      console.error(
        `[syncRoadmap] Failed to upsert skill ${skill.skill_id}:`,
        (err as Error).message,
      );
    }
  }
  return roadmap;
}
export async function refreshRoadmaps(studentId: string, student: Attributes) {
  const db = trustedDatabase();
  const roads =
    unwrap(
      await db.from("roadmaps").select("career_id").eq("student_id", studentId),
    ) || [];
  for (const r of roads) await syncRoadmap(studentId, r.career_id, student);
}
export async function event(userId: string, event: string) {
  unwrap(
    await trustedDatabase()
      .from("analytics_events")
      .insert({ user_id: userId, event }),
  );
}

/** Use the latest student-supplied information. A newer profile edit overrides an older attempt. */
export async function loadGuidanceAttributes(
  db: SupabaseClient,
  id: string,
): Promise<Attributes> {
  const profile = await loadProfile(db, id);
  const latest = unwrap(
    await db
      .from("assessments")
      .select("answers,submitted_at")
      .eq("student_id", id)
      .eq("status", "submitted")
      .order("submitted_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
  );
  if (
    latest &&
    new Date(latest.submitted_at).getTime() >
      new Date(profile.updated_at).getTime()
  )
    return { ...profile, ...latest.answers };
  return profile;
}
