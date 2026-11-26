# Database setup and security

Use a new Supabase project. Run schema.sql, policies.sql, then seed.sql exactly once in the SQL Editor. These scripts target a fresh database; rerunning blindly will produce duplicate-object errors. All application tables enable RLS in policies.sql. Apply all three scripts before exposing the application.

`auth.users` is Supabase-owned. The new-user trigger inserts a student profile and ignores role metadata. `bootstrap-admin.sql` promotes one verified account through the trusted SQL Editor. There is no public admin creation route. Admins can authorise already registered counsellors through the UI.

## Access matrix

| Data                               | Student                          | Counsellor                         | Admin                        |
| ---------------------------------- | -------------------------------- | ---------------------------------- | ---------------------------- |
| Active career catalogue and skills | Read                             | Read                               | Manage                       |
| Profile                            | Own read/edit                    | Invited student read               | Read, role/status management |
| Draft assessment                   | Own create/edit/read             | Invited student read               | Read                         |
| Submitted results                  | Own read                         | Invited student read               | Read                         |
| Roadmap/report                     | Own read; API-controlled changes | Invited read                       | Read                         |
| Access grants                      | Own create/revoke                | Shared grants read                 | Read                         |
| Notes                              | Own read                         | Add for currently invited students | Read                         |
| Engine configuration               | Read                             | Read                               | Update                       |
| Audit                              | None                             | None                               | Read only                    |

The security-definer helpers use a fixed search_path and do not trust frontend role claims. The role helper is named `app_role()` to avoid PostgreSQL's reserved `CURRENT_ROLE` keyword. All private policies consult the current active account role.

## Trusted derived records

Only the backend's secret/service-role client can write recommendation runs, recommendation rows, roadmap records, snapshots and analytics events. The authenticated frontend cannot forge these even by calling Supabase directly. Express validates identity/role/ownership before using the private client. `persist_recommendations` is executable only by service_role and atomically locks/submits an owned assessment.

Profile and career updates use security-invoker RPCs so they retain the caller's RLS permissions while replacing their junction rows transactionally. Audit triggers append metadata for administrative changes; app roles cannot insert, update or delete audit rows. A database owner can of course administer the database outside app restrictions.

## Knowledge base

The seed contains 12 career examples, skills, interests, four assessment section prompts and curated resources. Requirements are demonstration editorial content, not validated professional licensing advice. Seed data contains no user accounts, submissions or fake analytics. Salary and growth values stay null until reviewed sources are supplied. Resource learning times and project suggestions are editorial planning defaults; resource link availability and external costs should be reviewed before a live demonstration.

Learning resources are linked by skill_id. Add approved courses/certifications through trusted SQL or extend the admin content UI. Every external link must be HTTPS. Data entry accepts only URLs for salary sources; the frontend renders values as React text rather than HTML.

## Auth configuration

- Email provider enabled; Confirm Email enabled; anonymous sign-in disabled.
- Site URL and exact login/reset redirect URLs configured for local and deployed origins.
- Configure provider-level Auth rate limits, strong password policy and email delivery/SMTP. Express rate limiting does not cover direct Supabase Auth calls.
- The app relies on Supabase Auth password hashing; no custom password storage table exists.
- Do not commit `.env` or paste secrets into chat. Browser configuration uses the publishable key only.

## Backups and operational limits

Do not assume a particular Supabase plan includes daily backup retention. Configure backups for your selected plan and test restore. Current catalogue/list queries use Supabase response limits; for production beyond the default row cap, introduce pagination and SQL aggregate views before claiming global analytics accuracy. The seed-sized FYP demonstration fits within these limits.

Official configuration references:

- https://supabase.com/docs/guides/getting-started/api-keys
- https://supabase.com/docs/guides/auth/general-configuration
- https://supabase.com/docs/guides/auth/redirect-urls
- https://supabase.com/docs/reference/javascript/auth-getuser
