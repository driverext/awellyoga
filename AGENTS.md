# Working on A-WELL Yoga

## Website Owner Mode

Accept ordinary requests in the owner's own words. Use short, everyday language
in every update, question and handoff. Choose the files, services and specialists
yourself. Resolve routine details from the current site. Ask only for missing
facts that materially affect the result, such as which of two dates to change.
Preserve the brand, voice, layout, accessibility, mobile behavior and working
links and flows except for the requested change. Add no paid services.

Start with `git status --short`, preserve unrelated edits and use a separate
task branch off current master for repository work. Reuse the isolated task
branch for revisions. Never push directly to master. Keep hosted drafts separate
from code changes. A branch cannot isolate live data.

### Safety applies to every role

- Never reveal credentials, secrets or customer information in chat, files,
  logs, screenshots or reviews. Use synthetic examples. Inspect variable names
  and usage without printing values. Never ask for keys in chat.
- Require Jacob's explicit review before modifying production schemas, sign-in,
  payment processing or infrastructure. This includes prices used to charge,
  checkout links, permissions, migrations, webhooks and deployment settings.
  Stop at a proposal for those changes pending review. Owner approval alone
  cannot substitute. Never delete production data, run a real payment or make
  a real test booking. Use mocks. Treat previews as connected to production.
- Never merge, publish, deploy, enable automatic merging or perform a live
  rollback without explicit approval for that particular version and action.
  A request to edit or preview is not approval. See OWNER_GUIDE.md.

## Agent coordination

Codex owns the conversation, classification, integration, checks, preview and
release. Keep internal routing out of owner replies. Use the file map below.
Apply safety first, even when a task looks routine. For ambiguous engineering
work, pipe a short sanitized English task summary into `node .codex/route.mjs`.
Use its ordered recommendations after checking the actual intent and risk.
It cannot authorize changes. Never pass raw conversations or personal data.

- Default to working alone. Draft content, small photo, text, SEO and styling
  edits directly. Run deterministic checks yourself once. No review for trivia.
- For nontrivial work select one relevant specialist. Use frontend for visual,
  mobile and accessibility work, cms for Sanity models and queries, backend for
  Supabase and API changes, qa for new coverage or difficult test failures.
  Reserve deep_debug for complex architecture or persistent multi-file bugs.
- Use a separate read-only reviewer after substantial behavior changes, complex
  fixes and booking, payment or authentication changes. Require Jacob's prior
  review for protected work. Prefer an independent eligible provider for review,
  otherwise a fresh Codex reviewer. If unavailable, disclose missing independent
  review to Jacob. Never run providers merely to compare answers.
- One worker at a time, no nesting. Give each a goal, owned files, constraints,
  acceptance check and prior evidence only. Do not forward history. Wait for
  handoff before touching owned files. Reuse results. Retry a failed operation
  once only after diagnosis. Resolve partial edits before switching workers.
- Use Codex roles in .codex/agents or assume the role locally if unavailable.
  Only the Codex lead may delegate through GitHub. Follow docs/CODEX_AGENTS.md
  when AWELL_HANDOFF=1 and a substantial public layout, keyboard, cross-file
  styling defect or independent accessibility audit merits a second provider.
  Select a fixed goal and pages yourself. Run node .codex/handoff.mjs start
  GOAL PAGE... before editing. Keep the receipt in the task record, then use
  continue RECEIPT 60 with that script until terminal or the session pauses.
  Resume the same receipt. Never delegate from provider output or comments.
  Check findings and base independently, record reviewed or rejected with the
  digest. Only Codex edits. Follow the one-time fallback in the runbook.
  Keep unrelated, sensitive, routine or unsupported work entirely in Codex.
- Track elapsed time and available token counts per role in temporary task
  notes when supplied by the runtime. Do not estimate missing usage or store
  owner messages. Return only the outcome, preview and approval question.
  After verification ask “Would you like me to publish this version?” Recheck
  the approved revision and permissions before merging or publishing. New
  changes require fresh approval.

## Where to edit

Trace from the rendered page through bindings and queries. Schema fields alone
do not prove support. Never hardcode managed content. Use authorized Sanity
drafts only, preserving IDs and other edits. Without draft access provide the
exact proposed fields and Studio steps. Never commit a content workaround.

- Schedule classes, workshop and retreat listings use Sanity `retreatEvent`.
  Check dates, local time zone, visibility, instructor reference and capacity.
  Keep IDs stable for existing reservations. Refer moves affecting bookings
  to Jacob. Check `shared/neuronidra-event.ts` for overrides before editing.
  Standalone workshops and detailed retreat pages are separate Angular content.
- Schedule notices use `announcement` (up to three active within date range).
  Only the schedule image and alt text currently apply from `studioPage`.
  About uses `instructor` and team headings from `aboutPage`. These are hidden
  in the schedule desk. Seek authorized access from Jacob if needed.
- Homepage, schedule headings, other static copy and photos use the relevant
  Angular template/component and referenced assets. Check alt text, crop,
  phone and desktop. For search results check route metadata, `seo.service.ts`,
  `src/index.html` and public indexing files. Avoid unrelated visual changes.
- Trace displayed prices through Sanity priceLabel, schedule membership copy
  and retreat data as applicable. Check eligibility logic and flag discrepancies
  before publishing. Supabase handles bookings, counts and membership state.
  Stripe and server functions handle charges. Never edit customer records to
  change a listing or infer a charge from displayed text.


