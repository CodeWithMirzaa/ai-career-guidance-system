# Requirement-to-implementation checklist

Source: Web_Based_AI_Career_Guidance_System_IE_Report(1).docx, sections 3.1 and 5.5. “Implemented” means source code exists; it does not imply a connected production service or completed user acceptance testing.

| Requirement                              | Implementation                                                                                   | Verification / limitation                                                                           |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------- |
| FR-01 Registration and verified email    | Auth page + Supabase Auth; student-only profile trigger                                          | Trigger role safety tested locally; real verification email pending project setup                   |
| FR-02 Login and session token            | AuthContext, Supabase session refresh, authenticated Express client                              | Missing-token and role denial tests pass; real expired-token/sign-in flow pending                   |
| FR-03 Student profile                    | Profile page, save_profile RPC, normalised skill/interest tables                                 | PostgreSQL save/rollback and isolation tests                                                        |
| FR-04 Multi-step/resumable assessment    | Four steps, debounce autosave, draft reload, question snapshots                                  | Draft persistence/status rules tested; browser autosave/resume pending                              |
| FR-05 Ranked explanations and confidence | Hybrid engine, evidence factors, component and final scores                                      | Determinism and score tests; displayed as Match Score, calibrated confidence NOT implemented        |
| FR-06 Career details and roadmap         | Catalogue details, saved snapshots, skill gaps, resource/project milestones                      | Salary source required if supplied; seeds intentionally have no salaries; live roadmap flow pending |
| FR-07 Independent browse/search/filter   | Public catalogue, title/industry/skill/growth/currency/salary filters                            | Source implemented; live catalogue read pending                                                     |
| FR-08 Saved historical results           | Atomic run persistence and immutable input/settings/career snapshots                             | Trusted write, ownership, retry and read isolation tests                                            |
| FR-09 Admin management/analytics         | Users/status/roles, careers/archive, skills, weights/questions, counts/activity/audit            | Role gates, catalogue RPC and append-only audit tested; dashboard live data pending                 |
| FR-10 Invited counsellor review/notes    | Directory, grants/revocation, invited profile/results and notes                                  | Uninvited access denied; invitation enables read; revocation blocks read/write, tested              |
| FR-11 Exportable printable report        | Report snapshots, student report print stylesheet, browser Save as PDF; admin analytics printing | Source and builds verified; visual print/PDF QA pending                                             |

## Additional requested features

| Feature                                        | Status                                                                                                                       |
| ---------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Rule + cosine engine; adjustable configuration | Implemented and unit tested                                                                                                  |
| Guided career advisor                          | Supported questions answered from structured knowledge and latest student attributes; no LLM                                 |
| Career trends                                  | Top-three platform recommendation counts implemented; external real-time market integration pending a reliable data provider |
| Learning suggestions                           | Curated skill-linked resources, project tasks, estimated weeks and progress                                                  |
| Question management                            | Admin edits four fixed section prompts; arbitrary assessment form-builder is outside this simple design                      |
| Reports/history                                | Saved results, saved print snapshots and current roadmaps; immutable historical roadmaps captured in reports                 |
| Counsellor account creation                    | Student signup + verified email, then controlled admin role authorization                                                    |
| Notifications                                  | In-app status/error messages; no unsolicited outgoing messages or scheduled email system                                     |

## Development phases

1. Setup: implemented; builds pass.
2. Supabase scripts/RLS: implemented and exercised in isolated PostgreSQL; live project provisioning pending.
3. Authentication: implemented; local gates tested; live provider flows pending.
4. Three portals: implemented; browser acceptance testing pending.
5. Assessment: implemented; persistence tested locally, autosave/browser flow pending.
6. Engine: implemented and unit tested.
7. Career guidance/reports: implemented; live flow and print QA pending.
8. Counsellor/advisor/trends: implemented with external market/confidence limitations above.
9. Verification: local build, HTTP, unit and isolated SQL security tests completed; full Supabase/browser/performance/uptime gates pending.

## Important deviations from aspirational report text

The report describes existing deployments, acceptance studies, automated backups and successful performance targets. Those narrative statements are not evidence for this fresh implementation. This delivery does not claim those activities happened. Market data integration and statistical score calibration are explicit remaining work, not hidden substitutions. No old ZIP or database was used.
