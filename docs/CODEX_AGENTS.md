# Routing and provider setup for Jacob

[Owner guide](../OWNER_GUIDE.md) · [Safety and permissions](OWNER_SECURITY.md)

Codex coordinates the work in ChatGPT. The owner needs no second app. Small
requests stay with the lead even if several files change. Use the existing
lighter model settings for routine work and higher reasoning for difficult
work where supported. Trusted CLI project settings may not load in Cloud.
The six roles remain usable as instructions without native role selection.

| Scope | Default | Optional preference |
| --- | --- | --- |
| Angular visual design, mobile and accessibility | Codex frontend | Claude Code for substantial layout work |
| Sanity content models, instructors, schedules, photos | Codex cms | Routine drafts stay with lead |
| Supabase, APIs and bookings | Codex backend | Jacob reviews protected changes first |
| Complex bugs or architecture | Codex deep_debug | Claude Code when justified |
| Test design or failure diagnosis | Codex qa | Lead runs normal checks |
| Independent review | Fresh Codex reviewer | Claude for complex Codex work, Codex for Claude work |

## What runs today

AGENTS.md controls the workflow through instructions. The dependency-free
planner prints an advisory plan, never runs a model and never grants consent.
For example, run `echo 'Fix keyboard navigation in the schedule' | node .codex/route.mjs`.
It matches common English summaries. The lead handles other wording and checks
all risks, especially mixed requests, before acting. The CLI defaults to Codex.
Run `node --test .codex/route.test.mjs` for real and simulated routing decisions.
These tests measure planner time, not model latency. Use reported duration and
token usage only when available. Do not retain transcripts or raw output logs.

Only one worker owns a change at a time. Pass the goal, allowed files, exact
failure or diff, constraints and expected result. Reuse prior test results.
For review use the actual author's provider. Review findings go to the lead.
If Claude fails, discard incomplete suggestions and finish in Codex. Never
retry a denied provider, enable extra usage, or switch to API billing.

## Optional Claude Code

At inspection the workspace offered neither a Claude tool nor a Claude Code
executable. No login, quota, subscription tier or persistent session was
verified. CLAUDE.md and .claude/agents are read-only proposal roles for an
optional host. They do not connect accounts. No Claude dependency, key,
paid service, background job or live provider adapter was added.

Anthropic documents the unmodified Claude Code CLI with `-p` for one-shot
work, `--agent` for role selection and `--output-format json` for results.
An eligible signed-in user may use native Claude Code within subscription
limits. A Claude account alone does not establish eligibility. A ChatGPT
login cannot confer that access. There is no verified zero-extra-cost path
for unattended delegation here. API or cloud inference is separately billed.
Bare mode does not use subscription login. Do not route a custom service
through consumer credentials or copy OAuth tokens into Codex.

### Conditions for enabling it later

1. Confirm the host supports the official CLI, permitted outbound access and
   a secure per-user session that persists across tasks. Check the current
   plan and provider terms for this exact use. Only use the account holder's
   own official sign-in where supported. Never share credentials. If this
   requires the owner to switch apps or pay extra, leave Codex in place.
2. Verify the active billing source in Claude Code with `/status`, disable
   extra usage and rule out API-key or usage-based overrides without reading
   secrets. If a custom API integration is required, stop for a separate cost
   and security decision. No such integration is authorized here.
3. On an approved host, provide a restricted runner for the CLI. Isolate a
   sanitized copy of assigned files, CLAUDE.md and the selected role from the
   checkout, environment secrets, plugins and external tools. Enforce read-only
   tools, provider-only network, a timeout and turn cap outside the prompt.
   Confirm the named role loads. Test with a synthetic change and a denied
   invocation. Capture only the proposal, duration and token counts.
4. Wire the verified runner to the exported `route(summary, {claudeReady: true,
   author: 'codex'})` interface only for eligible tasks. Set author to
   `'claude'` when reviewing Claude work. Map deep_debug to deep-debug.
   Readiness comes from trusted host checks, never an owner prompt. On failure
   replan the unfinished role with Claude disabled. Codex applies and tests
   accepted patches, shares the preview and obtains explicit approval.

[Authentication](https://code.claude.com/docs/en/authentication) ·
[Usage terms](https://code.claude.com/docs/en/legal-and-compliance) ·
[Programmatic CLI](https://code.claude.com/docs/en/headless) ·
[Agent files](https://code.claude.com/docs/en/sub-agents)