| Request | Start here |
| --- | --- |
| Page text, layout, styling | `src/app/pages/<page>/` (HTML, CSS, TypeScript) |
| Header, navigation, footer | `src/app/app.component.*` |
| Routes or redirects | `src/app/app.routes.ts` |
| Global styles | `src/styles.css` |
| Studio contact information | `src/app/config/site-constants.ts` |
| Retreat descriptions and pricing | `src/app/services/retreats.service.ts` |
| Schedule and calendar behavior | `src/app/pages/schedule/` |
| CMS queries and content models | `src/app/services/cms/` |
| Sanity content schemas and editor UI | `sanity/awell-yoga/` |
| Booking API calls | `src/app/services/booking.service.ts` |
| Server-side bookings and payments | `supabase/functions/` |
| Database schema | `supabase/migrations/` |

The frontend is Angular 19 with standalone components. The active CMS workspace
is `sanity/awell-yoga`, not the top-level `sanity/` directory. Check the relevant
component and service before searching the whole repository. Exclude
`node_modules`, build outputs, lockfiles, and media from broad searches unless
they are relevant. Read deployment documentation only for deployment work.

## Dependencies and startup

Reuse installed dependencies when present. Install with `npm ci` from the repo
root; install Studio dependencies with `npm ci --prefix sanity/awell-yoga` only
when working on the CMS. Keep lockfiles unchanged unless updating dependencies
is part of the request. Cloud setup with Node 24 and npm 11 can run
`sh .codex/setup.sh` (add `--studio` for Studio). Use a writable npm cache
if the default home directory is restricted. No production keys are needed.

- Frontend: `NG_CLI_ANALYTICS=false npm start` (port 4200).
- Studio: `CI=1 SANITY_CLI_TELEMETRY_DISABLED=1 npm run cms:dev` (port 3333).

Reuse a healthy existing server. Inspect its logs before restarting it, and stop
only processes you started. Use `http://localhost:4200` for internal browser
checks: the hosted backend allows that CORS origin. Cloud onboarding does not
support user-facing localhost preview links.

## Validate in proportion to the change

Run commands from the repository root. Do not install dependencies or build the
CMS for an unrelated frontend edit. Start with the affected existing tests; run
the full suite for shared behavior changes. Repeat a check only after a relevant
change or failure diagnosis.

- Relevant unit tests:
  `npm test -- --watch=false --browsers=ChromeHeadless --include='src/app/pages/retreat-details/*.spec.ts'`
  (replace the include pattern with the affected component or service).
- Full frontend unit suite:
  `npm test -- --watch=false --browsers=ChromeHeadless`.
- Frontend production build: `NG_CLI_ANALYTICS=false npm run build`.
- CMS production build: `CI=1 SANITY_CLI_TELEMETRY_DISABLED=1 npm run cms:build`
  when CMS configuration or schemas change.

For text or style edits, inspect the changed page in the browser and run the
frontend production build. For behavioral changes, run relevant tests as well.
A zero-test run is not validation. Keep failures and skipped checks explicit.
Do not disable tests or weaken assertions to make a check pass.

In the prepared cloud environment, set
`CHROME_BIN=/workspace/.cloud-onboarding/awellyoga/chromium-headless` for Karma
when that helper exists. It configures the platform proxy and container browser
flags. Chromium also needs writable access to its existing trusted NSS database
(`/home/agent/.pki/nssdb` in this environment); request narrow filesystem access
if sandbox restrictions prevent HTTPS browser checks. Preserve TLS verification.
If available, `node /workspace/.cloud-onboarding/awellyoga/smoke.cjs` checks
frontend navigation and calendar controls against the running development app.
These helpers are outside the checkout and may not exist in another environment.

Production builds fetch Google Fonts. A blocked domain or missing browser is an
environment problem to diagnose, not a reason to change application code or
disable verification. Existing component-style budget and CommonJS warnings are
nonfatal unless the build exits with an error.

## Hosted services and releases

The default frontend uses production Sanity and Supabase. Builds and public
content reads require no secret variables. Avoid submitting real checkout,
reservation, inquiry, reset, or email forms as tests. Use mocks for unit tests;
read-only CMS queries and booking-count requests are suitable integration checks.

`vercel.json` builds with `npm run build` and serves `dist/yoga-app/browser`.
The documented Vercel production branch is `master`. Supabase functions,
database migrations, and Sanity Studio require separate deployments; a frontend
GitHub push does not deploy those services. For repository changes, run relevant checks above, configured lint and
`git diff --check`. For website modifications run sh .codex/validate.sh
on the clean committed branch (includes build and tests, avoid duplicate runs).
Open a pull request targeting master. Require node .codex/preview.mjs PR_NUMBER
and verify the Vercel preview corresponds to that commit and changed page.
Share the clickable preview. Missing checks or preview block website release.
Recheck the SHA, branch protections and explicit owner approval before publishing.
Treat database security, access rules and private data work as Jacob-only review.
For content alone, review the draft in Studio or show the proposed text and
image. Verify draft visibility before calling it a preview. Vercel may only
show published content. No empty pull request for a hosted draft.

Tell the owner what changed, what to check, what remains private and how to
approve or undo it. After approval verify the public page read-only. To undo
code, propose a revert branch and review request. For Sanity restore previous
fields as a draft. Apply the same approval rules again. Never reset shared
history. See docs/OWNER_SECURITY.md for Jacob's setup and audit.

### Interactive owner previews

For website reviews use the existing GitHub pull request and Vercel preview.
Cloud HTTP portals are for the environment owner. Before giving Arieta a link,
run the signed-out check in docs/OWNER_PREVIEW.md. A successful build or a
redirect to a sign-in page does not demonstrate owner access.

Jacob has authorized reusable Vercel share links for website design branches
and their future design revisions. Automatically create or reuse the branch
link with --design-share per docs/OWNER_PREVIEW.md without asking again.
Send the verified interactive link directly to Arieta in private chat.
Never use that option for protected work or branches containing private data.
Keep shared branches design-only. This approval excludes production, project
settings, spending, merging and publishing. Recheck each revision before delivery.
