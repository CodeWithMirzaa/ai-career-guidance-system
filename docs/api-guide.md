# REST API quick reference

All paths begin with `/api`. Success: `{ "data": ... }`. Failure: `{ "error": "message" }` with a non-2xx status. Auth routes are handled by the Supabase Auth SDK, not custom password endpoints. Protected API requests require `Authorization: Bearer <user access token>`.

| Method | Path | Audience / purpose |
|---|---|---|
| GET | /health | Public configuration flags; no connectivity claim |
| GET | /catalog | Public active careers, skills and interests |
| GET | /me | Current verified active account |
| PUT | /profile | Student; validated profile save and roadmap refresh |
| GET | /questions | Current assessment prompts |
| GET, POST | /assessments | Own history / create-or-resume draft |
| PUT | /assessments/:id | Own draft answers and step |
| POST | /assessments/:id/submit | Owned attempt; validated scoring and atomic persistence |
| GET | /recommendations | Own saved runs and full result snapshots |
| GET, POST | /roadmaps | Own plans / generate selected career plan |
| PATCH | /roadmaps/items/:id | Own item completion only |
| GET, POST | /reports | Own reports / create saved report snapshot |
| GET | /counsellors | Active directory: IDs and display names only |
| GET, POST | /permissions | Own grants / invite a counsellor |
| DELETE | /permissions/:id | Revoke own grant for counsellor ID |
| GET | /notes | Own student note history |
| GET | /counsellor/students | Counsellor; invited student list |
| GET | /counsellor/students/:id | Counsellor; invited profile/assessments/runs/notes |
| POST | /counsellor/notes | Counsellor; currently permitted student and related assessment |
| POST | /advisor | Student; career_id and supported topic |
| GET | /trends | Signed-in; aggregate top-three career counts |
| GET | /admin/analytics | Administrator usage counts and activity |
| GET | /admin/users | Administrator account directory |
| PATCH | /admin/users/:id | Administrator role/status; no self-demotion/deactivation |
| GET, POST | /admin/careers | All careers / create with related requirements |
| PUT | /admin/careers/:id | Update and archive/reactivate |
| POST | /admin/skills | Add named skill and category |
| PUT | /admin/skills/:id | Rename/reclassify a skill |
| GET, PUT | /admin/settings | Read/update weights and penalty |
| GET | /admin/questions | All fixed assessment section prompts |
| PUT | /admin/questions/:id | Edit section wording/activation |
| GET | /admin/audit | Latest 200 immutable audit entries |

Zod request schemas are in `backend/src/services/validation.ts`; endpoints also validate IDs and restricted operation payloads inline. Supabase/PostgreSQL constraints and RLS remain the final persistence boundary.
