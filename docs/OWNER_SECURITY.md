# Jacob’s owner access and security checklist

This review covers tracked configuration and source. Live permissions, stored secrets, deployed versions and Git history remain unverified. The owner instructions guide Codex. Enforce access separately in each service.

## Before handing over access

- [ ] **GitHub and Codex** — Connect the owner’s own accounts to this repository only. Allow branch pushes and pull requests. Protect `master` against direct pushes and require review for sensitive changes. Verify the owner can start a cloud task, create a review and see its preview. Keep production secrets out of Codex, attachments, build logs and Git.
- [ ] **Vercel** — Confirm the linked repository, production branch `master`, preview access and build settings in [Deployment Notes](DEPLOYMENT.md). Keep server secrets out of frontend builds. Review preview access before sharing links. A preview can reach live services. Never submit forms, make bookings, sign into customer accounts or initiate payments there.
- [ ] **Sanity** — Grant the least available editorial access on the existing plan. Verify draft and publish rights separately. Check the Studio project, dataset, approved origins and preview destination. If draft-only access is unavailable, keep publishing with Jacob. Confirm a draft using Studio before release. A Vercel preview alone does not prove a Sanity draft is visible.
- [ ] **Supabase** — Keep admin access with Jacob. Check table policies, function access, allowed origins, redirects, scheduled reminders and mail delivery configuration in the existing project. Review each function with JWT checks disabled in `supabase/config.toml` for appropriate independent authorization. Browser origin checks alone cannot enforce access.
- [ ] **Stripe** — Keep billing access with Jacob. Verify active price and coupon references, currency, payout destination, webhook endpoint and signing configuration against the intended account. Use mocks for checks. Changes to payment handling, authentication, production schemas or infrastructure require Jacob’s prior review. Never delete production data.

## Code findings to review

1. **Checkout pricing** — In `supabase/functions/create-checkout-session/index.ts`, recognized NeuroNidra events get server-defined terms. Other paths use request-supplied price IDs or amounts. Prioritize server-side validation against trusted event terms and payout destinations before expanding paid offerings.
2. **Dashboard access** — `dashboard-auth.service.ts` stores authorization headers in browser session storage. Use a trusted device, sign out and avoid sharing browser storage or network captures. The retreat function falls back to the general dashboard credentials. Verify separate credentials where access should differ.
3. **Build selection** — Angular imports `src/environments/environment.ts`. The two environment files share hosted service targets, and `angular.json` has no file replacement for `environment.prod.ts`. Verify the intended site URL and production flag before relying on them. Any Angular configuration is public.
4. **Origin scope** — `supabase/functions/_shared/cors.ts` adds configured origins to built-in defaults. Review both lists and checkout redirects. Avoid broadening production access just to enable a preview.

## Where settings belong

- Angular needs no private build variables. Studio reads public `SANITY_STUDIO_PROJECT_ID`, `SANITY_STUDIO_DATASET` and `SANITY_STUDIO_PREVIEW_ORIGIN`. Never place a write token in browser configuration.
- Keep `SUPABASE_SERVICE_ROLE_KEY`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, dashboard credentials, `BOOKING_NOTIFICATION_CRON_TOKEN`, `RESEND_API_KEY` and SMTP credentials only in the appropriate server secret stores. Verify presence by name without printing values.
- Review server settings for Supabase URL and anonymous key, site and redirect origins, membership price and introductory coupon, email senders, recipients, timezone, class list and review links against [Supabase notes](../supabase/README.md) and the functions that read them. Rotate any suspected exposed secret through its provider with Jacob. Never paste it into a task.

## Codex Cloud setup

Use the repository root and Node 24 with npm 11. Set the environment setup command to
`sh .codex/setup.sh` or `sh .codex/setup.sh --studio` for both workspaces.
Allow npm registry access during setup and Google Fonts during the Angular build.
The script uses a writable local cache unless an npm cache is supplied.
Run `NG_CLI_ANALYTICS=false npm run build` and the browser tests in
[AGENTS.md](../AGENTS.md). Supply a working headless Chromium launcher via
`CHROME_BIN`. Studio builds use `CI=1 SANITY_CLI_TELEMETRY_DISABLED=1 npm run cms:build`.
Use a writable XDG_CONFIG_HOME for Studio if home is restricted.
No lint script is defined in either package. The Studio ESLint configuration
references tooling missing from its locked dependencies.
