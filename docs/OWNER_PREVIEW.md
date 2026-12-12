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
3. A sign-in redirect blocks owner delivery. With Jacob's explicit approval
   for the relevant scope, use Vercel's Share control for the verified preview
   deployment or branch. Select Anyone with the link. Keep production,
   account access and project-wide protection unchanged. Never buy extra access.
   Use only a private task-scoped AWELL_PREVIEW_LINK for a share URL. Never
   commit or log it, include it on GitHub, or forward it to a specialist.
4. Repeat step 2 with that address. The check verifies the project, preview
   commit, rendered homepage, About navigation and back navigation without
   existing cookies. Also check the changed page on phone and desktop.
   Deliver the working link privately to Arieta. A branch link follows pushes.
   Repeat checks on every update. Renew a deployment-specific link only within
   its approved scope. Use Share → Only people with access to revoke when due.
5. Preview access is separate from publication. Avoid live form submissions,
   bookings and payments. Follow the normal version-specific release approval.
