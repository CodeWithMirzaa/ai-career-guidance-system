import { Field } from "./ui";
import {
  ACADEMIC_PROGRAMMES,
  getProgrammesForLevel,
  getProgramme,
  getStagesForProgramme,
  getSubjectsForProgramme,
  getAllowedSkillNamesForProgramme,
} from "../services/academicCatalog";

export const preferences = [
  "analytical",
  "creative",
  "collaborative",
  "independent",
  "structured",
  "people-focused",
  "hands-on",
];

export function AttributesForm({
  value,
  onChange,
  catalog,
  step,
}: {
  value: any;
  onChange: (v: any) => void;
  catalog: any;
  step?: number;
}) {
  const educationLevel = value?.education_level || "bachelor";
  const fieldOfStudy = value?.field_of_study || "";
  const studyStage = value?.study_stage || "";
  const subjects: string[] = Array.isArray(value?.subjects) ? value.subjects : [];
  const skills = value?.skills || {};
  const unstudiedSkills: string[] = Array.isArray(value?.unstudied_skills)
    ? value.unstudied_skills
    : [];
  const interests: string[] = Array.isArray(value?.interests) ? value.interests : [];
  const personality: string[] = Array.isArray(value?.personality) ? value.personality : [];

  const set = (k: string, v: any) => onChange({ ...value, [k]: v });

  // Handle changing education level
  const handleLevelChange = (newLevel: string) => {
    // Reset downstream selections to prevent invalid or stale state
    onChange({
      ...value,
      education_level: newLevel,
      field_of_study: "",
      study_stage: "",
      subjects: [],
    });
  };

  // Handle changing programme/field
  const handleProgrammeChange = (newField: string) => {
    const programme = getProgramme(educationLevel, newField);
    const defaultStage = programme?.stages?.[0]?.id || "";
    // Recompute allowed skills for new programme so stale foreign skills are removed
    const allowed = getAllowedSkillNamesForProgramme(educationLevel, newField, defaultStage);
    const allowedNamesSet = new Set(allowed.allAllowed.map((n) => n.toLowerCase()));

    const filteredSkills: Record<string, number> = {};
    const filteredUnstudied: string[] = [];

    // Retain only skills that belong to the new programme curriculum or are universal
    for (const s of catalog?.skills || []) {
      if (allowedNamesSet.has(s.name.toLowerCase())) {
        if (skills[s.id] !== undefined) {
          filteredSkills[s.id] = skills[s.id];
        }
        if (unstudiedSkills.includes(s.id)) {
          filteredUnstudied.push(s.id);
        }
      }
    }

    onChange({
      ...value,
      field_of_study: newField,
      study_stage: defaultStage,
      subjects: [],
      skills: filteredSkills,
      unstudied_skills: filteredUnstudied,
    });
  };

  // Handle stage change
  const handleStageChange = (newStage: string) => {
    onChange({
      ...value,
      study_stage: newStage,
      subjects: [], // reset subjects when stage changes
    });
  };

  // Toggle subject selection
  const toggleSubject = (subj: string) => {
    const next = subjects.includes(subj)
      ? subjects.filter((s) => s !== subj)
      : [...subjects, subj];
    set("subjects", next);
  };

  // Toggle interests or personality
  const toggle = (k: "interests" | "personality", id: string) => {
    const current = k === "interests" ? interests : personality;
    set(
      k,
      current.includes(id)
        ? current.filter((x: string) => x !== id)
        : [...current, id],
    );
  };

  // Skill rating handler
  const handleSkillRating = (skillId: string, ratingValue: number) => {
    const nextSkills = { ...skills };
    let nextUnstudied = [...unstudiedSkills];

    if (ratingValue === -1) {
      // Mark as not studied yet
      nextSkills[skillId] = -1;
      if (!nextUnstudied.includes(skillId)) {
        nextUnstudied.push(skillId);
      }
    } else {
      nextSkills[skillId] = ratingValue;
      nextUnstudied = nextUnstudied.filter((id) => id !== skillId);
    }

    onChange({
      ...value,
      skills: nextSkills,
      unstudied_skills: nextUnstudied,
    });
  };

  // Derived options for Step 0
  const availableProgrammes = getProgrammesForLevel(educationLevel);
  const availableStages = getStagesForProgramme(educationLevel, fieldOfStudy);
  const availableSubjects = getSubjectsForProgramme(
    educationLevel,
    fieldOfStudy,
    studyStage || availableStages[0]?.id,
  );

  // Derived skill pools for Step 1
  const skillAllowance = getAllowedSkillNamesForProgramme(
    educationLevel,
    fieldOfStudy,
    studyStage,
  );
  const coreSet = new Set(skillAllowance.core.map((n) => n.toLowerCase()));
  const advancedSet = new Set(skillAllowance.advanced.map((n) => n.toLowerCase()));
  const universalSet = new Set(skillAllowance.universal.map((n) => n.toLowerCase()));

  const currentStageInfo = availableStages.find((s) => s.id === studyStage);
  const isEarlyStage = currentStageInfo?.isEarlyStage ?? true;

  // Split catalog skills into Core, Advanced, and Universal
  const coreSkills = (catalog?.skills || []).filter((s: any) =>
    coreSet.has(s.name.toLowerCase()),
  );
  const advancedSkills = (catalog?.skills || []).filter((s: any) =>
    advancedSet.has(s.name.toLowerCase()),
  );
  const universalSkills = (catalog?.skills || []).filter((s: any) =>
    universalSet.has(s.name.toLowerCase()),
  );

  // Fallback if no matching programme skills
  const fallbackSkills = (catalog?.skills || []).filter((s: any) =>
    skillAllowance.allAllowed.some((n) => n.toLowerCase() === s.name.toLowerCase()),
  );
  const displayedSkills =
    coreSkills.length > 0 || advancedSkills.length > 0
      ? null
      : fallbackSkills.length > 0
        ? fallbackSkills
        : universalSkills;

  // Recommended interests for Step 2
  const currentProgramme = getProgramme(educationLevel, fieldOfStudy);
  const recommendedInterestNames = new Set(
    (currentProgramme?.recommendedInterestNames || []).map((n) => n.toLowerCase()),
  );
  const recommendedInterests = (catalog?.interests || []).filter((i: any) =>
    recommendedInterestNames.has(i.name.toLowerCase()),
  );
  const otherInterests = (catalog?.interests || []).filter(
    (i: any) => !recommendedInterestNames.has(i.name.toLowerCase()),
  );

  return (
    <>
      {(step === undefined || step === 0) && (
        <div className="card form-stack" style={{ background: "transparent", border: "none", padding: 0 }}>
          <div className="grid two">
            <Field label="Education level">
              <select
                id="education_level"
                value={educationLevel}
                onChange={(e) => handleLevelChange(e.target.value)}
              >
                <option value="secondary">Secondary / Matric</option>
                <option value="intermediate">Intermediate / A-Level</option>
                <option value="bachelor">Bachelor's Degree</option>
                <option value="master">Master's Degree</option>
                <option value="other">Other / Vocational</option>
              </select>
            </Field>

            <Field label="Academic programme / stream">
              <select
                id="field_of_study"
                value={fieldOfStudy}
                onChange={(e) => handleProgrammeChange(e.target.value)}
              >
                <option value="">— select your programme —</option>
                {availableProgrammes.map((p) => (
                  <option key={p.name} value={p.name}>
                    {p.name}
                  </option>
                ))}
                {fieldOfStudy &&
                  !availableProgrammes.some((p) => p.name === fieldOfStudy) && (
                    <option value={fieldOfStudy}>{fieldOfStudy}</option>
                  )}
              </select>
            </Field>
          </div>

          {fieldOfStudy && (
            <div className="grid two" style={{ marginTop: "1rem" }}>
              <Field label="Current study stage / year">
                <select
                  id="study_stage"
                  value={studyStage}
                  onChange={(e) => handleStageChange(e.target.value)}
                >
                  {availableStages.map((st) => (
                    <option key={st.id} value={st.id}>
                      {st.label}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="GPA (optional, out of 4.0)">
                <input
                  id="gpa"
                  type="number"
                  min="0"
                  max="4"
                  step="0.01"
                  placeholder="e.g. 3.4"
                  value={value.gpa ?? ""}
                  onChange={(e) =>
                    set(
                      "gpa",
                      e.target.value === "" ? null : Number(e.target.value),
                    )
                  }
                />
              </Field>
            </div>
          )}

          {fieldOfStudy && (
            <div style={{ marginTop: "1.25rem" }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "0.5rem",
                }}
              >
                <label style={{ fontWeight: 600, fontSize: "0.95rem" }}>
                  Coursework & Subjects you have studied so far:
                </label>
                {subjects.length > 0 && (
                  <span
                    className="badge"
                    style={{
                      fontSize: "0.85rem",
                      padding: "0.2rem 0.6rem",
                      background: "rgba(59, 130, 246, 0.1)",
                      color: "#2563eb",
                      borderRadius: "12px",
                      fontWeight: 600,
                    }}
                  >
                    {subjects.length} selected
                  </span>
                )}
              </div>
              <p
                className="muted"
                style={{ marginBottom: "0.75rem", fontSize: "0.88rem" }}
              >
                Apne programme ke un tamam subjects ko select karein jo aap ab
                tak parh chukay hain ya abhi parh rahay hain:
              </p>
              <div
                className="choices"
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "0.45rem",
                }}
              >
                {getSubjectsForProgramme(educationLevel, fieldOfStudy).map(
                  (subj) => {
                    const isSelected = subjects.includes(subj);
                    return (
                      <button
                        key={subj}
                        type="button"
                        aria-pressed={isSelected}
                        className={isSelected ? "selected" : ""}
                        onClick={() => toggleSubject(subj)}
                        style={{
                          padding: "0.4rem 0.8rem",
                          fontSize: "0.88rem",
                          borderRadius: "20px",
                          cursor: "pointer",
                        }}
                      >
                        {isSelected ? "✓ " : "+ "}
                        {subj}
                      </button>
                    );
                  },
                )}
              </div>
            </div>
          )}

          <p className="hint" style={{ marginTop: "1rem" }}>
            Career Compass adapts your questions and recommendations directly to your chosen academic stream and current year.
          </p>
        </div>
      )}

      {(step === undefined || step === 1) && (
        <section>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", flexWrap: "wrap" }}>
            <h3>Your skills & proficiencies</h3>
            {fieldOfStudy && (
              <span className="badge" style={{ padding: "0.25rem 0.6rem", fontSize: "0.85rem", background: "rgba(59, 130, 246, 0.1)", color: "#2563eb", borderRadius: "12px" }}>
                Curriculum: {fieldOfStudy}
              </span>
            )}
          </div>

          <div
            style={{
              padding: "0.75rem 1rem",
              margin: "0.75rem 0 1.25rem 0",
              background: "rgba(16, 185, 129, 0.08)",
              border: "1px solid rgba(16, 185, 129, 0.25)",
              borderRadius: "8px",
              fontSize: "0.9rem",
            }}
          >
            <strong>Note on Study Stage:</strong> If you haven't taken an advanced course yet, choose <em>"Not studied yet"</em>.
            Unstudied skills do <strong>not</strong> penalise your profile — they help suggest accurate growth roadmaps.
          </div>

          {/* Core Programme Skills */}
          {coreSkills.length > 0 && (
            <div style={{ marginBottom: "1.5rem" }}>
              <h4 style={{ color: "#374151", marginBottom: "0.5rem" }}>
                Core {fieldOfStudy} Skills
              </h4>
              <div className="grid three">
                {coreSkills.map((s: any) => {
                  const val = skills[s.id] !== undefined ? skills[s.id] : 0;
                  return (
                    <Field key={s.id} label={s.name}>
                      <select
                        value={val}
                        onChange={(e) => handleSkillRating(s.id, Number(e.target.value))}
                      >
                        <option value={-1}>Not studied yet</option>
                        <option value={0}>0 / 5 — No experience</option>
                        <option value={1}>1 / 5 — Beginner</option>
                        <option value={2}>2 / 5 — Elementary</option>
                        <option value={3}>3 / 5 — Comfortable</option>
                        <option value={4}>4 / 5 — Proficient</option>
                        <option value={5}>5 / 5 — Advanced</option>
                      </select>
                    </Field>
                  );
                })}
              </div>
            </div>
          )}

          {/* Advanced / Upper Year Skills */}
          {advancedSkills.length > 0 && (
            <div style={{ marginBottom: "1.5rem" }}>
              <h4 style={{ color: "#4b5563", marginBottom: "0.5rem" }}>
                Upper Stage & Specialized Skills
                {isEarlyStage && (
                  <small className="muted" style={{ fontWeight: "normal", marginLeft: "0.5rem" }}>
                    (Optional for early years — defaults to unstudied)
                  </small>
                )}
              </h4>
              <div className="grid three">
                {advancedSkills.map((s: any) => {
                  const val = skills[s.id] !== undefined ? skills[s.id] : isEarlyStage ? -1 : 0;
                  return (
                    <Field key={s.id} label={`${s.name} ${isEarlyStage ? "(Advanced)" : ""}`}>
                      <select
                        value={val}
                        onChange={(e) => handleSkillRating(s.id, Number(e.target.value))}
                      >
                        <option value={-1}>Not studied yet</option>
                        <option value={0}>0 / 5 — No experience</option>
                        <option value={1}>1 / 5 — Beginner</option>
                        <option value={2}>2 / 5 — Elementary</option>
                        <option value={3}>3 / 5 — Comfortable</option>
                        <option value={4}>4 / 5 — Proficient</option>
                        <option value={5}>5 / 5 — Advanced</option>
                      </select>
                    </Field>
                  );
                })}
              </div>
            </div>
          )}

          {/* Universal & Professional Skills */}
          {universalSkills.length > 0 && (
            <div style={{ marginBottom: "1rem" }}>
              <h4 style={{ color: "#374151", marginBottom: "0.5rem" }}>
                Transferable & Professional Strengths
              </h4>
              <div className="grid three">
                {universalSkills.map((s: any) => {
                  const val = skills[s.id] !== undefined ? skills[s.id] : 0;
                  return (
                    <Field key={s.id} label={s.name}>
                      <select
                        value={val}
                        onChange={(e) => handleSkillRating(s.id, Number(e.target.value))}
                      >
                        <option value={-1}>Not evaluated yet</option>
                        <option value={0}>0 / 5 — None</option>
                        <option value={1}>1 / 5 — Beginner</option>
                        <option value={2}>2 / 5 — Elementary</option>
                        <option value={3}>3 / 5 — Comfortable</option>
                        <option value={4}>4 / 5 — Proficient</option>
                        <option value={5}>5 / 5 — Advanced</option>
                      </select>
                    </Field>
                  );
                })}
              </div>
            </div>
          )}

          {/* Fallback if no specific split */}
          {displayedSkills && displayedSkills.length > 0 && (
            <div className="grid three">
              {displayedSkills.map((s: any) => {
                const val = skills[s.id] !== undefined ? skills[s.id] : 0;
                return (
                  <Field key={s.id} label={s.name}>
                    <select
                      value={val}
                      onChange={(e) => handleSkillRating(s.id, Number(e.target.value))}
                    >
                      <option value={-1}>Not studied yet</option>
                      <option value={0}>0 / 5 — No experience</option>
                      <option value={1}>1 / 5 — Beginner</option>
                      <option value={2}>2 / 5 — Elementary</option>
                      <option value={3}>3 / 5 — Comfortable</option>
                      <option value={4}>4 / 5 — Proficient</option>
                      <option value={5}>5 / 5 — Advanced</option>
                    </select>
                  </Field>
                );
              })}
            </div>
          )}
        </section>
      )}

      {(step === undefined || step === 2) && (
        <section>
          <h3>What sparks your curiosity?</h3>
          <p className="muted">
            Select the domains and activities you naturally enjoy exploring.
          </p>

          {recommendedInterests.length > 0 && (
            <div style={{ marginBottom: "1.25rem" }}>
              <h4 style={{ color: "#2563eb", marginBottom: "0.5rem" }}>
                ✦ Highly Recommended for {fieldOfStudy}
              </h4>
              <div className="choices">
                {recommendedInterests.map((i: any) => (
                  <button
                    type="button"
                    aria-pressed={interests.includes(i.id)}
                    className={interests.includes(i.id) ? "selected" : ""}
                    key={i.id}
                    onClick={() => toggle("interests", i.id)}
                  >
                    ★ {i.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {otherInterests.length > 0 && (
            <div>
              <h4 style={{ color: "#4b5563", marginBottom: "0.5rem" }}>
                Explore Other Career Interests
              </h4>
              <div className="choices">
                {otherInterests.map((i: any) => (
                  <button
                    type="button"
                    aria-pressed={interests.includes(i.id)}
                    className={interests.includes(i.id) ? "selected" : ""}
                    key={i.id}
                    onClick={() => toggle("interests", i.id)}
                  >
                    {i.name}
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {(step === undefined || step === 3) && (
        <section>
          <h3>How do you like to work?</h3>
          <p className="muted">
            Pick the working styles that bring out your best performance.
          </p>
          <div className="choices">
            {preferences.map((x) => (
              <button
                type="button"
                aria-pressed={personality.includes(x)}
                className={personality.includes(x) ? "selected" : ""}
                key={x}
                onClick={() => toggle("personality", x)}
              >
                {x}
              </button>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
