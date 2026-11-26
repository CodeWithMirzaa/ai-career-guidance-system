# Career Compass — Web-Based AI Career Guidance System

Fresh university FYP implementation: React + TypeScript + Vite + Tailwind; Node + Express + TypeScript; Supabase PostgreSQL and Auth. No old project was reused. No LLM, GPU or training pipeline is required.

## Current delivery

The source application, database scripts, hybrid scoring engine, three role portals and automated tests are implemented. Local production builds and isolated tests were run; see `docs/testing-guide.md` for exact evidence and remaining checks. **No live Supabase project is connected and no production backend has been deployed.** The UI shows setup errors rather than fake user records. Seed data is a curated demonstration career catalogue, never fabricated student activity.

## Start here —

1. Is folder ko VS Code mein open karo. Node.js 22.12+ ya 24 LTS aur npm install hon.
2. Supabase Dashboard par **naya project** banao. Purana project use na karo. Database password apne paas rakho; application ko iski zaroorat nahi.
3. Project ke SQL Editor mein ye files isi order mein **ek martaba** run karo:
   - `database/schema.sql`
   - `database/policies.sql`
   - `database/seed.sql`
4. Authentication mein Email sign-in aur **Confirm Email** enable rakho. Anonymous sign-ins off rakho.
5. URL Configuration mein Site URL `http://localhost:5173` rakho. Redirect allowlist mein `http://localhost:5173/auth/login` aur `http://localhost:5173/auth/reset` add karo.
6. Project Connect dialog / API Keys settings se Project URL, publishable key aur backend secret key lo. Secret key **sirf backend/.env** mein lagani hai. Chat, frontend ya GitHub mein mat bhejo.
7. `frontend/.env.example` ki copy `frontend/.env` aur `backend/.env.example` ki copy `backend/.env` bana kar values fill karo. Windows PowerShell:

```powershell
Copy-Item frontend/.env.example frontend/.env
Copy-Item backend/.env.example backend/.env
npm run install:all
```

Terminal 1:

```powershell
npm run dev --prefix backend
```

Terminal 2:

```powershell
npm run dev --prefix frontend
```

8. Browser mein `http://localhost:5173` kholo. Register karo, email verify karo, phir login karo.
9. Admin banane ke liye `database/bootstrap-admin.sql` mein placeholder email apni **verified email** se replace karo, aur SQL Editor mein run karo. Logout/login karo. Har public signup Student hi banta hai.
10. Counsellor apna account register aur verify kare. Admin → People & access se uska role Counsellor kar do. Student → My counsellors se access grant kare.

Supabase email delivery apne project ke SMTP settings aur Auth rate limits par depend karti hai. Real users ke liye email delivery configure/test karo. Password reset Supabase ke recovery email flow ko use karta hai; app passwords store nahi karti.

## Environment values

| File          | Name                          | Value / purpose                                                                                                     |
| ------------- | ----------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| frontend/.env | VITE_SUPABASE_URL             | New Supabase Project URL                                                                                            |
| frontend/.env | VITE_SUPABASE_PUBLISHABLE_KEY | Public browser key                                                                                                  |
| frontend/.env | VITE_API_URL                  | Blank locally; deployed Express origin in production                                                                |
| backend/.env  | SUPABASE_URL                  | Same Project URL                                                                                                    |
| backend/.env  | SUPABASE_PUBLISHABLE_KEY      | Same public key; used with verified user JWT for RLS-scoped requests                                                |
| backend/.env  | SUPABASE_SECRET_KEY           | Server secret key, used only after authentication/ownership checks for trusted derived records and aggregate trends |
| backend/.env  | FRONTEND_URL                  | http://localhost:5173 locally; exact frontend origin in production                                                  |
| backend/.env  | PORT                          | 4000 locally; host-supplied port in production                                                                      |
| backend/.env  | TRUST_PROXY                   | 0 locally; configure for your trusted hosting proxy                                                                 |

The secret key is needed because students must not be able to forge engine scores, report snapshots or roadmap content through the public Supabase API. All private reads, invitations, notes, profile edits and ordinary admin content edits use the user-scoped client. Derived writes use a separately constructed server client after permission checks. Do not rename a secret key with a `VITE_` prefix.

## Verify the connection

- Open `http://localhost:4000/api/health`: configuration flags indicate values are present, **not** proof of connectivity.
- Open `http://localhost:4000/api/catalog`: a successful response with the seeded careers verifies a real database read.
- Register, verify email and sign in. Save a profile, refresh the page and confirm the same values load.
- Submit an assessment. Confirm a run appears in Recommendation history and in Supabase `recommendation_runs`.
- Test with two separate browser profiles: Student A cannot see Student B's records.
- Invite a counsellor, review a note, revoke access, then retry the counsellor page.

## Project organisation

- `frontend/src/pages/`: landing/authentication, student screens, careers, reports, advisor, admin and counsellor portals.
- `frontend/src/components/`: shared UI states and attribute inputs.
- `frontend/src/context/AuthContext.tsx`: auth session lifecycle and role-aware profile loading.
- `frontend/src/services/`: Supabase Auth client and Express API client.
- `backend/src/routes/api.ts`: typed validation and HTTP resource handlers.
- `backend/src/services/`: data operations, hybrid recommendation engine and schemas.
- `backend/src/middleware/`: verified authentication, role gates and errors.
- `database/`: schema, RLS policies, transactional RPCs, seed knowledge base and first-admin bootstrap.
- `backend/tests/`: engine, HTTP/middleware and isolated PostgreSQL security tests.
- `docs/`: architecture, viva algorithm explanation, database setup, SRS mapping, deployment and verification.

HTTP handlers are deliberately kept in one plainly grouped router for this small project. Business scoring and database workflows live in services; no empty repositories/controllers or complicated monorepo abstractions are introduced.

## Commands

```bash
npm run build
npm test
```

For reproducible installation after extraction: `npm ci --prefix frontend` and `npm ci --prefix backend`. Do not install the runtime PGlite test package in production unnecessarily; use `npm ci --omit=dev` after building the backend.

## Feature boundaries

- Scores are **match scores**, not calibrated confidence probabilities.
- Trends show top-three platform recommendation counts, not external real-time labour-market demand.
- Learning resources are curated links; estimated weeks are editable planning estimates.
- Salary fields remain empty until an administrator enters a verified source, currency/period and review date.
- Export uses a print stylesheet and the browser's **Save as PDF** option. There is no paid PDF service.
- Career advice is educational guidance, with human counsellor review available.

See `docs/requirements-checklist.md` for FR-01–FR-11 and exact remaining verification.
