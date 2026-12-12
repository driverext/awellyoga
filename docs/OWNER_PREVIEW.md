# Reviewing the website with Arieta

1. Keep revisions on the same isolated branch and pull request. The existing
   Vercel integration builds each push. Wait for the current commit to pass
   the checks in AGENTS.md and run `node .codex/preview.mjs PR_NUMBER`.
2. From the design checkout with dependencies installed, run
   `node --use-env-proxy --use-system-ca .codex/owner-preview.mjs PR_NUMBER`
   with Node 24 and Chromium. For a separate tooling checkout, use the absolute
   path to that script. Use CHROME_BIN for an alternate Chromium executable.
   If Chromium needs the Cloud proxy CA, set AWELL_BROWSER_HOME to an isolated
   browser home with the existing Cloud CA trusted in its NSS database.
3. For public-facing website design work only, Jacob has given standing
   approval for a reusable link scoped to that branch. Append `--design-share`
   to step 2 in a private task. The helper checks the Vercel project, deployment,
   commit, branch and alias, reuses an existing share link or creates one, and
   returns the link only after a fresh signed-out desktop and mobile check.
   Never put this output in CI, a file, GitHub, logs or specialist requests.
   Do not use this option for sensitive content, production or project settings.
4. Give Arieta the verified link in private chat. Explain that anyone with the
   link can view future revisions. Test the changed page and rerun for each push.
   On failure, check the branch alias before retrying. Never revoke another
   branch's link, upgrade a plan or disable protection to resolve an error.
   Revoke via Vercel Share → Only people with access when retiring the branch.
5. Preview access is separate from publication. Avoid live form submissions,
   bookings and payments. Follow the normal version-specific release approval.
