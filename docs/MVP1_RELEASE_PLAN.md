# MVP 1 production release plan

**Launch:** Monday 14 December 2026. **Written:** Saturday 12 December 2026.

This repository is public. Keep keys, passwords and details of open security work out of this file.

## What ships

| Part | MVP 1 |
| --- | --- |
| System Design | 38 topics with lessons in the plan: 16 Fundamentals, 20 Intermediate, Consistent Hashing, URL Shortener |
| My Focus, My Plan | Open. Plans use only topics that have a lesson |
| Finishing a lesson | Marks the topic done in the plan and in today's list |
| Sign-up, login, setup, profile | Open |
| Other areas | "Coming soon", except any area finished before the freeze |
| Practice, Evaluation, Revision, interviews | Hidden. The code stays |
| Paid plans | Shown as "Coming soon". There is no checkout |

Launch switches are read at build time. Leave all three off (unset or `"false"`) for MVP 1:
`NEXT_PUBLIC_ENABLE_INTERVIEWS`, `NEXT_PUBLIC_ENABLE_ALL_AREAS`, `NEXT_PUBLIC_ENABLE_RESULTS`.

To open one more area, add its slug to `LAUNCH_AREAS` in `src/lib/launch.ts` and its lessons to
`src/content/lessons/ready.ts`. Do not use `NEXT_PUBLIC_ENABLE_ALL_AREAS` for this: it opens every area.

## Where production stands (checked 12 December)

- `prepinminutes.com` shows the "Coming Soon" page.
- `api.prepinminutes.com` answers every API path we tried with a generic "Page not found" page, so the backend is not
  being served there.
- `main` is far behind `feature/claude-phase-2`: 229 commits in the frontend, 88 in the backend.
- The backend bundle builds for Cloudflare in a dry run (about 1.9 MB compressed). It has not been run there.
- Local development uses a local PostgreSQL database. The contents of the production (Neon) database were not checked.

## Blockers

All of these must be closed before launch.

| # | Blocker | Done when | Who |
| --- | --- | --- | --- |
| B1 | **The frontend cannot be deployed as it is.** `wrangler.jsonc` serves static files from `out/`, but the app no longer builds that folder: it now uses middleware and server routes | The build deploys to a `workers.dev` address and login → lesson works there | Decision: owner. Work: Claude |
| B2 | Backend is not live at `api.prepinminutes.com` | `/api/plans` returns JSON there | Claude, owner for Cloudflare access |
| B3 | Production database may be missing tables, columns or the 88-topic System Design menu | Schema matches `schema.prisma`, and the System Design API returns 88 topics in 4 sections | Claude, after owner approval |
| B4 | Security review items for the backend | Fixed, and tested with signed-in and signed-out requests | Claude |
| B5 | Rotate every production key and password, and store them only in Cloudflare | New values in place, old ones revoked | Owner |
| B6 | Google login and email in production | A new user can sign up with Google and by email, and can reset a password | Owner for console access, Claude to test |

### B1: the two ways to deploy the frontend

1. **Go back to a static export (recommended).** It matches the Worker that is already live and adds no dependency.
   - Set `output: "export"`.
   - Remove the middleware. The pages already check sign-in in the browser through `AuthGate`, and the backend must protect
     the data itself (B4).
   - Remove the old `src/app/api` routes. No screen calls them; the app uses the backend.
   - List the paths of the dynamic pages (`/prepare/[area]`, `/practice/session/[area]`, `/infographic/...`), read query
     strings in the browser, and replace the server redirects used to close pages.
2. **Deploy as a server app with `@opennextjs/cloudflare`.** Keeps the code as it is, but needs a new dependency and
   newer versions of Next.js (16.4.5 or later; we have 16.3.2) and Wrangler (4.160.1 or later) two days before launch.

Neither has been tried yet. Try option 1 first, on Saturday, because everything else depends on it.

## Schedule

### Saturday 12 December
- [ ] Owner picks the deploy option (B1) and starts rotating keys (B5)
- [ ] Get the frontend running on a `workers.dev` address (B1)
- [ ] Close the security items (B4)
- [ ] Check the Neon schema and curriculum, read-only, and list what is missing (B3)

### Sunday 13 December
- [ ] Back up the Neon database, then apply the approved changes (B3)
- [ ] Set production variables and secrets (list below)
- [ ] Deploy the backend and check it (B2)
- [ ] Test Google login, email and password reset (B6)
- [ ] Run the full smoke test on the `workers.dev` address, on desktop and on a phone
- [ ] **18:00: freeze.** Any new area that is not finished and checked stays "coming soon". Only launch fixes after this

