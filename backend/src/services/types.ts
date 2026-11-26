export type Attributes = {
  education_level: string;
  field_of_study: string;
  study_stage?: string | null;
  subjects?: string[];
  unstudied_skills?: string[];
  gpa: number | null;
  skills: Record<string, number>;
  interests: string[];
  personality: string[];
};
export type Career = {
  id: string;
  title: string;
  description: string;
  industry: string;
  academic_fields: string[];
  education_levels: string[];
  personality: string[];
  career_skills: {
    skill_id: string;
    essential: boolean;
    target_level: number;
    skills?: { name: string };
  }[];
  career_interests: { interest_id: string }[];
  salary_min?: number | null;
  salary_max?: number | null;
  salary_currency?: string | null;
  salary_source?: string | null;
  salary_reviewed_at?: string | null;
  growth?: string | null;
  [key: string]: unknown;
};
export type Settings = {
  rule_weight: number;
  cosine_weight: number;
  essential_penalty: number;
  version: number;
};
export const clamp = (n: number) => Math.max(0, Math.min(100, n));
