import test from "node:test";
import assert from "node:assert/strict";
import { cosineSimilarity } from "../src/services/cosineSimilarity.js";
import { ruleBasedScoring } from "../src/services/ruleBasedScoring.js";
import { recommend } from "../src/services/recommendationEngine.js";
import {
  settingsInput,
  attributes,
  careerInput,
} from "../src/services/validation.js";
import type { Attributes, Career } from "../src/services/types.js";
const student: Attributes = {
  education_level: "bachelor",
  field_of_study: "Computer Science",
  gpa: 3,
  skills: { js: 3, react: 0 },
  interests: ["software"],
  personality: ["analytical"],
};
const career: Career = {
  id: "a",
  title: "Developer",
  description: "Build software",
  industry: "Technology",
  academic_fields: ["Computer Science"],
  education_levels: ["bachelor"],
  personality: ["analytical"],
  career_skills: [
    {
      skill_id: "js",
      target_level: 3,
      essential: true,
      skills: { name: "JavaScript" },
    },
    {
      skill_id: "react",
      target_level: 3,
      essential: true,
      skills: { name: "React" },
    },
  ],
  career_interests: [{ interest_id: "software" }],
};
const settings = {
  rule_weight: 0.6,
  cosine_weight: 0.4,
  essential_penalty: 5,
  version: 1,
};
test("cosine normal, orthogonal and zero vectors", () => {
  assert.equal(cosineSimilarity([1, 0], [1, 0]), 1);
  assert.equal(cosineSimilarity([1, 0], [0, 1]), 0);
  assert.equal(cosineSimilarity([0, 0], [1, 2]), 0);
  assert.equal(cosineSimilarity([], []), 0);
  assert.ok(Math.abs(cosineSimilarity([1, 1], [1, 0]) - Math.SQRT1_2) < 1e-12);
});
test("reject invalid dimensions and invalid features", () => {
  assert.throws(() => cosineSimilarity([1], [1, 2]));
  assert.throws(() => cosineSimilarity([NaN], [1]));
  assert.throws(() => cosineSimilarity([-1], [1]));
});
test("worked rule example and essential-skill penalty", () => {
  const r = ruleBasedScoring(student, career, 5);
  assert.equal(r.score, 75);
  assert.equal(r.components.penalty, 5);
  assert.equal(r.matched.length, 1);
  assert.equal(r.missing.length, 1);
  assert.equal(ruleBasedScoring(student, career, 0).score, 80);
});
test("low proficiency remains a gap but is not penalised as absent", () => {
  const r = ruleBasedScoring(
    { ...student, skills: { js: 3, react: 1 } },
    career,
    5,
  );
  assert.equal(r.components.penalty, 0);
  assert.equal(r.missing.length, 1);
});
test("scores clamp to 0..100", () => {
  assert.equal(
    ruleBasedScoring(
      {
        ...student,
        skills: {},
        interests: [],
        personality: [],
        education_level: "other",
        field_of_study: "Other",
      },
      career,
      20,
    ).score,
    0,
  );
  assert.equal(
    ruleBasedScoring({ ...student, skills: { js: 5, react: 5 } }, career, 5)
      .score,
    100,
  );
});
test("deterministic ranking and stable tie-break", () => {
  const c2 = { ...career, id: "b" };
  assert.deepEqual(
    recommend(student, [c2, career], settings),
    recommend(student, [career, c2], settings),
  );
  assert.equal(recommend(student, [c2, career], settings)[0].career_id, "a");
});
test("changing weights changes future scores without mutating existing run", () => {
  const first = recommend(student, [career], settings);
  const snapshot = JSON.stringify(first);
  const changed = recommend(student, [career], {
    ...settings,
    rule_weight: 1,
    cosine_weight: 0,
  });
  assert.notEqual(first[0].score, changed[0].score);
  assert.equal(JSON.stringify(first), snapshot);
  assert.equal(changed[0].score, 75);
});
test("aligned feature order is independent of skill insertion order", () => {
  assert.deepEqual(
    recommend(student, [career], settings),
    recommend({ ...student, skills: { react: 0, js: 3 } }, [career], settings),
  );
});
test("weights must sum to one", () => {
  assert.throws(() =>
    recommend(student, [career], { ...settings, cosine_weight: 0.9 }),
  );
  assert.equal(
    settingsInput.safeParse({ ...settings, rule_weight: 0.5 }).success,
    false,
  );
});
test("same academic field differs only by whitespace/case", () => {
  assert.equal(
    ruleBasedScoring(
      { ...student, field_of_study: " computer science " },
      career,
      5,
    ).components.academic,
    20,
  );
});
test("validation rejects role escalation, nonfinite values and unsupported fields", () => {
  assert.equal(
    attributes.safeParse({ ...student, role: "admin" }).success,
    false,
  );
  assert.equal(
    settingsInput.safeParse({
      rule_weight: NaN,
      cosine_weight: 0.4,
      essential_penalty: 5,
    }).success,
    false,
  );
});

import {
  validateAcademicSelection,
  getProgrammesForLevel,
  getAllowedSkillNamesForProgramme,
} from "../src/services/academicCatalog.js";

test("Not studied yet (-1 or unstudied_skills) is not penalised as absent essential skill", () => {
  // If react is unstudied (-1), the essential-skill penalty should be 0, not 5
  const unstudiedStudent: Attributes = {
    ...student,
    skills: { js: 3, react: -1 },
    unstudied_skills: ["react"],
  };
  const result = ruleBasedScoring(unstudiedStudent, career, 5);
  assert.equal(result.components.penalty, 0);
  assert.equal(result.missing.some((m) => m.skill_id === "react"), true);
});

test("academic catalog enforces level and programme consistency", () => {
  const bachelorProgs = getProgrammesForLevel("bachelor").map((p) => p.name);
  assert.equal(bachelorProgs.includes("Business Administration (BBA)"), true);
  assert.equal(bachelorProgs.includes("Computer Science"), true);
  assert.equal(bachelorProgs.includes("Psychology"), true);

  const secondaryProgs = getProgrammesForLevel("secondary").map((p) => p.name);
  assert.equal(secondaryProgs.includes("Business Administration (BBA)"), false);
  assert.equal(secondaryProgs.includes("General Science"), true);

  // Validation rejects BBA under secondary level
  const invalidCheck = validateAcademicSelection(
    "secondary",
    "Business Administration (BBA)",
    {},
    [],
  );
  assert.equal(invalidCheck.valid, false);

  // Validation accepts BBA under bachelor level
  const validCheck = validateAcademicSelection(
    "bachelor",
    "Business Administration (BBA)",
    {},
    [],
  );
  assert.equal(validCheck.valid, true);
});

test("non-CS programmes do not include programming questions in allowed skills", () => {
  const bbaSkills = getAllowedSkillNamesForProgramme("bachelor", "Business Administration (BBA)");
  assert.equal(bbaSkills.allAllowed.includes("Accounting"), true);
  assert.equal(bbaSkills.allAllowed.includes("Financial Analysis"), true);
  assert.equal(bbaSkills.allAllowed.includes("JavaScript"), false);
  assert.equal(bbaSkills.allAllowed.includes("React"), false);

  const psychSkills = getAllowedSkillNamesForProgramme("bachelor", "Psychology");
  assert.equal(psychSkills.allAllowed.includes("Counselling Skills"), true);
  assert.equal(psychSkills.allAllowed.includes("Research Methods"), true);
  assert.equal(psychSkills.allAllowed.includes("Circuit Analysis"), false);
});

