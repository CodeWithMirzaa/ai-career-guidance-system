# Deployment — preserve the React + Express stack

The source project has not been deployed. It intentionally retains a standalone Node/Express API and a Vite frontend, as requested. A static frontend host alone cannot run the backend.

## Backend — Node-compatible hosting, e.g. Render

1. Push the source to your own GitHub repository, excluding `.env`, node_modules and dist.
2. Create a Node web service with root directory `backend`.
3. Build command: `npm ci && npm run build`.
4. Start command: `npm start`.
5. Set SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, SUPABASE_SECRET_KEY and FRONTEND_URL in the host environment. Use the platform's assigned PORT.
6. Configure TRUST_PROXY for the trusted reverse proxy topology (commonly 1 for a single proxy; verify on your host).
7. Set the health path to `/api/health`. Confirm `/api/catalog` reads your new database.

## Frontend — static hosting

1. Root directory: `frontend`.
2. Build command: `npm ci && npm run build`.
3. Publish directory: `dist`.
4. Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY to the new project values.
5. Set VITE_API_URL to the deployed HTTPS Express origin, without `/api` and without a trailing slash.
6. Configure SPA rewrite: all non-asset routes resolve to `/index.html` (status 200). On Render Static Sites use `/*` → `/index.html` as a Rewrite.
7. Rebuild the frontend after changing any VITE_ environment variable; these are compiled into the bundle.

## Complete the connection

Update FRONTEND_URL in the backend to the exact frontend origin, then redeploy. In Supabase Auth, set the deployed frontend Site URL and add `/auth/login` and `/auth/reset` on that origin to allowed redirects. Test verification and recovery from an actual email.

## Production gates still required

- HTTPS on both frontend and API; no mixed-content requests.
- Auth/email/signup/reset smoke test.
- Cross-user and counsellor revocation tests against the live Supabase project.
- End-to-end browser test on desktop/mobile and latest two major browser versions.
- Observed p95 recommendation response below 3 seconds with a representative catalogue/concurrency.
- Uptime monitoring and restart policy. A 99% target is not guaranteed by source code or a free hosting tier.
- Shared rate limiter if deploying multiple API replicas.
- Backup/restore, dependency maintenance and source reviews.

No hosting credentials or database passwords are included in this project.
