# Architecture and module map

## Request path

The React app uses Supabase Auth for signup, verification, login, logout, token refresh and password recovery. Application data travels through Express. Each protected request contains the user's access token. Express calls `auth.getUser(token)`, loads the current active profile and checks the required role. Its Supabase database client carries that same token, so PostgreSQL enforces RLS too.

The recommendation engine runs only in Node. It receives validated attributes and active career requirements and returns deterministic results. A server-only SQL RPC persists an entire run, all career results, an input snapshot, a settings snapshot and the assessment submission in one transaction. Row locking and a unique assessment constraint make retrying the submission idempotent.

## Modules

| Area          | Responsibility                                                                                                                                          |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Student       | Profile, resumable four-step assessment, match/history view, catalogue, learning roadmaps, reports, counsellor sharing, guided advisor, platform trends |
| Admin         | Counts and activity, users/status/roles, career catalogue/archival, skill catalogue, weights/penalty settings, question wording and audit history       |
| Counsellor    | Invited student list, profile/assessment/recommendation review and persisted notes                                                                      |
| Engine        | Normalisation, rule scoring, cosine similarity, weights, stable ranking and evidence-derived explanations                                               |
| Auth/security | Supabase identity, backend verification, current-role authorization, RLS and append-only admin audit                                                    |

## Relationships

| Parent                 | Child                              | Relationship                                                |
| ---------------------- | ---------------------------------- | ----------------------------------------------------------- |
| auth.users             | profiles                           | 1:1 UUID identity; Auth owns password hashes                |
| profiles               | student_skills / student_interests | Join tables to normalised catalogues                        |
| careers                | career_skills / career_interests   | Required proficiency and essential flags; interest matching |
| profiles               | assessments                        | 1:many; one unfinished draft per student                    |
| assessments            | recommendation_runs                | 1:0..1; immutable run snapshots                             |
| recommendation_runs    | recommendations                    | One scored record per active career                         |
| profiles + careers     | roadmaps                           | Unique student/career plan                                  |
| roadmaps               | roadmap_items                      | Skills, curated resources, projects, weeks and progress     |
| profiles + profiles    | counsellor_permissions             | Student-controlled active access grant                      |
| profiles + assessments | counsellor_notes                   | Author and optional assessment association                  |
| profiles               | reports                            | Saved export snapshot                                       |

Assessment answers are a single JSON object because the four sections share a compact fixed input schema. A question snapshot preserves wording when admins edit future attempts. Career and student skill relationships remain normalised. The JSON snapshots in recommendation results/reports are intentional denormalisation for historical reproducibility.

## Input and lifecycle rules

- Public registration always creates `student`; untrusted signup role metadata is ignored.
- GPA is informational. The initial score uses education level and field rather than an arbitrary GPA cutoff.
- Assessment answers override profile attributes for that submission. The snapshot records the exact input.
- For a newly opened roadmap/advisor, the latest submitted assessment is used when newer than the profile; a subsequent profile edit takes precedence.
- Existing roadmaps refresh after profile saves and assessment submission. Completed milestones are preserved. Old report snapshots never change.
- Archiving a career removes it from future catalogue/recommendation runs. Saved results retain their historical career snapshot.
- Counsellor revocation blocks subsequent reads and writes. Already viewed or downloaded material cannot be retroactively erased from a person's memory/device.

## Deliberate simplicity

No trained model, vectors database, external LLM, repository framework, Redux store or microservices. Route handlers validate and dispatch; services own the core work. Recharts loads in a separate frontend chunk. The server is stateless apart from its process-local request rate limiter. A shared limiter is needed if the backend is scaled to multiple instances.
