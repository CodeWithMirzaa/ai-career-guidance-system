import { z } from "zod";
export const uuid = z.string().uuid();
export const attributes = z
  .object({
    education_level: z.enum([
      "secondary",
      "intermediate",
      "bachelor",
      "master",
      "other",
    ]),
    field_of_study: z.string().trim().min(1).max(120),
    study_stage: z.string().max(80).optional().nullable(),
    subjects: z.array(z.string().max(100)).max(50).optional(),
    unstudied_skills: z.array(uuid).max(50).optional(),
    gpa: z.number().min(0).max(4).nullable(),
    skills: z.record(uuid, z.number().int().min(-1).max(5)),
    interests: z.array(uuid).max(40),
    personality: z
      .array(
        z.enum([
          "analytical",
          "creative",
          "collaborative",
          "independent",
          "structured",
          "people-focused",
          "hands-on",
        ]),
      )
      .max(7),
  })
  .strict();
export const profileInput = attributes.extend({
  full_name: z.string().trim().min(2).max(100),
  bio: z.string().max(1000).nullable().optional().transform((v) => v ?? ""),
  contact: z.string().max(100).nullable().optional().transform((v) => v ?? ""),
});
export const settingsInput = z
  .object({
    rule_weight: z.number().min(0).max(1),
    cosine_weight: z.number().min(0).max(1),
    essential_penalty: z.number().min(0).max(20),
  })
  .strict()
  .refine(
    (x) => Math.abs(x.rule_weight + x.cosine_weight - 1) < 0.00001,
    "Weights must sum to 100%",
  );
export const careerInput = z
  .object({
    title: z.string().trim().min(2).max(120),
    description: z.string().min(10).max(4000),
    industry: z.string().min(2).max(100),
    active: z.boolean(),
    academic_fields: z.array(z.string().min(1).max(100)),
    education_levels: z.array(z.string().min(1).max(40)),
    personality: z.array(z.string().max(40)),
    growth: z.string().max(200).nullable(),
    salary_min: z.number().nonnegative().nullable(),
    salary_max: z.number().nonnegative().nullable(),
    salary_currency: z.string().max(8).nullable(),
    salary_source: z.url().nullable(),
    salary_reviewed_at: z.iso.date().nullable(),
    skills: z.array(
      z.object({
        skill_id: uuid,
        essential: z.boolean(),
        target_level: z.number().int().min(1).max(5),
      }),
    ),
    interests: z.array(uuid),
  })
  .strict()
  .refine(
    (v) =>
      (v.salary_min === null && v.salary_max === null) ||
      (v.salary_min !== null &&
        v.salary_max !== null &&
        v.salary_max >= v.salary_min &&
        !!v.salary_currency &&
        !!v.salary_source &&
        !!v.salary_reviewed_at),
    "Salary requires range, currency, source and reviewed date",
  );