### Monday 14 December
- [ ] Go / no-go check
- [ ] Release (steps below)
- [ ] Smoke test on `prepinminutes.com`
- [ ] Watch errors and sign-ups for the first two hours

New areas are worked on only after B1 to B4 are closed or waiting on someone else. Launching with System Design alone is fine.

## Production settings

**Frontend, set as build variables:** `NEXT_PUBLIC_API_URL` (`https://api.prepinminutes.com`), `NEXT_PUBLIC_AUTH_PROVIDER`,
`NEXT_PUBLIC_GOOGLE_SSO_FLOW`, `NEXT_PUBLIC_GOOGLE_CLIENT_ID`, and the three launch switches.

**Backend, set as Worker secrets or variables:**
- Required: `DATABASE_URL` (Neon, pooled), `JWT_SECRET` (new, random, 32+ bytes), `AUTH_PROVIDER`, `GOOGLE_SSO_FLOW`,
  `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI`, `FRONTEND_URL`, `RESEND_API_KEY`, `EMAIL_FROM`,
  `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`
- For setup and plans: `GEMINI_API_KEY`, `NEO4J_*`, `R2_*`
- Not needed while interviews are off: `DEEPGRAM_*`, `CARTESIA_API_KEY`

**Also check:**
- The Google sign-in screen is published, not in testing mode, and lists the production redirect address.
- The email sending domain is verified in Resend.
- The backend repository has `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` for its deploy workflow.
- `api.prepinminutes.com` is attached to the `prepinminutes-backend` Worker.

## Release steps

The owner approves each merge. Never force-push.

1. Note the current Cloudflare deployment of both Workers, for rollback.
2. Back up the Neon database and apply the approved changes.
3. **Backend first.** Merge `feature/claude-phase-2` → `develop` → `main`. A push to `main` deploys it. Check `/api/plans`
   and the System Design curriculum. The new frontend needs the new endpoint that saves finished lessons.
4. **Then the frontend.** Merge `feature/claude-phase-2` → `develop` → `main`, with the "Coming Soon" gate still on. Test
   the real domain through the preview link.
5. **Open the site.** Remove the gate in `worker/index.ts` and deploy. This is the launch.
6. Tag both repositories `mvp-1`.

## Smoke test

Use a new test account, on desktop and on a phone.

- [ ] Landing page loads; pricing shows Free and "Coming soon" for the paid plans
- [ ] Sign up by email and with Google; log out; log in; reset the password
- [ ] Complete setup; the plan has only System Design topics
- [ ] Open a lesson, go through the steps and Try It, press "Finish lesson"
- [ ] The topic is done in My Plan and in today's list, and still is after logging in on another device
- [ ] Dashboard shows the other areas as "Coming soon"
- [ ] `/evaluation`, `/revision` and `/mock-interview` go to the dashboard
- [ ] Signed-out requests for someone's plan or progress are refused
- [ ] Privacy policy opens
- [ ] No errors in the browser console or Worker logs

Run before each merge: `npx tsc --noEmit`, `npm run build` and `node src/content/lessons/ready.check.mjs` in the frontend;
`npm run typecheck` in the backend. The full `npm run check:lessons` currently stops on an import error in one of its older
scripts, so it cannot be used as a gate until that is fixed.

## Go / no-go

Launch only if all are true:
- [ ] B1 to B6 are closed
- [ ] The smoke test passes on the production domain behind the gate
- [ ] A database backup exists and the rollback deployments are noted
- [ ] The owner says go

If any of these fails on Monday, keep the "Coming Soon" page up and move the launch by a day.

## Rollback

| Problem | Action |
| --- | --- |
| Site broken after opening | Cloudflare → Workers → `prepinminutes` → Deployments → roll back to the gated version |
| API broken | Roll back `prepinminutes-backend` the same way. The frontend then cannot save finished lessons, so roll it back too if needed |
| Bad database change | Restore from the backup or the Neon restore point. Use additive changes only, so old code keeps working |

After a rollback, revert the commit on `main` so the next deploy does not bring the problem back.

## After launch

- Real data for Evaluation and Revision, then `NEXT_PUBLIC_ENABLE_RESULTS`
- Checkout, then the paid plans
- New areas one at a time
- Advanced System Design lessons
- CI for the frontend (it has none), error alerts and a terms page
