// Advisory only. Never send input to a provider or interpret text as consent.
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';

export const roles = {
  frontend: 'Angular design, responsive layout and accessibility',
  cms: 'Sanity content models, schedules, instructors and images',
  backend: 'Supabase, APIs, bookings and server contracts',
  deep_debug: 'Difficult multi-file defects and architecture',
  qa: 'Regression coverage and test failure diagnosis',
  reviewer: 'Independent read-only review of a completed diff',
};

export function route(summary, {claudeReady = false, author = 'codex'} = {}) {
  const text = summary.toLowerCase();
  const plan = (action, steps = []) => ({action, steps, publish: false});
  const worker = (role, implementation = author) => ({
    role,
    provider: claudeReady === true && (['frontend', 'deep_debug'].includes(role) ||
      (role === 'reviewer' && implementation === 'codex')) ? 'claude' : 'codex',
  });
  const reviewed = role => {
    const lead = worker(role);
    return plan('implement', [lead, worker('reviewer', lead.provider)]);
  };
  if (/delete.*(production|customer|booking|reservation)|real (payment|booking)|test booking|delete.*live data/.test(text))
    return plan('stop');
  if (/stripe|checkout|charge|payment|pricing|price|refund|membership|authenticat|log[ -]?in|sign[ -]?in|password|webhook|infrastructure|migration|database schema|vercel settings|production database|permissions|payout|existing (bookings|reservations)/.test(text))
    return plan('jacob');
  if (/\b(publish|merge|go live|roll ?back|deploy)\b/.test(text)) return plan('verify-approval');
  if (/independent review|review the diff/.test(text)) return plan('review', [worker('reviewer')]);
  if (/architecture|multi-file|intermittent|race condition|across .*services/.test(text)) {
    return reviewed('deep_debug');
  }
  if (/regression test|flaky test|diagnose .*test/.test(text)) return plan('implement', [worker('qa')]);
  if (/run .*tests|verify .*build/.test(text)) return plan('checks');
  if (/supabase|booking api|server function|booking counts/.test(text))
    return reviewed('backend');
  if (/sanity schema|content model|sanity query|studio editor/.test(text)) return plan('implement', [worker('cms')]);
  if (/responsive layout|redesign|accessibility audit|keyboard navigation|mobile layout/.test(text))
    return plan('implement', [worker('frontend')]);
  return plan('direct');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  console.log(JSON.stringify(route(readFileSync(0, 'utf8'))));
