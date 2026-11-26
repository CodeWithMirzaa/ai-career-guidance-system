# Verification and testing guide

## Actual checks executed

Final verification date: 11 October 2026 (user timezone). Runtime: Node 24.19.0, npm 11.9.0.

- Frontend: TypeScript compilation and Vite production build — passed.
- Backend: TypeScript production compilation — passed.
- Automated tests: 32 passed, 0 failed in the final recorded run. See `test-results.txt` for captured output.
- Engine: cosine normal/orthogonal/zero inputs; invalid vector handling; rule calculation; essential-skill penalties; partial proficiency; score bounds; stable ties; deterministic vectors; changed configuration; validation.
- HTTP/middleware: health state, missing authentication, administrator role denials, unknown routes and malformed request JSON.
- Database: actual PostgreSQL engine via PGlite, with test-only Supabase Auth tables/functions and API roles. Production schema/RLS/seed scripts are run; only `create extension pgcrypto` is omitted because the isolated engine already supplies `gen_random_uuid`.
- Security: signup role metadata ignored; own-record reads; privilege escalation blocked; invalid invitations blocked; uninvited counsellor denied; invited read allowed; revocation blocks subsequent reads/writes; notes association checks; trusted-only result writes; submission transaction retry; admin weights/audit; profile rollback; career relational updates/archive; roadmap/report privacy; inactive-user denial.

PGlite tests are **not** a live Supabase integration test. They verify PostgreSQL permissions and transactions with simulated JWT context. Network authentication, Supabase email delivery, hosted PostgREST behaviour and deployed latency need the real project.

The first test launch using the tsx CLI could not create its temporary IPC socket in this environment. The project test command now uses `node --import tsx --test`, which ran successfully. An initial SQL helper name collided with PostgreSQL's reserved CURRENT_ROLE keyword; it was changed to app_role and the suite rerun successfully.

The initial frontend bundle warning was addressed by lazy-loading advisor/chart screens. Frontend builds now produce a separate chart chunk. There was no browser-control capability available for UI QA, so no browser preview server, screenshot or cross-browser acceptance result is claimed.

## Reproduce local checks

From the project root:

```bash
npm ci --prefix frontend
npm ci --prefix backend
npm run build
npm test
```

These automated tests require no Supabase secret, external database or real user account. PGlite is a dev dependency, not an application production database.

## Live acceptance checklist

Use a new test Supabase project with the supplied SQL, then two Student accounts, one Admin and one Counsellor. Use separate browser profiles so sessions do not overwrite each other.

| # | Scenario | Expected result | Current evidence |
|---|---|---|---|
| 1 | Register and verify email | Unverified user cannot use protected APIs; verified user can sign in | Code ready; real email pending |
| 2 | Login each role | Correct student/admin/counsellor dashboard | Role middleware tested; live redirects pending |
| 3 | Save profile and assessment | Refresh preserves values and returns ranked results | SQL profile save + engine tested; full flow pending |
| 4 | Leave and resume draft | Same draft/answers and step reload | SQL draft rules tested; browser autosave pending |
| 5 | Same inputs/settings/catalogue | Identical scores and tie order | Automated pass |
| 6 | Missing essential skill | Penalty appears; lower proficiency alone has no absence penalty | Automated pass |
| 7 | Zero/normal cosine vectors | Finite 0..1 output or deliberate invalid-input rejection | Automated pass |
| 8 | Admin changes weights | New attempts use new version; historical snapshot retained | Math/configuration SQL tested |
| 9 | Review old attempts | Saved run remains readable, immutable to student writes | SQL ownership/persistence tested |
| 10 | Roadmap and printable report | Resources, checkboxes, snapshots and Save as PDF work | SQL restrictions tested; browser flow/print QA pending |
| 11 | Uninvited counsellor | No student profile/assessment/note access | Automated pass |
| 12 | Revoke invitation | Subsequent reads and note writes denied | Automated pass |
| 13 | Student A targets Student B | No private data returned and no mutation permitted | Automated SQL pass |
| 14 | Student calls admin API | 403; direct database role edit rejected | Middleware + SQL pass |
| 15 | Admin creates/edits/archives career | Rows/relations persist; archive disappears publicly | Automated SQL pass |
| 16 | Empty/new project analytics | Zero/empty states, no fabricated activity | Code implemented; live rendering pending |
| 17 | Mobile/desktop/keyboard | Navigable sidebar, visible focus, usable forms, readable layouts | Responsive CSS implemented; visual/browser QA pending |
| 18 | Production builds | Both TypeScript projects compile | Passed |

## Additional release gates

- Test password recovery, expired token refresh and sign-out; verify saved data remains intact after login.
- Test a Supabase/network outage: visible errors, no fake successful save.
- Test current Chrome, Edge, Firefox and Safari on representative desktop/mobile viewports.
- Test print preview and Save as PDF with several results and roadmap milestones.
- Check keyboard navigation, focus visibility and contrast with an accessibility tool; no formal WCAG AA compliance claim is made yet.
- Measure at least a representative set of end-to-end recommendation requests against the configured backend/database. Record p50/p95, sample count, catalogue size and concurrency. Target p95 <= 3 seconds; pure math unit tests are not a latency benchmark.
- Uptime target 99% requires hosting monitoring over time; not testable from this source delivery alone.
- Validate data/weights with real counsellors before describing scores as calibrated or scientifically predictive.

Never put production secrets or identifiable student exports into test fixtures.
